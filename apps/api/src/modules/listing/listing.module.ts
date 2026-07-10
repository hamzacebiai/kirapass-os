import { Module } from '@nestjs/common';
import { ListingController } from './listing.controller';
import { ListingPublicController } from './listing-public.controller';
import { ListingService } from './listing.service';

@Module({
  controllers: [ListingController, ListingPublicController],
  providers: [ListingService],
  exports: [ListingService],
})
export class ListingModule {}
