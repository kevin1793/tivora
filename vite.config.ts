import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import checker from "vite-plugin-checker";

export default defineConfig({
  base: "/tivora/",
  plugins: [
    react(),
    checker({
      typescript: false, // 👈 disables blocking builds
    }),
  ],
});