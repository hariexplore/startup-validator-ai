import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const BASE = "/startup/";

export default defineConfig({
  base: BASE,
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5174,
    proxy: {
      "/startup/api": {
        target: "http://localhost:8001",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/startup/, ""),
      },
    },
  },
});
