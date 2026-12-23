import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("monolith", {
  name: "Tomas Brandt", headline: "Architect of public buildings", tagline: "Libraries, stations and theatres that a city can lean on.",
  avatar: "1500648767791-00dcc994a43e", place: "Rotterdam, Netherlands", open: "Taking two commissions for 2027", years: 19, langs: [["Dutch", "Native"], ["English", "Fluent"]],
  summary: "I design buildings that will outlive their first purpose. A good plan still works when the people inside it change.",
  story: "I started on site, checking concrete pours at six in the morning, and I still draw with the pour in mind.\n\nThe studio is four people. We take on few projects and stay until the doors open.",
  points: [["Public work only", "mdi:bank"], ["On site every week", "mdi:hard-hat"]],
  projects: [
    ["Harbour Library", "Culture", "2024-05", "Three reading halls folded around a public stair. The stair is open all night, even when the library is shut.", ["1487958449943-2429e8be8625", "1511818966892-d7d671e672a2", "1518005020951-eccb494ad742"], { client: "City of Rotterdam", role: "Lead architect" }],
    ["Maas Towers", "Housing", "2021-09", "Two towers share one garden on the eleventh floor. Every flat has a corner window.", ["1518005020951-eccb494ad742", "1486406146926-c627a92ad1ab"], { client: "Woonstad", role: "Design partner" }],
    ["Court Nine", "Civic", "2018-03", "A courthouse with daylight in every room, including the cells.", ["1486406146926-c627a92ad1ab"], { role: "Project architect" }],
  ],
  jobs: [["Founder", "Studio Brandt", "2016-01", "", "Public buildings from first sketch to opening day.", ["Won four of nine open competitions"]], ["Project architect", "Kade & Ruys", "2010-02", "2015-12", "Ran the courthouse and two schools."], ["Site engineer", "Volker Civil", "2007-06", "2010-01", "Checked formwork and pours on three bridges."]],
  skills: [["Concrete detailing", "Building", 96], ["Public briefs", "Planning", 88], ["Daylight studies", "Planning", 80], ["Site supervision", "Building", 92], ["Rhino", "Tools", 74], ["Model making", "Tools", 66]],
  services: [["New building", "From site study to opening day.", "", "", "18 to 40 months"], ["Second opinion", "A week with your plans and a written answer.", "€4,800", "fixed", "1 week"], ["Reuse study", "What the building you have could become.", "€9,500", "fixed", "5 weeks"]],
  quotes: [["The stair was the most argued-over line in the budget. It is now the reason people come.", "Anouk Visser", "City librarian", "Rotterdam", "1438761681033-6461ffad8d80"], ["He told us not to build. Then he showed us what we already had.", "Joris Maat", "Director", "Woonstad"]],
  school: [["MSc Architecture", "TU Delft", "2001-09", "2007-05"]],
  certs: [["Registered architect", "Architectenregister", "2009-01"]], awards: [["Best public building", "Dutch Building Prize", "2024-11"]],
  pubs: [["The stair belongs to the street", "Building Review", "2024-08", "Why public stairs should never be locked."]],
});
