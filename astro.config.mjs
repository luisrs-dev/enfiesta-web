import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  site: "https://enfiesta.cl",
  output: "static",
  trailingSlash: "always",
  integrations: [sitemap()],
  vite: { plugins: [tailwind()] },
  devToolbar: { enabled: false },
});
