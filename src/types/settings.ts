export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "OWNER"
  | "MEMBER"
  | "VIEWER"
  | "USER";

export type PlanTier = "FREE" | "PRO" | "ENTERPRISE";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role?: UserRole | string;
  organizationId?: string;
  organizationName?: string;
  plan?: PlanTier | string;
  permissions?: string[];
}

export interface AppSettings {
  currency: "IDR" | "USD";
  locale: "id-ID" | "en-US";
  dateFormat: "DD/MM/YYYY" | "YYYY-MM-DD" | "MM/DD/YYYY";
  compactNumbers: boolean;
  emailNotifications: boolean;
  debtReminderDays: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
