"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "./orbital.css";
import { CHAPTERS, useOrbitalStore } from "./store";
import { stationAudio } from "./audio";
import {
  AdvancePrompt,
  AiLines,
  BootScreen,
  CrewLogOverlay,
  CustomCursor,
  EndingScreen,
  HudChrome,
  RadioSequence,
  SignalHUD,
  StationMap,
  TitleCard,
} from "./ui/Overlay";
import { experienceIdentity } from "@/lib/experience-portfolio";

const StationWorld = dynamic(() => import("./world/StationWorld"), { ssr: false });

export default function OrbitalExperience({ portfolio } = {}) {
  const identity = experienceIdentity(portfolio);
  const started = useOrbitalStore((s) => s.started);
  const chapter = useOrbitalStore((s) => s.chapter);
  const fade = useOrbitalStore((s) => s.fade);
  const begin = useOrbitalStore((s) => s.begin);
  const advance = useOrbitalStore((s) => s.advance);
  const goTo = useOrbitalStore((s) => s.goTo);
  const setFade = useOrbitalStore((s) => s.setFade);
  const setTitleVisible = useOrbitalStore((s) => s.setTitleVisible);
  const setMapOpen = useOrbitalStore((s) => s.setMapOpen);
  const setPanelOpen = useOrbitalStore((s) => s.setPanelOpen);
  const setShipActive = useOrbitalStore((s) => s.setShipActive);
  const setMobile = useOrbitalStore((s) => s.setMobile);
  const setChapter = useOrbitalStore((s) => s.setChapter);
  const [showWorld, setShowWorld] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [setMobile]);

  useEffect(() => {
    stationAudio.setChapter(chapter);
  }, [chapter]);

  useEffect(() => () => stationAudio.dispose(), []);

  // Intro cinematic sequence
  useEffect(() => {
    if (chapter !== "intro") return;
    setShowWorld(true);
    setFade(1);
    stationAudio.radioBurst([1.0, 2.8]);

    const timers = [
      setTimeout(() => setFade(0.15), 4200),
      setTimeout(() => setFade(0), 5600),
      setTimeout(() => setTitleVisible(true), 9000),
      setTimeout(() => {
        setTitleVisible(false);
        setChapter("corridor");
      }, 12500),
    ];
    return () => timers.forEach(clearTimeout);
  }, [chapter, setFade, setTitleVisible, setChapter]);

  // White flash into ending from final
  useEffect(() => {
    if (chapter !== "final") return;
    const t = setTimeout(() => {
      setFade(1);
      setTimeout(() => goTo("ending"), 1400);
    }, 6500);
    return () => clearTimeout(t);
  }, [chapter, setFade, goTo]);

  // Soft fade when changing chapters
  useEffect(() => {
    if (chapter === "intro" || chapter === "boot" || chapter === "ending") return;
    setFade(0.85);
    const t = setTimeout(() => setFade(0), 700);
    return () => clearTimeout(t);
  }, [chapter, setFade]);

  const handleBegin = useCallback(async () => {
    await stationAudio.unlock();
    const scene = new URLSearchParams(window.location.search).get("scene");
    setShowWorld(true);
    if (scene && CHAPTERS.includes(scene)) {
      // Skip cinematic boot when jumping to a scene for debug/preview.
      useOrbitalStore.setState({ started: true, audioEnabled: true, fade: 0, chapter: scene, progress: 0 });
      return;
    }
    begin();
  }, [begin]);

  const handlePanel = useCallback(() => {
    stationAudio.beep();
    setPanelOpen(true);
    setMapOpen(true);
    setChapter("map");
  }, [setPanelOpen, setMapOpen, setChapter]);

  const handleShip = useCallback(() => {
    stationAudio.door();
    setShipActive(true);
    setTimeout(() => {
      setFade(1);
      setTimeout(() => {
        goTo("flight");
        setFade(0);
      }, 900);
    }, 2200);
  }, [setShipActive, setFade, goTo]);

  const handleAdvance = useCallback(() => {
    stationAudio.beep();
    if (chapter === "corridor") {
      handlePanel();
      return;
    }
    if (chapter === "command") {
      goTo("planet");
      return;
    }
    if (chapter === "planet") {
      goTo("zerog");
      return;
    }
    if (chapter === "signal") {
      setFade(1);
      setTimeout(() => {
        goTo("final");
        setFade(0);
      }, 1000);
      return;
    }
    if (chapter === "final") {
      setFade(1);
      setTimeout(() => goTo("ending"), 900);
      return;
    }
    advance();
  }, [chapter, handlePanel, goTo, advance, setFade]);

  return (
    <div className="orbital-experience">
      {showWorld && chapter !== "ending" && (
        <StationWorld onPanel={handlePanel} onShip={handleShip} />
      )}

      <div className="orbital-vignette" />
      <div className="orbital-grain" />
      <div className="orbital-fade" style={{ opacity: fade }} />

      <HudChrome />
      <RadioSequence />
      <TitleCard />
      <StationMap />
      <CrewLogOverlay />
      <AiLines />
      <SignalHUD />
      <EndingScreen />
      {started && chapter !== "ending" && <AdvancePrompt onAdvance={handleAdvance} />}
      {!started && (
        <BootScreen
          onBegin={handleBegin}
          title={identity.name ? `ORBITAL · ${identity.name}` : undefined}
          hint={identity.headline || undefined}
        />
      )}
      <CustomCursor />
    </div>
  );
}
