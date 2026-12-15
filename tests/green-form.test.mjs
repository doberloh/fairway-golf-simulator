// A GREEN'S FORM (src/green-form.js; piece 6, part 4, step 3a; generator 144):
// every generated green turned to its approach, deep or wide by the shot in,
// sized by it with the course's mean area kept, of a kind, and with no sharp
// edge. The outline itself is outline.js's; nothing here recomputes it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {layoutCourse, greenDistance, greenRadius, greenPoint, greenRefineReach} from '../src/course.js';
import {greenBend, greenArea, greenOutlineDistance, greenOutlinePoint, greenEdge, greenHalfAcross} from '../src/outline.js';
import {GREEN_FORM, GREEN_KINDS, greenAreaFactors, approachYards, approachTurn, greenKindOf, greenBendFloor} from '../src/green-form.js';
import {planCourse, holeLine, rng} from '../src/course-plan.js';
import {BIOME_KEYS, DEFAULT_COURSE} from '../src/settings-schema.js';

// The bend floor is the green's own (a share of its mean radius, with a small
// minimum), read from green-form.js, never restated here.
const floorOf = h => greenBendFloor(greenArea(h), h.settings?.greenScale ?? 100);
const layout = s => layoutCourse({holes: 18, ...s});

// THE COLLAR. Measured on a green's own outline: the collar's real width along
// the outline's normal, out to where the distance reads the fringe (2 m), its
// widest over its narrowest. Step 3a's distance divided across by the aspect
// and never scaled back (25% at aspect 1.25, the old cap); since step 3b a
// green with a kind is measured in metres (outline.js greenFormDistance) and
// the collar is one width all round to within 5%, on every kind.
function collarSpreadOf(g, fringe = 2, n = 360) {
 const c = g.green ?? {x: 0, z: 0};
 let lo = Infinity, hi = 0;
 for (let i = 0; i < n; i++) {
  const a = i * 2 * Math.PI / n, p = greenOutlinePoint(g, a, greenEdge(g, a));
  const q = greenOutlinePoint(g, a + 1e-4, greenEdge(g, a + 1e-4));
  let nx = q.z - p.z, nz = -(q.x - p.x); const l = Math.hypot(nx, nz); nx /= l; nz /= l;
  if (nx * (p.x - c.x) + nz * (p.z - c.z) < 0) { nx = -nx; nz = -nz; }
  let a0 = 0, a1 = fringe * 3;
  for (let k = 0; k < 40; k++) { const m = (a0 + a1) / 2; if (greenOutlineDistance(g, p.x + nx * m, p.z + nz * m) < fringe) a0 = m; else a1 = m; }
  lo = Math.min(lo, a0); hi = Math.max(hi, a0);
 }
 return hi / lo;
}
const collarSpread = (aspect, waves = [0, 0, 0], kind, size = 13) => collarSpreadOf({green: {x: 0, z: 0}, greenSize: size, greenAspect: aspect, greenWave2: waves[0], greenWave3: waves[1], greenWave5: waves[2], phase: .7, greenKind: kind});

test('the collar by aspect: step 3a\'s measure against step 3b\'s metres, to the cap', t => {
 const rows = [1, 1.1, 1.17, 1.25, 1.33, 1.5, 1.7, 2].map(a => [a, collarSpread(a), collarSpread(a, undefined, 'oval'), collarSpread(1 / a, undefined, 'oval')]);
 t.diagnostic('aspect: collar widest/narrowest (no kind | a kind, long across | a kind, long down the line)');
 for (const [a, old, wide, deep] of rows) t.diagnostic(`${a.toFixed(2)}: ${old.toFixed(3)} | ${wide.toFixed(3)} | ${deep.toFixed(3)}`);
 t.diagnostic(`1.25 with waves .05/.08/.05: ${collarSpread(1.25, [.05, .08, .05]).toFixed(3)} | ${collarSpread(1.25, [.05, .08, .05], 'oval').toFixed(3)}`);
 assert.ok(collarSpread(GREEN_FORM.aspectCap, undefined, 'oval') <= 1.05);
 assert.ok(collarSpread(1 / GREEN_FORM.aspectCap, undefined, 'oval') <= 1.05);
});

