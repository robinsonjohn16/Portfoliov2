export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#123C9C",
  "textColor": "#FFFFFF",
  "textSecondaryColor": "#D3DFFA",
  "cardBackgroundColor": "#F7F9FF",
  "cardBorderColor": "#6F8FD9",
  "primaryColor": "#C93A1B",
  "secondaryColor": "#0B2A73",
  "accentColor": "#FFD23F",
  "displayFont": "Big Shoulders Display",
  "showGrid": true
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
      "Big Shoulders Display",
      "Saira Extra Condensed",
      "Staatliches"
    ]
  },
  {
    "group": "Details",
    "key": "showGrid",
    "label": "Drawing grid",
    "type": "boolean",
    "description": "Fine grid behind the drawings"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "cyanotype",
    "name": "Cyanotype",
    "customization": {
      "backgroundColor": "#123C9C",
      "textColor": "#FFFFFF",
      "textSecondaryColor": "#D3DFFA",
      "cardBackgroundColor": "#F7F9FF",
      "cardBorderColor": "#6F8FD9",
      "primaryColor": "#C93A1B",
      "secondaryColor": "#0B2A73",
      "accentColor": "#FFD23F"
    }
  },
  {
    "id": "site-green",
    "name": "Site green",
    "customization": {
      "backgroundColor": "#0F4B3E",
      "textColor": "#FFFFFF",
      "textSecondaryColor": "#C9E3DA",
      "cardBackgroundColor": "#F5FBF8",
      "cardBorderColor": "#5E9A89",
      "primaryColor": "#C2411C",
      "secondaryColor": "#0A352C",
      "accentColor": "#FFCC47"
    }
  },
  {
    "id": "oxide",
    "name": "Oxide",
    "customization": {
      "backgroundColor": "#7E2418",
      "textColor": "#FFFFFF",
      "textSecondaryColor": "#F6D5CC",
      "cardBackgroundColor": "#FFF8F5",
      "cardBorderColor": "#C46F60",
      "primaryColor": "#9E2F12",
      "secondaryColor": "#5A170E",
      "accentColor": "#FFC94D"
    }
  },
  {
    "id": "graphite",
    "name": "Graphite",
    "customization": {
      "backgroundColor": "#26292E",
      "textColor": "#FFFFFF",
      "textSecondaryColor": "#CDD2DA",
      "cardBackgroundColor": "#F8F8F6",
      "cardBorderColor": "#6F757F",
      "primaryColor": "#B93A17",
      "secondaryColor": "#17191C",
      "accentColor": "#FF9A3D"
    }
  },
  {
    "id": "plum-print",
    "name": "Plum print",
    "customization": {
      "backgroundColor": "#47206B",
      "textColor": "#FFFFFF",
      "textSecondaryColor": "#E2D2F2",
      "cardBackgroundColor": "#FBF8FF",
      "cardBorderColor": "#8F68B4",
      "primaryColor": "#A32C5C",
      "secondaryColor": "#32154E",
      "accentColor": "#FFC64A"
    }
  },
  {
    "id": "deep-teal",
    "name": "Deep teal",
    "customization": {
      "backgroundColor": "#0B4A5C",
      "textColor": "#FFFFFF",
      "textSecondaryColor": "#C8E3EA",
      "cardBackgroundColor": "#F4FBFD",
      "cardBorderColor": "#5798A9",
      "primaryColor": "#BF3E1B",
      "secondaryColor": "#073542",
      "accentColor": "#FFD05A"
    }
  }
];
