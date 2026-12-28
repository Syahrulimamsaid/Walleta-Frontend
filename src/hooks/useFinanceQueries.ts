import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { accountService } from "../services/accountService";
import { categoryService } from "../services/categoryService";
import { transactionService } from "../services/transactionService";
import { transferService } from "../services/transferService";
import { debtService } from "../services/debtService";
import { receivableService } from "../services/receivableService";
import { recurringService } from "../services/recurringService";
import { candidateService } from "../services/candidateService";
import {
  dashboardService,
  DashboardQueryParams,
} from "../services/dashboardService";
import { reportService } from "../services/reportService";
import {
  AccountType,
  AllocateCandidatePayload,
  CandidateSource,
  CategoryType,
  CreateAccountPayload,
  CreateCategoryPayload,
  CreateDebtPayload,
  CreateReceivablePayload,
  CreateRecurringPayload,
  CreateTransactionPayload,
  CreateTransferPayload,
  RecordDebtRepaymentPayload,
  RecordReceivableCollectionPayload,
  ReportFilter,
  TransactionFilters,
  UpdateAccountPayload,
  UpdateCategoryPayload,
  UpdateTransactionPayload,
} from "../types";

export const financeKeys = {
  accounts: (type?: AccountType) => ["accounts", type ?? "ALL"] as const,
  categories: (type?: CategoryType) => ["categories", type ?? "ALL"] as const,
  transactions: (filters?: TransactionFilters) =>
    ["transactions", filters ?? {}] as const,
  transfers: ["transfers"] as const,
  debts: ["debts"] as const,
  receivables: ["receivables"] as const,
  recurring: ["recurring"] as const,
  candidates: (source?: CandidateSource | "ALL") =>
    ["candidates", source ?? "ALL"] as const,
  dashboard: (params: DashboardQueryParams) => ["dashboard", params] as const,
  monthlyReport: (filter: ReportFilter) => ["reports", "monthly", filter] as const,
  yearlyReport: (filter: ReportFilter) => ["reports", "yearly", filter] as const,
};

export function useAccountsQuery(type?: AccountType) {
  return useQuery({
    queryKey: financeKeys.accounts(type),
    queryFn: () => accountService.list(type),
  });
}

export function useAccountMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["accounts"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const create = useMutation({
    mutationFn: (payload: CreateAccountPayload) => accountService.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success("Akun berhasil ditambahkan");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAccountPayload }) =>
      accountService.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success("Akun berhasil diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => accountService.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success("Akun berhasil dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return { create, update, remove };
}

export function useCategoriesQuery(type?: CategoryType) {
  return useQuery({
    queryKey: financeKeys.categories(type),
    queryFn: () => categoryService.list(type),
  });
}

export function useCategoryMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["categories"] });
    qc.invalidateQueries({ queryKey: ["transactions"] });
  };

  const create = useMutation({
    mutationFn: (payload: CreateCategoryPayload) => categoryService.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success("Kategori berhasil ditambahkan");
    },
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCategoryPayload }) =>
      categoryService.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success("Kategori berhasil diperbarui");
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => categoryService.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success("Kategori berhasil dihapus");
    },
  });

  return { create, update, remove };
}

export function useTransactionsQuery(filters?: TransactionFilters) {
  return useQuery({
    queryKey: financeKeys.transactions(filters),
    queryFn: () => transactionService.list(filters),
  });
}

export function useTransactionMutations() {
  const qc = useQueryClient();
  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ["transactions"] });
    qc.invalidateQueries({ queryKey: ["accounts"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["reports"] });
  };

  const create = useMutation({
    mutationFn: (payload: CreateTransactionPayload) =>
      transactionService.create(payload),
    onSuccess: () => {
      invalidateAll();
      toast.success("Transaksi berhasil dicatat");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateTransactionPayload;
    }) => transactionService.update(id, payload),
    onSuccess: () => {
      invalidateAll();
      toast.success("Transaksi berhasil diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => transactionService.remove(id),
    onSuccess: () => {
      invalidateAll();
      toast.success("Transaksi berhasil dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return { create, update, remove };
}

export function useTransfersQuery() {
  return useQuery({
    queryKey: financeKeys.transfers,
    queryFn: () => transferService.list(),
  });
}

export function useTransferMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTransferPayload) => transferService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: financeKeys.transfers });
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["accounts"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Transfer saldo berhasil");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDebtsQuery() {
  return useQuery({
    queryKey: financeKeys.debts,
    queryFn: () => debtService.list(),
  });
}

export function useDebtMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: financeKeys.debts });
    qc.invalidateQueries({ queryKey: ["transactions"] });
    qc.invalidateQueries({ queryKey: ["accounts"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const create = useMutation({
    mutationFn: (payload: CreateDebtPayload) => debtService.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success("Data utang berhasil ditambahkan");
    },
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateDebtPayload> }) =>
      debtService.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success("Data utang berhasil diperbarui");
    },
  });

  const repay = useMutation({
    mutationFn: (payload: RecordDebtRepaymentPayload) =>
      debtService.recordRepayment(payload),
    onSuccess: () => {
      invalidate();
      toast.success("Pembayaran utang berhasil dicatat");
    },
  });

  const settle = useMutation({
    mutationFn: (id: string) => debtService.markSettled(id),
    onSuccess: () => {
      invalidate();
      toast.success("Utang ditandai lunas");
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => debtService.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success("Data utang dihapus");
    },
  });

  return { create, update, repay, settle, remove };
}

