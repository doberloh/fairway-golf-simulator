// DOES THE HOLE FINDER LAY THE SAME HOLES IN EVERY BROWSER ENGINE?
// src/hole-finder.js makes yes-or-no choices from floating point sums built on
// Math.sin/cos/exp/pow/atan2/hypot, whose last bits may differ between
// engines (V8 in Chrome and Node, SpiderMonkey in Firefox, JavaScriptCore in
// Safari). Players share courses by seed and play one room from different
// browsers, so the holes must come out the same. This tool lays each case in
// Node, then in headless Chromium, Firefox and WebKit through Playwright (one
// browser at a time, each closed before the next), and compares two digests
// of the layout: the exact values (full double precision) and the values
// rounded to 0.001 (a last-bit difference in a height that changes no choice
// is told apart from a different course). It also runs a fixed Math probe in
// each engine, so a "same" can be read: if the engines' Math is bit-identical
// on this machine, the holes matching proves little.
//
// The page code is bundled in memory with rolldown (Vite 8's bundler; esbuild
// is not installed here): no file is written, no network, no game build, no
// graphics card. Playwright's WebKit on Windows is JavaScriptCore, but its
// Math may not be Safari's on an iPhone or a Mac: a WebKit "same" here is not
// proof for Apple devices.
//
//   node tools/layout-engines.mjs                 the whole list (every land-first landscape x 3 seeds x 18 and 1 hole)
//   node tools/layout-engines.mjs --cases quick   parkland FAIRWAY 18 only
//   node tools/layout-engines.mjs --cases wide    every land-first landscape x S1-S5 and FAIRWAY x 18 and 9
//   node tools/layout-engines.mjs --engines chromium,firefox   a subset of browsers
//
// Exits 1 if any engine's rounded digest differs from Node's (or an engine
// could not be run), 0 otherwise.
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {rolldown} from 'rolldown';
import {layoutHoles} from '../src/hole-finder.js';
import {biomeOf} from '../src/biomes.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = name => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : null; };

// Every land-first landscape: the first three, batch (a)'s four (generator 114) and the Pacific
// Northwest, the default (generator 115), and Florida Palms, Desert Resort and Hawaiian Resort
// (generator 116), and Lowcountry and Gulf (generator 117), the Badlands (generator 125), the California Coast (generator 126), and Mountain (generator 128): all fifteen.
const BIOMES = ['parkland', 'seaside', 'dmountain', 'northwoods', 'redwood', 'southpines', 'prairie', 'pacnw', 'flpalms', 'dresort', 'hiresort', 'lowgulf', 'badlands', 'calcoast', 'mountains'], SEEDS = ['FAIRWAY', 'S1', 'S2'], HOLES = [18, 1];
const CASES = arg('cases') === 'quick' ? [{biome: 'parkland', seed: 'FAIRWAY', holes: 18}]
 : arg('cases') === 'wide' ? BIOMES.flatMap(biome => ['FAIRWAY', 'S1', 'S2', 'S3', 'S4', 'S5'].flatMap(seed => [18, 9].map(holes => ({biome, seed, holes}))))
 : BIOMES.flatMap(biome => SEEDS.flatMap(seed => HOLES.map(holes => ({biome, seed, holes}))));
const ENGINES = (arg('engines') || 'chromium,firefox,webkit').split(',');

// ------------------------------------------------ what runs in every engine
// The layout reduced to the fields that place the holes; a fixed Math probe.
// Written once as source text so Node and the pages run the same code.
const SHARED = `
export function extract(r) {
 return {
  shift: [r.shift.x, r.shift.z], halfX: r.halfX, halfZ: r.halfZ,
  holes: r.placed.map((p, i) => {
   const f = r.found[i];
   return {x: p.origin.x, z: p.origin.z, rot: p.rot,
    corners: f.shape.corners.map(c => [c.at, c.turn]),
    forced: f.forced.slice(), teeBase: f.teeBase, greenBase: f.greenBase};
  }),
 };
}
export function mathProbe() {
 const out = [];
 for (let i = 0; i < 400; i++) {
  const a = (i * 0.7853981633974483 + 0.1) * (i % 7 + 1) * 1.37, b = (i % 13 - 6) * 0.913 + 0.05 * i;
  out.push(Math.sin(a), Math.cos(a), Math.exp(b * 0.37), Math.pow(Math.abs(b) + 0.5, 1.7 + (i % 5) * 0.31),
   Math.atan2(b, a - 200), Math.hypot(a, b), Math.log(a + 1), Math.tan(a * 0.01), Math.sqrt(a));
 }
 return out;
}
`;
const sharedUrl = 'data:text/javascript,' + encodeURIComponent(SHARED);
const {extract, mathProbe} = await import(sharedUrl);

