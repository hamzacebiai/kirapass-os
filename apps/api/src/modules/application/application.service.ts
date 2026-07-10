import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TenantPrismaService } from '../../common/prisma/tenant-prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { DOMAIN_EVENTS, domainEvent } from '../../common/events/domain-events';
import { ListingService } from '../listing/listing.service';
import { LeaseService } from '../lease/lease.service';
import { CreateApplicationDto } from './dto/create-application.dto';

/**
 * Rental Application (Marketplace). A tenant applies to a PUBLISHED listing.
 * tenantId ALWAYS comes from the caller's JWT (never input). Application has no
 * agencyId and is not in TENANT_MODELS, so queries are scoped by an explicit
 * tenantId filter (existence-hiding), mirroring the tenant-messaging pattern.
 */
@Injectable()
export class ApplicationService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly listings: ListingService,
    private readonly leases: LeaseService,
    private readonly audit: AuditService,
  ) {}

  async create(tenantId: string, dto: CreateApplicationDto) {
    // Listing must be PUBLISHED (cross-agency). Reuses the public-read method,
    // which throws 404 for DRAFT/PAUSED/ARCHIVED or unknown — no duplicated rule.
    await this.listings.getPublicById(dto.listingId);
    const created = await this.prisma.application.create({
      data: {
        listingId: dto.listingId,
        tenantId,
        message: dto.message ?? null,
      },
    });
    await this.audit.log(
      domainEvent(DOMAIN_EVENTS.APPLICATION_CREATED, 'application', {
        applicationId: created.id,
        listingId: dto.listingId,
        tenantId,
      }),
    );
    return created;
  }

  // The caller's own applications only.
  listMine(tenantId: string) {
    return this.prisma.application.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // A single application owned by the caller; 404 (existence-hiding) otherwise.
  async getMine(id: string, tenantId: string) {
    const application = await this.prisma.application.findFirst({
      where: { id, tenantId },
    });
    if (!application) {
      throw new NotFoundException('Application not found');
    }
    return application;
  }

  // ── LISTING OWNER (agency), read-only ──────────────────────────────
  // Applications for the caller agency's OWN listings only. Ownership is
  // enforced by scoping the Listing lookup (Listing is agency-scoped by the
  // tenant middleware), then filtering applications to those listing ids.
  async listForAgency() {
    const listings = await this.prisma.listing.findMany({
      select: { id: true },
    });
    const ids = listings.map((l) => l.id);
    if (ids.length === 0) return [];
    return this.prisma.application.findMany({
      where: { listingId: { in: ids } },
      orderBy: { createdAt: 'desc' },
    });
  }

  // A single application whose listing belongs to the caller's agency; 404
  // (existence-hiding) for any other application, even across agencies.
  async getForAgency(id: string) {
    const application = await this.prisma.application.findFirst({
      where: { id },
    });
    if (application) {
      const ownedListing = await this.prisma.listing.findFirst({
        where: { id: application.listingId },
      });
      if (ownedListing) return application;
    }
    throw new NotFoundException('Application not found');
  }

  // Owner decision. Only the listing owner (validated via getForAgency) may
  // transition, and only from PENDING. Selection does NOT create a lease.
  async select(id: string) {
    const application = await this.transition(id, 'SELECTED');
    await this.audit.log(
      domainEvent(DOMAIN_EVENTS.APPLICATION_SELECTED, 'application', {
        applicationId: id,
        listingId: application.listingId,
        tenantId: application.tenantId,
      }),
    );
    return application;
  }

  async reject(id: string) {
    return this.transition(id, 'REJECTED');
  }

  private async transition(id: string, status: 'SELECTED' | 'REJECTED') {
    const application = await this.getForAgency(id); // ownership + 404
    if (application.status !== 'PENDING') {
      throw new BadRequestException(
        'Only PENDING applications can be selected or rejected',
      );
    }
    return this.prisma.application.update({ where: { id }, data: { status } });
  }

  // Convert a SELECTED application into a Lease. Reuses the existing Lease
  // creation capability (no duplicated lease logic). Lease data is derived
  // ONLY from the Listing (unit, rent, deposit) + Application (tenant); dates
  // use a 12-month default (no manual selection). Idempotent: only SELECTED
  // may create a lease; afterwards the application moves to LEASE_CREATED.
  async createLease(id: string) {
    const application = await this.getForAgency(id); // ownership + 404
    if (application.status !== 'SELECTED') {
      throw new BadRequestException(
        'Only SELECTED applications can create a lease',
      );
    }
    const listing = await this.prisma.listing.findFirst({
      where: { id: application.listingId },
    });
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    const start = new Date();
    const end = new Date(start);
    end.setFullYear(end.getFullYear() + 1);

    // Reuse existing Lease service (sets agencyId from context, asserts unit
    // ownership, and runs its own rent-schedule generation).
    const lease = await this.leases.create({
      unitId: listing.unitId,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      rentAmount: Number(listing.monthlyRent),
      depositAmount:
        listing.deposit != null ? Number(listing.deposit) : undefined,
    });
    // Assign the applicant tenant (reuse existing lease update).
    await this.leases.update(lease.id, { tenantId: application.tenantId });

    await this.prisma.application.update({
      where: { id },
      data: { status: 'LEASE_CREATED' },
    });
    await this.audit.log(
      domainEvent(DOMAIN_EVENTS.LEASE_CREATED, 'lease', {
        applicationId: id,
        leaseId: lease.id,
        listingId: listing.id,
        tenantId: application.tenantId,
      }),
    );
    return lease;
  }
}
