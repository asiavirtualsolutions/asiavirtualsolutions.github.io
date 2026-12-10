import { splitLines, stripInvisible, type RejectedLine } from './lines';
import { checkHttpUrl } from './url';

/** Limits from the sitemaps.org protocol. */
export const SITEMAP_LIMITS = {
  maxUrls: 50_000,
  maxBytes: 52_428_800, // 50 MB (50 × 1024 × 1024), uncompressed
  maxUrlLength: 2_048,
};

/** W3C Datetime as used by sitemaps: YYYY-MM-DD, or a full date-time with a time zone. */
const W3C_DATE = /^(\d{4})-(\d{2})-(\d{2})(T(\d{2}):(\d{2})(:(\d{2})(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/;

export function isValidW3cDate(value: string): boolean {
  const m = W3C_DATE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return false;
  if (m[4]) {
    const h = Number(m[5]);
    const mi = Number(m[6]);
    const s = m[8] ? Number(m[8]) : 0;
    if (h > 23 || mi > 59 || s > 59) return false;
  }
  return true;
}

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c] as string);
}

export interface SitemapOptions {
  /** Optional origin every URL must share, e.g. "https://www.example.com". Empty = take it from the first valid URL. */
  origin?: string;
  /** Optional lastmod for every URL. Only used when the user types one. */
  lastmod?: string;
}

export interface SitemapResult {
  ok: boolean;
  /** Set when the whole job cannot run (bad origin, bad date, over the limits). */
  error?: string;
  xml: string;
  bytes: number;
  origin: string | null;
  included: number;
  /** URLs that had to be converted to ASCII (punycode host or percent-encoding) for the sitemap. */
  converted: number;
  duplicates: number;
  rejected: RejectedLine[];
}

const EMPTY = (error: string, rejected: RejectedLine[] = []): SitemapResult => ({
  ok: false, error, xml: '', bytes: 0, origin: null, included: 0, converted: 0, duplicates: 0, rejected,
});

/**
 * Build a sitemap.xml. One URL per line; a line may add its own lastmod after a space
 * or tab ("https://example.com/page 2025-01-31"). No dates are invented.
 */
export function buildSitemap(text: string, opts: SitemapOptions = {}): SitemapResult {
  let origin: string | null = null;
  if (opts.origin && opts.origin.trim() !== '') {
    const o = checkHttpUrl(opts.origin.trim());
    if (!o.ok) return EMPTY(`The site origin is not valid: ${o.reason}`);
    origin = o.url.origin;
  }
  const globalLastmod = opts.lastmod?.trim() ?? '';
  if (globalLastmod !== '' && !isValidW3cDate(globalLastmod)) {
    return EMPTY('The last modified date must be a real date in the form YYYY-MM-DD (or a full W3C date-time with a time zone).');
  }

  const lines = splitLines(text);
  const rejected: RejectedLine[] = [];
  const seen = new Set<string>();
  const entries: { loc: string; lastmod: string }[] = [];
  let converted = 0;
  let duplicates = 0;

  lines.forEach((raw, i) => {
    const lineNo = i + 1;
    const value = stripInvisible(raw).trim();
    if (value === '') return;
    const parts = value.split(/[\t ]+/);
    if (parts.length > 2) {
      rejected.push({ line: lineNo, value, reason: 'Too many parts: use "URL" or "URL date"' });
      return;
    }
    const [urlText, lineDate = ''] = parts;
    const check = checkHttpUrl(urlText);
    if (!check.ok) {
      rejected.push({ line: lineNo, value, reason: check.reason });
      return;
    }
    if (lineDate !== '' && !isValidW3cDate(lineDate)) {
      rejected.push({ line: lineNo, value, reason: 'The date is not a valid YYYY-MM-DD or W3C date-time' });
      return;
    }
    const url = check.url;
    if (origin === null) origin = url.origin;
    if (url.origin !== origin) {
      rejected.push({ line: lineNo, value, reason: `Different origin (${url.origin}). A sitemap may only list URLs from ${origin}` });
      return;
    }
    // Sitemaps need ASCII URLs. Keep the typed string when it is already plain ASCII;
    // otherwise use the parser's encoded form and count it, so the change is reported.
    let loc = urlText;
    if (/[^\x21-\x7e]/.test(urlText)) {
      loc = url.href;
      converted++;
    }
    if (loc.length > SITEMAP_LIMITS.maxUrlLength) {
      rejected.push({ line: lineNo, value, reason: `Longer than ${SITEMAP_LIMITS.maxUrlLength} characters` });
      return;
    }
    if (seen.has(loc)) {
      duplicates++;
      return;
    }
    seen.add(loc);
    entries.push({ loc, lastmod: lineDate || globalLastmod });
  });

  if (entries.length === 0) {
    return { ...EMPTY('No valid URLs to put in the sitemap.', rejected), duplicates };
  }
  if (entries.length > SITEMAP_LIMITS.maxUrls) {
    return { ...EMPTY(`${entries.length.toLocaleString('en')} URLs is more than the ${SITEMAP_LIMITS.maxUrls.toLocaleString('en')} a single sitemap may hold. Split them into several sitemaps and list those in a sitemap index file.`, rejected), duplicates };
  }

  const body = entries
    .map((e) => `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n${e.lastmod ? `    <lastmod>${escapeXml(e.lastmod)}</lastmod>\n` : ''}  </url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
  const bytes = new TextEncoder().encode(xml).length;
  if (bytes > SITEMAP_LIMITS.maxBytes) {
    return { ...EMPTY(`The sitemap would be ${(bytes / 1048576).toFixed(1)} MB, more than the 50 MB limit. Split the URLs into several sitemaps.`, rejected), duplicates };
  }
  return { ok: true, xml, bytes, origin, included: entries.length, converted, duplicates, rejected };
}
