import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Eye,
  HandCoins,
  Pencil,
  Plus,
} from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { SummaryCard } from "../../components/common/SummaryCard";
import { StatusBadge } from "../../components/common/StatusBadge";
import { FormModal } from "../../components/common/FormModal";
import { DetailDrawer } from "../../components/common/DetailDrawer";
import { EmptyState } from "../../components/common/EmptyState";
import Button from "../../components/ui/button/Button";
import Label from "../../components/form/Label";
import {
  useAccountsQuery,
  useReceivableMutations,
  useReceivablesQuery,
} from "../../hooks/useFinanceQueries";
import { Receivable } from "../../types";
import { formatIDR } from "../../utils/formatCurrency";
import { formatDateID, todayISO } from "../../utils/formatDate";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

export default function ReceivablesPage() {
  const { data: receivables = [] } = useReceivablesQuery();
  const { data: accounts = [] } = useAccountsQuery();
  const { create, update, collect, markCollected } = useReceivableMutations();

  const [addModal, setAddModal] = useState(false);
  const [editing, setEditing] = useState<Receivable | null>(null);
  const [collecting, setCollecting] = useState<Receivable | null>(null);
  const [viewing, setViewing] = useState<Receivable | null>(null);

  const [debtor, setDebtor] = useState("");
  const [description, setDescription] = useState("");
  const [principalAmount, setPrincipalAmount] = useState(0);
  const [startDate, setStartDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(todayISO());

  const [collectAccountId, setCollectAccountId] = useState("acc-bank-1");
  const [collectAmount, setCollectAmount] = useState(0);
  const [collectDate, setCollectDate] = useState(todayISO());

  const summary = useMemo(() => {
    const total = receivables.reduce((s, r) => s + r.principalAmount, 0);
    const outstanding = receivables.reduce((s, r) => s + r.remainingAmount, 0);
    const collected = total - outstanding;
    const overdue = receivables
      .filter((r) => r.status === "OVERDUE")
      .reduce((s, r) => s + r.remainingAmount, 0);
    const upcoming = receivables
      .filter((r) => r.status !== "COLLECTED")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

    return { total, outstanding, collected, overdue, upcoming };
  }, [receivables]);

  return (
    <>
      <PageMeta title="Receivables | Walleta" description="Manajemen Piutang" />
      <PageBreadcrumb pageTitle="Receivable Management" />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <SummaryCard
          title="Total Receivable"
          value={formatIDR(summary.total)}
          tone="receivable"
          icon={<HandCoins className="h-5 w-5" />}
        />
        <SummaryCard
          title="Outstanding Receivable"
          value={formatIDR(summary.outstanding)}
          tone="receivable"
          icon={<HandCoins className="h-5 w-5" />}
        />
        <SummaryCard
          title="Collected Amount"
          value={formatIDR(summary.collected)}
          tone="income"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <SummaryCard
          title="Upcoming Collection"
          value={
            summary.upcoming ? formatDateID(summary.upcoming.dueDate) : "-"
          }
          subtitle={summary.upcoming?.debtor ?? "Tidak ada tagihan"}
          tone="pending"
          icon={<CalendarClock className="h-5 w-5" />}
        />
        <SummaryCard
          title="Overdue Receivable"
          value={formatIDR(summary.overdue)}
          tone="expense"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            Daftar Piutang ({receivables.length})
          </h3>
          <Button
            size="sm"
            startIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setDebtor("");
              setDescription("");
              setPrincipalAmount(0);
              setStartDate(todayISO());
              setDueDate(todayISO());
              setAddModal(true);
            }}
          >
            Add Receivable
          </Button>
        </div>

        {receivables.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Belum ada data piutang" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-200 bg-gray-50/70 dark:border-gray-800 dark:bg-white/[0.02]">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Debtor
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Principal Amount
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Remaining Amount
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Start Date
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Due Date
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
                {receivables.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="px-4 py-3.5">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {r.debtor}
                      </p>
                      <p className="text-xs text-gray-500">{r.description}</p>
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-right text-sm">
                      {formatIDR(r.principalAmount)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-right text-sm font-semibold text-purple-600 dark:text-purple-400">
                      {formatIDR(r.remainingAmount)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm">
                      {formatDateID(r.startDate)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm">
                      {formatDateID(r.dueDate)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <StatusBadge
                        label={r.status}
                        tone={
                          r.status === "COLLECTED"
                            ? "income"
                            : r.status === "OVERDUE"
                            ? "expense"
                            : "receivable"
                        }
                      />
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3.5 text-right text-xs">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setViewing(r)}
                          className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 dark:text-gray-300"
                        >
                          <Eye className="h-3.5 w-3.5" /> History
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(r);
                            setDebtor(r.debtor);
                            setDescription(r.description);
                            setPrincipalAmount(r.principalAmount);
                            setStartDate(r.startDate);
                            setDueDate(r.dueDate);
                            setAddModal(true);
                          }}
                          className="inline-flex items-center gap-1 text-brand-600 hover:underline"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        {r.status !== "COLLECTED" && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setCollecting(r);
                                setCollectAmount(r.remainingAmount);
                                setCollectDate(todayISO());
                              }}
                              className="rounded-md bg-purple-50 px-2 py-1 font-medium text-purple-700 hover:bg-purple-100 dark:bg-purple-500/15 dark:text-purple-400"
                            >
                              Terima
                            </button>
                            <button
                              type="button"
                              onClick={() => markCollected.mutate(r.id)}
                              className="rounded-md bg-success-50 px-2 py-1 font-medium text-success-700 hover:bg-success-100 dark:bg-success-500/15 dark:text-success-400"
                            >
                              Lunas
                            </button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <FormModal
        isOpen={addModal}
        onClose={() => setAddModal(false)}
        title={editing ? "Edit Piutang" : "Tambah Piutang Baru"}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (editing) {
              update.mutate(
                {
                  id: editing.id,
                  payload: {
                    debtor,
                    description,
                    principalAmount,
                    startDate,
                    dueDate,
                  },
                },
                { onSuccess: () => setAddModal(false) }
              );
            } else {
              create.mutate(
                {
                  debtor,
                  description,
                  principalAmount,
                  startDate,
                  dueDate,
                },
                { onSuccess: () => setAddModal(false) }
              );
            }
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Debtor</Label>
              <input
                type="text"
                required
                value={debtor}
                onChange={(e) => setDebtor(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
              />
            </div>
            <div>
              <Label>Principal Amount (IDR)</Label>
              <input
                type="number"
                required
                value={principalAmount}
                onChange={(e) => setPrincipalAmount(Number(e.target.value))}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
              />
            </div>
          </div>
          <div>
            <Label>Description</Label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Date</Label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
              />
            </div>
            <div>
              <Label>Due Date</Label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setAddModal(false)}>
              Batal
            </Button>
            <Button type="submit" size="sm">
              Simpan
            </Button>
          </div>
        </form>
      </FormModal>

      {/* Record Collection Modal */}
      <FormModal
        isOpen={!!collecting}
        onClose={() => setCollecting(null)}
        title="Record Collection"
        subtitle={
          collecting
            ? `${collecting.debtor} — Sisa: ${formatIDR(
                collecting.remainingAmount
              )}`
            : undefined
        }
      >
        {collecting && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              collect.mutate(
                {
                  receivableId: collecting.id,
                  accountId: collectAccountId,
                  amount: collectAmount,
                  date: collectDate,
                  isFullCollection: collectAmount >= collecting.remainingAmount,
                },
                { onSuccess: () => setCollecting(null) }
              );
            }}
            className="space-y-4"
          >
            <div>
              <Label>Akun Penerima</Label>
              <select
                value={collectAccountId}
                onChange={(e) => setCollectAccountId(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({formatIDR(a.balance)})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nominal Diterima (IDR)</Label>
                <input
                  type="number"
                  required
                  value={collectAmount}
                  onChange={(e) => setCollectAmount(Number(e.target.value))}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
                />
              </div>
              <div>
                <Label>Tanggal</Label>
                <input
                  type="date"
                  value={collectDate}
                  onChange={(e) => setCollectDate(e.target.value)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setCollecting(null)}>
                Batal
              </Button>
              <Button type="submit" size="sm">
                Simpan Penerimaan
              </Button>
            </div>
          </form>
        )}
      </FormModal>

      {/* Collection History Drawer */}
      <DetailDrawer
        isOpen={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.debtor ?? ""}
        subtitle={viewing?.description}
      >
        {viewing && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/60">
              <p className="text-xs text-gray-500">Sisa Piutang</p>
              <p className="mt-1 text-2xl font-bold text-purple-600 dark:text-purple-400">
                {formatIDR(viewing.remainingAmount)}
              </p>
            </div>
            <h4 className="font-semibold text-gray-900 dark:text-white">
              Riwayat Penerimaan ({viewing.payments.length})
            </h4>
            {viewing.payments.length === 0 ? (
              <p className="text-gray-500">Belum ada pembayaran diterima.</p>
            ) : (
              <div className="space-y-2">
                {viewing.payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-gray-800"
                  >
                    <div>
                      <p className="font-medium">{formatDateID(p.date)}</p>
                      <p className="text-xs text-gray-500">{p.accountName}</p>
                    </div>
                    <p className="font-semibold text-success-600">
                      +{formatIDR(p.amount)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </DetailDrawer>
    </>
  );
}
