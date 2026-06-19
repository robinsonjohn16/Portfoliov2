"use client";

import React, { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

interface NavLink {
  label: string;
  href: string;
}

interface Profile {
  name?: string;
  avatar?: string;
}

interface NebulaLayoutProps {
  profile?: Profile;
  navLinks: NavLink[];
  activeSection: string;
  isDarkMode?: boolean;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

export default function NebulaLayout({
  profile,
  navLinks,
  activeSection,
  mobileMenuOpen,
  setMobileMenuOpen,
}: NebulaLayoutProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "A";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "nb-glass py-4 shadow-2xl" : "bg-transparent py-8"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
        {/* Brand */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("#hero");
          }}
          className="flex items-center gap-4 group"
        >
          {profile?.avatar ? (
            <div className="relative">
              <div className="absolute inset-0 bg-[var(--nb-primary)] blur-lg opacity-0 group-hover:opacity-40 transition-opacity" />
              <img
                src={profile.avatar}
                alt={profile.name || "Logo"}
                className="relative w-10 h-10 rounded-xl object-cover border border-white/10 group-hover:border-[var(--nb-primary)]/50 transition-all"
              />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--nb-primary)] to-[var(--nb-secondary)] flex items-center justify-center text-white text-sm font-black shadow-lg shadow-[var(--nb-primary)]/20">
              {initials}
            </div>
          )}
          <span className="font-black text-lg tracking-tighter text-white uppercase group-hover:text-[var(--nb-primary)] transition-colors">
            {profile?.name || "Portfolio"}
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2 bg-white/5 backdrop-blur-md px-2 py-2 rounded-2xl border border-white/5">
          {navLinks.map((link) => {
            const sectionId = link.href.replace("#", "");
            const isActive = activeSection === sectionId;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className={`relative px-6 py-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all rounded-xl ${
                  isActive 
                    ? "text-white bg-[var(--nb-primary)] shadow-lg shadow-[var(--nb-primary)]/20" 
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 rounded-lg nb-glass flex items-center justify-center text-[var(--nb-text)] hover:text-[var(--nb-primary)] transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden nb-glass border-t border-[var(--nb-primary)]/5">
          <nav className="px-6 py-4 space-y-1">
            {navLinks.map((link) => {
              const sectionId = link.href.replace("#", "");
              const isActive = activeSection === sectionId;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "text-[var(--nb-primary)] bg-[var(--nb-primary)]/5"
                      : "text-[var(--nb-muted)] hover:text-[var(--nb-text)] hover:bg-[var(--nb-primary)]/5"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}