test('the bend is the edge\'s own: a circle is its radius, an ellipse its ends', () => {
 const c = greenBend({greenSize: 12, greenAspect: 1, greenWave2: 0, greenWave3: 0, greenWave5: 0, phase: 0});
 assert.ok(Math.abs(c.outward - 12) < 1e-6 && c.inward === Infinity);
 const e = greenBend({greenSize: 10, greenAspect: 1.25, greenWave2: 0, greenWave3: 0, greenWave5: 0, phase: 0});
 assert.ok(Math.abs(e.tightest - 10 * 10 / 12.5) < 1e-3, `ellipse ${e.tightest}`);
 // The area is exact: against a 4096-point polygon of the outline.
 const g = {green: {x: 0, z: 0}, greenSize: 13, greenAspect: .85, greenWave2: .1, greenWave3: .06, greenWave5: .03, phase: 1.1, greenTurn: .4};
 let A = 0; const n = 4096, pts = Array.from({length: n}, (_, i) => greenOutlinePoint(g, i * 2 * Math.PI / n, greenEdge(g, i * 2 * Math.PI / n)));
 for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; A += p.x * q.z - q.x * p.z; }
 assert.ok(Math.abs(Math.abs(A) / 2 - greenArea(g)) < 1e-3 * greenArea(g));
 // Step 3b: a bent green with a bay and a fourth wave (a bend is a shear: no area).
 for (const extra of [{greenArc: .03, greenBayDepth: .12, greenBayAngle: 1.2, greenWave4: -.05}, {greenWave4: -.06}, {greenArc: -.05}]) {
  const k = {...g, greenKind: 'kidney', ...extra};
  let B = 0; const q = Array.from({length: n}, (_, i) => greenOutlinePoint(k, i * 2 * Math.PI / n, greenEdge(k, i * 2 * Math.PI / n)));
  for (let i = 0; i < n; i++) { const p = q[i], r = q[(i + 1) % n]; B += p.x * r.z - r.x * p.z; }
  assert.ok(Math.abs(Math.abs(B) / 2 - greenArea(k)) < 1e-3 * greenArea(k), JSON.stringify(extra));
  // Its bend from its derivatives against a fine polygon's three-point circles.
  let tight = Infinity; for (let i = 0; i < n; i++) { const a = q[(i + n - 1) % n], b = q[i], c = q[(i + 1) % n]; const ab = Math.hypot(b.x - a.x, b.z - a.z), bc = Math.hypot(c.x - b.x, c.z - b.z), ca = Math.hypot(a.x - c.x, a.z - c.z), cr = Math.abs((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)); if (cr > 1e-12) tight = Math.min(tight, ab * bc * ca / (2 * cr)); }
  assert.ok(Math.abs(tight - greenBend(k).tightest) < .02 * tight, `${JSON.stringify(extra)}: bend ${greenBend(k).tightest} against ${tight}`);
 }
});

test('the half-width across the hole is the turned frame\'s, and size times aspect unturned', () => {
 // Against the frame's own points (no waves), sampled finely.
 for (const [A, t] of [[1.25, 0], [.8, .5], [1.2, -.4], [.8, Math.PI / 2], [1.1, .52]]) {
  const g = {green: {x: 0, z: 0}, greenSize: 12, greenAspect: A, greenWave2: 0, greenWave3: 0, greenWave5: 0, phase: 0, greenTurn: t || undefined};
  let most = 0; for (let i = 0; i < 20000; i++) most = Math.max(most, Math.abs(greenOutlinePoint(g, i * 2 * Math.PI / 20000, 12).x));
  assert.ok(Math.abs(greenHalfAcross(g) - most) < 1e-3, `aspect ${A} turn ${t}: ${greenHalfAcross(g)} against ${most}`);
 }
 assert.equal(greenHalfAcross({greenSize: 13.7, greenAspect: 1.17}), 13.7 * 1.17);
 assert.equal(greenHalfAcross({greenSize: 13.7, greenAspect: 1.17, greenTurn: 0}), 13.7 * 1.17);
});

