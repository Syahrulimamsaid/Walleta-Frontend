import { useCallback } from "react";
import { Link, useLocation } from "react-router";
import {
  LayoutDashboard,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Repeat,
  Wallet,
  Banknote,
  Building2,
  CreditCard,
  Smartphone,
  PiggyBank,
  LineChart,
  FolderTree,
  Receipt,
  HandCoins,
  CalendarClock,
  Mic,
  ScanLine,
  Mail,
  Inbox,
  FileBarChart2,
  BarChart3,
  Activity,
  Landmark,
  FileSpreadsheet,
  User,
  Settings,
} from "lucide-react";
import { useSidebar } from "../context/SidebarContext";
import { HorizontaLDots } from "../icons";
import { useCandidatesQuery } from "../hooks/useFinanceQueries";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();
  const { data: candidates = [] } = useCandidatesQuery("ALL");
  const pendingCount = candidates.filter((c) => c.status === "PENDING").length;

  const isActive = useCallback(
    (path: string) => {
      if (path === "/") return location.pathname === "/";
      return location.pathname === path;
    },
    [location.pathname]
  );

  const navGroups: NavGroup[] = [
    {
      title: "DASHBOARD",
      items: [
        {
          icon: <LayoutDashboard className="h-5 w-5" />,
          name: "Dashboard",
          path: "/",
        },
      ],
    },
    {
      title: "TRANSACTIONS",
      items: [
        {
          icon: <ArrowLeftRight className="h-5 w-5" />,
          name: "All Transactions",
          path: "/transactions",
        },
        {
          icon: <TrendingUp className="h-5 w-5 text-success-500" />,
          name: "Income",
          path: "/transactions/income",
        },
        {
          icon: <TrendingDown className="h-5 w-5 text-error-500" />,
          name: "Expense",
          path: "/transactions/expense",
        },
        {
          icon: <Repeat className="h-5 w-5 text-blue-light-500" />,
          name: "Transfers",
          path: "/transfers",
        },
      ],
    },
    {
      title: "FINANCIAL ACCOUNTS",
      items: [
        {
          icon: <Wallet className="h-5 w-5" />,
          name: "All Accounts",
          path: "/accounts",
        },
        {
          icon: <Banknote className="h-5 w-5" />,
          name: "Cash",
          path: "/accounts/cash",
        },
        {
          icon: <Building2 className="h-5 w-5" />,
          name: "Bank / Debit",
          path: "/accounts/bank",
        },
        {
          icon: <CreditCard className="h-5 w-5" />,
          name: "Credit Cards",
          path: "/accounts/credit-card",
        },
        {
          icon: <Smartphone className="h-5 w-5" />,
          name: "E-Wallet",
          path: "/accounts/e-wallet",
        },
        {
          icon: <PiggyBank className="h-5 w-5" />,
          name: "Savings",
          path: "/accounts/savings",
        },
        {
          icon: <LineChart className="h-5 w-5" />,
          name: "Investment",
          path: "/accounts/investment",
        },
      ],
    },
    {
      title: "FINANCIAL MANAGEMENT",
      items: [
        {
          icon: <FolderTree className="h-5 w-5" />,
          name: "Categories",
          path: "/categories",
        },
        {
          icon: <Receipt className="h-5 w-5 text-orange-500" />,
          name: "Debts",
          path: "/debts",
        },
        {
          icon: <HandCoins className="h-5 w-5 text-purple-500" />,
          name: "Receivables",
          path: "/receivables",
        },
        {
          icon: <CalendarClock className="h-5 w-5" />,
          name: "Recurring Transactions",
          path: "/recurring",
        },
      ],
    },
    {
      title: "AUTOMATION",
      items: [
        {
          icon: <Mic className="h-5 w-5" />,
          name: "Voice Assistant",
          path: "/voice-assistant",
        },
        {
          icon: <ScanLine className="h-5 w-5" />,
          name: "Receipt Scanner",
          path: "/receipt-scanner",
        },
        {
          icon: <Mail className="h-5 w-5" />,
          name: "Email Integration",
          path: "/email-integration",
        },
        {
          icon: <Inbox className="h-5 w-5 text-amber-500" />,
          name: "Unallocated",
          path: "/candidates",
          badge: pendingCount > 0 ? pendingCount : undefined,
        },
      ],
    },
    {
      title: "REPORTS",
      items: [
        {
          icon: <FileBarChart2 className="h-5 w-5" />,
          name: "Monthly Report",
          path: "/reports/monthly",
        },
        {
          icon: <BarChart3 className="h-5 w-5" />,
          name: "Yearly Report",
          path: "/reports/yearly",
        },
        {
          icon: <Activity className="h-5 w-5" />,
          name: "Cash Flow",
          path: "/reports/cash-flow",
        },
        {
          icon: <Landmark className="h-5 w-5" />,
          name: "Account Report",
          path: "/reports/accounts",
        },
        {
          icon: <FileSpreadsheet className="h-5 w-5" />,
          name: "Debt & Receivable Report",
          path: "/reports/debt-receivable",
        },
        {
          icon: <CreditCard className="h-5 w-5" />,
          name: "Credit Card Report",
          path: "/reports/credit-cards",
        },
        {
          icon: <Repeat className="h-5 w-5" />,
          name: "Transfer Report",
          path: "/reports/transfers",
        },
      ],
    },
    {
      title: "SETTINGS",
      items: [
        {
          icon: <User className="h-5 w-5" />,
          name: "Profile",
          path: "/settings/profile",
        },
        {
          icon: <Settings className="h-5 w-5" />,
          name: "Application Settings",
          path: "/settings/application",
        },
      ],
    },
  ];

  const showFull = isExpanded || isHovered || isMobileOpen;

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${showFull ? "w-[290px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-6 flex items-center ${
          !showFull ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white font-bold text-lg">
            W
          </div>
          {showFull && (
            <div>
              <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
                Walleta
              </span>
              <span className="ml-1.5 rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
                PFM
              </span>
            </div>
          )}
        </Link>
      </div>

      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar pb-8">
        <nav className="space-y-6">
          {navGroups.map((group) => (
            <div key={group.title}>
              <h2
                className={`mb-2.5 text-[11px] font-semibold uppercase tracking-wider flex leading-[20px] text-gray-400 ${
                  !showFull ? "lg:justify-center" : "justify-start px-2"
                }`}
              >
                {showFull ? group.title : <HorizontaLDots className="size-5" />}
              </h2>
              <ul className="flex flex-col gap-1">
                {group.items.map((nav) => {
                  const active = isActive(nav.path);
                  return (
                    <li key={nav.path}>
                      <Link
                        to={nav.path}
                        className={`menu-item group ${
                          active ? "menu-item-active" : "menu-item-inactive"
                        } ${!showFull ? "lg:justify-center" : ""}`}
                      >
                        <span
                          className={`menu-item-icon-size ${
                            active
                              ? "menu-item-icon-active"
                              : "menu-item-icon-inactive"
                          }`}
                        >
                          {nav.icon}
                        </span>
                        {showFull && (
                          <span className="menu-item-text flex-1 truncate">
                            {nav.name}
                          </span>
                        )}
                        {showFull && nav.badge !== undefined && (
                          <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                            {nav.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
