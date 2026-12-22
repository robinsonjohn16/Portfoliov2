"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeEmissive, makeGlass, makeMetal, makePaint, PALETTE } from "../materials";
import {
  AiSilhouette,
  ControlPanel,
  Dust,
  EmergencyLights,
  FloatingDebris,
  HoloPlanet,
  MaintenanceRobot,
  Pipes,
  Steam,
} from "./props";
import { useOrbitalStore } from "../store";

function CorridorShell() {
  const wall = useMemo(() => makePaint("#232a33", 0.82), []);
  const floor = useMemo(() => makeMetal("#1c2229", 0.62, 0.65), []);
  const ceiling = useMemo(() => makePaint("#1a2028", 0.9), []);
  const trim = useMemo(() => makeMetal("#4a5562", 0.35, 0.92), []);
  const grate = useMemo(() => makeMetal("#2f3742", 0.5, 0.7), []);
  const stripe = useMemo(() => makeEmissive("#c23a2b", 0.55), []);
  const pathLight = useMemo(() => makeEmissive("#5f8ea3", 0.7), []);

  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={floor}>
        <planeGeometry args={[48, 5]} />
      </mesh>
      <mesh position={[0, 3.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={ceiling}>
        <planeGeometry args={[48, 5]} />
      </mesh>
      <mesh position={[0, 1.6, -2.35]} material={wall} receiveShadow>
        <boxGeometry args={[48, 3.2, 0.22]} />
      </mesh>
      <mesh position={[0, 1.6, 2.35]} material={wall}>
        <boxGeometry args={[48, 3.2, 0.22]} />
      </mesh>
      {/* end bulkhead + door */}
      <mesh position={[16, 1.6, 0]} material={makePaint("#1b2129")}>
        <boxGeometry args={[0.35, 3.2, 5]} />
      </mesh>
      <mesh position={[15.75, 1.35, 0]} material={makeMetal("#5a6572")}>
        <boxGeometry args={[0.2, 2.4, 1.7]} />
      </mesh>
      <mesh position={[15.62, 1.35, 0]} material={makeEmissive("#1a3040", 0.8)}>
        <planeGeometry args={[1.4, 2.1]} />
      </mesh>
      {Array.from({ length: 12 }).map((_, i) => {
        const x = -18 + i * 3.2;
        return (
          <group key={x}>
            <mesh position={[x, 1.5, -2.2]} material={trim}>
              <boxGeometry args={[0.14, 2.8, 0.1]} />
            </mesh>
            <mesh position={[x, 1.5, 2.2]} material={trim}>
              <boxGeometry args={[0.14, 2.8, 0.1]} />
            </mesh>
            <mesh position={[x, 0.03, 0]} material={pathLight}>
              <boxGeometry args={[1.4, 0.03, 0.42]} />
            </mesh>
            <mesh position={[x + 0.9, 0.04, -1.55]} material={stripe}>
              <boxGeometry args={[0.9, 0.02, 0.08]} />
            </mesh>
            <mesh position={[x + 1.4, 1.35, -2.18]} material={makePaint("#2a333d")}>
              <boxGeometry args={[1.1, 1.25, 0.1]} />
            </mesh>
            <mesh position={[x + 1.4, 1.55, -2.12]} material={makeEmissive(i % 2 ? "#6ea8bb" : "#3a4a55", i % 2 ? 1.1 : 0.25)}>
              <planeGeometry args={[0.7, 0.45]} />
            </mesh>
            <mesh position={[x, 3.05, 0]} material={grate}>
              <boxGeometry args={[1.6, 0.08, 1.8]} />
            </mesh>
            <pointLight position={[x, 2.85, 0]} intensity={0.55} color="#9eb4c4" distance={5.5} decay={2} />
          </group>
        );
      })}
      <Pipes />
      <EmergencyLights count={10} spacing={3.5} y={2.35} />
      <Dust count={160} spread={28} />
      <Steam />
      <Steam position={[-6, 1.5, 1.2]} />
      <Steam position={[8, 2.4, -1]} />
    </group>
  );
}

export function CorridorScene({ onPanel }) {
  const panelOpen = useOrbitalStore((s) => s.panelOpen);
  return (
    <group>
      <CorridorShell />
      <ControlPanel active={panelOpen} onActivate={onPanel} />
      <MaintenanceRobot position={[-4, 0.35, 0.6]} />
      <ambientLight intensity={0.45} color="#7a8a99" />
      <pointLight position={[-8, 2.2, 0]} intensity={2.2} color="#c23a2b" distance={14} />
      <pointLight position={[4, 2.2, 0]} intensity={2.4} color="#7eb6c9" distance={16} />
      <spotLight position={[-2, 2.9, 0]} angle={0.7} penumbra={0.8} intensity={2.8} color="#d7e2ec" castShadow />
      <directionalLight position={[4, 6, 2]} intensity={0.55} color="#9eb4c8" />
    </group>
  );
}

export function CommandScene() {
  const wall = useMemo(() => makePaint("#141a22"), []);
  const desk = useMemo(() => makeMetal("#2c343e"), []);
  const glass = useMemo(() => makeGlass(), []);
  const planet = useRef();

  useFrame((_, dt) => {
    if (planet.current) planet.current.rotation.y += dt * 0.05;
  });

  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={makeMetal("#161b22", 0.75, 0.4)} receiveShadow>
        <circleGeometry args={[14, 48]} />
      </mesh>
      <mesh position={[0, 4.5, 0]} material={wall}>
        <cylinderGeometry args={[14, 14, 0.2, 48, 1, true]} />
      </mesh>
      {/* Curved window */}
      <mesh position={[0, 2.4, -8]} rotation={[0, 0, 0]} material={glass}>
        <planeGeometry args={[18, 5.5]} />
      </mesh>
      {/* Exterior planet */}
      <group position={[0, 1.5, -28]}>
        <mesh ref={planet}>
          <sphereGeometry args={[10, 64, 64]} />
          <meshStandardMaterial color="#2a4a62" roughness={0.85} metalness={0.05} emissive="#102030" emissiveIntensity={0.25} />
        </mesh>
        <mesh scale={1.03}>
          <sphereGeometry args={[10, 32, 32]} />
          <meshBasicMaterial color="#6ea8bb" transparent opacity={0.08} />
        </mesh>
      </group>
      {[-4, -1.5, 1.5, 4].map((x) => (
        <group key={x} position={[x, 0.55, -2.5]}>
          <mesh material={desk} castShadow>
            <boxGeometry args={[1.8, 0.12, 1.1]} />
          </mesh>
          <mesh position={[0, 0.45, -0.1]} material={makeEmissive(PALETTE.accentCyan, 1.2)}>
            <planeGeometry args={[1.2, 0.7]} />
          </mesh>
        </group>
      ))}
      <HoloPlanet />
      <pointLight position={[0, 3.5, 0]} intensity={1.1} color="#d8e4ef" distance={18} />
      <pointLight position={[0, 2, -6]} intensity={0.6} color="#6ea8bb" distance={14} />
      <ambientLight intensity={0.12} />
    </group>
  );
}

