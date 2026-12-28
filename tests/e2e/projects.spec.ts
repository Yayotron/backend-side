import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { sitePath } from '../../src/lib/site';

const pages = [
  { path: '/projects/', heading: 'Projects', section: 'Client work' },
  { path: '/ideas/', heading: 'Ideas', section: 'Price-aware autoscaler' },
  {
    path: '/projects/typeout/',
    heading: 'typeout.io',
    section: 'Targets',
  },
  {
    path: '/projects/s3-cost-reduction/',
    heading: 'S3 cost reduction',
    section: 'Targets',
  },
  {
    path: '/projects/opa-policies/',
    heading: 'OPA policies for Spring Boot',
    section: 'Targets',
  },
  {
    path: '/projects/price-aware-autoscaler/',
    heading: 'Price-aware autoscaler',
    section: 'What is still untested',
  },
  {
    path: '/projects/kubernetes-bottleneck-detection/',
    heading: 'Kubernetes bottleneck detection',
    section: 'What is still untested',
  },
  {
    path: '/projects/performance-metric-catalogue/',
    heading: 'Performance metric catalogue',
    section: 'What is still untested',
  },
  {
    path: '/projects/architecture-from-traces/',
    heading: 'Architecture from traces',
    section: 'What is still untested',
  },
  {
    path: '/projects/autonomous-driving-processing-platform/',
    heading: 'Autonomous driving, processing platform',
    section: undefined,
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

test('projects link to each detail layout and the BMW row lists results only in the description', async ({
  page,
}) => {
  await page.goto(sitePath('projects/'));
  await expect(
    page.getByRole('link', { name: 'Price-aware autoscaler' }),
  ).toHaveCount(0);
  const processingPlatform = page.getByRole('link', {
    name: 'Autonomous driving, processing platform',
  });
  const bmw = page.getByRole('article').filter({ has: processingPlatform });
  await expect(processingPlatform).toHaveAttribute(
    'href',
    sitePath('projects/autonomous-driving-processing-platform/'),
  );
  await expect(bmw.getByRole('list', { name: 'Results' })).toHaveCount(0);
  await expect(bmw).toContainText('throughput went up 4×');
  await expect(page.getByRole('link', { name: 'typeout.io' })).toHaveAttribute(
    'href',
    sitePath('projects/typeout/'),
  );
  await expect(
    page.getByRole('link', { name: 'S3 cost reduction' }),
  ).toHaveAttribute('href', sitePath('projects/s3-cost-reduction/'));
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Ideas' })
    .click();
  await expect(page).toHaveURL(sitePath('ideas/'));
  await expect(
    page.getByRole('link', { name: 'Price-aware autoscaler' }),
  ).toHaveAttribute('href', sitePath('projects/price-aware-autoscaler/'));
});
