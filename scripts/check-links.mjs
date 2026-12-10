#!/usr/bin/env node
/**
 * Checks every external link in dist/ plus every URL in src/data/official-links.ts.
 * Uses a browser User-Agent because some sites refuse unknown clients.
 * Needs network access; run it before launch and monthly (not part of CI by default).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const urls = new Map(); // url -> Set(sources)
const add = (u, src) => {
  const clean = u.replace(/&amp;/g, '&').split('#')[0];
  if (!urls.has(clean)) urls.set(clean, new Set());
  urls.get(clean).add(src);
};

for (const f of walk('dist').filter((f) => f.endsWith('.html'))) {
  for (const m of readFileSync(f, 'utf8').matchAll(/href="(https?:\/\/[^"]+)"/g)) {
    if (!m[1].startsWith('https://asiavirtualsolutions.github.io')) add(m[1], f);
  }
}
for (const m of readFileSync('src/data/official-links.ts', 'utf8').matchAll(/'(https?:\/\/[^']+)'/g)) add(m[1], 'official-links.ts');

async function check(u) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(u, { method, redirect: 'follow', headers: { 'User-Agent': UA, Accept: 'text/html,*/*' }, signal: AbortSignal.timeout(20000) });
      if (method === 'HEAD' && (res.status === 405 || res.status === 403 || res.status >= 500)) continue;
      return { status: res.status, final: res.url };
    } catch (e) {
      if (method === 'GET') return { status: 0, final: String(e.cause?.code ?? e.message) };
    }
  }
}

const list = [...urls.keys()].sort();
const results = [];
for (let i = 0; i < list.length; i += 6) {
  results.push(...(await Promise.all(list.slice(i, i + 6).map(async (u) => ({ u, ...(await check(u)) })))));
}
// 403/429 usually means the site blocks scripts (bot protection), not a dead page.
// Those are reported as WARN: open them once in a browser to confirm.
let bad = 0;
let warn = 0;
for (const r of results) {
  const ok = r.status >= 200 && r.status < 400;
  const blocked = r.status === 403 || r.status === 429;
  if (!ok && !blocked) bad++;
  if (blocked) warn++;
  const moved = r.final && r.final.replace(/\/$/, '') !== r.u.replace(/\/$/, '') ? ` -> ${r.final}` : '';
  console.log(`${ok ? 'ok  ' : blocked ? 'WARN' : 'FAIL'} ${r.status} ${r.u}${moved}`);
}
console.log(`\n${results.length} external URLs checked, ${bad} failed, ${warn} blocked to scripts (check in a browser).`);
process.exit(bad ? 1 : 0);
