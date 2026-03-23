export const TEMPLATES = [
    {
      id: "t1",
      name: "The Minimalist",
      description: "Clean, typography-focused layout perfect for developers and designers.",
      image: "https://picsum.photos/seed/minimal/800/600",
    },
    {
      id: "t2",
      name: "Creative Studio",
      description: "Bold colors and large imagery for creative professionals.",
      image: "https://picsum.photos/seed/creative/400/300",
    },
    {
      id: "t3",
      name: "Executive",
      description: "Traditional, structured layout for corporate roles.",
      image: "https://picsum.photos/seed/executive/400/300",
    },
    {
      id: "t4",
      name: "Dark Mode Pro",
      description: "Sleek dark theme with neon accents.",
      image: "https://picsum.photos/seed/dark/400/300",
    },
    {
      id: "t5",
      name: "Editorial",
      description: "Magazine-style layout with strong typography.",
      image: "https://picsum.photos/seed/editorial/400/300",
    },
    {
      id: "t6",
      name: "Startup",
      description: "Modern, energetic design for tech founders.",
      image: "https://picsum.photos/seed/startup/400/300",
    },
  ];
  
  export function getTemplateById(id) {
    if (!id) return undefined;
    return TEMPLATES.find((t) => t.id === id);
  }
  