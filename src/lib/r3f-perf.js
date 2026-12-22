/**
 * Shared R3F Canvas / post-FX caps for cinematic experience templates.
 * Keep WebGL off the marketing path; only tune scenes that already mount a Canvas.
 */

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/**
 * @param {{ mobile?: boolean, reducedMotion?: boolean, extraGl?: Record<string, unknown> }} opts
 */
export function r3fCanvasProps({
  mobile = false,
  reducedMotion = false,
  extraGl = {},
} = {}) {
  const reduced = Boolean(mobile || reducedMotion);
  return {
    reduced,
    shadows: !reduced,
    dpr: reduced ? [1, 1.15] : [1, 1.5],
    gl: {
      antialias: !reduced,
      powerPreference: "high-performance",
      alpha: false,
      ...extraGl,
    },
  };
}

export function shouldEnableBloom({
  mobile = false,
  reducedMotion = false,
} = {}) {
  return !mobile && !reducedMotion;
}
