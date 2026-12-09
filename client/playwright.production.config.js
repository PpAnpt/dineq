import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import base from './playwright.config.js';

// Supplemental FINAL-06 regression: run the unchanged journeys against the
// Express-served production build, rather than Vite's development fallback.
// Importing the base also enforces the separate *_test database guard.
const port = Number(process.env.E2E_PRODUCTION_PORT || 35478);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('E2E_PRODUCTION_PORT must be an integer between 1 and 65535');
}
const origin = `http://localhost:${port}`;

export default defineConfig({
  ...base,
  outputDir: '../.local/e2e-production-results',
  use: { ...base.use, baseURL: origin },
  webServer: {
    command: 'node server/src/server.js',
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    url: `${origin}/api/ready`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL,
      PORT: String(port),
      APP_ORIGIN: origin,
      COOKIE_SECURE: 'false',
      NODE_ENV: 'production',
    },
  },
});
