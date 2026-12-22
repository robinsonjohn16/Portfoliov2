"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  Chandelier,
  Dust,
  ElevatorShell,
  GrandClock,
  Hotspot,
  HotelKey,
  Painting,
  Plant,
  ReceptionDesk,
  RoomShell,
  SilhouetteCrowd,
  Sofa,
  Staircase,
  Suitcase,
  WeatherFX,
  useSharedTextures,
  PALETTE,
} from "./primitives";
import { mats } from "./materials";
import { KEYS, useHotelStore } from "./store";

function Lobby({ textures }) {
  const doors = useHotelStore((s) => s.elevatorDoors);
  const variant = useHotelStore((s) => s.lobbyVariant);
  const goTo = useHotelStore((s) => s.goTo);
  const setHistoryNote = useHotelStore((s) => s.setHistoryNote);
  const architectural = useHotelStore((s) => s.architectural);
  const marble = useMemo(() => {
    const m = mats.marble();
    m.map = textures.marble;
    return m;
  }, [textures]);

  const wallTint = variant === 0 ? "#e6d8c4" : "#c9b8a8";

  return (
    <group>
      <RoomShell
        width={22}
        depth={28}
        height={7}
        wallColor={wallTint}
        floorColor="#cfc3b4"
        architectural={architectural}
      />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        material={marble}
        receiveShadow
      >
        <planeGeometry args={[22, 28]} />
      </mesh>
      <ambientLight intensity={0.25} color="#ffd8b0" />
      <directionalLight
        position={[6, 12, 4]}
        intensity={1.1}
        color="#ffc48a"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight
        position={[0, 6.5, 0]}
        angle={0.7}
        penumbra={0.6}
        intensity={1.4}
        color="#ffd6a8"
      />
      <Chandelier position={[0, 6.2, -2]} />
      <Chandelier position={[-5, 5.8, -8]} />
      <Chandelier position={[5, 5.8, -8]} />
      <Staircase />
      {/* columns */}
      {[-7, 7].map((x) =>
        [-2, -8].map((z) => (
          <group key={`${x}-${z}`} position={[x, 0, z]}>
            <mesh position={[0, 3.2, 0]} castShadow>
              <cylinderGeometry args={[0.35, 0.42, 6.4, 16]} />
              <meshStandardMaterial color="#d8cfc3" roughness={0.35} metalness={0.08} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.55, 0.55, 0.4, 16]} />
              <meshStandardMaterial color="#b8954f" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, 6.3, 0]}>
              <cylinderGeometry args={[0.5, 0.4, 0.35, 16]} />
              <meshStandardMaterial color="#b8954f" metalness={0.7} roughness={0.35} />
            </mesh>
          </group>
        ))
      )}
      {/* carpet runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1]} receiveShadow>
        <planeGeometry args={[3.2, 16]} />
        <meshStandardMaterial color="#5c1f28" roughness={0.95} />
      </mesh>
      <GrandClock
        position={[0, 3.2, -12.5]}
        onClick={() =>
          setHistoryNote({
            title: "Lobby Clock",
            body: "Installed 1924. Guests swear it loses a minute whenever someone checks out.",
          })
        }
      />
      <ReceptionDesk textures={textures}>
        <Hotspot
          position={[-1.4, 1.4, 0.5]}
          size={[0.6, 0.6, 0.6]}
          label="CALL"
          onSelect={() => goTo("reception")}
        />
        <mesh position={[1.2, 1.2, 0.35]}>
          <boxGeometry args={[0.35, 0.08, 0.45]} />
          <meshStandardMaterial color="#f3e8d4" roughness={0.9} />
        </mesh>
        <Hotspot
          position={[1.2, 1.35, 0.35]}
          size={[0.5, 0.4, 0.5]}
          label="INSPECT"
          onSelect={() =>
            setHistoryNote({
              title: "Guest Book",
              body: "Names fade after midnight. Only the ink remains — and it never matches the signatures.",
            })
          }
        />
      </ReceptionDesk>
      <Sofa position={[-5.5, 0, 2]} rotation={[0, 0.4, 0]} />
      <Sofa position={[5.5, 0, 2]} rotation={[0, -0.4, 0]} />
      <Sofa position={[-6.2, 0, -5]} rotation={[0, 1.2, 0]} />
      <Sofa position={[6.2, 0, -5]} rotation={[0, -1.2, 0]} />
      <Plant position={[-7.5, 0, -4]} />
      <Plant position={[7.5, 0, -4]} />
      <Plant position={[-4, 0, -11]} />
      <Plant position={[4, 0, -11]} />
      <Painting position={[-8.5, 2.4, -6]} rotation={[0, Math.PI / 2, 0]} />
      <Painting
        position={[8.5, 2.4, -6]}
        rotation={[0, -Math.PI / 2, 0]}
        color="#2a4050"
      />
      <Suitcase position={[-3.2, 0.22, 4.5]} />
      <Suitcase position={[-2.4, 0.22, 4.8]} rotation={[0, -0.5, 0]} />
      {/* wall sconces */}
      {[-8, 8].map((x) =>
        [-1, -6, -10].map((z) => (
          <group key={`sconce-${x}-${z}`} position={[x, 3.2, z]}>
            <pointLight intensity={0.45} distance={5} color="#ffb070" />
            <mesh>
              <sphereGeometry args={[0.12, 12, 12]} />
              <meshStandardMaterial
                color="#ffd6a0"
                emissive="#ff9a40"
                emissiveIntensity={0.8}
              />
            </mesh>
          </group>
        ))
      )}
      <group position={[0, 0, 8.5]}>
        <ElevatorShell doors={doors} interior />
        <Hotspot
          position={[0, 1.5, 0.2]}
          size={[1.6, 2.8, 1]}
          label="ENTER"
          onSelect={() => goTo("keys")}
        />
      </group>
      <Dust count={220} area={[18, 6, 20]} />
      <Hotspot
        position={[6, 1.2, -1]}
        label="ENTER"
        onSelect={() => goTo("hallway")}
      />
      <Hotspot
        position={[-6, 1.2, -1]}
        label="ENTER"
        onSelect={() => goTo("library")}
      />
      <WeatherFX />
    </group>
  );
}

