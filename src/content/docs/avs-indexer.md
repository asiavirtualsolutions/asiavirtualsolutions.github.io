---
title: "AVS Indexer: Overview and Integration Reference"
shortTitle: AVS Indexer
description: "What AVS Indexer is, how it handles URLs, the ways to connect it (dashboard, REST API, GSA SER, WordPress, MCP, RSS) and links to the official documentation."
summary: "AVS Indexer is a URL indexing service run by Asia Virtual Solutions at index.asiavirtualsolutions.com. You send backlinks or new pages; it removes duplicates and invalid URLs, checks each URL and skips pages that can never be indexed, then sends the rest for indexing, at once or drip-fed. It works from a dashboard, a REST API, GSA SER, a WordPress plugin, an MCP server for AI assistants and RSS feeds. Search engines still decide what they index."
published: 2026-12-10
audience: Developers, SEO tool users and agencies who want to send URLs to AVS Indexer
order: 1
related:
  - { label: "Official AVS Indexer website", href: "https://index.asiavirtualsolutions.com/" }
  - { label: "AVS Indexer API documentation (official)", href: "https://index.asiavirtualsolutions.com/api-docs" }
  - { label: "AVS Indexer integrations and setup guides (official)", href: "https://index.asiavirtualsolutions.com/integrations" }
  - { label: "AVS Indexer pricing and refund rules (official)", href: "https://index.asiavirtualsolutions.com/pricing" }
  - { label: "AVS Indexer changelog (official)", href: "https://index.asiavirtualsolutions.com/changelog" }
  - { label: "Backlink indexing explained", href: "guides/backlink-indexing/" }
  - { label: "URL List Cleaner", href: "tools/url-list-cleaner/" }
sources:
  - { label: "AVS Indexer home page", href: "https://index.asiavirtualsolutions.com/" }
  - { label: "AVS Indexer API documentation", href: "https://index.asiavirtualsolutions.com/api-docs" }
  - { label: "AVS Indexer integrations", href: "https://index.asiavirtualsolutions.com/integrations" }
---

<div class="note">

