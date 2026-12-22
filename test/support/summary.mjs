/** Writes the results onto the GitHub run page in plain lines, so nobody has to open a log to see what broke. */
import { appendFileSync, existsSync, readFileSync, readdirSync } from "node:fs";

const dir = "test/results-json";
const clean = (text) => text.replace(/\u001b\[[0-9;]*m/g, "").replace(/^(AssertionError|Error): /, "");
/** The useful lines of a message: the first ones, without the source code and call stack. */
const short = (text) => clean(text || "no message").split("\n").map((l) => l.trim()).filter((l) => l && !/^(at |\d+ \||> \d+|\^|\|)/.test(l)).slice(0, 12).map((l) => l.slice(0, 220));

const failed = [];
let passed = 0;
for (const file of existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : []) {
  const report = JSON.parse(readFileSync(`${dir}/${file}`, "utf8"));
  if (report.testResults) {
    for (const f of report.testResults) {
      if (f.status === "failed" && !f.assertionResults.some((t) => t.status === "failed")) failed.push([f.name.split("/test/").pop(), short(f.message)]);
      for (const t of f.assertionResults) t.status === "failed" ? failed.push([t.fullName, short(t.failureMessages[0])]) : t.status === "passed" && passed++;
    }
  } else {
    for (const e of report.errors ?? []) failed.push(["The browser tests could not run", short(e.message)]);
    const walk = (suite) => {
      for (const spec of suite.specs ?? []) {
        if (spec.ok) passed++;
        else failed.push([spec.title, short(spec.tests[0]?.results.at(-1)?.error?.message)]);
      }
      (suite.suites ?? []).forEach(walk);
    };
    report.suites.forEach(walk);
  }
}
const part = process.argv[2] ?? "tests";
const code = (l) => "    " + l; // an indented block, so nothing in a message is read as markup
const lines = failed.length
  ? [`### What broke (${part}): ${failed.length} failed, ${passed} passed`, ...failed.flatMap(([name, why]) => ["", `**${name.replace(/[*<>`]/g, "")}**`, "", ...why.map(code)])]
  : passed
    ? [`### ${part}: ${passed} checks passed`]
    : [`### ${part}: stopped before any test finished`, "", "Open the job to see which step failed."];
const notes = "test/results-json/notes.txt";
if (existsSync(notes)) lines.push("", ...readFileSync(notes, "utf8").trim().split("\n").map((n) => `- ${n}`));
const out = lines.join("\n") + "\n\n";
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out);
else console.log(out);
