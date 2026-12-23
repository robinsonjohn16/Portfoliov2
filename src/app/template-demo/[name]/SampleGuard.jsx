"use client";

import { useState } from "react";

/** Sample pages show invented people, so their contact form explains itself and sends nothing. */
export default function SampleGuard({ children }) {
  const [note, setNote] = useState(false);
  const stop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setNote(true);
  };
  return (
    <div onSubmitCapture={stop}>
      {children}
      <div role="status" aria-live="polite">
        {note ? (
          <p style={{ position: "fixed", inset: "auto 1rem 1rem", zIndex: 95, margin: "0 auto", maxWidth: "26rem", padding: "1rem 1.2rem", background: "#111", color: "#fff", font: "500 1rem/1.4 system-ui, sans-serif", display: "flex", gap: "1rem", alignItems: "center", justifyContent: "space-between" }}>
            This is a sample page, so the message was not sent.
            <button type="button" onClick={() => setNote(false)} style={{ minHeight: 44, padding: "0 .6rem", color: "inherit", background: "none", border: 0, font: "inherit", textDecoration: "underline", cursor: "pointer" }}>Close</button>
          </p>
        ) : null}
      </div>
    </div>
  );
}
