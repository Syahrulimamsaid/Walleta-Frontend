export type TransactionType =
  | "INCOME"
  | "EXPENSE"
  | "TRANSFER"
  | "DEBT_DISBURSEMENT"
  | "DEBT_REPAYMENT"
  | "RECEIVABLE"
  | "REFUND";

export type TransactionSource =
  | "MANUAL"
  | "VOICE"
  | "RECEIPT"
  | "EMAIL"
  | "RECURRING";

export interface Transaction {
  id: string;
  transactionType: TransactionType;
  amount: number;
  fee?: number;
  interest?: number;
  date: string; // ISO date YYYY-MM-DD
  accountId: string;
  accountName?: string;
  accountType?: string;
  destinationAccountId?: string;
  destinationAccountName?: string;
  categoryId?: string;
  categoryName?: string;
  subcategoryId?: string;
  subcategoryName?: string;
  description: string;
  notes?: string;
  source: TransactionSource;
  // Debt / Refund relations
  debtId?: string;
  creditorName?: string;
  originalTransactionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionFilters {
  search?: string;
  type?: TransactionType | "ALL";
  categoryId?: string;
  subcategoryId?: string;
  accountId?: string;
  accountType?: string;
  source?: TransactionSource | "ALL";
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface CreateTransactionPayload {
  transactionType: TransactionType;
  amount: number;
  fee?: number;
  interest?: number;
  date: string;
  accountId: string;
  destinationAccountId?: string;
  categoryId?: string;
  subcategoryId?: string;
  description: string;
  notes?: string;
  source?: TransactionSource;
  debtId?: string;
  creditorName?: string;
  originalTransactionId?: string;
}

export type UpdateTransactionPayload = Partial<CreateTransactionPayload>;
