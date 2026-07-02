import {
  Controller,
  ForbiddenException,
  Get,
  UseGuards,
} from '@nestjs/common';
import { TenantPrismaService } from '../prisma/tenant-prisma.service';
import { getRequestContext } from '../request-context';
import { JwtAuthGuard } from '../../modules/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../modules/auth/guards/permissions.guard';
import { Permissions } from '../../modules/auth/decorators/permissions.decorator';
import { Permission } from '../../modules/auth/authz/permissions.enum';

// Read-only audit trail for the caller's agency. AuditLog is NOT in
// TENANT_MODELS, so the agency filter is applied explicitly here.
@Controller('audit-logs')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AuditController {
  constructor(private readonly prisma: TenantPrismaService) {}

  // AgencyWrite ≈ owner-level (no dedicated AdminRead permission exists).
  @Get()
  @Permissions(Permission.AgencyWrite)
  list() {
    const ctx = getRequestContext();
    if (!ctx?.agencyId) throw new ForbiddenException('No agency context');
    return this.prisma.auditLog.findMany({
      where: { agencyId: ctx.agencyId },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }
}