const slash = p => p.split(path.sep).join('/');
const ENTRY = `
import {layoutHoles} from ${JSON.stringify(slash(path.join(ROOT, 'src/hole-finder.js')))};
import {biomeOf} from ${JSON.stringify(slash(path.join(ROOT, 'src/biomes.js')))};
${SHARED.replaceAll('export function', 'function')}
globalThis.__layoutCase = ({biome, seed, holes}) => {
 const t = performance.now();
 const r = layoutHoles(biomeOf(biome), {seed, biome, holes});
 return {json: JSON.stringify(extract(r)), ms: performance.now() - t};
};
globalThis.__mathProbe = () => JSON.stringify(mathProbe());
`;

async function bundle() {
 const b = await rolldown({
  input: 'layout-engines-entry',
  cwd: ROOT,
  logLevel: 'silent',
  plugins: [{
   name: 'entry',
   resolveId: id => id === 'layout-engines-entry' ? '\0layout-engines-entry' : null,
   load: id => id === '\0layout-engines-entry' ? ENTRY : null,
  }],
 });
 const {output} = await b.generate({format: 'iife', codeSplitting: false, minify: false});
 await b.close();
 const chunks = output.filter(o => o.type === 'chunk');
 if (chunks.length !== 1) throw new Error(`expected one chunk, got ${chunks.length}`);
 return chunks[0].code;
}

// ------------------------------------------------ digests
const finite = (v, where) => { if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`non-finite ${v} at ${where}`); return v; };
function checkFinite(o, where = '') {
 if (Array.isArray(o)) o.forEach((v, i) => checkFinite(v, `${where}[${i}]`));
 else if (o && typeof o === 'object') for (const k of Object.keys(o)) checkFinite(o[k], `${where}.${k}`);
 else finite(o, where);
}
const round = o => Array.isArray(o) ? o.map(round)
 : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, round(v)]))
 : typeof o === 'number' ? (Math.round(o * 1000) / 1000 || 0) : o;
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 12);
function digests(json) {
 // JSON.stringify of a number is the shortest round-trip form in every
 // engine; a non-finite value would have become null, so it is checked on
 // the parsed side too (null where a number belongs fails below).
 const v = JSON.parse(json);
 checkFinite(v);
 for (const h of v.holes) for (const k of ['x', 'z', 'rot', 'teeBase', 'greenBase']) if (typeof h[k] !== 'number') throw new Error(`hole field ${k} is ${h[k]}`);
 return {value: v, exact: hash(json), rounded: hash(JSON.stringify(round(v)))};
}

// ------------------------------------------------ run
const key = c => `${c.biome} ${c.seed} ${c.holes}`;
const results = new Map(CASES.map(c => [key(c), {}]));
const probes = {};
const notRun = {};
const times = {};
const t0 = performance.now();

{
 const tE = performance.now();
 for (const c of CASES) {
  const t = performance.now();
  const json = JSON.stringify(extract(layoutHoles(biomeOf(c.biome), {seed: c.seed, biome: c.biome, holes: c.holes})));
  results.get(key(c)).node = {...digests(json), ms: performance.now() - t};
 }
 probes.node = JSON.stringify(mathProbe());
 times.node = performance.now() - tE;
 console.log(`node: ${CASES.length} cases in ${(times.node / 1000).toFixed(1)} s`);
}

