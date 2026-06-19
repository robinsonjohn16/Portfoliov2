"use client";

import { useEffect, useState } from "react";

export default function AuroraNav({
  navLinks,
  name,
  logoUrl,
  email,
}: {
  navLinks: { id: string; label: string }[];
  name?: string;
  logoUrl?: string;
  email?: string;
}) {
  const [activeSection, setActiveSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sections = document.querySelectorAll("[data-au-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setActiveSection((e.target as HTMLElement).dataset.auSection || "hero");
          }
        });
      },
      { rootMargin: "-30% 0px -65% 0px" }
    );
    sections.forEach((s) => observer.observe(s));

    const onScroll = () => {
      const doc = document.documentElement;
      const top = window.scrollY || doc.scrollTop;
      const height = doc.scrollHeight - doc.clientHeight;
      setProgress(height > 0 ? Math.min(1, top / height) : 0);
      setScrolled(top > 20);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <header className={`au-nav ${scrolled ? "au-nav-scrolled" : ""}`}>
        {/* Scroll progress */}
        <div className="au-nav-progress" style={{ transform: `scaleX(${progress})` }} />

        <div className="au-nav-shell">
          {/* Brand */}
          <a href="#hero" className="au-brand" onClick={closeMobile}>
            {logoUrl ? (
              <img src={logoUrl} alt={name || "Logo"} className="au-brand-logo" />
            ) : (
              <span className="au-brand-mark" aria-hidden="true" />
            )}
            <span className="au-brand-name">{name || "Portfolio"}</span>
          </a>

          {/* Desktop nav */}
          <nav className="au-nav-links" aria-label="Primary">
            {navLinks.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className={`au-nav-link ${activeSection === n.id ? "au-active" : ""}`}
              >
                {n.label}
              </a>
            ))}
          </nav>

          {/* Right side */}
          <div className="au-nav-cta-wrap">
            {email && (
              <a href={`mailto:${email}`} className="au-nav-cta">
                <span>Hire me</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </a>
            )}
            {/* Hamburger */}
            <button
              className={`au-burger ${mobileOpen ? "au-burger-open" : ""}`}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile sidebar — rendered outside <header> so z-index is not clipped ── */}
      {mobileOpen && (
        <>
          {/* Dim backdrop */}
          <div
            className="au-mobile-backdrop"
            onClick={closeMobile}
            aria-hidden="true"
          />

          {/* Sidebar drawer */}
          <aside className="au-mobile-panel" role="dialog" aria-modal="true">
            {/* ── Panel header with close btn ── */}
            <div className="au-mobile-header">
              <span className="au-mobile-title">Menu</span>
              <button
                className="au-mobile-close-btn"
                onClick={closeMobile}
                aria-label="Close menu"
                type="button"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  width="22"
                  height="22"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Nav links */}
            <nav className="au-mobile-links">
              {navLinks.map((n, i) => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  className={`au-mobile-link ${activeSection === n.id ? "au-mobile-link-active" : ""}`}
                  onClick={closeMobile}
                >
                  <span className="au-mobile-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {n.label}
                </a>
              ))}
            </nav>

            {/* Email CTA */}
            {email && (
              <div className="au-mobile-footer">
                <a
                  href={`mailto:${email}`}
                  className="au-mobile-cta-btn"
                  onClick={closeMobile}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  Hire me
                </a>
              </div>
            )}
          </aside>
        </>
      )}
    </>
  );
}
