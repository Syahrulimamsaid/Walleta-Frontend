import apiClient, { unwrapData } from "./apiClient";
import { useFinanceStore } from "../stores/useFinanceStore";
import {
  Category,
  CategoryType,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from "../types";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const categoryService = {
  async list(type?: CategoryType): Promise<Category[]> {
    if (USE_MOCK) {
      const cats = useFinanceStore.getState().categories;
      return type ? cats.filter((c) => c.type === type) : cats;
    }
    const { data } = await apiClient.get("/categories", {
      params: type ? { type } : undefined,
    });
    const result = unwrapData<Category[] | { items?: Category[] }>(data);
    return Array.isArray(result) ? result : result.items ?? [];
  },

  async getTree(): Promise<Category[]> {
    const { data } = await apiClient.get("/categories/tree");
    return unwrapData<Category[]>(data);
  },

  async create(payload: CreateCategoryPayload): Promise<Category> {
    if (USE_MOCK) {
      return useFinanceStore.getState().createCategory(payload);
    }
    if (payload.parentId) {
      const { data } = await apiClient.post(
        `/categories/${payload.parentId}/subcategories`,
        payload
      );
      return unwrapData<Category>(data);
    }
    const { data } = await apiClient.post("/categories", payload);
    return unwrapData<Category>(data);
  },

  async update(id: string, payload: UpdateCategoryPayload): Promise<Category | null> {
    if (USE_MOCK) {
      return useFinanceStore.getState().updateCategory(id, payload);
    }
    const { data } = await apiClient.patch(`/categories/${id}`, payload);
    return unwrapData<Category>(data);
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK) {
      useFinanceStore.getState().deleteCategory(id);
      return;
    }
    await apiClient.delete(`/categories/${id}`);
  },
};
