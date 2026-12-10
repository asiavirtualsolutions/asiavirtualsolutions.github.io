/**
 * Builds an RSS 2.0 document. Pure function, no Astro imports, so it is unit tested.
 * Dates must be real publication dates; items are sorted newest first.
 */
export interface FeedItem {
  title: string;
  /** Absolute URL of the page. Also used as the guid. */
  link: string;
  description: string;
  pubDate: Date;
  category?: string;
}

export interface FeedChannel {
  title: string;
  /** Absolute URL of the site home page. */
  link: string;
  /** Absolute URL of this feed. */
  self: string;
  description: string;
  language: string;
}

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Newest first; items with the same date keep their given order. */
export function sortItems(items: FeedItem[]): FeedItem[] {
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => b.item.pubDate.getTime() - a.item.pubDate.getTime() || a.i - b.i)
    .map((x) => x.item);
}

export function buildRss(channel: FeedChannel, items: FeedItem[]): string {
  const sorted = sortItems(items);
  for (const it of sorted) {
    if (Number.isNaN(it.pubDate.getTime())) throw new Error(`Invalid date for ${it.link}`);
    if (!/^https?:\/\//.test(it.link)) throw new Error(`Feed link must be absolute: ${it.link}`);
  }
  const lastBuild = sorted[0]?.pubDate;
  const e = escapeXml;
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${e(channel.title)}</title>`,
    `    <link>${e(channel.link)}</link>`,
    `    <atom:link href="${e(channel.self)}" rel="self" type="application/rss+xml" />`,
    `    <description>${e(channel.description)}</description>`,
    `    <language>${e(channel.language)}</language>`,
    ...(lastBuild ? [`    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>`] : []),
    ...sorted.flatMap((it) => [
      '    <item>',
      `      <title>${e(it.title)}</title>`,
      `      <link>${e(it.link)}</link>`,
      `      <guid isPermaLink="true">${e(it.link)}</guid>`,
      `      <description>${e(it.description)}</description>`,
      `      <pubDate>${it.pubDate.toUTCString()}</pubDate>`,
      ...(it.category ? [`      <category>${e(it.category)}</category>`] : []),
      '    </item>',
    ]),
    '  </channel>',
    '</rss>',
    '',
  ];
  return lines.join('\n');
}
