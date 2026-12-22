import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  css: {
    preprocessorOptions: {
      scss: { silenceDeprecations: ["legacy-js-api"] },
    },
  },
  server: {
    port: 5173,
    fs: { allow: ["../../"] },
  },
  optimizeDeps: {
    exclude: ["@istok/pb-schemas", "@istok/design-system"],
  },
});
