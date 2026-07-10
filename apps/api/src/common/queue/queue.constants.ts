import type { JobsOptions } from 'bullmq';

// Dead-letter queue naming: a failed-past-retries job is forwarded to
// `<queue>:dead` for later inspection/replay.
export const DEAD_LETTER_SUFFIX = ':dead';
export const deadLetterName = (queue: string): string =>
  `${queue}${DEAD_LETTER_SUFFIX}`;

// Reserved queue used solely for Redis health pings (no jobs are processed).
export const HEALTH_QUEUE = '__platform_health__';

// Production-safe default job options: bounded retries with exponential
// backoff, and bounded retention so Redis memory cannot grow without limit.
// Feature jobs may override per-call; this is the platform baseline.
export const DEFAULT_JOB_OPTIONS: JobsOptions = {
  attempts: 3,
  backoff: { type: 'exponential', delay: 1000 },
  removeOnComplete: { count: 1000 },
  removeOnFail: { count: 5000 },
};
