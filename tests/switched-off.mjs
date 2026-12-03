// A copy of a src/ module with one line changed (a measuring switch turned
// off), loaded beside the real one, so a test can hold the build before as
// well as the build now. The copy is written to the system's temporary
// folder, its relative imports pointed at src/ (so it shares every other
// module with the tests) and its bare ones ('three', 'three/addons/...') at
// where this repository resolves them; it is removed once loaded.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const SRC = new URL('../src/', import.meta.url);

export async function switchedOff(file, line, replacement) {
 const text = fs.readFileSync(new URL(file, SRC), 'utf8');
 if (text.split(line).length !== 2) throw new Error(`switchedOff: "${line}" is not in src/${file} exactly once`);
 const out = text.replace(line, replacement)
  .replace(/(from\s+|import\()'\.\/([^']+)'/g, (_, head, rel) => `${head}'${new URL(rel, SRC).href}'`)
  .replace(/(from\s+|import\()'(three[^']*)'/g, (_, head, bare) => `${head}'${import.meta.resolve(bare)}'`);
 const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fairway-switch-'));
 const at = path.join(dir, file);
 fs.writeFileSync(at, out);
 try { return await import(pathToFileURL(at).href); }
 finally { fs.rmSync(dir, {recursive: true, force: true}); }
}
