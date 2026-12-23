export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#BDB9B2",
  "textColor": "#1D1C1A",
  "textSecondaryColor": "#45423D",
  "cardBackgroundColor": "#CFCBC4",
  "cardBorderColor": "#8C8880",
  "primaryColor": "#E9D21B",
  "secondaryColor": "#7D7972",
  "accentColor": "#F5F3EE",
  "displayFont": "Archivo",
  "movingLight": true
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
      "Archivo",
      "Big Shoulders Display",
      "Anton"
    ]
  },
  {
    "group": "Details",
    "key": "movingLight",
    "label": "Moving light",
    "type": "boolean",
    "description": "Shadows follow the pointer"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "raw-concrete",
    "name": "Raw concrete",
    "customization": {
      "backgroundColor": "#BDB9B2",
      "textColor": "#1D1C1A",
      "textSecondaryColor": "#45423D",
      "cardBackgroundColor": "#CFCBC4",
      "cardBorderColor": "#8C8880",
      "primaryColor": "#E9D21B",
      "secondaryColor": "#7D7972",
      "accentColor": "#F5F3EE"
    }
  },
  {
    "id": "red-clay",
    "name": "Red clay",
    "customization": {
      "backgroundColor": "#C9704F",
      "textColor": "#1F0D07",
      "textSecondaryColor": "#2E130B",
      "cardBackgroundColor": "#D98468",
      "cardBorderColor": "#94452C",
      "primaryColor": "#FFE3B0",
      "secondaryColor": "#8A3E27",
      "accentColor": "#FFF3E2"
    }
  },
  {
    "id": "wet-slate",
    "name": "Wet slate",
    "customization": {
      "backgroundColor": "#7C8D99",
      "textColor": "#0A0E11",
      "textSecondaryColor": "#10171B",
      "cardBackgroundColor": "#8B9AA4",
      "cardBorderColor": "#4E5C66",
      "primaryColor": "#FFC93C",
      "secondaryColor": "#43505A",
      "accentColor": "#EEF3F6"
    }
  },
  {
    "id": "sandstone",
    "name": "Sandstone",
    "customization": {
      "backgroundColor": "#DDBB85",
      "textColor": "#2A1C08",
      "textSecondaryColor": "#54401F",
      "cardBackgroundColor": "#E9CD9F",
      "cardBorderColor": "#B3915A",
      "primaryColor": "#C8401F",
      "secondaryColor": "#A98850",
      "accentColor": "#FFF6E3"
    }
  },
  {
    "id": "moss",
    "name": "Moss",
    "customization": {
      "backgroundColor": "#8E9B76",
      "textColor": "#14190B",
      "textSecondaryColor": "#2A3219",
      "cardBackgroundColor": "#A9B592",
      "cardBorderColor": "#66724F",
      "primaryColor": "#F6E94B",
      "secondaryColor": "#5F6B49",
      "accentColor": "#F4F7EA"
    }
  },
  {
    "id": "basalt",
    "name": "Basalt",
    "customization": {
      "backgroundColor": "#3A3A3D",
      "textColor": "#F2F1EE",
      "textSecondaryColor": "#C9C7C2",
      "cardBackgroundColor": "#4A4A4E",
      "cardBorderColor": "#6A6A70",
      "primaryColor": "#FF6A3D",
      "secondaryColor": "#232326",
      "accentColor": "#FFFFFF"
    }
  }
];
