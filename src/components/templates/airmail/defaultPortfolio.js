import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("airmail", {
  name: "Ines Carvalho", headline: "Travel photographer and slow traveller", tagline: "I take the train, the ferry and the long way round.",
  avatar: "1544005313-94ddf0286df2", aboutPic: "1501785888041-af3ef285b470", place: "Porto, Portugal", open: "On the road until May, reading mail", years: 15, langs: [["Portuguese", "Native"], ["English", "Fluent"], ["Italian", "Good"]],
  sections: ["hero", "projects", "experience", "about", "skills", "testimonials", "services", "publications", "credentials", "education", "contact"],
  summary: "I have not flown since 2016. It is the best thing that ever happened to my pictures.",
  story: "I used to visit nine countries in nine days. I came home with nine thousand photographs and no stories.\n\nNow I stay three weeks and write everything down. Magazines wait for me. Mostly.",
  points: [["Travels by land and sea", "mdi:train"], ["Shoots on film and digital", "mdi:camera"]],
  projects: [
    ["The long lake", "Magazine story", "2025-06", "Twelve mornings on the same wooden boat.", ["1476514525535-07fb3b4ae5f1"], { client: "Condé Nast Traveller", role: "Photographs and words" }],
    ["Above the clouds", "Book", "2024-10", "Mountain huts and the people who stay all winter.", ["1470071459604-3b5ec3a7fe05"], { client: "Taschen", role: "Photographer" }],
    ["Night trains", "Exhibition", "2023-04", "Forty portraits between midnight and Vienna.", [], { role: "Photographer" }],
    ["Table for one", "Magazine story", "2022-08", "What people cook when nobody else is home.", ["1540189549336-e6e99c3679fe"], { client: "Kinfolk", role: "Photographs" }],
  ],
  jobs: [["Freelance photographer", "Self-employed", "2016-03", "", "Magazine stories, books and the odd wedding on an island.", ["Two books, one in its third printing"]], ["Staff photographer", "Público", "2011-01", "2016-02", "News in the morning, travel at the weekend."]],
  skills: [["Portraits", "Camera", 96], ["Landscape", "Camera", 93], ["Writing", "Words", 85], ["Film", "Darkroom", 88], ["Editing", "Desk", 74], ["Maps", "Road", 60]],
  services: [["Magazine story", "Photographs and two thousand words from one place.", "€3,200", "", "4 weeks"], ["Hotel or island", "A week with you, sixty finished pictures.", "€4,500", "plus the ferry"], ["Prints", "Signed, on cotton paper.", "€140", "each"]],
  quotes: [["She sent one picture a day by post. Our office stopped working at eleven to wait for it.", "Rob Hale", "Picture editor", "Traveller", "1507003211169-0a1dd7228f2d"], ["Ines saw our island better than we do.", "Kosta Vlahos", "Hotel owner"]],
  school: [["BA Photography", "ESMAE Porto", "2006-09", "2010-06"]], awards: [["Travel photographer of the year", "TPOTY", "2024-12"]],
  pubs: [["Above the clouds", "Taschen", "2024-10", "A winter in nine mountain huts."]],
});
