/** Runs the template checker on every template folder. A new template must pass; an old one may not get worse. */
import { execFile } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

const known = JSON.parse(readFileSync("test/known-issues.json", "utf8"));
const names = readdirSync("src/components/templates", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

const check = (name) => new Promise((done) => execFile(process.execPath, ["scripts/check-template.mjs", name], (error, out, err) => done({ failed: !!error, out: out + err })));

it("finds the templates", () => expect(names.length).toBeGreaterThanOrEqual(18));

it.concurrent.each(names)("%s follows the template rules", async (name) => {
  const { failed, out } = await check(name);
  const count = out.match(/(\d+) error\(s\)/)?.[1];
  expect(count, `the checker did not finish:\n${out}`).toBeDefined();
  expect(failed).toBe(Number(count) > 0);
  const allowed = known.templateRules[name] ?? 0;
  expect(Number(count), `${count} errors, ${allowed} allowed. Run: npm run check-template ${name}\n${out.slice(0, 3000)}`).toBeLessThanOrEqual(allowed);
});
