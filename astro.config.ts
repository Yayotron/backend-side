import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

import { base, site } from './src/lib/site';

export default defineConfig({
  site,
  base,
  markdown: {
    shikiConfig: {
      theme: {
        name: 'portfolio',
        type: 'dark',
        colors: {
          'editor.background': 'var(--color-ink)',
          'editor.foreground': 'var(--color-paper)',
        },
        tokenColors: [
          {
            scope: ['keyword', 'storage', 'constant'],
            settings: { foreground: 'var(--color-accent)' },
          },
          {
            scope: ['string', 'entity.name.function'],
            settings: { foreground: 'var(--color-support)' },
          },
        ],
      },
    },
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) =>
        !/(?:^|\/)(?:dev|404(?:\.html)?)(?:\/|$)/.test(new URL(page).pathname),
    }),
  ],
});
