import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Eye,
  Pencil,
  Plus,
  Receipt,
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
  useDebtMutations,
  useDebtsQuery,
} from "../../hooks/useFinanceQueries";
import { Debt } from "../../types";
import { formatIDR } from "../../utils/formatCurrency";
import { formatDateID, todayISO } from "../../utils/formatDate";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

export default function DebtsPage() {
  const { data: debts = [] } = useDebtsQuery();
  const { data: accounts = [] } = useAccountsQuery();
  const { create, update, repay, settle } = useDebtMutations();

  const [addModal, setAddModal] = useState(false);
  const [editing, setEditing] = useState<Debt | null>(null);
  const [repayDebt, setRepayDebt] = useState<Debt | null>(null);
  const [viewing, setViewing] = useState<Debt | null>(null);

  // Add/Edit form state
  const [creditor, setCreditor] = useState("");
  const [description, setDescription] = useState("");
  const [principalAmount, setPrincipalAmount] = useState<number>(0);
  const [interestRate, setInterestRate] = useState<number>(0);
  const [startDate, setStartDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(todayISO());

  // Repayment form state
  const [repayAccountId, setRepayAccountId] = useState("acc-bank-1");
  const [repayPrincipal, setRepayPrincipal] = useState<number>(0);
  const [repayInterest, setRepayInterest] = useState<number>(0);
  const [repayDate, setRepayDate] = useState(todayISO());
  const [repayFull, setRepayFull] = useState(false);

  const summary = useMemo(() => {
    const totalDebt = debts.reduce((s, d) => s + d.principalAmount, 0);
    const outstandingDebt = debts.reduce((s, d) => s + d.remainingAmount, 0);
    const paidDebt = totalDebt - outstandingDebt;
    const overdueDebt = debts
      .filter((d) => d.status === "OVERDUE")
      .reduce((s, d) => s + d.remainingAmount, 0);
    const upcoming = debts
      .filter((d) => d.status !== "SETTLED")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

    return { totalDebt, outstandingDebt, paidDebt, overdueDebt, upcoming };
  }, [debts]);

  const openAdd = () => {
    setEditing(null);
    setCreditor("");
    setDescription("");
    setPrincipalAmount(0);
    setInterestRate(0);
    setStartDate(todayISO());
    setDueDate(todayISO());
    setAddModal(true);
  };

  const openEdit = (d: Debt) => {
    setEditing(d);
    setCreditor(d.creditor);
    setDescription(d.description);
    setPrincipalAmount(d.principalAmount);
    setInterestRate(d.interestRate ?? 0);
    setStartDate(d.startDate);
    setDueDate(d.dueDate);
    setAddModal(true);
  };

  const openRepay = (d: Debt) => {
    setRepayDebt(d);
    setRepayPrincipal(d.remainingAmount);
    setRepayInterest(0);
    setRepayDate(todayISO());
    setRepayFull(true);
  };

  return (
    <>
      <PageMeta title="Debts | Walleta" description="Manajemen Utang" />
      <PageBreadcrumb pageTitle="Debt Management" />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <SummaryCard
          title="Total Debt"
          value={formatIDR(summary.totalDebt)}
          tone="debt"
          icon={<Receipt className="h-5 w-5" />}
        />
        <SummaryCard
          title="Outstanding Debt"
          value={formatIDR(summary.outstandingDebt)}
          tone="debt"
          icon={<CreditCard className="h-5 w-5" />}
        />
        <SummaryCard
          title="Paid Debt"
          value={formatIDR(summary.paidDebt)}
          tone="income"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <SummaryCard
          title="Upcoming Due Date"
          value={
            summary.upcoming ? formatDateID(summary.upcoming.dueDate) : "-"
          }
          subtitle={summary.upcoming?.creditor ?? "Tidak ada tagihan"}
          tone="pending"
          icon={<CalendarClock className="h-5 w-5" />}
        />
        <SummaryCard
          title="Overdue Debt"
          value={formatIDR(summary.overdueDebt)}
          tone="expense"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            Daftar Utang ({debts.length})
          </h3>
          <Button
            size="sm"
            startIcon={<Plus className="h-4 w-4" />}
            onClick={openAdd}
          >
            Add Debt
          </Button>
        </div>

        {debts.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Tidak ada data utang" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-200 bg-gray-50/70 dark:border-gray-800 dark:bg-white/[0.02]">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Creditor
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
                {debts.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="px-4 py-3.5">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {d.creditor}
                      </p>
                      <p className="text-xs text-gray-500">{d.description}</p>
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-right text-sm text-gray-700 dark:text-gray-300">
                      {formatIDR(d.principalAmount)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-right text-sm font-semibold text-orange-600 dark:text-orange-400">
                      {formatIDR(d.remainingAmount)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                      {formatDateID(d.startDate)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                      {formatDateID(d.dueDate)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <StatusBadge
                        label={d.status}
                        tone={
                          d.status === "SETTLED"
                            ? "income"
                            : d.status === "OVERDUE"
                            ? "expense"
                            : "debt"
                        }
                      />
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setViewing(d)}
                          className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 dark:text-gray-300"
                        >
                          <Eye className="h-3.5 w-3.5" /> Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(d)}
                          className="inline-flex items-center gap-1 text-brand-600 hover:underline"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        {d.status !== "SETTLED" && (
                          <>
                            <button
                              type="button"
                              onClick={() => openRepay(d)}
                              className="rounded-md bg-orange-50 px-2 py-1 font-medium text-orange-700 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
                            >
                              Bayar
                            </button>
                            <button
                              type="button"
                              onClick={() => settle.mutate(d.id)}
                              className="rounded-md bg-success-50 px-2 py-1 font-medium text-success-700 hover:bg-success-100 dark:bg-success-500/15 dark:text-success-400"
                            >
                              Lunaskan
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

      {/* Add / Edit Debt Modal */}
      <FormModal
        isOpen={addModal}
        onClose={() => setAddModal(false)}
        title={editing ? "Edit Data Utang" : "Tambah Utang Baru"}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (editing) {
              update.mutate(
                {
                  id: editing.id,
                  payload: {
                    creditor,
                    description,
                    principalAmount,
                    interestRate,
                    startDate,
                    dueDate,
                  },
                },
                { onSuccess: () => setAddModal(false) }
              );
            } else {
              create.mutate(
                {
                  creditor,
                  description,
                  principalAmount,
                  interestRate,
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
              <Label>Creditor</Label>
              <input
                type="text"
                required
                value={creditor}
                onChange={(e) => setCreditor(e.target.value)}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label>Bunga (% p.a)</Label>
              <input
                type="number"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
              />
            </div>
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

      {/* Record Repayment Modal */}
      <FormModal
        isOpen={!!repayDebt}
        onClose={() => setRepayDebt(null)}
        title="Record Debt Repayment"
        subtitle={
          repayDebt
            ? `${repayDebt.creditor} — Sisa Pokok: ${formatIDR(
                repayDebt.remainingAmount
              )}`
            : undefined
        }
      >
        {repayDebt && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              repay.mutate(
                {
                  debtId: repayDebt.id,
                  accountId: repayAccountId,
                  principalAmount: repayFull
                    ? repayDebt.remainingAmount
                    : repayPrincipal,
                  interestAmount: repayInterest,
                  date: repayDate,
                  isFullSettlement: repayFull,
                },
                { onSuccess: () => setRepayDebt(null) }
              );
            }}
            className="space-y-4"
          >
            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-800/50">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-white">
                <input
                  type="radio"
                  checked={!repayFull}
                  onChange={() => {
                    setRepayFull(false);
                    setRepayPrincipal(Math.round(repayDebt.remainingAmount / 2));
                  }}
                />
                Pembayaran Parsial
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-white">
                <input
                  type="radio"
                  checked={repayFull}
                  onChange={() => {
                    setRepayFull(true);
                    setRepayPrincipal(repayDebt.remainingAmount);
                  }}
                />
                Pelunasan Penuh ({formatIDR(repayDebt.remainingAmount)})
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Akun Pembayaran</Label>
                <select
                  value={repayAccountId}
                  onChange={(e) => setRepayAccountId(e.target.value)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({formatIDR(a.balance)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Tanggal Pembayaran</Label>
                <input
                  type="date"
                  value={repayDate}
                  onChange={(e) => setRepayDate(e.target.value)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Nominal Pokok (IDR)</Label>
                <input
                  type="number"
                  disabled={repayFull}
                  value={repayFull ? repayDebt.remainingAmount : repayPrincipal}
                  onChange={(e) => setRepayPrincipal(Number(e.target.value))}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm disabled:opacity-60 dark:border-gray-700 dark:text-white"
                />
              </div>
              <div>
                <Label>Bunga / Biaya Admin (IDR)</Label>
                <input
                  type="number"
                  value={repayInterest}
                  onChange={(e) => setRepayInterest(Number(e.target.value))}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setRepayDebt(null)}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={repay.isPending}>
                Simpan Pembayaran
              </Button>
            </div>
          </form>
        )}
      </FormModal>

      {/* Debt Detail & Payment History Drawer */}
      <DetailDrawer
        isOpen={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.creditor ?? ""}
        subtitle={viewing?.description}
      >
        {viewing && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-800/60">
              <div>
                <p className="text-xs text-gray-500">Sisa Pokok</p>
                <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                  {formatIDR(viewing.remainingAmount)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Bunga</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {viewing.interestRate ?? 0}% p.a
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Pinjaman Awal</p>
                <p className="font-medium">{formatIDR(viewing.principalAmount)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Jatuh Tempo</p>
                <p className="font-medium">{formatDateID(viewing.dueDate)}</p>
              </div>
            </div>

            <div>
              <h4 className="mb-3 font-semibold text-gray-900 dark:text-white">
                Riwayat Pembayaran ({viewing.payments.length})
              </h4>
              {viewing.payments.length === 0 ? (
                <p className="text-gray-500">Belum ada riwayat pembayaran.</p>
              ) : (
                <div className="space-y-2.5">
                  {viewing.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-gray-800"
                    >
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {formatDateID(p.date)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Akun: {p.accountName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-success-600">
                          {formatIDR(p.principalAmount)}
                        </p>
                        {p.interestAmount > 0 && (
                          <p className="text-xs text-gray-500">
                            + Bunga {formatIDR(p.interestAmount)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DetailDrawer>
    </>
  );
}
