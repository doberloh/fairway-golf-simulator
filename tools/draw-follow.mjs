// HOW WELL A COURSE FOLLOWS A LAYOUT DRAWING (piece 6, part 6, step 2).
//
//   node tools/draw-follow.mjs                    the whole set: 4 drawings x 4 landscapes x 2 seeds x 9 and 18 holes
//   node tools/draw-follow.mjs --quick            9 holes, one seed (for tuning)
//   node tools/draw-follow.mjs --w 1.5 --ends .25 the finder's W_DRAW and DRAW_ENDS for this run
//   node tools/draw-follow.mjs --json out.json
//   node tools/draw-follow.mjs --mode h           a line per hole (part 6, step 4): 4 per-hole
//                                                 drawings (a fan, loops of nine, a zigzag, a
//                                                 half-drawn zigzag) x the same landscapes,
//                                                 seeds and hole counts; --W_HEAD, --W_SHAPE,
//                                                 --DRAW_TEE_R, --DRAW_WALK_CAP set the finder's
//                                                 numbers for the run (runH, at the end)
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
import {layoutHoles, followOf, bendOf, FIND} from '../src/hole-finder.js';
import {encodeDrawing, parseDrawing} from '../src/layout-drawing.js';

const argv = process.argv.slice(2);
const opt = (name, d) => { const i = argv.indexOf(name); return i < 0 ? d : argv[i + 1]; };
if (opt('--w', null) !== null) FIND.W_DRAW = Number(opt('--w'));
if (opt('--ends', null) !== null) FIND.DRAW_ENDS = Number(opt('--ends'));
const quick = argv.includes('--quick'), json = opt('--json', null), modeH = opt('--mode', 'c') === 'h';
for (const k of ['W_HEAD', 'W_SHAPE', 'DRAW_TEE_R', 'DRAW_WALK_CAP']) if (opt('--' + k, null) !== null) FIND[k] = Number(opt('--' + k));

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

if (modeH) { await runH(); process.exit(0); }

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

// ---------------------------------------------------------------- a line per hole (--mode h)
// Part 6, step 4. Four per-hole drawings made from simple rules for n holes,
// in 0..1 of the box (y down the screen); `bendAt(k)` puts a third point off
// the middle of hole k's line, a share of its chord to one side (+: to the
// right of the stroke as drawn), or none.
// (Function declarations: runH is called above, before a `const` here exists.)
function bent(a, b, f) {
 if (!f) return [a, b];
 const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
 return [a, {x: mx - dy * f, y: my + dx * f}, b];
}
function clampP(p) { return {x: Math.min(.97, Math.max(.03, p.x)), y: Math.min(.97, Math.max(.03, p.y))}; }
function bendAt(k) { return [0, .25, 0, -.25, .15, -.15][k % 6]; }
// Each line about a hole long on the box (`hl`: .4 of the box on a nine, .3
// on an 18, about the planned holes), and each start near the last end, as a
// player draws a layout. (A first set, strokes .65 to .76 of the box, left
// every start hundreds of metres from the last green once scaled to the
// hole: a test of the walk's cap, not of following.)
function drawingsH(n) {
 const fan = [], loops = [], zig = [], half = [], hl = n > 9 ? .3 : .4;
 // The zigzag: rows across the box, a snake, each hole a diagonal up or down.
 const perRow = n > 9 ? 3 : 2, rows = Math.ceil(n / perRow), dy = .84 / Math.max(1, rows - 1 || 1);
 for (let k = 0; k < n; k++) {
  // A fan from the top-left corner, a nine to a ring: out along one ray, back along the next.
  const nine = Math.floor(k / 9), j = k % 9, out = j % 2 === 0, ra = .06 + nine * .42, rb = ra + hl;
  const a0 = (j + .5) / 9 * Math.PI / 2, a1 = out ? a0 : (j + 1) / 9 * Math.PI / 2;
  const pr = (r, a) => clampP({x: .04 + r * Math.cos(a), y: .04 + r * Math.sin(a)});
  fan.push(bent(pr(out ? ra : rb, a0), pr(out ? rb : ra, a1), bendAt(k)));
  // Two loops of nine (one for a nine): chords round a circle, left nine then right.
  const c = n > 9 ? {x: nine ? .74 : .26, y: .5} : {x: .5, y: .5}, R = n > 9 ? .24 : .4;
  const p = t => ({x: c.x + R * Math.sin(t / 9 * 2 * Math.PI), y: c.y - R * Math.cos(t / 9 * 2 * Math.PI)});
  loops.push(bent(p(j), p(j + 1), bendAt(k + 1)));
  // The zigzag.
  const row = Math.floor(k / perRow), col = k % perRow, right = row % 2 === 0, w = (perRow * hl) / perRow;
  const xa = right ? .5 - perRow * hl / 2 + col * w : .5 + perRow * hl / 2 - col * w, xb = right ? xa + w : xa - w;
  const y = .08 + row * dy, up = (k % 2 ? -1 : 1) * .04;
  const zz = bent(clampP({x: xa, y: y - up}), clampP({x: xb, y: y + up}), bendAt(k + 2));
  zig.push(zz);
  half.push(k % 2 === 0 ? zz : []);
 }
 return {fan: encodeDrawing({mode: 'h', lines: fan}), loops: encodeDrawing({mode: 'h', lines: loops}), zigzag: encodeDrawing({mode: 'h', lines: zig}), halfZig: encodeDrawing({mode: 'h', lines: half})};
}