function ReceptionScene({ textures }) {
  const claimKey = useHotelStore((s) => s.claimKey);
  const goTo = useHotelStore((s) => s.goTo);
  const ownedKey = useHotelStore((s) => s.ownedKey);
  const keyRef = useRef();
  const revealed = !!ownedKey;

  useFrame((state) => {
    if (!keyRef.current) return;
    if (revealed) {
      keyRef.current.position.x = THREE.MathUtils.lerp(
        keyRef.current.position.x,
        0.4,
        0.08
      );
      keyRef.current.position.y = 1.22 + Math.sin(state.clock.elapsedTime * 2) * 0.02;
    }
  });

  return (
    <group>
      <RoomShell width={12} depth={10} height={4.5} wallColor="#dfd0bc" />
      <ambientLight intensity={0.35} color="#ffd8b0" />
      <pointLight position={[0, 3.5, 0]} intensity={1.6} color="#ffcc99" />
      <ReceptionDesk textures={textures}>
        <mesh position={[-1.4, 1.25, 0.2]}>
          <cylinderGeometry args={[0.08, 0.1, 0.12, 16]} />
          <meshStandardMaterial
            color={PALETTE.brass}
            metalness={0.85}
            roughness={0.3}
          />
        </mesh>
        <Hotspot
          position={[-1.4, 1.45, 0.35]}
          size={[0.5, 0.5, 0.5]}
          label="CALL"
          onSelect={() => {
            claimKey("room407");
          }}
        />
        <group ref={keyRef} position={[-0.6, 1.22, 0.25]} visible={revealed}>
          <HotelKey
            position={[0, 0, 0]}
            hoverLabel="UNLOCK"
            onSelect={() => goTo("keys")}
          />
        </group>
      </ReceptionDesk>
      <Dust count={80} area={[8, 3, 6]} />
      <Hotspot
        position={[0, 1.5, 3.5]}
        label="ENTER"
        onSelect={() => goTo("lobby")}
      />
    </group>
  );
}

