import React from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Transaction } from "../../types";
import { formatIDR } from "../../utils/formatCurrency";
import { formatDateID } from "../../utils/formatDate";
import { getTransactionTone, StatusBadge } from "../common/StatusBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import { EmptyState } from "../common/EmptyState";

interface TransactionTableProps {
  transactions: Transaction[];
  onView?: (trx: Transaction) => void;
  onEdit?: (trx: Transaction) => void;
  onDelete?: (trx: Transaction) => void;
  compact?: boolean;
}

const typeLabelMap: Record<string, string> = {
  INCOME: "Income",
  EXPENSE: "Expense",
  TRANSFER: "Transfer",
  DEBT_DISBURSEMENT: "Debt Disbursement",
  DEBT_REPAYMENT: "Debt Repayment",
  RECEIVABLE: "Receivable",
  REFUND: "Refund",
};

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  onView,
  onEdit,
  onDelete,
  compact = false,
}) => {
  if (transactions.length === 0) {
    return (
      <EmptyState
        title="Belum ada transaksi"
        description="Tidak ada transaksi yang sesuai dengan filter saat ini."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="border-b border-gray-200 bg-gray-50/70 dark:border-gray-800 dark:bg-white/[0.02]">
          <TableRow>
            <TableCell
              isHeader
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
            >
              Date
            </TableCell>
            <TableCell
              isHeader
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
            >
              Description
            </TableCell>
            <TableCell
              isHeader
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
            >
              Type
            </TableCell>
            {!compact && (
              <TableCell
                isHeader
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
              >
                Category
              </TableCell>
            )}
            <TableCell
              isHeader
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
            >
              Account
            </TableCell>
            <TableCell
              isHeader
              className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
            >
              Amount
            </TableCell>
            {!compact && (
              <TableCell
                isHeader
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
              >
                Source
              </TableCell>
            )}
            {(onView || onEdit || onDelete) && (
              <TableCell
                isHeader
                className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
              >
                Action
              </TableCell>
            )}
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
          {transactions.map((trx) => {
            const isPositive =
              trx.type === "INCOME" ||
              trx.type === "REFUND" ||
              trx.type === "RECEIVABLE" ||
              trx.type === "DEBT_DISBURSEMENT";
            const isTransfer = trx.type === "TRANSFER";

            return (
              <TableRow
                key={trx.id}
                className="transition hover:bg-gray-50/70 dark:hover:bg-white/[0.02]"
              >
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                  {formatDateID(trx.date)}
                </TableCell>
                <TableCell className="px-4 py-3.5">
                  <p className="font-medium text-gray-800 dark:text-white/90">
                    {trx.description}
                  </p>
                  {trx.notes && !compact && (
                    <p className="mt-0.5 truncate max-w-xs text-xs text-gray-500 dark:text-gray-400">
                      {trx.notes}
                    </p>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5">
                  <StatusBadge
                    label={typeLabelMap[trx.type] ?? trx.type}
                    tone={getTransactionTone(trx.type)}
                  />
                </TableCell>
                {!compact && (
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                    {trx.categoryName ? (
                      <span>
                        {trx.categoryName}
                        {trx.subcategoryName ? ` / ${trx.subcategoryName}` : ""}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                )}
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                  {isTransfer && trx.destinationAccountName
                    ? `${trx.accountName} → ${trx.destinationAccountName}`
                    : trx.accountName || "-"}
                </TableCell>
                <TableCell
                  className={`whitespace-nowrap px-4 py-3.5 text-right text-sm font-semibold ${
                    isTransfer
                      ? "text-blue-light-600 dark:text-blue-light-400"
                      : isPositive
                      ? "text-success-600 dark:text-success-400"
                      : "text-error-600 dark:text-error-400"
                  }`}
                >
                  {isTransfer ? "" : isPositive ? "+" : "-"}
                  {formatIDR(trx.amount)}
                </TableCell>
                {!compact && (
                  <TableCell className="whitespace-nowrap px-4 py-3.5">
                    <StatusBadge label={trx.source} tone="neutral" />
                  </TableCell>
                )}
                {(onView || onEdit || onDelete) && (
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      {onView && (
                        <button
                          type="button"
                          onClick={() => onView(trx)}
                          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
                          title="Detail"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      )}
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(trx)}
                          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-brand-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-brand-400"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(trx)}
                          className="rounded-lg p-1.5 text-gray-500 hover:bg-error-50 hover:text-error-600 dark:text-gray-400 dark:hover:bg-error-500/15 dark:hover:text-error-400"
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
