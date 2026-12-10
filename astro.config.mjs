// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE_URL, BASE_PATH } from './src/data/site-url.mjs';

// https://docs.astro.build/en/guides/deploy/github/
export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
  // No syntax colouring: Shiki writes inline style="" attributes, which the strict CSP blocks.
  // Code blocks are styled by global.css instead.
  markdown: { syntaxHighlight: false },
  // Never inline small scripts into the HTML: the CSP allows only script files from this site.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [
    sitemap({
      // Canonical, public pages only. No lastmod: we do not publish dates we cannot vouch for.
      filter: (page) => !page.includes('/404'),
    }),
  ],
});
