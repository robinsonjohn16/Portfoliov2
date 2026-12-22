export const metadata = {
  title: "The Museum of Lost Futures",
  description:
    "Every future was once an invention. An immersive 3D museum of impossible technology from alternate timelines.",
};

export default function MuseumLayout({ children }) {
  return (
    <div className="molf-root min-h-screen bg-black text-[#e8dfd0] antialiased">
      {children}
    </div>
  );
}
