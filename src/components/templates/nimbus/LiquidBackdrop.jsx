"use client";

/**
 * Nimbus liquid backdrop — the flowing "water" layer from public/aura-replica.
 *
 * The reference page gets this from an external UnicornStudio scene loaded off a
 * CDN (`data-us-project="ty3N7ZPaIU7KlWixQFIc"`). That is a hosted third-party
 * asset with a hardcoded blue palette, so it can't follow the template's colour
 * presets and it needs the network at view time. This is the same look rebuilt
 * as a self-contained WebGL shader: domain-warped fbm noise tinted with the
 * portfolio's own primary / secondary / glow / background colours.
 *
 * No dependencies — raw WebGL, so published portfolios don't ship three.js.
 */

import React, { useEffect, useRef } from "react";

/* ponytail: fixed 0.5x render scale. It's a soft, low-frequency backdrop, so the
   bilinear upscale is invisible and it costs ~4x fewer fragments than native res.
   Raise it (or make it a prop) only if someone puts sharp detail in the shader. */
const RENDER_SCALE = 0.5;

const VERT = `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  uRes;
uniform vec2  uMouse;   // -1..1, origin at centre, already eased on the JS side
uniform float uTime;
uniform float uIntensity;
uniform vec3  uBg;
uniform vec3  uGlow;
uniform vec3  uPrimary;
uniform vec3  uSecondary;

float hash(vec2 p){
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p){
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++){
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p  = vec2(uv.x * (uRes.x / uRes.y), uv.y) * 2.1;
  float t = uTime * 0.055;

  // The pointer drags the whole field, but pushes the warp layers harder and in
  // opposing directions. Equal offsets everywhere would just slide the texture;
  // the mismatch is what makes it shear and swirl like liquid being pushed.
  vec2 m = uMouse;
  p += vec2(m.x * 0.42, m.y * 0.20);

  // two rounds of domain warping — this is what makes it read as liquid
  // rather than as drifting clouds.
  vec2 q = vec2(
    fbm(p + vec2(0.0, t) + m * 0.22),
    fbm(p + vec2(5.2, 1.3 - t) - m * 0.18)
  );
  vec2 r = vec2(
    fbm(p + 2.8 * q + vec2(1.7, 9.2) + 0.16 * t + m * 0.50),
    fbm(p + 2.8 * q + vec2(8.3, 2.8) - 0.13 * t - m * 0.40)
  );
  float f = fbm(p + 2.3 * r);

  // A fixed mix fraction shifts a near-black background much further than a
  // near-white one, so the glow weight tracks background luminance. Without
  // this the dark presets wash out from near-black to mid navy.
  float bgLum = dot(uBg, vec3(0.299, 0.587, 0.114));
  float lift  = mix(0.22, 0.62, smoothstep(0.0, 0.45, bgLum));

  vec3 col = uBg;
  col = mix(col, uGlow,      clamp(smoothstep(0.15, 0.92, f) * lift, 0.0, 1.0));
  col = mix(col, uPrimary,   clamp(length(r) * 0.17, 0.0, 1.0));
  col = mix(col, uSecondary, clamp(q.x * q.y * 0.22, 0.0, 1.0));

  // caustic ridge along the mid band, the glint that sells "water".
  // Kept low: this layer sits under glass cards that need text contrast.
  // It brightens around the pointer so the cursor reads as disturbing the surface.
  vec2  mUv   = m * 0.5 + 0.5;
  float swell = smoothstep(0.62, 0.0, length((uv - mUv) * vec2(uRes.x / uRes.y, 1.0)));
  float caustic = pow(clamp(1.0 - abs(f - 0.55) * 3.4, 0.0, 1.0), 2.5);
  col += caustic * (0.05 + swell * 0.055);

  // radial falloff so the layer dissolves into the page toward the edges.
  // written as 1.0 - smoothstep(lo, hi, x): reversed edges are undefined in GLSL ES.
  float vignette = 1.0 - smoothstep(0.45, 1.25, length(uv - 0.5) * 1.15);

  gl_FragColor = vec4(col, vignette * uIntensity);
}
`;