function KeyWall() {
  const goTo = useHotelStore((s) => s.goTo);
  const claimKey = useHotelStore((s) => s.claimKey);
  const wood = useMemo(() => mats.wood(), []);

  return (
    <group>
      <RoomShell width={14} depth={8} height={4.2} wallColor="#2a1c14" />
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 3, 2]} intensity={1.4} color="#ffb070" />
      <mesh position={[0, 2.2, -3.5]} material={wood}>
        <boxGeometry args={[10, 2.4, 0.15]} />
      </mesh>
      {KEYS.map((k, i) => {
        const col = i % 7;
        const row = Math.floor(i / 7);
        return (
          <HotelKey
            key={k.id}
            position={[-4.2 + col * 1.35, 2.8 - row * 1.1, -3.25]}
            onSelect={() => {
              claimKey(k.id);
              goTo(k.id);
            }}
          />
        );
      })}
      <Hotspot
        position={[0, 1.4, 2.5]}
        label="ENTER"
        onSelect={() => goTo("lobby")}
      />
      <Dust count={60} area={[10, 3, 4]} color="#c4a46a" />
    </group>
  );
}

function Bedroom({
  wall = "#e8dcc8",
  accent = "#5c1f28",
  futuristic = false,
  mystery = false,
}) {
  const architectural = useHotelStore((s) => s.architectural);
  const roomFrozen = useHotelStore((s) => s.roomFrozen);
  const roomEraShifted = useHotelStore((s) => s.roomEraShifted);
  const setRoomFrozen = useHotelStore((s) => s.setRoomFrozen);
  const setRoomEraShifted = useHotelStore((s) => s.setRoomEraShifted);
  const eraIndex = useHotelStore((s) => s.eraIndex);
  const goTo = useHotelStore((s) => s.goTo);
  const group = useRef();

  const eraWalls = ["#d9c4a5", "#c9b7a0", "#b7c0b0", wall, "#8aa0b8"];
  const wallColor = roomEraShifted
    ? eraWalls[eraIndex]
    : futuristic
      ? "#1c2430"
      : wall;

  useFrame((state) => {
    if (!group.current) return;
    if (roomFrozen) {
      group.current.rotation.y = THREE.MathUtils.lerp(
        group.current.rotation.y,
        0.08,
        0.02
      );
    }
    const lamp = group.current.getObjectByName("flicker");
    if (lamp && mystery) {
      lamp.intensity = 0.8 + Math.sin(state.clock.elapsedTime * 9) * 0.15;
    }
  });

  const velvet = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: accent,
        roughness: 0.92,
      }),
    [accent]
  );

  return (
    <group ref={group}>
      <RoomShell
        width={11}
        depth={11}
        height={3.8}
        wallColor={wallColor}
        floorColor={futuristic ? "#1a1f28" : "#5a3a28"}
        architectural={architectural}
      />
      <ambientLight intensity={futuristic ? 0.35 : 0.28} color="#ffd8b0" />
      <pointLight
        name="flicker"
        position={[-2.2, 1.3, -2]}
        intensity={1.1}
        color={mystery ? "#ff9a6a" : "#ffd0a0"}
      />
      <pointLight position={[2.2, 1.3, -2]} intensity={0.9} color="#ffd0a0" />
      {/* bed */}
      <mesh position={[0, 0.45, -2.2]} material={velvet} castShadow>
        <boxGeometry args={[3.2, 0.5, 2.2]} />
      </mesh>
      <mesh position={[0, 0.85, -3]} material={velvet}>
        <boxGeometry args={[3.2, 0.7, 0.3]} />
      </mesh>
      {/* desk */}
      <mesh position={[3.2, 0.55, 1.2]}>
        <boxGeometry args={[1.6, 0.1, 0.7]} />
        <meshStandardMaterial color="#4a2f1f" roughness={0.7} />
      </mesh>
      <mesh position={[3.2, 0.25, 1.2]}>
        <boxGeometry args={[1.5, 0.5, 0.6]} />
        <meshStandardMaterial color="#3a2418" roughness={0.75} />
      </mesh>
      {/* radio */}
      <mesh position={[-3, 0.55, 1.5]}>
        <boxGeometry args={[0.5, 0.3, 0.25]} />
        <meshStandardMaterial
          color={futuristic ? "#6a8aaa" : "#2a2018"}
          metalness={0.4}
          roughness={0.4}
        />
      </mesh>
      <Suitcase position={[-2.5, 0.22, 2.8]} />
      <GrandClock
        position={[0, 2.2, -5.2]}
        reverse={!roomFrozen}
        onClick={() => {
          setRoomFrozen(true);
          setTimeout(() => setRoomEraShifted(true), 900);
        }}
      />
      <mesh position={[4.8, 1.8, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.2, 2.4]} />
        <meshStandardMaterial
          color="#87a0b4"
          transparent
          opacity={0.35}
          metalness={0.2}
          roughness={0.1}
        />
      </mesh>
      <Dust count={70} area={[8, 3, 8]} />
      <Hotspot position={[0, 1.4, 4]} label="ENTER" onSelect={() => goTo("keys")} />
      <Hotspot
        position={[-3.5, 1.2, 0]}
        label="ENTER"
        onSelect={() => goTo("hallway")}
      />
    </group>
  );
}

