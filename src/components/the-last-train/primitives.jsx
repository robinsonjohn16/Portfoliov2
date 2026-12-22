"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mats, makeWoodTexture, makeCarpetTexture, PALETTE } from "./materials";
import { useTrainStore } from "./store";

export function useSharedTextures() {
  return useMemo(
    () => ({
      wood: makeWoodTexture(),
      carpet: makeCarpetTexture(),
    }),
    []
  );
}

export function Hotspot({
  position,
  size = [1.1, 1.1, 1.1],
  label = "INSPECT",
  onSelect,
  visible = true,
}) {
  const setCursor = useTrainStore((s) => s.setCursor);
  const clearCursor = useTrainStore((s) => s.clearCursor);
  if (!visible) return null;
  return (
    <mesh
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setCursor({ label, active: true });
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

function hash01(i, salt = 0) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function Dust({ count = 120, area = [6, 2.5, 10], color = "#e8d4a8" }) {
  const ref = useRef();
  const mobile = useTrainStore((s) => s.mobile);
  const n = mobile ? Math.floor(count * 0.3) : count;
  const ax = area[0];
  const ay = area[1];
  const az = area[2];
  const positions = useMemo(() => {
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (hash01(i, 1) - 0.5) * ax;
      arr[i * 3 + 1] = hash01(i, 2) * ay;
      arr[i * 3 + 2] = (hash01(i, 3) - 0.5) * az;
    }
    return arr;
  }, [n, ax, ay, az]);

  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y += dt * 0.015;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color={color}
        transparent
        opacity={0.4}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/** Shared luxury carriage shell */
export function CarriageShell({
  width = 3.4,
  depth = 12,
  height = 2.7,
  windows = true,
  glassRoof = false,
  dark = false,
  setBackground = true,
}) {
  const textures = useSharedTextures();
  const wood = useMemo(() => {
    const m = mats.wood(textures.wood);
    textures.wood.repeat.set(2, 4);
    return m;
  }, [textures]);
  const carpet = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      color: PALETTE.carpet,
      roughness: 0.95,
      map: textures.carpet,
    });
    textures.carpet.repeat.set(3, 8);
    return m;
  }, [textures]);
  const brass = useMemo(() => mats.brass(), []);
  const wall = dark ? "#1a1520" : "#5a3828";

  return (
    <group>
      {setBackground && (
        <color attach="background" args={[dark ? "#08060a" : "#1a100c"]} />
      )}
      {/* floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        material={carpet}
      >
        <planeGeometry args={[width, depth]} />
      </mesh>
      {/* walls */}
      <mesh position={[-width / 2, height / 2, 0]} castShadow>
        <boxGeometry args={[0.08, height, depth]} />
        <meshStandardMaterial color={wall} roughness={0.65} />
      </mesh>
      <mesh position={[width / 2, height / 2, 0]} castShadow>
        <boxGeometry args={[0.08, height, depth]} />
        <meshStandardMaterial color={wall} roughness={0.65} />
      </mesh>
      {/* wood wainscot */}
      <mesh position={[-width / 2 + 0.05, 0.55, 0]} material={wood}>
        <boxGeometry args={[0.04, 1.1, depth - 0.2]} />
      </mesh>
      <mesh position={[width / 2 - 0.05, 0.55, 0]} material={wood}>
        <boxGeometry args={[0.04, 1.1, depth - 0.2]} />
      </mesh>
      {/* ceiling */}
      {!glassRoof && (
        <mesh position={[0, height, 0]} material={wood}>
          <boxGeometry args={[width, 0.06, depth]} />
        </mesh>
      )}
      {glassRoof && (
        <mesh position={[0, height + 0.05, 0]}>
          <boxGeometry args={[width - 0.2, 0.04, depth - 0.4]} />
          <meshPhysicalMaterial
            color="#a8c4d8"
            transmission={0.7}
            transparent
            opacity={0.35}
            roughness={0.05}
          />
        </mesh>
      )}
      {/* end walls with doorways */}
      <mesh position={[0, height / 2, -depth / 2]}>
        <boxGeometry args={[width, height, 0.08]} />
        <meshStandardMaterial color={wall} roughness={0.7} />
      </mesh>
      <mesh position={[0, height / 2, depth / 2]}>
        <boxGeometry args={[width, height, 0.08]} />
        <meshStandardMaterial color={wall} roughness={0.7} />
      </mesh>
      {/* door frames — warm passage glow */}
      <mesh position={[0, 1.05, -depth / 2 - 0.02]}>
        <boxGeometry args={[1.05, 2.05, 0.06]} />
        <meshStandardMaterial
          color="#120c08"
          emissive="#ffb060"
          emissiveIntensity={0.25}
        />
      </mesh>
      <mesh position={[0, 1.05, depth / 2 + 0.02]}>
        <boxGeometry args={[1.05, 2.05, 0.06]} />
        <meshStandardMaterial
          color="#120c08"
          emissive="#ffb060"
          emissiveIntensity={0.25}
        />
      </mesh>
      {/* brass rails */}
      <mesh position={[-width / 2 + 0.12, 0.95, 0]} material={brass}>
        <cylinderGeometry args={[0.02, 0.02, depth - 0.4, 8]} />
      </mesh>
      <mesh position={[width / 2 - 0.12, 0.95, 0]} material={brass}>
        <cylinderGeometry args={[0.02, 0.02, depth - 0.4, 8]} />
      </mesh>
      {windows &&
        [-4, -2, 0, 2, 4].map((z) => (
          <group key={z}>
            <WindowPane position={[-width / 2 + 0.06, 1.55, z]} />
            <WindowPane position={[width / 2 - 0.06, 1.55, z]} flip />
          </group>
        ))}
    </group>
  );
}

