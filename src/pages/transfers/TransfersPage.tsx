import React, { useMemo, useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { EmptyState } from "../../components/common/EmptyState";
import Button from "../../components/ui/button/Button";
import Label from "../../components/form/Label";
import {
  useAccountsQuery,
  useTransferMutation,
  useTransfersQuery,
} from "../../hooks/useFinanceQueries";
import { formatIDR } from "../../utils/formatCurrency";
import { formatDateID, todayISO } from "../../utils/formatDate";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

export default function TransfersPage() {
  const { data: accounts = [] } = useAccountsQuery();
  const { data: transfers = [] } = useTransfersQuery();
  const createTransfer = useTransferMutation();

  const [sourceAccountId, setSourceAccountId] = useState("acc-bank-1");
  const [destinationAccountId, setDestinationAccountId] = useState("acc-ew-1");
  const [amount, setAmount] = useState<number>(500_000);
  const [fee, setFee] = useState<number>(0);
  const [date, setDate] = useState<string>(todayISO());
  const [description, setDescription] = useState("Transfer Saldo");

  const sourceAcc = useMemo(
    () => accounts.find((a) => a.id === sourceAccountId),
    [accounts, sourceAccountId]
  );
  const destAcc = useMemo(
    () => accounts.find((a) => a.id === destinationAccountId),
    [accounts, destinationAccountId]
  );

  const sourceBefore = sourceAcc?.balance ?? 0;
  const sourceAfter = sourceBefore - (amount || 0) - (fee || 0);
  const destBefore = destAcc?.balance ?? 0;
  const destAfter = destBefore + (amount || 0);

  const isValid =
    sourceAccountId &&
    destinationAccountId &&
    sourceAccountId !== destinationAccountId &&
    amount > 0 &&
    description.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    createTransfer.mutate(
      {
        date,
        sourceAccountId,
        destinationAccountId,
        amount,
        fee,
        description,
      },
      {
        onSuccess: () => {
          setDescription("Transfer Saldo");
        },
      }
    );
  };

  return (
    <>
      <PageMeta
        title="Transfers | Walleta"
        description="Perpindahan Saldo Antar Akun"
      />
      <PageBreadcrumb pageTitle="Transfer Management" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Form Transfer + Visualisasi */}
        <div className="xl:col-span-5 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="mb-1 text-base font-semibold text-gray-900 dark:text-white">
            Transfer Antar Akun
          </h3>
          <p className="mb-5 text-xs text-gray-500">
            Pantau saldo sebelum dan sesudah perpindahan dana.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label>Source Account</Label>
                <select
                  value={sourceAccountId}
                  onChange={(e) => setSourceAccountId(e.target.value)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  <option value="">-- Pilih Asal --</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({formatIDR(a.balance)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Destination Account</Label>
                <select
                  value={destinationAccountId}
                  onChange={(e) => setDestinationAccountId(e.target.value)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  <option value="">-- Pilih Tujuan --</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({formatIDR(a.balance)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {sourceAccountId === destinationAccountId && sourceAccountId && (
              <p className="text-xs text-error-500">
                Source Account dan Destination Account harus berbeda.
              </p>
            )}

            {/* Visualisasi Perpindahan Saldo */}
            {sourceAcc && destAcc && (
              <div className="rounded-xl border border-blue-light-200 bg-blue-light-50/50 p-4 dark:border-blue-light-900/50 dark:bg-blue-light-500/10">
                <div className="flex items-center justify-between gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                  <span className="truncate">{sourceAcc.name}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-blue-light-600" />
                  <span className="truncate text-right">{destAcc.name}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-white/80 p-2.5 dark:bg-gray-900/60">
                    <p className="text-gray-500">Sebelum → Sesudah</p>
                    <p className="mt-0.5 font-medium text-gray-700 dark:text-gray-300">
                      {formatIDR(sourceBefore)}
                    </p>
                    <p className="font-bold text-error-600 dark:text-error-400">
                      → {formatIDR(sourceAfter)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white/80 p-2.5 dark:bg-gray-900/60">
                    <p className="text-gray-500">Sebelum → Sesudah</p>
                    <p className="mt-0.5 font-medium text-gray-700 dark:text-gray-300">
                      {formatIDR(destBefore)}
                    </p>
                    <p className="font-bold text-success-600 dark:text-success-400">
                      → {formatIDR(destAfter)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label>Amount (IDR)</Label>
                <input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
              </div>
              <div>
                <Label>Transfer Fee (IDR)</Label>
                <input
                  type="number"
                  min={0}
                  value={fee}
                  onChange={(e) => setFee(Number(e.target.value))}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label>Date</Label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
              </div>
              <div>
                <Label>Description</Label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="sm"
              className="w-full"
              disabled={!isValid || createTransfer.isPending}
              startIcon={<Plus className="h-4 w-4" />}
            >
              {createTransfer.isPending ? "Memproses..." : "Eksekusi Transfer"}
            </Button>
          </form>
        </div>

        {/* Transfer History Table */}
        <div className="xl:col-span-7 rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Riwayat Transfer ({transfers.length})
            </h3>
          </div>
          {transfers.length === 0 ? (
            <div className="p-6">
              <EmptyState title="Belum ada riwayat transfer" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="border-b border-gray-200 bg-gray-50/70 dark:border-gray-800 dark:bg-white/[0.02]">
                  <TableRow>
                    <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                      Date
                    </TableCell>
                    <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                      Route
                    </TableCell>
                    <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                      Description
                    </TableCell>
                    <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                      Amount
                    </TableCell>
                    <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                      Fee
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {transfers.map((trf) => (
                    <TableRow key={trf.id}>
                      <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                        {formatDateID(trf.date)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm font-medium text-blue-light-600 dark:text-blue-light-400">
                        {trf.sourceAccountName} → {trf.destinationAccountName}
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-sm text-gray-800 dark:text-white">
                        {trf.description}
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-4 py-3.5 text-right text-sm font-semibold text-gray-900 dark:text-white">
                        {formatIDR(trf.amount)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-4 py-3.5 text-right text-xs text-gray-500">
                        {formatIDR(trf.fee)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
