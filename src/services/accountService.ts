import apiClient, { unwrapData } from "./apiClient";
import { useFinanceStore } from "../stores/useFinanceStore";
import {
  Account,
  AccountType,
  CreateAccountPayload,
  UpdateAccountPayload,
} from "../types";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const accountService = {
  async list(type?: AccountType): Promise<Account[]> {
    if (USE_MOCK) {
      const accounts = useFinanceStore.getState().accounts;
      return type ? accounts.filter((a) => a.type === type) : accounts;
    }
    const { data } = await apiClient.get("/accounts", {
      params: type ? { accountType: type } : undefined,
    });
    const result = unwrapData<Account[] | { items?: Account[] }>(data);
    return Array.isArray(result) ? result : result.items ?? [];
  },

  async getById(id: string): Promise<Account | undefined> {
    if (USE_MOCK) {
      return useFinanceStore.getState().accounts.find((a) => a.id === id);
    }
    const { data } = await apiClient.get(`/accounts/${id}`);
    return unwrapData<Account>(data);
  },

  async getSummary() {
    const { data } = await apiClient.get("/accounts/summary");
    return unwrapData(data);
  },

  async create(payload: CreateAccountPayload): Promise<Account> {
    if (USE_MOCK) {
      return useFinanceStore.getState().createAccount(payload);
    }
    const { data } = await apiClient.post("/accounts", {
      ...payload,
      accountType: payload.type,
      openingBalance: payload.balance,
    });
    return unwrapData<Account>(data);
  },

  async update(id: string, payload: UpdateAccountPayload): Promise<Account | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().updateAccount(id, payload);
    }
    const { data } = await apiClient.patch(`/accounts/${id}`, {
      ...payload,
      ...(payload.type ? { accountType: payload.type } : {}),
    });
    return unwrapData<Account>(data);
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK) {
      useFinanceStore.getState().deleteAccount(id);
      return;
    }
    await apiClient.delete(`/accounts/${id}`);
  },
};
