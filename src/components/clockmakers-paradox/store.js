"use client";

import { create } from "zustand";

export const MOMENTS = [
  { time: 6, label: "THE DAWN ROOM", mode: "dawn" },
  { time: 12, label: "THE OBSERVATORY", mode: "observatory" },
  { time: 18, label: "THE GALLERY", mode: "gallery" },
  { time: 0, label: "THE FORBIDDEN FLOOR", mode: "forbidden" },
  { time: 3.55, label: "THE PARADOX", mode: "paradox" },
];

export const useClockStore = create((set, get) => ({
  phase: "opening",
  time: 0,
  timeDirection: 1,
  frozen: false,
  sound: false,
  mobile: false,
  cursor: "",
  activeMoment: null,
  reveal: 0,
  setPhase: (phase) => set({ phase }),
  setTime: (time) => {
    const normalized = ((time % 24) + 24) % 24;
    const activeMoment =
      MOMENTS.find((moment) => {
        const distance = Math.abs(moment.time - normalized);
        return Math.min(distance, 24 - distance) < 0.22;
      }) ?? null;
    set({ time: normalized, activeMoment });
  },
  setDirection: (timeDirection) => set({ timeDirection }),
  toggleFrozen: () => set({ frozen: !get().frozen }),
  toggleSound: () => set({ sound: !get().sound }),
  setMobile: (mobile) => set({ mobile }),
  setCursor: (cursor) => set({ cursor }),
  setReveal: (reveal) => set({ reveal }),
}));
