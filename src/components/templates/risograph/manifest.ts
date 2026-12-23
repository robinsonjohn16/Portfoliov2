export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#FBFAF5",
  "textColor": "#161433",
  "textSecondaryColor": "#4A4768",
  "cardBackgroundColor": "#FFFFFF",
  "cardBorderColor": "#C9C6DA",
  "primaryColor": "#FF5FA8",
  "secondaryColor": "#2447C6",
  "accentColor": "#FFE24A",
  "displayFont": "Bagel Fat One",
  "printShift": true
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
      "Bagel Fat One",
      "Titan One",
      "Rubik"
    ]
  },
  {
    "group": "Details",
    "key": "printShift",
    "label": "Print shift",
    "type": "boolean",
    "description": "Colours sit slightly out of line"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "pink-and-blue",
    "name": "Pink and blue",
    "customization": {
      "backgroundColor": "#FBFAF5",
      "textColor": "#161433",
      "textSecondaryColor": "#4A4768",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#C9C6DA",
      "primaryColor": "#FF5FA8",
      "secondaryColor": "#2447C6",
      "accentColor": "#FFE24A"
    }
  },
  {
    "id": "orange-and-teal",
    "name": "Orange and teal",
    "customization": {
      "backgroundColor": "#FBFAF5",
      "textColor": "#0C2B2E",
      "textSecondaryColor": "#40595B",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#BFD3D3",
      "primaryColor": "#FF7A45",
      "secondaryColor": "#006D77",
      "accentColor": "#FFD84D"
    }
  },
  {
    "id": "mint-and-red",
    "name": "Mint and red",
    "customization": {
      "backgroundColor": "#FBFAF5",
      "textColor": "#331016",
      "textSecondaryColor": "#6A464B",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#DCC6C8",
      "primaryColor": "#FF6A5E",
      "secondaryColor": "#8C1C3A",
      "accentColor": "#7FE3C0"
    }
  },
  {
    "id": "violet-and-lime",
    "name": "Violet and lime",
    "customization": {
      "backgroundColor": "#FBFAF5",
      "textColor": "#1C1038",
      "textSecondaryColor": "#514670",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#D0C8E2",
      "primaryColor": "#B98CFF",
      "secondaryColor": "#4A1FB0",
      "accentColor": "#D4F24A"
    }
  },
  {
    "id": "sky-and-tomato",
    "name": "Sky and tomato",
    "customization": {
      "backgroundColor": "#FBFAF5",
      "textColor": "#2B0E0A",
      "textSecondaryColor": "#66423C",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#E0C9C4",
      "primaryColor": "#5CC1FF",
      "secondaryColor": "#C4281B",
      "accentColor": "#FFE14D"
    }
  },
  {
    "id": "forest-and-peach",
    "name": "Forest and peach",
    "customization": {
      "backgroundColor": "#FBFAF5",
      "textColor": "#10241A",
      "textSecondaryColor": "#44594D",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#C5D5CB",
      "primaryColor": "#FF9E80",
      "secondaryColor": "#14603C",
      "accentColor": "#FFE27A"
    }
  }
];
