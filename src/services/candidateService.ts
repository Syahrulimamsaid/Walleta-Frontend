import apiClient, { unwrapData } from "./apiClient";
import { useFinanceStore } from "../stores/useFinanceStore";
import {
  AllocateCandidatePayload,
  CandidateSource,
  Transaction,
  TransactionCandidate,
} from "../types";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const candidateService = {
  async list(source?: CandidateSource | "ALL"): Promise<TransactionCandidate[]> {
    if (USE_MOCK) {
      const items = useFinanceStore.getState().candidates;
      if (!source || source === "ALL") return items;
      return items.filter((c) => c.source === source);
    }
    const { data } = await apiClient.get("/candidates", {
      params: source && source !== "ALL" ? { source } : undefined,
    });
    const result = unwrapData<
      TransactionCandidate[] | { items?: TransactionCandidate[] }
    >(data);
    return Array.isArray(result) ? result : result.items ?? [];
  },

  async allocate(payload: AllocateCandidatePayload): Promise<Transaction> {
    if (USE_MOCK) {
      return useFinanceStore.getState().allocateCandidate(payload);
    }
    const { data } = await apiClient.post(
      `/candidates/${payload.candidateId}/allocate`,
      payload
    );
    return unwrapData<Transaction>(data);
  },

  async ignore(id: string): Promise<void> {
    if (USE_MOCK) {
      useFinanceStore.getState().ignoreCandidate(id);
      return;
    }
    await apiClient.post(`/candidates/${id}/ignore`);
  },
};
