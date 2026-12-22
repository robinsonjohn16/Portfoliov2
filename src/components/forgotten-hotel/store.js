import { create } from "zustand";

export const LOCATIONS = {
  void: "void",
  elevator: "elevator",
  lobby: "lobby",
  reception: "reception",
  keys: "keys",
  room101: "room101",
  room204: "room204",
  room307: "room307",
  room407: "room407",
  room512: "room512",
  ballroom: "ballroom",
  dining: "dining",
  kitchen: "kitchen",
  pool: "pool",
  rooftop: "rooftop",
  hallway: "hallway",
  mirror: "mirror",
  library: "library",
  basement: "basement",
  penthouse: "penthouse",
  reserve: "reserve",
  finale: "finale",
};

export const KEYS = [
  { id: "room101", label: "ROOM 101", subtitle: "Classic" },
  { id: "room204", label: "ROOM 204", subtitle: "Modern" },
  { id: "room307", label: "ROOM 307", subtitle: "Art Deco" },
  { id: "room407", label: "ROOM 407", subtitle: "Mystery" },
  { id: "room512", label: "ROOM 512", subtitle: "Futuristic" },
  { id: "rooftop", label: "THE ROOFTOP", subtitle: "Sky" },
  { id: "ballroom", label: "THE BALLROOM", subtitle: "Echoes" },
  { id: "basement", label: "THE BASEMENT", subtitle: "Archive" },
  { id: "penthouse", label: "THE PENTHOUSE", subtitle: "Above" },
  { id: "dining", label: "DINING ROOM", subtitle: "Silver" },
  { id: "pool", label: "THE POOL", subtitle: "Depth" },
  { id: "library", label: "LIBRARY", subtitle: "Memory" },
  { id: "hallway", label: "HALLWAYS", subtitle: "Endless" },
  { id: "mirror", label: "MIRROR ROOM", subtitle: "Delay" },
];

export const ERAS = [1920, 1950, 1980, 2026, 2090];

export const WEATHERS = ["clear", "fog", "rain", "snow", "storm"];

export const useHotelStore = create((set, get) => ({
  phase: "boot", // boot | opening | explore | transitioning | finale | credits
  location: LOCATIONS.void,
  previousLocation: null,
  ownedKey: null,
  unlocked: new Set(),
  eraIndex: 3,
  weather: "clear",
  architectural: false,
  underwater: false,
  ballroomParty: false,
  roomFrozen: false,
  roomEraShifted: false,
  soundEnabled: false,
  mobile: false,
  cursor: { label: "", x: 0, y: 0, active: false },
  overlay: {
    title: "",
    subtitle: "",
    visible: false,
    mode: "title", // title | whisper | finale
  },
  historyNote: null,
  reservationOpen: false,
  elevatorDoors: 0, // 0 closed … 1 open
  lobbyVariant: 0, // 0 first reveal, 1 transformed
  clockStopped: false,
  transitionId: 0,

  setMobile: (mobile) => set({ mobile }),
  setCursor: (cursor) => set({ cursor: { ...get().cursor, ...cursor } }),
  clearCursor: () =>
    set({ cursor: { label: "", x: 0, y: 0, active: false } }),
  setOverlay: (overlay) =>
    set({ overlay: { ...get().overlay, ...overlay } }),
  hideOverlay: () =>
    set({
      overlay: { title: "", subtitle: "", visible: false, mode: "title" },
    }),
  setPhase: (phase) => set({ phase }),
  setElevatorDoors: (elevatorDoors) => set({ elevatorDoors }),
  setLobbyVariant: (lobbyVariant) => set({ lobbyVariant }),
  setWeather: (weather) => set({ weather }),
  setEraIndex: (eraIndex) => set({ eraIndex }),
  cycleEra: (dir = 1) => {
    const next = (get().eraIndex + dir + ERAS.length) % ERAS.length;
    set({ eraIndex: next });
  },
  toggleArchitectural: () =>
    set({ architectural: !get().architectural }),
  setUnderwater: (underwater) => set({ underwater }),
  setBallroomParty: (ballroomParty) => set({ ballroomParty }),
  setRoomFrozen: (roomFrozen) => set({ roomFrozen }),
  setRoomEraShifted: (roomEraShifted) => set({ roomEraShifted }),
  toggleSound: () => set({ soundEnabled: !get().soundEnabled }),
  setHistoryNote: (historyNote) => set({ historyNote }),
  setReservationOpen: (reservationOpen) => set({ reservationOpen }),
  setClockStopped: (clockStopped) => set({ clockStopped }),
  claimKey: (id) => {
    const unlocked = new Set(get().unlocked);
    unlocked.add(id);
    set({ ownedKey: id, unlocked });
  },
  goTo: (location) => {
    const prev = get().location;
    if (prev === location) return;
    set({
      previousLocation: prev,
      location,
      phase: "explore",
      transitionId: get().transitionId + 1,
      underwater: location === "pool" ? get().underwater : false,
      ballroomParty: false,
      roomFrozen: false,
      architectural: false,
      historyNote: null,
    });
  },
  beginFinale: () =>
    set({
      phase: "finale",
      location: LOCATIONS.finale,
      clockStopped: true,
      transitionId: get().transitionId + 1,
    }),
}));
