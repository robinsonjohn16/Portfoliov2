"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import {
  ContactShadows,
  Environment,
  AdaptiveDpr,
  AdaptiveEvents,
} from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
} from "@react-three/postprocessing";
import { useMuseumStore } from "./store";
import {
  Atrium,
  RestrictedArchive,
  MultiMuseumReveal,
  CollapseParticles,
} from "./Architecture";
import { AllExhibits } from "./Exhibits";
import CameraDirector, { CameraRigTouch } from "./CameraDirector";
import { r3fCanvasProps, shouldEnableBloom } from "@/lib/r3f-perf";

function PostFX({ reduced }) {
  const phase = useMuseumStore((s) => s.phase);
  const bloom = shouldEnableBloom({ mobile: reduced, reducedMotion: reduced });
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {bloom ? (
        <Bloom
          intensity={phase === "collapse" || phase === "reveal" ? 0.65 : 0.3}
          luminanceThreshold={0.78}
          mipmapBlur
        />
      ) : null}
      <Vignette darkness={reduced ? 0.55 : 0.65} offset={0.28} />
    </EffectComposer>
  );
}

function World() {
  const reduced = useMuseumStore((s) => s.reduced);
  const phase = useMuseumStore((s) => s.phase);
  const museumCount = useMuseumStore((s) => s.museumCount);

  const showMuseum =
    phase === "boot" ||
    phase === "door" ||
    phase === "atrium" ||
    phase === "explore" ||
    phase === "exhibit" ||
    phase === "timeline" ||
    phase === "collapse";

  return (
    <>
      <color attach="background" args={["#080604"]} />
      <fog attach="fog" args={["#100c08", 40, 110]} />
      <ambientLight intensity={0.45} color="#c8b8a0" />
      <hemisphereLight intensity={0.35} color="#f0e6d0" groundColor="#1a1410" />
      <directionalLight
        position={[12, 28, 10]}
        intensity={reduced ? 1.2 : 2.2}
        color="#f0e6d0"
        castShadow={!reduced}
        shadow-mapSize={[reduced ? 512 : 1024, reduced ? 512 : 1024]}
      />
      <pointLight position={[0, 8, 30]} intensity={2.5} color="#f0d8a8" distance={40} />

      <CameraDirector />
      <CameraRigTouch />

      {showMuseum && (
        <>
          <Atrium reduced={reduced} />
          <AllExhibits />
        </>
      )}

      <RestrictedArchive />
      <MultiMuseumReveal count={museumCount} />
      <CollapseParticles active={phase === "collapse"} />

      {!reduced && phase !== "reveal" && phase !== "ending" && (
        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.45}
          scale={60}
          blur={2.5}
          far={20}
        />
      )}

      <Suspense fallback={null}>
        {!reduced && <Environment preset="night" background={false} />}
      </Suspense>

      <PostFX reduced={reduced} />
      {!reduced && <AdaptiveDpr pixelated />}
      <AdaptiveEvents />
    </>
  );
}

export default function MuseumCanvas() {
  const reduced = useMuseumStore((s) => s.reduced);
  const canvasProps = r3fCanvasProps({
    mobile: reduced,
    reducedMotion: reduced,
    extraGl: {
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.05,
    },
  });

  return (
    <Canvas
      className="molf-canvas"
      shadows={canvasProps.shadows}
      dpr={canvasProps.dpr}
      camera={{ fov: 42, near: 0.1, far: 200, position: [0, 2.5, 42] }}
      gl={canvasProps.gl}
    >
      <World />
    </Canvas>
  );
}
