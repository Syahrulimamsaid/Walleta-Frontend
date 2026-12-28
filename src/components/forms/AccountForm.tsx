import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Account, AccountType, CreateAccountPayload } from "../../types";
import Label from "../form/Label";
import Button from "../ui/button/Button";

const accountSchema = z.object({
  type: z.enum([
    "CASH",
    "BANK",
    "CREDIT_CARD",
    "E_WALLET",
    "SAVINGS",
    "INVESTMENT",
    "LOAN",
    "RECEIVABLE",
  ]),
  name: z.string().min(2, "Nama akun minimal 2 karakter"),
  institution: z.string().min(1, "Institusi / penyedia wajib diisi"),
  balance: z.number(),
  status: z.enum(["ACTIVE", "INACTIVE", "FROZEN"]),
  accountNumber: z.string().optional(),
  creditLimit: z.number().optional(),
  outstandingBalance: z.number().optional(),
  billingDate: z.number().min(1).max(31).optional(),
  dueDate: z.number().min(1).max(31).optional(),
  interestRate: z.number().optional(),
  targetAmount: z.number().optional(),
  notes: z.string().optional(),
});

type AccountFormValues = z.infer<typeof accountSchema>;

const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm text-gray-800 focus:border-brand-400 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

const accountTypes: Array<{ value: AccountType; label: string; desc: string }> = [
  { value: "CASH", label: "Cash", desc: "Dompet / Uang Tunai" },
  { value: "BANK", label: "Bank / Debit", desc: "Rekening & Kartu Debit" },
  { value: "CREDIT_CARD", label: "Credit Card", desc: "Kartu Kredit & Limit" },
  { value: "E_WALLET", label: "E-Wallet", desc: "DANA, OVO, GoPay, ShopeePay" },
  { value: "SAVINGS", label: "Savings", desc: "Tabungan / Dana Darurat" },
  { value: "INVESTMENT", label: "Investment", desc: "Reksa Dana, Saham, Emas" },
  { value: "LOAN", label: "Loan", desc: "Akun Pinjaman" },
  { value: "RECEIVABLE", label: "Receivable", desc: "Akun Piutang" },
];

export const AccountForm: React.FC<{
  initial?: Account | null;
  defaultType?: AccountType;
  isSubmitting?: boolean;
  onSubmit: (payload: CreateAccountPayload) => void;
  onCancel: () => void;
}> = ({ initial, defaultType = "BANK", isSubmitting, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      type: initial?.type ?? defaultType,
      name: initial?.name ?? "",
      institution: initial?.institution ?? "",
      balance: initial?.balance ?? 0,
      status: initial?.status ?? "ACTIVE",
      accountNumber: initial?.accountNumber ?? "",
      creditLimit: initial?.creditLimit ?? 10_000_000,
      outstandingBalance: initial?.outstandingBalance ?? 0,
      billingDate: initial?.billingDate ?? 20,
      dueDate: initial?.dueDate ?? 5,
      interestRate: initial?.interestRate ?? 0,
      targetAmount: initial?.targetAmount ?? 0,
      notes: initial?.notes ?? "",
    },
  });

  const selectedType = watch("type");

  return (
    <form
      onSubmit={handleSubmit((vals) => {
        onSubmit({
          type: vals.type,
          name: vals.name,
          institution: vals.institution,
          balance: vals.type === "CREDIT_CARD" ? -(vals.outstandingBalance ?? 0) : vals.balance,
          status: vals.status,
          accountNumber: vals.accountNumber || undefined,
          creditLimit: vals.type === "CREDIT_CARD" ? vals.creditLimit : undefined,
          outstandingBalance:
            vals.type === "CREDIT_CARD" ? vals.outstandingBalance : undefined,
          billingDate: vals.type === "CREDIT_CARD" ? vals.billingDate : undefined,
          dueDate: vals.type === "CREDIT_CARD" ? vals.dueDate : undefined,
          interestRate:
            vals.type === "SAVINGS" || vals.type === "INVESTMENT"
              ? vals.interestRate
              : undefined,
          targetAmount: vals.type === "SAVINGS" ? vals.targetAmount : undefined,
          notes: vals.notes || undefined,
        });
      })}
      className="space-y-4"
    >
      <div>
        <Label>Pilih Jenis Akun</Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {accountTypes.map((item) => {
            const active = selectedType === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setValue("type", item.value)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  active
                    ? "border-brand-500 bg-brand-50/70 dark:border-brand-400 dark:bg-brand-500/15"
                    : "border-gray-200 hover:border-gray-300 dark:border-gray-700"
                }`}
              >
                <p className="text-xs font-semibold text-gray-900 dark:text-white">
                  {item.label}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-gray-500 dark:text-gray-400">
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>Account Name</Label>
          <input
            type="text"
            placeholder="Contoh: BCA Tahapan / Dompet"
            {...register("name")}
            className={inputClass}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-error-500">{errors.name.message}</p>
          )}
        </div>
        <div>
          <Label>Institution / Provider</Label>
          <input
            type="text"
            placeholder="Contoh: Bank BCA / DANA / Tunai"
            {...register("institution")}
            className={inputClass}
          />
          {errors.institution && (
            <p className="mt-1 text-xs text-error-500">
              {errors.institution.message}
            </p>
          )}
        </div>
      </div>

      {selectedType === "CREDIT_CARD" ? (
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-gray-50/60 p-4 dark:border-gray-800 dark:bg-white/[0.02] sm:grid-cols-2">
          <div>
            <Label>Credit Limit (IDR)</Label>
            <input
              type="number"
              {...register("creditLimit", { valueAsNumber: true })}
              className={inputClass}
            />
          </div>
          <div>
            <Label>Outstanding Balance (IDR)</Label>
            <input
              type="number"
              {...register("outstandingBalance", { valueAsNumber: true })}
              className={inputClass}
            />
          </div>
          <div>
            <Label>Billing Date (Tgl 1-31)</Label>
            <input
              type="number"
              min={1}
              max={31}
              {...register("billingDate", { valueAsNumber: true })}
              className={inputClass}
            />
          </div>
          <div>
            <Label>Due Date (Tgl 1-31)</Label>
            <input
              type="number"
              min={1}
              max={31}
              {...register("dueDate", { valueAsNumber: true })}
              className={inputClass}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label>Current Balance (IDR)</Label>
            <input
              type="number"
              {...register("balance", { valueAsNumber: true })}
              className={inputClass}
            />
          </div>
          <div>
            <Label>Account Number / ID (Opsional)</Label>
            <input
              type="text"
              placeholder="**** 1234"
              {...register("accountNumber")}
              className={inputClass}
            />
          </div>
        </div>
      )}

      {(selectedType === "SAVINGS" || selectedType === "INVESTMENT") && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label>Estimasi Return / Bunga (% p.a)</Label>
            <input
              type="number"
              step="0.1"
              {...register("interestRate", { valueAsNumber: true })}
              className={inputClass}
            />
          </div>
          {selectedType === "SAVINGS" && (
            <div>
              <Label>Target Tabungan (IDR)</Label>
              <input
                type="number"
                {...register("targetAmount", { valueAsNumber: true })}
                className={inputClass}
              />
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>Status</Label>
          <select {...register("status")} className={inputClass}>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="FROZEN">FROZEN</option>
          </select>
        </div>
        <div>
          <Label>Notes (Opsional)</Label>
          <input type="text" {...register("notes")} className={inputClass} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="outline" size="sm" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan..." : initial ? "Simpan Perubahan" : "Tambah Akun"}
        </Button>
      </div>
    </form>
  );
};