export function useReceivablesQuery() {
  return useQuery({
    queryKey: financeKeys.receivables,
    queryFn: () => receivableService.list(),
  });
}

export function useReceivableMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: financeKeys.receivables });
    qc.invalidateQueries({ queryKey: ["transactions"] });
    qc.invalidateQueries({ queryKey: ["accounts"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const create = useMutation({
    mutationFn: (payload: CreateReceivablePayload) =>
      receivableService.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success("Data piutang berhasil ditambahkan");
    },
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CreateReceivablePayload>;
    }) => receivableService.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success("Data piutang berhasil diperbarui");
    },
  });

  const collect = useMutation({
    mutationFn: (payload: RecordReceivableCollectionPayload) =>
      receivableService.recordCollection(payload),
    onSuccess: () => {
      invalidate();
      toast.success("Penerimaan piutang berhasil dicatat");
    },
  });

  const markCollected = useMutation({
    mutationFn: (id: string) => receivableService.markCollected(id),
    onSuccess: () => {
      invalidate();
      toast.success("Piutang ditandai lunas");
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => receivableService.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success("Data piutang dihapus");
    },
  });

  return { create, update, collect, markCollected, remove };
}

export function useRecurringQuery() {
  return useQuery({
    queryKey: financeKeys.recurring,
    queryFn: () => recurringService.list(),
  });
}

export function useRecurringMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: financeKeys.recurring });

  const create = useMutation({
    mutationFn: (payload: CreateRecurringPayload) => recurringService.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success("Transaksi berulang berhasil dibuat");
    },
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CreateRecurringPayload>;
    }) => recurringService.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success("Transaksi berulang diperbarui");
    },
  });

  const toggle = useMutation({
    mutationFn: (id: string) => recurringService.toggleStatus(id),
    onSuccess: () => {
      invalidate();
      toast.success("Status transaksi berulang diubah");
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => recurringService.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success("Transaksi berulang dihapus");
    },
  });

  return { create, update, toggle, remove };
}

export function useCandidatesQuery(source?: CandidateSource | "ALL") {
  return useQuery({
    queryKey: financeKeys.candidates(source),
    queryFn: () => candidateService.list(source),
  });
}

export function useCandidateMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["candidates"] });
    qc.invalidateQueries({ queryKey: ["transactions"] });
    qc.invalidateQueries({ queryKey: ["accounts"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["reports"] });
  };

  const allocate = useMutation({
    mutationFn: (payload: AllocateCandidatePayload) =>
      candidateService.allocate(payload),
    onSuccess: () => {
      invalidate();
      toast.success("Candidate berhasil dialokasikan menjadi transaksi resmi");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const ignore = useMutation({
    mutationFn: (id: string) => candidateService.ignore(id),
    onSuccess: () => {
      invalidate();
      toast.success("Candidate diabaikan");
    },
  });

  return { allocate, ignore };
}

export function useDashboardSummaryQuery(params: DashboardQueryParams) {
  return useQuery({
    queryKey: financeKeys.dashboard(params),
    queryFn: () => dashboardService.getSummary(params),
  });
}

export function useMonthlyReportQuery(filter: ReportFilter) {
  return useQuery({
    queryKey: financeKeys.monthlyReport(filter),
    queryFn: () => reportService.getMonthlyReport(filter),
  });
}

export function useYearlyReportQuery(filter: ReportFilter) {
  return useQuery({
    queryKey: financeKeys.yearlyReport(filter),
    queryFn: () => reportService.getYearlyReport(filter),
  });
}
