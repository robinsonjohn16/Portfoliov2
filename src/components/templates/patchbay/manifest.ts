export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#C9C4B8",
  "textColor": "#1B1C1E",
  "textSecondaryColor": "#45443F",
  "cardBackgroundColor": "#ECE8DE",
  "cardBorderColor": "#9E998C",
  "primaryColor": "#FF6A2B",
  "secondaryColor": "#2B5FA8",
  "accentColor": "#FFC53D",
  "displayFont": "Oxanium",
  "sound": true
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
      "Oxanium",
      "Tilt Warp",
      "Red Hat Display"
    ]
  },
  {
    "group": "Details",
    "key": "sound",
    "label": "Playable keys",
    "type": "boolean",
    "description": "The keyboard makes sound when pressed"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "workshop",
    "name": "Workshop",
    "customization": {
      "backgroundColor": "#C9C4B8",
      "textColor": "#1B1C1E",
      "textSecondaryColor": "#45443F",
      "cardBackgroundColor": "#ECE8DE",
      "cardBorderColor": "#9E998C",
      "primaryColor": "#FF6A2B",
      "secondaryColor": "#2B5FA8",
      "accentColor": "#FFC53D"
    }
  },
  {
    "id": "night-rig",
    "name": "Night rig",
    "customization": {
      "backgroundColor": "#B9BEC6",
      "textColor": "#14171C",
      "textSecondaryColor": "#3D434D",
      "cardBackgroundColor": "#E4E8EE",
      "cardBorderColor": "#8D95A1",
      "primaryColor": "#F2C230",
      "secondaryColor": "#A5283F",
      "accentColor": "#5FD0C0"
    }
  },
  {
    "id": "mint-machine",
    "name": "Mint machine",
    "customization": {
      "backgroundColor": "#B7D3C6",
      "textColor": "#12211B",
      "textSecondaryColor": "#38504A",
      "cardBackgroundColor": "#E6F3EB",
      "cardBorderColor": "#86A999",
      "primaryColor": "#FF8157",
      "secondaryColor": "#226B66",
      "accentColor": "#FFD75E"
    }
  },
  {
    "id": "pink-module",
    "name": "Pink module",
    "customization": {
      "backgroundColor": "#E9C1CB",
      "textColor": "#26121A",
      "textSecondaryColor": "#5A3C47",
      "cardBackgroundColor": "#FBE9ED",
      "cardBorderColor": "#C08F9B",
      "primaryColor": "#FF7A9C",
      "secondaryColor": "#5A3E9B",
      "accentColor": "#FFCF5A"
    }
  },
  {
    "id": "desert-tape",
    "name": "Desert tape",
    "customization": {
      "backgroundColor": "#DDBF97",
      "textColor": "#2A1A0D",
      "textSecondaryColor": "#5B432C",
      "cardBackgroundColor": "#F6E7D0",
      "cardBorderColor": "#B08F64",
      "primaryColor": "#F08A24",
      "secondaryColor": "#7E3328",
      "accentColor": "#8FC9BB"
    }
  },
  {
    "id": "sky-unit",
    "name": "Sky unit",
    "customization": {
      "backgroundColor": "#AFCBE2",
      "textColor": "#0F1D2B",
      "textSecondaryColor": "#35495C",
      "cardBackgroundColor": "#E4EFF8",
      "cardBorderColor": "#7D9DB8",
      "primaryColor": "#FF7C4D",
      "secondaryColor": "#1F4E8C",
      "accentColor": "#FFD24D"
    }
  }
];
