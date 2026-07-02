export class AgencySummaryDto {
  propertyCount: number;
  unitCount: number;
  tenantCount: number;
  activeLeaseCount: number;
}

export class FinancialSummaryDto {
  monthlyRentTotal: number;
  prevMonthTotal: number; // total scheduled rent as of ~30 days ago (comparable)
  pendingCount: number;
  overdueCount: number;
  overdueChange: number; // overdueCount(now) − overdueCount(~30 days ago)
}

export class DashboardSummaryDto {
  agency: AgencySummaryDto;
  financial: FinancialSummaryDto;
  generatedAt: string;
}
