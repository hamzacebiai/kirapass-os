import { Module } from '@nestjs/common';
import { LeaseReviewController } from './lease-review.controller';
import { LeaseReviewService } from './lease-review.service';

@Module({
  controllers: [LeaseReviewController],
  providers: [LeaseReviewService],
  exports: [LeaseReviewService],
})
export class LeaseReviewModule {}
