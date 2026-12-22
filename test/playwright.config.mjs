import { defineConfig } from "@playwright/test";
import { HOST } from "./support/env.mjs";

export default defineConfig({
  testDir: "browser",
  forbidOnly: !!process.env.CI,
  retries: 0, // a flaky test should be fixed, not hidden
  fullyParallel: true,
  workers: process.env.CI ? 2 : 1,
  timeout: 90_000,
  reporter: process.env.CI ? [["list"], ["github"], ["json", { outputFile: "results-json/browser.json" }], ["html", { open: "never", outputFolder: "report" }]] : "list",
  outputDir: "results",
  use: {
    baseURL: `http://${HOST}`,
    screenshot: "only-on-failure",
    // 3D templates need WebGL, which a machine without a graphics card only offers in software.
    launchOptions: { args: ["--mute-audio", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"] },
  },
});
