import test from 'node:test';
import assert from 'node:assert/strict';
import {LAUNCH, launchCorridors, blocksLaunch, fairwayAim} from '../src/course.js';
import {trunkRadius} from '../src/physics.js';
import {world} from './worlds.mjs';
import {allows} from '../src/grounds.js';

// THE SHOT A HOLE ASKS FOR. A par three is played to the green; anything longer
// gets a drive. Firing a fixed 210 m from every tee measured trees BEHIND THE
// GREEN on par threes and called them blockers -- that mistake produced 14 false
// failures before it was caught, so the rule lives here where it can be read.
const shot = (h, tee) => {
 const local = fairwayAim(h, tee, LAUNCH.reach);
 return {local, carry: Math.hypot(local.x - tee.x, local.z - tee.z)};
};
const BALL_CLEAR = 1.2, APEX_PER = 30 / 210;

function blockers(w, h, tee) {
 const from = h.toWorld(tee), {local, carry} = shot(h, tee), tw = h.toWorld(local);
 const a = Math.atan2(tw.x - from.x, tw.z - from.z), dx = Math.sin(a), dz = Math.cos(a);
 const apex = carry * APEX_PER, ground = w.height(from.x, from.z), out = [];
 for (const t of w.trees) {
  const r = trunkRadius(t); if (!r) continue;
  const lx = t.x - from.x, lz = t.z - from.z, along = lx * dx + lz * dz;
  if (along < 8 || along > carry) continue;
  if (Math.abs(lx * dz - lz * dx) > r + BALL_CLEAR) continue;
  const s = along / carry, y = 4 * apex * s * (1 - s) + ground;
  if (y < t.y || y > t.y + t.h) continue;
  out.push({along, kind: t.kind, hole: h.hole + 1});
 }
 return out;
}

const CASES = ['pacnw', 'redwood', 'heartland', 'mountains', 'seaside', 'newengland', 'dmountain', 'flpalms'];

test('no tee shot has a trunk on the line the hole asks for', () => {
 // Measured at 4.5% of 648 before the launch corridor existed, the close ones
 // 8 to 20 m off the tee.
 //
 // FEATURES ARE OFF HERE ON PURPOSE. A specimen tree standing in the middle of
 // a fairway IS on this line -- that is what it is for, and you play to the
 // side of it. What makes it fair is the gap beside it, which
 // fairway-features.test.mjs asserts. Leaving them on would have this test
 // quietly forbid the thing slice 3 exists to build.
 const bad = [];
 for (const biome of CASES) {
  const w = world({holes: 9, biome, seed: 'corridor-' + biome, fairwayFeature: 0});
  for (const h of w.holes) for (const tee of Object.values(h.tees))
   for (const b of blockers(w, h, tee)) bad.push(`${biome} hole ${b.hole} ${b.kind} at ${b.along.toFixed(0)} m`);
 }
 assert.deepEqual(bad, [], `blocked tee shots:\n  ${bad.join('\n  ')}`);
});

test('the corridor only looks forward, so trees beside and behind a tee survive', () => {
 // Deliberate: trees around a tee box are wanted. They give it something to sit
 // in and they break up the basin the terracing leaves. A bubble would kill them.
 const w = world({holes: 9, biome: 'pacnw', seed: 'corridor-pnw', fairwayFeature: 0});
 const corr = launchCorridors(w.holes);
 let beside = 0, behind = 0;
 for (const h of w.holes) for (const tee of Object.values(h.tees)) {
  const from = h.toWorld(tee), aim = h.toWorld(fairwayAim(h, tee, LAUNCH.reach));
  const a = Math.atan2(aim.x - from.x, aim.z - from.z), dx = Math.sin(a), dz = Math.cos(a);
  for (const t of w.trees) {
   const lx = t.x - from.x, lz = t.z - from.z;
   const along = lx * dx + lz * dz, off = Math.abs(lx * dz - lz * dx);
   if (Math.hypot(lx, lz) > 45) continue;
   if (along < 0) behind++; else if (off > LAUNCH.near) beside++;
  }
 }
 assert.ok(behind > 0, 'no tree stands behind any tee -- the keep-out is not forward-only');
 assert.ok(beside > 0, 'no tree stands beside any tee');
});

test('the corridor asks about height, not just distance', () => {
 const w = world({holes: 9, biome: 'pacnw', seed: 'corridor-pnw', fairwayFeature: 0});
 const h = w.holes[0], tee = h.tees.blue, corr = launchCorridors(w.holes, w.height);
 const from = h.toWorld(tee), aim = h.toWorld(fairwayAim(h, tee, LAUNCH.reach));
 const a = Math.atan2(aim.x - from.x, aim.z - from.z), dx = Math.sin(a), dz = Math.cos(a);
 const at = d => [from.x + dx * d, from.z + dz * d];
 const ground = d => w.height(...at(d));
 // A full-height tree on the line is refused wherever it stands.
 assert.ok(blocksLaunch(corr, ...at(30), ground(30), ground(30) + 25), '30 m out, a tall tree is allowed');
 assert.ok(blocksLaunch(corr, ...at(120), ground(120), ground(120) + 80),
  '120 m out, an 80 m tree is allowed -- this is the redwood fir that got through a fixed-length wedge');
 // A knee-high thing far out is under the ball and may stay.
 assert.ok(!blocksLaunch(corr, ...at(150), ground(150), ground(150) + 1.5),
  '150 m out, a boulder is refused -- the ball is thirty metres over it');
 // Behind the tee is never protected: that is the whole point of a wedge.
 assert.ok(!blocksLaunch(corr, ...at(-25), ground(-25), ground(-25) + 25),
  'ground behind the tee is being protected');
});

