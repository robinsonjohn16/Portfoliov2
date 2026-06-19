"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { Briefcase, LogIn, User, Sparkles, ArrowRight, Moon, Sun } from "lucide-react";
import { APP_CONFIG, STORAGE_KEYS } from "@/lib/config";

export function SiteLayout({ children }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const isEditPage = pathname?.startsWith("/edit");
  const isBuilderPage = pathname?.startsWith("/builder");
  const isDashboard = pathname?.startsWith("/dashboard");
  const isPortfolioPage = pathname?.startsWith("/portfolio");
  const isHome = pathname === "/";
  const isLoginPage = pathname === "/login";
  const isEmbeddedPreview = searchParams?.get("previewMode") === "1";
  const [user, setUser] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      if (raw) setUser(JSON.parse(raw));
    } catch (_) {}
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const toggleTheme = () => setTheme(isDark ? "light" : "dark");

  // Portfolio (subdomain) pages render their own full layout — no app shell
  if (isEditPage || isBuilderPage || isPortfolioPage || isEmbeddedPreview) {
    return <>{children}</>;
  }

  const showNavAndFooter = !isDashboard && !isBuilderPage && !isPortfolioPage;

  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] flex flex-col font-sans selection:bg-[var(--color-accent)]/20 transition-colors">
      {/* Login-only full-viewport ambient. Keeping it off home/templates/pricing avoids stacking + double-gradient clashes with page-level `-z-10` hero layers. */}
      {showNavAndFooter && isLoginPage && (
        <div
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          aria-hidden
        >
          <div className="absolute left-1/2 top-[32%] h-[min(36rem,85vh)] w-[min(52rem,200vw)] -translate-x-1/2 -translate-y-1/2 rounded-[100%] bg-[var(--color-accent)]/[0.09] blur-[100px] dark:bg-[var(--color-accent)]/[0.14]" />
          <div className="absolute bottom-0 right-0 h-[min(22rem,55vmin)] w-[min(26rem,70vmin)] translate-x-[18%] translate-y-[22%] rounded-[100%] bg-[var(--color-accent-muted)] blur-[90px] opacity-95 dark:opacity-90" />
        </div>
      )}
      {showNavAndFooter && (
        <header className="fixed top-6 inset-x-0 z-50 flex justify-center pointer-events-none px-4">
          <div className="pointer-events-auto flex items-center justify-between px-5 py-3 bg-[var(--color-surface)]/95 dark:bg-[var(--color-surface)]/90 backdrop-blur-xl border border-[var(--color-border)] rounded-full shadow-lg w-full max-w-5xl transition-colors">
            <Link
              href="/"
              className="flex items-center gap-2 font-display font-semibold tracking-tight text-lg text-[var(--color-ink)] hover:opacity-80 transition-opacity"
            >
              <Briefcase className="h-5 w-5 text-[var(--color-accent)]" />
              <span>{APP_CONFIG.appName}</span>
            </Link>
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[var(--color-muted)]">
              {isHome && (
                <Link href="/#features" className="hover:text-[var(--color-ink)] transition-colors">
                  Features
                </Link>
              )}
              <Link href="/templates" className="hover:text-[var(--color-ink)] transition-colors">
                Templates
              </Link>
              <Link href="/pricing" className="hover:text-[var(--color-ink)] transition-colors">
                Pricing
              </Link>
              {/* <Link href="/dashboard" className="hover:text-[var(--color-ink)] transition-colors">
                Dashboard
              </Link> */}
            </nav>
            <div className="flex items-center gap-2 sm:gap-3">
              {mounted && (
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-subtle)] hover:bg-[var(--color-border)] text-[var(--color-ink)] transition-colors"
                  aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              )}
              {user ? (
                <button
                  onClick={() => router.push("/dashboard")}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-[var(--color-subtle)] hover:bg-[var(--color-border)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">{user.name}</span>
                </button>
              ) : (
                <button
                  onClick={() => router.push("/login")}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-full border border-[var(--color-border)] hover:bg-[var(--color-subtle)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
              )}
              <Link
                href={isHome ? "/#hero-cta" : "/"}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] px-5 py-2 text-sm font-medium text-white shadow-md transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </header>
      )}
      <main
        className={`flex flex-1 flex-col ${
          showNavAndFooter
            ? isLoginPage
              ? "relative z-[1] pt-[calc(1.5rem+3.75rem+0.75rem)] sm:pt-[calc(1.5rem+3.75rem+1rem)]"
              : "pt-28"
            : ""
        }`}
      >
        <div className="flex flex-1 flex-col">{children}</div>
      </main>
      {showNavAndFooter && !isLoginPage && (
        <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-surface)] transition-colors">
          <div className="container mx-auto px-4 md:px-8 py-12 md:py-14">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8 max-w-6xl mx-auto">
              {/* Brand */}
              <div className="md:col-span-2">
                <Link href="/" className="inline-flex items-center gap-2 font-display font-semibold text-xl text-[var(--color-ink)] mb-4">
                  <Sparkles className="h-5 w-5 text-[var(--color-accent)]" />
                  {APP_CONFIG.appName}
                </Link>
                <p className="text-sm text-[var(--color-muted)] max-w-xs leading-relaxed">
                  Your portfolio, crafted in seconds. No code, no hassle—just your best work, one link away.
                </p>
              </div>
              {/* Product */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] mb-4">Product</h3>
                <ul className="space-y-3">
                  <li><Link href="/templates" className="text-sm text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors">Templates</Link></li>
                  <li><Link href="/pricing" className="text-sm text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors">Pricing</Link></li>
                  {/* <li><Link href="/dashboard" className="text-sm text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors">Dashboard</Link></li> */}
                  <li><Link href="/" className="text-sm text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors">Create portfolio</Link></li>
                </ul>
              </div>
              {/* Legal */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] mb-4">Legal</h3>
                <ul className="space-y-3">
                  <li><a href="#" className="text-sm text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors">Terms of Service</a></li>
                  <li><a href="#" className="text-sm text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors">Privacy Policy</a></li>
                </ul>
              </div>
            </div>
            <div className="mt-12 pt-8 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--color-muted)]">
              <span>&copy; {new Date().getFullYear()} {APP_CONFIG.appName}. All rights reserved.</span>
              <span className="text-[var(--color-ink)]/70">Built for professionals who ship.</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
