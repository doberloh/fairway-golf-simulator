// SHARED LINKS FAIRWAYS (the cartoon overhaul; course.js shareFairways,
// routing.js `routeParallel`): a links routes holes out and back side by side
// and their fairways meet. These hold that it happens, that it happens only
// where asked, and that a merged strip is fairway on the ground the game reads.
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, shareFairways} from '../src/course.js';
import {BIOMES} from '../src/biomes.js';
import {regionOf} from '../src/regions.js';
import {world} from './worlds.mjs';

// Cached (worlds.mjs): five tests read the same eighteen-hole links, and each
// built its own -- the file was a minute and a half (the testing audit, 31
// October 2026). Nothing here writes to a cached course.
const links = seed => world({seed, biome: 'seaside', holes: 18, trees: 60, homes: true});

test('an 18-hole links shares fairways between holes running side by side', () => {
 let total = 0;
 for (const seed of ['overhaul', 'S1', 'S3']) {
  const w = links(seed), shared = w.holes.filter(h => h.sharedFairway);
  assert.ok(shared.length >= 2, `${seed}: ${shared.length} holes share a fairway`);
  total += shared.length;
  for (const h of shared) assert.ok(h.length >= 250, `${seed}: a par 3 was widened`);
 }
 // The polish goal (26 October 2026) joins fewer, longer overlaps -- the
 // owner: "it shouldn't look forced" -- and counts only joins that really
 // touch (several earlier "shared" holes were bulges facing each other across
 // rough), so two to four holes a course share, not four to six; was
 // `total >= 10`.
 assert.ok(total >= 6, `only ${total} holes shared across three courses`);
});

// THE POLISH GOAL'S RULES FOR A SHARED FAIRWAY: never one-sided (a bulge
// toward a fairway that did not come to meet it), and never a sliver of rough
// between two fairways that nearly touch -- a join, or a clear strip.
test('a shared fairway always has a partner, and near fairways leave a strip or join', () => {
 for (const seed of ['overhaul', 'S1', 'S3']) {
  const w = links(seed), H = w.holes;
  const touches = (a, b) => {
   let slivers = 0, touch = 0;
   for (let z = (a.mowStart ?? 22); z < a.length - 10; z += 6) for (const side of [-1, 1]) {
    const wd = side < 0 ? a.leftWidth(z) : a.rightWidth(z);
    for (let t = wd + .5; t < wd + 12; t += .5) {
     const p = b.toLocal(a.toWorld({x: a.center(z) + side * t, z}));
     if (p.z < 0 || p.z > b.length) continue;
     const off = p.x - b.center(p.z);
     if (Math.abs(off) <= (off < 0 ? b.leftWidth(p.z) : b.rightWidth(p.z))) { if (t - wd < 1.5) touch++; else if (t - wd < 8) slivers++; break; }
    }
   }
   return {slivers, touch};
  };
  for (const h of H.filter(h => h.sharedFairway))
   assert.ok(H.some(o => o !== h && o.sharedFairway && touches(h, o).touch > 0), `${seed}: hole ${h.hole + 1} shares alone`);
  for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) {
   const {slivers} = touches(H[i], H[j]);
   assert.ok(slivers <= 3, `${seed}: holes ${i + 1} and ${j + 1} leave a sliver of rough at ${slivers} places`);
  }
 }
});

test('only a biome that asks for it shares fairways or routes side by side', () => {
 // The Links' region shares: the Scottish Links and, since phase 8c of the US
 // landscapes goal, the Oregon Dunes (Bandon's links).
 for (const [key, bio] of Object.entries(BIOMES)) if (regionOf(key) !== 'links') {
  assert.ok(!bio.sharedFairways && !bio.routeParallel && !bio.fairwayScale, `${key} shares`);
 }
 const w = generateWorld({seed: 'overhaul', biome: 'pacnw', holes: 18, trees: 60, homes: true});
 assert.equal(w.holes.filter(h => h.sharedFairway).length, 0);
});

test('a shared strip is fairway in the world, midway between the two holes', () => {
 const w = links('S3');
 let checked = 0;
 for (const h of w.holes.filter(h => h.sharedFairway)) {
  for (let z = h.length * .3; z < h.length * .7; z += 10) {
   for (const side of [-1, 1]) {
    const reach = side < 0 ? h.leftWidth(z) : h.rightWidth(z);
    if (reach < 40) continue;
    // Just inside the widened edge: fairway, not rough.
    const p = h.toWorld({x: h.center(z) + side * (reach - 3), z});
    const s = w.surface(p.x, p.z);
    assert.ok(['fairway', 'bunker', 'sand', 'water'].includes(s) || s === 'green', `hole ${w.holes.indexOf(h) + 1} at ${z | 0} m: ${s}`);
    checked++;
   }
  }
 }
 assert.ok(checked > 5, `only ${checked} widened stations found`);
});

test('sharing is reproducible and leaves a lone hole alone', () => {
 // A second, uncached build against the cached one; this one is written to
 // below, so it is never the cache's.
 const w = generateWorld({seed: 'S1', biome: 'seaside', holes: 18, trees: 60, homes: true});
 assert.deepEqual(w.holes.map(h => !!h.sharedFairway), links('S1').holes.map(h => !!h.sharedFairway));
 // A single hole has nobody to share with. The hole is one the world left
 // unshared: the game calls shareFairways once, on fresh holes, and a hole
 // already shared has lost its `_unshare` (the land-first finder may pair the
 // first hole; 6 December 2026, seed S1's was).
 const h = w.holes.find(o => !o.sharedFairway), before = h.leftWidth(h.length / 2);
 shareFairways([h], BIOMES.seaside.sharedFairways);
 assert.equal(h.leftWidth(h.length / 2), before);
});

// Round 7 of the far-landscape goal's shared fairways (generator 51): pot
// bunkers on a join's seam, so the shared ground still plays as two holes.
test('a shared fairway carries pot bunkers on its seam, wholly in the fairway', () => {
 let seen = 0;
 for (const seed of ['overhaul', 'LINKS-B']) {
  const w = links(seed);
  for (const h of w.holes) for (const b of h.bunkers.filter(b => b.seam)) {
   seen++;
   assert.ok(h.sharedFairway, `${seed}: hole ${h.hole + 1} has a seam bunker but shares nothing`);
   assert.ok(b.rx <= 2.6 && b.rz <= 2.6, `${seed}: a seam bunker ${b.rx.toFixed(1)} m across is no pot bunker`);
   const c = h.toWorld(b);
   assert.equal(w.surface(c.x, c.z), 'sand', `${seed}: hole ${h.hole + 1}'s seam bunker is not sand at its centre`);
   // Round it, a step outside the sand: the shared fairway.
   for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, q = h.toWorld({x: b.x + Math.cos(a) * (b.rx + 2.5), z: b.z + Math.sin(a) * (b.rz + 2.5)});
    assert.equal(w.surface(q.x, q.z), 'fairway', `${seed}: hole ${h.hole + 1}'s seam bunker is not ringed by fairway`);
   }
  }
 }
 assert.ok(seen >= 3, `only ${seen} seam bunkers on two courses`);
});
