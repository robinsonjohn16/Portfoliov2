"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mats, makeMarbleTexture, makeWoodTexture, PALETTE } from "./materials";
import { useHotelStore } from "./store";

export function useSharedTextures() {
  return useMemo(
    () => ({
      marble: makeMarbleTexture(),
      wood: makeWoodTexture(),
    }),
    []
  );
}

export function Hotspot({
  position,
  size = [1.2, 1.2, 1.2],
  label = "EXPLORE",
  onSelect,
  visible = true,
}) {
  const setCursor = useHotelStore((s) => s.setCursor);
  const clearCursor = useHotelStore((s) => s.clearCursor);
  if (!visible) return null;
  return (
    <mesh
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setCursor({ label, active: true });
        document.body.style.cursor = "none";
      }}
      onPointerOut={() => clearCursor()}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      <boxGeometry args={size} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

export function Dust({ count = 180, area = [14, 8, 14], color = "#e8d5a8" }) {
  const ref = useRef();
  const mobile = useHotelStore((s) => s.mobile);
  const n = mobile ? Math.floor(count * 0.35) : count;
  const positions = useMemo(() => {
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * area[0];
      arr[i * 3 + 1] = Math.random() * area[1];
      arr[i * 3 + 2] = (Math.random() - 0.5) * area[2];
    }
    return arr;
  }, [n, area]);

  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y += dt * 0.02;
    ref.current.position.y = Math.sin(performance.now() * 0.0003) * 0.15;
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
        size={0.035}
        color={color}
        transparent
        opacity={0.45}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export function Chandelier({ position = [0, 5.2, 0], sway = true }) {
  const ref = useRef();
  const mobile = useHotelStore((s) => s.mobile);
  useFrame((state) => {
    if (!ref.current || !sway) return;
    ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.4) * 0.03;
    ref.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.32) * 0.02;
  });
  const brass = useMemo(() => mats.brass(), []);
  const crystal = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#f5efe2",
        roughness: 0.08,
        metalness: 0.05,
        transmission: 0.55,
        thickness: 0.4,
        transparent: true,
        opacity: 0.9,
      }),
    []
  );

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.8, 0]} material={brass}>
        <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
      </mesh>
      <mesh material={brass}>
        <torusGeometry args={[0.55, 0.04, 8, 24]} />
      </mesh>
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.55, -0.35, Math.sin(a) * 0.55]}
            material={crystal}
          >
            <octahedronGeometry args={[0.12, 0]} />
          </mesh>
        );
      })}
      <pointLight
        intensity={2.2}
        distance={18}
        color="#ffd6a0"
        castShadow={!mobile}
      />
    </group>
  );
}

export function GrandClock({
  position = [0, 2.2, -8.5],
  reverse = false,
  onClick,
}) {
  const hand = useRef();
  const stopped = useHotelStore((s) => s.clockStopped);
  const brass = useMemo(() => mats.brass(), []);
  const face = useMemo(() => mats.cream(), []);

  useFrame((_, dt) => {
    if (!hand.current || stopped) return;
    hand.current.rotation.z += (reverse ? dt : -dt) * 0.35;
  });

  return (
    <group position={position}>
      <mesh material={brass} castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.9, 0.95, 0.18, 32]} />
      </mesh>
      <mesh position={[0, 0, 0.12]} material={face}>
        <circleGeometry args={[0.78, 32]} />
      </mesh>
      <mesh ref={hand} position={[0, 0, 0.16]} material={brass}>
        <boxGeometry args={[0.04, 0.55, 0.02]} />
      </mesh>
      <mesh position={[0, -1.2, 0]} material={brass}>
        <boxGeometry args={[0.5, 1.6, 0.25]} />
      </mesh>
      <Hotspot
        position={[0, 0, 0.4]}
        size={[1.8, 1.8, 0.6]}
        label={onClick ? "INSPECT" : ""}
        onSelect={onClick}
        visible={!!onClick}
      />
    </group>
  );
}