export function ZeroGravityScene() {
  return (
    <group>
      <mesh material={makePaint("#10141a")}>
        <boxGeometry args={[16, 8, 12]} />
      </mesh>
      <mesh>
        <boxGeometry args={[15.6, 7.6, 11.6]} />
        <meshStandardMaterial color="#0a0d12" side={THREE.BackSide} />
      </mesh>
      <FloatingDebris count={32} />
      <EmergencyLights count={5} spacing={2.5} y={2.8} />
      <pointLight position={[0, 0, 0]} intensity={0.5} color="#c23a2b" />
      <pointLight position={[3, -1, 2]} intensity={0.35} color="#6ea8bb" />
    </group>
  );
}

export function LaboratoryScene() {
  const white = useMemo(() => makePaint("#d8dee6", 0.55), []);
  const glass = useMemo(() => makeGlass(), []);
  const setHoverLabel = useOrbitalStore((s) => s.setHoverLabel);
  const setHologramActive = useOrbitalStore((s) => s.setHologramActive);
  const hologramActive = useOrbitalStore((s) => s.hologramActive);
  const holo = useRef();

  useFrame(({ clock }) => {
    if (holo.current) {
      holo.current.rotation.y = clock.elapsedTime * 0.8;
      holo.current.position.y = 1.35 + Math.sin(clock.elapsedTime * 2) * 0.08;
    }
  });

  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={white} receiveShadow>
        <planeGeometry args={[16, 12]} />
      </mesh>
      <mesh position={[0, 3.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={makePaint("#e8eef4")}>
        <planeGeometry args={[16, 12]} />
      </mesh>
      {[-1, 1].map((x) => (
        <group key={x} position={[x * 2.2, 0, -1]}>
          <mesh position={[0, 1.1, 0]} material={glass}>
            <cylinderGeometry args={[0.55, 0.55, 1.8, 24]} />
          </mesh>
          <mesh position={[0, 0.15, 0]} material={makeMetal("#9aa3ad")}>
            <cylinderGeometry args={[0.65, 0.65, 0.2, 24]} />
          </mesh>
        </group>
      ))}
      <group position={[0, 0, 1.5]}>
        <mesh material={makeMetal("#b0b8c2")}>
          <boxGeometry args={[1.4, 0.15, 1.4]} />
        </mesh>
        <mesh
          ref={holo}
          position={[0, 1.35, 0]}
          onPointerOver={() => setHoverLabel("INSPECT")}
          onPointerOut={() => setHoverLabel(null)}
          onClick={() => setHologramActive(!hologramActive)}
        >
          <icosahedronGeometry args={[0.28, 1]} />
          <meshStandardMaterial
            color="#7eb6c9"
            emissive="#4e90a8"
            emissiveIntensity={hologramActive ? 2.5 : 1.2}
            wireframe
            transparent
            opacity={0.85}
          />
        </mesh>
        <mesh material={glass} position={[0, 1.1, 0]}>
          <sphereGeometry args={[0.7, 24, 24]} />
        </mesh>
      </group>
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} position={[x, 1.4, -3]} material={makeEmissive("#9eb8c8", 0.9)}>
          <planeGeometry args={[1.6, 1]} />
        </mesh>
      ))}
      <MaintenanceRobot position={[-2.5, 0.35, 2]} />
      <ambientLight intensity={0.55} />
      <pointLight position={[0, 2.8, 0]} intensity={1.2} color="#f4f7fa" />
    </group>
  );
}

