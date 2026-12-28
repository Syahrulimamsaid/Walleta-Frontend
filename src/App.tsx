import { BrowserRouter as Router, Routes, Route } from "react-router";
import { Toaster } from "react-hot-toast";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import AuthMiddleware from "./Middleware/AuthMIddleware";
import GuestOnly from "./Middleware/GuestMiddleware";
import AuthSignIn from "./pages/Auth/SignIn";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";

import DashboardPage from "./pages/Dashboard/DashboardPage";
import TransactionsPage from "./pages/transactions/TransactionsPage";
import TransfersPage from "./pages/transfers/TransfersPage";
import AccountsPage from "./pages/accounts/AccountsPage";
import CategoriesPage from "./pages/categories/CategoriesPage";
import DebtsPage from "./pages/debts/DebtsPage";
import ReceivablesPage from "./pages/receivables/ReceivablesPage";
import RecurringPage from "./pages/recurring/RecurringPage";
import CandidatesPage from "./pages/candidates/CandidatesPage";
import VoiceAssistantPage from "./pages/voice-assistant/VoiceAssistantPage";
import ReceiptScannerPage from "./pages/receipt-scanner/ReceiptScannerPage";
import EmailIntegrationPage from "./pages/email-integration/EmailIntegrationPage";
import MonthlyReportPage from "./pages/reports/MonthlyReportPage";
import YearlyReportPage from "./pages/reports/YearlyReportPage";
import AdditionalReportsPage from "./pages/reports/AdditionalReportsPage";
import ProfileSettingsPage from "./pages/settings/ProfileSettingsPage";
import AppSettingsPage from "./pages/settings/AppSettingsPage";

export default function App() {
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
      <Router>
        <ScrollToTop />

        <Routes>
          <Route element={<AuthMiddleware />} path="/">
            <Route element={<AppLayout />} path="/">
              {/* Dashboard */}
              <Route index path="/" element={<DashboardPage />} />

              {/* Transactions */}
              <Route path="/transactions" element={<TransactionsPage defaultTab="ALL" pageTitle="All Transactions" />} />
              <Route path="/transactions/income" element={<TransactionsPage defaultTab="INCOME" pageTitle="Income Transactions" />} />
              <Route path="/transactions/expense" element={<TransactionsPage defaultTab="EXPENSE" pageTitle="Expense Transactions" />} />
              <Route path="/transfers" element={<TransfersPage />} />

              {/* Financial Accounts */}
              <Route path="/accounts" element={<AccountsPage pageTitle="All Accounts" />} />
              <Route path="/accounts/cash" element={<AccountsPage filterType="CASH" pageTitle="Cash Accounts" />} />
              <Route path="/accounts/bank" element={<AccountsPage filterType="BANK" pageTitle="Bank / Debit Accounts" />} />
              <Route path="/accounts/credit-card" element={<AccountsPage filterType="CREDIT_CARD" pageTitle="Credit Cards" />} />
              <Route path="/accounts/e-wallet" element={<AccountsPage filterType="E_WALLET" pageTitle="E-Wallet Accounts" />} />
              <Route path="/accounts/savings" element={<AccountsPage filterType="SAVINGS" pageTitle="Savings Accounts" />} />
              <Route path="/accounts/investment" element={<AccountsPage filterType="INVESTMENT" pageTitle="Investment Accounts" />} />

              {/* Financial Management */}
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/debts" element={<DebtsPage />} />
              <Route path="/receivables" element={<ReceivablesPage />} />
              <Route path="/recurring" element={<RecurringPage />} />

              {/* Automation & Unallocated */}
              <Route path="/voice-assistant" element={<VoiceAssistantPage />} />
              <Route path="/receipt-scanner" element={<ReceiptScannerPage />} />
              <Route path="/email-integration" element={<EmailIntegrationPage />} />
              <Route path="/candidates" element={<CandidatesPage />} />

              {/* Reports */}
              <Route path="/reports/monthly" element={<MonthlyReportPage />} />
              <Route path="/reports/yearly" element={<YearlyReportPage />} />
              <Route path="/reports/cash-flow" element={<AdditionalReportsPage kind="CASH_FLOW" />} />
              <Route path="/reports/accounts" element={<AdditionalReportsPage kind="ACCOUNTS" />} />
              <Route path="/reports/debt-receivable" element={<AdditionalReportsPage kind="DEBT_RECEIVABLE" />} />
              <Route path="/reports/credit-cards" element={<AdditionalReportsPage kind="CREDIT_CARD" />} />
              <Route path="/reports/transfers" element={<AdditionalReportsPage kind="TRANSFERS" />} />

              {/* Settings */}
              <Route path="/profile" element={<ProfileSettingsPage />} />
              <Route path="/settings/profile" element={<ProfileSettingsPage />} />
              <Route path="/settings/application" element={<AppSettingsPage />} />
            </Route>
          </Route>

          <Route
            path="/auth/signin"
            element={<GuestOnly children={<AuthSignIn />} />}
          />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}
