import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("matinee", {
  name: "Otto Lindqvist", headline: "Film title designer and director", tagline: "Ninety seconds to make you put the popcorn down.",
  avatar: "1506794778202-cad84cf45f1d", aboutPic: "1516035069371-29a1b244cc32", place: "Stockholm, Sweden", open: "Reading scripts for spring", years: 17, langs: [["Swedish", "Native"], ["English", "Fluent"]],
  sections: ["hero", "about", "projects", "testimonials", "experience", "skills", "credentials", "publications", "education", "services", "contact"],
  summary: "A title sequence is a handshake. Firm, short, and it tells you who you are dealing with.",
  story: "I cut everything from paper first. The scissors make better mistakes than I do.\n\nThen I film it, sixteen frames a second, on a table my grandfather built.",
  points: [["Real paper, real scissors", "mdi:content-cut"], ["Own animation stand", "mdi:movie-open"]],
  projects: [
    ["The Ninth Floor", "Feature titles", "2025-02", "An elevator, a hand, and a floor that is not on the panel.", [], { client: "Nordisk Film", role: "Director" }],
    ["Cold Harbour", "Series titles", "2024-04", "A detective who is afraid of water.", ["1503376780353-7e6692767b70"], { client: "SVT", role: "Design and animation" }],
    ["Quartet", "Feature titles", "2023-07", "Four musicians, three alibis.", ["1511671782779-c97d3d27a1d4"], { client: "Zentropa", role: "Director" }],
    ["Small hours", "Short film", "2022-01", "A city that cannot sleep, cut from one sheet of black paper.", [], { role: "Writer and director" }],
  ],
  jobs: [["Director", "Lindqvist Titles", "2015-01", "", "Titles for film and television, five a year at most.", ["41 title sequences"]], ["Senior designer", "Filmtecknarna", "2010-02", "2014-12", "Animation and commercials."], ["Projectionist", "Zita Cinema", "2007-06", "2010-01", "Watched everything twice."]],
  skills: [["Paper cutting", "Hand", 99], ["Timing", "Film", 95], ["Lettering", "Hand", 88], ["Animation", "Film", 84], ["Directing", "Set", 72], ["Coffee", "Set", 58]],
  services: [["Main titles", "Script to finished sequence.", "€18,000", "from", "8 weeks"], ["Poster", "Cut by hand, one idea.", "€3,500", "", "3 weeks"], ["Talk", "Forty minutes, scissors included.", "€900"]],
  quotes: [["People clapped before the film had started.", "Maja Holm", "Director", "The Ninth Floor", "1531746020798-e6953c6e8e04"], ["He cut the budget and the paper. Both were better for it.", "Jens Falk", "Producer", "Nordisk Film"]],
  school: [["BA Animation", "Konstfack", "2004-09", "2007-06"]], awards: [["Best title design", "SXSW Film Design Awards", "2025-03"]],
  pubs: [["Ninety seconds", "Sight and Sound", "2024-01", "On beginnings."]],
});
