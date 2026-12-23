import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("departures", {
  name: "Nadia Haddad", headline: "Travel photographer and writer", tagline: "Slow trips to places without an airport shuttle.",
  avatar: "1487412720507-e7ab37603c6f", aboutPic: "1476514525535-07fb3b4ae5f1", place: "Beirut, Lebanon", open: "Next trip leaves in April", years: 12, langs: [["Arabic", "Native"], ["French", "Fluent"], ["English", "Fluent"]],
  sections: ["hero", "about", "projects", "experience", "skills", "services", "testimonials", "publications", "credentials", "education", "contact"],
  summary: "I go for three weeks, not three days. The good pictures start after the second time you get lost.",
  story: "I began with a borrowed camera on the ferry to Tripoli, taking pictures of people asleep.\n\nToday I shoot and write for magazines, small hotels and tourist boards that want visitors to stay longer and tread lighter.",
  points: [["Travels by train where it can", "mdi:train"], ["Words and pictures together", "mdi:camera"]],
  projects: [
    ["Lake above the clouds", "Magazine", "2025-06", "Eleven days in the Dolomites with the last boat builder on Lago di Braies.", ["1476514525535-07fb3b4ae5f1", "1501785888041-af3ef285b470"], { client: "Sidetracked", role: "Photos and text" }],
    ["The quiet side of Skye", "Book", "2024-09", "One road, forty weather changes a day.", ["1470071459604-3b5ec3a7fe05"], { role: "Author" }],
    ["Pink hour", "Series", "2023-08", "The same lake at the same time, for thirty mornings.", ["1493246507139-91e8fad9978e"], { client: "Travel Alberta", role: "Photography" }],
    ["Trees that remember", "Essay", "2022-05", "Walking a forest with the woman who planted half of it.", ["1441974231531-c6227db76b6e"], { client: "Emergence", role: "Photos and text" }],
  ],
  jobs: [["Independent photographer", "Self-employed", "2017-01", "", "Magazine stories, books and commissions on four continents.", ["Two books in print"]], ["Staff photographer", "L'Orient-Le Jour", "2013-03", "2016-12", "News, portraits and the weekend travel page."]],
  skills: [["Landscape", "Photo", 96], ["Portrait", "Photo", 88], ["Travel writing", "Words", 90], ["Editing", "Words", 82], ["Drone", "Photo", 70], ["Trip planning", "Field", 92]],
  services: [["Magazine story", "Eight to twelve pictures and 1,500 words.", "$3,200", "plus travel", "4 weeks"], ["Hotel shoot", "Rooms, food, people and the walk to the beach.", "$1,900", "per day", "2 to 3 days"], ["Print", "Signed, on cotton paper, up to one metre wide.", "from $180", ""]],
  quotes: [["She sent a story about a lake and we got letters about the boatman.", "Alex Roddie", "Editor", "Sidetracked", "1500648767791-00dcc994a43e"], ["Guests now ask for the room from her picture.", "Lina Aoun", "Owner", "Beit Douma"]],
  school: [["BA Photography", "ALBA, Beirut", "2009-09", "2012-06"]],
  awards: [["Travel series of the year", "Siena Photo Awards", "2024-10"]],
  pubs: [["The quiet side of Skye", "Hoxton Mini Press", "2024-09", "A photo book in forty weathers."], ["Slow is a distance", "Emergence", "2022-05", "An essay on walking pace."]],
});