test('the corridor rejects candidates without thinning the forest', () => {
 // The placement loop has attempts in hand, so a rejection should cost an
 // attempt and not a tree.
 //
 // ISLAND IS THE EXCEPTION AND IT IS NOT THIS CHANGE'S DOING. It is mostly sea,
 // so it runs out of rough to plant in and falls short of target on its own:
 // measured at 1233 of 1638 before the launch corridor existed and 1227 after,
 // a cost of six trees. Asserting "equals target" there would be blaming the
 // corridor for the ocean.
 // (The Keys, the island, left for Florida Palms on 7 November 2026; Florida Palms is mainland.)
 const SEA_LIMITED = {};
 // RE-KEYED AT GENERATOR 123 (8 December 2026), not loosened: with the rough border off (the
 // default since 123) a tree the open scatter placed is dropped afterwards where the natural ground
 // now comes up to the hole and refuses trees (bare rock on the Redwood Coast: 2,212 of 2,223
 // here). That is the ground's doing, not the corridor's, and tests/band-open holds it (the plants
 // at 123 are 122's less those the real ground refuses). This test is about the corridor, so it
 // reads the course with the border on, where no tree is dropped and the count is the target.
 for (const biome of CASES) {
  const w = world({holes: 9, biome, seed: 'corridor-' + biome, fairwayFeature: 0, roughBorder: true});
  const {trees: perHole, holes} = w.settings;
  const target = Math.round(perHole * holes * w.bio.treeDensity);
  const floor = SEA_LIMITED[biome];
  // The open scatter: the target is its count. A stand (stands.js) is planted
  // on top, from a grid, with no target of its own.
  const open = w.trees.filter(t => !t.stand && !t.island && !t.vineyard);
  if (floor === undefined)
   assert.equal(open.length, target, `${biome} placed ${open.length} of ${target}`);
  else
   assert.ok(open.length >= floor,
    `${biome} placed ${open.length}, below its ${floor} floor -- the corridor is now costing real trees`);
 }
});

