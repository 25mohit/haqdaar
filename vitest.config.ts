import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: { globals: true, environment: "jsdom", include: ["tests/**/*.test.ts?(x)"] },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, ".") } },
});
