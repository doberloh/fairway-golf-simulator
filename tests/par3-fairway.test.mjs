import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './worlds.mjs';
import {layoutCourse, generateCourse, fairwayWidth, greenDistance, greenRadius, ovalRadius, bigGreenFits,
 P3_MOW, TEE_PAD, TEE_APRON, TEE_APRON_SCALE, teePad, collarOf} from '../src/course.js';
import {biomeOf} from '../src/biomes.js';

// A LAND-FIRST PAR 3 OF FOUR KINDS (piece 6, part 1, step 9; generator 110; course.js `P3_MOW`).
// The owner, 6 December 2026: par 3s "just look like little nubs ... many times they have full
// length fairways", and "we can also have no fairway at all with a bigger green right?". Each par 3
// on a land-first landscape draws, from its own stream, 'none' (no fairway, a green 1.3 times as big
// each way), 'apron' (the old approach), 'half' or 'full' (a fairway from midway, or from just ahead
// of the forward tee). `h.par3Mow` is the kind BUILT; a refused one is an apron.
const LANDS = ['parkland', 'seaside', 'dmountain'];
const SEEDS = ['FAIRWAY', 'PINE', 'BIRDIE', 'DUNE', 'S1', 'S2'];
const laid = [];
for (const biome of LANDS) for (const seed of SEEDS) {
 const s = {seed, biome, holes: 9}, L = layoutCourse(s);
 L.holes.forEach((h, i) => { if (h.par === 3) laid.push({s, L, h, i}); });
}
// The plan's forward tee, which the fairway's start was drawn from (since generator 138 a tee
// complex may stand a marker behind it: course.js `layTeeComplexes`, `h.planTees`).
const front = h => Math.max(...Object.values(h.planTees ?? h.tees).map(t => t.z));
const apronStart = h => Math.max(front(h) + 22, h.length * .55, h.length - (h.greenSize + 38));

test('every land-first par 3 records its kind, all four kinds occur, each in a wide band', () => {
 const n = {none: 0, apron: 0, half: 0, full: 0};
 for (const {h} of laid) { assert.ok(h.par3Mow in n, `kind ${h.par3Mow}`); n[h.par3Mow]++; }
 for (const k of Object.keys(n)) {
  const share = n[k] / laid.length;
  assert.ok(share >= .05 && share <= .6, `${k}: ${n[k]} of ${laid.length}`);
 }
 for (const biome of LANDS) assert.ok(laid.some(c => c.s.biome === biome && c.h.par3Mow === 'none'), `${biome}: no none`);
});

test('an apron is exactly the old approach; half and full start nearer the tees, leaving the forward pad its room', () => {
 for (const {s, h} of laid) {
  const tag = `${s.biome} ${s.seed} #${h.hole + 1} ${h.par3Mow}`;
  if (h.par3Mow === 'apron') { assert.equal(h.mowStart, apronStart(h), tag); continue; }
  if (h.par3Mow === 'none') continue;
  assert.ok(h.mowStart <= apronStart(h) - P3_MOW.minGain + 1e-9, `${tag}: gains under minGain`);
  assert.ok(h.mowStart - front(h) >= TEE_PAD.z + 10, `${tag}: the forward pad is pinned`);
  if (h.par3Mow === 'full') assert.ok(h.mowStart <= front(h) + P3_MOW.ahead + P3_MOW.spread + 1e-9, tag);
 }
});

test('a half or full fairway is fairway by the hole\'s surface from its start to the green, and not held to the green\'s width', () => {
 let wider = 0;
 for (const {s, h} of laid) {
  if (h.par3Mow !== 'half' && h.par3Mow !== 'full') continue;
  const tag = `${s.biome} ${s.seed} #${h.hole + 1}`;
  let fair = 0, n = 0;
  for (let z = h.mowStart + 3; greenDistance(h, h.center(z), z) > h.settings.fringe; z += 2) {
   const k = h.surface(h.center(z), z);
   n++; if (k === 'fairway') fair++;
   else assert.ok(k === 'water' || k === 'sand', `${tag}: ${k} at ${z.toFixed(1)}`);
   if (z > h.length) break;
  }
  // Every point is fairway or a hazard on it (a front greenside bunker may cross the line: PINE's
  // seventh on Desert Mountain carries 18 m of one), and most of them fairway.
  assert.ok(n > 5 && fair / n >= .5, `${tag}: fairway on ${fair} of ${n}`);
  const green = h.greenSize * h.greenAspect;
  for (let z = h.mowStart + 12; z < h.length - 30; z += 4) if (fairwayWidth(h, z) > green * .95) { wider++; break; }
 }
 assert.ok(wider > 0, 'no half or full fairway ran wider than the apron cap anywhere');
});

