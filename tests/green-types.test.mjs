import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, greenDistance} from '../src/course.js';
import {greenContour} from '../src/course-plan.js';

// Raised greens, punchbowl greens and false fronts (GENERATOR_VERSION 33), and
// the per-green characters that replaced one recipe for every green.

const BASE = {seed: 'GREENTYPES', holes: 9, trees: 0, water: 0, bunkerCount: 0, elevation: 0, landform: 0};
// Height of the green itself against the ground a few metres beyond its collar,
// along the line back toward the tee.
const standing = (w, h) => {
 const on = h.height(h.green.x, h.green.z);
 const reach = h.greenSize ?? 17;
 let z = h.green.z - reach;
 while (greenDistance(h, h.green.x, z) < w.settings.fringe + 9) z -= .5;
 return on - h.height(h.green.x, z);
};

test('at 100% every green is raised, and stands clear of the ground around it', () => {
 const w = generateWorld({...BASE, raisedGreens: 100, sunkenGreens: 0, falseFronts: 0, greenDifficulty: 0});
 for (const h of w.holes) assert.ok(standing(w, h) > .6, `hole ${h.hole + 1} stands only ${standing(w, h).toFixed(2)} m proud`);
});

test('at 100% every green is a punchbowl, set down into the ground', () => {
 const w = generateWorld({...BASE, raisedGreens: 0, sunkenGreens: 100, falseFronts: 0, greenDifficulty: 0});
 for (const h of w.holes) assert.ok(standing(w, h) < -.4, `hole ${h.hole + 1} sits only ${standing(w, h).toFixed(2)} m down`);
});

test('at 0% no green is raised or sunk, and the putting surface is untouched either way', () => {
 const flat = generateWorld({...BASE, raisedGreens: 0, sunkenGreens: 0, falseFronts: 0, greenDifficulty: 0});
 for (const h of flat.holes) assert.ok(Math.abs(standing(flat, h)) < .05);
 // A pedestal lifts the green as one piece: level greens stay level on top.
 const raised = generateWorld({...BASE, raisedGreens: 100, sunkenGreens: 0, falseFronts: 0, greenDifficulty: 0});
 for (const h of raised.holes) {
  const c = h.height(h.green.x, h.green.z);
  for (const [dx, dz] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
   if (greenDistance(h, h.green.x + dx, h.green.z + dz) > -1) continue;
   assert.ok(Math.abs(h.height(h.green.x + dx, h.green.z + dz) - c) < .01, 'a raised level green is not level');
  }
 }
});

test('a false front falls away toward the fairway, and only at the front', t => {
 const on = generateWorld({...BASE, raisedGreens: 0, sunkenGreens: 0, falseFronts: 100, greenDifficulty: 50});
 const off = generateWorld({...BASE, raisedGreens: 0, sunkenGreens: 0, falseFronts: 0, greenDifficulty: 50});
 const atEdge = [];
 t.after(() => t.diagnostic(`the drop at the green's own front edge, by hole (not held): ${atEdge.join(' ')}`));
 for (let i = 0; i < on.holes.length; i++) {
  const h = on.holes[i], o = off.holes[i], reach = h.greenSize ?? 17;
  // The front lies on the green's own front (generator 144: every generated green
  // is turned to its approach, a short one's up to 30 degrees off it, and the
  // false front is laid in that turned frame; laying it on the approach's own
  // heading, `greenFront`, is step 3b's and the line below reads it when set;
  // course-plan.js greenContour). Read along that heading from the green's centre out to 8 m
  // past its edge: the drop never falls back, never goes negative, and comes to
  // more than 0.2 m. Until 144 one point, a fixed 92% of greenSize down the hole,
  // was held to 0.2 m, and was off the green (so skipped) on 7 of these 9 holes at
  // 143; the 2 it read passed by 0.05 and 0.03. The false front starts 74% of the
  // way to the front and falls over 3.2 to 4.8 m, so on a small green it is about
  // half done at the green's own edge: that figure is printed, not held.
  const f = h.greenFront ?? h.greenTurn ?? 0, ux = Math.sin(f), uz = -Math.cos(f), c = h.green;
  const drop = p => greenContour(o, p.x, p.z) - greenContour(h, p.x, p.z);
  let a = 0, b = 60;
  for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (greenDistance(h, c.x + ux * m, c.z + uz * m) < 0) a = m; else b = m; }
  atEdge.push(`${i + 1}:${drop({x: c.x + ux * a, z: c.z + uz * a}).toFixed(2)}`);
  let prev = 0, most = 0;
  for (let r = 0; r <= a + 8; r += .25) {
   const d = drop({x: c.x + ux * r, z: c.z + uz * r});
   assert.ok(d >= -1e-9 && d >= prev - 1e-9, `hole ${i + 1}: the drop falls back at ${r} m (${d.toFixed(3)} after ${prev.toFixed(3)})`);
   prev = d; most = Math.max(most, d);
  }
  assert.ok(most > .2, `hole ${i + 1}: the front drops only ${most.toFixed(2)} m`);
  // Laid on the heading: two points mirrored across it read the same drop.
  for (const s of [2, 4]) {
   const p = {x: c.x + ux * a - uz * s, z: c.z + uz * a + ux * s}, q = {x: c.x + ux * a + uz * s, z: c.z + uz * a - ux * s};
   assert.ok(Math.abs(drop(p) - drop(q)) < 1e-6, `hole ${i + 1}: the front is not laid on the approach (${drop(p).toFixed(3)} against ${drop(q).toFixed(3)} ${s} m either side)`);
  }
  // The back of the green is not touched.
  const back = {x: c.x - ux * reach * .5, z: c.z - uz * reach * .5};
  assert.ok(Math.abs(greenContour(o, back.x, back.z) - greenContour(h, back.x, back.z)) < 1e-9);
 }
});

test('greens have characters of their own, not one recipe', () => {
 // The shape of each green's surface, sampled on a grid and reduced to a
 // signature; across 27 greens there have to be many distinct ones, and
 // tiered greens -- the look that used to be on nearly every green -- are a
 // minority.
 const sigs = new Set();
 let stepped = 0, total = 0;
 for (const seed of ['VAR1', 'VAR2', 'VAR3']) {
  const w = generateWorld({...BASE, seed, raisedGreens: 0, sunkenGreens: 0, falseFronts: 0, greenDifficulty: 60});
  for (const h of w.holes) {
   total++;
   const row = [];
   let steepest = 0;
   for (let dx = -8; dx <= 8; dx += 4) for (let dz = -8; dz <= 8; dz += 4) {
    const x = h.green.x + dx, z = h.green.z + dz, e = .5;
    row.push(Math.round(greenContour(h, x, z) * 20));
    steepest = Math.max(steepest, Math.hypot(greenContour(h, x + e, z) - greenContour(h, x - e, z), greenContour(h, x, z + e) - greenContour(h, x, z - e)) / (2 * e));
   }
   sigs.add(row.join(','));
   if (steepest > .08) stepped++;
  }
 }
 assert.equal(sigs.size, total, 'two greens came out the same shape');
 assert.ok(stepped / total < .5, `${stepped} of ${total} greens carry a face over 8% at 60% difficulty`);
});
