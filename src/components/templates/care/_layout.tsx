"use client";

import { useEffect, useMemo, useState } from "react";
import { Menu, X } from "lucide-react";

interface NavLink {
  label: string;
  href: string;
}

interface SocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  youtube?: string;
  dribbble?: string;
  behance?: string;
  medium?: string;
  customLinks?: { label: string; url: string }[];
}

interface CareLayoutProps {
  children: React.ReactNode;
  navLinks?: NavLink[];
  brandName?: string;
  email?: string;
}

const DEFAULT_NAV: NavLink[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Certificates", href: "#certificates" },
  { label: "Contact", href: "#contact" },
];

export default function CareLayout({
  children,
  navLinks = DEFAULT_NAV,
  brandName = "",
  email,
}: CareLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const links = useMemo(() => (navLinks.length ? navLinks : DEFAULT_NAV), [navLinks]);

  useEffect(() => {
    const sections = links
      .map((link) => link.href.replace("#", ""))
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    const onScroll = () => {
      let current = "home";
      sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 200) {
          current = section.id;
        }
      });
      setActiveSection(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [links]);

  const handleNavigate = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    setMobileMenuOpen(false);
  };

  return (
    <div className="care-layout">
      <nav className="care-nav">
        <div className="care-shell">
          <div className="care-nav-row">
            <button type="button" className="care-brand" onClick={() => handleNavigate("#home")}>
              {brandName ? `<${brandName} />` : "<Portfolio />"}
            </button>
            <div className="care-nav-desktop">
              {links.map((link) => {
                const sectionId = link.href.replace("#", "");
                return (
                  <button
                    type="button"
                    key={link.href}
                    onClick={() => handleNavigate(link.href)}
                    className={`care-nav-link ${activeSection === sectionId ? "active" : ""}`}
                  >
                    {link.label}
                  </button>
                );
              })}
              {!!email && (
                <a href={`mailto:${email}`} className="care-nav-cta">
                  Let&apos;s Talk
                </a>
              )}
            </div>
            <button className="care-mobile-toggle" onClick={() => setMobileMenuOpen((v) => !v)} aria-label="Toggle menu">
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>
      {mobileMenuOpen && (
        <div className="care-mobile-menu">
          {links.map((link) => (
            <button key={link.href} type="button" onClick={() => handleNavigate(link.href)}>
              {link.label}
            </button>
          ))}
          {email && (
            <a href={`mailto:${email}`} className="care-nav-cta">
              Let&apos;s Talk
            </a>
          )}
        </div>
      )}
      <main>{children}</main>
      <style>{`
        .care-layout {
          position: relative;
          min-height: 100vh;
          color: #e2e8f0;
          background: transparent;
        }
        .care-shell {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .care-nav {
          position: fixed;
          top: 0;
          width: 100%;
          z-index: 60;
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .care-nav-row {
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .care-brand {
          background: none;
          border: none;
          color: #f8fafc;
          font-size: 24px;
          font-weight: 700;
          letter-spacing: -0.02em;
          cursor: pointer;
          font-family: "Space Grotesk", "Inter", sans-serif;
        }
        .care-nav-desktop {
          display: flex;
          align-items: center;
          gap: 28px;
        }
        .care-nav-link {
          background: none;
          border: none;
          color: #cbd5e1;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          position: relative;
          padding: 4px 0;
        }
        .care-nav-link::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -4px;
          width: 0;
          height: 2px;
          background: linear-gradient(90deg, #6366f1, #8b5cf6);
          transition: width 0.3s ease;
        }
        .care-nav-link:hover::after,
        .care-nav-link.active::after {
          width: 100%;
        }
        .care-nav-link.active {
          color: #818cf8;
        }
        .care-nav-cta {
          border-radius: 999px;
          padding: 10px 18px;
          text-decoration: none;
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          background: linear-gradient(90deg, #6366f1, #8b5cf6);
        }
        .care-mobile-toggle {
          display: none;
          background: none;
          border: none;
          color: #fff;
        }
        .care-mobile-menu {
          position: fixed;
          top: 80px;
          left: 0;
          right: 0;
          z-index: 59;
          background: rgba(15, 23, 42, 0.97);
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding: 16px 24px 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .care-mobile-menu button,
        .care-mobile-menu a {
          text-align: left;
          font-size: 16px;
          color: #e2e8f0;
          background: none;
          border: none;
          text-decoration: none;
          padding: 10px 0;
        }
        @media (max-width: 1024px) {
          .care-nav-desktop {
            display: none;
          }
          .care-mobile-toggle {
            display: inline-flex;
          }
        }
      `}</style>
    </div>
  );
}
