/** Google Fonts axis strings. A family must be listed here before a template can load it. */
const AXES = {
  "Abril Fatface": "", "Alfa Slab One": "", "Anton": "", "Archivo": ":wdth,wght@62..125,100..900",
  "Archivo Black": "", "Atkinson Hyperlegible": ":wght@400;700", "Bagel Fat One": "", "Bangers": "",
  "Barlow": ":wght@400;500;600;700", "Barlow Condensed": ":wght@400;500;600;700;800",
  "Baskervville": ":wght@400..700", "Big Shoulders Display": ":wght@300..900", "Bodoni Moda": ":ital,opsz,wght@0,6..96,400..900;1,6..96,400..900",
  "Bowlby One": "", "Bricolage Grotesque": ":opsz,wght@12..96,200..800", "Bungee": "", "Bungee Shade": "",
  "Cabin Condensed": ":wght@400;500;600;700", "Caveat": ":wght@400..700", "Chango": "", "Chivo Mono": ":wght@300..700",
  "Cinzel": ":wght@400..900", "Comic Neue": ":wght@400;700", "Courier Prime": ":wght@400;700", "DM Mono": ":wght@400;500",
  "DM Sans": ":wght@300..800", "DotGothic16": "", "EB Garamond": ":ital,wght@0,400..800;1,400..800",
  "Familjen Grotesk": ":wght@400..700", "Figtree": ":wght@300..900", "Fraunces": ":opsz,wght,SOFT,WONK@9..144,100..900,0..100,0..1",
  "Gloock": "", "Hanken Grotesk": ":wght@200..900", "IBM Plex Mono": ":wght@400;500;600", "IBM Plex Sans": ":wght@400;500;600;700",
  "Instrument Sans": ":wdth,wght@75..100,400..700", "Instrument Serif": ":ital@0;1", "Italiana": "", "Jost": ":wght@300..900",
  "Karla": ":wght@300..800", "Kalam": ":wght@400;700", "Lexend": ":wght@200..900", "Libre Caslon Condensed": ":wght@400..700",
  "Libre Caslon Text": ":ital,wght@0,400;0,700;1,400", "Libre Franklin": ":wght@300..900", "Lilita One": "", "Limelight": "",
  "Londrina Solid": ":wght@300;400;900", "Manrope": ":wght@300..800", "Monoton": "", "Newsreader": ":ital,opsz,wght@0,6..72,300..700;1,6..72,300..700",
  "Nunito": ":wght@300..900", "Nunito Sans": ":wght@300..900", "Old Standard TT": ":ital,wght@0,400;0,700;1,400", "Oswald": ":wght@300..700",
  "Outfit": ":wght@200..900", "Overpass": ":wght@300..900", "Oxanium": ":wght@300..800", "Patrick Hand": "", "Permanent Marker": "",
  "Petrona": ":wght@300..900", "Pixelify Sans": ":wght@400..700", "Playfair Display SC": ":wght@400;700;900", "Poiret One": "", "Press Start 2P": "",
  "Public Sans": ":wght@300..900", "Ranchers": "", "Red Hat Display": ":wght@300..900", "Red Hat Text": ":wght@300..700", "Righteous": "",
  "Roboto Flex": ":opsz,wdth,wght@8..144,25..151,100..1000", "Rozha One": "", "Rubik": ":wght@300..900", "Rubik Mono One": "",
  "Rye": "", "Saira Extra Condensed": ":wght@300;400;500;600;700;800;900", "Schibsted Grotesk": ":wght@400..900", "Share Tech Mono": "", "Shrikhand": "",
  "Silkscreen": ":wght@400;700", "Sixtyfour": "", "Sora": ":wght@200..800", "Space Mono": ":wght@400;700", "Special Elite": "",
  "Spectral": ":ital,wght@0,300;0,400;0,600;1,400", "Staatliches": "", "Syne": ":wght@400..800", "Tilt Neon": "", "Tilt Warp": "",
  "Titan One": "", "UnifrakturCook": ":wght@700", "Unica One": "", "VT323": "", "Vast Shadow": "", "Work Sans": ":wght@300..900",
  "Yatra One": "", "Yeseva One": "", "Young Serif": "", "Zilla Slab": ":wght@400;500;600;700", "Zen Antique": "", "Rakkas": "", "Mukta": ":wght@300;400;500;600;700;800",
};

export function fontHref(families) {
  const known = [...new Set(families)].filter((f) => f in AXES);
  if (!known.length) return null;
  const q = known.map((f) => `family=${f.replace(/ /g, "+")}${AXES[f]}`).join("&");
  return `https://fonts.googleapis.com/css2?${q}&display=swap`;
}
