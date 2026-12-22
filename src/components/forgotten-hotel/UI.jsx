"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ERAS, KEYS, WEATHERS, useHotelStore } from "./store";

const LOCATION_LABELS = Object.fromEntries([
  ["lobby", "Grand Lobby"],
  ["reception", "Reception"],
  ["keys", "Key Cabinet"],
  ...KEYS.map((k) => [k.id, k.label]),
  ["dining", "Dining Room"],
  ["kitchen", "Kitchen"],
  ["pool", "Indoor Pool"],
  ["hallway", "Endless Hall"],
  ["mirror", "Mirror Room"],
  ["library", "Library"],
  ["finale", "Checkout"],
]);

export function BootScreen({ onEnter, title, subtitle }) {
  return (
    <div className="fh-boot" id="fh-boot">
      <div className="fh-boot-inner">
        <h1>{title || "THE FORGOTTEN HOTEL"}</h1>
        <p>{subtitle || "Check in. Time stops."}</p>
        <button type="button" className="fh-enter" onClick={onEnter}>
          Step Into The Elevator
        </button>
      </div>
    </div>
  );
}

export function CustomCursor() {
  const ref = useRef(null);
  const cursor = useHotelStore((s) => s.cursor);
  const mobile = useHotelStore((s) => s.mobile);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    if (mobile) return;
    const move = (e) => {
      pos.current.tx = e.clientX;
      pos.current.ty = e.clientY;
    };
    window.addEventListener("pointermove", move);
    let raf;
    const loop = () => {
      pos.current.x += (pos.current.tx - pos.current.x) * 0.22;
      pos.current.y += (pos.current.ty - pos.current.y) * 0.22;
      if (ref.current) {
        ref.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, [mobile]);

  if (mobile) return null;

  return (
    <div
      ref={ref}
      className={`fh-cursor${cursor.active && cursor.label ? " active" : ""}`}
    >
      <div className="fh-cursor-ring" />
      <span className="fh-cursor-label">{cursor.label}</span>
    </div>
  );
}

export function OverlayTitle() {
  const overlay = useHotelStore((s) => s.overlay);
  return (
    <div
      className={`fh-overlay-title ${overlay.mode}${overlay.visible ? " visible" : ""}`}
    >
      <div>
        <h1>{overlay.title}</h1>
        {overlay.subtitle ? <p>{overlay.subtitle}</p> : null}
      </div>
    </div>
  );
}

export function HUD({ onStartFinale }) {
  const phase = useHotelStore((s) => s.phase);
  const location = useHotelStore((s) => s.location);
  const eraIndex = useHotelStore((s) => s.eraIndex);
  const cycleEra = useHotelStore((s) => s.cycleEra);
  const weather = useHotelStore((s) => s.weather);
  const setWeather = useHotelStore((s) => s.setWeather);
  const architectural = useHotelStore((s) => s.architectural);
  const toggleArchitectural = useHotelStore((s) => s.toggleArchitectural);
  const soundEnabled = useHotelStore((s) => s.soundEnabled);
  const toggleSound = useHotelStore((s) => s.toggleSound);
  const historyNote = useHotelStore((s) => s.historyNote);
  const setHistoryNote = useHotelStore((s) => s.setHistoryNote);
  const goTo = useHotelStore((s) => s.goTo);
  const visible = phase === "explore" || phase === "finale";

  return (
    <div className="fh-hud">
      <div className={`fh-brand-mark${visible ? " visible" : ""}`}>
        Forgotten Hotel
      </div>
      <div className={`fh-era${visible ? " visible" : ""}`}>
        <div className="fh-era-year">{ERAS[eraIndex]}</div>
        <div className="fh-era-hint">Scroll or use Time</div>
      </div>
      <div className={`fh-controls${visible ? " visible" : ""}`}>
        <button type="button" className="fh-btn" onClick={() => cycleEra(1)}>
          Time
        </button>
        <button
          type="button"
          className="fh-btn"
          onClick={() => {
            const i = (WEATHERS.indexOf(weather) + 1) % WEATHERS.length;
            setWeather(WEATHERS[i]);
          }}
        >
          Weather
        </button>
        <button type="button" className="fh-btn" onClick={toggleArchitectural}>
          {architectural ? "Rebuild" : "Structure"}
        </button>
        <button type="button" className="fh-btn" onClick={() => goTo("keys")}>
          Keys
        </button>
        <button type="button" className="fh-btn" onClick={toggleSound}>
          {soundEnabled ? "Mute" : "Sound"}
        </button>
        {location === "penthouse" || location === "lobby" ? (
          <button type="button" className="fh-btn" onClick={onStartFinale}>
            Checkout
          </button>
        ) : null}
      </div>
      <div className={`fh-location${visible ? " visible" : ""}`}>
        <span>You are in</span>
        <strong>{LOCATION_LABELS[location] || location}</strong>
      </div>
      <div className={`fh-note${historyNote ? " visible" : ""}`}>
        {historyNote ? (
          <>
            <h3>{historyNote.title}</h3>
            <p>{historyNote.body}</p>
            <button
              type="button"
              className="fh-btn"
              style={{ marginTop: 14 }}
              onClick={() => setHistoryNote(null)}
            >
              Close
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

export function ReservationDesk() {
  const open = useHotelStore((s) => s.reservationOpen);
  const setReservationOpen = useHotelStore((s) => s.setReservationOpen);
  const [done, setDone] = useState(false);

  if (!open) return null;

  return (
    <div className="fh-reserve open">
      <div className="fh-reserve-card">
        <h2>RESERVATION</h2>
        <div className="tag">The Forgotten Hotel</div>
        {done ? (
          <p style={{ textAlign: "center", letterSpacing: "0.12em" }}>
            Confirmed. Your room has always been waiting.
          </p>
        ) : (
          <>
            <div className="fh-field">
              <label>Check In</label>
              <input type="date" defaultValue="1924-10-31" />
            </div>
            <div className="fh-field">
              <label>Check Out</label>
              <input type="date" defaultValue="2090-01-01" />
            </div>
            <div className="fh-field">
              <label>Guests</label>
              <input type="number" min={1} defaultValue={2} />
            </div>
            <div className="fh-field">
              <label>Room</label>
              <select defaultValue="room407">
                {KEYS.slice(0, 9).map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
        <div className="fh-reserve-actions">
          <button
            type="button"
            className="fh-btn"
            onClick={() => {
              setDone(false);
              setReservationOpen(false);
            }}
          >
            Leave
          </button>
          {!done ? (
            <button
              type="button"
              className="fh-btn primary"
              onClick={() => setDone(true)}
            >
              Reserve Room
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function fadeBoot() {
  const el = document.getElementById("fh-boot");
  if (!el) return;
  el.classList.add("fade");
  gsap.delayedCall(1.2, () => {
    el.style.display = "none";
  });
}
