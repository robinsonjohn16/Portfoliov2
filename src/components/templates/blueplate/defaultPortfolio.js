import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("blueplate", {
  name: "Dolly Reyes", headline: "Chef, cookbook author and pie champion", tagline: "Sit anywhere. Coffee is coming.",
  avatar: "1494790108377-be9c29b29330", aboutPic: "1414235077428-338989a2e8c0", place: "Tucson, Arizona", open: "Taking weekend bookings", years: 19, langs: [["English", "Native"], ["Spanish", "Native"]],
  sections: ["hero", "services", "projects", "about", "testimonials", "skills", "experience", "credentials", "publications", "education", "contact"],
  summary: "If the pie is good, people forgive you for the parking.",
  story: "I took over my aunt's diner at twenty-three with one good pan and a long list of debts.\n\nNow I cook for weddings, film crews and the same six truck drivers every Tuesday. I write the recipes down so nobody has to call me at midnight.",
  points: [["Everything made here", "mdi:chef-hat"], ["Pie before noon is allowed", "mdi:silverware-fork-knife"]],
  projects: [
    ["The Blue Plate book", "Cookbook", "2025-04", "Ninety recipes, all tested on people who complain.", ["1504674900247-0877df9cc836"], { client: "Ten Speed Press", role: "Author" }],
    ["Cherry number nine", "Recipe", "2024-08", "The pie that won the state fair. Three years in a row.", [], { role: "Baker" }],
    ["Desert supper", "Event", "2023-10", "One long table, two hundred guests, no phone signal.", ["1555939594-58d7cb561ad1"], { client: "Saguaro Festival", role: "Head chef" }],
    ["Greens, finally", "New menu", "2022-05", "I put a salad on a diner menu. Nobody left.", ["1540189549336-e6e99c3679fe"], { role: "Chef" }],
  ],
  jobs: [["Owner and chef", "Dolly's Diner", "2010-05", "", "Forty seats, one jukebox.", ["Best pie in Arizona, 2023 to 2025"]], ["Sous chef", "Hotel Congress", "2007-02", "2010-04", "Breakfast for three hundred."], ["Line cook", "Cafe Poca Cosa", "2006-01", "2007-01", "Learned to be fast."]],
  skills: [["Pie", "Oven", 100], ["Grill", "Kitchen", 92], ["Menus", "Desk", 84], ["Big parties", "Floor", 88], ["Writing", "Desk", 70], ["Salad", "Kitchen", 48]],
  services: [["Private supper", "Four courses at your table, dishes washed.", "$85", "a head", ""], ["Menu makeover", "I eat everything, then we talk.", "$1,800", "", "Takes two weeks."], ["Pie class", "Six people, six pies, a lot of flour.", "$70", "each", "Three hours."], ["Film crew lunch", "Hot, on time, in the desert.", "$22", "a plate"]],
  quotes: [["I drove four hundred miles for that pie. I would do it again.", "Hank Doyle", "Truck driver", "", "1500648767791-00dcc994a43e"], ["Our guests still talk about the gravy.", "Lena Ortiz", "Bride"]],
  school: [["Culinary arts", "Pima College", "2004-01", "2006-01"]], awards: [["Best pie", "Arizona State Fair", "2025-10"]],
  pubs: [["The Blue Plate book", "Ten Speed Press", "2025-04", "Ninety recipes."]],
});
