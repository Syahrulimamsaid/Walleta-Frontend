export type DebtStatus = "ACTIVE" | "PARTIAL" | "SETTLED" | "OVERDUE";

export interface DebtPayment {
  id: string;
  debtId: string;
  date: string;
  principalAmount: number;
  interestAmount: number;
  accountId: string;
  accountName?: string;
  notes?: string;
}

export interface Debt {
  id: string;
  creditor: string;
  description: string;
  principalAmount: number;
  remainingAmount: number;
  interestRate?: number;
  startDate: string;
  dueDate: string;
  status: DebtStatus;
  accountId?: string;
  notes?: string;
  payments: DebtPayment[];
  createdAt: string;
}

export interface CreateDebtPayload {
  creditor: string;
  description: string;
  principalAmount: number;
  interestRate?: number;
  startDate: string;
  dueDate: string;
  accountId?: string;
  notes?: string;
}

export interface RecordDebtRepaymentPayload {
  debtId: string;
  accountId: string;
  principalAmount: number;
  interestAmount?: number;
  date: string;
  notes?: string;
  isFullSettlement?: boolean;
}
