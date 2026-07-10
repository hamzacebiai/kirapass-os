import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { ApplicationService } from './application.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Permission } from '../auth/authz/permissions.enum';

// LISTING OWNER (agency) side — READ ONLY. Returns applications for the caller
// agency's own listings; ownership isolation is enforced in the service by the
// agency-scoped Listing lookup. Reuses Property permissions (listing-scoped);
// no new permission is introduced. No approval/reject/mutation here.
@Controller('listing-applications')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ApplicationOwnerController {
  constructor(private readonly applications: ApplicationService) {}

  @Get()
  @Permissions(Permission.PropertyRead)
  list() {
    return this.applications.listForAgency();
  }

  @Get(':id')
  @Permissions(Permission.PropertyRead)
  getById(@Param('id') id: string) {
    return this.applications.getForAgency(id);
  }

  @Patch(':id/select')
  @Permissions(Permission.PropertyWrite)
  select(@Param('id') id: string) {
    return this.applications.select(id);
  }

  @Patch(':id/reject')
  @Permissions(Permission.PropertyWrite)
  reject(@Param('id') id: string) {
    return this.applications.reject(id);
  }

  @Patch(':id/create-lease')
  @Permissions(Permission.PropertyWrite)
  createLease(@Param('id') id: string) {
    return this.applications.createLease(id);
  }
}
