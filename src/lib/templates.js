/**
 * Static template catalog for marketing pages (/templates, /payments).
 * Live builder uses GET /api/templates from DB.
 */

export const TEMPLATES = [
  {
    id: "elegance",
    machineName: "elegance",
    name: "Elegance",
    description:
      "Cream and amber, serif accents, generous whitespace. Perfect for designers and writers.",
    image: "https://picsum.photos/seed/elegance/800/600",
  },
  {
    id: "writer",
    machineName: "writer",
    name: "Writer",
    description:
      "Editorial monochrome, Playfair headlines, asymmetric card corners, grayscale image hover.",
    image: "https://picsum.photos/seed/writer/800/600",
  },
  {
    id: "creative",
    machineName: "creative",
    name: "Creative",
    description:
      "Bold orange accents, parallax hero cards, motion-rich layout for designers and makers.",
    image: "https://picsum.photos/seed/creative/800/600",
  },
  {
    id: "care",
    machineName: "care",
    name: "Care",
    description:
      "Soft clinical blues, floating pill nav, portrait hero. Built for doctors, therapists, and clinics.",
    image: "https://picsum.photos/seed/care/800/600",
  },
  {
    id: "atelier",
    machineName: "atelier",
    name: "Atelier",
    description:
      "Gold and copper on near-black, Fraunces serif, film grain, scrolling skills marquee. For studios and craftspeople.",
    image: "https://picsum.photos/seed/atelier/800/600",
  },
  {
    id: "lumen",
    machineName: "lumen",
    name: "Lumen",
    description:
      "Crimson and amber on black, Playfair Display headlines, animated 3D aurora scene. Cinematic and dramatic.",
    image: "https://picsum.photos/seed/lumen/800/600",
  },
  {
    id: "nesh",
    machineName: "nesh",
    name: "Nesh",
    description:
      "Neon yellow on cream, Archivo type, inverted project sections, bold marquee. Loud and brutalist.",
    image: "https://picsum.photos/seed/nesh/800/600",
  },
  {
    id: "nimbus",
    machineName: "nimbus",
    name: "Nimbus",
    description:
      "Sky blues, frosted glass cards, liquid backdrop and ambient blobs. Soft, airy, product-launch feel.",
    image: "https://picsum.photos/seed/nimbus/800/600",
  },
  {
    id: "pulse",
    machineName: "pulse",
    name: "Pulse",
    description:
      "Magenta and cyan on deep violet, Space Grotesk, glassmorphism cards with hover motion. Vibrant and energetic.",
    image: "https://picsum.photos/seed/pulse/800/600",
  },
  {
    id: "reel",
    machineName: "reel",
    name: "Reel",
    description:
      "Warm terracotta on black, Cormorant Garamond serif, film grain and hero overlay. Built for photographers and filmmakers.",
    image: "https://picsum.photos/seed/reel/800/600",
  },
  {
    id: "terminal",
    machineName: "terminal",
    name: "Terminal",
    description:
      "JetBrains Mono, code-editor chrome, line numbers, typewriter hero. Built for developers.",
    image: "https://picsum.photos/seed/terminal/800/600",
  },
  {
    id: "voyage",
    machineName: "voyage",
    name: "Voyage",
    description:
      "Monochrome ink on deep space, Unbounded display type, starfield and fog. For explorers and storytellers.",
    image: "https://picsum.photos/seed/voyage/800/600",
  },
];

export function getTemplateById(id) {
  if (id == null || id === "") return null;
  const key = String(id).trim().toLowerCase();
  return (
    TEMPLATES.find((t) => t.id === key || t.machineName === key) ?? null
  );
}
