import { Injectable, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BadgeType, ScoreCategory } from '@prisma/client';
import { TenantPrismaService } from '../../common/prisma/tenant-prisma.service';
import { CreateScoreEventDto } from './dto/create-score-event.dto';

// ── Fixed scoring rules (hard-coded per spec) ──────────────────────
export const SCORE_POINTS: Record<ScoreCategory, number> = {
  RENT_ONTIME: 6, // due day or earlier → 6, one day late → 0
  MESSAGE_REPLY: 2, // reply within 1h in 08–23 window → 2, else 0
  LOGIN_ACTIVITY: 1, // 3+ logins in the month → 1
  NO_VIOLATION: 1, // no complaint that month → 1
};
export const MAX_MONTHLY_SCORE = 10;

/** All-or-nothing: full category points when met, otherwise zero. */
export function pointsFor(category: ScoreCategory, met: boolean): number {
  return met ? SCORE_POINTS[category] : 0;
}

/** Longest run of months whose monthly score is >= threshold. */
export function maxConsecutive(scores: number[], threshold: number): number {
  let best = 0;
  let cur = 0;
  for (const s of scores) {
    if (s >= threshold) {
      cur += 1;
      best = Math.max(best, cur);
    } else {
      cur = 0;
    }
  }
  return best;
}

/**
 * Platinum: 12 months all perfect (10/10), with AT MOST one "joker" month
 * (a single non-perfect month is forgiven). Two or more non-perfect → not
 * eligible (joker can be used only once).
 */
export function isPlatinumEligible(monthlyPerfect: boolean[]): {
  eligible: boolean;
  jokerUsed: boolean;
} {
  if (monthlyPerfect.length < 12) return { eligible: false, jokerUsed: false };
  const window = monthlyPerfect.slice(0, 12);
  const imperfect = window.filter((p) => !p).length;
  if (imperfect === 0) return { eligible: true, jokerUsed: false };
  if (imperfect === 1) return { eligible: true, jokerUsed: true };
  return { eligible: false, jokerUsed: false };
}

/** Badge thresholds (hard-coded per spec). */
export function badgesEarned(
  scores: number[],
  perfect: boolean[],
): BadgeType[] {
  const badges: BadgeType[] = [];
  if (maxConsecutive(scores, 8) >= 3) badges.push('BRONZE');
  if (maxConsecutive(scores, 8) >= 6) badges.push('SILVER');
  if (maxConsecutive(scores, 9) >= 9) badges.push('GOLD');
  if (isPlatinumEligible(perfect).eligible) badges.push('PLATINUM');
  return badges;
}

@Injectable()
export class ScoreService {
  constructor(private readonly prisma: TenantPrismaService) {}

  // TenantScoreCycle is in TENANT_MODELS → findFirst is agency-scoped.
  private async getAgencyCycle(cycleId: string) {
    const cycle = await this.prisma.tenantScoreCycle.findFirst({
      where: { id: cycleId },
    });
    if (!cycle) throw new NotFoundException('Score cycle not found');
    return cycle;
  }

  async addEvent(dto: CreateScoreEventDto) {
    const cycle = await this.getAgencyCycle(dto.cycleId);
    const points = pointsFor(dto.category, dto.met);
    const event = await this.prisma.scoreEvent.create({
      data: {
        cycleId: cycle.id,
        month: dto.month,
        category: dto.category,
        points,
      },
    });
    await this.recomputeSnapshot(cycle.id, dto.month);
    await this.evaluate(cycle.id, cycle.tenantId, cycle.leaseId, cycle.status);
    return event;
  }

  private async recomputeSnapshot(cycleId: string, month: number) {
    const events = await this.prisma.scoreEvent.findMany({
      where: { cycleId, month },
    });
    const total = Math.min(
      events.reduce((s, e) => s + e.points, 0),
      MAX_MONTHLY_SCORE,
    );
    const isPerfect = total >= MAX_MONTHLY_SCORE;
    await this.prisma.monthlyScoreSnapshot.upsert({
      where: { cycleId_month: { cycleId, month } },
      update: { totalPoints: total, isPerfect, computedAt: new Date() },
      create: { cycleId, month, totalPoints: total, isPerfect },
    });
  }

