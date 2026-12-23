import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("mosaic", {
  name: "Lena Voss", headline: "Brand designer for schools, museums and theatres", tagline: "Simple shapes that a six-year-old can draw from memory.",
  avatar: "1544005313-94ddf0286df2", aboutPic: "1581291518857-4e27b48ff24e", place: "Weimar, Germany", open: "Free from June", years: 15, langs: [["German", "Native"], ["English", "Fluent"]],
  sections: ["hero", "about", "projects", "skills", "services", "experience", "education", "credentials", "publications", "testimonials", "contact"],
  summary: "If you need a manual to use the logo, I have not finished designing it.",
  story: "I trained as a carpenter first, and I still design by moving pieces around a table until they click.\n\nMost of my clients are public places. They need something that works on a ticket, a flag and a tote bag, and that the caretaker can set up without calling me.",
  points: [["Trained carpenter", "mdi:saw-blade"], ["Everything works in one colour", "mdi:circle-half-full"]],
  projects: [
    ["Theatre of small things", "Identity", "2025-01", "Twelve shapes that build every poster of the season.", [], { client: "Puppentheater Halle", role: "Design" }],
    ["Colour school", "Exhibition", "2024-05", "A room where children mix light with their hands.", ["1561070791-2526d30994b5", "1513364776144-60967b0f800f"], { client: "Bauhaus-Museum", role: "Concept" }],
    ["House eleven", "Wayfinding", "2023-02", "Signs for a school where every floor is a shape.", ["1487958449943-2429e8be8625"], { client: "Freie Schule Jena", role: "Design" }],
    ["Letters to build", "Typeface", "2021-10", "A wooden alphabet you can stack.", [], { role: "Type design" }],
  ],
  jobs: [["Founder", "Studio Voss", "2017-03", "", "Identity and signs for public places.", ["Nine museums, four theatres, one zoo"]], ["Senior designer", "MetaDesign Berlin", "2011-01", "2017-02", "Large identities for transport and energy."], ["Carpenter", "Tischlerei Voss", "2006-08", "2009-08", "Doors, stairs and patience."]],
  skills: [["Identity", "Design", 98], ["Type design", "Design", 76], ["Signs", "Space", 90], ["Exhibition", "Space", 84], ["Woodwork", "Space", 70], ["Animation", "Screen", 58], ["Teaching", "People", 88], ["Print", "Design", 94]],
  services: [["Identity", "A small set of parts and a one-page guide.", "from €12,000", "", "8 to 12 weeks"], ["Sign system", "Plans, prototypes and fitting on site.", "from €9,000", "", "3 months"], ["Shape workshop", "One day with your team and a box of wood.", "€1,600", "per day", "1 day"], ["Poster", "One idea, one sheet.", "€900", "", "1 week"]],
  quotes: [["The caretaker made the last poster. Nobody noticed. That is the best compliment I can give.", "Bernd Kühn", "Director", "Puppentheater Halle", "1507003211169-0a1dd7228f2d"], ["Our pupils say 'meet me at the half circle'.", "Sabine Roth", "Head teacher", "Freie Schule Jena"]],
  school: [["Diplom Visual Communication", "Bauhaus-Universität Weimar", "2006-10", "2010-12"], ["Carpentry apprenticeship", "Handwerkskammer Erfurt", "2003-08", "2006-07"]],
  awards: [["Gold, identity", "ADC Germany", "2025-05"], ["Best exhibition for children", "Museum Prize Thuringia", "2024-11"]],
  pubs: [["Twelve shapes", "Slanted", "2024-03", "How small a design system can be."]],
});
