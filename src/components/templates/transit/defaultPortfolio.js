import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("transit", {
  name: "Inês Duarte", headline: "Service designer for cities and transport", tagline: "I fix the bits of a journey nobody owns.",
  avatar: "1534528741775-53994a69daeb", place: "Lisbon, Portugal", open: "Free from March", years: 11, langs: [["Portuguese", "Native"], ["English", "Fluent"], ["Spanish", "Good"]],
  summary: "I ride the route before I redesign it. Most problems show up between two stops, where one team hands over to another.",
  story: "I have spent eleven years on ticket halls, bus stops, apps and the signs between them.\n\nI work with drivers and station staff first. They already know what is broken.",
  points: [["Rides every route first", "mdi:train"], ["Tests with real passengers", "mdi:account-group"]],
  projects: [
    ["Night bus, redrawn", "Bus", "2025-02", "One map for 23 night routes, readable under a street lamp. Calls to the help line fell by a third.", ["1501785888041-af3ef285b470"], { client: "Carris", role: "Lead designer" }],
    ["Tap to ride", "Tickets", "2024-04", "One tap for tram, bus and ferry, with the fare shown before you board.", ["1561070791-2526d30994b5", "1581291518857-4e27b48ff24e"], { client: "Metro Lisboa", role: "Service design" }],
    ["Airport to anywhere", "Signs", "2023-06", "Signs that answer one question at a time, in the order people ask them.", ["1518005020951-eccb494ad742"], { client: "ANA", role: "Wayfinding" }],
    ["Quiet carriage", "Rail", "2022-01", "A calm coach for people who find crowds hard, planned with those riders.", [], { client: "CP", role: "Research" }],
    ["River ferry app", "Ferry", "2021-03", "Live boats, plain times and nothing else.", ["1476514525535-07fb3b4ae5f1"]],
    ["School run", "Bus", "2019-09", "Safer stops outside 14 schools.", []],
  ],
  jobs: [["Lead service designer", "Metro Lisboa", "2021-01", "", "Runs a team of five across stations, tickets and the app.", ["One fare across tram, bus and ferry"]], ["Service designer", "Fjord", "2017-02", "2020-12", "Transport and city clients in four countries."], ["Graphic designer", "Carris", "2014-06", "2017-01", "Maps and stop signs."]],
  skills: [["Field research", "Research", 95], ["Journey mapping", "Research", 90], ["Passenger testing", "Research", 86], ["Wayfinding", "Design", 88], ["Information design", "Design", 92], ["Figma", "Design", 80], ["Workshops", "Teams", 84], ["Rollout plans", "Teams", 75]],
  services: [["Ride-along audit", "I travel your route for a week and hand you a ranked list of fixes.", "€3,900", "fixed", "2 weeks"], ["Service redesign", "Research, design and testing with your staff.", "from €18,000", "", "3 to 5 months"]],
  quotes: [["She spent four nights on the night bus before drawing a line. It shows.", "Rui Tavares", "Head of routes", "Carris", "1507003211169-0a1dd7228f2d"], ["The fare screen used to cause queues. Now nobody notices it.", "Marta Lopes", "Operations", "Metro Lisboa", "1544005313-94ddf0286df2"]],
  school: [["MA Service Design", "Royal College of Art", "2012-09", "2014-06"], ["BA Graphic Design", "Universidade de Lisboa", "2008-09", "2012-06"]],
  certs: [["Accessible transport design", "UITP", "2022-05"]], awards: [["Service of the year", "European Design Awards", "2025-05"]],
  pubs: [["The gap between two stops", "Touchpoint Journal", "2024-10", "Who owns the walk from bus to train?"]],
});
