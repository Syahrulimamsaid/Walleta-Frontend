import React from "react";
import { ShieldAlert } from "lucide-react";
import { useSettingsStore } from "../stores/useSettingsStore";

interface RoleGuardProps {
  allowedRoles?: string[];
  requiredPermission?: string;
  requiredPlan?: Array<"FREE" | "PRO" | "ENTERPRISE">;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  allowedRoles,
  requiredPermission,
  requiredPlan,
  children,
  fallback,
}) => {
  const profile = useSettingsStore((s) => s.profile);
  const hasRole = useSettingsStore((s) => s.hasRole);
  const hasPermission = useSettingsStore((s) => s.hasPermission);

  const roleOk = !allowedRoles || allowedRoles.length === 0 || hasRole(allowedRoles);
  const permOk = !requiredPermission || hasPermission(requiredPermission);
  const planOk =
    !requiredPlan ||
    requiredPlan.length === 0 ||
    requiredPlan.includes((profile.plan ?? "FREE").toUpperCase() as "FREE" | "PRO" | "ENTERPRISE");

  if (!roleOk || !permOk || !planOk) {
    if (fallback !== undefined) return <>{fallback}</>;
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/50 p-10 text-center dark:border-amber-900/50 dark:bg-amber-500/5">
        <ShieldAlert className="h-10 w-10 text-amber-600 dark:text-amber-400" />
        <h3 className="mt-3 text-base font-semibold text-gray-900 dark:text-white">
          Akses Terbatas
        </h3>
        <p className="mt-1 max-w-md text-sm text-gray-600 dark:text-gray-400">
          {!planOk
            ? `Fitur ini memerlukan paket ${requiredPlan?.join(" / ")}. Paket Anda saat ini: ${profile.plan ?? "FREE"}.`
            : "Role atau hak akses Anda tidak memiliki izin untuk membuka halaman ini."}
        </p>
      </div>
    );
  }

  return <>{children}</>;
};

export default RoleGuard;
