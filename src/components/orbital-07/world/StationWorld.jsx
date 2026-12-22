"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { useOrbitalStore } from "../store";
import {
  ArchiveScene,
  CommandScene,
  CorridorScene,
  EngineScene,
  FinalRoomScene,
  HangarScene,
  LaboratoryScene,
  ZeroGravityScene,
} from "./environments";
import { FlightScene, PlanetScene, SignalScene } from "./space";
import { r3fCanvasProps } from "@/lib/r3f-perf";

// ponytail: post stack optional — re-enable @react-three/postprocessing bloom when GPU budget allows

const CAMERA_RIGS = {
  boot: { pos: [0, 1.4, 8], look: [0, 1.4, 0], fov: 50 },
  intro: { pos: [-14, 1.55, 0], look: [12, 1.4, 0], fov: 52 },
  corridor: { pos: [-6, 1.55, 0], look: [12, 1.35, 0], fov: 50 },
  map: { pos: [0.8, 1.55, 1.4], look: [3.2, 1.15, 0.1], fov: 40 },
  command: { pos: [0, 2.2, 6], look: [0, 1.8, -8], fov: 55 },
  planet: { pos: [0, 1.2, 14], look: [0, 0, 0], fov: 45 },
  zerog: { pos: [0, 0.2, 5], look: [0, 0, 0], fov: 60 },
  lab: { pos: [0, 1.6, 5.5], look: [0, 1.2, 0], fov: 48 },
  engine: { pos: [0, 1.5, 9], look: [0, 0, 0], fov: 52 },
  archive: { pos: [0, 1.8, 8], look: [0, 1.5, -4], fov: 50 },
  hangar: { pos: [6, 3.5, 10], look: [0, 1, 0], fov: 50 },
  flight: { pos: [4, 2, 8], look: [0, 0.5, -5], fov: 55 },
  asteroids: { pos: [6, 3, 10], look: [0, 0, 0], fov: 58 },
  nebula: { pos: [3, 1.5, 8], look: [0, 0, -4], fov: 60 },
  signal: { pos: [0, 0, 12], look: [0, 0, -60], fov: 40 },
  final: { pos: [0, 1.6, 5], look: [0, 1.2, 0], fov: 45 },
  ending: { pos: [0, 1.6, 5], look: [0, 1.2, 0], fov: 45 },
};

function CameraDirector() {
  const chapter = useOrbitalStore((s) => s.chapter);
  const setProgress = useOrbitalStore((s) => s.setProgress);
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3());
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());
  const progressObj = useRef({ p: 0 });

  useEffect(() => {
    const rig = CAMERA_RIGS[chapter] || CAMERA_RIGS.corridor;
    targetPos.current.set(...rig.pos);
    targetLook.current.set(...rig.look);
    camera.fov = rig.fov;
    camera.updateProjectionMatrix();

    progressObj.current.p = 0;
    const tl = gsap.timeline({
      onUpdate: () => setProgress(progressObj.current.p),
    });

    if (chapter === "intro") {
      camera.position.set(-18, 1.55, 0.05);
      look.current.set(-4, 1.4, 0);
      tl.to(camera.position, { x: -5, y: 1.55, z: 0, duration: 8, ease: "power1.inOut" }, 0);
      tl.to(look.current, { x: 14, y: 1.35, z: 0, duration: 8, ease: "power1.inOut" }, 0);
      tl.to(progressObj.current, { p: 1, duration: 8, ease: "none" }, 0);
    } else if (chapter === "planet") {
      camera.position.set(0, 1.5, 18);
      look.current.set(0, 0, 0);
      tl.to(camera.position, { x: 8, y: 3, z: 10, duration: 8, ease: "sine.inOut" }, 0);
      tl.to(camera.position, { x: -6, y: 2, z: 12, duration: 8, ease: "sine.inOut" }, 8);
      tl.to(progressObj.current, { p: 1, duration: 16, ease: "none" }, 0);
    } else if (chapter === "engine") {
      camera.position.set(0, 2, 11);
      look.current.set(0, 0, 0);
      tl.to(camera.position, { z: 5.5, y: 1.2, duration: 6, ease: "power2.inOut" }, 0);
      tl.to(camera.position, { x: 3, y: 2.2, z: 4, duration: 5, ease: "sine.inOut" }, 6);
      tl.to(progressObj.current, { p: 1, duration: 11, ease: "none" }, 0);
    } else if (chapter === "zerog") {
      camera.position.set(2, 1, 4);
      look.current.set(0, 0, 0);
      tl.to(camera.position, { x: -2, y: -1, z: 3, duration: 8, ease: "sine.inOut" }, 0);
      tl.to(camera.rotation, { z: 0.35, duration: 8, ease: "sine.inOut" }, 0);
      tl.to(progressObj.current, { p: 1, duration: 8, ease: "none" }, 0);
    } else if (chapter === "hangar") {
      camera.position.set(8, 4, 12);
      look.current.set(0, 1, 0);
      tl.to(camera.position, { x: -5, y: 2.5, z: 7, duration: 7, ease: "power1.inOut" }, 0);
      tl.to(progressObj.current, { p: 1, duration: 7, ease: "none" }, 0);
    } else {
      tl.to(
        camera.position,
        {
          x: targetPos.current.x,
          y: targetPos.current.y,
          z: targetPos.current.z,
          duration: 2.8,
          ease: "power2.inOut",
        },
        0
      );
      look.current.copy(targetLook.current);
      tl.to(progressObj.current, { p: 1, duration: 2.8, ease: "none" }, 0);
    }

    return () => tl.kill();
  }, [chapter, camera, setProgress]);

  useFrame(() => {
    camera.lookAt(look.current);
    if (chapter === "zerog") {
      camera.position.x += Math.sin(performance.now() * 0.0004) * 0.002;
    }
  });

  return null;
}

