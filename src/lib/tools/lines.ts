/** Shared helpers for line-based tools. Pure functions, no DOM access. */

/** Hard limits shared by the list tools, so a huge paste cannot freeze the page. */
export const MAX_INPUT_CHARS = 10_000_000; // about 10 MB of text
export const MAX_INPUT_LINES = 200_000;

/** Split text on CRLF, LF or a lone CR. A trailing newline does not create an extra line. */
export function splitLines(text: string): string[] {
  if (text === '') return [];
  const lines = text.split(/\r\n|\n|\r/);
  if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

/** Remove a leading byte order mark and zero-width characters that often ride along with pasted lists. */
export function stripInvisible(line: string): string {
  return line.replace(/[﻿​‌‍⁠]/g, '');
}

export interface InputCheck {
  ok: boolean;
  message?: string;
}

/** Check input size before doing any work. */
export function checkInputSize(text: string, maxChars = MAX_INPUT_CHARS, maxLines = MAX_INPUT_LINES): InputCheck {
  if (text.length > maxChars) {
    return { ok: false, message: `Input is too large (${text.length.toLocaleString('en')} characters). The limit is ${maxChars.toLocaleString('en')} characters. Split the list and process it in parts.` };
  }
  let count = 1;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c === 10 || (c === 13 && text.charCodeAt(i + 1) !== 10)) {
      count++;
      if (count > maxLines) {
        return { ok: false, message: `Input has more than ${maxLines.toLocaleString('en')} lines. Split the list and process it in parts.` };
      }
    }
  }
  return { ok: true };
}

export interface RejectedLine {
  /** 1-based line number in the original input */
  line: number;
  value: string;
  reason: string;
}
