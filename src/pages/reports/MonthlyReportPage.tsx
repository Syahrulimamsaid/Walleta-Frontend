import { useMemo, useState } from "react";
import { Activity, Percent, TrendingDown, TrendingUp } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { SummaryCard } from "../../components/common/SummaryCard";
import { ChartContainer } from "../../components/common/ChartContainer";
import {
  CashFlowBarChart,
  CategoryDonutChart,
  HorizontalBarChart,
  IncomeExpenseAreaChart,
} from "../../components/charts/FinanceCharts";
import { TransactionTable } from "../../components/tables/TransactionTable";
import {
  useAccountsQuery,
  useMonthlyReportQuery,
} from "../../hooks/useFinanceQueries";
import { formatIDR } from "../../utils/formatCurrency";

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export default function MonthlyReportPage() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(12);
  const [accountId, setAccountId] = useState("");
  const [accountType, setAccountType] = useState("");

  const { data: accounts = [] } = useAccountsQuery();
  const { data: report } = useMonthlyReportQuery({
    year,
    month,
    accountId: accountId || undefined,
    accountType: accountType || undefined,
  });

  const trxs = report?.transactions ?? [];

  // Daily series (days 1..31)
  const dailyData = useMemo(() => {
    const days = Array.from({ length: 31 }, (_, i) => String(i + 1));
    const income = Array(31).fill(0);
    const expense = Array(31).fill(0);
    trxs.forEach((t) => {
      const day = Number(t.date.split("-")[2]) - 1;
      if (day >= 0 && day < 31) {
        if (t.type === "INCOME") income[day] += t.amount;
        if (t.type === "EXPENSE") expense[day] += t.amount;
      }
    });
    const cashFlow = income.map((inc, idx) => inc - expense[idx]);
    return { days, income, expense, cashFlow };
  }, [trxs]);

  const groupSum = (
    filterFn: (t: (typeof trxs)[number]) => boolean,
    keyFn: (t: (typeof trxs)[number]) => string
  ) => {
    const map = new Map<string, number>();
    trxs.filter(filterFn).forEach((t) => {
      const k = keyFn(t);
      map.set(k, (map.get(k) ?? 0) + t.amount);
    });
    const entries = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return {
      labels: entries.map((e) => e[0]),
      series: entries.map((e) => e[1]),
    };
  };

  const expByCat = groupSum(
    (t) => t.type === "EXPENSE",
    (t) => t.categoryName || "Lainnya"
  );
  const incByCat = groupSum(
    (t) => t.type === "INCOME",
    (t) => t.categoryName || "Lainnya"
  );
  const expByAccType = groupSum(
    (t) => t.type === "EXPENSE",
    (t) => t.accountType || "OTHER"
  );

  return (
    <>
      <PageMeta title="Monthly Report | Walleta" description="Laporan Keuangan Bulanan" />
      <PageBreadcrumb pageTitle="Monthly Report" />

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="h-10 rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          {[2025, 2026, 2027].map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="h-10 rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          {MONTHS.map((m, idx) => (
            <option key={m} value={idx + 1}>
              {m}
            </option>
          ))}
        </select>
        <select
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          className="h-10 rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          <option value="">Semua Akun</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select
          value={accountType}
          onChange={(e) => setAccountType(e.target.value)}
          className="h-10 rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          <option value="">Semua Tipe Akun</option>
          <option value="CASH">CASH</option>
          <option value="BANK">BANK</option>
          <option value="CREDIT_CARD">CREDIT_CARD</option>
          <option value="E_WALLET">E_WALLET</option>
        </select>
      </div>

      {/* Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Total Income"
          value={formatIDR(report?.totalIncome ?? 0)}
          tone="income"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <SummaryCard
          title="Total Expense"
          value={formatIDR(report?.totalExpense ?? 0)}
          tone="expense"
          icon={<TrendingDown className="h-5 w-5" />}
        />
        <SummaryCard
          title="Net Cash Flow"
          value={formatIDR(report?.netCashFlow ?? 0)}
          tone={(report?.netCashFlow ?? 0) >= 0 ? "income" : "expense"}
          icon={<Activity className="h-5 w-5" />}
        />
        <SummaryCard
          title="Savings Rate"
          value={`${report?.savingsRate ?? 0}%`}
          tone="transfer"
          icon={<Percent className="h-5 w-5" />}
        />
      </div>

      {/* 6 Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartContainer title="Daily Income vs Expense">
          <IncomeExpenseAreaChart
            categories={dailyData.days}
            incomeSeries={dailyData.income}
            expenseSeries={dailyData.expense}
          />
        </ChartContainer>
        <ChartContainer title="Daily Cash Flow">
          <CashFlowBarChart
            categories={dailyData.days}
            data={dailyData.cashFlow}
          />
        </ChartContainer>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartContainer title="Expense by Category">
          <CategoryDonutChart labels={expByCat.labels} series={expByCat.series} />
        </ChartContainer>
        <ChartContainer title="Income by Category">
          <CategoryDonutChart
            labels={incByCat.labels}
            series={incByCat.series}
            colors={["#12B76A", "#0BA5EC", "#465FFF"]}
          />
        </ChartContainer>
        <ChartContainer title="Expense by Account Type">
          <CategoryDonutChart
            labels={expByAccType.labels}
            series={expByAccType.series}
            colors={["#FB6514", "#465FFF", "#F04438"]}
          />
        </ChartContainer>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartContainer
          title="Top Expense Categories"
          className="lg:col-span-5"
        >
          <HorizontalBarChart
            categories={expByCat.labels.slice(0, 6)}
            data={expByCat.series.slice(0, 6)}
          />
        </ChartContainer>
        <div className="lg:col-span-7 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
            Transaksi Bulan Ini ({trxs.length})
          </h3>
          <TransactionTable transactions={trxs} />
        </div>
      </div>
    </>
  );
}
