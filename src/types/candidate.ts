import { TransactionType } from "./transaction";

export type CandidateSource = "VOICE" | "RECEIPT" | "EMAIL";
export type CandidateStatus = "PENDING" | "ALLOCATED" | "IGNORED";

export interface TransactionCandidate {
  id: string;
  source: CandidateSource;
  status: CandidateStatus;
  date: string;
  description: string;
  amount: number;
  suggestedType: TransactionType;
  suggestedAccountId?: string;
  suggestedCategoryId?: string;
  suggestedSubcategoryId?: string;
  rawText?: string;
  metadata?: Record<string, unknown>;
  allocatedTransactionId?: string;
  allocatedAt?: string;
  createdAt: string;
}

export interface AllocateCandidatePayload {
  candidateId: string;
  transactionType: TransactionType;
  amount: number;
  date: string;
  accountId: string;
  destinationAccountId?: string;
  categoryId?: string;
  subcategoryId?: string;
  description: string;
  notes?: string;
}