test('trees encroach on a tee instead of standing back from it in a ring', () => {
 // The tee surround used to run at 19-50% of the course average and it read as
 // a clear-cut. The cause was `nearest().d`, which is SIGNED: it measures
 // distance outside a hole's corridor ENVELOPE, and near a tee that envelope is
 // far wider than the mown turf -- 99% of the rough around a tee sits at a
 // negative d, as deep as -34 m. "At least 10 m outside" therefore banned the
 // whole surround while the surface classifier called that same ground rough.
 //
 // MEASURED OVER SEVERAL SEEDS, because one seed says very little here: the
 // same biome ranges 65% to 88% across seeds, and a single-seed threshold would
 // be pinned to whichever one it was written against. Density is per hectare of
 // ROUGH, not of ground -- mown turf can never hold a tree, so counting it in
 // the denominator would understate the rest.
 const SEEDS = ['a', 'b', 'c', 'd'];
 for (const biome of ['heartland', 'pacnw', 'redwood']) {
  const each = SEEDS.map(seed => {
   const w = world({holes: 9, biome, seed});
   const tees = w.holes.flatMap(h => Object.values(h.tees).map(t => h.toWorld(t)));
   let s2 = 5;
   const rnd = () => (s2 = (s2 * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
   let n = 0, rough = 0;
   for (let i = 0; i < 30000; i++) {
    const x = (rnd() - .5) * w.halfX * 2, z = (rnd() - .5) * w.halfZ * 2;
    n++; if (allows(w.surface(x, z), 'trees')) rough++;
   }
   // The open scatter, as tools/metrics.mjs measures it: a stand stands back
   // from every tee by design and would make every surround look clear-cut.
   const open = w.trees.filter(t => !t.stand && !t.island && !t.vineyard);
   const overall = open.length / ((w.halfX * 2) * (w.halfZ * 2) * (rough / n) / 1e4);
   let rr = 0, rn = 0;
   for (const t of tees) for (let i = 0; i < 700; i++) {
    const ang = rnd() * 6.283, r = Math.sqrt(rnd()) * 20;
    rn++; if (allows(w.surface(t.x + Math.cos(ang) * r, t.z + Math.sin(ang) * r), 'trees')) rr++;
   }
   const near = new Set();
   for (const t of tees) for (let i = 0; i < open.length; i++)
    if (Math.hypot(open[i].x - t.x, open[i].z - t.z) < 20) near.add(i);
   return (near.size / (tees.length * Math.PI * 400 / 1e4 * (rr / rn))) / overall;
  });
  const mean = each.reduce((x, y) => x + y, 0) / each.length;
  const show = each.map(v => (v * 100).toFixed(0) + '%').join(', ');
  assert.ok(mean > .6,
   `${biome}: tee surrounds average ${(mean * 100).toFixed(0)}% of course density (${show}) -- the moat is back`);
  assert.ok(mean < 1.6,
   `${biome}: tee surrounds average ${(mean * 100).toFixed(0)}% (${show}) -- that is a thicket, not a frame`);
 }
});

// THE TEE FRAME (piece 6, step 9; the owner, 6 December 2026: "B: Too bare.
// Plant closer around the tees", and from the outline: "nothing stands in a tee
// shot's path or blocks the way into a green"). Trees are planted closer round
// a land-first tee, so the rules that keep its shot open are asked again here
// of every trunked tree, by the generator's own functions: none in a tee's
// launch corridor or its fan, and no crown over a pad or its apron. Ground
// cover has only the view rule (the next tests). Features are off, as in the
// first test: a specimen tree stands on the line on purpose.
test('on a land-first course, the trees closer round a tee keep out of its shot and off its pad', async () => {
 const {crowdsTee, teeFans, inTeeFan} = await import('../src/course.js');
 const {GROUND_PLANTS, crownRadius} = await import('../src/species.js');
 const bad = [];
 let near = 0;
 for (const biome of ['parkland', 'seaside', 'dmountain']) for (const seed of ['frame-1', 'frame-2']) {
  const w = world({holes: 9, biome, seed, fairwayFeature: 0});
  assert.ok(w.bio.landFirst, `${biome} is not land first -- this test is about land-first courses`);
  const corr = launchCorridors(w.holes, w.height), fans = teeFans(w.holes);
  for (const t of w.trees) {
   if (GROUND_PLANTS.has(t.kind)) continue;
   const r = trunkRadius(t), at = `${biome} ${seed} ${t.kind} at ${t.x.toFixed(1)},${t.z.toFixed(1)}`;
   if (blocksLaunch(corr, t.x, t.z, t.y, t.y + t.h, r + 1.2)) bad.push(`${at}: in a tee's launch corridor`);
   if (inTeeFan(fans, t.x, t.z, r)) bad.push(`${at}: in a tee's fan`);
   if (crowdsTee(corr, t.x, t.z, crownRadius(t))) bad.push(`${at}: crown over a tee's pad or apron`);
   if (corr.some(c => Math.hypot(c.x - t.x, c.z - t.z) < 20)) near++;
  }
 }
 assert.deepEqual(bad, [], `trees in a tee's way:\n  ${bad.join('\n  ')}`);
 assert.ok(near > 0, 'no tree stands within 20 m of any tee -- the check above proved nothing');
});

// THE VIEW FROM THE TEE (12 October 2026). A bush is under the ball and a house
// is off the line, so neither ever met `blocksLaunch` -- but both stood between
// the golfer and the landing area. `blocksView` asks whether the top rises above
// the line from the eye to the ground at the target, inside the tee's forward
// wedge.
test('the view test refuses what rises into the eye line, and nothing else', async () => {
 const {blocksView, TEE_EYE} = await import('../src/course.js');
 const tee = [{x: 0, z: 0, dx: 0, dz: 1, carry: 200, groundY: 0, aimY: 0}];
 assert.ok(blocksView(tee, 0, 20, 3), 'a 3 m bush 20 m out on the line hides the fairway');
 assert.ok(!blocksView(tee, 0, 20, 1), 'knee-high cover in front of a tee stays');
 assert.ok(!blocksView(tee, 30, 20, 3), 'well beside the view it is not in the way');
 assert.ok(blocksView(tee, 14, 20, 3, 2), 'judged by its edge: a wide body just outside still counts');
 assert.ok(!blocksView(tee, 0, -15, 9), 'behind the tee is never in the view');
 assert.ok(!blocksView([{...tee[0], aimY: 40}], 0, 100, TEE_EYE + 10), 'uphill, the eye line climbs over it');
});

test('no bush or house stands in the view from any tee', async () => {
 const {blocksView} = await import('../src/course.js');
 const {GROUND_PLANTS} = await import('../src/species.js');
 const bad = [];
 for (const biome of ['pacnw', 'mountains', 'seaside']) {
  const w = world({holes: 9, biome, seed: 'view-' + biome, trees: 65, homes: true, homeDensity: 70});
  const corr = launchCorridors(w.holes, w.height);
  for (const t of w.trees) if (GROUND_PLANTS.has(t.kind) && blocksView(corr, t.x, t.z, t.y + t.h, t.r)) bad.push(`${biome} ${t.kind} ${t.h.toFixed(1)} m`);
  for (const h of w.homes) if (blocksView(corr, h.x, h.z, h.y + h.height, Math.hypot(h.width, h.depth) / 2)) bad.push(`${biome} house`);
 }
 assert.deepEqual(bad, [], `in the view from a tee:\n  ${bad.join('\n  ')}`);
});
