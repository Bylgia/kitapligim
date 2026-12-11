import { defineConfig } from '@playwright/test';

const testPreview = process.env.TEST_PREVIEW === '1';
const externalURL = process.env.TEST_BASE_URL;
const baseURL = externalURL || (testPreview ? 'http://127.0.0.1:4173' : 'http://127.0.0.1:5173');

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    viewport: { width: 1440, height: 1100 },
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  },
  webServer: externalURL ? undefined : {
    command: testPreview ? 'npm run preview -- --port 4173 --strictPort' : 'npm run dev -- --port 5173 --strictPort',
    url: baseURL,
    reuseExistingServer: !testPreview && !process.env.CI,
  },
});
