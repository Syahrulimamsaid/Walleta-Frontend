import React, { useState } from "react";
import { CheckCircle2, Eye, Inbox, Mail, Mic, ScanLine, XCircle } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { StatusBadge } from "../../components/common/StatusBadge";
import { DetailDrawer } from "../../components/common/DetailDrawer";
import { EmptyState } from "../../components/common/EmptyState";
import { TransactionForm } from "../../components/forms/TransactionForm";
import Button from "../../components/ui/button/Button";
import {
  useCandidateMutations,
  useCandidatesQuery,
} from "../../hooks/useFinanceQueries";
import { CandidateSource, TransactionCandidate } from "../../types";
import { formatIDR } from "../../utils/formatCurrency";
import { formatDateID } from "../../utils/formatDate";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

const sourceIcon: Record<CandidateSource, React.ReactNode> = {
  VOICE: <Mic className="h-3.5 w-3.5" />,
  RECEIPT: <ScanLine className="h-3.5 w-3.5" />,
  EMAIL: <Mail className="h-3.5 w-3.5" />,
};

export default function CandidatesPage() {
  const [sourceTab, setSourceTab] = useState<CandidateSource | "ALL">("ALL");
  const { data: candidates = [] } = useCandidatesQuery(sourceTab);
  const { allocate, ignore } = useCandidateMutations();

  const [selected, setSelected] = useState<TransactionCandidate | null>(null);

  return (
    <>
      <PageMeta
        title="Unallocated Candidates | Walleta"
        description="Konfirmasi kandidat transaksi dari Voice, Receipt, dan Email"
      />
      <PageBreadcrumb pageTitle="Unallocated / Candidates" />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-gray-200 bg-white p-1.5 dark:border-gray-800 dark:bg-white/[0.03]">
          {(
            [
              { key: "ALL", label: "All" },
              { key: "VOICE", label: "Voice" },
              { key: "RECEIPT", label: "Receipt" },
              { key: "EMAIL", label: "Email" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setSourceTab(t.key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                sourceTab === t.key
                  ? "bg-brand-500 text-white"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400">
          Kandidat wajib dikonfirmasi sebelum menjadi transaksi resmi & memperbarui saldo.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        {candidates.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Inbox className="h-6 w-6" />}
              title="Tidak ada candidate"
              description="Belum ada transaksi tertunda dari Voice Assistant, Receipt Scanner, atau Email Integration."
            />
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
                    Source
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Description
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Amount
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
                {candidates.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                      {formatDateID(c.date)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                        {sourceIcon[c.source]}
                        {c.source}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {c.description}
                      </p>
                      {c.rawText && (
                        <p className="mt-0.5 truncate max-w-md text-xs text-gray-500">
                          {c.rawText}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-gray-900 dark:text-white">
                      {formatIDR(c.amount)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge
                        label={c.status}
                        tone={
                          c.status === "ALLOCATED"
                            ? "income"
                            : c.status === "IGNORED"
                            ? "neutral"
                            : "pending"
                        }
                      />
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          size="sm"
                          variant={c.status === "PENDING" ? "primary" : "outline"}
                          startIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => setSelected(c)}
                        >
                          {c.status === "PENDING" ? "Review & Allocate" : "Detail"}
                        </Button>
                        {c.status === "PENDING" && (
                          <button
                            type="button"
                            onClick={() => ignore.mutate(c.id)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800"
                            title="Ignore"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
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

      {/* Allocation Drawer */}
      <DetailDrawer
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title="Alokasi Candidate"
        subtitle={
          selected
            ? `Sumber: ${selected.source} • Status: ${selected.status}`
            : undefined
        }
      >
        {selected && (
          <div className="space-y-5">
            {selected.rawText && (
              <div className="rounded-xl bg-gray-50 p-3.5 text-xs text-gray-600 dark:bg-gray-800/60 dark:text-gray-300">
                <p className="font-semibold text-gray-800 dark:text-white">
                  Data Mentah Terdeteksi:
                </p>
                <p className="mt-1">{selected.rawText}</p>
              </div>
            )}

            {selected.status === "ALLOCATED" ? (
              <div className="rounded-xl border border-success-200 bg-success-50 p-4 text-sm text-success-800 dark:border-success-900/50 dark:bg-success-500/10 dark:text-success-300">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  Candidate Telah Dialokasikan
                </div>
                <p className="mt-1 text-xs">
                  Candidate ini sudah dikonfirmasi menjadi transaksi resmi (ID:{" "}
                  {selected.allocatedTransactionId}) dan tidak dapat dialokasikan
                  ulang.
                </p>
              </div>
            ) : (
              <TransactionForm
                submitLabel="Allocate Transaction"
                isSubmitting={allocate.isPending}
                defaultValues={{
                  type: selected.suggestedType,
                  amount: selected.amount,
                  date: selected.date,
                  accountId: selected.suggestedAccountId ?? "",
                  categoryId: selected.suggestedCategoryId ?? "",
                  subcategoryId: selected.suggestedSubcategoryId ?? "",
                  description: selected.description,
                  notes: `Dialokasikan dari ${selected.source}`,
                }}
                onSubmit={(vals) => {
                  allocate.mutate(
                    {
                      candidateId: selected.id,
                      type: vals.type,
                      amount: vals.amount,
                      date: vals.date,
                      accountId: vals.accountId,
                      destinationAccountId: vals.destinationAccountId,
                      categoryId: vals.categoryId,
                      subcategoryId: vals.subcategoryId,
                      description: vals.description,
                      notes: vals.notes,
                    },
                    { onSuccess: () => setSelected(null) }
                  );
                }}
                onCancel={() => setSelected(null)}
              />
            )}

            {selected.status === "PENDING" && (
              <div className="border-t border-gray-200 pt-3 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() =>
                    ignore.mutate(selected.id, {
                      onSuccess: () => setSelected(null),
                    })
                  }
                  className="text-xs font-medium text-gray-500 hover:text-error-600"
                >
                  Abaikan Candidate ini (Ignore)
                </button>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>
    </>
  );
}