test('the area factors keep the course mean, and the approach reads the card', () => {
 for (const holes of [9, 18]) {
  const f = greenAreaFactors(planCourse({...DEFAULT_COURSE, holes, seed: 'FORM'}).holes);
  assert.ok(Math.abs(f.reduce((a, v) => a + v, 0) / f.length - 1) < 1e-12);
 }
 assert.equal(approachYards(3, 170), 170);
 assert.equal(approachYards(4, 400), 165);
 assert.equal(approachYards(5, 520), 70);
 assert.equal(approachYards(4, 260), GREEN_FORM.shortest);
 // A straight hole's green faces straight down it.
 assert.ok(approachTurn(4, 380, () => 0) === 0);
 // At Green shape 0 every green is an oval.
 for (let u = 0; u < 1; u += .01) assert.equal(greenKindOf(u, {par: 3, approach: 100, slider: 0}), 'oval');
});

test('every generated green: a kind, turned to its approach, the aspect capped, no bend under its floor, star-shaped', t => {
 const kinds = {}, offs = {}, collar = {}; let n = 0, worst = Infinity;
 for (const biome of BIOME_KEYS) {
  const {holes} = layout({biome, seed: 'FORM-' + biome});
  for (const h of holes) {
   n++;
   assert.ok(GREEN_KINDS.includes(h.greenKind), `${biome} ${h.hole}: kind ${h.greenKind}`);
   // Step 3b: the collar one width all round, to within 5%, on every kind.
   const spread = collarSpreadOf(h, 2, 120);
   collar[h.greenKind] = Math.max(collar[h.greenKind] ?? 0, spread);
   assert.ok(spread <= 1.05, `${biome} hole ${h.hole + 1} (${h.greenKind}): collar widest over narrowest ${spread.toFixed(3)}`);
   assert.ok(greenDistance(h, h.green.x, h.green.z) < 0, `${biome} hole ${h.hole + 1}: the centre on the green`);
   kinds[h.greenKind] = (kinds[h.greenKind] ?? 0) + 1;
   assert.ok(Number.isFinite(h.greenTurn), `${biome} ${h.hole}: turn`);
   assert.ok(h.greenAspect <= GREEN_FORM.aspectCap + 1e-9 && h.greenAspect >= 1 / GREEN_FORM.aspectCap - 1e-9, `${biome} ${h.hole}: aspect ${h.greenAspect}`);
   const b = greenBend(h);
   worst = Math.min(worst, b.tightest);
   const floor = floorOf(h);
   assert.ok(floor >= GREEN_FORM.bendMin - 1e-9 && b.tightest >= floor, `${biome} hole ${h.hole + 1} (${h.greenKind}): bend ${b.tightest.toFixed(2)} m against ${floor.toFixed(2)} m`);
   // Star-shaped from its centre: along every ray, the distance crosses zero once.
   for (let i = 0; i < 90; i++) {
    const a = i * Math.PI / 45, ux = Math.cos(a), uz = Math.sin(a), c = h.green;
    let crossings = 0, prev = greenDistance(h, c.x, c.z);
    for (let r = .25; r < 60; r += .25) { const d = greenDistance(h, c.x + ux * r, c.z + uz * r); if ((d < 0) !== (prev < 0)) crossings++; prev = d; }
    assert.equal(crossings, 1, `${biome} hole ${h.hole + 1}: ray ${i} crosses ${crossings} times`);
   }
   // The long axis: down the line on a deep green, across on a wide one.
   const deep = approachYards(h.par, h.yards ?? planCourse(h.settings).holes[h.hole].yards) > GREEN_FORM.deep;
   if (deep) kinds.deep = (kinds.deep ?? 0) + 1;
   const k = h.greenKind; offs[k] ??= {n: 0, waves: 0, waist: 0, aspect: 0};
   offs[k].n++; offs[k].waves += Math.abs(h.greenWave2) + Math.abs(h.greenWave3) + Math.abs(h.greenWave5);
   offs[k].aspect += Math.max(h.greenAspect, 1 / h.greenAspect); if (Number.isFinite(b.inward)) offs[k].waist++;
   if (h.greenKind === 'oval') assert.ok(deep ? h.greenAspect <= 1 : h.greenAspect >= 1, `${biome} ${h.hole}: ${deep ? 'deep' : 'wide'} green with aspect ${h.greenAspect}`);
  }
 }
 t.diagnostic(`${n} greens: ${JSON.stringify(kinds)}, tightest bend ${worst.toFixed(2)} m`);
 for (const [k, v] of Object.entries(offs)) t.diagnostic(`${k}: ${v.n}, mean wave total ${(v.waves / v.n).toFixed(3)}, mean elongation ${(v.aspect / v.n).toFixed(3)}, with an inward bend ${v.waist}`);
 t.diagnostic(`collar widest over narrowest, worst by kind: ${JSON.stringify(Object.fromEntries(Object.entries(collar).map(([k, v]) => [k, +v.toFixed(3)])))}`);
 for (const k of GREEN_KINDS) assert.ok(kinds[k] > 0, `no ${k}`);
});

