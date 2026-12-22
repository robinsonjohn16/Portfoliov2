"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import {
  BookShelf,
  BrassClock,
  CarriageShell,
  Conductor,
  DiningPlace,
  DoorLink,
  Dust,
  Hotspot,
  Lamp,
  Seat,
  Suitcase,
  Table,
  TrainSway,
} from "./primitives";
import { mats, PALETTE } from "./materials";
import ExteriorWorld, { TrainExteriorShot } from "./exterior";
import { useTrainStore } from "./store";
import { trainAudio } from "./audio";

function WarmLights() {
  return (
    <>
      <ambientLight intensity={0.45} color="#ffd8b0" />
      <pointLight position={[0, 2.2, 0]} intensity={1.4} color="#ffc078" distance={14} />
      <pointLight position={[0, 2.1, -3]} intensity={1.0} color="#ffb060" distance={10} />
      <pointLight position={[0, 2.1, 3]} intensity={1.0} color="#ffb060" distance={10} />
      <spotLight
        position={[0, 2.5, 2]}
        angle={0.7}
        penumbra={0.6}
        intensity={1.2}
        color="#ffe0b0"
        castShadow
      />
    </>
  );
}

function WindowBackdrop() {
  return (
    <group position={[0, 0.2, 0]}>
      <ExteriorWorld mode="window" />
    </group>
  );
}

export function StationScene() {
  const enterTrain = useTrainStore((s) => s.enterTrain);
  const wet = useMemo(() => mats.wet(), []);
  const brass = useMemo(() => mats.brass(), []);

  return (
    <group>
      <color attach="background" args={["#0a0e14"]} />
      <fog attach="fog" args={["#1a2430", 6, 28]} />
      <ambientLight intensity={0.15} color="#6a8098" />
      <directionalLight position={[-4, 8, 2]} intensity={0.35} color="#8aa0b8" />
      <spotLight
        position={[2, 5, 0]}
        angle={0.5}
        penumbra={0.7}
        intensity={2.2}
        color="#ffc080"
        castShadow
      />
      {/* platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={wet} receiveShadow>
        <planeGeometry args={[20, 30]} />
      </mesh>
      {/* station roof columns */}
      {[-6, -2, 2, 6].map((z) => (
        <mesh key={z} position={[-4, 2, z]} material={brass}>
          <cylinderGeometry args={[0.12, 0.15, 4, 12]} />
        </mesh>
      ))}
      <mesh position={[-4, 4.2, 0]}>
        <boxGeometry args={[1.2, 0.15, 18]} />
        <meshStandardMaterial color="#2a2420" />
      </mesh>
      {/* sign */}
      <group position={[0, 3.2, -6]}>
        <mesh>
          <boxGeometry args={[3.2, 0.9, 0.12]} />
          <meshStandardMaterial color="#1a1410" />
        </mesh>
        <Text
          position={[0, 0.15, 0.08]}
          fontSize={0.22}
          color="#e8d4a8"
          anchorX="center"
          font={undefined}
        >
          PLATFORM 09
        </Text>
        <Text
          position={[0, -0.2, 0.08]}
          fontSize={0.14}
          color="#a89878"
          anchorX="center"
        >
          TIME  00:00
        </Text>
      </group>
      {/* benches */}
      {[-3, 0, 3].map((z) => (
        <group key={z} position={[2.5, 0, z]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.5, 0.08, 1.4]} />
            <meshStandardMaterial color="#3a2818" />
          </mesh>
          <mesh position={[0.2, 0.7, 0]}>
            <boxGeometry args={[0.08, 0.55, 1.4]} />
            <meshStandardMaterial color="#3a2818" />
          </mesh>
        </group>
      ))}
      <Suitcase position={[1.8, 0.2, 1.2]} rotation={[0, 0.4, 0]} />
      <Suitcase position={[2.1, 0.2, 1.6]} rotation={[0, -0.2, 0]} />
      {/* train side silhouette */}
      <mesh position={[-1.5, 1.2, 0]} castShadow>
        <boxGeometry args={[2.2, 2.4, 16]} />
        <meshStandardMaterial color="#1a120e" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* open door light */}
      <mesh position={[-0.3, 1.1, 0]}>
        <boxGeometry args={[0.1, 2.1, 1.1]} />
        <meshStandardMaterial
          color="#1a1208"
          emissive="#ffc078"
          emissiveIntensity={1.5}
        />
      </mesh>
      <Conductor
        position={[0.4, 0, 0]}
        onSpeak={() => {
          trainAudio.door();
          enterTrain();
        }}
      />
      <Hotspot
        position={[-0.2, 1.1, 0]}
        size={[1.2, 2.4, 1.4]}
        label="ENTER"
        onSelect={() => {
          trainAudio.door();
          enterTrain();
        }}
      />
      <Dust count={80} area={[12, 4, 16]} color="#8aa0b8" />
    </group>
  );
}

