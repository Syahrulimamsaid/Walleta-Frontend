# Walleta — Personal Finance Management Dashboard

Frontend aplikasi **Personal Finance Management** berbasis **React, TypeScript, Vite, dan TailAdmin**.

## Tech Stack

- **React 19 + TypeScript + Vite**
- **TailAdmin + Tailwind CSS v4**
- **React Router v7**
- **TanStack Query** (`@tanstack/react-query`)
- **Zustand** (state & local demo persistence)
- **React Hook Form + Zod**
- **Axios** (interceptors + refresh token + centralized error normalization)
- **ApexCharts** (`react-apexcharts`)
- **Lucide React**

## Fitur Utama

- **Dashboard**: 6 Financial Overview Cards, Account Summary by Type, 6 ApexCharts (Income vs Expense, Monthly Cash Flow, Expense by Category, Income by Category, Expense by Account Type, Net Worth Trend), Recent Transactions, Top Expense Categories, Upcoming Bills & Debt Due Dates, serta filter periode (*This Month*, *Last Month*, *This Year*, *Custom Date Range*).
- **Account Management**: Cash, Bank/Debit, Credit Card (Limit, Outstanding, Available Credit, Billing/Due Date), E-Wallet, Savings, Investment, Loan, Receivable; Card/Table view; Account Detail Drawer & Transaction History.
- **Category Management**: Hierarchical tree untuk Income & Expense dengan expand/collapse, tambah kategori/subkategori, edit, dan hapus.
- **Transaction Management**: Reusable dynamic `TransactionForm` untuk Income, Expense, Transfer, Debt Disbursement, Debt Repayment, Receivable, dan Refund; filter lengkap & pagination.
- **Transfer Management**: Form transfer dengan visualisasi saldo sebelum dan sesudah perpindahan (`Source Account → Destination Account`).
- **Debt & Receivable Management**: Ringkasan, tabel, detail riwayat pembayaran/penerimaan, pembayaran parsial maupun pelunasan penuh.
- **Recurring Transactions**: Jadwal transaksi berulang (Daily/Weekly/Monthly/Yearly), pause/resume, dan execution history.
- **Automation & Unallocated Candidates**:
  - **Voice Assistant (UI Mock)**: Tombol mikrofon, animasi waveform, area transkripsi, preview editable, kirim ke Unallocated.
  - **Receipt Scanner (UI Mock)**: Drag & drop / browse struk, preview gambar, simulasi ekstraksi item & total, kirim ke Unallocated.
  - **Email Integration (UI Mock)**: Status koneksi Gmail, sinkronisasi, riwayat deteksi, preview email, kirim ke Unallocated.
  - **Unallocated / Candidates**: Konfirmasi alokasi menjadi transaksi resmi (memperbarui saldo akun & laporan) dengan proteksi terhadap double-allocation.
- **Reports**: Monthly Report, Yearly Report (rekap 12 bulan), Cash Flow Report, Account Balance Report, Debt & Receivable Report, Credit Card Report, dan Transfer Report.
- **Settings**: Profile, Change Password, Currency (IDR default), Date Format (`DD/MM/YYYY` default), dan Application Preferences.

## Struktur Folder

```text
src/
├── components/
│   ├── accounts/
│   ├── categories/
│   ├── charts/
│   ├── common/
│   ├── form/
│   ├── forms/
│   ├── tables/
│   └── ui/
├── hooks/
├── layout/
├── pages/
├── services/
├── stores/
├── types/
├── utils/
└── App.tsx
```

## Menjalankan Proyek

```bash
# Install dependencies
bun install

# Jalankan development server
bun run dev

# Build production (TypeScript + Vite)
bun run build
```

## Environment Variables

- `VITE_API_BASE_URL` — Base URL backend API (default: `http://localhost:3333/api`)
- `VITE_USE_MOCK` — Set `"false"` untuk menghubungkan ke backend API; secara default berjalan dalam mode mock lokal agar seluruh fitur dapat langsung diuji.
