import { expect, it } from 'vitest';

import { sitePath } from './site';

it('keeps links inside the GitHub Pages project', () => {
  expect(sitePath()).toBe('/backend-side/');
  expect(sitePath('projects/model-gateway/')).toBe(
    '/backend-side/projects/model-gateway/',
  );
  expect(sitePath('/rss.xml')).toBe('/backend-side/rss.xml');
});
