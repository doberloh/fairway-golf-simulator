import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, ROCK_RAG, DESERT_LAWN} from '../src/course.js';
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

// THE DESERT LAWN'S EDGE MOVES IN AS WELL AS OUT (generator 134; course.js DESERT_LAWN; the owner,
// the work page, 9 December 2026: "B: Let the edge move in as well as out (less lawn in places and
// more desert; a stronger effect, about the same grass as before)"). Against the even band (`ragOff`,
// the lawn as at generator 132): the soft desert's edge lies between L in and reach - L out of the
// 132 line; the minimum lawn holds (no soft desert within the lowered gate's middle of the corridor
// envelope, outside a nose); hard ground never nearer; the tees as at 133; the lawn's area within 5%.
test('a desert lawn\'s edge moves in and out within its bounds, keeps its minimum, its area and its tees', t => {
 for (const biome of ['dmountain', 'dresort']) {
  const [on, off] = pair(biome);
  assert.ok(on.wild.f && !off.wild.f, `${biome}: the floor's byte`);
  const lf = on.landform, low = on.wildGates, kinds = new Set(Object.values(lf.kinds));
  const soft = Object.keys(lf.kinds).filter(ch => !HARD_GROUND.has(lf.kinds[ch]) && low[ch].near < lf.gates[ch].near);
  // The floor alone is lowered (the lawn's edge; waste lies beyond it and keeps its 133 gate).
  assert.deepEqual(soft, ['floor'], `${biome}: the floor lowered`);
  const L = lf.gates[soft[0]].near - low[soft[0]].near;
  for (const ch of soft) assert.equal(lf.gates[ch].near - low[ch].near, L, `${biome}: one lowering`);
  // The least distance past the envelope a soft kind's 0.5 can lie (the minimum lawn).
  const least = Math.min(...soft.map(ch => DESERT_LAWN.near + low[ch].ramp / 2));
  // The 132 line's least distance (the floor's or the lowest soft gate's middle) and the bounds.
  const line = Math.min(...soft.map(ch => lf.gates[ch].near + lf.gates[ch].ramp / 2));
  let lawnOn = 0, lawnOff = 0, narrower = 0, wider = 0, nose = 0, noseIn = 0, noseDiff = 0;
  for (const q of samples(on)) {
   const a = on.surface(q.x, q.z), b = off.surface(q.x, q.z), n = on.nearest(q.x, q.z), cb = on.carryBonus(q.x, q.z, n);
   if (a === 'rough') lawnOn++;
   if (b === 'rough') lawnOff++;
   if (b === 'rough' && kinds.has(a)) narrower++;
   if (a === 'rough' && kinds.has(b)) wider++;
   // Hard ground never nearer than the even band.
   if (HARD_GROUND.has(a)) assert.equal(b, a, `${biome}: rock at ${q.x.toFixed(1)},${q.z.toFixed(1)} is ${b} on the even band`);
   if (cb > 0) {
    nose++;
    // Round the tees (the bonus at its cap): never rough where 133 had desert, the kind as at 133
    // wherever both are desert; desert where 133 had rough (a texel past the tip's rim, the bake
    // keeping the tee block's desert through the filter) is counted with the rim's changes.
    if (cb >= CARRY_NOSE_OPEN - 1e-6) {
     noseIn++;
     if (kinds.has(b)) assert.equal(a, b, `${biome}: round the tees at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
     else if (a !== b) noseDiff++;
    } else if (a !== b) noseDiff++;
    continue;
   }
   if (kinds.has(a) && !HARD_GROUND.has(a)) {
    // The minimum lawn, and the inward bound: never nearer than L in of the 132 line.
    assert.ok(n.d >= least - .25, `${biome}: ${a} ${n.d.toFixed(2)} m past the envelope at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
    assert.ok(n.d >= line - L - .25, `${biome}: ${a} more than ${L} m in at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
   }
   // The outward bound: lawn no farther than reach - L past the 132 line (the waste's own reach aside).
   if (a === 'rough' && kinds.has(b) && !HARD_GROUND.has(b) && !HARD_GROUND.has(off.surface(q.x, q.z))) assert.ok(n.d <= Math.max(...soft.map(ch => lf.gates[ch].near + lf.gates[ch].ramp)) + ROCK_RAG.reach - L + .25, `${biome}: lawn ${n.d.toFixed(1)} m out at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
  }
  const ratio = lawnOn / lawnOff;
  t.diagnostic(`${biome}: lawn ${(100 * (ratio - 1)).toFixed(1)}% against the even band; narrower at ${narrower}, wider at ${wider} samples; nose ${noseDiff} of ${nose} moved`);
  assert.ok(narrower > 0 && wider > 0 && noseIn > 0, `${biome}: narrower ${narrower}, wider ${wider}, nose ${noseIn}`);
  assert.ok(Math.abs(ratio - 1) <= .05, `${biome}: the lawn's area ${(100 * (ratio - 1)).toFixed(1)}% against the even band`);
  // The nose's rim reads the old gate through the bake's texels: almost everywhere as at 133.
  assert.ok(noseDiff <= .02 * nose, `${biome}: ${noseDiff} of ${nose} nose samples moved`);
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
