'use client';

import { useEffect } from "react";

const ENDPOINT = "/api/analytics/collect";
const EXPLICIT_EVENTS = new Set([
  "contact_click",
  "resume_download",
  "project_click",
  "service_click",
]);

function inferEvent(anchor) {
  const explicit = anchor.dataset.analyticsEvent;
  if (EXPLICIT_EVENTS.has(explicit)) return explicit;

  const href = (anchor.getAttribute("href") || "").trim().toLowerCase();
  if (href.startsWith("mailto:") || href.startsWith("tel:")) return "contact_click";
  if (anchor.hasAttribute("download") || /resume|curriculum|\.pdf(?:$|[?#])/.test(href)) {
    return "resume_download";
  }

  const section = anchor.closest("[id], [data-section]");
  const sectionName = (
    section?.getAttribute("data-section") ||
    section?.id ||
    ""
  ).toLowerCase();
  if (sectionName.includes("project") || sectionName.includes("work")) return "project_click";
  if (sectionName.includes("service")) return "service_click";
  return "";
}

function send(payload) {
  const body = JSON.stringify(payload);
  if (navigator.sendBeacon) {
    navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" }));
    return;
  }
  fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

/**
 * One analytics listener for every portfolio template.
 * Templates may add `data-analytics-event` to links; common actions are inferred.
 */
export default function PortfolioAnalytics({ portfolioId }) {
  useEffect(() => {
    if (!portfolioId) return undefined;
    const recent = new Map();

    const track = (event, label = "") => {
      const key = `${event}:${label}`;
      const now = Date.now();
      if (now - (recent.get(key) || 0) < 1000) return;
      recent.set(key, now);
      send({
        portfolioId,
        event,
        label: String(label || "").trim().slice(0, 120),
        path: window.location.pathname || "/",
      });
    };

    const onClick = (e) => {
      const anchor = e.target.closest?.("a,button[data-analytics-event]");
      if (!anchor) return;
      const event =
        anchor.dataset.analyticsEvent ||
        (anchor.tagName === "A" ? inferEvent(anchor) : "");
      if (!EXPLICIT_EVENTS.has(event)) return;
      const label =
        anchor.dataset.analyticsLabel ||
        anchor.getAttribute("aria-label") ||
        anchor.textContent ||
        anchor.getAttribute("href") ||
        "";
      track(event, label);
    };

    const onCustomEvent = (e) => {
      if (e.detail?.event === "form_submit") {
        track("form_submit", e.detail?.label || "Contact form");
      }
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("portfolio:analytics", onCustomEvent);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("portfolio:analytics", onCustomEvent);
    };
  }, [portfolioId]);

  return null;
}
