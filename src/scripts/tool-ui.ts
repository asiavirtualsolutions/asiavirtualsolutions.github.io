/**
 * Shared browser UI for the tools. All rendering uses textContent or value,
 * never innerHTML, so pasted input can never be turned into markup.
 * Nothing here sends data anywhere: there is no fetch, beacon or analytics call.
 */
import type { ToolRequest } from './tool-runner';
import type { RejectedLine } from '../lib/tools/lines';

let worker: Worker | null = null;
let workerFailed = false;
let nextId = 1;
const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();

function getWorker(): Worker | null {
  if (workerFailed) return null;
  if (worker) return worker;
  try {
    worker = new Worker(new URL('./tool-worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<{ id: number; ok: boolean; result?: unknown; error?: string }>) => {
      const p = pending.get(e.data.id);
      if (!p) return;
      pending.delete(e.data.id);
      if (e.data.ok) p.resolve(e.data.result);
      else p.reject(new Error(e.data.error));
    };
    worker.onerror = () => {
      workerFailed = true;
      for (const [, p] of pending) p.reject(new Error('worker-failed'));
      pending.clear();
      worker = null;
    };
    return worker;
  } catch {
    workerFailed = true;
    return null;
  }
}

/** Run a tool in the worker; fall back to the main thread if workers are unavailable. */
export async function run<T>(req: ToolRequest): Promise<T> {
  const w = getWorker();
  if (w) {
    try {
      return await new Promise<T>((resolve, reject) => {
        const id = nextId++;
        pending.set(id, { resolve: resolve as (v: unknown) => void, reject });
        w.postMessage({ id, ...req });
      });
    } catch (err) {
      if (!(err instanceof Error) || err.message !== 'worker-failed') throw err;
    }
  }
  // Fallback: load the same code on the main thread only when a worker cannot run.
  const { runTool } = await import('./tool-runner');
  await new Promise((r) => setTimeout(r, 0));
  return runTool(req) as T;
}

export function $(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el;
}

export function setStatus(message: string, isError = false): void {
  const el = $('tool-status');
  el.textContent = message;
  el.classList.toggle('is-error', isError);
}

export function setError(message: string | null): void {
  const box = $('tool-error');
  box.textContent = message ?? '';
  box.hidden = !message;
}

export function renderStats(items: [string, number | string][]): void {
  const ul = $('tool-stats');
  ul.replaceChildren(
    ...items.map(([label, value]) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = typeof value === 'number' ? value.toLocaleString('en') : value;
      li.append(strong, ` ${label}`);
      return li;
    }),
  );
}

const MAX_LISTED = 1000;

/** Show rejected or skipped lines in a collapsible list. */
export function renderRejected(id: string, title: string, rows: { line: number; value: string; reason: string }[]): void {
  const details = $(id) as HTMLDetailsElement;
  if (rows.length === 0) {
    details.hidden = true;
    return;
  }
  details.hidden = false;
  const summary = details.querySelector('summary')!;
  summary.textContent = `${title} (${rows.length.toLocaleString('en')})`;
  const ol = details.querySelector('ol')!;
  ol.replaceChildren(
    ...rows.slice(0, MAX_LISTED).map((r) => {
      const li = document.createElement('li');
      li.value = r.line;
      const code = document.createElement('code');
      code.textContent = r.value.length > 300 ? `${r.value.slice(0, 300)}…` : r.value;
      li.append(code, ` — ${r.reason}`);
      return li;
    }),
  );
  const more = details.querySelector('.more');
  if (more) more.textContent = rows.length > MAX_LISTED ? `Showing the first ${MAX_LISTED.toLocaleString('en')}.` : '';
}

export function clearRejected(...ids: string[]): void {
  for (const id of ids) ($(id) as HTMLDetailsElement).hidden = true;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const out = $('tool-output') as HTMLTextAreaElement;
    out.focus();
    out.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    }
  }
}

export function downloadText(filename: string, text: string, mime = 'text/plain'): void {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

export type RejectedRow = RejectedLine;

interface SetupOptions<R> {
  /** Build the request from the current form state. */
  request: (input: string) => ToolRequest;
  /** Render a result. Return the output text (or null when there is nothing to copy). */
  render: (result: R) => string | null;
  example: string;
  filename: string;
  mime?: string;
  rejectedIds?: string[];
}

/** Wire the standard controls: run, example, clear, copy, download, Ctrl+Enter. */
export function setupTool<R>(opts: SetupOptions<R>): void {
  const form = $('tool-form') as HTMLFormElement;
  const input = $('tool-input') as HTMLTextAreaElement;
  const output = $('tool-output') as HTMLTextAreaElement;
  const runBtn = $('tool-run') as HTMLButtonElement;
  const copyBtn = $('tool-copy') as HTMLButtonElement;
  const dlBtn = $('tool-download') as HTMLButtonElement;
  let current: string | null = null;
  let busy = false;

  const setOutput = (text: string | null) => {
    current = text;
    output.value = text ?? '';
    copyBtn.disabled = !text;
    dlBtn.disabled = !text;
  };
  setOutput(null);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    if (input.value.trim() === '') {
      setOutput(null);
      renderStats([]);
      clearRejected(...(opts.rejectedIds ?? []));
      setError(null);
      setStatus('Paste or type some input first.', true);
      input.focus();
      return;
    }
    busy = true;
    runBtn.disabled = true;
    setStatus('Working…');
    try {
      const result = await run<R>(opts.request(input.value));
      setError(null);
      setOutput(opts.render(result));
    } catch (err) {
      setOutput(null);
      renderStats([]);
      setError(err instanceof Error ? err.message : String(err));
      setStatus('Could not process the input. See the message above the buttons.', true);
    } finally {
      busy = false;
      runBtn.disabled = false;
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  $('tool-example').addEventListener('click', () => {
    input.value = opts.example;
    input.focus();
    form.requestSubmit();
  });

  form.addEventListener('reset', () => {
    setOutput(null);
    renderStats([]);
    clearRejected(...(opts.rejectedIds ?? []));
    setError(null);
    setStatus('Cleared. Input, results and options are back to their defaults.');
    setTimeout(() => input.focus(), 0);
  });

  copyBtn.addEventListener('click', async () => {
    if (!current) return;
    const ok = await copyText(current);
    setStatus(ok ? 'Output copied to the clipboard.' : 'Copy failed. Select the output box and copy it by hand.', !ok);
  });

  dlBtn.addEventListener('click', () => {
    if (!current) return;
    downloadText(opts.filename, current, opts.mime);
    setStatus(`Downloaded ${opts.filename} (UTF-8).`);
  });
}
