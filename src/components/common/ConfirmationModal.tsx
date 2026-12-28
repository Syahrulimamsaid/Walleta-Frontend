import React from "react";
import { AlertTriangle } from "lucide-react";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  danger?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Ya, Lanjutkan",
  cancelLabel = "Batal",
  isLoading = false,
  danger = true,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-md mx-4 p-6">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
            danger
              ? "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-400"
              : "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
          }`}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h4 className="text-base font-semibold text-gray-900 dark:text-white">
            {title}
          </h4>
          <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="outline" size="sm" onClick={onClose} disabled={isLoading}>
          {cancelLabel}
        </Button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          className={`inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white transition disabled:opacity-50 ${
            danger
              ? "bg-error-600 hover:bg-error-700"
              : "bg-brand-500 hover:bg-brand-600"
          }`}
        >
          {isLoading ? "Memproses..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
};
