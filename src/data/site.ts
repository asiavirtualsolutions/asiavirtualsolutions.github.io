import { SITE_URL, BASE_PATH } from './site-url.mjs';

export const site = {
  name: 'Asia Virtual Solutions Developer Resources',
  shortName: 'AVS Developer Resources',
  brand: 'Asia Virtual Solutions',
  brandShort: 'AVS',
  title: 'Asia Virtual Solutions | SEO Tools & Developer Resources',
  description:
    'Technical guides, developer resources and free SEO utilities from Asia Virtual Solutions. Clean URL lists, extract domains, test spintax and build XML sitemaps in your browser.',
  tagline: 'Technical guides, developer resources and free SEO utilities from Asia Virtual Solutions.',
  url: SITE_URL,
  base: BASE_PATH,
  lang: 'en',
  locale: 'en_US',
  /**
   * Show "Published / Updated" lines on guides and docs.
   * Off by default: Asia Virtual Solutions keeps its visible content evergreen.
   * Dates are still kept in each file's frontmatter and in the Article structured data.
   * Turn on if the owner wants visible dates (the brief asks for them; the brand rule says no).
   */
  showVisibleDates: false,
  /**
   * Verified GitHub organization profile. Leave null until the organization exists
   * and is owner-controlled; the footer and Organization schema only show it when set.
   */
  githubProfile: 'https://github.com/asiavirtualsolutions' as string | null,
  /** Public source repository, shown in the footer and on the Projects page once it exists. */
  sourceRepo: 'https://github.com/asiavirtualsolutions/asiavirtualsolutions.github.io' as string | null,
  /** Owner-supplied Search Console verification token. Never invent one. */
  googleSiteVerification: 'JMzfyNYMWih4IQX776ZZIjdr2-XK9PmiDQeIfUVRbz0' as string | null,
  foundingYear: '2012',
  country: 'Thailand',
} as const;

export const nav = [
  { href: 'tools/', label: 'Tools' },
  { href: 'guides/', label: 'Guides' },
  { href: 'docs/', label: 'Docs' },
  { href: 'projects/', label: 'Projects' },
  { href: 'about/', label: 'About' },
] as const;

/** Build a site-relative path that respects the configured base. */
export function url(path = ''): string {
  const base = BASE_PATH.endsWith('/') ? BASE_PATH : `${BASE_PATH}/`;
  return `${base}${path.replace(/^\//, '')}`;
}

/** Absolute canonical URL for a site path. */
export function absoluteUrl(path = ''): string {
  return new URL(url(path), SITE_URL).href;
}
