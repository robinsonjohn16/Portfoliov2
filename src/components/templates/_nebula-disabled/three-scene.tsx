"use client";

import React, { useEffect, useRef } from "react";

interface ThreeSceneProps {
  primaryColor?: string;
  secondaryColor?: string;
}

export default function ThreeScene({ primaryColor = "#6366f1", secondaryColor = "#8b5cf6" }: ThreeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<any>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!containerRef.current) return;

    // WebGL check
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) {
      containerRef.current.style.background = `radial-gradient(ellipse at 50% 50%, ${primaryColor}08 0%, transparent 70%)`;
      return;
    }

    // Reduced motion check
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let cleanup = () => {};

    const init = async () => {
      try {
        const THREE = await import("three");

        const container = containerRef.current!;
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        camera.position.z = 20;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.display = "block";
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // Parse colors
        const hexToRgb = (hex: string) => {
          const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
          return result
            ? {
                r: parseInt(result[1], 16) / 255,
                g: parseInt(result[2], 16) / 255,
                b: parseInt(result[3], 16) / 255,
              }
            : { r: 0.39, g: 0.4, b: 0.9 };
        };

        const pCol = hexToRgb(primaryColor);
        const sCol = hexToRgb(secondaryColor);

        // Particles
        const count = 800;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i += 3) {
          positions[i] = (Math.random() - 0.5) * 50;
          positions[i + 1] = (Math.random() - 0.5) * 50;
          positions[i + 2] = (Math.random() - 0.5) * 50;

          colors[i] = pCol.r + Math.random() * 0.2;
          colors[i + 1] = pCol.g + Math.random() * 0.2;
          colors[i + 2] = pCol.b + Math.random() * 0.1;
        }

        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
          size: 0.05,
          vertexColors: true,
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending,
        });

        const particles = new THREE.Points(geometry, material);
        scene.add(particles);

        // Mouse
        let mouseX = 0;
        let mouseY = 0;
        const handleMouseMove = (e: MouseEvent) => {
          mouseX = (e.clientX - window.innerWidth / 2) / 100;
          mouseY = (e.clientY - window.innerHeight / 2) / 100;
        };
        window.addEventListener("mousemove", handleMouseMove);

        // Animation
        const clock = new THREE.Clock();
        const animate = () => {
          frameRef.current = requestAnimationFrame(animate);
          const t = clock.getElapsedTime();

          particles.rotation.y += 0.001;
          particles.rotation.x += (mouseY - particles.rotation.x) * 0.05;
          particles.rotation.y += (mouseX - particles.rotation.y) * 0.05;

          // Wave effect
          const posArray = geometry.attributes.position.array as Float32Array;
          for (let i = 1; i < count * 3; i += 3) {
            posArray[i] += Math.sin(t + posArray[i - 1] * 0.5) * 0.01;
          }
          geometry.attributes.position.needsUpdate = true;

          renderer.render(scene, camera);
        };
        animate();

        // Resize
        const handleResize = () => {
          const w = container.clientWidth || window.innerWidth;
          const h = container.clientHeight || window.innerHeight;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener("resize", handleResize);

        // Cleanup
        cleanup = () => {
          window.removeEventListener("mousemove", handleMouseMove);
          window.removeEventListener("resize", handleResize);
          cancelAnimationFrame(frameRef.current);
          renderer.dispose();
          geometry.dispose();
          material.dispose();
          if (container.contains(renderer.domElement)) {
            container.removeChild(renderer.domElement);
          }
        };
      } catch (err) {
        console.warn("Three.js initialization failed:", err);
        if (containerRef.current) {
          containerRef.current.style.background = `radial-gradient(ellipse at 50% 50%, ${primaryColor}08 0%, transparent 70%)`;
        }
      }
    };

    init();

    return () => cleanup();
  }, [primaryColor, secondaryColor]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}