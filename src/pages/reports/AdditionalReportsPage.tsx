import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { SummaryCard } from "../../components/common/SummaryCard";
import { ChartContainer } from "../../components/common/ChartContainer";
import { CashFlowBarChart } from "../../components/charts/FinanceCharts";
import { StatusBadge } from "../../components/common/StatusBadge";
import { TransactionTable } from "../../components/tables/TransactionTable";
import {
  useAccountsQuery,
  useDebtsQuery,
  useReceivablesQuery,
  useTransactionsQuery,
  useTransfersQuery,
} from "../../hooks/useFinanceQueries";
import { formatIDR } from "../../utils/formatCurrency";
import { formatDateID } from "../../utils/formatDate";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

export type AdditionalReportKind =
  | "CASH_FLOW"
  | "ACCOUNTS"
  | "DEBT_RECEIVABLE"
  | "CREDIT_CARD"
  | "TRANSFERS";

const titleMap: Record<AdditionalReportKind, string> = {
  CASH_FLOW: "Cash Flow Report",
  ACCOUNTS: "Account Balance Report",
  DEBT_RECEIVABLE: "Debt & Receivable Report",
  CREDIT_CARD: "Credit Card Report",
  TRANSFERS: "Transfer Report",
};

export default function AdditionalReportsPage({
  kind,
}: {
  kind: AdditionalReportKind;
}) {
  const { data: accounts = [] } = useAccountsQuery();
  const { data: transactions = [] } = useTransactionsQuery();
  const { data: debts = [] } = useDebtsQuery();
  const { data: receivables = [] } = useReceivablesQuery();
  const { data: transfers = [] } = useTransfersQuery();

  const title = titleMap[kind];

  return (
    <>
      <PageMeta title={`${title} | Walleta`} description={title} />
      <PageBreadcrumb pageTitle={title} />

      {kind === "CASH_FLOW" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SummaryCard
              title="Total Cash Inflow"
              value={formatIDR(
                transactions
                  .filter((t) => t.type === "INCOME")
                  .reduce((s, t) => s + t.amount, 0)
              )}
              tone="income"
            />
            <SummaryCard
              title="Total Cash Outflow"
              value={formatIDR(
                transactions
                  .filter((t) => t.type === "EXPENSE")
                  .reduce((s, t) => s + t.amount, 0)
              )}
              tone="expense"
            />
            <SummaryCard
              title="Net Cash Flow"
              value={formatIDR(
                transactions
                  .filter((t) => t.type === "INCOME")
                  .reduce((s, t) => s + t.amount, 0) -
                  transactions
                    .filter((t) => t.type === "EXPENSE")
                    .reduce((s, t) => s + t.amount, 0)
              )}
              tone="transfer"
            />
          </div>
          <ChartContainer title="Cash Flow Trend (Okt - Des 2026)">
            <CashFlowBarChart
              categories={["Okt 2026", "Nov 2026", "Des 2026"]}
              data={[13_100_000, 11_700_000, 19_990_000]}
            />
          </ChartContainer>
        </div>
      )}

      {kind === "ACCOUNTS" && (
        <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-200 bg-gray-50/70 dark:border-gray-800">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Account
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Institution
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Type
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Balance
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                {accounts.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="px-4 py-3 font-medium">
                      {a.name}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-500">
                      {a.institution}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm">{a.type}</TableCell>
                    <TableCell className="px-4 py-3 text-right font-semibold">
                      {formatIDR(a.balance)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {kind === "DEBT_RECEIVABLE" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <h3 className="mb-4 text-base font-semibold text-orange-600">
              Debt Report ({debts.length})
            </h3>
            <div className="space-y-3">
              {debts.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-gray-800"
                >
                  <div>
                    <p className="font-medium">{d.creditor}</p>
                    <p className="text-xs text-gray-500">
                      Due: {formatDateID(d.dueDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-orange-600">
                      {formatIDR(d.remainingAmount)}
                    </p>
                    <StatusBadge label={d.status} tone="debt" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <h3 className="mb-4 text-base font-semibold text-purple-600">
              Receivable Report ({receivables.length})
            </h3>
            <div className="space-y-3">
              {receivables.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-gray-100 p-3 dark:border-gray-800"
                >
                  <div>
                    <p className="font-medium">{r.debtor}</p>
                    <p className="text-xs text-gray-500">
                      Due: {formatDateID(r.dueDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-purple-600">
                      {formatIDR(r.remainingAmount)}
                    </p>
                    <StatusBadge label={r.status} tone="receivable" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {kind === "CREDIT_CARD" && (
        <div className="space-y-6">
          {accounts
            .filter((a) => a.type === "CREDIT_CARD")
            .map((cc) => {
              const ccTrxs = transactions.filter((t) => t.accountId === cc.id);
              return (
                <div
                  key={cc.id}
                  className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {cc.name}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {cc.institution} • Billing Period: Tgl {cc.billingDate} • Due Date: Tgl{" "}
                        {cc.dueDate}
                      </p>
                    </div>
                    <StatusBadge label={cc.status} tone="income" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <SummaryCard
                      title="Credit Limit"
                      value={formatIDR(cc.creditLimit ?? 0)}
                    />
                    <SummaryCard
                      title="Outstanding Balance"
                      value={formatIDR(cc.outstandingBalance ?? 0)}
                      tone="expense"
                    />
                    <SummaryCard
                      title="Available Credit"
                      value={formatIDR(cc.availableCredit ?? 0)}
                      tone="income"
                    />
                    <SummaryCard
                      title="Total Transactions"
                      value={String(ccTrxs.length)}
                      tone="transfer"
                    />
                  </div>

                  <div>
                    <h4 className="mb-3 text-sm font-semibold">
                      Transaction & Payment History
                    </h4>
                    <TransactionTable transactions={ccTrxs} compact />
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {kind === "TRANSFERS" && (
        <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-200 bg-gray-50/70 dark:border-gray-800">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Date
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Source → Destination
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Description
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Amount
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Fee
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                {transfers.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="px-4 py-3 text-sm">
                      {formatDateID(t.date)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm font-medium text-blue-light-600">
                      {t.sourceAccountName} → {t.destinationAccountName}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm">
                      {t.description}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right font-semibold">
                      {formatIDR(t.amount)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right text-xs text-gray-500">
                      {formatIDR(t.fee)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </>
  );
}
