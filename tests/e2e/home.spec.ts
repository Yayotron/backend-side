import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { sitePath } from '../../src/lib/site';

test('the home page loads without accessibility violations', async ({
  page,
}) => {
  const fontUrls: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'font') {
      fontUrls.push(request.url());
    }
  });

  const response = await page.goto(sitePath());

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle('Víctor Mars | Portfolio');
  await expect(page.getByRole('banner')).toHaveCount(1);
  await expect(
    page.getByRole('navigation', { name: 'Main navigation' }),
  ).toHaveCount(1);
  await expect(page.getByRole('main')).toHaveCount(1);
  const footer = page.getByRole('contentinfo');
  await expect(footer).toHaveCount(1);
  await expect(footer).toContainText('Víctor Mars');
  await expect(footer).toContainText('Gdańsk, Poland');
  await expect(footer.getByRole('listitem')).toHaveCount(3);
  await expect(
    footer.getByRole('link', { name: 'marsvicam@proton.me' }),
  ).toHaveAttribute('href', 'mailto:marsvicam@proton.me');
  await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/Yayotron',
  );
  await expect(footer.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/yayotron/',
  );
  await expect(
    page.getByRole('link', { name: 'Notes', exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { name: 'Víctor Mars', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'TODO: Latest note' }),
  ).toHaveCount(0);
  await expect(
    page.getByText('Designing for under 10 ms end to end'),
  ).toHaveCount(0);
  await expect(
    page.locator('script:not([type="application/ld+json"])'),
  ).toHaveCount(0);

  const fontsLoaded = await page.evaluate(async () => {
    await document.fonts.ready;

    return (
      document.fonts.check('400 18px "Archivo Black"') &&
      document.fonts.check('400 18px "DM Sans"') &&
      document.fonts.check('500 18px "DM Sans"') &&
      document.fonts.check('700 18px "DM Sans"')
    );
  });

  expect(fontsLoaded).toBe(true);
  expect(fontUrls.length).toBeGreaterThan(0);
  expect(
    fontUrls.every((url) => new URL(url).origin === new URL(page.url()).origin),
  ).toBe(true);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    ),
  ).toBe(false);

  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test('keyboard users can skip the navigation', async ({ page }) => {
  await page.goto(sitePath());
  await page.keyboard.press('Tab');

  const skipLink = page.getByRole('link', { name: 'Skip to content' });

  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  await expect(skipLink).toHaveCSS('outline-style', 'solid');
  await skipLink.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('main').getByRole('link', { name: 'typeout.io' }),
  ).toBeFocused();
});

test.describe('without browser JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the home content remains visible', async ({ page }) => {
    await page.goto(sitePath());

    await expect(
      page.getByRole('main').getByRole('heading', {
        name: 'Víctor Mars',
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'typeout.io' })).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'S3 cost reduction' }),
    ).toBeVisible();
  });
});
