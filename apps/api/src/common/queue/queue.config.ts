import type { ConnectionOptions } from 'bullmq';

/**
 * BullMQ Redis connection, derived from env. Infrastructure only — no queues
 * are registered here, so NO connection is opened at boot. A connection is
 * established lazily the first time a feature module registers a queue/worker.
 *
 * Resilience: `enableOfflineQueue: false` + `maxRetriesPerRequest: null` follow
 * BullMQ's recommended worker settings and prevent unbounded command buffering
 * when Redis is unreachable. Missing Redis env is non-fatal — the app boots; a
 * queue only fails when it is actually used (mirrors the fail-soft pattern used
 * across common/* services).
 *
 * Supported env:
 *   REDIS_URL           full connection string (redis://[:pass@]host:port[/db])
 *   REDIS_HOST          default: 127.0.0.1
 *   REDIS_PORT          default: 6379
 *   REDIS_PASSWORD      optional
 *   REDIS_TLS=1         optional, enables TLS
 */
export function buildRedisConnection(
  env: NodeJS.ProcessEnv = process.env,
): ConnectionOptions {
  const base = {
    maxRetriesPerRequest: null as null,
    enableOfflineQueue: false,
    lazyConnect: true,
  };

  if (env.REDIS_URL && env.REDIS_URL.trim() !== '') {
    // ioredis accepts a URL string as the first ctor arg; BullMQ forwards it.
    return { url: env.REDIS_URL, ...base } as unknown as ConnectionOptions;
  }

  return {
    host: env.REDIS_HOST?.trim() || '127.0.0.1',
    port: Number(env.REDIS_PORT) || 6379,
    password: env.REDIS_PASSWORD || undefined,
    ...(env.REDIS_TLS === '1' ? { tls: {} } : {}),
    ...base,
  } as ConnectionOptions;
}

/** True when explicit Redis env is present (used for diagnostics, not gating). */
export function isRedisConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(
    (env.REDIS_URL && env.REDIS_URL.trim() !== '') ||
      (env.REDIS_HOST && env.REDIS_HOST.trim() !== ''),
  );
}
