import { expect, test, type Page } from '@playwright/test';
import { watchErrors } from './helpers';

const tools = [
  { slug: 'url-duplicate-remover', file: 'unique-urls.txt' },
  { slug: 'domain-extractor', file: 'domains.txt' },
  { slug: 'spintax-tester', file: 'spintax-versions.txt' },
  { slug: 'url-list-cleaner', file: 'cleaned-urls.txt' },
  { slug: 'xml-sitemap-generator', file: 'sitemap.xml' },
];

const MARKER = 'zq7marker';

async function runWith(page: Page, text: string) {
  await page.fill('#tool-input', text);
  await page.click('#tool-run');
  await expect(page.locator('#tool-status')).not.toHaveText(/Working/);
}

const outputLines = async (page: Page) =>
  (await page.inputValue('#tool-output')).split('\n').filter((l) => l !== '');

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

for (const t of tools) {
  test.describe(`tool ${t.slug}`, () => {
    test('example runs, then copy, download and clear work, with no errors', async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/tools/${t.slug}/`);
      await expect(page.locator('#tool-copy')).toBeDisabled();
      await expect(page.locator('#tool-download')).toBeDisabled();

      await page.click('#tool-example');
      await expect(page.locator('#tool-status')).toHaveText(/^(Done|Valid spintax)/);
      const out = await page.inputValue('#tool-output');
      expect(out.length).toBeGreaterThan(0);

      await page.click('#tool-copy');
      await expect(page.locator('#tool-status')).toHaveText(/copied/);
      // Windows puts CRLF line endings on the clipboard.
      const clip = await page.evaluate(() => navigator.clipboard.readText());
      expect(clip.replace(/\r\n/g, '\n')).toBe(out);

      const [download] = await Promise.all([page.waitForEvent('download'), page.click('#tool-download')]);
      expect(download.suggestedFilename()).toBe(t.file);

      await page.click('#tool-clear');
      await expect(page.locator('#tool-input')).toHaveValue('');
      await expect(page.locator('#tool-output')).toHaveValue('');
      await expect(page.locator('#tool-download')).toBeDisabled();
      expect(errors).toEqual([]);
    });

    test('input never leaves the browser', async ({ page, baseURL }) => {
      await page.goto(`/tools/${t.slug}/`);
      await page.waitForLoadState('networkidle');
      const after: string[] = [];
      page.on('request', (r) => after.push(`${r.method()} ${r.url()} ${r.postData() ?? ''}`));
      const input =
        t.slug === 'spintax-tester'
          ? `{Hello|Hi} ${MARKER} {world|there}`
          : `https://${MARKER}.example/a\nhttps://${MARKER}.example/b\nhttps://${MARKER}.example/a`;
      await runWith(page, input);
      await expect(page.locator('#tool-status')).toHaveText(/^(Done|Valid spintax)/);
      // The only request allowed is the tool's own worker script, from this site, without the input.
      for (const r of after) {
        expect(r).not.toContain(MARKER);
        expect(r).toContain(new URL(baseURL!).origin);
        expect(r.startsWith('GET ')).toBe(true);
      }
    });

    test('Ctrl+Enter runs the tool, and empty input gives a clear message', async ({ page }) => {
      await page.goto(`/tools/${t.slug}/`);
      await page.click('#tool-run');
      await expect(page.locator('#tool-status')).toHaveText(/Paste or type some input first/);
      await page.fill('#tool-input', t.slug === 'spintax-tester' ? '{a|b}' : 'https://example.com/');
      await page.press('#tool-input', 'Control+Enter');
      await expect(page.locator('#tool-status')).toHaveText(/^(Done|Valid spintax)/);
    });
  });
}

test('duplicate remover keeps the first copy of each URL', async ({ page }) => {
  await page.goto('/tools/url-duplicate-remover/');
  await runWith(page, 'https://example.com/a\nhttps://example.com/b\nhttps://example.com/a\nnot a url');
  expect(await outputLines(page)).toEqual(['https://example.com/a', 'https://example.com/b']);
  await expect(page.locator('#tool-status')).toHaveText(/2 unique URLs, 1 duplicates removed, 1 invalid/);
});

test('domain extractor finds the registrable domain', async ({ page }) => {
  await page.goto('/tools/domain-extractor/');
  await runWith(page, 'https://www.example.co.uk/a\nhttps://blog.example.co.uk/b');
  expect(await outputLines(page)).toEqual(['example.co.uk', 'example.co.uk']);
});

test('spintax tester shows where an error is', async ({ page }) => {
  await page.goto('/tools/spintax-tester/');
  await runWith(page, 'Line one\n{Hello|Hi there');
  await expect(page.locator('#tool-error')).toBeVisible();
  await expect(page.locator('#tool-error')).toContainText('never closed');
  await expect(page.locator('#tool-error')).toContainText('line 2');
  await expect(page.locator('#tool-output')).toHaveValue('');
});

test('sitemap generator escapes XML and rejects other sites', async ({ page }) => {
  await page.goto('/tools/xml-sitemap-generator/');
  await runWith(page, 'https://example.com/a?x=1&y=2\nhttps://example.com/b\nhttps://other.example/c');
  const xml = await page.inputValue('#tool-output');
  expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  expect(xml).toContain('<loc>https://example.com/a?x=1&amp;y=2</loc>');
  expect(xml).not.toContain('other.example');
});

test('URL list cleaner removes blanks, junk and duplicates', async ({ page }) => {
  await page.goto('/tools/url-list-cleaner/');
  await runWith(page, '  https://example.com/a  \n\nhello\nhttps://example.com/a\nhttps://example.com/b');
  expect(await outputLines(page)).toEqual(['https://example.com/a', 'https://example.com/b']);
});
