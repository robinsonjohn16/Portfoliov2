// @ts-nocheck
"use client";

/**
 * Voyage — a scroll-driven WebGL fly-through portfolio.
 *
 * The visible page is a react-three-fiber scene: the camera travels down the z-axis
 * through one "station" per live section while a fixed scroll container drives the
 * offset. The DOM carries only the chrome (header, progress rail, section menu,
 * modals) plus a visually-hidden content spine that gives the WebGL text real
 * anchors for `#section` links, screen readers and crawlers.
 */

import React, {
  Suspense,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text, Float, Line, useTexture, useCursor, useProgress } from "@react-three/drei";
import { configureTextBuilder } from "troika-three-text";

/* Workers can fail to fetch/parse fonts on subdomain rewrites; keep glyph
   building on the main thread so Text always resolves once the .ttf is valid. */
configureTextBuilder({ useWorker: false });
import { ExternalLink } from "lucide-react";

import ContactFormRenderer from "@/components/ui/ContactFormRenderer";
import { SavedMedia } from "@/components/ui/SavedMedia";
import {
  isSectionVisible,
  getOrderedLiveSections,
  getSectionTitle,
} from "@/lib/portfolio-sections";
import { buildAutoNavLinks, resolveNavbar } from "@/lib/navbar";
import { resolvePortfolioLogo } from "@/lib/portfolio-brand-assets";

import {
  TEMPLATE_DEFAULT_CUSTOMIZATION,
  TEMPLATE_CUSTOMIZATION_FIELDS,
  TEMPLATE_COLOR_PRESETS,
} from "./manifest";

export {
  TEMPLATE_DEFAULT_CUSTOMIZATION,
  TEMPLATE_CUSTOMIZATION_FIELDS,
  TEMPLATE_COLOR_PRESETS,
};

/* ========================================================================== */
/*  Fonts — troika needs real font files, so they ship with the template.      */
/* ========================================================================== */

const FONT_BASE = "/templates/voyage/fonts";
const FONT_SETS = {
  Unbounded: {
    black: `${FONT_BASE}/unbounded-latin-900-normal.ttf`,
    bold: `${FONT_BASE}/unbounded-latin-700-normal.ttf`,
    reg: `${FONT_BASE}/unbounded-latin-400-normal.ttf`,
    thin: `${FONT_BASE}/space-grotesk-latin-300-normal.ttf`,
    body: `${FONT_BASE}/space-grotesk-latin-400-normal.ttf`,
    displayCss: "Unbounded",
    bodyCss: "Space Grotesk",
  },
  "Space Grotesk": {
    black: `${FONT_BASE}/space-grotesk-latin-400-normal.ttf`,
    bold: `${FONT_BASE}/space-grotesk-latin-400-normal.ttf`,
    reg: `${FONT_BASE}/space-grotesk-latin-400-normal.ttf`,
    thin: `${FONT_BASE}/space-grotesk-latin-300-normal.ttf`,
    body: `${FONT_BASE}/space-grotesk-latin-400-normal.ttf`,
    displayCss: "Space Grotesk",
    bodyCss: "Space Grotesk",
  },
};

/* ========================================================================== */
/*  Shared context — replaces the original module-level globals.              */
/* ========================================================================== */

const VoyageCtx = createContext(null);
const useVoyage = () => useContext(VoyageCtx);

/* Camera waypoint rhythm, extended so any live section count keeps the sway. */
const STATION_XY = [
  [0, 0],
  [2.4, 0.6],
  [-2.2, -0.4],
  [1.9, 0.8],
  [-2.4, -0.6],
  [0, 0.5],
  [2.2, -0.5],
  [-1.9, 0.6],
  [0, 0],
  [2.1, 0.4],
  [-2.1, -0.5],
];

/* The one asset path in this half. Fonts + every colour come from context. */
/* ─────────────────────────────────────────────────────────────────────────────
   WebGL half. Everything below until the stylesheet is an imperative three.js
   scene: the camera rig and scroll driver write to a shared per-frame store and
   mutate object3D transforms directly, because routing 60fps updates through
   React state would re-render the tree every frame. The React Compiler's purity
   rules do not model that, so they are off for this block only — the DOM half
   below the stylesheet is held to them.
   ──────────────────────────────────────────────────────────────────────────── */
/* eslint-disable react-hooks/immutability, react-hooks/preserve-manual-memoization */

const STARMARK_URL = "/templates/voyage/starmark.svg";

/* Camera waypoint spacing used by the orchestrator (stations = i * -STATION_GAP). */
const STATION_GAP = 34;

/* ---------------------------------------------------------------- helpers */

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));          // xS
const easeOutCubic = (t) => 1 - (1 - t) ** 3;                        // SS
const easeOutBack = (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2; // CS
const lerp = (a, b, t) => a + (b - a) * t;                           // GS
const DAMPING = 0.32;                                                // KS

const byOrder = (arr) =>
  [...(arr || [])].sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0));

/* List keys. Slugs, titles, tags and hrefs are user-entered and routinely repeat
   — two projects can share a slug, a project can carry the same tag twice — so
   the identifier alone is not unique enough for React. The position is what
   actually disambiguates; the identifier only keeps the key readable. */
const keyOf = (value, i) => `${value ?? ""}-${i}`;

const chunk = (arr, n) =>
  arr.reduce((acc, x, i) => (i % n ? acc[acc.length - 1].push(x) : acc.push([x]), acc), []);

const year = (d) => (typeof d === "string" && d ? d.split("-")[0] : "");

/* THREE.Color accepts "#rrggbb", "rgb()", "rgba()" and colour names; anything
   else would throw, so fall back to white rather than crash the whole canvas. */
/* Muted-text knobs are authored as `rgba(...)`. three.js parses those but warns
   about the dropped alpha on every parse, so strip it before the colour ever
   reaches the scene — in 3D, opacity rides on fillOpacity/material.opacity,
   never on the colour itself. The DOM half keeps the original rgba value. */
const stripAlpha = (v) => {
  const rgba = /^rgba\(([^)]+)\)$/i.exec(String(v || "").trim());
  return rgba ? `rgb(${rgba[1].split(",").slice(0, 3).join(",")})` : v;
};

