export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#F3F1EC",
  "textColor": "#1C1A21",
  "textSecondaryColor": "#514D5A",
  "cardBackgroundColor": "#FFFFFF",
  "cardBorderColor": "#C9C5BD",
  "primaryColor": "#DB3A2B",
  "secondaryColor": "#2549A8",
  "accentColor": "#FFC02E",
  "displayFont": "Tilt Warp",
  "paintable": true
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
      "Tilt Warp",
      "Bagel Fat One",
      "Sniglet"
    ]
  },
  {
    "group": "Details",
    "key": "paintable",
    "label": "Paint the wall",
    "type": "boolean",
    "description": "Tapping a colour card paints the first screen"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "showroom",
    "name": "Showroom",
    "customization": {
      "backgroundColor": "#F3F1EC",
      "textColor": "#1C1A21",
      "textSecondaryColor": "#514D5A",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#C9C5BD",
      "primaryColor": "#DB3A2B",
      "secondaryColor": "#2549A8",
      "accentColor": "#FFC02E"
    }
  },
  {
    "id": "nursery",
    "name": "Nursery",
    "customization": {
      "backgroundColor": "#FFEDEE",
      "textColor": "#2A1826",
      "textSecondaryColor": "#5F4759",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#DFC0C6",
      "primaryColor": "#C9355F",
      "secondaryColor": "#3E5FB3",
      "accentColor": "#FFC64D"
    }
  },
  {
    "id": "garden-room",
    "name": "Garden room",
    "customization": {
      "backgroundColor": "#EDF4E6",
      "textColor": "#16221A",
      "textSecondaryColor": "#435247",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#BDCDB5",
      "primaryColor": "#BF4320",
      "secondaryColor": "#1F6B4B",
      "accentColor": "#F6C23C"
    }
  },
  {
    "id": "harbour",
    "name": "Harbour",
    "customization": {
      "backgroundColor": "#E7F1F6",
      "textColor": "#10202B",
      "textSecondaryColor": "#40545F",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#B4C9D4",
      "primaryColor": "#CC3F2A",
      "secondaryColor": "#135B87",
      "accentColor": "#FFC94A"
    }
  },
  {
    "id": "studio",
    "name": "Studio",
    "customization": {
      "backgroundColor": "#F2EDFA",
      "textColor": "#1D1530",
      "textSecondaryColor": "#504668",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#C8BCDD",
      "primaryColor": "#C22B70",
      "secondaryColor": "#4A35A6",
      "accentColor": "#FFBE3A"
    }
  },
  {
    "id": "clay",
    "name": "Clay",
    "customization": {
      "backgroundColor": "#F9EBDF",
      "textColor": "#28180F",
      "textSecondaryColor": "#604A3C",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#D9C0AB",
      "primaryColor": "#B8411C",
      "secondaryColor": "#2C5560",
      "accentColor": "#F4B23A"
    }
  }
];