let code;
for (let attempt = 1; ; attempt++) {
 try { code = await bundle(); break; }
 catch (e) {
  if (attempt >= 3) throw e;
  console.log(`bundle failed (${e.message.split('\n')[0]}); another builder may be mid-edit: retrying in 60 s`);
  await new Promise(r => setTimeout(r, 60000));
 }
}
console.log(`bundle: ${(code.length / 1024).toFixed(0)} KB`);

const pw = await import('playwright');
for (const name of ENGINES) {
 const tE = performance.now();
 let browser;
 try {
  browser = await pw[name].launch({headless: true});
 } catch (e) {
  notRun[name] = e.message.split('\n').slice(0, 3).join(' | ');
  console.log(`${name}: could not launch: ${notRun[name]}`);
  continue;
 }
 try {
  const page = await browser.newPage();
  await page.route('**/*', r => r.abort()); // no network at all
  await page.setContent('<!doctype html><title>layout-engines</title>');
  await page.addScriptTag({content: code});
  const ver = browser.version();
  for (const c of CASES) {
   const out = await page.evaluate(arg => globalThis.__layoutCase(arg), c);
   results.get(key(c))[name] = {...digests(out.json), ms: out.ms};
  }
  probes[name] = await page.evaluate(() => globalThis.__mathProbe());
  times[name] = performance.now() - tE;
  console.log(`${name} ${ver}: ${CASES.length} cases in ${(times[name] / 1000).toFixed(1)} s`);
 } catch (e) {
  notRun[name] = `failed while running: ${e.message.split('\n')[0]}`;
  console.log(`${name}: ${notRun[name]}`);
 } finally {
  await browser.close();
 }
}

// ------------------------------------------------ report
const ran = ['node', ...ENGINES.filter(n => !notRun[n] && results.get(key(CASES[0]))[n])];
const pad = (s, n) => String(s).padEnd(n);
console.log('\n' + pad('case', 22) + ran.map(n => pad(n, 22)).join('') + 'exact');
let bad = Object.keys(notRun).length > 0;
const diffs = [];
for (const c of CASES) {
 const r = results.get(key(c)), base = r.node;
 let exactAll = true;
 const cells = ran.map(n => {
  const d = r[n];
  if (!d) { bad = true; return pad('NOT RUN', 22); }
  if (d.exact !== base.exact) exactAll = false;
  if (n === 'node') return pad(d.rounded, 22);
  if (d.rounded !== base.rounded) { bad = true; diffs.push({c, n}); return pad(`${d.rounded} DIFFERENT`, 22); }
  return pad(`same`, 22);
 });
 console.log(pad(key(c), 22) + cells.join('') + (exactAll ? 'all same' : 'DIFFER'));
}
for (const n of Object.keys(notRun)) console.log(`${n}: NOT RUN: ${notRun[n]}`);

for (const {c, n} of diffs) {
 const a = results.get(key(c)).node.value, b = results.get(key(c))[n].value;
 const i = a.holes.findIndex((h, k) => JSON.stringify(round(h)) !== JSON.stringify(round(b.holes[k])));
 console.log(`\n${key(c)}: ${n} differs from node ` + (i >= 0 ? `first at hole ${i + 1}` : 'in shift/halfX/halfZ only'));
 if (i >= 0) { console.log('  node', JSON.stringify(a.holes[i])); console.log(`  ${n}`, JSON.stringify(b.holes[i])); }
 else { console.log('  node', JSON.stringify({shift: a.shift, halfX: a.halfX, halfZ: a.halfZ})); console.log(`  ${n}`, JSON.stringify({shift: b.shift, halfX: b.halfX, halfZ: b.halfZ})); }
}

// The Math probe: how many of its values differ from Node's, per engine.
const nodeProbe = JSON.parse(probes.node);
for (const n of ran.filter(n => n !== 'node')) {
 const p = JSON.parse(probes[n]);
 const off = p.reduce((s, v, i) => s + (v !== nodeProbe[i] ? 1 : 0), 0);
 console.log(`math probe, ${n}: ${off} of ${p.length} values differ from node in the last bits`);
}
console.log(`\nwhole run ${((performance.now() - t0) / 1000).toFixed(1)} s`);
process.exit(bad ? 1 : 0);
