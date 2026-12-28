import { useState } from "react";
import { useNavigate } from "react-router";
import { Mail, RefreshCw, Send, Unplug } from "lucide-react";
import toast from "react-hot-toast";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { SummaryCard } from "../../components/common/SummaryCard";
import { StatusBadge } from "../../components/common/StatusBadge";
import Button from "../../components/ui/button/Button";
import {
  EmailDetectionItem,
  mockEmailDetections,
} from "../../services/automationMockService";
import { useFinanceStore } from "../../stores/useFinanceStore";
import { formatIDR } from "../../utils/formatCurrency";
import { formatDateID } from "../../utils/formatDate";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

export default function EmailIntegrationPage() {
  const navigate = useNavigate();
  const addCandidate = useFinanceStore((s) => s.addCandidate);

  const [connected, setConnected] = useState(true);
  const [gmailAccount] = useState("budi.santoso@gmail.com");
  const [lastSync, setLastSync] = useState("15 Des 2026, 16:05 WIB");
  const [detections, setDetections] =
    useState<EmailDetectionItem[]>(mockEmailDetections);
  const [preview, setPreview] = useState<EmailDetectionItem>(
    mockEmailDetections[0]
  );

  const pendingCount = detections.filter(
    (d) => d.status === "PENDING_ALLOCATION"
  ).length;

  const handleSync = () => {
    setLastSync("Baru saja");
    toast.success("Sinkronisasi email simulasi selesai");
  };

  const sendToUnallocated = (item: EmailDetectionItem) => {
    addCandidate({
      source: "EMAIL",
      date: item.emailDate,
      description: `${item.subject} - ${item.sender}`,
      amount: item.detectedAmount,
      suggestedType: item.suggestedType,
      suggestedAccountId: "acc-bank-1",
      rawText: item.snippet,
    });
    setDetections((prev) =>
      prev.map((d) =>
        d.id === item.id ? { ...d, status: "SENT_TO_UNALLOCATED" } : d
      )
    );
    toast.success("Email dikirim ke Unallocated Candidates");
  };

  return (
    <>
      <PageMeta
        title="Email Integration | Walleta"
        description="Simulasi deteksi transaksi dari notifikasi email bank"
      />
      <PageBreadcrumb pageTitle="Email Integration" />

      {/* Bagian A & B: Connection + Synchronization */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                  Email Connection
                </h3>
                <p className="text-xs text-gray-500">{gmailAccount}</p>
              </div>
            </div>
            <StatusBadge
              label={connected ? "Connected" : "Disconnected"}
              tone={connected ? "income" : "neutral"}
            />
          </div>

          <div className="mt-5 flex items-center gap-3">
            {connected ? (
              <Button
                variant="outline"
                size="sm"
                startIcon={<Unplug className="h-4 w-4" />}
                onClick={() => {
                  setConnected(false);
                  toast("Gmail terputus (Simulasi)");
                }}
              >
                Disconnect
              </Button>
            ) : (
              <Button
                size="sm"
                startIcon={<Mail className="h-4 w-4" />}
                onClick={() => {
                  setConnected(true);
                  toast.success("Gmail terhubung (Simulasi)");
                }}
              >
                Connect Gmail
              </Button>
            )}
            <Button
              size="sm"
              disabled={!connected}
              startIcon={<RefreshCw className="h-4 w-4" />}
              onClick={handleSync}
            >
              Sync Now
            </Button>
          </div>
          <p className="mt-3 text-xs text-gray-500">Last Sync: {lastSync}</p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            title="Total Emails Processed"
            value="128"
            subtitle="30 hari terakhir"
          />
          <SummaryCard
            title="Total Detected"
            value={String(detections.length)}
            tone="transfer"
          />
          <SummaryCard
            title="Total Pending"
            value={String(pendingCount)}
            tone="pending"
          />
        </div>
      </div>

      {/* Bagian C & D: Detection History + Email Preview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Detection History
            </h3>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-200 bg-gray-50/70 dark:border-gray-800 dark:bg-white/[0.02]">
                <TableRow>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Email Date
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Sender & Subject
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Detected Amount
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                    Status
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                    Action
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                {detections.map((item) => (
                  <TableRow
                    key={item.id}
                    className="cursor-pointer hover:bg-gray-50/70 dark:hover:bg-white/[0.02]"
                  >
                    <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm">
                      {formatDateID(item.emailDate)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => setPreview(item)}
                        className="text-left"
                      >
                        <p className="font-medium text-gray-900 dark:text-white">
                          {item.subject}
                        </p>
                        <p className="text-xs text-gray-500">{item.sender}</p>
                      </button>
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3.5 text-right font-semibold">
                      {formatIDR(item.detectedAmount)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge
                        label={
                          item.status === "PENDING_ALLOCATION"
                            ? "Pending Allocation"
                            : "In Unallocated"
                        }
                        tone={
                          item.status === "PENDING_ALLOCATION"
                            ? "pending"
                            : "income"
                        }
                      />
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                      {item.status === "PENDING_ALLOCATION" ? (
                        <button
                          type="button"
                          onClick={() => sendToUnallocated(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300"
                        >
                          <Send className="h-3 w-3" /> Kirim ke Unallocated
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate("/candidates")}
                          className="text-xs font-medium text-brand-600 hover:underline"
                        >
                          Buka Unallocated →
                        </button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Bagian D: Email Preview */}
        <div className="xl:col-span-5 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
            Email Preview
          </h3>
          <div className="space-y-3 rounded-xl border border-gray-100 bg-gray-50/70 p-4 text-sm dark:border-gray-800 dark:bg-gray-800/40">
            <div className="flex justify-between">
              <span className="text-gray-500">Sender:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {preview.sender}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Subject:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {preview.subject}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Amount:</span>
              <span className="font-bold text-gray-900 dark:text-white">
                {formatIDR(preview.detectedAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Date:</span>
              <span>{formatDateID(preview.emailDate)}</span>
            </div>
            <div className="border-t border-gray-200 pt-3 text-xs text-gray-600 dark:border-gray-700 dark:text-gray-300">
              {preview.snippet}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
