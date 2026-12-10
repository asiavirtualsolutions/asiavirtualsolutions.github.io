import { defineConfig, devices } from '@playwright/test';

const PORT = 4329;
const isCI = !!process.env.CI;

/**
 * Runs against the built site (astro preview serves dist/), so run `npm run build` first.
 * Locally it uses the installed Google Chrome; in CI the Playwright Chromium.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  testIgnore: '**/_tmp/**',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], ...(isCI ? {} : { channel: 'chrome' }) },
    },
  ],
  webServer: {
    command: `npx astro preview --port ${PORT} --host localhost`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !isCI,
    timeout: 60_000,
  },
});
