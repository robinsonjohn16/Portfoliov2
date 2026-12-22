"use client";

import { create } from "zustand";

export const PHASES = [
  "boot",
  "door",
  "atrium",
  "explore",
  "exhibit",
  "timeline",
  "archive00",
  "collapse",
  "reveal",
  "ending",
];

export const EXHIBITS = [
  {
    id: "memory-engine",
    code: "001",
    name: "THE MEMORY ENGINE",
    year: "1897",
    timeline: "EARTH-7",
    cursor: "ACTIVATE",
    level: 0,
    position: [0, 0, 0],
    focus: [0, 2.2, 0],
    camera: [6.5, 3.2, 9],
    accent: "#c4893a",
  },
  {
    id: "dream-recorder",
    code: "002",
    name: "DREAM RECORDER",
    year: "1928",
    timeline: "EARTH-13",
    cursor: "ACTIVATE",
    level: 1,
    position: [-14, 8, -6],
    focus: [-14, 9.5, -6],
    camera: [-8, 10.5, 2],
    accent: "#2a4a8a",
  },
  {
    id: "teleporter",
    code: "003",
    name: "THE HOUSEHOLD TELEPORTER",
    year: "1954",
    timeline: "EARTH-22",
    cursor: "OPERATE",
    level: 3,
    position: [16, 24, 4],
    focus: [16, 25.2, 4],
    camera: [22, 26.5, 12],
    accent: "#8a9aaa",
  },
  {
    id: "analog-ai",
    code: "004",
    name: "THE ANALOG AI",
    year: "1976",
    timeline: "EARTH-31",
    cursor: "OPERATE",
    level: 2,
    position: [-18, 16, 10],
    focus: [-18, 17.8, 10],
    camera: [-10, 19, 18],
    accent: "#d0d6de",
  },
  {
    id: "weather",
    code: "005",
    name: "THE WEATHER MACHINE",
    year: "1989",
    timeline: "EARTH-44",
    cursor: "ACTIVATE",
    level: 1,
    position: [18, 8, -12],
    focus: [18, 10, -12],
    camera: [26, 12, -4],
    accent: "#e8f0ff",
  },
  {
    id: "memory-market",
    code: "006",
    name: "THE MEMORY MARKET",
    year: "2037",
    timeline: "EARTH-88",
    cursor: "INSPECT",
    level: 4,
    position: [0, 32, -16],
    focus: [0, 33.5, -16],
    camera: [8, 35, -6],
    accent: "#6ec8ff",
  },
  {
    id: "replacement",
    code: "007",
    name: "THE HUMAN REPLACEMENT",
    year: "2084",
    timeline: "EARTH-101",
    cursor: "INSPECT",
    level: 4,
    position: [-10, 32, 14],
    focus: [-10, 33.6, 14],
    camera: [-4, 34.5, 20],
    accent: "#b8aea0",
  },
  {
    id: "photograph",
    code: "008",
    name: "THE LAST PHOTOGRAPH",
    year: "UNKNOWN",
    timeline: "UNKNOWN",
    cursor: "INSPECT",
    level: 5,
    position: [12, 40, 0],
    focus: [12, 41.2, 0],
    camera: [16, 42, 6],
    accent: "#f2ebe0",
  },
];

export const LEVELS = [
  { id: 0, name: "GROUND", label: "Lost inventions" },
  { id: 1, name: "LEVEL 1", label: "Machines" },
  { id: 2, name: "LEVEL 2", label: "Artificial intelligence" },
  { id: 3, name: "LEVEL 3", label: "Transportation" },
  { id: 4, name: "LEVEL 4", label: "Human augmentation" },
  { id: 5, name: "LEVEL 5", label: "Unknown technologies" },
  { id: -1, name: "BASEMENT", label: "Restricted archive" },
];

export const CLUE_IDS = [
  "memory-engine",
  "dream-recorder",
  "teleporter",
  "analog-ai",
  "weather",
  "memory-market",
  "replacement",
  "photograph",
];