/** Resolve any CSS colour string to [r,g,b] in 0..1, via the 2D canvas parser. */
function toRgb(color, fallback) {
  if (typeof document === "undefined") return [0, 0, 0];
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return [0, 0, 0];
  ctx.fillStyle = fallback;
  // an unparseable assignment is ignored, so `fallback` survives
  ctx.fillStyle = color || fallback;
  const resolved = ctx.fillStyle;

  if (resolved.startsWith("#")) {
    const hex = resolved.slice(1);
    const full =
      hex.length === 3
        ? hex
            .split("")
            .map((c) => c + c)
            .join("")
        : hex;
    return [
      parseInt(full.slice(0, 2), 16) / 255,
      parseInt(full.slice(2, 4), 16) / 255,
      parseInt(full.slice(4, 6), 16) / 255,
    ];
  }
  const nums = resolved.match(/[\d.]+/g) || [];
  return [Number(nums[0] || 0) / 255, Number(nums[1] || 0) / 255, Number(nums[2] || 0) / 255];
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    // silent failure here just means "no backdrop", which is hard to debug
    console.warn("[nimbus] liquid backdrop shader failed:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function LiquidBackdrop({
  background,
  glow,
  primary,
  secondary,
  intensity = 0.85,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let gl = null;
    let program = null;
    let buffer = null;
    let uniforms = null;
    let raf = 0;
    let disposed = false;
    let last = performance.now();
    const start = last;

    // target = where the pointer is, current = where the fluid has caught up to.
    // Water has inertia; snapping straight to the cursor looks like a texture slide.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      if (!gl) return;
      const w = Math.max(1, Math.round(window.innerWidth * RENDER_SCALE));
      const h = Math.max(1, Math.round(window.innerHeight * RENDER_SCALE));
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };

    const setup = () => {
      gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        powerPreference: "low-power",
      });
      if (!gl) return false;

      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return false;

      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

      gl.useProgram(program);

      // one oversized triangle covers the clip volume with no index buffer
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.uniform3fv(gl.getUniformLocation(program, "uBg"), toRgb(background, "#f3f5f8"));
      gl.uniform3fv(gl.getUniformLocation(program, "uGlow"), toRgb(glow, "#bfdbfe"));
      gl.uniform3fv(gl.getUniformLocation(program, "uPrimary"), toRgb(primary, "#3b82f6"));
      gl.uniform3fv(gl.getUniformLocation(program, "uSecondary"), toRgb(secondary, "#2563eb"));
      gl.uniform1f(gl.getUniformLocation(program, "uIntensity"), intensity);

      uniforms = {
        res: gl.getUniformLocation(program, "uRes"),
        time: gl.getUniformLocation(program, "uTime"),
        mouse: gl.getUniformLocation(program, "uMouse"),
      };

      resize();
      return true;
    };

    const draw = (elapsed) => {
      if (!gl || !program || !uniforms) return;
      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform2f(uniforms.mouse, pointer.x, pointer.y);
      gl.uniform1f(uniforms.time, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = () => {
      if (disposed) return;
      const now = performance.now();
      // exponential ease, driven by dt so the feel is identical at 60 and 120Hz
      const k = 1 - Math.exp(-Math.min((now - last) / 1000, 0.1) * 2.8);
      last = now;
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;

      draw((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const play = () => {
      if (reduced || disposed || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const onPointer = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = 1 - (e.clientY / window.innerHeight) * 2; // GL y points up
    };

    // pointer gone (left the window, tabbed away) — let the surface settle back
    const onPointerOut = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };

    const onVisibility = () => (document.hidden ? stop() : play());

    const onLost = (e) => {
      e.preventDefault();
      stop();
    };

    const onRestored = () => {
      if (disposed) return;
      if (setup()) {
        reduced ? draw(0) : play();
      }
    };

    if (!setup()) return;
    if (reduced) draw(0);
    else play();

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onPointerOut);
      window.addEventListener("blur", onPointerOut);
    }
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    return () => {
      disposed = true;
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onPointerOut);
      window.removeEventListener("blur", onPointerOut);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    };
  }, [background, glow, primary, secondary, intensity]);

  // Cleanup loses the GL context for good, so a palette change needs a fresh canvas.
  const canvasKey = [background, glow, primary, secondary, intensity].join("|");
  return <canvas key={canvasKey} ref={canvasRef} className="nb-liquid" aria-hidden />;
}
