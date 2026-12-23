export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#FFC72C",
  "textColor": "#15161A",
  "textSecondaryColor": "#3B3410",
  "cardBackgroundColor": "#15161A",
  "cardBorderColor": "#3A3C43",
  "primaryColor": "#FFC72C",
  "secondaryColor": "#F7F4EA",
  "accentColor": "#35D07F",
  "displayFont": "Barlow Condensed",
  "flapMotion": true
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
      "Barlow Condensed",
      "Oswald",
      "Saira Extra Condensed"
    ]
  },
  {
    "group": "Details",
    "key": "flapMotion",
    "label": "Flap motion",
    "type": "boolean",
    "description": "Letters flip into place on load"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "terminal",
    "name": "Terminal",
    "customization": {
      "backgroundColor": "#FFC72C",
      "textColor": "#15161A",
      "textSecondaryColor": "#3B3410",
      "cardBackgroundColor": "#15161A",
      "cardBorderColor": "#3A3C43",
      "primaryColor": "#FFC72C",
      "secondaryColor": "#F7F4EA",
      "accentColor": "#35D07F"
    }
  },
  {
    "id": "orly-blue",
    "name": "Orly blue",
    "customization": {
      "backgroundColor": "#8EC5FF",
      "textColor": "#0B1526",
      "textSecondaryColor": "#1F3552",
      "cardBackgroundColor": "#0B1526",
      "cardBorderColor": "#2C3E5A",
      "primaryColor": "#8EC5FF",
      "secondaryColor": "#F2F7FF",
      "accentColor": "#FFB84D"
    }
  },
  {
    "id": "tangerine",
    "name": "Tangerine",
    "customization": {
      "backgroundColor": "#FF8A3D",
      "textColor": "#1A120D",
      "textSecondaryColor": "#40230F",
      "cardBackgroundColor": "#1A120D",
      "cardBorderColor": "#46362C",
      "primaryColor": "#FFA25F",
      "secondaryColor": "#FFF3E8",
      "accentColor": "#7CE0D3"
    }
  },
  {
    "id": "mint-gate",
    "name": "Mint gate",
    "customization": {
      "backgroundColor": "#8FE0C0",
      "textColor": "#0D1B17",
      "textSecondaryColor": "#1F4437",
      "cardBackgroundColor": "#0D1B17",
      "cardBorderColor": "#2D463E",
      "primaryColor": "#8FE0C0",
      "secondaryColor": "#F1FBF7",
      "accentColor": "#FFD166"
    }
  },
  {
    "id": "rose-lounge",
    "name": "Rose lounge",
    "customization": {
      "backgroundColor": "#FFA8B8",
      "textColor": "#221019",
      "textSecondaryColor": "#55283A",
      "cardBackgroundColor": "#221019",
      "cardBorderColor": "#4F3340",
      "primaryColor": "#FFA8B8",
      "secondaryColor": "#FFF2F4",
      "accentColor": "#FFE066"
    }
  },
  {
    "id": "concrete",
    "name": "Concrete",
    "customization": {
      "backgroundColor": "#D8D9D6",
      "textColor": "#17181A",
      "textSecondaryColor": "#46484A",
      "cardBackgroundColor": "#17181A",
      "cardBorderColor": "#3E4044",
      "primaryColor": "#FFD02E",
      "secondaryColor": "#F6F6F3",
      "accentColor": "#6FD08C"
    }
  }
];
