/**
 * Opens every template found in the source, with a full and an almost empty profile, on a computer and a phone.
 * 3D scenes are asked for less motion, because fully animated they are too slow without a graphics card.
 */
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { stayLocal } from "./local.mjs";

const sites = JSON.parse(readFileSync("test/.sites.json", "utf8"));
const known = JSON.parse(readFileSync("test/known-issues.json", "utf8")).templatePages;

/** How many pixels too wide the page is, when it really moves sideways. "instant" because the app's smooth scrolling would still read 0. */
const sideways = (page) =>
  page.evaluate(() => {
    window.scrollTo({ left: 500, behavior: "instant" });
    const moved = window.scrollX;
    window.scrollTo({ left: 0, behavior: "instant" });
    return moved > 1 ? Math.max(moved, document.documentElement.scrollWidth - window.innerWidth) : 0;
  });

test("the sideways check notices a page that is too wide", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.setContent('<style>html { scroll-behavior: smooth }</style><div style="width: 600px">wide</div>');
  expect(await sideways(page)).toBeGreaterThan(100);
});

for (const { name, kind, heavy, url } of sites) {
  for (const [screen, viewport] of [["computer", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]]) {
    test(`${name}, ${kind} profile, ${screen}`, async ({ browser }, testInfo) => {
      const context = await browser.newContext({ viewport, isMobile: screen === "phone", hasTouch: screen === "phone", reducedMotion: heavy ? "reduce" : "no-preference" });
      const page = await context.newPage();
      const blocked = await stayLocal(context);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message.slice(0, 300)));
      try {
        const response = await page.goto(url, { waitUntil: "load" });
        expect(response.status()).toBe(200);
        await expect(page).toHaveTitle(/Asha Verma/);
        // A 3D scene loads after the page. When it breaks, it takes the whole page with it.
        if (heavy) await page.waitForTimeout(3000);
        const text = known[name]?.nameMayBeHidden ? () => document.querySelector("main")?.textContent ?? "" : () => document.body.innerText;
        await expect.poll(async () => /asha/i.test(await page.evaluate(text)), { message: "the person's name shows on the page", timeout: 20_000 }).toBe(true);
        // Down and back up, so parts that load on scroll are tried too.
        await page.evaluate(async () => {
          for (let y = 0; y <= Math.min(document.documentElement.scrollHeight, 12_000); y += 700) {
            window.scrollTo({ top: y, behavior: "instant" });
            await new Promise((ok) => setTimeout(ok, 60));
          }
          window.scrollTo({ top: 0, behavior: "instant" });
        });
        // A known fault excuses only its own error. Everything else is still checked.
        expect(errors.filter((e) => !known[name]?.error || !e.includes(known[name].error)), `script errors on the page${blocked.length ? `. It asked for these outside addresses, which tests block: ${[...new Set(blocked)].join(", ")}. Host the file in public/` : ""}`).toEqual([]);
        const wide = await sideways(page);
        expect(wide, "the page is this many pixels too wide").toBeLessThanOrEqual(1);
      } catch (error) {
        // Taken here because a heavy 3D page is often too slow for the automatic picture.
        const picture = await page.screenshot({ timeout: 30_000 }).catch(() => null);
        if (picture) await testInfo.attach("the page when it failed", { body: picture, contentType: "image/png" });
        throw error;
      }
      await context.close();
    });
  }
}
