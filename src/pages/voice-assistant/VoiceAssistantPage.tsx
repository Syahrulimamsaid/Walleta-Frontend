import React, { useState } from "react";
import { useNavigate } from "react-router";
import { CheckCircle2, Mic, MicOff, Send } from "lucide-react";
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
import { TransactionType } from "../../types";
import { todayISO } from "../../utils/formatDate";

export default function VoiceAssistantPage() {
  const navigate = useNavigate();
  const { data: accounts = [] } = useAccountsQuery();
  const { data: categories = [] } = useCategoriesQuery();
  const addCandidate = useFinanceStore((s) => s.addCandidate);

  const [listening, setListening] = useState(false);
  const [transcription, setTranscription] = useState(
    "Saya tadi makan siang 25 ribu menggunakan BCA."
  );

  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [amount, setAmount] = useState<number>(25_000);
  const [description, setDescription] = useState("Makan siang");
  const [accountId, setAccountId] = useState("acc-bank-1");
  const [categoryId, setCategoryId] = useState("cat-exp-1");
  const [subcategoryId, setSubcategoryId] = useState("cat-exp-1-2");
  const [date, setDate] = useState(todayISO());

  const parentCategories = categories.filter(
    (c) => !c.parentId && c.type === (type === "INCOME" ? "INCOME" : "EXPENSE")
  );
  const subcategories = categories.filter((c) => c.parentId === categoryId);

  const toggleMic = () => {
    if (!listening) {
      setListening(true);
      setTimeout(() => {
        setListening(false);
        setTranscription("Saya tadi makan siang 25 ribu menggunakan BCA.");
        setType("EXPENSE");
        setAmount(25_000);
        setDescription("Makan siang");
        setAccountId("acc-bank-1");
        setCategoryId("cat-exp-1");
        setSubcategoryId("cat-exp-1-2");
        toast.success("Simulasi transkripsi suara selesai");
      }, 1800);
    } else {
      setListening(false);
    }
  };

  const handleConfirmCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    addCandidate({
      source: "VOICE",
      date,
      description,
      amount,
      suggestedType: type,
      suggestedAccountId: accountId,
      suggestedCategoryId: categoryId,
      suggestedSubcategoryId: subcategoryId || undefined,
      rawText: transcription,
    });
    toast.success("Berhasil dikirim ke Unallocated Candidates");
    navigate("/candidates");
  };

  return (
    <>
      <PageMeta
        title="Voice Assistant | Walleta"
        description="Simulasi pencatatan transaksi melalui suara"
      />
      <PageBreadcrumb pageTitle="Voice Assistant" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Mic & Waveform */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-white/[0.03]">
          <button
            type="button"
            onClick={toggleMic}
            className={`flex h-24 w-24 items-center justify-center rounded-full transition ${
              listening
                ? "animate-pulse bg-error-500 text-white shadow-lg shadow-error-500/30"
                : "bg-brand-500 text-white hover:bg-brand-600 shadow-lg shadow-brand-500/25"
            }`}
          >
            {listening ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
          </button>

          <p className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
            {listening ? "Listening... Silakan berbicara" : "Tekan Mikrofon untuk Simulasi"}
          </p>

          {/* Waveform Bars */}
          <div className="mt-5 flex h-10 items-center justify-center gap-1.5">
            {[16, 28, 36, 22, 34, 20, 30, 18, 26].map((h, idx) => (
              <span
                key={idx}
                className={`w-1.5 rounded-full transition-all ${
                  listening
                    ? "animate-bounce bg-brand-500"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
                style={{
                  height: listening ? `${h}px` : "8px",
                  animationDelay: `${idx * 80}ms`,
                }}
              />
            ))}
          </div>

          <div className="mt-6 w-full text-left">
            <Label>Transcription Area</Label>
            <textarea
              rows={3}
              value={transcription}
              onChange={(e) => setTranscription(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Editable Preview -> Candidate */}
        <div className="lg:col-span-7 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                Transaction Preview
              </h3>
              <p className="text-xs text-gray-500">
                Ubah hasil deteksi sebelum dikirim sebagai candidate ke Unallocated.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> UI Mock Simulation
            </span>
          </div>

          <form onSubmit={handleConfirmCandidate} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Type</Label>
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
                <Label>Date</Label>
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
                Confirm as Candidate
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
