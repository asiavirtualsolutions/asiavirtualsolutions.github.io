import { parse } from 'tldts';
import { splitLines, stripInvisible, type RejectedLine } from './lines';

export type DomainMode = 'hostname' | 'registrable';

export interface DomainOptions {
  mode: DomainMode;
  /**
   * Use the PRIVATE section of the Public Suffix List (for example blogspot.com, github.io).
   * On: foo.blogspot.com is its own registrable domain. Off: it becomes blogspot.com.
   */
  privateSuffixes: boolean;
  dedupe: boolean;
  sort: boolean;
  /** Accept lines with no scheme ("example.com/page") by reading them as http:// URLs. */
  allowBareHosts: boolean;
}

export const DEFAULT_DOMAIN_OPTIONS: DomainOptions = {
  mode: 'registrable',
  privateSuffixes: true,
  dedupe: false,
  sort: false,
  allowBareHosts: true,
};

export type SpecialKind = 'ip' | 'suffix-only' | 'single-label';

export interface SpecialHost {
  line: number;
  value: string;
  host: string;
  kind: SpecialKind;
  note: string;
}

export interface DomainResult {
  output: string[];
  special: SpecialHost[];
  invalid: RejectedLine[];
  /** Hosts whose suffix is not on the Public Suffix List (still included in the output). */
  unlistedSuffix: number;
  counts: { inputLines: number; blank: number; extracted: number; output: number; special: number; invalid: number };
}

/** Get the ASCII (punycode) hostname of one input line, or a reason it was rejected. */
export function hostFromLine(value: string, allowBareHosts: boolean): { host: string } | { reason: string } {
  let candidate = value;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) {
    if (!allowBareHosts) return { reason: 'Missing http:// or https:// at the start' };
    if (/^[a-z][a-z0-9+.-]*:/i.test(candidate) && !/^[^:]+:\d/.test(candidate)) {
      return { reason: 'Not an http:// or https:// URL' };
    }
    candidate = `http://${candidate.replace(/^\/\//, '')}`;
  }
  if (/\s/.test(candidate)) return { reason: 'Contains whitespace inside the URL' };
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return { reason: 'Not a valid URL' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return { reason: 'Not an http:// or https:// URL' };
  if (!url.hostname) return { reason: 'Missing host name' };
  // URL() already converts internationalized names to ASCII punycode and lowercases them.
  return { host: url.hostname.replace(/\.$/, '') };
}

/** Extract host names or registrable domains using the Public Suffix List (via tldts). */
export function extractDomains(text: string, opts: DomainOptions = DEFAULT_DOMAIN_OPTIONS): DomainResult {
  const lines = splitLines(text);
  const out: string[] = [];
  const special: SpecialHost[] = [];
  const invalid: RejectedLine[] = [];
  let blank = 0;
  let unlistedSuffix = 0;

  lines.forEach((raw, i) => {
    const lineNo = i + 1;
    const value = stripInvisible(raw).trim();
    if (value === '') {
      blank++;
      return;
    }
    const got = hostFromLine(value, opts.allowBareHosts);
    if ('reason' in got) {
      invalid.push({ line: lineNo, value, reason: got.reason });
      return;
    }
    const host = got.host;
    const info = parse(host, { allowPrivateDomains: opts.privateSuffixes, extractHostname: false });
    if (info.isIp) {
      special.push({ line: lineNo, value, host, kind: 'ip', note: 'IP address: it has no domain name' });
      return;
    }
    if (!host.includes('.')) {
      special.push({ line: lineNo, value, host, kind: 'single-label', note: 'Single-label host (for example localhost): no public domain' });
      return;
    }
    if (!info.domain) {
      special.push({ line: lineNo, value, host, kind: 'suffix-only', note: `The host is itself a public suffix (${info.publicSuffix ?? host}), so there is no registrable domain` });
      return;
    }
    if (info.isIcann === false && info.isPrivate === false) unlistedSuffix++;
    out.push(opts.mode === 'hostname' ? host : info.domain);
  });

  const extracted = out.length;
  let output = out;
  if (opts.dedupe) output = [...new Set(output)];
  if (opts.sort) output = [...output].sort((a, b) => a.localeCompare(b, 'en'));

  return {
    output,
    special,
    invalid,
    unlistedSuffix,
    counts: {
      inputLines: lines.length,
      blank,
      extracted,
      output: output.length,
      special: special.length,
      invalid: invalid.length,
    },
  };
}
