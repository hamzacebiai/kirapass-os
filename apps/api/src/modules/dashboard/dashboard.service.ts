import { Injectable } from '@nestjs/common';
import { TenantPrismaService } from '../../common/prisma/tenant-prisma.service';
import { DashboardSummaryDto } from './dto/dashboard-summary.dto';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: TenantPrismaService) {}

  // Read-only, agency-scoped (tenant middleware count/aggregate'i otomatik scope eder).
  async getSummary(): Promise<DashboardSummaryDto> {
    const now = new Date();
    const d30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      propertyCount,
      unitCount,
      tenantCount,
      activeLeaseCount,
      rentAgg,
      prevRentAgg,
      pendingCount,
      overdueCount,
      prevOverdueCount,
    ] = await Promise.all([
      this.prisma.property.count({ where: { status: { not: 'ARCHIVED' as const } } }),
      this.prisma.unit.count({ where: { status: { not: 'ARCHIVED' as const } } }),
      this.prisma.tenant.count({ where: { status: { not: 'ARCHIVED' as const } } }),
      this.prisma.lease.count({ where: { status: 'ACTIVE' as const } }),
      this.prisma.rentSchedule.aggregate({
        _sum: { amount: true },
        where: { status: { not: 'CANCELLED' as const } },
      }),
      // Comparable prior snapshot: total scheduled rent that already existed 30d ago.
      this.prisma.rentSchedule.aggregate({
        _sum: { amount: true },
        where: { status: { not: 'CANCELLED' as const }, createdAt: { lt: d30 } },
      }),
      this.prisma.rentSchedule.count({ where: { status: 'PENDING' as const } }),
      // Overdue: vadesi geçmiş ve hâlâ PENDING.
      this.prisma.rentSchedule.count({
        where: { status: 'PENDING' as const, dueDate: { lt: now } },
      }),
      // Overdue as of ~30 days ago (due before d30, still pending).
      this.prisma.rentSchedule.count({
        where: { status: 'PENDING' as const, dueDate: { lt: d30 } },
      }),
    ]);

    return {
      agency: { propertyCount, unitCount, tenantCount, activeLeaseCount },
      financial: {
        // RentSchedule.amount Decimal'dir → number'a çevir.
        monthlyRentTotal: Number(rentAgg._sum.amount ?? 0),
        prevMonthTotal: Number(prevRentAgg._sum.amount ?? 0),
        pendingCount,
        overdueCount,
        overdueChange: overdueCount - prevOverdueCount,
      },
      generatedAt: new Date().toISOString(),
    };
  }
}
