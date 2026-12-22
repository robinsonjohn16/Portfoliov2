"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
} from "@react-three/postprocessing";
import Lenis from "lenis";
import World from "./World";
import CameraDirector, { runOpeningSequence } from "./CameraDirector";
import {
  BootScreen,
  BookModal,
  CustomCursor,
  fadeBoot,
  HUD,
  MapModal,
  OverlayTitle,
} from "./UI";
import { BIOMES, useTrainStore } from "./store";
import { trainAudio } from "./audio";
import {
  prefersReducedMotion,
  r3fCanvasProps,
  shouldEnableBloom,
} from "@/lib/r3f-perf";
import { experienceIdentity } from "@/lib/experience-portfolio";
import "./train.css";

function PostFX({ reducedMotion }) {
  const mobile = useTrainStore((s) => s.mobile);
  const speed = useTrainStore((s) => s.speed);
  const biomeIndex = useTrainStore((s) => s.biomeIndex);
  const space = BIOMES[biomeIndex]?.id === "space";
  const bloom = shouldEnableBloom({ mobile, reducedMotion });

  return (
    <EffectComposer multisampling={0}>
      {bloom ? (
        <Bloom
          intensity={space ? 0.55 : 0.35 + speed * 0.25}
          luminanceThreshold={0.86}
          mipmapBlur
        />
      ) : null}
      <Vignette eskil={false} offset={0.24} darkness={mobile ? 0.88 : 0.78} />
    </EffectComposer>
  );
}

function MotionAudioSync() {
  const speed = useTrainStore((s) => s.speed);
  const biomeIndex = useTrainStore((s) => s.biomeIndex);
  const soundEnabled = useTrainStore((s) => s.soundEnabled);
  const decay = useRef(0);

  useFrame((_, dt) => {
    // natural speed decay when not scrolling
    decay.current += dt;
    if (decay.current > 0.05) {
      decay.current = 0;
      const s = useTrainStore.getState().speed;
      if (s > 0.02) useTrainStore.getState().setSpeed(s * 0.96);
    }
    if (soundEnabled) {
      trainAudio.setMotion(speed, BIOMES[biomeIndex]?.id);
    }
  });

  return null;
}

export default function LastTrain({ portfolio } = {}) {
  const identity = experienceIdentity(portfolio);
  const setMobile = useTrainStore((s) => s.setMobile);
  const setPhase = useTrainStore((s) => s.setPhase);
  const setOverlay = useTrainStore((s) => s.setOverlay);
  const hideOverlay = useTrainStore((s) => s.hideOverlay);
  const setFade = useTrainStore((s) => s.setFade);
  const goTo = useTrainStore((s) => s.goTo);
  const begin = useTrainStore((s) => s.begin);
  const nudgeJourney = useTrainStore((s) => s.nudgeJourney);
  const fade = useTrainStore((s) => s.fade);
  const phase = useTrainStore((s) => s.phase);
  const mobile = useTrainStore((s) => s.mobile);
  const started = useRef(false);
  const touchY = useRef(null);
  const [showCanvas, setShowCanvas] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const soundEnabled = useTrainStore((s) => s.soundEnabled);
  const canvasProps = r3fCanvasProps({
    mobile,
    reducedMotion,
    extraGl: { toneMappingExposure: 1.25 },
  });

  useEffect(() => {
    trainAudio.setMuted(!soundEnabled);
  }, [soundEnabled]);

  useEffect(() => () => trainAudio.dispose(), []);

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
      const p = useTrainStore.getState().phase;
      if (p !== "journey" && p !== "boarding" && p !== "conductor") return;
      acc += e.deltaY;
      if (Math.abs(acc) > 40) {
        const dir = acc > 0 ? 1 : -1;
        nudgeJourney(dir * 0.012);
        acc = 0;
      }
    };

    const onTouchStart = (e) => {
      touchY.current = e.touches[0].clientY;
    };
    const onTouchMove = (e) => {
      const p = useTrainStore.getState().phase;
      if (p !== "journey" && p !== "boarding" && p !== "conductor") return;
      if (touchY.current == null) return;
      const dy = touchY.current - e.touches[0].clientY;
      touchY.current = e.touches[0].clientY;
      if (Math.abs(dy) > 4) nudgeJourney(Math.sign(dy) * 0.01);
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [nudgeJourney]);

  useEffect(() => {
    let prompted = false;
    const unsub = useTrainStore.subscribe((s) => {
      if (prompted) return;
      if (s.journey > 0.78 && s.phase === "journey" && !s.conductorSpoken) {
        prompted = true;
        s.setOverlay({
          visible: true,
          mode: "whisper",
          title: "THE CONDUCTOR WAITS AFT",
          subtitle: "OBSERVATION CAR",
        });
        setTimeout(() => useTrainStore.getState().hideOverlay(), 3500);
      }
    });
    return unsub;
  }, []);

  const handleEnter = async () => {
    if (started.current) return;
    started.current = true;
    setShowCanvas(true);
    await trainAudio.unlock();
    begin();
    fadeBoot();
    runOpeningSequence({
      setPhase,
      setOverlay,
      hideOverlay,
      setFade,
      goTo,
    });
    if (identity.projects[0]?.title) {
      setTimeout(() => {
        setOverlay({
          visible: true,
          mode: "whisper",
          title: identity.projects[0].title,
          subtitle: identity.name || "NEXT STOP",
        });
        setTimeout(() => hideOverlay(), 3000);
      }, 5000);
    }
  };

  return (
    <div className="tlt-root">
      <BootScreen
        onEnter={handleEnter}
        title={identity.name ? `${identity.name} · LAST TRAIN` : undefined}
        subtitle={identity.headline || undefined}
      />
      <div className="tlt-canvas">
        {showCanvas ? (
          <Canvas
            shadows={canvasProps.shadows}
            dpr={canvasProps.dpr}
            camera={{ fov: 40, near: 0.1, far: 120, position: [0, 1.55, 4] }}
            gl={canvasProps.gl}
          >
            <Suspense fallback={null}>
              <CameraDirector />
              <World />
              <MotionAudioSync />
              <AdaptiveDpr pixelated />
              <PostFX reducedMotion={reducedMotion} />
            </Suspense>
          </Canvas>
        ) : null}
      </div>
      <div className="tlt-fade" style={{ opacity: fade }} />
      <div className="tlt-vignette" />
      <div className="tlt-grain" />
      <OverlayTitle />
      <HUD />
      <BookModal />
      <MapModal />
      <CustomCursor />
    </div>
  );
}
