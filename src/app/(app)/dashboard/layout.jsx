'use client';

import { useEffect, useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  Globe,
  BarChart3,
  CreditCard,
  Plus,
  LogOut,
  User,
  Users,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Moon,
  Sun,
  LayoutTemplate,
  BadgeDollarSign,
  Edit,
  Cpu,
  FileText,
  Briefcase,
  GraduationCap,
  FolderOpen,
  Award,
  MessageSquare,
  Link2,
  ChevronRight,
  Menu,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/Button";
import { DashboardProvider, useDashboard } from "./DashboardContext";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";

const SIDEBAR_ITEMS = [
  { id: "overview", path: "/dashboard/overview", icon: LayoutDashboard, label: "Overview" },
  // { id: "profile", path: "/dashboard/profile", icon: User, label: "Profile" },
  { id: "templates", path: "/dashboard/templates", icon: LayoutTemplate, label: "Templates" },
  { id: "pricing", path: "/dashboard/pricing", icon: BadgeDollarSign, label: "Pricing" },
  { id: "analytics", path: "/dashboard/analytics", icon: BarChart3, label: "Analytics" },
  // { id: "billing", path: "/dashboard/billing", icon: CreditCard, label: "Billing" },
];

const PORTFOLIO_SECTION_ITEMS = [
  { id: "about", path: "/dashboard/portfolio/about", icon: FileText, label: "About & Skills" },
  { id: "experience", path: "/dashboard/portfolio/experience", icon: Briefcase, label: "Experience" },
  { id: "education", path: "/dashboard/portfolio/education", icon: GraduationCap, label: "Education" },
  { id: "projects", path: "/dashboard/portfolio/projects", icon: FolderOpen, label: "Projects" },
  { id: "certifications", path: "/dashboard/portfolio/certifications", icon: Award, label: "Certifications & Achievements" },
  { id: "testimonials", path: "/dashboard/portfolio/testimonials", icon: MessageSquare, label: "Testimonials" },
  { id: "contact", path: "/dashboard/portfolio/contact", icon: Link2, label: "Contact & Links" },
];

const SIDEBAR_ITEM_USER_MANAGEMENT = { id: "users", path: "/dashboard/users", icon: Users, label: "User Management", adminOnly: true };

const NAV_PAGE_LABELS = {
  overview: "Overview",
  profile: "Profile",
  templates: "Templates",
  pricing: "Pricing",
  analytics: "Analytics",
  billing: "Billing",
  users: "User Management",
  portfolio: "Portfolio",
  about: "About & Skills",
  experience: "Experience",
  education: "Education",
  projects: "Projects",
  certifications: "Certifications & Achievements",
  testimonials: "Testimonials",
  contact: "Contact & Links",
};

function getBreadcrumb(pathname) {
  if (!pathname?.startsWith("/dashboard")) return [{ label: "Dashboard", href: "/dashboard/overview" }];
  const segments = pathname.replace(/^\/dashboard\/?/, "").split("/").filter(Boolean);
  const items = [{ label: "Dashboard", href: "/dashboard/overview" }];
  let href = "/dashboard";
  for (let i = 0; i < segments.length; i++) {
    href += "/" + segments[i];
    const label = NAV_PAGE_LABELS[segments[i]] || segments[i].charAt(0).toUpperCase() + segments[i].slice(1);
    items.push({ label, href: i === segments.length - 1 ? null : href });
  }
  return items;
}

function Toast({ message, type = "success", onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg text-sm font-medium ${
        type === "success" ? "bg-success text-white" : "bg-danger text-white"
      }`}
    >
      {message}
      <button onClick={onClose} className="ml-1 opacity-70 hover:opacity-100">
        ×
      </button>
    </motion.div>
  );
}

function DashboardNavbar({ onMenuClick }) {
  const pathname = usePathname();
  const { user, primaryPortfolio } = useDashboard();
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const closeTimeoutRef = useRef(null);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest("[data-profile-menu]")) setUserMenuOpen(false);
    };
    if (userMenuOpen) document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [userMenuOpen]);

  const openMenu = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setUserMenuOpen(true);
  };

  const closeMenu = () => {
    closeTimeoutRef.current = setTimeout(() => setUserMenuOpen(false), 120);
  };

  const cancelClose = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  useEffect(() => () => { if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current); }, []);

  const breadcrumbs = getBreadcrumb(pathname);
  const visitUrl = primaryPortfolio?.slug ? getPortfolioSubdomainUrl(primaryPortfolio.slug) : null;

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 h-14 md:h-16 px-4 md:px-6 border-b border-border bg-surface/95 dark:bg-surface backdrop-blur-sm shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="md:hidden p-2 -ml-2 rounded-lg text-muted hover:bg-subtle hover:text-ink transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <nav className="flex items-center gap-1.5 text-sm min-w-0" aria-label="Breadcrumb">
          {breadcrumbs.map((item, i) => (
            <span key={item.href || i} className="flex items-center gap-1.5 min-w-0">
              {i > 0 && <ChevronRight className="w-4 h-4 text-muted shrink-0" />}
              {item.href ? (
                <Link
                  href={item.href}
                  className="text-muted hover:text-ink truncate transition-colors font-medium"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-ink font-semibold truncate">{item.label}</span>
              )}
            </span>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {primaryPortfolio && (
          <Link
            href={`/edit?id=${primaryPortfolio.id}`}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-accent hover:bg-accent-hover text-white transition-colors shadow-sm"
          >
            <Edit className="w-4 h-4" /> Edit website
          </Link>
        )}
        {visitUrl && (
          <a
            href={visitUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-accent hover:bg-accent/10 transition-colors border border-accent/20 hover:border-accent/40"
          >
            <ExternalLink className="w-4 h-4" /> Visit site
          </a>
        )}
        {mounted && (
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="p-2 rounded-lg text-muted hover:bg-subtle hover:text-ink transition-colors"
            title={resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
          >
            {resolvedTheme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        )}
        <div
          className="relative"
          data-profile-menu
          onMouseEnter={openMenu}
          onMouseLeave={closeMenu}
        >
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setUserMenuOpen((v) => !v); }}
            className="flex items-center gap-2 p-1.5 pr-2 rounded-xl hover:bg-subtle transition-colors border border-transparent hover:border-border"
            aria-expanded={userMenuOpen}
            aria-haspopup="true"
          >
            <div className="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center font-bold text-sm overflow-hidden shrink-0 ring-2 ring-surface/80 dark:ring-paper" title={user?.name}>
              {user?.image ? (
                <img src={user.image} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "U"
              )}
            </div>
            <span className="hidden sm:block text-sm font-semibold text-ink max-w-[120px] truncate">{user?.name}</span>
            <ChevronDown className={`w-4 h-4 text-muted shrink-0 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence>
            {userMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                onMouseEnter={cancelClose}
                onMouseLeave={closeMenu}
                className="absolute right-0 top-full pt-2 z-50"
              >
                <div className="min-w-[220px] py-1 rounded-xl border border-border bg-surface shadow-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-border bg-subtle/50">
                    <p className="text-sm font-semibold text-ink truncate">{user?.name}</p>
                    <p className="text-xs text-muted truncate mt-0.5">{user?.email}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink hover:bg-subtle transition-colors"
                    >
                      <User className="w-4 h-4 text-muted shrink-0" /> Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => { signOut({ callbackUrl: "/" }); setUserMenuOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-muted hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4 shrink-0" /> Sign out
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

function DashboardSidebar({ mobileOpen, onMobileClose }) {
  const pathname = usePathname();
  const router = useRouter();
  const { sessionStatus, user, userProfile, primaryPortfolio, packageInfo, trialEndsAt, toast, setToast } = useDashboard();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const planName = packageInfo?.name ?? "No plan";
  const aiTokens = userProfile?.aiTokens ?? 50;
  const isTrial = packageInfo?.isTrial === true;
  const trialDaysLeft = trialEndsAt ? Math.max(0, Math.ceil((new Date(trialEndsAt) - new Date()) / (1000 * 60 * 60 * 24))) : null;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast, setToast]);

  // Auto-open the portfolio group that contains the current page

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-ink/20 z-20 md:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`bg-subtle dark:bg-surface border-r border-border flex flex-col shrink-0 transition-[transform,width,background-color,border-color] duration-300 group/sidebar z-30 h-full shadow-sm dark:shadow-none
          fixed md:relative inset-y-0 left-0
          ${mobileOpen ? "translate-x-0 w-64" : "-translate-x-full md:translate-x-0 w-64 " + (isCollapsed ? "md:w-20" : "md:w-64")}`}
      >
        <div className="px-4 py-5 flex items-center justify-between transition-colors shrink-0">
          {mobileOpen && (
            <button
              type="button"
              onClick={onMobileClose}
              className="md:hidden absolute top-4 right-4 p-2 rounded-lg text-muted hover:bg-subtle hover:text-ink"
              aria-label="Close menu"
            >
              <PanelLeftClose className="w-5 h-5" />
            </button>
          )}
          {!isCollapsed && (
            <div className="flex items-center gap-2 font-sans font-bold text-xl text-ink tracking-tight transition-colors">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shadow-sm">
                <Sparkles className="w-5 h-5 fill-current" />
              </div>
              <span>FolioCraft</span>
            </div>
          )}
          {isCollapsed && (
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shadow-sm mx-auto transition-transform hover:scale-110">
              <Sparkles className="w-5 h-5 fill-current" />
            </div>
          )}
        </div>

        <nav className="flex-1 px-3 pt-2 space-y-0 overflow-y-auto min-h-0">
          {/* Portfolio section — one primary action + section links, no card */}
          {!isCollapsed && (
            <div className="mb-4">
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted">Portfolio</p>
              {primaryPortfolio ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    <Button
                      className="w-full justify-start px-3 h-10 gap-2.5 bg-accent hover:bg-accent-hover text-white border-0 rounded-lg font-medium text-sm"
                      onClick={() => router.push(`/edit?id=${primaryPortfolio.id}`)}
                    >
                      <Edit className="w-4 h-4 shrink-0" />
                      Edit in builder
                    </Button>
                  </div>
                  <div className="mt-2 space-y-0.5">
                    {PORTFOLIO_SECTION_ITEMS.map((item) => {
                      const isActive = pathname === item.path;
                      return (
                        <Link
                          key={item.id}
                          href={item.path}
                          title={`Edit ${item.label}`}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                            isActive ? "bg-accent/10 text-accent" : "text-muted hover:bg-subtle hover:text-ink"
                          }`}
                        >
                          <item.icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </>
              ) : (
                <Button
                  className="w-full justify-start px-3 h-10 gap-2.5 bg-accent hover:bg-accent-hover text-white border-0 rounded-lg font-medium text-sm"
                  onClick={() => router.push("/")}
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  Create portfolio
                </Button>
              )}
            </div>
          )}

          {/* Collapsed: portfolio actions */}
          {isCollapsed && primaryPortfolio && (
            <div className="mb-3 flex flex-col items-center gap-1">
              <Button
                className="h-10 w-10 p-0 justify-center rounded-lg bg-accent hover:bg-accent-hover text-white border-0"
                title="Edit in builder"
                onClick={() => router.push(`/edit?id=${primaryPortfolio.id}`)}
              >
                <Edit className="w-4 h-4" />
              </Button>
              {PORTFOLIO_SECTION_ITEMS.map((item) => {
                const isActive = pathname === item.path;
                return (
                  <Link
                    key={item.id}
                    href={item.path}
                    title={`Edit ${item.label}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                      isActive ? "bg-accent/10 text-accent" : "text-muted hover:bg-subtle hover:text-ink"
                    }`}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                  </Link>
                );
              })}
            </div>
          )}
          {isCollapsed && !primaryPortfolio && (
            <div className="mb-3">
              <Button
                className="h-10 w-10 p-0 justify-center rounded-lg bg-accent hover:bg-accent-hover text-white border-0"
                title="Create portfolio"
                onClick={() => router.push("/")}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Dashboard / main nav */}
          <div className={isCollapsed ? "" : "border-t border-border pt-4 mt-2"}>
            {!isCollapsed && (
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted">Dashboard</p>
            )}
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.id}
                  href={item.path}
                  title={isCollapsed ? item.label : undefined}
                  className={`w-full flex items-center ${isCollapsed ? "justify-center h-10 w-10 mx-auto" : "px-3 py-2.5 gap-3"} rounded-lg text-sm font-medium transition-colors ${
                    isActive ? "bg-accent/10 text-accent" : "text-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
            {user?.role === "admin" && (
              <>
                {!isCollapsed && (
                  <p className="px-3 mt-4 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted">Admin</p>
                )}
                <Link
                  href={SIDEBAR_ITEM_USER_MANAGEMENT.path}
                  title={isCollapsed ? SIDEBAR_ITEM_USER_MANAGEMENT.label : undefined}
                  className={`w-full flex items-center ${isCollapsed ? "justify-center h-10 w-10 mx-auto" : "px-3 py-2.5 gap-3"} rounded-lg text-sm font-medium transition-colors ${
                    pathname === SIDEBAR_ITEM_USER_MANAGEMENT.path ? "bg-accent/10 text-accent" : "text-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  <SIDEBAR_ITEM_USER_MANAGEMENT.icon className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span className="truncate">{SIDEBAR_ITEM_USER_MANAGEMENT.label}</span>}
                </Link>
              </>
            )}
          </div>
        </nav>

        <div className="p-4 mt-auto">
          {/* Theme Toggle Button */}
        
{/* 
          {!isCollapsed && (
            <div className="mb-4 rounded-xl border border-violet-200/60 dark:border-violet-500/30 bg-gradient-to-br from-violet-500/5 via-transparent to-cyan-500/5 dark:from-violet-500/10 dark:to-cyan-500/10 p-4 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 text-white shadow-sm">
                  <Cpu className="h-4 w-4" />
                </div>
                <p className="text-[10px] font-bold text-violet-600 dark:text-violet-400 uppercase tracking-widest">AI Wallet</p>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-bold tabular-nums text-ink dark:text-white">{aiTokens}</span>
                <span className="text-[10px] text-muted font-medium">tokens</span>
              </div>
            </div>
          )}

          {!isCollapsed && (
            <div className="bg-subtle rounded-xl p-4 border border-border mb-4 transition-colors">
              <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-2 transition-colors">Your Plan</p>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-ink transition-colors">{planName}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase transition-colors ${
                  isTrial
                    ? "bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-400"
                    : "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400"
                }`}>
                  {isTrial ? "Trial" : "Active"}
                </span>
              </div>
              {isTrial && trialDaysLeft !== null ? (
                <>
                  <div className="w-full bg-border h-1.5 rounded-full overflow-hidden transition-colors">
                    <div className="bg-accent h-full rounded-full transition-all" style={{ width: `${Math.min(100, (trialDaysLeft / 14) * 100)}%` }} />
                  </div>
                  <p className="text-[10px] text-muted mt-2 transition-colors">{trialDaysLeft} day{trialDaysLeft !== 1 ? "s" : ""} left</p>
                </>
              ) : !isTrial && planName !== "No plan" ? (
                <p className="text-[10px] text-muted mt-2 transition-colors">Full access</p>
              ) : null}
            </div>
          )} */}

          {/* <div className="border-t border-border pt-4 space-y-2 transition-colors">
            {user && (
              <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-2 py-2'} transition-colors`}>
                <div className="w-10 h-10 rounded-lg bg-accent text-white flex items-center justify-center font-bold text-sm overflow-hidden shrink-0 shadow-md ring-2 ring-surface/80 dark:ring-paper transition-colors" title={user.name}>
                  {user.image ? (
                    <img src={user.image} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    user.name?.charAt(0)?.toUpperCase() || "U"
                  )}
                </div>
                {!isCollapsed && (
                  <div className="flex-1 min-w-0 transition-opacity duration-200">
                    <p className="text-sm font-bold text-ink truncate transition-colors">{user.name}</p>
                    <p className="text-[11px] text-muted truncate font-medium transition-colors">{user.email}</p>
                  </div>
                )}
              </div>
            )}
            
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              title={isCollapsed ? "Sign out" : undefined}
              className={`w-full flex items-center ${isCollapsed ? 'justify-center h-10 w-10 mx-auto' : 'justify-start px-4 py-2.5'} gap-3 text-sm font-semibold text-muted hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors border border-transparent`}
            >
              <LogOut className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" /> {!isCollapsed && <span>Sign out</span>}
            </button>
          </div> */}
        </div>

        {/* Collapse toggle button - refined */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-surface dark:bg-surface border border-border rounded-full flex items-center justify-center text-muted hover:text-ink shadow-md dark:shadow-none transition-[transform,opacity,background-color,border-color] hover:scale-110 z-50 opacity-0 group-hover/sidebar:opacity-100"
        >
          {isCollapsed ? <PanelLeftOpen className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
        </button>
      </aside>
      <AnimatePresence>
        {toast && (
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);

  useEffect(() => {
    setSidebarMobileOpen(false);
  }, [pathname]);

  return (
    <DashboardProvider>
      <div className="flex flex-col md:flex-row h-screen bg-paper overflow-hidden transition-colors">
        <DashboardSidebar
          mobileOpen={sidebarMobileOpen}
          onMobileClose={() => setSidebarMobileOpen(false)}
        />
        <div className="flex-1 flex flex-col min-w-0">
          <DashboardNavbar onMenuClick={() => setSidebarMobileOpen((v) => !v)} />
          <main className="flex-1 overflow-y-auto relative">
            <div className="w-full min-h-full p-4 md:p-5 lg:p-6 text-ink">
              {children}
            </div>
          </main>
        </div>
      </div>
    </DashboardProvider>
  );
}
