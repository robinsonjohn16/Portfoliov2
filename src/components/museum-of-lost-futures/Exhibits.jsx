"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Text } from "@react-three/drei";
import { mats } from "./materials";
import { EXHIBITS, useMuseumStore } from "./store";
import {
  playMechanGearBurst,
  playPrint,
  playSteam,
  playThunder,
} from "./audio";

function Gear({ radius = 0.5, teeth = 12, speed = 1, ...props }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * speed;
  });
  return (
    <group ref={ref} {...props}>
      <mesh material={mats.agedBrass()} castShadow>
        <cylinderGeometry args={[radius, radius, 0.12, teeth]} />
      </mesh>
      <mesh material={mats.bronze()}>
        <cylinderGeometry args={[radius * 0.25, radius * 0.25, 0.18, 12]} />
      </mesh>
    </group>
  );
}

function SpotlightFocus({ target, active, color = "#f0d8a8" }) {
  const light = useRef();
  useFrame(() => {
    if (!light.current) return;
    light.current.intensity = THREE.MathUtils.lerp(
      light.current.intensity,
      active ? 3.5 : 0.2,
      0.08
    );
  });
  return (
    <spotLight
      ref={light}
      position={[target[0], target[1] + 6, target[2] + 4]}
      angle={0.35}
      penumbra={0.55}
      intensity={0.2}
      color={color}
      castShadow
    />
  );
}

function ExhibitShell({ exhibit, children, onActivate }) {
  const setHoverCursor = useMuseumStore((s) => s.setHoverCursor);
  const goToExhibit = useMuseumStore((s) => s.goToExhibit);
  const activeExhibit = useMuseumStore((s) => s.activeExhibit);
  const phase = useMuseumStore((s) => s.phase);
  const active = activeExhibit === exhibit.id;
  const group = useRef();

  useFrame((state) => {
    if (!group.current) return;
    if (active) {
      group.current.position.y =
        exhibit.position[1] + Math.sin(state.clock.elapsedTime * 0.8) * 0.03;
    }
  });

  return (
    <group
      ref={group}
      position={exhibit.position}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (phase === "explore" || phase === "exhibit") {
          setHoverCursor(exhibit.cursor);
        }
      }}
      onPointerOut={() => setHoverCursor(null)}
      onClick={(e) => {
        e.stopPropagation();
        if (phase === "explore") goToExhibit(exhibit.id);
        else if (phase === "exhibit" && active) onActivate?.();
      }}
    >
      <SpotlightFocus
        target={[0, 1.5, 0]}
        active={active}
        color={exhibit.accent}
      />
      {children}
      {active && (
        <Text
          position={[0, -0.3, 2.2]}
          fontSize={0.18}
          color="#c4893a"
          anchorX="center"
          font={undefined}
        >
          {`EXHIBIT ${exhibit.code}`}
        </Text>
      )}
    </group>
  );
}

