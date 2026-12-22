"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { BIOMES, CARRIAGES, useTrainStore } from "./store";

export function BootScreen({ onEnter, title, subtitle }) {
  return (
    <div className="tlt-boot" id="tlt-boot">
      <div className="tlt-boot-inner">
        <h1>{title || "THE LAST TRAIN"}</h1>
        <p>
          {subtitle || (
            <>
              Every journey has a destination.
              <br />
              This one doesn&apos;t.
            </>
          )}
        </p>
        <button type="button" className="tlt-enter" onClick={onEnter}>
          Board the Train
        </button>
      </div>
      <div className="tlt-boot-hint">Headphones recommended · Scroll to travel</div>
    </div>
  );
}

export function fadeBoot() {
  const el = document.getElementById("tlt-boot");
  if (!el) return;
  gsap.to(el, {
    opacity: 0,
    duration: 1.4,
    ease: "power2.inOut",
    onComplete: () => {
      el.style.display = "none";
    },
  });
}

export function CustomCursor() {
  const ref = useRef(null);
  const cursor = useTrainStore((s) => s.cursor);
  const mobile = useTrainStore((s) => s.mobile);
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
      className={`tlt-cursor${cursor.active && cursor.label ? " active" : ""}`}
    >
      <div className="tlt-cursor-ring" />
      <span className="tlt-cursor-label">{cursor.label}</span>
    </div>
  );
}

export function OverlayTitle() {
  const overlay = useTrainStore((s) => s.overlay);
  return (
    <div
      className={`tlt-overlay ${overlay.mode}${overlay.visible ? " visible" : ""}`}
    >
      <div>
        <h1>{overlay.title}</h1>
        {overlay.subtitle ? <p>{overlay.subtitle}</p> : null}
      </div>
    </div>
  );
}

export function HUD() {
  const phase = useTrainStore((s) => s.phase);
  const location = useTrainStore((s) => s.location);
  const biomeIndex = useTrainStore((s) => s.biomeIndex);
  const speed = useTrainStore((s) => s.speed);
  const goTo = useTrainStore((s) => s.goTo);
  const door08Unlocked = useTrainStore((s) => s.door08Unlocked);
  const ticketClaimed = useTrainStore((s) => s.ticketClaimed);
  const inspectNote = useTrainStore((s) => s.inspectNote);
  const setInspectNote = useTrainStore((s) => s.setInspectNote);
  const soundEnabled = useTrainStore((s) => s.soundEnabled);
  const toggleSound = useTrainStore((s) => s.toggleSound);

  const visible =
    phase === "journey" ||
    phase === "boarding" ||
    phase === "conductor" ||
    phase === "unknown";

  const biome = BIOMES[biomeIndex];

  return (
    <div className="tlt-hud">
      <div className={`tlt-brand${visible ? " visible" : ""}`}>THE LAST TRAIN</div>
      <div className={`tlt-biome${visible ? " visible" : ""}`}>
        <strong>{biome?.label}</strong>
        <span>Outside the glass</span>
      </div>
      <div className={`tlt-speed${visible ? " visible" : ""}`}>
        <label>Velocity</label>
        <div className="tlt-speed-bar">
          <i style={{ width: `${Math.round(speed * 100)}%` }} />
        </div>
      </div>
      <div className={`tlt-hint${visible ? " visible" : ""}`}>
        Scroll to travel · Doors between carriages · Clock in Cabin 01
      </div>
      <div className={`tlt-cars${visible ? " visible" : ""}`}>
        {CARRIAGES.map((c) => {
          if (c.secret && !door08Unlocked) {
            return (
              <button key={c.id} type="button" className="secret" disabled>
                — —
              </button>
            );
          }
          return (
            <button
              key={c.id}
              type="button"
              className={`${location === c.id ? "active" : ""}${
                c.secret ? " secret unlocked" : ""
              }`}
              onClick={() => goTo(c.id)}
            >
              {c.num} — {c.label}
            </button>
          );
        })}
        <button type="button" onClick={toggleSound}>
          {soundEnabled ? "SOUND · ON" : "SOUND · OFF"}
        </button>
        {ticketClaimed && (
          <button
            type="button"
            onClick={() =>
              useTrainStore.setState({
                inspectNote: {
                  title: "YOUR TICKET",
                  body: "DESTINATION: HOME · DATE: UNKNOWN",
                },
              })
            }
          >
            TICKET
          </button>
        )}
      </div>
      <div
        className={`tlt-note${inspectNote ? " visible" : ""}`}
        onClick={() => setInspectNote(null)}
        onKeyDown={() => {}}
        role="presentation"
      >
        {inspectNote ? (
          <>
            <h3>{inspectNote.title}</h3>
            <p>{inspectNote.body}</p>
          </>
        ) : null}
      </div>
    </div>
  );
}

export function TicketModal() {
  // ticket shown via inspect note / conductor overlay — optional dedicated modal unused
  return null;
}

export function BookModal() {
  const bookOpen = useTrainStore((s) => s.bookOpen);
  const setBookOpen = useTrainStore((s) => s.setBookOpen);
  if (!bookOpen) return null;
  return (
    <div className="tlt-book visible">
      <div className="tlt-book-pages">
        <h3>THE LEDGER OF THE LINE</h3>
        <p>
          Service began in 1904. The locomotive has never been retired. Schedules
          list no terminus — only departures.
        </p>
        <p>
          Something is wrong with the arithmetic. One hundred twenty years of
          tickets. Zero arrivals recorded. Passengers remember boarding. Few
          remember leaving.
        </p>
        <button type="button" onClick={() => setBookOpen(false)}>
          Close the book
        </button>
      </div>
    </div>
  );
}

export function MapModal() {
  const mapOpen = useTrainStore((s) => s.mapOpen);
  const setMapOpen = useTrainStore((s) => s.setMapOpen);
  const journey = useTrainStore((s) => s.journey);
  const biomeIndex = useTrainStore((s) => s.biomeIndex);
  const biome = BIOMES[biomeIndex];
  if (!mapOpen) return null;

  return (
    <div className="tlt-book visible">
      <div className="tlt-book-pages">
        <h3>ROUTE MAP — IMPOSSIBLE</h3>
        <p>
          The line crosses countries that do not touch, oceans without harbors,
          then climbs until the paper ends at the moon.
        </p>
        <p>
          Present position: {biome?.label}. Progress{" "}
          {Math.round(journey * 100)}%. The ink moves while you watch.
        </p>
        <button type="button" onClick={() => setMapOpen(false)}>
          Fold the map
        </button>
      </div>
    </div>
  );
}
