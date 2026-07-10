import { Module } from '@nestjs/common';
import { ApplicationController } from './application.controller';
import { ApplicationOwnerController } from './application-owner.controller';
import { ApplicationService } from './application.service';
import { ListingModule } from '../listing/listing.module';
import { LeaseModule } from '../lease/lease.module';

@Module({
  imports: [ListingModule, LeaseModule],
  controllers: [ApplicationController, ApplicationOwnerController],
  providers: [ApplicationService],
})
export class ApplicationModule {}
