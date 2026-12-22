import * as THREE from "three";

export const PALETTE = {
  ink: "#0c0908",
  warmDark: "#1a120e",
  wood: "#4a2f1f",
  woodLight: "#6b4530",
  marble: "#d8cfc3",
  marbleDark: "#b7aaa0",
  brass: "#b8954f",
  brassBright: "#d4b36a",
  velvet: "#5c1f28",
  velvetDeep: "#3a1218",
  gold: "#c4a46a",
  cream: "#f3e8d4",
  fog: "#c9b8a0",
  pool: "#1a4a5c",
  poolDeep: "#0a2430",
  night: "#0b1520",
  sunsetA: "#ff7a4a",
  sunsetB: "#3a1c3f",
};

export function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.65,
    metalness: opts.metalness ?? 0.05,
    ...opts,
  });
}

export const mats = {
  marble: () => mat(PALETTE.marble, { roughness: 0.28, metalness: 0.08 }),
  wood: () => mat(PALETTE.wood, { roughness: 0.72 }),
  woodLight: () => mat(PALETTE.woodLight, { roughness: 0.68 }),
  brass: () => mat(PALETTE.brass, { roughness: 0.32, metalness: 0.85 }),
  velvet: () => mat(PALETTE.velvet, { roughness: 0.92, metalness: 0 }),
  glass: () =>
    mat("#a8c4d4", {
      roughness: 0.05,
      metalness: 0.1,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    }),
  dark: () => mat(PALETTE.warmDark, { roughness: 0.8 }),
  cream: () => mat(PALETTE.cream, { roughness: 0.75 }),
  pool: () =>
    mat(PALETTE.pool, {
      roughness: 0.12,
      metalness: 0.2,
      transparent: true,
      opacity: 0.72,
    }),
};

/** Soft procedural checker / marble noise via canvas texture */
export function makeMarbleTexture(size = 512) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#d8cfc3";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = `rgba(140,120,105,${0.08 + Math.random() * 0.12})`;
    ctx.lineWidth = 1 + Math.random() * 3;
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    for (let j = 0; j < 8; j++) {
      x += (Math.random() - 0.5) * 80;
      y += (Math.random() - 0.5) * 80;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeWoodTexture(size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  for (let y = 0; y < size; y++) {
    const n = 0.45 + Math.sin(y * 0.15) * 0.08 + Math.random() * 0.05;
    ctx.fillStyle = `rgb(${70 + n * 40},${40 + n * 25},${22 + n * 15})`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
