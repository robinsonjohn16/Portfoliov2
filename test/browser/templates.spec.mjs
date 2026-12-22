/** Opens every template found in the source, with a full and an almost empty profile, on a computer and a phone. */
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { stayLocal } from "./local.mjs";

const sites = JSON.parse(readFileSync("test/.sites.json", "utf8"));
const known = JSON.parse(readFileSync("test/known-issues.json", "utf8")).templatePages;

for (const { name, kind, url } of sites) {
  for (const [screen, viewport] of [["computer", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]]) {
    const id = `${name}, ${kind} profile, ${screen}`;
    test(id, async ({ browser }) => {
      if (known[id]) test.fail(true, known[id]);
      const context = await browser.newContext({ viewport, isMobile: screen === "phone", hasTouch: screen === "phone", reducedMotion: "reduce" });
      const page = await context.newPage();
      await stayLocal(context);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message.slice(0, 300)));
      const response = await page.goto(url, { waitUntil: "load" });
      expect(response.status()).toBe(200);
      await expect(page).toHaveTitle(/Asha Verma/);
      await expect.poll(() => page.evaluate(() => /asha/i.test(document.body.innerText)), { message: "the person's name shows on the page", timeout: 20_000 }).toBe(true);
      // Down and back up, so parts that load on scroll are tried too.
      await page.evaluate(async () => {
        for (let y = 0; y <= Math.min(document.documentElement.scrollHeight, 12_000); y += 700) {
          window.scrollTo(0, y);
          await new Promise((ok) => setTimeout(ok, 60));
        }
        window.scrollTo(0, 0);
      });
      expect(errors, "script errors on the page").toEqual([]);
      const wide = await page.evaluate(() => {
        window.scrollTo(500, 0);
        return window.scrollX;
      });
      expect(wide, "the page scrolls sideways by this many pixels").toBeLessThanOrEqual(1);
      await context.close();
    });
  }
}
