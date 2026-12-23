import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("poleposition", {
  name: "Nico Farina", headline: "Car designer and livery painter", tagline: "If it looks slow, start again.",
  avatar: "1507003211169-0a1dd7228f2d", aboutPic: "1492144534655-ae79c964c9d7", place: "Modena, Italy", open: "Free until Monza", years: 27, langs: [["Italian", "Native"], ["English", "Fluent"]],
  sections: ["hero", "projects", "skills", "about", "experience", "services", "testimonials", "credentials", "education", "publications", "contact"],
  summary: "A stripe is not decoration. It tells your eye where the car is going.",
  story: "My grandfather painted numbers on doors for the Mille Miglia. I held the ladder.\n\nNow I design liveries for racing teams and shapes for road cars. I still paint the first line by hand.",
  points: [["First line always by hand", "mdi:brush"], ["Wind tunnel friendly", "mdi:weather-windy"]],
  projects: [
    ["Night Arrow", "Road car", "2025-03", "A four-door that looks like it left ten minutes ago.", ["1503376780353-7e6692767b70"], { client: "Carrozzeria Farina", role: "Exterior design" }],
    ["Team Aurora livery", "Racing", "2024-06", "Readable at three hundred kilometres an hour. We checked.", [], { client: "Aurora Racing", role: "Livery" }],
    ["Silver study", "Concept", "2023-02", "What happens when you remove every line you do not need.", [], { client: "Design week", role: "Designer" }],
  ],
  jobs: [["Design director", "Carrozzeria Farina", "2012-01", "", "A team of nine and a very loud garage.", ["Eleven cars on the road"]], ["Exterior designer", "Pininfarina", "2003-05", "2011-12", "Clay, tape and patience."], ["Livery painter", "Scuderia Corsa", "1998-03", "2003-04", "Numbers and names, by hand."]],
  skills: [["Liveries", "Paint", 100], ["Exterior", "Shape", 94], ["Clay", "Shape", 86], ["Sketching", "Paper", 97], ["Digital models", "Screen", 72]],
  services: [["Livery", "One car, one idea, ready for wrap.", "€6,500", "", "3 weeks"], ["Shape study", "Sketches, tape and a scale model.", "€18,000", "from", "8 weeks"], ["One helmet", "Painted by hand for one head.", "€1,900"]],
  quotes: [["We finished fourth. Everybody photographed us as if we had won.", "Anna Keller", "Team principal", "Aurora Racing", "1487412720507-e7ab37603c6f"], ["He removed one line and the car became ours.", "Paolo Conti", "Chief engineer", "Farina"]],
  school: [["Transport design", "IED Turin", "1994-09", "1998-02"]], awards: [["Compasso d'Oro", "ADI", "2024-06"]],
  pubs: [["Where the car is going", "Ruoteclassiche", "2023-09", "On stripes and speed."]],
});