function MemoryEngine({ exhibit }) {
  const activated = useMuseumStore((s) => s.activated[exhibit.id]);
  const activateExhibit = useMuseumStore((s) => s.activateExhibit);
  const cylinder = useRef();
  const hologram = useRef();
  const steam = useRef();

  useFrame((state, dt) => {
    const speed = activated ? 2.5 : 0.4;
    if (cylinder.current) cylinder.current.rotation.y += dt * speed;
    if (hologram.current) {
      hologram.current.visible = !!activated;
      hologram.current.rotation.y = state.clock.elapsedTime;
      hologram.current.scale.setScalar(
        activated ? 1 + Math.sin(state.clock.elapsedTime * 3) * 0.08 : 0.01
      );
    }
    if (steam.current && activated) {
      steam.current.position.y = 2.2 + (state.clock.elapsedTime % 2) * 0.4;
      steam.current.material.opacity = 0.25 * (1 - (state.clock.elapsedTime % 2) / 2);
    }
  });

  return (
    <ExhibitShell
      exhibit={exhibit}
      onActivate={() => {
        activateExhibit(exhibit.id);
        playMechanGearBurst();
        playSteam();
      }}
    >
      <mesh position={[0, 0.35, 0]} material={mats.wood()} castShadow>
        <boxGeometry args={[3.6, 0.7, 2.4]} />
      </mesh>
      <mesh position={[0, 0.75, 0]} material={mats.agedBrass()} castShadow>
        <boxGeometry args={[3.2, 0.12, 2.1]} />
      </mesh>
      <mesh position={[0, 1.5, 0]} material={mats.bronze()} castShadow>
        <boxGeometry args={[2.6, 1.35, 1.7]} />
      </mesh>
      <Gear position={[-0.95, 1.55, 1.0]} radius={0.5} speed={activated ? 3 : 0.6} />
      <Gear position={[0.85, 1.75, 0.95]} radius={0.32} speed={activated ? -4 : -0.8} />
      <Gear position={[0.2, 1.35, 1.05]} radius={0.22} speed={activated ? 5 : 1} />
      <group ref={cylinder} position={[0.15, 2.45, 0]}>
        <mesh material={mats.glassTint("#c4893a")}>
          <cylinderGeometry args={[0.38, 0.38, 1.5, 28]} />
        </mesh>
        <mesh position={[0, 0.85, 0]} material={mats.agedBrass()}>
          <cylinderGeometry args={[0.42, 0.42, 0.1, 20]} />
        </mesh>
        <mesh position={[0, -0.85, 0]} material={mats.agedBrass()}>
          <cylinderGeometry args={[0.42, 0.42, 0.1, 20]} />
        </mesh>
      </group>
      {[-0.7, 0, 0.7].map((x) => (
        <mesh key={x} position={[x, 2.2, -0.55]} material={mats.agedBrass()}>
          <cylinderGeometry args={[0.045, 0.045, 1.4, 8]} />
        </mesh>
      ))}
      <mesh position={[-1.15, 1.9, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.steel()}>
        <torusGeometry args={[0.4, 0.045, 8, 28]} />
      </mesh>
      <mesh position={[1.2, 1.4, 0.2]} material={mats.oxidized()}>
        <boxGeometry args={[0.35, 0.5, 0.35]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={`g-${i}`}
          position={[-1.1 + i * 0.35, 0.95, 1.05]}
          material={mats.emissive(activated ? "#c4893a" : "#4a3a20", 0.6)}
        >
          <cylinderGeometry args={[0.06, 0.06, 0.04, 12]} />
        </mesh>
      ))}
      <mesh ref={hologram} position={[0, 3.6, 0]} material={mats.emissive("#f0c878", 1.2)}>
        <octahedronGeometry args={[0.55, 0]} />
      </mesh>
      <mesh ref={steam} position={[0.9, 2.3, 0.45]} material={mats.emissive("#ddd0c0", 0.2)}>
        <sphereGeometry args={[0.22, 8, 8]} />
      </mesh>
      <pointLight position={[0, 2.6, 0]} intensity={activated ? 2.4 : 0.55} color="#c4893a" distance={9} />
    </ExhibitShell>
  );
}

function DreamRecorder({ exhibit }) {
  const activated = useMuseumStore((s) => s.activated[exhibit.id]);
  const activateExhibit = useMuseumStore((s) => s.activateExhibit);
  const fragments = useRef();

  useFrame((state) => {
    if (!fragments.current) return;
    fragments.current.visible = !!activated;
    fragments.current.rotation.y = state.clock.elapsedTime * 0.4;
    fragments.current.children.forEach((c, i) => {
      c.position.y = Math.sin(state.clock.elapsedTime * 1.5 + i) * 0.4;
    });
  });

  return (
    <ExhibitShell
      exhibit={exhibit}
      onActivate={() => {
        activateExhibit(exhibit.id);
        playMechanGearBurst();
      }}
    >
      <mesh position={[0, 0.3, 0]} material={mats.wood()} castShadow>
        <boxGeometry args={[2.4, 0.5, 2]} />
      </mesh>
      <mesh position={[0, 1.6, 0]} material={mats.agedBrass()} castShadow>
        <sphereGeometry args={[0.7, 24, 16]} />
      </mesh>
      <mesh position={[0, 1.6, 0.55]} material={mats.glassTint("#2a4a8a")}>
        <cylinderGeometry args={[0.35, 0.4, 0.3, 16]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[-0.8 + i * 0.8, 0.9, 0.7]}
          material={mats.glassTint("#4a6aaa")}
        >
          <cylinderGeometry args={[0.1, 0.1, 0.8, 12]} />
        </mesh>
      ))}
      <mesh position={[0.9, 1.2, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.rubber()}>
        <cylinderGeometry args={[0.25, 0.25, 0.15, 16]} />
      </mesh>
      <group ref={fragments} position={[0, 2.8, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            position={[
              Math.cos((i / 5) * Math.PI * 2) * 1.2,
              0,
              Math.sin((i / 5) * Math.PI * 2) * 1.2,
            ]}
            material={mats.emissive("#6a90ff", 0.9)}
          >
            <planeGeometry args={[0.6, 0.4]} />
          </mesh>
        ))}
      </group>
      <pointLight position={[0, 2, 1]} intensity={activated ? 2.5 : 0.3} color="#2a4a8a" distance={10} />
    </ExhibitShell>
  );
}

