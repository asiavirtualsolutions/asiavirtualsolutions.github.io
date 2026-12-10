# Contributing

Thank you for helping. This site is run by Asia Virtual Solutions; changes are reviewed before they go live.

## Reporting a problem

Open an issue with:

- the page address,
- what you did (for a tool: the smallest input that shows the problem; remove anything private first),
- what you expected and what happened,
- your browser and device.

Please do not paste private URL lists, customer data, passwords or API keys into an issue.

## Suggesting a change

1. Fork the repository and create a branch.
2. `npm ci`, make your change, then run:

   ```
   npm run verify
   npm run test:e2e
   ```

3. Open a pull request that explains what changed and why.

## Rules for content

- Short sentences and plain English. Many readers use English as a second language.
- Every factual claim about a third-party tool needs a source in the guide's `sources` list.
- No prices, ratings, testimonials or customer numbers. No affiliate or tracking links.
- No sales calls to action. The main site, https://asiavirtualsolutions.com/, handles sales.
- No year in titles or body text; keep dates in frontmatter only.

## Rules for code

- Tool input never leaves the browser. No `fetch`, analytics or third-party scripts in tool pages.
- No inline `<script>`, `<style>` or `style=""`: the Content Security Policy blocks them, and
  `npm run test:dist` fails the build.
- Render user input with `textContent`, never `innerHTML`. No `eval`.
- Keep parsers bounded: every tool has input size limits in `src/lib/tools/`.
- Add a unit test for every behaviour change in `src/lib/tools/`.

By contributing code you agree it is released under the MIT licence in `LICENSE`.
