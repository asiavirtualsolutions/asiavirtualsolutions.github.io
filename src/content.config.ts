import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), href: z.string() });

const shared = {
  title: z.string(),
  /** Short H1-free title for cards and breadcrumbs */
  shortTitle: z.string().optional(),
  description: z.string().max(170),
  summary: z.string(),
  /** Real publication date. Kept in frontmatter and schema; shown only if site.showVisibleDates is on. */
  published: z.coerce.date(),
  updated: z.coerce.date().optional(),
  audience: z.string(),
  prerequisites: z.array(z.string()).default([]),
  /** Sources consulted, listed at the end of the page. */
  sources: z.array(link).default([]),
  /** Site-relative paths of related tools, guides and docs. */
  related: z.array(link).default([]),
  /** Show the table of contents (for longer pages). */
  toc: z.boolean().default(true),
  order: z.number().default(100),
  draft: z.boolean().default(false),
};

const guides = defineCollection({
  loader: glob({ base: './src/content/guides', pattern: '**/*.md' }),
  schema: z.object(shared),
});

const docs = defineCollection({
  loader: glob({ base: './src/content/docs', pattern: '**/*.md' }),
  schema: z.object(shared),
});

export const collections = { guides, docs };
