import { expect, test } from '@playwright/test';

import { sitePath } from '../../src/lib/site';

test.use({ javaScriptEnabled: false });

const pages = [
  { name: 'home', url: sitePath() },
  { name: 'projects', url: sitePath('projects/') },
  { name: 'project-poster', url: sitePath('projects/model-gateway/') },
  {
    name: 'note',
    url: `http://127.0.0.1:4326${sitePath('notes/latency-budget/')}`,
  },
];

for (const { name, url } of pages) {
  test(
    `${name} matches its visual baseline`,
    { tag: '@visual' },
    async ({ page }) => {
      const response = await page.goto(url);
      expect(response?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`${name}.png`, {
        fullPage: true,
        maxDiffPixelRatio: 0.002,
        timeout: 20_000,
      });
    },
  );
}
