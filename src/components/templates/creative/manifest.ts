export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  primaryColor: "#EA5231",
  secondaryColor: "#2A2850",
  accentColor: "#10B981",
  backgroundColor: "#FFFFFF",
  textColor: "#000000",
  textSecondaryColor: "#545454",
  cardBackgroundColor: "#FFFFFF",
  cardBorderColor: "#F3F4F6",
  fontFamily: "Inter",
  borderRadius: "24px",
  glassmorphism: false,
  showGridPattern: true,
  cardHoverEffect: true
};

export const TEMPLATE_CUSTOMIZATION_FIELDS = [
  { key: "primaryColor", label: "Primary Accent (Orange)", type: "color" },
  { key: "secondaryColor", label: "Secondary Color (Purple-Navy)", type: "color" },
  { key: "accentColor", label: "Highlight Color (Green)", type: "color" },
  { key: "backgroundColor", label: "Main Background", type: "color" },
  { key: "textColor", label: "Main Text Color", type: "color" },
  { key: "textSecondaryColor", label: "Secondary Text Color", type: "color" },
  { key: "cardBackgroundColor", label: "Card Background Color", type: "color" },
  { key: "cardBorderColor", label: "Card Border Color", type: "color" },
  { key: "fontFamily", label: "Typography Style", type: "select", options: ["Inter", "Space Grotesk", "Outfit", "Playfair Display", "JetBrains Mono"] },
  { key: "borderRadius", label: "Card Corners", type: "select", options: ["0px", "8px", "16px", "24px", "32px"] },
  { key: "glassmorphism", label: "Glassmorphism Look", type: "boolean" },
  { key: "showGridPattern", label: "Show Visual Background Grid", type: "boolean" },
  { key: "cardHoverEffect", label: "Enriched Hover Animation", type: "boolean" }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    name: "Aaradhya Classic",
    primaryColor: "#EA5231",
    secondaryColor: "#2A2850",
    accentColor: "#10B981",
    backgroundColor: "#FFFFFF",
    textColor: "#000000",
    textSecondaryColor: "#545454",
    cardBackgroundColor: "#FFFFFF",
    cardBorderColor: "#F3F4F6"
  },
  {
    name: "Cyber Punk",
    primaryColor: "#FF007F",
    secondaryColor: "#00F0FF",
    accentColor: "#E000FF",
    backgroundColor: "#0B0B0F",
    textColor: "#FFFFFF",
    textSecondaryColor: "#A0A0A9",
    cardBackgroundColor: "#12121A",
    cardBorderColor: "#1F1F2E"
  },
  {
    name: "Minimalist Slate",
    primaryColor: "#0F172A",
    secondaryColor: "#475569",
    accentColor: "#64748B",
    backgroundColor: "#F8FAFC",
    textColor: "#0F172A",
    textSecondaryColor: "#64748B",
    cardBackgroundColor: "#FFFFFF",
    cardBorderColor: "#E2E8F0"
  },
  {
    name: "Emerald Glow",
    primaryColor: "#059669",
    secondaryColor: "#065F46",
    accentColor: "#D1FAE5",
    backgroundColor: "#F0FDF4",
    textColor: "#064E3B",
    textSecondaryColor: "#047857",
    cardBackgroundColor: "#FFFFFF",
    cardBorderColor: "#DCFCE7"
  },
  {
    name: "Warm Desert",
    primaryColor: "#D97706",
    secondaryColor: "#78350F",
    accentColor: "#FBBF24",
    backgroundColor: "#FFFBEB",
    textColor: "#451A03",
    textSecondaryColor: "#92400E",
    cardBackgroundColor: "#FFFFFF",
    cardBorderColor: "#FEF3C7"
  },
  {
    name: "Cosmic Twilight",
    primaryColor: "#8B5CF6",
    secondaryColor: "#1E1B4B",
    accentColor: "#C084FC",
    backgroundColor: "#030014",
    textColor: "#F3F4F6",
    textSecondaryColor: "#9CA3AF",
    cardBackgroundColor: "#0C0A21",
    cardBorderColor: "#1D1A39"
  },
  {
    name: "Forest Eco",
    primaryColor: "#15803D",
    secondaryColor: "#1E293B",
    accentColor: "#22C55E",
    backgroundColor: "#F8FAF6",
    textColor: "#0F172A",
    textSecondaryColor: "#475569",
    cardBackgroundColor: "#FFFFFF",
    cardBorderColor: "#E2E8F0"
  }
];
