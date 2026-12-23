import { makeDemo } from "@/components/template-kit/demo";

export const defaultPortfolio = makeDemo("vinyl", {
  name: "Dez Okafor", headline: "Record producer and mixing engineer", tagline: "Warm drums, honest vocals, tape when it helps.",
  avatar: "1507003211169-0a1dd7228f2d", place: "Lagos and London", open: "Booking sessions for spring", years: 14, langs: [["English", "Native"], ["Igbo", "Fluent"]],
  summary: "I want you to hear the room. If the singer laughed before the take, the laugh stays in.",
  story: "I grew up under my uncle's record stall in Surulere, sorting sevens by the smell of the sleeve.\n\nNow I split the year between two studios. Most of the work is choosing what to leave out.",
  points: [["Records to tape", "mdi:tape-drive"], ["Mixes by ear, not by meter", "mdi:ear-hearing"]],
  projects: [
    ["Sunday Generator", "Album", "2025-02", "Nine songs cut live in four days while the power kept dropping. You can hear the generator on track six.", ["1514320291840-2e0a9bf2a9ae", "1511671782779-c97d3d27a1d4"], { client: "Ayo Bello", role: "Producer" }],
    ["Smoke & Bright", "Live album", "2024-03", "Two nights, one room, no overdubs.", ["1493225457124-a3eb161ffa5f"], { client: "The Marabouts", role: "Mix" }],
    ["First Voice", "EP", "2022-11", "Four songs, one microphone, one singer who had never recorded before.", ["1511671782779-c97d3d27a1d4"], { client: "Temi Ade", role: "Producer" }],
    ["Highlife Sevens", "Reissue", "2021-05", "Twelve lost singles, cleaned up without scrubbing off the life.", [], { role: "Restoration" }],
  ],
  jobs: [["Producer and owner", "Red Room Studio", "2018-03", "", "Tracking, mixing and too much tea.", ["31 records finished here"]], ["Staff engineer", "Strongroom", "2014-01", "2018-02", "Ran sessions for visiting producers."], ["Assistant", "Felabration live crew", "2011-06", "2013-12", "Cables first, then monitors."]],
  skills: [["Mixing", "Studio", 97], ["Drum sound", "Studio", 92], ["Tape", "Studio", 80], ["Vocal coaching", "People", 76], ["Arranging", "Music", 84], ["Bass", "Music", 68], ["Restoration", "Studio", 88]],
  services: [["Mix one song", "Up to 80 tracks, two rounds of notes.", "£420", "per song", "5 days"], ["Produce an EP", "Four songs from demo to master.", "£5,600", "", "4 weeks"], ["Studio day", "The room, the desk and me.", "£640", "per day"]],
  quotes: [["He muted half my tracks and it finally sounded like us.", "Ayo Bello", "Singer", "", "1506794778202-cad84cf45f1d"], ["The live record sounds more like the gig than the gig did.", "Kemi Cole", "Manager", "The Marabouts", "1494790108377-be9c29b29330"]],
  school: [["Sound Engineering", "SAE Institute London", "2009-09", "2011-06"]],
  awards: [["Engineer of the year", "Headies", "2024-04"]],
  pubs: [["Leave the laugh in", "Sound on Sound", "2023-06", "Notes on keeping mistakes."]],
});
