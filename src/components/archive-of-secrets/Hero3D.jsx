"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { r3fCanvasProps } from "@/lib/r3f-perf";

/** Procedural metal archive box — keeps triangle count tiny, no GLB fetch. */
function ArchiveBox({ scrollProgress, pointer }) {
  const group = useRef(null);
  const materials = useMemo(() => {
    const metal = new THREE.MeshStandardMaterial({
      color: "#2c2824",
      metalness: 0.85,
      roughness: 0.35,
    });
    const trim = new THREE.MeshStandardMaterial({
      color: "#4a433c",
      metalness: 0.9,
      roughness: 0.28,
    });
    const label = new THREE.MeshStandardMaterial({
      color: "#1a1816",
      metalness: 0.2,
      roughness: 0.7,
    });
    return { metal, trim, label };
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    const p = scrollProgress.current;
    const targetY = -0.15 + p * 0.35;
    const targetX = p * 1.35;
    const targetRotY = state.clock.elapsedTime * 0.18 + p * 1.2;
    const targetRotX = 0.25 + p * 0.2;

    group.current.position.x = THREE.MathUtils.damp(
      group.current.position.x,
      targetX + pointer.current.x * 0.15,
      4,
      delta
    );
    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      targetY + pointer.current.y * 0.08,
      4,
      delta
    );
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      targetRotY,
      3,
      delta
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      targetRotX,
      3,
      delta
    );

    const fade = Math.max(0, 1 - Math.max(0, p - 0.55) / 0.35);
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, fade, 4, delta));
  });

  return (
    <group ref={group} position={[0, -0.15, 0]}>
      <mesh castShadow receiveShadow material={materials.metal}>
        <boxGeometry args={[1.4, 0.95, 1.05]} />
      </mesh>
      <mesh position={[0, 0.52, 0]} castShadow material={materials.trim}>
        <boxGeometry args={[1.42, 0.08, 1.07]} />
      </mesh>
      <mesh position={[0, 0.08, 0.53]} material={materials.label}>
        <boxGeometry args={[0.55, 0.22, 0.02]} />
      </mesh>
      <mesh position={[0.72, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.trim}>
        <cylinderGeometry args={[0.04, 0.04, 0.12, 12]} />
      </mesh>
      <mesh position={[-0.72, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.trim}>
        <cylinderGeometry args={[0.04, 0.04, 0.12, 12]} />
      </mesh>
    </group>
  );
}

function SceneRig({ scrollProgress, pointer }) {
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

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <ambientLight intensity={0.15} />
      <directionalLight
        castShadow
        position={[4, 6, 3]}
        intensity={1.35}
        shadow-mapSize={[1024, 1024]}
      />
      <ArchiveBox scrollProgress={scrollProgress} pointer={pointer} />
      <ContactShadows
        position={[0, -0.85, 0]}
        opacity={0.45}
        scale={8}
        blur={2.2}
        far={3}
      />
      <Environment preset="warehouse" environmentIntensity={0.45} />
    </>
  );
}

export default function Hero3D({ scrollProgress, pointer, active, lowPower }) {
  if (!active) return null;
  const canvasProps = r3fCanvasProps({ mobile: Boolean(lowPower) });

  return (
    <div className="aos-hero__canvas">
      <Canvas
        frameloop="demand"
        dpr={canvasProps.dpr}
        shadows={canvasProps.shadows}
        camera={{ position: [0, 0.4, 3.2], fov: 35 }}
        gl={canvasProps.gl}
      >
        <SceneRig scrollProgress={scrollProgress} pointer={pointer} />
      </Canvas>
    </div>
  );
}
