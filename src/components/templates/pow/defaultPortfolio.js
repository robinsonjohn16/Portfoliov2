import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("pow", {
  name: "Rex Castillo", headline: "Comic artist and storyboard maker", tagline: "Give me a boring meeting and I'll draw you a car chase.",
  avatar: "1500648767791-00dcc994a43e", aboutPic: "1541961017774-22349e4a1262", place: "Mexico City, Mexico", open: "Free for one series", years: 12, langs: [["Spanish", "Native"], ["English", "Fluent"]],
  sections: ["hero", "projects", "about", "skills", "testimonials", "experience", "services", "credentials", "publications", "education", "contact"],
  summary: "By day I draw storyboards for adverts. By night I draw a librarian who fights robots.",
  story: "I learned to draw on napkins in my mother's taqueria. Customers paid extra to be the villain.\n\nI ink with a brush, colour on a tablet and hit every deadline. My editor says the last part is the real superpower.",
  points: [["Brush and ink", "mdi:brush"], ["Never missed a deadline", "mdi:alarm"]],
  projects: [
    ["The Librarian", "Series", "2025-02", "She returns books. And punches. Twelve issues and counting.", [], { client: "Panel Press", role: "Writer and artist" }],
    ["Loud Night", "Graphic novel", "2024-05", "One concert, five fans, one very strange encore.", ["1493225457124-a3eb161ffa5f"], { role: "Artist" }],
    ["Fast lane", "Storyboards", "2023-09", "Ninety frames for a car advert, drawn in four days.", ["1492144534655-ae79c964c9d7", "1503376780353-7e6692767b70"], { client: "Omnicom", role: "Storyboards" }],
    ["Paint war", "Short story", "2022-03", "Two rival street painters share a wall.", ["1541961017774-22349e4a1262"], { role: "Writer and artist" }],
  ],
  jobs: [["Comic artist", "Self-employed", "2019-01", "", "Own series, covers and storyboards.", ["The Librarian sold out three times"]], ["Storyboard artist", "Ollin VFX", "2014-05", "2018-12", "Boards for film and television."], ["Illustrator", "El Universal", "2012-02", "2014-04", "A cartoon every day before noon."]],
  skills: [["Action", "Drawing", 98], ["Inking", "Drawing", 94], ["Dialogue", "Story", 80], ["Colour", "Drawing", 86], ["Storyboards", "Story", 92], ["Lettering", "Drawing", 66], ["Pacing", "Story", 90]],
  services: [["Cover", "One big moment, fully inked and coloured.", "$750", "", "10 days"], ["Storyboard", "Clear frames your crew can shoot from.", "$45", "per frame", "2 days for 40"], ["Comic page", "Pencils, inks, colour and letters.", "$380", "per page"]],
  quotes: [["He drew our pitch as a comic. The client asked for issue two.", "Vera Solis", "Creative director", "Omnicom", "1494790108377-be9c29b29330"], ["My students finally visit the library. They ask where the robots are.", "Pablo Ruiz", "School librarian"]],
  school: [["BA Illustration", "UNAM", "2007-08", "2011-06"]], awards: [["Best new series", "La Mole Awards", "2025-03"]],
  pubs: [["The Librarian, volume one", "Panel Press", "2025-02", "Issues one to six."]],
});
