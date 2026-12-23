export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#CFE0EE",
  "textColor": "#15223A",
  "textSecondaryColor": "#3B4B68",
  "cardBackgroundColor": "#FFFDF6",
  "cardBorderColor": "#8FA3BF",
  "primaryColor": "#D2322D",
  "secondaryColor": "#1D3F8F",
  "accentColor": "#FFCB3D",
  "displayFont": "Oleo Script",
  "showPostmark": true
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
      "Oleo Script",
      "Yeseva One",
      "Pacifico"
    ]
  },
  {
    "group": "Details",
    "key": "showPostmark",
    "label": "Postmark",
    "type": "boolean",
    "description": "The cancel mark across the stamp"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "par-avion",
    "name": "Par avion",
    "customization": {
      "backgroundColor": "#CFE0EE",
      "textColor": "#15223A",
      "textSecondaryColor": "#3B4B68",
      "cardBackgroundColor": "#FFFDF6",
      "cardBorderColor": "#8FA3BF",
      "primaryColor": "#D2322D",
      "secondaryColor": "#1D3F8F",
      "accentColor": "#FFCB3D"
    }
  },
  {
    "id": "tea-route",
    "name": "Tea route",
    "customization": {
      "backgroundColor": "#EBD9BE",
      "textColor": "#2A1A12",
      "textSecondaryColor": "#5C4433",
      "cardBackgroundColor": "#FFFBF1",
      "cardBorderColor": "#B79A78",
      "primaryColor": "#B8431F",
      "secondaryColor": "#2D5F5B",
      "accentColor": "#F2B33D"
    }
  },
  {
    "id": "rose-post",
    "name": "Rose post",
    "customization": {
      "backgroundColor": "#F4CFD0",
      "textColor": "#2C1424",
      "textSecondaryColor": "#64405A",
      "cardBackgroundColor": "#FFFAF7",
      "cardBorderColor": "#C895A0",
      "primaryColor": "#C01F4B",
      "secondaryColor": "#433A8C",
      "accentColor": "#FFC24B"
    }
  },
  {
    "id": "mint-post",
    "name": "Mint post",
    "customization": {
      "backgroundColor": "#C9E6D6",
      "textColor": "#10261F",
      "textSecondaryColor": "#3A5A4E",
      "cardBackgroundColor": "#FCFFF8",
      "cardBorderColor": "#8DB9A4",
      "primaryColor": "#D1431F",
      "secondaryColor": "#14614E",
      "accentColor": "#FFD04A"
    }
  },
  {
    "id": "island",
    "name": "Island",
    "customization": {
      "backgroundColor": "#BFE6EA",
      "textColor": "#0C2733",
      "textSecondaryColor": "#365764",
      "cardBackgroundColor": "#FFFEF8",
      "cardBorderColor": "#82B7BF",
      "primaryColor": "#D63C2A",
      "secondaryColor": "#0F5F80",
      "accentColor": "#FFD257"
    }
  },
  {
    "id": "violet-mail",
    "name": "Violet mail",
    "customization": {
      "backgroundColor": "#DCD3F0",
      "textColor": "#1E1638",
      "textSecondaryColor": "#4E4570",
      "cardBackgroundColor": "#FFFDFA",
      "cardBorderColor": "#AA9CCB",
      "primaryColor": "#B92B6B",
      "secondaryColor": "#4A34A0",
      "accentColor": "#FFC93F"
    }
  }
];
