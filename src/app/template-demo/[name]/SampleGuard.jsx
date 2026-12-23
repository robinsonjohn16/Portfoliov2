"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const BAR = { position: "fixed", left: "50%", transform: "translateX(-50%)", zIndex: 80, display: "flex", padding: 4, borderRadius: 999, background: "#111", color: "#fff", font: "600 15px/1 system-ui, sans-serif", whiteSpace: "nowrap", boxShadow: "0 4px 18px rgba(0,0,0,.35)" };
const LINK = { display: "inline-flex", alignItems: "center", minHeight: 44, padding: "0 1.1rem", borderRadius: 999, color: "inherit", textDecoration: "none" };

/** Sample pages show invented people: the form sends nothing, and a small bar leads back to the app.
 * `lift` keeps that bar clear of a template that pins its own menu to the bottom. */
export default function SampleGuard({ children, name, lift = false }) {
  const [note, setNote] = useState(false);
  const [past, setPast] = useState(false);
  // The opening screen is what people came to see, so the bar waits for the first scroll.
  useEffect(() => {
    // Inside the demo page the bar around the sample already has these links.
    if (window.self !== window.top) return;
    const look = () => setPast(window.scrollY > 240);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);
  const stop = (e) => {
    // Every sample field is required. While one is empty, the form shows its own message and sends nothing.
    if ([...e.target.querySelectorAll("input,textarea")].some((el) => !el.value)) return;
    e.preventDefault();
    e.stopPropagation();
    setNote(true);
  };
  return (
    <div onSubmitCapture={stop}>
      {children}
      <nav aria-label="Template" style={{ ...BAR, bottom: lift ? 64 : 12, visibility: past ? "visible" : "hidden" }}>
        <Link href={`/demo?t=${name}`} style={LINK}>All templates</Link>
        <Link href={`/builder?template=${name}`} style={{ ...LINK, background: "#fff", color: "#111" }}>Use this template</Link>
      </nav>
      <div role="status" aria-live="polite">
        {note ? (
          <p style={{ position: "fixed", inset: "auto 1rem 76px", zIndex: 95, margin: "0 auto", maxWidth: "26rem", padding: "1rem 1.2rem", background: "#111", color: "#fff", font: "500 1rem/1.4 system-ui, sans-serif", display: "flex", gap: "1rem", alignItems: "center", justifyContent: "space-between" }}>
            This is a sample page, so the message was not sent.
            <button type="button" onClick={() => setNote(false)} style={{ minHeight: 44, padding: "0 .6rem", color: "inherit", background: "none", border: 0, font: "inherit", textDecoration: "underline", cursor: "pointer" }}>Close</button>
          </p>
        ) : null}
      </div>
    </div>
  );
}
