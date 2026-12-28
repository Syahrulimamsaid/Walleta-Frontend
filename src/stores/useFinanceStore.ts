import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Account,
  AllocateCandidatePayload,
  CandidateSource,
  Category,
  CreateAccountPayload,
  CreateCategoryPayload,
  CreateDebtPayload,
  CreateReceivablePayload,
  CreateRecurringPayload,
  CreateTransactionPayload,
  CreateTransferPayload,
  Debt,
  Receivable,
  RecordDebtRepaymentPayload,
  RecordReceivableCollectionPayload,
  RecurringTransaction,
  Transaction,
  TransactionCandidate,
  Transfer,
  UpdateAccountPayload,
  UpdateCategoryPayload,
  UpdateTransactionPayload,
} from "../types";

const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const seedAccounts: Account[] = [
  {
    id: "acc-cash-1",
    name: "Dompet Harian",
    institution: "Tunai",
    type: "CASH",
    balance: 1_250_000,
    status: "ACTIVE",
    notes: "Uang tunai harian di dompet",
    createdAt: "2026-01-01T08:00:00Z",
    updatedAt: "2026-12-15T08:00:00Z",
  },
  {
    id: "acc-bank-1",
    name: "BCA Tahapan",
    institution: "Bank Central Asia",
    type: "BANK",
    balance: 28_500_000,
    status: "ACTIVE",
    accountNumber: "**** 4821",
    notes: "Rekening payroll & transaksi utama",
    createdAt: "2026-01-01T08:00:00Z",
    updatedAt: "2026-12-15T08:00:00Z",
  },
  {
    id: "acc-bank-2",
    name: "Mandiri Tabungan",
    institution: "Bank Mandiri",
    type: "BANK",
    balance: 12_400_000,
    status: "ACTIVE",
    accountNumber: "**** 9104",
    createdAt: "2026-01-01T08:00:00Z",
    updatedAt: "2026-12-15T08:00:00Z",
  },
  {
    id: "acc-cc-1",
    name: "BCA Everyday Card",
    institution: "Bank Central Asia",
    type: "CREDIT_CARD",
    balance: -3_450_000,
    status: "ACTIVE",
    accountNumber: "**** 7732",
    creditLimit: 20_000_000,
    outstandingBalance: 3_450_000,
    availableCredit: 16_550_000,
    billingDate: 20,
    dueDate: 5,
    createdAt: "2026-01-01T08:00:00Z",
    updatedAt: "2026-12-15T08:00:00Z",
  },
  {
    id: "acc-ew-1",
    name: "DANA",
    institution: "DANA Indonesia",
    type: "E_WALLET",
    balance: 1_850_000,
    status: "ACTIVE",
    accountNumber: "0812-****-7890",
    createdAt: "2026-01-01T08:00:00Z",
    updatedAt: "2026-12-15T08:00:00Z",
  },
  {
    id: "acc-ew-2",
    name: "GoPay",
    institution: "GoTo Financial",
    type: "E_WALLET",
    balance: 920_000,
    status: "ACTIVE",
    accountNumber: "0812-****-7890",
    createdAt: "2026-01-01T08:00:00Z",
    updatedAt: "2026-12-15T08:00:00Z",
  },
  {
    id: "acc-sav-1",
    name: "Dana Darurat Jenius",
    institution: "Bank BTPN (Jenius)",
    type: "SAVINGS",
    balance: 45_000_000,
    status: "ACTIVE",
    interestRate: 4.5,
    targetAmount: 60_000_000,
    createdAt: "2026-01-01T08:00:00Z",
    updatedAt: "2026-12-15T08:00:00Z",
  },
  {
    id: "acc-inv-1",
    name: "Bibit Reksa Dana",
    institution: "Bibit.id",
    type: "INVESTMENT",
    balance: 62_500_000,
    status: "ACTIVE",
    interestRate: 7.8,
    createdAt: "2026-01-01T08:00:00Z",
    updatedAt: "2026-12-15T08:00:00Z",
  },
];

