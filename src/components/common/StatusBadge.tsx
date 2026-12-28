import React from "react";
import { cn } from "../../utils/cn";

type BadgeTone =
  | "income"
  | "expense"
  | "transfer"
  | "debt"
  | "receivable"
  | "pending"
  | "neutral";

const toneClasses: Record<BadgeTone, string> = {
  income:
    "bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-400",
  expense:
    "bg-error-50 text-error-700 dark:bg-error-500/15 dark:text-error-400",
  transfer:
    "bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-400",
  debt: "bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",
  receivable:
    "bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-400",
  pending:
    "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  neutral: "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300",
};

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = "neutral",
  className,
}) => {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        toneClasses[tone],
        className
      )}
    >
      {label}
    </span>
  );
};

export function getTransactionTone(type: string): BadgeTone {
  switch (type) {
    case "INCOME":
    case "REFUND":
      return "income";
    case "EXPENSE":
      return "expense";
    case "TRANSFER":
      return "transfer";
    case "DEBT_DISBURSEMENT":
    case "DEBT_REPAYMENT":
      return "debt";
    case "RECEIVABLE":
      return "receivable";
    default:
      return "neutral";
  }
}
