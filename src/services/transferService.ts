import apiClient, { unwrapData } from "./apiClient";
import { useFinanceStore } from "../stores/useFinanceStore";
import { CreateTransferPayload, Transfer } from "../types";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const transferService = {
  async list(): Promise<Transfer[]> {
    if (USE_MOCK) {
      const state = useFinanceStore.getState();
      const accMap = new Map(state.accounts.map((a) => [a.id, a.name]));
      return state.transfers
        .map((t) => ({
          ...t,
          sourceAccountName: accMap.get(t.sourceAccountId) ?? "-",
          destinationAccountName: accMap.get(t.destinationAccountId) ?? "-",
        }))
        .sort((a, b) => b.date.localeCompare(a.date));
    }
    const { data } = await apiClient.get("/transfers");
    const result = unwrapData<Transfer[] | { items?: Transfer[] }>(data);
    return Array.isArray(result) ? result : result.items ?? [];
  },

  async create(payload: CreateTransferPayload): Promise<Transfer> {
    if (USE_MOCK) {
      return useFinanceStore.getState().createTransfer(payload);
    }
    const { data } = await apiClient.post("/transfers", payload);
    return unwrapData<Transfer>(data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/transfers/${id}`);
  },
};
