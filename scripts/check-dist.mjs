#!/usr/bin/env node
/**
 * Checks the built site in dist/ (run after `npm run build`):
 *  - every page: lang, one <h1>, unique <title> and meta description, canonical or noindex
 *  - canonical URL is absolute, on the production origin, and matches the file path
 *  - every internal link, anchor and asset resolves to a file (and #id) in dist/
 *  - every JSON-LD block parses; Article headlines match the page <h1>
 *  - sitemap lists every indexable page and nothing else (no 404)
 *  - no placeholder text and nothing that looks like a secret in the output
 * Exits with code 1 when anything fails.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { SITE_URL, BASE_PATH } from '../src/data/site-url.mjs';

const DIST = 'dist';
const errors = [];
const warnings = [];
const fail = (m) => errors.push(m);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(DIST).map((f) => relative(DIST, f).split(sep).join('/'));
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const fileSet = new Set(files);

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'");
const text = (html) => decode(html.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

/** Map a site path (/tools/x/) to the dist file that serves it. */
function resolvePath(pathname) {
  let p = decodeURIComponent(pathname);
  if (!p.startsWith(BASE_PATH)) return null;
  p = p.slice(BASE_PATH.length);
  if (p === '' || p.endsWith('/')) return `${p}index.html`;
  if (fileSet.has(p)) return p;
  return null;
}

const pages = new Map(); // file -> { ids:Set, html }
for (const f of htmlFiles) {
  const html = readFileSync(join(DIST, f), 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  pages.set(f, { html, ids });
}

const titles = new Map();
const descs = new Map();
const indexable = new Set();
const origin = new URL(SITE_URL).origin;

for (const [f, { html }] of pages) {
  const where = `[${f}]`;
  if (!/<html lang="en"/.test(html)) fail(`${where} missing <html lang="en">`);
  const h1s = html.match(/<h1[\s>]/g) ?? [];
  if (h1s.length !== 1) fail(`${where} has ${h1s.length} <h1> elements`);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!title) fail(`${where} missing <title>`);
  if (!desc) fail(`${where} missing meta description`);
  if (title) titles.set(title, [...(titles.get(title) ?? []), f]);
  if (desc) descs.set(desc, [...(descs.get(desc) ?? []), f]);

  const noindex = /<meta name="robots" content="noindex/.test(html);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!noindex) {
    if (!canonical) fail(`${where} has neither a canonical URL nor noindex`);
    else {
      const u = new URL(canonical);
      if (u.origin !== origin) fail(`${where} canonical ${canonical} is not on ${origin}`);
      const expected = resolvePath(u.pathname);
      if (expected !== f) fail(`${where} canonical ${canonical} points to ${expected}`);
      indexable.add(canonical);
    }
  } else if (canonical) {
    fail(`${where} is noindex but has a canonical URL`);
  }

  // Internal links and assets
  for (const m of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    const raw = decode(m[2]);
    if (raw === '' ) { fail(`${where} empty ${m[1]}`); continue; }
    if (/^(mailto:|tel:|data:)/.test(raw)) continue;
    let target;
    try {
      target = new URL(raw, `${origin}${BASE_PATH}${f.replace(/index\.html$/, '')}`);
    } catch {
      fail(`${where} unparsable ${m[1]}: ${raw}`);
      continue;
    }
    if (target.origin !== origin) {
      if (target.protocol !== 'https:') fail(`${where} non-HTTPS external link: ${raw}`);
      continue;
    }
    const file = resolvePath(target.pathname);
    if (!file || !fileSet.has(file)) {
      fail(`${where} broken internal ${m[1]}: ${raw}`);
      continue;
    }
    if (target.hash && file.endsWith('.html')) {
      const id = decodeURIComponent(target.hash.slice(1));
      if (!pages.get(file)?.ids.has(id)) fail(`${where} link to missing anchor: ${raw}`);
    }
  }

  // CSP: no inline code. Only <script src> and JSON-LD; no <style> tags or style="" attributes.
  for (const m of html.matchAll(/<script\b([^>]*)>/g)) {
    if (!/\bsrc=/.test(m[1]) && !/application\/ld\+json/.test(m[1])) fail(`${where} inline <script> (blocked by the CSP)`);
  }
  if (/<style[\s>]/.test(html)) fail(`${where} inline <style> tag (blocked by the CSP)`);
  if (/\sstyle="/.test(html)) fail(`${where} style="" attribute (blocked by the CSP)`);

  // JSON-LD
  const h1Text = text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try {
      data = JSON.parse(m[1]);
    } catch (e) {
      fail(`${where} JSON-LD does not parse: ${e.message}`);
      continue;
    }
    if (data['@context'] !== 'https://schema.org') fail(`${where} JSON-LD missing schema.org context`);
    if (/Article$/.test(data['@type']) && data.headline !== h1Text) fail(`${where} Article headline "${data.headline}" does not match h1 "${h1Text}"`);
    if (data['@type'] === 'BreadcrumbList') {
      const last = data.itemListElement.at(-1);
      if (canonical && last.item !== canonical) fail(`${where} last breadcrumb ${last.item} is not the canonical URL`);
    }
    const s = JSON.stringify(data);
    if (/aggregateRating|"review"|"offers"/.test(s)) fail(`${where} JSON-LD contains ratings, reviews or offers`);
  }

  // Placeholders (visible text only, so input placeholder attributes are fine)
  const visible = text(html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, ''));
  for (const bad of [/lorem ipsum/i, /\bTODO\b/, /\bFIXME\b/, /\bTBD\b/, /\[insert/i, /coming soon/i, /undefined|NaN|\[object Object\]/]) {
    if (bad.test(visible)) fail(`${where} contains placeholder or broken text matching ${bad}`);
  }
  for (const banned of [/zimmwriter/i, /straightforward/i, /genuinely/i, /honestly/i]) {
    if (banned.test(visible)) fail(`${where} contains banned word ${banned}`);
  }
  const years = [...new Set(visible.match(/\b20\d\d\b/g) ?? [])];
  if (years.length) warnings.push(`${where} mentions years: ${years.join(', ')}`);
}