test('a none par 3 has no fairway on its line, a green 1.3 times as big each way, its bunkers outside it, and it fits', () => {
 let seen = 0;
 for (const {s, L, h, i} of laid) {
  if (h.par3Mow !== 'none') continue;
  seen++;
  const tag = `${s.biome} ${s.seed} #${i + 1}`;
  for (let z = -20; z <= h.length + 30; z += 1.5) {
   assert.equal(fairwayWidth(h, z, h.settings.semiRough), 0, tag);
   assert.notEqual(h.surface(h.center(z), z), 'fairway', `${tag}: fairway at ${z}`);
  }
  const plain = generateCourse(L.holes[i].settings, i, {...L.found[i], noBigGreen: true});
  assert.equal(plain.par3Mow, 'apron', tag);
  assert.ok(Math.abs(h.greenSize - plain.greenSize * P3_MOW.green) < 1e-9, `${tag}: green not grown`);
  assert.equal(h.greenGrow, P3_MOW.green, tag);
  for (const b of h.bunkers) for (let k = 0; k < 32; k++) {
   const q = ovalRadius(b, k * Math.PI / 16);
   assert.ok(greenDistance(h, b.x + q.x, b.z + q.z) > 0, `${tag}: a bunker under the green`);
  }
  // The turf's start is the front of the green's collar; the GPU's band to length + 8 lies inside it.
  const fr = h.settings.fringe;
  assert.ok(Math.abs(greenDistance(h, h.center(h.mowStart), h.mowStart) - fr) < .01, `${tag}: turf start not at the collar`);
  assert.ok(greenDistance(h, h.center(h.length), h.length + 8) < 0, `${tag}: length + 8 outside the green`);
  assert.ok(bigGreenFits(L.holes, i, L.halfX, L.halfZ), tag);
  assert.ok(greenDistance(h, h.pin.x, h.pin.z) < 0, `${tag}: the pin is off the grown green`);
 }
 assert.ok(seen > 0, 'no none hole to check');
});

test('a none drawn where the bigger green does not fit is built as an apron', () => {
 // Classic Parkland S13's eighth draws none and the grown green does not fit among the placed holes.
 // (Seaside BIRDIE's third was the case until generator 147: on that ground (bunkers and ponds moved
 // at 146 and 147) the grown green fits there, as measured, and no par 3 of the six seeds above is refused any more; S3 was the first refused
 // none found on S3 to S10, 9 holes, piece 6 part 4 step 7. S3's sixth fits from generator 151, its
 // ponds' new form; S13's eighth was the first refused on Classic Parkland S1 to S24.)
 const L = layoutCourse({seed: 'S13', biome: 'parkland', holes: 9}), i = 7, c = {h: L.holes[i], L};
 assert.equal(c.h.par, 3, 'fixture moved');
 assert.equal(c.h.par3Mow, 'apron');
 const grown = generateCourse(c.L.holes[i].settings, i, c.L.found[i]);
 assert.equal(grown.par3Mow, 'none', 'the draw is none');
});

test('in the built world: no tee collar on mown fairway, and a full fairway reads fairway down its line', () => {
 for (const [seed, biome] of [['PINE', 'dmountain'], ['FAIRWAY', 'parkland']]) {
  const w = world({seed, biome, holes: 9});
  for (const h of w.holes) {
   if (h.par !== 3) continue;
   // Round each pad's own collar (a tee complex's since generator 138, up to 60 m long), every 2 m
   // or closer, in the pad's frame.
   for (const p of Object.values(h.tees).map(teePad).filter(Boolean)) {
    // (Its collar, `collarOf`: TEE_COLLAR m round a complex's pad since generator 140.)
    const ck = collarOf(p), hx = ck.hx, hz = ck.rz, n = Math.max(16, 4 * Math.ceil((hx + hz) / 2));
    for (let k = 0; k < n; k++) {
    const a = k * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a), m = Math.min(Math.abs(c) > 1e-6 ? hx / Math.abs(c) : 1e9, Math.abs(s) > 1e-6 ? hz / Math.abs(s) : 1e9) - ck.r * .3;
    const l = {x: p.x + c * m * p.uz + s * m * p.ux, z: p.z - c * m * p.ux + s * m * p.uz}, off = l.x - h.center(l.z);
    assert.ok(Math.abs(off) >= fairwayWidth(h, l.z, 0, off), `${biome} ${seed} #${h.hole + 1} ${h.par3Mow}: tee collar on fairway`);
    }
   }
   if (h.par3Mow === 'none') {
    // The world's surface: no fairway anywhere down the line, and green over the grown green.
    for (let z = -10; z <= h.length + 25; z += 1.5) {
     const q = h.toWorld({x: h.center(z), z});
     assert.notEqual(w.surface(q.x, q.z), 'fairway', `${biome} ${seed} #${h.hole + 1}: fairway at ${z}`);
    }
    // .8 of the grown radius: past the drawn green's (1 / 1.3 = .77), inside the waves.
    const r = h.greenSize * .8, q = h.toWorld({x: h.green.x, z: h.green.z - r});
    assert.equal(w.surface(q.x, q.z), 'green', `${biome} ${seed} #${h.hole + 1}: the grown green's front is not green`);
   }
   if (h.par3Mow !== 'full') continue;
   let fair = 0, n = 0;
   for (let z = h.mowStart + 3; z < h.length - 25; z += 3) {
    const q = h.toWorld({x: h.center(z), z}), k = w.surface(q.x, q.z);
    n++; if (k === 'fairway') fair++;
   }
   assert.ok(fair / n >= .85, `${biome} ${seed} #${h.hole + 1}: fairway on ${fair} of ${n}`);
  }
 }
});

// "A landscape that is not land first keeps the old par 3 apron" (the Pacific Northwest, then
// California Coast, then Mountain) RETIRED at generator 128: every landscape is land first, so no
// generated par 3 takes the old apron; step 11 removed the old path (9 December 2026).
