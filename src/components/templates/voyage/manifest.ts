export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#121010",
  "textColor": "#F4F2F0",
  "textSecondaryColor": "rgba(244, 242, 240, 0.55)",
  "primaryColor": "#F4F2F0",
  "accentColor": "#F4F2F0",
  "cardBackgroundColor": "#121010",
  "cardBorderColor": "rgba(244, 242, 240, 0.18)",
  "fontFamily": "Unbounded",
  "borderRadius": "50px",
  "showGrain": true,
  "showStarfield": true,
  "showFog": true,
  "showRibbon": true,
  "journeyLength": 200
};

export const TEMPLATE_CUSTOMIZATION_FIELDS = [
  {
    "key": "backgroundColor",
    "label": "Deep Space",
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
    "key": "primaryColor",
    "label": "Highlight",
    "type": "color"
  },
  {
    "key": "accentColor",
    "label": "Stars & Rules",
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
    "label": "Typography",
    "type": "select",
    "options": [
      "Unbounded",
      "Space Grotesk"
    ]
  },
  {
    "key": "borderRadius",
    "label": "Corners",
    "type": "select",
    "options": [
      "0px",
      "4px",
      "8px",
      "12px",
      "50px"
    ]
  },
  {
    "key": "showGrain",
    "label": "Film Grain",
    "type": "boolean"
  },
  {
    "key": "showStarfield",
    "label": "Starfield",
    "type": "boolean"
  },
  {
    "key": "showFog",
    "label": "Fog Bank",
    "type": "boolean"
  },
  {
    "key": "showRibbon",
    "label": "Name Ribbons",
    "type": "boolean"
  },
  {
    "key": "journeyLength",
    "label": "Scroll Pacing (vh per section)",
    "type": "number",
    "min": 100,
    "max": 400,
    "step": 10
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "void-mono",
    "name": "Void Mono",
    "customization": {
      "backgroundColor": "#121010",
      "textColor": "#F4F2F0",
      "textSecondaryColor": "rgba(244, 242, 240, 0.55)",
      "primaryColor": "#F4F2F0",
      "accentColor": "#F4F2F0",
      "cardBackgroundColor": "#121010",
      "cardBorderColor": "rgba(244, 242, 240, 0.18)"
    }
  },
  {
    "id": "aurora-ice",
    "name": "Aurora Ice",
    "customization": {
      "backgroundColor": "#05080F",
      "textColor": "#E8F1FF",
      "textSecondaryColor": "rgba(232, 241, 255, 0.55)",
      "primaryColor": "#6EA8FE",
      "accentColor": "#9CC6FF",
      "cardBackgroundColor": "#0A1120",
      "cardBorderColor": "rgba(232, 241, 255, 0.16)"
    }
  },
  {
    "id": "ember-dust",
    "name": "Ember Dust",
    "customization": {
      "backgroundColor": "#120A06",
      "textColor": "#FBEDE2",
      "textSecondaryColor": "rgba(251, 237, 226, 0.55)",
      "primaryColor": "#FF7A3D",
      "accentColor": "#FFB07A",
      "cardBackgroundColor": "#1A0E07",
      "cardBorderColor": "rgba(251, 237, 226, 0.16)"
    }
  },
  {
    "id": "moss-signal",
    "name": "Moss Signal",
    "customization": {
      "backgroundColor": "#060F0A",
      "textColor": "#E6F5EA",
      "textSecondaryColor": "rgba(230, 245, 234, 0.55)",
      "primaryColor": "#55E08A",
      "accentColor": "#9BEFB8",
      "cardBackgroundColor": "#0A1710",
      "cardBorderColor": "rgba(230, 245, 234, 0.16)"
    }
  },
  {
    "id": "violet-drift",
    "name": "Violet Drift",
    "customization": {
      "backgroundColor": "#0B0716",
      "textColor": "#F0EAFF",
      "textSecondaryColor": "rgba(240, 234, 255, 0.55)",
      "primaryColor": "#A78BFA",
      "accentColor": "#C9B6FF",
      "cardBackgroundColor": "#130C24",
      "cardBorderColor": "rgba(240, 234, 255, 0.16)"
    }
  },
  {
    "id": "paper-day",
    "name": "Paper Day",
    "customization": {
      "backgroundColor": "#F4F2EE",
      "textColor": "#14100E",
      "textSecondaryColor": "rgba(20, 16, 14, 0.58)",
      "primaryColor": "#14100E",
      "accentColor": "#14100E",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "rgba(20, 16, 14, 0.16)"
    }
  }
];
