import path from "node:path";
import { defineConfig } from "vitest/config";

// `unit` needs nothing running. `app` drives the built app, see README.
const alias = { "@": path.resolve("src") };
const cacheDir = "test/node_modules/.vite";
export default defineConfig({
  cacheDir,
  resolve: { alias },
  test: {
    projects: [
      { resolve: { alias }, cacheDir, test: { name: "unit", include: ["test/unit/*.test.js"], testTimeout: 30_000 } },
      { resolve: { alias }, cacheDir, test: { name: "app", include: ["test/app/*.test.js"], testTimeout: 60_000, hookTimeout: 60_000 } },
    ],
  },
});
