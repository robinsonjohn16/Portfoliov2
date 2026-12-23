/** A line for the log, and for the GitHub run page (see summary.mjs). */
import { appendFileSync, mkdirSync } from "node:fs";

export function note(line) {
  console.log(line);
  if (!process.env.CI) return;
  mkdirSync("test/results-json", { recursive: true });
  appendFileSync("test/results-json/notes.txt", line + "\n");
}
