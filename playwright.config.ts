import { defineConfig } from "@playwright/test";

// Los recorridos se prueban en Chrome, contra el juego en modo desarrollo
// (que incluye el panel de controles con el que se acortan las partidas).
export default defineConfig({
  testDir: "tests/recorridos",
  timeout: 90_000,
  fullyParallel: true,
  use: {
    baseURL: "http://localhost:5174",
    channel: "chrome",
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    command: "npx vite --port 5174 --strictPort",
    url: "http://localhost:5174",
    reuseExistingServer: false,
  },
});
