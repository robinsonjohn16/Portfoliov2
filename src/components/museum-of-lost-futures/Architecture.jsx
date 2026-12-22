"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mats } from "./materials";
import { useMuseumStore } from "./store";

function Column({ position, height = 18 }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow material={mats.marble()}>
        <cylinderGeometry args={[0.55, 0.7, height, 16]} />
      </mesh>
      <mesh position={[0, 0.25, 0]} material={mats.bronze()}>
        <cylinderGeometry args={[0.9, 1.05, 0.5, 16]} />
      </mesh>
      <mesh position={[0, height - 0.2, 0]} material={mats.bronze()}>
        <cylinderGeometry args={[0.85, 0.7, 0.4, 16]} />
      </mesh>
    </group>
  );
}

function Walkway({ y = 8, z = 0, width = 40, depth = 3 }) {
  return (
    <group position={[0, y, z]}>
      <mesh receiveShadow material={mats.steel()}>
        <boxGeometry args={[width, 0.15, depth]} />
      </mesh>
      <mesh position={[0, 0.55, depth / 2]} material={mats.oxidized()}>
        <boxGeometry args={[width, 0.08, 0.08]} />
      </mesh>
      <mesh position={[0, 0.55, -depth / 2]} material={mats.oxidized()}>
        <boxGeometry args={[width, 0.08, 0.08]} />
      </mesh>
    </group>
  );
}

function Staircase({ position = [10, 0, 12] }) {
  const steps = [];
  for (let i = 0; i < 14; i++) {
    steps.push(
      <mesh
        key={i}
        position={[0, i * 0.35 + 0.15, -i * 0.45]}
        castShadow
        receiveShadow
        material={mats.marble()}
      >
        <boxGeometry args={[4.2, 0.3, 0.55]} />
      </mesh>
    );
  }
  return <group position={position}>{steps}</group>;
}

function FloatingDisplay({ position, color = "#c4893a" }) {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y =
      position[1] + Math.sin(state.clock.elapsedTime * 0.6 + position[0]) * 0.15;
    ref.current.rotation.y = state.clock.elapsedTime * 0.15;
  });
  return (
    <mesh ref={ref} position={position} material={mats.emissive(color, 0.35)}>
      <boxGeometry args={[1.6, 0.9, 0.05]} />
    </mesh>
  );
}

function Dust({ count = 400 }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 60;
      arr[i * 3 + 1] = Math.random() * 42;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.01;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#d4c4a8"
        transparent
        opacity={0.35}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export function MuseumDoor({ open = 0 }) {
  const left = useRef();
  const right = useRef();
  const lightRef = useRef();
  const glowRef = useRef();

  useFrame(() => {
    if (left.current) left.current.rotation.y = -open * 1.15;
    if (right.current) right.current.rotation.y = open * 1.15;
    if (lightRef.current) lightRef.current.intensity = 0.8 + open * 5.5;
    if (glowRef.current) {
      glowRef.current.material.emissiveIntensity = 0.3 + open * 1.4;
    }
  });

  return (
    <group position={[0, 0, 28]}>
      <mesh position={[0, 5, -0.4]} material={mats.darkStone()}>
        <boxGeometry args={[14, 12, 1.2]} />
      </mesh>
      <mesh
        ref={glowRef}
        position={[0, 5, -0.9]}
        material={mats.emissive("#f0d8a8", 0.35)}
      >
        <planeGeometry args={[8, 9]} />
      </mesh>
      <group ref={left} position={[-3.2, 5, 0.3]}>
        <mesh castShadow material={mats.bronze()}>
          <boxGeometry args={[3.1, 9.5, 0.35]} />
        </mesh>
        <mesh position={[0.8, 0, 0.2]} material={mats.glass()}>
          <boxGeometry args={[1.2, 6, 0.08]} />
        </mesh>
        <mesh position={[1.2, 0, 0.25]} material={mats.agedBrass()}>
          <cylinderGeometry args={[0.12, 0.12, 1.2, 12]} />
        </mesh>
      </group>
      <group ref={right} position={[3.2, 5, 0.3]}>
        <mesh castShadow material={mats.bronze()}>
          <boxGeometry args={[3.1, 9.5, 0.35]} />
        </mesh>
        <mesh position={[-0.8, 0, 0.2]} material={mats.glass()}>
          <boxGeometry args={[1.2, 6, 0.08]} />
        </mesh>
      </group>
      <spotLight
        ref={lightRef}
        position={[0, 8, -2]}
        angle={0.55}
        penumbra={0.6}
        intensity={0}
        color="#f0d8a8"
        castShadow
      />
      {/* mechanical rim */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[-5.5 + i * 2.7, 10.2, 0.5]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.oxidized()}
        >
          <torusGeometry args={[0.35, 0.08, 8, 16]} />
        </mesh>
      ))}
    </group>
  );
}

