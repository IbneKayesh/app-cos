import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { buildVersion } from "./build/version.js";

// https://vite.dev/config/
export default defineConfig({
  base: "/mrp/",
  plugins: [react(), ...buildVersion()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
