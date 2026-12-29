import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // O backend só aceita pedidos desta origem (CORS_ORIGIN), por isso a porta é fixa.
  server: { port: 5173, strictPort: true }
});
