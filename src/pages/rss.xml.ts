import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

import { getNotePath, getPublishedNotes } from '../lib/notes';
import { sitePath } from '../lib/site';

export const GET: APIRoute = async ({ site, url }) => {
  const notes = getPublishedNotes(await getCollection('notes'));

  return rss({
    title: 'Notes | Víctor Mars',
    description: 'Notes on backend engineering and cloud architecture.',
    site: new URL(sitePath(), site ?? url.origin),
    items: notes.map(({ id, data }) => ({
      title: data.title,
      description: data.summary,
      pubDate: data.date,
      link: getNotePath(id),
    })),
  });
};
