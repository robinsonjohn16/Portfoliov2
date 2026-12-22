"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { MOMENTS, useClockStore } from "./store";
import {
  bell,
  mechanismHit,
  startClockAudio,
  stopClockAudio,
} from "./audio";
import { experienceIdentity } from "@/lib/experience-portfolio";
import "./styles.css";

gsap.registerPlugin(useGSAP);

const ClockScene = dynamic(() => import("./Scene"), { ssr: false });

function formatTime(value) {
  const hours = Math.floor(value) % 24;
  const minutes = Math.floor((value % 1) * 60);
  const seconds = Math.floor((((value % 1) * 60) % 1) * 60);
  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

function CustomCursor() {
  const label = useClockStore((s) => s.cursor);
  const mobile = useClockStore((s) => s.mobile);
  const cursorRef = useRef(null);
  const position = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    if (mobile) return;
    let frame;
    const move = (event) => {
      position.current.targetX = event.clientX;
      position.current.targetY = event.clientY;
    };
    const animate = () => {
      const p = position.current;
      p.x += (p.targetX - p.x) * 0.2;
      p.y += (p.targetY - p.y) * 0.2;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      }
      frame = requestAnimationFrame(animate);
    };
    window.addEventListener("pointermove", move);
    frame = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, [mobile]);

  if (mobile) return null;
  return (
    <div ref={cursorRef} className={`clock-cursor ${label ? "labeled" : ""}`}>
      <span />
      {label && <em>{label}</em>}
    </div>
  );
}

function TimeDial() {
  const time = useClockStore((s) => s.time);
  const setTime = useClockStore((s) => s.setTime);
  const phase = useClockStore((s) => s.phase);
  const setCursor = useClockStore((s) => s.setCursor);
  if (phase === "opening" || phase === "final") return null;

  return (
    <div className="time-dial" aria-label="Set clock time">
      <div className="time-dial-ring" />
      {MOMENTS.map((moment, index) => (
        <button
          key={moment.label}
          type="button"
          className={Math.abs(time - moment.time) < 0.22 ? "active" : ""}
          style={{ "--index": index }}
          aria-label={`Set time to ${String(Math.floor(moment.time)).padStart(2, "0")}:${moment.time % 1 ? "33" : "00"} — ${moment.label}`}
          onClick={() => {
            mechanismHit();
            setTime(moment.time);
          }}
          onPointerEnter={() => setCursor("SET TIME")}
          onPointerLeave={() => setCursor("")}
        >
          {moment.time === 3.55 ? "03:33" : `${String(moment.time).padStart(2, "0")}:00`}
        </button>
      ))}
      <div className="dial-crown" />
    </div>
  );
}

function MachineControls() {
  const phase = useClockStore((s) => s.phase);
  const frozen = useClockStore((s) => s.frozen);
  const direction = useClockStore((s) => s.timeDirection);
  const sound = useClockStore((s) => s.sound);
  const toggleFrozen = useClockStore((s) => s.toggleFrozen);
  const setDirection = useClockStore((s) => s.setDirection);
  const toggleSound = useClockStore((s) => s.toggleSound);
  const setCursor = useClockStore((s) => s.setCursor);
  if (phase === "opening" || phase === "final") return null;

  return (
    <div className="machine-controls">
      <button
        type="button"
        className={`lever ${frozen ? "engaged" : ""}`}
        onClick={() => {
          mechanismHit();
          toggleFrozen();
        }}
        onPointerEnter={() => setCursor("PULL")}
        onPointerLeave={() => setCursor("")}
        aria-pressed={frozen}
      >
        <span className="lever-stem" />
        <span>{frozen ? "RELEASE TIME" : "FREEZE TIME"}</span>
      </button>
      <button
        type="button"
        className={`lever ${direction < 0 ? "engaged" : ""}`}
        onClick={() => {
          mechanismHit();
          setDirection(direction * -1);
        }}
        onPointerEnter={() => setCursor("PULL")}
        onPointerLeave={() => setCursor("")}
        aria-pressed={direction < 0}
      >
        <span className="lever-stem" />
        <span>{direction < 0 ? "FORWARD" : "REVERSE"}</span>
      </button>
      <button
        type="button"
        className="sound-crown"
        onClick={toggleSound}
        aria-label={sound ? "Mute sound" : "Enable sound"}
      >
        <i />
        {sound ? "SOUND ON" : "SOUND OFF"}
      </button>
    </div>
  );
}

function FinalSequence() {
  const phase = useClockStore((s) => s.phase);
  if (phase !== "final") return null;
  return (
    <div className="final-sequence">
      <div className="final-watch" aria-hidden="true">
        <span />
        <i />
      </div>
      <p className="final-line first">TIME IS NOT PASSING.</p>
      <p className="final-line second">THE MACHINE IS MOVING.</p>
      <h2>THE CLOCKMAKER&apos;S PARADOX</h2>
    </div>
  );
}

