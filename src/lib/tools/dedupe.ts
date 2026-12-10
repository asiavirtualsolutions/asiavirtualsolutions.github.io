import { splitLines, stripInvisible, type RejectedLine } from './lines';
import { checkHttpUrl, normalizeUrl, type NormalizeOptions } from './url';

export interface DedupeOptions extends NormalizeOptions {}

export interface DedupeResult {
  unique: string[];
  /** Each duplicate line, with the line number of the first copy that was kept. */
  duplicates: { line: number; value: string; firstLine: number }[];
  invalid: RejectedLine[];
  counts: { inputLines: number; blank: number; unique: number; duplicates: number; invalid: number };
}

/**
 * Remove duplicate URLs. Default: exact-string comparison after trimming surrounding
 * whitespace. The first occurrence is kept and the original order is preserved.
 * Normalization options change both the comparison key and the output string,
 * so the output always shows exactly what was compared.
 */
export function dedupeUrls(text: string, opts: DedupeOptions = {}): DedupeResult {
  const lines = splitLines(text);
  const seen = new Map<string, number>();
  const unique: string[] = [];
  const duplicates: DedupeResult['duplicates'] = [];
  const invalid: RejectedLine[] = [];
  let blank = 0;

  lines.forEach((rawLine, i) => {
    const lineNo = i + 1;
    const trimmed = stripInvisible(rawLine).trim();
    if (trimmed === '') {
      blank++;
      return;
    }
    const check = checkHttpUrl(trimmed);
    if (!check.ok) {
      invalid.push({ line: lineNo, value: trimmed, reason: check.reason });
      return;
    }
    const key = normalizeUrl(trimmed, opts);
    const first = seen.get(key);
    if (first !== undefined) {
      duplicates.push({ line: lineNo, value: trimmed, firstLine: first });
      return;
    }
    seen.set(key, lineNo);
    unique.push(key);
  });

  return {
    unique,
    duplicates,
    invalid,
    counts: {
      inputLines: lines.length,
      blank,
      unique: unique.length,
      duplicates: duplicates.length,
      invalid: invalid.length,
    },
  };
}
