/** The one journey that must always work: a new person makes a site, signs up, and the site is live. */
import { expect, test } from "@playwright/test";
import { FAKES, HOST } from "../support/env.mjs";
import { stayLocal } from "./local.mjs";

test("build a site, sign up with the emailed code, see it live, then sign in again", async ({ page, context }) => {
  await stayLocal(context);
  const tag = Date.now().toString(36);
  const email = `browser-${tag}@example.test`;
  const password = "Correct-horse-1";

  await page.goto("/builder");
  await page.locator('input[name="fullName"]').fill(`Meera ${tag}`);
  await page.locator('input[name="professionalTitle"]').fill("Architect");
  await page.getByRole("button", { name: "Publish" }).first().click();
  await page.locator("#publish-subdomain").fill(`meera-${tag}`);
  await page.getByPlaceholder("Jane Doe", { exact: true }).fill(`Meera ${tag}`);
  await page.getByPlaceholder("you@example.com").fill(email);
  await page.getByPlaceholder("At least 8 characters").fill(password);
  await page.getByRole("button", { name: "Create account & publish" }).click();
  await expect(page.getByText("Verify your email")).toBeVisible();

  const mails = await (await fetch(`${FAKES}/mail?to=${email}`)).json();
  const code = mails[0].text.replace(/#[0-9a-f]{6}/gi, "").match(/\b\d{6}\b/)[0];
  await page.locator('input[inputmode="numeric"]').first().click();
  await page.keyboard.type(code);
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 30_000 });

  const live = await context.newPage();
  await live.goto(`http://meera-${tag}.${HOST}/`);
  await expect(live.getByText(`Meera ${tag}`).first()).toBeVisible();

  await context.clearCookies();
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.locator("#password").fill("Wrong-password-1");
  await page.locator('button[type="submit"]').click();
  await expect(page.getByText(/invalid|incorrect|wrong/i).first()).toBeVisible();
  await page.locator("#password").fill(password);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 30_000 });
});

for (const path of ["/", "/pricing", "/templates", "/login", "/contact", "/privacy", "/terms"]) {
  test(`${path} opens without errors, also on a phone`, async ({ page, context }) => {
    await stayLocal(context);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 300)));
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 850 });
      expect((await page.goto(path)).status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}
