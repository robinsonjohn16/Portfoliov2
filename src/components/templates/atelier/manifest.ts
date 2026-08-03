export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "primaryColor": "#D9A94B",
  "secondaryColor": "#A8632E",
  "accentColor": "#EFD9A6",
  "backgroundColor": "#0B0908",
  "textColor": "#F5F1EA",
  "textSecondaryColor": "rgba(245, 241, 234, 0.62)",
  "cardBackgroundColor": "#141110",
  "cardBorderColor": "rgba(245, 241, 234, 0.14)",
  "fontFamily": "Fraunces",
  "borderRadius": "4px",
  "showGrain": true,
  "showMarquee": true,
  "marqueeSpeed": 28
};

export const TEMPLATE_CUSTOMIZATION_FIELDS = [
  {
    "key": "primaryColor",
    "label": "Gold Accent",
    "type": "color"
  },
  {
    "key": "secondaryColor",
    "label": "Copper Accent",
    "type": "color"
  },
  {
    "key": "accentColor",
    "label": "Detail Accent",
    "type": "color"
  },
  {
    "key": "backgroundColor",
    "label": "Canvas",
    "type": "color"
  },
  {
    "key": "textColor",
    "label": "Ink",
    "type": "color"
  },
  {
    "key": "textSecondaryColor",
    "label": "Muted Ink",
    "type": "color"
  },
  {
    "key": "cardBackgroundColor",
    "label": "Panel Background",
    "type": "color"
  },
  {
    "key": "cardBorderColor",
    "label": "Hairline",
    "type": "color"
  },
  {
    "key": "fontFamily",
    "label": "Display Typeface",
    "type": "select",
    "options": [
      "Fraunces",
      "Bricolage Grotesque",
      "Instrument Serif"
    ]
  },
  {
    "key": "borderRadius",
    "label": "Corners",
    "type": "select",
    "options": [
      "0px",
      "4px",
      "10px",
      "20px"
    ]
  },
  {
    "key": "showGrain",
    "label": "Film Grain",
    "type": "boolean"
  },
  {
    "key": "showMarquee",
    "label": "Skills Marquee",
    "type": "boolean"
  },
  {
    "key": "marqueeSpeed",
    "label": "Marquee Speed (seconds per loop)",
    "type": "number",
    "min": 10,
    "max": 60,
    "step": 5
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "atelier-gold",
    "name": "Atelier Gold",
    "customization": {
      "primaryColor": "#D9A94B",
      "secondaryColor": "#A8632E",
      "accentColor": "#EFD9A6",
      "backgroundColor": "#0B0908",
      "textColor": "#F5F1EA",
      "textSecondaryColor": "rgba(245, 241, 234, 0.62)",
      "cardBackgroundColor": "#141110",
      "cardBorderColor": "rgba(245, 241, 234, 0.14)"
    }
  },
  {
    "id": "ink-copper",
    "name": "Ink & Copper",
    "customization": {
      "primaryColor": "#B5622E",
      "secondaryColor": "#D9A94B",
      "accentColor": "#E8C48A",
      "backgroundColor": "#0A0A0A",
      "textColor": "#F3EFE8",
      "textSecondaryColor": "rgba(243, 239, 232, 0.6)",
      "cardBackgroundColor": "#151413",
      "cardBorderColor": "rgba(243, 239, 232, 0.14)"
    }
  },
  {
    "id": "ivory-studio",
    "name": "Ivory Studio",
    "customization": {
      "primaryColor": "#B4791E",
      "secondaryColor": "#8B4A24",
      "accentColor": "#D9A94B",
      "backgroundColor": "#F6F1E7",
      "textColor": "#171310",
      "textSecondaryColor": "rgba(23, 19, 16, 0.6)",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "rgba(23, 19, 16, 0.14)"
    }
  },
  {
    "id": "midnight-rose",
    "name": "Midnight Rose",
    "customization": {
      "primaryColor": "#C98A5E",
      "secondaryColor": "#8C4B4B",
      "accentColor": "#E8B7A0",
      "backgroundColor": "#0D0808",
      "textColor": "#F5EEEA",
      "textSecondaryColor": "rgba(245, 238, 234, 0.6)",
      "cardBackgroundColor": "#171010",
      "cardBorderColor": "rgba(245, 238, 234, 0.14)"
    }
  },
  {
    "id": "forest-ledger",
    "name": "Forest Ledger",
    "customization": {
      "primaryColor": "#C9A24B",
      "secondaryColor": "#4B6B4E",
      "accentColor": "#A9C79A",
      "backgroundColor": "#090C09",
      "textColor": "#EFF2EC",
      "textSecondaryColor": "rgba(239, 242, 236, 0.6)",
      "cardBackgroundColor": "#10140F",
      "cardBorderColor": "rgba(239, 242, 236, 0.14)"
    }
  },
  {
    "id": "slate-bronze",
    "name": "Slate Bronze",
    "customization": {
      "primaryColor": "#C08A46",
      "secondaryColor": "#6B6660",
      "accentColor": "#D9C2A0",
      "backgroundColor": "#14120F",
      "textColor": "#F1ECE3",
      "textSecondaryColor": "rgba(241, 236, 227, 0.6)",
      "cardBackgroundColor": "#1C1815",
      "cardBorderColor": "rgba(241, 236, 227, 0.14)"
    }
  }
];
