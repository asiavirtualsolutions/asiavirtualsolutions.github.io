---
title: "XRumer Setup Concepts: Components, Proxies and a Pre-Flight Checklist"
shortTitle: XRumer setup concepts
description: "Understand how XRumer, XEvil, proxies and link bases fit together before you install. A pre-flight checklist that complements the full XRumer setup guide."
summary: "XRumer is the posting engine, XEvil solves the captchas, and each needs its own proxies: XRumer always posts through proxies, and XEvil uses a separate rotating proxy pool. Plan the server, the licence, both proxy pools and a clean link base before the first run. The full step-by-step setup, with screenshots and settings, is in the official XRumer setup guide on asiavirtualsolutions.com."
published: 2026-12-10
audience: New XRumer users and people planning an XRumer server
prerequisites:
  - An XRumer licence from Botmaster, or a plan to buy one
  - A Windows VPS or server you control
order: 4
related:
  - { label: "XRumer setup guide: licence, XEvil, proxies and VPS (official, full step-by-step)", href: "https://asiavirtualsolutions.com/xrumer-setup-guide/" }
  - { label: "SEO VPS configuration and maintenance", href: "guides/seo-vps-configuration/" }
  - { label: "URL List Cleaner", href: "tools/url-list-cleaner/" }
  - { label: "Domain Extractor", href: "tools/domain-extractor/" }
  - { label: "Backlink indexing explained", href: "guides/backlink-indexing/" }
  - { label: "Xrumer and XEvil articles (Asia Virtual Solutions blog)", href: "https://asiavirtualsolutions.com/blog/xrumer-xevil/" }
sources:
  - { label: "Asia Virtual Solutions: XRumer setup guide", href: "https://asiavirtualsolutions.com/xrumer-setup-guide/" }
---

<div class="note">

**This page explains the concepts. It does not repeat the full setup.** For the complete walkthrough, with the licence choice, installation folders, XEvil settings, thread counts and screenshots, read the [XRumer setup guide on asiavirtualsolutions.com](https://asiavirtualsolutions.com/xrumer-setup-guide/).

</div>

## What XRumer is, and who makes it

XRumer is Windows software that registers on and posts to forums, blogs, guestbooks and other platforms automatically. It is developed and sold by **Botmaster**. Asia Virtual Solutions runs XRumer on its own licence and sells related services, but does not own or develop XRumer or XEvil.

## The four parts of an XRumer setup

| Part | What it does | Notes |
| --- | --- | --- |
| XRumer | Finds forms, registers accounts and posts your content | Needs a licence. Version 23 StrongAI access is bought separately. |
| XEvil | Solves captchas for XRumer | Included in the Standard and Business licences, not in Lite. XEvil 7 beta access is a separate payment. |
| Proxies | Hide and spread out the server's traffic | Two separate pools: one for XRumer's posting, one for XEvil. |
| Link base | The list of target URLs XRumer posts to | Its quality matters more than its size. |

The server ties these together. XRumer and XEvil work best on the **same Windows machine**, so captchas pass from one to the other with no network delay. Botmaster's published minimum for XRumer includes 16 GB of RAM.

## Proxies: two pools, and posting proxies are required

This is the part most new users get wrong.

- **XRumer always posts through proxies.** Never run XRumer from the server's own IP address. Posting directly from the server gets the IP blocked quickly and causes abuse complaints. Use rotating SOCKS proxies, or private IPv4 proxies such as the [proxy service from Asia Virtual Solutions](https://asiavirtualsolutions.com/product/proxy-service/). Public "free" proxy lists are not a substitute.
- **XEvil needs its own, separate proxies.** reCaptcha solving makes many requests, and a new proxy for each request works best. Rotating IPv6 proxies are the most economical choice for this job. See [XEvil proxies for reCaptcha](https://asiavirtualsolutions.com/product/xevil-proxies-recaptcha/).

Keep the two pools apart. If XEvil and XRumer share one small proxy list, they slow each other down and burn the same addresses.

## The order that works

Set things up in this order. Each step depends on the one before it.

1. **Choose the licence.** Standard includes XEvil; Lite does not. Business allows more installs at once.
2. **Prepare the server.** A Windows VPS with enough RAM, updates installed, and a plan for when updates run. Our [SEO VPS configuration guide](../seo-vps-configuration/) covers access and monitoring.
3. **Install XRumer and XEvil** on the same server, outside the Program Files folder.
4. **Connect XEvil to XRumer** and give XEvil its rotating proxies.
5. **Add XRumer's posting proxies.**
6. **Load a clean link base** and start with a moderate thread count. Raise it only while the server stays stable.
7. **Send the successful links for indexing**, then measure what got indexed.

The exact settings for each step are in the [official setup guide](https://asiavirtualsolutions.com/xrumer-setup-guide/).

## Link bases: clean before you load

A link base is a plain text list of targets. Smaller and cleaner beats bigger and dirtier: very large bases slow XRumer down, and dead targets waste threads and proxies.

1. Remove blank lines, stray text and exact duplicates with the [URL List Cleaner](../../tools/url-list-cleaner/).
2. Check how many different sites the base really covers with the [Domain Extractor](../../tools/domain-extractor/). A base of a million URLs on a few thousand sites behaves very differently from one spread over a million sites.
3. After a run, keep the targets that actually produced links, and build your next base from those.

## Pre-flight checklist

Before the first real run, check that:

- The licence includes XEvil (Standard or Business), and the add-ons you need are active.
- The server has enough RAM for XRumer and XEvil together, and free disk space.
- Windows will not restart by itself during a run.
- XEvil has its own rotating proxies.
- XRumer has its own posting proxies, and the setting to post through them is on.
- The link base is cleaned and deduplicated.
- You start with a moderate thread count and watch RAM and CPU.
- The server is used for XRumer and its tools only, with no personal files or passwords on it.

## Common mistakes

- Buying Lite and then paying an outside service for every captcha.
- Running XRumer without posting proxies.
- Sharing one proxy list between XRumer and XEvil.
- Loading a huge, uncleaned base and maximum threads on day one.
- Judging results before the links had time to be crawled and indexed.

## Limitations

XRumer and XEvil change between versions, and prices and licence terms are set by Botmaster. This page explains how the parts fit together. For current settings, follow the [official XRumer setup guide](https://asiavirtualsolutions.com/xrumer-setup-guide/) and the vendor's own notes. Product prices are on the [XRumer page](https://asiavirtualsolutions.com/product/xrumer/) of the official website.
