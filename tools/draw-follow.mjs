// HOW WELL A COURSE FOLLOWS A LAYOUT DRAWING (piece 6, part 6, step 2).
//
//   node tools/draw-follow.mjs                    the whole set: 4 drawings x 4 landscapes x 2 seeds x 9 and 18 holes
//   node tools/draw-follow.mjs --quick            9 holes, one seed (for tuning)
//   node tools/draw-follow.mjs --w 1.5 --ends .25 the finder's W_DRAW and DRAW_ENDS for this run
//   node tools/draw-follow.mjs --json out.json
//
// For each case the course is laid twice on the same seed, with the drawing
// and without it, and both are measured against the drawing's shares the same
// way (hole-finder.js `followOf`, the finder's own geometry): the mean
// distance of each hole's midpoint from its share's midpoint, as a fraction of
// the box's half-size; whether the holes run along the line in order (the
// Spearman rank correlation of hole number against where each midpoint lies
// along the line, 1 = in order); the tee-to-green walk (metres, the whole
// course); and the holes laid by a fallback rung. The PLACED target: the drawn
// mean at most half the undrawn over the set (docs/RESEARCH.md, *The layout
// drawing*).
import fs from 'node:fs';
import {biomeOf} from '../src/biomes.js';
import {layoutHoles, followOf, FIND} from '../src/hole-finder.js';
import {encodeDrawing, parseDrawing} from '../src/layout-drawing.js';

const argv = process.argv.slice(2);
const opt = (name, d) => { const i = argv.indexOf(name); return i < 0 ? d : argv[i + 1]; };
if (opt('--w', null) !== null) FIND.W_DRAW = Number(opt('--w'));
if (opt('--ends', null) !== null) FIND.DRAW_ENDS = Number(opt('--ends'));
const quick = argv.includes('--quick'), json = opt('--json', null);

// The four drawings, in 0..1 of the box (y down the screen).
const loop = [];
for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2; loop.push({x: .5 - .32 * Math.sin(a), y: .5 + .32 * Math.cos(a)}); }
const DRAWINGS = {
 loop: encodeDrawing({mode: 'c', lines: [loop]}),
 S: encodeDrawing({mode: 'c', lines: [[{x: .15, y: .15}, {x: .85, y: .15}, {x: .85, y: .5}, {x: .15, y: .5}, {x: .15, y: .85}, {x: .85, y: .85}]]}),
 outBack: encodeDrawing({mode: 'c', lines: [[{x: .12, y: .38}, {x: .88, y: .38}, {x: .88, y: .62}, {x: .12, y: .62}]]}),
 L: encodeDrawing({mode: 'c', lines: [[{x: .18, y: .12}, {x: .18, y: .85}, {x: .88, y: .85}]]}),
};
const LANDS = ['seaside', 'mountains', 'dmountain', 'parkland'];
const SEEDS = quick ? ['FAIRWAY'] : ['FAIRWAY', 'S2'];
const HOLES = quick ? [9] : [9, 18];

// Where a point (world) lies along the drawn line, 0..1 by length.
const along = (line, box, p) => {
 // The drawing's x runs from the box's x1 (left of the screen) to x0 (hole-finder.js drawTargets).
 const u = (box.x1 - p.x) / (box.x1 - box.x0), v = (box.z1 - p.z) / (box.z1 - box.z0);
 let best = Infinity, at = 0, run = 0, total = 0;
 for (let k = 1; k < line.length; k++) total += Math.hypot(line[k].x - line[k - 1].x, line[k].y - line[k - 1].y);
 for (let k = 1; k < line.length; k++) {
  const a = line[k - 1], b = line[k], dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy, l = Math.sqrt(l2);
  const t = l2 ? Math.max(0, Math.min(1, ((u - a.x) * dx + (v - a.y) * dy) / l2)) : 0;
  const d = Math.hypot(u - (a.x + t * dx), v - (a.y + t * dy));
  if (d < best) { best = d; at = (run + t * l) / total; }
  run += l;
 }
 return at;
};
const ranks = a => { const o = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = new Array(a.length); o.forEach(([, i], k) => { r[i] = k; }); return r; };
const spearman = a => { const n = a.length, r = ranks(a); let d2 = 0; for (let i = 0; i < n; i++) d2 += (r[i] - i) ** 2; return 1 - 6 * d2 / (n * (n * n - 1)); };

