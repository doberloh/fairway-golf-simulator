import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, ROCK_RAG} from '../src/course.js';
import {wildAt} from '../src/landforms.js';
import {HARD_GROUND, CARRY_NOSE_OPEN} from '../src/carry-ground.js';

// RAGGED ROCK AND LAWN EDGES, AND THE FORMATION OVER THE FIRST CUT (generator 133; piece 6, part 2,
// step 4; course.js ROCK_RAG, formationCut). Each course against itself with the step switched off
// (`ragOff`, a caller's switch: the same land, holes and tees). The owner's rules, as checks:
// bare rock never comes nearer play ("bare rock should stay back from the fairways", 8 December
// 2026); a desert keeps its lawn ("A: Yes, the deserts keep their lawns") and no rough comes round
// its tees; on the Badlands the first cut gives way to the formation ("A: Yes: the first cut gives
// way to the formation, so the rock comes down to its base", 9 December 2026) and the fairway stays.
const SEED = 'FAIRWAY';
const pair = biome => [generateWorld({seed: SEED, biome, holes: 9}), generateWorld({seed: SEED, biome, holes: 9, ragOff: true})];
// Every point 1.5 m apart across, 3 m along, out to 70 m either side of each hole's centre line.
function* samples(w) {
 for (const h of w.holes) for (let z = -20; z <= h.length + 20; z += 3) for (let dx = -70; dx <= 70; dx += 1.5) {
  const q = h.toWorld({x: h.center(Math.min(h.length, Math.max(0, z))) + dx, z});
  if (Math.abs(q.x) < w.halfX && Math.abs(q.z) < w.halfZ) yield q;
 }
}

test('bare rock only ever steps back from play, and does somewhere (rock held back: California Coast, Redwood Coast, Desert Mountain)', () => {
 for (const biome of ['calcoast', 'redwood', 'dmountain']) {
  const [on, off] = pair(biome);
  let rock = 0, gone = 0;
  for (const q of samples(on)) {
   const a = on.surface(q.x, q.z), b = off.surface(q.x, q.z);
   if (HARD_GROUND.has(a)) { rock++; assert.equal(b, a, `${biome}: rock at ${q.x.toFixed(1)},${q.z.toFixed(1)} is ${b} without the rag`); }
   else if (HARD_GROUND.has(b)) gone++;
  }
  assert.ok(gone > 0, `${biome}: the rag stepped the rock back nowhere (${rock} rock samples)`);
 }
});

test('a desert keeps every metre of its lawn, widens it in places, and its tees stay on desert', () => {
 for (const biome of ['dmountain', 'dresort']) {
  const [on, off] = pair(biome);
  assert.ok(on.wild.f && !off.wild.f, `${biome}: the floor's byte`);
  let lawn = 0, wider = 0, nose = 0;
  for (const q of samples(on)) {
   const a = on.surface(q.x, q.z), b = off.surface(q.x, q.z);
   if (b === 'rough') { lawn++; assert.equal(a, 'rough', `${biome}: lawn at ${q.x.toFixed(1)},${q.z.toFixed(1)} is ${a} with the rag`); }
   else if (a === 'rough') wider++;
   if (on.carryBonus(q.x, q.z) >= CARRY_NOSE_OPEN - 1e-6) { nose++; assert.equal(a, b, `${biome}: round the tees at ${q.x.toFixed(1)},${q.z.toFixed(1)}`); }
  }
  assert.ok(lawn > 0 && wider > 0 && nose > 0, `${biome}: lawn ${lawn}, widened ${wider}, nose ${nose}`);
 }
});

test('on the Badlands the first cut stops at the formation, and the fairway does not move', () => {
 const [on, off] = pair('badlands');
 const ch = Object.keys(on.landform.kinds).find(k => HARD_GROUND.has(on.landform.kinds[k]));
 assert.ok(ch && on.wild[ch], 'the formation rock\'s channel');
 let cut = 0, fair = 0;
 for (const q of samples(on)) {
  const a = on.surface(q.x, q.z), b = off.surface(q.x, q.z);
  if (b === 'fairway' || a === 'fairway') { fair++; assert.equal(a, b, `fairway at ${q.x.toFixed(1)},${q.z.toFixed(1)}`); }
  // The first cut beside the fairway on the formation's rock: no longer mown.
  if (b === 'semi' && a !== 'semi') cut++;
  if (a === 'semi' && Math.abs(q.x) < on.wild.ex && Math.abs(q.z) < on.wild.ez) {
   const n = on.nearest(q.x, q.z);
   // Beside a fairway (not the green's collar, nor the cut's rounded ends): never on the rock.
   if (n.p.z > (n.h.mowStart ?? n.h.fairwayStart ?? 22) + 2 && n.p.z < n.h.length - 30) assert.ok(wildAt(on.wild, ch, q.x, q.z) < .5 || off.surface(q.x, q.z) !== 'semi',
    `semi on the formation at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
  }
 }
 assert.ok(fair > 0, 'fairway sampled');
 assert.ok(cut > 0, 'the first cut gave way to a formation somewhere');
 assert.ok(ROCK_RAG.reach > 0);
});
