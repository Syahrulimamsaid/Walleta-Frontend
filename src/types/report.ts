export type DateFilterPreset =
  | "THIS_MONTH"
  | "LAST_MONTH"
  | "THIS_YEAR"
  | "CUSTOM";

export interface DashboardSummary {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  monthlyIncome: number;
  monthlyExpense: number;
  netCashFlow: number;
}

export interface ReportFilter {
  year: number;
  month?: number; // 1-12
  accountId?: string;
  accountType?: string;
}
