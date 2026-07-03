import { Injectable, NotFoundException } from '@nestjs/common';
import { TenantPrismaService } from '../../common/prisma/tenant-prisma.service';
import { getRequestContext } from '../../common/request-context';
import { randomBytes } from 'node:crypto';

@Injectable()
export class TenantProfileService {
  constructor(private readonly prisma: TenantPrismaService) {}

  async getOrCreate(tenantId: string) {
    const existing = await this.prisma.tenantPublicProfile.findUnique({
      where: { tenantId },
    });
    if (existing) return existing;
    const slug = 'trust-' + randomBytes(4).toString('hex');
    return this.prisma.tenantPublicProfile.create({
      data: { tenantId, shareableSlug: slug },
    });
  }

  async update(tenantId: string, dto: any) {
    return this.prisma.tenantPublicProfile.update({
      where: { tenantId },
      data: dto,
    });
  }

  async getPublicBySlug(slug: string) {
    const profile = await this.prisma.tenantPublicProfile.findUnique({
      where: { shareableSlug: slug },
      include: { tenant: { include: { badges: true, scoreCycles: { include: { snapshots: true }, take: 1, orderBy: { startedAt: 'desc' } } } } },
    });
    if (!profile || !profile.isPublic) throw new NotFoundException('Profile not found');
    const cycle = profile.tenant.scoreCycles[0];
    const totalPoints = cycle?.snapshots.reduce((s, m) => s + m.totalPoints, 0) ?? 0;
    const latestBadge = profile.tenant.badges.sort(
      (a, b) => new Date(b.earnedAt).getTime() - new Date(a.earnedAt).getTime()
    )[0];
    return {
      slug,
      badge: profile.showBadges ? (latestBadge?.badgeType ?? null) : null,
      score: profile.showScore ? totalPoints : null,
      months: profile.showScore ? (cycle?.snapshots ?? []) : [],
      name: profile.showName
        ? `${profile.tenant.firstName} ${profile.tenant.lastName[0]}.`
        : null,
    };
  }

  async getMyProfile(tenantId: string) {
    return this.getOrCreate(tenantId);
  }
}