**The official documentation is the reference.** This page is an overview to help you choose an integration. For exact request formats, limits and current behavior, always use the [AVS Indexer API documentation](https://index.asiavirtualsolutions.com/api-docs) and [integration guides](https://index.asiavirtualsolutions.com/integrations) on the official site.

</div>

## What AVS Indexer does

AVS Indexer is a URL indexing service from Asia Virtual Solutions. It runs on its own subdomain, [index.asiavirtualsolutions.com](https://index.asiavirtualsolutions.com/). You submit URLs, such as backlinks on other sites or new pages on your own site, and the service sends them for indexing so search engines can find them sooner.

It does not need access to your website or your Search Console account. You only send URLs, which is why it also works for backlinks on sites you do not own.

## How a submission is handled

1. **Clean-up.** Duplicates and invalid lines in a submission are removed and not charged.
2. **URL check.** Before sending, the service opens each URL once. URLs that cannot be indexed are skipped and their credits refunded. According to the official documentation these include: 404 and 410 pages, sites that keep returning server errors or cannot be reached, pages marked `noindex` (meta robots or `X-Robots-Tag`), pages blocked for Googlebot in robots.txt, and pages whose canonical tag points to a different URL.
3. **Sending.** The remaining URLs are sent for indexing, all at once or spread over 2 to 30 days (drip-feed).
4. **History.** Each submission appears in your dashboard with what was sent, what was skipped and why.

## Indexing types and credits

AVS Indexer uses prepaid credits that do not expire.

| Action | Credits per URL | Notes |
| --- | --- | --- |
| Normal indexing | 1 | Best for bulk backlinks and new pages |
| Priority indexing | 10 | URLs are sent first. It does not make indexing instant. |
| Index check | 3 | Checks whether Google shows the exact URL; includes one free recheck for URLs not found |

New accounts get free trial credits. Current credit packs and prices are on the [official pricing page](https://index.asiavirtualsolutions.com/pricing); we do not repeat them here so they cannot go out of date.

## Ways to send URLs

| Integration | Best for | Official setup guide |
| --- | --- | --- |
| Dashboard | Pasting a list by hand | [index.asiavirtualsolutions.com](https://index.asiavirtualsolutions.com/) |
| REST API | Your own scripts and SEO tools | [API documentation](https://index.asiavirtualsolutions.com/api-docs) |
| GSA Search Engine Ranker | Sending verified backlinks automatically | [GSA SER setup](https://index.asiavirtualsolutions.com/integrations#gsa-ser) |
| WordPress plugin | Sending new posts and pages when you publish | [WordPress setup](https://index.asiavirtualsolutions.com/integrations#wordpress) |
| MCP server | Claude, Claude Code, Cursor and other AI assistants | [MCP setup](https://index.asiavirtualsolutions.com/integrations#mcp) |
| RSS and Atom feeds | Sending new posts from any feed | [RSS setup](https://index.asiavirtualsolutions.com/integrations#rss) |

All integrations use the same account and the same credits.

## REST API at a glance

The API is a small JSON-over-HTTPS interface. A summary from the official documentation:

- **Base URL:** `https://index.asiavirtualsolutions.com`
- **Authentication:** an API key in the `X-API-Key` header. Keys are created in the dashboard, one per client, tool or server.
- **Main endpoint:** `POST /v1/submit` takes URLs as JSON, form data or plain text with one URL per line, with optional settings for project, priority, URL check and drip-feed.
- **Other endpoints:** balance, submission status, stopping a drip-feed, and the index checker.
- **Limits:** a per-key rate limit and a maximum number of URLs per request, both listed in the documentation.

A minimal plain-text submission with `curl` looks like this (replace the key and file name):

```bash
curl -X POST "https://index.asiavirtualsolutions.com/v1/submit" \
  -H "X-API-Key: YOUR_KEY" \
  -H "Content-Type: text/plain" \
  --data-binary @urls.txt
```

Keep API keys out of public repositories, shared screenshots and client-side code. An API key gives full access to the account's credits.

Before you send a large file, clean it. The free [URL List Cleaner](../../tools/url-list-cleaner/) removes blank lines, stray text and duplicates in your browser, and the official API also drops duplicates and invalid lines without charging for them.

## GSA SER integration in brief

GSA Search Engine Ranker can send every verified backlink to AVS Indexer by itself. You add AVS Indexer as an indexing service in GSA SER's **Options**, on the **Indexing** tab, paste your API key and choose normal or priority indexing and an optional drip-feed. If AVS Indexer is not in your GSA SER list, the official site offers a [service file](https://index.asiavirtualsolutions.com/downloads/avs-indexer-gsa-ser.ini) to add it. Full steps: [GSA SER setup guide](https://index.asiavirtualsolutions.com/integrations#gsa-ser).

## WordPress plugin in brief

The free [AVS Indexer plugin](https://wordpress.org/plugins/avs-indexer/) is listed in the WordPress.org plugin directory. It sends new posts and pages for indexing shortly after you publish them, and skips drafts, password-protected posts and posts set to `noindex` in Yoast SEO or Rank Math. Install it from **Plugins > Add New Plugin** in WordPress and add an API key from your dashboard.

## What AVS Indexer does not do

- It does not guarantee indexing. Search engines decide which pages they index and when.
- It does not refund credits for URLs that were sent but not indexed. Refunds apply to URLs skipped by the URL check and to failed submissions.
- It does not change your pages or need access to your site.

## Where to get help

Product questions, billing and support are handled on the official sites: the [AVS Indexer website](https://index.asiavirtualsolutions.com/) and [Asia Virtual Solutions contact page](https://asiavirtualsolutions.com/contact-us/). This developer resource site does not handle accounts or orders.
