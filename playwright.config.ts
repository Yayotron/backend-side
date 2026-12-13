import { defineConfig } from '@playwright/test';

import { sitePath } from './src/lib/site';

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: Boolean(process.env['CI']),
  retries: 0,
  reporter: 'list',
  snapshotPathTemplate:
    '{testDir}/__screenshots__/{projectName}/{arg}-{platform}{ext}',
  use: {
    baseURL: 'http://127.0.0.1:4325',
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: [
    {
      command: 'astro preview --host 127.0.0.1 --port 4325',
      url: `http://127.0.0.1:4325${sitePath()}`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: 'astro dev --host 127.0.0.1 --port 4326 --ignore-lock',
      url: `http://127.0.0.1:4326${sitePath('notes/latency-budget/')}`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
