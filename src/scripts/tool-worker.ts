/// <reference lib="webworker" />
/**
 * Runs the tool functions off the main thread so large lists never freeze the page.
 * The worker has no network code: input is processed here and only the result goes back.
 */
import { runTool, type ToolRequest } from './tool-runner';

self.onmessage = (event: MessageEvent<ToolRequest & { id: number }>) => {
  const { id, ...req } = event.data;
  try {
    const result = runTool(req);
    (self as unknown as Worker).postMessage({ id, ok: true, result });
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, ok: false, error: err instanceof Error ? err.message : String(err) });
  }
};
