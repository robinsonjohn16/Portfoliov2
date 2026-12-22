"use client";

import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { useTrainStore } from "./store";
import { trainAudio } from "./audio";

const SHOTS = {
  void: { pos: [0, 1.55, 4], look: [0, 1.4, 0] },
  station: { pos: [3.2, 1.7, 6], look: [-0.5, 1.3, 0] },
  cabin: { pos: [0, 1.55, 3.2], look: [0, 1.2, -1] },
  lounge: { pos: [0, 1.55, 4.5], look: [0, 1.3, 0] },
  dining: { pos: [0, 1.65, 5.5], look: [0, 1.2, 0] },
  library: { pos: [0, 1.6, 4], look: [0, 1.5, -2] },
  observation: { pos: [0, 1.7, 3.5], look: [0, 1.5, -2] },
  engineering: { pos: [0, 1.55, 4], look: [0, 1.2, 0] },
  sleeper: { pos: [0, 1.55, 3.8], look: [0, 1.4, 0] },
  unknown: { pos: [0, 1.55, 4], look: [0, 1.4, -5] },
  white: { pos: [0, 1.8, 6], look: [0, 1.4, -10] },
};

export default function CameraDirector() {
  const { camera } = useThree();
  const location = useTrainStore((s) => s.location);
  const transitionId = useTrainStore((s) => s.transitionId);
  const phase = useTrainStore((s) => s.phase);
  const speed = useTrainStore((s) => s.speed);
  const look = useRef(new THREE.Vector3(0, 1.4, 0));
  const tlRef = useRef(null);

  useEffect(() => {
    const shot = SHOTS[location] || SHOTS.cabin;
    if (tlRef.current) tlRef.current.kill();

    if (phase === "opening" && location === "station") {
      camera.position.set(shot.pos[0], shot.pos[1], shot.pos[2]);
      look.current.set(shot.look[0], shot.look[1], shot.look[2]);
      camera.lookAt(look.current);
      return;
    }

    const tl = gsap.timeline();
    tlRef.current = tl;
    tl.to(
      camera.position,
      {
        x: shot.pos[0],
        y: shot.pos[1],
        z: shot.pos[2],
        duration: 2.2,
        ease: "power2.inOut",
      },
      0
    );
    tl.to(
      look.current,
      {
        x: shot.look[0],
        y: shot.look[1],
        z: shot.look[2],
        duration: 2.2,
        ease: "power2.inOut",
      },
      0
    );

    return () => tl.kill();
  }, [location, transitionId, camera, phase]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const sway = 0.008 + speed * 0.02;
    camera.position.x += Math.sin(t * 1.1) * sway * 0.015;
    camera.position.y += Math.cos(t * 0.9) * sway * 0.01;
    camera.lookAt(look.current);
  });

  return null;
}

export function runOpeningSequence({
  setPhase,
  setOverlay,
  hideOverlay,
  setFade,
  goTo,
}) {
  const tl = gsap.timeline();
  const camProxy = { z: 14, x: 0, y: 2.2 };

  setFade(1);
  setOverlay({ visible: false });

  tl.to({}, { duration: 0.8 });
  tl.add(() => {
    setFade(0.85);
    trainAudio.rainBurst();
  });
  tl.to({}, { duration: 1.2 });
  tl.add(() => trainAudio.horn());
  tl.add(() => {
    setOverlay({
      visible: true,
      mode: "whisper",
      title: "PLATFORM 09",
      subtitle: "TIME  00:00",
    });
    setFade(0.3);
  }, 2.4);
  tl.add(() => {
    setOverlay({
      visible: true,
      mode: "boarding",
      title: "THE LAST TRAIN",
      subtitle: "BOARDING",
    });
    setFade(0);
  }, 5.2);
  tl.add(() => {
    // nudge camera into station shot
    useTrainStore.setState({ location: "station", transitionId: Date.now() });
  }, 5.4);
  tl.add(() => hideOverlay(), 8.2);
  tl.add(() => {
    setPhase("boarding");
    setOverlay({
      visible: true,
      mode: "whisper",
      title: "THE CONDUCTOR IS WAITING",
      subtitle: "APPROACH THE DOOR",
    });
  }, 8.5);
  tl.add(() => hideOverlay(), 11.5);

  // unused proxy kept for future dolly extension
  void camProxy;
  void goTo;

  return tl;
}

export function runBoardingCamera(camera, look) {
  const shot = SHOTS.cabin;
  return gsap.timeline()
    .to(camera.position, {
      x: shot.pos[0],
      y: shot.pos[1],
      z: shot.pos[2],
      duration: 2.8,
      ease: "power2.inOut",
    })
    .to(
      look,
      {
        x: shot.look[0],
        y: shot.look[1],
        z: shot.look[2],
        duration: 2.8,
        ease: "power2.inOut",
      },
      0
    );
}
