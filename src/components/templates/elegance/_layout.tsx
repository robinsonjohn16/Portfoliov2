"use client";

import { useEffect, useState } from "react";

export default function EleganceNav({ navLinks, logoName, email }) {
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const sections = document.querySelectorAll("[data-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveSection(e.target.dataset.section);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="eg-nav">
      <a href="#hero" className="eg-nav-logo">
        {logoName ?? "Portfolio"}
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
      {email && (
        <a href={`mailto:${email}`} className="eg-nav-cta">
          Hire me
        </a>
      )}
    </header>
  );
}
