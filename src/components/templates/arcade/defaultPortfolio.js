import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("arcade", {
  name: "Kai Mendez", headline: "Game designer and level builder", tagline: "Use the arrow keys. Go on, you know you want to.",
  avatar: "1506794778202-cad84cf45f1d", place: "Austin, Texas", open: "Looking for a co-op partner", years: 9, langs: [["English", "Native"], ["Spanish", "Fluent"]],
  sections: ["hero", "about", "skills", "projects", "experience", "services", "testimonials", "education", "credentials", "publications", "contact"],
  summary: "A good level teaches you something without saying a word. A great one makes you laugh when you fail.",
  story: "I made my first game at eleven, on my cousin's calculator, during maths.\n\nI now design levels for small studios and run a game jam in my garage. Snacks are provided. Sleep is not.",
  points: [["Tests with real kids", "mdi:controller"], ["Prototype in a day", "mdi:flash"]],
  projects: [
    ["Moss and Bolt", "Platformer", "2025-05", "A robot and a frog share one jump button. 210,000 players so far.", [], { client: "Tiny Crab", role: "Lead designer" }],
    ["Last bus home", "Puzzle", "2024-02", "Get everyone home before the driver's shift ends.", [], { role: "Solo project" }],
    ["Night signal", "Adventure", "2022-10", "A radio, a lighthouse and somebody who will not stop calling.", [], { client: "Saltbox", role: "Level design" }],
  ],
  jobs: [["Lead level designer", "Tiny Crab", "2021-03", "", "Runs a team of four and one very old arcade machine.", ["Shipped two games on time"]], ["Level designer", "Saltbox Games", "2018-01", "2021-02", "Built the lighthouse, twice."], ["Game tester", "Retro Studios", "2016-06", "2017-12", "Found 1,204 bugs. Kept a list."]],
  skills: [["Level design", "Design", 98], ["Prototyping", "Code", 90], ["Unity", "Code", 84], ["Pixel art", "Art", 72], ["Story", "Design", 65], ["Playtesting", "People", 94]],
  services: [["One level", "Paper sketch, playable draft and final build.", "$1,200", "", "2 weeks"], ["Playtest day", "I bring ten players and a notebook.", "$900", "per day"], ["Rescue mission", "Your game is not fun yet. Let us find out why.", "$3,500", "fixed", "3 weeks"]],
  quotes: [["My daughter failed level six forty times and asked for more.", "Dana Whitt", "Producer", "Tiny Crab", "1494790108377-be9c29b29330"], ["He cut half the game. It got twice as good.", "Sam Ortiz", "Founder", "Saltbox"]],
  school: [["BSc Game Design", "University of Texas", "2012-08", "2016-05"]], awards: [["Best platformer", "Indie Game Awards", "2025-09"]],
  pubs: [["Let them fall", "Game Developer", "2024-04", "Why failing should be funny."]],
});
