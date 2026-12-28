import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useAccountsQuery,
  useCategoriesQuery,
  useDebtsQuery,
  useTransactionsQuery,
} from "../../hooks/useFinanceQueries";
import {
  CreateTransactionPayload,
  RecurringFrequency,
  TransactionType,
} from "../../types";
import { todayISO } from "../../utils/formatDate";
import Label from "../form/Label";
import Button from "../ui/button/Button";

const transactionSchema = z
  .object({
    type: z.enum([
      "INCOME",
      "EXPENSE",
      "TRANSFER",
      "DEBT_DISBURSEMENT",
      "DEBT_REPAYMENT",
      "RECEIVABLE",
      "REFUND",
    ]),
    amount: z.number().positive("Nominal harus lebih dari 0"),
    fee: z.number().min(0, "Biaya tidak boleh negatif").optional(),
    interest: z.number().min(0, "Bunga tidak boleh negatif").optional(),
    date: z.string().min(1, "Tanggal wajib diisi"),
    accountId: z.string().min(1, "Akun wajib dipilih"),
    destinationAccountId: z.string().optional(),
    categoryId: z.string().optional(),
    subcategoryId: z.string().optional(),
    debtId: z.string().optional(),
    creditorName: z.string().optional(),
    originalTransactionId: z.string().optional(),
    description: z.string().min(2, "Deskripsi minimal 2 karakter"),
    notes: z.string().optional(),
    frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "YEARLY"]).optional(),
    nextExecution: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "TRANSFER") {
      if (!data.destinationAccountId) {
        ctx.addIssue({
          code: "custom",
          path: ["destinationAccountId"],
          message: "Akun tujuan wajib dipilih",
        });
      } else if (data.destinationAccountId === data.accountId) {
        ctx.addIssue({
          code: "custom",
          path: ["destinationAccountId"],
          message: "Akun tujuan harus berbeda dengan akun asal",
        });
      }
    }
    if ((data.type === "INCOME" || data.type === "EXPENSE") && !data.categoryId) {
      ctx.addIssue({
        code: "custom",
        path: ["categoryId"],
        message: "Kategori wajib dipilih",
      });
    }
    if (data.type === "DEBT_REPAYMENT" && !data.debtId) {
      ctx.addIssue({
        code: "custom",
        path: ["debtId"],
        message: "Pilih utang yang dibayar",
      });
    }
  });

export type TransactionFormValues = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  defaultValues?: Partial<TransactionFormValues>;
  allowedTypes?: TransactionType[];
  showRecurringFields?: boolean;
  submitLabel?: string;
  isSubmitting?: boolean;
  onSubmit: (
    payload: CreateTransactionPayload & {
      frequency?: RecurringFrequency;
      nextExecution?: string;
    }
  ) => void;
  onCancel?: () => void;
}

const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm text-gray-800 focus:border-brand-400 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

