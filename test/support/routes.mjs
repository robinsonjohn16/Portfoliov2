/** Finds every API route in the source, so a new route is tested without anyone adding it to a list. */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const API = path.resolve("src/app/api");
const METHODS = "GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS";

export function findRoutes() {
  const files = readdirSync(API, { recursive: true, encoding: "utf8" }).filter((f) => /(^|\/)route\.(js|jsx|ts|tsx)$/.test(f));
  return files.flatMap((file) => {
    const code = readFileSync(path.join(API, file), "utf8");
    const methods = new Set([
      ...[...code.matchAll(new RegExp(`export\\s+(?:async\\s+)?(?:function|const|let)\\s+(${METHODS})\\b`, "g"))].map((m) => m[1]),
      ...[...code.matchAll(/export\s*\{([^}]*)\}/g)].flatMap((m) => [...m[1].matchAll(new RegExp(`(?:^|[\\s,])(${METHODS})\\s*(?=,|$)`, "g"))].map((x) => x[1])),
    ]);
    if (!methods.size) throw new Error(`src/app/api/${file}: no route methods found. Teach test/support/routes.mjs how this file exports them`);
    const url = "/api/" + path.dirname(file);
    return [...methods].map((method) => ({ method, url, key: `${method} ${url}` }));
  });
}
