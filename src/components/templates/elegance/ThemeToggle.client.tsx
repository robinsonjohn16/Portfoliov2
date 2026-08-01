"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "eg-theme";

interface EleganceThemeToggleProps {
  defaultDark?: boolean;
}

function readStored(): "dark" | "light" | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

export default function EleganceThemeToggle({ defaultDark = false }: EleganceThemeToggleProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [isDark, setIsDark] = useState(defaultDark);

  useEffect(() => {
    const stored = readStored();
    let next = stored === "dark";

    if (stored === null) {
      if (defaultDark) {
        next = true;
      } else {
        try {
          next = window.matchMedia("(prefers-color-scheme: dark)").matches;
        } catch {
          next = false;
        }
      }
    }

    setIsDark(next);
  }, [defaultDark]);

  useEffect(() => {
    const root = ref.current?.closest(".eg-root");
    if (root) root.setAttribute("data-theme", isDark ? "dark" : "light");
  }, [isDark]);

  const handleClick = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
      } catch {
        /* localStorage unavailable (private mode) */
      }
      return next;
    });
  };

  return (
    <button
      ref={ref}
      type="button"
      className="eg-theme-toggle"
      aria-label="Toggle dark mode"
      aria-pressed={isDark}
      onClick={handleClick}
    >
      <svg
        className="eg-icon-sun"
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="M4.9 4.9l1.4 1.4" />
        <path d="M17.7 17.7l1.4 1.4" />
        <path d="M19.1 4.9l-1.4 1.4" />
        <path d="M6.3 17.7l-1.4 1.4" />
      </svg>

      <svg
        className="eg-icon-moon"
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    </button>
  );
}
