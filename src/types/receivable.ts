export type ReceivableStatus = "ACTIVE" | "PARTIAL" | "COLLECTED" | "OVERDUE";

export interface ReceivablePayment {
  id: string;
  receivableId: string;
  date: string;
  amount: number;
  accountId: string;
  accountName?: string;
  notes?: string;
}

export interface Receivable {
  id: string;
  debtor: string;
  description: string;
  principalAmount: number;
  remainingAmount: number;
  startDate: string;
  dueDate: string;
  status: ReceivableStatus;
  notes?: string;
  payments: ReceivablePayment[];
  createdAt: string;
}

export interface CreateReceivablePayload {
  debtor: string;
  description: string;
  principalAmount: number;
  startDate: string;
  dueDate: string;
  notes?: string;
}

export interface RecordReceivableCollectionPayload {
  receivableId: string;
  accountId: string;
  amount: number;
  date: string;
  notes?: string;
  isFullCollection?: boolean;
}
