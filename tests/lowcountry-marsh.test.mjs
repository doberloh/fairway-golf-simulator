import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './worlds.mjs';
import {biomeOf} from '../src/biomes.js';
import {tideMarshOf, landformOf, tideInlandOf} from '../src/landforms.js';
import {layoutCourse, generateWorld, fairwayWidth, MARSH_CUT} from '../src/course.js';

// LOWCOUNTRY AND GULF'S HOLES KEEP OUT OF THE MARSH, AND MANY RUN ALONG ITS EDGE (generator 117;
// the owner, 7 December 2026, on the work page: "A: Holes stay out of the marsh, and many run along
// its edge"). The marsh is placed before the holes (landforms.js `tideMarshOf`, read by the hole
// finder through `rangeShareOf`); this holds the built courses to it, on the bench's landB seeds,
// S1-S5, at 9 and 18 holes. The field is the game's own, imported, never recomputed here; a world
// point (x, z) reads it at (x + shift.x, z + shift.z), the course's shift (land-shape.js `moved`).
//
// ON THE MARSH (PLACED): the marsh's share at 0.5 or more, where the land model has laid the ground
// more than half way to the marsh platform. The finder keeps a hole's CENTRES under 0.02 on its own
// read grid; a built hole's line wanders a few metres from the finder's, and a pad or a centre-line
// point can stand on the marsh's outer rim at a small share. Measured at generator 117 over these
// ten courses, FAIRWAY and LC-a (7 December 2026): the largest share at any tee pad's centre 0.111,
// at a fairway centre-line point 0.042, at a green's centre 0.012; none near 0.5.
// ALONG ITS EDGE: a hole with marsh (share over 0.02, the finder's own MOUNT_CLEAR) within 40 m of
// its centre line, every 10 m from tee to green. The floor, at least half a course's holes, is
// PLACED from the same measurement: 6 of 9 to 18 of 18 a course (fewest: S2, 6 of 9 and 14 of 18).
const SEEDS = ['S1', 'S2', 'S3', 'S4', 'S5'], ON = .5, EDGE = .02, NEAR = 40;
const bio = biomeOf('lowgulf');

for (const holes of [9, 18]) test(`Lowcountry and Gulf, ${holes} holes: no tee, fairway line or green on the marsh, and many holes along its edge`, () => {
 const lines = [];
 for (const seed of SEEDS) {
  const s = {seed, biome: 'lowgulf', holes}, w = world(s), sh = layoutCourse(s).shift, m = tideMarshOf(bio.landform, seed);
  const at = (x, z) => m(x + sh.x, z + sh.z);
  let tee = 0, line = 0, green = 0, beside = 0;
  for (const h of w.holes) {
   for (const t of Object.values(h.tees)) { const p = h.toWorld(t); tee = Math.max(tee, at(p.x, p.z)); }
   const g = h.worldGreen; green = Math.max(green, at(g.x, g.z));
   let near = false;
   for (let z = 0; z <= h.length; z += 10) {
    const p = h.toWorld({x: h.center(z), z});
    if (z >= (h.mowStart ?? h.fairwayStart ?? 0)) line = Math.max(line, at(p.x, p.z));
    for (let a = 0; a < 8 && !near; a++) if (at(p.x + NEAR * Math.cos(a * Math.PI / 4), p.z + NEAR * Math.sin(a * Math.PI / 4)) > EDGE) near = true;
   }
   if (near) beside++;
  }
  lines.push(`${seed}: tee ${tee.toFixed(3)}, line ${line.toFixed(3)}, green ${green.toFixed(3)}, beside ${beside}/${w.holes.length}`);
  assert.ok(tee < ON, `${seed} ${holes}: a tee pad on the marsh (share ${tee.toFixed(3)})`);
  assert.ok(line < ON, `${seed} ${holes}: a fairway centre-line point on the marsh (share ${line.toFixed(3)})`);
  assert.ok(green < ON, `${seed} ${holes}: a green on the marsh (share ${green.toFixed(3)})`);
  assert.ok(beside >= w.holes.length / 2, `${seed} ${holes}: only ${beside} of ${w.holes.length} holes run along the marsh`);
 }
 console.log(`Lowcountry and Gulf, ${holes} holes, the marsh's largest share at play, holes beside it: ${lines.join('; ')}`);
});

