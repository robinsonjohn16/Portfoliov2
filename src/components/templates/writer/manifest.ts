export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  // Colors
  backgroundColor: "#181C1A",
  textColor: "#E5E7E5",
  frameColor: "#A3B18A",
  selectionBg: "#A3B18A",
  selectionText: "#181C1A",
  
  // Fonts
  fontSans: "Inter",
  fontSerif: "Playfair Display",
  
  // Radii
  floatingCardTrRadius: "80px",
  floatingCardBlRadius: "20px",
  themeCardTrRadius: "40px",
  themeCardBlRadius: "12px",
  
  // Borders
  frameWidth: "12px",
  borderOpacity: 0.2,
};

export const TEMPLATE_CUSTOMIZATION_FIELDS = [
  { key: "backgroundColor", label: "Background Color", type: "color", group: "Colors" },
  { key: "textColor", label: "Text Color", type: "color", group: "Colors" },
  { key: "frameColor", label: "Frame Color", type: "color", group: "Colors" },
  { key: "selectionBg", label: "Selection Background", type: "color", group: "Colors" },
  { key: "selectionText", label: "Selection Text", type: "color", group: "Colors" },
  
  { key: "fontSans", label: "Sans Serif Font", type: "text", group: "Typography" },
  { key: "fontSerif", label: "Serif Font", type: "text", group: "Typography" },
  
  { key: "floatingCardTrRadius", label: "Floating Card Top-Right Radius", type: "text", group: "Corners" },
  { key: "floatingCardBlRadius", label: "Floating Card Bottom-Left Radius", type: "text", group: "Corners" },
  { key: "themeCardTrRadius", label: "Theme Card Top-Right Radius", type: "text", group: "Corners" },
  { key: "themeCardBlRadius", label: "Theme Card Bottom-Left Radius", type: "text", group: "Corners" },
  
  { key: "frameWidth", label: "Outer Frame Width", type: "text", group: "Layout" },
  { key: "borderOpacity", label: "Border Opacity", type: "number", group: "Colors" },
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    id: "default-sage",
    name: "Default Sage",
    customization: {
      backgroundColor: "#181C1A",
      textColor: "#E5E7E5",
      frameColor: "#A3B18A",
      selectionBg: "#A3B18A",
      selectionText: "#181C1A",
    }
  },
  {
    id: "light-minimal",
    name: "Light Minimal",
    customization: {
      backgroundColor: "#FAFAFA",
      textColor: "#111111",
      frameColor: "#E5E5E5",
      selectionBg: "#111111",
      selectionText: "#FAFAFA",
    }
  },
  {
    id: "dark-minimal",
    name: "Dark Minimal",
    customization: {
      backgroundColor: "#111111",
      textColor: "#FAFAFA",
      frameColor: "#333333",
      selectionBg: "#FAFAFA",
      selectionText: "#111111",
    }
  },
  {
    id: "warm-sand",
    name: "Warm Sand",
    customization: {
      backgroundColor: "#F5F2EB",
      textColor: "#4A4036",
      frameColor: "#DBCBBF",
      selectionBg: "#DBCBBF",
      selectionText: "#4A4036",
    }
  },
  {
    id: "cool-ocean",
    name: "Cool Ocean",
    customization: {
      backgroundColor: "#0F172A",
      textColor: "#F8FAFC",
      frameColor: "#38BDF8",
      selectionBg: "#38BDF8",
      selectionText: "#0F172A",
    }
  },
  {
    id: "high-contrast-neon",
    name: "Neon Tech",
    customization: {
      backgroundColor: "#000000",
      textColor: "#FFFFFF",
      frameColor: "#00FF66",
      selectionBg: "#00FF66",
      selectionText: "#000000",
    }
  }
];
