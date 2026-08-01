// @ts-nocheck
"use client";

/**
 * Lumen ambient WebGL layer.
 *
 * Loaded through next/dynamic({ ssr:false }) from template.tsx so three.js stays
 * out of the server bundle and off the critical path. Every colour comes from the
 * template's customization — nothing here is hardcoded.
 */

import React, { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ── particles ──────────────────────────────────────────────── */

/** Deterministic PRNG — the field must be identical on every render. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function Particles({ colorA, colorB }) {
  const near = useRef();
  const far = useRef();

  const [nearGeo, farGeo] = useMemo(() => {
    const build = (count, spread, depth, seed) => {
      const rand = seeded(seed);
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (rand() - 0.5) * spread;
        positions[i * 3 + 1] = (rand() - 0.5) * spread * 0.62;
        positions[i * 3 + 2] = (rand() - 0.5) * depth;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      return geo;
    };
    return [build(700, 14, 6, 20240517), build(900, 20, 10, 991)];
  }, []);

  useEffect(
    () => () => {
      nearGeo.dispose();
      farGeo.dispose();
    },
    [nearGeo, farGeo]
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (near.current) {
      near.current.rotation.y += delta * 0.035;
      near.current.position.y = Math.sin(t * 0.18) * 0.35;
    }
    if (far.current) {
      far.current.rotation.y -= delta * 0.018;
      far.current.position.y = Math.cos(t * 0.12) * 0.5;
    }
  });

  return (
    <group>
      <points ref={near} geometry={nearGeo}>
        <pointsMaterial
          size={0.045}
          sizeAttenuation
          color={colorA}
          transparent
          opacity={0.75}
          depthWrite={false}
        />
      </points>
      <points ref={far} geometry={farGeo}>
        <pointsMaterial
          size={0.03}
          sizeAttenuation
          color={colorB}
          transparent
          opacity={0.4}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

/* ── aurora ─────────────────────────────────────────────────── */

const AURORA_VERT = `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const AURORA_FRAG = `
  precision highp float;
  uniform float uTime;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform vec3 uC;
  uniform float uIntensity;
  varying vec2 vUv;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  float noise(vec2 p){
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p){
    float v = 0.0;
    float a = 0.5;
    for(int i = 0; i < 5; i++){
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main(){
    vec2 uv = vUv;
    float t = uTime * 0.05;
    float n = fbm(uv * 3.0 + vec2(t, -t * 0.6));
    float m = fbm(uv * 2.0 - vec2(t * 0.8, t * 0.35) + n);

    vec3 col = mix(uA, uB, smoothstep(0.2, 0.85, m));
    col = mix(col, uC, smoothstep(0.6, 1.0, n));

    float vign = smoothstep(1.2, 0.1, length(uv - 0.5) * 1.7);
    float alpha = pow(m, 1.7) * vign * uIntensity;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

function Aurora({ colorA, colorB, colorC }) {
  const material = useRef();
  const { viewport } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uA: { value: new THREE.Color(colorA) },
      uB: { value: new THREE.Color(colorB) },
      uC: { value: new THREE.Color(colorC) },
      uIntensity: { value: 0.85 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    uniforms.uA.value.set(colorA);
    uniforms.uB.value.set(colorB);
    uniforms.uC.value.set(colorC);
  }, [colorA, colorB, colorC, uniforms]);

  useFrame((_, delta) => {
    uniforms.uTime.value += delta;
  });

  return (
    <mesh scale={[viewport.width * 1.2, viewport.height * 1.2, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        ref={material}
        vertexShader={AURORA_VERT}
        fragmentShader={AURORA_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/* ── ribbons (wireframe line-art) ───────────────────────────── */

function Ribbon({ color, radius, tube, position, speed, opacity }) {
  const mesh = useRef();
  useFrame((state, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.x += delta * speed;
    mesh.current.rotation.y += delta * speed * 0.6;
    mesh.current.position.y =
      position[1] + Math.sin(state.clock.elapsedTime * 0.3 + position[0]) * 0.25;
  });
  return (
    <mesh ref={mesh} position={position}>
      <torusKnotGeometry args={[radius, tube, 140, 12]} />
      <meshBasicMaterial
        color={color}
        wireframe
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
}

function Ribbons({ colorA, colorB, colorC }) {
  return (
    <group>
      <Ribbon color={colorA} radius={1.5} tube={0.34} position={[-2.6, 0.6, -1]} speed={0.06} opacity={0.32} />
      <Ribbon color={colorB} radius={1.1} tube={0.26} position={[2.8, -0.8, -2]} speed={0.09} opacity={0.24} />
      <Ribbon color={colorC} radius={0.7} tube={0.2} position={[0.4, 1.4, -3]} speed={0.12} opacity={0.18} />
    </group>
  );
}

/* ── camera parallax ────────────────────────────────────────── */

function Parallax({ strength = 0.7 }) {
  useFrame((state) => {
    const { camera, pointer } = state;
    camera.position.x += (pointer.x * strength - camera.position.x) * 0.03;
    camera.position.y += (pointer.y * strength * 0.6 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/* ── failure containment ────────────────────────────────────── */

class SceneBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    // No WebGL / driver blocklist / context loss: the page keeps its CSS gradients.
    return this.state.failed ? null : this.props.children;
  }
}

/* ── root ───────────────────────────────────────────────────── */

export default function LumenScene({
  mode = "Particles",
  colorA = "#E11D48",
  colorB = "#9F1239",
  colorC = "#FBBF24",
  opacity = 1,
}) {
  const [frameloop, setFrameloop] = useState("always");

  // Stop rendering while the tab is hidden — a fixed full-screen canvas
  // otherwise burns GPU on a page nobody is looking at.
  useEffect(() => {
    const onVisibility = () => setFrameloop(document.hidden ? "never" : "always");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <SceneBoundary>
      <Canvas
        frameloop={frameloop}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6], fov: 55 }}
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          opacity,
        }}
      >
        <Parallax />
        {mode === "Aurora" ? <Aurora colorA={colorA} colorB={colorB} colorC={colorC} /> : null}
        {mode === "Ribbons" ? <Ribbons colorA={colorA} colorB={colorB} colorC={colorC} /> : null}
        {mode === "Particles" ? <Particles colorA={colorA} colorB={colorC} /> : null}
      </Canvas>
    </SceneBoundary>
  );
}
