export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#171029",
  "textColor": "#F4EBDD",
  "textSecondaryColor": "#C3B5D2",
  "cardBackgroundColor": "#F3E5C8",
  "cardBorderColor": "#4C3F6B",
  "primaryColor": "#E7B95B",
  "secondaryColor": "#3B2766",
  "accentColor": "#8E3F5E",
  "displayFont": "Cinzel",
  "slowSky": true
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
      "Cinzel",
      "Italiana",
      "Yeseva One"
    ]
  },
  {
    "group": "Details",
    "key": "slowSky",
    "label": "Turning sky",
    "type": "boolean",
    "description": "The star wheel turns slowly"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "midnight",
    "name": "Midnight",
    "customization": {
      "backgroundColor": "#171029",
      "textColor": "#F4EBDD",
      "textSecondaryColor": "#C3B5D2",
      "cardBackgroundColor": "#F3E5C8",
      "cardBorderColor": "#4C3F6B",
      "primaryColor": "#E7B95B",
      "secondaryColor": "#3B2766",
      "accentColor": "#8E3F5E"
    }
  },
  {
    "id": "deep-sea",
    "name": "Deep sea",
    "customization": {
      "backgroundColor": "#07222B",
      "textColor": "#EAF3EE",
      "textSecondaryColor": "#A9C7C6",
      "cardBackgroundColor": "#F1E8CF",
      "cardBorderColor": "#2B5560",
      "primaryColor": "#EBC06A",
      "secondaryColor": "#0F4A57",
      "accentColor": "#9C4A3C"
    }
  },
  {
    "id": "oxblood",
    "name": "Oxblood",
    "customization": {
      "backgroundColor": "#2A0B12",
      "textColor": "#F8E9DC",
      "textSecondaryColor": "#D9B4A9",
      "cardBackgroundColor": "#F4E3C7",
      "cardBorderColor": "#6B2F39",
      "primaryColor": "#E9B85C",
      "secondaryColor": "#6A1A28",
      "accentColor": "#2D4B5C"
    }
  },
  {
    "id": "forest-rite",
    "name": "Forest rite",
    "customization": {
      "backgroundColor": "#0F2118",
      "textColor": "#EEF1DF",
      "textSecondaryColor": "#B3C6AE",
      "cardBackgroundColor": "#F0E6C9",
      "cardBorderColor": "#34543F",
      "primaryColor": "#DDBB5A",
      "secondaryColor": "#1F4A33",
      "accentColor": "#8A4630"
    }
  },
  {
    "id": "moonstone",
    "name": "Moonstone",
    "customization": {
      "backgroundColor": "#E4E1EC",
      "textColor": "#231A35",
      "textSecondaryColor": "#594E70",
      "cardBackgroundColor": "#FFFDF6",
      "cardBorderColor": "#AEA6C2",
      "primaryColor": "#6B3FA0",
      "secondaryColor": "#4C3C78",
      "accentColor": "#B0567A"
    }
  },
  {
    "id": "ink",
    "name": "Ink",
    "customization": {
      "backgroundColor": "#0E0E10",
      "textColor": "#F2EFE8",
      "textSecondaryColor": "#B8B3A8",
      "cardBackgroundColor": "#F2E9D5",
      "cardBorderColor": "#3B3A3E",
      "primaryColor": "#D8B46A",
      "secondaryColor": "#2C2C33",
      "accentColor": "#6D3B3B"
    }
  }
];
