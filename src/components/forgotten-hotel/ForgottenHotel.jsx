"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
} from "@react-three/postprocessing";
import Lenis from "lenis";
import World from "./World";
import CameraDirector, {
  runOpeningSequence,
  runFinaleSequence,
} from "./CameraDirector";
import {
  BootScreen,
  CustomCursor,
  HUD,
  OverlayTitle,
  ReservationDesk,
  fadeBoot,
} from "./UI";
import { useHotelStore } from "./store";
import {
  prefersReducedMotion,
  r3fCanvasProps,
  shouldEnableBloom,
} from "@/lib/r3f-perf";
import { experienceIdentity } from "@/lib/experience-portfolio";
import "./hotel.css";

function PostFX({ reducedMotion }) {
  const mobile = useHotelStore((s) => s.mobile);
  const underwater = useHotelStore((s) => s.underwater);
  const bloom = shouldEnableBloom({ mobile, reducedMotion });
  return (
    <EffectComposer multisampling={0}>
      {bloom ? (
        <Bloom
          intensity={underwater ? 0.28 : 0.4}
          luminanceThreshold={0.88}
          mipmapBlur
        />
      ) : null}
      <Vignette eskil={false} offset={0.22} darkness={mobile ? 0.85 : 0.75} />
    </EffectComposer>
  );
}

function SoundAmbience() {
  const enabled = useHotelStore((s) => s.soundEnabled);
  const location = useHotelStore((s) => s.location);
  const ctxRef = useRef(null);
  const nodesRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      if (nodesRef.current?.gain) {
        nodesRef.current.gain.gain.value = 0;
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") ctx.resume();

    if (!nodesRef.current) {
      const gain = ctx.createGain();
      gain.gain.value = 0.04;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 80;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 12;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      lfo.start();
      nodesRef.current = { gain, osc, lfo };
    } else {
      nodesRef.current.gain.gain.value = 0.04;
    }

    const freqs = {
      lobby: 78,
      ballroom: 110,
      pool: 60,
      basement: 48,
      rooftop: 92,
      kitchen: 70,
      library: 85,
    };
    nodesRef.current.osc.frequency.setTargetAtTime(
      freqs[location] || 80,
      ctx.currentTime,
      0.8
    );

    return () => {};
  }, [enabled, location]);

  useEffect(
    () => () => {
      try {
        nodesRef.current?.osc?.stop();
        nodesRef.current?.lfo?.stop();
        ctxRef.current?.close();
      } catch {
        /* ignore */
      }
    },
    []
  );

  return null;
}

function playDing() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = 880;
    g.gain.value = 0.08;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
    o.stop(ctx.currentTime + 1.3);
    setTimeout(() => ctx.close(), 1500);
  } catch {
    /* ignore */
  }
}

export default function ForgottenHotel({ portfolio } = {}) {
  const identity = experienceIdentity(portfolio);
  const setMobile = useHotelStore((s) => s.setMobile);
  const setPhase = useHotelStore((s) => s.setPhase);
  const setElevatorDoors = useHotelStore((s) => s.setElevatorDoors);
  const setLobbyVariant = useHotelStore((s) => s.setLobbyVariant);
  const setOverlay = useHotelStore((s) => s.setOverlay);
  const hideOverlay = useHotelStore((s) => s.hideOverlay);
  const cycleEra = useHotelStore((s) => s.cycleEra);
  const beginFinale = useHotelStore((s) => s.beginFinale);
  const phase = useHotelStore((s) => s.phase);
  const underwater = useHotelStore((s) => s.underwater);
  const mobile = useHotelStore((s) => s.mobile);
  const started = useRef(false);
  const finaleRan = useRef(false);
  const [showCanvas, setShowCanvas] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const canvasProps = r3fCanvasProps({
    mobile,
    reducedMotion,
    extraGl: { toneMappingExposure: 1.05 },
  });

  useEffect(() => {
    const check = () => {
      setMobile(window.innerWidth < 768);
      setReducedMotion(prefersReducedMotion());
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [setMobile]);

  useEffect(() => {
    const lenis = new Lenis({ smoothWheel: true, syncTouch: true });
    let raf;
    const loop = (t) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    let acc = 0;
    const onWheel = (e) => {
      if (useHotelStore.getState().phase !== "explore") return;
      acc += e.deltaY;
      if (Math.abs(acc) > 160) {
        cycleEra(acc > 0 ? 1 : -1);
        acc = 0;
      }
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      window.removeEventListener("wheel", onWheel);
    };
  }, [cycleEra]);

  useEffect(() => {
    if (phase === "finale" && !finaleRan.current) {
      finaleRan.current = true;
      runFinaleSequence({ setElevatorDoors, setOverlay, setPhase });
    }
  }, [phase, setElevatorDoors, setOverlay, setPhase]);

  const handleEnter = () => {
    if (started.current) return;
    started.current = true;
    setShowCanvas(true);
    fadeBoot();
    playDing();
    const guest = identity.name || "GUEST";
    const projectHint = identity.projects[0]?.title;
    runOpeningSequence({
      setPhase,
      setElevatorDoors,
      setLobbyVariant,
      setOverlay,
      hideOverlay,
      setLocationElevator: () => {
        useHotelStore.setState({ location: "elevator", phase: "opening" });
      },
    });
    if (projectHint) {
      setTimeout(() => {
        setOverlay({
          visible: true,
          mode: "whisper",
          title: projectHint,
          subtitle: `RESERVATION · ${guest}`,
        });
        setTimeout(() => hideOverlay(), 2800);
      }, 4200);
    }
  };

  const handleFinale = () => {
    if (finaleRan.current) return;
    beginFinale();
  };

  return (
    <div className="fh-root">
      <BootScreen
        onEnter={handleEnter}
        title={identity.name ? `${identity.name}'S HOTEL` : undefined}
        subtitle={identity.headline || undefined}
      />
      <div className="fh-canvas">
        {showCanvas ? (
          <Canvas
            shadows={canvasProps.shadows}
            dpr={canvasProps.dpr}
            camera={{ fov: 42, near: 0.1, far: 120, position: [0, 1.55, 1.1] }}
            gl={canvasProps.gl}
          >
            <Suspense fallback={null}>
              <CameraDirector />
              <World />
              <AdaptiveDpr pixelated />
              <PostFX reducedMotion={reducedMotion} />
            </Suspense>
          </Canvas>
        ) : null}
      </div>
      <div className={`fh-underwater${underwater ? " on" : ""}`} />
      <div className="fh-vignette" />
      <div className="fh-grain" />
      <OverlayTitle />
      <HUD onStartFinale={handleFinale} />
      <ReservationDesk />
      <CustomCursor />
      <SoundAmbience />
    </div>
  );
}
