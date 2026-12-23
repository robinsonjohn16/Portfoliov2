import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("rosewindow", {
  name: "Agnes Moreau", headline: "Stained glass maker and restorer", tagline: "I repair old light and make some new.",
  avatar: "1438761681033-6461ffad8d80", aboutPic: "1513364776144-60967b0f800f", place: "Chartres, France", open: "One restoration place in 2027", years: 21, langs: [["French", "Native"], ["English", "Good"]],
  sections: ["hero", "projects", "skills", "about", "experience", "services", "testimonials", "education", "credentials", "publications", "contact"],
  summary: "Glass is patient. It waited eight hundred years for me, so I do not hurry.",
  story: "My first window was a kitchen door for my aunt. She still complains about the green.\n\nToday I look after eleven churches and make new windows for homes, chapels and one swimming pool.",
  points: [["Hand-blown glass", "mdi:fire"], ["Old methods, clean lead", "mdi:shield-check"]],
  projects: [
    ["The Lake Window", "New work", "2025-04", "Forty square metres of blue for a chapel beside the water.", ["1493246507139-91e8fad9978e"], { client: "Abbaye de Hautecombe", role: "Design and making" }],
    ["Garden for Saint Fiacre", "Restoration", "2024-02", "Six hundred pieces, taken out, cleaned and put back.", [], { client: "Diocese of Meaux", role: "Restoration" }],
    ["Forest door", "Home", "2022-09", "A front door that turns a dark hall green at four o'clock.", ["1441974231531-c6227db76b6e"], { role: "Design and making" }],
    ["The swimmer's ceiling", "New work", "2021-06", "A glass roof over a public pool. Children float on their backs to look.", [], { client: "Ville de Dreux", role: "Design" }],
  ],
  jobs: [["Master glazier", "Atelier Moreau", "2012-01", "", "Three benches, two apprentices, one kiln.", ["Keeper of eleven historic church windows"]], ["Restorer", "Centre du Vitrail", "2007-03", "2011-12", "Worked on the north rose at Chartres."], ["Apprentice", "Ateliers Loire", "2004-09", "2007-02", "Swept, cut, swept again."]],
  skills: [["Glass cutting", "Bench", 98], ["Leading", "Bench", 95], ["Glass painting", "Bench", 88], ["Design", "Drawing", 84], ["Restoration", "Heritage", 97], ["Teaching", "People", 76]],
  services: [["New window", "Drawn for your light, made by hand, fitted by us.", "from €1,900", "per m²", "3 to 6 months"], ["Restoration", "Survey, report and careful repair.", "", "", "after a visit"], ["Weekend class", "Cut, lead and take home a small panel.", "€290", "per person", "2 days"]],
  quotes: [["At noon the whole nave turns blue and nobody speaks.", "Frère Luc", "Abbot", "Hautecombe"], ["We only wanted a door. We got the best hour of our day.", "Elise Garnier", "Home owner", "", "1494790108377-be9c29b29330"]],
  school: [["Glass and heritage", "ENSAAMA Paris", "2001-09", "2004-06"]], certs: [["Master of Art", "French Ministry of Culture", "2019-11"]],
  pubs: [["Eight hundred years of blue", "Le Vitrail", "2023-05", "On cobalt, monks and trade routes."]],
});
