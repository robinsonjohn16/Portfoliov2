import path from "node:path";
import { defineConfig } from "vitest/config";

// `unit` needs nothing running. `app` drives the built app, see README.
const alias = { "@": path.resolve("src") };
const cacheDir = "test/node_modules/.vite";
export default defineConfig({
  cacheDir,
  resolve: { alias },
  test: {
    // On GitHub the results also go to a file, which support/summary.mjs puts on the run page.
    ...(process.env.CI ? { reporters: ["default", "github-actions", "json"], outputFile: { json: `test/results-json/${process.argv.includes("app") ? "app" : "unit"}.json` } } : {}),
    projects: [
      { resolve: { alias }, cacheDir, test: { name: "unit", include: ["test/unit/*.test.js"], testTimeout: 30_000 } },
      { resolve: { alias }, cacheDir, test: { name: "app", include: ["test/app/*.test.js"], testTimeout: 60_000, hookTimeout: 60_000 } },
    ],
  },
});
