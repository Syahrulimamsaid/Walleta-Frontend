import React from "react";
import {
  Banknote,
  Building2,
  CreditCard,
  Eye,
  Handshake,
  Landmark,
  Pencil,
  PiggyBank,
  Smartphone,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { Account, AccountType } from "../../types";
import { formatIDR } from "../../utils/formatCurrency";
import { StatusBadge } from "../common/StatusBadge";

interface AccountCardProps {
  account: Account;
  onView?: (account: Account) => void;
  onEdit?: (account: Account) => void;
  onDelete?: (account: Account) => void;
}

export const accountTypeLabel: Record<AccountType, string> = {
  CASH: "Cash",
  BANK: "Bank / Debit",
  CREDIT_CARD: "Credit Card",
  E_WALLET: "E-Wallet",
  SAVINGS: "Savings",
  INVESTMENT: "Investment",
  LOAN: "Loan",
  RECEIVABLE: "Receivable",
};

export function getAccountIcon(type: AccountType) {
  switch (type) {
    case "CASH":
      return <Banknote className="h-5 w-5" />;
    case "BANK":
      return <Building2 className="h-5 w-5" />;
    case "CREDIT_CARD":
      return <CreditCard className="h-5 w-5" />;
    case "E_WALLET":
      return <Smartphone className="h-5 w-5" />;
    case "SAVINGS":
      return <PiggyBank className="h-5 w-5" />;
    case "INVESTMENT":
      return <TrendingUp className="h-5 w-5" />;
    case "LOAN":
      return <Landmark className="h-5 w-5" />;
    case "RECEIVABLE":
      return <Handshake className="h-5 w-5" />;
  }
}

export const AccountCard: React.FC<AccountCardProps> = ({
  account,
  onView,
  onEdit,
  onDelete,
}) => {
  const isCreditCard = account.type === "CREDIT_CARD";
  const statusTone =
    account.status === "ACTIVE"
      ? "income"
      : account.status === "FROZEN"
      ? "pending"
      : "neutral";

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-brand-300 dark:border-gray-800 dark:bg-white/[0.03] dark:hover:border-brand-700">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              {getAccountIcon(account.type)}
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">
                {account.name}
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {account.institution} • {accountTypeLabel[account.type]}
              </p>
            </div>
          </div>
          <StatusBadge label={account.status} tone={statusTone} />
        </div>

        <div className="mt-5">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {isCreditCard ? "Outstanding Balance" : "Current Balance"}
          </p>
          <p
            className={`mt-1 text-2xl font-bold ${
              isCreditCard
                ? "text-error-600 dark:text-error-400"
                : "text-gray-900 dark:text-white"
            }`}
          >
            {formatIDR(
              isCreditCard ? account.outstandingBalance ?? 0 : account.balance
            )}
          </p>
        </div>

        {isCreditCard && (
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-gray-50 p-3 text-xs dark:bg-gray-800/50">
            <div>
              <span className="text-gray-500 dark:text-gray-400">Credit Limit</span>
              <p className="font-semibold text-gray-800 dark:text-white">
                {formatIDR(account.creditLimit ?? 0)}
              </p>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Available Credit</span>
              <p className="font-semibold text-success-600 dark:text-success-400">
                {formatIDR(account.availableCredit ?? 0)}
              </p>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Billing Date</span>
              <p className="font-medium text-gray-800 dark:text-white">
                Tgl {account.billingDate ?? "-"}
              </p>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400">Due Date</span>
              <p className="font-medium text-orange-600 dark:text-orange-400">
                Tgl {account.dueDate ?? "-"}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3.5 dark:border-gray-800">
        <button
          type="button"
          onClick={() => onView?.(account)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
        >
          <Eye className="h-3.5 w-3.5" />
          Detail & Riwayat
        </button>
        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(account)}
              className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
              title="Edit Akun"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(account)}
              className="rounded-lg p-1.5 text-gray-500 hover:bg-error-50 hover:text-error-600 dark:text-gray-400 dark:hover:bg-error-500/15 dark:hover:text-error-400"
              title="Hapus Akun"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
