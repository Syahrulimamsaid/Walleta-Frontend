import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  CreditCard,
  Landmark,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { SummaryCard } from "../../components/common/SummaryCard";
import { ChartContainer } from "../../components/common/ChartContainer";
import {
  CashFlowBarChart,
  CategoryDonutChart,
  IncomeExpenseAreaChart,
  NetWorthLineChart,
} from "../../components/charts/FinanceCharts";
import { TransactionTable } from "../../components/tables/TransactionTable";
import { CardGridSkeleton } from "../../components/common/LoadingSkeleton";
import { StatusBadge } from "../../components/common/StatusBadge";
import {
  useAccountsQuery,
  useDashboardSummaryQuery,
  useDebtsQuery,
  useRecurringQuery,
  useTransactionsQuery,
} from "../../hooks/useFinanceQueries";
import { resolveDateRange } from "../../services/dashboardService";
import { DateFilterPreset } from "../../types";
import { formatIDR } from "../../utils/formatCurrency";
import { formatDateID } from "../../utils/formatDate";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Ags",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export default function DashboardPage() {
  const [preset, setPreset] = useState<DateFilterPreset>("THIS_MONTH");
  const [customStart, setCustomStart] = useState("2026-12-01");
  const [customEnd, setCustomEnd] = useState("2026-12-31");

  const queryParams = useMemo(
    () => ({
      preset,
      startDate: preset === "CUSTOM" ? customStart : undefined,
      endDate: preset === "CUSTOM" ? customEnd : undefined,
    }),
    [preset, customStart, customEnd]
  );

  const { data: summary, isLoading: loadingSummary } =
    useDashboardSummaryQuery(queryParams);
  const { data: accounts = [] } = useAccountsQuery();
  const { data: allTransactions = [] } = useTransactionsQuery();
  const { data: debts = [] } = useDebtsQuery();
  const { data: recurring = [] } = useRecurringQuery();

  const { startDate, endDate } = useMemo(
    () => resolveDateRange(queryParams),
    [queryParams]
  );

  const filteredTrxs = useMemo(
    () =>
      allTransactions.filter((t) => t.date >= startDate && t.date <= endDate),
    [allTransactions, startDate, endDate]
  );

  // Account Summary by Type
  const accountSummary = useMemo(() => {
    const sumBy = (type: string) =>
      accounts
        .filter((a) => a.type === type)
        .reduce((s, a) => s + (type === "CREDIT_CARD" ? a.outstandingBalance ?? 0 : a.balance), 0);

    return [
      { label: "Cash", value: sumBy("CASH"), tone: "default" as const },
      { label: "Bank / Debit", value: sumBy("BANK"), tone: "transfer" as const },
      { label: "E-Wallet", value: sumBy("E_WALLET"), tone: "income" as const },
      { label: "Savings", value: sumBy("SAVINGS"), tone: "income" as const },
      { label: "Investment", value: sumBy("INVESTMENT"), tone: "receivable" as const },
      {
        label: "Credit Card Outstanding",
        value: sumBy("CREDIT_CARD"),
        tone: "expense" as const,
      },
    ];
  }, [accounts]);

  // Monthly series for 2026
  const monthlyChartData = useMemo(() => {
    const income = Array(12).fill(0);
    const expense = Array(12).fill(0);

    allTransactions.forEach((t) => {
      const m = new Date(t.date).getMonth();
      if (Number.isNaN(m)) return;
      if (t.type === "INCOME") income[m] += t.amount;
      if (t.type === "EXPENSE") expense[m] += t.amount;
    });

    const cashFlow = income.map((inc, idx) => inc - expense[idx]);
    // Net worth trend cumulative baseline
    let runningNW = 95_000_000;
    const netWorthTrend = cashFlow.map((cf) => {
      runningNW += cf;
      return runningNW;
    });

    return { income, expense, cashFlow, netWorthTrend };
  }, [allTransactions]);

  // Donut aggregations
  const expenseByCategory = useMemo(() => {
    const map = new Map<string, number>();
    filteredTrxs
      .filter((t) => t.type === "EXPENSE")
      .forEach((t) => {
        const key = t.categoryName || "Lainnya";
        map.set(key, (map.get(key) ?? 0) + t.amount);
      });
    const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return {
      labels: entries.map((e) => e[0]),
      series: entries.map((e) => e[1]),
      entries,
    };
  }, [filteredTrxs]);

  const incomeByCategory = useMemo(() => {
    const map = new Map<string, number>();
    filteredTrxs
      .filter((t) => t.type === "INCOME")
      .forEach((t) => {
        const key = t.categoryName || "Lainnya";
        map.set(key, (map.get(key) ?? 0) + t.amount);
      });
    const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return {
      labels: entries.map((e) => e[0]),
      series: entries.map((e) => e[1]),
    };
  }, [filteredTrxs]);

  const expenseByAccountType = useMemo(() => {
    const map = new Map<string, number>();
    filteredTrxs
      .filter((t) => t.type === "EXPENSE")
      .forEach((t) => {
        const key = t.accountType || "OTHER";
        map.set(key, (map.get(key) ?? 0) + t.amount);
      });
    const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return {
      labels: entries.map((e) => e[0]),
      series: entries.map((e) => e[1]),
    };
  }, [filteredTrxs]);

  const upcomingDebts = debts.filter((d) => d.status !== "SETTLED");
  const activeBills = recurring.filter((r) => r.status === "ACTIVE" && r.type === "EXPENSE");

  return (
    <>
      <PageMeta
        title="Dashboard | Walleta Personal Finance"
        description="Personal Finance Management Dashboard"
      />
      <PageBreadcrumb pageTitle="Financial Dashboard" />

      {/* Date Range Filter */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "THIS_MONTH", label: "This Month" },
              { key: "LAST_MONTH", label: "Last Month" },
              { key: "THIS_YEAR", label: "This Year" },
              { key: "CUSTOM", label: "Custom Date Range" },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setPreset(item.key)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                preset === item.key
                  ? "bg-brand-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {preset === "CUSTOM" && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="h-9 rounded-lg border border-gray-300 bg-transparent px-3 text-xs dark:border-gray-700 dark:text-white"
            />
            <span className="text-xs text-gray-400">s/d</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="h-9 rounded-lg border border-gray-300 bg-transparent px-3 text-xs dark:border-gray-700 dark:text-white"
            />
          </div>
        )}
      </div>

      {/* A. Financial Overview Cards */}
      {loadingSummary || !summary ? (
        <CardGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard
            title="Total Assets"
            value={formatIDR(summary.totalAssets)}
            subtitle="Kas, Bank, E-Wallet, Tabungan & Investasi"
            tone="income"
            icon={<Landmark className="h-5 w-5" />}
          />
          <SummaryCard
            title="Total Liabilities"
            value={formatIDR(summary.totalLiabilities)}
            subtitle="Kartu Kredit & Sisa Utang"
            tone="debt"
            icon={<CreditCard className="h-5 w-5" />}
          />
          <SummaryCard
            title="Net Worth"
            value={formatIDR(summary.netWorth)}
            subtitle="Total Assets - Total Liabilities"
            tone="transfer"
            icon={<Wallet className="h-5 w-5" />}
          />
          <SummaryCard
            title="Monthly Income"
            value={formatIDR(summary.monthlyIncome)}
            subtitle={`${formatDateID(startDate)} - ${formatDateID(endDate)}`}
            tone="income"
            icon={<TrendingUp className="h-5 w-5" />}
          />
          <SummaryCard
            title="Monthly Expense"
            value={formatIDR(summary.monthlyExpense)}
            subtitle={`${formatDateID(startDate)} - ${formatDateID(endDate)}`}
            tone="expense"
            icon={<TrendingDown className="h-5 w-5" />}
          />
          <SummaryCard
            title="Net Cash Flow"
            value={formatIDR(summary.netCashFlow)}
            subtitle="Income - Expense pada periode terpilih"
            tone={summary.netCashFlow >= 0 ? "income" : "expense"}
            icon={<Activity className="h-5 w-5" />}
          />
        </div>
      )}

      {/* B. Account Summary */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
            Account Summary
          </h3>
          <Link
            to="/accounts"
            className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
          >
            Lihat Semua Akun →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {accountSummary.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 dark:border-gray-800 dark:bg-white/[0.02]"
            >
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {item.label}
              </p>
              <p className="mt-1.5 truncate text-sm font-bold text-gray-900 dark:text-white">
                {formatIDR(item.value)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* C. 6 Financial Charts (ApexCharts) */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartContainer
          title="Income vs Expense"
          subtitle="Perbandingan arus masuk & keluar bulanan (2026)"
        >
          <IncomeExpenseAreaChart
            categories={MONTH_NAMES}
            incomeSeries={monthlyChartData.income}
            expenseSeries={monthlyChartData.expense}
          />
        </ChartContainer>

        <ChartContainer
          title="Monthly Cash Flow"
          subtitle="Surplus / defisit kas setiap bulan"
        >
          <CashFlowBarChart
            categories={MONTH_NAMES}
            data={monthlyChartData.cashFlow}
          />
        </ChartContainer>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartContainer title="Expense by Category" subtitle="Periode terpilih">
          <CategoryDonutChart
            labels={expenseByCategory.labels}
            series={expenseByCategory.series}
          />
        </ChartContainer>

        <ChartContainer title="Income by Category" subtitle="Periode terpilih">
          <CategoryDonutChart
            labels={incomeByCategory.labels}
            series={incomeByCategory.series}
            colors={["#12B76A", "#0BA5EC", "#465FFF", "#7A5AF8"]}
          />
        </ChartContainer>

        <ChartContainer
          title="Expense by Account Type"
          subtitle="Distribusi sumber dana"
        >
          <CategoryDonutChart
            labels={expenseByAccountType.labels}
            series={expenseByAccountType.series}
            colors={["#FB6514", "#465FFF", "#F04438", "#0BA5EC"]}
          />
        </ChartContainer>
      </div>

      <div className="mt-6">
        <ChartContainer
          title="Net Worth Trend"
          subtitle="Perkembangan kekayaan bersih sepanjang tahun"
        >
          <NetWorthLineChart
            categories={MONTH_NAMES}
            series={monthlyChartData.netWorthTrend}
          />
        </ChartContainer>
      </div>

      {/* D, E, F: Recent Transactions, Top Expense Categories, Upcoming Bills & Debt Due */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
              Recent Transactions
            </h3>
            <Link
              to="/transactions"
              className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              Semua Transaksi →
            </Link>
          </div>
          <TransactionTable transactions={filteredTrxs.slice(0, 6)} compact />
        </div>

        <div className="space-y-6 xl:col-span-5">
          {/* E. Top Expense Categories */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <h3 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
              Top Expense Categories
            </h3>
            {expenseByCategory.entries.length === 0 ? (
              <p className="text-sm text-gray-500">Belum ada pengeluaran pada periode ini.</p>
            ) : (
              <div className="space-y-3">
                {expenseByCategory.entries.slice(0, 5).map(([name, total]) => {
                  const maxVal = expenseByCategory.entries[0][1] || 1;
                  const pct = Math.round((total / maxVal) * 100);
                  return (
                    <div key={name}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="font-medium text-gray-700 dark:text-gray-200">
                          {name}
                        </span>
                        <span className="font-semibold text-error-600 dark:text-error-400">
                          {formatIDR(total)}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                        <div
                          className="h-full rounded-full bg-error-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* F. Upcoming Bills & Debt Due Date */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
                Upcoming Bills & Debt Due Date
              </h3>
              <CalendarClock className="h-4 w-4 text-gray-400" />
            </div>
            <div className="space-y-3">
              {upcomingDebts.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-gray-800"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
                      <ArrowUpRight className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {d.creditor}
                      </p>
                      <p className="text-xs text-gray-500">
                        Jatuh tempo: {formatDateID(d.dueDate)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                      {formatIDR(d.remainingAmount)}
                    </p>
                    <StatusBadge
                      label={d.status}
                      tone={d.status === "OVERDUE" ? "expense" : "debt"}
                    />
                  </div>
                </div>
              ))}

              {activeBills.slice(0, 3).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-gray-800"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-light-50 text-blue-light-600 dark:bg-blue-light-500/15 dark:text-blue-light-400">
                      <ArrowDownRight className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {b.description}
                      </p>
                      <p className="text-xs text-gray-500">
                        Tagihan berikutnya: {formatDateID(b.nextExecution)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-gray-800 dark:text-white">
                    {formatIDR(b.amount)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
