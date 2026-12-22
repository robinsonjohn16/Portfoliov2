"use client";

import * as THREE from "three";

export function makeMetal(color = "#2a3038", roughness = 0.55, metalness = 0.55) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    envMapIntensity: 0.45,
  });
}

export function makePaint(color = "#1a1f26", roughness = 0.82) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.08,
  });
}

export function makeEmissive(color, intensity = 1.5) {
  return new THREE.MeshStandardMaterial({
    color: "#050505",
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.4,
    metalness: 0.2,
  });
}

export function makeGlass() {
  return new THREE.MeshPhysicalMaterial({
    color: "#9eb4c4",
    transmission: 0.85,
    transparent: true,
    opacity: 0.35,
    roughness: 0.08,
    metalness: 0.05,
    thickness: 0.6,
    ior: 1.45,
  });
}

export const PALETTE = {
  steel: "#2c333c",
  dark: "#12161c",
  panel: "#1b222b",
  accentRed: "#c23a2b",
  accentCyan: "#6ea8bb",
  energy: "#ff7a3c",
  lab: "#dfe7ef",
  whiteRoom: "#f2f4f6",
};
