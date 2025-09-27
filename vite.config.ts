import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
// These Replit plugins are safe to keep, they just won't do anything locally.
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

export default defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    // The rest of your Replit plugins are conditionally loaded and are fine to leave.
  ],
  // This tells Vite where to find your files when you use aliases like `@/components`.
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  // This tells Vite that your frontend's root folder is `/client`.
  root: path.resolve(import.meta.dirname, "client"),
  // This configures the build output directory.
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  // --- THIS IS THE FIX ---
  // This block explicitly sets the port for the frontend dev server.
  server: {
    port: 5173,
    strictPort: true, // Fails if the port is already in use
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});