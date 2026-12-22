"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { r3fCanvasProps } from "@/lib/r3f-perf";

function CubeScene({ progress }) {
  const group = useRef(null);
  const { invalidate } = useThree();

  useEffect(() => {
    let id;
    const tick = () => {
      invalidate();
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [invalidate]);

  useFrame((state) => {
    if (!group.current) return;
    const p = progress.current;
    group.current.rotation.x = state.clock.elapsedTime * 0.25 + p * 0.8;
    group.current.rotation.y = state.clock.elapsedTime * 0.35 + p * 1.1;
    group.current.position.x = THREE.MathUtils.lerp(0, -0.2, p);
    group.current.position.z = THREE.MathUtils.lerp(0, 0.35, p);
  });

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <ambientLight intensity={0.2} />
      <directionalLight position={[3, 4, 2]} intensity={1.1} />
      <group ref={group}>
        <mesh>
          <boxGeometry args={[1.1, 1.1, 1.1]} />
          <meshPhysicalMaterial
            color="#d8d4cc"
            metalness={0.05}
            roughness={0.05}
            transmission={0.92}
            thickness={0.6}
            transparent
            opacity={0.95}
          />
        </mesh>
        <mesh scale={0.28}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#6b1c1c" metalness={0.6} roughness={0.35} />
        </mesh>
      </group>
    </>
  );
}

export default function GlassCube({ progress, active, lowPower }) {
  if (!active) return null;
  const canvasProps = r3fCanvasProps({ mobile: Boolean(lowPower) });

  return (
    <Canvas
      frameloop="demand"
      dpr={canvasProps.dpr}
      camera={{ position: [0, 0.2, 3.2], fov: 35 }}
      gl={canvasProps.gl}
    >
      <CubeScene progress={progress} />
    </Canvas>
  );
}