// THE MARSH WINS OVER THE MOWN GROUND (generator 117; course.js `marshCut`, the session's
// decision, 7 December 2026). Before the cut, on 40 fresh seeds the fairway and semi-rough stood on
// the marsh platform in places and on 11 of 80 courses reached a creek's bank under 0.3 m (W03 and
// W21 at 9 holes, W02 at 18 among them, kept here as the cases that showed it). Now: no fairway or
// semi-rough OF THE CORRIDOR on a 5 m grid where the marsh's share is MARSH_CUT or more, and no
// mown, tee or green ground under 0.9 m (the beach band, course.js BEACH_RISE and its fade:
// anything lower reads as sand or sea). The green's own semi collar is not cut (it is the green
// complex's, drawn by the shader from the green's outline) and is counted and printed, not
// asserted: on these cases 14 cells at 9 holes and 36 at 18 (measured 7 December 2026), for the
// session's ruling. tests/terrain-true's "nothing in play is wet" measure (under 0.3 m) is written
// inline there, not exported, so it is not imported; 0.9 m is the stricter.
const CUT_CASES = [...SEEDS.flatMap(seed => [9, 18].map(holes => ({seed, holes}))), {seed: 'W03', holes: 9}, {seed: 'W21', holes: 9}, {seed: 'W02', holes: 18}];
test('Lowcountry and Gulf: no fairway or semi-rough on the marsh, and nothing in play under 0.9 m', () => {
 const lines = [];
 for (const {seed, holes} of CUT_CASES) {
  const s = {seed, biome: 'lowgulf', holes}, w = world(s), sh = layoutCourse(s).shift, m = tideMarshOf(bio.landform, seed);
  let mownOn = 0, collarOn = 0, low = 0, mown = 0;
  for (let x = -w.halfX; x < w.halfX; x += 5) for (let z = -w.halfZ; z < w.halfZ; z += 5) {
   const su = w.surface(x, z);
   if (su === 'fairway' || su === 'semi') {
    mown++;
    if (m(x + sh.x, z + sh.z) >= MARSH_CUT) {
     // The corridor's own fairway and semi-rough (what `marshCut` caps), or the green's semi
     // collar (`localSurface`'s ring round the fringe), which the cut does not reach.
     const {h, p} = w.nearest(x, z), off = p.x - h.center(p.z);
     if (Math.abs(off) < fairwayWidth(h, p.z, w.settings.semiRough, off)) mownOn++; else collarOn++;
    }
   }
   if (['fairway', 'semi', 'tee', 'green', 'fringe'].includes(su) && w.height(x, z) < .9) low++;
  }
  lines.push(`${seed} ${holes}: ${mown} mown cells, ${mownOn} of the corridor on the marsh, ${collarOn} of a green's collar on it, ${low} in play under 0.9 m`);
  assert.equal(mownOn, 0, `${seed} ${holes}: the corridor's fairway or semi-rough where the marsh's share is ${MARSH_CUT} or more`);
  assert.equal(low, 0, `${seed} ${holes}: mown, tee or green ground under 0.9 m`);
 }
 console.log(`Lowcountry and Gulf, the marsh cut: ${lines.join('; ')}`);
});

// THE RANGE stays on the old path (`s.range`: no land model, no recipe, `rangeShareOf` not read),
// so the marsh never reaches it: it builds, carries no ground field, and none of its play is under
// 0.9 m or water. Measured at generator 117 (seeds L1, R2): play 3.7-6.9 m, no water cell.
test('the Lowcountry\'s driving range builds, with no marsh, no ground field and nothing in play low or wet', () => {
 for (const seed of ['L1', 'R2']) {
  const w = generateWorld({seed, biome: 'lowgulf', range: true});
  assert.equal(w.wild, null, `${seed}: the range has a ground field`);
  let play = 0, low = 0, water = 0;
  for (let x = -w.halfX; x < w.halfX; x += 3) for (let z = -w.halfZ; z < w.halfZ; z += 3) {
   const s = w.surface(x, z);
   if (s === 'water') water++;
   if (!['tee', 'fairway', 'green', 'fringe', 'semi'].includes(s)) continue;
   play++; if (w.height(x, z) < .9) low++;
  }
  assert.ok(play > 1000, `${seed}: only ${play} play cells`);
  assert.equal(low, 0, `${seed}: play under 0.9 m`);
  assert.equal(water, 0, `${seed}: water on the range`);
 }
});

