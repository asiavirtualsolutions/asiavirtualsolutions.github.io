import { checkInputSize } from '../lib/tools/lines';
import { dedupeUrls, type DedupeOptions } from '../lib/tools/dedupe';
import { cleanUrlList, type CleanerOptions } from '../lib/tools/cleaner';
import { extractDomains, type DomainOptions } from '../lib/tools/domains';
import { parseSpintax, countCombinations, formatBig, sampleSpintax } from '../lib/tools/spintax';
import { buildSitemap, type SitemapOptions } from '../lib/tools/sitemap';

export type ToolRequest =
  | { tool: 'dedupe'; input: string; options: DedupeOptions }
  | { tool: 'cleaner'; input: string; options: CleanerOptions }
  | { tool: 'domains'; input: string; options: DomainOptions }
  | { tool: 'spintax'; input: string; options: { samples: number } }
  | { tool: 'sitemap'; input: string; options: SitemapOptions };

export class InputError extends Error {}

/** Pure dispatcher shared by the worker and the main-thread fallback. */
export function runTool(req: ToolRequest): unknown {
  if (req.tool !== 'spintax') {
    const size = checkInputSize(req.input);
    if (!size.ok) throw new InputError(size.message);
  }
  switch (req.tool) {
    case 'dedupe':
      return dedupeUrls(req.input, req.options);
    case 'cleaner':
      return cleanUrlList(req.input, req.options);
    case 'domains':
      return extractDomains(req.input, req.options);
    case 'sitemap':
      return buildSitemap(req.input, req.options);
    case 'spintax': {
      const parsed = parseSpintax(req.input);
      if (!parsed.ok) return { ok: false, error: parsed.error };
      const combos = countCombinations(parsed.nodes);
      const sample = sampleSpintax(parsed.nodes, req.options.samples);
      return {
        ok: true,
        groups: parsed.groups,
        maxDepth: parsed.maxDepth,
        combinations: formatBig(combos),
        combinationsExact: combos.toString(),
        ...sample,
      };
    }
  }
}
