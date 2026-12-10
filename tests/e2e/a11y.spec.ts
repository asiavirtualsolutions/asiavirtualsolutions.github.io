import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { builtPages } from './helpers';

// WCAG 2.0, 2.1 and 2.2 at levels A and AA.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = violations.map(
    (v) => `${v.impact} ${v.id}: ${v.help} (${v.nodes.length}x) e.g. ${v.nodes[0]?.target.join(' ')}`,
  );
  expect(summary, summary.join('\n')).toEqual([]);
}

for (const path of builtPages()) {
  for (const width of [375, 1280]) {
    test(`axe ${path} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await audit(page);
    });
  }
}

const tools = ['url-duplicate-remover', 'domain-extractor', 'spintax-tester', 'url-list-cleaner', 'xml-sitemap-generator'];

for (const slug of tools) {
  test(`axe ${slug} with results and rejected lines shown`, async ({ page }) => {
    await page.goto(`/tools/${slug}/`);
    await page.click('#tool-example');
    await expect(page.locator('#tool-status')).not.toHaveText(/Working/);
    for (const d of await page.locator('details:visible').all()) await d.evaluate((el) => ((el as HTMLDetailsElement).open = true));
    await audit(page);
  });
}

test('axe spintax tester with an error shown', async ({ page }) => {
  await page.goto('/tools/spintax-tester/');
  await page.fill('#tool-input', '{a|b');
  await page.click('#tool-run');
  await expect(page.locator('#tool-error')).toBeVisible();
  await audit(page);
});