// THE HIGH MARSH AND THE CREEKS (generator 119; biomes.js `tide.paint`, `tide.creeks`). The record's
// new fields reach only what they are for, read from the recipe as the game builds it
// (landforms.js `landformOf`), on a 600 m square every 7 m, seeds FAIRWAY and S1:
//  - `paint` changes the cordgrass's paint and nothing else: the level (the heights, so water) and
//    the finder's field (`rangeShareOf`, here `tideMarshOf`) are the same with it and without it,
//    and the paint is never less than the marsh's own share (the high marsh only adds to it);
//  - `creeks` changes the land only inside the marsh's core (`tide.core`): wherever the marsh's
//    share is under the core the level is the same with and without them, and no creek water (under
//    0 on ground 4 m up) lies there.
// Without either field a record builds as at 118: the fingerprint, run with the code in and the
// record untouched (7 December 2026), was clean.
test('Lowcountry and Gulf: the high marsh paints and moves nothing; the creeks stay in the marsh\'s core', () => {
 const lf = biomeOf('lowgulf').landform, {paint, creeks, ...plain} = lf.tide;
 assert.ok(paint != null && creeks, 'the record carries `paint` and `creeks`');
 const core = lf.tide.core ?? .5;
 for (const seed of ['FAIRWAY', 'S1']) {
  const full = landformOf({landform: lf}, seed), noPaint = landformOf({landform: {...lf, tide: {...plain, creeks}}}, seed);
  const noCreeks = landformOf({landform: {...lf, tide: {...plain, paint}}}, seed);
  const m = tideMarshOf(lf, seed), m0 = tideMarshOf({...lf, tide: plain}, seed);
  let checked = 0, outsideCore = 0, wetOutside = 0;
  for (let x = -300; x <= 300; x += 7) for (let z = -300; z <= 300; z += 7) {
   checked++;
   assert.equal(full.level(x, z, 4, 1), noPaint.level(x, z, 4, 1), `${seed} ${x},${z}: paint moved the level`);
   assert.equal(m(x, z), m0(x, z), `${seed} ${x},${z}: the marsh field moved`);
   assert.ok(full.raw(x, z)[0] >= m(x, z) - 1e-12, `${seed} ${x},${z}: paint under the marsh`);
   if (m(x, z) < core) { outsideCore++; assert.equal(full.level(x, z, 4, 1), noCreeks.level(x, z, 4, 1), `${seed} ${x},${z}: a creek outside the core`); if (full.level(x, z, 4, 1) < 0) wetOutside++; }
  }
  assert.ok(outsideCore > checked / 4, `${seed}: only ${outsideCore} points outside the core`);
  assert.equal(wetOutside, 0, `${seed}: creek water outside the marsh's core`);
 }
});

