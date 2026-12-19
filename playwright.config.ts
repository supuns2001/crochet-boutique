import fs from "node:fs";
import { defineConfig } from "@playwright/test";

const PORT = 3110;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const WINDOWS_CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
];

const localChrome = WINDOWS_CHROME_CANDIDATES.find((candidate) =>
  fs.existsSync(candidate),
);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    headless: true,
    launchOptions: localChrome
      ? {
          executablePath: localChrome,
          args: ["--no-sandbox", "--disable-gpu"],
        }
      : {
          args: ["--no-sandbox", "--disable-gpu"],
        },
    trace: "on-first-retry",
  },
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
