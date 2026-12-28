import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import Button from "../ui/button/Button";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Gagal memuat data",
  message = "Terjadi kesalahan saat mengambil data. Silakan coba lagi.",
  onRetry,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-error-200 bg-error-50/40 px-6 py-10 text-center dark:border-error-900/50 dark:bg-error-500/5">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-error-100 text-error-600 dark:bg-error-500/20 dark:text-error-400">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h4 className="mt-3 text-base font-semibold text-gray-900 dark:text-white">
        {title}
      </h4>
      <p className="mt-1 max-w-md text-sm text-gray-600 dark:text-gray-400">
        {message}
      </p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={onRetry}
          startIcon={<RefreshCw className="h-4 w-4" />}
        >
          Coba Lagi
        </Button>
      )}
    </div>
  );
};
