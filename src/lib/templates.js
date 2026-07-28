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
];

export function getTemplateById(id) {
  if (id == null || id === "") return null;
  const key = String(id).trim().toLowerCase();
  return (
    TEMPLATES.find((t) => t.id === key || t.machineName === key) ?? null
  );
}