// WATER IN AMONG THE HOLES (generator 122; the owner, 7 December 2026: "I would like that water to be
// brought in amongst the holes instead of being out of play. we can also add more of them"). The
// inland creeks (landforms.js `tideInlandOf`, laid by course.js `land` after the holes) on the
// built courses, S1-S5 at 9 and 18 holes: the share of holes with creek water (the surface 'water'
// under the sea plane, not a pond or lake) within 30 m of the fairway's edge, every 10 m along both
// sides and every 3 m out, or within 30 m of the green (a ring every 3 m from 15 m out to 45 m
// from its centre), against a floor; and no creek water on any hole's centre line from tee to green
// (no forced carry: the owner leaves those for the pond part). The floor is PLACED from the
// measurement; the figures are in the comment below the test's name when it was set.
const IN_PLAY_FLOOR = .4;
test('Lowcountry and Gulf: creek water lies in among the holes, and across none of them', () => {
 const lines = [];
 for (const holes of [9, 18]) {
  let n = 0, wet = 0;
  for (const seed of SEEDS) {
   const w = world({seed, biome: 'lowgulf', holes});
   const water = (x, z) => w.surface(x, z) === 'water' && w.height(x, z) < 0 && !w.lakeOwner?.(x, z);
   for (const h of w.holes) {
    n++;
    for (let z = 0; z <= h.length; z += 2) { const p = h.toWorld({x: h.center(z), z}); assert.ok(!water(p.x, p.z), `${seed} ${holes} hole ${h.hole + 1}: creek water on its line at ${z} m`); }
    let near = false;
    for (let z = (h.mowStart ?? 22); z <= h.length && !near; z += 10) for (const side of [-1, 1]) {
     const e = fairwayWidth(h, z, 0, side); if (!(e > 0)) continue;
     for (let d = 0; d <= 30 && !near; d += 3) { const q = h.toWorld({x: h.center(z) + side * (e + d), z}); if (water(q.x, q.z)) near = true; }
    }
    const g = h.worldGreen;
    for (let r = 15; r <= 45 && !near; r += 3) for (let a = 0; a < 24 && !near; a++) if (water(g.x + r * Math.cos(a * Math.PI / 12), g.z + r * Math.sin(a * Math.PI / 12))) near = true;
    if (near) wet++;
   }
  }
  lines.push(`${holes} holes: ${wet} of ${n} (${(100 * wet / n).toFixed(0)}%)`);
  assert.ok(wet / n >= IN_PLAY_FLOOR, `${holes} holes: creek water near only ${wet} of ${n} holes`);
 }
 console.log(`Lowcountry and Gulf, holes with creek water within 30 m of the fairway or the green: ${lines.join('; ')}`);
});

// NO THREAD-THIN WATER (generator 120; the owner on the 119 pictures: "The "main sections" of the
// creeks look good without all of the whispy off shoots"). The recipe's level on flat ground 4 m up,
// a 1 m grid over an 800 m square: for each water cell its narrowest span (the contiguous water
// through it along x, z and the two diagonals), and the share of the water narrower than 2.5 m, a
// thread the ground's grid draws as a broken dark line. Measured 7 December 2026 on seeds FAIRWAY,
// S1, S2: 17.2%, 7.7% and 8.0% with 119's creeks (branches, heads tapering to a line), 1.1%, 0.4% and
// 0.5% with 120's. Held under 3% (PLACED), with some water on each seed so the check cannot pass
// empty (0.66-2.42% of the square at 120).
test('Lowcountry and Gulf: the creeks are water that draws, not threads', () => {
 const bio = biomeOf('lowgulf'), N = 800, THIN = 2.5, lines = [];
 for (const seed of ['FAIRWAY', 'S1', 'S2']) {
  // Since generator 122 the inland creeks too, fully open (no holes): the same shape.
  const r = landformOf(bio, seed), inl = tideInlandOf(bio.landform, seed), wet = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i - N / 2 + .5, z = j - N / 2 + .5, y = r.level(x, z, 4, 1); wet[j * N + i] = (inl ? inl.level(x, z, y, 1) : y) < 0 ? 1 : 0; }
  const span = (i, j, di, dj) => { let n = 1; for (let a = i + di, b = j + dj; a >= 0 && b >= 0 && a < N && b < N && wet[b * N + a]; a += di, b += dj) n++; for (let a = i - di, b = j - dj; a >= 0 && b >= 0 && a < N && b < N && wet[b * N + a]; a -= di, b -= dj) n++; return n; };
  let water = 0, thin = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
   if (!wet[j * N + i]) continue;
   water++;
   if (Math.min(span(i, j, 1, 0), span(i, j, 0, 1), span(i, j, 1, 1) * Math.SQRT2, span(i, j, 1, -1) * Math.SQRT2) < THIN) thin++;
  }
  lines.push(`${seed}: water ${(100 * water / N / N).toFixed(2)}%, thread-thin ${(100 * thin / Math.max(1, water)).toFixed(1)}%`);
  assert.ok(water > N * N * .002, `${seed}: only ${water} water cells`);
  assert.ok(thin / water < .03, `${seed}: ${(100 * thin / water).toFixed(1)}% of the creek water is under ${THIN} m across`);
 }
 console.log(`Lowcountry and Gulf, the creeks' water: ${lines.join('; ')}`);
});
