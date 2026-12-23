import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("blockprint", {
  name: "Meera Rathore", headline: "Textile designer and block printer", tagline: "Teak, indigo and a steady hand.",
  avatar: "1438761681033-6461ffad8d80", aboutPic: "1490481651871-ab68de25d43d", place: "Jaipur, Rajasthan", open: "Printing for the winter season", years: 14, langs: [["Hindi", "Native"], ["English", "Fluent"]],
  sections: ["hero", "about", "projects", "skills", "testimonials", "services", "experience", "education", "publications", "credentials", "contact"],
  summary: "A printed cloth is never perfect. That is how you know a person made it.",
  story: "I learned from the Chhipa printers of Bagru, who let me carry water for three months before they let me touch a block.\n\nToday nine of us print for fashion houses, hotels and a few stubborn grandmothers.",
  points: [["Natural dyes only", "mdi:leaf"], ["Fair pay, by the day", "mdi:hand-heart"]],
  projects: [
    ["Monsoon collection", "Fashion", "2025-05", "Eleven prints on cotton so light it dries while you talk.", ["1445205170230-053b83016050"], { client: "Good Earth", role: "Print design" }],
    ["Mango grove", "Furnishing", "2024-07", "Curtains for forty hotel rooms, all printed by hand.", [], { client: "Rambagh Palace", role: "Design and printing" }],
    ["The gold jacket", "Fashion", "2023-09", "One jacket, seven blocks, three weeks.", ["1515886657613-9f3515b0c78f"], { client: "Raw Mango", role: "Print design" }],
    ["Marigold", "Furnishing", "2022-10", "A bedspread that sold out before Diwali.", [], { client: "Fabindia", role: "Print design" }],
  ],
  jobs: [["Founder", "Rathore Prints", "2016-02", "", "Nine printers, two dyers, one loud radio.", ["Forty thousand metres printed"]], ["Print designer", "Anokhi", "2012-01", "2016-01", "Designed four seasons a year."], ["Apprentice", "Bagru printers", "2011-02", "2011-12", "Carried water. Then blocks."]],
  skills: [["Block printing", "Hand", 98], ["Indigo", "Dye", 91], ["Pattern", "Design", 95], ["Carving", "Hand", 70], ["Colour", "Design", 86], ["Teaching", "People", 64]],
  services: [["Your own print", "Drawn, carved and tested on your cloth.", "₹45,000", "", "5 weeks"], ["Printing", "On cotton, silk or linen.", "₹380", "per metre"], ["Print day", "Make a scarf. Go home blue.", "₹2,800", "each", "6 hours"]],
  quotes: [["The cloth arrived smelling of the river. We kept a piece in the office.", "Nandini Rao", "Creative head", "Good Earth", "1531746020798-e6953c6e8e04"], ["Guests touch the curtains. All of them.", "Vikram Shah", "Manager", "Rambagh Palace"]],
  school: [["Textile design", "NID Ahmedabad", "2007-07", "2011-05"]], awards: [["Craft award", "Crafts Council of India", "2024-02"]],
  pubs: [["Nine hands", "Marg", "2023-04", "The people behind a metre of cloth."]],
});