  private async evaluate(
    cycleId: string,
    tenantId: string,
    leaseId: string,
    status: string,
  ) {
    const snapshots = await this.prisma.monthlyScoreSnapshot.findMany({
      where: { cycleId },
      orderBy: { month: 'asc' },
    });
    const scores = snapshots.map((s) => s.totalPoints);
    const perfect = snapshots.map((s) => s.isPerfect);

    // Award any newly-earned badges (idempotent per tenant + type).
    for (const bt of badgesEarned(scores, perfect)) {
      const exists = await this.prisma.tenantBadge.findFirst({
        where: { tenantId, badgeType: bt },
      });
      if (!exists) {
        await this.prisma.tenantBadge.create({
          data: { tenantId, badgeType: bt },
        });
      }
    }

    // Platinum completion → reward claim (ELIGIBLE, awaits approval) + close.
    const plat = isPlatinumEligible(perfect);
    if (plat.eligible && status === 'ACTIVE') {
      const existing = await this.prisma.rewardClaim.findFirst({
        where: { cycleId },
      });
      if (!existing) {
        const lease = await this.prisma.lease.findFirst({
          where: { id: leaseId },
        });
        await this.prisma.rewardClaim.create({
          data: {
            cycleId,
            tenantId,
            leaseId,
            rentAmount: lease?.rentAmount ?? 0,
            status: 'ELIGIBLE',
          },
        });
      }
      await this.prisma.tenantScoreCycle.updateMany({
        where: { id: cycleId },
        data: { status: 'COMPLETED', jokerUsed: plat.jokerUsed },
      });
    }
  }

