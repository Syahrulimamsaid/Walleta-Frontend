import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { FilterBar } from "../../components/common/FilterBar";
import { TransactionTable } from "../../components/tables/TransactionTable";
import { Pagination } from "../../components/common/Pagination";
import { FormModal } from "../../components/common/FormModal";
import { DetailDrawer } from "../../components/common/DetailDrawer";
import { ConfirmationModal } from "../../components/common/ConfirmationModal";
import { StatusBadge, getTransactionTone } from "../../components/common/StatusBadge";
import { TransactionForm } from "../../components/forms/TransactionForm";
import { TableSkeleton } from "../../components/common/LoadingSkeleton";
import Button from "../../components/ui/button/Button";
import {
  useAccountsQuery,
  useCategoriesQuery,
  useTransactionMutations,
  useTransactionsQuery,
} from "../../hooks/useFinanceQueries";
import {
  Transaction,
  TransactionSource,
  TransactionType,
} from "../../types";
import { formatIDR } from "../../utils/formatCurrency";
import { formatDateID } from "../../utils/formatDate";

type TabKey =
  | "ALL"
  | "INCOME"
  | "EXPENSE"
  | "TRANSFER"
  | "DEBT"
  | "RECEIVABLE"
  | "REFUND";

interface TransactionsPageProps {
  defaultTab?: TabKey;
  pageTitle?: string;
}

const PAGE_SIZE = 10;

