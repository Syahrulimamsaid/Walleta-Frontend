export interface EmailDetectionItem {
  id: string;
  emailDate: string;
  sender: string;
  subject: string;
  detectedAmount: number;
  suggestedType: "INCOME" | "EXPENSE";
  status: "PENDING_ALLOCATION" | "SENT_TO_UNALLOCATED";
  snippet: string;
}

export const mockEmailDetections: EmailDetectionItem[] = [
  {
    id: "eml-1",
    emailDate: "2026-12-15",
    sender: "notification@bank.com",
    subject: "Transfer Masuk",
    detectedAmount: 1_500_000,
    suggestedType: "INCOME",
    status: "PENDING_ALLOCATION",
    snippet:
      "Anda menerima transfer masuk sebesar Rp1.500.000 ke rekening BCA Tahapan pada 15 December 2026.",
  },
  {
    id: "eml-2",
    emailDate: "2026-12-14",
    sender: "billing@pln.co.id",
    subject: "Tagihan Listrik PLN Desember 2026",
    detectedAmount: 750_000,
    suggestedType: "EXPENSE",
    status: "PENDING_ALLOCATION",
    snippet:
      "Tagihan listrik pelanggan ID 5382910023 sebesar Rp750.000 telah diterbitkan.",
  },
  {
    id: "eml-3",
    emailDate: "2026-12-13",
    sender: "noreply@gopay.co.id",
    subject: "Pembayaran Merchant Berhasil",
    detectedAmount: 68_500,
    suggestedType: "EXPENSE",
    status: "SENT_TO_UNALLOCATED",
    snippet: "Pembayaran ke Kopi Kenangan sebesar Rp68.500 menggunakan GoPay.",
  },
];

export interface ReceiptExtractionResult {
  merchant: string;
  date: string;
  total: number;
  items: Array<{ name: string; price: number }>;
  paymentMethod: string;
  suggestedType: "EXPENSE";
  suggestedCategoryName: string;
}

export async function simulateReceiptOCR(): Promise<ReceiptExtractionResult> {
  await new Promise((r) => setTimeout(r, 900));
  return {
    merchant: "Indomaret",
    date: "2026-12-15",
    total: 125_000,
    items: [
      { name: "Milk", price: 25_000 },
      { name: "Bread", price: 20_000 },
      { name: "Soap", price: 30_000 },
      { name: "Snacks & Mineral Water", price: 50_000 },
    ],
    paymentMethod: "Debit Card",
    suggestedType: "EXPENSE",
    suggestedCategoryName: "Shopping",
  };
}