const measure = (out, drawing) => {
 const f = followOf(out, drawing), line = parseDrawing(drawing).lines[0];
 const ms = f.miss.filter(m => m !== null);
 return {
  frac: ms.reduce((a, b) => a + b, 0) / ms.length / f.half,
  order: spearman(f.mids.map(m => along(line, f.box, m))),
  walk: out.placed.reduce((a, p) => a + p.walk, 0),
  rungs: out.found.filter(x => x.forced.length).length,
  failed: false,
 };
};

const undrawn = new Map(), rows = [];
const t0 = performance.now();
let tDrawn = 0, tPlain = 0;
for (const land of LANDS) for (const seed of SEEDS) for (const holes of HOLES) {
 const key = `${land}|${seed}|${holes}`, bio = biomeOf(land);
 if (!undrawn.has(key)) { const t = performance.now(); undrawn.set(key, layoutHoles(bio, {seed, biome: land, holes})); tPlain += performance.now() - t; }
 const plain = undrawn.get(key);
 for (const [name, drawing] of Object.entries(DRAWINGS)) {
  let drawn = null, t = performance.now();
  try { drawn = layoutHoles(bio, {seed, biome: land, holes, layoutDrawing: drawing}); } catch (e) { console.log(`${key} ${name}: FAILED ${e.message}`); rows.push({key, name, failed: true}); continue; }
  tDrawn += performance.now() - t;
  const a = measure(drawn, drawing), b = measure(plain, drawing);
  rows.push({key, name, drawn: a, plain: b, follow: drawn.drawFollow});
  console.log(`${land.padEnd(9)} ${seed.padEnd(7)} ${String(holes).padStart(2)}h ${name.padEnd(7)} mean ${a.frac.toFixed(3)} vs ${b.frac.toFixed(3)} (x${(a.frac / b.frac).toFixed(2)})  order ${a.order.toFixed(2)} vs ${b.order.toFixed(2)}  walk ${a.walk.toFixed(0)} vs ${b.walk.toFixed(0)} m  rungs ${a.rungs} vs ${b.rungs}  strayed ${drawn.drawFollow?.strayed.join(',') || '-'}`);
 }
}
const ok = rows.filter(r => !r.failed), sum = k => f => ok.reduce((a, r) => a + f(r[k]), 0);
const mD = sum('drawn')(r => r.frac) / ok.length, mP = sum('plain')(r => r.frac) / ok.length;
const worst = ok.reduce((w, r) => !w || r.drawn.frac / r.plain.frac > w.drawn.frac / w.plain.frac ? r : w, null);
console.log(`\nTOTAL ${ok.length} cases (${rows.length - ok.length} failed; W_DRAW ${FIND.W_DRAW}, DRAW_ENDS ${FIND.DRAW_ENDS})`);
console.log(`  mean miss / half-box: drawn ${mD.toFixed(3)}, undrawn ${mP.toFixed(3)}  ratio ${(mD / mP).toFixed(2)}  (target <= 0.50)`);
console.log(`  order (rank corr.):   drawn ${(sum('drawn')(r => r.order) / ok.length).toFixed(2)}, undrawn ${(sum('plain')(r => r.order) / ok.length).toFixed(2)}`);
console.log(`  walk (m, total):      drawn ${sum('drawn')(r => r.walk).toFixed(0)}, undrawn ${sum('plain')(r => r.walk).toFixed(0)}`);
console.log(`  holes by a rung:      drawn ${sum('drawn')(r => r.rungs)}, undrawn ${sum('plain')(r => r.rungs)}`);
console.log(`  worst case: ${worst.key} ${worst.name}, drawn ${worst.drawn.frac.toFixed(3)} vs ${worst.plain.frac.toFixed(3)}`);
console.log(`  time: drawn ${(tDrawn / 1000).toFixed(1)} s over ${ok.length} layouts, undrawn ${(tPlain / 1000).toFixed(1)} s over ${undrawn.size}; whole run ${((performance.now() - t0) / 1000).toFixed(0)} s`);
if (json) fs.writeFileSync(json, JSON.stringify({W_DRAW: FIND.W_DRAW, DRAW_ENDS: FIND.DRAW_ENDS, rows}, null, 1));
