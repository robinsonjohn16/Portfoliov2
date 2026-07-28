/** Spotlight tour steps — selectors must match `data-tour` on the page. */

export const OVERVIEW_TOUR = {
  id: "overview",
  steps: [
    {
      selector: '[data-tour="overview-stats"]',
      title: "Your pulse at a glance",
      body: "Views, visitors, and completion update as people find your site — tap any card to dig in.",
      side: "bottom",
    },
    {
      selector: '[data-tour="overview-portfolio"]',
      title: "Your live portfolio",
      body: "Preview the site, jump into the visual editor, or open the public URL from here.",
      side: "top",
    },
    {
      selector: '[data-tour="overview-actions"]',
      title: "Quick next steps",
      body: "Templates, profile, site menu, and analytics — the shortcuts you’ll use most.",
      side: "top",
    },
  ],
};

export const NAVBAR_TOUR = {
  id: "navbar",
  steps: [
    {
      selector: '[data-tour="navbar-menu"]',
      title: "Site menu links",
      body: "Customize header links, sync them from live sections, or add email / external URLs.",
      side: "right",
    },
    {
      selector: '[data-tour="navbar-sections"]',
      title: "Section visibility",
      body: "Show or hide sections, drag to reorder, and rename on-page headings. Save once for both panels.",
      side: "left",
    },
  ],
};

export const ANALYTICS_TOUR = {
  id: "analytics",
  steps: [
    {
      selector: '[data-tour="analytics-period"]',
      title: "Pick a time range",
      body: "Switch between 7, 30, or 90 days. Export CSV when you need the raw numbers.",
      side: "bottom",
    },
    {
      selector: '[data-tour="analytics-kpis"]',
      title: "Key metrics",
      body: "Views, unique visitors, top pages, and tracked actions — compared to the previous period.",
      side: "bottom",
    },
    {
      selector: '[data-tour="analytics-chart"]',
      title: "Traffic over time",
      body: "See how recruiter and visitor traffic trends. Countries, conversions, and sources sit below.",
      side: "bottom",
    },
  ],
};

export const SHELL_TOUR = {
  id: "shell",
  steps: [
    {
      selector: '[data-tour="shell-sidebar"]',
      title: "Builder sidebar",
      body: "Jump between content, templates, customization, and analytics from one place.",
      side: "right",
    },
    {
      selector: '[data-tour="shell-editor"]',
      title: "Visual editor",
      body: "Open the drag-and-drop editor to tweak layout and copy without leaving the builder.",
      side: "bottom",
    },
    {
      selector: '[data-tour="shell-publish"]',
      title: "Publish when ready",
      body: "Push your draft live. The Live badge appears in the top bar once it’s public.",
      side: "bottom",
    },
  ],
};
