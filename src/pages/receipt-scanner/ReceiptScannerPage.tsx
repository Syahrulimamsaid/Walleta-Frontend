import React, { useCallback, useState } from "react";
import { useNavigate } from "react-router";
import { useDropzone } from "react-dropzone";
import { FileImage, Send, Trash2, UploadCloud } from "lucide-react";
import toast from "react-hot-toast";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import Button from "../../components/ui/button/Button";
import Label from "../../components/form/Label";
import {
  useAccountsQuery,
  useCategoriesQuery,
} from "../../hooks/useFinanceQueries";
import { useFinanceStore } from "../../stores/useFinanceStore";
import {
  ReceiptExtractionResult,
  simulateReceiptOCR,
} from "../../services/automationMockService";
import { TransactionType } from "../../types";
import { formatIDR } from "../../utils/formatCurrency";

export default function ReceiptScannerPage() {
  const navigate = useNavigate();
  const { data: accounts = [] } = useAccountsQuery();
  const { data: categories = [] } = useCategoriesQuery();
  const addCandidate = useFinanceStore((s) => s.addCandidate);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [status, setStatus] = useState<"IDLE" | "SCANNING" | "DONE">("IDLE");
  const [extracted, setExtracted] = useState<ReceiptExtractionResult | null>(null);

  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [amount, setAmount] = useState<number>(125_000);
  const [accountId, setAccountId] = useState("acc-bank-1");
  const [categoryId, setCategoryId] = useState("cat-exp-4");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [date, setDate] = useState("2026-12-15");
  const [description, setDescription] = useState("Belanja Indomaret");

  const runSimulation = useCallback(async (name: string) => {
    setFileName(name);
    setStatus("SCANNING");
    const res = await simulateReceiptOCR();
    setExtracted(res);
    setAmount(res.total);
    setDate(res.date);
    setDescription(`Belanja ${res.merchant}`);
    setStatus("DONE");
    toast.success("Simulasi ekstraksi struk selesai");
  }, []);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      runSimulation(file.name);
    },
    [runSimulation]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
  });

  const parentCategories = categories.filter(
    (c) => !c.parentId && c.type === (type === "INCOME" ? "INCOME" : "EXPENSE")
  );
  const subcategories = categories.filter((c) => c.parentId === categoryId);

  const handleConfirmCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    addCandidate({
      source: "RECEIPT",
      date,
      description,
      amount,
      suggestedType: type,
      suggestedAccountId: accountId,
      suggestedCategoryId: categoryId,
      suggestedSubcategoryId: subcategoryId || undefined,
      rawText: extracted
        ? `Merchant: ${extracted.merchant} | Total: ${formatIDR(
            extracted.total
          )} | Items: ${extracted.items.map((i) => i.name).join(", ")}`
        : description,
    });
    toast.success("Hasil struk dikirim ke Unallocated Candidates");
    navigate("/candidates");
  };

  return (
    <>
      <PageMeta
        title="Receipt Scanner | Walleta"
        description="Simulasi scan struk belanja"
      />
      <PageBreadcrumb pageTitle="Receipt Scanner" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upload & Preview */}
        <div className="lg:col-span-5 space-y-5 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div
            {...getRootProps()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
              isDragActive
                ? "border-brand-500 bg-brand-50/50 dark:bg-brand-500/10"
                : "border-gray-300 hover:border-brand-400 dark:border-gray-700"
            }`}
          >
            <input {...getInputProps()} />
            <UploadCloud className="h-10 w-10 text-brand-500" />
            <p className="mt-3 text-sm font-semibold text-gray-800 dark:text-white">
              Drag & Drop struk belanja di sini
            </p>
            <p className="mt-1 text-xs text-gray-500">
              atau klik untuk Browse File (JPG, PNG)
            </p>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">
              Status:{" "}
              <strong className="text-gray-800 dark:text-white">{status}</strong>
            </span>
            <button
              type="button"
              onClick={() => runSimulation("struk-indomaret.jpg")}
              className="font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              Simulasikan Struk Indomaret
            </button>
          </div>

          {previewUrl && (
            <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
              <img
                src={previewUrl}
                alt="Preview struk"
                className="max-h-64 w-full object-contain bg-gray-50 dark:bg-gray-900"
              />
              <div className="flex items-center justify-between bg-gray-50 px-3 py-2 text-xs dark:bg-gray-800">
                <span className="flex items-center gap-1.5 truncate">
                  <FileImage className="h-4 w-4 text-brand-500" />
                  {fileName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewUrl(null);
                    setExtracted(null);
                    setStatus("IDLE");
                  }}
                  className="inline-flex items-center gap-1 text-error-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          )}

          {extracted && (
            <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 text-xs dark:border-gray-800 dark:bg-gray-800/50">
              <h4 className="font-semibold text-gray-900 dark:text-white">
                Receipt Preview — {extracted.merchant}
              </h4>
              <p className="mt-1 text-gray-500">
                Tanggal: {extracted.date} • Metode: {extracted.paymentMethod}
              </p>
              <ul className="mt-3 space-y-1 border-t border-gray-200 pt-2 dark:border-gray-700">
                {extracted.items.map((it) => (
                  <li key={it.name} className="flex justify-between">
                    <span>{it.name}</span>
                    <span className="font-medium">{formatIDR(it.price)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex justify-between border-t border-gray-200 pt-2 font-bold dark:border-gray-700">
                <span>Total</span>
                <span>{formatIDR(extracted.total)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Form Konfirmasi Candidate */}
        <div className="lg:col-span-7 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="mb-1 text-base font-semibold text-gray-900 dark:text-white">
            Extraction Form
          </h3>
          <p className="mb-5 text-xs text-gray-500">
            Hasil ekstraksi akan masuk ke Unallocated Candidates terlebih dahulu.
          </p>

          <form onSubmit={handleConfirmCandidate} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Transaction Type</Label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as TransactionType)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  <option value="EXPENSE">EXPENSE</option>
                  <option value="INCOME">INCOME</option>
                </select>
              </div>
              <div>
                <Label>Amount (IDR)</Label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Account</Label>
                <select
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Transaction Date</Label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Category</Label>
                <select
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setSubcategoryId("");
                  }}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  <option value="">-- Pilih Kategori --</option>
                  {parentCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Subcategory</Label>
                <select
                  value={subcategoryId}
                  onChange={(e) => setSubcategoryId(e.target.value)}
                  className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  <option value="">-- Pilih Subkategori --</option>
                  {subcategories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:text-white"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                size="sm"
                startIcon={<Send className="h-4 w-4" />}
              >
                Kirim ke Unallocated
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