function Ballroom() {
  const party = useHotelStore((s) => s.ballroomParty);
  const setBallroomParty = useHotelStore((s) => s.setBallroomParty);
  const goTo = useHotelStore((s) => s.goTo);
  const architectural = useHotelStore((s) => s.architectural);

  return (
    <group>
      <RoomShell
        width={20}
        depth={16}
        height={8}
        wallColor="#d8c6ae"
        floorColor="#6b4530"
        architectural={architectural}
      />
      <ambientLight intensity={party ? 0.45 : 0.15} color="#ffd8b0" />
      <Chandelier position={[0, 7, 0]} />
      <mesh position={[0, 0.4, -6]}>
        <boxGeometry args={[6, 0.8, 2]} />
        <meshStandardMaterial color="#3a2418" roughness={0.7} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={i}
          position={[-6 + i * 1.7, 0.45, 2]}
          rotation={[0, 0.1, 0]}
        >
          <boxGeometry args={[0.45, 0.9, 0.45]} />
          <meshStandardMaterial color="#2a1a12" roughness={0.8} />
        </mesh>
      ))}
      <SilhouetteCrowd active={party} />
      <Hotspot
        position={[0, 1.5, 0]}
        size={[3, 2, 3]}
        label="ENTER"
        onSelect={() => {
          setBallroomParty(true);
          setTimeout(() => setBallroomParty(false), 12000);
        }}
      />
      <Hotspot position={[0, 1.4, 6]} label="ENTER" onSelect={() => goTo("keys")} />
      <Dust count={120} area={[16, 5, 12]} />
    </group>
  );
}

function Dining() {
  const goTo = useHotelStore((s) => s.goTo);
  const setHistoryNote = useHotelStore((s) => s.setHistoryNote);
  return (
    <group>
      <RoomShell width={16} depth={12} height={4.5} wallColor="#e4d5c2" />
      <ambientLight intensity={0.3} color="#ffd8b0" />
      <pointLight position={[0, 3.5, 0]} intensity={1.2} color="#ffb070" />
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[10, 0.12, 2.2]} />
        <meshStandardMaterial color="#3a2418" roughness={0.55} />
      </mesh>
      {Array.from({ length: 10 }).map((_, i) => (
        <group key={i} position={[-4.5 + i * 1, 0.95, (i % 2 === 0 ? 0.7 : -0.7)]}>
          <mesh>
            <cylinderGeometry args={[0.12, 0.12, 0.04, 16]} />
            <meshStandardMaterial color="#e8e8e8" metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh position={[0.25, 0.12, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.2, 12]} />
            <meshStandardMaterial
              color="#d0e4ef"
              transparent
              opacity={0.45}
              roughness={0.05}
            />
          </mesh>
          <Hotspot
            position={[0, 0.2, 0]}
            size={[0.4, 0.4, 0.4]}
            label="INSPECT"
            onSelect={() =>
              setHistoryNote({
                title: i % 3 === 0 ? "Crystal Glass" : i % 3 === 1 ? "Silver Plate" : "Menu Card",
                body:
                  i % 3 === 0
                    ? "Water never evaporates here. The glass remembers every toast."
                    : i % 3 === 1
                      ? "Service for a party that never arrived — polished nightly."
                      : "Tonight's tasting: silence, candle smoke, and 1924 Bordeaux.",
              })
            }
          />
        </group>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={`c${i}`} position={[-3 + i * 1.2, 1.05, 0]}>
          <cylinderGeometry args={[0.03, 0.05, 0.25, 8]} />
          <meshStandardMaterial color="#f5e6c8" emissive="#ff9a40" emissiveIntensity={0.4} />
        </mesh>
      ))}
      <Hotspot
        position={[0, 1.4, -4.5]}
        label="ENTER"
        onSelect={() => goTo("kitchen")}
      />
      <Hotspot position={[0, 1.4, 4.5]} label="ENTER" onSelect={() => goTo("keys")} />
      <Dust count={50} area={[12, 2, 8]} />
    </group>
  );
}

