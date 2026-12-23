import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("airmail", {
  name: "Ines Carvalho", headline: "Travel photographer and slow traveller", tagline: "I take the train, the ferry and the long way round.",
  avatar: "1529626455594-4ff0802cfb7e", aboutPic: "1469854523086-cc02fe5d8800", place: "Porto, Portugal", open: "On the road until May, reading mail", years: 15, langs: [["Portuguese", "Native"], ["English", "Fluent"], ["Italian", "Good"]],
  sections: ["hero", "projects", "experience", "about", "skills", "testimonials", "services", "publications", "credentials", "education", "contact"],
  summary: "I have not flown since 2016. It is the best thing that ever happened to my pictures.",
  story: "I used to visit nine countries in nine days. I came home with nine thousand photographs and no stories.\n\nNow I stay three weeks and write everything down. Magazines wait for me. Mostly.",
  points: [["Travels by land and sea", "mdi:train"], ["Shoots on film and digital", "mdi:camera"]],
  projects: [
    ["The long lake", "Magazine story", "2025-06", "Twelve mornings on the same wooden boat.", [], { client: "Condé Nast Traveller", role: "Photographs and words" }],
    ["Above the clouds", "Book", "2024-10", "Mountain huts and the people who stay all winter.", ["1519681393784-d120267933ba"], { client: "Taschen", role: "Photographer" }],
    ["Night trains", "Exhibition", "2023-04", "Forty portraits between midnight and Vienna.", ["1499856871958-5b9627545d1a"], { role: "Photographer" }],
    ["Table for one", "Magazine story", "2022-08", "What people cook when nobody else is home.", ["1565299624946-b28f40a0ae38"], { client: "Kinfolk", role: "Photographs" }],
  ],
  jobs: [["Freelance photographer", "Self-employed", "2016-03", "", "Magazine stories, books and the odd wedding on an island.", ["Two books, one in its third printing"]], ["Staff photographer", "Público", "2011-01", "2016-02", "News in the morning, travel at the weekend."]],
  skills: [["Portraits", "Camera", 96], ["Landscape", "Camera", 93], ["Writing", "Words", 85], ["Film", "Darkroom", 88], ["Editing", "Desk", 74], ["Maps", "Road", 60]],
  services: [["Magazine story", "Photographs and two thousand words from one place.", "€3,200", "", "4 weeks"], ["Hotel or island", "A week with you, sixty finished pictures.", "€4,500", "plus the ferry"], ["Prints", "Signed, on cotton paper.", "€140", "each"]],
  quotes: [["She sent one picture a day by post. Our office stopped working at eleven to wait for it.", "Rob Hale", "Picture editor", "Traveller"], ["Ines saw our island better than we do.", "Kosta Vlahos", "Hotel owner"]],
  school: [["BA Photography", "ESMAE Porto", "2006-09", "2010-06"]], awards: [["Travel photographer of the year", "TPOTY", "2024-12"]],
  pubs: [["Above the clouds", "Taschen", "2024-10", "A winter in nine mountain huts."]],
});
