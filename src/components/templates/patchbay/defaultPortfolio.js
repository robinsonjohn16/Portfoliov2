import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("patchbay", {
  name: "Theo Brandt", headline: "Music producer and sound designer", tagline: "Press a key. It works.",
  avatar: "1500648767791-00dcc994a43e", aboutPic: "1493225457124-a3eb161ffa5f", place: "Berlin", open: "Studio free on Thursdays", years: 11, langs: [["German", "Native"], ["English", "Fluent"]],
  sections: ["hero", "skills", "projects", "experience", "about", "testimonials", "services", "credentials", "education", "publications", "contact"],
  summary: "I make sounds you notice only when they stop.",
  story: "I started with a broken radio and a sampler from a flea market. Both still work, more or less.\n\nNow I score games, produce records and once designed the beep of a dishwasher. People love that beep.",
  points: [["Analogue studio in Neukölln", "mdi:tune-vertical"], ["Mixes in stereo and surround", "mdi:surround-sound"]],
  projects: [
    ["Low Orbit", "Album", "2025-03", "Eight tracks recorded in four nights, one take each.", ["1514320291840-2e0a9bf2a9ae"], { client: "Ostgut", role: "Producer" }],
    ["The polite dishwasher", "Product sound", "2024-08", "Three notes that say your plates are ready.", [], { client: "Miele", role: "Sound designer" }],
    ["Salt and Signal", "Game score", "2023-05", "Music that listens to how you play.", [], { client: "Saltbox", role: "Composer" }],
    ["Rooftop session", "Live", "2022-07", "Two thousand people, one power socket.", ["1511671782779-c97d3d27a1d4"], { role: "Live set" }],
  ],
  jobs: [["Producer", "Studio Brandt", "2018-04", "", "Records, games and very small sounds.", ["Thirty-one releases"]], ["Sound designer", "Native Instruments", "2015-01", "2018-03", "Made presets you have definitely heard."], ["Studio assistant", "Hansa", "2013-06", "2014-12", "Coiled cables. Learned everything."]],
  skills: [["Synthesis", "Sound", 97], ["Mixing", "Studio", 91], ["Scoring", "Music", 84], ["Recording", "Studio", 88], ["Field sound", "Outside", 72], ["Live sets", "Stage", 63]],
  services: [["Mix a track", "Two rounds of notes included.", "€380", "per track", "5 days"], ["Sound for a product", "Every beep, click and hello.", "€4,000", "from", "4 weeks"], ["Studio day", "Me, you and forty synthesizers.", "€600", "per day"]],
  quotes: [["Our players hum the menu music at work.", "Dana Whitt", "Producer", "Saltbox", "1494790108377-be9c29b29330"], ["He made a dishwasher charming.", "Karl Reuter", "Product lead", "Miele"]],
  school: [["Sound engineering", "SAE Berlin", "2011-09", "2013-06"]], awards: [["Best audio", "German Game Awards", "2024-04"]],
  pubs: [["The polite beep", "Sound on Sound", "2024-11", "Designing sounds for kitchens."]],
});
