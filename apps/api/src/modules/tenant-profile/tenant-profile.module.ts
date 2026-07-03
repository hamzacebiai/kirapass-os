import { Module } from '@nestjs/common';
import { TenantProfileController } from './tenant-profile.controller';
import { TenantProfileService } from './tenant-profile.service';

@Module({
  controllers: [TenantProfileController],
  providers: [TenantProfileService],
})
export class TenantProfileModule {}