const asColor = (v) => {
  try {
    return new THREE.Color(stripAlpha(v));
  } catch (e) {
    return new THREE.Color(1, 1, 1);
  }
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(!!mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
}

/* Float, but silent when the visitor asked for less motion. */
function Drift({ speed = 1, rotationIntensity = 0.1, floatIntensity = 0.4, children }) {
  const reduced = usePrefersReducedMotion();
  return (
    <Float
      speed={reduced ? 0 : speed}
      rotationIntensity={reduced ? 0 : rotationIntensity}
      floatIntensity={reduced ? 0 : floatIntensity}
    >
      {children}
    </Float>
  );
}

/* ------------------------------------------------------- oS — the 8pt star */

const STAR_SHAPE = (() => {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const radius = i % 2 === 0 ? 1 : 0.16;
    const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
})();

/* ------------------------------------------------------------ sS — SpinStar */

function SpinStar({ position, size = 0.14, speed = 0.4, opacity = 1 }) {
  const { ACCENT } = useVoyage();
  const ref = React.useRef(null);
  const reduced = usePrefersReducedMotion();
  useFrame((_, delta) => {
    if (ref.current && !reduced) ref.current.rotation.z += delta * speed;
  });
  return (
    <mesh ref={ref} position={position} scale={size}>
      <shapeGeometry args={[STAR_SHAPE]} />
      <meshBasicMaterial color={ACCENT} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

/* ------------------------------------------- cS / lS / uS — shader Starfield */

const STARFIELD_VERT = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aTwinkle;
  attribute float aBright;
  uniform float uTime;
  uniform float uScale;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float pulse = 0.5 + 0.5 * sin(uTime * (0.6 + 2.4 * aPhase) + aPhase * 6.2831);
    vAlpha = aBright * (1.0 - aTwinkle + aTwinkle * pulse);
    float size = aSize * (0.85 + 0.3 * pulse);
    gl_PointSize = max(size * uScale / -mv.z, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const STARFIELD_FRAG = `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv) * 2.0;
    float core = smoothstep(0.5, 0.0, d);
    float halo = smoothstep(1.0, 0.15, d) * 0.3;
    float a = (core + halo) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

function Starfield({ count = 7000 }) {
  const { merged, ACCENT, journey } = useVoyage();

  /* Original spread stars over a fixed 310 units of depth. The live journey can
     be longer or shorter, so stretch the field to cover it. */
  const stations = journey?.stations || [];
  const lastZ = stations.length ? stations[stations.length - 1][2] : 0;
  const depth = Math.max(310, Math.abs(lastZ) + 60);

  const geometry = React.useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const twinkles = new Float32Array(count);
    const brights = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 84;
      const z = 16 - Math.random() * depth;
      const y =
        Math.random() < 0.4
          ? x * 0.14 +
            Math.sin(z * 0.045) * 3 +
            (Math.random() + Math.random() + Math.random() - 1.5) * 2.4
          : (Math.random() - 0.5) * 52;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      sizes[i] = 0.045 + Math.random() ** 3.2 * 0.5;
      phases[i] = Math.random();
      twinkles[i] = 0.1 + Math.random() * 0.45;
      brights[i] = 0.25 + Math.random() * 0.75;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aTwinkle", new THREE.BufferAttribute(twinkles, 1));
    geo.setAttribute("aBright", new THREE.BufferAttribute(brights, 1));
    return geo;
  }, [count, depth]);

  const material = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uScale: { value: 600 },
          uColor: { value: asColor(ACCENT) },
        },
        vertexShader: STARFIELD_VERT,
        fragmentShader: STARFIELD_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  React.useEffect(() => {
    material.uniforms.uColor.value.copy(asColor(ACCENT));
  }, [ACCENT, material]);

  React.useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uScale.value = state.size.height * state.viewport.dpr * 0.96;
  });

  if (!merged.showStarfield) return null;
  return <points geometry={geometry} material={material} />;
}

/* ------------------------------------------- dS / fS / pS — volumetric fog */

const FOG_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FOG_FRAG = `
  uniform float uTime;
  uniform float uFade;
  uniform vec3 uDim;
  uniform vec3 uInk;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(17.3, 9.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv * vec2(3.4, 1.3);
    float t = uTime * 0.018;
    // domain warp — the fog folds into itself as it drifts
    vec2 q = vec2(fbm(uv + vec2(t, -t * 0.6)), fbm(uv + vec2(5.2, 1.3) - t));
    float n = fbm(uv + 1.9 * q + vec2(t * 0.4, -t * 0.25));
    // denser toward the bottom of the bank
    float grad = smoothstep(1.0, 0.12, vUv.y);
    float dens = smoothstep(0.24, 0.85, n) * grad;
    // soft falloff on all sides
    float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x)
               * smoothstep(1.0, 0.68, vUv.y) * smoothstep(0.02, 0.32, vUv.y);
    float a = dens * edge * uFade * 0.78;
    if (a < 0.004) discard;
    // deep body colour with brighter ridges where the fog piles up
    vec3 col = mix(uDim, uInk, smoothstep(0.35, 1.0, n));
    col += pow(max(n - 0.62, 0.0) * 2.6, 2.0) * 0.25;
    gl_FragColor = vec4(col, a);
  }
`;

function FogBank({ position, width = 36, height = 10, rotation = [-0.22, 0, 0] }) {
  const { merged, INK, DIM } = useVoyage();
  const ref = React.useRef(null);
  const tmp = React.useMemo(() => new THREE.Vector3(), []);

  const material = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uFade: { value: 0 },
          uDim: { value: asColor(DIM) },
          uInk: { value: asColor(INK) },
        },
        vertexShader: FOG_VERT,
        fragmentShader: FOG_FRAG,
        transparent: true,
        depthWrite: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  React.useEffect(() => {
    material.uniforms.uDim.value.copy(asColor(DIM));
    material.uniforms.uInk.value.copy(asColor(INK));
  }, [DIM, INK, material]);

  React.useEffect(() => () => material.dispose(), [material]);

  useFrame(({ camera, clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    if (!ref.current) return;
    const dist = camera.position.z - ref.current.getWorldPosition(tmp).z;
    material.uniforms.uFade.value = clamp((48 - dist) / 24, 0, 1);
  });

  if (!merged.showFog) return null;
  return (
    <mesh ref={ref} position={position} rotation={rotation} material={material}>
      <planeGeometry args={[width, height]} />
    </mesh>
  );
}

/* ------------------------------------------------ gS / _S / vS — name ribbon */

/* z / camStart / camEnd below are OFFSETS from the ribbon's anchor station
   (station 0, 2 and 4). In the original they were absolute, but the anchors sat
   at exactly -68 * k so the numbers are the same once rebased. */
const RIBBON_LAYOUTS = [
  {
    points: [[11, 6, -15], [5, 3, -17], [-1, 4, -21], [-6.5, 1, -24], [-3, -2.5, -26], [3.5, -3.5, -28], [10, -6, -30]],
    size: 0.85, opacity: 0.55, camStart: 5, camEnd: -23,
  },
  {
    points: [[-11, 5, -15], [-5, 2, -17], [1, 3.5, -20], [6, 0.5, -23], [2, -3, -25], [-5, -4.5, -27], [-11, -7, -29]],
    size: 1, opacity: 0.5, camStart: 5, camEnd: -23,
  },
  {
    points: [[10, -5, -15], [4, -2, -17], [-2, -3.5, -20], [-7, -0.5, -22], [-3, 3, -24], [4, 4, -26], [10, 7, -28]],
    size: 0.8, opacity: 0.55, camStart: 5, camEnd: -23,
  },
];

function Ribbon({ word, points, size = 0.9, opacity = 0.5, camStart, camEnd }) {
  const { FONTS, ACCENT, INK } = useVoyage();
  const curve = React.useMemo(
    () => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "centripetal"),
    [points]
  );
  const step = React.useMemo(() => (size * 1.05) / curve.getLength(), [curve, size]);
  const rootRef = React.useRef(null);
  const glyphRefs = React.useRef([]);
  const glyphs = React.useMemo(() => word.split(""), [word]);
  const span = glyphs.length * step;
  const scratch = React.useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3() }), []);

  useFrame(({ camera }) => {
    const progress = clamp((camStart - camera.position.z) / (camStart - camEnd), 0, 1);
    if (rootRef.current) rootRef.current.visible = progress > 0.001 && progress < 0.999;
    if (!rootRef.current?.visible) return;
    const head = progress * (1 + span) - span;
    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphRefs.current[i];
      if (!g) continue;
      const at = head + i * step;
      const on = at > 0.001 && at < 0.999;
      g.visible = on;
      if (!on) continue;
      curve.getPointAt(at, scratch.p);
      curve.getTangentAt(at, scratch.t);
      g.position.copy(scratch.p);
      g.rotation.set(0, 0, Math.atan2(scratch.t.y, scratch.t.x));
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      {glyphs.map((ch, i) => (
        <group
          key={i}
          ref={(el) => { glyphRefs.current[i] = el; }}
          visible={false}
        >
          {ch === "*" ? (
            <mesh scale={size * 0.26}>
              <shapeGeometry args={[STAR_SHAPE]} />
              <meshBasicMaterial color={ACCENT} transparent opacity={opacity} depthWrite={false} />
            </mesh>
          ) : (
            <Text
              font={FONTS.black}
              fontSize={size}
              anchorX="center"
              anchorY="middle"
              fillOpacity={0}
              strokeWidth="2%"
              strokeColor={INK}
              strokeOpacity={opacity}
            >
              {ch}
            </Text>
          )}
        </group>
      ))}
    </group>
  );
}

function Ribbons() {
  const { merged, journey, portfolio } = useVoyage();
  const stations = journey?.stations || [];

  const word = React.useMemo(() => {
    const raw =
      (portfolio?.profile?.name || "").trim().split(/\s+/)[0] ||
      (portfolio?.title || "").trim().split(/\s+/)[0] ||
      "";
    if (!raw) return "";
    const unit = `${raw.toUpperCase()}*`;
    // original was "DUNGA*" x5 = 30 glyphs; keep a comparable ribbon length
    return unit.repeat(Math.max(1, Math.round(30 / unit.length)));
  }, [portfolio?.profile?.name, portfolio?.title]);

  /* Placed once per station layout so `points` keeps a stable identity — the
     curve is rebuilt only when the journey actually changes. */
  const placed = React.useMemo(
    () =>
      RIBBON_LAYOUTS.map((layout, k) => {
        const from = stations[k * 2];
        const to = stations[k * 2 + 1];
        if (!from || !to) return null;
        // rescale offsets if the orchestrator ever changes the station spacing
        const scale = Math.abs(from[2] - to[2]) / STATION_GAP || 1;
        const anchorZ = from[2];
        return {
          size: layout.size,
          opacity: layout.opacity,
          points: layout.points.map((p) => [p[0], p[1], anchorZ + p[2] * scale]),
          camStart: anchorZ + layout.camStart * scale,
          camEnd: anchorZ + layout.camEnd * scale,
        };
      }),
    [stations.length, stations[0]?.[2], stations[1]?.[2]]
  );

  if (!merged.showRibbon || !word) return null;

  return (
    <group>
      {placed.map((layout, k) =>
        layout ? <Ribbon key={k} word={word} {...layout} /> : null
      )}
    </group>
  );
}

/* ------------------------------------------------- yS / bS — scattered stars */

/* x, y and the ORIGINAL z (which ran -9 … -263 over a -272 long journey). The
   z is remapped onto the live journey below. */
const DRIFT_STARS = [
  [-3.5, 2.6, -9], [4.2, -2.2, -18], [-4.6, -1.8, -28], [3.8, 2.8, -43],
  [-3.2, 3.1, -57], [4.8, 1.4, -77], [-4.2, -2.6, -94], [3.4, -3, -111],
  [-3.8, 2.2, -126], [4.4, 2.9, -145], [-4.8, -1.2, -162], [3.6, -2.4, -190],
  [-3.4, 2.7, -210], [4.6, -1.8, -229], [-4.4, 2.4, -247], [3.2, 3.2, -263],
];
const DRIFT_STARS_SPAN = 272;

function DriftStars() {
  const { journey } = useVoyage();
  const stations = journey?.stations || [];
  const lastZ = stations.length ? stations[stations.length - 1][2] : -DRIFT_STARS_SPAN;
  const span = Math.abs(lastZ) || DRIFT_STARS_SPAN;
  return (
    <group>
      {DRIFT_STARS.map(([x, y, z], i) => (
        <SpinStar
          key={i}
          position={[x, y, (z / DRIFT_STARS_SPAN) * span]}
          size={0.08 + (i % 4) * 0.04}
          speed={0.2 + (i % 3) * 0.25}
          opacity={0.5 + (i % 3) * 0.2}
        />
      ))}
    </group>
  );
}

/* ------------------------------------------- wS — parallax-locked group */

function Anchored({ z, offset = [0, 0], children }) {
  const { journey } = useVoyage();
  const ref = React.useRef(null);
  const target = React.useMemo(() => new THREE.Vector3(), []);
  const worldScale = React.useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const group = ref.current;
    if (!group || !group.parent) return;
    group.parent.getWorldScale(worldScale);
    target.set(
      journey.camX + offset[0] * worldScale.x,
      journey.camY + offset[1] * worldScale.y,
      0
    );
    group.parent.worldToLocal(target);
    group.position.set(target.x, target.y, z);
  });
  return (
    <group ref={ref} position={[offset[0], offset[1], z]}>
      {children}
    </group>
  );
}

/* --------------------------------------------------- TS — ProximityFade */

function ProximityFade({ children, position, near = 5, feather = 3.5 }) {
  const ref = React.useRef(null);
  const tmp = React.useMemo(() => new THREE.Vector3(), []);
  const last = React.useRef(-1);
  useFrame(({ camera }) => {
    if (!ref.current) return;
    const t = clamp(
      (camera.position.z - ref.current.getWorldPosition(tmp).z - near) / feather,
      0,
      1
    );
    if (Math.abs(t - last.current) < 0.02) return;
    last.current = t;
    ref.current.visible = t > 0.01;
    if (!ref.current.visible) return;
    ref.current.traverse((obj) => {
      if (obj.fillOpacity !== undefined && obj.sync) {
        if (obj.userData.baseFill === undefined) obj.userData.baseFill = obj.fillOpacity;
        obj.fillOpacity = obj.userData.baseFill * t;
        obj.sync();
      } else if (obj.isMesh && obj.material) {
        if (obj.userData.baseOpacity === undefined)
          obj.userData.baseOpacity = obj.material.opacity ?? 1;
        obj.material.transparent = true;
        obj.material.opacity = obj.userData.baseOpacity * t;
      }
    });
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

/* --------------------------------------------------- ES — useDistanceFade */

function useDistanceFade(ref, baseOpacity, near = 2.5, feather = 4) {
  const tmp = React.useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }) => {
    const mesh = ref.current;
    if (!mesh || !mesh.material) return;
    const dist = camera.position.z - mesh.getWorldPosition(tmp).z;
    mesh.material.transparent = true;
    mesh.material.opacity = baseOpacity * clamp((dist - near) / feather, 0, 1);
  });
}

/* ------------------------------------------------------------ HS — FadeText */

function FadeText({ text, position, fontSize, font, maxOpacity = 1, color }) {
  const { FONTS, INK } = useVoyage();
  const ref = React.useRef(null);
  const tmp = React.useMemo(() => new THREE.Vector3(), []);
  const last = React.useRef(-1);
  useFrame(({ camera }) => {
    if (!ref.current) return;
    const dist = camera.position.z - ref.current.getWorldPosition(tmp).z;
    const next = easeOutCubic(clamp(1 - Math.abs(dist - 9) / 5, 0, 1)) * maxOpacity;
    if (Math.abs(next - last.current) <= 0.01) return;
    last.current = next;
    ref.current.fillOpacity = next;
    ref.current.sync();
  });
  return (
    <Text
      ref={ref}
      font={font || FONTS.thin}
      fontSize={fontSize}
      position={position}
      color={color || INK}
      maxWidth={8.4}
      textAlign="center"
      lineHeight={1.55}
      fillOpacity={0}
    >
      {text}
    </Text>
  );
}

/* --------------------------------------------------------- NS — TitledColumn */

function TitledColumn({ x, title, width = 3.8, children }) {
  const { FONTS, INK, ACCENT } = useVoyage();
  return (
    <group position={[x, 0, 0]}>
      {title ? (
        <Text font={FONTS.reg} fontSize={0.32} anchorX="left" position={[0, 2.1, 0]} color={INK}>
          {title}
        </Text>
      ) : null}
      <mesh position={[width / 2, 1.78, 0]}>
        <planeGeometry args={[width, 0.006]} />
        <meshBasicMaterial color={ACCENT} transparent opacity={0.3} />
      </mesh>
      {children}
    </group>
  );
}

/* ---------------------------------------------------------- FS — StatCounter */

function StatCounter({ value, label, idx = 0, prefix = "", suffix = "" }) {
  const { FONTS, INK } = useVoyage();
  const textRef = React.useRef(null);
  const groupRef = React.useRef(null);
  const shown = React.useRef(-1);
  const progress = React.useRef(0);
  const tmp = React.useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }) => {
    if (!groupRef.current) return;
    const dist = camera.position.z - groupRef.current.getWorldPosition(tmp).z;
    progress.current = Math.max(progress.current, clamp((22 - dist) / 10, 0, 1));
    const p = progress.current;
    groupRef.current.scale.setScalar(Math.max(0.001, easeOutBack(p)));
    const n = Math.round(value * easeOutCubic(p));
    if (n !== shown.current && textRef.current) {
      shown.current = n;
      textRef.current.text = `${prefix}${n}${suffix}`;
      textRef.current.sync();
    }
  });

  return (
    <group ref={groupRef}>
      <Drift speed={1.1 + idx * 0.15} rotationIntensity={0.06} floatIntensity={0.45}>
        <Text
          ref={textRef}
          font={FONTS.black}
          fontSize={1}
          anchorX="right"
          anchorY="bottom-baseline"
          position={[0, 0, 0]}
          fillOpacity={0}
          strokeWidth="2%"
          strokeColor={INK}
        >
          0
        </Text>
        <Text
          font={FONTS.thin}
          fontSize={0.21}
          anchorX="left"
          anchorY="bottom-baseline"
          position={[0.18, 0, 0]}
          color={INK}
        >
          {label}
        </Text>
      </Drift>
    </group>
  );
}

/* ========================================================================== */
/*  qS — ScrollDriver                                                          */
/* ========================================================================== */

function ScrollDriver({ el }) {
  const { journey } = useVoyage();
  const get = useThree((s) => s.get);
  const attached = React.useRef(null);

  React.useEffect(() => {
    if (!el) return;
    const { events, setEvents, gl } = get();
    journey.el = el;
    if (attached.current !== el) {
      attached.current = el;
      el.scrollTop = 0;
    }
    events.connect?.(el);
    setEvents({
      compute(event, state) {
        state.pointer.set(
          (event.clientX / state.size.width) * 2 - 1,
          -(event.clientY / state.size.height) * 2 + 1
        );
        state.raycaster.setFromCamera(state.pointer, state.camera);
      },
    });
    return () => {
      journey.el = null;
      get().events.connect?.(gl.domElement);
    };
  }, [el, get, journey]);

  useFrame((_, delta) => {
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const target = max > 0 ? el.scrollTop / max : 0;
    journey.offset += (target - journey.offset) * (1 - Math.exp(-delta / DAMPING));
  });

  return null;
}

/* ========================================================================== */
/*  JS — CameraRig                                                             */
/* ========================================================================== */

/* tS — the z ladder the publication cards sit on: 14, 6, -2, -10, … */
const cardZ = (i) => 14 - i * 8;

function CameraRig() {
  const { journey, portfolio } = useVoyage();
  const pos = React.useMemo(() => new THREE.Vector3(), []);
  const look = React.useMemo(() => new THREE.Vector3(), []);
  const pointer = React.useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const stations = journey.stations || [];
    const count = stations.length;
    if (!count) return;

    const t = journey.offset * (count - 1);
    journey.section = Math.round(t);
    journey.frames++;

    const i = Math.min(Math.floor(t), Math.max(0, count - 2));
    const local = t - i;
    const smooth = local * local * (3 - 2 * local);
    const from = stations[i] || stations[0];
    const to = stations[i + 1] || from;

    pos.set(
      lerp(from[0], to[0], smooth),
      lerp(from[1], to[1], smooth),
      lerp(from[2], to[2], smooth)
    );

    const arc = Math.sin(smooth * Math.PI);
    journey.camX = pos.x + arc * (to[0] - from[0]) * 0.4;
    journey.camY = pos.y + arc * (to[1] - from[1]) * 0.25;

    const camZ = pos.z + 9;

    /* --- talk/publication card z-weave ------------------------------------ */
    let weaveX = 0;
    let weaveY = 0;
    const pubZ = journey.publicationsStationZ;
    // must match what PublicationsStation actually renders
    const pubCount = (portfolio?.publications || []).filter((p) =>
      (p?.title || "").trim()
    ).length;
    if (pubZ != null && pubCount > 1) {
      const at = (k) => pubZ + cardZ(k) + 9;
      if (camZ < at(0) && camZ > at(pubCount - 1)) {
        let k = 0;
        while (k < pubCount - 2 && camZ <= at(k + 1)) k++;
        const seg = (at(k) - camZ) / (at(k) - at(k + 1));
        const eased = clamp((seg - 0.12) / 0.76, 0, 1);
        const s = eased * eased * (3 - 2 * eased);
        const amp = Math.sin(s * Math.PI) * 1.5;
        const angle = k * 2.1 + seg * 1.4;
        weaveX = Math.cos(angle) * amp;
        weaveY = Math.sin(angle) * amp * 0.75;
      }
    }

    /* --- pointer parallax + roll ------------------------------------------ */
    const k = Math.min(delta * 3.2, 1);
    pointer.current.x += (state.pointer.x - pointer.current.x) * k;
    pointer.current.y += (state.pointer.y - pointer.current.y) * k;
    const px = pointer.current.x;
    const py = pointer.current.y;

    const cam = state.camera;
    cam.position.set(journey.camX + weaveX + px * 0.65, journey.camY + weaveY + py * 0.4, camZ);
    look.set(journey.camX + px * 0.2, journey.camY + py * 0.12, pos.z - 3);
    cam.lookAt(look);
    cam.rotation.z += px * -0.02 + arc * (to[0] - from[0]) * -0.004 + weaveX * -0.015;
  });

  return null;
}

/* ========================================================================== */
/*  STATIONS                                                                   */
/* ========================================================================== */

/* Missing / broken image URLs must not suspend (or crash) the whole Canvas.
   useTexture suspends until load — without a local Suspense that tears down
   Starfield + every station. A 404 then rejects and, without a boundary, the
   scene never recovers. Gate every texture behind Suspense + error catch. */
class TextureBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {}
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/* Preflight the URL with a plain Image() so a 404 never reaches useTexture —
   three's TextureLoader rejects via an unhandled promise that the boundary
   below can't catch, which crashes the whole Canvas in dev. */
function useImageOk(url) {
  const [ok, setOk] = React.useState(null);
  React.useEffect(() => {
    if (!url) { setOk(false); return; }
    setOk(null);
    const img = new Image();
    let live = true;
    img.onload = () => { if (live) setOk(true); };
    img.onerror = () => { if (live) setOk(false); };
    img.src = url;
    return () => { live = false; };
  }, [url]);
  return ok;
}

function TextureGate({ url, children }) {
  const ok = useImageOk(url);
  if (!url || !ok) return null;
  return (
    <TextureBoundary key={url}>
      <React.Suspense fallback={null}>{children}</React.Suspense>
    </TextureBoundary>
  );
}

/* ------------------------------------------------- DS — the portrait plane */

function PortraitPlane({ url, position = [3.7, 0.1, 0.4], scale = 1 }) {
  return (
    <TextureGate url={url}>
      <PortraitPlaneInner url={url} position={position} scale={scale} />
    </TextureGate>
  );
}

function PortraitPlaneInner({ url, position, scale }) {
  const { ACCENT } = useVoyage();
  const texture = useTexture(url, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });
  const meshRef = React.useRef(null);
  useDistanceFade(meshRef, 1);
  return (
    <Drift speed={1.4} rotationIntensity={0.12} floatIntensity={0.4}>
      <group position={position} rotation={[0, -0.18, 0]} scale={scale}>
        <mesh ref={meshRef}>
          <planeGeometry args={[2.5, 2.5]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <Line
          points={[[-1.25, -1.25, 0], [1.25, -1.25, 0], [1.25, 1.25, 0], [-1.25, 1.25, 0], [-1.25, -1.25, 0]]}
          color={ACCENT}
          transparent
          opacity={0.5}
          position={[0.14, -0.14, -0.05]}
        />
      </group>
    </Drift>
  );
}

/* -------------------------------------------------------- OS — HeroStation */

function HeroStation({ profile, projects, mobile = false }) {
  const { FONTS, INK, DIM } = useVoyage();

  const name = (profile?.name || "").trim();
  const cut = name.lastIndexOf(" ");
  const first = cut > 0 ? name.slice(0, cut) : name;
  const last = cut > 0 ? name.slice(cut + 1) : "";

  const headline = (profile?.headline || "").trim();
  const tagline = (profile?.tagline || "").trim();
  const availability = (profile?.availability || "").trim();

  const roles = React.useMemo(() => {
    const fromTagline = tagline
      ? tagline.split(/[,·|]/).map((s) => s.trim()).filter(Boolean)
      : [];
    if (fromTagline.length) return fromTagline;
    return headline ? [headline] : [];
  }, [tagline, headline]);

  const languages = (profile?.languages || [])
    .map((l) => (l?.name ? (l?.level ? `${l.name} (${l.level})` : l.name) : ""))
    .filter(Boolean)
    .join(" · ");

  const avatar = profile?.avatar || projects?.[0]?.thumbnail || "";

  if (!name && !headline && !tagline && !avatar) return null;

  const x = mobile ? -2.55 : -4.8;
  const nameSize = mobile ? 0.78 : 0.98;

  /* stacked sub-lines under the name — headline sits where the original alias
     was (-0.5); tagline and availability follow. */
  const subLines = [];
  let cursor = -0.5;
  if (headline) {
    subLines.push({ key: "headline", font: FONTS.reg, size: 0.26, color: INK, fillOpacity: 0.65, ls: 0.3, y: cursor, text: headline });
    cursor -= 0.42;
  }
  if (tagline) {
    subLines.push({ key: "tagline", font: FONTS.thin, size: 0.2, color: DIM, fillOpacity: 1, ls: 0.02, y: cursor, text: tagline });
    cursor -= 0.34;
  }
  if (availability) {
    subLines.push({ key: "availability", font: FONTS.thin, size: 0.16, color: DIM, fillOpacity: 1, ls: 0.12, y: cursor, text: availability });
    cursor -= 0.3;
  }
  const roleTop = Math.min(cursor - 0.38, -1.3);
  const langY = roleTop - roles.length * 0.46 - 0.18;

  return (
    <group position={[0, mobile ? -0.75 : 0, 0]}>
      {first ? (
        <Text
          font={FONTS.black}
          fontSize={nameSize}
          anchorX="left"
          position={[x, mobile ? 1.2 : 1.4, 0]}
          fillOpacity={0}
          strokeWidth="2%"
          strokeColor={INK}
          letterSpacing={0.02}
        >
          {first}
        </Text>
      ) : null}
      {last ? (
        <Text
          font={FONTS.black}
          fontSize={nameSize}
          anchorX="left"
          position={[x, 0.32, 0]}
          color={INK}
          letterSpacing={0.02}
        >
          {last}
        </Text>
      ) : null}

      {subLines.map((l) => (
        <Text
          key={l.key}
          font={l.font}
          fontSize={l.size}
          anchorX="left"
          position={[x + 0.05, l.y, 0]}
          color={l.color}
          fillOpacity={l.fillOpacity}
          letterSpacing={l.ls}
          maxWidth={mobile ? 5.2 : 6.4}
        >
          {l.text}
        </Text>
      ))}

      {roles.map((role, i) => (
        <group key={keyOf(role, i)} position={[x + 0.05, roleTop - i * 0.46, 0]}>
          <SpinStar position={[0.07, 0, 0]} size={0.09} speed={0.5 + i * 0.2} />
          <Text font={FONTS.thin} fontSize={0.3} anchorX="left" position={[0.4, 0, 0]} color={INK}>
            {role}
          </Text>
        </group>
      ))}

      {languages ? (
        <Text
          font={FONTS.thin}
          fontSize={0.15}
          anchorX="left"
          position={[x + 0.05, langY, 0]}
          color={DIM}
          letterSpacing={0.16}
          maxWidth={mobile ? 5.2 : 6.4}
        >
          {languages}
        </Text>
      ) : null}

      {avatar ? (
        <PortraitPlane
          url={avatar}
          position={mobile ? [0.3, 2.95, 0.3] : [3.7, 0.1, 0.4]}
          scale={mobile ? 0.82 : 1}
        />
      ) : null}
    </group>
  );
}

/* ------------------------------------------ kS + PS(about) — AboutStation */

function AboutStation({ about, title }) {
  const { FONTS, INK, DIM } = useVoyage();

  const summary = (about?.summary || "").trim();
  const paragraphs = (about?.description || "")
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);
  const highlights = (about?.highlights || [])
    .map((h) => (h?.text || "").trim())
    .filter(Boolean);
  const years = Number(about?.yearsOfExperience);
  const hasYears = Number.isFinite(years) && years > 0;
  const aboutImage = (about?.aboutImage || "").trim();

  if (!summary && !paragraphs.length && !highlights.length && !hasYears && !aboutImage)
    return null;

  let z = -8;
  const panels = [];

  /* The secondary photo drifts in first, before the long copy. */
  if (aboutImage) {
    panels.push(
      <Anchored key="about-image" z={z} offset={[-0.35, 0.15]}>
        <PortraitPlane url={aboutImage} position={[0, 0, 0]} scale={0.85} />
      </Anchored>
    );
    z -= 11;
  }

  paragraphs.forEach((p, i) => {
    panels.push(
      <Anchored key={`p-${i}`} z={z} offset={[0, i % 2 ? -0.2 : 0.25]}>
        <FadeText text={p} position={[0, 0, 0]} fontSize={0.3} font={FONTS.thin} />
      </Anchored>
    );
    z -= 10;
  });

  if (highlights.length) {
    /* Plain loop, not .map — the row cursor advances by a variable amount, and a
       closure that reassigns it trips the React Compiler. */
    const rows = [];
    let y = 1.35;
    for (let i = 0; i < highlights.length; i++) {
      const text = highlights[i];
      const long = text.length > 46;
      rows.push(
        <group key={i}>
          <SpinStar position={[0.05, y + 0.05, 0]} size={0.055} speed={0.4} opacity={0.7} />
          <Text
            font={FONTS.thin}
            fontSize={0.185}
            anchorX="left"
            anchorY="top"
            position={[0.28, y + 0.14, 0]}
            color={INK}
            maxWidth={3.9}
            lineHeight={1.4}
          >
            {text}
          </Text>
        </group>
      );
      y -= long ? 0.72 : 0.42;
    }
    panels.push(
      <Anchored key="highlights" z={z} offset={[0, -0.2]}>
        <ProximityFade position={[0, 0, 0]}>
          <TitledColumn x={-2.3} title={title}>
            {rows}
          </TitledColumn>
        </ProximityFade>
      </Anchored>
    );
    z -= 12;
  }

  if (hasYears) {
    panels.push(
      <Anchored key="years" z={z} offset={[0.6, 0.2]}>
        <StatCounter value={Math.round(years)} label="Years of experience" idx={0} />
      </Anchored>
    );
  }

  return (
    <group>
      {summary ? (
        <group>
          {title ? (
            <Text
              font={FONTS.thin}
              fontSize={0.24}
              position={[0, 1.55, 0]}
              color={DIM}
              letterSpacing={0.5}
              textAlign="center"
            >
              {title.toUpperCase()}
            </Text>
          ) : null}
          <Text
            font={FONTS.reg}
            fontSize={0.4}
            position={[0, 0, 0]}
            color={INK}
            maxWidth={8.6}
            textAlign="center"
            lineHeight={1.55}
            anchorY="middle"
          >
            {summary}
          </Text>
          <SpinStar position={[-4.9, 0, 0]} size={0.16} speed={0.3} />
          <SpinStar position={[4.9, 0, 0]} size={0.16} speed={-0.3} />
        </group>
      ) : null}
      {panels}
    </group>
  );
}

/* ------------------------------------------ jS / MS + NS — SkillsStation */

/* AS — the logo-wall arrangement */
const LOGO_SLOTS = [
  [-1.6, 1, 14], [1.8, -0.6, 11.5], [-2, -0.9, 9], [1.5, 0.9, 6.5],
  [-1.2, 0.2, 4], [2.2, 0.5, 1.5], [-1.9, -0.7, -1], [1.3, -1.1, -3.5],
  [-2.3, 0.8, -6], [1.9, 1.1, -8.5], [-1, -0.4, -11], [1.6, 0.3, -13.5],
];

const isImageIcon = (icon) =>
  typeof icon === "string" && (icon.startsWith("/") || icon.startsWith("http"));

function LogoPlane({ url, idx }) {
  return (
    <TextureGate url={url}>
      <LogoPlaneInner url={url} idx={idx} />
    </TextureGate>
  );
}

function LogoPlaneInner({ url, idx }) {
  const { ACCENT } = useVoyage();
  const texture = useTexture(url);
  const image = texture.image;
  const ratio = image && image.height ? image.width / image.height : 3;
  const width = Math.min(2.8, ratio * 0.42);
  const meshRef = React.useRef(null);
  useDistanceFade(meshRef, 0.85);
  return (
    <Drift speed={0.9 + idx * 0.13} rotationIntensity={0.12} floatIntensity={0.55}>
      <mesh ref={meshRef} rotation={[0, (idx % 2 === 0 ? 1 : -1) * 0.12, 0]}>
        <planeGeometry args={[width, width / ratio]} />
        <meshBasicMaterial color={ACCENT} alphaMap={texture} transparent opacity={0.85} depthWrite={false} />
      </mesh>
    </Drift>
  );
}

function SkillsStation({ skills, title }) {
  const { FONTS, INK, DIM, ACCENT } = useVoyage();
  const list = byOrder(skills).filter((s) => (s?.name || "").trim());
  if (!list.length) return null;

  /* group by category, preserving first-seen order */
  const groups = [];
  const index = new Map();
  list.forEach((skill) => {
    const cat = (skill.category || "").trim() || "General";
    if (!index.has(cat)) {
      index.set(cat, groups.length);
      groups.push({ name: cat, items: [] });
    }
    groups[index.get(cat)].items.push(skill);
  });

  /* Iconify ids (e.g. "logos:react") are not loadable textures — only real
     image urls make it onto the floating logo wall. */
  const logos = list.filter((s) => isImageIcon(s.icon));

  const renderRows = (items) => {
    let y = 1.35;
    return items.map((skill, i) => {
      const level = skill.level;
      const numeric = typeof level === "number" && Number.isFinite(level);
      const ratio = numeric ? clamp(level / 100, 0, 1) : 0;
      const node = (
        <group key={skill.name + i}>
          <SpinStar position={[0.05, y + 0.05, 0]} size={0.055} speed={0.4} opacity={0.7} />
          <Text
            font={FONTS.thin}
            fontSize={0.185}
            anchorX="left"
            anchorY="top"
            position={[0.28, y + 0.14, 0]}
            color={INK}
            maxWidth={3.4}
          >
            {skill.name}
          </Text>
          {numeric ? (
            <group position={[0.28, y - 0.19, 0]}>
              <mesh position={[0.8, 0, 0]}>
                <planeGeometry args={[1.6, 0.012]} />
                <meshBasicMaterial color={ACCENT} transparent opacity={0.15} />
              </mesh>
              <mesh position={[(1.6 * ratio) / 2, 0, 0.001]}>
                <planeGeometry args={[Math.max(0.001, 1.6 * ratio), 0.012]} />
                <meshBasicMaterial color={ACCENT} transparent opacity={0.7} />
              </mesh>
            </group>
          ) : level ? (
            <Text
              font={FONTS.thin}
              fontSize={0.12}
              anchorX="left"
              anchorY="top"
              position={[0.28, y - 0.14, 0]}
              color={DIM}
              letterSpacing={0.12}
            >
              {String(level)}
            </Text>
          ) : null}
        </group>
      );
      y -= numeric || level ? 0.56 : 0.42;
      return node;
    });
  };

  const pairs = chunk(groups, 2);
  const columnsStartZ = logos.length ? -18 : 6;

  return (
    <group>
      {title ? (
        <Anchored z={18} offset={[0, 0.4]}>
          <FadeText text={title} position={[0, 0, 0]} fontSize={0.36} font={FONTS.thin} />
        </Anchored>
      ) : null}

      {logos.map((skill, i) => {
        const slot = LOGO_SLOTS[i % LOGO_SLOTS.length];
        const wrap = Math.floor(i / LOGO_SLOTS.length) * 30;
        return (
          <Anchored key={`logo-${skill.name}-${i}`} z={slot[2] - wrap} offset={[slot[0], slot[1]]}>
            <LogoPlane url={skill.icon} idx={i} />
          </Anchored>
        );
      })}

      {pairs.map((pair, i) => (
        <Anchored key={`cols-${i}`} z={columnsStartZ - i * 11} offset={[0, i % 2 ? -0.2 : 0.2]}>
          <ProximityFade position={[0, 0, 0]}>
            {pair.map((group, j) => (
              <TitledColumn
                key={group.name}
                x={pair.length > 1 ? (j === 0 ? -4.6 : 0.6) : -2.3}
                title={group.name}
              >
                {renderRows(group.items)}
              </TitledColumn>
            ))}
          </ProximityFade>
        </Anchored>
      ))}
    </group>
  );
}

/* -------------------------------------------- LS / RS — ProjectsStation */

function CaseRow({ index, title, category, featured, y, onOpen }) {
  const { FONTS, INK, DIM, PRIMARY } = useVoyage();
  const shiftRef = React.useRef(null);
  const underlineRef = React.useRef(null);
  const amount = React.useRef(0);
  const [hovered, setHovered] = React.useState(false);
  useCursor(hovered);

  useFrame((_, delta) => {
    const k = Math.min(delta * 9, 1);
    amount.current += ((hovered ? 1 : 0) - amount.current) * k;
    if (shiftRef.current) shiftRef.current.position.x = amount.current * 0.3;
    if (underlineRef.current) {
      underlineRef.current.scale.x = Math.max(0.001, amount.current);
      underlineRef.current.material.opacity = amount.current * 0.85;
    }
  });

  return (
    <group position={[0, y, 0]}>
      <group ref={shiftRef}>
        <Text
          font={FONTS.bold}
          fontSize={0.58}
          anchorX="left"
          position={[-4.3, 0, 0]}
          color={PRIMARY}
          fillOpacity={hovered ? 0.95 : 0}
          strokeWidth="2%"
          strokeColor={INK}
        >
          {`${index + 1}.`}
        </Text>
        {featured ? <SpinStar position={[-3.25, 0, 0]} size={0.085} speed={0.45} opacity={0.9} /> : null}
        <Text
          font={FONTS.thin}
          fontSize={0.34}
          anchorX="left"
          position={[featured ? -2.95 : -3, 0, 0]}
          color={INK}
          maxWidth={7.2}
        >
          {title}
        </Text>
        {category ? (
          <Text
            font={FONTS.thin}
            fontSize={0.13}
            anchorX="left"
            position={[featured ? -2.95 : -3, -0.3, 0]}
            color={DIM}
            letterSpacing={0.2}
          >
            {category}
          </Text>
        ) : null}
      </group>
      <mesh ref={underlineRef} position={[0, -0.48, 0]}>
        <planeGeometry args={[8.8, 0.008]} />
        <meshBasicMaterial color={PRIMARY} transparent opacity={0} />
      </mesh>
      <mesh
        position={[0, -0.02, 0.05]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => onOpen?.(index)}
      >
        <planeGeometry args={[9, 0.92]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function ProjectsStation({ projects, title, onOpen }) {
  const { FONTS, INK, DIM } = useVoyage();
  const list = byOrder(projects).filter((p) => (p?.title || "").trim());
  if (!list.length) return null;

  return (
    <group>
      {title ? (
        <Text font={FONTS.thin} fontSize={0.42} position={[0, 3.05, 0]} color={INK} textAlign="center">
          {title}
        </Text>
      ) : null}
      <Text
        font={FONTS.thin}
        fontSize={0.16}
        position={[0, 2.62, 0]}
        color={DIM}
        textAlign="center"
        letterSpacing={0.25}
      >
        CLICK TO EXPAND
      </Text>
      {list.map((project, i) => (
        <CaseRow
          key={keyOf(project.slug || project.id, i)}
          index={i}
          title={project.title}
          category={(project.category || "").trim()}
          featured={!!project.featured}
          y={1.75 - i * 1.02}
          onOpen={onOpen}
        />
      ))}
    </group>
  );
}

/* ---------------------------------------- zS / VS — PublicationsStation */

function CardImage({ meshRef, url, handlers }) {
  return (
    <TextureGate url={url}>
      <CardImageInner meshRef={meshRef} url={url} handlers={handlers} />
    </TextureGate>
  );
}

function CardImageInner({ meshRef, url, handlers }) {
  const texture = useTexture(url, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });
  return (
    <mesh ref={meshRef} {...handlers}>
      <planeGeometry args={[3.5, 1.96]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

function CardBlank({ meshRef, label, handlers }) {
  const { FONTS, INK, ACCENT } = useVoyage();
  return (
    <group>
      <mesh ref={meshRef} {...handlers}>
        <planeGeometry args={[3.5, 1.96]} />
        <meshBasicMaterial color={ACCENT} transparent opacity={0.07} depthWrite={false} />
      </mesh>
      <Line
        points={[[-1.75, -0.98, 0], [1.75, -0.98, 0], [1.75, 0.98, 0], [-1.75, 0.98, 0], [-1.75, -0.98, 0]]}
        color={ACCENT}
        transparent
        opacity={0.35}
      />
      <Text
        font={FONTS.reg}
        fontSize={0.2}
        position={[0, 0, 0.01]}
        color={INK}
        maxWidth={3}
        textAlign="center"
        lineHeight={1.4}
      >
        {label}
      </Text>
    </group>
  );
}

function PublicationCard({ item, index, onOpen }) {
  const { FONTS, INK, DIM } = useVoyage();
  const rootRef = React.useRef(null);
  const tiltRef = React.useRef(null);
  const faceRef = React.useRef(null);
  const captionRef = React.useRef(null);
  const subRef = React.useRef(null);
  const tilt = React.useRef({ rx: 0, ry: 0 });
  const lastFade = React.useRef(-1);
  const tmp = React.useMemo(() => new THREE.Vector3(), []);
  const [hovered, setHovered] = React.useState(false);
  const [subY, setSubY] = React.useState(-1.62);
  useCursor(hovered);

  useFrame(({ camera }, delta) => {
    if (!rootRef.current || !tiltRef.current) return;
    const dist = camera.position.z - rootRef.current.getWorldPosition(tmp).z;
    const fadeIn = clamp((dist - 4.5) / 3, 0, 1);
    const fadeOut = clamp((20 - dist) / 4, 0, 1);
    const fade = Math.min(fadeIn, fadeOut);
    rootRef.current.visible = fade > 0.01;

    if (Math.abs(fade - lastFade.current) > 0.02) {
      lastFade.current = fade;
      if (faceRef.current?.material) {
        const mat = faceRef.current.material;
        if (faceRef.current.userData.baseOpacity === undefined)
          faceRef.current.userData.baseOpacity = mat.opacity ?? 1;
        mat.transparent = true;
        mat.opacity = faceRef.current.userData.baseOpacity * fade;
      }
      if (captionRef.current) {
        captionRef.current.fillOpacity = fade;
        captionRef.current.sync();
      }
      if (subRef.current) {
        subRef.current.fillOpacity = 0.9 * fade;
        subRef.current.sync();
      }
    }

    const k = Math.min(delta * 6, 1);
    tiltRef.current.rotation.x += (tilt.current.rx - tiltRef.current.rotation.x) * k;
    tiltRef.current.rotation.y += (tilt.current.ry - tiltRef.current.rotation.y) * k;
    const target = hovered ? 1.05 : 1;
    tiltRef.current.scale.setScalar(
      tiltRef.current.scale.x + (target - tiltRef.current.scale.x) * k
    );
  });

  const handlers = {
    onPointerMove: (e) => {
      if (!e.uv) return;
      tilt.current.ry = (e.uv.x - 0.5) * 0.35;
      tilt.current.rx = -(e.uv.y - 0.5) * 0.25;
    },
    onPointerOver: () => setHovered(true),
    onPointerOut: () => {
      setHovered(false);
      tilt.current.rx = 0;
      tilt.current.ry = 0;
    },
    onClick: () => onOpen?.(index),
  };

  const sub = [
    [item?.publisher, item?.author].filter(Boolean).join(" · "),
    year(item?.date),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <group ref={rootRef}>
      <Drift speed={0.9 + index * 0.14} rotationIntensity={0.08} floatIntensity={0.4}>
        <group ref={tiltRef}>
          {item?.thumbnail ? (
            <CardImage meshRef={faceRef} url={item.thumbnail} handlers={handlers} />
          ) : (
            <CardBlank meshRef={faceRef} label={item?.title || ""} handlers={handlers} />
          )}
          {item?.title ? (
            <Text
              ref={captionRef}
              font={FONTS.reg}
              fontSize={0.155}
              anchorX="left"
              anchorY="top"
              position={[-1.75, -1.14, 0]}
              color={INK}
              maxWidth={3.5}
              lineHeight={1.35}
              onSync={(t) => {
                const bounds = t.textRenderInfo?.blockBounds;
                if (!bounds) return;
                const next = -1.14 + bounds[1] - 0.14;
                setSubY((prev) => (Math.abs(prev - next) > 0.01 ? next : prev));
              }}
            >
              {item.title}
            </Text>
          ) : null}
          {sub ? (
            <Text
              ref={subRef}
              font={FONTS.thin}
              fontSize={0.115}
              anchorX="left"
              anchorY="top"
              position={[-1.75, subY, 0]}
              color={DIM}
              letterSpacing={0.12}
            >
              {sub}
            </Text>
          ) : null}
        </group>
      </Drift>
    </group>
  );
}

/* BS — the small parallax offsets each card rests at */
const CARD_RESTS = [[-0.45, 0.35], [0.5, -0.2], [-0.4, 0.3], [0.45, 0.35], [-0.35, -0.25], [0.4, 0.25]];

function PublicationsStation({ publications, title, onOpen }) {
  const { FONTS } = useVoyage();
  const list = byOrder(publications).filter((p) => (p?.title || "").trim());
  if (!list.length) return null;

  return (
    <group>
      <Anchored z={cardZ(0) + 9} offset={[0, 0.3]}>
        {title ? (
          <FadeText text={title} position={[0, 0.25, 0]} fontSize={0.42} font={FONTS.thin} />
        ) : null}
        <FadeText
          text="CLICK TO OPEN"
          position={[0, -0.25, 0]}
          fontSize={0.16}
          font={FONTS.thin}
          maxOpacity={0.45}
        />
      </Anchored>
      {list.map((item, i) => (
        <Anchored
          key={keyOf(item.slug || item.id, i)}
          z={cardZ(i)}
          offset={CARD_RESTS[i % CARD_RESTS.length]}
        >
          <PublicationCard item={item} index={i} onOpen={onOpen} />
        </Anchored>
      ))}
    </group>
  );
}

/* ---------------------------------------------- NS + FS — ServicesStation */

function ServicesStation({ services, title, onOpen }) {
  const { FONTS, INK, DIM, ACCENT } = useVoyage();
  const all = byOrder(services).filter((s) => !s?.hidden && (s?.title || "").trim());
  if (!all.length) return null;

  /* onOpen must reference the index within the FULL visible list, so capture it
     before chunking. */
  const indexed = all.map((service, i) => ({ service, i }));
  const panels = chunk(indexed, 2);

  return (
    <group>
      {title ? (
        <Anchored z={16} offset={[0, 0.35]}>
          <FadeText text={title} position={[0, 0, 0]} fontSize={0.4} font={FONTS.thin} />
        </Anchored>
      ) : null}
      {panels.map((panel, p) => {
        let y = 1.35;
        const rows = panel.map(({ service, i }) => {
          const description = (service.description || "").trim();
          const priceLine = [
            service.price
              ? `${service.price}${service.priceUnit ? ` ${service.priceUnit}` : ""}`
              : "",
            (service.timeline || "").trim(),
          ]
            .filter(Boolean)
            .join(" · ");
          const descLines = description ? Math.ceil(description.length / 46) : 0;
          const descBottom = y - 0.2 - descLines * 0.22;
          const rowHeight = 0.62 + descLines * 0.22 + (priceLine ? 0.26 : 0);
          const node = (
            <group key={service.title + i}>
              <SpinStar position={[0.05, y + 0.05, 0]} size={0.055} speed={0.4} opacity={0.7} />
              <Text
                font={FONTS.bold}
                fontSize={0.21}
                anchorX="left"
                anchorY="top"
                position={[0.28, y + 0.14, 0]}
                color={INK}
                maxWidth={4.3}
              >
                {service.title}
              </Text>
              {description ? (
                <Text
                  font={FONTS.thin}
                  fontSize={0.14}
                  anchorX="left"
                  anchorY="top"
                  position={[0.28, y - 0.2, 0]}
                  color={DIM}
                  maxWidth={4.3}
                  lineHeight={1.45}
                >
                  {description}
                </Text>
              ) : null}
              {priceLine ? (
                <Text
                  font={FONTS.thin}
                  fontSize={0.13}
                  anchorX="left"
                  anchorY="top"
                  position={[0.28, descBottom - 0.04, 0]}
                  color={ACCENT}
                  letterSpacing={0.14}
                >
                  {priceLine}
                </Text>
              ) : null}
              <mesh
                position={[2.1, y - rowHeight / 2 + 0.1, 0.05]}
                onClick={() => onOpen?.(i)}
              >
                <planeGeometry args={[4.4, Math.max(0.3, rowHeight)]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            </group>
          );
          y -= rowHeight;
          return node;
        });
        return (
          <Anchored key={`svc-${p}`} z={4 - p * 12} offset={[0, p % 2 ? -0.2 : 0.2]}>
            <ProximityFade position={[0, 0, 0]}>
              <TitledColumn x={-2.3} title={title}>
                {rows}
              </TitledColumn>
            </ProximityFade>
          </Anchored>
        );
      })}
    </group>
  );
}

/* -------------------------------------- PS(experience) — ExperienceStation */

function ExperienceStation({ experience, title }) {
  const { FONTS, INK, DIM } = useVoyage();
  const all = byOrder(experience).filter(
    (e) => (e?.role || "").trim() || (e?.company || "").trim()
  );
  if (!all.length) return null;

  const panels = chunk(all, 8);

  return (
    <group>
      {title ? (
        <Anchored z={14} offset={[0, 0.2]}>
          <FadeText text={title} position={[0, 0, 0]} fontSize={0.42} font={FONTS.thin} />
        </Anchored>
      ) : null}
      {panels.map((panel, p) => {
        let y = 1.35;
        const rows = panel.map((item, i) => {
          const head = [(item.role || "").trim(), (item.company || "").trim()]
            .filter(Boolean)
            .join(" @ ");
          const from = year(item.startDate);
          const to = item.currentlyWorking ? "Present" : year(item.endDate);
          const rangeLabel = [from, to].filter(Boolean).join(" — ");
          const meta = [rangeLabel, (item.location || "").trim(), (item.type || "").trim()]
            .filter(Boolean)
            .join(" · ");
          const long = head.length > 42;
          const node = (
            <group key={(item.company || "") + i}>
              <SpinStar position={[0.05, y + 0.05, 0]} size={0.055} speed={0.4} opacity={0.7} />
              <Text
                font={FONTS.thin}
                fontSize={0.185}
                anchorX="left"
                anchorY="top"
                position={[0.28, y + 0.14, 0]}
                color={INK}
                maxWidth={4.6}
              >
                {head}
              </Text>
              {meta ? (
                <Text
                  font={FONTS.thin}
                  fontSize={0.125}
                  anchorX="left"
                  anchorY="top"
                  position={[0.28, y - (long ? 0.36 : 0.15), 0]}
                  color={DIM}
                  maxWidth={4.6}
                >
                  {meta}
                </Text>
              ) : null}
            </group>
          );
          y -= long ? 0.79 : 0.56;
          return node;
        });
        return (
          <Anchored key={`exp-${p}`} z={6 - p * 12} offset={[0, p % 2 ? -0.2 : 0.9]}>
            <ProximityFade position={[0, 0, 0]}>
              <TitledColumn x={-2.3} title={title}>
                {rows}
              </TitledColumn>
            </ProximityFade>
          </Anchored>
        );
      })}
    </group>
  );
}

/* ---------------------------------------------- NS — EducationStation */

function EducationStation({ education, title }) {
  const { FONTS, INK, DIM } = useVoyage();
  const all = byOrder(education).filter(
    (e) => (e?.institution || "").trim() || (e?.degree || "").trim()
  );
  if (!all.length) return null;

  const panels = chunk(all, 5);

  return (
    <group>
      {title ? (
        <Anchored z={14} offset={[0, 0.2]}>
          <FadeText text={title} position={[0, 0, 0]} fontSize={0.42} font={FONTS.thin} />
        </Anchored>
      ) : null}
      {panels.map((panel, p) => {
        let y = 1.35;
        const rows = panel.map((item, i) => {
          const head = (item.institution || "").trim() || (item.degree || "").trim();
          const study = [(item.degree || "").trim(), (item.field || "").trim()]
            .filter(Boolean)
            .join(" · ");
          const rangeLabel = [year(item.startDate), year(item.endDate)].filter(Boolean).join(" — ");
          const meta = [rangeLabel, (item.grade || "").trim()].filter(Boolean).join(" · ");
          const node = (
            <group key={head + i}>
              <SpinStar position={[0.05, y + 0.05, 0]} size={0.055} speed={0.4} opacity={0.7} />
              <Text
                font={FONTS.thin}
                fontSize={0.185}
                anchorX="left"
                anchorY="top"
                position={[0.28, y + 0.14, 0]}
                color={INK}
                maxWidth={4.6}
              >
                {head}
              </Text>
              {study ? (
                <Text
                  font={FONTS.thin}
                  fontSize={0.14}
                  anchorX="left"
                  anchorY="top"
                  position={[0.28, y - 0.16, 0]}
                  color={INK}
                  maxWidth={4.6}
                >
                  {study}
                </Text>
              ) : null}
              {meta ? (
                <Text
                  font={FONTS.thin}
                  fontSize={0.125}
                  anchorX="left"
                  anchorY="top"
                  position={[0.28, y - (study ? 0.44 : 0.16), 0]}
                  color={DIM}
                >
                  {meta}
                </Text>
              ) : null}
            </group>
          );
          y -= study && meta ? 0.86 : 0.62;
          return node;
        });
        return (
          <Anchored key={`edu-${p}`} z={4 - p * 12} offset={[0, p % 2 ? -0.2 : 0.4]}>
            <ProximityFade position={[0, 0, 0]}>
              <TitledColumn x={-2.3} title={title}>
                {rows}
              </TitledColumn>
            </ProximityFade>
          </Anchored>
        );
      })}
    </group>
  );
}

/* -------------------------------------- NS x2 — CredentialsStation */

function CredentialRows({ items, primaryKey, secondaryKey, dateKey }) {
  const { FONTS, INK, DIM } = useVoyage();
  /* Plain loop, not .map — the row cursor advances by a variable amount, and a
     closure that reassigns it trips the React Compiler. */
  const rows = [];
  let y = 1.35;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const head = (item[primaryKey] || "").trim();
    const meta = [(item[secondaryKey] || "").trim(), year(item[dateKey])]
      .filter(Boolean)
      .join(" · ");
    const long = head.length > 42;
    rows.push(
      <group key={head + i}>
        <SpinStar position={[0.05, y + 0.05, 0]} size={0.055} speed={0.4} opacity={0.7} />
        <Text
          font={FONTS.thin}
          fontSize={0.175}
          anchorX="left"
          anchorY="top"
          position={[0.28, y + 0.14, 0]}
          color={INK}
          maxWidth={3.4}
        >
          {head}
        </Text>
        {meta ? (
          <Text
            font={FONTS.thin}
            fontSize={0.12}
            anchorX="left"
            anchorY="top"
            position={[0.28, y - (long ? 0.36 : 0.15), 0]}
            color={DIM}
            maxWidth={3.4}
          >
            {meta}
          </Text>
        ) : null}
      </group>
    );
    y -= long ? 0.76 : 0.54;
  }
  return rows;
}

function CredentialsStation({ certifications, achievements, title }) {
  const { FONTS } = useVoyage();
  const certs = byOrder(certifications).filter((c) => (c?.title || "").trim());
  const wins = byOrder(achievements).filter((a) => (a?.title || "").trim());
  if (!certs.length && !wins.length) return null;

  const both = certs.length > 0 && wins.length > 0;

  return (
    <group>
      {title ? (
        <Anchored z={14} offset={[0, 0.2]}>
          <FadeText text={title} position={[0, 0, 0]} fontSize={0.42} font={FONTS.thin} />
        </Anchored>
      ) : null}
      <Anchored z={4} offset={[0, 0.4]}>
        <ProximityFade position={[0, 0, 0]}>
          {certs.length ? (
            <TitledColumn x={both ? -4.6 : -2.3} title={title}>
              <CredentialRows
                items={certs}
                primaryKey="title"
                secondaryKey="issuer"
                dateKey="issueDate"
              />
            </TitledColumn>
          ) : null}
          {wins.length ? (
            <TitledColumn x={both ? 0.6 : -2.3} title={title}>
              <CredentialRows
                items={wins}
                primaryKey="title"
                secondaryKey="organization"
                dateKey="date"
              />
            </TitledColumn>
          ) : null}
        </ProximityFade>
      </Anchored>
    </group>
  );
}

/* -------------------------------------------- US — TestimonialsStation */

const PANEL_OFFSET_Y = [0.4, 0.2, 0];

function StarRow({ rating, position }) {
  return (
    <group position={position}>
      {[0, 1, 2, 3, 4].map((i) => (
        <SpinStar
          key={i}
          position={[(i - 2) * 0.34, 0, 0]}
          size={0.09}
          speed={0.3 + i * 0.1}
          opacity={i < rating ? 1 : 0.2}
        />
      ))}
    </group>
  );
}

function TestimonialsStation({ testimonials, title }) {
  const { FONTS } = useVoyage();
  const list = byOrder(testimonials).filter((t) => (t?.message || "").trim());
  if (!list.length) return null;

  return (
    <group>
      {title ? (
        <Anchored z={12} offset={[0, 0.4]}>
          <FadeText text={title} position={[0, 0, 0]} fontSize={0.36} font={FONTS.thin} />
        </Anchored>
      ) : null}
      {list.map((item, i) => {
        const who = [(item.name || "").trim(), (item.role || "").trim(), (item.company || "").trim()]
          .filter(Boolean)
          .join(" · ");
        const rating = Number(item.rating);
        const hasRating = Number.isFinite(rating) && rating > 0;
        return (
          <Anchored
            key={(item.name || "") + i}
            z={-3 - i * 11}
            offset={[0, PANEL_OFFSET_Y[i % PANEL_OFFSET_Y.length]]}
          >
            <FadeText text={item.message} position={[0, 0.5, 0]} fontSize={0.4} font={FONTS.thin} />
            {who ? (
              <FadeText
                text={who}
                position={[0, -0.95, 0]}
                fontSize={0.17}
                font={FONTS.thin}
                maxOpacity={0.55}
              />
            ) : null}
            {hasRating ? (
              <ProximityFade position={[0, -1.35, 0]}>
                <StarRow rating={rating} position={[0, 0, 0]} />
              </ProximityFade>
            ) : null}
          </Anchored>
        );
      })}
      <SpinStar position={[-4.6, 0, 0]} size={0.13} speed={0.35} />
      <SpinStar position={[4.6, 0, 0]} size={0.13} speed={-0.35} />
    </group>
  );
}

/* ---------------------------------------------------- WS — ContactStation */

function Starmark({ meshRef }) {
  return (
    <TextureGate url={STARMARK_URL}>
      <StarmarkInner meshRef={meshRef} />
    </TextureGate>
  );
}

function StarmarkInner({ meshRef }) {
  const { ACCENT } = useVoyage();
  const texture = useTexture(STARMARK_URL);
  return (
    <Drift speed={0.8} rotationIntensity={0.06} floatIntensity={0.35}>
      <mesh ref={meshRef} position={[0, 1.2, -5]}>
        <planeGeometry args={[4.2 * 0.83, 4.2]} />
        <meshBasicMaterial color={ACCENT} alphaMap={texture} transparent opacity={0} depthWrite={false} />
      </mesh>
    </Drift>
  );
}

function ContactStation({ profile, title, mobile = false }) {
  const { FONTS, INK, DIM, PRIMARY } = useVoyage();
  const [hovered, setHovered] = React.useState(false);
  useCursor(hovered);

  const rootRef = React.useRef(null);
  const headingRef = React.useRef(null);
  const emailRef = React.useRef(null);
  const noteRef = React.useRef(null);
  const nameRef = React.useRef(null);
  const phoneRef = React.useRef(null);
  const markRef = React.useRef(null);
  const ruleRef = React.useRef(null);
  const last = React.useRef({ fade: -1, hover: false });
  const tmp = React.useMemo(() => new THREE.Vector3(), []);

  const email = (profile?.email || "").trim();
  const phone = (profile?.phone || "").trim();
  const location = (profile?.location || "").trim();
  const name = (profile?.name || "").trim();
  const heading = (title || "").trim() || "LET'S TALK";

  useFrame(({ camera }) => {
    if (!rootRef.current) return;
    const fade = clamp(
      (14 - (camera.position.z - rootRef.current.getWorldPosition(tmp).z)) / 4,
      0,
      1
    );
    if (Math.abs(fade - last.current.fade) < 0.02 && last.current.hover === hovered) return;
    last.current = { fade, hover: hovered };
    if (headingRef.current) {
      headingRef.current.fillOpacity = fade;
      headingRef.current.sync();
    }
    if (emailRef.current) {
      emailRef.current.fillOpacity = fade * (hovered ? 1 : 0.7);
      emailRef.current.sync();
    }
    if (phoneRef.current) {
      phoneRef.current.fillOpacity = fade * 0.75;
      phoneRef.current.sync();
    }
    if (noteRef.current) {
      noteRef.current.fillOpacity = fade * 0.4;
      noteRef.current.sync();
    }
    if (nameRef.current) {
      nameRef.current.strokeOpacity = fade * 0.55;
      nameRef.current.sync();
    }
    if (markRef.current?.material) markRef.current.material.opacity = fade * 0.24;
    if (ruleRef.current?.material) ruleRef.current.material.opacity = fade * (hovered ? 0.9 : 0.3);
  });

  return (
    <group ref={rootRef}>
      <Starmark meshRef={markRef} />

      {name ? (
        <Text
          ref={nameRef}
          font={FONTS.black}
          fontSize={mobile ? 1.05 : 0.72}
          position={[0, -3.1, -5]}
          fillOpacity={0}
          strokeWidth="2%"
          strokeColor={INK}
          strokeOpacity={0}
          letterSpacing={0.08}
        >
          {name.toUpperCase()}
        </Text>
      ) : null}

      <Text
        ref={headingRef}
        font={FONTS.black}
        fontSize={1.05}
        position={[0, 0.75, 0]}
        color={INK}
        fillOpacity={0}
        letterSpacing={0.03}
      >
        {heading}
      </Text>

      {email ? (
        <Text
          ref={emailRef}
          font={FONTS.thin}
          fontSize={0.3}
          position={[0, -0.45, 0]}
          color={PRIMARY}
          fillOpacity={0}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          onClick={() => window.open(`mailto:${email}`)}
        >
          {email}
        </Text>
      ) : null}

      <mesh ref={ruleRef} position={[0, -0.72, 0]}>
        <planeGeometry args={[4.4, 0.006]} />
        <meshBasicMaterial color={PRIMARY} transparent opacity={0} />
      </mesh>

      {phone ? (
        <Text
          ref={phoneRef}
          font={FONTS.thin}
          fontSize={0.2}
          position={[0, -1.05, 0]}
          color={DIM}
          fillOpacity={0}
          letterSpacing={0.12}
        >
          {phone}
        </Text>
      ) : null}

      {location ? (
        <Text
          ref={noteRef}
          font={FONTS.thin}
          fontSize={0.15}
          position={[0, -1.55, 0]}
          color={DIM}
          fillOpacity={0}
          letterSpacing={0.3}
        >
          {location.toUpperCase()}
        </Text>
      ) : null}

      <SpinStar position={[-3.4, 0.75, 0]} size={0.18} speed={0.4} />
      <SpinStar position={[3.4, 0.75, 0]} size={0.18} speed={-0.4} />
    </group>
  );
}

/* ========================================================================== */
/*  YS — VoyageScene (scene root)                                              */
/* ========================================================================== */

/* The two stations that were column-heavy in the original (PS) get the wider
   scale; the hero gets its own; everything else the base scale. */
const WIDE_SECTIONS = new Set(["about", "experience", "education", "credentials", "skills", "services"]);

function VoyageScene({ sections, onOpenProject, onOpenPublication, onOpenService }) {
  const { merged, journey, portfolio } = useVoyage();
  const { size } = useThree();

  const aspect = size.width / size.height;
  const worldWidth = 18 * Math.tan((55 / 2) * (Math.PI / 180)) * aspect;
  const baseScale = Math.min(1, Math.max(0.38, worldWidth / 11.4));
  const mobile = aspect < 0.8;
  const wideScale = Math.min(0.88, Math.max(0.5, worldWidth / 6));
  const heroScale = mobile ? Math.min(1, Math.max(0.45, worldWidth / 7.5)) : baseScale;
  const base = [baseScale, baseScale, 1];

  const ids = sections || [];
  const stations = journey?.stations || [];
  const lastZ = stations.length ? stations[stations.length - 1][2] : 0;

  const titleOf = (id) =>
    id === "hero" ? "" : getSectionTitle(portfolio?.sectionTitles, id);

  const scaleFor = (id) => {
    if (id === "hero") return [heroScale, heroScale, 1];
    if (id === "publications") return undefined;
    if (WIDE_SECTIONS.has(id)) return [wideScale, wideScale, 1];
    return base;
  };

  const stationFor = (id) => {
    switch (id) {
      case "hero":
        return (
          <HeroStation
            profile={portfolio?.profile}
            projects={byOrder(portfolio?.projects)}
            mobile={mobile}
          />
        );
      case "about":
        return <AboutStation about={portfolio?.about} title={titleOf("about")} />;
      case "skills":
        return <SkillsStation skills={portfolio?.skills} title={titleOf("skills")} />;
      case "projects":
        return (
          <ProjectsStation
            projects={portfolio?.projects}
            title={titleOf("projects")}
            onOpen={onOpenProject}
          />
        );
      case "publications":
        return (
          <PublicationsStation
            publications={portfolio?.publications}
            title={titleOf("publications")}
            onOpen={onOpenPublication}
          />
        );
      case "services":
        return (
          <ServicesStation
            services={portfolio?.services}
            title={titleOf("services")}
            onOpen={onOpenService}
          />
        );
      case "experience":
        return <ExperienceStation experience={portfolio?.experience} title={titleOf("experience")} />;
      case "education":
        return <EducationStation education={portfolio?.education} title={titleOf("education")} />;
      case "credentials":
        return (
          <CredentialsStation
            certifications={portfolio?.certifications}
            achievements={portfolio?.achievements}
            title={titleOf("credentials")}
          />
        );
      case "testimonials":
        return (
          <TestimonialsStation
            testimonials={portfolio?.testimonials}
            title={titleOf("testimonials")}
          />
        );
      case "contact":
        return (
          <ContactStation profile={portfolio?.profile} title={titleOf("contact")} mobile={mobile} />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <CameraRig />
      <fog attach="fog" args={[merged.backgroundColor, 7, 30]} />

      {/* Backdrop never suspends on fonts/textures. */}
      <Starfield />
      <DriftStars />

      {ids.map((id, i) => {
        const node = stationFor(id);
        if (!node) return null;
        return (
          <React.Suspense key={id} fallback={null}>
            <group position={stations[i] || [0, 0, i * -STATION_GAP]} scale={scaleFor(id)}>
              {node}
            </group>
          </React.Suspense>
        );
      })}

      <FogBank position={[0, -5.8, lastZ - 6]} width={60} height={15} />
    </>
  );
}

/* ========================================================================== */
/* 1. STYLESHEET                                                              */
/* ========================================================================== */

/* eslint-enable react-hooks/immutability, react-hooks/preserve-manual-memoization */

const VOYAGE_CSS = (merged, FONTS) => `
@font-face{font-family:"Unbounded";font-style:normal;font-weight:400;font-display:swap;src:url("/templates/voyage/fonts/unbounded-latin-400-normal.ttf") format("truetype")}
@font-face{font-family:"Unbounded";font-style:normal;font-weight:700;font-display:swap;src:url("/templates/voyage/fonts/unbounded-latin-700-normal.ttf") format("truetype")}
@font-face{font-family:"Unbounded";font-style:normal;font-weight:900;font-display:swap;src:url("/templates/voyage/fonts/unbounded-latin-900-normal.ttf") format("truetype")}
@font-face{font-family:"Space Grotesk";font-style:normal;font-weight:300;font-display:swap;src:url("/templates/voyage/fonts/space-grotesk-latin-300-normal.ttf") format("truetype")}
@font-face{font-family:"Space Grotesk";font-style:normal;font-weight:400;font-display:swap;src:url("/templates/voyage/fonts/space-grotesk-latin-400-normal.ttf") format("truetype")}

.voyage-root{
  --paper:${merged.backgroundColor};
  --ink:${merged.textColor};
  --ink-dim:${merged.textSecondaryColor};
  --line:${merged.cardBorderColor};
  --primary:${merged.primaryColor};
  --accent:${merged.accentColor};
  --card-bg:${merged.cardBackgroundColor};
  --radius:${merged.borderRadius};
  --display:"${FONTS.displayCss}", sans-serif;
  --body:"${FONTS.bodyCss}", sans-serif;
  width:100%;height:100%;overflow:hidden;
  position:fixed;inset:0;
  background:var(--paper);color:var(--ink);
  font-family:var(--body);-webkit-font-smoothing:antialiased;
}
.voyage-root *{box-sizing:border-box;margin:0;padding:0;scrollbar-width:none}
.voyage-root ::selection{background:var(--ink);color:var(--paper)}
.voyage-root ::-webkit-scrollbar{display:none}

.voyage-root .scroller{z-index:5;overscroll-behavior:none;position:fixed;inset:0;overflow:hidden auto}
.voyage-root .overlay{pointer-events:none;z-index:10;position:fixed;inset:0}
.voyage-root .header{justify-content:space-between;align-items:center;gap:16px;display:flex;position:absolute;top:28px;left:32px;right:32px}
.voyage-root .brand{font-family:var(--body);letter-spacing:.06em;align-items:center;gap:12px;font-size:15px;font-weight:300;display:flex}
.voyage-root .brand img{display:block;object-fit:contain}
.voyage-root .brand .monogram{font-family:var(--display);border:1px solid var(--line);border-radius:50%;width:30px;height:30px;align-items:center;justify-content:center;font-size:13px;font-weight:700;display:flex}
.voyage-root .status{letter-spacing:.22em;text-transform:uppercase;color:var(--ink-dim);font-size:11px}
.voyage-root .header-side{align-items:center;gap:14px;display:flex}
.voyage-root .header-actions{pointer-events:auto;align-items:center;gap:8px;display:flex}
.voyage-root .header-actions .case-link{padding:9px 16px;font-size:10px;letter-spacing:.2em;cursor:pointer;background:0 0;font-family:var(--body)}

.voyage-root .progress-track{background:var(--line);width:1px;height:38vh;position:absolute;top:50%;right:32px;transform:translateY(-50%)}
.voyage-root .progress-fill{background:var(--primary);transform-origin:top;width:100%;height:0%}

.voyage-root .section-nav{pointer-events:auto;position:absolute;bottom:30px;left:32px}
.voyage-root .section-label{cursor:pointer;font-family:var(--body);letter-spacing:.28em;text-transform:uppercase;color:var(--ink-dim);background:0 0;border:none;align-items:center;padding:6px 0;font-size:11px;transition:color .25s;display:flex}
.voyage-root .section-label:hover{color:var(--ink)}
.voyage-root .section-label b{color:var(--ink);margin-left:10px;font-weight:400}
.voyage-root .section-label .chev{border-top:1px solid;border-right:1px solid;width:7px;height:7px;margin-left:12px;transition:transform .3s;display:inline-block;transform:rotate(-45deg)translateY(2px)}
.voyage-root .section-label .chev.open{transform:rotate(135deg)translateY(2px)}
.voyage-root .nav-burger{display:none;cursor:pointer;background:0 0;border:1px solid var(--line);border-radius:50%;width:38px;height:38px;color:var(--ink);align-items:center;justify-content:center;font-size:15px;line-height:1}
.voyage-root .section-menu{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid var(--line);background:color-mix(in srgb, var(--paper) 88%, transparent);min-width:240px;padding:8px 0;list-style:none;animation:.3s cubic-bezier(.2,.8,.2,1) voyage-menu-rise;position:absolute;bottom:calc(100% + 14px);left:0;z-index:12}
@keyframes voyage-menu-rise{0%{opacity:0;transform:translateY(12px)}}
.voyage-root .section-menu button{cursor:pointer;width:100%;font-family:var(--body);letter-spacing:.24em;text-transform:uppercase;text-align:left;color:var(--ink-dim);background:0 0;border:none;align-items:baseline;gap:12px;padding:9px 18px;font-size:11px;transition:background .15s,color .15s;display:flex}
.voyage-root .section-menu button span{opacity:.55;font-size:9px}
.voyage-root .section-menu button:hover{background:var(--primary);color:var(--paper)}
.voyage-root .section-menu button.active{color:var(--ink)}
.voyage-root .section-menu button.active:hover{color:var(--paper)}

.voyage-root .hint{letter-spacing:.3em;text-transform:uppercase;color:var(--ink-dim);flex-direction:column;align-items:center;gap:10px;font-size:11px;transition:opacity .6s;display:flex;position:absolute;bottom:30px;left:50%;transform:translate(-50%)}
.voyage-root .hint .line{background:var(--line);width:1px;height:42px;position:relative;overflow:hidden}
.voyage-root .hint .line:after{content:"";background:var(--ink);animation:1.8s ease-in-out infinite voyage-drip;position:absolute;inset:0}
@keyframes voyage-drip{0%{transform:translateY(-100%)}60%,to{transform:translateY(100%)}}
@keyframes voyage-spin{to{transform:rotate(360deg)}}

.voyage-root .grain{z-index:9;pointer-events:none;opacity:.55;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 250 250' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.72' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='0.09'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");animation:.9s steps(4,end) infinite voyage-grain;position:fixed;inset:-100px}
.voyage-root .vignette{z-index:8;pointer-events:none;background:radial-gradient(transparent 55%, color-mix(in srgb, var(--paper) 50%, transparent) 100%);position:fixed;inset:0}
@keyframes voyage-grain{0%{transform:translate(0)}25%{transform:translate(-40px,30px)}50%{transform:translate(30px,-45px)}75%{transform:translate(-25px,-30px)}to{transform:translate(0)}}

.voyage-root .loader{z-index:40;background:var(--paper);flex-direction:column;justify-content:center;align-items:center;gap:18px;transition:opacity .8s .2s;display:flex;position:fixed;inset:0}
.voyage-root .loader.done{opacity:0;pointer-events:none}
.voyage-root .loader .word{font-family:var(--display);letter-spacing:.04em;color:transparent;-webkit-text-stroke:1px var(--ink);font-size:clamp(40px,8vw,96px);font-weight:900;text-align:center}
.voyage-root .loader .pct{letter-spacing:.3em;color:var(--ink-dim);font-size:11px}

.voyage-root .modal-backdrop{z-index:30;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);background:color-mix(in srgb, var(--paper) 93%, transparent);justify-content:center;align-items:center;padding:24px;animation:.35s voyage-fade-in;display:flex;position:fixed;inset:0}
@keyframes voyage-fade-in{0%{opacity:0}}
.voyage-root .modal{background:var(--card-bg);border:1px solid var(--line);width:min(760px,100%);max-height:86vh;padding:clamp(28px,5vw,56px);animation:.45s cubic-bezier(.2,.8,.2,1) voyage-rise;position:relative;overflow-y:auto}
@keyframes voyage-rise{0%{opacity:0;transform:translateY(28px)}}
.voyage-root .modal .index{font-family:var(--display);color:transparent;-webkit-text-stroke:1px var(--ink);font-size:clamp(64px,12vw,128px);font-weight:900;line-height:1}
.voyage-root .modal h2{font-family:var(--display);margin:18px 0 6px;font-size:clamp(20px,3.4vw,32px);font-weight:700;line-height:1.25}
.voyage-root .modal .meta{letter-spacing:.24em;text-transform:uppercase;color:var(--ink-dim);margin-bottom:26px;font-size:12px}
.voyage-root .modal p{color:color-mix(in srgb, var(--ink) 85%, transparent);max-width:56ch;font-size:17px;font-weight:300;line-height:1.7}
.voyage-root .modal .facts{border-top:1px solid var(--line);margin-top:30px}
.voyage-root .modal .facts div{border-bottom:1px solid var(--line);letter-spacing:.08em;color:var(--ink-dim);padding:13px 2px;font-size:13px}

.voyage-root .video-modal{width:min(1400px,94vw);animation:.45s cubic-bezier(.2,.8,.2,1) voyage-rise;position:relative}
.voyage-root .video-frame{aspect-ratio:16/9;border:1px solid var(--line);background:var(--paper);width:100%;max-height:82vh}
.voyage-root .video-frame iframe,.voyage-root .video-frame video{border:0;width:100%;height:100%;display:block;object-fit:contain}
.voyage-root .video-frame img{width:100%;height:100%;display:block;object-fit:contain}
.voyage-root .video-caption{justify-content:space-between;align-items:baseline;gap:24px;padding:16px 2px 0;display:flex}
.voyage-root .video-caption span{font-family:var(--display);font-size:15px;font-weight:400;line-height:1.4}
.voyage-root .video-caption em{letter-spacing:.2em;text-transform:uppercase;color:var(--ink-dim);white-space:nowrap;font-size:11px;font-style:normal}

.voyage-root .deck-modal{width:min(1280px,94vw,96vh);animation:.45s cubic-bezier(.2,.8,.2,1) voyage-rise;position:relative}
.voyage-root .deck-modal .deck-frame,.voyage-root .deck-modal .video-frame{max-height:54vh}
.voyage-root .deck-frame{aspect-ratio:16/9;border:1px solid var(--line);touch-action:pan-y;background:var(--paper);width:100%;max-height:80vh;position:relative;overflow:hidden}
.voyage-root .deck-frame img{object-fit:contain;-webkit-user-select:none;user-select:none;width:100%;height:100%;display:block}
.voyage-root .deck-nav{border:1px solid var(--line);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);width:52px;height:52px;color:var(--ink);cursor:pointer;background:color-mix(in srgb, var(--paper) 55%, transparent);border-radius:50%;font-size:24px;line-height:1;transition:background .2s,color .2s;position:absolute;top:50%;transform:translateY(-50%)}
.voyage-root .deck-nav:hover{background:var(--primary);color:var(--paper)}
.voyage-root .deck-nav.prev{left:16px}
.voyage-root .deck-nav.next{right:16px}

.voyage-root .media-tabs{gap:8px;display:flex;position:absolute;top:-56px;left:0}
.voyage-root .media-tabs button{border:1px solid var(--line);color:var(--ink-dim);font-family:var(--body);letter-spacing:.22em;text-transform:uppercase;cursor:pointer;background:color-mix(in srgb, var(--paper) 70%, transparent);border-radius:var(--radius);padding:11px 20px;font-size:11px;transition:background .2s,color .2s}
.voyage-root .media-tabs button:hover{color:var(--ink)}
.voyage-root .media-tabs button.active{background:var(--primary);border-color:var(--primary);color:var(--paper)}

.voyage-root .case-metrics{border-top:1px solid var(--line);margin-top:22px;padding-top:18px}
.voyage-root .case-metrics h4{font-family:var(--body);letter-spacing:.28em;text-transform:uppercase;color:var(--ink-dim);margin-bottom:16px;font-size:11px;font-weight:400}
.voyage-root .case-metrics .items{flex-wrap:wrap;gap:18px 48px;display:flex}
.voyage-root .case-metrics .metric{flex-direction:column;gap:3px;display:flex}
.voyage-root .case-metrics .metric b{font-family:var(--display);font-size:clamp(24px,3vw,34px);font-weight:700;line-height:1.1}
.voyage-root .case-metrics .metric span{font-size:14px;font-weight:300}
.voyage-root .case-metrics .metric em{letter-spacing:.14em;text-transform:uppercase;color:var(--ink-dim);font-size:10px;font-style:normal}

.voyage-root .badge{background:var(--primary);color:var(--paper);font-family:var(--display);letter-spacing:.26em;text-transform:uppercase;border-radius:var(--radius);margin:0 0 20px;padding:9px 22px;font-size:13px;font-style:normal;font-weight:700;display:inline-block}
.voyage-root .modal .case-metrics{border-top:0;margin-top:26px;padding-top:4px}
.voyage-root .modal p+p{margin-top:14px}

.voyage-root .case-process{margin:24px 0 4px}
.voyage-root .case-process h4{font-family:var(--body);letter-spacing:.28em;text-transform:uppercase;color:var(--ink-dim);margin-bottom:12px;font-size:11px;font-weight:400}
.voyage-root .case-process .chips{flex-wrap:wrap;gap:8px;display:flex}
.voyage-root .case-process .chips i{border:1px solid var(--line);letter-spacing:.16em;text-transform:uppercase;color:var(--ink-dim);border-radius:var(--radius);padding:7px 14px;font-size:10px;font-style:normal}

.voyage-root .case-links-out{flex-wrap:wrap;gap:8px;display:flex}
.voyage-root .case-note{max-width:56ch;color:var(--ink-dim);margin-top:18px;font-size:13px;font-weight:300;line-height:1.7}
.voyage-root .case-links{justify-content:space-between;align-items:center;gap:16px;margin-top:22px;display:flex;flex-wrap:wrap}
.voyage-root .case-link{border:1px solid var(--line);color:var(--ink);letter-spacing:.22em;text-transform:uppercase;border-radius:var(--radius);padding:11px 22px;font-size:11px;text-decoration:none;transition:background .2s,color .2s;display:inline-flex;align-items:center;gap:8px}
.voyage-root .case-link:hover{background:var(--primary);color:var(--paper)}
.voyage-root .case-next{color:var(--ink-dim);font-family:var(--body);letter-spacing:.18em;text-transform:uppercase;cursor:pointer;background:0 0;border:none;margin-left:auto;padding:8px 0;font-size:12px;transition:color .2s}
.voyage-root .case-next:hover{color:var(--ink)}

.voyage-root .case-wide{background:var(--card-bg);width:min(1080px,92vw);max-height:88vh;padding:clamp(20px,3vw,32px);animation:.45s cubic-bezier(.2,.8,.2,1) voyage-rise;position:relative;overflow-y:auto;border:1px solid var(--line)}
.voyage-root .case-wide h2{font-family:var(--display);margin-bottom:8px;padding-right:64px;font-size:clamp(24px,3.8vw,40px);font-weight:700;line-height:1.2}
.voyage-root .case-wide .meta{letter-spacing:.24em;text-transform:uppercase;color:var(--ink-dim);font-size:12px}
.voyage-root .case-wide .case-body{align-items:flex-start;gap:64px;margin-top:30px;display:flex}
.voyage-root .case-wide .case-main{flex:auto;max-width:62ch}
.voyage-root .case-wide .case-main p{color:color-mix(in srgb, var(--ink) 85%, transparent);font-size:17px;font-weight:300;line-height:1.7}
.voyage-root .case-wide .case-main p+p{margin-top:14px}
.voyage-root .case-wide .facts{border-top:1px solid var(--line);flex:0 0 320px}
.voyage-root .case-wide .facts div{border-bottom:1px solid var(--line);letter-spacing:.08em;color:var(--ink-dim);padding:13px 2px;font-size:13px;display:flex;align-items:center;gap:10px}
.voyage-root .case-wide .case-metrics{margin-top:32px}

.voyage-root .modal .close,.voyage-root .video-modal .close,.voyage-root .deck-modal .close,.voyage-root .case-wide .close{border:1px solid var(--line);width:44px;height:44px;color:var(--ink);cursor:pointer;background:0 0;border-radius:50%;font-size:16px;transition:background .25s,color .25s,transform .25s;position:absolute;top:18px;right:18px;z-index:2}
.voyage-root .modal .close:hover,.voyage-root .video-modal .close:hover,.voyage-root .deck-modal .close:hover,.voyage-root .case-wide .close:hover{background:var(--primary);color:var(--paper);transform:rotate(90deg)}
.voyage-root .video-modal .close,.voyage-root .deck-modal .close{background:color-mix(in srgb, var(--paper) 70%, transparent);top:-56px;right:0}

.voyage-root .logo-wall{grid-template-columns:repeat(3,1fr);place-items:center;gap:52px 84px;width:880px;display:grid}
.voyage-root .logo-wall img{filter:grayscale()brightness(1.35);opacity:.85;max-width:190px;max-height:52px}

/* --- contact panel additions ------------------------------------------- */
.voyage-root .contact-grid{display:flex;flex-wrap:wrap;align-items:flex-start;gap:48px;margin-top:26px}
.voyage-root .contact-grid .contact-form{flex:1 1 380px;min-width:0}
.voyage-root .contact-grid .contact-aside{flex:0 0 300px;max-width:100%}
.voyage-root .contact-rows{border-top:1px solid var(--line)}
.voyage-root .contact-rows a,.voyage-root .contact-rows div{border-bottom:1px solid var(--line);letter-spacing:.08em;color:var(--ink-dim);padding:13px 2px;font-size:13px;display:block;text-decoration:none;transition:color .2s}
.voyage-root .contact-rows a:hover{color:var(--ink)}
.voyage-root .social-row{flex-wrap:wrap;gap:10px;margin-top:22px;display:flex}
.voyage-root .social-btn{border:1px solid var(--line);border-radius:50%;width:36px;height:36px;min-width:36px;min-height:36px;color:var(--ink);align-items:center;justify-content:center;display:inline-flex;text-decoration:none;transition:background .2s,color .2s}
.voyage-root .social-btn:hover{background:var(--primary);color:var(--paper)}
.voyage-root .contact-copyright{letter-spacing:.2em;text-transform:uppercase;color:var(--ink-dim);margin-top:30px;font-size:10px}

/* --- breakpoints -------------------------------------------------------- */
@media (width<=760px){
  .voyage-root .case-wide .case-body{flex-direction:column;gap:26px}
  .voyage-root .case-wide .facts{flex:auto;width:100%}
  .voyage-root .contact-grid{flex-direction:column;gap:26px}
  .voyage-root .contact-grid .contact-aside{flex:auto;width:100%}
}
@media (width<=640px){
  .voyage-root .deck-nav{width:42px;height:42px;font-size:20px}
  .voyage-root .deck-nav.prev{left:8px}
  .voyage-root .deck-nav.next{right:8px}
  .voyage-root .header{top:18px;left:18px;right:18px}
  .voyage-root .brand{font-size:13px}
  .voyage-root .status{display:none}
  .voyage-root .progress-track{right:18px}
  .voyage-root .section-nav{bottom:20px;left:18px}
  .voyage-root .header-actions .case-link{padding:8px 12px;font-size:9px}
  .voyage-root .section-label{display:none}
  .voyage-root .nav-burger{display:flex}
  .voyage-root .section-menu{position:fixed;inset:0;bottom:auto;left:0;width:100%;min-width:0;height:100%;padding:96px 0 24px;border:0;overflow-y:auto;background:color-mix(in srgb, var(--paper) 96%, transparent);z-index:20}
  .voyage-root .section-menu button{padding:16px 24px;font-size:13px}
}

@media (prefers-reduced-motion:reduce){
  .voyage-root .grain,
  .voyage-root .hint .line:after,
  .voyage-root .brand svg,
  .voyage-root .section-menu,
  .voyage-root .modal,
  .voyage-root .modal-backdrop,
  .voyage-root .video-modal,
  .voyage-root .deck-modal,
  .voyage-root .case-wide{animation:none!important}
  .voyage-root .close:hover{transform:none}
  .voyage-root *{transition-duration:.01ms!important}
}

/* ======================================================================== */
/* Contact-form re-skin — ContactFormRenderer ships a hardcoded slate/violet */
/* palette plus global dark: variants. Everything below is scoped to the     */
/* panel and resolves to template vars only.                                 */
/* ======================================================================== */
#contact-form-panel form{color:var(--ink)}
/* 1. inputs */
#contact-form-panel input[type="text"],
#contact-form-panel input[type="email"],
#contact-form-panel input[type="tel"],
#contact-form-panel input[type="url"],
#contact-form-panel input[type="number"],
#contact-form-panel input[type="date"],
#contact-form-panel input[type="time"],
#contact-form-panel input:not([type]),
#contact-form-panel textarea,
#contact-form-panel select{
  background:color-mix(in srgb, var(--ink) 6%, transparent)!important;
  border:1px solid var(--line)!important;
  color:var(--ink)!important;
  border-radius:min(var(--radius),12px)!important;
  font-family:var(--body);
  font-size:14px;
}
/* 2. placeholder */
#contact-form-panel input::placeholder,
#contact-form-panel textarea::placeholder{color:var(--ink-dim)!important;opacity:1}
/* 3. focus ring */
#contact-form-panel input:focus,
#contact-form-panel textarea:focus,
#contact-form-panel select:focus{
  outline:none!important;
  border-color:var(--primary)!important;
  box-shadow:0 0 0 2px color-mix(in srgb, var(--primary) 35%, transparent)!important;
}
#contact-form-panel select option{background:var(--card-bg);color:var(--ink)}
/* 4. labels + helper text */
#contact-form-panel label,
#contact-form-panel label span,
#contact-form-panel form p{
  color:var(--ink)!important;
  font-family:var(--body);
  letter-spacing:.06em;
}
#contact-form-panel form > p{color:var(--ink-dim)!important}
/* 5. submit button */
#contact-form-panel button[type="submit"]{
  background:var(--primary)!important;
  color:var(--paper)!important;
  border-radius:var(--radius)!important;
  font-family:var(--body);
  letter-spacing:.18em;
  text-transform:uppercase;
  font-size:11px;
  padding:13px 26px;
  border:1px solid var(--primary)!important;
  transition:opacity .2s;
}
#contact-form-panel button[type="submit"]:hover{opacity:.82}
#contact-form-panel button[type="submit"] svg{color:var(--paper)!important}
/* 6. file-upload dropzone (a <label> with a dashed border) */
#contact-form-panel label.border-dashed{
  background:color-mix(in srgb, var(--ink) 4%, transparent)!important;
  border:1px dashed var(--line)!important;
  color:var(--ink-dim)!important;
  border-radius:min(var(--radius),12px)!important;
}
#contact-form-panel label.border-dashed:hover{border-color:var(--primary)!important;color:var(--ink)!important}
#contact-form-panel label.border-dashed svg{color:var(--primary)!important}
/* attached-file chips */
#contact-form-panel label.border-dashed ~ div div{
  background:color-mix(in srgb, var(--ink) 6%, transparent)!important;
  color:var(--ink-dim)!important;
  border-radius:min(var(--radius),10px)!important;
}
/* radio / checkbox */
#contact-form-panel input[type="radio"],
#contact-form-panel input[type="checkbox"]{accent-color:var(--primary)!important}
/* success / limit panels */
#contact-form-panel > div[class*="rounded-2xl"]{
  background:color-mix(in srgb, var(--ink) 5%, transparent)!important;
  border:1px solid var(--line)!important;
  border-radius:min(var(--radius),16px)!important;
}
#contact-form-panel > div[class*="rounded-2xl"] p{color:var(--ink)!important}
`;

/* ========================================================================== */
/* shared helpers                                                             */
/* ========================================================================== */

const yearOf = (d) => (d ? String(d).split("-")[0] : "");

const yearRange = (start, end, current) => {
  const a = yearOf(start);
  const b = current ? "Present" : yearOf(end);
  if (a && b) return a === b ? a : `${a} — ${b}`;
  return a || b || "";
};

const galleryOf = (p) =>
  Array.from(new Set([p?.thumbnail, ...(Array.isArray(p?.images) ? p.images : [])].filter(Boolean)));

// `caseStudy` is a long-form textarea in the dashboard; only link it when it holds a URL.
const isUrl = (value) => /^https?:\/\//i.test(String(value || "").trim());

const youtubeIdOf = (url) => {
  const m = String(url || "").match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  return m ? m[1] : null;
};

const SOCIAL_META = {
  github: { label: "GitHub", icon: "simple-icons:github" },
  linkedin: { label: "LinkedIn", icon: "simple-icons:linkedin" },
  twitter: { label: "Twitter", icon: "simple-icons:x" },
  instagram: { label: "Instagram", icon: "simple-icons:instagram" },
  youtube: { label: "YouTube", icon: "simple-icons:youtube" },
  dribbble: { label: "Dribbble", icon: "simple-icons:dribbble" },
  behance: { label: "Behance", icon: "simple-icons:behance" },
  medium: { label: "Medium", icon: "simple-icons:medium" },
};

/** Escape-to-close + body scroll lock (restores the previous value, not ''). */
function useModalShell(onClose) {
  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  React.useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
}

const stopClick = (e) => e.stopPropagation();

/* ========================================================================== */
/* 3. VoyageOverlay — port of ZS                                              */
/* ========================================================================== */

function VoyageOverlay() {
  const { merged, journey, portfolio, sections } = useVoyage();
  const profile = portfolio?.profile || {};

  const fillRef = React.useRef(null);
  const labelRef = React.useRef(null);
  const hintRef = React.useRef(null);
  const [open, setOpen] = React.useState(false);
  const [logoBroken, setLogoBroken] = React.useState(false);

  const logoUrl = resolvePortfolioLogo(portfolio);
  const nav = React.useMemo(
    () => resolveNavbar(portfolio?.navbar || {}, portfolio, buildAutoNavLinks(portfolio)),
    [portfolio]
  );

  const sectionLabels = React.useMemo(
    () =>
      (sections || []).map(
        (id) => portfolio?.sectionTitles?.[id] || String(id || "").replace(/^\w/, (c) => c.toUpperCase())
      ),
    [sections, portfolio]
  );

  /* direct DOM writes on rAF — deliberately NOT React state */
  React.useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (fillRef.current) fillRef.current.style.height = `${journey.offset * 100}%`;
      if (labelRef.current) {
        const next = sectionLabels[journey.section] ?? "";
        if (labelRef.current.textContent !== next) labelRef.current.textContent = next;
      }
      if (hintRef.current) hintRef.current.style.opacity = journey.offset > 0.012 ? "0" : "1";
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [journey, sectionLabels]);

  /* Escape + pointerdown close the menu */
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onDown = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const handleNav = (item) => {
    const href = String(item?.href || "").trim();
    if (href.startsWith("#"))
      return document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
    if (item?.openInNewTab || /^https?:\/\//i.test(href))
      window.open(href, "_blank", "noopener,noreferrer");
    else if (href) window.location.assign(href);
  };

  const onNavClick = (item) => {
    handleNav(item);
    setOpen(false);
  };

  const activeId = (sections || [])[journey.section];
  const statusText = profile?.availability || profile?.headline || "";
  const monogram = String(nav.logoText || profile?.name || portfolio?.title || "")
    .trim()
    .charAt(0)
    .toUpperCase();

  const menu = (
    <ul className="section-menu">
      {nav.navLinks.map((item, i) => (
        <li key={keyOf(item.id || item.href, i)}>
          <button
            type="button"
            className={activeId && item.href === `#${activeId}` ? "active" : ""}
            onClick={() => onNavClick(item)}
          >
            <span>{String(i + 1).padStart(2, "0")}</span> {item.label}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="overlay">
      <div className="header">
        <div className="brand">
          {logoUrl && !logoBroken ? (
            <img
              src={logoUrl}
              alt={nav.logoText || profile?.name || "Logo"}
              height={30}
              style={{ height: 30, width: "auto" }}
              className="object-contain"
              onError={() => setLogoBroken(true)}
            />
          ) : monogram ? (
            <span className="monogram" aria-hidden="true">
              {monogram}
            </span>
          ) : (
            <img
              src="/templates/voyage/starmark.svg"
              alt=""
              height={30}
              style={{ height: 30, width: "auto" }}
              className="object-contain"
              aria-hidden="true"
            />
          )}
          {nav.logoText ? <span>{nav.logoText}</span> : null}
        </div>

        <div className="header-side">
          {statusText ? <div className="status">{statusText}</div> : null}
          {nav.showCta || profile?.resumeUrl ? (
            <div className="header-actions">
              {nav.showCta ? (
                <a
                  className="case-link"
                  href={nav.ctaHref}
                  target={nav.ctaOpenInNewTab ? "_blank" : undefined}
                  rel={nav.ctaOpenInNewTab ? "noopener noreferrer" : undefined}
                  data-analytics-event="contact_click"
                  data-analytics-label={nav.ctaLabel}
                >
                  {nav.ctaLabel}
                </a>
              ) : null}
              {profile?.resumeUrl ? (
                <a
                  className="case-link"
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-analytics-event="resume_download"
                  data-analytics-label="Download CV"
                >
                  Download CV
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="progress-track">
        <div className="progress-fill" ref={fillRef} />
      </div>

      <nav
        className="section-nav"
        aria-label="Sections"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {open && nav.navLinks.length > 0 ? menu : null}
        <button
          type="button"
          className="section-label"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          section <b ref={labelRef}>{sectionLabels[0] || ""}</b>
          <i className={`chev ${open ? "open" : ""}`} />
        </button>
        <button
          type="button"
          className="nav-burger"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "✕" : "☰"}
        </button>
      </nav>

      <div className="hint" ref={hintRef}>
        <span>scroll to fly</span>
        <div className="line" />
      </div>
    </div>
  );
}

/* ========================================================================== */
/* 4. VoyageLoader — port of QS                                               */
/* ========================================================================== */

function VoyageLoader() {
  const { portfolio } = useVoyage();
  const { active, progress } = useProgress();
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    if (active) return;
    /* progress can stay 0 when nothing hits the THREE LoadingManager (e.g. after
       Preload was removed, or every texture failed behind a boundary). Still
       dismiss once the manager is idle so the canvas is not covered forever. */
    const t = setTimeout(() => setDone(true), progress >= 100 ? 350 : 900);
    return () => clearTimeout(t);
  }, [active, progress]);

  const word =
    String(portfolio?.profile?.name || "").trim().split(/\s+/)[0] ||
    String(portfolio?.title || "").trim() ||
    "LOADING";

  return (
    <div className={`loader ${done ? "done" : ""}`} aria-hidden={done}>
      <div className="word">{word.toUpperCase()}</div>
      <div className="pct">{Math.round(progress)}%</div>
    </div>
  );
}

