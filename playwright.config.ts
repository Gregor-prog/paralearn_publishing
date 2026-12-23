import { defineConfig } from "@playwright/test";

/** Run through e2e/run.sh (`npm run test:e2e`, `npm run test:e2e:demo`), which starts everything the tests need. */
export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  workers: 1, // one shared database and mailbox
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: !!process.env.CI,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3100",
    channel: process.env.E2E_BROWSER_CHANNEL ?? "chrome",
    locale: "en-NG",
    timezoneId: "Africa/Lagos",
    // The site scrolls smoothly otherwise, and a click can land while the page is still moving.
    contextOptions: { reducedMotion: "reduce" },
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "live", testDir: "./e2e/live" },
    { name: "demo", testDir: "./e2e/demo" },
  ],
});
