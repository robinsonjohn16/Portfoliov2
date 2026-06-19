'use client';

import { useEffect, useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  FolderOpen,
  LayoutTemplate,
  Sparkles,
  BarChart3,
  Settings,
  Users,
  Search,
  Plus,
  Gift,
  Bell,
  ChevronDown,
  ChevronRight,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Crown,
  LogOut,
  User,
  BadgeDollarSign,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Sun,
  Moon,
  Briefcase,
  GraduationCap,
  FolderKanban,
  Award,
  MessageSquare,
  Phone,
  Info,
} from "lucide-react";
import { DashboardProvider, useDashboard } from "./DashboardContext";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";
import { APP_CONFIG } from "@/lib/config";
import WelcomePopup from "@/components/ui/WelcomePopup";

const MAIN_NAV = [
  { id: "overview",   path: "/dashboard/overview",  icon: LayoutDashboard, label: "Dashboard" },
  { id: "templates",  path: "/dashboard/templates", icon: LayoutTemplate,  label: "Templates" },
  { id: "analytics",  path: "/dashboard/analytics", icon: BarChart3,       label: "Analytics" },
  { id: "pricing",    path: "/dashboard/pricing",   icon: BadgeDollarSign, label: "Pricing" },
  { id: "settings",   path: "/dashboard/profile",   icon: Settings,        label: "Settings" },
];

// Portfolio sub-pages
const PORTFOLIO_SECTIONS = [
  { id: "about",          path: "/dashboard/portfolio/about",          icon: Info,           label: "About" },
  { id: "experience",     path: "/dashboard/portfolio/experience",     icon: Briefcase,      label: "Experience" },
  { id: "education",      path: "/dashboard/portfolio/education",      icon: GraduationCap,  label: "Education" },
  { id: "projects",       path: "/dashboard/portfolio/projects",       icon: FolderKanban,   label: "Projects" },
  { id: "certifications", path: "/dashboard/portfolio/certifications", icon: Award,          label: "Certifications" },
  { id: "testimonials",   path: "/dashboard/portfolio/testimonials",   icon: MessageSquare,  label: "Testimonials" },
  { id: "contact",        path: "/dashboard/portfolio/contact",        icon: Phone,          label: "Contact" },
];

const ADMIN_NAV = { id: "team", path: "/dashboard/users", icon: Users, label: "Team", adminOnly: true };

const MS_PER_DAY = 86_400_000;

function trialDaysLeft(trialEndsAt) {
  if (!trialEndsAt) return null;
  return Math.ceil((new Date(trialEndsAt) - Date.now()) / MS_PER_DAY);
}

function TrialCard({ trialEndsAt, packageInfo }) {
  const isTrial = packageInfo?.isTrial ?? true;
  const daysLeft = trialDaysLeft(trialEndsAt);

  if (!isTrial) {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 text-white shadow-lg shadow-emerald-500/20">
        <div className="flex items-center gap-2 mb-1">
          <CheckCircle2 className="w-4 h-4" />
          <span className="text-sm font-semibold">Pro Plan Active</span>
        </div>
        <p className="text-[12px] text-white/85 leading-relaxed">All features unlocked. Thanks for upgrading!</p>
      </div>
    );
  }

  if (daysLeft !== null && daysLeft <= 0) {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 p-4 text-white shadow-lg shadow-rose-500/20">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="w-4 h-4" />
          <span className="text-sm font-semibold">Trial Expired</span>
        </div>
        <p className="text-[12px] text-white/85 leading-relaxed mb-3">Upgrade now to keep your portfolio live.</p>
        <Link href="/dashboard/pricing" className="block w-full text-center py-2 rounded-lg bg-white text-rose-600 text-[13px] font-semibold hover:bg-rose-50 transition-colors">
          Upgrade Now
        </Link>
      </div>
    );
  }

  const urgent = daysLeft !== null && daysLeft <= 2;
  const gradient = urgent ? "from-amber-500 via-orange-500 to-rose-500" : "from-violet-500 via-fuchsia-500 to-pink-500";
  const shadow = urgent ? "shadow-amber-500/20" : "shadow-violet-500/20";

  return (
    <div className={`rounded-2xl bg-gradient-to-br ${gradient} p-4 text-white shadow-lg ${shadow}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Crown className="w-4 h-4" />
          <span className="text-sm font-semibold">Go Pro Today! 🚀</span>
        </div>
        {daysLeft !== null && (
          <span className="text-[11px] font-bold bg-white/25 px-2 py-0.5 rounded-full tabular-nums">
            {daysLeft}d left
          </span>
        )}
      </div>
      <p className="text-[12px] text-white/85 leading-relaxed mb-3">
        Unlock custom domains, premium templates, advanced analytics and more.
      </p>
      <Link href="/dashboard/pricing" className="block w-full text-center py-2 rounded-lg bg-white text-violet-700 text-[13px] font-semibold hover:bg-violet-50 transition-colors">
        Upgrade to Pro ⚡
      </Link>
    </div>
  );
}

function Toast({ message, type = "success", onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ring-1 ${
        type === "success"
          ? "bg-white dark:bg-[#16163a] text-slate-800 dark:text-white ring-emerald-200 dark:ring-white/10"
          : "bg-white dark:bg-[#16163a] text-slate-800 dark:text-white ring-rose-200 dark:ring-white/10"
      }`}
    >
      <span className={`inline-block w-2 h-2 rounded-full ${type === "success" ? "bg-emerald-500" : "bg-rose-500"}`} />
      {message}
      <button type="button" onClick={onClose} className="ml-1 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">×</button>
    </motion.div>
  );
}

