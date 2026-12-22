import { defineConfig } from "@playwright/test";
export default defineConfig({
  use: { channel: "chrome", baseURL: "http://127.0.0.1:4343" },
  webServer: {
    reuseExistingServer: true,
    command: "python3 -m http.server 4343 --directory dist --bind 127.0.0.1",
    url: "http://127.0.0.1:4343",
  },
});
