import {
  Cormorant_Garamond,
  Great_Vibes,
  Inter,
} from "next/font/google";
import "./cinemactic.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cin-serif",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-cin-script",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-cin-sans",
  display: "swap",
});

export const metadata = {
  title: "Timothy Alkess — Portfolio 2026",
  description:
    "Cinematography portfolio by Timothy Alkess. Film, color grading, and visual storytelling.",
};

export default function CinemacticLayout({ children }) {
  return (
    <div
      className={`${cormorant.variable} ${greatVibes.variable} ${inter.variable} cin-root`}
    >
      {children}
    </div>
  );
}