export function CabinScene() {
  const clockRunning = useTrainStore((s) => s.clockRunning);
  const startClock = useTrainStore((s) => s.startClock);
  const setInspectNote = useTrainStore((s) => s.setInspectNote);
  const beginJourney = useTrainStore((s) => s.beginJourney);
  const phase = useTrainStore((s) => s.phase);
  const leather = useMemo(() => mats.leather(), []);

  return (
    <TrainSway>
      <CarriageShell depth={8} />
      <WarmLights />
      <WindowBackdrop />
      {/* bed */}
      <mesh position={[0.7, 0.4, -1.5]} castShadow material={leather}>
        <boxGeometry args={[1.3, 0.35, 2.2]} />
      </mesh>
      <mesh position={[0.7, 0.65, -2.3]}>
        <boxGeometry args={[1.1, 0.2, 0.4]} />
        <meshStandardMaterial color={PALETTE.cream} roughness={0.9} />
      </mesh>
      <Seat position={[-0.9, 0, 1.2]} rotation={[0, 0.4, 0]} />
      <Table position={[-0.9, 0, 2]} />
      <Lamp position={[-0.9, 0.78, 2]} />
      <Suitcase position={[0.9, 0.2, 2.2]} />
      <BrassClock
        position={[-1.35, 1.6, 0]}
        running={clockRunning}
        onClick={() => {
          startClock();
          if (phase === "boarding") beginJourney();
          setInspectNote({
            title: "BRASS CLOCK",
            body: "Stopped at 11:11 for as long as anyone can remember. Until now.",
          });
          trainAudio.horn();
        }}
      />
      {/* notebook / tea */}
      <mesh position={[-0.7, 0.78, 1.85]}>
        <boxGeometry args={[0.2, 0.02, 0.28]} />
        <meshStandardMaterial color="#2a3040" />
      </mesh>
      <mesh position={[-1.05, 0.8, 1.9]}>
        <cylinderGeometry args={[0.05, 0.04, 0.08, 12]} />
        <meshStandardMaterial color="#efe4d2" />
      </mesh>
      <DoorLink position={[0, 1.1, 3.9]} to="lounge" label="ENTER" />
      <Dust count={60} area={[3, 2, 6]} />
    </TrainSway>
  );
}

export function LoungeScene() {
  return (
    <TrainSway>
      <CarriageShell />
      <WarmLights />
      <WindowBackdrop />
      {[-3, -1, 1, 3].map((z, i) => (
        <group key={z}>
          <Seat position={[-0.9, 0, z]} rotation={[0, Math.PI / 2, 0]} />
          <Seat position={[0.9, 0, z]} rotation={[0, -Math.PI / 2, 0]} />
          <Table position={[0, 0, z]} />
          <Lamp position={[0, 0.78, z]} />
        </group>
      ))}
      <DoorLink position={[0, 1.1, -5.9]} to="cabin" />
      <DoorLink position={[0, 1.1, 5.9]} to="dining" />
      <Dust count={90} />
    </TrainSway>
  );
}

