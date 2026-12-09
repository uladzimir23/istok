import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./apps/site/src",
  testMatch: "**/*.test.ts",
  fullyParallel: true,
  retries: 0,
  workers: 4,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