function Kitchen() {
  const goTo = useHotelStore((s) => s.goTo);
  const steam = useRef();
  const positions = useMemo(() => {
    const n = 120;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 4;
      arr[i * 3 + 1] = Math.random() * 2;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 2;
    }
    return arr;
  }, []);

  useFrame((_, dt) => {
    if (!steam.current) return;
    const p = steam.current.geometry.attributes.position.array;
    for (let i = 0; i < p.length / 3; i++) {
      p[i * 3 + 1] += dt * 0.4;
      if (p[i * 3 + 1] > 2.5) p[i * 3 + 1] = 0;
    }
    steam.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <group>
      <RoomShell width={12} depth={10} height={3.6} wallColor="#cfc8bf" floorColor="#2a2a28" />
      <ambientLight intensity={0.25} />
      <pointLight position={[-2, 1.2, -1]} intensity={2.2} color="#ff6a20" />
      <pointLight position={[2, 2.5, 1]} intensity={1} color="#ffe0b0" />
      <mesh position={[0, 0.9, -2]}>
        <boxGeometry args={[8, 1.2, 1.4]} />
        <meshStandardMaterial color="#3a3a38" metalness={0.5} roughness={0.4} />
      </mesh>
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[-2 + i * 1, 1.7, -2.2]}>
          <cylinderGeometry args={[0.18, 0.2, 0.2, 16]} />
          <meshStandardMaterial color="#b87333" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      <points ref={steam} position={[0, 1.4, -2]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.06} color="#ddd" transparent opacity={0.35} depthWrite={false} />
      </points>
      <Hotspot position={[0, 1.4, 3.5]} label="ENTER" onSelect={() => goTo("dining")} />
    </group>
  );
}

function Pool() {
  const goTo = useHotelStore((s) => s.goTo);
  const underwater = useHotelStore((s) => s.underwater);
  const setUnderwater = useHotelStore((s) => s.setUnderwater);
  const water = useRef();

  useFrame((state) => {
    if (water.current) {
      water.current.position.y =
        0.35 + Math.sin(state.clock.elapsedTime * 0.8) * 0.02;
    }
  });

  return (
    <group>
      <RoomShell width={16} depth={20} height={7} wallColor="#1a2830" floorColor="#0e1820" />
      <ambientLight intensity={0.2} color="#6ab0c8" />
      <pointLight position={[0, 5, 0]} intensity={1.4} color="#7ec8e0" />
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[10, 0.2, 14]} />
        <meshStandardMaterial color="#143040" roughness={0.3} />
      </mesh>
      <mesh ref={water} position={[0, 0.35, 0]}>
        <boxGeometry args={[9.5, 0.5, 13.5]} />
        <meshPhysicalMaterial
          color="#1a6a7a"
          roughness={0.08}
          metalness={0.1}
          transmission={0.55}
          thickness={1}
          transparent
          opacity={0.85}
        />
      </mesh>
      <Dust count={100} area={[8, 4, 10]} color="#9ad4e8" />
      <Hotspot
        position={[0, 0.8, 0]}
        size={[4, 1.5, 4]}
        label={underwater ? "ENTER" : "ENTER"}
        onSelect={() => setUnderwater(!underwater)}
      />
      <Hotspot position={[0, 1.5, 8]} label="ENTER" onSelect={() => goTo("keys")} />
    </group>
  );
}

