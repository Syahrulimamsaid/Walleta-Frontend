import apiClient, { unwrapData } from "./apiClient";
import { useFinanceStore } from "../stores/useFinanceStore";
import {
  CreateReceivablePayload,
  Receivable,
  RecordReceivableCollectionPayload,
} from "../types";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const receivableService = {
  async list(): Promise<Receivable[]> {
    if (USE_MOCK) {
      const state = useFinanceStore.getState();
      const accMap = new Map(state.accounts.map((a) => [a.id, a.name]));
      return state.receivables.map((r) => ({
        ...r,
        payments: r.payments.map((p) => ({
          ...p,
          accountName: accMap.get(p.accountId) ?? "-",
        })),
      }));
    }
    const { data } = await apiClient.get("/receivables");
    const result = unwrapData<Receivable[] | { items?: Receivable[] }>(data);
    return Array.isArray(result) ? result : result.items ?? [];
  },

  async create(payload: CreateReceivablePayload): Promise<Receivable> {
    if (USE_MOCK) {
      return useFinanceStore.getState().createReceivable(payload);
    }
    const { data } = await apiClient.post("/receivables", payload);
    return unwrapData<Receivable>(data);
  },

  async update(
    id: string,
    payload: Partial<CreateReceivablePayload>
  ): Promise<Receivable | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().updateReceivable(id, payload);
    }
    const { data } = await apiClient.patch(`/receivables/${id}`, payload);
    return unwrapData<Receivable>(data);
  },

  async recordCollection(
    payload: RecordReceivableCollectionPayload
  ): Promise<Receivable | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().recordReceivableCollection(payload);
    }
    const { data } = await apiClient.post(
      `/receivables/${payload.receivableId}/collections`,
      payload
    );
    return unwrapData<Receivable>(data);
  },

  async markCollected(id: string): Promise<Receivable | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().markReceivableCollected(id);
    }
    const { data } = await apiClient.patch(`/receivables/${id}`, {
      status: "COLLECTED",
    });
    return unwrapData<Receivable>(data);
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK) {
      useFinanceStore.getState().deleteReceivable(id);
      return;
    }
    await apiClient.delete(`/receivables/${id}`);
  },
};
