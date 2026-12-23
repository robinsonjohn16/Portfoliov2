export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#FFF3D6",
  "textColor": "#14110F",
  "textSecondaryColor": "#4B4238",
  "cardBackgroundColor": "#FFFFFF",
  "cardBorderColor": "#14110F",
  "primaryColor": "#E5202B",
  "secondaryColor": "#1C5FC4",
  "accentColor": "#FFD21F",
  "displayFont": "Bangers",
  "showDots": true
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
      "Bangers",
      "Lilita One"
    ]
  },
  {
    "group": "Details",
    "key": "showDots",
    "label": "Print dots",
    "type": "boolean",
    "description": "Dots behind some panels"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "first-issue",
    "name": "First issue",
    "customization": {
      "backgroundColor": "#FFF3D6",
      "textColor": "#14110F",
      "textSecondaryColor": "#4B4238",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#14110F",
      "primaryColor": "#E5202B",
      "secondaryColor": "#1C5FC4",
      "accentColor": "#FFD21F"
    }
  },
  {
    "id": "villain",
    "name": "Villain",
    "customization": {
      "backgroundColor": "#EADCFB",
      "textColor": "#170A2B",
      "textSecondaryColor": "#493866",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#170A2B",
      "primaryColor": "#C4167A",
      "secondaryColor": "#5B2BB5",
      "accentColor": "#8BE04E"
    }
  },
  {
    "id": "sea-hero",
    "name": "Sea hero",
    "customization": {
      "backgroundColor": "#D9F3F5",
      "textColor": "#06222E",
      "textSecondaryColor": "#30525F",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#06222E",
      "primaryColor": "#F0502A",
      "secondaryColor": "#0B6E8F",
      "accentColor": "#FFD84A"
    }
  },
  {
    "id": "candy-page",
    "name": "Candy page",
    "customization": {
      "backgroundColor": "#FFE3EC",
      "textColor": "#2A0F1D",
      "textSecondaryColor": "#65404F",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#2A0F1D",
      "primaryColor": "#E6246B",
      "secondaryColor": "#1F7A8C",
      "accentColor": "#FFC93C"
    }
  },
  {
    "id": "jungle",
    "name": "Jungle",
    "customization": {
      "backgroundColor": "#EAF3D3",
      "textColor": "#10200F",
      "textSecondaryColor": "#41543B",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#10200F",
      "primaryColor": "#D9391E",
      "secondaryColor": "#227A3D",
      "accentColor": "#FFC61A"
    }
  },
  {
    "id": "night-patrol",
    "name": "Night patrol",
    "customization": {
      "backgroundColor": "#C9D3F2",
      "textColor": "#0C1130",
      "textSecondaryColor": "#3B4370",
      "cardBackgroundColor": "#FFFFFF",
      "cardBorderColor": "#0C1130",
      "primaryColor": "#D42E4F",
      "secondaryColor": "#2F3FA8",
      "accentColor": "#FFDC4E"
    }
  }
];
