import { site, absoluteUrl } from '../data/site';
import { official } from '../data/official-links';

/**
 * JSON-LD builders. Everything here must match visible page content.
 * No ratings, offers, prices, invented authors or unverified sameAs links.
 */

const ORG_ID = `${official.home}#organization`;

export function organizationRef() {
  return { '@type': 'Organization', '@id': ORG_ID, name: site.brand, url: official.home };
}

export function organizationSchema() {
  // sameAs only lists verified profiles of the organization itself (none until the GitHub org exists).
  const sameAs: string[] = [];
  if (site.githubProfile) sameAs.push(site.githubProfile);
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.brand,
    alternateName: site.brandShort,
    url: official.home,
    foundingDate: site.foundingYear,
    description: 'Asia Virtual Solutions provides SEO software services, Windows VPS hosting for SEO tools, link lists, proxies, captcha solving, AI content and the AVS Indexer URL indexing service.',
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${absoluteUrl()}#website`,
    name: site.name,
    url: absoluteUrl(),
    inLanguage: site.lang,
    description: site.tagline,
    publisher: organizationRef(),
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export function articleSchema(opts: { title: string; description: string; path: string; published: Date; updated?: Date; type?: 'TechArticle' | 'Article' }) {
  return {
    '@context': 'https://schema.org',
    '@type': opts.type ?? 'TechArticle',
    headline: opts.title,
    description: opts.description,
    url: absoluteUrl(opts.path),
    mainEntityOfPage: absoluteUrl(opts.path),
    inLanguage: site.lang,
    datePublished: opts.published.toISOString().slice(0, 10),
    dateModified: (opts.updated ?? opts.published).toISOString().slice(0, 10),
    author: organizationRef(),
    publisher: organizationRef(),
    isPartOf: { '@id': `${absoluteUrl()}#website` },
  };
}

export function webApplicationSchema(opts: { name: string; description: string; path: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (runs in a modern web browser)',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    inLanguage: site.lang,
    publisher: organizationRef(),
  };
}

/** Serialize JSON-LD safely for a <script type="application/ld+json"> block. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}
