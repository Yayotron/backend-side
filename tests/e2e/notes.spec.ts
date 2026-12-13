import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { site, sitePath } from '../../src/lib/site';

const draftPath = sitePath('notes/latency-budget/');
const draftTitle = 'Designing for under 10 ms end to end';

test('Notes is accessible and the production build does not expose drafts', async ({
  page,
  request,
}) => {
  const response = await page.goto(sitePath('notes/'));
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Notes' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: draftTitle })).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Subscribe via RSS' }),
  ).toHaveAttribute('href', sitePath('rss.xml'));
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const missing = await request.get(draftPath);
  expect(missing.status()).toBe(404);
  const feed = await request.get(sitePath('rss.xml'));
  expect(feed.ok()).toBe(true);
  const xml = await feed.text();
  expect(xml).toContain('<rss');
  expect(xml).toContain(`<link>${new URL(sitePath(), site).href}</link>`);
  expect(xml).not.toContain(draftPath);
  expect(xml).not.toContain(draftTitle);
});

test('the local-only draft preview renders the note, figures, and highlighted code', async ({
  page,
}) => {
  const origin = 'http://127.0.0.1:4326';
  await page.goto(`${origin}${sitePath('notes/')}`);
  await expect(page.getByRole('link', { name: draftTitle })).toHaveCount(0);

  const response = await page.goto(`${origin}${draftPath}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(
    page.getByRole('heading', { level: 1, name: draftTitle }),
  ).toBeVisible();
  await expect(page.getByText('Draft preview', { exact: false })).toBeVisible();
  await expect(page.locator('time')).toHaveText('12 Nov 2026');
  await expect(
    page.getByRole('img', { name: /Illustrative latency budget/ }),
  ).toBeVisible();
  await expect(page.locator('blockquote')).toContainText(
    'Treat every allocation as a hypothesis',
  );
  await expect(page.locator('pre.astro-code code')).toContainText('budgetMs');
  await expect(page.locator('pre.astro-code')).toHaveCSS(
    'background-color',
    'rgb(14, 42, 31)',
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
