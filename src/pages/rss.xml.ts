import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site, absoluteUrl } from '../data/site';
import { tools } from '../data/tools';
import { buildRss, type FeedItem } from '../lib/feed/rss';

/**
 * /rss.xml: every guide, doc and tool page, newest first, with its real publication date.
 * Generated from the same data as the pages, so new content appears here automatically.
 */
export const GET: APIRoute = async () => {
  const guides = (await getCollection('guides', ({ data }) => !data.draft)).sort((a, b) => a.data.order - b.data.order);
  const docs = (await getCollection('docs', ({ data }) => !data.draft)).sort((a, b) => a.data.order - b.data.order);

  const items: FeedItem[] = [
    ...guides.map((g) => ({
      title: g.data.title,
      link: absoluteUrl(`guides/${g.id}/`),
      description: g.data.description,
      pubDate: g.data.published,
      category: 'Guides',
    })),
    ...tools.map((t) => ({
      title: `${t.name}: free online tool`,
      link: absoluteUrl(`tools/${t.slug}/`),
      description: t.description,
      pubDate: new Date(`${t.published}T00:00:00Z`),
      category: 'Tools',
    })),
    ...docs.map((d) => ({
      title: d.data.title,
      link: absoluteUrl(`docs/${d.id}/`),
      description: d.data.description,
      pubDate: d.data.published,
      category: 'Documentation',
    })),
  ];

  const xml = buildRss(
    {
      title: site.name,
      link: absoluteUrl(''),
      self: absoluteUrl('rss.xml'),
      description: site.tagline,
      language: site.lang,
    },
    items,
  );
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
