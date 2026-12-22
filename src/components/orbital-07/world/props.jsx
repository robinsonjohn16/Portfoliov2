"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeEmissive, makeMetal, makePaint, PALETTE } from "../materials";
import { useOrbitalStore } from "../store";

export function EmergencyLights({ count = 8, spacing = 4, y = 2.1 }) {
  const mats = useMemo(
    () => Array.from({ length: count }, () => makeEmissive(PALETTE.accentRed, 1.2)),
    [count]
  );
  const group = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    mats.forEach((m, i) => {
      const flicker = 0.55 + Math.sin(t * (3 + i * 0.4) + i) * 0.25 + (Math.random() > 0.97 ? 0.5 : 0);
      m.emissiveIntensity = Math.max(0.15, flicker);
    });
    if (group.current) group.current.rotation.z = Math.sin(t * 0.08) * 0.002;
  });

  return (
    <group ref={group}>
      {mats.map((mat, i) => (
        <mesh key={i} position={[-14 + i * spacing, y, 1.15]} material={mat}>
          <boxGeometry args={[0.35, 0.12, 0.18]} />
        </mesh>
      ))}
    </group>
  );
}

export function Pipes() {
  const metal = useMemo(() => makeMetal("#3a424c", 0.45, 0.9), []);
  const dark = useMemo(() => makePaint("#151a20"), []);
  return (
    <group>
      {[-1.35, 1.35].map((z) =>
        [-0.4, 0.6, 1.5].map((y, i) => (
          <mesh key={`${z}-${i}`} position={[0, y, z]} rotation={[0, 0, Math.PI / 2]} material={metal}>
            <cylinderGeometry args={[0.07 + i * 0.02, 0.07 + i * 0.02, 36, 10]} />
          </mesh>
        ))
      )}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={`cable-${i}`} position={[-12 + i * 3.2, 2.35, -1.1]} material={dark}>
          <boxGeometry args={[2.4, 0.04, 0.08]} />
        </mesh>
      ))}
    </group>
  );
}

export function Dust({ count = 220, spread = 18 }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * spread;
      arr[i * 3 + 1] = Math.random() * 3.2;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
    }
    return arr;
  }, [count, spread]);

  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y += dt * 0.015;
    ref.current.position.y = Math.sin(performance.now() * 0.0003) * 0.08;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.018} color="#b7c2cc" transparent opacity={0.45} depthWrite={false} sizeAttenuation />
    </points>
  );
}

export function Steam({ position = [2, 1.2, -1.1] }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const n = 40;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 0.2;
      arr[i * 3 + 1] = Math.random() * 0.8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 1.5) * 0.05;
    ref.current.material.opacity = 0.12 + Math.sin(clock.elapsedTime * 2) * 0.05;
  });

  return (
    <points ref={ref} position={position}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.08} color="#9aa7b4" transparent opacity={0.15} depthWrite={false} />
    </points>
  );
}

export function ControlPanel({ onActivate, active }) {
  const setHoverLabel = useOrbitalStore((s) => s.setHoverLabel);
  const screen = useMemo(() => makeEmissive(active ? PALETTE.accentCyan : "#1a3040", active ? 2.2 : 0.3), [active]);
  const metal = useMemo(() => makeMetal("#333b45"), []);
  const ref = useRef();

  useFrame(({ clock }) => {
    if (!ref.current || !active) return;
    ref.current.material.emissiveIntensity = 1.6 + Math.sin(clock.elapsedTime * 4) * 0.5;
  });

  return (
    <group position={[2.4, 1.05, 0.9]}>
      <mesh material={metal} castShadow>
        <boxGeometry args={[1.4, 1.1, 0.35]} />
      </mesh>
      <mesh
        ref={ref}
        position={[0, 0.15, 0.19]}
        material={screen}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoverLabel("ACCESS");
          document.body.style.cursor = "none";
        }}
        onPointerOut={() => setHoverLabel(null)}
        onClick={(e) => {
          e.stopPropagation();
          onActivate?.();
        }}
      >
        <planeGeometry args={[1.05, 0.7]} />
      </mesh>
      {[-0.35, 0, 0.35].map((x, i) => (
        <mesh key={i} position={[x, -0.35, 0.2]} material={makeEmissive(i === 1 ? "#3ecf7a" : "#c23a2b", 1.4)}>
          <cylinderGeometry args={[0.04, 0.04, 0.04, 12]} />
        </mesh>
      ))}
    </group>
  );
}

