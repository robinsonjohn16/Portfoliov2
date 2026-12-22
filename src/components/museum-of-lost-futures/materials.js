import * as THREE from "three";

const cache = new Map();

function mat(key, factory) {
  if (!cache.has(key)) cache.set(key, factory());
  return cache.get(key);
}

export const mats = {
  marble: () =>
    mat(
      "marble",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#d9d0c2",
          roughness: 0.35,
          metalness: 0.05,
        })
    ),
  darkStone: () =>
    mat(
      "darkStone",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#2a2622",
          roughness: 0.85,
          metalness: 0.08,
        })
    ),
  bronze: () =>
    mat(
      "bronze",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#6b4a28",
          roughness: 0.42,
          metalness: 0.88,
        })
    ),
  agedBrass: () =>
    mat(
      "agedBrass",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#8a6a32",
          roughness: 0.38,
          metalness: 0.92,
        })
    ),
  steel: () =>
    mat(
      "steel",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#7a8088",
          roughness: 0.28,
          metalness: 0.95,
        })
    ),
  oxidized: () =>
    mat(
      "oxidized",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#3d4a3a",
          roughness: 0.72,
          metalness: 0.55,
        })
    ),
  chrome: () =>
    mat(
      "chrome",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#c8d0d8",
          roughness: 0.12,
          metalness: 1,
        })
    ),
  glass: () =>
    mat(
      "glass",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#d8e4f0",
          roughness: 0.12,
          metalness: 0.15,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
        })
    ),
  glassTint: (color = "#c4893a") =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55,
      emissive: color,
      emissiveIntensity: 0.35,
    }),
  wood: () =>
    mat(
      "wood",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#4a3424",
          roughness: 0.78,
          metalness: 0.02,
        })
    ),
  concrete: () =>
    mat(
      "concrete",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#5a564f",
          roughness: 0.92,
          metalness: 0.04,
        })
    ),
  rubber: () =>
    mat(
      "rubber",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#1a1816",
          roughness: 0.95,
          metalness: 0.02,
        })
    ),
  paper: () =>
    mat(
      "paper",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#e8e0d0",
          roughness: 0.9,
          metalness: 0,
        })
    ),
  blackGeo: () =>
    mat(
      "blackGeo",
      () =>
        new THREE.MeshStandardMaterial({
          color: "#0a0a0c",
          roughness: 0.35,
          metalness: 0.6,
          emissive: "#1a2030",
          emissiveIntensity: 0.25,
        })
    ),
  emissive: (color, intensity = 1) =>
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: intensity,
      roughness: 0.4,
      metalness: 0.2,
    }),
};

export function disposeMats() {
  for (const m of cache.values()) m.dispose();
  cache.clear();
}
