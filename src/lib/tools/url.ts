/**
 * URL validation and opt-in normalization shared by the URL tools.
 *
 * Important: the WHATWG URL parser rewrites what it parses (it lowercases the host,
 * drops default ports, adds a trailing slash, percent-encodes characters). These tools
 * promise not to rewrite URLs silently, so URL() is used to VALIDATE only. Output is
 * always the user's original trimmed string, changed only by the options they switch on.
 */

export type UrlCheck =
  | { ok: true; url: URL }
  | { ok: false; reason: string };

const SCHEME_RE = /^(https?):\/\/[^\s/?#]/i;

/** Validate a single absolute http:// or https:// URL. Input should already be trimmed. */
export function checkHttpUrl(raw: string): UrlCheck {
  if (raw === '') return { ok: false, reason: 'Empty line' };
  if (/\s/.test(raw)) return { ok: false, reason: 'Contains whitespace inside the URL' };
  if (!SCHEME_RE.test(raw)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:/i.test(raw)) {
      return { ok: false, reason: 'Not an http:// or https:// URL' };
    }
    return { ok: false, reason: 'Missing http:// or https:// at the start' };
  }
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { ok: false, reason: 'Not a valid URL' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, reason: 'Not an http:// or https:// URL' };
  }
  if (!url.hostname) return { ok: false, reason: 'Missing host name' };
  return { ok: true, url };
}

export interface NormalizeOptions {
  /** Lowercase the host name only. Paths are case-sensitive and are never changed. */
  lowercaseHost?: boolean;
  /** Remove everything from the first # (the fragment is never sent to the server). */
  removeFragment?: boolean;
  /** Remove :80 from http:// URLs and :443 from https:// URLs. */
  removeDefaultPort?: boolean;
}

interface UrlParts {
  scheme: string; // e.g. "https"
  userinfo: string; // including trailing "@", or ""
  host: string; // host as typed, IPv6 with brackets
  port: string; // including leading ":", or ""
  rest: string; // path + query + fragment, as typed
}

/** Split a validated URL string into parts WITHOUT re-encoding anything. */
export function splitUrl(raw: string): UrlParts | null {
  const m = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)(.*)$/is.exec(raw);
  if (!m) return null;
  const [, scheme, authority, rest] = m;
  let userinfo = '';
  let hostPort = authority;
  const at = authority.lastIndexOf('@');
  if (at !== -1) {
    userinfo = authority.slice(0, at + 1);
    hostPort = authority.slice(at + 1);
  }
  let host = hostPort;
  let port = '';
  if (hostPort.startsWith('[')) {
    const close = hostPort.indexOf(']');
    host = hostPort.slice(0, close + 1);
    port = hostPort.slice(close + 1);
  } else {
    const colon = hostPort.lastIndexOf(':');
    if (colon !== -1) {
      host = hostPort.slice(0, colon);
      port = hostPort.slice(colon);
    }
  }
  return { scheme, userinfo, host, port, rest };
}

/** Apply only the normalizations the user switched on. Returns the input unchanged when none are on. */
export function normalizeUrl(raw: string, opts: NormalizeOptions): string {
  if (!opts.lowercaseHost && !opts.removeFragment && !opts.removeDefaultPort) return raw;
  const p = splitUrl(raw);
  if (!p) return raw;
  let { host, port, rest } = p;
  if (opts.lowercaseHost) host = host.toLowerCase();
  if (opts.removeDefaultPort) {
    const s = p.scheme.toLowerCase();
    if ((s === 'http' && port === ':80') || (s === 'https' && port === ':443')) port = '';
  }
  if (opts.removeFragment) {
    const hash = rest.indexOf('#');
    if (hash !== -1) rest = rest.slice(0, hash);
  }
  return `${p.scheme}://${p.userinfo}${host}${port}${rest}`;
}

/** Remove the fragment from a URL string, if it has one. */
export function stripFragment(raw: string): string {
  const hash = raw.indexOf('#');
  return hash === -1 ? raw : raw.slice(0, hash);
}
