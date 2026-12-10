import { describe, it, expect } from 'vitest';
import { buildRss, escapeXml, sortItems, type FeedItem } from '../../src/lib/feed/rss';

const channel = {
  title: 'Site & Tools',
  link: 'https://example.com/',
  self: 'https://example.com/rss.xml',
  description: 'Guides <and> tools',
  language: 'en',
};
const item = (link: string, date: string, title = 'T'): FeedItem => ({
  title,
  link,
  description: 'D',
  pubDate: new Date(date),
});

describe('escapeXml', () => {
  it('escapes the five XML special characters', () => {
    expect(escapeXml(`a & b < c > d " e ' f`)).toBe('a &amp; b &lt; c &gt; d &quot; e &apos; f');
  });
});

describe('sortItems', () => {
  it('puts the newest first and keeps the given order for equal dates', () => {
    const out = sortItems([
      item('https://e.com/a/', '2026-01-01'),
      item('https://e.com/b/', '2026-03-01'),
      item('https://e.com/c/', '2026-01-01'),
    ]);
    expect(out.map((i) => i.link)).toEqual(['https://e.com/b/', 'https://e.com/a/', 'https://e.com/c/']);
  });
});

describe('buildRss', () => {
  it('builds a valid RSS 2.0 channel with escaped text', () => {
    const xml = buildRss(channel, [item('https://example.com/x/?a=1&b=2', '2026-12-10', 'Lists & <Links>')]);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<title>Site &amp; Tools</title>');
    expect(xml).toContain('<description>Guides &lt;and&gt; tools</description>');
    expect(xml).toContain('<title>Lists &amp; &lt;Links&gt;</title>');
    expect(xml).toContain('<link>https://example.com/x/?a=1&amp;b=2</link>');
    expect(xml).toContain('<guid isPermaLink="true">https://example.com/x/?a=1&amp;b=2</guid>');
    expect(xml).toContain('<pubDate>Thu, 10 Dec 2026 00:00:00 GMT</pubDate>');
    expect(xml).toContain('<lastBuildDate>Thu, 10 Dec 2026 00:00:00 GMT</lastBuildDate>');
    expect(xml).toContain('rel="self"');
  });

  it('uses the newest item date as lastBuildDate', () => {
    const xml = buildRss(channel, [item('https://e.com/a/', '2026-01-01'), item('https://e.com/b/', '2026-05-01')]);
    expect(xml).toContain('<lastBuildDate>Fri, 01 May 2026 00:00:00 GMT</lastBuildDate>');
  });

  it('rejects relative links and invalid dates', () => {
    expect(() => buildRss(channel, [item('/relative/', '2026-01-01')])).toThrow(/absolute/);
    expect(() => buildRss(channel, [item('https://e.com/a/', 'not a date')])).toThrow(/Invalid date/);
  });
});
