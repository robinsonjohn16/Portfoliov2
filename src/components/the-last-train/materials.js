"use client";

import * as THREE from "three";

export const PALETTE = {
  mahogany: "#3a2418",
  walnut: "#2a1a12",
  brass: "#b8954a",
  brassDark: "#8a6a32",
  velvet: "#5c1e28",
  leather: "#3d2818",
  cream: "#e8dcc8",
  ivory: "#f2ebe0",
  carpet: "#2a1820",
  steel: "#3a4048",
  glassBlue: "#8aa8b8",
  lamp: "#ffc078",
  night: "#0a0c12",
  fog: "#6a7888",
  platform: "#2a2e34",
};

function canvasTexture(draw, size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeWoodTexture() {
  return canvasTexture((ctx, s) => {
    ctx.fillStyle = "#2c1a10";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 40; i++) {
      const y = (i / 40) * s;
      ctx.strokeStyle = `rgba(${40 + (i % 5) * 8},${22 + (i % 3) * 4},${10},0.35)`;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * 0.3, y + 4, s * 0.7, y - 3, s, y + 2);
      ctx.stroke();
    }
  });
}

export function makeCarpetTexture() {
  return canvasTexture((ctx, s) => {
    ctx.fillStyle = "#241018";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "rgba(180,140,70,0.25)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      ctx.strokeRect(12 + i * 4, 12 + i * 4, s - 24 - i * 8, s - 24 - i * 8);
    }
  }, 128);
}

export const mats = {
  wood: (map) =>
    new THREE.MeshStandardMaterial({
      color: PALETTE.mahogany,
      roughness: 0.55,
      metalness: 0.08,
      map: map || null,
    }),
  brass: () =>
    new THREE.MeshStandardMaterial({
      color: PALETTE.brass,
      roughness: 0.28,
      metalness: 0.92,
    }),
  velvet: () =>
    new THREE.MeshStandardMaterial({
      color: PALETTE.velvet,
      roughness: 0.92,
      metalness: 0.02,
    }),
  leather: () =>
    new THREE.MeshStandardMaterial({
      color: PALETTE.leather,
      roughness: 0.7,
      metalness: 0.05,
    }),
  glass: () =>
    new THREE.MeshPhysicalMaterial({
      color: "#a8c0d0",
      transmission: 0.82,
      transparent: true,
      opacity: 0.4,
      roughness: 0.06,
      metalness: 0.05,
      thickness: 0.35,
      ior: 1.5,
    }),
  steel: () =>
    new THREE.MeshStandardMaterial({
      color: PALETTE.steel,
      roughness: 0.4,
      metalness: 0.85,
    }),
  lamp: () =>
    new THREE.MeshStandardMaterial({
      color: "#1a1208",
      emissive: PALETTE.lamp,
      emissiveIntensity: 1.8,
      roughness: 0.4,
    }),
  wet: () =>
    new THREE.MeshStandardMaterial({
      color: "#1a1e24",
      roughness: 0.15,
      metalness: 0.55,
    }),
};
