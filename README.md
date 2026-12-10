# Asia Virtual Solutions: Developer Resources

The source for **https://asiavirtualsolutions.github.io/**, the developer and technical resource site of
[Asia Virtual Solutions](https://asiavirtualsolutions.com/).

It holds free browser-based SEO tools, technical guides and documentation. Every tool runs in your browser.
Nothing you paste into a tool is sent anywhere.

The main business site is https://asiavirtualsolutions.com/. This site does not sell anything.

## What is in it

| Section | Path | Source |
|---|---|---|
| Home | `/` | `src/pages/index.astro` |
| Tools (5) | `/tools/…/` | `src/pages/tools/`, logic in `src/lib/tools/` |
| Guides | `/guides/…/` | Markdown in `src/content/guides/` |
| Docs | `/docs/…/` | Markdown in `src/content/docs/` |
| Projects | `/projects/` | `src/pages/projects/index.astro` |
| About, Privacy, 404 | `/about/`, `/privacy/`, `/404.html` | `src/pages/` |
| Sitemap, robots, llms.txt | `/sitemap-index.xml`, `/robots.txt`, `/llms.txt` | `@astrojs/sitemap`, `public/robots.txt`, `src/pages/llms.txt.ts` |

The five tools are the URL Duplicate Remover, Domain Extractor, Spintax Tester, URL List Cleaner and XML Sitemap
Generator.

Main settings:

- `src/data/site-url.mjs`: the production URL and base path.
- `src/data/site.ts`: site name, navigation, switches (`showVisibleDates`, `githubProfile`, `sourceRepo`,
  `googleSiteVerification`).
- `src/data/official-links.ts`: every link to asiavirtualsolutions.com and to outside sources, in one place.

## Built with

- [Astro](https://astro.build/) (static output), TypeScript, plain CSS. No CSS framework, no remote fonts, no
  analytics, no cookies, no third-party scripts.
- [tldts](https://github.com/remusao/tldts) for Public Suffix List lookups in the Domain Extractor.
- The tools run in a Web Worker, so large lists do not freeze the page.
- A strict Content Security Policy in a `<meta>` tag. No inline scripts or styles anywhere: `npm run test:dist`
  fails the build if one appears.

## Commands

You need Node.js 22.23 or newer (the version in `.nvmrc` is the one CI uses).

| Command | What it does |
|---|---|
| `npm ci` | Install the exact dependency versions from `package-lock.json` |
| `npm run dev` | Local development server with live reload |
| `npm run check` | Type and content-schema checks (`astro check`) |
| `npm test` | Unit tests for the tool logic (Vitest, `tests/unit/`) |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve `dist/` locally, the way GitHub Pages will |
| `npm run test:dist` | Check the built site: links, anchors, metadata, canonical URLs, JSON-LD, sitemap, CSP, placeholders, secrets |
| `npm run test:e2e` | Browser tests (Playwright) against the built site, including an axe WCAG 2.2 AA audit of every page. Run `npm run build` first |
| `npm run test:links` | Check every external link (needs internet; run before launch and monthly) |
| `npm run verify` | `check` + `test` + `build` + `test:dist` in one go |

Lighthouse (mobile settings) is installed but not part of CI, because scores move with machine load. To run it,
start `npm run preview` in one terminal, then in another:

```
npx lighthouse http://localhost:4321/ --view
```

Results on 9 December (local preview, mobile, simulated throttling, Chrome headless): 100 for accessibility, best
practices and SEO on all six pages tested; performance 100 on five and 96 to 100 on `/docs/avs-indexer/` between runs.
Production scores on GitHub Pages will differ.

Browser tests use your installed Google Chrome on your PC, and Playwright's own Chromium in CI. To use
Playwright's Chromium locally instead, run `npx playwright install chromium` once.

## Deployment (GitHub Pages)

> **A push to the `main` branch publishes the site.** The deploy workflow runs on every push to `main`.
> Do not push until you are happy with the local preview.

The site lives in a GitHub organization called `asiavirtualsolutions`, in a public repository named
`asiavirtualsolutions.github.io`. That name gives the root address https://asiavirtualsolutions.github.io/.

### First deployment (one time)

1. **Create the organization** `asiavirtualsolutions` on GitHub (your account → Your organizations → New
   organization, free plan). Turn on two-factor authentication for every owner.
2. **Create the repository** `asiavirtualsolutions.github.io` inside that organization. Make it **public**.
   Do not add a README, licence or .gitignore on GitHub: they are already here.
3. **Set the Pages source.** In the repository: Settings → Pages → Build and deployment → Source:
   **GitHub Actions**. Do this before the first push, or the deploy job fails.
4. **Set your git identity** on this PC if you have not. The email becomes public in the commit history, so use
   your GitHub no-reply address (GitHub → Settings → Emails):

   ```
   git config --global user.name "Your Name"
   git config --global user.email "ID+username@users.noreply.github.com"
   ```

5. **Commit and push** from this folder:

   ```
   git add -A
   git commit -m "Initial release"
   git remote add origin https://github.com/asiavirtualsolutions/asiavirtualsolutions.github.io.git
   git push -u origin main
   ```

6. **Watch the run** in the repository's Actions tab. Two workflows start:
   - **CI** runs type checks, unit tests, the build, the dist checks and the browser tests.
   - **Deploy to GitHub Pages** builds and publishes. It runs `npm run verify` but does **not** wait for the
     browser tests in CI. If CI fails after a deploy, fix it or roll back (see below).
7. **Check the live site**: https://asiavirtualsolutions.github.io/ . Open a few pages, one tool, `/404-test/`
   (should show the custom 404), `/sitemap-index.xml` and `/robots.txt`.
8. **Search Console**: add the URL-prefix property `https://asiavirtualsolutions.github.io/`. Choose the HTML
   tag method, then put the code in `googleSiteVerification` in `src/data/site.ts`, commit and push. Then
   submit `sitemap-index.xml`.

If you later publish source code under the organization, set `githubProfile` and `sourceRepo` in
`src/data/site.ts`. The footer and the Organization schema then link to them.

### Updating the site

Edit, then run `npm run verify` and `npm run test:e2e`, look at `npm run preview`, commit and push to `main`.

### Rolling back

Never force-push to `main`. Undo with a new commit instead, so the history stays honest:

```
git log --oneline            # find the bad commit
git revert <commit-id>       # makes a new commit that undoes it
git push
```

The push runs the deploy again with the old content. To redeploy without a code change, open
Actions → Deploy to GitHub Pages → Run workflow.

## Monthly maintenance

- Search Console: coverage, queries, clicks. Compare with the baseline taken after launch.
- `npm run test:links`: fix or remove dead external links. A `WARN 403` means the site blocks scripts; open it
  once in a browser to confirm.
- `npm outdated`: update dependencies, then run `verify` and `test:e2e` before pushing.
- Re-read each guide against the current official documentation it cites.

## Content rules

- Facts about Asia Virtual Solutions come from https://asiavirtualsolutions.com/ only. No invented prices,
  ratings, testimonials, customer numbers or reviews, and none in structured data.
- No checkout or sales calls to action. Link to the main site where it helps the reader.
- Guide and doc frontmatter keeps `published` and `updated` dates for the schema. Visible dates are off by default
  (`showVisibleDates` in `src/data/site.ts`).

## Licence

The **code** in this repository is under the [MIT licence](LICENSE).

Guide and documentation **text**, the Asia Virtual Solutions name, the AVS mark and other brand assets are
**not** covered by the MIT licence. All rights reserved. Third-party product names (GSA Search Engine Ranker,
XRumer, Money Robot and others) are trademarks of their owners and are used only to describe compatibility.
