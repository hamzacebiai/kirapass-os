import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient, Prisma } from '@prisma/client';
import { TenantPrismaService } from '../../common/prisma/tenant-prisma.service';
import { getRequestContext } from '../../common/request-context';
import { AuditService } from '../../common/audit/audit.service';
import { DOMAIN_EVENTS, domainEvent } from '../../common/events/domain-events';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';

// Standalone client for PUBLIC reads — intentionally bypasses the agency-scoping
// middleware (the public marketplace is cross-agency by design). Mirrors the
// AuthService/TenantAuthService cross-agency pattern.
const publicPrisma = new PrismaClient();

// Presentation fields safe to expose publicly (ListingContent).
const CONTENT_PUBLIC_SELECT = {
  description: true,
  primaryPhotoUrl: true,
  galleryUrls: true,
  publicAddress: true,
  neighborhood: true,
  roomCount: true,
  grossArea: true,
  netArea: true,
  buildingAge: true,
  heatingType: true,
  furnished: true,
  monthlyDues: true,
} as const;

// Media fields safe to expose publicly (ListingMedia). Internal processing
// status (optimizationStatus) and timestamps are NOT exposed.
const MEDIA_PUBLIC_SELECT = {
  id: true,
  url: true,
  type: true,
  role: true,
  sortOrder: true,
  altText: true,
} as const;

// Public read shape — Listing safe scalars + safe ListingContent + safe media,
// flattened so the public API response stays backward-compatible (existing
// fields unchanged; media is additive). Internal ids/status/timestamps never
// exposed; media processing status is not exposed.
const PUBLIC_LISTING_SELECT = {
  id: true,
  title: true,
  monthlyRent: true,
  deposit: true,
  publishedAt: true,
  content: { select: CONTENT_PUBLIC_SELECT },
  media: { select: MEDIA_PUBLIC_SELECT, orderBy: { sortOrder: 'asc' } },
} as const;

// Agency-side include: full content + ordered media. Used by every
// agency-scoped read so responses stay flat and complete.
const LISTING_INCLUDE = {
  content: true,
  media: { orderBy: { sortOrder: 'asc' } },
} satisfies Prisma.ListingInclude;

// A blank content shape so a listing without a content row (shouldn't happen —
// create always makes one) still renders with null/empty presentation values.
const EMPTY_CONTENT = {
  description: null,
  primaryPhotoUrl: null,
  galleryUrls: [] as string[],
  publicAddress: null,
  neighborhood: null,
  roomCount: null,
  grossArea: null,
  netArea: null,
  buildingAge: null,
  heatingType: null,
  furnished: null,
  monthlyDues: null,
};

// Flatten Listing + content relation into a single flat object (agency reads).
// Preserves the pre-refactor response shape exactly.
function flatten(listing: any) {
  const { content, ...rest } = listing ?? {};
  // ListingContent is a 1:1 row with its OWN id/listingId/createdAt/updatedAt.
  // Strip them so the content spread never clobbers the Listing's own id (which
  // would make getById/publish/update look up a non-existent listing → 404).
  const {
    id: _cId,
    listingId: _cListingId,
    createdAt: _cCreatedAt,
    updatedAt: _cUpdatedAt,
    ...contentFields
  } = content ?? {};
  return { ...rest, ...EMPTY_CONTENT, ...contentFields };
}

// Flatten to the safe PUBLIC shape (Listing safe scalars + safe content).
function toPublic(listing: any) {
  const c = { ...EMPTY_CONTENT, ...(listing?.content ?? {}) };
  return {
    id: listing.id,
    title: listing.title,
    description: c.description,
    monthlyRent: listing.monthlyRent,
    deposit: listing.deposit,
    monthlyDues: c.monthlyDues,
    primaryPhotoUrl: c.primaryPhotoUrl,
    galleryUrls: c.galleryUrls,
    neighborhood: c.neighborhood,
    publicAddress: c.publicAddress,
    roomCount: c.roomCount,
    grossArea: c.grossArea,
    netArea: c.netArea,
    buildingAge: c.buildingAge,
    heatingType: c.heatingType,
    furnished: c.furnished,
    media: (listing.media ?? []).map((m: any) => ({
      id: m.id,
      url: m.url,
      type: m.type,
      role: m.role,
      sortOrder: m.sortOrder,
      altText: m.altText,
    })),
    // Convenience cover: explicit COVER role, else first by sortOrder, else the
    // legacy ListingContent.primaryPhotoUrl (backward-compatible fallback).
    coverImage:
      (listing.media ?? []).find((m: any) => m.role === 'COVER')?.url ??
      (listing.media ?? [])[0]?.url ??
      c.primaryPhotoUrl,
    publishedAt: listing.publishedAt,
  };
}