export function EngineScene() {
  const reduced = useOrbitalStore((s) => s.reduced);
  const progress = useOrbitalStore((s) => s.progress);
  const core = useRef();
  const rings = useRef([]);
  const pulse = useRef(0);
  const energy = useMemo(() => makeEmissive(PALETTE.energy, 4.2), []);
  const metal = useMemo(() => makeMetal("#2a3038", 0.35, 0.95), []);

  useFrame(({ clock }, dt) => {
    pulse.current = 0.7 + progress * 1.8 + Math.sin(clock.elapsedTime * (1.5 + progress * 2)) * 0.25;
    if (core.current) {
      core.current.material.emissiveIntensity = pulse.current * 2.2;
      core.current.scale.setScalar(1 + pulse.current * 0.04);
    }
    rings.current.forEach((r, i) => {
      if (!r) return;
      r.rotation.z += dt * (0.2 + i * 0.12 + progress * 0.4);
      r.rotation.x = Math.sin(clock.elapsedTime * 0.3 + i) * 0.15;
    });
  });

  const particleCount = reduced ? 120 : 320;
  const particles = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.4 + Math.random() * 2.2;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 3;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, [particleCount]);

  return (
    <group>
      <mesh material={makePaint("#0c0f14")}>
        <boxGeometry args={[22, 14, 22]} />
      </mesh>
      <mesh>
        <boxGeometry args={[21.5, 13.5, 21.5]} />
        <meshStandardMaterial color="#080a0e" side={THREE.BackSide} />
      </mesh>
      <mesh ref={core} material={energy}>
        <sphereGeometry args={[1.1, 32, 32]} />
      </mesh>
      {[1.8, 2.4, 3.1].map((r, i) => (
        <mesh
          key={r}
          ref={(el) => {
            rings.current[i] = el;
          }}
          material={metal}
        >
          <torusGeometry args={[r, 0.06, 12, 64]} />
        </mesh>
      ))}
      {[-4, -2, 2, 4].map((x) => (
        <mesh key={x} position={[x, 0, 0]} material={makeMetal("#3a424c")}>
          <cylinderGeometry args={[0.15, 0.2, 8, 10]} />
        </mesh>
      ))}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.04} color="#ff9a5c" transparent opacity={0.7} depthWrite={false} />
      </points>
      <pointLight position={[0, 0, 0]} intensity={2 + progress * 4} color="#ff7a3c" distance={20} />
      <pointLight position={[0, 4, 0]} intensity={0.4} color="#6ea8bb" />
      <Steam position={[2, 2, 2]} />
      <Steam position={[-2.5, 1, -1.5]} />
    </group>
  );
}

