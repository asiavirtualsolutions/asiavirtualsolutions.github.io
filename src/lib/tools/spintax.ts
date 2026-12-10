/**
 * Bounded spintax parser and sampler.
 *
 * Grammar
 *   text        := ( literal | escape | group )*
 *   group       := "{" alternative ( "|" alternative )* "}"
 *   alternative := text            (may be empty: "{a|}" gives "a" or "")
 *   escape      := "\" any-character   ("\{", "\}", "\|", "\\" give the literal character)
 *
 * A "|" outside any group is plain text. "{}" (a group with nothing in it) is an error.
 * The parser never evaluates or executes anything; it only builds a small tree.
 */

export const SPINTAX_LIMITS = {
  maxInputChars: 100_000,
  maxDepth: 20,
  maxNodes: 50_000,
  maxSamples: 100,
  maxOutputChars: 2_000_000,
};

export type SpinNode = { type: 'text'; value: string } | { type: 'group'; options: SpinNode[][] };

export interface SpintaxError {
  message: string;
  /** 0-based character offset in the input */
  index: number;
  line: number;
  column: number;
}

export type ParseResult = { ok: true; nodes: SpinNode[]; groups: number; maxDepth: number } | { ok: false; error: SpintaxError };

function position(input: string, index: number): { line: number; column: number } {
  let line = 1;
  let col = 1;
  for (let i = 0; i < index && i < input.length; i++) {
    if (input[i] === '\n') {
      line++;
      col = 1;
    } else {
      col++;
    }
  }
  return { line, column: col };
}

function fail(input: string, index: number, message: string): ParseResult {
  return { ok: false, error: { message, index, ...position(input, index) } };
}

export function parseSpintax(input: string): ParseResult {
  if (input.length > SPINTAX_LIMITS.maxInputChars) {
    return fail(input, SPINTAX_LIMITS.maxInputChars, `Input is longer than ${SPINTAX_LIMITS.maxInputChars.toLocaleString('en')} characters`);
  }
  let i = 0;
  let nodeCount = 0;
  let groups = 0;
  let deepest = 0;

  // Parses a sequence until "|" or "}" (inside a group) or end of input (top level).
  function parseSeq(depth: number): SpinNode[] | SpintaxError {
    const seq: SpinNode[] = [];
    let buf = '';
    const flush = () => {
      if (buf !== '') {
        seq.push({ type: 'text', value: buf });
        nodeCount++;
        buf = '';
      }
    };
    while (i < input.length) {
      const ch = input[i];
      if (ch === '\\') {
        if (i + 1 >= input.length) {
          return { message: 'A backslash at the very end has nothing to escape', index: i, ...position(input, i) };
        }
        buf += input[i + 1];
        i += 2;
        continue;
      }
      if (ch === '{') {
        flush();
        const start = i;
        if (depth + 1 > SPINTAX_LIMITS.maxDepth) {
          return { message: `Groups are nested more than ${SPINTAX_LIMITS.maxDepth} levels deep`, index: start, ...position(input, start) };
        }
        i++;
        const options: SpinNode[][] = [];
        for (;;) {
          const alt = parseSeq(depth + 1);
          if (!Array.isArray(alt)) return alt;
          options.push(alt);
          if (i >= input.length) {
            return { message: 'This "{" is never closed with "}"', index: start, ...position(input, start) };
          }
          if (input[i] === '|') {
            i++;
            continue;
          }
          // input[i] === '}'
          i++;
          break;
        }
        if (options.length === 1 && options[0].length === 0) {
          return { message: 'Empty group "{}": add at least one option', index: start, ...position(input, start) };
        }
        groups++;
        deepest = Math.max(deepest, depth + 1);
        seq.push({ type: 'group', options });
        nodeCount++;
        if (nodeCount > SPINTAX_LIMITS.maxNodes) {
          return { message: `Too many parts (more than ${SPINTAX_LIMITS.maxNodes.toLocaleString('en')}). Split the text into smaller pieces`, index: i, ...position(input, i) };
        }
        continue;
      }
      if (ch === '}') {
        if (depth === 0) {
          return { message: 'This "}" has no matching "{"', index: i, ...position(input, i) };
        }
        flush();
        return seq;
      }
      if (ch === '|' && depth > 0) {
        flush();
        return seq;
      }
      buf += ch;
      i++;
    }
    flush();
    return seq;
  }

  const result = parseSeq(0);
  if (!Array.isArray(result)) return { ok: false, error: result };
  return { ok: true, nodes: result, groups, maxDepth: deepest };
}

/** Theoretical number of combinations (counts paths, not distinct strings). */
export function countCombinations(nodes: SpinNode[]): bigint {
  let total = 1n;
  for (const n of nodes) {
    if (n.type === 'group') {
      let sum = 0n;
      for (const opt of n.options) sum += countCombinations(opt);
      total *= sum;
    }
  }
  return total;
}

/** Format a BigInt for people: exact up to 15 digits, then "about 1.23 × 10^20". */
export function formatBig(n: bigint): string {
  const s = n.toString();
  if (s.length <= 15) return Number(n).toLocaleString('en');
  return `about ${s[0]}.${s.slice(1, 3)} × 10^${s.length - 1}`;
}

export type RandomFn = () => number;

function pick(nodes: SpinNode[], rand: RandomFn): string {
  let out = '';
  for (const n of nodes) {
    if (n.type === 'text') out += n.value;
    else out += pick(n.options[Math.floor(rand() * n.options.length)], rand);
  }
  return out;
}

export interface SampleResult {
  samples: string[];
  uniqueSamples: number;
  truncated: boolean;
}

/** Render up to `count` random versions. Stops early if the output would get too large. */
export function sampleSpintax(nodes: SpinNode[], count: number, rand: RandomFn = Math.random): SampleResult {
  const n = Math.max(1, Math.min(SPINTAX_LIMITS.maxSamples, Math.floor(count) || 1));
  const samples: string[] = [];
  let size = 0;
  let truncated = false;
  for (let k = 0; k < n; k++) {
    const s = pick(nodes, rand);
    if (size + s.length > SPINTAX_LIMITS.maxOutputChars) {
      truncated = true;
      break;
    }
    size += s.length;
    samples.push(s);
  }
  return { samples, uniqueSamples: new Set(samples).size, truncated };
}

/** Small seeded generator (mulberry32) so tests are repeatable. */
export function seededRandom(seed: number): RandomFn {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
