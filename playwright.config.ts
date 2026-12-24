import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60000,
  use: {
    baseURL: process.env.TEST_URL || "http://localhost:3000",
    channel: process.env.CI ? undefined : "msedge",
  },
});
