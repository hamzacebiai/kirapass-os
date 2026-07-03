import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { LeaseReviewService } from './lease-review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Permission } from '../auth/authz/permissions.enum';
import { TenantJwtAuthGuard } from '../tenant-auth/guards/tenant-jwt-auth.guard';

@Controller('lease-reviews')
export class LeaseReviewController {
  constructor(private readonly svc: LeaseReviewService) {}

  @Post('leases/:leaseId/agency')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions(Permission.TenantWrite)
  createByAgency(@Param('leaseId') leaseId: string, @Body() dto: CreateReviewDto) {
    return this.svc.createByAgency(leaseId, dto);
  }

  @Post('leases/:leaseId/tenant')
  @UseGuards(TenantJwtAuthGuard)
  createByTenant(
    @Param('leaseId') leaseId: string,
    @Body() dto: CreateReviewDto,
    @Req() req: any,
  ) {
    return this.svc.createByTenant(leaseId, req.user.tenantId, dto);
  }

  @Get('tenants/:tenantId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions(Permission.TenantRead)
  getByTenant(@Param('tenantId') tenantId: string) {
    return this.svc.getByTenant(tenantId);
  }
}