function Rooftop() {
  const goTo = useHotelStore((s) => s.goTo);
  const eraIndex = useHotelStore((s) => s.eraIndex);
  const skies = ["#ffb07a", "#c48a6a", "#3a5080", "#ff8a4a", "#1a2038"];
  const sky = skies[eraIndex] || skies[3];

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#3a342e" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.2, -2]}>
        <boxGeometry args={[8, 0.4, 4]} />
        <meshStandardMaterial color="#1a4a5c" metalness={0.2} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.35, -2]}>
        <boxGeometry args={[7.4, 0.2, 3.4]} />
        <meshPhysicalMaterial
          color="#2a7a8a"
          transmission={0.4}
          roughness={0.1}
          transparent
          opacity={0.8}
        />
      </mesh>
      <mesh position={[5, 0.5, 3]}>
        <boxGeometry args={[3, 1, 1.2]} />
        <meshStandardMaterial color="#2a1c14" roughness={0.7} />
      </mesh>
      <hemisphereLight args={[sky, "#1a1008", 0.8]} />
      <directionalLight position={[-8, 10, -4]} intensity={1.4} color={sky} />
      {/* skyline blocks */}
      {Array.from({ length: 18 }).map((_, i) => {
        const x = -16 + i * 1.9;
        const h = 2 + ((i * 17) % 7);
        return (
          <mesh key={i} position={[x, h / 2, -14]}>
            <boxGeometry args={[1.4, h, 1.4]} />
            <meshStandardMaterial color="#1a1520" roughness={0.85} />
          </mesh>
        );
      })}
      <Dust count={40} area={[20, 4, 10]} color="#ffd0a0" />
      <WeatherFX />
      <Hotspot position={[0, 1.4, 6]} label="ENTER" onSelect={() => goTo("keys")} />
      <Hotspot
        position={[5, 1.2, 3]}
        label="ENTER"
        onSelect={() => goTo("penthouse")}
      />
    </group>
  );
}

function Hallway() {
  const goTo = useHotelStore((s) => s.goTo);
  const doors = useMemo(
    () =>
      Array.from({ length: 10 }).map((_, i) => ({
        z: -2 - i * 3.2,
        side: i % 2 === 0 ? -1 : 1,
        num: 200 + i * 7,
      })),
    []
  );

  return (
    <group>
      <RoomShell width={5} depth={36} height={3.6} wallColor="#d6c4ae" floorColor="#4a3224" />
      <ambientLight intensity={0.22} color="#ffd8b0" />
      {doors.map((d, i) => (
        <group key={i} position={[d.side * 2.2, 0, d.z]}>
          <mesh>
            <boxGeometry args={[0.12, 2.6, 1.1]} />
            <meshStandardMaterial color="#5a3a28" roughness={0.7} />
          </mesh>
          <pointLight
            position={[-d.side * 0.4, 2.2, 0]}
            intensity={0.35}
            color="#ffb070"
            distance={4}
          />
        </group>
      ))}
      <Dust count={90} area={[3, 2.5, 30]} />
      <Hotspot
        position={[0, 1.4, -30]}
        label="ENTER"
        onSelect={() => goTo(Math.random() > 0.5 ? "lobby" : "mirror")}
      />
      <Hotspot position={[0, 1.4, 4]} label="ENTER" onSelect={() => goTo("lobby")} />
    </group>
  );
}

