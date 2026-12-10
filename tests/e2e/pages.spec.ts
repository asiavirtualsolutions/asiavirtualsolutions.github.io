import { expect, test } from '@playwright/test';
import { builtPages, watchErrors } from './helpers';

const pages = builtPages();
const widths = [320, 768, 1440];

test('the build has the expected number of pages', () => {
  expect(pages.length).toBeGreaterThanOrEqual(20);
  for (const p of ['/', '/about/', '/tools/', '/guides/', '/docs/', '/projects/', '/privacy/', '/404.html']) {
    expect(pages).toContain(p);
  }
});

for (const path of pages) {
  test.describe(`page ${path}`, () => {
    test('loads without errors and only talks to its own origin', async ({ page, baseURL }) => {
      const errors = watchErrors(page);
      const foreign: string[] = [];
      page.on('request', (r) => {
        const u = new URL(r.url());
        if (u.protocol !== 'data:' && u.origin !== new URL(baseURL!).origin) foreign.push(r.url());
      });
      const res = await page.goto(path);
      expect(res?.status(), 'HTTP status').toBeLessThan(400);
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
      expect(foreign, 'requests to other sites').toEqual([]);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main#main')).toHaveCount(1);
    });

    test('has valid JSON-LD', async ({ page }) => {
      await page.goto(path);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      if (path === '/404.html') return;
      expect(blocks.length).toBeGreaterThan(0);
      for (const b of blocks) expect(() => JSON.parse(b)).not.toThrow();
    });

    for (const width of widths) {
      test(`no sideways scrolling at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const { scroll, client } = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
        }));
        expect(scroll, `scrollWidth ${scroll} > clientWidth ${client}`).toBeLessThanOrEqual(client);
      });
    }
  });
}

test('skip link is the first thing keyboard users reach', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const focused = page.locator(':focus');
  await expect(focused).toHaveAttribute('href', '#main');
  await expect(focused).toBeVisible();
});

test('tools directory search filters the cards', async ({ page }) => {
  await page.goto('/tools/');
  await page.fill('#filter-q', 'sitemap');
  const visible = page.locator('#tool-list > li:visible');
  await expect(visible).toHaveCount(1);
});

test('404 page is not indexable', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});
