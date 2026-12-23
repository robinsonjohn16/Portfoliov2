import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("risograph", {
  name: "Juno Park", headline: "Poster and zine maker", tagline: "Three inks, cheap paper, no undo.",
  avatar: "1438761681033-6461ffad8d80", place: "Seoul, South Korea", open: "Printing again from May", years: 8, langs: [["Korean", "Native"], ["English", "Fluent"]],
  summary: "I like prints that show how they were made. A little slip between two colours is where the fun is.",
  story: "I run a two-drum printer from a garage in Mapo. It is loud, it smells of soy ink and it never prints the same sheet twice.\n\nI make posters for bands, books for small museums, and zines for anyone who asks nicely.",
  points: [["Soy inks only", "mdi:leaf"], ["Runs from 50 to 2,000", "mdi:layers"]],
  projects: [
    ["Loud hands", "Tour poster", "2025-03", "Eleven city posters for one tour. Same three screens, new order each night.", ["1493225457124-a3eb161ffa5f"], { client: "Say Sue Me", role: "Design and print" }],
    ["Blue hour", "Book", "2024-06", "Forty pages of the Han river before sunrise.", ["1493246507139-91e8fad9978e", "1470071459604-3b5ec3a7fe05"], { role: "Author" }],
    ["Still life, moving", "Exhibition", "2023-10", "Old flowers printed in new inks for a museum shop.", ["1579783902614-a3fb3927b6a5"], { client: "MMCA", role: "Print" }],
    ["Mic check", "Series", "2022-08", "Portraits of singers at sound check, one per week for a year.", ["1511671782779-c97d3d27a1d4"], { role: "Design and print" }],
  ],
  jobs: [["Founder", "Garage Press", "2019-01", "", "Print studio, workshop and small shop.", ["Printed 214 zines by first-time makers"]], ["Designer", "Studio fnt", "2016-03", "2018-12", "Posters and identity for culture clients."]],
  skills: [["Colour splits", "Print", 96], ["Poster design", "Design", 92], ["Lettering", "Design", 78], ["Binding", "Print", 70], ["Teaching", "People", 82], ["Photography", "Design", 60], ["Machine repair", "Print", 74]],
  services: [["Poster run", "Design and 200 prints in two or three inks.", "₩900,000", "", "2 weeks"], ["Zine run", "You bring pages. I fold, print and staple.", "₩450,000", "from", "10 days"], ["Workshop", "One day, eight people, everyone leaves with a print.", "₩120,000", "per person", "1 day"]],
  quotes: [["People steal our posters off the wall. That never happened before.", "Byungkyu Kim", "Guitar", "Say Sue Me"], ["Our best selling thing in the shop, three years running.", "Hana Seo", "Shop manager", "MMCA", "1531746020798-e6953c6e8e04"]],
  school: [["BFA Visual Design", "Hongik University", "2012-03", "2016-02"]],
  awards: [["Typojanchi selection", "Typojanchi Biennale", "2023-09"]],
  pubs: [["Blue hour", "Garage Press", "2024-06", "Forty pages, two inks, edition of 300."]],
});
