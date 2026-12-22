"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  CLUE_IDS,
  EXHIBITS,
  LEVELS,
  useMuseumStore,
} from "./store";
import {
  startTicking,
  stopTicking,
  startAmbience,
  stopAmbience,
  setMasterVolume,
  playMechanGearBurst,
} from "./audio";
import { AnalogPrintOverlay } from "./Exhibits";
import { experienceIdentity } from "@/lib/experience-portfolio";
import "./styles.css";

const MuseumCanvas = dynamic(() => import("./Scene"), { ssr: false });

function CustomCursor() {
  const hoverCursor = useMuseumStore((s) => s.hoverCursor);
  const mobile = useMuseumStore((s) => s.mobile);
  const ref = useRef(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    if (mobile) return;
    let raf;
    const onMove = (e) => {
      pos.current.tx = e.clientX;
      pos.current.ty = e.clientY;
    };
    const loop = () => {
      pos.current.x += (pos.current.tx - pos.current.x) * 0.22;
      pos.current.y += (pos.current.ty - pos.current.y) * 0.22;
      if (ref.current) {
        ref.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [mobile]);

  if (mobile) return null;

  return (
    <div
      ref={ref}
      className={`molf-cursor${hoverCursor ? " has-label" : ""}`}
    >
      <div className="dot" />
      <div className="label">{hoverCursor}</div>
    </div>
  );
}

function EndingScreen() {
  const endingLine = useMuseumStore((s) => s.endingLine);
  const setEndingLine = useMuseumStore((s) => s.setEndingLine);
  const loop = useMuseumStore((s) => s.loop);

  useEffect(() => {
    const t1 = setTimeout(() => setEndingLine(1), 400);
    const t2 = setTimeout(() => setEndingLine(2), 3200);
    const t3 = setTimeout(() => loop(), 6200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [setEndingLine, loop]);

  return (
    <div className="molf-ending">
      {endingLine >= 1 && endingLine < 2 && (
        <p key="a">YOU HAVE BEEN VISITING THE WRONG TIMELINE.</p>
      )}
      {endingLine >= 2 && <p key="b">TRY AGAIN.</p>}
    </div>
  );
}

export default function MuseumExperience({ portfolio } = {}) {
  const identity = experienceIdentity(portfolio);
  const started = useMuseumStore((s) => s.started);
  const phase = useMuseumStore((s) => s.phase);
  const fade = useMuseumStore((s) => s.fade);
  const titleVisible = useMuseumStore((s) => s.titleVisible);
  const archiveStatusVisible = useMuseumStore((s) => s.archiveStatusVisible);
  const activeExhibit = useMuseumStore((s) => s.activeExhibit);
  const clues = useMuseumStore((s) => s.clues);
  const elevatorUnlocked = useMuseumStore((s) => s.elevatorUnlocked);
  const aiMessage = useMuseumStore((s) => s.aiMessage);
  const begin = useMuseumStore((s) => s.begin);
  const setPhase = useMuseumStore((s) => s.setPhase);
  const setMobile = useMuseumStore((s) => s.setMobile);
  const setFade = useMuseumStore((s) => s.setFade);
  const goToExhibit = useMuseumStore((s) => s.goToExhibit);
  const enterTimeline = useMuseumStore((s) => s.enterTimeline);
  const enterArchive = useMuseumStore((s) => s.enterArchive);
  const activateExhibit = useMuseumStore((s) => s.activateExhibit);
  const setOrbiting = useMuseumStore((s) => s.setOrbiting);
  const setTickVolume = useMuseumStore((s) => s.setTickVolume);
  const [mounted, setMounted] = useState(false);

  const exhibit = EXHIBITS.find((e) => e.id === activeExhibit);
  const clueCount = CLUE_IDS.filter((id) => clues[id]).length;
  const level =
    exhibit != null
      ? LEVELS.find((l) => l.id === exhibit.level)
      : LEVELS[0];

  useEffect(() => {
    setMounted(true);
    const mobile =
      window.matchMedia("(max-width: 768px)").matches ||
      "ontouchstart" in window;
    setMobile(mobile);
  }, [setMobile]);

  // Boot ticking → door
  useEffect(() => {
    if (!started || phase !== "boot") return;
    setFade(1);
    setTickVolume(0.4);
    startTicking(() => useMuseumStore.getState().tickVolume);
    setMasterVolume(0.22);

    const tLight = setTimeout(() => setFade(0.55), 1800);
    const tDoor = setTimeout(() => {
      setTickVolume(0.15);
      setPhase("door");
      setFade(0);
      startAmbience();
    }, 3800);

    return () => {
      clearTimeout(tLight);
      clearTimeout(tDoor);
    };
  }, [started, phase, setFade, setPhase, setTickVolume]);

  useEffect(() => {
    if (phase === "explore" || phase === "exhibit") {
      stopTicking();
      setMasterVolume(0.18);
    }
    if (phase === "archive00") {
      stopAmbience();
      setMasterVolume(0.08);
    }
    if (phase === "ending" || phase === "boot") {
      stopAmbience();
    }
  }, [phase]);

  useEffect(() => {
    return () => {
      stopTicking();
      stopAmbience();
    };
  }, []);

  const exploring =
    phase === "explore" || phase === "exhibit" || phase === "timeline";

  if (!mounted) {
    return (
      <div className="molf-boot-loading">
        <p>PREPARING ARCHIVE</p>
      </div>
    );
  }

  return (
    <div className="molf-experience">
      {(started || phase === "ending") && <MuseumCanvas />}

      <div className="molf-fade" style={{ opacity: fade }} />

      {!started && phase !== "ending" && (
        <div className="molf-enter interactive">
          <button
            type="button"
            onClick={() => {
              begin();
              playMechanGearBurst();
            }}
          >
            {identity.name ? `ENTER ${identity.name.toUpperCase()}` : "ENTER THE MUSEUM"}
          </button>
          <p className="hint">
            {identity.headline ||
              "AUDIO WILL ENABLE · BEST EXPERIENCED WITH HEADPHONES"}
          </p>
        </div>
      )}

      <div className="molf-overlay">
        <div className={`molf-title-block${titleVisible ? " visible" : ""}`}>
          <h1>
            {identity.name || "THE MUSEUM"}
            <span>{identity.name ? "ARCHIVE" : "OF LOST FUTURES"}</span>
          </h1>
        </div>
        <div
          className={`molf-archive-status${archiveStatusVisible ? " visible" : ""}`}
        >
          ARCHIVE STATUS: CLASSIFIED
        </div>
        <div
          className={`molf-tagline${phase === "atrium" && titleVisible ? " visible" : ""}`}
        >
          EVERY FUTURE WAS ONCE AN INVENTION.
        </div>

        <div className={`molf-hud-level${exploring ? " visible" : ""}`}>
          {level?.name} — {level?.label}
        </div>
        <div className={`molf-clue-count${exploring ? " visible" : ""}`}>
          ARCHIVE KEYS {clueCount}/{CLUE_IDS.length}
          {elevatorUnlocked ? " · ELEVATOR UNLOCKED" : ""}
        </div>

        <div
          className={`molf-exhibit-label${
            exhibit && phase === "exhibit" ? " visible" : ""
          }`}
        >
          {exhibit && (
            <>
              <div className="code">EXHIBIT {exhibit.code}</div>
              <div>{exhibit.name}</div>
              <div>
                {exhibit.year} · {exhibit.timeline}
              </div>
            </>
          )}
        </div>

        <div
          className={`molf-actions${
            exhibit && phase === "exhibit" ? " visible" : ""
          }`}
        >
          <button type="button" onClick={() => setOrbiting(true)}>
            ROTATE
          </button>
          <button
            type="button"
            onClick={() => {
              /* inspect = tighter orbit already via camera */
              setOrbiting(true);
            }}
          >
            INSPECT
          </button>
          <button
            type="button"
            onClick={() => {
              if (exhibit) activateExhibit(exhibit.id);
            }}
          >
            ACTIVATE
          </button>
        </div>

        <nav className={`molf-nav${exploring ? " visible" : ""}`}>
          {EXHIBITS.map((e) => (
            <button
              key={e.id}
              type="button"
              className={activeExhibit === e.id ? "active" : ""}
              onClick={() => goToExhibit(e.id)}
            >
              {e.code}
            </button>
          ))}
          <button type="button" onClick={() => enterTimeline()}>
            TIMELINE
          </button>
          <button
            type="button"
            className={elevatorUnlocked ? "" : "locked"}
            onClick={() => enterArchive()}
          >
            ARCHIVE 00
          </button>
        </nav>

        <div className={`molf-ai${aiMessage ? " visible" : ""}`}>
          {aiMessage}
        </div>

        <AnalogPrintOverlay />
      </div>

      {phase === "ending" && <EndingScreen />}

      <CustomCursor />
    </div>
  );
}