test('at Green shape 0 every green is an oval, turned; higher, more kinds', () => {
 const count = slider => {
  let other = 0, all = 0;
  for (const biome of ['parkland', 'seaside', 'dresort']) for (const h of layout({biome, seed: 'SLIDER', greenShape: slider}).holes) { all++; if (h.greenKind !== 'oval') other++; assert.ok(h.greenTurn !== undefined); }
  return other / all;
 };
 const [a, b, c] = [0, 30, 100].map(count);
 assert.equal(a, 0);
 assert.ok(b > 0 && c > b, `kinds ${a} ${b} ${c}`);
});

test('the refined ground holds a long green: its reach, never under the old disc', () => {
 for (const greenScale of [100, 160]) {
  const {holes} = layout({biome: 'parkland', seed: 'REFINE', greenScale, greenShape: 100});
  for (const h of holes) {
   const R = greenRefineReach(h);
   assert.ok(R >= 38);
   for (let i = 0; i < 256; i++) {
    const a = i * Math.PI / 128, p = greenPoint(h, a, greenRadius(h, a) + h.settings.fringe);
    assert.ok(Math.hypot(p.x - h.green.x, p.z - h.green.z) < R - 8, `hole ${h.hole + 1} at ${greenScale}%: collar point ${Math.hypot(p.x - h.green.x, p.z - h.green.z).toFixed(1)} m of ${R.toFixed(1)}`);
   }
  }
 }
});

test('the bend before step 3a, for the record (the skeleton\'s own green)', t => {
 // holeLine is unchanged, so its green is the one generator 143 drew (bar a
 // par 3 grown to a bigger green): what the fit started from.
 // Read as bend over the green's mean radius, the floor's own measure.
 const all = [];
 for (const biome of BIOME_KEYS) {
  const s = {...DEFAULT_COURSE, holes: 18, courseYards: 6480, biome, seed: 'FORM-' + biome};
  for (const [i, p] of planCourse(s).holes.entries()) { const g = holeLine(s, p, rng(s.seed + ':' + i)); all.push(greenBend(g).tightest / Math.sqrt(greenArea(g) / Math.PI)); }
 }
 all.sort((a, b) => a - b);
 t.diagnostic(`before: bend over mean radius least ${all[0].toFixed(3)}, 10th percentile ${all[Math.floor(all.length / 10)].toFixed(3)}, median ${all[all.length >> 1].toFixed(3)}, under ${GREEN_FORM.bendRel} ${all.filter(v => v < GREEN_FORM.bendRel).length} of ${all.length}`);
});

test('the floor: at Green shape 0 no green is eased; a plain frame clears it to aspect 2.5', () => {
 // At 0 every green is the oval generator 143 drew, turned: none sits at its floor.
 for (const biome of ['parkland', 'seaside', 'dresort', 'mountains']) for (const h of layout({biome, seed: 'FLOOR', greenShape: 0}).holes)
  assert.ok(greenBend(h).tightest > floorOf(h) * 1.005, `${biome} hole ${h.hole + 1}: eased at Green shape 0`);
 // A wave-free ellipse of mean radius R bends at least R*aspect^-1.5: over the
 // floor at every aspect up to 2.5 (step 3b's ribbon), at a small green (10.5 m).
 for (const A of [1.25, 2, 2.5]) {
  const g = {greenSize: 10.5 / Math.sqrt(A), greenAspect: A, greenWave2: 0, greenWave3: 0, greenWave5: 0, phase: 0};
  assert.ok(greenBend(g).tightest >= greenBendFloor(greenArea(g)), `aspect ${A}`);
 }
 // The minimum scales with Green size, so the slider stays a pure multiplier.
 assert.equal(greenBendFloor(1, 60), GREEN_FORM.bendMin * .6);
});