const seedCategories: Category[] = [
  // INCOME
  { id: "cat-inc-1", name: "Salary", type: "INCOME", parentId: null, color: "#12B76A", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-inc-2", name: "Business", type: "INCOME", parentId: null, color: "#0BA5EC", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-inc-3", name: "Freelance", type: "INCOME", parentId: null, color: "#465FFF", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-inc-4", name: "Bonus", type: "INCOME", parentId: null, color: "#12B76A", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-inc-5", name: "Investment Return", type: "INCOME", parentId: null, color: "#7A5AF8", createdAt: "2026-01-01T00:00:00Z" },

  // EXPENSE
  { id: "cat-exp-1", name: "Food", type: "EXPENSE", parentId: null, color: "#F04438", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-exp-1-1", name: "Breakfast", type: "EXPENSE", parentId: "cat-exp-1", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-exp-1-2", name: "Lunch", type: "EXPENSE", parentId: "cat-exp-1", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-exp-1-3", name: "Dinner", type: "EXPENSE", parentId: "cat-exp-1", createdAt: "2026-01-01T00:00:00Z" },

  { id: "cat-exp-2", name: "Transportation", type: "EXPENSE", parentId: null, color: "#FB6514", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-exp-2-1", name: "Fuel", type: "EXPENSE", parentId: "cat-exp-2", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-exp-2-2", name: "Parking", type: "EXPENSE", parentId: "cat-exp-2", createdAt: "2026-01-01T00:00:00Z" },

  { id: "cat-exp-3", name: "Household", type: "EXPENSE", parentId: null, color: "#465FFF", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-exp-3-1", name: "Electricity", type: "EXPENSE", parentId: "cat-exp-3", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-exp-3-2", name: "Water", type: "EXPENSE", parentId: "cat-exp-3", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-exp-3-3", name: "Internet", type: "EXPENSE", parentId: "cat-exp-3", createdAt: "2026-01-01T00:00:00Z" },

  { id: "cat-exp-4", name: "Shopping", type: "EXPENSE", parentId: null, color: "#7A5AF8", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-exp-5", name: "Entertainment", type: "EXPENSE", parentId: null, color: "#0BA5EC", createdAt: "2026-01-01T00:00:00Z" },
  { id: "cat-exp-6", name: "Health", type: "EXPENSE", parentId: null, color: "#12B76A", createdAt: "2026-01-01T00:00:00Z" },
];

const seedTransactions: Transaction[] = [
  {
    id: "trx-1",
    type: "INCOME",
    amount: 18_500_000,
    date: "2026-12-01",
    accountId: "acc-bank-1",
    categoryId: "cat-inc-1",
    description: "Gaji Bulanan Desember 2026",
    source: "RECURRING",
    createdAt: "2026-12-01T09:00:00Z",
    updatedAt: "2026-12-01T09:00:00Z",
  },
  {
    id: "trx-2",
    type: "EXPENSE",
    amount: 750_000,
    date: "2026-12-03",
    accountId: "acc-bank-1",
    categoryId: "cat-exp-3",
    subcategoryId: "cat-exp-3-1",
    description: "Token Listrik PLN Desember",
    source: "RECURRING",
    createdAt: "2026-12-03T10:00:00Z",
    updatedAt: "2026-12-03T10:00:00Z",
  },
  {
    id: "trx-3",
    type: "EXPENSE",
    amount: 450_000,
    date: "2026-12-04",
    accountId: "acc-bank-1",
    categoryId: "cat-exp-3",
    subcategoryId: "cat-exp-3-3",
    description: "Tagihan Biznet Home Internet",
    source: "RECURRING",
    createdAt: "2026-12-04T11:00:00Z",
    updatedAt: "2026-12-04T11:00:00Z",
  },
  {
    id: "trx-4",
    type: "TRANSFER",
    amount: 1_500_000,
    fee: 0,
    date: "2026-12-05",
    accountId: "acc-bank-1",
    destinationAccountId: "acc-ew-1",
    description: "Top Up DANA Bulanan",
    source: "MANUAL",
    createdAt: "2026-12-05T13:00:00Z",
    updatedAt: "2026-12-05T13:00:00Z",
  },
  {
    id: "trx-5",
    type: "EXPENSE",
    amount: 125_000,
    date: "2026-12-08",
    accountId: "acc-ew-1",
    categoryId: "cat-exp-1",
    subcategoryId: "cat-exp-1-2",
    description: "Makan Siang Tim Kantor",
    source: "MANUAL",
    createdAt: "2026-12-08T12:30:00Z",
    updatedAt: "2026-12-08T12:30:00Z",
  },
  {
    id: "trx-6",
    type: "INCOME",
    amount: 4_500_000,
    date: "2026-12-10",
    accountId: "acc-bank-2",
    categoryId: "cat-inc-3",
    description: "Proyek UI/UX Dashboard Klien",
    source: "MANUAL",
    createdAt: "2026-12-10T16:00:00Z",
    updatedAt: "2026-12-10T16:00:00Z",
  },
  {
    id: "trx-7",
    type: "EXPENSE",
    amount: 350_000,
    date: "2026-12-12",
    accountId: "acc-cc-1",
    categoryId: "cat-exp-2",
    subcategoryId: "cat-exp-2-1",
    description: "Pertamax Turbo Full Tank",
    source: "MANUAL",
    createdAt: "2026-12-12T17:45:00Z",
    updatedAt: "2026-12-12T17:45:00Z",
  },
  {
    id: "trx-8",
    type: "EXPENSE",
    amount: 1_250_000,
    date: "2026-12-14",
    accountId: "acc-cc-1",
    categoryId: "cat-exp-4",
    description: "Belanja Kebutuhan Rumah Tangga",
    source: "MANUAL",
    createdAt: "2026-12-14T19:00:00Z",
    updatedAt: "2026-12-14T19:00:00Z",
  },
  {
    id: "trx-9",
    type: "EXPENSE",
    amount: 85_000,
    date: "2026-12-15",
    accountId: "acc-cash-1",
    categoryId: "cat-exp-1",
    subcategoryId: "cat-exp-1-1",
    description: "Sarapan & Kopi Pagi",
    source: "MANUAL",
    createdAt: "2026-12-15T08:15:00Z",
    updatedAt: "2026-12-15T08:15:00Z",
  },
  // Previous months for Yearly & Last Month charts
  {
    id: "trx-10",
    type: "INCOME",
    amount: 18_500_000,
    date: "2026-11-01",
    accountId: "acc-bank-1",
    categoryId: "cat-inc-1",
    description: "Gaji Bulanan November 2026",
    source: "RECURRING",
    createdAt: "2026-11-01T09:00:00Z",
    updatedAt: "2026-11-01T09:00:00Z",
  },
  {
    id: "trx-11",
    type: "EXPENSE",
    amount: 6_800_000,
    date: "2026-11-18",
    accountId: "acc-bank-1",
    categoryId: "cat-exp-3",
    description: "Pengeluaran Rumah Tangga November",
    source: "MANUAL",
    createdAt: "2026-11-18T12:00:00Z",
    updatedAt: "2026-11-18T12:00:00Z",
  },
  {
    id: "trx-12",
    type: "INCOME",
    amount: 20_500_000,
    date: "2026-10-01",
    accountId: "acc-bank-1",
    categoryId: "cat-inc-1",
    description: "Gaji & Bonus Oktober 2026",
    source: "MANUAL",
    createdAt: "2026-10-01T09:00:00Z",
    updatedAt: "2026-10-01T09:00:00Z",
  },
  {
    id: "trx-13",
    type: "EXPENSE",
    amount: 7_400_000,
    date: "2026-10-20",
    accountId: "acc-bank-1",
    categoryId: "cat-exp-5",
    description: "Liburan Akhir Pekan Bandung",
    source: "MANUAL",
    createdAt: "2026-10-20T14:00:00Z",
    updatedAt: "2026-10-20T14:00:00Z",
  },
];

const seedTransfers: Transfer[] = [
  {
    id: "trf-1",
    date: "2026-12-05",
    sourceAccountId: "acc-bank-1",
    destinationAccountId: "acc-ew-1",
    amount: 1_500_000,
    fee: 0,
    description: "Top Up DANA Bulanan",
    createdAt: "2026-12-05T13:00:00Z",
  },
  {
    id: "trf-2",
    date: "2026-12-10",
    sourceAccountId: "acc-bank-1",
    destinationAccountId: "acc-sav-1",
    amount: 3_000_000,
    fee: 0,
    description: "Setoran Dana Darurat Desember",
    createdAt: "2026-12-10T14:00:00Z",
  },
];

const seedDebts: Debt[] = [
  {
    id: "debt-1",
    creditor: "Bank Mandiri KPR",
    description: "Cicilan Apartemen Bulan Ke-24",
    principalAmount: 15_000_000,
    remainingAmount: 9_000_000,
    interestRate: 6.5,
    startDate: "2026-06-01",
    dueDate: "2026-12-28",
    status: "PARTIAL",
    accountId: "acc-bank-2",
    payments: [
      {
        id: "dpay-1",
        debtId: "debt-1",
        date: "2026-11-28",
        principalAmount: 6_000_000,
        interestAmount: 180_000,
        accountId: "acc-bank-2",
        notes: "Pembayaran termin 1",
      },
    ],
    createdAt: "2026-06-01T08:00:00Z",
  },
  {
    id: "debt-2",
    creditor: "Rizky Pratama",
    description: "Pinjaman Dana Talangan Laptop",
    principalAmount: 4_000_000,
    remainingAmount: 4_000_000,
    interestRate: 0,
    startDate: "2026-11-15",
    dueDate: "2026-12-22",
    status: "OVERDUE",
    payments: [],
    createdAt: "2026-11-15T10:00:00Z",
  },
];

const seedReceivables: Receivable[] = [
  {
    id: "rec-1",
    debtor: "PT Nusantara Digital",
    description: "Invoice Termin 2 Website Company Profile",
    principalAmount: 8_000_000,
    remainingAmount: 5_000_000,
    startDate: "2026-11-20",
    dueDate: "2026-12-30",
    status: "PARTIAL",
    payments: [
      {
        id: "rpay-1",
        receivableId: "rec-1",
        date: "2026-12-02",
        amount: 3_000_000,
        accountId: "acc-bank-1",
        notes: "DP 37.5%",
      },
    ],
    createdAt: "2026-11-20T09:00:00Z",
  },
  {
    id: "rec-2",
    debtor: "Andi Wijaya",
    description: "Talangan Tiket Pesawat Dinas",
    principalAmount: 1_800_000,
    remainingAmount: 1_800_000,
    startDate: "2026-12-05",
    dueDate: "2026-12-27",
    status: "ACTIVE",
    payments: [],
    createdAt: "2026-12-05T14:00:00Z",
  },
];

const seedRecurring: RecurringTransaction[] = [
  {
    id: "recu-1",
    description: "Gaji Bulanan",
    type: "INCOME",
    amount: 18_500_000,
    accountId: "acc-bank-1",
    categoryId: "cat-inc-1",
    frequency: "MONTHLY",
    startDate: "2026-01-01",
    nextExecution: "2027-01-01",
    status: "ACTIVE",
    executions: [
      {
        id: "exec-1",
        recurringId: "recu-1",
        executedAt: "2026-12-01",
        amount: 18_500_000,
        status: "SUCCESS",
        transactionId: "trx-1",
      },
    ],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "recu-2",
    description: "Internet Bulanan (Biznet)",
    type: "EXPENSE",
    amount: 450_000,
    accountId: "acc-bank-1",
    categoryId: "cat-exp-3",
    subcategoryId: "cat-exp-3-3",
    frequency: "MONTHLY",
    startDate: "2026-01-04",
    nextExecution: "2027-01-04",
    status: "ACTIVE",
    executions: [
      {
        id: "exec-2",
        recurringId: "recu-2",
        executedAt: "2026-12-04",
        amount: 450_000,
        status: "SUCCESS",
        transactionId: "trx-3",
      },
    ],
    createdAt: "2026-01-04T00:00:00Z",
  },
  {
    id: "recu-3",
    description: "Listrik Bulanan PLN",
    type: "EXPENSE",
    amount: 750_000,
    accountId: "acc-bank-1",
    categoryId: "cat-exp-3",
    subcategoryId: "cat-exp-3-1",
    frequency: "MONTHLY",
    startDate: "2026-01-03",
    nextExecution: "2027-01-03",
    status: "ACTIVE",
    executions: [],
    createdAt: "2026-01-03T00:00:00Z",
  },
  {
    id: "recu-4",
    description: "Langganan Spotify & YouTube Premium",
    type: "EXPENSE",
    amount: 129_000,
    accountId: "acc-cc-1",
    categoryId: "cat-exp-5",
    frequency: "MONTHLY",
    startDate: "2026-02-15",
    nextExecution: "2026-12-28",
    status: "PAUSED",
    executions: [],
    createdAt: "2026-02-15T00:00:00Z",
  },
];

const seedCandidates: TransactionCandidate[] = [
  {
    id: "cand-1",
    source: "VOICE",
    status: "PENDING",
    date: "2026-12-15",
    description: "Makan siang menggunakan BCA",
    amount: 25_000,
    suggestedType: "EXPENSE",
    suggestedAccountId: "acc-bank-1",
    suggestedCategoryId: "cat-exp-1",
    suggestedSubcategoryId: "cat-exp-1-2",
    rawText: "Saya tadi makan siang 25 ribu menggunakan BCA.",
    createdAt: "2026-12-15T12:10:00Z",
  },
  {
    id: "cand-2",
    source: "RECEIPT",
    status: "PENDING",
    date: "2026-12-15",
    description: "Belanja Indomaret",
    amount: 125_000,
    suggestedType: "EXPENSE",
    suggestedAccountId: "acc-bank-1",
    suggestedCategoryId: "cat-exp-4",
    rawText: "Merchant: Indomaret | Items: Milk Rp25.000, Bread Rp20.000, Soap Rp30.000, Others Rp50.000",
    createdAt: "2026-12-15T14:20:00Z",
  },
  {
    id: "cand-3",
    source: "EMAIL",
    status: "PENDING",
    date: "2026-12-15",
    description: "Transfer Masuk - notification@bank.com",
    amount: 1_500_000,
    suggestedType: "INCOME",
    suggestedAccountId: "acc-bank-1",
    suggestedCategoryId: "cat-inc-3",
    rawText: "Subject: Transfer Masuk | Sender: notification@bank.com | Amount: Rp1.500.000",
    createdAt: "2026-12-15T16:05:00Z",
  },
];

function applyBalanceEffect(
  accounts: Account[],
  payload: {
    type: string;
    amount: number;
    fee?: number;
    interest?: number;
    accountId: string;
    destinationAccountId?: string;
  },
  reverse = false
): Account[] {
  const mult = reverse ? -1 : 1;
  const totalOut = payload.amount + (payload.fee ?? 0) + (payload.interest ?? 0);

  return accounts.map((acc) => {
    if (acc.id === payload.accountId) {
      let delta = 0;
      if (
        payload.type === "INCOME" ||
        payload.type === "DEBT_DISBURSEMENT" ||
        payload.type === "RECEIVABLE" ||
        payload.type === "REFUND"
      ) {
        delta = payload.amount * mult;
      } else if (
        payload.type === "EXPENSE" ||
        payload.type === "TRANSFER" ||
        payload.type === "DEBT_REPAYMENT"
      ) {
        delta = -totalOut * mult;
      }

      const nextBalance = acc.balance + delta;
      if (acc.type === "CREDIT_CARD") {
        const outstanding = Math.max(0, (acc.outstandingBalance ?? 0) - delta);
        const limit = acc.creditLimit ?? 0;
        return {
          ...acc,
          balance: -outstanding,
          outstandingBalance: outstanding,
          availableCredit: Math.max(0, limit - outstanding),
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ...acc,
        balance: nextBalance,
        updatedAt: new Date().toISOString(),
      };
    }

    if (payload.type === "TRANSFER" && acc.id === payload.destinationAccountId) {
      const delta = payload.amount * mult;
      if (acc.type === "CREDIT_CARD") {
        const outstanding = Math.max(0, (acc.outstandingBalance ?? 0) - delta);
        const limit = acc.creditLimit ?? 0;
        return {
          ...acc,
          balance: -outstanding,
          outstandingBalance: outstanding,
          availableCredit: Math.max(0, limit - outstanding),
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ...acc,
        balance: acc.balance + delta,
        updatedAt: new Date().toISOString(),
      };
    }

    return acc;
  });
}

interface FinanceState {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  transfers: Transfer[];
  debts: Debt[];
  receivables: Receivable[];
  recurring: RecurringTransaction[];
  candidates: TransactionCandidate[];

  // Account actions
  createAccount: (payload: CreateAccountPayload) => Account;
  updateAccount: (id: string, payload: UpdateAccountPayload) => Account | null;
  deleteAccount: (id: string) => void;

  // Category actions
  createCategory: (payload: CreateCategoryPayload) => Category;
  updateCategory: (id: string, payload: UpdateCategoryPayload) => Category | null;
  deleteCategory: (id: string) => void;

  // Transaction actions
  createTransaction: (payload: CreateTransactionPayload) => Transaction;
  updateTransaction: (id: string, payload: UpdateTransactionPayload) => Transaction | null;
  deleteTransaction: (id: string) => void;

  // Transfer actions
  createTransfer: (payload: CreateTransferPayload) => Transfer;

  // Debt actions
  createDebt: (payload: CreateDebtPayload) => Debt;
  updateDebt: (id: string, payload: Partial<CreateDebtPayload>) => Debt | null;
  recordDebtRepayment: (payload: RecordDebtRepaymentPayload) => Debt | null;
  markDebtSettled: (id: string) => Debt | null;
  deleteDebt: (id: string) => void;

  // Receivable actions
  createReceivable: (payload: CreateReceivablePayload) => Receivable;
  updateReceivable: (id: string, payload: Partial<CreateReceivablePayload>) => Receivable | null;
  recordReceivableCollection: (payload: RecordReceivableCollectionPayload) => Receivable | null;
  markReceivableCollected: (id: string) => Receivable | null;
  deleteReceivable: (id: string) => void;

  // Recurring actions
  createRecurring: (payload: CreateRecurringPayload) => RecurringTransaction;
  updateRecurring: (id: string, payload: Partial<CreateRecurringPayload>) => RecurringTransaction | null;
  toggleRecurringStatus: (id: string) => RecurringTransaction | null;
  deleteRecurring: (id: string) => void;

  // Candidate / Automation actions
  addCandidate: (payload: {
    source: CandidateSource;
    date: string;
    description: string;
    amount: number;
    suggestedType: Transaction["type"];
    suggestedAccountId?: string;
    suggestedCategoryId?: string;
    suggestedSubcategoryId?: string;
    rawText?: string;
  }) => TransactionCandidate;
  allocateCandidate: (payload: AllocateCandidatePayload) => Transaction;
  ignoreCandidate: (id: string) => void;

  resetDemoData: () => void;
}

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      accounts: seedAccounts,
      categories: seedCategories,
      transactions: seedTransactions,
      transfers: seedTransfers,
      debts: seedDebts,
      receivables: seedReceivables,
      recurring: seedRecurring,
      candidates: seedCandidates,

      createAccount: (payload) => {
        const now = new Date().toISOString();
        const isCC = payload.type === "CREDIT_CARD";
        const outstanding = isCC ? payload.outstandingBalance ?? 0 : undefined;
        const limit = isCC ? payload.creditLimit ?? 0 : undefined;
        const newAcc: Account = {
          id: uid("acc"),
          name: payload.name,
          institution: payload.institution,
          type: payload.type,
          balance: isCC ? -(outstanding ?? 0) : payload.balance,
          status: payload.status ?? "ACTIVE",
          accountNumber: payload.accountNumber,
          notes: payload.notes,
          creditLimit: limit,
          outstandingBalance: outstanding,
          availableCredit: isCC ? Math.max(0, (limit ?? 0) - (outstanding ?? 0)) : undefined,
          billingDate: payload.billingDate,
          dueDate: payload.dueDate,
          interestRate: payload.interestRate,
          targetAmount: payload.targetAmount,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ accounts: [newAcc, ...s.accounts] }));
        return newAcc;
      },

      updateAccount: (id, payload) => {
        let updated: Account | null = null;
        set((s) => ({
          accounts: s.accounts.map((acc) => {
            if (acc.id !== id) return acc;
            const nextType = payload.type ?? acc.type;
            const isCC = nextType === "CREDIT_CARD";
            const outstanding = isCC
              ? payload.outstandingBalance ?? acc.outstandingBalance ?? 0
              : undefined;
            const limit = isCC ? payload.creditLimit ?? acc.creditLimit ?? 0 : undefined;
            updated = {
              ...acc,
              ...payload,
              balance: isCC ? -(outstanding ?? 0) : payload.balance ?? acc.balance,
              outstandingBalance: outstanding,
              creditLimit: limit,
              availableCredit: isCC
                ? Math.max(0, (limit ?? 0) - (outstanding ?? 0))
                : undefined,
              updatedAt: new Date().toISOString(),
            };
            return updated;
          }),
        }));
        return updated;
      },

      deleteAccount: (id) =>
        set((s) => ({ accounts: s.accounts.filter((a) => a.id !== id) })),

      createCategory: (payload) => {
        const newCat: Category = {
          id: uid("cat"),
          name: payload.name,
          type: payload.type,
          parentId: payload.parentId ?? null,
          color: payload.color,
          icon: payload.icon,
          description: payload.description,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ categories: [...s.categories, newCat] }));
        return newCat;
      },

      updateCategory: (id, payload) => {
        let updated: Category | null = null;
        set((s) => ({
          categories: s.categories.map((cat) => {
            if (cat.id !== id) return cat;
            updated = { ...cat, ...payload };
            return updated;
          }),
        }));
        return updated;
      },

      deleteCategory: (id) =>
        set((s) => ({
          categories: s.categories.filter((c) => c.id !== id && c.parentId !== id),
        })),

      createTransaction: (payload) => {
        const now = new Date().toISOString();
        const trx: Transaction = {
          id: uid("trx"),
          ...payload,
          source: payload.source ?? "MANUAL",
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({
          transactions: [trx, ...s.transactions],
          accounts: applyBalanceEffect(s.accounts, trx, false),
        }));
        return trx;
      },

      updateTransaction: (id, payload) => {
        const existing = get().transactions.find((t) => t.id === id);
        if (!existing) return null;
        const merged: Transaction = {
          ...existing,
          ...payload,
          updatedAt: new Date().toISOString(),
        };
        set((s) => {
          const reverted = applyBalanceEffect(s.accounts, existing, true);
          const applied = applyBalanceEffect(reverted, merged, false);
          return {
            transactions: s.transactions.map((t) => (t.id === id ? merged : t)),
            accounts: applied,
          };
        });
        return merged;
      },

      deleteTransaction: (id) => {
        const existing = get().transactions.find((t) => t.id === id);
        if (!existing) return;
        set((s) => ({
          transactions: s.transactions.filter((t) => t.id !== id),
          accounts: applyBalanceEffect(s.accounts, existing, true),
        }));
      },

      createTransfer: (payload) => {
        const now = new Date().toISOString();
        const trf: Transfer = {
          id: uid("trf"),
          ...payload,
          createdAt: now,
        };
        const trx: Transaction = {
          id: uid("trx"),
          type: "TRANSFER",
          amount: payload.amount,
          fee: payload.fee,
          date: payload.date,
          accountId: payload.sourceAccountId,
          destinationAccountId: payload.destinationAccountId,
          description: payload.description,
          notes: payload.notes,
          source: "MANUAL",
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({
          transfers: [trf, ...s.transfers],
          transactions: [trx, ...s.transactions],
          accounts: applyBalanceEffect(s.accounts, trx, false),
        }));
        return trf;
      },

      createDebt: (payload) => {
        const newDebt: Debt = {
          id: uid("debt"),
          ...payload,
          remainingAmount: payload.principalAmount,
          status: "ACTIVE",
          payments: [],
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ debts: [newDebt, ...s.debts] }));
        return newDebt;
      },

      updateDebt: (id, payload) => {
        let updated: Debt | null = null;
        set((s) => ({
          debts: s.debts.map((d) => {
            if (d.id !== id) return d;
            updated = { ...d, ...payload };
            return updated;
          }),
        }));
        return updated;
      },

      recordDebtRepayment: (payload) => {
        let updated: Debt | null = null;
        const now = new Date().toISOString();
        const paymentId = uid("dpay");
        set((s) => {
          const debts = s.debts.map((d) => {
            if (d.id !== payload.debtId) return d;
            const nextRemaining = payload.isFullSettlement
              ? 0
              : Math.max(0, d.remainingAmount - payload.principalAmount);
            const nextStatus = nextRemaining === 0 ? "SETTLED" : "PARTIAL";
            updated = {
              ...d,
              remainingAmount: nextRemaining,
              status: nextStatus,
              payments: [
                {
                  id: paymentId,
                  debtId: d.id,
                  date: payload.date,
                  principalAmount: payload.principalAmount,
                  interestAmount: payload.interestAmount ?? 0,
                  accountId: payload.accountId,
                  notes: payload.notes,
                },
                ...d.payments,
              ],
            };
            return updated;
          });

          const trx: Transaction = {
            id: uid("trx"),
            type: "DEBT_REPAYMENT",
            amount: payload.principalAmount,
            interest: payload.interestAmount ?? 0,
            date: payload.date,
            accountId: payload.accountId,
            debtId: payload.debtId,
            description: `Pembayaran Utang${updated ? ` - ${updated.creditor}` : ""}`,
            notes: payload.notes,
            source: "MANUAL",
            createdAt: now,
            updatedAt: now,
          };

          return {
            debts,
            transactions: [trx, ...s.transactions],
            accounts: applyBalanceEffect(s.accounts, trx, false),
          };
        });
        return updated;
      },

      markDebtSettled: (id) => {
        let updated: Debt | null = null;
        set((s) => ({
          debts: s.debts.map((d) => {
            if (d.id !== id) return d;
            updated = { ...d, remainingAmount: 0, status: "SETTLED" };
            return updated;
          }),
        }));
        return updated;
      },

      deleteDebt: (id) =>
        set((s) => ({ debts: s.debts.filter((d) => d.id !== id) })),

      createReceivable: (payload) => {
        const newRec: Receivable = {
          id: uid("rec"),
          ...payload,
          remainingAmount: payload.principalAmount,
          status: "ACTIVE",
          payments: [],
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ receivables: [newRec, ...s.receivables] }));
        return newRec;
      },

      updateReceivable: (id, payload) => {
        let updated: Receivable | null = null;
        set((s) => ({
          receivables: s.receivables.map((r) => {
            if (r.id !== id) return r;
            updated = { ...r, ...payload };
            return updated;
          }),
        }));
        return updated;
      },

      recordReceivableCollection: (payload) => {
        let updated: Receivable | null = null;
        const now = new Date().toISOString();
        set((s) => {
          const receivables = s.receivables.map((r) => {
            if (r.id !== payload.receivableId) return r;
            const nextRemaining = payload.isFullCollection
              ? 0
              : Math.max(0, r.remainingAmount - payload.amount);
            updated = {
              ...r,
              remainingAmount: nextRemaining,
              status: nextRemaining === 0 ? "COLLECTED" : "PARTIAL",
              payments: [
                {
                  id: uid("rpay"),
                  receivableId: r.id,
                  date: payload.date,
                  amount: payload.amount,
                  accountId: payload.accountId,
                  notes: payload.notes,
                },
                ...r.payments,
              ],
            };
            return updated;
          });

          const trx: Transaction = {
            id: uid("trx"),
            type: "RECEIVABLE",
            amount: payload.amount,
            date: payload.date,
            accountId: payload.accountId,
            description: `Penerimaan Piutang${updated ? ` - ${updated.debtor}` : ""}`,
            notes: payload.notes,
            source: "MANUAL",
            createdAt: now,
            updatedAt: now,
          };

          return {
            receivables,
            transactions: [trx, ...s.transactions],
            accounts: applyBalanceEffect(s.accounts, trx, false),
          };
        });
        return updated;
      },

      markReceivableCollected: (id) => {
        let updated: Receivable | null = null;
        set((s) => ({
          receivables: s.receivables.map((r) => {
            if (r.id !== id) return r;
            updated = { ...r, remainingAmount: 0, status: "COLLECTED" };
            return updated;
          }),
        }));
        return updated;
      },

      deleteReceivable: (id) =>
        set((s) => ({ receivables: s.receivables.filter((r) => r.id !== id) })),

      createRecurring: (payload) => {
        const newRecu: RecurringTransaction = {
          id: uid("recu"),
          ...payload,
          status: "ACTIVE",
          executions: [],
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ recurring: [newRecu, ...s.recurring] }));
        return newRecu;
      },

      updateRecurring: (id, payload) => {
        let updated: RecurringTransaction | null = null;
        set((s) => ({
          recurring: s.recurring.map((r) => {
            if (r.id !== id) return r;
            updated = { ...r, ...payload };
            return updated;
          }),
        }));
        return updated;
      },

      toggleRecurringStatus: (id) => {
        let updated: RecurringTransaction | null = null;
        set((s) => ({
          recurring: s.recurring.map((r) => {
            if (r.id !== id) return r;
            updated = {
              ...r,
              status: r.status === "ACTIVE" ? "PAUSED" : "ACTIVE",
            };
            return updated;
          }),
        }));
        return updated;
      },

      deleteRecurring: (id) =>
        set((s) => ({ recurring: s.recurring.filter((r) => r.id !== id) })),

      addCandidate: (payload) => {
        const cand: TransactionCandidate = {
          id: uid("cand"),
          status: "PENDING",
          createdAt: new Date().toISOString(),
          ...payload,
        };
        set((s) => ({ candidates: [cand, ...s.candidates] }));
        return cand;
      },

      allocateCandidate: (payload) => {
        const existing = get().candidates.find((c) => c.id === payload.candidateId);
        if (!existing) {
          throw new Error("Candidate tidak ditemukan.");
        }
        if (existing.status === "ALLOCATED") {
          throw new Error(
            "Candidate ini sudah dialokasikan sebelumnya dan tidak dapat dialokasikan ulang."
          );
        }
        const now = new Date().toISOString();
        const trx: Transaction = {
          id: uid("trx"),
          type: payload.type,
          amount: payload.amount,
          date: payload.date,
          accountId: payload.accountId,
          destinationAccountId: payload.destinationAccountId,
          categoryId: payload.categoryId,
          subcategoryId: payload.subcategoryId,
          description: payload.description,
          notes: payload.notes,
          source: existing.source,
          createdAt: now,
          updatedAt: now,
        };

        set((s) => ({
          candidates: s.candidates.map((c) =>
            c.id === payload.candidateId
              ? {
                  ...c,
                  status: "ALLOCATED",
                  allocatedTransactionId: trx.id,
                  allocatedAt: now,
                }
              : c
          ),
          transactions: [trx, ...s.transactions],
          accounts: applyBalanceEffect(s.accounts, trx, false),
        }));

        return trx;
      },

      ignoreCandidate: (id) =>
        set((s) => ({
          candidates: s.candidates.map((c) =>
            c.id === id ? { ...c, status: "IGNORED" } : c
          ),
        })),

      resetDemoData: () =>
        set({
          accounts: seedAccounts,
          categories: seedCategories,
          transactions: seedTransactions,
          transfers: seedTransfers,
          debts: seedDebts,
          receivables: seedReceivables,
          recurring: seedRecurring,
          candidates: seedCandidates,
        }),
    }),
    {
      name: "walleta-finance-storage",
    }
  )
);
