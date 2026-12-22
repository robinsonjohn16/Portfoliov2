"use client";

import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { useHotelStore } from "./store";

const SHOTS = {
  void: { pos: [0, 1.55, 1.1], look: [0, 1.55, -2] },
  elevator: { pos: [0, 1.55, 1.1], look: [0, 1.55, -2] },
  lobby: { pos: [0, 1.85, 6.4], look: [0, 2.6, -8] },
  reception: { pos: [0, 1.6, 2.8], look: [0, 1.3, -3] },
  keys: { pos: [0, 1.8, 3.2], look: [0, 2.2, -3] },
  room101: { pos: [0, 1.55, 3.8], look: [0, 1.4, -2] },
  room204: { pos: [0, 1.55, 3.8], look: [0, 1.4, -2] },
  room307: { pos: [0, 1.55, 3.8], look: [0, 1.4, -2] },
  room407: { pos: [0.4, 1.55, 3.5], look: [0, 1.5, -2] },
  room512: { pos: [0, 1.7, 3.8], look: [0, 1.4, -2] },
  ballroom: { pos: [0, 2.2, 7], look: [0, 2, -2] },
  dining: { pos: [0, 1.8, 5], look: [0, 1.2, 0] },
  kitchen: { pos: [0, 1.7, 3.5], look: [0, 1.3, -2] },
  pool: { pos: [0, 2.2, 7], look: [0, 0.6, 0] },
  rooftop: { pos: [0, 2.4, 8], look: [0, 1.5, -8] },
  hallway: { pos: [0, 1.6, 3], look: [0, 1.5, -12] },
  mirror: { pos: [0, 1.6, 3.2], look: [0, 1.5, -1] },
  library: { pos: [0, 1.8, 5], look: [0, 2, -2] },
  basement: { pos: [0, 1.6, 6], look: [0, 1.2, -2] },
  penthouse: { pos: [0, 1.9, 5.5], look: [0, 1.8, -6] },
  finale: { pos: [0, 1.7, 9], look: [0, 1.6, 6] },
};

export default function CameraDirector() {
  const { camera } = useThree();
  const location = useHotelStore((s) => s.location);
  const transitionId = useHotelStore((s) => s.transitionId);
  const underwater = useHotelStore((s) => s.underwater);
  const phase = useHotelStore((s) => s.phase);
  const look = useRef(new THREE.Vector3(0, 1.5, -2));
  const handheld = useRef({ x: 0, y: 0 });
  const tlRef = useRef(null);

  useEffect(() => {
    const shot = SHOTS[location] || SHOTS.lobby;
    const targetPos = { x: shot.pos[0], y: shot.pos[1], z: shot.pos[2] };
    const targetLook = { x: shot.look[0], y: shot.look[1], z: shot.look[2] };

    if (tlRef.current) tlRef.current.kill();

    if (phase === "opening" || location === "void" || location === "elevator") {
      camera.position.set(shot.pos[0], shot.pos[1], shot.pos[2]);
      look.current.set(shot.look[0], shot.look[1], shot.look[2]);
      camera.lookAt(look.current);
      return;
    }

    const tl = gsap.timeline();
    tlRef.current = tl;
    tl.to(camera.position, {
      ...targetPos,
      duration: 2.4,
      ease: "power2.inOut",
    }, 0);
    tl.to(
      look.current,
      {
        ...targetLook,
        duration: 2.4,
        ease: "power2.inOut",
      },
      0
    );

    return () => tl.kill();
  }, [location, transitionId, camera, phase]);

  useEffect(() => {
    if (location !== "pool") return;
    const y = underwater ? -0.4 : 2.2;
    gsap.to(camera.position, {
      y,
      duration: 2.8,
      ease: "power2.inOut",
    });
    gsap.to(look.current, {
      y: underwater ? -0.2 : 0.6,
      duration: 2.8,
      ease: "power2.inOut",
    });
  }, [underwater, location, camera]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    handheld.current.x = Math.sin(t * 0.35) * 0.012;
    handheld.current.y = Math.cos(t * 0.28) * 0.008;
    camera.position.x += handheld.current.x * 0.02;
    camera.position.y += handheld.current.y * 0.02;
    camera.lookAt(look.current);
  });

  return null;
}

