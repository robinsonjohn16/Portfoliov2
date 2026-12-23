export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "textColor": "#1A1236",
  "cardBackgroundColor": "#FFE9D6",
  "primaryColor": "#C8443F",
  "secondaryColor": "#5A2A78",
  "accentColor": "#FFC27A",
  "displayFont": "Bricolage Grotesque",
  "sunset": true
};

export const TEMPLATE_CUSTOMIZATION_FIELDS = [
  {
    "key": "textColor",
    "label": "Text",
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
      "Syne",
      "Sora"
    ]
  },
  {
    "group": "Details",
    "key": "sunset",
    "label": "Moving sun",
    "type": "boolean",
    "description": "The sun sinks behind the hills on scroll"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "aegean",
    "name": "Aegean",
    "customization": {
      "textColor": "#1A1236",
      "cardBackgroundColor": "#FFE9D6",
      "primaryColor": "#C8443F",
      "secondaryColor": "#5A2A78",
      "accentColor": "#FFC27A"
    }
  },
  {
    "id": "alpine-glow",
    "name": "Alpine glow",
    "customization": {
      "textColor": "#101B3D",
      "cardBackgroundColor": "#FFE8EE",
      "primaryColor": "#B8416B",
      "secondaryColor": "#34408F",
      "accentColor": "#FFC9B0"
    }
  },
  {
    "id": "savannah",
    "name": "Savannah",
    "customization": {
      "textColor": "#2A1210",
      "cardBackgroundColor": "#FFEBC8",
      "primaryColor": "#B94419",
      "secondaryColor": "#6E2438",
      "accentColor": "#FFD56B"
    }
  },
  {
    "id": "fjord",
    "name": "Fjord",
    "customization": {
      "textColor": "#0B1B2E",
      "cardBackgroundColor": "#E4F4F8",
      "primaryColor": "#2A6B8F",
      "secondaryColor": "#27407F",
      "accentColor": "#F6D7A8"
    }
  },
  {
    "id": "lavender-hour",
    "name": "Lavender hour",
    "customization": {
      "textColor": "#1B1138",
      "cardBackgroundColor": "#F3EAFC",
      "primaryColor": "#7A3E9E",
      "secondaryColor": "#3B3390",
      "accentColor": "#FFC4C9"
    }
  },
  {
    "id": "ember",
    "name": "Ember",
    "customization": {
      "textColor": "#210B1C",
      "cardBackgroundColor": "#FFE2D3",
      "primaryColor": "#A82A3E",
      "secondaryColor": "#4E1D57",
      "accentColor": "#FFB35C"
    }
  }
];
