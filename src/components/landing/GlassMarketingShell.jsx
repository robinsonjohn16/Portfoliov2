"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowUpRight,
  Moon,
  Sun,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import LandingFooter from "./LandingFooter";
import "./awesomic-landing.css";
import "./glass-cinema.css";
import "./glass-marketing.css";

const NAV = [
  { href: "/#steps", label: "How it works", hash: true },
  { href: "/templates", label: "Templates", match: "/templates" },
  { href: "/pricing", label: "Pricing", match: "/pricing" },
  { href: "/contact", label: "Contact", match: "/contact" },
];

function Atmosphere() {
  return (
    <>
      <div className="aw-atmos" aria-hidden="true">
        <span className="aw-atmos-orb aw-atmos-orb--a" />
        <span className="aw-atmos-orb aw-atmos-orb--b" />
        <span className="aw-atmos-orb aw-atmos-orb--c" />
        <span className="aw-atmos-grain" />
        <span className="aw-atmos-vignette" />
      </div>
      <div className="aw-beam" aria-hidden="true">
        <i />
      </div>
    </>
  );
}

export default function GlassMarketingShell({
  children,
  hideFooter = false,
  bare = false,
}) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const theme = mounted && resolvedTheme === "dark" ? "dark" : "light";
  const brand = APP_CONFIG.appName.replace(/\.io$/i, "");
  const isActive = (item) => item.match && pathname?.startsWith(item.match);

  return (
    <div className="aw-landing mk-shell" data-theme={theme}>
      <Atmosphere />

      <header className={`nav${scrolled ? " is-scrolled" : ""}`} data-nav>
        <div className="nav-shell">
          <Link href="/" className="nav-brand" aria-label={`${APP_CONFIG.appName} home`}>
            <span className="nav-mark">
              <Image src="/brand/portfolify-logo.svg" alt="" width={28} height={28} priority />
            </span>
            <span className="nav-word">{brand}</span>
          </Link>

          <nav className="nav-links" aria-label="Primary">
            {NAV.map((item) =>
              item.hash ? (
                <a key={item.href} href={item.href}>{item.label}</a>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={isActive(item) ? "is-active" : undefined}
                  aria-current={isActive(item) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              title={theme === "light" ? "Dark mode" : "Light mode"}
            >
              {theme === "light" ? <Moon size={15} strokeWidth={2} /> : <Sun size={15} strokeWidth={2} />}
            </button>
            <Link href="/login" className="nav-signin">Sign in</Link>
            <a href="/#hero-cta" className="nav-cta">
              Get started
              <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
            </a>
            <button
              className="nav-menu"
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span /><span />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`menu-overlay${menuOpen ? " is-open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false);
        }}
      >
        <div className="menu-sheet">
          <div className="menu-sheet-head">
            <span className="nav-word">{brand}</span>
            <button
              type="button"
              className="menu-close"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              Close
            </button>
          </div>
          <nav className="menu-panel">
            {NAV.map((item, i) =>
              item.hash ? (
                <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                  <em>{String(i + 1).padStart(2, "0")}</em> {item.label}
                </a>
              ) : (
                <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                  <em>{String(i + 1).padStart(2, "0")}</em> {item.label}
                </Link>
              )
            )}
          </nav>
          <div className="menu-sheet-foot">
            <Link href="/login" className="btn btn-ghost" onClick={() => setMenuOpen(false)}>
              Sign in
            </Link>
            <a href="/#hero-cta" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
              Get started
            </a>
          </div>
        </div>
      </div>

      <main className={bare ? "mk-main mk-main--bare" : "mk-main"} id="top">
        {children}
      </main>

      {!hideFooter ? <LandingFooter /> : null}
    </div>
  );
}
