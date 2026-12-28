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
  NetWorthLineChart,
} from "../../components/charts/FinanceCharts";
import {
  useAccountsQuery,
  useYearlyReportQuery,
} from "../../hooks/useFinanceQueries";
import { formatIDR } from "../../utils/formatCurrency";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

const MONTHS = [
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

export default function YearlyReportPage() {
  const [year, setYear] = useState(2026);
  const [accountId, setAccountId] = useState("");
  const [accountType, setAccountType] = useState("");

  const { data: accounts = [] } = useAccountsQuery();
  const { data: report } = useYearlyReportQuery({
    year,
    accountId: accountId || undefined,
    accountType: accountType || undefined,
  });

  const trxs = report?.transactions ?? [];

  const monthlyRecap = useMemo(() => {
    const rows = MONTHS.map((label, idx) => {
      const mStr = `${year}-${String(idx + 1).padStart(2, "0")}`;
      const mTrxs = trxs.filter((t) => t.date.startsWith(mStr));
      const inc = mTrxs
        .filter((t) => t.type === "INCOME")
        .reduce((s, t) => s + t.amount, 0);
      const exp = mTrxs
        .filter((t) => t.type === "EXPENSE")
        .reduce((s, t) => s + t.amount, 0);
      return { label, income: inc, expense: exp, cashFlow: inc - exp };
    });
    return rows;
  }, [trxs, year]);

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
      <PageMeta title="Yearly Report | Walleta" description="Laporan Keuangan Tahunan" />
      <PageBreadcrumb pageTitle="Yearly Report" />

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

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Annual Income"
          value={formatIDR(report?.totalIncome ?? 0)}
          tone="income"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <SummaryCard
          title="Annual Expense"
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartContainer title="Monthly Income vs Expense">
          <NetWorthLineChart
            categories={MONTHS}
            series={monthlyRecap.map((r) => r.income)}
            seriesName="Income"
            secondarySeries={{
              name: "Expense",
              data: monthlyRecap.map((r) => r.expense),
            }}
          />
        </ChartContainer>
        <ChartContainer title="Monthly Cash Flow">
          <CashFlowBarChart
            categories={MONTHS}
            data={monthlyRecap.map((r) => r.cashFlow)}
          />
        </ChartContainer>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartContainer title="Annual Expense by Category">
          <CategoryDonutChart labels={expByCat.labels} series={expByCat.series} />
        </ChartContainer>
        <ChartContainer title="Annual Income by Category">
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
        <ChartContainer title="Top Expense Categories" className="lg:col-span-5">
          <HorizontalBarChart
            categories={expByCat.labels.slice(0, 6)}
            data={expByCat.series.slice(0, 6)}
          />
        </ChartContainer>

        <div className="lg:col-span-7 rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Rekapitulasi 12 Bulan ({year})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-200 bg-gray-50/70 dark:border-gray-800 dark:bg-white/[0.02]">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Bulan
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Income
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Expense
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Net Cash Flow
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                {monthlyRecap.map((row) => (
                  <TableRow key={row.label}>
                    <TableCell className="px-4 py-2.5 font-medium text-gray-900 dark:text-white">
                      {row.label}
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-right text-sm text-success-600">
                      {formatIDR(row.income)}
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-right text-sm text-error-600">
                      {formatIDR(row.expense)}
                    </TableCell>
                    <TableCell
                      className={`px-4 py-2.5 text-right text-sm font-semibold ${
                        row.cashFlow >= 0 ? "text-brand-600" : "text-error-600"
                      }`}
                    >
                      {formatIDR(row.cashFlow)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </>
  );
}
