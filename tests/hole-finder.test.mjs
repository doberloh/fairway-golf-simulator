// The hole finder (piece 6, part 1, step 5; src/hole-finder.js): on Classic
// Parkland, Seaside Links and Desert Mountain, 1, 9 and 18 holes: no two
// corridors closer than the disc gap, no hole on the rock or in the sea, every
// line's arc the planned yards, the same settings the same holes, the walk
// from a green to the next tee bounded unless a fallback rung is recorded,
// and the result in the form the wiring hands generateWorld. Prints the time
// of an 18 (no timing assertion).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {biomeOf} from '../src/biomes.js';
import {layoutHoles, FIND} from '../src/hole-finder.js';
import {shapedCenter} from '../src/course-plan.js';
import {rangeShareOf} from '../src/landforms.js';

const THREE = ['parkland', 'seaside', 'dmountain'];
const runs = new Map();
const run = (biome, holes, seed = 'FAIRWAY') => {
 const key = `${biome}|${holes}|${seed}`;
 if (!runs.has(key)) {
  const t = performance.now(), r = layoutHoles(biomeOf(biome), {seed, biome, holes});
  r.ms = performance.now() - t;
  runs.set(key, r);
 }
 return runs.get(key);
};

// And the Badlands since generator 125: their formations are the field no hole may take
// (landforms.js `rangeShareOf`, the formations' share), so "no centre point on a range" below holds
// the holes off them.
// The California Coast since generator 126: its cliff is the model's coast, so "no disc past the
// sea's edge" below holds the holes back from the cliff's top.
// Mountain since generator 128: its crag walls are the field no hole may take (`cragWallOf`).
for (const biome of [...THREE, 'badlands', 'calcoast', 'mountains']) for (const holes of [1, 9, 18]) {
 test(`${biome}, ${holes} hole${holes > 1 ? 's' : ''}: laid, apart, on land, the planned yards`, () => {
  const r = run(biome, holes), bio = biomeOf(biome), s = r.model.settings;
  if (holes === 18) console.log(`  ${biome}: 18 holes found in ${r.ms.toFixed(0)} ms (land model, reading and search); forced: ${r.found.map((f, i) => f.forced.length ? `${i + 1}:${f.forced.join('+')}` : null).filter(Boolean).join(' ') || 'none'}`);
  assert.equal(r.placed.length, holes);
  assert.equal(r.found.length, holes);
  // The form routing.js returns, and what generateCourse takes.
  for (const k of ['x', 'z']) assert.ok(Number.isFinite(r.shift[k]));
  assert.ok(r.halfX > 0 && r.halfZ > 0);
  assert.equal(r.footprint, null);
  r.placed.forEach((p, i) => {
   assert.ok(Number.isFinite(p.origin.x) && Number.isFinite(p.origin.z) && Number.isFinite(p.rot), `hole ${i + 1} placed`);
   assert.ok(p.points.length > 3 && p.green && p.pin);
   const f = r.found[i];
   assert.ok(Array.isArray(f.shape.corners) && f.shape.corners.length <= 2);
   assert.ok(Number.isFinite(f.teeBase) && Number.isFinite(f.greenBase) && Array.isArray(f.patches));
   assert.ok(Array.isArray(f.forced) && f.forced.every(g => [1, 2, 3, 4, 5].includes(g)), `hole ${i + 1} forced ${f.forced}`);
   if (r.plan.holes[i].par === 3) assert.equal(f.shape.corners.length, 0, 'a par 3 is straight');
   // The arc is the planned yards.
   const arc = shapedCenter(f.chord, f.shape.corners).arc;
   assert.ok(Math.abs(arc - r.plan.holes[i].yards * .9144) < 1e-6 * arc, `hole ${i + 1}: arc ${arc} for ${r.plan.holes[i].yards} yd`);
  });
  // Apart: every disc of one hole clear of every disc of another by the gap,
  // read as the finder reads it (half a read cell's diagonal).
  const gap = s.spacing + ((bio.spread || 1) - 1) * 50, slack = r.read.cell * .7072;
  for (let i = 0; i < holes; i++) for (let j = i + 1; j < holes; j++) for (const p of r.placed[i].points) for (const q of r.placed[j].points) {
   assert.ok(Math.hypot(p.x - q.x, p.z - q.z) >= p.r + q.r + gap - slack - 1e-6, `holes ${i + 1} and ${j + 1} overlap`);
  }
  // On land: no centre point on a range, no disc past the sea's edge.
  const share = rangeShareOf(bio.landform, s.seed);
  r.placed.forEach((p, i) => {
   if (r.found[i].forced.includes(5)) return;
   for (const q of p.points) {
    if (share) assert.ok(share(q.x, q.z) <= FIND.MOUNT_CLEAR + .01, `hole ${i + 1} on the rock`);
    if (r.model.coast) assert.ok(q.x + q.r <= r.model.coast.at(q.z) + r.model.coast.shore * .5 - FIND.SHORE + 1e-6, `hole ${i + 1} in the sea`);
   }
  });
  // The walk from a green to the next tee: bounded unless a rung is recorded.
  const bound = Math.max(FIND.WALK[1], bio.routeParallel ? bio.routeParallel.walk * 1.6 : 0) * (bio.spread || 1);
  r.placed.forEach((p, i) => {
   if (!i) return;
   const prev = r.placed[i - 1].green, walk = Math.hypot(p.origin.x - prev.x, p.origin.z - prev.z);
   if (!r.found[i].forced.length) assert.ok(walk <= bound + 1e-6, `hole ${i + 1} walks ${walk.toFixed(0)} m unforced`);
   assert.ok(walk <= FIND.WALK_WIDE * (bio.spread || 1) + 1e-6 || r.found[i].forced.some(g => g >= 3), `hole ${i + 1} walks ${walk.toFixed(0)} m past rung 1`);
  });
 });
}

test('a links lays holes side by side, and nothing else does', () => {
 // Seaside's `routeParallel`: the finder's own pairs (each hole's shareable
 // stretch at least PAIR_COVER beside the other), over the shared-fairways
 // test's three seeds. 8 when written (4, 3, 1); the bar is well under it.
 let pairs = 0;
 for (const seed of ['overhaul', 'S1', 'S3']) {
  const r = layoutHoles(biomeOf('seaside'), {seed, biome: 'seaside', holes: 18});
  pairs += r.found.filter(f => f.pair && f.pair.cover >= FIND.PAIR_COVER).length;
  assert.ok(r.found.every(f => !f.pair || f.pair.with >= FIND.PAIR_FROM));
 }
 assert.ok(pairs >= 4, `${pairs} pairs on the links`);
 for (const b of ['parkland', 'dmountain']) assert.ok(run(b, 18).found.every(f => f.pair === null), `${b} pairs`);
});

test('the same settings give the same holes, to the byte', () => {
 for (const biome of THREE) {
  const a = run(biome, 9), b = layoutHoles(biomeOf(biome), {seed: 'FAIRWAY', biome, holes: 9});
  assert.equal(JSON.stringify(b.found), JSON.stringify(a.found), biome);
  assert.equal(JSON.stringify(b.placed), JSON.stringify(a.placed), biome);
  const c = layoutHoles(biomeOf(biome), {seed: 'OTHER', biome, holes: 9});
  assert.notEqual(JSON.stringify(c.found), JSON.stringify(a.found), `${biome}: another seed`);
 }
});
