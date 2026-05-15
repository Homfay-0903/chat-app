import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === "electron" ? "./" : "/",
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
}));