export function HoloPlanet({ interactive = true }) {
  const setHoverLabel = useOrbitalStore((s) => s.setHoverLabel);
  const group = useRef();
  const glow = useMemo(() => makeEmissive(PALETTE.accentCyan, 1.8), []);

  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.25;
  });

  return (
    <group
      ref={group}
      position={[0, 1.4, 0]}
      onPointerOver={() => interactive && setHoverLabel("INSPECT")}
      onPointerOut={() => setHoverLabel(null)}
      onPointerDown={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        // drag rotate
      }}
    >
      <mesh>
        <sphereGeometry args={[0.55, 48, 48]} />
        <meshStandardMaterial color="#1d3a48" emissive="#0d2833" emissiveIntensity={0.6} roughness={0.35} metalness={0.2} wireframe={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.552, 32, 32]} />
        <meshBasicMaterial color="#7eb6c9" wireframe transparent opacity={0.22} />
      </mesh>
      {[0.7, 0.9, 1.1].map((r, i) => (
        <mesh key={i} rotation={[Math.PI / 2.4, 0.2 * i, 0]} material={glow}>
          <torusGeometry args={[r, 0.004, 8, 64]} />
        </mesh>
      ))}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={`p-${i}`} position={[Math.cos(a) * 0.8, Math.sin(a * 1.3) * 0.2, Math.sin(a) * 0.8]}>
            <sphereGeometry args={[0.015, 8, 8]} />
            <meshBasicMaterial color="#d8f0ff" />
          </mesh>
        );
      })}
    </group>
  );
}

export function MaintenanceRobot({ position = [0, 0, 0] }) {
  const setHoverLabel = useOrbitalStore((s) => s.setHoverLabel);
  const chapter = useOrbitalStore((s) => s.chapter);
  const group = useRef();
  const body = useMemo(() => makeMetal("#4a5560", 0.4, 0.75), []);
  const eye = useMemo(() => makeEmissive("#7ec8ff", 2), []);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    const roam = chapter === "corridor" || chapter === "lab" || chapter === "archive";
    if (roam) {
      group.current.position.x = position[0] + Math.sin(t * 0.35) * 2.5;
      group.current.position.z = position[2] + Math.cos(t * 0.28) * 0.8;
      group.current.rotation.y = Math.sin(t * 0.35) * 0.6;
    }
    group.current.position.y = position[1] + Math.sin(t * 2.2) * 0.04;
  });

  return (
    <group
      ref={group}
      position={position}
      onPointerOver={() => setHoverLabel("FOLLOW")}
      onPointerOut={() => setHoverLabel(null)}
    >
      <mesh material={body} castShadow>
        <boxGeometry args={[0.35, 0.28, 0.42]} />
      </mesh>
      <mesh position={[0, 0.22, 0.05]} material={body}>
        <sphereGeometry args={[0.14, 16, 16]} />
      </mesh>
      <mesh position={[0, 0.24, 0.16]} material={eye}>
        <sphereGeometry args={[0.04, 12, 12]} />
      </mesh>
      <mesh position={[-0.18, -0.05, 0]} rotation={[0, 0, 0.4]} material={body}>
        <cylinderGeometry args={[0.03, 0.03, 0.25, 8]} />
      </mesh>
      <mesh position={[0.18, -0.05, 0]} rotation={[0, 0, -0.4]} material={body}>
        <cylinderGeometry args={[0.03, 0.03, 0.25, 8]} />
      </mesh>
    </group>
  );
}

export function FloatingDebris({ count = 24 }) {
  const ref = useRef();
  const items = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        pos: [(Math.random() - 0.5) * 8, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 6],
        rot: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
        speed: 0.1 + Math.random() * 0.25,
        scale: 0.05 + Math.random() * 0.18,
        kind: Math.random() > 0.5 ? "box" : "cyl",
      })),
    [count]
  );
  const mat = useMemo(() => makePaint("#6a737c"), []);

  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.children.forEach((child, i) => {
      const it = items[i];
      child.rotation.x += dt * it.speed;
      child.rotation.y += dt * it.speed * 0.7;
      child.position.y += Math.sin(performance.now() * 0.001 * it.speed + i) * 0.002;
    });
  });

  return (
    <group ref={ref}>
      {items.map((it, i) => (
        <mesh key={i} position={it.pos} rotation={it.rot} scale={it.scale} material={mat}>
          {it.kind === "box" ? <boxGeometry args={[1, 0.2, 0.8]} /> : <cylinderGeometry args={[0.2, 0.2, 1.2, 8]} />}
        </mesh>
      ))}
    </group>
  );
}

export function AiSilhouette({ visible }) {
  const ref = useRef();
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#9fd0e4",
        transparent: true,
        opacity: 0.35,
        wireframe: true,
      }),
    []
  );

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.visible = visible;
    mat.opacity = 0.22 + Math.sin(clock.elapsedTime * 2) * 0.08;
    ref.current.position.y = 1.2 + Math.sin(clock.elapsedTime) * 0.05;
  });

  return (
    <group ref={ref} position={[0, 1.2, -1.5]}>
      <mesh position={[0, 0.1, 0]} material={mat}>
        <cylinderGeometry args={[0.22, 0.25, 0.85, 12]} />
      </mesh>
      <mesh position={[0, 0.7, 0]} material={mat}>
        <sphereGeometry args={[0.18, 12, 12]} />
      </mesh>
    </group>
  );
}