function MirrorRoom() {
  const goTo = useHotelStore((s) => s.goTo);
  const ghost = useRef();
  const delay = useRef(new THREE.Vector3());

  useFrame(({ camera }) => {
    if (!ghost.current) return;
    delay.current.lerp(camera.position, 0.035);
    ghost.current.position.set(
      -delay.current.x * 0.15,
      1.4,
      -2.5
    );
  });

  return (
    <group>
      <RoomShell width={10} depth={10} height={4} wallColor="#1a1816" />
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 3, 0]} intensity={1} color="#e8d5a8" />
      {[-1, 1].map((x) => (
        <mesh key={x} position={[x * 3.5, 2, 0]} rotation={[0, -x * Math.PI / 2, 0]}>
          <planeGeometry args={[6, 3.2]} />
          <meshPhysicalMaterial
            color="#a8c0c8"
            metalness={0.9}
            roughness={0.05}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
      <mesh ref={ghost} position={[0, 1.4, -2.5]}>
        <capsuleGeometry args={[0.2, 0.8, 4, 8]} />
        <meshStandardMaterial color="#0a0806" transparent opacity={0.55} />
      </mesh>
      <Hotspot position={[0, 1.4, 3.5]} label="ENTER" onSelect={() => goTo("hallway")} />
    </group>
  );
}

function Library() {
  const goTo = useHotelStore((s) => s.goTo);
  const setHistoryNote = useHotelStore((s) => s.setHistoryNote);
  const wood = useMemo(() => mats.wood(), []);

  return (
    <group>
      <RoomShell width={14} depth={14} height={6} wallColor="#3a281c" floorColor="#2a1a12" />
      <ambientLight intensity={0.25} color="#ffd8b0" />
      <spotLight position={[0, 5, 0]} intensity={1.3} angle={0.8} penumbra={0.5} color="#ffc080" />
      {[-5, 5].map((x) =>
        Array.from({ length: 4 }).map((_, row) => (
          <mesh key={`${x}-${row}`} position={[x, 1.2 + row * 1.1, 0]} material={wood}>
            <boxGeometry args={[1.2, 1, 10]} />
          </mesh>
        ))
      )}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh
          key={i}
          position={[-4.2, 1.5 + (i % 3) * 0.9, -4 + Math.floor(i / 3) * 2]}
          onClick={(e) => {
            e.stopPropagation();
            const notes = [
              {
                title: "Hotel Blueprint, 1921",
                body: "The basement was never on the public drawings. Only the architect kept a second key.",
              },
              {
                title: "Postcard from Room 407",
                body: "Arrived yesterday. Left tomorrow. Stayed for years.",
              },
              {
                title: "Evening Menu — Ballroom",
                body: "Music until the candles drown. Dancing optional. Leaving optional.",
              },
              {
                title: "Guest Photograph",
                body: "Faces blur after the third decade. The wallpaper remembers them better.",
              },
            ];
            setHistoryNote(notes[i % notes.length]);
          }}
        >
          <boxGeometry args={[0.2, 0.35, 0.28]} />
          <meshStandardMaterial
            color={["#6a2030", "#204060", "#3a5020", "#5a4020"][i % 4]}
            roughness={0.85}
          />
        </mesh>
      ))}
      <Dust count={140} area={[10, 5, 10]} />
      <Hotspot position={[0, 1.4, 5]} label="ENTER" onSelect={() => goTo("lobby")} />
      <Hotspot
        position={[0, 1.4, -5]}
        label="ENTER"
        onSelect={() => goTo("basement")}
      />
    </group>
  );
}

function Basement() {
  const goTo = useHotelStore((s) => s.goTo);
  const setHistoryNote = useHotelStore((s) => s.setHistoryNote);
  const setReservationOpen = useHotelStore((s) => s.setReservationOpen);

  return (
    <group>
      <RoomShell width={14} depth={16} height={4} wallColor="#2a2824" floorColor="#1a1814" />
      <ambientLight intensity={0.12} />
      <pointLight position={[2, 2, -2]} intensity={0.8} color="#ff9040" />
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[-4 + i * 1.5, 1.5, -5]}>
          <cylinderGeometry args={[0.2, 0.2, 3, 12]} />
          <meshStandardMaterial color="#5a4a3a" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.8, 2]}>
        <boxGeometry args={[4, 1.4, 1.5]} />
        <meshStandardMaterial color="#3a3028" roughness={0.8} />
      </mesh>
      <Hotspot
        position={[0, 1.2, 2]}
        label="INSPECT"
        onSelect={() =>
          setHistoryNote({
            title: "Hidden Archive",
            body: "Every key ever cut. Every reservation never kept. The hotel files itself.",
          })
        }
      />
      <Hotspot
        position={[3, 1.4, 5]}
        label="ENTER"
        onSelect={() => setReservationOpen(true)}
      />
      <Hotspot position={[0, 1.4, 6.5]} label="ENTER" onSelect={() => goTo("keys")} />
      <Dust count={80} area={[10, 3, 12]} color="#8a7a60" />
    </group>
  );
}

