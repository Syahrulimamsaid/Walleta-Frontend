export type CategoryType = "INCOME" | "EXPENSE";

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  parentId: string | null;
  icon?: string;
  color?: string;
  description?: string;
  children?: Category[];
  createdAt: string;
}

export interface CreateCategoryPayload {
  name: string;
  type: CategoryType;
  parentId?: string | null;
  icon?: string;
  color?: string;
  description?: string;
}

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;
