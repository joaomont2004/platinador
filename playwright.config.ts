import { defineConfig, devices } from "@playwright/test";

/**
 * E2E contra o build de produção local (`npm run build` antes).
 * Precisa do .env.local com DATABASE_URL etc.; não roda no CI (sem banco lá).
 * Uso: npm run e2e
 */
const PORT = 3210;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "off" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    env: { APP_URL: `http://localhost:${PORT}` },
    timeout: 60_000,
  },
});
