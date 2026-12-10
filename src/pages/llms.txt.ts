import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site, absoluteUrl } from '../data/site';
import { tools } from '../data/tools';
import { official } from '../data/official-links';

/**
 * /llms.txt: a short Markdown directory of the public resources on this site.
 * Experimental convention, not a ranking factor. Generated from the same data as the pages,
 * so it stays in step with the sitemap.
 */
export const GET: APIRoute = async () => {
  const guides = (await getCollection('guides', ({ data }) => !data.draft)).sort((a, b) => a.data.order - b.data.order);
  const docs = (await getCollection('docs', ({ data }) => !data.draft)).sort((a, b) => a.data.order - b.data.order);

  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.tagline} All tools run in the browser; nothing is uploaded. Products, orders and support are on the official website, ${official.home}`,
    '',
    'Asia Virtual Solutions is an SEO services company based in Thailand, founded in 2012. GSA Search Engine Ranker, XRumer, XEvil and Money Robot Submitter are third-party software; Asia Virtual Solutions provides services around them but does not own them.',
    '',
    '## Free tools',
    '',
    ...tools.map((t) => `- [${t.name}](${absoluteUrl(`tools/${t.slug}/`)}): ${t.summary}`),
    '',
    '## Guides',
    '',
    ...guides.map((g) => `- [${g.data.title}](${absoluteUrl(`guides/${g.id}/`)}): ${g.data.description}`),
    '',
    '## Documentation',
    '',
    ...docs.map((d) => `- [${d.data.title}](${absoluteUrl(`docs/${d.id}/`)}): ${d.data.description}`),
    '',
    '## About',
    '',
    `- [About this site](${absoluteUrl('about/')}): who runs the site, editorial standards and licensing`,
    `- [Projects](${absoluteUrl('projects/')}): released public resources and their status`,
    `- [Privacy notice](${absoluteUrl('privacy/')})`,
    '',
    '## Official Asia Virtual Solutions websites',
    '',
    `- [Asia Virtual Solutions](${official.home}): products and services`,
    `- [AVS Indexer](${official.indexer}): URL indexing service`,
    `- [AVS Indexer API documentation](${official.indexerApiDocs})`,
    `- [Asia Virtual Solutions llms.txt](${official.llmsTxt})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
