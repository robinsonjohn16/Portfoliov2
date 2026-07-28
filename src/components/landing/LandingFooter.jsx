"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Lock,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

const COLS = [
  {
    title: "Product",
    links: [
      { hash: "#steps", label: "How it works" },
      { href: "/templates", label: "Templates" },
      { href: "/pricing", label: "Pricing" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/templates", label: "Browse templates" },
      { hash: "#testimonials", label: "Stories" },
      { hash: "#faq", label: "FAQ" },
      { hash: "#hero-cta", label: "Start uploading" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Sign in" },
      { href: "/pricing", label: "Go Pro" },
      { hash: "#hero-cta", label: "Create portfolio" },
      { href: "/contact", label: "Talk to us" },
    ],
  },
];

const TRUST = [
  { icon: Lock, label: "Private until publish" },
  { icon: ShieldCheck, label: "No card to preview" },
  { icon: Zap, label: "Live in minutes" },
];

/** Plain <a> for hashes — Next <Link href="/#…"> soft-nav loops RSC fetches. */
function NavLink({ href, hash, children }) {
  const pathname = usePathname();
  if (hash) {
    const target = pathname === "/" ? hash : `/${hash}`;
    return <a href={target}>{children}</a>;
  }
  return <Link href={href}>{children}</Link>;
}

export default function LandingFooter() {
  const pathname = usePathname();
  const brand = APP_CONFIG.appName.replace(/\.io$/i, "");
  const year = new Date().getFullYear();
  const ctaHref = pathname === "/" ? "#hero-cta" : "/#hero-cta";

  return (
    <footer className="aw-footer">
      <div className="aw-footer-glow" aria-hidden="true" />
      <div className="aw-footer-shell">
        <div className="aw-footer-top">
          <div className="aw-footer-brand">
            <Link href="/" className="aw-footer-logo">
              <span className="aw-footer-mark">
                <Image src="/brand/portfolify-logo.svg" alt="" width={28} height={28} />
              </span>
              <span>{brand}</span>
            </Link>
            <p className="aw-footer-tag">
              Turn a résumé or project deck into a polished, editable portfolio — preview free, publish when ready.
            </p>
            <div className="aw-footer-trust">
              {TRUST.map(({ icon: Icon, label }) => (
                <span key={label} className="aw-footer-chip">
                  <Icon size={12} strokeWidth={2.25} aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
            <a href={ctaHref} className="btn btn-primary aw-footer-cta">
              Get started free
              <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
            </a>
          </div>

          <div className="aw-footer-cols">
            {COLS.map((col) => (
              <nav key={col.title} className="aw-footer-col" aria-label={col.title}>
                <h3>{col.title}</h3>
                {col.links.map((link) => (
                  <NavLink key={`${col.title}-${link.label}`} href={link.href} hash={link.hash}>
                    {link.label}
                  </NavLink>
                ))}
              </nav>
            ))}
          </div>
        </div>

        <div className="aw-footer-bottom">
          <p className="aw-footer-copy">
            © {year} {brand}. All rights reserved.
          </p>
          <div className="aw-footer-legal">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/privacy">Cookies</Link>
            <Link href="/contact">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
