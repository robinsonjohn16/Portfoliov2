"use client";

import { create } from "zustand";

export const CARRIAGES = [
  { id: "cabin", num: "01", label: "CABIN" },
  { id: "lounge", num: "02", label: "LOUNGE" },
  { id: "dining", num: "03", label: "DINING" },
  { id: "library", num: "04", label: "LIBRARY" },
  { id: "observation", num: "05", label: "OBSERVATION" },
  { id: "engineering", num: "06", label: "ENGINEERING" },
  { id: "sleeper", num: "07", label: "SLEEPER" },
  { id: "unknown", num: "08", label: "UNKNOWN", secret: true },
];

/** Journey biomes outside the windows — progress 0→1 */
export const BIOMES = [
  { id: "mountains", label: "ALPINE PASS", weather: "fog", light: "#8fa8c4" },
  { id: "forest", label: "DEEP FOREST", weather: "rain", light: "#4a6b4e" },
  { id: "city", label: "NOCTURNE CITY", weather: "rain", light: "#6a7a9a" },
  { id: "desert", label: "GOLDEN WASTE", weather: "sand", light: "#e8a45a" },
  { id: "snow", label: "WINTER LINE", weather: "snow", light: "#d8e8f0" },
  { id: "ocean", label: "SEA BRIDGE", weather: "storm", light: "#4a6a8a" },
  { id: "clouds", label: "ABOVE CLOUDS", weather: "clear", light: "#c8d8f0" },
  { id: "space", label: "NO DESTINATION", weather: "space", light: "#1a1028" },
];

export const useTrainStore = create((set, get) => ({
  phase: "boot", // boot | opening | boarding | journey | conductor | unknown | finale | credits
  location: "void", // void | station | + carriage ids | exterior | white
  previousLocation: null,
  started: false,
  soundEnabled: false,
  mobile: false,
  reduced: false,

  // journey
  speed: 0, // 0–1
  journey: 0, // 0–1 scroll progress through biomes
  biomeIndex: 0,
  exteriorView: false, // look out / orbit
  clockRunning: false,
  door08Unlocked: false,
  ticketClaimed: false,
  bookOpen: false,
  mapOpen: false,
  inspectNote: null,
  conductorSpoken: false,

  fade: 1,
  transitionId: 0,
  cursor: { label: "", active: false },
  overlay: {
    title: "",
    subtitle: "",
    visible: false,
    mode: "title", // title | whisper | boarding | finale
  },

  setMobile: (mobile) => set({ mobile, reduced: mobile }),
  setCursor: (cursor) => set({ cursor: { ...get().cursor, ...cursor } }),
  clearCursor: () => set({ cursor: { label: "", active: false } }),
  setOverlay: (overlay) =>
    set({ overlay: { ...get().overlay, ...overlay } }),
  hideOverlay: () =>
    set({
      overlay: { title: "", subtitle: "", visible: false, mode: "title" },
    }),
  setPhase: (phase) => set({ phase }),
  setFade: (fade) => set({ fade }),
  setSpeed: (speed) => set({ speed: Math.max(0, Math.min(1, speed)) }),
  setJourney: (journey) => {
    const j = Math.max(0, Math.min(1, journey));
    const biomeIndex = Math.min(
      BIOMES.length - 1,
      Math.floor(j * BIOMES.length)
    );
    set({ journey: j, biomeIndex });
  },
  nudgeJourney: (delta) => {
    const next = Math.max(0, Math.min(1, get().journey + delta));
    get().setJourney(next);
    // speed follows scroll intent
    const speed = Math.min(1, Math.abs(delta) * 18 + get().speed * 0.85);
    set({ speed });
  },
  setExteriorView: (exteriorView) => set({ exteriorView }),
  setInspectNote: (inspectNote) => set({ inspectNote }),
  setBookOpen: (bookOpen) => set({ bookOpen }),
  setMapOpen: (mapOpen) => set({ mapOpen }),
  toggleSound: () => set({ soundEnabled: !get().soundEnabled }),
  enableSound: () => set({ soundEnabled: true }),

  startClock: () => {
    if (get().clockRunning) return;
    set({ clockRunning: true });
    get().nudgeJourney(0.04);
  },

  claimTicket: () =>
    set({
      ticketClaimed: true,
      door08Unlocked: true,
      conductorSpoken: true,
    }),

  goTo: (location) => {
    const prev = get().location;
    if (prev === location) return;
    if (location === "unknown" && !get().door08Unlocked) return;
    set({
      previousLocation: prev,
      location,
      transitionId: get().transitionId + 1,
      inspectNote: null,
      bookOpen: false,
      mapOpen: false,
      exteriorView: false,
    });
  },

  begin: () => {
    if (get().started) return;
    set({
      started: true,
      soundEnabled: true,
      phase: "opening",
      location: "station",
      fade: 1,
    });
  },

  enterTrain: () => {
    set({
      phase: "boarding",
      location: "cabin",
      fade: 0,
      transitionId: get().transitionId + 1,
    });
    get().setOverlay({
      visible: true,
      mode: "whisper",
      title: "THE JOURNEY BEGINS",
      subtitle: "CABIN 01 — THE CLOCK IS WAITING",
    });
    setTimeout(() => get().hideOverlay(), 3200);
  },

  beginJourney: () => {
    set({ phase: "journey", speed: 0.15 });
  },

  meetConductor: () => {
    set({
      phase: "conductor",
      location: "observation",
      transitionId: get().transitionId + 1,
    });
  },

  enterUnknown: () => {
    if (!get().door08Unlocked) return;
    set({
      phase: "unknown",
      location: "unknown",
      transitionId: get().transitionId + 1,
    });
  },

  beginFinale: () => {
    set({
      phase: "finale",
      location: "white",
      speed: 0.35,
      transitionId: get().transitionId + 1,
    });
  },

  setCredits: () => set({ phase: "credits", location: "void", fade: 1 }),
}));