// One laid course against a per-hole drawing: the tee's, midpoint's and
// green's miss from the hole's own (scaled) line over the box's half-size;
// the heading error (degrees, tee to green against the line's start to end);
// and the drawn bends: bent par 4s and 5s (|bend| over DRAW_BENT) that came
// out bent the drawn way (the laid bend of the same sign and over half
// DRAW_BENT), and straight-drawn ones that came out straight (under it).
// `far`: drawn starts past the walk's cap from the last laid green (searched
// the ordinary way), with their heading error apart (`headFar`).
function measureH(out, drawing, spread) {
 const f = followOf(out, drawing), acc = {tee: 0, mid: 0, green: 0, head: 0, n: 0, bentN: 0, bentOk: 0, strN: 0, strOk: 0, far: 0, headFar: 0};
 f.targets.forEach((t, i) => {
  if (!t) return;
  const tee = out.found[i].tee, g = out.placed[i].green;
  acc.n++;
  acc.tee += Math.hypot(tee.x - t.start.x, tee.z - t.start.z) / f.half;
  acc.mid += f.miss[i] / f.half;
  acc.green += Math.hypot(g.x - t.end.x, g.z - t.end.z) / f.half;
  const hx = g.x - tee.x, hz = g.z - tee.z;
  const he = Math.acos(Math.max(-1, Math.min(1, (hx * t.head.x + hz * t.head.z) / Math.hypot(hx, hz)))) * 180 / Math.PI;
  acc.head += he;
  const last = i ? out.placed[i - 1].green : null;
  if (last && Math.hypot(t.start.x - last.x, t.start.z - last.z) > FIND.DRAW_WALK_CAP * spread + FIND.DRAW_TEE_R) { acc.far++; acc.headFar += he; }
  if (out.plan.holes[i].par === 3) return;
  const b = bendOf(tee, f.mids[i], g);
  if (Math.abs(t.bend) > FIND.DRAW_BENT) { acc.bentN++; if (Math.sign(b) === Math.sign(t.bend) && Math.abs(b) > FIND.DRAW_BENT / 2) acc.bentOk++; }
  else { acc.strN++; if (Math.abs(b) < FIND.DRAW_BENT) acc.strOk++; }
 });
 return {...acc, walk: out.placed.reduce((a, p) => a + p.walk, 0), rungs: out.found.filter(x => x.forced.length).length};
}