function SceneRouter({ onPanel, onShip }) {
  const chapter = useOrbitalStore((s) => s.chapter);

  const content = useMemo(() => {
    switch (chapter) {
      case "boot":
      case "intro":
      case "corridor":
      case "map":
        return <CorridorScene onPanel={onPanel} />;
      case "command":
        return <CommandScene />;
      case "planet":
        return <PlanetScene />;
      case "zerog":
        return <ZeroGravityScene />;
      case "lab":
        return <LaboratoryScene />;
      case "engine":
        return <EngineScene />;
      case "archive":
        return <ArchiveScene />;
      case "hangar":
        return <HangarScene onShip={onShip} />;
      case "flight":
        return <FlightScene mode="flight" />;
      case "asteroids":
        return <FlightScene mode="asteroids" />;
      case "nebula":
        return <FlightScene mode="nebula" />;
      case "signal":
        return <SignalScene />;
      case "final":
      case "ending":
        return <FinalRoomScene />;
      default:
        return <CorridorScene onPanel={onPanel} />;
    }
  }, [chapter, onPanel, onShip]);

  return <group key={chapter}>{content}</group>;
}

function SceneAtmosphere() {
  const chapter = useOrbitalStore((s) => s.chapter);
  const interior = ["intro", "corridor", "map", "lab", "archive", "command", "zerog", "engine", "hangar", "final"].includes(
    chapter
  );
  if (!interior) return <fog attach="fog" args={["#020305", 20, 160]} />;
  if (chapter === "engine") return <fog attach="fog" args={["#0a0604", 6, 28]} />;
  if (chapter === "final") return null;
  return <fog attach="fog" args={["#05080c", 10, 42]} />;
}

export default function StationWorld({ onPanel, onShip }) {
  const reduced = useOrbitalStore((s) => s.reduced);
  const canvasProps = r3fCanvasProps({
    mobile: reduced,
    reducedMotion: reduced,
    extraGl: {
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.2,
      preserveDrawingBuffer: true,
    },
  });

  return (
    <Canvas
      className="orbital-canvas"
      dpr={canvasProps.dpr}
      gl={canvasProps.gl}
      camera={{ position: [-12, 1.55, 0], fov: 50, near: 0.1, far: 400 }}
      shadows={canvasProps.shadows}
    >
      <color attach="background" args={["#0a1016"]} />
      <hemisphereLight args={["#9eb4c8", "#0a0c10", 0.75]} />
      <SceneAtmosphere />
      <Suspense fallback={null}>
        <CameraDirector />
        <SceneRouter onPanel={onPanel} onShip={onShip} />
      </Suspense>
    </Canvas>
  );
}