export const useMuseumStore = create((set, get) => ({
  phase: "boot",
  started: false,
  audioEnabled: false,
  mobile: false,
  reduced: false,
  fade: 1,
  titleVisible: false,
  archiveStatusVisible: false,
  hoverCursor: null,
  activeExhibit: null,
  exhibitMode: null, // null | rotate | inspect | open | activate
  activated: {},
  clues: {},
  elevatorUnlocked: false,
  aiMessage: null,
  endingLine: 0,
  cameraTarget: null,
  orbiting: false,
  timelineYear: 1950,
  teleporterSide: "a",
  collapseProgress: 0,
  museumCount: 1,
  tickVolume: 0.35,
  doorOpen: 0,

  setDoorOpen: (doorOpen) => set({ doorOpen }),
  setPhase: (phase) => set({ phase }),
  setFade: (fade) => set({ fade }),
  setTitleVisible: (titleVisible) => set({ titleVisible }),
  setArchiveStatusVisible: (archiveStatusVisible) =>
    set({ archiveStatusVisible }),
  setHoverCursor: (hoverCursor) => set({ hoverCursor }),
  setActiveExhibit: (activeExhibit) => set({ activeExhibit }),
  setExhibitMode: (exhibitMode) => set({ exhibitMode }),
  setAiMessage: (aiMessage) => set({ aiMessage }),
  setEndingLine: (endingLine) => set({ endingLine }),
  setCameraTarget: (cameraTarget) => set({ cameraTarget }),
  setOrbiting: (orbiting) => set({ orbiting }),
  setTimelineYear: (timelineYear) => set({ timelineYear }),
  setTeleporterSide: (teleporterSide) => set({ teleporterSide }),
  setCollapseProgress: (collapseProgress) => set({ collapseProgress }),
  setMuseumCount: (museumCount) => set({ museumCount }),
  setTickVolume: (tickVolume) => set({ tickVolume }),
  setMobile: (mobile) => set({ mobile, reduced: mobile }),

  begin: () => {
    if (get().started) return;
    set({
      started: true,
      audioEnabled: true,
      phase: "boot",
      fade: 1,
    });
  },

  activateExhibit: (id) => {
    const activated = { ...get().activated, [id]: true };
    const clues = { ...get().clues, [id]: true };
    const unlocked = CLUE_IDS.every((c) => clues[c]);
    set({
      activated,
      clues,
      elevatorUnlocked: unlocked || get().elevatorUnlocked,
      exhibitMode: "activate",
    });
  },

  collectClue: (id) => {
    const clues = { ...get().clues, [id]: true };
    const unlocked = CLUE_IDS.every((c) => clues[c]);
    set({ clues, elevatorUnlocked: unlocked || get().elevatorUnlocked });
  },

  goToExhibit: (id) => {
    const exhibit = EXHIBITS.find((e) => e.id === id);
    if (!exhibit) return;
    set({
      phase: "exhibit",
      activeExhibit: id,
      cameraTarget: {
        position: exhibit.camera,
        lookAt: exhibit.focus,
      },
      hoverCursor: null,
    });
  },

  enterTimeline: () =>
    set({
      phase: "timeline",
      activeExhibit: null,
      cameraTarget: {
        position: [0, 20, 28],
        lookAt: [0, 16, 0],
      },
    }),

  enterArchive: () => {
    if (!get().elevatorUnlocked) return;
    set({
      phase: "archive00",
      activeExhibit: null,
      aiMessage: null,
      cameraTarget: {
        position: [0, -18, 14],
        lookAt: [0, -22, 0],
      },
    });
  },

  startCollapse: () =>
    set({
      phase: "collapse",
      aiMessage: null,
      collapseProgress: 0,
    }),

  startReveal: () => set({ phase: "reveal", museumCount: 1 }),

  startEnding: () => set({ phase: "ending", endingLine: 0, fade: 1 }),

  loop: () =>
    set({
      phase: "boot",
      started: true,
      audioEnabled: true,
      fade: 1,
      titleVisible: false,
      archiveStatusVisible: false,
      hoverCursor: null,
      activeExhibit: null,
      exhibitMode: null,
      activated: {},
      clues: {},
      elevatorUnlocked: false,
      aiMessage: null,
      endingLine: 0,
      cameraTarget: null,
      orbiting: false,
      timelineYear: 1950,
      teleporterSide: "a",
      collapseProgress: 0,
      museumCount: 1,
      tickVolume: 0.35,
      doorOpen: 0,
    }),
}));
