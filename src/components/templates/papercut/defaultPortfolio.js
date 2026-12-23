import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("papercut", {
  name: "Olive Tanaka", headline: "Children's book author and paper artist", tagline: "Stories you can almost put your fingers through.",
  avatar: "1494790108377-be9c29b29330", place: "Kyoto, Japan", open: "Booking school visits for autumn", years: 13, langs: [["Japanese", "Native"], ["English", "Fluent"]],
  sections: ["hero", "projects", "about", "services", "skills", "experience", "testimonials", "publications", "credentials", "education", "contact"],
  summary: "I cut a story out of paper before I write a word of it. If the light falls nicely, the words come.",
  story: "Every page starts with a knife, forty sheets of paper and too much tea. I light the layers like a tiny stage and take one photo.\n\nChildren notice everything, so there is a snail hidden on every spread.",
  points: [["One snail per page", "mdi:snail"], ["All paper is recycled", "mdi:recycle"]],
  projects: [
    ["The hill that sneezed", "Picture book", "2025-03", "A hill catches a cold and the whole village has to help. Sold in eleven languages.", [], { client: "Fukuinkan", role: "Author and artist" }],
    ["Lantern forest", "Exhibition", "2024-11", "Forty paper trees taller than the visitors, lit from inside.", ["1441974231531-c6227db76b6e"], { client: "Kyoto Art Center", role: "Artist" }],
    ["Boat for one", "Picture book", "2023-04", "A quiet book about going to school on your own.", ["1501785888041-af3ef285b470"], { role: "Author and artist" }],
  ],
  jobs: [["Author and paper artist", "Studio Olive", "2015-04", "", "Eight books and three walk-in exhibitions.", ["Reads to 4,000 children a year"]], ["Set maker", "Tiny Theatre Kyoto", "2012-04", "2015-03", "Built cardboard towns for puppet shows."]],
  skills: [["Paper cutting", "Craft", 98], ["Storytelling", "Words", 92], ["Lighting", "Craft", 84], ["Reading aloud", "People", 95], ["Photography", "Craft", 72], ["Workshops", "People", 88]],
  services: [["School visit", "A reading, a paper workshop and one very big hill.", "¥45,000", "half day"], ["Book cover", "A paper scene, lit and photographed.", "¥280,000", "", "5 weeks"], ["Window display", "Paper worlds for shop windows.", "¥600,000", "from", "8 weeks"]],
  quotes: [["My class found all sixteen snails and then asked to find them again.", "Yuki Mori", "Teacher", "Shimogamo School", "1544005313-94ddf0286df2"], ["Grown men cried at the lantern forest. I was one of them.", "Ken Abe", "Curator", "Kyoto Art Center"]],
  school: [["BA Children's Literature", "Doshisha University", "2008-04", "2012-03"]],
  awards: [["Picture book prize", "Bologna Ragazzi", "2024-04"]],
  pubs: [["The hill that sneezed", "Fukuinkan", "2025-03", "Ages three and up."], ["Boat for one", "Fukuinkan", "2023-04", "Ages four and up."]],
});