function Teleporter({ exhibit }) {
  const activated = useMuseumStore((s) => s.activated[exhibit.id]);
  const teleporterSide = useMuseumStore((s) => s.teleporterSide);
  const setTeleporterSide = useMuseumStore((s) => s.setTeleporterSide);
  const activateExhibit = useMuseumStore((s) => s.activateExhibit);
  const orb = useRef();
  const fieldA = useRef();
  const fieldB = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (orb.current) {
      const side = teleporterSide === "a" ? 0 : 1;
      const target = side === 0 ? [0, 1.2, 0] : [8, 1.2, -4];
      orb.current.position.lerp(new THREE.Vector3(...target), activated ? 0.08 : 0.02);
      orb.current.visible = true;
      if (activated) orb.current.rotation.y = t * 2;
    }
    if (fieldA.current) {
      fieldA.current.material.opacity = activated && teleporterSide === "a" ? 0.45 : 0.12;
      fieldA.current.scale.y = 1 + Math.sin(t * 4) * 0.1;
    }
    if (fieldB.current) {
      fieldB.current.material.opacity = activated && teleporterSide === "b" ? 0.45 : 0.12;
      fieldB.current.scale.y = 1 + Math.cos(t * 4) * 0.1;
    }
  });

  const fieldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#8ac0ff",
        emissive: "#4a80ff",
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.15,
      }),
    []
  );

  return (
    <ExhibitShell
      exhibit={exhibit}
      onActivate={() => {
        activateExhibit(exhibit.id);
        setTeleporterSide(teleporterSide === "a" ? "b" : "a");
        playMechanGearBurst();
      }}
    >
      <mesh position={[0, 0.15, 0]} material={mats.chrome()} castShadow>
        <cylinderGeometry args={[1.4, 1.5, 0.25, 32]} />
      </mesh>
      <mesh ref={fieldA} position={[0, 1.3, 0]} material={fieldMat}>
        <cylinderGeometry args={[1.1, 1.1, 2.4, 24, 1, true]} />
      </mesh>
      <mesh position={[0, 0.5, 1.2]} material={mats.agedBrass()}>
        <boxGeometry args={[0.8, 0.6, 0.4]} />
      </mesh>
      {/* second pad */}
      <mesh position={[8, 0.15, -4]} material={mats.chrome()} castShadow>
        <cylinderGeometry args={[1.4, 1.5, 0.25, 32]} />
      </mesh>
      <mesh ref={fieldB} position={[8, 1.3, -4]} material={fieldMat.clone()}>
        <cylinderGeometry args={[1.1, 1.1, 2.4, 24, 1, true]} />
      </mesh>
      <mesh ref={orb} position={[0, 1.2, 0]} material={mats.emissive("#f0d8a8", 1)}>
        <icosahedronGeometry args={[0.35, 0]} />
      </mesh>
    </ExhibitShell>
  );
}

