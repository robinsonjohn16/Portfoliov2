export const TEMPLATE_DEFAULT_CUSTOMIZATION = {
  "backgroundColor": "#FF5A36",
  "textColor": "#1A0D0A",
  "textSecondaryColor": "#3B1A12",
  "cardBackgroundColor": "#FDFBF4",
  "cardBorderColor": "#C23F20",
  "primaryColor": "#C8321A",
  "secondaryColor": "#1A0D0A",
  "accentColor": "#FFD23F",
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
      "textSecondaryColor": "#3B1A12",
      "cardBackgroundColor": "#FDFBF4",
      "cardBorderColor": "#C23F20",
      "primaryColor": "#C8321A",
      "secondaryColor": "#1A0D0A",
      "accentColor": "#FFD23F"
    }
  },
  {
    "id": "mint-till",
    "name": "Mint till",
    "customization": {
      "backgroundColor": "#5FD3A6",
      "textColor": "#08211A",
      "textSecondaryColor": "#17433A",
      "cardBackgroundColor": "#FDFDF7",
      "cardBorderColor": "#3BA680",
      "primaryColor": "#0B6B50",
      "secondaryColor": "#08211A",
      "accentColor": "#FFE066"
    }
  },
  {
    "id": "pink-till",
    "name": "Pink till",
    "customization": {
      "backgroundColor": "#FF8FB8",
      "textColor": "#2A0A1B",
      "textSecondaryColor": "#56233E",
      "cardBackgroundColor": "#FFFCFB",
      "cardBorderColor": "#D8638F",
      "primaryColor": "#B81E5C",
      "secondaryColor": "#2A0A1B",
      "accentColor": "#FFE46B"
    }
  },
  {
    "id": "yellow-till",
    "name": "Yellow till",
    "customization": {
      "backgroundColor": "#FFCC33",
      "textColor": "#211703",
      "textSecondaryColor": "#4D3B12",
      "cardBackgroundColor": "#FFFEF8",
      "cardBorderColor": "#D3A21A",
      "primaryColor": "#A33B0B",
      "secondaryColor": "#211703",
      "accentColor": "#FF7A45"
    }
  },
  {
    "id": "sky-till",
    "name": "Sky till",
    "customization": {
      "backgroundColor": "#86C5F4",
      "textColor": "#08192B",
      "textSecondaryColor": "#1F3F5E",
      "cardBackgroundColor": "#FCFEFF",
      "cardBorderColor": "#5C9CCB",
      "primaryColor": "#174F94",
      "secondaryColor": "#08192B",
      "accentColor": "#FFD84D"
    }
  },
  {
    "id": "lilac-till",
    "name": "Lilac till",
    "customization": {
      "backgroundColor": "#B9A2F2",
      "textColor": "#180F33",
      "textSecondaryColor": "#3D2F69",
      "cardBackgroundColor": "#FDFCFF",
      "cardBorderColor": "#8F77CC",
      "primaryColor": "#5A2FB0",
      "secondaryColor": "#180F33",
      "accentColor": "#FFD95A"
    }
  }
];