export function ArchiveScene() {
  const shelf = useMemo(() => makeMetal("#2a313a"), []);
  const moduleMat = useMemo(() => makePaint("#3a4450"), []);
  const highlight = useMemo(() => makeEmissive(PALETTE.accentCyan, 1.8), []);
  const setHoverLabel = useOrbitalStore((s) => s.setHoverLabel);
  const setLogOpen = useOrbitalStore((s) => s.setLogOpen);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={makePaint("#12161c")} receiveShadow>
        <planeGeometry args={[30, 20]} />
      </mesh>
      {Array.from({ length: 8 }).map((_, row) =>
        Array.from({ length: 2 }).map((__, side) => (
          <group key={`${row}-${side}`} position={[side === 0 ? -3.2 : 3.2, 0, -10 + row * 2.6]}>
            <mesh material={shelf}>
              <boxGeometry args={[2.2, 4.2, 0.4]} />
            </mesh>
            {Array.from({ length: 18 }).map((___, i) => (
              <mesh
                key={i}
                position={[-0.8 + (i % 6) * 0.32, 1.5 - Math.floor(i / 6) * 0.55, 0.28]}
                material={row === 3 && side === 0 && i === 7 ? highlight : moduleMat}
                onPointerOver={() => {
                  if (row === 3 && side === 0 && i === 7) setHoverLabel("INSPECT");
                }}
                onPointerOut={() => setHoverLabel(null)}
                onClick={() => {
                  if (row === 3 && side === 0 && i === 7) setLogOpen("027");
                }}
              >
                <boxGeometry args={[0.22, 0.35, 0.12]} />
              </mesh>
            ))}
          </group>
        ))
      )}
      <pointLight position={[0, 3, 0]} intensity={0.7} color="#8aa4b8" />
      <spotLight position={[0, 4, 2]} angle={0.4} intensity={0.8} color="#7eb6c9" />
      <AiSilhouette visible />
    </group>
  );
}