export function Sofa({ position, rotation = [0, 0, 0] }) {
  const velvet = useMemo(() => mats.velvet(), []);
  const wood = useMemo(() => mats.wood(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.35, 0]} material={velvet} castShadow>
        <boxGeometry args={[2.4, 0.35, 0.9]} />
      </mesh>
      <mesh position={[0, 0.7, -0.35]} material={velvet} castShadow>
        <boxGeometry args={[2.4, 0.7, 0.2]} />
      </mesh>
      <mesh position={[-1.05, 0.55, 0.05]} material={velvet}>
        <boxGeometry args={[0.25, 0.4, 0.7]} />
      </mesh>
      <mesh position={[1.05, 0.55, 0.05]} material={velvet}>
        <boxGeometry args={[0.25, 0.4, 0.7]} />
      </mesh>
      {[-1, 1].map((x) =>
        [-1, 1].map((z) => (
          <mesh
            key={`${x}${z}`}
            position={[x * 1.05, 0.12, z * 0.3]}
            material={wood}
          >
            <cylinderGeometry args={[0.05, 0.05, 0.24, 8]} />
          </mesh>
        ))
      )}
    </group>
  );
}

export function ReceptionDesk({ textures, children }) {
  const wood = useMemo(() => {
    const m = mats.wood();
    m.map = textures.wood;
    return m;
  }, [textures]);
  const marble = useMemo(() => {
    const m = mats.marble();
    m.map = textures.marble;
    return m;
  }, [textures]);
  const brass = useMemo(() => mats.brass(), []);

  return (
    <group position={[0, 0, -3.2]}>
      <mesh position={[0, 0.55, 0]} material={wood} castShadow receiveShadow>
        <boxGeometry args={[4.2, 1.1, 1.2]} />
      </mesh>
      <mesh position={[0, 1.12, 0]} material={marble} receiveShadow>
        <boxGeometry args={[4.4, 0.08, 1.35]} />
      </mesh>
      <mesh position={[-1.4, 1.25, 0.2]} material={brass}>
        <cylinderGeometry args={[0.08, 0.1, 0.12, 16]} />
      </mesh>
      {children}
    </group>
  );
}

export function HotelKey({
  position,
  rotation = [0, 0, 0],
  label,
  onSelect,
  hoverLabel = "UNLOCK",
}) {
  const ref = useRef();
  const brass = useMemo(() => mats.brass(), []);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.z =
      rotation[2] + Math.sin(state.clock.elapsedTime * 1.5 + position[0]) * 0.05;
  });
  return (
    <group position={position} rotation={rotation}>
      <group ref={ref}>
        <mesh material={brass} castShadow>
          <torusGeometry args={[0.12, 0.03, 8, 16]} />
        </mesh>
        <mesh position={[0.22, 0, 0]} material={brass}>
          <boxGeometry args={[0.28, 0.05, 0.02]} />
        </mesh>
        <mesh position={[0.32, -0.04, 0]} material={brass}>
          <boxGeometry args={[0.04, 0.08, 0.02]} />
        </mesh>
      </group>
      <Hotspot
        position={[0.1, 0, 0.2]}
        size={[0.8, 0.8, 0.5]}
        label={hoverLabel}
        onSelect={onSelect}
      />
    </group>
  );
}

export function Suitcase({ position, rotation = [0, 0.3, 0] }) {
  const leather = useMemo(() => matSafe("#3a2618", 0.85), []);
  const brass = useMemo(() => mats.brass(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh material={leather} castShadow>
        <boxGeometry args={[0.7, 0.45, 0.35]} />
      </mesh>
      <mesh position={[0, 0.05, 0.18]} material={brass}>
        <boxGeometry args={[0.2, 0.08, 0.04]} />
      </mesh>
    </group>
  );
}

function matSafe(color, roughness = 0.7) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05 });
}

