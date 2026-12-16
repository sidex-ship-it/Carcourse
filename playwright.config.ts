import { defineConfig } from "@playwright/test";
const url = process.env.AGENCY_STATIC
  ? "https://agency.test"
  : process.env.AGENCY_TEST_URL;
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  use: {
    baseURL: url || "http://127.0.0.1:3000",
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
      args: ["--no-sandbox"],
    },
    reducedMotion: "reduce",
  },
  webServer: url
    ? undefined
    : {
        command: "npm run start",
        url: "http://127.0.0.1:3000",
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
      },
  reporter: "list",
});
