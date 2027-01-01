import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  clearScreen: false,
  // Nada vira "data:" no build: a CSP do app só aceita arquivos próprios.
  build: { assetsInlineLimit: 0 },
  server: { port: 1420, strictPort: true },
});
