---
title: "GSA SER Link List Management: Deduplication, Backups and Safe Imports"
shortTitle: GSA SER link list management
description: "Keep GSA Search Engine Ranker site lists clean and safe: how the global site list works, when to dedupe by URL or domain, how to back up lists and import new ones."
summary: "GSA Search Engine Ranker reads its targets from four global site list folders, set under Options > Advanced. Keep bought lists read-only, back up your own lists before every big change, clean and dedupe new lists before you import them, and test an import on one project before you trust it everywhere."
published: 2026-12-10
audience: GSA Search Engine Ranker (GSA SER) users who build or buy site lists
prerequisites:
  - GSA Search Engine Ranker installed, on a VPS or your own Windows PC
  - Access to the folders your global site list points to
  - Enough free disk space for a full copy of your lists
order: 2
related:
  - { label: "URL List Cleaner", href: "tools/url-list-cleaner/" }
  - { label: "Domain Extractor", href: "tools/domain-extractor/" }
  - { label: "SEO VPS configuration and maintenance", href: "guides/seo-vps-configuration/" }
  - { label: "GSA SER global site list: how to use it correctly (Asia Virtual Solutions blog)", href: "https://asiavirtualsolutions.com/correctly-use-gsa-global-site-list/" }
  - { label: "Verified vs identified link lists for GSA SER (Asia Virtual Solutions blog)", href: "https://asiavirtualsolutions.com/verified-vs-identified-link-lists-gsa-ser/" }
  - { label: "How to avoid the out of memory error in GSA SER (Asia Virtual Solutions blog)", href: "https://asiavirtualsolutions.com/how-to-avoid-the-out-of-memory-error-when-using-gsa-ser/" }
sources:
  - { label: "Asia Virtual Solutions: GSA SER global site list guide", href: "https://asiavirtualsolutions.com/correctly-use-gsa-global-site-list/" }
  - { label: "Asia Virtual Solutions: GSA SER link list access through Google Drive", href: "https://asiavirtualsolutions.com/gsa-ser-link-list-via-google-drive/" }
---

## How GSA SER stores site lists

GSA Search Engine Ranker is link building software made by GSA Software. Asia Virtual Solutions has worked with it since December 2012, but does not own or develop it.

GSA SER keeps its reusable targets in the **global site list**. You find it in the main window under **Options > Advanced**. It has four slots: **Identified**, **Submitted**, **Verified** and **Failed**. Each slot is a folder path, and inside each folder GSA SER keeps plain text files with one URL per line, grouped by platform.

Two facts cause most of the confusion:

- **The checkboxes next to the slots do not switch a list on or off.** They give GSA SER permission to *write* new URLs into that folder.
- **Each project decides which slots it reads.** In the project's own **Options** tab, tick **Use URLs from global site lists if enabled** and then the slots that hold the lists you want.

Because the names only matter when GSA SER writes to a slot, you can point the four slots at any four list folders. Our main-site guide to the [GSA SER global site list](https://asiavirtualsolutions.com/correctly-use-gsa-global-site-list/) explains this setting step by step.

## Keep bought lists read-only

If you buy a list that is synced to your server through Google Drive or Dropbox, treat that folder as read-only:

1. Point a slot at the synced folder.
2. Leave that slot's write checkbox **unticked**. GSA SER cannot improve a list it is not allowed to change, and a sync folder will usually undo any change anyway.
3. Keep your own scraped or verified URLs in a **separate** folder that you control, in another slot.

Mixing your own results into a provider's folder makes both lists harder to maintain. When the provider updates their files, your additions can be lost or duplicated.

## Deduplicate: by URL or by domain?

Duplicate URLs waste threads: GSA SER tries the same target again and again. There are two kinds of deduplication, and they do different jobs.

| Method | Keeps | Good for |
| --- | --- | --- |
| By URL | One copy of each exact URL | Every list. There is no reason to keep exact repeats. |
| By domain | One URL per site | Platforms where you register once per site, such as articles, wikis and social networks. One working URL is enough to reach the site. |

Do not dedupe by domain blindly. On some platforms, such as blog comments or guestbooks, different pages on the same site are different targets. Removing all but one URL per domain on those platforms throws away usable targets.

GSA SER has duplicate removal built in, in the **Tools** menu on the **Advanced** tab. For work outside GSA SER, for example on a list before you import it, the free [URL Duplicate Remover](../../tools/url-duplicate-remover/) keeps the first copy of each URL in its original order. To count how many different sites a list covers, use the [Domain Extractor](../../tools/domain-extractor/) with registrable domains and **Remove duplicates** switched on.

## Back up before every big change

Site lists grow for months, and one wrong import or a full disk can damage them. A simple backup routine:

1. **Stop GSA SER** or at least stop all projects, so no file is half-written while you copy.
2. **Copy the list folders** to a dated folder or ZIP file, for example `site-lists-backup-before-import`. Keep it on a different disk or in cloud storage, not only on the same VPS.
3. **Check the copy.** Compare the total file count and size with the original.
4. **Keep a few generations.** One backup from before the last import and one older backup is a good minimum.

Do not keep backups inside a folder that a list provider syncs. The sync client may delete or overwrite them.

## Import new lists safely

Before you import a list you scraped, received or bought elsewhere:

1. **Check the file format.** Plain text, one URL per line, saved as UTF-8. Word documents, spreadsheets and HTML exports must be converted first.
2. **Clean it.** Run it through the [URL List Cleaner](../../tools/url-list-cleaner/): trim spaces, remove blank lines, reject lines that are not URLs and remove exact duplicates. Look at the rejected lines before you discard them.
3. **Back up your current lists** as described above.
4. **Import into a separate folder first.** Point a free slot at it, then let one test project use only that slot. Watch its submitted and verified counts for a while.
5. **Merge only what works.** When the test project shows the list is useful, merge it into your main list, or keep it as its own slot.

For a list of **target URLs for one project**, such as scraped results for a niche, import them into that project instead of the global site list: right-click the project and import them. GSA SER accepts plain `.txt` files and its own `.sl` site list format.

## Keep large lists healthy

- **Watch file sizes.** Very large list files take memory when GSA SER loads them. If you see out-of-memory errors, read our guide to [avoiding the out of memory error in GSA SER](https://asiavirtualsolutions.com/how-to-avoid-the-out-of-memory-error-when-using-gsa-ser/).
- **Prefer verified over identified for important projects.** An identified URL only matched a platform's footprint; a verified URL produced a link. See [verified vs identified link lists](https://asiavirtualsolutions.com/verified-vs-identified-link-lists-gsa-ser/).
- **Clean on a schedule.** Dedupe and remove dead targets regularly, not once a year. A list that grows without cleaning gets slower every month.
- **Run GSA SER on a server built for it.** Long runs, large lists and many threads need stable RAM and disk. Our [SEO VPS configuration guide](../seo-vps-configuration/) covers monitoring and maintenance.

## Common mistakes

- Ticking all four write checkboxes on a bought, synced list.
- Deduping every platform by domain and losing valid comment and guestbook targets.
- Importing a raw scraper export with blank lines, HTML and spaces still in it.
- Keeping the only backup on the same VPS as the live lists.
- Importing a new list straight into the main list without testing it.

## Limitations

This guide covers list hygiene, not GSA SER project settings or engine selection. GSA SER changes often, so menu names can move between versions. If a setting is not where this guide says, check the version notes in the software. Asia Virtual Solutions sells [GSA SER link lists](https://asiavirtualsolutions.com/product/backlink-lists/) and services on its official website. This page only explains how list management works.
