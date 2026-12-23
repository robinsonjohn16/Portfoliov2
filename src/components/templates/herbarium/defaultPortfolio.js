import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("herbarium", {
  name: "Flora Whitlock", headline: "Garden designer and keeper of difficult plants", tagline: "Most gardens need less work and more patience.",
  avatar: "1487412720507-e7ab37603c6f", aboutPic: "1441974231531-c6227db76b6e", place: "Bath, England", open: "Two gardens free this autumn", years: 13, langs: [["English", "Native"], ["French", "Good"]],
  sections: ["hero", "skills", "projects", "about", "experience", "testimonials", "services", "education", "credentials", "publications", "contact"],
  summary: "I plant for the third summer, not for the photograph.",
  story: "I learned from my grandmother, who talked to her roses and was usually right.\n\nI design gardens that feed bees, survive dogs and look good in February. Clients get a plan, a shovel and my phone number.",
  points: [["No peat, no sprays", "mdi:sprout"], ["Two hundred kinds of seed saved", "mdi:seed"]],
  projects: [
    ["Lakeside meadow", "Private garden", "2025-06", "Two acres of lawn turned into flowers and one mown path.", ["1493246507139-91e8fad9978e"], { client: "Private", role: "Design and planting" }],
    ["Courtyard for a studio", "City garden", "2024-05", "Nine square metres, no sun, very happy ferns.", ["1586023492125-27b2c045efd7"], { client: "Studio Marlow", role: "Design" }],
    ["The school plot", "Community", "2023-04", "Children choose the seeds. There are a lot of pumpkins.", [], { client: "St Mark's School", role: "Design and teaching" }],
  ],
  jobs: [["Garden designer", "Whitlock Gardens", "2017-03", "", "Private, public and school gardens.", ["Sixty gardens, fifty-eight still thriving"]], ["Head gardener", "Prior Park", "2013-05", "2017-02", "Eleven acres and one stubborn swan."], ["Trainee", "Kew Gardens", "2012-04", "2013-04", "Labels, compost, wonder."]],
  skills: [["Planting", "Garden", 98], ["Shade gardens", "Garden", 90], ["Drawing plans", "Desk", 78], ["Meadows", "Garden", 94], ["Soil", "Ground", 85], ["Teaching", "People", 70]],
  services: [["Garden plan", "A visit, a drawing and a plant list you can follow.", "£850", "", "4 weeks"], ["Plan and planting", "I bring the plants and my own boots.", "from £4,200"], ["A walk round", "One hour, honest advice.", "£95"]],
  quotes: [["We eat breakfast outside now. In England.", "Tom Avery", "Home owner", "", "1500648767791-00dcc994a43e"], ["She took out half of what we asked for. She was right.", "Priya Nair", "Director", "Studio Marlow"]],
  school: [["Diploma in Horticulture", "Royal Botanic Gardens, Kew", "2010-09", "2013-08"]], awards: [["Gold medal", "Chelsea Flower Show", "2024-05"]],
  pubs: [["The third summer", "Gardens Illustrated", "2023-08", "Why waiting is a design tool."]],
});
