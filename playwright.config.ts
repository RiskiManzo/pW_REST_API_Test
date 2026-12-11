import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "https://jsonplaceholder.typicode.com",
    extraHTTPHeaders: { Accept: "application/json" },
  },
});