export default function TransactionsPage({
  defaultTab = "ALL",
  pageTitle = "All Transactions",
}: TransactionsPageProps) {
  const [activeTab, setActiveTab] = useState<TabKey>(defaultTab);
  const [search, setSearch] = useState("");
  const [accountId, setAccountId] = useState("");
  const [accountType, setAccountType] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [source, setSource] = useState<TransactionSource | "ALL">("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [viewing, setViewing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);

  const { data: accounts = [] } = useAccountsQuery();
  const { data: categories = [] } = useCategoriesQuery();
  const { data: allTrxs = [], isLoading } = useTransactionsQuery({
    search: search || undefined,
    accountId: accountId || undefined,
    accountType: accountType || undefined,
    categoryId: categoryId || undefined,
    subcategoryId: subcategoryId || undefined,
    source,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  });

  const { create, update, remove } = useTransactionMutations();

  const tabFiltered = useMemo(() => {
    if (activeTab === "ALL") return allTrxs;
    if (activeTab === "DEBT") {
      return allTrxs.filter(
        (t) => t.transactionType === "DEBT_DISBURSEMENT" || t.transactionType === "DEBT_REPAYMENT"
      );
    }
    return allTrxs.filter((t) => t.transactionType === activeTab);
  }, [allTrxs, activeTab]);

  const totalPages = Math.max(1, Math.ceil(tabFiltered.length / PAGE_SIZE));
  const pagedTrxs = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return tabFiltered.slice(start, start + PAGE_SIZE);
  }, [tabFiltered, page]);

  const parentCategories = categories.filter((c) => !c.parentId);
  const subcategories = categories.filter(
    (c) => c.parentId && (!categoryId || c.parentId === categoryId)
  );

  const resetFilters = () => {
    setSearch("");
    setAccountId("");
    setAccountType("");
    setCategoryId("");
    setSubcategoryId("");
    setSource("ALL");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const defaultFormType: TransactionType =
    activeTab === "INCOME"
      ? "INCOME"
      : activeTab === "TRANSFER"
      ? "TRANSFER"
      : activeTab === "RECEIVABLE"
      ? "RECEIVABLE"
      : activeTab === "REFUND"
      ? "REFUND"
      : activeTab === "DEBT"
      ? "DEBT_REPAYMENT"
      : "EXPENSE";

  return (
    <>
      <PageMeta
        title={`${pageTitle} | Walleta`}
        description="Manajemen Transaksi Keuangan"
      />
      <PageBreadcrumb pageTitle={pageTitle} />

      {/* Tabs + Add button */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-gray-200 bg-white p-1.5 dark:border-gray-800 dark:bg-white/[0.03]">
          {(
            [
              { key: "ALL", label: "All" },
              { key: "INCOME", label: "Income" },
              { key: "EXPENSE", label: "Expense" },
              { key: "TRANSFER", label: "Transfer" },
              { key: "DEBT", label: "Debt" },
              { key: "RECEIVABLE", label: "Receivable" },
              { key: "REFUND", label: "Refund" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === tab.key
                  ? "bg-brand-500 text-white"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Button
          size="sm"
          startIcon={<Plus className="h-4 w-4" />}
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          Tambah Transaksi
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <FilterBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Cari deskripsi, akun, atau kategori..."
          onReset={resetFilters}
        >
          <select
            value={accountId}
            onChange={(e) => {
              setAccountId(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-gray-300 bg-transparent px-3 text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          >
            <option value="">Semua Akun</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <select
            value={accountType}
            onChange={(e) => {
              setAccountType(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-gray-300 bg-transparent px-3 text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          >
            <option value="">Semua Tipe Akun</option>
            <option value="CASH">CASH</option>
            <option value="BANK">BANK</option>
            <option value="CREDIT_CARD">CREDIT_CARD</option>
            <option value="E_WALLET">E_WALLET</option>
            <option value="SAVINGS">SAVINGS</option>
            <option value="INVESTMENT">INVESTMENT</option>
          </select>

          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setSubcategoryId("");
              setPage(1);
            }}
            className="h-10 rounded-lg border border-gray-300 bg-transparent px-3 text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          >
            <option value="">Semua Kategori</option>
            {parentCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.type})
              </option>
            ))}
          </select>

          <select
            value={subcategoryId}
            onChange={(e) => {
              setSubcategoryId(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-gray-300 bg-transparent px-3 text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          >
            <option value="">Semua Subkategori</option>
            {subcategories.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={source}
            onChange={(e) => {
              setSource(e.target.value as TransactionSource | "ALL");
              setPage(1);
            }}
            className="h-10 rounded-lg border border-gray-300 bg-transparent px-3 text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          >
            <option value="ALL">Semua Source</option>
            <option value="MANUAL">MANUAL</option>
            <option value="VOICE">VOICE</option>
            <option value="RECEIPT">RECEIPT</option>
            <option value="EMAIL">EMAIL</option>
            <option value="RECURRING">RECURRING</option>
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-10 rounded-lg border border-gray-300 bg-transparent px-2.5 text-xs dark:border-gray-700 dark:text-white"
            title="Dari tanggal"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-10 rounded-lg border border-gray-300 bg-transparent px-2.5 text-xs dark:border-gray-700 dark:text-white"
            title="Sampai tanggal"
          />
        </FilterBar>
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton />
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <TransactionTable
            transactions={pagedTrxs}
            onView={(t) => setViewing(t)}
            onEdit={(t) => {
              setEditing(t);
              setModalOpen(true);
            }}
            onDelete={(t) => setDeleting(t)}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={tabFiltered.length}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Create / Edit Modal */}
      <FormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit Transaksi" : "Catat Transaksi Baru"}
        subtitle="Field form menyesuaikan jenis transaksi yang dipilih."
      >
        <TransactionForm
          defaultValues={
            editing
              ? {
                  transactionType: editing.transactionType,
                  amount: editing.amount,
                  fee: editing.fee ?? 0,
                  interest: editing.interest ?? 0,
                  date: editing.date,
                  accountId: editing.accountId,
                  destinationAccountId: editing.destinationAccountId ?? "",
                  categoryId: editing.categoryId ?? "",
                  subcategoryId: editing.subcategoryId ?? "",
                  debtId: editing.debtId ?? "",
                  creditorName: editing.creditorName ?? "",
                  originalTransactionId: editing.originalTransactionId ?? "",
                  description: editing.description,
                  notes: editing.notes ?? "",
                }
              : { transactionType: defaultFormType }
          }
          isSubmitting={create.isPending || update.isPending}
          onSubmit={(payload) => {
            if (editing) {
              update.mutate(
                { id: editing.id, payload },
                {
                  onSuccess: () => {
                    setModalOpen(false);
                    setEditing(null);
                  },
                }
              );
            } else {
              create.mutate(payload, {
                onSuccess: () => setModalOpen(false),
              });
            }
          }}
          onCancel={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      </FormModal>

      {/* Detail Drawer */}
      <DetailDrawer
        isOpen={!!viewing}
        onClose={() => setViewing(null)}
        title="Detail Transaksi"
        subtitle={viewing ? formatDateID(viewing.date) : undefined}
      >
        {viewing && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/60">
              <StatusBadge
                label={viewing.transactionType}
                tone={getTransactionTone(viewing.transactionType)}
              />
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {formatIDR(viewing.amount)}
              </p>
              <p className="mt-1 text-gray-600 dark:text-gray-300">
                {viewing.description}
              </p>
            </div>
            <dl className="divide-y divide-gray-100 dark:divide-gray-800">
              <div className="flex justify-between py-2.5">
                <dt className="text-gray-500">Akun</dt>
                <dd className="font-medium text-gray-900 dark:text-white">
                  {viewing.accountName}
                  {viewing.destinationAccountName
                    ? ` → ${viewing.destinationAccountName}`
                    : ""}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-gray-500">Kategori</dt>
                <dd className="font-medium text-gray-900 dark:text-white">
                  {viewing.categoryName || "-"}
                  {viewing.subcategoryName ? ` / ${viewing.subcategoryName}` : ""}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-gray-500">Source</dt>
                <dd className="font-medium text-gray-900 dark:text-white">
                  {viewing.source}
                </dd>
              </div>
              {viewing.fee ? (
                <div className="flex justify-between py-2.5">
                  <dt className="text-gray-500">Biaya / Fee</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">
                    {formatIDR(viewing.fee)}
                  </dd>
                </div>
              ) : null}
              <div className="py-2.5">
                <dt className="text-gray-500">Catatan</dt>
                <dd className="mt-1 text-gray-800 dark:text-gray-200">
                  {viewing.notes || "-"}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </DetailDrawer>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Hapus Transaksi?"
        description={`Transaksi "${deleting?.description}" sebesar ${formatIDR(
          deleting?.amount
        )} akan dihapus dan saldo akun akan dikembalikan.`}
        isLoading={remove.isPending}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </>
  );
}
