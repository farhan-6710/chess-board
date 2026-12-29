import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { BRAND } from "./brand_manifest.js";
import { STORAGE_KEYS } from "./src/constants/storageKeys.js";

const SHARED_DIR = path.resolve(import.meta.dirname, "../shared");

const HTML_VALUES = {
  "%BRAND_NAME%": BRAND.name,
  "%BRAND_TAGLINE%": BRAND.tagline,
  "%BRAND_DESCRIPTION%": BRAND.description,
  "%BRAND_BACKGROUND%": BRAND.colors.dark.background,
  "%THEME_KEY%": STORAGE_KEYS.THEME,
  "%BOARD_THEME_KEY%": STORAGE_KEYS.BOARD_THEME,
  "%PIECE_THEME_KEY%": STORAGE_KEYS.PIECE_THEME,
};

const fillHtmlValues = {
  name: "fill-html-values",
  transformIndexHtml: (html) => html.replace(/%[A-Z_]+%/g, (name) => HTML_VALUES[name] ?? name),
};

export default defineConfig({
  plugins: [react(), tailwindcss(), fillHtmlValues],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@shared": SHARED_DIR,
    },
  },
  server: {
    port: 5173,
    // The server's CORS allows only this port, so fail instead of moving to another
    strictPort: true,
    fs: { allow: [import.meta.dirname, SHARED_DIR] },
  },
});