function AnalogAI({ exhibit }) {
  const activated = useMuseumStore((s) => s.activated[exhibit.id]);
  const activateExhibit = useMuseumStore((s) => s.activateExhibit);
  const [printVisible, setPrintVisible] = useState(false);
  const disks = useRef([]);
  const paper = useRef();

  useFrame((_, dt) => {
    disks.current.forEach((d, i) => {
      if (d) d.rotation.z += dt * (activated ? 1.5 + i * 0.3 : 0.2);
    });
    if (paper.current && activated) {
      paper.current.position.y = THREE.MathUtils.lerp(
        paper.current.position.y,
        1.6,
        0.02
      );
    }
  });

  return (
    <ExhibitShell
      exhibit={exhibit}
      onActivate={() => {
        activateExhibit(exhibit.id);
        playPrint();
        setPrintVisible(true);
      }}
    >
      <mesh position={[0, 1.5, 0]} material={mats.steel()} castShadow>
        <boxGeometry args={[5, 3, 2.5]} />
      </mesh>
      {[-1.5, -0.5, 0.5, 1.5].map((x, i) => (
        <mesh
          key={x}
          ref={(el) => (disks.current[i] = el)}
          position={[x, 2.2, 1.3]}
          material={mats.oxidized()}
        >
          <cylinderGeometry args={[0.35, 0.35, 0.08, 24]} />
        </mesh>
      ))}
      {Array.from({ length: 24 }).map((_, i) => (
        <mesh
          key={i}
          position={[-2 + (i % 8) * 0.5, 0.4 + Math.floor(i / 8) * 0.35, 1.3]}
          material={mats.emissive(activated && i % 3 === 0 ? "#6ec8ff" : "#304050", 0.5)}
        >
          <boxGeometry args={[0.12, 0.12, 0.08]} />
        </mesh>
      ))}
      <mesh position={[0, 0.8, 1.4]} material={mats.chrome()}>
        <boxGeometry args={[1.2, 0.3, 0.5]} />
      </mesh>
      <mesh
        ref={paper}
        position={[0, 0.9, 1.7]}
        material={mats.paper()}
        visible={printVisible || activated}
      >
        <boxGeometry args={[0.9, 0.02, 0.7]} />
      </mesh>
      <pointLight position={[0, 2, 2]} intensity={activated ? 1.5 : 0.4} color="#d0d6de" />
    </ExhibitShell>
  );
}

function WeatherMachine({ exhibit }) {
  const activated = useMuseumStore((s) => s.activated[exhibit.id]);
  const activateExhibit = useMuseumStore((s) => s.activateExhibit);
  const cloud = useRef();
  const rain = useRef();
  const bolt = useRef();

  const rainPos = useMemo(() => {
    const n = 200;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 3;
      arr[i * 3 + 1] = Math.random() * 3;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    return arr;
  }, []);

  useFrame((state, dt) => {
    if (cloud.current) {
      cloud.current.rotation.y += dt * 0.2;
      cloud.current.scale.setScalar(activated ? 1.2 + Math.sin(state.clock.elapsedTime) * 0.1 : 0.6);
    }
    if (rain.current) {
      rain.current.visible = !!activated;
      if (activated) {
        const pos = rain.current.geometry.attributes.position.array;
        for (let i = 0; i < pos.length; i += 3) {
          pos[i + 1] -= dt * 3;
          if (pos[i + 1] < 0) pos[i + 1] = 3;
        }
        rain.current.geometry.attributes.position.needsUpdate = true;
      }
    }
    if (bolt.current) {
      bolt.current.visible = activated && Math.sin(state.clock.elapsedTime * 11) > 0.92;
    }
  });

  return (
    <ExhibitShell
      exhibit={exhibit}
      onActivate={() => {
        activateExhibit(exhibit.id);
        playThunder();
        playSteam();
      }}
    >
      <mesh position={[0, 0.4, 0]} material={mats.steel()} castShadow>
        <cylinderGeometry args={[2, 2.2, 0.8, 32]} />
      </mesh>
      <mesh position={[0, 2.2, 0]} material={mats.glass()} castShadow>
        <sphereGeometry args={[1.8, 32, 24]} />
      </mesh>
      <mesh ref={cloud} position={[0, 2.4, 0]} material={mats.emissive("#e8f0ff", 0.3)}>
        <sphereGeometry args={[0.9, 16, 12]} />
      </mesh>
      <points ref={rain} position={[0, 1.2, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[rainPos, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.05} color="#a8c8ff" transparent opacity={0.7} />
      </points>
      <mesh ref={bolt} position={[0.3, 2.5, 0]} material={mats.emissive("#ffffff", 3)}>
        <boxGeometry args={[0.05, 1.2, 0.05]} />
      </mesh>
      <Gear position={[-1.5, 1, 1.2]} radius={0.4} speed={activated ? 2 : 0.3} />
      <pointLight position={[0, 3, 0]} intensity={activated ? 4 : 0.5} color="#e8f0ff" distance={12} />
    </ExhibitShell>
  );
}

function MemoryMarket({ exhibit }) {
  const activated = useMuseumStore((s) => s.activated[exhibit.id]);
  const activateExhibit = useMuseumStore((s) => s.activateExhibit);
  const setHoverCursor = useMuseumStore((s) => s.setHoverCursor);
  const capsules = useMemo(() => {
    const list = [];
    for (let i = 0; i < 48; i++) {
      const col = i % 8;
      const row = Math.floor(i / 8);
      list.push({
        id: i,
        x: -3.5 + col * 1,
        y: 0.8 + row * 0.9,
        z: -0.5,
        special: i === 27,
      });
    }
    return list;
  }, []);

  return (
    <ExhibitShell
      exhibit={exhibit}
      onActivate={() => {
        activateExhibit(exhibit.id);
      }}
    >
      <mesh position={[0, 3, -1]} material={mats.darkStone()} castShadow>
        <boxGeometry args={[9, 7, 1]} />
      </mesh>
      {capsules.map((c) => (
        <mesh
          key={c.id}
          position={[c.x, c.y, c.z]}
          material={mats.glassTint(c.special ? "#ffd080" : "#6ec8ff")}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoverCursor(c.special ? "INSPECT" : "INSPECT");
          }}
          onPointerOut={() => setHoverCursor(null)}
          onClick={(e) => {
            e.stopPropagation();
            activateExhibit(exhibit.id);
          }}
        >
          <capsuleGeometry args={[0.18, 0.35, 4, 8]} />
        </mesh>
      ))}
      {activated && (
        <Text
          position={[0, 6.2, 0.5]}
          fontSize={0.22}
          color="#ffd080"
          anchorX="center"
        >
          YOUR FIRST MEMORY
        </Text>
      )}
      <pointLight position={[0, 3, 2]} intensity={1.2} color="#6ec8ff" distance={14} />
    </ExhibitShell>
  );
}

