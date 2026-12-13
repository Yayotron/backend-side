import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { site, sitePath } from '../../src/lib/site';

const draft = sitePath('notes/latency-budget/');
const draftPreview = `http://127.0.0.1:4326${draft}`;
const components = sitePath('dev/components/');
const missing = sitePath('not-a-portfolio-route/');
const sitemapPath = sitePath('sitemap-0.xml');

test('public metadata and crawl files use the Pages URL', async ({
  page,
  request,
}) => {
  const homeUrl = new URL(sitePath(), site).href;
  const imagePath = sitePath('social.png');
  await page.goto(sitePath());
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    homeUrl,
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    homeUrl,
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    new URL(imagePath, site).href,
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  );
  const person = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(JSON.parse(person ?? 'null')).toMatchObject({
    '@type': 'Person',
    url: homeUrl,
  });

  const image = await request.get(imagePath);
  expect(image.ok()).toBe(true);
  expect(image.headers()['content-type']).toContain('image/png');
  const robots = await request.get(sitePath('robots.txt'));
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(`Sitemap: ${homeUrl}sitemap-index.xml`);
  const index = await request.get(sitePath('sitemap-index.xml'));
  expect(index.ok()).toBe(true);
  expect(await index.text()).toContain(new URL(sitemapPath, site).href);
  const sitemap = await request.get(sitemapPath);
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml).toContain(`<loc>${homeUrl}</loc>`);
  expect(xml).toContain(`<loc>${homeUrl}notes/</loc>`);
  for (const excluded of [draft, components, sitePath('404')]) {
    expect(xml).not.toContain(excluded);
  }
});

test('every page fits the responsive viewports and passes axe', async ({
  page,
  request,
}, testInfo) => {
  test.setTimeout(180_000);
  const sitemap = await request.get(sitemapPath);
  expect(sitemap.ok()).toBe(true);
  const publicPaths = [
    ...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g),
  ].map((match) => new URL(match[1] ?? '').pathname);
  expect(publicPaths).toContain(sitePath());
  const nonPublicPaths = [components, missing, draftPreview];
  const widths =
    testInfo.project.name === 'mobile' ? [360, 390, 768] : [1024, 1440, 1920];
  const axeWidth = page.viewportSize()?.width;

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [...publicPaths, ...nonPublicPaths]) {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(response?.status(), path).toBe(path === missing ? 404 : 200);
      await page.evaluate(() => document.fonts.ready);
      const issues = await page.evaluate(() => {
        const issues: string[] = [];
        if (
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
        ) {
          issues.push('horizontal overflow');
        }
        for (const poster of document.querySelectorAll('.poster')) {
          const title = poster.querySelector('h3')?.getBoundingClientRect();
          const figure = poster
            .querySelector('.visual')
            ?.getBoundingClientRect();
          const summary = poster.querySelector('p')?.getBoundingClientRect();
          const bounds = poster.getBoundingClientRect();
          if (
            summary &&
            (summary.bottom > bounds.bottom + 1 ||
              (title && title.bottom > summary.top + 1))
          ) {
            issues.push(`clipped poster: ${poster.id}`);
          }
          if (
            figure &&
            title &&
            summary &&
            (title.bottom > figure.top + 1 || figure.bottom > summary.top + 1)
          ) {
            issues.push(`overlapping poster content: ${poster.id}`);
          }
        }
        return issues;
      });
      expect(issues, `${path} at ${width}px`).toEqual([]);
      if (width === axeWidth) {
        const robots = page.locator('meta[name="robots"]');
        if (nonPublicPaths.includes(path)) {
          await expect(robots).toHaveAttribute('content', 'noindex');
        } else {
          await expect(robots).toHaveCount(0);
          await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            'href',
            new URL(path, site).href,
          );
        }
        expect(
          (await new AxeBuilder({ page }).analyze()).violations,
          path,
        ).toEqual([]);
      }
    }
  }
});
