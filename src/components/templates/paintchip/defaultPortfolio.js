import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("paintchip", {
  name: "Bea Halloran", headline: "Colour consultant and house painter", tagline: "Tap a card. I will paint the wall for you.",
  avatar: "1487412720507-e7ab37603c6f", aboutPic: "1513364776144-60967b0f800f", place: "Dublin, Ireland", open: "Booking walls for April", years: 15, langs: [["English", "Native"], ["Irish", "Good"]],
  sections: ["hero", "projects", "skills", "about", "services", "testimonials", "experience", "education", "credentials", "publications", "contact"],
  summary: "White is a colour. It is just not the only one.",
  story: "I painted my bedroom orange at twelve. My mother opened the door, closed it, and paid me to do the kitchen.\n\nI choose colours for homes, schools and shops, then I put on my overalls and paint them myself.",
  points: [["Low-smell paint only", "mdi:leaf"], ["I bring the ladder", "mdi:ladder"]],
  projects: [
    ["The yellow chair room", "Home", "2025-03", "One wall changed. The chair finally made sense.", ["1586023492125-27b2c045efd7"], { client: "The Byrnes", role: "Colour and painting" }],
    ["Canal Street school", "School", "2024-08", "Every corridor a colour, so nobody gets lost.", [], { client: "Dublin City Council", role: "Colour plan" }],
    ["Lounge, after dark", "Home", "2023-10", "A brave green that looks black at night.", ["1618221195710-dd6b41faaea6"], { client: "Private", role: "Colour and painting" }],
    ["Paint riot", "Mural", "2022-07", "Leftover tins, one long wall, forty neighbours.", ["1541961017774-22349e4a1262"], { client: "Liberties Festival", role: "Artist" }],
  ],
  jobs: [["Colour consultant", "Halloran Colour", "2016-01", "", "Homes, schools and shops across Ireland.", ["Three hundred rooms, two regrets"]], ["Paint maker", "Farrow and Ball", "2012-04", "2015-12", "Mixed colours. Named two of them."], ["House painter", "Murphy and Sons", "2010-06", "2012-03", "Ceilings, mostly."]],
  skills: [["Colour", "Eye", 100], ["Painting", "Hand", 94], ["Mixing", "Shed", 90], ["Murals", "Walls", 72], ["Old houses", "Homes", 80], ["Wallpaper", "Hand", 45]],
  services: [["One room", "Three colours to choose from, painted on card.", "€180", "", "1 week"], ["Whole house", "A plan for every wall, door and shelf.", "€950", "", "3 weeks"], ["Paint it for me", "Same day I say, with a clean floor.", "€320", "per day"]],
  quotes: [["We sit in the hallway now. The hallway!", "Niamh Byrne", "Home owner", "", "1438761681033-6461ffad8d80"], ["New children find their class on day one.", "Mr Doyle", "Head teacher", "Canal Street"]],
  school: [["BA Fine Art", "NCAD Dublin", "2006-09", "2010-05"]], awards: [["Best use of colour", "Irish Design Awards", "2024-10"]],
  pubs: [["White is a colour", "House and Home", "2023-04", "A gentle argument."]],
});