export function DiningScene() {
  const setInspectNote = useTrainStore((s) => s.setInspectNote);
  return (
    <TrainSway>
      <CarriageShell depth={14} />
      <WarmLights />
      <WindowBackdrop />
      <Table position={[0, 0, 0]} long />
      <Table position={[0, 0, -3.5]} long />
      <Table position={[0, 0, 3.5]} long />
      {[-3.5, 0, 3.5].map((z) => (
        <group key={z}>
          <Seat position={[-1.1, 0, z - 0.5]} />
          <Seat position={[-1.1, 0, z + 0.5]} />
          <Seat position={[1.1, 0, z - 0.5]} rotation={[0, Math.PI, 0]} />
          <Seat position={[1.1, 0, z + 0.5]} rotation={[0, Math.PI, 0]} />
          <DiningPlace position={[-0.4, 0.76, z]} />
          <DiningPlace position={[0.4, 0.76, z]} />
          <Lamp position={[0, 1.9, z]} />
        </group>
      ))}
      <Hotspot
        position={[-0.4, 0.9, 0]}
        size={[0.4, 0.4, 0.4]}
        label="INSPECT"
        onSelect={() =>
          setInspectNote({
            title: "TONIGHT'S SERVICE",
            body: "Consommé. Silence. A wine that tastes like rain on brass.",
          })
        }
      />
      <Hotspot
        position={[0.55, 0.9, 0]}
        size={[0.35, 0.4, 0.35]}
        label="INSPECT"
        onSelect={() =>
          setInspectNote({
            title: "CRYSTAL",
            body: "The glass vibrates with the rails. It has never spilled.",
          })
        }
      />
      <DoorLink position={[0, 1.1, -6.9]} to="lounge" />
      <DoorLink position={[0, 1.1, 6.9]} to="library" />
      <Dust count={70} color="#e8d8b0" />
    </TrainSway>
  );
}

export function LibraryScene() {
  const setBookOpen = useTrainStore((s) => s.setBookOpen);
  const setMapOpen = useTrainStore((s) => s.setMapOpen);
  const journey = useTrainStore((s) => s.journey);
  const wood = useMemo(() => mats.wood(), []);

  return (
    <TrainSway>
      <CarriageShell />
      <WarmLights />
      <WindowBackdrop />
      <BookShelf position={[-1.4, 1.1, 0]} width={0.4} />
      <BookShelf position={[1.4, 1.1, 0]} width={0.4} />
      <Seat position={[-0.6, 0, 1.5]} rotation={[0, 0.3, 0]} />
      <Seat position={[0.6, 0, -1.2]} rotation={[0, -0.5, 0]} />
      <Lamp position={[-0.6, 0.9, 2.1]} />
      <Table position={[0, 0, 0]} />
      {/* globe */}
      <mesh position={[0.9, 1.1, 2]} castShadow>
        <sphereGeometry args={[0.28, 24, 24]} />
        <meshStandardMaterial color="#2a4a58" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0.9, 0.75, 2]} material={wood}>
        <cylinderGeometry args={[0.08, 0.12, 0.3, 12]} />
      </mesh>
      {/* wall map */}
      <mesh position={[0, 1.7, -5.7]}>
        <planeGeometry args={[2.4, 1.4]} />
        <meshStandardMaterial color="#d4c4a0" roughness={0.85} />
      </mesh>
      <Hotspot
        position={[0, 1.7, -5.5]}
        size={[2.2, 1.2, 0.4]}
        label="EXPLORE"
        onSelect={() => setMapOpen(true)}
      />
      <Hotspot
        position={[0, 0.9, 0]}
        size={[0.5, 0.4, 0.5]}
        label="READ"
        onSelect={() => setBookOpen(true)}
      />
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[0.28, 0.04, 0.36]} />
        <meshStandardMaterial color="#3a2030" />
      </mesh>
      {/* route line indicator on map via journey */}
      <mesh position={[-0.8 + journey * 1.6, 1.7, -5.65]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial
          color="#8a2030"
          emissive="#8a2030"
          emissiveIntensity={0.8}
        />
      </mesh>
      <DoorLink position={[0, 1.1, -5.9]} to="dining" />
      <DoorLink position={[0, 1.1, 5.9]} to="observation" />
      <Dust count={100} />
    </TrainSway>
  );
}

