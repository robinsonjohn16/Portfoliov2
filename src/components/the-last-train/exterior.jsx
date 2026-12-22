"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BIOMES, useTrainStore } from "./store";

const BIOME_COLORS = {
  mountains: { ground: "#3a4550", sky: "#1a2430", accent: "#5a6a78" },
  forest: { ground: "#1a2a18", sky: "#0e1a14", accent: "#2a4a28" },
  city: { ground: "#1a1e28", sky: "#0a0e18", accent: "#3a4a6a" },
  desert: { ground: "#c48a48", sky: "#e8a060", accent: "#a06838" },
  snow: { ground: "#d8e4ec", sky: "#6a8090", accent: "#a8c0d0" },
  ocean: { ground: "#1a3a58", sky: "#1a2840", accent: "#3a6a8a" },
  clouds: { ground: "#c8d4e8", sky: "#6a88b0", accent: "#e8f0f8" },
  space: { ground: "#050208", sky: "#020106", accent: "#2a1848" },
};

function TerrainStrip({ biome, offset }) {
  const colors = BIOME_COLORS[biome] || BIOME_COLORS.mountains;
  const mobile = useTrainStore((s) => s.mobile);
  const count = mobile ? 8 : 16;

  const hills = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      x: (i - count / 2) * 3.2 + (i % 3) * 0.4,
      h: 1.2 + ((i * 17) % 5) * 0.7,
      s: 1.2 + (i % 4) * 0.4,
      z: -8 - (i % 5) * 1.5,
    }));
  }, [count]);

  return (
    <group position={[offset, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, -12]}>
        <planeGeometry args={[80, 40]} />
        <meshStandardMaterial color={colors.ground} roughness={0.95} />
      </mesh>
      {hills.map((h, i) => (
        <mesh key={i} position={[h.x, h.h / 2 - 0.4, h.z]} castShadow>
          <coneGeometry args={[h.s, h.h, biome === "city" ? 4 : 6]} />
          <meshStandardMaterial
            color={biome === "city" ? "#2a3040" : colors.accent}
            roughness={0.85}
            emissive={biome === "city" && i % 3 === 0 ? "#ffaa66" : "#000"}
            emissiveIntensity={biome === "city" ? 0.4 : 0}
          />
        </mesh>
      ))}
      {biome === "ocean" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, -14]}>
          <planeGeometry args={[80, 30]} />
          <meshPhysicalMaterial
            color="#2a5a7a"
            roughness={0.15}
            metalness={0.3}
            transparent
            opacity={0.85}
          />
        </mesh>
      )}
      {biome === "space" && <SpaceField />}
    </group>
  );
}

function hash01(i, salt = 0) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function SpaceField() {
  const ref = useRef();
  const mobile = useTrainStore((s) => s.mobile);
  const n = mobile ? 200 : 600;
  const positions = useMemo(() => {
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (hash01(i, 1) - 0.5) * 80;
      arr[i * 3 + 1] = (hash01(i, 2) - 0.5) * 40;
      arr[i * 3 + 2] = -10 - hash01(i, 3) * 40;
    }
    return arr;
  }, [n]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 0.02;
  });

  return (
    <group>
      <points ref={ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.08} color="#e8e0ff" sizeAttenuation />
      </points>
      <mesh position={[12, 4, -30]}>
        <sphereGeometry args={[2.2, 24, 24]} />
        <meshStandardMaterial
          color="#6a4060"
          emissive="#402030"
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh position={[-16, -2, -40]}>
        <sphereGeometry args={[3.5, 24, 24]} />
        <meshStandardMaterial
          color="#204060"
          emissive="#102040"
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  );
}

