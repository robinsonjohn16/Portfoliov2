export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#7CCBFF",
  "textColor": "#14121F",
  "textSecondaryColor": "#2F2B4A",
  "cardBackgroundColor": "#FFF8E3",
  "cardBorderColor": "#14121F",
  "primaryColor": "#E03A3E",
  "secondaryColor": "#3FA34D",
  "accentColor": "#FFD23F",
  "displayFont": "Press Start 2P",
  "playable": true
};

export const TEMPLATE_CUSTOMIZATION_FIELDS = [
  {
    "key": "backgroundColor",
    "label": "Background",
    "type": "color",
    "group": "Colours"
  },
  {
    "key": "textColor",
    "label": "Text",
    "type": "color",
    "group": "Colours"
  },
  {
    "key": "textSecondaryColor",
    "label": "Quiet text",
    "type": "color",
    "group": "Colours"
  },
  {
    "key": "cardBackgroundColor",
    "label": "Panel",
    "type": "color",
    "group": "Colours"
  },
  {
    "key": "cardBorderColor",
    "label": "Panel border",
    "type": "color",
    "group": "Colours"
  },
  {
    "key": "primaryColor",
    "label": "Main colour",
    "type": "color",
    "group": "Colours"
  },
  {
    "key": "secondaryColor",
    "label": "Second colour",
    "type": "color",
    "group": "Colours"
  },
  {
    "key": "accentColor",
    "label": "Third colour",
    "type": "color",
    "group": "Colours"
  },
  {
    "key": "displayFont",
    "label": "Headline font",
    "type": "select",
    "group": "Type",
    "options": [
      "Press Start 2P",
      "Silkscreen",
      "Pixelify Sans"
    ]
  },
  {
    "group": "Details",
    "key": "playable",
    "label": "Arrow keys",
    "type": "boolean",
    "description": "Visitors can move the hero with the arrow keys"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "world-one",
    "name": "World one",
    "customization": {
      "backgroundColor": "#7CCBFF",
      "textColor": "#14121F",
      "textSecondaryColor": "#2F2B4A",
      "cardBackgroundColor": "#FFF8E3",
      "cardBorderColor": "#14121F",
      "primaryColor": "#E03A3E",
      "secondaryColor": "#3FA34D",
      "accentColor": "#FFD23F"
    }
  },
  {
    "id": "sunset-world",
    "name": "Sunset world",
    "customization": {
      "backgroundColor": "#FFB27A",
      "textColor": "#1F0F1C",
      "textSecondaryColor": "#4F2F3F",
      "cardBackgroundColor": "#FFF4E3",
      "cardBorderColor": "#1F0F1C",
      "primaryColor": "#C92C4B",
      "secondaryColor": "#6B8E3A",
      "accentColor": "#FFE066"
    }
  },
  {
    "id": "ice-world",
    "name": "Ice world",
    "customization": {
      "backgroundColor": "#CDEBFA",
      "textColor": "#10203A",
      "textSecondaryColor": "#394D70",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#10203A",
      "primaryColor": "#D43D6A",
      "secondaryColor": "#4C9FB8",
      "accentColor": "#FFE27A"
    }
  },
  {
    "id": "candy-world",
    "name": "Candy world",
    "customization": {
      "backgroundColor": "#FFC2DD",
      "textColor": "#2B1030",
      "textSecondaryColor": "#613F63",
      "cardBackgroundColor": "#FFF7FB",
      "cardBorderColor": "#2B1030",
      "primaryColor": "#D6247A",
      "secondaryColor": "#3FA98C",
      "accentColor": "#FFE45C"
    }
  },
  {
    "id": "swamp-world",
    "name": "Swamp world",
    "customization": {
      "backgroundColor": "#B9D98A",
      "textColor": "#14200F",
      "textSecondaryColor": "#3B4D2F",
      "cardBackgroundColor": "#FBFBE6",
      "cardBorderColor": "#14200F",
      "primaryColor": "#C4431C",
      "secondaryColor": "#4E7F33",
      "accentColor": "#FFD447"
    }
  },
  {
    "id": "moon-world",
    "name": "Moon world",
    "customization": {
      "backgroundColor": "#B9B7E8",
      "textColor": "#15122E",
      "textSecondaryColor": "#403B68",
      "cardBackgroundColor": "#F7F5FF",
      "cardBorderColor": "#15122E",
      "primaryColor": "#C73A6B",
      "secondaryColor": "#6B5FB0",
      "accentColor": "#FFE169"
    }
  }
];
