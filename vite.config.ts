import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    // Honour a port assigned by the harness/host (PORT), else the Vite default.
    // Nothing here is pinned to 5173 — auth uses emailed OTP codes, not redirects.
    port: Number(process.env.PORT) || 5173,
  },
});