function NavBadge({ children }) {
  return (
    <span className="ml-auto px-1.5 py-0.5 rounded-md bg-violet-600 text-white text-[10px] font-bold uppercase tracking-wide">
      {children}
    </span>
  );
}

// Single nav row — renders icon-only when `collapsed`, full row otherwise.
function SidebarLink({ item, active, collapsed, onClick }) {
  return (
    <Link
      href={item.path}
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className={`flex items-center rounded-xl text-[13px] font-medium transition-colors ${
        collapsed ? "justify-center px-0 py-2.5" : "gap-3 px-3 py-2.5"
      } ${
        active
          ? "bg-violet-100/90 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300"
          : "text-slate-600 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white"
      }`}
    >
      <item.icon className={`w-[18px] h-[18px] shrink-0 ${active ? "text-violet-600 dark:text-violet-400" : "text-slate-400 dark:text-slate-500"}`} />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && item.badge && <NavBadge>{item.badge}</NavBadge>}
    </Link>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="w-9 h-9" />;
  const isDark = resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
      aria-label="Toggle theme"
    >
      {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
    </button>
  );
}

function DashboardTopBar({ onMenuClick }) {
  const router = useRouter();
  const { user, primaryPortfolio } = useDashboard();
  const [createOpen, setCreateOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const createRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (createRef.current && !createRef.current.contains(e.target)) setCreateOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 h-[68px] px-4 md:px-6 border-b border-slate-200/80 dark:border-white/[0.07] bg-white/90 dark:bg-[#0c0c22]/90 backdrop-blur-md shrink-0">
      {/* Mobile hamburger */}
      {onMenuClick && (
        <button
          type="button"
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-violet-50 dark:hover:bg-violet-500/10"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      <div className="flex-1 flex items-center gap-3 max-w-xl">
        <div className="relative flex-1 hidden sm:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="search"
            placeholder="Search anything..."
            className="w-full h-10 pl-10 pr-16 rounded-xl bg-slate-50 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] text-sm text-slate-800 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:focus:ring-violet-500/30 focus:border-violet-300 dark:focus:border-violet-500/50 transition-all"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.08] text-[10px] font-medium text-slate-400 dark:text-slate-500">
            ⌘ K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 ml-auto">
        {primaryPortfolio && (
          <button
            type="button"
            onClick={() => router.push(`/edit?id=${primaryPortfolio.id}`)}
            className="inline-flex items-center gap-1.5 h-10 pl-4 pr-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold shadow-md shadow-violet-500/25 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Edit Portfolio
          </button>
        )}

        <ThemeToggle />

        <button type="button" className="hidden sm:flex w-9 h-9 items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 transition-colors" aria-label="Rewards">
          <Gift className="w-[18px] h-[18px]" />
        </button>
        <button type="button" className="relative w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 transition-colors" aria-label="Notifications">
          <Bell className="w-[18px] h-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">3</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setUserOpen((v) => !v)}
            className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-violet-100 dark:ring-violet-500/30 hover:ring-violet-300 dark:hover:ring-violet-500/60 transition-all"
          >
            {user?.image ? (
              <img src={user.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-sm font-semibold">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}
          </button>
          <AnimatePresence>
            {userOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute right-0 top-full mt-2 w-56 py-1 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#16163a] shadow-xl z-50"
              >
                <div className="px-4 py-3 border-b border-slate-100 dark:border-white/[0.06]">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user?.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                </div>
                <Link href="/dashboard/profile" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-violet-500/10">
                  <User className="w-4 h-4" /> Profile
                </Link>
                <Link href="/dashboard/pricing" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-violet-500/10">
                  <BadgeDollarSign className="w-4 h-4" /> Billing
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-left"
                >
                  <LogOut className="w-4 h-4" /> Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

function PortfolioSubNav({ pathname, onMobileClose, collapsed }) {
  const isInPortfolio = pathname.startsWith("/dashboard/portfolio");
  const [open, setOpen] = useState(isInPortfolio);

  // Icon-only rail: render a single hub icon, no expandable sub-list.
  if (collapsed) {
    return (
      <SidebarLink
        item={{ path: "/dashboard/portfolio", icon: FolderOpen, label: "My Portfolio" }}
        active={isInPortfolio}
        collapsed
        onClick={onMobileClose}
      />
    );
  }

  return (
    <div>
      {/* "My Portfolio" — navigates to hub + toggles sub-nav */}
      <div className="flex items-center">
        <Link
          href="/dashboard/portfolio"
          onClick={onMobileClose}
          className={`flex-1 flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
            isInPortfolio
              ? "bg-violet-100/90 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300"
              : "text-slate-600 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <FolderOpen className={`w-[18px] h-[18px] shrink-0 ${isInPortfolio ? "text-violet-600 dark:text-violet-400" : "text-slate-400 dark:text-slate-500"}`} />
          <span className="flex-1 truncate">My Portfolio</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="p-2 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
        >
          <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? "rotate-90" : ""}`} />
        </button>
      </div>

      {/* Sub-items */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="mt-0.5 ml-4 pl-3 border-l border-slate-200 dark:border-white/[0.07] space-y-0.5 py-1">
              {PORTFOLIO_SECTIONS.map((item) => {
                const active = pathname === item.path || pathname.startsWith(item.path + "/");
                return (
                  <Link
                    key={item.id}
                    href={item.path}
                    onClick={onMobileClose}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-colors ${
                      active
                        ? "bg-violet-100/90 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300"
                        : "text-slate-500 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <item.icon className={`w-[15px] h-[15px] shrink-0 ${active ? "text-violet-500 dark:text-violet-400" : "text-slate-400 dark:text-slate-500"}`} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DashboardSidebar({ mobileOpen, collapsed, onMobileClose, onToggleCollapse }) {
  const pathname = usePathname();
  const { user, toast, setToast, trialEndsAt, packageInfo } = useDashboard();

  // The icon-only rail only applies on desktop. While the mobile drawer is open
  // we always show the full sidebar so labels stay readable.
  const rail = collapsed && !mobileOpen;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast, setToast]);

  const isActive = (item) => {
    const normalized = pathname.replace(/\/$/, "") || "/";
    if (item.id === "overview") return normalized === "/dashboard/overview" || normalized === "/dashboard";
    if (item.path === "/dashboard/overview" || item.path.startsWith("/dashboard/overview#")) return false;
    if (item.path === "/") return normalized === "/";
    /* portfolio hub — active only on exact /dashboard/portfolio, not sub-sections */
    if (item.path === "/dashboard/portfolio") return normalized === "/dashboard/portfolio";
    const basePath = item.path.split("#")[0].replace(/\/$/, "");
    return normalized === basePath || normalized.startsWith(`${basePath}/`);
  };

  return (
    <>
      {/* Mobile drawer backdrop */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/60 z-20 md:hidden" onClick={onMobileClose} aria-hidden />
      )}
      <aside
        className={`bg-[#f5f3ff] dark:bg-[#0c0c22] border-r border-violet-100/80 dark:border-white/[0.06] flex flex-col shrink-0 z-30 h-full
          fixed md:relative inset-y-0 left-0
          transition-[transform,width] duration-300 ease-in-out
          ${mobileOpen ? "w-[260px] translate-x-0" : `${rail ? "w-[72px]" : "w-[260px]"} -translate-x-full md:translate-x-0`}`}
      >
        {/* Header */}
        <div className={`py-4 flex items-center shrink-0 border-b border-violet-100/60 dark:border-white/[0.05] ${rail ? "px-2 flex-col gap-2" : "px-4 justify-between"}`}>
          <Link href="/dashboard/overview" className="flex items-center gap-2.5 min-w-0" onClick={onMobileClose} title={rail ? APP_CONFIG.appName : undefined}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 flex items-center justify-center text-white shadow-md shadow-violet-500/30 shrink-0">
              <span className="text-sm font-bold">P</span>
            </div>
            {!rail && <span className="font-semibold text-[17px] text-slate-900 dark:text-white tracking-tight truncate">{APP_CONFIG.appName}</span>}
          </Link>

          {/* Desktop: collapse / expand toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={rail ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={rail ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden md:flex items-center justify-center w-8 h-8 rounded-lg bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-violet-100 dark:hover:bg-violet-500/20 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
          >
            {rail ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          {/* Mobile: close drawer */}
          <button
            type="button"
            onClick={onMobileClose}
            title="Close menu"
            aria-label="Close menu"
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-rose-100 dark:hover:bg-rose-500/20 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className={`flex-1 overflow-y-auto overflow-x-hidden min-h-0 space-y-0.5 ${rail ? "px-2" : "px-3"}`}>
          {/* Dashboard */}
          <SidebarLink item={MAIN_NAV[0]} active={isActive(MAIN_NAV[0])} collapsed={rail} onClick={onMobileClose} />

          {/* My Portfolio collapsible sub-nav */}
          <PortfolioSubNav pathname={pathname} onMobileClose={onMobileClose} collapsed={rail} />

          {/* Remaining nav items */}
          {MAIN_NAV.slice(1).map((item) => (
            <SidebarLink key={item.id} item={item} active={isActive(item)} collapsed={rail} onClick={onMobileClose} />
          ))}

          {user?.role === "admin" && (
            <SidebarLink item={ADMIN_NAV} active={pathname.startsWith(ADMIN_NAV.path)} collapsed={rail} onClick={onMobileClose} />
          )}
        </nav>

        {/* Footer */}
        <div className={`shrink-0 ${rail ? "p-2" : "p-3 space-y-3"}`}>
          {!rail && <TrialCard trialEndsAt={trialEndsAt} packageInfo={packageInfo} />}

          <div
            className={`flex items-center rounded-xl hover:bg-white/60 dark:hover:bg-white/[0.04] transition-colors ${rail ? "justify-center p-1.5" : "gap-3 px-2 py-2"}`}
            title={rail ? (user?.name || "User") : undefined}
          >
            <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 ring-2 ring-violet-200 dark:ring-violet-500/30">
              {user?.image ? (
                <img src={user.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-xs font-semibold">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}
            </div>
            {!rail && (
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">{user?.name || "User"}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </>
  );
}

function DashboardShell({ children }) {
  const { user, primaryPortfolio } = useDashboard();
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Close the mobile drawer (nav link clicks, backdrop, X button).
  const handleMobileClose = () => setSidebarMobileOpen(false);

  // Desktop: toggle between the icon rail and the full sidebar.
  const handleToggleCollapse = () => setSidebarCollapsed((v) => !v);

  return (
    <div className="flex h-screen bg-[#f8f7fc] dark:bg-[#07071a] overflow-hidden">
      <DashboardSidebar
        mobileOpen={sidebarMobileOpen}
        collapsed={sidebarCollapsed}
        onMobileClose={handleMobileClose}
        onToggleCollapse={handleToggleCollapse}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar onMenuClick={() => setSidebarMobileOpen((v) => !v)} />
        <main className="flex-1 overflow-y-auto">
          <div className="w-full min-h-full p-4 md:p-6 lg:p-8 text-slate-900 dark:text-white">
            {children}
          </div>
        </main>
      </div>
      <WelcomePopup user={user} primaryPortfolio={primaryPortfolio} />
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <DashboardProvider>
      <DashboardShell>{children}</DashboardShell>
    </DashboardProvider>
  );
}
