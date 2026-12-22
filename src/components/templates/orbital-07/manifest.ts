export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#05070c",
  "textColor": "#c9d4e8",
  "textSecondaryColor": "rgba(201,212,232,0.55)",
  "primaryColor": "#9eb4c8",
  "secondaryColor": "#5a6a7c",
  "accentColor": "#d8e4f0",
  "cardBackgroundColor": "#0c1016",
  "cardBorderColor": "rgba(158,180,200,0.2)",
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
    "defaultValue": "#05070c"
  },
  {
    "key": "textColor",
    "label": "Accent Text",
    "type": "color",
    "group": "Colors",
    "description": "Titles, HUD, and primary type color",
    "defaultValue": "#c9d4e8"
  },
  {
    "key": "textSecondaryColor",
    "label": "Muted Text",
    "type": "color",
    "group": "Colors",
    "description": "Hints, captions, secondary copy",
    "defaultValue": "rgba(201,212,232,0.55)"
  },
  {
    "key": "primaryColor",
    "label": "Primary Accent",
    "type": "color",
    "group": "Colors",
    "description": "Interactive accents and highlights",
    "defaultValue": "#9eb4c8"
  },
  {
    "key": "secondaryColor",
    "label": "Secondary",
    "type": "color",
    "group": "Colors",
    "description": "Supporting metal / panel tone",
    "defaultValue": "#5a6a7c"
  },
  {
    "key": "accentColor",
    "label": "Highlight",
    "type": "color",
    "group": "Colors",
    "description": "Secondary highlight / glow hint",
    "defaultValue": "#d8e4f0"
  },
  {
    "key": "cardBackgroundColor",
    "label": "Panel Background",
    "type": "color",
    "group": "Surface",
    "description": "Overlay panels and modals",
    "defaultValue": "#0c1016"
  },
  {
    "key": "cardBorderColor",
    "label": "Panel Border",
    "type": "color",
    "group": "Surface",
    "description": "Hairlines around HUD panels",
    "defaultValue": "rgba(158,180,200,0.2)"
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
  },
  {
    "id": "archive-moon",
    "name": "Archive Moon",
    "customization": {
      "backgroundColor": "#0a0c10",
      "textColor": "#dce4f0",
      "textSecondaryColor": "rgba(220,228,240,0.55)",
      "primaryColor": "#a8c0e0",
      "secondaryColor": "#4a5a72",
      "accentColor": "#e8f0ff",
      "cardBackgroundColor": "#12161c",
      "cardBorderColor": "rgba(168,192,224,0.2)"
    }
  }
];
