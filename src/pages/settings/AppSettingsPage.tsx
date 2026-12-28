import toast from "react-hot-toast";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import Label from "../../components/form/Label";
import Button from "../../components/ui/button/Button";
import { useSettingsStore } from "../../stores/useSettingsStore";
import { useFinanceStore } from "../../stores/useFinanceStore";
import { useQueryClient } from "@tanstack/react-query";

export default function AppSettingsPage() {
  const { settings, updateSettings } = useSettingsStore();
  const resetDemoData = useFinanceStore((s) => s.resetDemoData);
  const qc = useQueryClient();

  return (
    <>
      <PageMeta
        title="Application Settings | Walleta"
        description="Pengaturan Mata Uang, Format Tanggal, dan Preferensi"
      />
      <PageBreadcrumb pageTitle="Application Settings" />

      <div className="max-w-2xl space-y-6 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label>Currency</Label>
            <select
              value={settings.currency}
              onChange={(e) => {
                updateSettings({
                  currency: e.target.value as "IDR" | "USD",
                  locale: e.target.value === "IDR" ? "id-ID" : "en-US",
                });
                toast.success("Mata uang diperbarui");
              }}
              className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              <option value="IDR">IDR (Indonesian Rupiah - Rp)</option>
              <option value="USD">USD (US Dollar - $)</option>
            </select>
          </div>

          <div>
            <Label>Date Format</Label>
            <select
              value={settings.dateFormat}
              onChange={(e) => {
                updateSettings({
                  dateFormat: e.target.value as
                    | "DD/MM/YYYY"
                    | "YYYY-MM-DD"
                    | "MM/DD/YYYY",
                });
                toast.success("Format tanggal diperbarui");
              }}
              className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY (Default)</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 border-t border-gray-100 pt-4 dark:border-gray-800">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
            Application Preferences
          </h4>
          <label className="flex items-center justify-between rounded-xl border border-gray-100 p-3 text-sm dark:border-gray-800">
            <span>Aktifkan Notifikasi Jatuh Tempo Utang & Tagihan</span>
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) =>
                updateSettings({ emailNotifications: e.target.checked })
              }
              className="h-4 w-4 accent-brand-500"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-gray-100 p-3 text-sm dark:border-gray-800">
            <span>Tampilkan Angka Ringkas pada Grafik (jt / rb)</span>
            <input
              type="checkbox"
              checked={settings.compactNumbers}
              onChange={(e) =>
                updateSettings({ compactNumbers: e.target.checked })
              }
              className="h-4 w-4 accent-brand-500"
            />
          </label>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              Reset Demo Data
            </p>
            <p className="text-xs text-gray-500">
              Kembalikan seluruh akun, transaksi, utang, dan candidate ke kondisi awal.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              resetDemoData();
              qc.invalidateQueries();
              toast.success("Data demo berhasil di-reset");
            }}
          >
            Reset Data
          </Button>
        </div>
      </div>
    </>
  );
}
