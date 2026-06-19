"use client";

import { useEffect, useState } from "react";

export default function EleganceNav({ navLinks, logoName, logoUrl, email }) {
  const [activeSection, setActiveSection] = useState("hero");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    
    const sections = document.querySelectorAll("[data-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.target instanceof HTMLElement && e.target.dataset.section) {
            setActiveSection(e.target.dataset.section);
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [menuOpen]);

  const handleNavClick = () => setMenuOpen(false);

  return (
    <header className={`eg-nav ${scrolled ? "scrolled" : ""}`}>
      <div className="eg-nav-container">
        <a href="#hero" className="eg-nav-logo" onClick={handleNavClick}>
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={logoName || "Logo"}
              className="eg-nav-logo-image"
            />
          ) : (
            logoName ?? "Portfolio"
          )}
        </a>
        
        <nav className="eg-nav-links">
          {navLinks.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className={`eg-nav-link${activeSection === n.id ? " active" : ""}`}
            >
              {n.label}
            </a>
          ))}
        </nav>
        
        <div className="eg-nav-actions">
          {email && (
            <a href={`mailto:${email}`} className="eg-nav-cta">
              Get in Touch
            </a>
          )}
          
          <button
            type="button"
            className={`eg-nav-mobile-toggle ${menuOpen ? "open" : ""}`}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
      
      {menuOpen && (
        <div className="eg-nav-mobile-panel">
          <nav className="eg-nav-mobile-links">
            {navLinks.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={handleNavClick}
                className={`eg-nav-mobile-link${
                  activeSection === n.id ? " active" : ""
                }`}
              >
                {n.label}
              </a>
            ))}
            {email && (
              <a
                href={`mailto:${email}`}
                onClick={handleNavClick}
                className="eg-nav-mobile-cta"
              >
                Contact Me
              </a>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