function HumanReplacement({ exhibit }) {
  const activated = useMuseumStore((s) => s.activated[exhibit.id]);
  const activateExhibit = useMuseumStore((s) => s.activateExhibit);
  const head = useRef();
  const eyes = useRef();

  useFrame((state) => {
    if (!head.current) return;
    const world = new THREE.Vector3();
    head.current.getWorldPosition(world);
    const dx = state.camera.position.x - world.x;
    const dz = state.camera.position.z - world.z;
    const yaw = Math.atan2(dx, dz);
    head.current.rotation.y = THREE.MathUtils.lerp(
      head.current.rotation.y,
      THREE.MathUtils.clamp(yaw, -0.7, 0.7),
      0.04
    );
    if (eyes.current) {
      eyes.current.material.emissiveIntensity = activated
        ? 0.8 + Math.sin(state.clock.elapsedTime * 2) * 0.2
        : 0.15;
    }
  });

  return (
    <ExhibitShell
      exhibit={exhibit}
      onActivate={() => activateExhibit(exhibit.id)}
    >
      <mesh position={[0, 0.9, 0]} material={mats.rubber()} castShadow>
        <capsuleGeometry args={[0.35, 1.1, 8, 16]} />
      </mesh>
      <group ref={head} position={[0, 2.0, 0]}>
        <mesh material={mats.rubber()} castShadow>
          <sphereGeometry args={[0.32, 24, 20]} />
        </mesh>
        <mesh
          ref={eyes}
          position={[0, 0.05, 0.28]}
          material={mats.emissive("#c8d0d8", 0.15)}
        >
          <boxGeometry args={[0.28, 0.06, 0.04]} />
        </mesh>
      </group>
      <mesh position={[0, 0.15, 0]} material={mats.marble()}>
        <cylinderGeometry args={[0.7, 0.8, 0.2, 24]} />
      </mesh>
    </ExhibitShell>
  );
}

