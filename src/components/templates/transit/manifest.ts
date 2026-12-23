export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#FFFFFF",
  "textColor": "#12151C",
  "textSecondaryColor": "#525A68",
  "cardBackgroundColor": "#EEF1F5",
  "cardBorderColor": "#CFD5DE",
  "primaryColor": "#E4003A",
  "secondaryColor": "#0057B8",
  "accentColor": "#FFC20E",
  "displayFont": "Overpass",
  "trains": true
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
      "Overpass",
      "Red Hat Display",
      "Barlow"
    ]
  },
  {
    "group": "Details",
    "key": "trains",
    "label": "Moving trains",
    "type": "boolean",
    "description": "Small trains run along the lines"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "lisbon",
    "name": "Lisbon",
    "customization": {
      "backgroundColor": "#FFFFFF",
      "textColor": "#12151C",
      "textSecondaryColor": "#525A68",
      "cardBackgroundColor": "#EEF1F5",
      "cardBorderColor": "#CFD5DE",
      "primaryColor": "#E4003A",
      "secondaryColor": "#0057B8",
      "accentColor": "#FFC20E"
    }
  },
  {
    "id": "tokyo",
    "name": "Tokyo",
    "customization": {
      "backgroundColor": "#FFFFFF",
      "textColor": "#14211B",
      "textSecondaryColor": "#4C5D54",
      "cardBackgroundColor": "#ECF3EE",
      "cardBorderColor": "#CADAD0",
      "primaryColor": "#00793D",
      "secondaryColor": "#F15A22",
      "accentColor": "#9FD8F7"
    }
  },
  {
    "id": "london",
    "name": "London",
    "customization": {
      "backgroundColor": "#FFFFFF",
      "textColor": "#111236",
      "textSecondaryColor": "#51536F",
      "cardBackgroundColor": "#EFEFF7",
      "cardBorderColor": "#D0D1E2",
      "primaryColor": "#000F9F",
      "secondaryColor": "#DC241F",
      "accentColor": "#FFD329"
    }
  },
  {
    "id": "night-map",
    "name": "Night map",
    "customization": {
      "backgroundColor": "#10151F",
      "textColor": "#F3F6FB",
      "textSecondaryColor": "#A9B4C6",
      "cardBackgroundColor": "#1D2534",
      "cardBorderColor": "#35415A",
      "primaryColor": "#FF6B81",
      "secondaryColor": "#5CB2FF",
      "accentColor": "#FFD34E"
    }
  },
  {
    "id": "mexico-city",
    "name": "Mexico City",
    "customization": {
      "backgroundColor": "#FFF9F2",
      "textColor": "#2B1022",
      "textSecondaryColor": "#6D4A60",
      "cardBackgroundColor": "#F9E8E3",
      "cardBorderColor": "#E6CCC6",
      "primaryColor": "#D5006D",
      "secondaryColor": "#00716B",
      "accentColor": "#FFB000"
    }
  },
  {
    "id": "berlin",
    "name": "Berlin",
    "customization": {
      "backgroundColor": "#FFFFFF",
      "textColor": "#1A1A1A",
      "textSecondaryColor": "#595959",
      "cardBackgroundColor": "#F1F1EC",
      "cardBorderColor": "#D6D6CC",
      "primaryColor": "#115D91",
      "secondaryColor": "#B5521B",
      "accentColor": "#F7D117"
    }
  }
];
