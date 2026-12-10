import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, fairwayWidth, ROCK_RAG, DESERT_LAWN, FORMATION_CUT, FORMATION_FLOOR, FORMATION_SLOPE, FORMATION_FLAT} from '../src/course.js';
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
  // Their rock is outcrop and cliff top (FORMATION_FLAT, generator 136): no hole's semi-rough is cut.
  if (FORMATION_FLAT.has(biome)) assert.ok(!on.holes.some(h => h.rockLimit), `${biome}: a semi-rough cut on flat rock`);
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

// Since generator 135 (the owner, the work page, 9 December 2026: "on places where the semi rough
// may be going up a rock face like a mountain on badlands or desert the semi rough and fairway should
// conform to the foot of that rock face") the fairway gives way to the formation too, never under
// FORMATION_FLOOR of its width at that point: it only ever shrinks, only past the rock's foot.
test('on the Badlands the semi-rough and the fairway stop at the formation\'s foot, the fairway never under its floor', () => {
 const [on, off] = pair('badlands');
 const ch = Object.keys(on.landform.kinds).find(k => HARD_GROUND.has(on.landform.kinds[k]));
 assert.ok(ch && on.wild[ch], 'the formation rock\'s channel');
 let cut = 0, fair = 0, narrowed = 0;
 for (const q of samples(on)) {
  const a = on.surface(q.x, q.z), b = off.surface(q.x, q.z);
  if (a === 'fairway' || b === 'fairway') fair++;
  // The fairway only shrinks, and only where its own hole has met a formation.
  if (a === 'fairway') assert.equal(b, 'fairway', `fairway grew at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
  else if (b === 'fairway') { narrowed++; assert.ok(on.nearest(q.x, q.z).h.rockLimit, `fairway lost off a formation at ${q.x.toFixed(1)},${q.z.toFixed(1)}`); }
  // The semi-rough beside the fairway on the formation's rock: no longer mown.
  if (b === 'semi' && a !== 'semi') cut++;
  if (a === 'semi' && Math.abs(q.x) < on.wild.ex && Math.abs(q.z) < on.wild.ez) {
   const n = on.nearest(q.x, q.z);
   // Beside a fairway (not the green's collar, nor the cut's rounded ends): never on the rock.
   if (n.p.z > (n.h.mowStart ?? n.h.fairwayStart ?? 22) + 2 && n.p.z < n.h.length - 30) assert.ok(wildAt(on.wild, ch, q.x, q.z) < .5 || off.surface(q.x, q.z) !== 'semi',
    `semi on the formation at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
  }
 }
 assert.ok(fair > 0, 'fairway sampled');
 assert.ok(cut > 0, 'the semi-rough gave way to a formation somewhere');
 assert.ok(narrowed > 0, 'the fairway gave way to a formation somewhere');
 // Every row of every hole: the fairway at least FORMATION_FLOOR of its uncut width, never wider,
 // and its edge at the rock's foot unless the floor holds it.
 let rows = 0, floor = 0;
 for (const h of on.holes) for (let z = (h.mowStart ?? h.fairwayStart ?? 22); z <= h.length; z += 1) for (const side of [-1, 1]) {
  const was = fairwayWidth(h, z, 0, side, true), now = fairwayWidth(h, z, 0, side);
  if (!(was > 0)) continue;
  rows++;
  assert.ok(now <= was + 1e-9 && now >= was * FORMATION_FLOOR - 1e-9, `hole ${h.hole} z ${z}: ${now.toFixed(2)} of ${was.toFixed(2)}`);
  if (now < was - 1e-9) {
   const lim = h.rockLimit(side, z);
   if (now > lim + 1e-6) { floor++; assert.ok(Math.abs(now - was * FORMATION_FLOOR) < 1e-6, `hole ${h.hole} z ${z}: past the foot but not at the floor`); }
   else assert.ok(Math.abs(now - lim) < 1e-6, `hole ${h.hole} z ${z}: the edge ${now.toFixed(2)} is not the foot ${lim.toFixed(2)}`);
  }
 }
 assert.ok(rows > 0 && floor < rows, `rows ${rows}, at the floor ${floor}`);
 assert.ok(ROCK_RAG.reach > 0);
});