function LastPhotograph({ exhibit }) {
  const activated = useMuseumStore((s) => s.activated[exhibit.id]);
  const activateExhibit = useMuseumStore((s) => s.activateExhibit);
  const photo = useRef();

  useFrame((state) => {
    if (photo.current && activated) {
      photo.current.material.emissiveIntensity =
        0.3 + Math.sin(state.clock.elapsedTime * 1.5) * 0.15;
    }
  });

  return (
    <ExhibitShell
      exhibit={exhibit}
      onActivate={() => activateExhibit(exhibit.id)}
    >
      <mesh position={[0, 1.2, 0]} material={mats.chrome()} castShadow>
        <boxGeometry args={[2.2, 2.6, 0.8]} />
      </mesh>
      <mesh position={[0, 1.2, 0.42]} material={mats.glass()}>
        <boxGeometry args={[1.6, 1.8, 0.05]} />
      </mesh>
      <mesh
        ref={photo}
        position={[0, 1.2, 0.35]}
        material={mats.emissive("#f2ebe0", 0.25)}
      >
        <planeGeometry args={[1.3, 1.5]} />
      </mesh>
      {/* tiny visitor silhouette in photo */}
      <mesh position={[0.15, 0.95, 0.36]} material={mats.darkStone()}>
        <capsuleGeometry args={[0.04, 0.12, 4, 8]} />
      </mesh>
      {activated && (
        <Text position={[0, 2.8, 0.5]} fontSize={0.14} color="#a08060" anchorX="center">
          TAKEN 40 YEARS AGO
        </Text>
      )}
    </ExhibitShell>
  );
}

function TimelineRoom() {
  const phase = useMuseumStore((s) => s.phase);
  const timelineYear = useMuseumStore((s) => s.timelineYear);
  const setTimelineYear = useMuseumStore((s) => s.setTimelineYear);
  const setHoverCursor = useMuseumStore((s) => s.setHoverCursor);
  const ring = useRef();
  const points = useMemo(() => {
    const n = 400;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 * 3;
      const r = 4 + (i % 40) * 0.12;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (i / n) * 8 - 2;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (ring.current) ring.current.rotation.y = state.clock.elapsedTime * 0.1;
  });

  if (phase !== "timeline" && phase !== "explore" && phase !== "collapse") {
    return null;
  }

  return (
    <group position={[0, 16, 0]}>
      <mesh
        ref={ring}
        material={mats.steel()}
        onPointerOver={() => setHoverCursor("TRAVEL")}
        onPointerOut={() => setHoverCursor(null)}
        onWheel={(e) => {
          e.stopPropagation();
          setTimelineYear(
            THREE.MathUtils.clamp(timelineYear + (e.deltaY > 0 ? 5 : -5), 1800, 2200)
          );
        }}
        onClick={() => setHoverCursor("TRAVEL")}
      >
        <torusGeometry args={[6, 0.15, 12, 64]} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.08} color="#6ec8ff" transparent opacity={0.85} />
      </points>
      <mesh material={mats.emissive("#c4893a", 0.8)}>
        <octahedronGeometry args={[0.8, 0]} />
      </mesh>
      <Text position={[0, 5, 0]} fontSize={0.35} color="#c4893a" anchorX="center">
        {`TIMELINE ${timelineYear}`}
      </Text>
      <pointLight intensity={1.5} color="#6ec8ff" distance={20} />
    </group>
  );
}

export function AllExhibits() {
  const byId = Object.fromEntries(EXHIBITS.map((e) => [e.id, e]));
  return (
    <group>
      <MemoryEngine exhibit={byId["memory-engine"]} />
      <DreamRecorder exhibit={byId["dream-recorder"]} />
      <Teleporter exhibit={byId["teleporter"]} />
      <AnalogAI exhibit={byId["analog-ai"]} />
      <WeatherMachine exhibit={byId["weather"]} />
      <MemoryMarket exhibit={byId["memory-market"]} />
      <HumanReplacement exhibit={byId["replacement"]} />
      <LastPhotograph exhibit={byId["photograph"]} />
      <TimelineRoom />
    </group>
  );
}

export function AnalogPrintOverlay() {
  const activated = useMuseumStore((s) => s.activated["analog-ai"]);
  const active = useMuseumStore((s) => s.activeExhibit);
  if (!activated || active !== "analog-ai") return null;
  return (
    <div className="molf-printout visible">
      QUERY RECEIVED.
      <br />
      ANSWER: YOU WERE EXPECTED.
      <br />
      — ANALOG AI / EARTH-31
    </div>
  );
}
