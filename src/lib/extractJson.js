/**
 * Extract the first complete JSON object from a model response.
 *
 * Brace counting, not regex. A greedy `\{[\s\S]*\}` swallows any trailing prose
 * the model adds after the JSON, and it fails in front of the client rather than
 * in testing. This walks the string, respects string literals and escapes, and
 * returns as soon as the object closes.
 */
export function extractJson(text) {
  if (typeof text !== 'string') return null;

  const start = text.indexOf('{');
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];

    if (escaped) { escaped = false; continue; }
    if (ch === '\\') { escaped = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;

    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}
