import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("chronograph", {
  name: "Anton Vogel", headline: "Watchmaker and mechanical designer", tagline: "The watch on this page is right. Check yours.",
  avatar: "1504257432389-52343af06ae3", aboutPic: "1522312346375-d1a52e2b99b3", place: "Le Locle, Switzerland", open: "Next delivery: spring 2028", years: 26, langs: [["German", "Native"], ["French", "Fluent"], ["English", "Good"]],
  sections: ["hero", "about", "projects", "skills", "experience", "testimonials", "services", "education", "credentials", "publications", "contact"],
  summary: "I make six watches a year. The seventh would be worse.",
  story: "At nine I took my father's alarm clock apart. At ten I put it back together. He was late for a year.\n\nI cut my own wheels, finish them with wood and paste, and sign nothing I would not wear.",
  points: [["Made by one pair of hands", "mdi:hand-back-right-outline"], ["Repaired for life", "mdi:wrench-clock"]],
  projects: [
    ["The Quiet One", "Wristwatch", "2025-01", "A watch with no tick. It took four years.", ["1524592094714-0f0654e20314"], { client: "Private", role: "Design and making" }],
    ["Alpine hour", "Table clock", "2023-08", "A clock that chimes when the last cable car leaves.", [], { client: "Hotel Bellevue", role: "Design and making" }],
    ["Field No. 3", "Wristwatch", "2021-05", "For a doctor who needed to read it in the dark.", ["1533139502658-0198f920d8e8"], { client: "Private", role: "Design and making" }],
  ],
  jobs: [["Independent watchmaker", "Atelier Vogel", "2011-03", "", "One bench, one window, no hurry.", ["Sixty-eight watches delivered"]], ["Movement designer", "Zenith", "2003-02", "2011-02", "Chronographs and one patent."], ["Watchmaker", "Omega", "1999-08", "2003-01", "Service bench, forty watches a week."]],
  skills: [["Finishing", "Bench", 98], ["Design", "Desk", 86], ["Wheel cutting", "Bench", 93], ["Repair", "Bench", 79], ["Engraving", "Hand", 58], ["Patience", "Life", 100]],
  services: [["A watch", "Yours, from the first drawing.", "CHF 48,000", "from", "2 years"], ["Restoration", "Old watches, honest work.", "CHF 900", "from", "3 months"], ["A day at the bench", "Take a movement apart. Put it back.", "CHF 650"]],
  quotes: [["I waited three years. I would have waited five.", "Claire Morel", "Collector", ""], ["Guests come down from their rooms to hear it chime.", "Urs Meier", "Manager", "Hotel Bellevue"]],
  school: [["Watchmaking", "École d'Horlogerie, Le Locle", "1995-08", "1999-07"]], awards: [["Prize for independent makers", "GPHG", "2025-11"]],
  pubs: [["The seventh watch", "Hodinkee", "2024-02", "On stopping in time."]],
});
