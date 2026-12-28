export type AccountType =
  | "CASH"
  | "BANK"
  | "CREDIT_CARD"
  | "E_WALLET"
  | "SAVINGS"
  | "INVESTMENT"
  | "LOAN"
  | "RECEIVABLE";

export type AccountStatus = "ACTIVE" | "INACTIVE" | "FROZEN";

export interface Account {
  id: string;
  name: string;
  institution: string;
  type: AccountType;
  balance: number;
  status: AccountStatus;
  accountNumber?: string;
  notes?: string;
  // Credit Card specific
  creditLimit?: number;
  outstandingBalance?: number;
  availableCredit?: number;
  billingDate?: number; // Day of month (1-31)
  dueDate?: number; // Day of month (1-31)
  // Investment / Savings specific
  interestRate?: number;
  targetAmount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountPayload {
  name: string;
  institution: string;
  type: AccountType;
  balance: number;
  status?: AccountStatus;
  accountNumber?: string;
  notes?: string;
  creditLimit?: number;
  outstandingBalance?: number;
  billingDate?: number;
  dueDate?: number;
  interestRate?: number;
  targetAmount?: number;
}

export type UpdateAccountPayload = Partial<CreateAccountPayload>;
