"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  AdaptiveDpr,
  AdaptiveEvents,
  Environment,
  Float,
  Text,
} from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import * as THREE from "three";
import { useClockStore } from "./store";
import {
  prefersReducedMotion,
  r3fCanvasProps,
  shouldEnableBloom,
} from "@/lib/r3f-perf";

const BRASS = { color: "#8c642c", metalness: 0.92, roughness: 0.27 };
const GOLD = { color: "#c9a45b", metalness: 0.96, roughness: 0.2 };
const STEEL = { color: "#32363a", metalness: 0.94, roughness: 0.22 };
const BLACK = { color: "#090a0b", metalness: 0.7, roughness: 0.38 };
const COPPER = { color: "#743d24", metalness: 0.88, roughness: 0.32 };
const seeded = (index) => {
  const value = Math.sin(index * 91.173) * 43758.5453;
  return value - Math.floor(value);
};

function Gear({
  position,
  radius,
  teeth = 20,
  speed = 0.2,
  axis = "z",
  material = BRASS,
  paradox = false,
}) {
  const ref = useRef();
  const frozen = useClockStore((s) => s.frozen);
  const direction = useClockStore((s) => s.timeDirection);
  const mode = useClockStore((s) => s.activeMoment?.mode);
  const toothSize = (Math.PI * radius * 2) / teeth;

  useFrame((_, delta) => {
    if (!ref.current || frozen) return;
    const sign = paradox && mode === "paradox" ? -1 : 1;
    ref.current.rotation[axis] += delta * speed * direction * sign;
  });

  return (
    <group ref={ref} position={position}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.34, Math.max(24, teeth * 2)]} />
        <meshStandardMaterial {...material} />
      </mesh>
      <mesh position={[0, 0, 0.19]} castShadow>
        <torusGeometry args={[radius * 0.69, radius * 0.11, 8, 40]} />
        <meshStandardMaterial {...BLACK} />
      </mesh>
      <mesh position={[0, 0, 0.21]} castShadow>
        <cylinderGeometry args={[radius * 0.16, radius * 0.16, 0.5, 16]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      {Array.from({ length: teeth }, (_, index) => {
        const angle = (index / teeth) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[
              Math.cos(angle) * (radius + 0.13),
              Math.sin(angle) * (radius + 0.13),
              0,
            ]}
            rotation={[0, 0, angle]}
            castShadow
          >
            <boxGeometry args={[toothSize * 0.56, 0.42, 0.42]} />
            <meshStandardMaterial {...material} />
          </mesh>
        );
      })}
    </group>
  );
}

