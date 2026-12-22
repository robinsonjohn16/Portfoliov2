"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { useMuseumStore } from "./store";
import { playDeepBoom } from "./audio";

export default function CameraDirector() {
  const { camera } = useThree();
  const phase = useMuseumStore((s) => s.phase);
  const cameraTarget = useMuseumStore((s) => s.cameraTarget);
  const orbiting = useMuseumStore((s) => s.orbiting);
  const activeExhibit = useMuseumStore((s) => s.activeExhibit);
  const setCollapseProgress = useMuseumStore((s) => s.setCollapseProgress);
  const setMuseumCount = useMuseumStore((s) => s.setMuseumCount);
  const setDoorOpen = useMuseumStore((s) => s.setDoorOpen);
  const startReveal = useMuseumStore((s) => s.startReveal);
  const startEnding = useMuseumStore((s) => s.startEnding);
  const lookAt = useRef(new THREE.Vector3(0, 4, 0));
  const orbitAngle = useRef(0);
  const tweening = useRef(false);

  useEffect(() => {
    if (phase === "boot") {
      camera.position.set(0, 3.5, 38);
      lookAt.current.set(0, 5, 28);
      camera.lookAt(lookAt.current);
      setDoorOpen(0);
    }
  }, [phase, camera, setDoorOpen]);

  useEffect(() => {
    if (phase !== "door") return;
    tweening.current = true;
    const proxy = {
      z: camera.position.z,
      y: camera.position.y,
      open: 0,
      lookY: 4,
    };
    const tl = gsap.timeline({
      onComplete: () => {
        tweening.current = false;
        useMuseumStore.getState().setPhase("atrium");
      },
    });
    tl.to(proxy, {
      z: 34,
      y: 4,
      duration: 2.2,
      ease: "power2.inOut",
      onUpdate: () => {
        camera.position.z = proxy.z;
        camera.position.y = proxy.y;
        lookAt.current.set(0, proxy.lookY, 28);
      },
    })
      .to(proxy, {
        open: 1,
        duration: 2.4,
        ease: "power2.inOut",
        onUpdate: () => setDoorOpen(proxy.open),
      })
      .to(proxy, {
        z: 12,
        y: 5.5,
        lookY: 3.5,
        duration: 3.2,
        ease: "power1.inOut",
        onUpdate: () => {
          camera.position.set(2, proxy.y, proxy.z);
          lookAt.current.set(0, proxy.lookY, 0);
        },
      });
    return () => tl.kill();
  }, [phase, camera, setDoorOpen]);

  useEffect(() => {
    if (phase !== "atrium") return;
    tweening.current = true;
    useMuseumStore.getState().setFade(0);
    useMuseumStore.getState().setTitleVisible(true);
    const t1 = setTimeout(() => {
      useMuseumStore.getState().setArchiveStatusVisible(true);
    }, 1800);
    const t2 = setTimeout(() => {
      useMuseumStore.getState().setTitleVisible(false);
      useMuseumStore.getState().setArchiveStatusVisible(false);
      tweening.current = false;
      useMuseumStore.getState().setPhase("explore");
      useMuseumStore.getState().setCameraTarget({
        position: [5.5, 3.8, 9.5],
        lookAt: [0, 2.4, 0],
      });
    }, 4000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase]);

  useEffect(() => {
    if (!cameraTarget || tweening.current) return;
    if (
      phase !== "explore" &&
      phase !== "exhibit" &&
      phase !== "timeline" &&
      phase !== "archive00"
    )
      return;

    const from = {
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z,
      lx: lookAt.current.x,
      ly: lookAt.current.y,
      lz: lookAt.current.z,
    };
    const to = {
      x: cameraTarget.position[0],
      y: cameraTarget.position[1],
      z: cameraTarget.position[2],
      lx: cameraTarget.lookAt[0],
      ly: cameraTarget.lookAt[1],
      lz: cameraTarget.lookAt[2],
    };
    tweening.current = true;
    const tw = gsap.to(from, {
      ...to,
      duration: 2.8,
      ease: "power2.inOut",
      onUpdate: () => {
        camera.position.set(from.x, from.y, from.z);
        lookAt.current.set(from.lx, from.ly, from.lz);
      },
      onComplete: () => {
        tweening.current = false;
        useMuseumStore.getState().setOrbiting(phase === "exhibit");
      },
    });
    return () => tw.kill();
  }, [cameraTarget, phase, camera]);

  useEffect(() => {
    if (phase !== "archive00") return;
    const t1 = setTimeout(() => {
      useMuseumStore
        .getState()
        .setAiMessage("THIS EXHIBIT DOES NOT BELONG TO ANY TIMELINE.");
    }, 1600);
    const t2 = setTimeout(() => {
      useMuseumStore.getState().setAiMessage("It belongs to yours.");
    }, 4200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "collapse") return;
    playDeepBoom();
    const proxy = { p: 0, y: camera.position.y, z: camera.position.z };
    const tl = gsap.timeline({
      onComplete: () => startReveal(),
    });
    tl.to(proxy, {
      p: 1,
      y: 30,
      z: 40,
      duration: 8,
      ease: "power2.inOut",
      onUpdate: () => {
        setCollapseProgress(proxy.p);
        camera.position.set(Math.sin(proxy.p * 6) * 10, proxy.y, proxy.z);
        lookAt.current.set(0, 10 + proxy.p * 20, 0);
      },
    });
    return () => tl.kill();
  }, [phase, camera, setCollapseProgress, startReveal]);

  useEffect(() => {
    if (phase !== "reveal") return;
    const proxy = { count: 1, dist: 40, y: 80 };
    camera.position.set(0, 80, 40);
    lookAt.current.set(0, 80, 0);
    const tl = gsap.timeline({
      onComplete: () => startEnding(),
    });
    tl.to(proxy, {
      count: 1000,
      dist: 120,
      duration: 7,
      ease: "power1.in",
      onUpdate: () => {
        setMuseumCount(Math.floor(proxy.count));
        camera.position.set(0, proxy.y, proxy.dist);
        lookAt.current.set(0, 80, 0);
      },
    });
    return () => tl.kill();
  }, [phase, camera, setMuseumCount, startEnding]);

  useFrame((_, dt) => {
    if (orbiting && activeExhibit && !tweening.current && phase === "exhibit") {
      orbitAngle.current += dt * 0.25;
      const target = useMuseumStore.getState().cameraTarget;
      if (target) {
        const [lx, ly, lz] = target.lookAt;
        const r = 8;
        camera.position.x = lx + Math.cos(orbitAngle.current) * r;
        camera.position.z = lz + Math.sin(orbitAngle.current) * r;
        camera.position.y = ly + 1.5;
        lookAt.current.set(lx, ly, lz);
      }
    }
    camera.lookAt(lookAt.current);
  });

  return null;
}

export function CameraRigTouch() {
  const { camera } = useThree();
  const orbiting = useMuseumStore((s) => s.orbiting);
  const drag = useRef({ active: false, x: 0, y: 0 });

  useEffect(() => {
    const el = document.querySelector(".molf-canvas");
    if (!el) return;

    const onDown = (e) => {
      drag.current.active = true;
      drag.current.x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      drag.current.y = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    };
    const onUp = () => {
      drag.current.active = false;
    };
    const onMove = (e) => {
      if (!drag.current.active || !orbiting) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      const y = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
      const dx = x - drag.current.x;
      const dy = y - drag.current.y;
      drag.current.x = x;
      drag.current.y = y;
      camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), dx * 0.005);
      camera.position.y = THREE.MathUtils.clamp(
        camera.position.y - dy * 0.02,
        1,
        50
      );
    };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointermove", onMove);
    el.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchend", onUp);
    window.addEventListener("touchmove", onMove, { passive: true });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("touchstart", onDown);
      window.removeEventListener("touchend", onUp);
      window.removeEventListener("touchmove", onMove);
    };
  }, [camera, orbiting]);

  return null;
}