function WindowPane({ position, flip }) {
  const glass = useMemo(() => mats.glass(), []);
  const brass = useMemo(() => mats.brass(), []);
  return (
    <group position={position} rotation={[0, flip ? -Math.PI / 2 : Math.PI / 2, 0]}>
      <mesh material={brass}>
        <boxGeometry args={[1.15, 1.05, 0.04]} />
      </mesh>
      <mesh position={[0, 0, 0.03]} material={glass}>
        <planeGeometry args={[1.05, 0.92]} />
      </mesh>
      {/* curtain */}
      <mesh position={[0.4, 0, 0.06]}>
        <boxGeometry args={[0.22, 1.0, 0.03]} />
        <meshStandardMaterial color={PALETTE.velvet} roughness={0.9} />
      </mesh>
    </group>
  );
}

export function Seat({ position, rotation = [0, 0, 0] }) {
  const velvet = useMemo(() => mats.velvet(), []);
  const wood = useMemo(() => mats.wood(), []);
  const brass = useMemo(() => mats.brass(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.35, 0]} castShadow material={velvet}>
        <boxGeometry args={[0.7, 0.18, 0.7]} />
      </mesh>
      <mesh position={[0, 0.75, -0.28]} castShadow material={velvet}>
        <boxGeometry args={[0.7, 0.7, 0.14]} />
      </mesh>
      <mesh position={[0, 0.15, 0]} material={wood}>
        <boxGeometry args={[0.65, 0.3, 0.65]} />
      </mesh>
      <mesh position={[0.32, 0.55, 0]} material={brass}>
        <cylinderGeometry args={[0.02, 0.02, 0.4, 8]} />
      </mesh>
      <mesh position={[-0.32, 0.55, 0]} material={brass}>
        <cylinderGeometry args={[0.02, 0.02, 0.4, 8]} />
      </mesh>
    </group>
  );
}

export function Table({ position, long = false }) {
  const wood = useMemo(() => mats.wood(), []);
  const brass = useMemo(() => mats.brass(), []);
  const w = long ? 2.4 : 0.9;
  const d = long ? 0.85 : 0.7;
  return (
    <group position={position}>
      <mesh position={[0, 0.72, 0]} castShadow material={wood}>
        <boxGeometry args={[w, 0.05, d]} />
      </mesh>
      {[
        [-w / 2 + 0.08, -d / 2 + 0.08],
        [w / 2 - 0.08, -d / 2 + 0.08],
        [-w / 2 + 0.08, d / 2 - 0.08],
        [w / 2 - 0.08, d / 2 - 0.08],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.35, z]} material={brass}>
          <cylinderGeometry args={[0.025, 0.03, 0.7, 8]} />
        </mesh>
      ))}
    </group>
  );
}

export function Lamp({ position, sway = true }) {
  const ref = useRef();
  const lamp = useMemo(() => mats.lamp(), []);
  const brass = useMemo(() => mats.brass(), []);
  const speed = useTrainStore((s) => s.speed);

  useFrame((state) => {
    if (!ref.current || !sway) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.z = Math.sin(t * (1.2 + speed)) * 0.03 * (0.4 + speed);
  });

  return (
    <group ref={ref} position={position}>
      <mesh material={brass}>
        <cylinderGeometry args={[0.03, 0.04, 0.15, 12]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} material={lamp}>
        <sphereGeometry args={[0.1, 16, 16]} />
      </mesh>
      <pointLight
        position={[0, 0.2, 0]}
        intensity={0.9}
        distance={4}
        color={PALETTE.lamp}
        castShadow={false}
      />
    </group>
  );
}

