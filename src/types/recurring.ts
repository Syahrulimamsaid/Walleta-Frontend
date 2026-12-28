import { TransactionType } from "./transaction";

export type RecurringFrequency = "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";
export type RecurringStatus = "ACTIVE" | "PAUSED";

export interface RecurringExecution {
  id: string;
  recurringId: string;
  executedAt: string;
  amount: number;
  status: "SUCCESS" | "FAILED";
  transactionId?: string;
}

export interface RecurringTransaction {
  id: string;
  description: string;
  transactionType: TransactionType;
  amount: number;
  accountId: string;
  accountName?: string;
  destinationAccountId?: string;
  categoryId?: string;
  categoryName?: string;
  subcategoryId?: string;
  subcategoryName?: string;
  frequency: RecurringFrequency;
  startDate: string;
  nextExecution: string;
  status: RecurringStatus;
  notes?: string;
  executions: RecurringExecution[];
  createdAt: string;
}

export interface CreateRecurringPayload {
  description: string;
  transactionType: TransactionType;
  amount: number;
  accountId: string;
  destinationAccountId?: string;
  categoryId?: string;
  subcategoryId?: string;
  frequency: RecurringFrequency;
  startDate: string;
  nextExecution: string;
  notes?: string;
}
