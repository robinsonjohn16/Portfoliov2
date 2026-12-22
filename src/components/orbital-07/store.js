"use client";

import { create } from "zustand";

export const CHAPTERS = [
  "boot",
  "intro",
  "corridor",
  "map",
  "command",
  "planet",
  "zerog",
  "lab",
  "engine",
  "archive",
  "hangar",
  "flight",
  "asteroids",
  "nebula",
  "signal",
  "final",
  "ending",
];

export const DESTINATIONS = [
  { id: "command", label: "COMMAND", deck: "DECK 01" },
  { id: "lab", label: "LAB", deck: "DECK 02" },
  { id: "engine", label: "ENGINE", deck: "DECK 03" },
  { id: "archive", label: "ARCHIVE", deck: "OBSERVATION" },
  { id: "hangar", label: "HANGAR", deck: "HANGAR" },
  { id: "zerog", label: "SECTION 7", deck: "DAMAGED" },
];

export const CREW_LOGS = [
  { id: "001", text: "We entered orbit three years ago." },
  { id: "027", text: "Something changed in the signal." },
  { id: "041", text: "Nobody remembers sending the transmission." },
  { id: "088", text: "The AI keeps saying welcome back." },
  { id: "112", text: "Gravity failed in Section 7. We sealed it." },
];

export const useOrbitalStore = create((set, get) => ({
  chapter: "boot",
  started: false,
  audioEnabled: false,
  reduced: false,
  hoverLabel: null,
  mapOpen: false,
  panelOpen: false,
  hologramActive: false,
  shipActive: false,
  logOpen: null,
  progress: 0,
  fade: 1,
  titleVisible: false,
  mobile: false,

  setChapter: (chapter) => set({ chapter, progress: 0 }),
  setProgress: (progress) => set({ progress }),
  setHoverLabel: (hoverLabel) => set({ hoverLabel }),
  setFade: (fade) => set({ fade }),
  setTitleVisible: (titleVisible) => set({ titleVisible }),
  setMapOpen: (mapOpen) => set({ mapOpen }),
  setPanelOpen: (panelOpen) => set({ panelOpen }),
  setHologramActive: (hologramActive) => set({ hologramActive }),
  setShipActive: (shipActive) => set({ shipActive }),
  setLogOpen: (logOpen) => set({ logOpen }),
  setMobile: (mobile) => set({ mobile, reduced: mobile }),
  enableAudio: () => set({ audioEnabled: true }),

  begin: () => {
    if (get().started) return;
    set({ started: true, audioEnabled: true, fade: 1, chapter: "intro" });
  },

  advance: () => {
    const { chapter } = get();
    const i = CHAPTERS.indexOf(chapter);
    if (i < 0 || i >= CHAPTERS.length - 1) return;
    set({ chapter: CHAPTERS[i + 1], progress: 0, mapOpen: false, panelOpen: false });
  },

  goTo: (chapter) => {
    if (!CHAPTERS.includes(chapter)) return;
    set({ chapter, progress: 0, mapOpen: false, panelOpen: false });
  },
}));