export default function ClockmakersParadox({ portfolio } = {}) {
  const identity = experienceIdentity(portfolio);
  const root = useRef(null);
  const phase = useClockStore((s) => s.phase);
  const time = useClockStore((s) => s.time);
  const frozen = useClockStore((s) => s.frozen);
  const direction = useClockStore((s) => s.timeDirection);
  const sound = useClockStore((s) => s.sound);
  const moment = useClockStore((s) => s.activeMoment);
  const setTime = useClockStore((s) => s.setTime);
  const setPhase = useClockStore((s) => s.setPhase);
  const setReveal = useClockStore((s) => s.setReveal);
  const setMobile = useClockStore((s) => s.setMobile);
  const setCursor = useClockStore((s) => s.setCursor);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 760px), (pointer: coarse)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [setMobile]);

  useEffect(() => {
    if (sound) {
      startClockAudio();
      bell();
    } else {
      stopClockAudio();
    }
    return stopClockAudio;
  }, [sound]);

  useEffect(() => {
    if (phase !== "machine" || frozen) return;
    let frame;
    let previous = performance.now();
    const run = (now) => {
      const delta = Math.min(50, now - previous);
      previous = now;
      setTime(useClockStore.getState().time + delta * 0.000012 * direction);
      frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [phase, frozen, direction, setTime]);

  useGSAP(
    () => {
      if (phase !== "opening") return;
      const proxy = { reveal: 0 };
      const timeline = gsap.timeline({
        defaults: { ease: "power3.inOut" },
        onComplete: () => setPhase("machine"),
      });
      timeline
        .set(".opening-black", { autoAlpha: 1 })
        .to(".tick-mark.one", { autoAlpha: 1, duration: 0.06 }, 0.9)
        .to(".tick-mark.one", { autoAlpha: 0, duration: 0.2 }, 1.05)
        .to(".tick-mark.two", { autoAlpha: 1, duration: 0.06 }, 2.05)
        .to(".tick-mark.two", { autoAlpha: 0, duration: 0.2 }, 2.2)
        .to(".opening-black", { autoAlpha: 0, duration: 2.2 }, 2.8)
        .to(proxy, {
          reveal: 1,
          duration: 5.5,
          onUpdate: () => setReveal(proxy.reveal),
        }, 2.7)
        .fromTo(".opening-title", { autoAlpha: 0, letterSpacing: "0.75em" }, { autoAlpha: 1, letterSpacing: "0.28em", duration: 2.5 }, 6.5)
        .fromTo(".opening-time", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.3 }, 7.4)
        .to(".opening-title, .opening-time", { autoAlpha: 0, duration: 1.1 }, 10.2);
      return () => timeline.kill();
    },
    { scope: root, dependencies: [phase], revertOnUpdate: true }
  );

  useGSAP(
    () => {
      if (phase !== "final") return;
      const timeline = gsap.timeline();
      timeline
        .fromTo(".final-sequence", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.8 })
        .fromTo(".final-watch", { scale: 0.05, rotation: -80 }, { scale: 1, rotation: 0, duration: 4, ease: "power3.out" }, 0.4)
        .to(".final-line.first", { autoAlpha: 1, duration: 1.2 }, 4)
        .to(".final-line.first", { autoAlpha: 0, duration: 0.8 }, 6.4)
        .to(".final-line.second", { autoAlpha: 1, duration: 1.2 }, 7.2)
        .to(".final-line.second", { autoAlpha: 0, duration: 0.8 }, 9.6)
        .to(".final-sequence h2", { autoAlpha: 1, duration: 2 }, 10.5);
      return () => timeline.kill();
    },
    { scope: root, dependencies: [phase], revertOnUpdate: true }
  );

  return (
    <main ref={root} className={`clock-experience phase-${phase}`}>
      {phase !== "final" && <ClockScene />}
      <div className="clock-grain" />
      <div className="clock-vignette" />

      {phase === "opening" && (
        <>
          <div className="opening-black">
            <span className="tick-mark one">TICK.</span>
            <span className="tick-mark two">TICK.</span>
          </div>
          <div className="opening-copy">
            <h1 className="opening-title">
              {identity.name
                ? `${identity.name.toUpperCase()}'S PARADOX`
                : "THE CLOCKMAKER'S PARADOX"}
            </h1>
            <p className="opening-time">
              {identity.headline
                ? identity.headline
                : `TIME: ${formatTime(time)}`}
            </p>
          </div>
        </>
      )}

      {phase === "machine" && (
        <section className={`moment-caption ${moment ? "visible" : ""}`} aria-live="polite">
          <p>{formatTime(time)}</p>
          <h2>{moment?.label}</h2>
          {moment?.mode === "paradox" && (
            <>
              <span>THE TOWER DOES NOT MEASURE TIME.</span>
              <button
                type="button"
                onClick={() => {
                  bell();
                  setCursor("");
                  setPhase("final");
                }}
                onPointerEnter={() => setCursor("OPEN")}
                onPointerLeave={() => setCursor("")}
              >
                <i />
                OPEN THE WATCH
              </button>
            </>
          )}
        </section>
      )}

      {phase === "machine" && !moment && (
        <p className="instruction">DRAG THE GREAT HAND · TIME IS THE KEY</p>
      )}

      <TimeDial />
      <MachineControls />
      <FinalSequence />
      <CustomCursor />
    </main>
  );
}
