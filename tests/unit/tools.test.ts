import { describe, expect, it } from 'vitest';
import { splitLines, checkInputSize } from '../../src/lib/tools/lines';
import { checkHttpUrl, normalizeUrl } from '../../src/lib/tools/url';
import { dedupeUrls } from '../../src/lib/tools/dedupe';
import { cleanUrlList, DEFAULT_CLEANER_OPTIONS } from '../../src/lib/tools/cleaner';
import { extractDomains, DEFAULT_DOMAIN_OPTIONS } from '../../src/lib/tools/domains';
import { parseSpintax, countCombinations, sampleSpintax, seededRandom, formatBig, SPINTAX_LIMITS } from '../../src/lib/tools/spintax';
import { buildSitemap, isValidW3cDate, escapeXml, SITEMAP_LIMITS } from '../../src/lib/tools/sitemap';

describe('lines', () => {
  it('handles LF, CRLF, CR and a trailing newline', () => {
    expect(splitLines('a\r\nb\nc\rd\n')).toEqual(['a', 'b', 'c', 'd']);
    expect(splitLines('')).toEqual([]);
    expect(splitLines('\n\n')).toEqual(['', '']);
  });
  it('rejects oversized input', () => {
    expect(checkInputSize('a\nb\nc', 100, 2).ok).toBe(false);
    expect(checkInputSize('abc', 2).ok).toBe(false);
    expect(checkInputSize('a\nb', 100, 2).ok).toBe(true);
  });
});

describe('url validation', () => {
  it.each([
    ['https://example.com/', true],
    ['HTTP://Example.com/Path?q=1#x', true],
    ['https://[2001:db8::1]:8443/x', true],
    ['http://münchen.de/straße', true],
    ['http:example.com', false],
    ['example.com', false],
    ['ftp://example.com/', false],
    ['javascript:alert(1)', false],
    ['https://exa mple.com/', false],
    ['https://', false],
    ['http://exa<mple.com/', false],
  ])('%s -> %s', (input, ok) => {
    expect(checkHttpUrl(input).ok).toBe(ok);
  });

  it('never rewrites unless an option is on', () => {
    const raw = 'HTTPS://Example.COM:443/Path/?b=2&a=1#Top';
    expect(normalizeUrl(raw, {})).toBe(raw);
    expect(normalizeUrl(raw, { lowercaseHost: true })).toBe('HTTPS://example.com:443/Path/?b=2&a=1#Top');
    expect(normalizeUrl(raw, { removeDefaultPort: true })).toBe('HTTPS://Example.COM/Path/?b=2&a=1#Top');
    expect(normalizeUrl(raw, { removeFragment: true })).toBe('HTTPS://Example.COM:443/Path/?b=2&a=1');
  });
  it('keeps non-default ports and user info', () => {
    expect(normalizeUrl('http://User@Host.com:8080/', { lowercaseHost: true, removeDefaultPort: true })).toBe('http://User@host.com:8080/');
    expect(normalizeUrl('http://example.com:443/', { removeDefaultPort: true })).toBe('http://example.com:443/');
  });
});

describe('URL duplicate remover', () => {
  const input = [
    '  https://example.com/a  ',
    'https://example.com/a',
    '',
    'https://EXAMPLE.com/a',
    'http://example.com/a',
    'https://example.com/a?x=1',
    'https://example.com/a#part',
    'not a url',
    'https://example.com/A',
  ].join('\r\n');

  it('exact dedupe after trimming, first occurrence and order kept', () => {
    const r = dedupeUrls(input);
    expect(r.unique).toEqual([
      'https://example.com/a',
      'https://EXAMPLE.com/a',
      'http://example.com/a',
      'https://example.com/a?x=1',
      'https://example.com/a#part',
      'https://example.com/A',
    ]);
    expect(r.counts).toEqual({ inputLines: 9, blank: 1, unique: 6, duplicates: 1, invalid: 1 });
    expect(r.duplicates[0]).toEqual({ line: 2, value: 'https://example.com/a', firstLine: 1 });
    expect(r.invalid[0].line).toBe(8);
  });

  it('applies only the chosen normalizations, never merging http/https, queries or path case', () => {
    const r = dedupeUrls(input, { lowercaseHost: true, removeFragment: true });
    expect(r.unique).toEqual(['https://example.com/a', 'http://example.com/a', 'https://example.com/a?x=1', 'https://example.com/A']);
  });
});

