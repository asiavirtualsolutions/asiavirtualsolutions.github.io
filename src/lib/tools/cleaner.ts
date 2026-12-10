import { splitLines, stripInvisible, type RejectedLine } from './lines';
import { checkHttpUrl, stripFragment } from './url';

export type SortOrder = 'none' | 'asc' | 'desc';
export type ProtocolFilter = 'any' | 'http' | 'https';

export interface CleanerOptions {
  /** Trim spaces and tabs at both ends and strip invisible characters (BOM, zero-width). */
  trimWhitespace: boolean;
  /** Drop lines that are empty after trimming. When off, blank lines are kept in the output. */
  removeBlank: boolean;
  /** Move lines that are not valid http:// or https:// URLs to the rejected list. */
  validate: boolean;
  /** Keep the first copy of each exact line, drop the rest. */
  dedupe: boolean;
  /** Remove "#..." fragments. */
  removeFragments: boolean;
  sort: SortOrder;
  /** Keep only one protocol. Lines with the other protocol go to the filtered list. */
  protocol: ProtocolFilter;
}

export const DEFAULT_CLEANER_OPTIONS: CleanerOptions = {
  trimWhitespace: true,
  removeBlank: true,
  validate: true,
  dedupe: true,
  removeFragments: false,
  sort: 'none',
  protocol: 'any',
};

export interface CleanerResult {
  output: string[];
  rejected: RejectedLine[];
  filtered: RejectedLine[];
  summary: {
    inputLines: number;
    trimmed: number;
    blankRemoved: number;
    rejected: number;
    fragmentsRemoved: number;
    filtered: number;
    duplicatesRemoved: number;
    outputLines: number;
  };
}

/** Clean a URL list step by step. Every change is counted; nothing is dropped without being reported. */
export function cleanUrlList(text: string, opts: CleanerOptions = DEFAULT_CLEANER_OPTIONS): CleanerResult {
  const lines = splitLines(text);
  const rejected: RejectedLine[] = [];
  const filtered: RejectedLine[] = [];
  const seen = new Set<string>();
  let output: string[] = [];
  let trimmedCount = 0;
  let blankRemoved = 0;
  let fragmentsRemoved = 0;
  let duplicatesRemoved = 0;

  lines.forEach((raw, i) => {
    const lineNo = i + 1;
    let value = raw;
    if (opts.trimWhitespace) {
      const t = stripInvisible(raw).trim();
      if (t !== raw) trimmedCount++;
      value = t;
    }
    if (value.trim() === '') {
      if (opts.removeBlank) {
        blankRemoved++;
        return;
      }
      output.push(value);
      return;
    }
    if (opts.validate) {
      const check = checkHttpUrl(value.trim());
      if (!check.ok) {
        rejected.push({ line: lineNo, value, reason: check.reason });
        return;
      }
    }
    if (opts.protocol !== 'any') {
      const isHttps = /^https:/i.test(value.trim());
      const isHttp = /^http:/i.test(value.trim());
      if ((opts.protocol === 'https' && !isHttps) || (opts.protocol === 'http' && !isHttp)) {
        filtered.push({ line: lineNo, value, reason: `Not an ${opts.protocol}:// URL` });
        return;
      }
    }
    if (opts.removeFragments) {
      const stripped = stripFragment(value);
      if (stripped !== value) {
        fragmentsRemoved++;
        value = stripped;
      }
    }
    if (opts.dedupe) {
      if (seen.has(value)) {
        duplicatesRemoved++;
        return;
      }
      seen.add(value);
    }
    output.push(value);
  });

  if (opts.sort !== 'none') {
    const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'variant' });
    output = [...output].sort((a, b) => collator.compare(a, b));
    if (opts.sort === 'desc') output.reverse();
  }

  return {
    output,
    rejected,
    filtered,
    summary: {
      inputLines: lines.length,
      trimmed: trimmedCount,
      blankRemoved,
      rejected: rejected.length,
      fragmentsRemoved,
      filtered: filtered.length,
      duplicatesRemoved,
      outputLines: output.length,
    },
  };
}
