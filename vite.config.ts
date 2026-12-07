import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { copyFile } from "node:fs/promises";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_");
  return {
    base: env.VITE_BASE_PATH || "/",
    plugins: [
      react(),
      {
        name: "spa-static-host-fallback",
        // GitHub Pages and several basic static hosts serve 404.html for deep links.
        // Copy the built entry so BrowserRouter can render routes on direct visits.
        async closeBundle() {
          await copyFile("dist/index.html", "dist/404.html");
        },
      },
    ],
  };
});

