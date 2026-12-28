export interface Transfer {
  id: string;
  date: string;
  sourceAccountId: string;
  sourceAccountName?: string;
  destinationAccountId: string;
  destinationAccountName?: string;
  amount: number;
  fee: number;
  description: string;
  notes?: string;
  createdAt: string;
}

export interface CreateTransferPayload {
  date: string;
  sourceAccountId: string;
  destinationAccountId: string;
  amount: number;
  fee: number;
  description: string;
  notes?: string;
}
