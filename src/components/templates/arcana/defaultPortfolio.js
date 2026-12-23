import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("arcana", {
  name: "Selene Marchetti", headline: "Perfumer and maker of small rituals", tagline: "Scents for people who remember places by their smell.",
  avatar: "1534528741775-53994a69daeb", aboutPic: "1565193566173-7a0ee3dbe261", place: "Turin", open: "Three private scents left this year", years: 14, langs: [["Italian", "Native"], ["French", "Fluent"], ["English", "Fluent"]],
  sections: ["hero", "about", "projects", "services", "skills", "testimonials", "experience", "publications", "credentials", "education", "contact"],
  summary: "I ask for a memory, not for a favourite flower. The scent is already in the story.",
  story: "I trained in Grasse and left with a good nose and a dislike of marketing.\n\nMy workshop holds four hundred bottles and one large table. We sit, you talk, I listen for the smell.",
  points: [["Blended by hand", "mdi:bottle-tonic-outline"], ["No animal testing", "mdi:rabbit"]],
  projects: [
    ["The Bouquet", "Scent", "2025-03", "Dark roses, old varnish and a cold church. Made for a museum show on Dutch flower painting.", ["1579783902614-a3fb3927b6a5"], { client: "Galleria Sabauda", role: "Perfumer" }],
    ["Low Tide", "Scent", "2024-06", "Salt, rope and warm wood, from one woman's memory of her father's boat.", [], { role: "Perfumer" }],
    ["Pine Hour", "Candle", "2023-11", "What a forest smells like just after the rain stops.", ["1441974231531-c6227db76b6e"], { client: "Selva Hotel", role: "Scent and form" }],
    ["The Lantern", "Theatre", "2022-02", "Five smells released during a play, each on a single word.", [], { client: "Teatro Stabile", role: "Scent design" }],
  ],
  jobs: [["Founder", "Marchetti Scents", "2018-09", "", "Private scents, theatre and museums.", ["212 private scents, no two alike"]], ["Perfumer", "Maison Gallimard", "2013-01", "2018-08", "Composed for the house and its guests."], ["Apprentice", "Grasse Institute", "2011-09", "2012-12", "Learned four hundred smells by heart."]],
  skills: [["Composition", "Nose", 98], ["Raw materials", "Nose", 92], ["Listening", "People", 95], ["Candle making", "Craft", 74], ["Botany", "Study", 80], ["Theatre", "Stage", 66], ["Glass", "Craft", 55]],
  services: [["Private scent", "One long talk, three trials and one bottle that is only yours.", "€680", "50 ml", "8 weeks"], ["Room scent", "A smell for a hotel, shop or gallery.", "from €2,400", "", "6 weeks"], ["Evening for two", "Blend a small bottle together at my table.", "€160", "", "2 hours"]],
  quotes: [["I opened the bottle and I was nine years old, on the pier, holding his hand.", "Marta Riva", "Private client", "", "1487412720507-e7ab37603c6f"], ["People stopped in front of the paintings and closed their eyes.", "Dario Conti", "Curator", "Galleria Sabauda"]],
  school: [["Perfumery", "Grasse Institute of Perfumery", "2010-09", "2012-12"]], awards: [["Artisan scent of the year", "Art and Olfaction Awards", "2024-05"]],
  pubs: [["What the rain leaves", "Nez", "2023-12", "An essay on the smell of wet stone."]],
});