function GearTrain() {
  const mobile = useClockStore((s) => s.mobile);
  const gears = [
    [-5.5, 2.1, 2.4, 28, 0.12],
    [-1.7, 1.05, 1.48, 20, -0.27],
    [1.1, 2.3, 1.65, 22, 0.24],
    [4.35, 1.1, 2.0, 26, -0.17],
    [-3.1, -2.25, 1.8, 24, -0.22],
    [0.25, -2.0, 1.25, 18, 0.36],
    [2.7, -2.7, 1.42, 20, -0.3],
    [5.15, -2.15, 1.1, 16, 0.43],
  ];
  return (
    <group position={[0, 0, -2.2]}>
      {gears.slice(0, mobile ? 6 : gears.length).map(([x, y, radius, teeth, speed], i) => (
        <Gear
          key={i}
          position={[x, y, (i % 3) * -0.5]}
          radius={radius}
          teeth={teeth}
          speed={speed}
          material={i % 3 === 0 ? COPPER : i % 2 ? STEEL : BRASS}
          paradox={i % 2 === 0}
        />
      ))}
      {[-6.8, -4.3, -1.8, 0.7, 3.2, 5.7].map((x, i) => (
        <mesh key={x} position={[x, -0.4 + (i % 2) * 0.5, -1.5]} castShadow>
          <boxGeometry args={[0.13, 7.5, 0.13]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
      ))}
    </group>
  );
}

function Pendulum({ x, length, speed, phase = 0 }) {
  const ref = useRef();
  const frozen = useClockStore((s) => s.frozen);
  const direction = useClockStore((s) => s.timeDirection);
  useFrame((state) => {
    if (!ref.current || frozen) return;
    ref.current.rotation.z =
      Math.sin(state.clock.elapsedTime * speed * direction + phase) * 0.34;
  });
  return (
    <group ref={ref} position={[x, 4.2, -3]} rotation={[0, 0, 0.2]}>
      <mesh position={[0, -length / 2, 0]}>
        <boxGeometry args={[0.055, length, 0.055]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, -length, 0]} castShadow>
        <sphereGeometry args={[0.34, 20, 20]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>
    </group>
  );
}

function PendulumField() {
  return (
    <group>
      {Array.from({ length: 9 }, (_, i) => (
        <Pendulum
          key={i}
          x={(i - 4) * 1.65}
          length={3.4 + (i % 3) * 0.6}
          speed={0.72 + Math.abs(i - 4) * 0.045}
          phase={i * 0.12}
        />
      ))}
    </group>
  );
}

function ClockHand({ length, width, rotation, z = 0.55 }) {
  return (
    <group rotation={[0, 0, rotation]} position={[0, 0, z]}>
      <mesh position={[0, length * 0.38, 0]} castShadow>
        <boxGeometry args={[width, length, 0.08]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, length * 0.93, 0]}>
        <coneGeometry args={[width * 1.8, width * 3, 3]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
    </group>
  );
}

function MainClock() {
  const dragging = useRef(false);
  const time = useClockStore((s) => s.time);
  const setTime = useClockStore((s) => s.setTime);
  const setCursor = useClockStore((s) => s.setCursor);
  const hours = time % 12;

  const updateTime = (event) => {
    if (!dragging.current) return;
    const point = event.object.worldToLocal(event.point.clone());
    const angle = Math.atan2(point.x, point.y);
    const hour = ((angle / (Math.PI * 2)) * 12 + 12) % 12;
    setTime(hour + (time >= 12 ? 12 : 0));
  };

  return (
    <group position={[0, 0.35, 1.2]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[6.75, 6.75, 0.42, 96]} />
        <meshStandardMaterial {...BLACK} />
      </mesh>
      <mesh position={[0, 0, 0.26]}>
        <torusGeometry args={[5.92, 0.28, 16, 96]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, 0, 0.37]}>
        <circleGeometry args={[5.62, 96]} />
        <meshPhysicalMaterial
          color="#11100d"
          roughness={0.08}
          metalness={0.08}
          transmission={0.42}
          thickness={0.5}
          transparent
          opacity={0.52}
        />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <group key={i}>
            <mesh
              position={[Math.sin(angle) * 5.1, Math.cos(angle) * 5.1, 0.48]}
              rotation={[0, 0, -angle]}
            >
              <boxGeometry args={[i % 3 === 0 ? 0.14 : 0.07, 0.6, 0.05]} />
              <meshStandardMaterial {...GOLD} />
            </mesh>
            <Text
              // Our own copy: the default font comes from another website, and the page goes blank when that fails.
              font="/templates/clockmakers-paradox/fonts/space-grotesk-latin-400-normal.woff"
              position={[Math.sin(angle) * 4.35, Math.cos(angle) * 4.35, 0.53]}
              fontSize={0.35}
              color="#d6c398"
              anchorX="center"
              anchorY="middle"
            >
              {["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"][i]}
            </Text>
          </group>
        );
      })}
      <ClockHand length={3.45} width={0.13} rotation={-(hours / 12) * Math.PI * 2} />
      <ClockHand length={4.45} width={0.075} rotation={-(time % 1) * Math.PI * 2} z={0.62} />
      <mesh position={[0, 0, 0.78]}>
        <sphereGeometry args={[0.28, 20, 20]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <mesh
        position={[0, 0, 0.9]}
        onPointerDown={(event) => {
          dragging.current = true;
          event.target.setPointerCapture(event.pointerId);
          updateTime(event);
        }}
        onPointerMove={updateTime}
        onPointerUp={(event) => {
          dragging.current = false;
          event.target.releasePointerCapture(event.pointerId);
        }}
        onPointerEnter={() => setCursor("SET TIME")}
        onPointerLeave={() => {
          dragging.current = false;
          setCursor("");
        }}
      >
        <circleGeometry args={[5.5, 64]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Escapement() {
  const anchor = useRef();
  const wheel = useRef();
  const frozen = useClockStore((s) => s.frozen);
  const direction = useClockStore((s) => s.timeDirection);
  useFrame((state) => {
    if (frozen) return;
    const step = Math.floor(state.clock.elapsedTime * 4 * direction);
    if (wheel.current) wheel.current.rotation.z = step * 0.16;
    if (anchor.current) anchor.current.rotation.z = Math.sin(step * Math.PI * 0.5) * 0.12;
  });
  return (
    <group position={[0, -0.5, -4.8]} scale={0.85}>
      <group ref={wheel}>
        <Gear position={[0, 0, 0]} radius={3.1} teeth={32} speed={0} material={GOLD} />
      </group>
      <group ref={anchor} position={[0, 2.7, 0.7]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.28, 5.2, 0.24]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
        <mesh position={[-2.2, -0.25, 0]} rotation={[0, 0, -0.65]}>
          <boxGeometry args={[0.8, 0.35, 0.3]} />
          <meshStandardMaterial color="#7b1324" metalness={0.35} roughness={0.15} />
        </mesh>
        <mesh position={[2.2, 0.25, 0]} rotation={[0, 0, 0.65]}>
          <boxGeometry args={[0.8, 0.35, 0.3]} />
          <meshStandardMaterial color="#7b1324" metalness={0.35} roughness={0.15} />
        </mesh>
      </group>
    </group>
  );
}

function Workshop() {
  const active = useClockStore((s) => s.activeMoment?.mode === "dawn");
  if (!active) return null;
  return (
    <group position={[0, -2.6, -1]}>
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[11, 0.5, 4.2]} />
        <meshStandardMaterial color="#3a2115" roughness={0.75} />
      </mesh>
      {[-3.8, 3.8].map((x) => (
        <mesh key={x} position={[x, -2.3, 0]}>
          <boxGeometry args={[0.45, 4.6, 3.5]} />
          <meshStandardMaterial color="#2b1811" roughness={0.8} />
        </mesh>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh
          key={i}
          position={[-4.5 + (i % 6) * 1.7, 0.45, -0.9 + Math.floor(i / 6) * 1.7]}
          rotation={[0, i * 0.4, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.06, 0.1, 0.9, 10]} />
          <meshStandardMaterial {...(i % 2 ? STEEL : COPPER)} />
        </mesh>
      ))}
      <pointLight position={[3.8, 3.2, 1]} color="#ffb65d" intensity={26} distance={10} />
      <mesh position={[3.8, 2.3, 1]} rotation={[0.4, 0, 0]}>
        <coneGeometry args={[0.75, 1.1, 24, 1, true]} />
        <meshStandardMaterial color="#342015" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Observatory() {
  const active = useClockStore((s) => s.activeMoment?.mode === "observatory");
  const ref = useRef();
  useFrame((_, delta) => {
    if (active && ref.current) ref.current.rotation.y += delta * 0.08;
  });
  if (!active) return null;
  return (
    <group ref={ref} position={[0, 0, -3]}>
      <mesh rotation={[0, 0, -0.42]} position={[0, 0, 1]}>
        <cylinderGeometry args={[0.65, 1.1, 11, 32]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh rotation={[0, 0, -0.42]} position={[-2.45, 5.4, 1]}>
        <cylinderGeometry args={[1.65, 1.65, 0.28, 32]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <Float speed={0.35} rotationIntensity={0.15} floatIntensity={0.25}>
        <mesh position={[6, 4.5, -5]}>
          <torusGeometry args={[2.2, 0.09, 10, 96]} />
          <meshStandardMaterial color="#92b9d2" emissive="#315a78" emissiveIntensity={2} />
        </mesh>
        <mesh position={[6, 4.5, -5]}>
          <sphereGeometry args={[0.5, 32, 32]} />
          <meshStandardMaterial color="#e8ded0" emissive="#758ba2" emissiveIntensity={1.4} />
        </mesh>
      </Float>
    </group>
  );
}

function Gallery() {
  const active = useClockStore((s) => s.activeMoment?.mode === "gallery");
  if (!active) return null;
  return (
    <group position={[0, -1, -2]}>
      {[-5, -2.5, 0, 2.5, 5].map((x, i) => (
        <group key={x} position={[x, 0, i % 2 ? -1 : 0]}>
          <mesh position={[0, -2.1, 0]}>
            <cylinderGeometry args={[0.9, 1.2, 0.35, 24]} />
            <meshStandardMaterial {...BLACK} />
          </mesh>
          <Gear
            position={[0, 0, 0]}
            radius={0.72 + i * 0.08}
            teeth={14 + i * 2}
            speed={(i % 2 ? -1 : 1) * (0.22 + i * 0.04)}
            material={i > 2 ? STEEL : BRASS}
          />
          <mesh position={[0, -1.1, 0]}>
            <boxGeometry args={[0.08, 2.2, 0.08]} />
            <meshStandardMaterial {...GOLD} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Dust() {
  const mobile = useClockStore((s) => s.mobile);
  const frozen = useClockStore((s) => s.frozen);
  const direction = useClockStore((s) => s.timeDirection);
  const ref = useRef();
  const positions = useMemo(() => {
    const result = new Float32Array((mobile ? 220 : 700) * 3);
    for (let i = 0; i < result.length; i += 3) {
      result[i] = (seeded(i) - 0.5) * 22;
      result[i + 1] = (seeded(i + 1) - 0.5) * 15;
      result[i + 2] = (seeded(i + 2) - 0.5) * 15;
    }
    return result;
  }, [mobile]);
  useFrame((_, delta) => {
    if (!frozen && ref.current) ref.current.rotation.y += delta * 0.025 * direction;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#d6c49a" size={0.025} transparent opacity={0.42} depthWrite={false} />
    </points>
  );
}

function Chamber() {
  const mode = useClockStore((s) => s.activeMoment?.mode);
  return (
    <group>
      <mesh position={[0, 0, -7]} receiveShadow>
        <boxGeometry args={[22, 16, 0.3]} />
        <meshStandardMaterial {...BLACK} />
      </mesh>
      {[-10, 10].map((x) => (
        <group key={x}>
          <mesh position={[x, 0, -1]}>
            <boxGeometry args={[0.5, 16, 12]} />
            <meshStandardMaterial {...STEEL} />
          </mesh>
          {Array.from({ length: 5 }, (_, i) => (
            <mesh key={i} position={[x * 0.98, -5.5 + i * 2.8, 1]}>
              <boxGeometry args={[0.7, 0.18, 8]} />
              <meshStandardMaterial {...COPPER} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, -7.4, 0]} receiveShadow>
        <boxGeometry args={[22, 0.4, 15]} />
        <meshStandardMaterial color={mode === "paradox" ? "#171719" : "#17130f"} roughness={0.62} />
      </mesh>
      <GearTrain />
      <PendulumField />
      <Escapement />
      <MainClock />
      <Workshop />
      <Observatory />
      <Gallery />
      <Dust />
    </group>
  );
}

function CameraRig() {
  const { pointer } = useThree();
  const phase = useClockStore((s) => s.phase);
  const reveal = useClockStore((s) => s.reveal);
  const mode = useClockStore((s) => s.activeMoment?.mode);
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, delta) => {
    const camera = state.camera;
    const openingZ = THREE.MathUtils.lerp(34, 13.8, reveal);
    const destinations = {
      dawn: [0, 0.3, 14],
      observatory: [-1.5, 1.2, 15.5],
      gallery: [0, 0.1, 14.8],
      forbidden: [0, -2.2, 12.5],
      paradox: [0.8, 0.6, 11.8],
    };
    const [x, y, z] = destinations[mode] ?? [0, 0.4, phase === "opening" ? openingZ : 14.2];
    target.set(x + pointer.x * 0.28, y + pointer.y * 0.18, z);
    camera.position.lerp(target, 1 - Math.exp(-delta * 2.1));
    camera.lookAt(0, mode === "forbidden" ? -0.7 : 0.2, 0);
    camera.rotation.z +=
      (mode === "paradox" ? Math.sin(state.clock.elapsedTime * 0.25) * 0.025 : 0) -
      camera.rotation.z;
  });
  return null;
}

function Lighting() {
  const time = useClockStore((s) => s.time);
  const mode = useClockStore((s) => s.activeMoment?.mode);
  const daylight = Math.max(0, Math.sin(((time - 6) / 24) * Math.PI * 2));
  const sunset = Math.max(0, 1 - Math.abs(time - 18) / 4);
  const color = mode === "paradox" ? "#d6d9e0" : sunset > 0.4 ? "#ff9d52" : daylight > 0.2 ? "#ffe3b0" : "#6684a6";
  return (
    <>
      <ambientLight intensity={mode === "forbidden" ? 0.035 : 0.12 + daylight * 0.18} color={color} />
      <directionalLight
        position={[7 - time * 0.35, 9, 10]}
        color={color}
        intensity={0.8 + daylight * 2.5 + sunset}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight position={[-5, 7, 8]} color="#c6924e" intensity={34} angle={0.3} penumbra={0.85} distance={30} />
      <pointLight position={[0, -2, 5]} color="#bd7438" intensity={10} distance={15} />
    </>
  );
}

function World({ reducedMotion }) {
  const mobile = useClockStore((s) => s.mobile);
  const mode = useClockStore((s) => s.activeMoment?.mode);
  const bloom = shouldEnableBloom({ mobile, reducedMotion });
  return (
    <>
      <color attach="background" args={[mode === "paradox" ? "#08090b" : "#020202"]} />
      <fog attach="fog" args={[mode === "paradox" ? "#111216" : "#080604", 13, 39]} />
      <CameraRig />
      <Lighting />
      <Chamber />
      <Suspense fallback={null}>
        {!mobile && !reducedMotion ? (
          <Environment preset="warehouse" environmentIntensity={0.3} />
        ) : null}
      </Suspense>
      <EffectComposer multisampling={0}>
        {bloom ? (
          <Bloom intensity={0.28} luminanceThreshold={0.84} mipmapBlur />
        ) : null}
        <Noise opacity={0.03} />
        <Vignette darkness={0.78} offset={0.22} />
      </EffectComposer>
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
    </>
  );
}

export default function ClockScene() {
  const mobile = useClockStore((s) => s.mobile);
  const reducedMotion =
    typeof window !== "undefined" ? prefersReducedMotion() : false;
  const canvasProps = r3fCanvasProps({
    mobile,
    reducedMotion,
    extraGl: {
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 0.92,
    },
  });
  return (
    <Canvas
      className="clock-canvas"
      shadows={canvasProps.shadows}
      dpr={canvasProps.dpr}
      camera={{ fov: 41, near: 0.1, far: 100, position: [0, 0, 34] }}
      gl={canvasProps.gl}
    >
      <World reducedMotion={reducedMotion} />
    </Canvas>
  );
}
