"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import EleganceThemeToggle from "./ThemeToggle.client";

export interface NavLink {
  id: string;
  label: string;
  href: string;
  openInNewTab?: boolean;
  /** Section id used for scroll-spy highlight (when linkType is section) */
  activeId?: string | null;
}

export interface NavbarResolved {
  logoText?: string;
  logoHref?: string;
  logoOpenInNewTab?: boolean;
  showCta?: boolean;
  ctaLabel?: string;
  ctaHref?: string;
  ctaOpenInNewTab?: boolean;
  navLinks: NavLink[];
}

interface EleganceNavigationProps {
  navLinks: NavLink[];
  logoName: string;
  logoUrl?: string;
  navbar?: Partial<NavbarResolved>;
  defaultDark?: boolean;
}

export default function EleganceNavigation({
  navLinks,
  logoName,
  logoUrl,
  navbar = {},
  defaultDark = false,
}: EleganceNavigationProps) {
  const [activeSection, setActiveSection] = useState("hero");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const displayLogo = navbar.logoText?.trim() || logoName;
  const logoHref = navbar.logoHref || "#hero";
  const ctaLabel = navbar.ctaLabel || "Get in Touch";
  const ctaHref = navbar.ctaHref || "";
  const showCta = navbar.showCta !== false && Boolean(ctaHref);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    const sections = document.querySelectorAll<HTMLElement>("[data-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const target = entry.target;
          if (
            entry.isIntersecting &&
            target instanceof HTMLElement &&
            target.dataset.section
          ) {
            setActiveSection(target.dataset.section);
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, [navLinks.length]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleNavClick = () => setMenuOpen(false);

  const isLinkActive = (link: NavLink) => {
    const spyId = link.activeId ?? (link.href.startsWith("#") ? link.href.slice(1) : link.id);
    return activeSection === spyId;
  };

  const renderNavLink = (link: NavLink, className: string, mobile = false) => {
    const active = isLinkActive(link);
    const external = link.openInNewTab || /^https?:\/\//i.test(link.href);
    return (
      <a
        key={link.id}
        href={link.href || "#"}
        className={`${className}${active ? " active" : ""}`}
        aria-current={active ? "page" : undefined}
        onClick={handleNavClick}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {link.label}
      </a>
    );
  };

  return (
    <header className={`eg-nav ${scrolled ? "scrolled" : ""}`}>
      <div className="eg-nav-container">
        <a
          href={logoHref}
          className="eg-nav-logo"
          onClick={handleNavClick}
          {...(navbar.logoOpenInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={displayLogo}
              width={40}
              height={40}
              className="eg-nav-logo-image"
              unoptimized
            />
          ) : (
            displayLogo
          )}
        </a>

        <nav className="eg-nav-links" aria-label="Primary">
          {navLinks.map((link) => renderNavLink(link, "eg-nav-link"))}
        </nav>

        <div className="eg-nav-actions">
          <EleganceThemeToggle defaultDark={defaultDark} />

          {showCta ? (
            <a
              href={ctaHref}
              className="eg-nav-cta"
              {...(navbar.ctaOpenInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {ctaLabel}
            </a>
          ) : null}

          <button
            type="button"
            className={`eg-nav-mobile-toggle ${menuOpen ? "open" : ""}`}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="eg-nav-mobile-panel">
          <nav className="eg-nav-mobile-links" aria-label="Mobile">
            {navLinks.map((link) => renderNavLink(link, "eg-nav-mobile-link", true))}
            {showCta ? (
              <a
                href={ctaHref}
                onClick={handleNavClick}
                className="eg-nav-mobile-cta"
                {...(navbar.ctaOpenInNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {ctaLabel}
              </a>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
