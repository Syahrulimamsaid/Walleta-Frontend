import apiClient, { unwrapData } from "./apiClient";
import { useFinanceStore } from "../stores/useFinanceStore";
import { DashboardSummary, DateFilterPreset } from "../types";
import { getMonthDateRange } from "../utils/formatDate";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export interface DashboardQueryParams {
  preset: DateFilterPreset;
  startDate?: string;
  endDate?: string;
}

export function resolveDateRange(params: DashboardQueryParams): {
  startDate: string;
  endDate: string;
} {
  const now = new Date();
  if (params.preset === "THIS_MONTH") {
    return getMonthDateRange(now.getFullYear(), now.getMonth());
  }
  if (params.preset === "LAST_MONTH") {
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return getMonthDateRange(prev.getFullYear(), prev.getMonth());
  }
  if (params.preset === "THIS_YEAR") {
    return {
      startDate: `${now.getFullYear()}-01-01`,
      endDate: `${now.getFullYear()}-12-31`,
    };
  }
  return {
    startDate: params.startDate || `${now.getFullYear()}-01-01`,
    endDate: params.endDate || `${now.getFullYear()}-12-31`,
  };
}

export const dashboardService = {
  async getSummary(params: DashboardQueryParams): Promise<DashboardSummary> {
    if (USE_MOCK) {
      const state = useFinanceStore.getState();
      const { startDate, endDate } = resolveDateRange(params);

      const totalAssets = state.accounts
        .filter((a) => a.type !== "CREDIT_CARD" && a.type !== "LOAN" && a.balance > 0)
        .reduce((sum, a) => sum + a.balance, 0);

      const ccLiabilities = state.accounts
        .filter((a) => a.type === "CREDIT_CARD")
        .reduce((sum, a) => sum + (a.outstandingBalance ?? 0), 0);

      const debtLiabilities = state.debts
        .filter((d) => d.status !== "SETTLED")
        .reduce((sum, d) => sum + d.remainingAmount, 0);

      const totalLiabilities = ccLiabilities + debtLiabilities;
      const netWorth = totalAssets - totalLiabilities;

      const inRange = state.transactions.filter(
        (t) => t.date >= startDate && t.date <= endDate
      );

      const monthlyIncome = inRange
        .filter((t) => t.type === "INCOME")
        .reduce((sum, t) => sum + t.amount, 0);

      const monthlyExpense = inRange
        .filter((t) => t.type === "EXPENSE")
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        totalAssets,
        totalLiabilities,
        netWorth,
        monthlyIncome,
        monthlyExpense,
        netCashFlow: monthlyIncome - monthlyExpense,
      };
    }

    const { startDate, endDate } = resolveDateRange(params);
    const { data } = await apiClient.get("/dashboard", {
      params: { startDate, endDate },
    });
    const res = unwrapData<Record<string, unknown>>(data);
    const summary = (res.summary as Record<string, number> | undefined) ?? (res as unknown as Record<string, number>);
    return {
      totalAssets: Number(summary.totalAssets ?? 0),
      totalLiabilities: Number(summary.totalLiabilities ?? 0),
      netWorth: Number(summary.netWorth ?? 0),
      monthlyIncome: Number(summary.monthlyIncome ?? summary.income ?? 0),
      monthlyExpense: Number(summary.monthlyExpense ?? summary.expense ?? 0),
      netCashFlow: Number(summary.netCashFlow ?? 0),
    };
  },
};
