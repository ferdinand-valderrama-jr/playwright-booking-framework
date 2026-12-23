import { defineConfig, devices, type ReporterDescription } from "@playwright/test";
import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(__dirname, ".env"), quiet: true });

const baseURL = process.env.BASE_URL ?? "https://automationintesting.online";
const channel = process.env.BROWSER_CHANNEL;

const reporters: ReporterDescription[] = [
  ["line"],
  ["html", { open: "never", outputFolder: "playwright-report" }],
  ...(process.env.CI
    ? ([["junit", { outputFile: "test-results/junit-results.xml" }]] as ReporterDescription[])
    : []),
];

export default defineConfig({
  testDir: "./src/tests",
  outputDir: "test-results",

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,

  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: reporters,

  use: {
    baseURL,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "retain-on-failure",
    actionTimeout: 15_000,
  },

  projects: [
    {
      name: "Unit",
      testMatch: /[\\/]src[\\/]tests[\\/]unit[\\/].*\.spec\.ts$/,
      retries: 0,
      timeout: 10_000,
    },
    {
      name: "API",
      testMatch: /[\\/]src[\\/]tests[\\/]api[\\/].*\.spec\.ts$/,
    },
    {
      name: "UI",
      testMatch: /[\\/]src[\\/]tests[\\/]ui[\\/].*\.spec\.ts$/,
      use: { ...devices["Desktop Chrome"], ...(channel ? { channel } : {}) },
    },
  ],
});