function WeatherParticles() {
  const ref = useRef();
  const biomeIndex = useTrainStore((s) => s.biomeIndex);
  const speed = useTrainStore((s) => s.speed);
  const mobile = useTrainStore((s) => s.mobile);
  const weather = BIOMES[biomeIndex]?.weather || "clear";
  const n = mobile ? 80 : 220;

  const positions = useMemo(() => {
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (hash01(i, 4) - 0.5) * 14;
      arr[i * 3 + 1] = hash01(i, 5) * 6;
      arr[i * 3 + 2] = (hash01(i, 6) - 0.5) * 16 - 6;
    }
    return arr;
  }, [n]);

  useFrame((_, dt) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array;
    const fall =
      weather === "snow" ? 0.6 : weather === "rain" || weather === "storm" ? 4 : 1.2;
    const drift = 2 + speed * 8;
    for (let i = 0; i < n; i++) {
      pos[i * 3 + 1] -= dt * fall;
      pos[i * 3] -= dt * drift;
      if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 5 + hash01(i, 7) * 2;
      if (pos[i * 3] < -7) pos[i * 3] = 7;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  if (weather === "clear" || weather === "space" || weather === "fog") return null;

  const color =
    weather === "snow" ? "#eef6ff" : weather === "sand" ? "#d4a86a" : "#a8c0d0";

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={weather === "snow" ? 0.06 : 0.035}
        color={color}
        transparent
        opacity={0.55}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/** Scrolling exterior visible through windows / observation */
export default function ExteriorWorld({ mode = "window" }) {
  const group = useRef();
  const journey = useTrainStore((s) => s.journey);
  const biomeIndex = useTrainStore((s) => s.biomeIndex);
  const speed = useTrainStore((s) => s.speed);
  const biome = BIOMES[biomeIndex]?.id || "mountains";
  const colors = BIOME_COLORS[biome] || BIOME_COLORS.mountains;
  const nextBiome = BIOMES[Math.min(BIOMES.length - 1, biomeIndex + 1)]?.id;
  const fullSky = mode === "observation" || mode === "orbit";

  useFrame((_, dt) => {
    if (!group.current) return;
    group.current.position.x -= dt * (2 + speed * 14);
    if (group.current.position.x < -40) group.current.position.x += 40;
  });

  const z = fullSky ? -2 : 0;
  const scale = fullSky ? 1.4 : 0.55;

  return (
    <group position={[0, fullSky ? 0 : 0.2, z]} scale={scale}>
      {fullSky && <color attach="background" args={[colors.sky]} />}
      {fullSky && (
        <fog attach="fog" args={[colors.sky, 8, biome === "space" ? 80 : 45]} />
      )}
      {fullSky && (
        <ambientLight intensity={biome === "space" ? 0.15 : 0.35} color={colors.sky} />
      )}
      {fullSky && (
        <directionalLight
          position={[8, 10, 4]}
          intensity={biome === "desert" ? 1.6 : biome === "space" ? 0.4 : 0.9}
          color={biome === "desert" ? "#ffb060" : "#e8f0ff"}
          castShadow={false}
        />
      )}
      {BIOMES[biomeIndex]?.weather === "storm" ? (
        <pointLight
          position={[Math.sin(journey * 40) * 10, 8, -10]}
          intensity={Math.sin(journey * 80) > 0.92 ? 8 : 0}
          color="#c8e0ff"
          distance={40}
        />
      ) : null}
      {/* sky card for window mode */}
      {!fullSky && (
        <mesh position={[0, 2, -14]}>
          <planeGeometry args={[60, 20]} />
          <meshBasicMaterial color={colors.sky} />
        </mesh>
      )}
      <group ref={group}>
        <TerrainStrip biome={biome} offset={0} />
        <TerrainStrip biome={nextBiome || biome} offset={40} />
      </group>
      <mesh position={[0, -0.38, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 1.2]} />
        <meshStandardMaterial color="#2a2a2e" metalness={0.6} roughness={0.4} />
      </mesh>
      <WeatherParticles />
    </group>
  );
}

/** Exterior orbit view of the train silhouette */
export function TrainExteriorShot() {
  const ref = useRef();
  const speed = useTrainStore((s) => s.speed);
  const brass = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2a1a12",
        roughness: 0.45,
        metalness: 0.4,
      }),
    []
  );

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.08;
    ref.current.position.y = Math.sin(state.clock.elapsedTime) * 0.05;
  });

  return (
    <group ref={ref} position={[0, 0, 0]}>
      <ExteriorWorld mode="observation" />
      {/* simplified train body */}
      <group position={[0, 0.4, 0]}>
        {[-6, -2, 2, 6].map((z) => (
          <mesh key={z} position={[0, 0.6, z]} material={brass} castShadow>
            <boxGeometry args={[1.6, 1.4, 3.4]} />
          </mesh>
        ))}
        <mesh position={[0, 0.9, 10]} material={brass}>
          <boxGeometry args={[1.5, 1.8, 3]} />
        </mesh>
        <mesh position={[0, 1.6, 11.2]}>
          <cylinderGeometry args={[0.35, 0.4, 1.2, 12]} />
          <meshStandardMaterial color="#1a120c" />
        </mesh>
        {/* headlights */}
        <mesh position={[0, 0.7, 11.6]}>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshStandardMaterial
            color="#111"
            emissive="#ffd090"
            emissiveIntensity={2 + speed}
          />
        </mesh>
        <spotLight
          position={[0, 0.7, 12]}
          angle={0.35}
          penumbra={0.5}
          intensity={3 + speed * 4}
          color="#ffd8a0"
          distance={40}
        />
      </group>
    </group>
  );
}
