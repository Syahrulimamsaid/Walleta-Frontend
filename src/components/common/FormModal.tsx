import React from "react";
import { Modal } from "../ui/modal";

interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const FormModal: React.FC<FormModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-2xl",
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className={`${maxWidthClass} mx-4 max-h-[90vh] overflow-y-auto p-6 sm:p-8`}
    >
      <div className="mb-5 pr-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </Modal>
  );
};
