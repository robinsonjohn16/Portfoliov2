/**
 * Sample people for the templates whose own fixture is a test fixture or has none.
 * Used by the sample pages (/template-demo/<name>) and by their cover pictures. Everyone here is invented.
 */
import { makeDemo } from "@/components/template-kit/demo";

const PEOPLE = {
  writer: {
    name: "Clara Whitcombe", headline: "Essayist and magazine writer", tagline: "Long pieces about small places.", avatar: "1508214751196-bcfd4ca60f91", place: "Edinburgh, Scotland", open: "Taking two features this spring", years: 16, langs: [["English", "Native"], ["French", "Fluent"]],
    summary: "I write about towns that nobody visits on purpose.", story: "I started on a local paper, covering council meetings and lost dogs. The lost dogs taught me more.\n\nNow I spend a month in a place before I write a line about it.",
    projects: [["The house on Mill Lane", "Essay", "2025-04", "One family, one porch and ninety years of letters.", ["1570129477492-45c003edd2be"], { client: "Granta" }], ["Forty floors up", "Feature", "2024-02", "A week with the people who clean the windows.", ["1534430480872-3498386e7856"], { client: "The Long Read" }], ["Salt", "Book", "2022-09", "A short history of a harbour that closed.", []]],
    jobs: [["Contributing writer", "The Long Read", "2018-01", "", "Four long features a year."], ["Staff reporter", "Border Post", "2010-05", "2017-12", "Courts, councils and flower shows."]],
    skills: [["Reporting", "Writing", 95], ["Interviewing", "Writing", 92], ["Editing", "Desk", 84], ["Archive research", "Desk", 80]],
    services: [["Feature", "Reported and fact checked.", "£1.10", "per word", "6 weeks"], ["Editing", "Honest notes on your draft.", "£480", "per piece", "1 week"]],
    quotes: [["We printed it without cutting a line.", "Tom Hale", "Features editor", "The Long Read"]], school: [["MA English", "University of Glasgow", "2005-09", "2009-06"]], awards: [["Feature writer of the year", "Scottish Press Awards", "2024-05"]], pubs: [["Lost dogs", "Granta", "2023-03", "What a noticeboard says about a town."]],
  },
  creative: {
    name: "Kofi Mensah", headline: "Art director and video editor", tagline: "Colour first, questions later.", avatar: "1463453091185-61582044d556", place: "Accra, Ghana", open: "Open for summer campaigns", years: 9, langs: [["English", "Native"], ["Twi", "Native"]],
    summary: "I make campaigns people send to their friends.", story: "I learned to edit on borrowed laptops in the back of a barber shop.\n\nToday I run a team of three. We shoot, cut and design under one roof.",
    projects: [["Yellow season", "Campaign", "2025-05", "One pair of trousers, eleven courts, no models.", ["1515886657613-9f3515b0c78f"], { client: "Osei Sport" }], ["Take nine", "Short film", "2024-08", "A day on set with everything going wrong.", ["1485846234645-a62644f84728"], { client: "Accra Film Week" }], ["Wash", "Identity", "2023-03", "Ink, water and a very patient printer.", ["1528459801416-a9e53bbf4e17"], { client: "Studio Ama" }]],
    jobs: [["Founder", "Loud Room", "2020-02", "", "Campaigns from idea to final cut."], ["Editor", "Joy TV", "2016-01", "2020-01", "Promos, titles and late nights."]],
    skills: [["Art direction", "Design", 94], ["Editing", "Film", 96], ["Colour grading", "Film", 88], ["Type", "Design", 80]],
    services: [["Campaign", "Idea, shoot and edit.", "$6,500", "from", "5 weeks"], ["Edit only", "Send the footage, get a film.", "$900", "per minute", "1 week"]],
    quotes: [["It sold out before we paid the invoice.", "Efua Osei", "Founder", "Osei Sport"]], school: [["BA Film", "NAFTI", "2012-09", "2015-06"]], awards: [["Best campaign", "Gong Gong Awards", "2025-10"]], pubs: [],
  },
  care: {
    name: "Dr Helena Ruiz", headline: "Family doctor", tagline: "Time to listen, plain answers and same-week visits.", avatar: "1573497019940-1c28c88b4f3e", place: "Valencia, Spain", open: "Accepting new patients", years: 18, langs: [["Spanish", "Native"], ["English", "Fluent"]],
    summary: "Good care starts with being heard.", story: "I have looked after families in the same neighbourhood for eighteen years. Some of my first patients now bring their own children.\n\nAppointments last thirty minutes, because ten was never enough.",
    projects: [["The new practice", "Clinic", "2024-09", "A calm waiting room with daylight and no television.", ["1616486338812-3dadae4b4ace"], { role: "Founder" }], ["Walk with a doctor", "Community", "2023-04", "A slow walk every Saturday. Anyone can join.", []]],
    jobs: [["Lead physician", "Ruiz Family Practice", "2014-03", "", "Care for more than 1,400 families."], ["Physician", "Hospital La Fe", "2007-06", "2014-02", "General medicine and emergency shifts."]],
    skills: [["Family medicine", "Care", 97], ["Child health", "Care", 92], ["Long-term conditions", "Care", 90], ["Preventive care", "Care", 88]],
    services: [["First visit", "Thirty minutes, history and a plan.", "€60", "per visit", "Same week"], ["Yearly check-up", "Tests, results and a clear letter.", "€120", "", "1 hour"], ["Home visit", "For patients who cannot travel.", "€90", "per visit"]],
    quotes: [["She remembered my mother's name after two years.", "Lucía Ferrer", "Patient", ""], ["The first doctor who drew me a picture.", "Pau Vidal", "Patient", ""]], school: [["Doctor of Medicine", "Universitat de València", "1999-09", "2005-06"]], certs: [["Family medicine board", "Spanish Medical College", "2009-05"]], awards: [], pubs: [["Ten minutes is not enough", "Family Practice", "2023-02", "What longer visits change."]],
  },
  atelier: {
    name: "Bram Holloway", headline: "Furniture maker", tagline: "Oak, brass and slow afternoons.", avatar: "1552058544-f2b08422138a", place: "Ghent, Belgium", open: "Two commissions open for autumn", years: 21, langs: [["Dutch", "Native"], ["English", "Fluent"]],
    summary: "A chair should be better after thirty years.", story: "I trained as a boat builder, and I still think in curves that shed water.\n\nEvery piece leaves with the name of the tree it came from.",
    projects: [["The copper table", "Commission", "2025-03", "Hammered by hand over six weeks.", ["1606722590583-6951b5ea92ad"], { client: "Private" }], ["Beam house", "Interior", "2023-10", "Forty metres of joinery without a screw.", ["1589939705384-5185137a7f0f"], { client: "Studio Verhelst" }], ["Red settee", "Collection", "2022-05", "Sprung, not foamed.", ["1567016432779-094069958ea5"]]],
    jobs: [["Owner", "Holloway Atelier", "2011-01", "", "Six people, one long bench."], ["Boat builder", "Scheepswerf Damme", "2003-04", "2010-12", "Wooden hulls and repairs."]],
    skills: [["Joinery", "Hand", 98], ["Steam bending", "Hand", 90], ["Upholstery", "Hand", 78], ["Drawing", "Design", 85]],
    services: [["Commission", "One piece, drawn with you.", "€3,800", "from", "12 weeks"], ["Restoration", "Bring the chair back.", "€95", "per hour"]],
    quotes: [["Our children fight over who gets the table.", "An De Smet", "Client", ""]], school: [["Boat building", "Syntra Bruges", "2000-09", "2003-03"]], awards: [["Craft of the year", "Henry van de Velde", "2023-01"]], pubs: [],
  },
  nesh: {
    name: "Milo Janssen", headline: "Graphic designer", tagline: "Big type. Short meetings.", avatar: "1539571696357-5a69c17a67c6", place: "Amsterdam, Netherlands", open: "Free from September", years: 7, langs: [["Dutch", "Native"], ["English", "Fluent"]],
    summary: "If it works in one colour, it works.", story: "I began with gig posters and never really stopped.\n\nI like clients who say what they mean.",
    projects: [["Fast yellow", "Identity", "2025-02", "A rally with one rule: nobody wears black.", ["1511919884226-fd3cad34687c"], { client: "Zandvoort Rally" }], ["Bloom", "Poster", "2024-04", "Printed on seed paper. Plant it after.", ["1490750967868-88aa4486c946"], { client: "Hortus" }], ["No logo", "Campaign", "2023-06", "A brand that is only a sentence.", []]],
    jobs: [["Independent designer", "Studio Milo", "2021-01", "", "Identities, posters and signs."], ["Designer", "Thonik", "2018-02", "2020-12", "Museums and cities."]],
    skills: [["Type", "Design", 95], ["Identity", "Design", 92], ["Screen print", "Craft", 82], ["Motion", "Design", 70]],
    services: [["Identity", "Name, mark and rules.", "€4,500", "from", "5 weeks"], ["Poster", "One idea, one sheet.", "€850", "", "1 week"]],
    quotes: [["He talked us out of a logo. He was right.", "Sanne Bos", "Director", "Hortus"]], school: [["Graphic Design", "Rietveld Academie", "2013-09", "2017-06"]], awards: [["Best poster", "Dutch Design Awards", "2024-10"]], pubs: [],
  },
  pulse: {
    name: "Ryo Tan", headline: "Creative developer", tagline: "Websites that move for a reason.", avatar: "1543610892-0b1f7e6d8ac1", place: "Singapore", open: "Available from October", years: 8, langs: [["English", "Native"], ["Japanese", "Conversational"]],
    summary: "I build the part people screenshot.", story: "I wrote my first shader to impress a friend. The friend was not impressed, but I was hooked.\n\nNow I work with studios that want speed and motion in the same page.",
    projects: [["Glass keyboard", "Product site", "2025-06", "A keyboard you can type on in the browser.", ["1558655146-9f40138edfeb"], { client: "Keyra", role: "Lead developer" }], ["White watch", "Launch page", "2024-11", "Scroll to wind it. It keeps real time.", ["1523275335684-37898b6baf30"], { client: "Nord" }], ["Night traffic", "Experiment", "2023-07", "City data drawn as light.", []]],
    jobs: [["Independent developer", "Tan Works", "2021-03", "", "Launch sites for product teams."], ["Front-end developer", "Active Theory", "2017-06", "2021-02", "Interactive work for film and music."]],
    skills: [["WebGL", "Graphics", 94], ["React", "Front end", 93], ["Motion", "Design", 88], ["Performance", "Front end", 90]],
    services: [["Launch site", "Design and build with your team.", "$9,000", "from", "6 weeks"], ["Speed review", "A list of what to fix first.", "$700", "fixed", "3 days"]],
    quotes: [["It loads faster than our old logo did.", "Maya Lin", "Head of product", "Keyra"]], school: [["BSc Computer Science", "NUS", "2013-08", "2017-05"]], awards: [["Site of the day", "Awwwards", "2025-06"]], pubs: [],
  },
  voyage: {
    name: "Arjun Mehta", headline: "Travel writer and guide", tagline: "Small groups, long lunches, no umbrellas in the air.", avatar: "1492562080023-ab3db95bfbce", place: "Jaipur, India", open: "Two seats left for November", years: 11, langs: [["Hindi", "Native"], ["English", "Fluent"], ["Japanese", "Conversational"]],
    summary: "I plan trips the way I like to travel: slowly.", story: "I missed a train in Kyoto in 2013 and stayed for a month. That was the start of all this.\n\nI walk every route myself before I take anyone along.",
    projects: [["Kyoto before breakfast", "Walk", "2025-03", "Four mornings, empty streets and very good eggs.", ["1493976040374-85c8e12f0c0e"], { role: "Guide" }], ["Agra at first light", "Day trip", "2024-11", "Arrive before the buses. Leave before the heat.", ["1524492412937-b28074a5d7da"], { role: "Guide" }], ["London by river", "Route", "2024-05", "Twenty-two bridges in two days.", ["1513635269975-59663e0ac1ad"], { role: "Writer" }], ["The quiet beach", "Guide", "2023-01", "I will tell you where, but only in person.", ["1507525428034-b723cf961d3e"]]],
    jobs: [["Founder", "Mehta Walks", "2016-01", "", "Trips for up to eight people."], ["Editor", "Outlook Traveller", "2012-02", "2015-12", "City guides and maps."]],
    skills: [["Route planning", "Travel", 95], ["Story writing", "Words", 90], ["Photography", "Craft", 82], ["Languages", "People", 86]],
    services: [["Private route", "A trip drawn for you, day by day.", "$320", "fixed", "2 weeks"], ["Group walk", "Four mornings, eight people.", "$540", "per person", "4 days"]],
    quotes: [["We still talk about the eggs.", "Joan Ellery", "Traveller", ""]], school: [["BA History", "University of Rajasthan", "2006-07", "2009-05"]], awards: [["Best small tour", "India Travel Awards", "2024-09"]], pubs: [["How to miss a train", "Outlook Traveller", "2023-08", "Notes on getting lost well."]],
  },
  "forgotten-hotel": {
    name: "Julian Marsh", headline: "Hotel designer and host", tagline: "Rooms with a past and very good keys.", avatar: "1556157382-97eda2d62296", place: "Lisbon, Portugal", open: "Opening one house in 2027", years: 13, langs: [["English", "Native"], ["Portuguese", "Fluent"]],
    summary: "I bring tired hotels back without making them new.", story: "I was a night porter for six years. You learn everything about a building at four in the morning.\n\nNow I restore small hotels and train the people who run them.",
    projects: [["Room 12", "Suite", "2025-02", "Restored from one photograph and a guest's memory.", ["1631049307264-da0ec9d70304"], { client: "Hotel Alba" }], ["Casa Branca", "Hotel", "2023-09", "Nine rooms, one pool and no signs.", ["1600596542815-ffad4c1539a9"], { client: "Casa Branca" }], ["The palm court", "Restoration", "2021-06", "We kept the cracks in the tiles.", ["1564013799919-ab600027ffc6"], { client: "Villa Rosa" }]],
    jobs: [["Founder", "Marsh Houses", "2017-04", "", "Five hotels brought back."], ["Night porter", "The Avenida", "2011-01", "2017-03", "Keys, stories and lost umbrellas."]],
    skills: [["Restoration", "Buildings", 93], ["Interiors", "Buildings", 88], ["Hosting", "People", 97], ["Staff training", "People", 85]],
    services: [["House study", "Two nights and an honest report.", "€1,900", "fixed", "2 weeks"], ["Full restoration", "From survey to first guest.", "", "", "14 months"]],
    quotes: [["Guests ask to buy the keys.", "Rita Lopes", "Owner", "Hotel Alba"]], school: [["Hospitality", "Escola do Estoril", "2008-09", "2010-12"]], awards: [["Best small hotel", "Iberian Travel Prize", "2024-03"]], pubs: [["Four in the morning", "Monocle", "2022-11", "What a night porter knows."]],
  },
  "orbital-07": {
    name: "Idris Vale", headline: "Spacecraft systems engineer", tagline: "I keep things working where nobody can reach them.", avatar: "1596075780750-81249df16d19", place: "Toulouse, France", open: "Open to mission reviews", years: 14, langs: [["English", "Native"], ["French", "Fluent"]],
    summary: "Every part has a second plan.", story: "I build power and life support systems for small stations. I like problems that must be solved before launch.\n\nI have spent more nights in simulators than in my own flat.",
    projects: [["Module 07", "Station", "2025-01", "Power for a crew of four, with one battery to spare.", [], { client: "Orbital Union", role: "Lead engineer" }], ["Quiet pump", "Life support", "2023-05", "Half the noise and twice the life.", [], { role: "Designer" }], ["Return path", "Navigation", "2021-08", "A way home that needs no signal.", [], { role: "Systems" }]],
    jobs: [["Lead systems engineer", "Orbital Union", "2018-02", "", "Power and life support for crewed modules."], ["Engineer", "CNES", "2011-09", "2018-01", "Small satellites and ground tests."]],
    skills: [["Power systems", "Hardware", 95], ["Fault planning", "Safety", 97], ["Simulation", "Software", 88], ["Control software", "Software", 84]],
    services: [["Design review", "A written list of what can fail.", "€4,200", "fixed", "2 weeks"]],
    quotes: [["The only launch where nobody called at night.", "Lea Martin", "Flight director", "Orbital Union"]], school: [["MSc Aerospace", "ISAE-SUPAERO", "2006-09", "2011-06"]], certs: [["Crew safety", "ESA", "2016-04"]], awards: [], pubs: [["Plan B is the plan", "Space Systems", "2022-02", "Notes on failing safely."]],
  },
  "clockmakers-paradox": {
    name: "Elias Thorn", headline: "Clockmaker and inventor", tagline: "Everything runs late except the clocks.", avatar: "1522075469751-3a6694fb2f61", place: "Prague, Czechia", open: "Repairs open, commissions from March", years: 26, langs: [["Czech", "Native"], ["English", "Fluent"], ["German", "Fluent"]],
    summary: "Time is only gears you cannot see yet.", story: "My grandfather left me a clock that ran backwards. It took me eleven years to agree with it.\n\nI now build machines that tell time in ways that make people stop.",
    projects: [["The backward clock", "Machine", "2025-04", "Runs in reverse and is never wrong.", [], { role: "Maker" }], ["Tower of Tábor", "Restoration", "2022-10", "Four tonnes, forty wheels and one missing pin.", [], { client: "City of Tábor" }], ["Paper escapement", "Study", "2020-02", "It ticked for nine days.", []]],
    jobs: [["Master clockmaker", "Thorn Workshop", "2005-01", "", "Tower clocks, table clocks and odd ones."], ["Apprentice", "Orloj Workshop", "1999-06", "2004-12", "Oil, brass and patience."]],
    skills: [["Escapements", "Mechanics", 98], ["Brass work", "Mechanics", 94], ["Engraving", "Hand", 83], ["Restoration", "Hand", 92]],
    services: [["Repair", "Cleaned, timed and returned.", "€180", "from", "3 weeks"], ["New clock", "One of one.", "€9,000", "from", "10 months"]],
    quotes: [["It chimed on the hour for the first time since 1911.", "Jana Malá", "Mayor", "Tábor"]], school: [["Horology", "Watchmaking School Prague", "1996-09", "1999-05"]], awards: [["Master of craft", "Czech Guild", "2019-11"]], pubs: [["Eleven years late", "The Horologist", "2021-05", "On clocks that run backwards."]],
  },
  "archive-of-secrets": {
    name: "Vera Lindholm", headline: "Investigative journalist", tagline: "I read the boxes nobody asked for.", avatar: "1524504388940-b1c1722653e1", place: "Stockholm, Sweden", open: "Tips welcome, names protected", years: 12, langs: [["Swedish", "Native"], ["English", "Fluent"]],
    summary: "Most secrets are filed in plain sight.", story: "My first big story came from a mislabelled folder in a town library.\n\nI work slowly, check everything twice and never name a source.",
    projects: [["The Birch files", "Investigation", "2025-03", "Nine hundred pages and one signature that did not fit.", ["1516035069371-29a1b244cc32"], { client: "Dagens Granskning", role: "Lead reporter" }], ["Room without a number", "Podcast", "2023-10", "Six parts about a door that is not on the plans.", [], { role: "Host" }], ["Missing ledger", "Investigation", "2021-04", "We found it in a bakery.", []]],
    jobs: [["Senior reporter", "Dagens Granskning", "2018-05", "", "Long investigations with a team of three."], ["Researcher", "SVT", "2013-01", "2018-04", "Archives and fact checking."]],
    skills: [["Archive research", "Reporting", 97], ["Source protection", "Safety", 95], ["Data work", "Reporting", 84], ["Audio", "Craft", 76]],
    services: [["Talk", "How to read a public record.", "€900", "per evening"]],
    quotes: [["She called me back with my own page number.", "Oskar Lind", "Archivist", "City Archive"]], school: [["MA Journalism", "Stockholm University", "2008-09", "2012-06"]], awards: [["Golden Spade", "FGJ", "2025-04"]], pubs: [["Read the boxes", "Journalisten", "2022-09", "A method for slow reporting."]],
  },
  "museum-of-lost-futures": {
    name: "Henrik Dahl", headline: "Museum curator", tagline: "Exhibitions about the futures we almost had.", avatar: "1560250097-0b93528c311a", place: "Copenhagen, Denmark", open: "Planning shows for 2028", years: 20, langs: [["Danish", "Native"], ["English", "Fluent"]],
    summary: "Yesterday's tomorrow is the best mirror we have.", story: "I collect plans that were never built: moon hotels, sea farms and kitchens that cook alone.\n\nPeople laugh at the first room and go quiet in the last one.",
    projects: [["The last screening", "Exhibition", "2025-02", "A cinema for films that were never made.", ["1489599849927-2ee91cede3ba"], { client: "Museum of Technology", role: "Curator" }], ["Home of 1999", "Exhibition", "2023-06", "A living room as imagined in 1960.", ["1600210492486-724fe5c67fb0"], { role: "Curator" }], ["The white room", "Installation", "2021-09", "Sit down and wait for the future.", ["1598928506311-c55ded91a20c"], { role: "Concept" }]],
    jobs: [["Head curator", "Museum of Technology", "2015-08", "", "Three large shows a year."], ["Curator", "Louisiana", "2006-02", "2015-07", "Design and architecture."]],
    skills: [["Curation", "Museum", 96], ["Object research", "Museum", 91], ["Exhibition design", "Space", 85], ["Writing", "Words", 80]],
    services: [["Exhibition concept", "Theme, objects and route.", "€7,500", "from", "8 weeks"]],
    quotes: [["Our visitors stayed an hour longer.", "Mette Krogh", "Director", "Museum of Technology"]], school: [["MA Art History", "University of Copenhagen", "1999-09", "2005-06"]], awards: [["Exhibition of the year", "Danish Museum Prize", "2024-02"]], pubs: [["Moon hotels", "Politiken", "2023-07", "Why old futures matter."]],
  },
  "the-last-train": {
    name: "Nora Beckett", headline: "Railway photographer", tagline: "I ride to the end of the line and look back.", avatar: "1485893086445-ed75865251e0", place: "York, England", open: "Next journey leaves in May", years: 10, langs: [["English", "Native"], ["Welsh", "Conversational"]],
    summary: "Every line has a last stop. That is where I start.", story: "My father drove trains, and I grew up on platforms with a flask of tea.\n\nI travel closing lines and photograph the people who still use them.",
    projects: [["Freight 40", "Series", "2025-01", "One engine, one winter and the crew that ran it.", ["1474487548417-781cb71495f3"], { client: "Rail Review" }], ["Bridge at Ferndale", "Print", "2023-11", "Two hours of rain for one clear minute.", ["1433086966358-54859d0ed716"]], ["Last stop, first light", "Book", "2022-04", "Thirty stations on their final morning.", []]],
    jobs: [["Photographer", "Independent", "2017-01", "", "Books, prints and magazine work."], ["Picture editor", "Rail Review", "2014-03", "2016-12", "Covers and archive."]],
    skills: [["Photography", "Craft", 95], ["Darkroom", "Craft", 87], ["Interviewing", "People", 82], ["Timetables", "People", 99]],
    services: [["Prints", "Signed, numbered and hand made.", "£140", "from", "2 weeks"], ["Commission", "Your line, before it changes.", "£600", "per day"]],
    quotes: [["She got the signalman to smile. Nobody had.", "Alan Price", "Station master", "Ferndale"]], school: [["BA Photography", "Leeds Arts University", "2010-09", "2013-06"]], awards: [["Photo book of the year", "Northern Press", "2023-02"]], pubs: [["Tea on platform two", "Rail Review", "2022-08", "Growing up beside the line."]],
  },
};

/** The sample for a template, or null when its own defaultPortfolio.js should be used. */
export function getTemplateSample(machineName) {
  const person = PEOPLE[machineName];
  return person ? makeDemo(machineName, person) : null;
}
