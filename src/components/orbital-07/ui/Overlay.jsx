"use client";

import { useEffect, useRef, useState } from "react";
import { CREW_LOGS, DESTINATIONS, useOrbitalStore } from "../store";
import { stationAudio } from "../audio";

export function CustomCursor() {
  const hoverLabel = useOrbitalStore((s) => s.hoverLabel);
  const ref = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const smooth = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
    };
    window.addEventListener("pointermove", onMove);
    let raf;
    const loop = () => {
      smooth.current.x += (pos.current.x - smooth.current.x) * 0.28;
      smooth.current.y += (pos.current.y - smooth.current.y) * 0.28;
      if (ref.current) {
        ref.current.style.transform = `translate3d(${smooth.current.x}px, ${smooth.current.y}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={`orbital-cursor${hoverLabel ? " is-hot" : ""}`}>
      <span className="orbital-cursor__label">{hoverLabel}</span>
    </div>
  );
}

export function BootScreen({ onBegin, title, hint }) {
  return (
    <div className="orbital-boot">
      {title ? <p className="orbital-boot__title">{title}</p> : null}
      <button type="button" onClick={onBegin}>
        Enter Station
      </button>
      <p className="orbital-boot__hint">
        {hint || "Headphones recommended · Audio unlocks on enter"}
      </p>
    </div>
  );
}

export function RadioSequence() {
  const chapter = useOrbitalStore((s) => s.chapter);
  const [line, setLine] = useState("");
  const [staticOn, setStaticOn] = useState(false);

  useEffect(() => {
    if (chapter !== "intro") return;
    let cancelled = false;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      setStaticOn(true);
      await sleep(900);
      if (cancelled) return;
      setLine("Orbital station seven...");
      await sleep(1800);
      if (cancelled) return;
      setLine("");
      await sleep(700);
      if (cancelled) return;
      setLine("...do you copy?");
      await sleep(2200);
      if (cancelled) return;
      setLine("");
      setStaticOn(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [chapter]);

  if (chapter !== "intro") return null;
  return (
    <div className="orbital-radio">
      <div className="orbital-radio__line">{line}</div>
      {staticOn && <div className="orbital-radio__static">████ ░░▓▓░░ ████ STATIC</div>}
    </div>
  );
}

export function TitleCard() {
  const titleVisible = useOrbitalStore((s) => s.titleVisible);
  return (
    <div className={`orbital-title-block${titleVisible ? " is-visible" : ""}`}>
      <h1>ORBITAL // 07</h1>
      <p>STATUS: ABANDONED</p>
    </div>
  );
}

export function StationMap() {
  const mapOpen = useOrbitalStore((s) => s.mapOpen);
  const goTo = useOrbitalStore((s) => s.goTo);
  const setMapOpen = useOrbitalStore((s) => s.setMapOpen);

  return (
    <div className={`orbital-panel${mapOpen ? " is-open" : ""}`}>
      <div className="orbital-panel__eyebrow">STATION MAP · SECURE</div>
      <h2>SELECT DESTINATION</h2>
      <div className="orbital-dest">
        {DESTINATIONS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              stationAudio.beep();
              stationAudio.door();
              setMapOpen(false);
              goTo(d.id);
            }}
          >
            <span>{d.label}</span>
            <span>{d.deck}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            stationAudio.beep();
            setMapOpen(false);
            goTo("command");
          }}
        >
          <span>CONTINUE PATH</span>
          <span>AUTO</span>
        </button>
      </div>
    </div>
  );
}

export function CrewLogOverlay() {
  const logOpen = useOrbitalStore((s) => s.logOpen);
  const log = CREW_LOGS.find((l) => l.id === logOpen) || (logOpen ? CREW_LOGS[0] : null);
  if (!log) return null;
  return (
    <div className={`orbital-log${logOpen ? " is-open" : ""}`}>
      <div className="orbital-log__id">LOG {log.id}</div>
      <div className="orbital-log__text">&ldquo;{log.text}&rdquo;</div>
    </div>
  );
}

export function AiLines() {
  const chapter = useOrbitalStore((s) => s.chapter);
  const [text, setText] = useState("");

  useEffect(() => {
    let cancelled = false;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      if (chapter === "archive") {
        setText("Welcome back.");
        await sleep(2200);
        if (cancelled) return;
        setText("You have never been here before.");
        await sleep(2400);
        if (cancelled) return;
        setText("I will show you what remains.");
      } else if (chapter === "final") {
        setText("You were not sent here to investigate the station.");
        await sleep(2800);
        if (cancelled) return;
        setText("You were sent here to find this.");
      } else {
        setText("");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chapter]);

  if (!text) return null;
  return (
    <div className="orbital-ai">
      <p>{text}</p>
    </div>
  );
}

export function SignalHUD() {
  const chapter = useOrbitalStore((s) => s.chapter);
  if (chapter !== "signal") return null;
  return (
    <div className="orbital-signal">
      <div className="orbital-signal__box">
        <h2>SIGNAL DETECTED</h2>
        <p>DISTANCE: UNKNOWN</p>
      </div>
    </div>
  );
}

export function EndingScreen() {
  const chapter = useOrbitalStore((s) => s.chapter);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (chapter !== "ending") return;
    const t1 = setTimeout(() => setStep(1), 1200);
    const t2 = setTimeout(() => setStep(2), 3200);
    const t3 = setTimeout(() => setStep(3), 5200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [chapter]);

  if (chapter !== "ending") return null;
  return (
    <div className="orbital-ending">
      <div>
        {step >= 1 && <p>TRANSMISSION COMPLETE.</p>}
        {step >= 2 && <p>ORBITAL // 07</p>}
        {step >= 3 && <p style={{ color: "#8a93a1" }}>AWAITING NEXT EXPLORER.</p>}
      </div>
    </div>
  );
}

export function AdvancePrompt({ onAdvance }) {
  const chapter = useOrbitalStore((s) => s.chapter);
  const mapOpen = useOrbitalStore((s) => s.mapOpen);
  if (
    ["boot", "intro", "map", "ending", "signal"].includes(chapter) ||
    mapOpen
  ) {
    if (chapter !== "signal") return null;
  }
  const label =
    chapter === "hangar"
      ? "Board the craft — or continue"
      : chapter === "signal"
        ? "Investigate"
        : chapter === "final"
          ? "Activate"
          : "Continue";

  return (
    <div className="orbital-prompt">
      <button type="button" onClick={onAdvance}>
        {label} →
      </button>
    </div>
  );
}

export function HudChrome() {
  const chapter = useOrbitalStore((s) => s.chapter);
  if (chapter === "boot" || chapter === "ending") return null;
  return (
    <div className="orbital-hud">
      <div className="orbital-hud__corner orbital-hud__corner--tl">ORBITAL // 07</div>
      <div className="orbital-hud__corner orbital-hud__corner--tr">
        SECTOR 7
        <br />
        LIFE SUPPORT: CRITICAL
      </div>
      <div className="orbital-hud__corner orbital-hud__corner--bl">{chapter.toUpperCase()}</div>
      <div className="orbital-hud__corner orbital-hud__corner--br">EXT COMMS: OFFLINE</div>
    </div>
  );
}
