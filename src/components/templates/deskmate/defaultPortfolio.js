import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("deskmate", {
  name: "Pixel Pete", headline: "Front-end developer who likes small, fast, silly websites", tagline: "Drag me around. Everything on this desk moves.",
  avatar: "1506794778202-cad84cf45f1d", aboutPic: "1498050108023-c5249f4df085", place: "Glasgow, Scotland", open: "Free two days a week", years: 10, langs: [["English", "Native"]],
  summary: "My first computer had 16 MB of memory and I still build as if yours does too.",
  story: "I make websites that load before you finish blinking. Mostly for games, museums and people with odd ideas.\n\nIf a page needs a loading bar, I have done something wrong. Unless the loading bar is the joke.",
  points: [["Pages under 100 KB", "mdi:speedometer"], ["Works with a keyboard", "mdi:keyboard"]],
  projects: [
    ["Museum of dead buttons", "Website", "2025-04", "Every button style from 1995 to now. You can press them all.", ["1461749280684-dccba630e2f6", "1498050108023-c5249f4df085"], { role: "Design and code", githubUrl: "https://github.com", technologies: [{ name: "Svelte", icon: "logos:svelte-icon" }, { name: "TypeScript", icon: "logos:typescript-icon" }] }],
    ["Tiny synth", "Toy", "2024-08", "A synth in 9 KB. Schools use it for music class.", [], { githubUrl: "https://github.com" }],
    ["Bus or walk", "App", "2023-11", "Tells you which one gets you home first. Usually walk.", ["1558655146-9f40138edfeb"], { client: "Glasgow City", role: "Front end" }],
    ["Night shift", "Game", "2022-06", "A game about closing a video store, made in a week.", ["1517336714731-489689fd1ca8"], { role: "Everything" }],
  ],
  jobs: [["Independent developer", "Self-employed", "2020-02", "", "Small sites for museums, games and shops.", ["37 launches, one fire"]], ["Front-end lead", "Rockstar North", "2016-05", "2020-01", "Built the web tools behind the scenes."], ["Web developer", "BBC Scotland", "2014-09", "2016-04", "News pages that work on a bad train signal."]],
  skills: [["JavaScript", "Code", 96], ["CSS", "Code", 98], ["Svelte", "Code", 90], ["React", "Code", 85], ["Pixel art", "Art", 62], ["Sound", "Art", 45]],
  services: [["Small site", "One idea, one page, very fast.", "£2,400", "", "2 weeks"], ["Speed rescue", "I make your slow site quick and show you how.", "£1,100", "fixed", "4 days"]],
  quotes: [["Our page got ten times faster and somehow funnier.", "Isla Reid", "Digital lead", "Glasgow Museums", "1494790108377-be9c29b29330"], ["The kids refuse to use any other synth.", "Tom Baird", "Music teacher"]],
  school: [["BSc Computing Science", "University of Glasgow", "2010-09", "2014-06"]],
  awards: [["Best small thing", "Awwwards Tiny Prize", "2025-05"]],
  pubs: [["Ship less", "CSS-Tricks", "2024-02", "A plea for smaller pages."]],
});