function Penthouse() {
  const goTo = useHotelStore((s) => s.goTo);
  const beginFinale = useHotelStore((s) => s.beginFinale);
  const architectural = useHotelStore((s) => s.architectural);

  return (
    <group>
      <RoomShell
        width={18}
        depth={14}
        height={5}
        wallColor="#1c222c"
        floorColor="#2a2430"
        architectural={architectural}
      />
      <ambientLight intensity={0.35} color="#ffd8b0" />
      <directionalLight position={[-6, 8, 2]} intensity={1.2} color="#ffb080" />
      <mesh position={[0, 2.2, -6.7]}>
        <planeGeometry args={[14, 4]} />
        <meshPhysicalMaterial
          color="#89a8c0"
          metalness={0.2}
          roughness={0.05}
          transparent
          opacity={0.4}
          transmission={0.5}
        />
      </mesh>
      {/* skyline through glass */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[-8 + i * 1.5, 1.5 + (i % 4), -8]}>
          <boxGeometry args={[1, 2 + (i % 5), 1]} />
          <meshStandardMaterial color="#121820" />
        </mesh>
      ))}
      <mesh position={[-4, 0.4, 1]}>
        <boxGeometry args={[2.5, 0.8, 1.2]} />
        <meshStandardMaterial color="#3a2030" roughness={0.9} />
      </mesh>
      <mesh position={[3.5, 0.55, 0]}>
        <boxGeometry args={[2.2, 0.15, 1.5]} />
        <meshStandardMaterial color="#1a1814" />
      </mesh>
      <mesh position={[4.2, 0.85, -0.2]} rotation={[0, 0.2, 0.4]}>
        <boxGeometry args={[1.4, 0.08, 0.35]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <pointLight position={[0, 1, 2]} intensity={1.5} color="#ff8040" distance={6} />
      <Chandelier position={[0, 4.4, 0]} />
      <Dust count={60} area={[14, 3, 10]} />
      <Hotspot position={[0, 1.5, 5]} label="ENTER" onSelect={() => goTo("rooftop")} />
      <Hotspot
        position={[0, 1.6, -5]}
        size={[3, 2, 1]}
        label="ENTER"
        onSelect={beginFinale}
      />
    </group>
  );
}

function FinaleScene() {
  const doors = useHotelStore((s) => s.elevatorDoors);
  return (
    <group>
      <RoomShell width={18} depth={22} height={6} wallColor="#cfc0ae" />
      <ambientLight intensity={0.18} color="#ffd8b0" />
      <pointLight position={[0, 4, -2]} intensity={0.7} color="#ffc090" />
      <GrandClock position={[0, 3, -9]} />
      <group position={[0, 0, 6]}>
        <ElevatorShell doors={doors} interior />
        <HotelKey position={[0, 1.1, 0.3]} hoverLabel="" />
      </group>
      <Dust count={40} area={[12, 4, 14]} />
    </group>
  );
}

function ElevatorInterior() {
  const doors = useHotelStore((s) => s.elevatorDoors);
  return (
    <group>
      <color attach="background" args={["#050403"]} />
      <ElevatorShell doors={doors} interior />
      <ambientLight intensity={0.15} />
    </group>
  );
}

export default function World() {
  const location = useHotelStore((s) => s.location);
  const textures = useSharedTextures();
  const architectural = useHotelStore((s) => s.architectural);

  return (
    <>
      <color attach="background" args={[architectural ? "#05080c" : "#0a0705"]} />
      {location === "void" || location === "elevator" ? (
        <ElevatorInterior />
      ) : null}
      {location === "lobby" && <Lobby textures={textures} />}
      {location === "reception" && <ReceptionScene textures={textures} />}
      {location === "keys" && <KeyWall />}
      {location === "room101" && <Bedroom />}
      {location === "room204" && (
        <Bedroom wall="#d8dde2" accent="#2a3a48" />
      )}
      {location === "room307" && (
        <Bedroom wall="#e6d2b0" accent="#7a2f28" />
      )}
      {location === "room407" && <Bedroom mystery accent="#4a1830" />}
      {location === "room512" && <Bedroom futuristic accent="#204060" />}
      {location === "ballroom" && <Ballroom />}
      {location === "dining" && <Dining />}
      {location === "kitchen" && <Kitchen />}
      {location === "pool" && <Pool />}
      {location === "rooftop" && <Rooftop />}
      {location === "hallway" && <Hallway />}
      {location === "mirror" && <MirrorRoom />}
      {location === "library" && <Library />}
      {location === "basement" && <Basement />}
      {location === "penthouse" && <Penthouse />}
      {location === "finale" && <FinaleScene />}
    </>
  );
}
