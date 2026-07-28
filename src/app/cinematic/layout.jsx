export const metadata = {
  title: "Reel — Cinematic Portfolio Template",
  description:
    "Portfolify Reel template preview: dark cinematic letterbox, film grain, copper accents.",
};

export default function CinematicLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#050505] text-[#F2EFE9]">{children}</div>
  );
}
