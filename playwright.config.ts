import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4261/";
export default defineConfig({
  testDir: "./tests",
  use: { ...devices["Desktop Chrome"], baseURL, trace: "retain-on-failure" },
  webServer: {
    command: "npm run build && npm run preview -- --strictPort --port 4261",
    url: baseURL,
    reuseExistingServer: false,
  },
});
