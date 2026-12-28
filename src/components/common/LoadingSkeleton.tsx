import React from "react";
import { cn } from "../../utils/cn";

export const LoadingSkeleton: React.FC<{ className?: string }> = ({
  className,
}) => (
  <div
    className={cn(
      "animate-pulse rounded-xl bg-gray-200/70 dark:bg-gray-800/70",
      className
    )}
  />
);

export const CardGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
      >
        <LoadingSkeleton className="h-4 w-24" />
        <LoadingSkeleton className="mt-3 h-7 w-36" />
        <LoadingSkeleton className="mt-3 h-3 w-28" />
      </div>
    ))}
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
    <LoadingSkeleton className="h-9 w-full" />
    {Array.from({ length: rows }).map((_, i) => (
      <LoadingSkeleton key={i} className="h-12 w-full" />
    ))}
  </div>
);
