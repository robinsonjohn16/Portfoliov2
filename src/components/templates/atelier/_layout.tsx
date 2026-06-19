"use client";

import { useEffect, useState } from "react";

interface NavLink { id: string; label: string }

export default function AtelierNav({
  navLinks,
  name,
}: {
  navLinks: NavLink[];
  name?: string;
}) {
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.target instanceof HTMLElement && e.target.dataset.section) {
            setActiveSection(e.target.dataset.section);
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((s) => observer.observe(s));

    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const close = () => setMenuOpen(false);

  return (
    <header className={`atl-nav ${scrolled ? "atl-nav-scrolled" : ""}`}>
      <div className="atl-nav-inner">
        <a href="#hero" className="atl-logo" onClick={close}>
          <span className="atl-logo-mark" aria-hidden="true">◐</span>
          <span className="atl-logo-text">{name ?? "Home"}</span>
        </a>

        <nav className="atl-nav-links" aria-label="Primary">
          {navLinks.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className={`atl-nav-link ${activeSection === n.id ? "atl-nav-link-active" : ""}`}
            >
              <span className="atl-nav-link-text">{n.label}</span>
              <span className="atl-nav-link-rule" aria-hidden="true" />
            </a>
          ))}
        </nav>

        <button
          className={`atl-menu-btn ${menuOpen ? "atl-menu-btn-open" : ""}`}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>
      </div>

      <div className={`atl-mobile-panel ${menuOpen ? "atl-mobile-panel-open" : ""}`}>
        <nav className="atl-mobile-nav" aria-label="Mobile">
          {navLinks.map((n, i) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={close}
              className="atl-mobile-link"
              style={{ transitionDelay: menuOpen ? `${80 + i * 40}ms` : "0ms" }}
            >
              <span className="atl-mobile-link-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="atl-mobile-link-label">{n.label}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
