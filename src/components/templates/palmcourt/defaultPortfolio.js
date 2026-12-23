import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("palmcourt", {
  name: "Marlowe Finch", headline: "Interior designer for homes and small hotels", tagline: "Good chairs, better light, somewhere to put your drink.",
  avatar: "1534528741775-53994a69daeb", place: "Palm Springs, California", open: "Two projects open for summer", years: 18, langs: [["English", "Native"], ["French", "Good"]],
  sections: ["hero", "about", "projects", "testimonials", "skills", "experience", "services", "credentials", "publications", "education", "contact"],
  summary: "I design rooms that still look good when somebody actually lives in them.",
  story: "I grew up in a motel. My mother ran the desk and I moved the furniture around until guests complained.\n\nMost of them stopped complaining. That became the job.",
  points: [["Vintage pieces, honestly restored", "mdi:sofa"], ["Local makers first", "mdi:hammer-wrench"]],
  projects: [
    ["The Yellow Chair house", "Home", "2025-02", "A family of five, one very good chair and no beige.", ["1586023492125-27b2c045efd7"], { client: "Private", role: "Interior design" }],
    ["Hotel Oleander", "Hotel", "2024-03", "Nineteen rooms around a pool, each with its own colour.", [], { client: "Oleander Group", role: "Interiors and furniture" }],
    ["Blue lounge", "Home", "2023-06", "A dark living room that became the place everyone sits.", ["1618221195710-dd6b41faaea6"], { client: "Private", role: "Interior design" }],
    ["Motel Finch", "Motel", "2022-01", "My mother's old place. She approves of the lamps.", [], { role: "Everything" }],
  ],
  jobs: [["Founder", "Finch Interiors", "2014-05", "", "Homes, hotels and the odd boat.", ["Three hotels in Design Hotels"]], ["Senior designer", "Commune Design", "2009-02", "2014-04", "Hotels up and down the coast."], ["Shop manager", "Modern Way", "2007-06", "2009-01", "Sold chairs. Learned chairs."]],
  skills: [["Colour", "Design", 97], ["Furniture", "Making", 93], ["Lighting", "Design", 89], ["Small rooms", "Design", 95], ["Budgets", "Desk", 71], ["Restoration", "Making", 66]],
  services: [["One room", "Plan, colours and a shopping list.", "$2,400", "per room", "3 weeks"], ["Whole house", "From empty to Sunday lunch.", "from $18,000", "", "4 months"], ["Chair hunting", "A day at the markets with me.", "$450"]],
  quotes: [["Guests ask to buy the lamps. We now sell the lamps.", "Elena Cruz", "Owner", "Hotel Oleander", "1487412720507-e7ab37603c6f"], ["Our kids fight over the reading corner. It is a success.", "The Hallorans", "Home owners"]],
  school: [["BFA Interior Design", "ArtCenter", "2003-09", "2007-05"]], awards: [["Best small hotel", "Gold Key Awards", "2024-11"]],
  pubs: [["Somewhere to put your drink", "Dwell", "2023-07", "In praise of side tables."]],
});
