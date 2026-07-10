import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { buildRedisConnection } from './queue.config';
import { QueueService } from './queue.service';

/**
 * Global BullMQ root. Provides the shared Redis connection to the whole app so
 * that any future feature module can register a queue with:
 *
 *   BullModule.registerQueue({ name: 'my-queue' })
 *
 * and inject `@InjectQueue('my-queue') queue: Queue`. No queues, workers, or
 * processors are defined here (infrastructure only). Re-exports BullModule so
 * `registerQueue` in feature modules resolves the root configuration.
 */
@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: () => ({ connection: buildRedisConnection() }),
    }),
  ],
  providers: [QueueService],
  exports: [BullModule, QueueService],
})
export class QueueModule {}
