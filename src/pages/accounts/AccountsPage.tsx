import { useMemo, useState } from "react";
import { LayoutGrid, List, Plus } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import {
  AccountCard,
  accountTypeLabel,
} from "../../components/accounts/AccountCard";
import { FormModal } from "../../components/common/FormModal";
import { DetailDrawer } from "../../components/common/DetailDrawer";
import { ConfirmationModal } from "../../components/common/ConfirmationModal";
import { AccountForm } from "../../components/forms/AccountForm";
import { TransactionTable } from "../../components/tables/TransactionTable";
import { EmptyState } from "../../components/common/EmptyState";
import { StatusBadge } from "../../components/common/StatusBadge";
import Button from "../../components/ui/button/Button";
import {
  useAccountMutations,
  useAccountsQuery,
  useTransactionsQuery,
} from "../../hooks/useFinanceQueries";
import { Account, AccountType, CreateAccountPayload } from "../../types";
import { formatIDR } from "../../utils/formatCurrency";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

interface AccountsPageProps {
  filterType?: AccountType;
  pageTitle?: string;
}

export default function AccountsPage({
  filterType,
  pageTitle = "All Accounts",
}: AccountsPageProps) {
  const { data: accounts = [], isLoading } = useAccountsQuery(filterType);
  const { create, update, remove } = useAccountMutations();

  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [viewing, setViewing] = useState<Account | null>(null);
  const [deleting, setDeleting] = useState<Account | null>(null);

  const { data: accountTrxs = [] } = useTransactionsQuery(
    viewing ? { accountId: viewing.id } : undefined
  );

  const totalBalance = useMemo(
    () =>
      accounts.reduce(
        (sum, a) =>
          sum + (a.type === "CREDIT_CARD" ? -(a.outstandingBalance ?? 0) : a.balance),
        0
      ),
    [accounts]
  );

  const handleSubmit = (payload: CreateAccountPayload) => {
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
        onSuccess: () => {
          setModalOpen(false);
        },
      });
    }
  };

  return (
    <>
      <PageMeta
        title={`${pageTitle} | Walleta`}
        description="Manajemen Akun Keuangan"
      />
      <PageBreadcrumb pageTitle={pageTitle} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
            Total Saldo ({accounts.length} Akun)
          </p>
          <h3 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
            {formatIDR(totalBalance)}
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg border border-gray-200 p-1 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`rounded-md p-1.5 ${
                viewMode === "cards"
                  ? "bg-brand-50 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400"
                  : "text-gray-500"
              }`}
              title="Card View"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`rounded-md p-1.5 ${
                viewMode === "table"
                  ? "bg-brand-50 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400"
                  : "text-gray-500"
              }`}
              title="Table View"
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          <Button
            size="sm"
            startIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            Tambah Akun
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl bg-gray-200/70 dark:bg-gray-800/70"
            />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <EmptyState
          title="Belum ada akun"
          description="Tambahkan rekening bank, dompet tunai, e-wallet, atau kartu kredit Anda."
          action={
            <Button
              size="sm"
              startIcon={<Plus className="h-4 w-4" />}
              onClick={() => setModalOpen(true)}
            >
              Tambah Akun Pertama
            </Button>
          }
        />
      ) : viewMode === "cards" ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {accounts.map((acc) => (
            <AccountCard
              key={acc.id}
              account={acc}
              onView={(a) => setViewing(a)}
              onEdit={(a) => {
                setEditing(a);
                setModalOpen(true);
              }}
              onDelete={(a) => setDeleting(a)}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <Table>
            <TableHeader className="border-b border-gray-200 bg-gray-50/70 dark:border-gray-800 dark:bg-white/[0.02]">
              <TableRow>
                <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                  Account Name
                </TableCell>
                <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                  Institution
                </TableCell>
                <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                  Type
                </TableCell>
                <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                  Balance
                </TableCell>
                <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                  Status
                </TableCell>
                <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                  Action
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {accounts.map((acc) => (
                <TableRow key={acc.id}>
                  <TableCell className="px-4 py-3.5 font-medium text-gray-900 dark:text-white">
                    {acc.name}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                    {acc.institution}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                    {accountTypeLabel[acc.type]}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-right font-semibold text-gray-900 dark:text-white">
                    {formatIDR(
                      acc.type === "CREDIT_CARD"
                        ? acc.outstandingBalance ?? 0
                        : acc.balance
                    )}
                  </TableCell>
                  <TableCell className="px-4 py-3.5">
                    <StatusBadge
                      label={acc.status}
                      tone={acc.status === "ACTIVE" ? "income" : "neutral"}
                    />
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-right text-xs space-x-2">
                    <button
                      type="button"
                      onClick={() => setViewing(acc)}
                      className="text-brand-600 hover:underline"
                    >
                      Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(acc);
                        setModalOpen(true);
                      }}
                      className="text-gray-600 hover:underline dark:text-gray-300"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(acc)}
                      className="text-error-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create / Edit Modal */}
      <FormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit Akun" : "Tambah Akun Baru"}
        subtitle="Sesuaikan detail rekening, dompet, e-wallet, atau kartu kredit Anda."
      >
        <AccountForm
          initial={editing}
          defaultType={filterType ?? "BANK"}
          isSubmitting={create.isPending || update.isPending}
          onSubmit={handleSubmit}
          onCancel={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      </FormModal>

      {/* Account Detail Drawer + Transaction History */}
      <DetailDrawer
        isOpen={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.name ?? ""}
        subtitle={
          viewing
            ? `${viewing.institution} • ${accountTypeLabel[viewing.type]}`
            : undefined
        }
      >
        {viewing && (
          <div className="space-y-6">
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/60">
              <p className="text-xs text-gray-500">
                {viewing.type === "CREDIT_CARD"
                  ? "Outstanding Balance"
                  : "Current Balance"}
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                {formatIDR(
                  viewing.type === "CREDIT_CARD"
                    ? viewing.outstandingBalance ?? 0
                    : viewing.balance
                )}
              </p>
              {viewing.type === "CREDIT_CARD" && (
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">Limit:</span>{" "}
                    <span className="font-semibold">
                      {formatIDR(viewing.creditLimit ?? 0)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Available:</span>{" "}
                    <span className="font-semibold text-success-600">
                      {formatIDR(viewing.availableCredit ?? 0)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Billing Date:</span> Tgl{" "}
                    {viewing.billingDate}
                  </div>
                  <div>
                    <span className="text-gray-500">Due Date:</span> Tgl{" "}
                    {viewing.dueDate}
                  </div>
                </div>
              )}
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold text-gray-800 dark:text-white">
                Riwayat Transaksi Akun ({accountTrxs.length})
              </h4>
              <TransactionTable transactions={accountTrxs.slice(0, 15)} compact />
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Hapus Akun?"
        description={`Apakah Anda yakin ingin menghapus akun "${deleting?.name}"?`}
        isLoading={remove.isPending}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          });
        }}
      />
    </>
  );
}
