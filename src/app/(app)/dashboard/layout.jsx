'use client';

import { useEffect, useState, useRef, useMemo, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "motion/react";
import {
  Menu,
  X,
  LogOut,
  User,
  BadgeDollarSign,
  Sun,
  Moon,
  Palette,
  Users,
  PanelLeftClose,
  PanelLeft,
  ExternalLink,
  Edit3,
  Rocket,
  ChevronRight,
  ChevronDown,
  Trash2,
  Settings2,
  Zap,
  Shield,
  ClipboardCheck,
} from "lucide-react";
import { DashboardProvider, useDashboard } from "./DashboardContext";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";
import { APP_CONFIG } from "@/lib/config";
import {
  BUILDER_NAV_GROUPS,
  getBuilderPageMeta,
  isBuilderNavActive,
  resolveEditorPath,
} from "@/lib/builder-nav";
import { hasBoughtPlanFromPackage } from "@/lib/plans";
import WelcomePopup from "@/components/ui/WelcomePopup";
import GlassTooltip from "@/components/ui/GlassTooltip";
import { GlassTour, TourTrigger } from "@/components/ui/GlassTour";
import { SHELL_TOUR } from "@/lib/dashboard-tours";
import { LoadingPage } from "@/components/ui/Loading";
import BrandLogo from "@/components/brand/BrandLogo";

const ADMIN_NAV = [
  { id: "admin-hub", path: "/dashboard/admin", icon: Shield, label: "Admin", exact: true },
  { id: "portfolio-checker", path: "/dashboard/admin/checker", icon: ClipboardCheck, label: "Portfolio checker" },
  { id: "template-setup", path: "/dashboard/admin/templates", icon: Palette, label: "Template setup" },
  { id: "admin-portfolios", path: "/dashboard/admin/portfolios", icon: Trash2, label: "Portfolios" },
  { id: "sys-settings", path: "/dashboard/admin/settings", icon: Settings2, label: "System settings" },
  { id: "team", path: "/dashboard/users", icon: Users, label: "Team" },
];
  
const HIDE_PAGE_HEADER = new Set([
  "/dashboard/editor",
  "/dashboard/overview",
  "/dashboard",
  "/dashboard/portfolio",
]);

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="w-10 h-10" />;
  const isDark = resolvedTheme === "dark";
  return (
    <GlassTooltip content={isDark ? "Switch to light mode" : "Switch to dark mode"} side="bottom">
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className="w-10 h-10 flex items-center justify-center rounded-[12px] text-muted hover:text-accent hover:bg-white/55 dark:hover:bg-white/[0.08] transition-colors"
        aria-label="Toggle theme"
      >
        {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
      </button>
    </GlassTooltip>
  );
}

function NavItem({ item, active, onClick, portfolioId, collapsed = false, nested = false }) {
  const href =
    item.editorLink && portfolioId
      ? resolveEditorPath(portfolioId)
      : item.path || "#";
  const Icon = item.icon;

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      title={collapsed ? item.label : undefined}
      className={`group flex items-center gap-2.5 rounded-[14px] border transition-all duration-150 ${
        nested ? "px-3 py-2" : "px-3 py-2.5"
      } ${
        collapsed ? "md:justify-center md:px-0 md:w-full" : ""
      } ${
        active
          ? "bg-white/62 dark:bg-white/[0.09] border-white/80 dark:border-white/[0.12] shadow-[0_7px_18px_rgba(43,52,99,0.07)] dark:shadow-[0_7px_18px_rgba(0,0,0,0.22)] backdrop-blur-xl"
          : "border-transparent hover:bg-white/35 hover:border-white/45 dark:hover:bg-white/[0.055] dark:hover:border-white/[0.07]"
      }`}
    >
      <Icon
        className={`shrink-0 transition-colors ${
          nested ? "w-4 h-4" : "w-[17px] h-[17px]"
        } ${
          active ? "text-accent" : "text-muted group-hover:text-ink"
        }`}
        strokeWidth={active ? 2.25 : 1.85}
      />
      <span
        className={`font-medium flex-1 truncate tracking-[-0.1px] ${
          nested ? "text-[12.5px]" : "text-[13.5px]"
        } ${
          collapsed ? "md:hidden" : ""
        } ${
          active ? "text-ink font-semibold" : "text-muted group-hover:text-ink"
        }`}
      >
        {item.label}
      </span>
      {item.tag ? (
        <span
          className={`text-[10.5px] font-bold rounded-[7px] px-[7px] py-[3px] shrink-0 ${
            collapsed ? "md:hidden" : ""
          } ${
            active
              ? "bg-accent-soft text-accent dark:bg-accent-muted"
              : "bg-subtle dark:bg-white/[0.06] text-muted"
          }`}
        >
          {item.tag}
        </span>
      ) : null}
    </Link>
  );
}