export function HangarScene({ onShip }) {
  const setHoverLabel = useOrbitalStore((s) => s.setHoverLabel);
  const shipActive = useOrbitalStore((s) => s.shipActive);
  const ship = useRef();
  const hull = useMemo(() => makeMetal("#3a424c", 0.42, 0.88), []);
  const dark = useMemo(() => makePaint("#1a1f26"), []);
  const glass = useMemo(() => makeGlass(), []);
  const engineGlow = useMemo(() => makeEmissive(shipActive ? "#5ec8ff" : "#1a3040", shipActive ? 3 : 0.4), [shipActive]);

  useFrame(({ clock }) => {
    if (!ship.current) return;
    if (shipActive) {
      ship.current.position.y = 1.2 + Math.sin(clock.elapsedTime * 2) * 0.05;
      ship.current.position.z -= 0.02;
    } else {
      ship.current.position.y = 0.85 + Math.sin(clock.elapsedTime * 0.8) * 0.03;
    }
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={makePaint("#12151a")} receiveShadow>
        <planeGeometry args={[40, 40]} />
      </mesh>
      <mesh position={[0, 8, 0]} material={makePaint("#0e1116")}>
        <boxGeometry args={[40, 0.3, 40]} />
      </mesh>
      {/* Ship */}
      <group
        ref={ship}
        position={[0, 0.85, 0]}
        onPointerOver={() => setHoverLabel("BOARD")}
        onPointerOut={() => setHoverLabel(null)}
        onClick={() => onShip?.()}
      >
        <mesh material={hull} castShadow scale={[1.2, 0.55, 2.4]}>
          <sphereGeometry args={[1.6, 32, 24]} />
        </mesh>
        <mesh position={[0, 0.35, 1.8]} material={glass}>
          <sphereGeometry args={[0.55, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[-1.4, -0.2, -0.4]} material={hull}>
          <boxGeometry args={[1.2, 0.15, 2]} />
        </mesh>
        <mesh position={[1.4, -0.2, -0.4]} material={hull}>
          <boxGeometry args={[1.2, 0.15, 2]} />
        </mesh>
        <mesh position={[0, 0, -2.6]} material={engineGlow}>
          <cylinderGeometry args={[0.35, 0.45, 0.5, 16]} />
        </mesh>
        <mesh position={[-0.55, 0, -2.4]} material={engineGlow}>
          <cylinderGeometry args={[0.18, 0.22, 0.4, 12]} />
        </mesh>
        <mesh position={[0.55, 0, -2.4]} material={engineGlow}>
          <cylinderGeometry args={[0.18, 0.22, 0.4, 12]} />
        </mesh>
        {shipActive && (
          <pointLight position={[0, 0, -3]} intensity={3} color="#5ec8ff" distance={12} />
        )}
      </group>
      {/* Platforms / arms */}
      {[-6, 6].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh material={dark} position={[0, 2, 0]}>
            <boxGeometry args={[0.25, 4, 0.25]} />
          </mesh>
          <mesh material={makeMetal("#505863")} position={[x > 0 ? -1.2 : 1.2, 3.2, 0]} rotation={[0, 0, x > 0 ? 0.4 : -0.4]}>
            <boxGeometry args={[2.4, 0.15, 0.15]} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[-10 + i * 4, 0.4, 8]} material={makePaint("#2a3038")}>
          <boxGeometry args={[1.4, 0.8, 1.4]} />
        </mesh>
      ))}
      <EmergencyLights count={6} spacing={5} y={6} />
      <pointLight position={[0, 6, 4]} intensity={1} color="#c9b48a" distance={22} />
      <spotLight position={[0, 7, 0]} angle={0.55} intensity={1.2} color="#e8dcc8" castShadow />
      <ambientLight intensity={0.15} />
    </group>
  );
}

export function FinalRoomScene() {
  const obj = useRef();
  const chapter = useOrbitalStore((s) => s.chapter);
  const blackMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#050505",
        emissive: "#111111",
        emissiveIntensity: 0.2,
        roughness: 0.2,
        metalness: 0.9,
      }),
    []
  );

  useFrame(({ clock }) => {
    if (!obj.current) return;
    const t = clock.elapsedTime;
    obj.current.position.y = 1.2 + Math.sin(t) * 0.08;
    obj.current.rotation.y = t * 0.4;
    if (chapter === "final") {
      const pulse = 0.5 + Math.sin(t * 3) * 0.5;
      blackMat.emissiveIntensity = pulse * 2;
    }
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={makePaint(PALETTE.whiteRoom, 0.35)}>
        <planeGeometry args={[12, 12]} />
      </mesh>
      <mesh position={[0, 3.5, 0]} rotation={[Math.PI / 2, 0, 0]} material={makePaint("#ffffff", 0.2)}>
        <planeGeometry args={[12, 12]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 6, 1.75, 0]} material={makePaint("#f7f8fa")}>
          <boxGeometry args={[0.1, 3.5, 12]} />
        </mesh>
      ))}
      <mesh ref={obj} position={[0, 1.2, 0]} material={blackMat}>
        <boxGeometry args={[0.55, 0.55, 0.55]} />
      </mesh>
      <ambientLight intensity={0.85} />
      <pointLight position={[0, 3, 0]} intensity={1.2} color="#ffffff" />
      <AiSilhouette visible />
    </group>
  );
}
