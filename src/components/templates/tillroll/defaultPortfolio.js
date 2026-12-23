import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("tillroll", {
  name: "Joon Park", headline: "Copywriter for shops, menus and small print", tagline: "Fewer words. More coffee sold.",
  avatar: "1506794778202-cad84cf45f1d", place: "Seoul, South Korea", open: "Two slots open in March", years: 8, langs: [["Korean", "Native"], ["English", "Fluent"]],
  sections: ["hero", "projects", "about", "skills", "services", "experience", "testimonials", "education", "credentials", "publications", "contact"],
  summary: "I write the words people read while they are waiting in line.",
  story: "I worked nights in a corner shop and rewrote the signs because I was bored. Sales of soup went up.\n\nI have been fixing small words ever since.",
  points: [["Every line read out loud", "mdi:bullhorn"], ["No word over three syllables", "mdi:format-text"]],
  projects: [
    ["Soup that talks", "Packaging", "2025-05", "Twelve cans, twelve jokes, one very happy supermarket.", ["1540189549336-e6e99c3679fe"], { client: "Ottogi", role: "Copy" }],
    ["Night menu", "Restaurant", "2024-09", "A menu short enough to read by candlelight.", ["1414235077428-338989a2e8c0"], { client: "Mingles", role: "Copy and naming" }],
    ["Lost and found", "Campaign", "2023-11", "Posters written by umbrellas looking for their owners.", [], { client: "Seoul Metro", role: "Copy" }],
    ["Slow lens", "Shop", "2022-06", "Product pages for a camera shop that hates jargon.", ["1452587925148-ce544e77e70d"], { client: "Filmlog", role: "Copy" }],
  ],
  jobs: [["Copywriter", "Self-employed", "2020-02", "", "Shops, menus, tickets and packets.", ["Soup sales up by a third"]], ["Junior writer", "Cheil", "2017-03", "2020-01", "Phones, mostly."]],
  skills: [["Short copy", "Words", 98], ["Naming", "Words", 90], ["Menus", "Food", 94], ["Packaging", "Shelf", 82], ["Research", "Desk", 68]],
  services: [["One good line", "Ten tries, you keep the best.", "₩400,000", "", "3 days"], ["Full menu", "Every dish, every note, both sides.", "₩1,800,000", "", "2 weeks"], ["Shop walk", "I read your signs and tell you which to bin.", "₩250,000", "a visit"]],
  quotes: [["Customers photograph the soup. The soup!", "Hana Lim", "Brand manager", "Ottogi", "1534528741775-53994a69daeb"], ["Four thousand umbrellas went home.", "Mr Choi", "Seoul Metro"]],
  school: [["BA Korean Literature", "Yonsei University", "2013-03", "2017-02"]], awards: [["Silver in copywriting", "Spikes Asia", "2024-03"]],
  pubs: [["Read this in a queue", "Magazine B", "2023-10", "Notes on small print."]],
});
