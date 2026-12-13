import type { APIRoute } from 'astro';

import { sitePath } from '../lib/site';

export const GET: APIRoute = ({ site, url }) => {
  const sitemap = new URL(sitePath('sitemap-index.xml'), site ?? url.origin);

  return new Response(`User-agent: *\nDisallow:\nSitemap: ${sitemap.href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
