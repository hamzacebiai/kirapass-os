import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import {
  Queue,
  Worker,
  type JobsOptions,
  type Processor,
  type WorkerOptions,
} from 'bullmq';
import { buildRedisConnection, isRedisConfigured } from './queue.config';
import {
  DEFAULT_JOB_OPTIONS,
  HEALTH_QUEUE,
  deadLetterName,
} from './queue.constants';

/**
 * Reusable background-job platform on top of the SPRINT-001 BullMQ root.
 * Provides generic queue registration, enqueue (with retry/delay/schedule),
 * job status, monitoring, a worker factory with graceful failure logging +
 * dead-letter handling, and a resilient health probe.
 *
 * NO business jobs are defined here — feature modules consume these primitives.
 * Nothing connects to Redis at construction: queues are created lazily and no
 * workers are started until a feature calls createWorker().
 */
@Injectable()
export class QueueService implements OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private readonly queues = new Map<string, Queue>();
  private readonly workers = new Map<string, Worker>();

  // ── 1. Generic queue registration (lazy, cached) ───────────────────
  getQueue(name: string): Queue {
    let q = this.queues.get(name);
    if (!q) {
      q = new Queue(name, {
        connection: buildRedisConnection(),
        defaultJobOptions: DEFAULT_JOB_OPTIONS,
      });
      this.queues.set(name, q);
    }
    return q;
  }

  /** Alias — explicit registration reads better at call sites. */
  registerQueue(name: string): Queue {
    return this.getQueue(name);
  }

  listQueues(): string[] {
    return [...this.queues.keys()];
  }

  // ── 3. Enqueue with retry policy ───────────────────────────────────
  add<T = unknown>(
    queue: string,
    jobName: string,
    data: T,
    opts: JobsOptions = {},
  ) {
    return this.getQueue(queue).add(jobName, data as never, {
      ...DEFAULT_JOB_OPTIONS,
      ...opts,
    });
  }

  // ── 5. Delayed jobs ────────────────────────────────────────────────
  addDelayed<T = unknown>(
    queue: string,
    jobName: string,
    data: T,
    delayMs: number,
    opts: JobsOptions = {},
  ) {
    return this.add(queue, jobName, data, { ...opts, delay: delayMs });
  }

  // ── 6. Scheduled (repeatable) jobs — capability only, NOT a cron
  // replacement for the existing @nestjs/schedule tasks. ─────────────
  schedule<T = unknown>(
    queue: string,
    jobName: string,
    data: T,
    repeat: { pattern?: string; every?: number },
    opts: JobsOptions = {},
  ) {
    return this.add(queue, jobName, data, { ...opts, repeat });
  }

  // ── 2. Job status ──────────────────────────────────────────────────
  async getJobStatus(queue: string, jobId: string) {
    const job = await this.getQueue(queue).getJob(jobId);
    if (!job) return { found: false as const };
    const state = await job.getState();
    return {
      found: true as const,
      id: job.id,
      name: job.name,
      state,
      attemptsMade: job.attemptsMade,
      failedReason: job.failedReason ?? null,
      timestamp: job.timestamp,
      processedOn: job.processedOn ?? null,
      finishedOn: job.finishedOn ?? null,
    };
  }

  // ── 7. Queue monitoring ────────────────────────────────────────────
  async getMetrics(queue: string) {
    const counts = await this.getQueue(queue).getJobCounts(
      'waiting',
      'active',
      'completed',
      'failed',
      'delayed',
      'paused',
    );
    return { queue, counts };
  }

  async getAllMetrics() {
    return Promise.all(this.listQueues().map((q) => this.getMetrics(q)));
  }

  // ── 4 + 8. Worker factory: graceful failure logging + dead-letter ──
  createWorker<T = unknown>(
    queue: string,
    handler: Processor<T>,
    opts: Partial<WorkerOptions> = {},
  ): Worker<T> {
    const existing = this.workers.get(queue);
    if (existing) return existing as Worker<T>;

    const worker = new Worker<T>(queue, handler, {
      connection: buildRedisConnection(),
      ...opts,
    });

    worker.on('completed', (job) =>
      this.logger.debug(`[${queue}] job ${job.id} completed`),
    );
    worker.on('failed', async (job, err) => {
      this.logger.warn(
        `[${queue}] job ${job?.id} failed (attempt ${job?.attemptsMade}): ${err?.message}`,
      );
      // Dead-letter once retries are exhausted.
      if (job && job.attemptsMade >= (job.opts.attempts ?? 1)) {
        try {
          await this.getQueue(deadLetterName(queue)).add('dead-letter', {
            originalId: job.id,
            name: job.name,
            data: job.data,
            failedReason: err?.message ?? 'unknown',
            attemptsMade: job.attemptsMade,
            deadLetteredAt: new Date().toISOString(),
          });
          this.logger.error(
            `[${queue}] job ${job.id} exhausted retries → dead-letter`,
          );
        } catch (e) {
          this.logger.error(
            `[${queue}] failed to write dead-letter: ${(e as Error).message}`,
          );
        }
      }
    });
    worker.on('error', (err) =>
      this.logger.error(`[${queue}] worker error: ${err?.message}`),
    );

    this.workers.set(queue, worker);
    return worker;
  }

  // ── 9. Health integration — resilient Redis ping (never throws) ────
  async health() {
    const registered = this.listQueues().length;
    if (!isRedisConfigured()) {
      return { status: 'not_configured' as const, redis: false, queues: registered };
    }
    try {
      // BullMQ's IRedisClient type omits ping(); the runtime client (ioredis)
      // has it. Cast narrowly for the health probe.
      const client = (await this.getQueue(HEALTH_QUEUE)
        .client) as unknown as { ping(): Promise<string> };
      const pong = await Promise.race([
        client.ping(),
        new Promise<string>((_, reject) =>
          setTimeout(() => reject(new Error('redis ping timeout')), 1500),
        ),
      ]);
      const up = pong === 'PONG';
      return {
        status: up ? ('up' as const) : ('degraded' as const),
        redis: up,
        queues: registered,
      };
    } catch (e) {
      return {
        status: 'down' as const,
        redis: false,
        error: (e as Error).message,
        queues: registered,
      };
    }
  }

  // Graceful shutdown — close workers then queues.
  async onModuleDestroy() {
    await Promise.allSettled([
      ...[...this.workers.values()].map((w) => w.close()),
      ...[...this.queues.values()].map((q) => q.close()),
    ]);
  }
}
