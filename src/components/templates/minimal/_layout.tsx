"use client";

import { useEffect, useState } from "react";

export default function MinimalNav({ navLinks, name }) {
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const sections = document.querySelectorAll("[data-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveSection(e.target.dataset.section);
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="min-nav">
      <a href="#hero" className="min-logo">
        {name ?? "Home"}
      </a>
      <nav className="min-nav-links">
        {navLinks.map((n) => (
          <a
            key={n.id}
            href={`#${n.id}`}
            className={`min-nav-link ${activeSection === n.id ? "active" : ""}`}
          >
            {n.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