export function ObservationScene() {
  const setExteriorView = useTrainStore((s) => s.setExteriorView);
  const exteriorView = useTrainStore((s) => s.exteriorView);
  const claimTicket = useTrainStore((s) => s.claimTicket);
  const ticketClaimed = useTrainStore((s) => s.ticketClaimed);
  const setOverlay = useTrainStore((s) => s.setOverlay);
  const meetConductor = useTrainStore((s) => s.meetConductor);
  const phase = useTrainStore((s) => s.phase);
  const journey = useTrainStore((s) => s.journey);

  if (exteriorView) {
    return (
      <group>
        <TrainExteriorShot />
        <Hotspot
          position={[0, 1.5, 2]}
          size={[2, 2, 2]}
          label="ENTER"
          onSelect={() => setExteriorView(false)}
        />
      </group>
    );
  }

  return (
    <TrainSway>
      <CarriageShell depth={10} glassRoof windows={false} setBackground={false} />
      <ambientLight intensity={0.18} color="#c8d8f0" />
      <ExteriorWorld mode="observation" />
      <Seat position={[-1, 0, 2]} />
      <Seat position={[1, 0, 2]} />
      <Seat position={[-1, 0, -2]} />
      <Seat position={[1, 0, -2]} />
      <Hotspot
        position={[0, 1.6, 0]}
        size={[2, 1.5, 2]}
        label="LOOK"
        onSelect={() => setExteriorView(true)}
      />
      {(phase === "conductor" || journey > 0.72) && (
        <Conductor
          position={[0, 0, -3.5]}
          onSpeak={() => {
            meetConductor();
            setOverlay({
              visible: true,
              mode: "whisper",
              title: "YOU'VE BEEN ON THIS TRAIN BEFORE.",
              subtitle: "",
            });
            setTimeout(() => {
              claimTicket();
              setOverlay({
                visible: true,
                mode: "whisper",
                title: "DESTINATION: HOME",
                subtitle: "DATE: UNKNOWN",
              });
            }, 2800);
            setTimeout(() => {
              useTrainStore.getState().hideOverlay();
            }, 5600);
          }}
        />
      )}
      <DoorLink position={[0, 1.1, 4.9]} to="library" />
      <DoorLink position={[0, 1.1, -4.9]} to="engineering" label="ENTER" />
      {ticketClaimed && (
        <DoorLink position={[1.2, 1.1, -4.5]} to="unknown" label="ENTER" />
      )}
      <Dust count={40} color="#c8d8f0" />
    </TrainSway>
  );
}

export function EngineeringScene() {
  const speed = useTrainStore((s) => s.speed);
  const steel = useMemo(() => mats.steel(), []);
  const brass = useMemo(() => mats.brass(), []);

  return (
    <TrainSway>
      <CarriageShell dark windows={false} />
      <ambientLight intensity={0.12} color="#6080a0" />
      <pointLight position={[0, 2, 0]} intensity={0.8 + speed} color="#ff8040" distance={8} />
      {/* boilers / pistons */}
      {[-2, 0, 2].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 1.1, 0]} material={steel} castShadow>
            <cylinderGeometry args={[0.55, 0.6, 1.8, 16]} />
          </mesh>
          <mesh position={[0.9, 0.8, 0]} material={brass}>
            <boxGeometry args={[0.3, 0.3, 0.8]} />
          </mesh>
          <Piston position={[-0.9, 0.6, 0]} />
        </group>
      ))}
      <mesh position={[0, 0.3, 0]} material={steel}>
        <boxGeometry args={[2.8, 0.2, 8]} />
      </mesh>
      <DoorLink position={[0, 1.1, -5.9]} to="observation" />
      <DoorLink position={[0, 1.1, 5.9]} to="sleeper" />
      <Dust count={140} area={[3, 2.5, 10]} color="#ffaa66" />
    </TrainSway>
  );
}

function Piston({ position }) {
  const ref = useRef();
  const speed = useTrainStore((s) => s.speed);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y =
      position[1] + Math.sin(state.clock.elapsedTime * (4 + speed * 10)) * 0.15;
  });
  return (
    <mesh ref={ref} position={position}>
      <cylinderGeometry args={[0.12, 0.12, 0.8, 12]} />
      <meshStandardMaterial color="#8a6a32" metalness={0.85} roughness={0.3} />
    </mesh>
  );
}

