"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeEmissive, makeMetal, makePaint } from "../materials";
import { useOrbitalStore } from "../store";

export function Starfield({ count = 2500 }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 80 + Math.random() * 220;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.35} color="#dce6f0" sizeAttenuation transparent opacity={0.85} />
    </points>
  );
}

export function PlanetScene() {
  const planet = useRef();
  const clouds = useRef();
  const reduced = useOrbitalStore((s) => s.reduced);

  useFrame((_, dt) => {
    if (planet.current) planet.current.rotation.y += dt * 0.04;
    if (clouds.current) clouds.current.rotation.y += dt * 0.055;
  });

  return (
    <group>
      <Starfield count={reduced ? 900 : 2200} />
      <mesh ref={planet}>
        <sphereGeometry args={[6, reduced ? 48 : 96, reduced ? 48 : 96]} />
        <meshStandardMaterial
          color="#2b5070"
          roughness={0.9}
          metalness={0.05}
          emissive="#0c1c2a"
          emissiveIntensity={0.35}
        />
      </mesh>
      <mesh ref={clouds} scale={1.02}>
        <sphereGeometry args={[6, 48, 48]} />
        <meshStandardMaterial color="#c5d5e2" transparent opacity={0.18} roughness={1} depthWrite={false} />
      </mesh>
      <mesh scale={1.08}>
        <sphereGeometry args={[6, 32, 32]} />
        <meshBasicMaterial color="#6ea8bb" transparent opacity={0.07} side={THREE.BackSide} />
      </mesh>
      {/* satellites */}
      {[0, 1, 2].map((i) => (
        <Satellite key={i} radius={8 + i * 1.2} speed={0.15 + i * 0.05} tilt={0.3 * i} />
      ))}
      {/* distant station */}
      <mesh position={[-18, 4, -10]} material={makeMetal("#6a7380")}>
        <boxGeometry args={[1.8, 0.35, 0.35]} />
      </mesh>
      <directionalLight position={[20, 10, 5]} intensity={1.6} color="#fff2e0" />
      <ambientLight intensity={0.08} />
    </group>
  );
}

function Satellite({ radius, speed, tilt }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed;
    if (!ref.current) return;
    ref.current.position.set(Math.cos(t) * radius, Math.sin(t * 0.4) * tilt, Math.sin(t) * radius);
    ref.current.lookAt(0, 0, 0);
  });
  return (
    <mesh ref={ref} material={makeMetal("#8a94a0")}>
      <boxGeometry args={[0.35, 0.12, 0.12]} />
    </mesh>
  );
}

export function FlightScene({ mode = "flight" }) {
  const ship = useRef();
  const reduced = useOrbitalStore((s) => s.reduced);
  const station = useMemo(() => makeMetal("#5a6570"), []);

  useFrame(({ clock }) => {
    if (!ship.current) return;
    const t = clock.elapsedTime;
    if (mode === "flight") {
      ship.current.position.set(Math.sin(t * 0.2) * 2, Math.cos(t * 0.15) * 0.8, -t * 0.8);
      ship.current.rotation.z = Math.sin(t * 0.3) * 0.08;
    } else if (mode === "asteroids") {
      ship.current.position.set(Math.sin(t * 0.4) * 3, Math.cos(t * 0.35) * 1.5, Math.sin(t * 0.1) * 2);
      ship.current.rotation.y = t * 0.1;
    } else if (mode === "nebula") {
      ship.current.position.set(Math.sin(t * 0.1) * 1.5, 0.2, -2);
      ship.current.rotation.y = Math.sin(t * 0.2) * 0.2;
    }
  });

  return (
    <group>
      <Starfield count={reduced ? 700 : 1800} />
      {mode === "flight" && (
        <group position={[0, 2, 40]}>
          <mesh material={station}>
            <boxGeometry args={[8, 1.2, 1.2]} />
          </mesh>
          <mesh position={[0, 0, 0]} material={station}>
            <boxGeometry args={[1.2, 1.2, 6]} />
          </mesh>
          <mesh position={[0, -3, 0]}>
            <torusGeometry args={[3, 0.15, 8, 48]} />
            <meshStandardMaterial color="#6a7380" metalness={0.8} roughness={0.4} />
          </mesh>
        </group>
      )}
      {mode === "asteroids" && <AsteroidField count={reduced ? 40 : 90} />}
      {mode === "nebula" && <Nebula reduced={reduced} />}
      <group ref={ship}>
        <mesh material={makeMetal("#3a424c")} scale={[0.7, 0.28, 1.2]}>
          <sphereGeometry args={[0.8, 20, 16]} />
        </mesh>
        <mesh position={[0, 0, -1.1]} material={makeEmissive("#5ec8ff", 2.5)}>
          <sphereGeometry args={[0.18, 12, 12]} />
        </mesh>
      </group>
      <directionalLight position={[10, 8, 4]} intensity={1.2} color="#fff0d8" />
      <ambientLight intensity={0.1} />
    </group>
  );
}

function AsteroidField({ count }) {
  const group = useRef();
  const items = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        pos: [(Math.random() - 0.5) * 40, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 40],
        scale: 0.2 + Math.random() * 1.4,
        rotSpeed: (Math.random() - 0.5) * 0.4,
      })),
    [count]
  );
  const mat = useMemo(() => makePaint("#5a534a", 0.95), []);

  useFrame((_, dt) => {
    if (!group.current) return;
    group.current.children.forEach((c, i) => {
      c.rotation.x += dt * items[i].rotSpeed;
      c.rotation.y += dt * items[i].rotSpeed * 0.7;
    });
  });

  return (
    <group ref={group}>
      {items.map((it, i) => (
        <mesh key={i} position={it.pos} scale={it.scale} material={mat}>
          <dodecahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </group>
  );
}

function Nebula({ reduced }) {
  const count = reduced ? 400 : 1200;
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 50;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 28;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 50;
      const c = new THREE.Color().setHSL(0.55 + Math.random() * 0.15, 0.35, 0.45 + Math.random() * 0.25);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { arr, colors };
  }, [count]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.02;
  });

  return (
    <group>
      <points ref={ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions.arr, 3]} />
          <bufferAttribute attach="attributes-color" args={[positions.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.55} vertexColors transparent opacity={0.55} depthWrite={false} sizeAttenuation />
      </points>
      <mesh>
        <sphereGeometry args={[22, 32, 32]} />
        <meshBasicMaterial color="#1a3048" transparent opacity={0.18} side={THREE.BackSide} />
      </mesh>
      <pointLight position={[5, 2, -4]} intensity={1.2} color="#6ea8bb" distance={40} />
      <pointLight position={[-8, -2, 6]} intensity={0.8} color="#8a6aaa" distance={40} />
    </group>
  );
}

export function SignalScene() {
  const structure = useRef();
  useFrame(({ clock }) => {
    if (structure.current?.material) {
      structure.current.material.opacity = 0.15 + Math.sin(clock.elapsedTime * 0.8) * 0.08;
    }
  });

  return (
    <group>
      <Starfield count={400} />
      <mesh ref={structure} position={[0, 0, -80]} scale={[12, 28, 12]}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#9eb0c0" transparent opacity={0.2} wireframe />
      </mesh>
      <mesh position={[0, 0, -80]}>
        <sphereGeometry args={[2, 16, 16]} />
        <meshBasicMaterial color="#d8e6f0" transparent opacity={0.35} />
      </mesh>
      <ambientLight intensity={0.05} />
      <pointLight position={[0, 0, -40]} intensity={0.6} color="#a8c4d8" />
    </group>
  );
}