  // Monthly cron — runs at 00:00 on the 1st of every month. No request context
  // → not agency-scoped → iterates ALL agencies' active cycles (system job).
  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT)
  async computeMonthlyScores(): Promise<void> {
    const cycles = await this.prisma.tenantScoreCycle.findMany({
      where: { status: 'ACTIVE' },
      include: { lease: true },
    });
    for (const cycle of cycles) {
      await this.computeCycleMonth(cycle);
    }
  }

  // Compute (idempotent) the current month's snapshot for one cycle.
  async computeCycleMonth(cycle: any): Promise<void> {
    const month = new Date().getMonth() + 1; // 1-12
    const existing = await this.prisma.monthlyScoreSnapshot.findUnique({
      where: { cycleId_month: { cycleId: cycle.id, month } },
    });
    if (existing) return;

    const events = await this.prisma.scoreEvent.findMany({
      where: { cycleId: cycle.id, month },
    });
    const totalPoints = Math.min(
      events.reduce((sum, e) => sum + e.points, 0),
      MAX_MONTHLY_SCORE,
    );
    const isPerfect = totalPoints === MAX_MONTHLY_SCORE;

    await this.prisma.monthlyScoreSnapshot.create({
      data: { cycleId: cycle.id, month, totalPoints, isPerfect },
    });
    await this.evaluateBadges(cycle.tenantId, cycle.id);

    // End of the 12-month term → reward (with joker tolerance) or break the cycle.
    if (month === 12) {
      const perfectMonths = await this.prisma.monthlyScoreSnapshot.count({
        where: { cycleId: cycle.id, isPerfect: true },
      });
      const threshold = cycle.jokerUsed ? 11 : 12;
      if (perfectMonths >= threshold) {
        await this.createRewardClaim(cycle);
      } else {
        await this.prisma.tenantScoreCycle.update({
          where: { id: cycle.id },
          data: { status: 'BROKEN' },
        });
      }
    }
  }

  // Record a rent-payment event (invoked best-effort by the payment flow).
  // Idempotent: rent is a monthly signal, so at most ONE RENT_ONTIME event is
  // kept per cycle-month. Repeated payments in the same month (arrears, split
  // payments) never create duplicate events.
  async recordRentPaid(
    tenantId: string,
    leaseId: string,
    onTime: boolean,
  ): Promise<void> {
    const cycle = await this.getOrCreateCycle(tenantId, leaseId);
    const month = new Date().getMonth() + 1;
    const existing = await this.prisma.scoreEvent.count({
      where: { cycleId: cycle.id, month, category: 'RENT_ONTIME' },
    });
    if (existing > 0) return; // deterministic dedup: one rent signal per month
    await this.prisma.scoreEvent.create({
      data: {
        cycleId: cycle.id,
        month,
        category: 'RENT_ONTIME',
        points: onTime ? SCORE_POINTS.RENT_ONTIME : 0,
      },
    });
  }

  // Record a login event; the 3rd login of the month awards the point.
  async recordLogin(tenantId: string, leaseId: string): Promise<void> {
    const cycle = await this.getOrCreateCycle(tenantId, leaseId);
    const month = new Date().getMonth() + 1;
    const existing = await this.prisma.scoreEvent.count({
      where: { cycleId: cycle.id, month, category: 'LOGIN_ACTIVITY' },
    });
    if (existing >= 3) return; // cap at 3 login events/month
    await this.prisma.scoreEvent.create({
      data: { cycleId: cycle.id, month, category: 'LOGIN_ACTIVITY', points: 0 },
    });
    if (existing + 1 === 3) {
      await this.prisma.scoreEvent.create({
        data: {
          cycleId: cycle.id,
          month,
          category: 'LOGIN_ACTIVITY',
          points: SCORE_POINTS.LOGIN_ACTIVITY,
        },
      });
    }
  }

  // Summarized score for the portal (latest cycle). Used by both agency and
  // tenant endpoints; tenantId is always sourced from the caller's identity.
  async getTenantScore(tenantId: string) {
    const cycle = await this.prisma.tenantScoreCycle.findFirst({
      where: { tenantId },
      include: { snapshots: { orderBy: { month: 'asc' } } },
      orderBy: { startedAt: 'desc' },
    });
    if (!cycle) return { score: 0, badge: null, months: [] };
    // Badges belong to the Tenant (not the cycle) → query separately.
    const badges = await this.prisma.tenantBadge.findMany({
      where: { tenantId },
    });
    const totalPoints = cycle.snapshots.reduce((s, m) => s + m.totalPoints, 0);
    const latestBadge = [...badges].sort(
      (a, b) => new Date(b.earnedAt).getTime() - new Date(a.earnedAt).getTime(),
    )[0];
    return {
      score: totalPoints,
      badge: latestBadge?.badgeType ?? null,
      months: cycle.snapshots,
      cycleStatus: cycle.status,
      jokerUsed: cycle.jokerUsed,
    };
  }

  private async getOrCreateCycle(tenantId: string, leaseId: string) {
    const existing = await this.prisma.tenantScoreCycle.findFirst({
      where: { tenantId, leaseId, status: 'ACTIVE' },
    });
    if (existing) return existing;
    const lease = await this.prisma.lease.findUnique({ where: { id: leaseId } });
    if (!lease) throw new NotFoundException('Lease not found');
    return this.prisma.tenantScoreCycle.create({
      data: {
        tenantId,
        leaseId,
        agencyId: lease.agencyId,
        cycleYear: new Date().getFullYear(),
        startedAt: new Date(),
      },
    });
  }

  private async evaluateBadges(tenantId: string, cycleId: string) {
    const snapshots = await this.prisma.monthlyScoreSnapshot.findMany({
      where: { cycleId },
      orderBy: { month: 'asc' },
    });
    const consecutive8Plus = this.consecutiveCount(snapshots, 8);
    const consecutive9Plus = this.consecutiveCount(snapshots, 9);
    const perfect12 = snapshots.filter((s) => s.isPerfect).length;

    let badge: BadgeType | null = null;
    if (perfect12 >= 12) badge = 'PLATINUM';
    else if (consecutive9Plus >= 9) badge = 'GOLD';
    else if (consecutive8Plus >= 6) badge = 'SILVER';
    else if (consecutive8Plus >= 3) badge = 'BRONZE';

    if (badge) {
      const exists = await this.prisma.tenantBadge.findFirst({
        where: { tenantId, badgeType: badge },
      });
      if (!exists) {
        await this.prisma.tenantBadge.create({
          data: { tenantId, badgeType: badge },
        });
      }
    }
  }

  private consecutiveCount(
    snapshots: { totalPoints: number }[],
    minPoints: number,
  ): number {
    let max = 0;
    let current = 0;
    for (const s of snapshots) {
      if (s.totalPoints >= minPoints) {
        current++;
        max = Math.max(max, current);
      } else {
        current = 0;
      }
    }
    return max;
  }

  private async createRewardClaim(cycle: any) {
    const existing = await this.prisma.rewardClaim.findFirst({
      where: { cycleId: cycle.id },
    });
    if (existing) return;
    await this.prisma.rewardClaim.create({
      data: {
        cycleId: cycle.id,
        tenantId: cycle.tenantId,
        leaseId: cycle.leaseId,
        rentAmount: cycle.lease.rentAmount,
        status: 'ELIGIBLE',
      },
    });
    await this.prisma.tenantScoreCycle.update({
      where: { id: cycle.id },
      data: { status: 'COMPLETED' },
    });
  }
}