export function SleeperScene() {
  const leather = useMemo(() => mats.leather(), []);
  return (
    <TrainSway>
      <CarriageShell depth={10} />
      <WarmLights />
      <WindowBackdrop />
      {[-3, 0, 3].map((z) => (
        <group key={z}>
          <mesh position={[-0.9, 1.4, z]} material={leather} castShadow>
            <boxGeometry args={[1.1, 0.25, 2]} />
          </mesh>
          <mesh position={[0.9, 1.4, z]} material={leather} castShadow>
            <boxGeometry args={[1.1, 0.25, 2]} />
          </mesh>
          <mesh position={[-0.9, 0.4, z]} material={leather}>
            <boxGeometry args={[1.1, 0.25, 2]} />
          </mesh>
          <Curtain position={[-1.55, 1.5, z]} />
          <Curtain position={[1.55, 1.5, z]} />
        </group>
      ))}
      <DoorLink position={[0, 1.1, -4.9]} to="engineering" />
      <DoorLink position={[0, 1.1, 4.9]} to="observation" />
      <Dust count={50} />
    </TrainSway>
  );
}

function Curtain({ position }) {
  return (
    <mesh position={position}>
      <boxGeometry args={[0.08, 1.6, 1.8]} />
      <meshStandardMaterial color={PALETTE.velvet} roughness={0.95} />
    </mesh>
  );
}

export function UnknownScene() {
  const beginFinale = useTrainStore((s) => s.beginFinale);
  return (
    <group>
      <color attach="background" args={["#000"]} />
      <ambientLight intensity={0.05} />
      <mesh position={[0, 1.2, -6]}>
        <boxGeometry args={[1.2, 2.4, 0.1]} />
        <meshStandardMaterial
          color="#111"
          emissive="#e8d4a8"
          emissiveIntensity={0.15}
        />
      </mesh>
      <Hotspot
        position={[0, 1.2, -5.8]}
        size={[1.4, 2.6, 1]}
        label="ENTER"
        onSelect={() => {
          trainAudio.door();
          beginFinale();
        }}
      />
      <Text
        position={[0, 2.6, -5.9]}
        fontSize={0.2}
        color="#c4a15a"
        anchorX="center"
      >
        08
      </Text>
    </group>
  );
}

export function WhiteFinaleScene() {
  const setCredits = useTrainStore((s) => s.setCredits);
  const finaleSaid = useRef(false);

  return (
    <group>
      <color attach="background" args={["#f2f0ea"]} />
      <ambientLight intensity={1.2} color="#ffffff" />
      <fog attach="fog" args={["#f2f0ea", 4, 40]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#f2f0ea" />
      </mesh>
      <mesh position={[0, 0.8, -18]}>
        <boxGeometry args={[1.4, 1.2, 8]} />
        <meshStandardMaterial color="#2a1a12" />
      </mesh>
      <Conductor
        position={[1.5, 0, -10]}
        onSpeak={() => {
          if (finaleSaid.current) return;
          finaleSaid.current = true;
          useTrainStore.getState().setOverlay({
            visible: true,
            mode: "whisper",
            title: "EVERY PASSENGER GETS OFF EVENTUALLY.",
            subtitle: "",
          });
          setTimeout(() => {
            trainAudio.horn();
            useTrainStore.getState().setOverlay({
              visible: true,
              mode: "finale",
              title: "THE LAST TRAIN",
              subtitle: "",
            });
          }, 3200);
          setTimeout(() => {
            useTrainStore.getState().setOverlay({
              visible: true,
              mode: "finale",
              title: "THANK YOU FOR TRAVELING.",
              subtitle: "DESTINATION REACHED.",
            });
            setCredits();
          }, 6500);
        }}
      />
      <Text position={[0, 2.2, -8]} fontSize={0.18} color="#6a5a48" anchorX="center">
        Approach the conductor
      </Text>
    </group>
  );
}

export function VoidScene() {
  return (
    <group>
      <color attach="background" args={["#000"]} />
    </group>
  );
}