export function Painting({ position, rotation = [0, 0, 0], color = "#4a3050" }) {
  const frame = useMemo(() => mats.brass(), []);
  const canvas = useMemo(() => matSafe(color, 0.9), [color]);
  return (
    <group position={position} rotation={rotation}>
      <mesh material={frame}>
        <boxGeometry args={[1.4, 1.8, 0.08]} />
      </mesh>
      <mesh position={[0, 0, 0.05]} material={canvas}>
        <planeGeometry args={[1.15, 1.5]} />
      </mesh>
    </group>
  );
}

export function Plant({ position }) {
  const pot = useMemo(() => mats.dark(), []);
  const leaf = useMemo(() => matSafe("#2f4a32", 0.8), []);
  return (
    <group position={position}>
      <mesh material={pot} position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.25, 0.2, 0.5, 12]} />
      </mesh>
      {Array.from({ length: 5 }).map((_, i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh
            key={i}
            material={leaf}
            position={[Math.cos(a) * 0.15, 0.7, Math.sin(a) * 0.15]}
            rotation={[0.4, a, 0]}
          >
            <sphereGeometry args={[0.22, 8, 8]} />
          </mesh>
        );
      })}
    </group>
  );
}

export function Staircase() {
  const marble = useMemo(() => mats.marble(), []);
  const brass = useMemo(() => mats.brass(), []);
  const steps = Array.from({ length: 12 });
  return (
    <group position={[0, 0, -10]}>
      {steps.map((_, i) => (
        <mesh
          key={i}
          position={[0, 0.18 * i, -0.35 * i]}
          material={marble}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[5.5 - i * 0.08, 0.18, 0.4]} />
        </mesh>
      ))}
      <mesh position={[-2.6, 1.4, -1.8]} material={brass}>
        <boxGeometry args={[0.06, 2.6, 0.06]} />
      </mesh>
      <mesh position={[2.6, 1.4, -1.8]} material={brass}>
        <boxGeometry args={[0.06, 2.6, 0.06]} />
      </mesh>
    </group>
  );
}

export function ElevatorShell({ doors = 0, interior = false }) {
  const metal = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#8a7a62",
        roughness: 0.35,
        metalness: 0.75,
      }),
    []
  );
  const dark = useMemo(() => mats.dark(), []);
  const open = THREE.MathUtils.clamp(doors, 0, 1);
  const slide = open * 0.85;

  return (
    <group>
      <mesh position={[0, 1.6, -0.6]} material={dark}>
        <boxGeometry args={[2.4, 3.4, 0.2]} />
      </mesh>
      <mesh position={[-0.85 - slide, 1.6, -0.48]} material={metal}>
        <boxGeometry args={[0.85, 3.1, 0.08]} />
      </mesh>
      <mesh position={[0.85 + slide, 1.6, -0.48]} material={metal}>
        <boxGeometry args={[0.85, 3.1, 0.08]} />
      </mesh>
      {interior && (
        <>
          <mesh position={[0, 1.5, 0.9]} material={dark}>
            <boxGeometry args={[2.2, 3.2, 0.1]} />
          </mesh>
          <mesh position={[-1.1, 1.5, 0.2]} material={metal}>
            <boxGeometry args={[0.08, 3.2, 1.6]} />
          </mesh>
          <mesh position={[1.1, 1.5, 0.2]} material={metal}>
            <boxGeometry args={[0.08, 3.2, 1.6]} />
          </mesh>
          <pointLight position={[0, 2.8, 0.2]} intensity={1.2} color="#ffcc88" />
        </>
      )}
    </group>
  );
}

