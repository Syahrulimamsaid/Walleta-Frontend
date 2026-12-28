import { useState } from "react";
import { History, Pause, Pencil, Play, Plus, Trash2 } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { StatusBadge, getTransactionTone } from "../../components/common/StatusBadge";
import { FormModal } from "../../components/common/FormModal";
import { DetailDrawer } from "../../components/common/DetailDrawer";
import { ConfirmationModal } from "../../components/common/ConfirmationModal";
import { TransactionForm } from "../../components/forms/TransactionForm";
import { EmptyState } from "../../components/common/EmptyState";
import Button from "../../components/ui/button/Button";
import {
  useRecurringMutations,
  useRecurringQuery,
} from "../../hooks/useFinanceQueries";
import { RecurringTransaction } from "../../types";
import { formatIDR } from "../../utils/formatCurrency";
import { formatDateID } from "../../utils/formatDate";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

export default function RecurringPage() {
  const { data: items = [] } = useRecurringQuery();
  const { create, update, toggle, remove } = useRecurringMutations();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringTransaction | null>(null);
  const [viewing, setViewing] = useState<RecurringTransaction | null>(null);
  const [deleting, setDeleting] = useState<RecurringTransaction | null>(null);

  return (
    <>
      <PageMeta
        title="Recurring Transactions | Walleta"
        description="Jadwal Transaksi Berulang"
      />
      <PageBreadcrumb pageTitle="Recurring Transactions" />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Jadwal Transaksi Berulang ({items.length})
            </h3>
            <p className="text-xs text-gray-500">
              Gaji bulanan, internet, listrik, cicilan, dan langganan aplikasi.
            </p>
          </div>
          <Button
            size="sm"
            startIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            Create Recurring
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Belum ada transaksi berulang" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-200 bg-gray-50/70 dark:border-gray-800 dark:bg-white/[0.02]">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Description
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Type
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Amount
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Account
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Frequency
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Next Execution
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
                {items.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="px-4 py-3.5 font-medium text-gray-900 dark:text-white">
                      {r.description}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <StatusBadge
                        label={r.type}
                        tone={getTransactionTone(r.type)}
                      />
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-right font-semibold text-gray-900 dark:text-white">
                      {formatIDR(r.amount)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                      {r.accountName}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm">
                      {r.frequency}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm">
                      {formatDateID(r.nextExecution)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <StatusBadge
                        label={r.status}
                        tone={r.status === "ACTIVE" ? "income" : "pending"}
                      />
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(r)}
                          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                          title="Execution History"
                        >
                          <History className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggle.mutate(r.id)}
                          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                          title={r.status === "ACTIVE" ? "Pause" : "Resume"}
                        >
                          {r.status === "ACTIVE" ? (
                            <Pause className="h-4 w-4 text-amber-500" />
                          ) : (
                            <Play className="h-4 w-4 text-success-500" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(r);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(r)}
                          className="rounded-lg p-1.5 text-gray-500 hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/15"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Create / Edit using reusable TransactionForm + frequency */}
      <FormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit Recurring Transaction" : "Create Recurring Transaction"}
      >
        <TransactionForm
          showRecurringFields
          allowedTypes={["INCOME", "EXPENSE", "TRANSFER"]}
          submitLabel={editing ? "Simpan Perubahan" : "Buat Jadwal Berulang"}
          defaultValues={
            editing
              ? {
                  type: editing.type,
                  amount: editing.amount,
                  date: editing.startDate,
                  accountId: editing.accountId,
                  destinationAccountId: editing.destinationAccountId ?? "",
                  categoryId: editing.categoryId ?? "",
                  subcategoryId: editing.subcategoryId ?? "",
                  description: editing.description,
                  notes: editing.notes ?? "",
                  frequency: editing.frequency,
                  nextExecution: editing.nextExecution,
                }
              : undefined
          }
          onSubmit={(vals) => {
            const payload = {
              description: vals.description,
              type: vals.type,
              amount: vals.amount,
              accountId: vals.accountId,
              destinationAccountId: vals.destinationAccountId,
              categoryId: vals.categoryId,
              subcategoryId: vals.subcategoryId,
              frequency: vals.frequency ?? "MONTHLY",
              startDate: vals.date,
              nextExecution: vals.nextExecution ?? vals.date,
              notes: vals.notes,
            };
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

      {/* Execution History Drawer */}
      <DetailDrawer
        isOpen={!!viewing}
        onClose={() => setViewing(null)}
        title="Execution History"
        subtitle={viewing?.description}
      >
        {viewing && (
          <div className="space-y-4 text-sm">
            {viewing.executions.length === 0 ? (
              <p className="text-gray-500">Belum ada riwayat eksekusi.</p>
            ) : (
              viewing.executions.map((ex) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between rounded-xl border border-gray-100 p-3.5 dark:border-gray-800"
                >
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatDateID(ex.executedAt)}
                    </p>
                    <StatusBadge
                      label={ex.status}
                      tone={ex.status === "SUCCESS" ? "income" : "expense"}
                    />
                  </div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {formatIDR(ex.amount)}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </DetailDrawer>

      <ConfirmationModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Hapus Transaksi Berulang?"
        description={`Jadwal "${deleting?.description}" akan dihapus.`}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </>
  );
}
