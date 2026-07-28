export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  primaryColor: "#C026D3",
  secondaryColor: "#06B6D4",
  accentColor: "#F0ABFC",
  backgroundColor: "#0B0014",
  textColor: "#F8F8FF",
  textSecondaryColor: "#A78BCA",
  cardBackgroundColor: "#1A0B2E",
  cardBorderColor: "#2D1B4E",
  fontFamily: "Space Grotesk",
  borderRadius: "24px",
  glassmorphism: true,
  showGridPattern: false,
  cardHoverEffect: true
};

export const TEMPLATE_CUSTOMIZATION_FIELDS = [
  { key: "primaryColor", label: "Primary Accent", type: "color" },
  { key: "secondaryColor", label: "Secondary", type: "color" },
  { key: "accentColor", label: "Highlight", type: "color" },
  { key: "backgroundColor", label: "Background", type: "color" },
  { key: "textColor", label: "Text", type: "color" },
  { key: "textSecondaryColor", label: "Muted Text", type: "color" },
  { key: "cardBackgroundColor", label: "Card Background", type: "color" },
  { key: "cardBorderColor", label: "Card Border", type: "color" },
  { key: "fontFamily", label: "Typography", type: "select", options: ["Inter", "Space Grotesk", "Outfit", "Playfair Display", "JetBrains Mono"] },
  { key: "borderRadius", label: "Card Corners", type: "select", options: ["0px", "8px", "16px", "24px", "32px"] },
  { key: "glassmorphism", label: "Glassmorphism", type: "boolean" },
  { key: "showGridPattern", label: "Background Grid", type: "boolean" },
  { key: "cardHoverEffect", label: "Hover Animation", type: "boolean" }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    id: "neon-night",
    name: "Neon Night",
    primaryColor: "#C026D3",
    secondaryColor: "#06B6D4",
    accentColor: "#F0ABFC",
    backgroundColor: "#0B0014",
    textColor: "#F8F8FF",
    textSecondaryColor: "#A78BCA",
    cardBackgroundColor: "#1A0B2E",
    cardBorderColor: "#2D1B4E"
  },
  {
    id: "synthwave",
    name: "Synthwave",
    primaryColor: "#FF2E97",
    secondaryColor: "#00E0FF",
    accentColor: "#FFD166",
    backgroundColor: "#1A0033",
    textColor: "#FFFFFF",
    textSecondaryColor: "#B19CD9",
    cardBackgroundColor: "#2D004D",
    cardBorderColor: "#4A0080"
  },
  {
    id: "acid",
    name: "Acid",
    primaryColor: "#A3E635",
    secondaryColor: "#22D3EE",
    accentColor: "#FACC15",
    backgroundColor: "#0A0A0A",
    textColor: "#F4F4F5",
    textSecondaryColor: "#A1A1AA",
    cardBackgroundColor: "#18181B",
    cardBorderColor: "#27272A"
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    primaryColor: "#FCE205",
    secondaryColor: "#FF003C",
    accentColor: "#00F0FF",
    backgroundColor: "#050505",
    textColor: "#E0E0E0",
    textSecondaryColor: "#8C8C8C",
    cardBackgroundColor: "#141414",
    cardBorderColor: "#292929"
  },
  {
    id: "deep-ocean",
    name: "Deep Ocean",
    primaryColor: "#00FFCC",
    secondaryColor: "#0066FF",
    accentColor: "#99FFFF",
    backgroundColor: "#000B18",
    textColor: "#F0F8FF",
    textSecondaryColor: "#8AB4F8",
    cardBackgroundColor: "#001A33",
    cardBorderColor: "#003366"
  },
  {
    id: "blood-moon",
    name: "Blood Moon",
    primaryColor: "#FF3366",
    secondaryColor: "#FF9933",
    accentColor: "#FFD699",
    backgroundColor: "#1A0505",
    textColor: "#FFF0F0",
    textSecondaryColor: "#D99C9C",
    cardBackgroundColor: "#330A0A",
    cardBorderColor: "#4D1414"
  }
];
