import apiClient, { unwrapData } from "./apiClient";
import { useFinanceStore } from "../stores/useFinanceStore";
import { CreateRecurringPayload, RecurringTransaction } from "../types";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const recurringService = {
  async list(): Promise<RecurringTransaction[]> {
    if (USE_MOCK) {
      const state = useFinanceStore.getState();
      const accMap = new Map(state.accounts.map((a) => [a.id, a.name]));
      const catMap = new Map(state.categories.map((c) => [c.id, c.name]));
      return state.recurring.map((r) => ({
        ...r,
        accountName: accMap.get(r.accountId) ?? "-",
        categoryName: r.categoryId ? catMap.get(r.categoryId) : undefined,
        subcategoryName: r.subcategoryId ? catMap.get(r.subcategoryId) : undefined,
      }));
    }
    const { data } = await apiClient.get("/recurring");
    const result = unwrapData<
      RecurringTransaction[] | { items?: RecurringTransaction[] }
    >(data);
    return Array.isArray(result) ? result : result.items ?? [];
  },

  async create(payload: CreateRecurringPayload): Promise<RecurringTransaction> {
    if (USE_MOCK) {
      return useFinanceStore.getState().createRecurring(payload);
    }
    const { data } = await apiClient.post("/recurring", payload);
    return unwrapData<RecurringTransaction>(data);
  },

  async update(
    id: string,
    payload: Partial<CreateRecurringPayload>
  ): Promise<RecurringTransaction | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().updateRecurring(id, payload);
    }
    const { data } = await apiClient.patch(`/recurring/${id}`, payload);
    return unwrapData<RecurringTransaction>(data);
  },

  async pause(id: string): Promise<RecurringTransaction | null> {
    const { data } = await apiClient.post(`/recurring/${id}/pause`);
    return unwrapData<RecurringTransaction>(data);
  },

  async resume(id: string): Promise<RecurringTransaction | null> {
    const { data } = await apiClient.post(`/recurring/${id}/resume`);
    return unwrapData<RecurringTransaction>(data);
  },

  async toggleStatus(id: string): Promise<RecurringTransaction | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().toggleRecurringStatus(id);
    }
    const items = await this.list();
    const target = items.find((i) => i.id === id);
    if (target?.status === "ACTIVE") {
      return this.pause(id);
    }
    return this.resume(id);
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK) {
      useFinanceStore.getState().deleteRecurring(id);
      return;
    }
    await apiClient.delete(`/recurring/${id}`);
  },
};
