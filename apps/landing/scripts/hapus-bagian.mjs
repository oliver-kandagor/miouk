// One-off: drop guide sections whose id is in the list, matching braces so the
// rest of the file stays as it was. Used to remove the NEOSIA and Kabar
// sections from teks/pakai.ts and teks/pakai-en.ts (29 Nov 2026).
import { readFileSync, writeFileSync } from 'node:fs';

const [file, ...ids] = process.argv.slice(2);
const drop = new Set(ids);
let src = readFileSync(file, 'utf8');

let removed = 0;
for (let i = 0; i < src.length; i++) {
  if (src[i] !== '{') continue;
  // A section starts with "{\n" then the id line.
  const head = /^\{\s*\n\s*id: '([a-z-]+)',/.exec(src.slice(i, i + 80));
  if (!head || !drop.has(head[1])) continue;
  // Find the matching closing brace.
  let depth = 0;
  let end = -1;
  let inString = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (inString) {
      if (c === '\\') j++;
      else if (c === inString) inString = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') inString = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) {
      end = j;
      break;
    }
  }
  if (end < 0) throw new Error(`unbalanced at ${i}`);
  // Take the trailing comma and the indentation before it, one line up.
  let after = end + 1;
  while (src[after] === ' ' || src[after] === '\n') after++;
  if (src[after] === ',') after++;
  let before = i;
  while (before > 0 && (src[before - 1] === ' ' || src[before - 1] === '\n')) before--;
  src = src.slice(0, before) + src.slice(after);
  removed++;
  i = before - 1;
}

writeFileSync(file, src);
console.log(`${file}: removed ${removed} section(s) ${[...drop].join(', ')}`);
