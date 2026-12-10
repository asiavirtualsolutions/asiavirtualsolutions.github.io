export interface ToolInfo {
  slug: string;
  name: string;
  /** Short card text */
  summary: string;
  /** Meta description */
  description: string;
  category: 'URL lists' | 'Domains' | 'Content' | 'Sitemaps';
  keywords: string[];
  /** Real date the tool page went live (YYYY-MM-DD). Used by the RSS feed. */
  published: string;
}

export const tools: ToolInfo[] = [
  {
    slug: 'url-duplicate-remover',
    name: 'URL Duplicate Remover',
    summary: 'Remove duplicate URLs from a list. Keeps the first copy and your original order, with optional host and fragment normalization.',
    description: 'Free URL duplicate remover. Paste a list, keep the first copy of each URL in its original order, and see unique, duplicate and invalid counts. Runs in your browser.',
    category: 'URL lists',
    keywords: ['dedupe', 'duplicate', 'unique', 'url list'],
    published: '2026-12-10',
  },
  {
    slug: 'domain-extractor',
    name: 'Domain Extractor',
    summary: 'Pull host names or registrable domains out of a URL list, using the Public Suffix List for names like example.co.uk.',
    description: 'Free domain extractor. Get the full host name or the registrable domain of every URL, with Public Suffix List support for example.co.uk, IP and IDN handling.',
    category: 'Domains',
    keywords: ['domain', 'hostname', 'root domain', 'public suffix', 'tld'],
    published: '2026-12-10',
  },
  {
    slug: 'spintax-tester',
    name: 'Spintax Tester',
    summary: 'Check spintax for unbalanced braces, count the combinations and preview random versions of your text.',
    description: 'Free spintax tester. Find syntax errors with line and column, count combinations, and preview up to 100 random versions of nested spintax in your browser.',
    category: 'Content',
    keywords: ['spintax', 'spin', 'article spinner', 'syntax check'],
    published: '2026-12-10',
  },
  {
    slug: 'url-list-cleaner',
    name: 'URL List Cleaner',
    summary: 'Clean a messy URL list step by step: trim, drop blank lines, validate, dedupe, filter by protocol and sort.',
    description: 'Free URL list cleaner. Trim whitespace, remove blank lines and fragments, validate http and https URLs, dedupe, filter and sort, with a before and after summary.',
    category: 'URL lists',
    keywords: ['clean', 'trim', 'filter', 'sort', 'validate', 'url list'],
    published: '2026-12-10',
  },
  {
    slug: 'xml-sitemap-generator',
    name: 'XML Sitemap Generator',
    summary: 'Turn a list of URLs from one site into a valid sitemap.xml file, with optional dates you supply.',
    description: 'Free XML sitemap generator. Paste URLs from one site and download a valid, escaped sitemap.xml that follows the sitemaps.org limits. Runs in your browser.',
    category: 'Sitemaps',
    keywords: ['sitemap', 'xml', 'sitemap.xml', 'seo'],
    published: '2026-12-10',
  },
];

export function getTool(slug: string): ToolInfo {
  const t = tools.find((x) => x.slug === slug);
  if (!t) throw new Error(`Unknown tool: ${slug}`);
  return t;
}
