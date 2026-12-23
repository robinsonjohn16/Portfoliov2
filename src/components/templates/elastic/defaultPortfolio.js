import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("elastic", {
  name: "Zuri Okoro", headline: "Type designer and typographer", tagline: "Run your finger over my name. It likes that.",
  avatar: "1531746020798-e6953c6e8e04", place: "Nairobi, Kenya", open: "Drawing alphabets until June", years: 10, langs: [["English", "Native"], ["Swahili", "Native"]],
  sections: ["hero", "about", "projects", "experience", "skills", "testimonials", "services", "publications", "credentials", "education", "contact"],
  summary: "Letters are people. Some need more room.",
  story: "I drew my first alphabet on the back of bus tickets. It had no Q, because nobody on my bus needed one.\n\nI now draw type for newspapers, phones and football shirts, in Latin, Ge'ez and Arabic.",
  points: [["Three scripts", "mdi:alphabetical-variant"], ["Every font tested in print", "mdi:format-font"]],
  projects: [
    ["Matatu Sans", "Typeface", "2025-04", "A family built from the lettering on Nairobi's buses.", [], { client: "Google Fonts", role: "Type design" }],
    ["The Standard", "Newspaper", "2024-02", "New headlines for an old paper. Shorter ones, too.", ["1487958449943-2429e8be8625"], { client: "The Standard", role: "Type and layout" }],
    ["Harambee kit", "Football", "2023-06", "Numbers you can read from the last row.", ["1515886657613-9f3515b0c78f"], { client: "Kenya FA", role: "Lettering" }],
    ["Loud quiet loud", "Posters", "2022-09", "A festival set in one word per poster.", [], { client: "Nyege Nyege", role: "Design" }],
  ],
  jobs: [["Type designer", "Okoro Type", "2019-01", "", "Custom type for people with something to say.", ["Fourteen families released"]], ["Designer", "Dalton Maag", "2016-02", "2018-12", "Kerning. So much kerning."], ["Sign painter", "Self-employed", "2014-05", "2016-01", "Shops and three churches."]],
  skills: [["Type design", "Letters", 100], ["Lettering", "Letters", 90], ["Layout", "Page", 76], ["Arabic", "Script", 62], ["Code", "Screen", 48], ["Patience", "Life", 30]],
  services: [["Custom typeface", "Yours alone, in up to three scripts.", "$14,000", "from", "4 months"], ["Logo", "One word, drawn properly.", "$2,800", "", "3 weeks"], ["Type check", "I look at your fonts and tell you.", "$300"]],
  quotes: [["Our readers wrote in to say the news felt calmer.", "Joe Mutua", "Editor", "The Standard", "1507003211169-0a1dd7228f2d"], ["We lost, but the numbers looked great.", "Amina Yusuf", "Kit manager"]],
  school: [["MA Typeface Design", "University of Reading", "2015-09", "2016-09"]], awards: [["Certificate of excellence", "Type Directors Club", "2025-01"]],
  pubs: [["No Q on my bus", "Eye", "2023-08", "On drawing only what you need."]],
});
