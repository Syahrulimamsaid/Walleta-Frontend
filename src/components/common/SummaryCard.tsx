import React from "react";
import { cn } from "../../utils/cn";

export type SummaryTone =
  | "default"
  | "income"
  | "expense"
  | "transfer"
  | "debt"
  | "receivable"
  | "pending";

interface SummaryCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: React.ReactNode;
  tone?: SummaryTone;
  trend?: {
    value: string;
    positive?: boolean;
  };
  className?: string;
}

const toneIconStyles: Record<SummaryTone, string> = {
  default: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200",
  income: "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-400",
  expense: "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-400",
  transfer: "bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15 dark:text-blue-light-400",
  debt: "bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400",
  receivable: "bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400",
  pending: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
};

const toneValueStyles: Record<SummaryTone, string> = {
  default: "text-gray-900 dark:text-white",
  income: "text-success-600 dark:text-success-400",
  expense: "text-error-600 dark:text-error-400",
  transfer: "text-blue-light-600 dark:text-blue-light-400",
  debt: "text-orange-600 dark:text-orange-400",
  receivable: "text-purple-600 dark:text-purple-400",
  pending: "text-amber-600 dark:text-amber-400",
};

export const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  tone = "default",
  trend,
  className,
}) => {
  return (
    <div
      className={cn(
        "rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>
          <h4
            className={cn(
              "mt-2 truncate text-xl font-bold tracking-tight sm:text-2xl",
              toneValueStyles[tone]
            )}
          >
            {value}
          </h4>
        </div>
        {icon && (
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
              toneIconStyles[tone]
            )}
          >
            {icon}
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {subtitle && (
            <span className="truncate text-gray-500 dark:text-gray-400">
              {subtitle}
            </span>
          )}
          {trend && (
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 font-medium",
                trend.positive
                  ? "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-400"
                  : "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-400"
              )}
            >
              {trend.value}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
