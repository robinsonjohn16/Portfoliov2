import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("stickerbomb", {
  name: "Poppy Lane", headline: "Illustrator and sticker maker", tagline: "Pick one up. Move it. Nobody is watching.",
  avatar: "1494790108377-be9c29b29330", aboutPic: "1513364776144-60967b0f800f", place: "Brighton, England", open: "Open for silly ideas", years: 7, langs: [["English", "Native"]],
  sections: ["hero", "about", "projects", "skills", "testimonials", "services", "experience", "credentials", "education", "publications", "contact"],
  summary: "I draw small happy things that end up on laptops, lunch boxes and one police car.",
  story: "It started with a biscuit tin full of stickers I was too scared to use. Now I make so many that I cannot run out.\n\nI draw for bands, bakeries and children's hospitals. The brief is always the same: make somebody grin.",
  points: [["Recycled paper", "mdi:recycle"], ["Printed in my shed", "mdi:printer"]],
  projects: [
    ["Mushroom club", "Sticker pack", "2025-06", "Twelve mushrooms with strong opinions.", [], { role: "Illustration" }],
    ["Loud friends", "Tour merch", "2024-07", "Stickers, shirts and a very large flag.", ["1493225457124-a3eb161ffa5f"], { client: "The Loud Friends", role: "Art direction" }],
    ["Salad days", "Packaging", "2023-05", "Vegetables with faces sell better. It is science.", ["1540189549336-e6e99c3679fe"], { client: "Green Bowl", role: "Illustration" }],
    ["Brave badges", "Hospital", "2022-12", "A sticker for every scary thing a child gets through.", [], { client: "Alex Children's Hospital", role: "Everything" }],
  ],
  jobs: [["Illustrator", "Poppy Lane Studio", "2020-04", "", "Stickers, packaging and murals.", ["Half a million stickers sold"]], ["Designer", "Moshi", "2018-06", "2020-03", "Toys and pencil cases."]],
  skills: [["Stickers", "Shed", 100], ["Characters", "Drawing", 95], ["Lettering", "Drawing", 78], ["Packaging", "Shelf", 82], ["Murals", "Walls", 58], ["Printing", "Shed", 88], ["Emails", "Desk", 25]],
  services: [["Sticker pack", "Six drawings, printed and cut.", "£480", "", "2 weeks"], ["One character", "A face for your thing.", "£650", "", "10 days"], ["Party table", "Children draw, I print on the spot.", "£300", "an afternoon"]],
  quotes: [["Children ask for the blood test so they can get the badge.", "Dr Amy Osei", "Consultant", "Alex Hospital", "1531746020798-e6953c6e8e04"], ["We sold more stickers than songs. We are fine with it.", "Jamie", "The Loud Friends"]],
  school: [["BA Illustration", "University of Brighton", "2015-09", "2018-06"]], awards: [["Best product", "Pencil Case Prize", "2024-05"]],
  pubs: [["Do not save the good ones", "It's Nice That", "2023-02", "Use your stickers."]],
});
