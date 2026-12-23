import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("summit", {
  name: "Isla Moreno", headline: "Mountain guide and expedition planner", tagline: "Small groups, early starts, home for dinner.",
  avatar: "1487412720507-e7ab37603c6f", aboutPic: "1492691527719-9d1e07e534b4", place: "Chamonix, France", open: "Two places left in July", years: 16, langs: [["Spanish", "Native"], ["French", "Fluent"], ["English", "Fluent"]],
  sections: ["hero", "about", "experience", "projects", "skills", "services", "testimonials", "credentials", "education", "publications", "contact"],
  summary: "The best day in the mountains is the one where you turn round in time.",
  story: "I grew up in Granada with the Sierra Nevada at the end of the street, and I have never lived out of sight of snow since.\n\nI plan trips for people who have done some walking and want to do something they will talk about for ten years.",
  points: [["Never more than four guests", "mdi:account-multiple"], ["Rescue trained", "mdi:lifebuoy"]],
  projects: [
    ["Across the Dolomites", "Hut to hut", "2025-07", "Eight days, seven huts and one very good apple cake.", ["1501785888041-af3ef285b470", "1476514525535-07fb3b4ae5f1"], { role: "Guide" }],
    ["Skye ridge", "Scramble", "2024-06", "The whole Cuillin ridge in two days with four beginners.", ["1470071459604-3b5ec3a7fe05"], { role: "Guide" }],
    ["Ten lakes", "Trek", "2023-08", "A new route in the Rockies, mapped on foot.", ["1493246507139-91e8fad9978e"], { client: "Parks Canada", role: "Route planning" }],
    ["Forest nights", "School trip", "2022-05", "First nights outdoors for ninety city children.", ["1441974231531-c6227db76b6e"], { client: "Lycée Frison-Roche", role: "Lead" }],
    ["Winter line", "Ski tour", "2021-02", "Chamonix to Zermatt, on skins, in good company.", []],
  ],
  jobs: [["Independent guide", "Moreno Mountain", "2018-05", "", "Private trips in the Alps, Scotland and Canada.", ["1,140 days guided, no serious injuries"]], ["Guide", "Compagnie des Guides", "2013-06", "2018-04", "Summer climbs and winter ski tours."], ["Hut warden", "Refuge du Goûter", "2010-06", "2013-05", "Soup, weather reports, lost gloves."]],
  skills: [["Route finding", "Mountain", 98], ["Snow safety", "Mountain", 95], ["Rock", "Mountain", 82], ["First aid", "Safety", 90], ["Planning", "People", 88], ["Cooking at 3,000 m", "People", 72]],
  services: [["Private day", "You, me and one good mountain.", "€420", "per day"], ["Hut trip", "Five to eight days with everything booked.", "€1,450", "per person", "5 to 8 days"], ["Route plan", "Maps, timings and a bad weather plan for your own group.", "€260", "", "1 week"]],
  quotes: [["We turned back 200 metres from the top. Two hours later I understood why.", "Paul Meyer", "Guest, Mont Blanc", "", "1500648767791-00dcc994a43e"], ["My daughter now wants to be Isla.", "Claire Petit", "Parent"]],
  school: [["High mountain guide diploma", "ENSA Chamonix", "2010-09", "2013-05"]],
  certs: [["IFMGA guide", "IFMGA", "2013-06"], ["Wilderness first responder", "NOLS", "2024-03"]],
  pubs: [["Turning round", "Alpinist", "2023-11", "An essay on not getting to the top."]],
});
