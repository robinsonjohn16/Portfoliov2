import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("matchbox", {
  name: "Meera Kulkarni", headline: "Illustrator and packaging designer", tagline: "Small labels, loud colours. I draw things people keep after the box is empty.",
  avatar: "1531746020798-e6953c6e8e04", place: "Pune, India", open: "Open for festival season", years: 9, langs: [["Marathi", "Native"], ["Hindi", "Fluent"], ["English", "Fluent"]],
  summary: "My grandfather kept matchbox labels in a biscuit tin. I learned to draw by copying them.",
  story: "A label has one second to be loved from across a shop. That limit taught me everything I know about colour and shape.\n\nI draw by hand, then set the colours for the actual press, so what you approve is what you get.",
  points: [["Drawn by hand", "mdi:draw"], ["Ready for the press", "mdi:printer"]],
  projects: [
    ["Teekha pickle range", "Packaging", "2025-01", "Six pickles, six characters, one shelf that looks like a street play.", ["1555939594-58d7cb561ad1", "1504674900247-0877df9cc836", "1540189549336-e6e99c3679fe"], { client: "Teekha Foods", role: "Illustration" }],
    ["Monsoon festival", "Poster", "2024-07", "Posters painted wet on wet, then printed in three spot colours.", ["1513364776144-60967b0f800f", "1541961017774-22349e4a1262"], { client: "Pune Arts Trust", role: "Art direction" }],
    ["Colour of trains", "Book", "2023-03", "A picture book about one compartment from Pune to Kochi.", ["1541961017774-22349e4a1262"], { role: "Author and artist" }],
    ["Diwali tins", "Packaging", "2022-10", "A reusable sweet tin that sold out in nine days.", [], { client: "Chitale", role: "Illustration" }],
  ],
  jobs: [["Independent illustrator", "Studio Meera", "2019-04", "", "Packaging, posters and books for food and culture.", ["Over 60 labels on shelves today"]], ["Senior designer", "Elephant Design", "2016-06", "2019-03", "Led packaging for three food brands."]],
  skills: [["Illustration", "Drawing", 98], ["Lettering", "Drawing", 84], ["Colour for press", "Print", 94], ["Packaging", "Print", 88], ["Screen printing", "Print", 70], ["Book layout", "Print", 62]],
  services: [["One label", "Sketches, final art and print files.", "₹38,000", "per label", "2 weeks"], ["Full range", "Up to eight products that look like one family.", "₹2,10,000", "", "6 to 8 weeks"], ["Festival poster", "One poster, three colours, no fuss.", "₹25,000", "", "10 days"]],
  quotes: [["Shops moved us to the front shelf without being asked.", "Sagar Patil", "Founder", "Teekha Foods", "1500648767791-00dcc994a43e"], ["She sent three sketches. All three were good enough to print.", "Leena Joshi", "Curator", "Pune Arts Trust"]],
  school: [["BDes Communication Design", "National Institute of Design", "2012-07", "2016-05"]],
  certs: [["Offset colour management", "FOGRA", "2020-03"]], awards: [["Best packaging", "Kyoorius Design Awards", "2025-06"]],
  pubs: [["Colour of trains", "Tulika Books", "2023-03", "A picture book for ages four and up."]],
});
