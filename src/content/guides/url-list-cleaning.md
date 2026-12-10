---
title: "URL List Cleaning: A Practical Workflow with Free Tools"
shortTitle: URL list cleaning
description: "A repeatable workflow to clean messy URL lists: trim, validate, dedupe, count domains and build a sitemap, with worked examples using free browser tools."
summary: "Clean a URL list in a fixed order: clean the raw text first, then remove duplicates, then look at domains, and only then use the list (import it, submit it, or build a sitemap from it). Keep every rejected line until you have looked at it, and never let a tool change URLs silently."
published: 2026-12-10
audience: Link builders, SEO assistants and anyone who handles exported URL lists
prerequisites:
  - A list of URLs as plain text (from a scraper, crawler, spreadsheet or link building software)
  - A modern web browser
order: 5
related:
  - { label: "URL List Cleaner", href: "tools/url-list-cleaner/" }
  - { label: "URL Duplicate Remover", href: "tools/url-duplicate-remover/" }
  - { label: "Domain Extractor", href: "tools/domain-extractor/" }
  - { label: "XML Sitemap Generator", href: "tools/xml-sitemap-generator/" }
  - { label: "URL handling reference", href: "docs/url-handling/" }
  - { label: "Backlink indexing explained", href: "guides/backlink-indexing/" }
sources:
  - { label: "WHATWG URL Standard", href: "https://url.spec.whatwg.org/" }
  - { label: "Public Suffix List", href: "https://publicsuffix.org/" }
  - { label: "sitemaps.org protocol", href: "https://www.sitemaps.org/protocol.html" }
---

## Why lists get messy

URL lists come from many places: scrapers, crawlers, backlink reports, link building software, spreadsheets, colleagues. Each source adds its own noise:

- spaces and tabs before or after the URL
- blank lines, headers and notes mixed in with the URLs
- the same URL twice, or with and without a `#fragment`
- URLs without `http://` or `https://`
- a mix of protocols and `www` / non-`www` versions

Messy input causes wasted threads, double submissions and wrong counts. A few minutes of cleaning saves hours later.

## The workflow at a glance

| Step | Goal | Tool |
| --- | --- | --- |
| 1. Clean | Valid URLs only, one per line | [URL List Cleaner](../../tools/url-list-cleaner/) |
| 2. Review rejects | Fix what is fixable | Rejected list in the cleaner |
| 3. Dedupe | One copy of each URL | Built into the cleaner, or [URL Duplicate Remover](../../tools/url-duplicate-remover/) |
| 4. Count sites | Know how many different domains you have | [Domain Extractor](../../tools/domain-extractor/) |
| 5. Use the list | Import, submit for indexing, or build a sitemap | Your software, or the [XML Sitemap Generator](../../tools/xml-sitemap-generator/) |

## Step 1: Clean the raw text

Paste the list into the [URL List Cleaner](../../tools/url-list-cleaner/) with its default settings. Here is a short raw list as an example:

```text
   https://example.com/guide/
https://example.org/old-page#comments

Visit https://example.com/
https://example.com/guide/
www.example.net/no-scheme
http://example.org/old-page
```

With the defaults (trim, remove blank lines, reject invalid URLs, remove duplicates) the output is:

```text
https://example.com/guide/
https://example.org/old-page#comments
http://example.org/old-page
```

The summary shows 7 lines in and 3 lines out: 1 line trimmed, 1 blank line removed, 2 lines rejected and 1 duplicate removed. Nothing disappears without being counted.

## Step 2: Review the rejected lines

Rejected lines are not rubbish by default. In the example:

- `Visit https://example.com/` was rejected because it contains a space. The URL inside it is fine; remove the word "Visit".
- `www.example.net/no-scheme` was rejected because it has no `http://` or `https://`. If you know the site uses HTTPS, add `https://` and paste it back in.

On a large list, sort the rejected lines by reason. One fix often repairs hundreds of lines, for example a column of URLs that lost their scheme in a spreadsheet.

## Step 3: Decide what counts as a duplicate

The cleaner removes **exact** duplicates. Sometimes you want more. The [URL Duplicate Remover](../../tools/url-duplicate-remover/) has three optional rules:

- **Lowercase the host name.** `https://Example.com/a` and `https://example.com/a` are the same page, because host names are not case-sensitive.
- **Remove fragments.** `page#comments` and `page#top` load the same page; the fragment never reaches the server.
- **Remove default ports.** `https://example.com:443/` is the same as `https://example.com/`.

Some changes look harmless but are not, so the tools never make them for you:

- `http://` and `https://` can serve different content, or one of them may not work at all.
- `/Page` and `/page` are different URLs on most servers.
- `?id=1` and `?id=2` are usually different pages.

In the example, `http://example.org/old-page` and `https://example.org/old-page#comments` stay as two entries. If you know the site redirects HTTP to HTTPS, you can fix that by hand. That is a decision about the site, not about the text.

## Step 4: Count the sites

A list of 10,000 URLs may cover 10,000 sites or 50. Paste the cleaned list into the [Domain Extractor](../../tools/domain-extractor/), choose **Registrable domain** and switch on **Remove duplicates**. The output count is the number of different sites.

The extractor uses the Public Suffix List, so `shop.example.co.uk` and `blog.example.co.uk` both count as `example.co.uk`. Hosting platforms like `blogspot.com` are treated as suffixes by default, so each blog on them counts as its own site. The [URL handling reference](../../docs/url-handling/) explains the rules in detail.

## Step 5: Use the list

What you do next depends on the list:

- **Targets for link building software:** save as a UTF-8 text file, one URL per line, and import it. For GSA Search Engine Ranker, see [GSA SER link list management](../gsa-ser-link-list-management/) for safe imports.
- **Backlinks to send for indexing:** a clean, deduplicated list avoids paying twice for the same URL. Read [backlink indexing explained](../backlink-indexing/) first.
- **Pages of your own site:** build a sitemap with the [XML Sitemap Generator](../../tools/xml-sitemap-generator/). Every URL must share one origin, so the list from this example would need splitting by site first.

## Working with very large lists

- The tools here take up to 200,000 lines (about 10 MB) per run and process them in a background thread, so the page stays responsive.
- For bigger files, split them first. On Windows you can split by line count with a short PowerShell script, or simply paste the list in parts.
- Save results as you go. Download each output file instead of keeping everything in one browser tab.

## Common mistakes

- Dedupe first, clean second. Duplicates with stray spaces then survive, because `" https://a.com"` and `"https://a.com"` are different strings.
- Throwing away rejected lines without looking at them.
- Merging `http://` and `https://` copies by default.
- Treating the number of URLs as the number of sites.
- Saving the cleaned list in a format other than plain UTF-8 text, which some software cannot read.

## Limitations

These tools check that each line is a well-formed URL. They do not visit the URLs, so they cannot tell you whether a page exists, redirects or is indexable. For that you need a crawler, or a service that checks each URL before it uses it.
