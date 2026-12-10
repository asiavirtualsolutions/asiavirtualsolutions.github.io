---
title: "URL Handling Reference: How the Free Tools Validate and Normalize URLs"
shortTitle: URL handling reference
description: "Exact rules the free URL tools on this site use: what counts as a valid URL, which normalizations are optional, how domains are extracted and what is never changed."
summary: "The tools accept absolute http:// and https:// URLs, validated with the browser's WHATWG URL parser. They output your original text and change it only through options you switch on: lowercase host, remove fragment, remove default port. Domain extraction uses the Public Suffix List through the tldts library and outputs lowercase ASCII (punycode)."
published: 2026-12-10
audience: Developers and power users who need to know exactly what the tools do
order: 2
related:
  - { label: "URL Duplicate Remover", href: "tools/url-duplicate-remover/" }
  - { label: "URL List Cleaner", href: "tools/url-list-cleaner/" }
  - { label: "Domain Extractor", href: "tools/domain-extractor/" }
  - { label: "XML Sitemap Generator", href: "tools/xml-sitemap-generator/" }
  - { label: "URL list cleaning workflow", href: "guides/url-list-cleaning/" }
sources:
  - { label: "WHATWG URL Standard", href: "https://url.spec.whatwg.org/" }
  - { label: "Public Suffix List", href: "https://publicsuffix.org/" }
  - { label: "tldts library", href: "https://github.com/remusao/tldts" }
  - { label: "sitemaps.org protocol", href: "https://www.sitemaps.org/protocol.html" }
---

## Input handling

All tools read the input one line at a time.

- **Line endings:** Windows (CRLF), Unix (LF) and old Mac (CR) line endings are all accepted. A newline at the very end does not create an extra empty line.
- **Trimming:** spaces and tabs at both ends of a line are removed. Invisible characters that often come with pasted lists are also removed: the byte order mark (U+FEFF) and zero-width characters (U+200B, U+200C, U+200D, U+2060).
- **Blank lines** are skipped and counted.
- **Size limits:** 200,000 lines or 10,000,000 characters per run for the list tools. The spintax tester has its own limits, listed in the [spintax syntax reference](../spintax-syntax/).

## What counts as a valid URL

A line is accepted when all of these are true:

1. It starts with `http://` or `https://` (any letter case), followed by a host.
2. It contains no whitespace.
3. The browser's own URL parser (the [WHATWG URL Standard](https://url.spec.whatwg.org/), the same one browsers use for links) can parse it.
4. The parsed protocol is `http:` or `https:`, and the host is not empty.

The first check matters because the URL parser alone accepts some odd forms. For example, it reads `http:example.com` as `http://example.com/`. These tools reject that line instead of guessing.

| Input | Result | Reason shown |
| --- | --- | --- |
| `https://example.com/page` | Valid | |
| `HTTPS://Example.com/Page?q=1#top` | Valid | |
| `https://[2001:db8::1]:8443/` | Valid | IPv6 hosts are allowed |
| `example.com/page` | Rejected | Missing http:// or https:// at the start |
| `http:example.com` | Rejected | Missing http:// or https:// at the start |
| `ftp://example.com/file` | Rejected | Not an http:// or https:// URL |
| `https://exa mple.com/` | Rejected | Contains whitespace inside the URL |

The Domain Extractor is the one exception. By default it also accepts lines without a scheme (`example.com/page`) and reads them as `http://`. You can switch that off.

## The output is your text, not the parser's

The URL parser rewrites what it reads: it lowercases the host, removes default ports, adds a `/` to an empty path and percent-encodes some characters. If the tools printed the parser's version, your URLs would change without you asking.

So the parser is used **only to validate**. The tools output the original trimmed line. It changes only through the options below, and when an option is on, the output shows the changed form.

## Optional normalizations

| Option | Example | Why it is safe |
| --- | --- | --- |
| Lowercase the host name | `https://Example.COM/Path` → `https://example.com/Path` | Host names are not case-sensitive. The path keeps its case. |
| Remove the fragment | `https://example.com/a#top` → `https://example.com/a` | Browsers never send the fragment to the server. |
| Remove the default port | `https://example.com:443/` → `https://example.com/` | `:80` for http and `:443` for https are the defaults. Other ports stay. |

## What is never changed

The tools never do these things, because each one can turn two different pages into one:

- remove or reorder query parameters
- change the case of the path
- merge `http://` and `https://`
- merge `www` and non-`www` host names
- add or remove a trailing slash
- decode or re-encode percent-encoded characters

## Domain extraction rules

The Domain Extractor gets the host name from the URL parser. That host is lowercase, and internationalized names are already converted to ASCII punycode: `münchen.de` becomes `xn--mnchen-3ya.de`. A trailing dot is removed.

It then looks the host up in the [Public Suffix List](https://publicsuffix.org/) with the [tldts](https://github.com/remusao/tldts) library, which is bundled into the page. The list is not downloaded while you use the tool, so the result depends on the list version included in the current build.

| Host | Registrable domain (private suffixes on) | Private suffixes off | Notes |
| --- | --- | --- | --- |
| `www.example.co.uk` | `example.co.uk` | `example.co.uk` | `co.uk` is an ICANN suffix |
| `myblog.blogspot.com` | `myblog.blogspot.com` | `blogspot.com` | `blogspot.com` is in the private section |
| `sites.google.com` | `google.com` | `google.com` | Not listed as a suffix |
| `example.unknownending` | `example.unknownending` | `example.unknownending` | Extracted, and counted as an unlisted ending |
| `192.168.0.1`, `[::1]` | none | none | Listed separately as IP addresses |
| `localhost` | none | none | Listed separately as a single-label host |
| `co.uk` | none | none | The host is itself a suffix |

## Sitemap encoding

The XML Sitemap Generator is the one tool that must change some URLs, because the sitemap protocol needs plain ASCII URLs. A URL that already uses only printable ASCII is written as you typed it. A URL with other characters, such as `https://münchen.de/straße`, is written in the parser's encoded form, `https://xn--mnchen-3ya.de/stra%C3%9Fe`, and counted under "converted to ASCII". All five XML special characters are escaped in the output.

## Privacy

All of this runs in your browser, in a background thread (a Web Worker). The tools make no network requests with your input. See the [privacy notice](../../privacy/).
