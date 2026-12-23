export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#DDE6D0",
  "textColor": "#17301F",
  "textSecondaryColor": "#45604C",
  "cardBackgroundColor": "#F1F5E8",
  "cardBorderColor": "#A9BB9C",
  "primaryColor": "#E4502A",
  "secondaryColor": "#2F7F9E",
  "accentColor": "#8FAE7F",
  "displayFont": "Bricolage Grotesque",
  "drawRoute": true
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
      "Bricolage Grotesque",
      "Familjen Grotesk",
      "Schibsted Grotesk"
    ]
  },
  {
    "group": "Details",
    "key": "drawRoute",
    "label": "Draw the route",
    "type": "boolean",
    "description": "The route draws itself on load"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "survey-sheet",
    "name": "Survey sheet",
    "customization": {
      "backgroundColor": "#DDE6D0",
      "textColor": "#17301F",
      "textSecondaryColor": "#45604C",
      "cardBackgroundColor": "#F1F5E8",
      "cardBorderColor": "#A9BB9C",
      "primaryColor": "#E4502A",
      "secondaryColor": "#2F7F9E",
      "accentColor": "#8FAE7F"
    }
  },
  {
    "id": "glacier",
    "name": "Glacier",
    "customization": {
      "backgroundColor": "#DCE8EE",
      "textColor": "#10293A",
      "textSecondaryColor": "#40596A",
      "cardBackgroundColor": "#F2F8FA",
      "cardBorderColor": "#A6BFCB",
      "primaryColor": "#D93A50",
      "secondaryColor": "#2A6F97",
      "accentColor": "#8DB2C4"
    }
  },
  {
    "id": "red-desert",
    "name": "Red desert",
    "customization": {
      "backgroundColor": "#EFCFB2",
      "textColor": "#3B160B",
      "textSecondaryColor": "#6B3D2B",
      "cardBackgroundColor": "#FAE9D8",
      "cardBorderColor": "#CFA07C",
      "primaryColor": "#A8321A",
      "secondaryColor": "#1F6A72",
      "accentColor": "#D9935F"
    }
  },
  {
    "id": "autumn",
    "name": "Autumn",
    "customization": {
      "backgroundColor": "#EADFBF",
      "textColor": "#2D2410",
      "textSecondaryColor": "#63552F",
      "cardBackgroundColor": "#F7F1DC",
      "cardBorderColor": "#C7B684",
      "primaryColor": "#B5410E",
      "secondaryColor": "#42692F",
      "accentColor": "#CDA94F"
    }
  },
  {
    "id": "night-walk",
    "name": "Night walk",
    "customization": {
      "backgroundColor": "#14231F",
      "textColor": "#E9F1E4",
      "textSecondaryColor": "#A6B9AC",
      "cardBackgroundColor": "#1D322C",
      "cardBorderColor": "#35504A",
      "primaryColor": "#FF8A4C",
      "secondaryColor": "#67B7D1",
      "accentColor": "#3F665A"
    }
  },
  {
    "id": "volcano",
    "name": "Volcano",
    "customization": {
      "backgroundColor": "#26201F",
      "textColor": "#F6EAE2",
      "textSecondaryColor": "#C4B0A6",
      "cardBackgroundColor": "#352C2A",
      "cardBorderColor": "#574844",
      "primaryColor": "#FF6038",
      "secondaryColor": "#F2B33D",
      "accentColor": "#6B4F47"
    }
  }
];
