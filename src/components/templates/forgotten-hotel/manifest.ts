export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#0a0806",
  "textColor": "#e8d5a8",
  "textSecondaryColor": "rgba(232,213,168,0.55)",
  "primaryColor": "#e8d5a8",
  "secondaryColor": "#8a7a5c",
  "accentColor": "#f0e0b8",
  "cardBackgroundColor": "#14100c",
  "cardBorderColor": "rgba(232,213,168,0.18)",
  "bloomEnabled": true,
  "showGrain": true
};

export const TEMPLATE_CUSTOMIZATION_FIELDS = [
  {
    "key": "backgroundColor",
    "label": "Background",
    "type": "color",
    "group": "Colors",
    "description": "Main scene / page background",
    "defaultValue": "#0a0806"
  },
  {
    "key": "textColor",
    "label": "Accent Text",
    "type": "color",
    "group": "Colors",
    "description": "Titles, HUD, and primary type color",
    "defaultValue": "#e8d5a8"
  },
  {
    "key": "textSecondaryColor",
    "label": "Muted Text",
    "type": "color",
    "group": "Colors",
    "description": "Hints, captions, secondary copy",
    "defaultValue": "rgba(232,213,168,0.55)"
  },
  {
    "key": "primaryColor",
    "label": "Primary Accent",
    "type": "color",
    "group": "Colors",
    "description": "Interactive accents and highlights",
    "defaultValue": "#e8d5a8"
  },
  {
    "key": "secondaryColor",
    "label": "Secondary",
    "type": "color",
    "group": "Colors",
    "description": "Supporting metal / panel tone",
    "defaultValue": "#8a7a5c"
  },
  {
    "key": "accentColor",
    "label": "Highlight",
    "type": "color",
    "group": "Colors",
    "description": "Secondary highlight / glow hint",
    "defaultValue": "#f0e0b8"
  },
  {
    "key": "cardBackgroundColor",
    "label": "Panel Background",
    "type": "color",
    "group": "Surface",
    "description": "Overlay panels and modals",
    "defaultValue": "#14100c"
  },
  {
    "key": "cardBorderColor",
    "label": "Panel Border",
    "type": "color",
    "group": "Surface",
    "description": "Hairlines around HUD panels",
    "defaultValue": "rgba(232,213,168,0.18)"
  },
  {
    "key": "bloomEnabled",
    "label": "Enable Bloom (desktop)",
    "type": "boolean",
    "group": "Performance",
    "description": "Post-process bloom on capable desktops only",
    "defaultValue": true
  },
  {
    "key": "showGrain",
    "label": "Film Grain",
    "type": "boolean",
    "group": "Atmosphere",
    "description": "CSS film grain overlay",
    "defaultValue": true
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "amber-noir",
    "name": "Amber Noir",
    "customization": {
      "backgroundColor": "#0a0806",
      "textColor": "#e8d5a8",
      "textSecondaryColor": "rgba(232,213,168,0.55)",
      "primaryColor": "#e8d5a8",
      "secondaryColor": "#8a7a5c",
      "accentColor": "#f0e0b8",
      "cardBackgroundColor": "#14100c",
      "cardBorderColor": "rgba(232,213,168,0.18)"
    }
  },
  {
    "id": "midnight-steel",
    "name": "Midnight Steel",
    "customization": {
      "backgroundColor": "#05070c",
      "textColor": "#c9d4e8",
      "textSecondaryColor": "rgba(201,212,232,0.55)",
      "primaryColor": "#9eb4c8",
      "secondaryColor": "#5a6a7c",
      "accentColor": "#d8e4f0",
      "cardBackgroundColor": "#0c1016",
      "cardBorderColor": "rgba(158,180,200,0.2)"
    }
  },
  {
    "id": "brass-chamber",
    "name": "Brass Chamber",
    "customization": {
      "backgroundColor": "#080604",
      "textColor": "#c9a45b",
      "textSecondaryColor": "rgba(201,164,91,0.55)",
      "primaryColor": "#c9a45b",
      "secondaryColor": "#743d24",
      "accentColor": "#e0c080",
      "cardBackgroundColor": "#120e0a",
      "cardBorderColor": "rgba(201,164,91,0.22)"
    }
  },
  {
    "id": "ink-vault",
    "name": "Ink Vault",
    "customization": {
      "backgroundColor": "#0e1012",
      "textColor": "#e8e4dc",
      "textSecondaryColor": "rgba(232,228,220,0.55)",
      "primaryColor": "#a8b0b8",
      "secondaryColor": "#4a525a",
      "accentColor": "#c8d0d8",
      "cardBackgroundColor": "#16191c",
      "cardBorderColor": "rgba(168,176,184,0.2)"
    }
  },
  {
    "id": "engine-ember",
    "name": "Engine Ember",
    "customization": {
      "backgroundColor": "#0c0906",
      "textColor": "#f0d8a8",
      "textSecondaryColor": "rgba(240,216,168,0.55)",
      "primaryColor": "#e0a860",
      "secondaryColor": "#8a6238",
      "accentColor": "#f8e0b0",
      "cardBackgroundColor": "#16110c",
      "cardBorderColor": "rgba(224,168,96,0.22)"
    }
  },
  {
    "id": "monochrome",
    "name": "Monochrome",
    "customization": {
      "backgroundColor": "#000000",
      "textColor": "#f5f5f5",
      "textSecondaryColor": "rgba(245,245,245,0.55)",
      "primaryColor": "#ffffff",
      "secondaryColor": "#737373",
      "accentColor": "#d4d4d4",
      "cardBackgroundColor": "#0b0b0b",
      "cardBorderColor": "rgba(255,255,255,0.18)"
    }
  }
];
