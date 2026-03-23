const PORTFOLIOS_KEY = "foliocraft_portfolios";

export function getStoredPortfolios() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PORTFOLIOS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function savePortfolio(portfolio) {
  const list = getStoredPortfolios();
  const newPortfolio = {
    id: portfolio.id || `local-${Date.now()}`,
    name: portfolio.name || "Untitled Portfolio",
    url: portfolio.url || `${(portfolio.name || "portfolio").toLowerCase().replace(/\s+/g, "")}.foliocraft.com`,
    status: portfolio.status || "Published",
    views: portfolio.views ?? "0",
    lastEdited: "Just now",
    image: portfolio.image || "https://picsum.photos/seed/folio/400/300",
    createdAt: portfolio.createdAt || new Date().toISOString(),
    ...portfolio,
  };
  list.unshift(newPortfolio);
  window.localStorage.setItem(PORTFOLIOS_KEY, JSON.stringify(list));
  return newPortfolio;
}