export function Elevator({ unlocked }) {
  const doorL = useRef();
  const doorR = useRef();
  const setHoverCursor = useMuseumStore((s) => s.setHoverCursor);
  const enterArchive = useMuseumStore((s) => s.enterArchive);
  const phase = useMuseumStore((s) => s.phase);

  useFrame(() => {
    const open =
      unlocked &&
      (phase === "explore" || phase === "exhibit" || phase === "timeline")
        ? 1
        : 0;
    if (doorL.current) {
      doorL.current.position.x = THREE.MathUtils.lerp(
        doorL.current.position.x,
        -0.7 - open * 0.9,
        0.04
      );
    }
    if (doorR.current) {
      doorR.current.position.x = THREE.MathUtils.lerp(
        doorR.current.position.x,
        0.7 + open * 0.9,
        0.04
      );
    }
  });

  return (
    <group position={[0, 0, -22]}>
      <mesh material={mats.darkStone()}>
        <boxGeometry args={[3.5, 5.5, 3]} />
      </mesh>
      <mesh position={[0, 2.8, 1.55]} material={mats.steel()}>
        <boxGeometry args={[2.4, 4.2, 0.1]} />
      </mesh>
      <mesh
        ref={doorL}
        position={[-0.7, 2.8, 1.62]}
        material={mats.chrome()}
        onPointerOver={() =>
          setHoverCursor(unlocked ? "ACCESS" : "ACCESS")
        }
        onPointerOut={() => setHoverCursor(null)}
        onClick={() => unlocked && enterArchive()}
      >
        <boxGeometry args={[1.15, 3.8, 0.08]} />
      </mesh>
      <mesh
        ref={doorR}
        position={[0.7, 2.8, 1.62]}
        material={mats.chrome()}
        onPointerOver={() => setHoverCursor("ACCESS")}
        onPointerOut={() => setHoverCursor(null)}
        onClick={() => unlocked && enterArchive()}
      >
        <boxGeometry args={[1.15, 3.8, 0.08]} />
      </mesh>
      <mesh position={[0, 5.2, 1.7]} material={mats.emissive(unlocked ? "#6ec8ff" : "#8a3030", 0.8)}>
        <boxGeometry args={[1.8, 0.25, 0.05]} />
      </mesh>
    </group>
  );
}

export function RestrictedArchive() {
  const objectRef = useRef();
  const phase = useMuseumStore((s) => s.phase);
  const collapse = useMuseumStore((s) => s.collapseProgress);
  const setHoverCursor = useMuseumStore((s) => s.setHoverCursor);
  const startCollapse = useMuseumStore((s) => s.startCollapse);

  useFrame((state) => {
    if (!objectRef.current) return;
    const t = state.clock.elapsedTime;
    if (phase === "archive00" || phase === "collapse") {
      objectRef.current.rotation.y = t * 0.4;
      objectRef.current.rotation.x = Math.sin(t * 0.3) * 0.2;
      const s = 1 + Math.sin(t * 2) * 0.05 + collapse * 2;
      objectRef.current.scale.setScalar(s);
    }
  });

  if (phase !== "archive00" && phase !== "collapse" && phase !== "reveal") {
    return null;
  }

  return (
    <group position={[0, -22, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mats.concrete()}>
        <circleGeometry args={[40, 48]} />
      </mesh>
      <mesh position={[0, 12, 0]} material={mats.darkStone()}>
        <cylinderGeometry args={[40, 40, 1, 48, 1, true]} />
      </mesh>
      <group
        ref={objectRef}
        position={[0, 2, 0]}
        onPointerOver={() => setHoverCursor("ACTIVATE")}
        onPointerOut={() => setHoverCursor(null)}
        onClick={() => phase === "archive00" && startCollapse()}
      >
        <mesh material={mats.blackGeo()} castShadow>
          <icosahedronGeometry args={[1.8, 1]} />
        </mesh>
        <mesh material={mats.emissive("#2a4060", 0.6)}>
          <octahedronGeometry args={[1.1, 0]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            rotation={[i * 0.7, i * 1.1, 0]}
            material={mats.steel()}
          >
            <torusGeometry args={[2.2 + i * 0.3, 0.04, 8, 48]} />
          </mesh>
        ))}
      </group>
      <pointLight position={[0, 4, 0]} intensity={1.2} color="#6a90c0" distance={30} />
    </group>
  );
}

export function MultiMuseumReveal({ count = 1 }) {
  const phase = useMuseumStore((s) => s.phase);
  const group = useRef();

  useFrame((state) => {
    if (group.current && phase === "reveal") {
      group.current.rotation.y = state.clock.elapsedTime * 0.08;
    }
  });

  if (phase !== "reveal") return null;

  const n = Math.min(count, 48);
  const museums = [];
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(n, 1)) * Math.PI * 2;
    const r = 18 + (i % 7) * 6;
    const y = ((i % 5) - 2) * 8;
    museums.push(
      <mesh
        key={i}
        position={[Math.cos(a) * r, y, Math.sin(a) * r]}
        material={mats.bronze()}
      >
        <boxGeometry args={[4, 3, 5]} />
      </mesh>
    );
  }

  return (
    <group ref={group} position={[0, 80, 0]}>
      <mesh material={mats.bronze()}>
        <boxGeometry args={[8, 6, 10]} />
      </mesh>
      {museums}
      <pointLight intensity={2} color="#f0d8a8" distance={80} />
    </group>
  );
}