describe('URL list cleaner', () => {
  const input = ' https://b.com/x \n\nhttp://a.com/y#frag\nftp://c.com/\nhttps://b.com/x\nhttps://a.com/z';
  it('reports every change', () => {
    const r = cleanUrlList(input);
    expect(r.output).toEqual(['https://b.com/x', 'http://a.com/y#frag', 'https://a.com/z']);
    expect(r.summary).toMatchObject({ inputLines: 6, trimmed: 1, blankRemoved: 1, rejected: 1, duplicatesRemoved: 1, outputLines: 3 });
  });
  it('filters by protocol, strips fragments and sorts', () => {
    const r = cleanUrlList(input, { ...DEFAULT_CLEANER_OPTIONS, protocol: 'https', removeFragments: true, sort: 'asc' });
    expect(r.output).toEqual(['https://a.com/z', 'https://b.com/x']);
    expect(r.filtered).toHaveLength(1);
    expect(r.summary.fragmentsRemoved).toBe(0);
  });
  it('can keep invalid lines and blank lines when the user turns checks off', () => {
    const r = cleanUrlList('x\n\ny', { ...DEFAULT_CLEANER_OPTIONS, validate: false, removeBlank: false });
    expect(r.output).toEqual(['x', '', 'y']);
  });
});

describe('domain extractor', () => {
  const lines = [
    'https://www.example.co.uk/page',
    'https://sites.google.com/view/demo',
    'https://foo.blogspot.com/2020/post.html',
    'http://192.168.0.1/admin',
    'http://[2001:db8::1]/',
    'https://münchen.de/',
    'http://localhost:3000/',
    'https://co.uk/',
    'blog.example.com/path',
    'mailto:test@example.com',
    'https://shop.example.com:8443/cart',
  ].join('\n');

  it('registrable domains with private suffixes (default)', () => {
    const r = extractDomains(lines);
    expect(r.output).toEqual(['example.co.uk', 'google.com', 'foo.blogspot.com', 'xn--mnchen-3ya.de', 'example.com', 'example.com']);
    expect(r.special.map((s) => s.kind)).toEqual(['ip', 'ip', 'single-label', 'suffix-only']);
    expect(r.invalid).toHaveLength(1);
  });
  it('registrable domains without private suffixes', () => {
    const r = extractDomains(lines, { ...DEFAULT_DOMAIN_OPTIONS, privateSuffixes: false });
    expect(r.output[2]).toBe('blogspot.com');
  });
  it('full host names, deduped and sorted', () => {
    const r = extractDomains(lines + '\nhttps://www.example.co.uk/other', { ...DEFAULT_DOMAIN_OPTIONS, mode: 'hostname', dedupe: true, sort: true });
    expect(r.output).toEqual(['blog.example.com', 'foo.blogspot.com', 'shop.example.com', 'sites.google.com', 'www.example.co.uk', 'xn--mnchen-3ya.de']);
  });
  it('rejects bare hosts when that option is off', () => {
    const r = extractDomains('example.com', { ...DEFAULT_DOMAIN_OPTIONS, allowBareHosts: false });
    expect(r.invalid).toHaveLength(1);
  });
});

describe('spintax', () => {
  it('parses nested groups and counts combinations', () => {
    const p = parseSpintax('{Hello|Hi} {world|{big|small} planet}!');
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(countCombinations(p.nodes)).toBe(6n);
    expect(p.groups).toBe(3);
    expect(p.maxDepth).toBe(2);
  });
  it('handles escapes and top-level pipes as text', () => {
    const p = parseSpintax('a \\{b\\} c|d {x\\|y|z}');
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    const s = sampleSpintax(p.nodes, 50, seededRandom(1));
    for (const v of s.samples) expect(['a {b} c|d x|y', 'a {b} c|d z']).toContain(v);
  });
  it('allows empty options', () => {
    const p = parseSpintax('{a|}');
    expect(p.ok && countCombinations(p.nodes)).toBe(2n);
  });
  it.each([
    ['{a|b', 'never closed'],
    ['a}b', 'no matching'],
    ['x {} y', 'Empty group'],
    ['end\\', 'backslash'],
  ])('reports errors with position: %s', (input, msg) => {
    const p = parseSpintax(input);
    expect(p.ok).toBe(false);
    if (!p.ok) expect(p.error.message).toContain(msg);
  });
  it('reports the line and column of an error', () => {
    const p = parseSpintax('line one\nline {two');
    expect(p.ok).toBe(false);
    if (!p.ok) expect([p.error.line, p.error.column]).toEqual([2, 6]);
  });
  it('limits nesting depth and input size', () => {
    const deep = '{'.repeat(SPINTAX_LIMITS.maxDepth + 1) + 'x' + '}'.repeat(SPINTAX_LIMITS.maxDepth + 1);
    expect(parseSpintax(deep).ok).toBe(false);
    expect(parseSpintax('a'.repeat(SPINTAX_LIMITS.maxInputChars + 1)).ok).toBe(false);
  });
  it('counts huge totals with BigInt without generating them', () => {
    const p = parseSpintax('{a|b|c|d|e|f|g|h|i|j} '.repeat(40));
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    const c = countCombinations(p.nodes);
    expect(c).toBe(10n ** 40n);
    expect(formatBig(c)).toBe('about 1.00 × 10^40');
    expect(formatBig(1234n)).toBe('1,234');
  });
  it('caps the sample count and is repeatable with a seed', () => {
    const p = parseSpintax('{a|b|c}');
    if (!p.ok) throw new Error('parse failed');
    expect(sampleSpintax(p.nodes, 500).samples).toHaveLength(100);
    expect(sampleSpintax(p.nodes, 0).samples).toHaveLength(1);
    expect(sampleSpintax(p.nodes, 10, seededRandom(7)).samples).toEqual(sampleSpintax(p.nodes, 10, seededRandom(7)).samples);
    expect(sampleSpintax(p.nodes, 100).uniqueSamples).toBeLessThanOrEqual(3);
  });
});

