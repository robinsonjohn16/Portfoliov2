import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("blueprint", {
  name: "Mira Okafor", headline: "Architect of small, sensible houses", tagline: "If you can clean it in an hour, I drew it right.",
  avatar: "1531746020798-e6953c6e8e04", aboutPic: "1487958449943-2429e8be8625", place: "Lagos and Rotterdam", open: "Starting two houses this year", years: 16, langs: [["English", "Native"], ["Igbo", "Native"], ["Dutch", "Good"]],
  sections: ["hero", "projects", "skills", "about", "experience", "testimonials", "services", "education", "credentials", "publications", "contact"],
  summary: "A good house is a short list of right decisions.",
  story: "I grew up in a house where every door hit another door. That is why I became an architect.\n\nI draw by hand first, then on screen, then again by hand. Builders like my drawings because they answer the question before it is asked.",
  points: [["Drawn by hand first", "mdi:pencil-ruler"], ["On site every week", "mdi:hard-hat"]],
  projects: [
    ["House for two sisters", "House", "2025-04", "Two front doors, one kitchen, no arguments so far.", [], { client: "Private", role: "Architect" }],
    ["Tower rooms", "Housing", "2024-01", "Sixty flats with a window on two sides each.", ["1486406146926-c627a92ad1ab"], { client: "Havensteder", role: "Lead architect" }],
    ["White stair", "Library", "2022-10", "A public stair that people sit on more than walk on.", ["1511818966892-d7d671e672a2"], { client: "City of Rotterdam", role: "Project architect" }],
  ],
  jobs: [["Principal", "Okafor Studio", "2018-02", "", "A studio of five and a very large table.", ["Twenty-three houses built"]], ["Project architect", "MVRDV", "2012-03", "2018-01", "Housing and one famous market hall."], ["Architect", "Adjaye Associates", "2009-09", "2012-02", "Models, models, models."]],
  skills: [["Listening", "Client", 88], ["Hand drawing", "Studio", 97], ["Timber", "Structure", 78], ["Small plans", "Studio", 99], ["Site work", "Building", 84], ["Concrete", "Structure", 90]],
  services: [["First sketch", "One visit, three ideas on paper.", "€950", "", "2 weeks"], ["Full design", "From sketch to permit.", "9%", "of build cost", "6 to 9 months"], ["Second opinion", "I read your plans and tell you the truth.", "€400"]],
  quotes: [["Nobody has asked where the light switch is. Not once.", "Ada Nwosu", "Home owner", "", "1534528741775-53994a69daeb"], ["Her drawings are so clear that my team stopped calling her. She was a little sad.", "Piet de Boer", "Builder"]],
  school: [["MSc Architecture", "TU Delft", "2006-09", "2009-07"]], awards: [["House of the year", "Dezeen Awards", "2025-11"]],
  pubs: [["Doors that meet", "Architectural Review", "2023-03", "A short essay on hallways."]],
});