// SMOOTHLY, TO THE FOOT, ON ANY LANDSCAPE (generator 136; the owner, the work page, 9 December 2026:
// "when a rock formation (on any biome) meets semi rough, smoothly contour the semi rough for the
// hole to the foot of the rock formation."). On every landscape whose rock is formations (the
// Badlands, Mountain, Desert Mountain: Desert Resort's holes meet none on this seed) the limit the
// semi-rough and the fairway follow turns in no faster than FORMATION_SLOPE metres a metre along the
// hole, and neither is mown on the rock's own field (read off the twin without the step, whose bytes
// are the field before any gate's rag) at the rows the limit was measured on (tests/semi-band holds
// the setting's width wherever the limit does not reach in).
test('the semi-rough follows a formation\'s foot in a smooth line, never on the rock, on any landscape with formations', () => {
 for (const biome of ['badlands', 'mountains', 'dmountain']) {
  const [on, off] = pair(biome);
  const lf = off.landform, chs = ['a', 'b', 'c'].filter(ch => off.wild?.[ch] && HARD_GROUND.has(lf.kinds?.[ch]));
  const rock = (x, z) => Math.abs(x) >= off.wild.ex || Math.abs(z) >= off.wild.ez ? 0 : Math.max(...chs.map(ch => wildAt(off.wild, ch, x, z)));
  const semi = on.settings?.semiRough ?? on.holes[0].settings.semiRough;
  let cut = 0, steps = 0;
  for (const h of on.holes) {
   if (!h.rockLimit) continue;
   for (let z = (h.mowStart ?? h.fairwayStart ?? 22); z <= h.length; z += 1) for (const side of [-1, 1]) {
    const outer0 = fairwayWidth(h, z, semi, side, true), outer = fairwayWidth(h, z, semi, side), inner = fairwayWidth(h, z, 0, side);
    if (!(outer0 > 0)) continue;
    const l0 = h.rockLimit(side, z), l1 = h.rockLimit(side, z + 1);
    // The line turns in no faster than its slope, wherever it is the semi-rough's edge.
    if (Number.isFinite(l0) && Number.isFinite(l1) && Math.min(l0, l1) < outer0) { steps++; assert.ok(Math.abs(l1 - l0) <= FORMATION_SLOPE + 1e-6, `${biome} hole ${h.hole} z ${z}: the limit moves ${Math.abs(l1 - l0).toFixed(2)} m in a metre`); }
    if (outer < outer0 - 1e-6) cut++;
    // Not mown on the rock: the semi-rough beside the fairway (its rounded ends and the floor's rows
    // aside, where the fairway is held at FORMATION_FLOOR on the rock's edge).
    if (inner > fairwayWidth(h, z, 0, side, true) * FORMATION_FLOOR + 1e-6 || inner === fairwayWidth(h, z, 0, side, true)) for (let d = 0; d < outer - .01; d += .5) {
     const q = h.toWorld({x: h.center(z) + side * d, z});
     assert.ok(rock(q.x, q.z) < FORMATION_CUT, `${biome} hole ${h.hole} z ${z}: mown ${d.toFixed(1)} m out on the rock`);
    }
   }
  }
  assert.ok(cut > 0 && steps > 0, `${biome}: the semi-rough cut on ${cut} rows`);
 }
});

// Mountain's crag walls never stand under a fairway (measured at generator 135: 0 fairway samples on
// the formation's rock over 3 seeds at 9 and 18 holes), so its fairways are never narrowed. Pinned.
test('on Mountain no fairway lies on a formation, so none is narrowed', () => {
 const w = generateWorld({seed: SEED, biome: 'mountains', holes: 9}), lf = w.landform;
 const chs = ['a', 'b', 'c'].filter(ch => w.wild?.[ch] && HARD_GROUND.has(lf.kinds?.[ch]));
 assert.ok(chs.length, 'the crag rock\'s channel');
 for (const h of w.holes) for (let z = (h.mowStart ?? h.fairwayStart ?? 22); z <= h.length; z += 2) for (const side of [-1, 1]) {
  const was = fairwayWidth(h, z, 0, side, true);
  assert.equal(fairwayWidth(h, z, 0, side), was, `hole ${h.hole} z ${z}: narrowed`);
  for (let d = 0; d < was; d += 1) {
   const q = h.toWorld({x: h.center(z) + side * d, z});
   if (Math.abs(q.x) < w.wild.ex && Math.abs(q.z) < w.wild.ez) assert.ok(Math.max(...chs.map(ch => wildAt(w.wild, ch, q.x, q.z))) < FORMATION_CUT, `hole ${h.hole} z ${z}: fairway on the crag`);
  }
 }
});
