import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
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
      filter: (page) => !/(?:^|\/)dev(?:\/|$)/.test(new URL(page).pathname),
    }),
  ],
});
