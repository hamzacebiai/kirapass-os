import { Body, Controller, Get, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { TenantProfileService } from './tenant-profile.service';
import { TenantJwtAuthGuard } from '../tenant-auth/guards/tenant-jwt-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Permission } from '../auth/authz/permissions.enum';
import { UpdateTenantProfileDto } from './dto/update-tenant-profile.dto';

@Controller()
export class TenantProfileController {
  constructor(private readonly svc: TenantProfileService) {}

  @Get('tenant-profile/my')
  @UseGuards(TenantJwtAuthGuard)
  getMyProfile(@Req() req: any) {
    return this.svc.getMyProfile(req.user.tenantId);
  }

  @Patch('tenant-profile/my')
  @UseGuards(TenantJwtAuthGuard)
  updateMyProfile(@Req() req: any, @Body() dto: UpdateTenantProfileDto) {
    return this.svc.update(req.user.tenantId, dto);
  }

  @Get('p/:slug')
  getPublic(@Param('slug') slug: string) {
    return this.svc.getPublicBySlug(slug);
  }

  @Get('tenants/:tenantId/profile')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions(Permission.TenantRead)
  getByTenantId(@Param('tenantId') tenantId: string) {
    return this.svc.getByAgency(tenantId);
  }
}