for (const [t, fs] of titles) if (fs.length > 1) fail(`Duplicate <title> "${t}" on ${fs.join(', ')}`);
for (const [, fs] of descs) if (fs.length > 1) fail(`Duplicate description on ${fs.join(', ')}`);

// Sitemap
const sitemapFiles = files.filter((f) => /^sitemap-\d+\.xml$/.test(f));
if (!fileSet.has('sitemap-index.xml') || sitemapFiles.length === 0) fail('sitemap-index.xml or sitemap-0.xml missing');
const inSitemap = new Set(sitemapFiles.flatMap((f) => [...readFileSync(join(DIST, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]))));
for (const u of inSitemap) {
  if (!indexable.has(u)) fail(`Sitemap lists ${u}, which is not an indexable canonical page`);
  if (/404/.test(u)) fail(`Sitemap lists the 404 page: ${u}`);
}
for (const u of indexable) if (!inSitemap.has(u)) fail(`Indexable page missing from sitemap: ${u}`);
if (!fileSet.has('404.html')) fail('404.html missing');
// RSS feed: well-formed basics, every item is an indexable page, every guide/doc/tool page is in it
const rss = existsSync(join(DIST, 'rss.xml')) ? readFileSync(join(DIST, 'rss.xml'), 'utf8') : '';
if (!rss) fail('rss.xml missing');
else {
  if (!rss.startsWith('<?xml version="1.0" encoding="UTF-8"?>') || !/<rss version="2.0"/.test(rss)) fail('rss.xml is not RSS 2.0');
  const items = [...rss.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const links = items.map((it) => decode(it.match(/<link>([^<]+)<\/link>/)?.[1] ?? ''));
  items.forEach((it, i) => {
    for (const tag of ['title', 'link', 'guid', 'description', 'pubDate']) if (!new RegExp(`<${tag}[ >]`).test(it)) fail(`rss.xml item ${i + 1} has no <${tag}>`);
    const d = it.match(/<pubDate>([^<]+)<\/pubDate>/)?.[1];
    if (d && Number.isNaN(Date.parse(d))) fail(`rss.xml item ${i + 1} has an invalid pubDate`);
  });
  for (const l of links) if (!indexable.has(l)) fail(`rss.xml links to a page that is not indexable: ${l}`);
  if (new Set(links).size !== links.length) fail('rss.xml has duplicate items');
  for (const u of indexable) if (/\/(guides|docs|tools)\/[^/]+\/$/.test(new URL(u).pathname) && !links.includes(u)) fail(`Page missing from rss.xml: ${u}`);
}

const robots = existsSync(join(DIST, 'robots.txt')) ? readFileSync(join(DIST, 'robots.txt'), 'utf8') : '';
if (!robots.includes(`Sitemap: ${SITE_URL}${BASE_PATH}sitemap-index.xml`)) fail('robots.txt does not reference the sitemap index');

// Secrets anywhere in the output
const secretPatterns = [/avs_[A-Za-z0-9]{16,}/, /gh[pousr]_[A-Za-z0-9]{30,}/, /AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /jina_[A-Za-z0-9]{20,}/, /sk-[A-Za-z0-9]{32,}/];
for (const f of files) {
  if (!/\.(html|js|css|txt|xml|json|svg)$/.test(f)) continue;
  const c = readFileSync(join(DIST, f), 'utf8');
  for (const p of secretPatterns) if (p.test(c)) fail(`[${f}] contains something that looks like a secret (${p})`);
  if (/\bfetch\(|sendBeacon|XMLHttpRequest|WebSocket\(/.test(c) && f.startsWith('_astro/')) {
    warnings.push(`[${f}] contains a network API reference; check it is not used with tool input`);
  }
}

console.log(`Checked ${htmlFiles.length} HTML pages, ${inSitemap.size} sitemap URLs, ${files.length} files.`);
for (const w of warnings) console.log(`warn: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`FAIL: ${e}`);
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
console.log('All dist checks passed.');
