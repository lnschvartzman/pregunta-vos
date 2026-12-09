import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [svelte()],
  // Vitest corre solo los tests de la lógica; los recorridos son de Playwright.
  test: { include: ["tests/logica/**/*.test.ts"] },
});
