import apiClient, { unwrapData } from "./apiClient";
import { useFinanceStore } from "../stores/useFinanceStore";
import { ReportFilter, Transaction } from "../types";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export interface ReportSummary {
  totalIncome: number;
  totalExpense: number;
  netCashFlow: number;
  savingsRate: number;
  transactions: Transaction[];
}

export const reportService = {
  async getMonthlyReport(filter: ReportFilter): Promise<ReportSummary> {
    if (USE_MOCK) {
      const state = useFinanceStore.getState();
      const accMap = new Map(state.accounts.map((a) => [a.id, a]));
      const catMap = new Map(state.categories.map((c) => [c.id, c]));

      const monthStr = String(filter.month ?? 12).padStart(2, "0");
      const prefix = `${filter.year}-${monthStr}`;

      let trxs = state.transactions
        .filter((t) => t.date.startsWith(prefix))
        .map((t) => ({
          ...t,
          accountName: accMap.get(t.accountId)?.name ?? "-",
          accountType: accMap.get(t.accountId)?.type,
          categoryName: t.categoryId ? catMap.get(t.categoryId)?.name : undefined,
        }));

      if (filter.accountId) {
        trxs = trxs.filter((t) => t.accountId === filter.accountId);
      }
      if (filter.accountType) {
        trxs = trxs.filter((t) => t.accountType === filter.accountType);
      }

      const totalIncome = trxs
        .filter((t) => t.type === "INCOME")
        .reduce((s, t) => s + t.amount, 0);
      const totalExpense = trxs
        .filter((t) => t.type === "EXPENSE")
        .reduce((s, t) => s + t.amount, 0);
      const netCashFlow = totalIncome - totalExpense;
      const savingsRate =
        totalIncome > 0 ? Math.round((netCashFlow / totalIncome) * 1000) / 10 : 0;

      return {
        totalIncome,
        totalExpense,
        netCashFlow,
        savingsRate,
        transactions: trxs,
      };
    }

    const { data } = await apiClient.get("/reports/monthly", {
      params: filter,
    });
    const res = unwrapData<Partial<ReportSummary>>(data);
    return {
      totalIncome: Number(res.totalIncome ?? 0),
      totalExpense: Number(res.totalExpense ?? 0),
      netCashFlow: Number(res.netCashFlow ?? 0),
      savingsRate: Number(res.savingsRate ?? 0),
      transactions: res.transactions ?? [],
    };
  },

  async getYearlyReport(filter: ReportFilter): Promise<ReportSummary> {
    if (USE_MOCK) {
      const state = useFinanceStore.getState();
      const accMap = new Map(state.accounts.map((a) => [a.id, a]));
      const catMap = new Map(state.categories.map((c) => [c.id, c]));
      const prefix = `${filter.year}-`;

      let trxs = state.transactions
        .filter((t) => t.date.startsWith(prefix))
        .map((t) => ({
          ...t,
          accountName: accMap.get(t.accountId)?.name ?? "-",
          accountType: accMap.get(t.accountId)?.type,
          categoryName: t.categoryId ? catMap.get(t.categoryId)?.name : undefined,
        }));

      if (filter.accountId) {
        trxs = trxs.filter((t) => t.accountId === filter.accountId);
      }
      if (filter.accountType) {
        trxs = trxs.filter((t) => t.accountType === filter.accountType);
      }

      const totalIncome = trxs
        .filter((t) => t.type === "INCOME")
        .reduce((s, t) => s + t.amount, 0);
      const totalExpense = trxs
        .filter((t) => t.type === "EXPENSE")
        .reduce((s, t) => s + t.amount, 0);
      const netCashFlow = totalIncome - totalExpense;
      const savingsRate =
        totalIncome > 0 ? Math.round((netCashFlow / totalIncome) * 1000) / 10 : 0;

      return {
        totalIncome,
        totalExpense,
        netCashFlow,
        savingsRate,
        transactions: trxs,
      };
    }

    const { data } = await apiClient.get("/reports/yearly", {
      params: filter,
    });
    const res = unwrapData<Partial<ReportSummary>>(data);
    return {
      totalIncome: Number(res.totalIncome ?? 0),
      totalExpense: Number(res.totalExpense ?? 0),
      netCashFlow: Number(res.netCashFlow ?? 0),
      savingsRate: Number(res.savingsRate ?? 0),
      transactions: res.transactions ?? [],
    };
  },
};