/** Opening cinematic driven from outside via store */
export function runOpeningSequence({
  setPhase,
  setElevatorDoors,
  setLobbyVariant,
  setOverlay,
  hideOverlay,
  setLocationElevator,
}) {
  const tl = gsap.timeline();
  setPhase("opening");
  setLocationElevator();
  setElevatorDoors(0);
  setOverlay({ visible: false });

  tl.to({}, { duration: 1.2 });
  // ding moment — doors open
  tl.add(() => setElevatorDoors(0.05));
  tl.to(
    {},
    {
      duration: 2.8,
      onUpdate() {
        // progressive open via store reads in render
      },
    }
  );
  // animate doors with proxy
  const door = { v: 0 };
  tl.to(
    door,
    {
      v: 1,
      duration: 2.6,
      ease: "power2.inOut",
      onUpdate: () => setElevatorDoors(door.v),
    },
    1.4
  );
  tl.add(() => {
    // Reveal lobby without flipping HUD into explore yet
    useHotelStore.setState({ location: "lobby", phase: "opening" });
  }, 1.6);
  tl.add(() => {
    setOverlay({
      visible: true,
      mode: "title",
      title: "THE FORGOTTEN HOTEL",
      subtitle: "CHECK IN. TIME STOPS.",
    });
  }, 4.2);
  tl.add(() => {
    setOverlay({
      visible: true,
      mode: "whisper",
      title: "ROOMS AVAILABLE: 00",
      subtitle: "",
    });
  }, 7.2);
  tl.add(() => hideOverlay(), 9.2);
  // doors close / reopen transformed
  tl.to(
    door,
    {
      v: 0,
      duration: 1.4,
      ease: "power2.inOut",
      onUpdate: () => setElevatorDoors(door.v),
    },
    9.4
  );
  tl.add(() => setLobbyVariant(1), 10.9);
  tl.to(
    door,
    {
      v: 1,
      duration: 1.8,
      ease: "power2.inOut",
      onUpdate: () => setElevatorDoors(door.v),
    },
    11.1
  );
  tl.add(() => {
    setPhase("explore");
    setOverlay({
      visible: true,
      mode: "whisper",
      title: "APPROACH THE DESK",
      subtitle: "THE BELL IS WAITING",
    });
  }, 13);
  tl.add(() => hideOverlay(), 16);

  return tl;
}

export function runFinaleSequence({
  setElevatorDoors,
  setOverlay,
  setPhase,
}) {
  const tl = gsap.timeline();
  const door = { v: 0 };
  setElevatorDoors(0);
  setOverlay({
    visible: true,
    mode: "whisper",
    title: "THE CLOCK STOPS",
    subtitle: "ROOM 000",
  });
  tl.to({}, { duration: 2.2 });
  tl.to(
    door,
    {
      v: 1,
      duration: 2,
      ease: "power2.inOut",
      onUpdate: () => setElevatorDoors(door.v),
    },
    2
  );
  tl.add(() => hideSafe(setOverlay), 5);
  tl.to(
    door,
    {
      v: 0,
      duration: 1.8,
      ease: "power2.inOut",
      onUpdate: () => setElevatorDoors(door.v),
    },
    5.5
  );
  tl.add(() => {
    setOverlay({
      visible: true,
      mode: "finale",
      title: "THANK YOU FOR STAYING.",
      subtitle: "",
    });
  }, 7.6);
  tl.add(() => {
    setOverlay({
      visible: true,
      mode: "finale",
      title: "CHECK-OUT: NEVER.",
      subtitle: "",
    });
  }, 11);
  tl.add(() => {
    setOverlay({
      visible: true,
      mode: "finale",
      title: "THE FORGOTTEN HOTEL",
      subtitle: "CHECK IN. TIME STOPS.",
    });
    setPhase("credits");
  }, 14.5);
  return tl;
}

function hideSafe(setOverlay) {
  setOverlay({ visible: false, title: "", subtitle: "" });
}
