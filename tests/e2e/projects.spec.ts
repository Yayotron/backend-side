import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { sitePath } from '../../src/lib/site';

const pages = [
  { path: '/projects/', heading: 'Projects', section: 'Ideas' },
  {
    path: '/projects/model-gateway/',
    heading: 'Model gateway',
    section: 'Targets',
  },
  {
    path: '/projects/slo-as-code/',
    heading: 'SLO as code',
    section: 'What is still untested',
  },
  {
    path: '/projects/multi-region-ml-platform/',
    heading: 'Multi-region ML platform',
    section: 'Results',
  },
  { path: '/not-a-portfolio-route/', heading: '404', section: undefined },
];

for (const { path, heading, section } of pages) {
  test(`${path} renders its content without accessibility violations`, async ({
    page,
  }) => {
    const response = await page.goto(sitePath(path));
    expect(response?.status()).toBe(heading === '404' ? 404 : 200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(
      page.getByRole('heading', { level: 1, name: heading }),
    ).toBeVisible();
    if (section)
      await expect(
        page.getByRole('heading', { name: section, exact: true }),
      ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test('projects link to each detail layout and the gateway shows its sample diagram', async ({
  page,
}) => {
  await page.goto(sitePath('projects/'));
  await expect(page.getByRole('link', { name: 'SLO as code' })).toHaveAttribute(
    'href',
    sitePath('projects/slo-as-code/'),
  );
  await expect(
    page.getByRole('link', { name: 'Multi-region ML platform' }),
  ).toHaveAttribute('href', sitePath('projects/multi-region-ml-platform/'));
  await page.getByRole('link', { name: 'Model gateway' }).click();
  await expect(
    page.getByRole('img', { name: 'Illustrative Model gateway architecture' }),
  ).toBeVisible();
});
