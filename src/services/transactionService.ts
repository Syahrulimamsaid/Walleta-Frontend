import apiClient, { unwrapData } from "./apiClient";
import { useFinanceStore } from "../stores/useFinanceStore";
import {
  CreateTransactionPayload,
  Transaction,
  TransactionFilters,
  UpdateTransactionPayload,
} from "../types";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const transactionService = {
  async list(filters?: TransactionFilters): Promise<Transaction[]> {
    if (USE_MOCK) {
      const state = useFinanceStore.getState();
      const accountMap = new Map(state.accounts.map((a) => [a.id, a]));
      const catMap = new Map(state.categories.map((c) => [c.id, c]));

      let items = state.transactions.map((t) => {
        const acc = accountMap.get(t.accountId);
        const dest = t.destinationAccountId
          ? accountMap.get(t.destinationAccountId)
          : undefined;
        const cat = t.categoryId ? catMap.get(t.categoryId) : undefined;
        const sub = t.subcategoryId ? catMap.get(t.subcategoryId) : undefined;
        return {
          ...t,
          accountName: acc?.name ?? t.accountName ?? "-",
          accountType: acc?.type ?? t.accountType,
          destinationAccountName: dest?.name ?? t.destinationAccountName,
          categoryName: cat?.name ?? t.categoryName,
          subcategoryName: sub?.name ?? t.subcategoryName,
        };
      });

      if (filters?.type && filters.type !== "ALL") {
        items = items.filter((i) => i.type === filters.type);
      }
      if (filters?.accountId) {
        items = items.filter(
          (i) =>
            i.accountId === filters.accountId ||
            i.destinationAccountId === filters.accountId
        );
      }
      if (filters?.accountType) {
        items = items.filter((i) => i.accountType === filters.accountType);
      }
      if (filters?.categoryId) {
        items = items.filter((i) => i.categoryId === filters.categoryId);
      }
      if (filters?.subcategoryId) {
        items = items.filter((i) => i.subcategoryId === filters.subcategoryId);
      }
      if (filters?.source && filters.source !== "ALL") {
        items = items.filter((i) => i.source === filters.source);
      }
      if (filters?.startDate) {
        items = items.filter((i) => i.date >= filters.startDate!);
      }
      if (filters?.endDate) {
        items = items.filter((i) => i.date <= filters.endDate!);
      }
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        items = items.filter(
          (i) =>
            i.description.toLowerCase().includes(q) ||
            (i.accountName ?? "").toLowerCase().includes(q) ||
            (i.categoryName ?? "").toLowerCase().includes(q)
        );
      }

      return items.sort((a, b) => b.date.localeCompare(a.date));
    }

    const params: Record<string, unknown> = {};
    if (filters?.type && filters.type !== "ALL") params.type = filters.type;
    if (filters?.accountId) params.accountId = filters.accountId;
    if (filters?.accountType) params.accountType = filters.accountType;
    if (filters?.categoryId) params.categoryId = filters.categoryId;
    if (filters?.subcategoryId) params.subcategoryId = filters.subcategoryId;
    if (filters?.source && filters.source !== "ALL") params.source = filters.source;
    if (filters?.startDate) params.startDate = filters.startDate;
    if (filters?.endDate) params.endDate = filters.endDate;
    if (filters?.search) params.search = filters.search;
    if (filters?.page) params.page = filters.page;
    if (filters?.limit) params.limit = filters.limit;

    const { data } = await apiClient.get("/transactions", { params });
    const result = unwrapData<Transaction[] | { items?: Transaction[] }>(data);
    return Array.isArray(result) ? result : result.items ?? [];
  },

  async create(payload: CreateTransactionPayload): Promise<Transaction> {
    if (USE_MOCK) {
      return useFinanceStore.getState().createTransaction(payload);
    }
    const { data } = await apiClient.post("/transactions", payload);
    return unwrapData<Transaction>(data);
  },

  async update(
    id: string,
    payload: UpdateTransactionPayload
  ): Promise<Transaction | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().updateTransaction(id, payload);
    }
    const { data } = await apiClient.patch(`/transactions/${id}`, payload);
    return unwrapData<Transaction>(data);
  },

  async confirm(id: string): Promise<Transaction> {
    const { data } = await apiClient.post(`/transactions/${id}/confirm`);
    return unwrapData<Transaction>(data);
  },

  async cancel(id: string): Promise<Transaction> {
    const { data } = await apiClient.post(`/transactions/${id}/cancel`);
    return unwrapData<Transaction>(data);
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK) {
      useFinanceStore.getState().deleteTransaction(id);
      return;
    }
    await apiClient.delete(`/transactions/${id}`);
  },
};
