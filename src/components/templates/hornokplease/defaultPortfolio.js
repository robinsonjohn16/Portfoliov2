import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("hornokplease", {
  name: "Balwinder Singh", headline: "Truck painter, sign writer and mural artist", tagline: "Slow drive, long life. Bright paint, good mood.",
  avatar: "1507003211169-0a1dd7228f2d", aboutPic: "1511671782779-c97d3d27a1d4", place: "Ludhiana, Punjab", open: "Two trucks in line, yours next", years: 24, langs: [["Punjabi", "Native"], ["Hindi", "Fluent"], ["English", "Good"]],
  sections: ["hero", "projects", "about", "experience", "skills", "services", "testimonials", "credentials", "education", "publications", "contact"],
  summary: "A truck driver is away from home for weeks. The least I can do is give him a beautiful home to drive.",
  story: "My father painted trucks on the Grand Trunk Road. I mixed his yellow when I was seven.\n\nNow I paint trucks, cafés, walls and sometimes a grand piano. Same brush, same yellow.",
  points: [["Freehand, no stencils", "mdi:brush-variant"], ["Enamel that lasts ten monsoons", "mdi:weather-pouring"]],
  projects: [
    ["The Peacock Express", "Truck", "2025-01", "One truck, two peacocks, nineteen days of work and a queue of drivers at the gate.", [], { client: "Gill Transport", role: "Everything" }],
    ["Dhaba 42", "Café", "2024-06", "Every wall, every table and the ceiling too.", ["1555939594-58d7cb561ad1", "1504674900247-0877df9cc836"], { client: "Dhaba 42, London", role: "Murals" }],
    ["Colour street", "Mural", "2023-02", "Sixty metres of wall painted with two hundred school children.", ["1513364776144-60967b0f800f"], { client: "St+art India", role: "Lead artist" }],
    ["Lotus guitar", "Object", "2022-08", "A guitar that looks like it could overtake you.", [], { role: "Painting" }],
  ],
  jobs: [["Master painter", "Singh Arts", "2008-01", "", "Trucks, signs, murals and workshops.", ["Over 900 trucks painted"]], ["Painter", "Sirhind Body Builders", "2001-04", "2007-12", "Tailgates and lettering for new trucks."]],
  skills: [["Lettering", "Brush", 98], ["Peacocks", "Brush", 99], ["Flowers", "Brush", 92], ["Murals", "Walls", 86], ["Mixing colour", "Paint", 95], ["Teaching", "People", 78]],
  services: [["Full truck", "Cabin, body and tailgate, freehand.", "₹85,000", "from", "3 weeks"], ["Café wall", "Your story, very loudly.", "₹900", "per sq ft"], ["Your name on a plate", "Hand-lettered tin, any language.", "₹2,500", "", "5 days"]],
  quotes: [["Toll booth staff wave me through just to look at it.", "Harpreet Gill", "Owner", "Gill Transport", "1500648767791-00dcc994a43e"], ["Our guests photograph the ceiling before the food.", "Asha Mehta", "Founder", "Dhaba 42"]],
  school: [["Learned from Kartar Singh", "Grand Trunk Road", "1996-01", "2001-03"]], awards: [["Folk artist of the year", "Punjab Arts Council", "2023-11"]],
  pubs: [["Yellow, the way my father mixed it", "Marg", "2022-12", "Notes on enamel and memory."]],
});