export function Atrium({ reduced = false }) {
  const collapse = useMuseumStore((s) => s.collapseProgress);
  const phase = useMuseumStore((s) => s.phase);
  const doorOpen = useMuseumStore((s) => s.doorOpen);
  const elevatorUnlocked = useMuseumStore((s) => s.elevatorUnlocked);
  const root = useRef();

  useFrame(() => {
    if (!root.current) return;
    if (phase === "collapse") {
      root.current.rotation.y = collapse * 0.8;
      root.current.rotation.z = Math.sin(collapse * 4) * 0.08;
      root.current.position.y = collapse * 4;
    } else {
      root.current.rotation.set(0, 0, 0);
      root.current.position.y = 0;
    }
  });

  const columns = useMemo(() => {
    const pts = [];
    for (let x = -18; x <= 18; x += 9) {
      for (let z = -16; z <= 16; z += 10) {
        // Keep central sightlines clear for cinematic approach + Memory Engine
        if (Math.abs(x) < 8 && Math.abs(z) < 12) continue;
        if (Math.abs(x) < 5 && z > 4) continue;
        pts.push([x, 0, z]);
      }
    }
    return pts;
  }, []);

  return (
    <group ref={root}>
      {/* floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        material={mats.marble()}
      >
        <planeGeometry args={[70, 60]} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        material={mats.darkStone()}
      >
        <ringGeometry args={[6, 9, 48]} />
      </mesh>

      {/* walls — partial, keep scale mysterious */}
      <mesh position={[0, 12, -28]} material={mats.darkStone()} receiveShadow>
        <boxGeometry args={[70, 28, 1.5]} />
      </mesh>
      <mesh position={[-34, 12, 0]} material={mats.darkStone()} receiveShadow>
        <boxGeometry args={[1.5, 28, 60]} />
      </mesh>
      <mesh position={[34, 12, 0]} material={mats.darkStone()} receiveShadow>
        <boxGeometry args={[1.5, 28, 60]} />
      </mesh>

      {/* glass ceiling ribs */}
      {[-12, -6, 0, 6, 12].map((z) => (
        <mesh key={z} position={[0, 26, z]} material={mats.steel()}>
          <boxGeometry args={[50, 0.2, 0.35]} />
        </mesh>
      ))}
      <mesh position={[0, 26.5, 0]} material={mats.glass()}>
        <boxGeometry args={[48, 0.08, 36]} />
      </mesh>

      {/* upper floors as partial slabs */}
      {[8, 16, 24, 32, 40].map((y) => (
        <group key={y}>
          <mesh position={[-20, y, 0]} material={mats.concrete()} receiveShadow>
            <boxGeometry args={[18, 0.4, 40]} />
          </mesh>
          <mesh position={[20, y, 0]} material={mats.concrete()} receiveShadow>
            <boxGeometry args={[18, 0.4, 40]} />
          </mesh>
          <Walkway y={y} z={-8} width={36} depth={2.2} />
        </group>
      ))}

      {columns.map((p, i) => (
        <Column key={i} position={p} height={24} />
      ))}

      <Staircase position={[12, 0, 14]} />
      <Staircase position={[-12, 0, 14]} />

      <FloatingDisplay position={[-8, 5, 8]} />
      <FloatingDisplay position={[9, 6, -4]} color="#6ec8ff" />
      <FloatingDisplay position={[0, 14, 10]} color="#a08060" />

      {/* light shafts */}
      <spotLight
        position={[0, 24, 0]}
        angle={0.45}
        penumbra={0.8}
        intensity={reduced ? 2 : 4}
        color="#f2e6c8"
        castShadow={!reduced}
      />
      <spotLight
        position={[-10, 20, 8]}
        angle={0.35}
        penumbra={0.7}
        intensity={1.6}
        color="#c4893a"
      />
      <spotLight
        position={[12, 18, -6]}
        angle={0.35}
        penumbra={0.7}
        intensity={1.4}
        color="#8aa0c0"
      />
      <pointLight position={[0, 6, 0]} intensity={1.8} color="#e8d8b8" distance={30} />
      <pointLight position={[0, 4, 20]} intensity={1.2} color="#f0d8a8" distance={25} />

      <MuseumDoor open={doorOpen} />
      <Elevator unlocked={elevatorUnlocked} />
      {!reduced && <Dust count={320} />}
    </group>
  );
}

export function CollapseParticles({ active }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const n = 1200;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 80;
      arr[i * 3 + 1] = Math.random() * 50;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 70;
    }
    return arr;
  }, []);

  useFrame((state, dt) => {
    if (!ref.current || !active) return;
    ref.current.rotation.y += dt * 0.2;
    ref.current.position.y += dt * 2;
  });

  if (!active) return null;

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color="#c4893a"
        transparent
        opacity={0.7}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}