export function RoomShell({
  width = 10,
  depth = 10,
  height = 4.2,
  wallColor = "#e8dcc8",
  floorColor = "#5a3a28",
  architectural = false,
}) {
  const wall = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: wallColor,
        roughness: 0.85,
        transparent: architectural,
        opacity: architectural ? 0.12 : 1,
        wireframe: architectural,
      }),
    [wallColor, architectural]
  );
  const floor = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: floorColor,
        roughness: 0.55,
        transparent: architectural,
        opacity: architectural ? 0.25 : 1,
      }),
    [floorColor, architectural]
  );
  const ceiling = useMemo(() => mats.cream(), []);

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        material={floor}
        receiveShadow
      >
        <planeGeometry args={[width, depth]} />
      </mesh>
      <mesh position={[0, height / 2, -depth / 2]} material={wall}>
        <boxGeometry args={[width, height, 0.15]} />
      </mesh>
      <mesh
        position={[-width / 2, height / 2, 0]}
        material={wall}
        rotation={[0, Math.PI / 2, 0]}
      >
        <boxGeometry args={[depth, height, 0.15]} />
      </mesh>
      <mesh
        position={[width / 2, height / 2, 0]}
        material={wall}
        rotation={[0, Math.PI / 2, 0]}
      >
        <boxGeometry args={[depth, height, 0.15]} />
      </mesh>
      {!architectural && (
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, height, 0]}
          material={ceiling}
        >
          <planeGeometry args={[width, depth]} />
        </mesh>
      )}
    </group>
  );
}

export function SilhouetteCrowd({ count = 24, active = false }) {
  const group = useRef();
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0a0806",
        roughness: 1,
        transparent: true,
        opacity: 0,
      }),
    []
  );

  useFrame(() => {
    if (!mat) return;
    mat.opacity = THREE.MathUtils.lerp(mat.opacity, active ? 0.85 : 0, 0.03);
    if (group.current) {
      group.current.rotation.y += 0.0008;
    }
  });

  const people = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        const r = 3 + (i % 4) * 0.7;
        return {
          x: Math.cos(a) * r,
          z: Math.sin(a) * r * 0.7,
          h: 1.5 + (i % 3) * 0.12,
        };
      }),
    [count]
  );

  return (
    <group ref={group}>
      {people.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.h * 0.45, 0]} material={mat}>
            <capsuleGeometry args={[0.18, p.h * 0.55, 4, 8]} />
          </mesh>
          <mesh position={[0, p.h * 0.95, 0]} material={mat}>
            <sphereGeometry args={[0.16, 8, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function WeatherFX() {
  const weather = useHotelStore((s) => s.weather);
  const mobile = useHotelStore((s) => s.mobile);
  const rainRef = useRef();
  const count = mobile ? 200 : 600;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 30;
      arr[i * 3 + 1] = Math.random() * 12;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 30;
    }
    return arr;
  }, [count]);

  useFrame((_, dt) => {
    if (!rainRef.current) return;
    const pos = rainRef.current.geometry.attributes.position.array;
    const speed = weather === "snow" ? 0.8 : 8;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] -= dt * speed * (0.6 + (i % 5) * 0.1);
      if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 12;
    }
    rainRef.current.geometry.attributes.position.needsUpdate = true;
  });

  if (weather === "clear") return null;
  if (weather === "fog") {
    return (
      <fog attach="fog" args={[PALETTE.fog, 4, 22]} />
    );
  }

  return (
    <>
      {(weather === "rain" || weather === "storm" || weather === "snow") && (
        <points ref={rainRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            size={weather === "snow" ? 0.08 : 0.03}
            color={weather === "snow" ? "#f5f5f5" : "#9eb6c8"}
            transparent
            opacity={0.55}
            depthWrite={false}
          />
        </points>
      )}
      {weather === "storm" && <StormFlash />}
      {(weather === "fog" || weather === "rain") && (
        <fog attach="fog" args={["#1a1510", 6, 28]} />
      )}
    </>
  );
}

function StormFlash() {
  const light = useRef();
  useFrame((state) => {
    if (!light.current) return;
    const t = state.clock.elapsedTime;
    light.current.intensity =
      Math.sin(t * 17) > 0.97 ? 8 + Math.random() * 10 : 0;
  });
  return <pointLight ref={light} position={[5, 10, 2]} color="#cde6ff" />;
}

export { PALETTE };
