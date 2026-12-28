import apiClient, { unwrapData } from "./apiClient";
import { useFinanceStore } from "../stores/useFinanceStore";
import {
  CreateDebtPayload,
  Debt,
  RecordDebtRepaymentPayload,
} from "../types";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const debtService = {
  async list(): Promise<Debt[]> {
    if (USE_MOCK) {
      const state = useFinanceStore.getState();
      const accMap = new Map(state.accounts.map((a) => [a.id, a.name]));
      return state.debts.map((d) => ({
        ...d,
        payments: d.payments.map((p) => ({
          ...p,
          accountName: accMap.get(p.accountId) ?? "-",
        })),
      }));
    }
    const { data } = await apiClient.get("/debts");
    const result = unwrapData<Debt[] | { items?: Debt[] }>(data);
    return Array.isArray(result) ? result : result.items ?? [];
  },

  async create(payload: CreateDebtPayload): Promise<Debt> {
    if (USE_MOCK) {
      return useFinanceStore.getState().createDebt(payload);
    }
    const { data } = await apiClient.post("/debts", payload);
    return unwrapData<Debt>(data);
  },

  async update(id: string, payload: Partial<CreateDebtPayload>): Promise<Debt | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().updateDebt(id, payload);
    }
    const { data } = await apiClient.patch(`/debts/${id}`, payload);
    return unwrapData<Debt>(data);
  },

  async recordRepayment(payload: RecordDebtRepaymentPayload): Promise<Debt | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().recordDebtRepayment(payload);
    }
    const { data } = await apiClient.post(
      `/debts/${payload.debtId}/repayments`,
      payload
    );
    return unwrapData<Debt>(data);
  },

  async markSettled(id: string): Promise<Debt | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().markDebtSettled(id);
    }
    const { data } = await apiClient.patch(`/debts/${id}`, { status: "SETTLED" });
    return unwrapData<Debt>(data);
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK) {
      useFinanceStore.getState().deleteDebt(id);
      return;
    }
    await apiClient.delete(`/debts/${id}`);
  },
};
