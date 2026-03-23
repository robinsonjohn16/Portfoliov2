"use client";

import { useEffect, useState } from "react";

export default function CareNav({ navLinks, name }) {
  const [activeSection, setActiveSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    <header className={`care-nav ${scrolled ? "scrolled" : ""}`}>
      <div className="care-nav-container">
        <a href="#hero" className="care-logo">
          {name ?? "Dr."}
        </a>
        <nav className="care-nav-links">
          {navLinks.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className={`care-nav-link ${activeSection === n.id ? "active" : ""}`}
            >
              {n.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