export function Suitcase({ position, rotation = [0, 0, 0] }) {
  const leather = useMemo(() => mats.leather(), []);
  const brass = useMemo(() => mats.brass(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow material={leather}>
        <boxGeometry args={[0.55, 0.35, 0.35]} />
      </mesh>
      <mesh position={[0, 0.05, 0.18]} material={brass}>
        <boxGeometry args={[0.12, 0.04, 0.02]} />
      </mesh>
    </group>
  );
}

export function BrassClock({ position, running = false, onClick }) {
  const hand = useRef();
  const brass = useMemo(() => mats.brass(), []);

  useFrame((state) => {
    if (!hand.current) return;
    if (running) {
      hand.current.rotation.z = -state.clock.elapsedTime * 0.4;
    } else {
      // frozen at 11:11-ish
      hand.current.rotation.z = -Math.PI * 0.95;
    }
  });

  return (
    <group position={position}>
      <mesh material={brass} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.06, 24]} />
      </mesh>
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.12, 24]} />
        <meshStandardMaterial color="#f0e6d4" roughness={0.6} />
      </mesh>
      <mesh ref={hand} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.015, 0.09, 0.01]} />
        <meshStandardMaterial color="#1a120c" />
      </mesh>
      <Hotspot
        position={[0, 0.1, 0]}
        size={[0.4, 0.4, 0.4]}
        label="INSPECT"
        onSelect={onClick}
      />
    </group>
  );
}

export function DiningPlace({ position }) {
  const ref = useRef();
  const speed = useTrainStore((s) => s.speed);
  const brass = useMemo(() => mats.brass(), []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = Math.sin(t * 6 + position[0]) * 0.004 * (0.3 + speed);
    ref.current.rotation.z = Math.sin(t * 4) * 0.01 * speed;
  });

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.02, 24]} />
        <meshStandardMaterial color="#f5f0e8" roughness={0.4} />
      </mesh>
      <mesh position={[0.18, 0.06, 0.05]}>
        <cylinderGeometry args={[0.04, 0.035, 0.12, 12]} />
        <meshPhysicalMaterial
          color="#d8e8f0"
          transmission={0.6}
          transparent
          opacity={0.5}
          roughness={0.05}
        />
      </mesh>
      <mesh position={[-0.16, 0.02, 0.08]} material={brass} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[0.12, 0.01, 0.02]} />
      </mesh>
      {/* steam */}
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial color="#ddd" transparent opacity={0.15} />
      </mesh>
    </group>
  );
}

export function BookShelf({ position, width = 2.2 }) {
  const wood = useMemo(() => mats.wood(), []);
  const colors = ["#3a2818", "#4a2030", "#2a3040", "#403020", "#1a2820"];
  return (
    <group position={position}>
      <mesh material={wood}>
        <boxGeometry args={[width, 2.2, 0.35]} />
      </mesh>
      {Array.from({ length: 18 }).map((_, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        return (
          <mesh
            key={i}
            position={[
              -width / 2 + 0.25 + col * 0.35,
              0.4 + row * 0.55,
              0.12,
            ]}
          >
            <boxGeometry args={[0.14, 0.4 + (i % 3) * 0.05, 0.22]} />
            <meshStandardMaterial color={colors[i % colors.length]} roughness={0.8} />
          </mesh>
        );
      })}
    </group>
  );
}

export function Conductor({ position, onSpeak }) {
  const brass = useMemo(() => mats.brass(), []);
  return (
    <group position={position}>
      {/* stylized figure */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.9, 6, 12]} />
        <meshStandardMaterial color="#1a1820" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#c4a88a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.95, 0]} material={brass}>
        <cylinderGeometry args={[0.16, 0.18, 0.12, 16]} />
      </mesh>
      <Hotspot
        position={[0, 1.2, 0.3]}
        size={[0.8, 2, 0.8]}
        label="SPEAK"
        onSelect={onSpeak}
      />
    </group>
  );
}

export function TrainSway({ children }) {
  const ref = useRef();
  const speed = useTrainStore((s) => s.speed);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const a = 0.004 + speed * 0.012;
    ref.current.rotation.z = Math.sin(t * 2.2) * a;
    ref.current.position.y = Math.sin(t * 4.5) * a * 0.5;
  });
  return <group ref={ref}>{children}</group>;
}

export function DoorLink({ position, label = "ENTER", to }) {
  const goTo = useTrainStore((s) => s.goTo);
  return (
    <Hotspot
      position={position}
      size={[1.2, 2.2, 0.8]}
      label={label}
      onSelect={() => goTo(to)}
    />
  );
}