/* ========================================================================== */
/* 5. ProjectModal — port of eC                                               */
/* ========================================================================== */

function CaseMetrics({ pairs, note }) {
  if (!pairs.length && !note) return null;
  return (
    <div className="case-metrics">
      {pairs.length > 0 ? (
        <>
          <h4>Details</h4>
          <div className="items">
            {pairs.map((m, i) => (
              <div className="metric" key={keyOf(m.label, i)}>
                <b>{m.value}</b>
                <span>{m.label}</span>
                {m.note ? <em>{m.note}</em> : null}
              </div>
            ))}
          </div>
        </>
      ) : null}
      {note ? <p className="case-note">{note}</p> : null}
    </div>
  );
}

function ProjectModal({ projects, index, onClose, onNav }) {
  const list = Array.isArray(projects) ? projects : [];
  const project = list[index];

  const gallery = React.useMemo(() => galleryOf(project), [project]);
  const slideCount = gallery.length;
  const videoUrl = String(project?.videoUrl || "").trim();
  const hasVideo = Boolean(videoUrl);
  const ytId = hasVideo ? youtubeIdOf(videoUrl) : null;

  /* video opens first when it is the declared media type, or when it is all we have */
  const videoFirst = hasVideo && (project?.mediaType === "video" || slideCount === 0);

  const [slide, setSlide] = React.useState(0);
  const [tab, setTab] = React.useState(videoFirst ? "video" : "slides");
  const dragX = React.useRef(null);

  React.useEffect(() => {
    setSlide(0);
    setTab(videoFirst ? "video" : "slides");
  }, [index, videoFirst]);

  const showingSlides = slideCount > 0 && tab === "slides";

  useModalShell(onClose);

  React.useEffect(() => {
    const onKey = (e) => {
      if (!showingSlides) return;
      if (e.key === "ArrowRight") setSlide((i) => Math.min(i + 1, slideCount - 1));
      if (e.key === "ArrowLeft") setSlide((i) => Math.max(i - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slideCount, showingSlides]);

  /* preload the next two slides */
  React.useEffect(() => {
    if (!showingSlides) return;
    for (const i of [slide + 1, slide + 2]) {
      if (gallery[i]) new Image().src = gallery[i];
    }
  }, [slide, gallery, showingSlides]);

  if (!project) return null;

  const years = yearRange(project.startDate, project.endDate);
  const metaBits = [project.client, project.role, project.category].filter(Boolean);
  const meta = [metaBits.join(" · "), years].filter(Boolean).join(" — ");
  const paragraphs = String(project.description || "")
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);
  const tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
  const techs = Array.isArray(project.technologies) ? project.technologies.filter(Boolean) : [];

  const nextIndex = list.length > 1 ? (index + 1) % list.length : -1;

  const linkDefs = [
    { href: project.liveUrl, label: "view live ↗" },
    { href: project.githubUrl, label: "source ↗" },
    { href: project.externalUrl, label: "read more ↗" },
    { href: isUrl(project.caseStudy) ? project.caseStudy : "", label: "case study ↗" },
  ].filter((l) => Boolean(l.href));

  const links = (
    <div className="case-links">
      {linkDefs.length > 0 ? (
        <div className="case-links-out">
          {linkDefs.map((l, i) => (
            <a
              key={keyOf(l.href, i)}
              className="case-link"
              href={l.href}
              target="_blank"
              rel="noreferrer noopener"
              data-analytics-event="project_click"
              data-analytics-label={`${project.title || "Project"} — ${l.label.replace(" ↗", "")}`}
            >
              {l.label}
            </a>
          ))}
        </div>
      ) : (
        <span />
      )}
      {nextIndex >= 0 ? (
        <button type="button" className="case-next" onClick={() => onNav?.(nextIndex)}>
          next case — {list[nextIndex]?.title || ""} →
        </button>
      ) : null}
    </div>
  );

  const deckMetrics = [
    project.category && { label: "Category", value: project.category },
    project.client && { label: "Client", value: project.client },
    project.role && { label: "Role", value: project.role },
    years && { label: "Year", value: years },
  ].filter(Boolean);

  const wideMetrics = [years && { label: "Year", value: years }].filter(Boolean);

  const dialogProps = {
    role: "dialog",
    "aria-modal": "true",
    "aria-label": project.title || "Project",
    onClick: stopClick,
  };

  /* ---------- deck / video layout ---------- */
  if (slideCount > 0 || hasVideo) {
    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="deck-modal" {...dialogProps}>
          <button type="button" className="close" onClick={onClose} aria-label="Close">
            ✕
          </button>

          {slideCount > 0 && hasVideo ? (
            <div className="media-tabs">
              <button
                type="button"
                className={tab === "video" ? "active" : ""}
                onClick={() => setTab("video")}
              >
                watch ▶
              </button>
              <button
                type="button"
                className={tab === "slides" ? "active" : ""}
                onClick={() => setTab("slides")}
              >
                presentation
              </button>
            </div>
          ) : null}

          {tab === "video" && hasVideo ? (
            <div className="video-frame">
              {ytId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0`}
                  title={project.title || "Project video"}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <video src={videoUrl} controls playsInline />
              )}
            </div>
          ) : (
            <div
              className="deck-frame"
              onPointerDown={(e) => {
                dragX.current = e.clientX;
              }}
              onPointerUp={(e) => {
                if (dragX.current === null) return;
                const dx = e.clientX - dragX.current;
                dragX.current = null;
                if (dx < -40) setSlide((i) => Math.min(i + 1, slideCount - 1));
                if (dx > 40) setSlide((i) => Math.max(i - 1, 0));
              }}
            >
              <img
                src={gallery[slide]}
                alt={`${project.title || "Project"} — slide ${slide + 1} of ${slideCount}`}
                draggable={false}
                className="object-contain"
              />
              {slide > 0 ? (
                <button
                  type="button"
                  className="deck-nav prev"
                  aria-label="Previous slide"
                  onClick={() => setSlide((i) => Math.max(i - 1, 0))}
                >
                  ‹
                </button>
              ) : null}
              {slide < slideCount - 1 ? (
                <button
                  type="button"
                  className="deck-nav next"
                  aria-label="Next slide"
                  onClick={() => setSlide((i) => Math.min(i + 1, slideCount - 1))}
                >
                  ›
                </button>
              ) : null}
            </div>
          )}

          <div className="video-caption">
            <span>
              {project.featured ? <i className="badge">Featured</i> : null}
              {project.title}
            </span>
            {meta || showingSlides ? (
              <em>
                {showingSlides
                  ? `${String(slide + 1).padStart(2, "0")} / ${slideCount}${meta ? ` — ${meta}` : ""}`
                  : meta}
              </em>
            ) : null}
          </div>

          {tags.length > 0 ? (
            <div className="case-process">
              <h4>Stack</h4>
              <div className="chips">
                {tags.map((t, i) => (
                  <i key={keyOf(t, i)}>{t}</i>
                ))}
              </div>
            </div>
          ) : null}

          <CaseMetrics pairs={deckMetrics} note={paragraphs.join(" ")} />
          {links}
        </div>
      </div>
    );
  }

  /* ---------- wide text layout ---------- */
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="case-wide" {...dialogProps}>
        <button type="button" className="close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        {project.featured ? <i className="badge">Featured</i> : null}
        {project.title ? <h2>{project.title}</h2> : null}
        {meta ? <div className="meta">{meta}</div> : null}

        <div className="case-body">
          <div className="case-main">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {tags.length > 0 ? (
              <div className="case-process">
                <h4>Stack</h4>
                <div className="chips">
                  {tags.map((t, i) => (
                    <i key={keyOf(t, i)}>{t}</i>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {techs.length > 0 || project.client || project.role ? (
            <div className="facts">
              {techs.map((t, i) => (
                <div key={keyOf(t?.name, i)}>
                  <SavedMedia value={t?.icon} label={t?.name} size={16} />
                  <span>{t?.name}</span>
                </div>
              ))}
              {project.client ? <div>Client — {project.client}</div> : null}
              {project.role ? <div>Role — {project.role}</div> : null}
            </div>
          ) : null}
        </div>

        <CaseMetrics pairs={wideMetrics} note={null} />
        {links}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* 6. PublicationModal — port of $S                                           */
/* ========================================================================== */

function PublicationModal({ publication, onClose }) {
  useModalShell(onClose);
  if (!publication) return null;

  const year = yearOf(publication.date);
  const credit = [publication.publisher, publication.author].filter(Boolean).join(" · ");
  const em = [credit, year].filter(Boolean).join(" — ");

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="video-modal"
        role="dialog"
        aria-modal="true"
        aria-label={publication.title || "Publication"}
        onClick={stopClick}
      >
        <button type="button" className="close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        {publication.thumbnail ? (
          <div className="video-frame">
            <img
              src={publication.thumbnail}
              alt={publication.title || "Publication cover"}
              className="object-contain"
            />
          </div>
        ) : null}
        <div className="video-caption">
          <span>{publication.title}</span>
          {em ? <em>{em}</em> : null}
        </div>
        {publication.description ? <p className="case-note">{publication.description}</p> : null}
        {publication.url ? (
          <div className="case-links">
            <div className="case-links-out">
              <a
                className="case-link"
                href={publication.url}
                target="_blank"
                rel="noreferrer noopener"
                data-analytics-event="project_click"
                data-analytics-label={`Publication — ${publication.title || "Read"}`}
              >
                read it ↗
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* 7. ServiceModal                                                            */
/* ========================================================================== */

function ServiceModal({ service, onClose }) {
  useModalShell(onClose);
  if (!service) return null;

  const price = [service.price, service.priceUnit].filter(Boolean).join(" ");

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="case-wide"
        role="dialog"
        aria-modal="true"
        aria-label={service.title || "Service"}
        onClick={stopClick}
      >
        <button type="button" className="close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        {service.icon ? (
          <div style={{ marginBottom: 12 }}>
            <SavedMedia value={service.icon} label={service.title} size={34} />
          </div>
        ) : null}
        {service.title ? <h2>{service.title}</h2> : null}

        <div className="case-body">
          <div className="case-main">
            {String(service.description || "")
              .split("\n\n")
              .map((p) => p.trim())
              .filter(Boolean)
              .map((p, i) => (
                <p key={i}>{p}</p>
              ))}
          </div>
          {price || service.timeline ? (
            <div className="facts">
              {price ? <div>Investment — {price}</div> : null}
              {service.timeline ? <div>Timeline — {service.timeline}</div> : null}
            </div>
          ) : null}
        </div>

        {service.ctaUrl ? (
          <div className="case-links">
            <div className="case-links-out">
              <a
                className="case-link"
                href={service.ctaUrl}
                target="_blank"
                rel="noreferrer noopener"
                data-analytics-event="service_click"
                data-analytics-label={service.title || "Service"}
              >
                get started ↗
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* 8. ContactPanel                                                            */
/* ========================================================================== */

function ContactPanel({ onClose }) {
  const { portfolio } = useVoyage();
  useModalShell(onClose);

  const profile = portfolio?.profile || {};
  const socialLinks = portfolio?.socialLinks || {};
  const contactForm = portfolio?.contactForm;
  const customLinks = Array.isArray(socialLinks.customLinks) ? socialLinks.customLinks : [];
  const socials = Object.keys(SOCIAL_META).filter((k) => Boolean(socialLinks[k]));
  const year = new Date().getFullYear();

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="case-wide"
        id="contact-form-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Contact"
        onClick={stopClick}
      >
        <button type="button" className="close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <h2>Let&apos;s talk</h2>
        {profile.availability ? <div className="meta">{profile.availability}</div> : null}

        <div className="contact-grid">
          {contactForm?.isEnabled && contactForm?.fields?.length > 0 && (
            <div className="contact-form">
              <ContactFormRenderer portfolioId={portfolio?.id} contactForm={contactForm} />
            </div>
          )}

          <div className="contact-aside">
            <div className="contact-rows">
              {profile.email ? (
                <a
                  href={`mailto:${profile.email}`}
                  data-analytics-event="contact_click"
                  data-analytics-label="Email"
                >
                  {profile.email}
                </a>
              ) : null}
              {profile.phone ? (
                <a
                  href={`tel:${profile.phone}`}
                  data-analytics-event="contact_click"
                  data-analytics-label="Phone"
                >
                  {profile.phone}
                </a>
              ) : null}
              {profile.location ? <div>{profile.location}</div> : null}
              {profile.website ? (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noreferrer noopener"
                  data-analytics-event="contact_click"
                  data-analytics-label="Website"
                >
                  {profile.website}
                </a>
              ) : null}
            </div>

            {socials.length > 0 || customLinks.length > 0 ? (
              <div className="social-row">
                {socials.map((key) => (
                  <a
                    key={key}
                    className="social-btn"
                    href={socialLinks[key]}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={SOCIAL_META[key].label}
                    title={SOCIAL_META[key].label}
                    data-analytics-event="social_click"
                    data-analytics-label={SOCIAL_META[key].label}
                  >
                    <SavedMedia value={SOCIAL_META[key].icon} size={18} />
                  </a>
                ))}
                {customLinks.map((link, i) => (
                  <a
                    key={keyOf(link?.url, i)}
                    className="social-btn"
                    href={link?.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={link?.label || "Link"}
                    title={link?.label || "Link"}
                    data-analytics-event="social_click"
                    data-analytics-label={link?.label || "Link"}
                  >
                    <SavedMedia
                      value={link?.icon}
                      label={link?.label}
                      size={18}
                      fallback={<ExternalLink size={18} aria-hidden="true" />}
                    />
                  </a>
                ))}
              </div>
            ) : null}

            {profile.name ? (
              <div className="contact-copyright">
                © {year} {profile.name}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* 9. SectionSpine — accessible DOM content layer                             */
/*                                                                            */
/* Each *SR component renders its own <div style={SR_STYLE}> root, so the     */
/* orchestrator only writes the outer scroll-length section, e.g.             */
/*   <section id="hero" data-section="hero"                                   */
/*            style={{ height: `${merged.journeyLength}vh` }}>                */
/*     <HeroSR profile={profile} heading={titleFor('hero')} />                */
/*   </section>                                                               */
/* ========================================================================== */

const SR_STYLE = {
  position: "absolute",
  width: "1px",
  height: "1px",
  margin: "-1px",
  padding: 0,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
  border: 0,
};

const SR = ({ children }) => <div style={SR_STYLE}>{children}</div>;

function HeroSR({ profile = {}, heading }) {
  const languages = Array.isArray(profile.languages) ? profile.languages : [];
  return (
    <SR>
      <h1>{profile.name || heading}</h1>
      {profile.headline ? <p>{profile.headline}</p> : null}
      {profile.tagline ? <p>{profile.tagline}</p> : null}
      {profile.availability ? <p>{profile.availability}</p> : null}
      {languages.length > 0 ? (
        <ul>
          {languages.map((l, i) => (
            <li key={keyOf(l?.name, i)}>
              {l?.name}
              {l?.level ? ` — ${l.level}` : ""}
            </li>
          ))}
        </ul>
      ) : null}
      {profile.resumeUrl ? (
        <a href={profile.resumeUrl} data-analytics-event="resume_download" data-analytics-label="Download CV">
          Download CV
        </a>
      ) : null}
    </SR>
  );
}

function AboutSR({ about = {}, heading }) {
  const highlights = Array.isArray(about.highlights) ? about.highlights : [];
  return (
    <SR>
      <h2>{heading}</h2>
      {about.summary ? <p>{about.summary}</p> : null}
      {about.description ? <p>{about.description}</p> : null}
      {about.yearsOfExperience ? <p>{about.yearsOfExperience} years of experience</p> : null}
      {highlights.length > 0 ? (
        <ul>
          {highlights.map((h, i) => (
            <li key={i}>
              <SavedMedia value={h?.icon} label={typeof h === "string" ? h : h?.text} size={14} />
              <span>{typeof h === "string" ? h : h?.text}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </SR>
  );
}

function SkillsSR({ skills = [], heading }) {
  const items = byOrder(skills).filter((s) => s?.name);
  const groups = items.reduce((acc, s) => {
    const key = s.category || "Skills";
    (acc[key] = acc[key] || []).push(s);
    return acc;
  }, {});
  return (
    <SR>
      <h2>{heading}</h2>
      {Object.keys(groups).map((cat) => (
        <div key={cat}>
          <h3>{cat}</h3>
          <ul>
            {groups[cat].map((s, i) => (
              <li key={keyOf(s.name, i)}>
                <SavedMedia value={s.icon} label={s.name} size={14} />
                <span>{s.name}</span>
                {s.level || s.level === 0 ? <span> — {s.level}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </SR>
  );
}

function ProjectsSR({ projects = [], heading }) {
  const items = byOrder(projects);
  return (
    <SR>
      <h2>{heading}</h2>
      {items.map((p, i) => {
        const years = yearRange(p?.startDate, p?.endDate);
        const meta = [p?.client, p?.role, p?.category].filter(Boolean).join(" · ");
        const tags = Array.isArray(p?.tags) ? p.tags : [];
        const techs = Array.isArray(p?.technologies) ? p.technologies : [];
        return (
          <article key={keyOf(p?.slug || p?.id, i)}>
            <h3>{p?.title}</h3>
            {meta || years ? <p>{[meta, years].filter(Boolean).join(" — ")}</p> : null}
            {p?.description ? <p>{p.description}</p> : null}
            {tags.length > 0 ? <p>{tags.join(", ")}</p> : null}
            {techs.length > 0 ? <p>{techs.map((t) => t?.name).filter(Boolean).join(", ")}</p> : null}
            {p?.liveUrl ? (
              <a href={p.liveUrl} data-analytics-event="project_click" data-analytics-label={`${p?.title || "Project"} — live`}>
                {p?.title} live site
              </a>
            ) : null}
            {p?.githubUrl ? (
              <a href={p.githubUrl} data-analytics-event="project_click" data-analytics-label={`${p?.title || "Project"} — source`}>
                {p?.title} source
              </a>
            ) : null}
            {p?.externalUrl ? (
              <a href={p.externalUrl} data-analytics-event="project_click" data-analytics-label={`${p?.title || "Project"} — link`}>
                {p?.title} link
              </a>
            ) : null}
            {isUrl(p?.caseStudy) ? (
              <a href={p.caseStudy} data-analytics-event="project_click" data-analytics-label={`${p?.title || "Project"} — case study`}>
                {p?.title} case study
              </a>
            ) : null}
            {p?.videoUrl ? <a href={p.videoUrl}>{p?.title} video</a> : null}
          </article>
        );
      })}
    </SR>
  );
}

function PublicationsSR({ publications = [], heading }) {
  const items = byOrder(publications);
  return (
    <SR>
      <h2>{heading}</h2>
      {items.map((p, i) => {
        const credit = [p?.publisher, p?.author].filter(Boolean).join(" · ");
        const year = yearOf(p?.date);
        return (
          <article key={keyOf(p?.id || p?.title, i)}>
            <h3>{p?.title}</h3>
            {credit || year ? <p>{[credit, year].filter(Boolean).join(" — ")}</p> : null}
            {p?.description ? <p>{p.description}</p> : null}
            {p?.url ? <a href={p.url}>{p?.title} — read it</a> : null}
          </article>
        );
      })}
    </SR>
  );
}

function ServicesSR({ services = [], heading }) {
  const items = byOrder(services).filter((s) => !s?.hidden);
  return (
    <SR>
      <h2>{heading}</h2>
      {items.map((s, i) => {
        const price = [s?.price, s?.priceUnit].filter(Boolean).join(" ");
        return (
          <article key={keyOf(s?.id || s?.title, i)}>
            <h3>
              <SavedMedia value={s?.icon} label={s?.title} size={14} />
              {s?.title}
            </h3>
            {s?.description ? <p>{s.description}</p> : null}
            {price ? <p>{price}</p> : null}
            {s?.timeline ? <p>{s.timeline}</p> : null}
            {s?.ctaUrl ? (
              <a href={s.ctaUrl} data-analytics-event="service_click" data-analytics-label={s?.title || "Service"}>
                {s?.title} — get started
              </a>
            ) : null}
          </article>
        );
      })}
    </SR>
  );
}

function ExperienceSR({ experience = [], heading }) {
  const items = byOrder(experience);
  return (
    <SR>
      <h2>{heading}</h2>
      {items.map((e, i) => {
        const achievements = Array.isArray(e?.achievements) ? e.achievements.filter(Boolean) : [];
        return (
          <article key={keyOf(e?.id || e?.company, i)}>
            <h3>
              {e?.role}
              {e?.company ? ` — ${e.company}` : ""}
            </h3>
            <p>
              {[e?.type, e?.location, yearRange(e?.startDate, e?.endDate, e?.currentlyWorking)]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {e?.description ? <p>{e.description}</p> : null}
            {achievements.length > 0 ? (
              <ul>
                {achievements.map((a, j) => (
                  <li key={j}>{a}</li>
                ))}
              </ul>
            ) : null}
          </article>
        );
      })}
    </SR>
  );
}

function EducationSR({ education = [], heading }) {
  const items = byOrder(education);
  return (
    <SR>
      <h2>{heading}</h2>
      {items.map((e, i) => (
        <article key={keyOf(e?.id || e?.institution, i)}>
          <h3>
            {e?.degree}
            {e?.field ? ` — ${e.field}` : ""}
          </h3>
          <p>
            {[e?.institution, e?.location, yearRange(e?.startDate, e?.endDate), e?.grade]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {e?.description ? <p>{e.description}</p> : null}
        </article>
      ))}
    </SR>
  );
}

function CredentialsSR({ certifications = [], achievements = [], heading }) {
  const certs = byOrder(certifications);
  const awards = byOrder(achievements);
  return (
    <SR>
      <h2>{heading}</h2>
      {certs.length > 0 ? (
        <div>
          <h3>Certifications</h3>
          {certs.map((c, i) => (
            <article key={keyOf(c?.id || c?.title, i)}>
              <h4>{c?.title}</h4>
              <p>
                {[c?.issuer, yearOf(c?.issueDate), c?.expiryDate ? `expires ${yearOf(c.expiryDate)}` : ""]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {c?.credentialUrl ? <a href={c.credentialUrl}>{c?.title} credential</a> : null}
            </article>
          ))}
        </div>
      ) : null}
      {awards.length > 0 ? (
        <div>
          <h3>Achievements</h3>
          {awards.map((a, i) => (
            <article key={keyOf(a?.id || a?.title, i)}>
              <h4>{a?.title}</h4>
              <p>{[a?.organization, yearOf(a?.date)].filter(Boolean).join(" · ")}</p>
              {a?.description ? <p>{a.description}</p> : null}
            </article>
          ))}
        </div>
      ) : null}
    </SR>
  );
}

function TestimonialsSR({ testimonials = [], heading }) {
  const items = byOrder(testimonials);
  return (
    <SR>
      <h2>{heading}</h2>
      {items.map((t, i) => (
        <figure key={keyOf(t?.id || t?.name, i)}>
          {t?.message ? <blockquote>{t.message}</blockquote> : null}
          <figcaption>
            {[t?.name, t?.role, t?.company].filter(Boolean).join(" · ")}
            {t?.rating ? (
              <span aria-label={`${t.rating} out of 5`}>
                {Array.from({ length: 5 }).map((_, s) => (
                  <span key={s} aria-hidden="true">
                    {s < Number(t.rating) ? "★" : "☆"}
                  </span>
                ))}
              </span>
            ) : null}
          </figcaption>
        </figure>
      ))}
    </SR>
  );
}

function ContactSR({ profile = {}, socialLinks = {}, heading }) {
  const customLinks = Array.isArray(socialLinks.customLinks) ? socialLinks.customLinks : [];
  const socials = Object.keys(SOCIAL_META).filter((k) => Boolean(socialLinks[k]));
  return (
    <SR>
      <h2>{heading}</h2>
      {profile.email ? (
        <a href={`mailto:${profile.email}`} data-analytics-event="contact_click" data-analytics-label="Email">
          {profile.email}
        </a>
      ) : null}
      {profile.phone ? (
        <a href={`tel:${profile.phone}`} data-analytics-event="contact_click" data-analytics-label="Phone">
          {profile.phone}
        </a>
      ) : null}
      {profile.location ? <p>{profile.location}</p> : null}
      {profile.website ? (
        <a href={profile.website} data-analytics-event="contact_click" data-analytics-label="Website">
          {profile.website}
        </a>
      ) : null}
      {socials.map((key) => (
        <a
          key={key}
          href={socialLinks[key]}
          data-analytics-event="social_click"
          data-analytics-label={SOCIAL_META[key].label}
        >
          {SOCIAL_META[key].label}
        </a>
      ))}
      {customLinks.map((link, i) => (
        <a
          key={keyOf(link?.url, i)}
          href={link?.url}
          data-analytics-event="social_click"
          data-analytics-label={link?.label || "Link"}
        >
          {link?.label || link?.url}
        </a>
      ))}
    </SR>
  );
}

/* ========================================================================== */
/*  Extra chrome the original had no need for                                 */
/* ========================================================================== */

/* The source design had no contact form. The platform does, so it needs one
   reachable affordance that does not disturb the flight. */
const VOYAGE_EXTRA_CSS = `
.voyage-root .contact-fab{position:fixed;right:32px;bottom:30px;z-index:11;pointer-events:auto;cursor:pointer;background:0 0}
@media (width<=640px){.voyage-root .contact-fab{right:18px;bottom:20px}}
`;

/* ========================================================================== */
/*  Root                                                                       */
/* ========================================================================== */

export function VoyageTemplateView({
  portfolio,
  customization = {},
  isDarkMode = true,
  previewViewport = null,
}) {
  const merged = { ...TEMPLATE_DEFAULT_CUSTOMIZATION, ...customization };
  const FONTS = FONT_SETS[merged.fontFamily] || FONT_SETS.Unbounded;

  const [scrollEl, setScrollEl] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [openProject, setOpenProject] = useState(null);
  const [openPublication, setOpenPublication] = useState(null);
  const [openService, setOpenService] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);

  /* WebGL cannot render on the server — hold the canvas until the client mounts. */
  useEffect(() => setMounted(true), []);

  const sections = getOrderedLiveSections(
    portfolio?.sectionVisibility,
    portfolio?.sectionOrder
  );
  const titles = portfolio?.sectionTitles || {};
  const heading = (id, fallback) => getSectionTitle(titles, id, fallback);

  /* Index spaces the 3D stations click through — mirrored here so a modal opens
     the item that was actually clicked. */
  const projectList = byOrder(portfolio?.projects).filter((p) => (p?.title || "").trim());
  const publicationList = byOrder(portfolio?.publications).filter((p) =>
    (p?.title || "").trim()
  );
  const serviceList = byOrder(portfolio?.services).filter(
    (s) => !s?.hidden && (s?.title || "").trim()
  );

  /* The shared per-frame store, written by the rig and read by the overlay. Held
     in lazy state rather than a ref: it must be readable during render (the
     context value carries it), and its identity has to stay stable for the life
     of the mount. Nothing here ever triggers a React update — that is the point,
     the flight runs at 60fps outside the render cycle. */
  const [journey] = useState(() => ({
    offset: 0,
    section: 0,
    frames: 0,
    el: null,
    camX: 0,
    camY: 0,
    stations: [],
    publicationsStationZ: null,
  }));

  const stations = sections.map((_, i) => [
    STATION_XY[i % STATION_XY.length][0],
    STATION_XY[i % STATION_XY.length][1],
    i * -STATION_GAP,
  ]);
  const pubIndex = sections.indexOf("publications");
  const pubZ = pubIndex >= 0 ? stations[pubIndex][2] : null;

  /* Hand the layout to the rig after commit, not during render. The rig bails
     out while `stations` is empty, so the one-frame delay is invisible. */
  const stationKey = stations.map((s) => s.join(",")).join("|");
  useEffect(() => {
    journey.stations = stations;
    journey.publicationsStationZ = pubZ;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [journey, stationKey, pubZ]);

  /* Not memoised: every consumer is a child of this provider, so it re-renders
     with the parent regardless — a memo here would buy nothing. */
  const ctx = {
    merged,
    FONTS,
    journey,
    portfolio,
    sections,
    /* Scene-side colours only — alpha stripped, see stripAlpha. The stylesheet
       reads the raw values off `merged` and keeps its transparency. */
    INK: stripAlpha(merged.textColor),
    DIM: stripAlpha(merged.textSecondaryColor),
    ACCENT: stripAlpha(merged.accentColor),
    PRIMARY: stripAlpha(merged.primaryColor),
    onOpenContact: () => setContactOpen(true),
  };

  /* The editor iframe renders at phone size — no reason to pay for 2x there. */
  const lowPower = previewViewport === "mobile" || previewViewport === "tablet";

  const spine = { height: `${merged.journeyLength}vh`, position: "relative" };
  const showContactFab =
    isSectionVisible(portfolio?.sectionVisibility, "contact") &&
    portfolio?.contactForm?.isEnabled && portfolio?.contactForm?.fields?.length > 0;

  /* All 11 live section ids. The visible rendering is the WebGL station; this
     layer carries the same content for anchors, screen readers and crawlers. */
  const sectionMap = {
    hero: (
      <section key="hero" id="hero" data-section="hero" style={spine}>
        <HeroSR profile={portfolio?.profile} heading={heading("hero", portfolio?.profile?.name)} />
      </section>
    ),
    about: (
      <section key="about" id="about" data-section="about" style={spine}>
        <AboutSR about={portfolio?.about} heading={heading("about", "About")} />
      </section>
    ),
    skills: (
      <section key="skills" id="skills" data-section="skills" style={spine}>
        <SkillsSR skills={portfolio?.skills} heading={heading("skills", "Skills")} />
      </section>
    ),
    projects: (
      <section key="projects" id="projects" data-section="projects" style={spine}>
        <ProjectsSR projects={portfolio?.projects} heading={heading("projects", "Selected Work")} />
      </section>
    ),
    publications: (
      <section key="publications" id="publications" data-section="publications" style={spine}>
        <PublicationsSR
          publications={portfolio?.publications}
          heading={heading("publications", "Publications")}
        />
      </section>
    ),
    services: (
      <section key="services" id="services" data-section="services" style={spine}>
        <ServicesSR services={portfolio?.services} heading={heading("services", "Services")} />
      </section>
    ),
    experience: (
      <section key="experience" id="experience" data-section="experience" style={spine}>
        <ExperienceSR
          experience={portfolio?.experience}
          heading={heading("experience", "Experience")}
        />
      </section>
    ),
    education: (
      <section key="education" id="education" data-section="education" style={spine}>
        <EducationSR education={portfolio?.education} heading={heading("education", "Education")} />
      </section>
    ),
    credentials: (
      <section key="credentials" id="credentials" data-section="credentials" style={spine}>
        <CredentialsSR
          certifications={portfolio?.certifications}
          achievements={portfolio?.achievements}
          heading={heading("credentials", "Credentials")}
        />
      </section>
    ),
    testimonials: (
      <section key="testimonials" id="testimonials" data-section="testimonials" style={spine}>
        <TestimonialsSR
          testimonials={portfolio?.testimonials}
          heading={heading("testimonials", "Testimonials")}
        />
      </section>
    ),
    contact: (
      <section key="contact" id="contact" data-section="contact" style={spine}>
        <ContactSR
          profile={portfolio?.profile}
          socialLinks={portfolio?.socialLinks}
          heading={heading("contact", "Contact")}
        />
      </section>
    ),
  };

  return (
    <VoyageCtx.Provider value={ctx}>
      <div
        className={`voyage-root${isDarkMode ? " dark" : ""}`}
        style={{ position: "fixed", inset: 0, background: merged.backgroundColor }}
      >
        <style>{VOYAGE_CSS(merged, FONTS) + VOYAGE_EXTRA_CSS}</style>

        {mounted ? (
          <Canvas
            dpr={[1, lowPower ? 1.25 : 2]}
            camera={{ fov: 55, near: 0.1, far: 80, position: [0, 0, 9] }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
            style={{ position: "fixed", inset: 0, zIndex: 6, pointerEvents: "none" }}
          >
            <color attach="background" args={[merged.backgroundColor]} />
            <ScrollDriver el={scrollEl} />
            <VoyageScene
              sections={sections}
              onOpenProject={setOpenProject}
              onOpenPublication={setOpenPublication}
              onOpenService={setOpenService}
            />
          </Canvas>
        ) : null}

        <div className="scroller" ref={setScrollEl}>
          {sections.map((id) =>
            isSectionVisible(portfolio?.sectionVisibility, id) ? sectionMap[id] : null
          )}
        </div>

        <div className="vignette" />
        {merged.showGrain ? <div className="grain" /> : null}

        <VoyageOverlay />

        {showContactFab ? (
          <button
            type="button"
            className="case-link contact-fab"
            onClick={() => setContactOpen(true)}
            data-analytics-event="contact_click"
            data-analytics-label="Floating — Get in touch"
          >
            {heading("contact", "Get in touch")}
          </button>
        ) : null}

        {openProject !== null && projectList[openProject] ? (
          <ProjectModal
            projects={projectList}
            index={openProject}
            onClose={() => setOpenProject(null)}
            onNav={setOpenProject}
          />
        ) : null}

        {openPublication !== null && publicationList[openPublication] ? (
          <PublicationModal
            publication={publicationList[openPublication]}
            onClose={() => setOpenPublication(null)}
          />
        ) : null}

        {openService !== null && serviceList[openService] ? (
          <ServiceModal
            service={serviceList[openService]}
            onClose={() => setOpenService(null)}
          />
        ) : null}

        {contactOpen ? <ContactPanel onClose={() => setContactOpen(false)} /> : null}

        <VoyageLoader />
      </div>
    </VoyageCtx.Provider>
  );
}

export default VoyageTemplateView;
