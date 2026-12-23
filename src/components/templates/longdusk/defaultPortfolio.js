import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("longdusk", {
  name: "Ayla Demir", headline: "Documentary filmmaker and patient person", tagline: "I wait for the light. Then I press the button.",
  avatar: "1601412436009-d964bd02edbc", place: "Izmir, Turkey", open: "Developing a new film for 2027", years: 12, langs: [["Turkish", "Native"], ["English", "Fluent"], ["Greek", "Good"]],
  sections: ["hero", "about", "projects", "skills", "experience", "testimonials", "services", "credentials", "education", "publications", "contact"],
  summary: "I make films about people who stay in one place long enough to understand it.",
  story: "My first film was about a lighthouse keeper. We spoke eleven words in nine days, and it won a prize.\n\nI work with a crew of three. We carry everything ourselves, eat what we are given and leave when the story does.",
  points: [["Crew of three", "mdi:account-group"], ["Shoots in natural light", "mdi:weather-sunset"]],
  projects: [
    ["The Last Shepherd", "Feature film", "2025-02", "One winter with a man, his dog and four hundred opinions.", [], { client: "Arte", role: "Director" }],
    ["Still Water", "Short film", "2023-09", "A ferry that crosses the same lake forty times a day.", [], { client: "TRT", role: "Director and camera" }],
    ["Salt Road", "Series", "2021-11", "Five villages, one very old road.", ["1500530855697-b586d89ba3ee"], { client: "BBC Storyville", role: "Director" }],
  ],
  jobs: [["Director", "Uzun Films", "2017-03", "", "Documentaries for cinema and television.", ["Shown at thirty-four festivals"]], ["Camera operator", "Freelance", "2013-05", "2017-02", "News, nature and one football final."]],
  skills: [["Waiting", "Field", 100], ["Camera", "Field", 92], ["Interviews", "People", 88], ["Editing", "Desk", 71], ["Sound", "Field", 58], ["Drone", "Air", 36]],
  services: [["Short film", "Ten minutes about your place and people.", "€14,000", "from", "10 weeks"], ["Camera and eyes", "Me and my camera, on your film.", "€650", "per day"], ["Film talk", "One film, forty minutes, honest answers.", "€500"]],
  quotes: [["Nobody in the cinema looked at a phone. I checked.", "Lars Nyberg", "Programmer", "IDFA"], ["She arrived as a filmmaker and left as a neighbour.", "Hasan", "Shepherd"]],
  school: [["MA Documentary Film", "Goldsmiths", "2011-09", "2013-01"]], awards: [["Best feature", "IDFA", "2025-11"]],
  pubs: [["Eleven words", "Sight and Sound", "2024-03", "On filming quiet people."]],
});