function NavFolder({ item, pathname, search, onClick, portfolioId, collapsed = false }) {
  const children = Array.isArray(item.children) ? item.children : [];
  const childActive = children.some((child) => isBuilderNavActive(child, pathname, search));
  const [open, setOpen] = useState(childActive);
  const Icon = item.icon;

  useEffect(() => {
    if (childActive) setOpen(true);
  }, [childActive]);

  if (collapsed) {
    return (
      <div className="flex flex-col gap-1">
        {children.map((child) => (
          <NavItem
            key={child.id}
            item={child}
            active={isBuilderNavActive(child, pathname, search)}
            onClick={onClick}
            portfolioId={portfolioId}
            collapsed
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-[14px] border transition-all duration-150 text-left w-full ${
          childActive
            ? "bg-white/40 dark:bg-white/[0.05] border-white/60 dark:border-white/[0.08]"
            : "border-transparent hover:bg-white/35 hover:border-white/45 dark:hover:bg-white/[0.055] dark:hover:border-white/[0.07]"
        }`}
      >
        <Icon
          className={`w-[17px] h-[17px] shrink-0 ${
            childActive ? "text-accent" : "text-muted group-hover:text-ink"
          }`}
          strokeWidth={childActive ? 2.25 : 1.85}
        />
        <span
          className={`text-[13.5px] font-medium flex-1 truncate tracking-[-0.1px] ${
            childActive ? "text-ink font-semibold" : "text-muted group-hover:text-ink"
          }`}
        >
          {item.label}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-muted transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open ? (
        <div className="ml-3 pl-2.5 border-l border-border/80 dark:border-white/[0.08] flex flex-col gap-0.5 py-0.5">
          {children.map((child) => (
            <NavItem
              key={child.id}
              item={child}
              active={isBuilderNavActive(child, pathname, search)}
              onClick={onClick}
              portfolioId={portfolioId}
              nested
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function DashboardSidebar({ mobileOpen, desktopHidden, onMobileClose, onDesktopHide }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isAdmin, primaryPortfolio, packageInfo } = useDashboard();
  const boughtPlan = hasBoughtPlanFromPackage(packageInfo);

  const search = searchParams?.toString() ? `?${searchParams.toString()}` : "";

  const resolveNavItem = (item) => {
    if (!item?.plansNav) return item;
    return {
      ...item,
      label: boughtPlan ? "Billing" : "Plans & pricing",
    };
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/55 dark:bg-black/75 z-50 md:hidden"
          onClick={onMobileClose}
          aria-hidden
        />
      )}
      <aside
        data-tour="shell-sidebar"
        className={`shrink-0 box-border h-screen overflow-hidden
          fixed inset-y-0 left-0 z-[60] transition-[transform,width] duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0 pointer-events-auto" : "-translate-x-full pointer-events-none"}
          md:pointer-events-auto md:z-30 md:sticky md:top-0 md:relative md:translate-x-0
          ${desktopHidden
            ? "w-[min(288px,86vw)] p-3 md:w-[88px] md:min-w-[88px] md:max-w-[88px] md:p-2"
            : "w-[min(288px,86vw)] min-w-0 md:min-w-[268px] md:w-[268px] p-3"
          }`}
      >
        <div className={`builder-sidebar-glass builder-sidebar-glass--drawer h-full w-full flex flex-col gap-4 py-4 overflow-hidden ${
          desktopHidden ? "px-3 md:px-1.5" : "px-3"
        }`}>
          <div className={`flex items-center gap-3 px-1.5 ${desktopHidden ? "md:justify-center md:px-0" : ""}`}>
            <Link
              href="/dashboard/overview"
              onClick={onMobileClose}
              className={`flex items-center gap-3 min-w-0 flex-1 ${desktopHidden ? "md:flex-none md:justify-center" : ""}`}
              title={desktopHidden ? (APP_CONFIG.appName || "Portfolify") : undefined}
            >
              <BrandLogo
                size={40}
                showWordmark
                subtitle="AI portfolio builder"
                className={desktopHidden ? "md:[&>span]:hidden" : ""}
                priority
              />
            </Link>
            <button
              type="button"
              onClick={onMobileClose}
              className="md:hidden w-9 h-9 rounded-full bg-white/55 dark:bg-white/[0.08] grid place-items-center text-ink"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onDesktopHide}
              className={`hidden md:grid w-9 h-9 rounded-full bg-white/55 dark:bg-white/[0.08] place-items-center text-ink hover:text-accent ${
                desktopHidden ? "md:!hidden" : ""
              }`}
              aria-label="Hide sidebar"
              title="Hide sidebar"
            >
              <PanelLeftClose className="w-[18px] h-[18px]" strokeWidth={2} />
            </button>
          </div>

          <nav className={`flex-1 overflow-y-auto overflow-x-hidden min-h-0 flex flex-col hide-scrollbar pr-0.5 ${
            desktopHidden ? "md:gap-2" : "gap-[18px]"
          }`} aria-label="Main">
            {BUILDER_NAV_GROUPS.map((group) => (
              <div key={group.id} className="flex flex-col gap-1">
                {group.title ? (
                  <div className={`text-[10px] font-bold tracking-[1.3px] uppercase text-muted/90 px-2.5 pb-1 ${
                    desktopHidden ? "md:hidden" : ""
                  }`}>
                    {group.title}
                  </div>
                ) : null}
                {group.items.map((item) => {
                  const navItem = resolveNavItem(item);
                  return Array.isArray(navItem.children) && navItem.children.length ? (
                    <NavFolder
                      key={navItem.id}
                      item={navItem}
                      pathname={pathname}
                      search={search}
                      onClick={onMobileClose}
                      portfolioId={primaryPortfolio?.id}
                      collapsed={desktopHidden}
                    />
                  ) : (
                    <NavItem
                      key={navItem.id}
                      item={navItem}
                      active={isBuilderNavActive(navItem, pathname, search)}
                      onClick={onMobileClose}
                      portfolioId={primaryPortfolio?.id}
                      collapsed={desktopHidden}
                    />
                  );
                })}
              </div>
            ))}

            {isAdmin && (
              <div className="flex flex-col gap-1">
                <div className={`text-[10px] font-bold tracking-[1.3px] uppercase text-muted/90 px-2.5 pb-1 ${
                  desktopHidden ? "md:hidden" : ""
                }`}>
                  Admin
                </div>
                {ADMIN_NAV.map((item) => (
                  <NavItem
                    key={item.id}
                    item={item}
                    active={isBuilderNavActive(item, pathname)}
                    onClick={onMobileClose}
                    collapsed={desktopHidden}
                  />
                ))}
              </div>
            )}
          </nav>
        </div>
      </aside>
    </>
  );
}

function DashboardTopBar({ onMenuClick, sidebarHidden, crumb, title, onStartTour }) {
  const router = useRouter();
  const { user, primaryPortfolio, showToast, fetchPortfolios, packageInfo } = useDashboard();
  const [userOpen, setUserOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const menuRef = useRef(null);
  const boughtPlan = hasBoughtPlanFromPackage(packageInfo);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const slug = primaryPortfolio?.slug || primaryPortfolio?.subdomain || "";
  const liveUrl = useMemo(() => (slug ? getPortfolioSubdomainUrl(slug) : null), [slug]);
  const siteHost = useMemo(() => {
    if (!liveUrl) return null;
    return liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }, [liveUrl]);

  const isLive = primaryPortfolio?.status === "published";
  const editorHref = primaryPortfolio?.id
    ? resolveEditorPath(primaryPortfolio.id)
    : "/dashboard/editor";

  const initials = (user?.name || "U")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handlePublish = async () => {
    if (!primaryPortfolio?.id) {
      showToast?.("Create a portfolio first", "error");
      return;
    }
    if (isLive) return;
    setPublishing(true);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "published" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 402 || data.code === "TRIAL_EXPIRED") {
          showToast?.(data.error || "Your trial has ended. Upgrade to publish.", "error");
          router.push("/dashboard/billing");
          return;
        }
        throw new Error(data.error || "failed");
      }
      await fetchPortfolios?.();
      showToast?.("Portfolio published", "success");
    } catch {
      showToast?.("Could not publish", "error");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <header className="builder-glass rounded-[18px] h-[58px] px-2.5 sm:px-3.5 flex items-center gap-2 sm:gap-3">
      {onMenuClick && (
        <button
          type="button"
          onClick={onMenuClick}
          className={`w-10 h-10 rounded-[12px] grid place-items-center text-ink hover:bg-white/55 dark:hover:bg-white/[0.08] transition-colors shrink-0 ${
            sidebarHidden ? "" : "md:hidden"
          }`}
          aria-label={sidebarHidden ? "Show sidebar" : "Open menu"}
          title={sidebarHidden ? "Show sidebar" : "Open menu"}
        >
          {sidebarHidden ? (
            <PanelLeft className="w-5 h-5" strokeWidth={2} />
          ) : (
            <Menu className="w-5 h-5" strokeWidth={2} />
          )}
        </button>
      )}

      <div className="min-w-0 flex-1 flex items-center gap-1.5 sm:gap-2">
        {crumb ? (
          <span className="hidden sm:inline text-[11px] font-bold tracking-[0.08em] uppercase text-muted shrink-0">
            {crumb}
          </span>
        ) : null}
        {crumb && title ? (
          <ChevronRight className="w-3.5 h-3.5 text-muted/70 shrink-0 hidden sm:block" />
        ) : null}
        <span className="text-[14px] sm:text-[15px] font-bold text-ink truncate tracking-[-0.02em]">
          {title || "Dashboard"}
        </span>
        {primaryPortfolio && (
          <span
            className={`hidden md:inline-flex items-center gap-1.5 ml-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-bold shrink-0 ${
              isLive
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-subtle dark:bg-white/[0.06] text-muted"
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-emerald-500" : "bg-muted"}`} />
            {isLive ? "Live" : primaryPortfolio?.status === "archived" ? "Offline" : "Draft"}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {onStartTour ? (
          <TourTrigger onClick={onStartTour} className="!hidden sm:!inline-flex" label="Guide" />
        ) : null}

        {liveUrl && (
          <GlassTooltip content={`Open live site · ${siteHost}`} side="bottom">
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className="h-10 px-3 rounded-[12px] hidden md:inline-flex items-center gap-2 text-[12.5px] font-semibold text-ink hover:bg-white/55 dark:hover:bg-white/[0.08] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-muted" />
              <span className="max-w-[140px] lg:max-w-[200px] truncate">{siteHost}</span>
            </a>
          </GlassTooltip>
        )}

        <GlassTooltip content="Edit layout and copy in the visual editor" side="bottom">
          <Link
            href={editorHref}
            data-tour="shell-editor"
            className="h-10 px-3 rounded-[12px] hidden sm:inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink hover:bg-white/55 dark:hover:bg-white/[0.08] transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5 text-muted" />
            Visual editor
          </Link>
        </GlassTooltip>

        {!boughtPlan ? (
          <GlassTooltip content="Unlock publishing, domains, and premium templates" side="bottom">
            <Link
              href="/dashboard/billing"
              className="h-10 px-3 sm:px-3.5 rounded-[12px] inline-flex items-center gap-1.5 text-[12.5px] font-bold builder-cta text-white transition-opacity"
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Upgrade to Pro</span>
              <span className="sm:hidden">Pro</span>
            </Link>
          </GlassTooltip>
        ) : null}

        {!isLive && (
          <GlassTooltip content="Make your portfolio public on your subdomain" side="bottom">
            <button
              type="button"
              data-tour="shell-publish"
              onClick={handlePublish}
              disabled={publishing || !primaryPortfolio?.id}
              className="h-10 px-3.5 sm:px-4 rounded-[12px] text-[12.5px] font-bold inline-flex items-center gap-1.5 transition-opacity disabled:opacity-45 builder-cta text-white"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">
                {publishing ? "Publishing…" : "Publish"}
              </span>
            </button>
          </GlassTooltip>
        )}

        <ThemeToggle />

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setUserOpen((v) => !v)}
            className="w-10 h-10 rounded-full bg-accent text-white font-bold text-[13px] grid place-items-center shadow-sm shadow-slate-900/10 overflow-hidden"
            aria-label="Account menu"
            aria-expanded={userOpen}
          >
            {user?.image ? (
              <img src={user.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              initials
            )}
          </button>
          <AnimatePresence>
            {userOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute right-0 top-full mt-2 w-60 py-1.5 rounded-[16px] z-50 overflow-hidden border border-border dark:border-white/10 bg-white dark:bg-[#171c2c] shadow-[0_16px_40px_rgba(43,52,99,0.18)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
              >
                <div className="px-4 py-3 border-b border-border dark:border-white/[0.06]">
                  <p className="text-sm font-semibold text-ink truncate">{user?.name}</p>
                  <p className="text-xs text-muted truncate">{user?.email}</p>
                </div>
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setUserOpen(false)}
                    className="flex items-center gap-2 mx-1.5 mt-1 px-3 py-2 rounded-[12px] text-sm text-ink hover:bg-accent-soft dark:hover:bg-accent-muted md:hidden"
                  >
                    <ExternalLink className="w-4 h-4" /> View live site
                  </a>
                )}
                <Link
                  href="/dashboard/profile"
                  onClick={() => setUserOpen(false)}
                  className="flex items-center gap-2 mx-1.5 mt-1 px-3 py-2 rounded-[12px] text-sm text-ink hover:bg-accent-soft dark:hover:bg-accent-muted"
                >
                  <User className="w-4 h-4" /> Settings
                </Link>
                <Link
                  href="/dashboard/billing"
                  onClick={() => setUserOpen(false)}
                  className="flex items-center gap-2 mx-1.5 px-3 py-2 rounded-[12px] text-sm text-ink hover:bg-accent-soft dark:hover:bg-accent-muted"
                >
                  <BadgeDollarSign className="w-4 h-4" />
                  {boughtPlan ? "Billing" : "Plans & pricing"}
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="w-[calc(100%-12px)] flex items-center gap-2 mx-1.5 mb-1 px-3 py-2 rounded-[12px] text-sm text-danger hover:bg-rose-50 dark:hover:bg-rose-500/10 text-left"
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

/** Routes usable without an active portfolio (pricing/billing must not loop with builder). */
const PORTFOLIO_OPTIONAL_PREFIXES = [
  "/dashboard/pricing",
  "/dashboard/billing",
  "/dashboard/profile",
];

function isPortfolioOptionalPath(pathname) {
  const path = (pathname || "").replace(/\/$/, "") || "/";
  return PORTFOLIO_OPTIONAL_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

function DashboardShell({ children }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    user,
    primaryPortfolio,
    sessionStatus,
    sessionResolved,
    portfolios,
    loadingPortfolios,
    portfoliosStatus,
    fetchPortfolios,
    packageInfo,
  } = useDashboard();
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [shellTourRun, setShellTourRun] = useState(false);
  const allowWithoutPortfolio = isPortfolioOptionalPath(pathname);
  const boughtPlan = hasBoughtPlanFromPackage(packageInfo);

  useEffect(() => {
    setSidebarMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarMobileOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sidebarMobileOpen]);

  useEffect(() => {
    if (sessionStatus !== "authenticated") return;
    // Only redirect after a successful fetch confirms empty — not on idle/loading/error
    if (portfoliosStatus !== "ready" || portfolios.length > 0) return;
    if (allowWithoutPortfolio) return;
    router.replace("/builder?welcome=1");
  }, [
    sessionStatus,
    portfoliosStatus,
    portfolios.length,
    allowWithoutPortfolio,
    router,
  ]);

  if (sessionStatus === "loading" || (sessionStatus !== "authenticated" && !sessionResolved)) {
    return <LoadingPage message="Loading dashboard…" />;
  }

  if (loadingPortfolios) {
    return <LoadingPage message="Loading dashboard…" />;
  }

  if (portfoliosStatus === "error") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 bg-slate-50 dark:bg-slate-950">
        <p className="text-sm text-slate-600 dark:text-slate-300 text-center">
          Couldn&apos;t load your portfolios. Check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => fetchPortfolios?.()}
          className="px-4 py-2 rounded-xl text-sm font-medium bg-slate-900 text-white dark:bg-white dark:text-slate-900"
        >
          Retry
        </button>
      </div>
    );
  }

  if (portfoliosStatus === "ready" && portfolios.length === 0 && !allowWithoutPortfolio) {
    return <LoadingPage message="Opening builder…" />;
  }

  const normalized = (pathname || "").replace(/\/$/, "") || "/";
  let meta = getBuilderPageMeta(normalized);
  if (normalized === "/dashboard/billing" || normalized === "/dashboard/pricing") {
    meta = boughtPlan
      ? {
          crumb: "ACCOUNT",
          title: "Billing",
          subtitle: "Plan, usage, invoices, and payment method.",
        }
      : {
          crumb: "ACCOUNT",
          title: "Plans & pricing",
          subtitle:
            "Upgrade for unlimited AI generations, premium templates, and client-ready case studies.",
        };
  } else if (normalized === "/dashboard/portfolio/contact") {
    const tab = searchParams?.get?.("tab");
    if (tab === "form") {
      meta = {
        crumb: "CONTENT",
        title: "Contact form",
        subtitle: "Build the inquiry form visitors submit on your portfolio.",
      };
    } else if (tab === "enquiries") {
      meta = {
        crumb: "CONTENT",
        title: "Enquiries",
        subtitle: "Messages submitted through your contact form.",
      };
    }
  }
  const isVisualEditor = normalized === "/dashboard/editor";
  const isSectionEditor =
    /^\/dashboard\/portfolio\/(projects|services)\/(new|[^/]+)$/.test(normalized);
  const showHeader =
    !HIDE_PAGE_HEADER.has(normalized) &&
    !isSectionEditor &&
    !normalized.startsWith("/dashboard/admin") &&
    !normalized.startsWith("/dashboard/users");

  // Full-page visual editor — no dashboard sidebar / top bar
  if (isVisualEditor) {
    return (
      <div className="h-screen w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
        {children}
      </div>
    );
  }

  return (
    <div className="builder-shell flex h-screen overflow-hidden">
      <DashboardSidebar
        mobileOpen={sidebarMobileOpen}
        desktopHidden={sidebarHidden}
        onMobileClose={() => setSidebarMobileOpen(false)}
        onDesktopHide={() => setSidebarHidden(true)}
      />
      <div className="flex-1 min-w-0 w-full flex flex-col overflow-hidden">
        <div className="px-2 sm:px-[8px] md:pl-3 md:pr-[30px] pt-4 sm:pt-[18px] shrink-0 sticky top-0 z-40">
          <DashboardTopBar
            onMenuClick={
              sidebarHidden
                ? () => setSidebarHidden(false)
                : () => setSidebarMobileOpen((v) => !v)
            }
            sidebarHidden={sidebarHidden}
            crumb={meta.crumb}
            title={meta.title}
            onStartTour={() => setShellTourRun(true)}
          />
        </div>
        <main className="flex-1 min-w-0 overflow-y-auto px-2 sm:px-[8px] md:pl-3 md:pr-[30px] pb-11 pt-5">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={`w-full min-w-0 min-h-full text-ink${
              (normalized === "/dashboard/pricing" ||
                (normalized === "/dashboard/billing" && !boughtPlan))
                ? " max-w-[1100px] mx-auto"
                : ""
            }`}
          >
            {showHeader ? (
              <div className="mb-5 -mt-0.5 min-w-0">
                <h1 className="font-builder text-[26px] md:text-[30px] font-bold text-ink tracking-[-0.02em] leading-[1.2]">
                  {meta.title || "Builder"}
                </h1>
                {meta.subtitle ? (
                  <p className="text-[13.5px] text-muted leading-relaxed max-w-[640px] mt-1.5">
                    {meta.subtitle}
                  </p>
                ) : null}
              </div>
            ) : null}
            {children}
          </motion.div>
        </main>
      </div>
      <WelcomePopup user={user} primaryPortfolio={primaryPortfolio} />
      <GlassTour
        id={SHELL_TOUR.id}
        steps={SHELL_TOUR.steps}
        run={shellTourRun}
        onClose={() => setShellTourRun(false)}
      />
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <DashboardProvider>
      <Suspense fallback={<LoadingPage message="Loading dashboard…" />}>
        <DashboardShell>{children}</DashboardShell>
      </Suspense>
    </DashboardProvider>
  );
}
