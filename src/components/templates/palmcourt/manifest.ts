export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#FFE3D0",
  "textColor": "#3A1E2B",
  "textSecondaryColor": "#694A56",
  "cardBackgroundColor": "#FFFAF2",
  "cardBorderColor": "#E2B9A2",
  "primaryColor": "#D1493F",
  "secondaryColor": "#14747C",
  "accentColor": "#F9B13C",
  "displayFont": "Righteous",
  "sunStripes": true,
  "showWalls": true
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
      "Righteous",
      "Limelight",
      "Lexend"
    ]
  },
  {
    "group": "Details",
    "key": "sunStripes",
    "label": "Striped sun",
    "type": "boolean",
    "description": "Bands across the setting sun"
  },
  {
    "group": "Details",
    "key": "showWalls",
    "label": "Breeze blocks",
    "type": "boolean",
    "description": "Patterned walls between sections"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "poolside",
    "name": "Poolside",
    "customization": {
      "backgroundColor": "#FFE3D0",
      "textColor": "#3A1E2B",
      "textSecondaryColor": "#694A56",
      "cardBackgroundColor": "#FFFAF2",
      "cardBorderColor": "#E2B9A2",
      "primaryColor": "#D1493F",
      "secondaryColor": "#14747C",
      "accentColor": "#F9B13C"
    }
  },
  {
    "id": "motel-mint",
    "name": "Motel mint",
    "customization": {
      "backgroundColor": "#D6EFE3",
      "textColor": "#14302C",
      "textSecondaryColor": "#3F5F59",
      "cardBackgroundColor": "#FBFFFA",
      "cardBorderColor": "#9BC6B5",
      "primaryColor": "#C9503A",
      "secondaryColor": "#1D7566",
      "accentColor": "#F8BE4F"
    }
  },
  {
    "id": "flamingo",
    "name": "Flamingo",
    "customization": {
      "backgroundColor": "#FFD9DF",
      "textColor": "#38152A",
      "textSecondaryColor": "#6D4459",
      "cardBackgroundColor": "#FFF9F8",
      "cardBorderColor": "#E0A6B3",
      "primaryColor": "#C9316A",
      "secondaryColor": "#2A6F88",
      "accentColor": "#FFBC4B"
    }
  },
  {
    "id": "citrus",
    "name": "Citrus",
    "customization": {
      "backgroundColor": "#FFF0B8",
      "textColor": "#33240C",
      "textSecondaryColor": "#66522F",
      "cardBackgroundColor": "#FFFDF2",
      "cardBorderColor": "#DAC580",
      "primaryColor": "#C8501B",
      "secondaryColor": "#2B7158",
      "accentColor": "#F6A71C"
    }
  },
  {
    "id": "desert-lilac",
    "name": "Desert lilac",
    "customization": {
      "backgroundColor": "#E8DDF6",
      "textColor": "#2A1C44",
      "textSecondaryColor": "#594A75",
      "cardBackgroundColor": "#FDFBFF",
      "cardBorderColor": "#BBA9D8",
      "primaryColor": "#B23E77",
      "secondaryColor": "#51479B",
      "accentColor": "#F7B150"
    }
  },
  {
    "id": "sky-lounge",
    "name": "Sky lounge",
    "customization": {
      "backgroundColor": "#D5EAF8",
      "textColor": "#132A40",
      "textSecondaryColor": "#41596F",
      "cardBackgroundColor": "#FBFEFF",
      "cardBorderColor": "#9CBFD8",
      "primaryColor": "#CC4836",
      "secondaryColor": "#1F6595",
      "accentColor": "#F9C04D"
    }
  }
];