export const TransactionForm: React.FC<TransactionFormProps> = ({
  defaultValues,
  allowedTypes,
  showRecurringFields = false,
  submitLabel = "Simpan Transaksi",
  isSubmitting = false,
  onSubmit,
  onCancel,
}) => {
  const { data: accounts = [] } = useAccountsQuery();
  const { data: categories = [] } = useCategoriesQuery();
  const { data: debts = [] } = useDebtsQuery();
  const { data: recentTrxs = [] } = useTransactionsQuery();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: defaultValues?.type ?? "EXPENSE",
      amount: defaultValues?.amount ?? 0,
      fee: defaultValues?.fee ?? 0,
      interest: defaultValues?.interest ?? 0,
      date: defaultValues?.date ?? todayISO(),
      accountId: defaultValues?.accountId ?? "",
      destinationAccountId: defaultValues?.destinationAccountId ?? "",
      categoryId: defaultValues?.categoryId ?? "",
      subcategoryId: defaultValues?.subcategoryId ?? "",
      debtId: defaultValues?.debtId ?? "",
      creditorName: defaultValues?.creditorName ?? "",
      originalTransactionId: defaultValues?.originalTransactionId ?? "",
      description: defaultValues?.description ?? "",
      notes: defaultValues?.notes ?? "",
      frequency: defaultValues?.frequency ?? "MONTHLY",
      nextExecution: defaultValues?.nextExecution ?? todayISO(),
    },
  });

  const selectedType = watch("type");
  const selectedCategoryId = watch("categoryId");

  useEffect(() => {
    if (
      selectedType !== "INCOME" &&
      selectedType !== "EXPENSE" &&
      selectedCategoryId
    ) {
      setValue("categoryId", "");
      setValue("subcategoryId", "");
    }
  }, [selectedType, selectedCategoryId, setValue]);

  const showCategory = selectedType === "INCOME" || selectedType === "EXPENSE";
  const parentCategories = categories.filter(
    (c) => !c.parentId && c.type === (selectedType === "INCOME" ? "INCOME" : "EXPENSE")
  );
  const subcategories = categories.filter(
    (c) => c.parentId && c.parentId === selectedCategoryId
  );

  const typeOptions: Array<{ value: TransactionType; label: string }> = [
    { value: "EXPENSE", label: "Expense (Pengeluaran)" },
    { value: "INCOME", label: "Income (Pemasukan)" },
    { value: "TRANSFER", label: "Transfer Saldo" },
    { value: "DEBT_DISBURSEMENT", label: "Debt Disbursement (Pencairan Utang)" },
    { value: "DEBT_REPAYMENT", label: "Debt Repayment (Bayar Utang)" },
    { value: "RECEIVABLE", label: "Receivable (Piutang)" },
    { value: "REFUND", label: "Refund (Pengembalian Dana)" },
  ].filter((o) => !allowedTypes || allowedTypes.includes(o.value as TransactionType)) as Array<{
    value: TransactionType;
    label: string;
  }>;

  const accountLabel =
    selectedType === "INCOME" ||
    selectedType === "DEBT_DISBURSEMENT" ||
    selectedType === "REFUND"
      ? "Akun Penerima Dana"
      : selectedType === "TRANSFER"
      ? "Source Account (Asal)"
      : "Akun Sumber Dana";

  return (
    <form
      onSubmit={handleSubmit((vals) => {
        onSubmit({
          transactionType: vals.type,
          amount: vals.amount,
          fee: vals.fee,
          interest: vals.interest,
          date: vals.date,
          accountId: vals.accountId,
          destinationAccountId:
            vals.type === "TRANSFER" ? vals.destinationAccountId : undefined,
          categoryId: showCategory ? vals.categoryId : undefined,
          subcategoryId: showCategory ? vals.subcategoryId || undefined : undefined,
          debtId: vals.type === "DEBT_REPAYMENT" ? vals.debtId : undefined,
          creditorName:
            vals.type === "DEBT_DISBURSEMENT" ? vals.creditorName : undefined,
          originalTransactionId:
            vals.type === "REFUND" ? vals.originalTransactionId : undefined,
          description: vals.description,
          notes: vals.notes,
          frequency: vals.frequency,
          nextExecution: vals.nextExecution,
        });
      })}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>Transaction Type</Label>
          <select {...register("type")} className={inputClass}>
            {typeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label>
            {selectedType === "TRANSFER"
              ? "Transfer Date"
              : "Transaction Date"}
          </Label>
          <input type="date" {...register("date")} className={inputClass} />
          {errors.date && (
            <p className="mt-1 text-xs text-error-500">{errors.date.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>
            {selectedType === "DEBT_REPAYMENT"
              ? "Amount Pokok (IDR)"
              : selectedType === "REFUND"
              ? "Amount Refund (IDR)"
              : "Amount (IDR)"}
          </Label>
          <input
            type="number"
            step="100"
            placeholder="0"
            {...register("amount", { valueAsNumber: true })}
            className={inputClass}
          />
          {errors.amount && (
            <p className="mt-1 text-xs text-error-500">{errors.amount.message}</p>
          )}
        </div>

        <div>
          <Label>{accountLabel}</Label>
          <select {...register("accountId")} className={inputClass}>
            <option value="">-- Pilih Akun --</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} ({acc.type})
              </option>
            ))}
          </select>
          {errors.accountId && (
            <p className="mt-1 text-xs text-error-500">
              {errors.accountId.message}
            </p>
          )}
        </div>
      </div>

      {selectedType === "TRANSFER" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label>Destination Account (Tujuan)</Label>
            <select {...register("destinationAccountId")} className={inputClass}>
              <option value="">-- Pilih Akun Tujuan --</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.type})
                </option>
              ))}
            </select>
            {errors.destinationAccountId && (
              <p className="mt-1 text-xs text-error-500">
                {errors.destinationAccountId.message}
              </p>
            )}
          </div>
          <div>
            <Label>Transfer Fee (IDR)</Label>
            <input
              type="number"
              {...register("fee", { valueAsNumber: true })}
              className={inputClass}
            />
          </div>
        </div>
      )}

      {showCategory && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label>Category</Label>
            <select
              {...register("categoryId")}
              onChange={(e) => {
                setValue("categoryId", e.target.value);
                setValue("subcategoryId", "");
              }}
              className={inputClass}
            >
              <option value="">-- Pilih Kategori --</option>
              {parentCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-xs text-error-500">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <div>
            <Label>Subcategory (Opsional)</Label>
            <select
              {...register("subcategoryId")}
              disabled={subcategories.length === 0}
              className={inputClass}
            >
              <option value="">-- Pilih Subkategori --</option>
              {subcategories.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {selectedType === "DEBT_DISBURSEMENT" && (
        <div>
          <Label>Nama Kreditur / Pemberi Pinjaman</Label>
          <input
            type="text"
            placeholder="Contoh: Bank Mandiri / Rekan"
            {...register("creditorName")}
            className={inputClass}
          />
        </div>
      )}

      {selectedType === "DEBT_REPAYMENT" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label>Pilih Utang</Label>
            <select {...register("debtId")} className={inputClass}>
              <option value="">-- Pilih Data Utang --</option>
              {debts
                .filter((d) => d.status !== "SETTLED")
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.creditor} (Sisa: Rp{d.remainingAmount.toLocaleString("id-ID")})
                  </option>
                ))}
            </select>
            {errors.debtId && (
              <p className="mt-1 text-xs text-error-500">
                {errors.debtId.message}
              </p>
            )}
          </div>
          <div>
            <Label>Interest / Fee (Opsional)</Label>
            <input
              type="number"
              {...register("interest", { valueAsNumber: true })}
              className={inputClass}
            />
          </div>
        </div>
      )}

      {selectedType === "REFUND" && (
        <div>
          <Label>Transaksi Asal</Label>
          <select {...register("originalTransactionId")} className={inputClass}>
            <option value="">-- Pilih Transaksi Asal (Opsional) --</option>
            {recentTrxs
              .filter((t) => t.transactionType === "EXPENSE")
              .slice(0, 20)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.date} - {t.description} (Rp{t.amount.toLocaleString("id-ID")})
                </option>
              ))}
          </select>
        </div>
      )}

      {showRecurringFields && (
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4 dark:border-gray-800 dark:bg-white/[0.02] sm:grid-cols-2">
          <div>
            <Label>Frekuensi Berulang</Label>
            <select {...register("frequency")} className={inputClass}>
              <option value="DAILY">Harian (Daily)</option>
              <option value="WEEKLY">Mingguan (Weekly)</option>
              <option value="MONTHLY">Bulanan (Monthly)</option>
              <option value="YEARLY">Tahunan (Yearly)</option>
            </select>
          </div>
          <div>
            <Label>Eksekusi Berikutnya</Label>
            <input
              type="date"
              {...register("nextExecution")}
              className={inputClass}
            />
          </div>
        </div>
      )}

      <div>
        <Label>Description</Label>
        <input
          type="text"
          placeholder="Contoh: Makan siang / Gaji bulanan"
          {...register("description")}
          className={inputClass}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-error-500">
            {errors.description.message}
          </p>
        )}
      </div>

      <div>
        <Label>Notes (Opsional)</Label>
        <textarea
          rows={2}
          placeholder="Catatan tambahan..."
          {...register("notes")}
          className="w-full rounded-lg border border-gray-300 bg-transparent p-3 text-sm text-gray-800 focus:border-brand-400 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel}>
            Batal
          </Button>
        )}
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan..." : submitLabel}
        </Button>
      </div>
    </form>
  );
};