async function runH() {
 const undrawnH = new Map(), rowsH = [], t0h = performance.now();
 let failed = 0;
 for (const land of LANDS) for (const seed of SEEDS) for (const holes of HOLES) {
  const key = `${land}|${seed}|${holes}`, bio = biomeOf(land);
  if (!undrawnH.has(key)) undrawnH.set(key, layoutHoles(bio, {seed, biome: land, holes}));
  const plain = undrawnH.get(key);
  for (const [name, drawing] of Object.entries(drawingsH(holes))) {
   let drawn;
   try { drawn = layoutHoles(bio, {seed, biome: land, holes, layoutDrawing: drawing}); } catch (e) { console.log(`${key} ${name}: FAILED ${e.message}`); failed++; continue; }
   const a = measureH(drawn, drawing, bio.spread || 1), b = measureH(plain, drawing, bio.spread || 1);
   rowsH.push({key, name, drawn: a, plain: b});
   const fr = (m, k) => (m[k] / m.n).toFixed(2);
   console.log(`${land.padEnd(9)} ${seed.padEnd(7)} ${String(holes).padStart(2)}h ${name.padEnd(7)} tee ${fr(a, 'tee')}/${fr(b, 'tee')} mid ${fr(a, 'mid')}/${fr(b, 'mid')} green ${fr(a, 'green')}/${fr(b, 'green')} head ${(a.head / a.n).toFixed(0)}/${(b.head / b.n).toFixed(0)} deg  bent ${a.bentOk}/${a.bentN} (${b.bentOk})  walk ${a.walk.toFixed(0)}/${b.walk.toFixed(0)}  rungs ${a.rungs}/${b.rungs}`);
  }
 }
 const tot = k => rowsH.reduce((s, r) => { for (const q of Object.keys(r[k])) s[q] = (s[q] || 0) + r[k][q]; return s; }, {});
 const D = tot('drawn'), P = tot('plain'), pr = k => `drawn ${(D[k] / D.n).toFixed(3)}, undrawn ${(P[k] / P.n).toFixed(3)}  ratio ${(D[k] / P[k]).toFixed(2)}`;
 console.log(`\nTOTAL --mode h: ${rowsH.length} cases, ${failed} failed, ${D.n} drawn holes (W_HEAD ${FIND.W_HEAD}, W_SHAPE ${FIND.W_SHAPE}, DRAW_TEE_R ${FIND.DRAW_TEE_R}, DRAW_WALK_CAP ${FIND.DRAW_WALK_CAP})`);
 console.log(`  tee miss / half-box:    ${pr('tee')}`);
 console.log(`  middle miss / half-box: ${pr('mid')}`);
 console.log(`  green miss / half-box:  ${pr('green')}`);
 console.log(`  heading error (deg):    drawn ${(D.head / D.n).toFixed(1)}, undrawn ${(P.head / P.n).toFixed(1)}`);
 console.log(`  bent the drawn way:     drawn ${D.bentOk} of ${D.bentN} (${(100 * D.bentOk / D.bentN).toFixed(0)}%), undrawn ${P.bentOk} (${(100 * P.bentOk / P.bentN).toFixed(0)}%)`);
 console.log(`  straight when drawn so: drawn ${D.strOk} of ${D.strN} (${(100 * D.strOk / D.strN).toFixed(0)}%), undrawn ${P.strOk} (${(100 * P.strOk / P.strN).toFixed(0)}%)`);
 console.log(`  starts past the cap:    ${D.far} of ${D.n} drawn holes (their heading error ${(D.headFar / Math.max(1, D.far)).toFixed(1)} deg, the rest ${((D.head - D.headFar) / Math.max(1, D.n - D.far)).toFixed(1)})`);
 for (const name of ['fan', 'loops', 'zigzag', 'halfZig']) {
  const rs = rowsH.filter(r => r.name === name), s = k => rs.reduce((a, r) => a + r.drawn[k], 0), u = k => rs.reduce((a, r) => a + r.plain[k], 0);
  console.log(`  ${name.padEnd(8)} middle ${(s('mid') / s('n')).toFixed(3)} vs ${(u('mid') / u('n')).toFixed(3)}, heading ${(s('head') / s('n')).toFixed(0)} deg, bent ${s('bentOk')}/${s('bentN')}, far ${s('far')}`);
 }
 console.log(`  walk (m, total):        drawn ${D.walk.toFixed(0)}, undrawn ${P.walk.toFixed(0)}`);
 console.log(`  holes by a rung:        drawn ${D.rungs}, undrawn ${P.rungs}`);
 console.log(`  whole run ${((performance.now() - t0h) / 1000).toFixed(0)} s`);
 if (json) fs.writeFileSync(json, JSON.stringify({mode: 'h', rows: rowsH}, null, 1));
}