describe('XML sitemap generator', () => {
  it('builds valid escaped XML with no invented dates', () => {
    const r = buildSitemap('https://example.com/\nhttps://example.com/a?x=1&y=<2>\nhttps://example.com/\n');
    expect(r.ok).toBe(true);
    expect(r.included).toBe(2);
    expect(r.duplicates).toBe(1);
    expect(r.xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(r.xml).toContain('<loc>https://example.com/a?x=1&amp;y=&lt;2&gt;</loc>');
    expect(r.xml).not.toContain('<lastmod>');
    expect(r.bytes).toBe(new TextEncoder().encode(r.xml).length);
  });
  it('rejects mixed origins, including http vs https and www vs non-www', () => {
    const r = buildSitemap('https://example.com/\nhttp://example.com/x\nhttps://www.example.com/y\nhttps://example.com:8443/z');
    expect(r.included).toBe(1);
    expect(r.rejected).toHaveLength(3);
  });
  it('uses the stated origin', () => {
    const r = buildSitemap('https://other.com/\nhttps://example.com/a', { origin: 'https://example.com' });
    expect(r.included).toBe(1);
    expect(r.rejected[0].line).toBe(1);
  });
  it('accepts per-line and global dates only when valid', () => {
    const r = buildSitemap('https://example.com/a 2024-02-29\nhttps://example.com/b\nhttps://example.com/c 2023-02-29', { lastmod: '2024-01-15' });
    expect(r.xml).toContain('<lastmod>2024-02-29</lastmod>');
    expect(r.xml).toContain('<lastmod>2024-01-15</lastmod>');
    expect(r.rejected).toHaveLength(1);
    expect(buildSitemap('https://example.com/', { lastmod: '15/01/2024' }).ok).toBe(false);
    expect(isValidW3cDate('2024-01-15T10:30:00+07:00')).toBe(true);
    expect(isValidW3cDate('2024-01-15T25:00:00Z')).toBe(false);
  });
  it('converts non-ASCII URLs to ASCII and reports it', () => {
    const r = buildSitemap('https://münchen.de/straße');
    expect(r.xml).toContain('<loc>https://xn--mnchen-3ya.de/stra%C3%9Fe</loc>');
    expect(r.converted).toBe(1);
  });
  it('enforces the 50,000 URL limit', () => {
    const many = Array.from({ length: SITEMAP_LIMITS.maxUrls + 1 }, (_, i) => `https://example.com/p${i}`).join('\n');
    const r = buildSitemap(many);
    expect(r.ok).toBe(false);
    expect(r.error).toContain('sitemap index');
  });
  it('escapes all five XML special characters', () => {
    expect(escapeXml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&apos;');
  });
});

describe('worked example in the URL list cleaning guide', () => {
  it('matches the numbers published in the guide', () => {
    const input = [
      '   https://example.com/guide/',
      'https://example.org/old-page#comments',
      '',
      'Visit https://example.com/',
      'https://example.com/guide/',
      'www.example.net/no-scheme',
      'http://example.org/old-page',
    ].join('\n');
    const r = cleanUrlList(input);
    expect(r.output).toEqual(['https://example.com/guide/', 'https://example.org/old-page#comments', 'http://example.org/old-page']);
    expect(r.summary).toMatchObject({ inputLines: 7, outputLines: 3, trimmed: 1, blankRemoved: 1, rejected: 2, duplicatesRemoved: 1 });
  });
});