// Split a flat DTO into Listing (lifecycle/pricing) vs ListingContent
// (presentation) payloads. DTOs stay flat — no DTO change.
function contentFromDto(dto: CreateListingDto | UpdateListingDto) {
  return {
    description: dto.description,
    primaryPhotoUrl: dto.primaryPhotoUrl,
    galleryUrls: dto.galleryUrls,
    publicAddress: dto.publicAddress,
    neighborhood: dto.neighborhood,
    roomCount: dto.roomCount,
    grossArea: dto.grossArea,
    netArea: dto.netArea,
    buildingAge: dto.buildingAge,
    heatingType: dto.heatingType,
    furnished: dto.furnished,
    monthlyDues: dto.monthlyDues,
  };
}

@Injectable()
export class ListingService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly audit: AuditService,
  ) {}

  // agencyId derived ONLY from the request context (JWT), never from input.
  private agencyId(): string {
    const ctx = getRequestContext();
    if (!ctx?.agencyId) {
      throw new ForbiddenException('No agency context');
    }
    return ctx.agencyId;
  }

  // Referenced Property + Unit must belong to the caller's agency, and the unit
  // must belong to that property. Existence-hiding (404) — never leak.
  private async assertPropertyUnitOwned(
    propertyId: string,
    unitId: string,
  ): Promise<void> {
    const agencyId = this.agencyId();
    const property = await this.prisma.property.findFirst({
      where: { id: propertyId, agencyId },
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
    const unit = await this.prisma.unit.findFirst({
      where: { id: unitId, agencyId, propertyId },
    });
    if (!unit) {
      throw new NotFoundException('Unit not found');
    }
  }

  async create(dto: CreateListingDto) {
    await this.assertPropertyUnitOwned(dto.propertyId, dto.unitId);
    const content = contentFromDto(dto);
    const listing = await this.prisma.listing.create({
      data: {
        agencyId: this.agencyId(),
        propertyId: dto.propertyId,
        unitId: dto.unitId,
        title: dto.title,
        monthlyRent: dto.monthlyRent,
        deposit: dto.deposit ?? null,
        // 1:1 content always created alongside the listing.
        content: { create: { ...content, galleryUrls: content.galleryUrls ?? [] } },
      },
      include: LISTING_INCLUDE,
    });
    return flatten(listing);
  }

  // Auto-scoped (findMany) by the tenant middleware. Paginated (default 50,
  // max 100). Excludes ARCHIVED unless includeArchived=true.
  async list(page?: string, pageSize?: string, includeArchived?: string) {
    const take = Math.min(Math.max(parseInt(pageSize ?? '', 10) || 50, 1), 100);
    const skip = (Math.max(parseInt(page ?? '', 10) || 1, 1) - 1) * take;
    const where =
      includeArchived === 'true'
        ? {}
        : { status: { not: 'ARCHIVED' as const } };
    const rows = await this.prisma.listing.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: LISTING_INCLUDE,
    });
    return rows.map(flatten);
  }

  // Single-record op: explicit agencyId ownership guard.
  async getById(id: string) {
    const listing = await this.prisma.listing.findFirst({
      where: { id, agencyId: this.agencyId() },
      include: LISTING_INCLUDE,
    });
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    return flatten(listing);
  }

  async update(id: string, dto: UpdateListingDto) {
    await this.getById(id); // ownership + 404
    const content = contentFromDto(dto);
    const hasContent = Object.values(content).some((v) => v !== undefined);
    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.monthlyRent !== undefined) data.monthlyRent = dto.monthlyRent;
    if (dto.deposit !== undefined) data.deposit = dto.deposit;
    if (hasContent) {
      // Upsert keeps the 1:1 intact even for any legacy listing lacking content.
      data.content = {
        upsert: {
          create: { ...content, galleryUrls: content.galleryUrls ?? [] },
          update: content,
        },
      };
    }
    const listing = await this.prisma.listing.update({
      where: { id },
      data,
      include: LISTING_INCLUDE,
    });
    return flatten(listing);
  }

  // Lifecycle: DRAFT | PAUSED -> PUBLISHED
  async publish(id: string) {
    const listing = await this.getById(id);
    if (!['DRAFT', 'PAUSED'].includes(listing.status)) {
      throw new BadRequestException(
        'Only DRAFT or PAUSED listings can be published',
      );
    }
    const updated = await this.prisma.listing.update({
      where: { id },
      data: { status: 'PUBLISHED', publishedAt: new Date() },
      include: LISTING_INCLUDE,
    });
    // Domain event → existing Activity system (fail-safe, never blocks).
    await this.audit.log(
      domainEvent(DOMAIN_EVENTS.LISTING_PUBLISHED, 'listing', { listingId: id }),
    );
    return flatten(updated);
  }

  // Lifecycle: PUBLISHED -> PAUSED
  async pause(id: string) {
    const listing = await this.getById(id);
    if (listing.status !== 'PUBLISHED') {
      throw new BadRequestException('Only PUBLISHED listings can be paused');
    }
    const updated = await this.prisma.listing.update({
      where: { id },
      data: { status: 'PAUSED' },
      include: LISTING_INCLUDE,
    });
    return flatten(updated);
  }

  // Lifecycle: any -> ARCHIVED (terminal)
  async archive(id: string) {
    await this.getById(id);
    const updated = await this.prisma.listing.update({
      where: { id },
      data: { status: 'ARCHIVED', archivedAt: new Date() },
      include: LISTING_INCLUDE,
    });
    return flatten(updated);
  }

  // ── PUBLIC (no auth, no agency isolation) ──────────────────────────
  // All PUBLISHED listings, cross-agency, safe fields only. Flattened so the
  // public response shape is unchanged by the content split.
  async listPublic() {
    const rows = await publicPrisma.listing.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      take: 100,
      select: PUBLIC_LISTING_SELECT,
    });
    return rows.map(toPublic);
  }

  // A single PUBLISHED listing; 404 for DRAFT/PAUSED/ARCHIVED or unknown id.
  async getPublicById(id: string) {
    const listing = await publicPrisma.listing.findFirst({
      where: { id, status: 'PUBLISHED' },
      select: PUBLIC_LISTING_SELECT,
    });
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    return toPublic(listing);
  }

  // Public marketplace search — PostgreSQL/Prisma only. PUBLISHED-only, safe
  // projection, paginated envelope. Reuses toPublic (same flat shape as the
  // list/detail reads). No schema change; no Rental Core modification.
  async searchPublic(params: {
    q?: string;
    city?: string;
    district?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: 'newest' | 'price_asc' | 'price_desc';
    page?: number;
    pageSize?: number;
  }) {
    const page = Math.max(params.page ?? 1, 1);
    const take = Math.min(Math.max(params.pageSize ?? 20, 1), 50);
    const skip = (page - 1) * take;

    const where: any = { status: 'PUBLISHED' };

    // Price range (Listing.monthlyRent).
    if (params.minPrice != null || params.maxPrice != null) {
      where.monthlyRent = {};
      if (params.minPrice != null) where.monthlyRent.gte = params.minPrice;
      if (params.maxPrice != null) where.monthlyRent.lte = params.maxPrice;
    }

    // City/District live on the FROZEN Property model (not the marketplace
    // domain). Resolve matching propertyIds via a READ-ONLY Property lookup —
    // Property is never modified. No structured city/district on Listing.
    if (params.city || params.district) {
      const props = await publicPrisma.property.findMany({
        where: {
          ...(params.city
            ? { city: { equals: params.city, mode: 'insensitive' as const } }
            : {}),
          ...(params.district
            ? {
                district: {
                  equals: params.district,
                  mode: 'insensitive' as const,
                },
              }
            : {}),
        },
        select: { id: true },
      });
      if (props.length === 0) {
        return { items: [], total: 0, page, pageSize: take };
      }
      where.propertyId = { in: props.map((p) => p.id) };
    }

    // Full-text: ILIKE (contains + insensitive) over Listing.title and
    // ListingContent text (description / neighborhood / publicAddress).
    const term = params.q?.trim();
    if (term) {
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { content: { is: { description: { contains: term, mode: 'insensitive' } } } },
        { content: { is: { neighborhood: { contains: term, mode: 'insensitive' } } } },
        { content: { is: { publicAddress: { contains: term, mode: 'insensitive' } } } },
      ];
    }

    const orderBy: any =
      params.sort === 'price_asc'
        ? { monthlyRent: 'asc' }
        : params.sort === 'price_desc'
          ? { monthlyRent: 'desc' }
          : { publishedAt: 'desc' };

    const [items, total] = await Promise.all([
      publicPrisma.listing.findMany({
        where,
        orderBy,
        skip,
        take,
        select: PUBLIC_LISTING_SELECT,
      }),
      publicPrisma.listing.count({ where }),
    ]);

    return { items: items.map(toPublic), total, page, pageSize: take };
  }
}
