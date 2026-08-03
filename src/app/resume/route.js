import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { resolvePortfolioPageData, slugForHost } from "@/lib/portfolio-resolve";
import { ensureResumeDoc } from "@/lib/resume/seed";
import { renderResumeHtml } from "@/lib/resume/render";

/**
 * Public resume page — served at /resume on a portfolio's subdomain/custom
 * domain. Proxy lets this path through untouched (see src/proxy.js); we
 * resolve the portfolio from the host the same way the public portfolio page
 * does, then render the same self-contained HTML document the PDF job uses.
 */
export async function GET() {
  const headersList = await headers();
  const host = (headersList.get("host") || "").trim().toLowerCase();
  const slug = slugForHost(host);

  const { portfolio } = await resolvePortfolioPageData(slug, host);

  // A resume must never be reachable for a user who didn't turn it on.
  if (!portfolio) notFound();
  if (portfolio.deletedAt) notFound();
  if (portfolio.visibility === "private") notFound();
  if (portfolio.resume?.mode !== "generated") notFound();

  const html = renderResumeHtml(ensureResumeDoc(portfolio), portfolio, { forPrint: false });

  return new Response(injectPrintToolbar(html), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      // Resume content changes when the portfolio does — short edge cache, not a hard cache.
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
    },
  });
}

// ponytail: string-splice the toolbar into the renderer's output rather than
// threading a toolbar option through render.js — render.js is a fixed
// contract shared with the PDF job, which must never show this button.
function injectPrintToolbar(html) {
  const toolbar = `
  <div class="resume-print-bar" style="position:fixed;top:16px;right:16px;z-index:9999;display:flex;gap:8px;align-items:center;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <button onclick="window.print()" style="padding:9px 18px;background:#2563eb;color:#fff;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 2px 8px rgba(15,23,42,.25);">Print / Save PDF</button>
  </div>
  <style>@media print { .resume-print-bar { display: none !important; } }</style>
</body>`;
  return html.replace("</body>", toolbar);
}
