export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  primaryColor: "#E11D48",
  secondaryColor: "#9F1239",
  accentColor: "#FBBF24",
  backgroundColor: "#0A0A0A",
  textColor: "#F5F5F5",
  textSecondaryColor: "#9CA3AF",
  cardBackgroundColor: "#141414",
  cardBorderColor: "#262626",
  fontFamily: "Playfair Display",
  borderRadius: "0px",
  glassmorphism: false,
  showGridPattern: false,
  cardHoverEffect: true
};

export const TEMPLATE_CUSTOMIZATION_FIELDS = [
  { key:"primaryColor", label:"Primary Accent", type:"color" },
  { key:"secondaryColor", label:"Secondary", type:"color" },
  { key:"accentColor", label:"Highlight", type:"color" },
  { key:"backgroundColor", label:"Background", type:"color" },
  { key:"textColor", label:"Text", type:"color" },
  { key:"textSecondaryColor", label:"Muted Text", type:"color" },
  { key:"cardBackgroundColor", label:"Card Background", type:"color" },
  { key:"cardBorderColor", label:"Card Border", type:"color" },
  { key:"fontFamily", label:"Typography", type:"select", options:["Inter","Space Grotesk","Outfit","Playfair Display","JetBrains Mono"] },
  { key:"borderRadius", label:"Card Corners", type:"select", options:["0px","8px","16px","24px","32px"] },
  { key:"glassmorphism", label:"Glassmorphism", type:"boolean" },
  { key:"showGridPattern", label:"Background Grid", type:"boolean" },
  { key:"cardHoverEffect", label:"Hover Animation", type:"boolean" },
];

export const TEMPLATE_COLOR_PRESETS = [
  { id: "gallery-noir", name: "Gallery Noir", primaryColor: "#E11D48", secondaryColor: "#9F1239", accentColor: "#FBBF24", backgroundColor: "#0A0A0A", textColor: "#F5F5F5", textSecondaryColor: "#9CA3AF", cardBackgroundColor: "#141414", cardBorderColor: "#262626" },
  { id: "warm-film", name: "Warm Film", primaryColor: "#D97706", secondaryColor: "#92400E", accentColor: "#FCD34D", backgroundColor: "#1C1917", textColor: "#FAFAF9", textSecondaryColor: "#A8A29E", cardBackgroundColor: "#292524", cardBorderColor: "#44403C" },
  { id: "ice-blue", name: "Ice Blue", primaryColor: "#38BDF8", secondaryColor: "#0EA5E9", accentColor: "#E0F2FE", backgroundColor: "#0B1120", textColor: "#F1F5F9", textSecondaryColor: "#94A3B8", cardBackgroundColor: "#131C2E", cardBorderColor: "#1E293B" },
  { id: "monochrome", name: "Monochrome", primaryColor: "#FFFFFF", secondaryColor: "#A3A3A3", accentColor: "#525252", backgroundColor: "#000000", textColor: "#FFFFFF", textSecondaryColor: "#737373", cardBackgroundColor: "#0A0A0A", cardBorderColor: "#171717" },
  { id: "emerald-dark", name: "Emerald Dark", primaryColor: "#10B981", secondaryColor: "#047857", accentColor: "#6EE7B7", backgroundColor: "#064E3B", textColor: "#ECFDF5", textSecondaryColor: "#A7F3D0", cardBackgroundColor: "#065F46", cardBorderColor: "#047857" },
  { id: "amethyst", name: "Amethyst", primaryColor: "#8B5CF6", secondaryColor: "#6D28D9", accentColor: "#C4B5FD", backgroundColor: "#2E1065", textColor: "#F5F3FF", textSecondaryColor: "#DDD6FE", cardBackgroundColor: "#4C1D95", cardBorderColor: "#5B21B6" }
];
