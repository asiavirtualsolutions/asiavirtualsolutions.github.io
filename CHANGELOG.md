# Changelog

All notable changes to this site. Newest first.

## Unreleased

- RSS feed at /rss.xml with every guide, tool and documentation page (linked in the footer and the page head).
- Footer, structured data and Projects page link the GitHub organisation and source repository.
- Google Search Console verification tag.

## 1.0.0

First public release.

### Added

- Home, About, Tools, Guides, Docs, Projects, Privacy and a custom 404 page.
- Five browser tools: URL Duplicate Remover, Domain Extractor, Spintax Tester, URL List Cleaner and
  XML Sitemap Generator. All processing runs in a Web Worker in the visitor's browser.
- Guides: backlink indexing, GSA SER link list management, SEO VPS configuration, XRumer setup and URL list
  cleaning.
- Docs: AVS Indexer overview, URL handling rules and spintax syntax.
- SEO: canonical URLs, Open Graph and Twitter tags, sitemap, robots.txt, llms.txt and JSON-LD
  (Organization, WebSite, BreadcrumbList, TechArticle, WebApplication, ItemList).
- Strict Content Security Policy with no inline code.
- Tests: unit tests (Vitest), built-site checks, external link checker and browser tests (Playwright) for every
  page at 320, 768 and 1440 px.
- Accessibility: axe WCAG 2.2 AA audit of every page at 375 and 1280 px and of every tool's result and error
  states (part of the browser tests). Lighthouse installed for manual mobile audits.
- GitHub Actions: CI on pull requests and pushes; deployment to GitHub Pages from `main`.
