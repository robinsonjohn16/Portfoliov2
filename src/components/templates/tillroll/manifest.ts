export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#FF5A36",
  "textColor": "#1A0D0A",
  "cardBackgroundColor": "#FDFBF4",
  "primaryColor": "#C8321A",
  "displayFont": "Anton",
  "showBarcode": true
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
    "key": "displayFont",
    "label": "Headline font",
    "type": "select",
    "group": "Type",
    "options": [
      "Anton",
      "Bowlby One",
      "Archivo Black"
    ]
  },
  {
    "group": "Details",
    "key": "showBarcode",
    "label": "Barcode",
    "type": "boolean",
    "description": "A barcode at the end of the receipt"
  }
];

export const TEMPLATE_COLOR_PRESETS = [
  {
    "id": "corner-shop",
    "name": "Corner shop",
    "customization": {
      "backgroundColor": "#FF5A36",
      "textColor": "#1A0D0A",
      "cardBackgroundColor": "#FDFBF4",
      "primaryColor": "#C8321A"
    }
  },
  {
    "id": "mint-till",
    "name": "Mint till",
    "customization": {
      "backgroundColor": "#5FD3A6",
      "textColor": "#08211A",
      "cardBackgroundColor": "#FDFDF7",
      "primaryColor": "#0B6B50"
    }
  },
  {
    "id": "pink-till",
    "name": "Pink till",
    "customization": {
      "backgroundColor": "#FF8FB8",
      "textColor": "#2A0A1B",
      "cardBackgroundColor": "#FFFCFB",
      "primaryColor": "#B81E5C"
    }
  },
  {
    "id": "yellow-till",
    "name": "Yellow till",
    "customization": {
      "backgroundColor": "#FFCC33",
      "textColor": "#211703",
      "cardBackgroundColor": "#FFFEF8",
      "primaryColor": "#A33B0B"
    }
  },
  {
    "id": "sky-till",
    "name": "Sky till",
    "customization": {
      "backgroundColor": "#86C5F4",
      "textColor": "#08192B",
      "cardBackgroundColor": "#FCFEFF",
      "primaryColor": "#174F94"
    }
  },
  {
    "id": "lilac-till",
    "name": "Lilac till",
    "customization": {
      "backgroundColor": "#B9A2F2",
      "textColor": "#180F33",
      "cardBackgroundColor": "#FDFCFF",
      "primaryColor": "#5A2FB0"
    }
  }
];
