import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, fairwayWidth, ROCK_RAG, DESERT_LAWN, FORMATION_CUT, FORMATION_FLOOR, FORMATION_SLOPE, FORMATION_FLAT, FORMATION_BAND, FORMATION_EASE, FOOT, FORMATION_FOOT as FORMATION_FOOT_KIND, DESERT_FOOT} from '../src/course.js';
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
const pair = (biome, seed = SEED) => [generateWorld({seed, biome, holes: 9}), generateWorld({seed, biome, holes: 9, ragOff: true})];
// Every point 1.5 m apart across, 3 m along, out to 70 m either side of each hole's centre line.
function* samples(w) {
 for (const h of w.holes) for (let z = -20; z <= h.length + 20; z += 3) for (let dx = -70; dx <= 70; dx += 1.5) {
  const q = h.toWorld({x: h.center(Math.min(h.length, Math.max(0, z))) + dx, z});
  if (Math.abs(q.x) < w.halfX && Math.abs(q.z) < w.halfZ) yield q;
 }
}
// Within two texels (3.5 m: the bake raises a texel a texel from the block, the filter reads it a
// texel further) of another hole's tee block (its bonus at CARRY_NOSE_OPEN or more).
function besideBlock(w, q, n) {
 const t = 2 * w.wild.ex / w.wild.Sx;
 for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
  const x = q.x + a * t, z = q.z + b * t, m = w.nearest(x, z);
  if (m.h !== n.h && w.carryBonus(x, z, m) >= CARRY_NOSE_OPEN - 1e-6) return true;
 }
 return false;
}
// Within a texel of a point whose nearest hole is another.
function meetsOther(w, q, n) {
 const t = 2 * w.wild.ex / w.wild.Sx;
 for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (w.nearest(q.x + a * t, q.z + b * t).h !== n.h) return true;
 return false;
}
// Past a formation's line beside the nearest hole (generator 137, course.js `footAt`): the hole has
// a line on that side and the point lies past it (less the line's own ramp) and within the strip's
// depth (FOOT.depth + FOOT.fade), along the hole from its mown start to its green's end; for rock
// (`rock`), only to where the opened rock fades out short of the green (a green's length and
// FOOT.along short of its last 2 x FOOT.along), so the rock's keep-back from the green is pinned.
// Since generator 141 on the deserts (course.js DESERT_FOOT) the lawn, not rock, is also past the
// foot where it lies within the floor's ramp of its cap: the line read from the rock as shown
// (`h.lawnLimit`) less DESERT_FOOT.gap. Measured from the hole's centre line, not from the corridor
// envelope (a par three's envelope stands about 6 m past its mown edge: step 0, hole index 5).
function pastFoot(w, q, rock = false) {
 const n = w.nearest(q.x, q.z), h = n.h;
 if (!rock && h?.lawnLimit) {
  const z = n.p.z, off = n.p.x - h.center(Math.min(h.length, Math.max(0, z))), ll = h.lawnLimit(off < 0 ? -1 : 1, z);
  if (Number.isFinite(ll) && Math.abs(off) >= ll - DESERT_FOOT.gap - w.landform.gates.floor.ramp / 2 - .25) return true;
 }
 if (!h?.rockLimit) return false;
 const z = n.p.z, mow = h.mowStart ?? h.fairwayStart ?? 22, green = (h.greenSize ?? 17) * (h.greenAspect ?? 1.17);
 if (z < mow || z > (rock ? h.length - green - FOOT.along : h.length)) return false;
 const off = n.p.x - h.center(Math.min(h.length, Math.max(0, z))), lim = h.rockLimit(off < 0 ? -1 : 1, z), t = Math.abs(off) - lim;
 return Number.isFinite(lim) && t >= -FOOT.ramp / 2 && t <= FOOT.depth + FOOT.fade;
}

test('bare rock only ever steps back from play, and does somewhere (rock held back: California Coast, Redwood Coast, Desert Mountain)', () => {
 for (const biome of ['calcoast', 'redwood', 'dmountain']) {
  const [on, off] = pair(biome);
  // Their rock is outcrop and cliff top (FORMATION_FLAT, generator 136): no hole's semi-rough is cut.
  if (FORMATION_FLAT.has(biome)) assert.ok(!on.holes.some(h => h.rockLimit), `${biome}: a semi-rough cut on flat rock`);
  let rock = 0, gone = 0, foot = 0;
  for (const q of samples(on)) {
   const a = on.surface(q.x, q.z), b = off.surface(q.x, q.z);
   if (HARD_GROUND.has(a)) {
    rock++;
    // Since 137 a desert's formation comes down to the line beside its hole (`pastFoot`): there
    // only, the rock may stand nearer than its gate held it.
    if (b !== a && pastFoot(on, q, true)) { foot++; continue; }
    assert.equal(b, a, `${biome}: rock at ${q.x.toFixed(1)},${q.z.toFixed(1)} is ${b} without the rag`);
   }
   else if (HARD_GROUND.has(b)) gone++;
  }
  if (biome === 'dmountain') assert.ok(foot > 0, `${biome}: the formation came down to its line nowhere`);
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
  const lf = on.landform, readers = on.wildGates, kinds = new Set(Object.values(lf.kinds));
  // Since 137 the readers' gates for a desert's floor and rock are open, the whole gate (the floor's
  // lowered one) baked into the byte; waste keeps its 133 gate.
  const soft = Object.keys(lf.kinds).filter(ch => !HARD_GROUND.has(lf.kinds[ch]) && readers[ch].near < lf.gates[ch].near);
  assert.deepEqual(soft, ['floor'], `${biome}: the floor's gate taken off the readers`);
  for (const ch of Object.keys(lf.kinds)) if (HARD_GROUND.has(lf.kinds[ch])) assert.ok(readers[ch].near < -100, `${biome}: the rock's gate taken off the readers`);
  // The floor's lowering (course.js `desertLawnOf`) and its lowered gate, which the byte holds.
  const L = Math.min(DESERT_LAWN.in, lf.gates.floor.near - DESERT_LAWN.near), low = {floor: {...lf.gates.floor, near: lf.gates.floor.near - L}};
  // The least distance past the envelope a soft kind's 0.5 can lie (the minimum lawn).
  const least = Math.min(...soft.map(ch => DESERT_LAWN.near + low[ch].ramp / 2));
  // The 132 line's least distance (the floor's or the lowest soft gate's middle) and the bounds.
  const line = Math.min(...soft.map(ch => lf.gates[ch].near + lf.gates[ch].ramp / 2));
  let lawnOn = 0, lawnOff = 0, narrower = 0, wider = 0, nose = 0, noseIn = 0, noseDiff = 0, footMoved = 0, blockEdge = 0, rim = 0;
  for (const q of samples(on)) {
   const a = on.surface(q.x, q.z), b = off.surface(q.x, q.z), n = on.nearest(q.x, q.z), cb = on.carryBonus(q.x, q.z, n);
   if (a === 'rough') lawnOn++;
   if (b === 'rough') lawnOff++;
   if (b === 'rough' && kinds.has(a)) narrower++;
   if (a === 'rough' && kinds.has(b)) wider++;
   // Hard ground never nearer than the even band, but past a formation's line (since 137); there
   // the ground between the line and the rock is the floor (FORMATION_FOOT), so the lawn's own
   // bounds below are not read.
   if (HARD_GROUND.has(a) && b !== a && !pastFoot(on, q, true)) assert.fail(`${biome}: rock at ${q.x.toFixed(1)},${q.z.toFixed(1)} is ${b} on the even band`);
   if (pastFoot(on, q)) { if (a !== b) footMoved++; continue; }
   if (cb > 0) {
    nose++;
    // Round the tees (the bonus at its cap): never rough where 133 had desert, the kind as at 133
    // wherever both are desert; desert where 133 had rough (a texel past the tip's rim, the bake
    // keeping the tee block's desert through the filter) is counted with the rim's changes.
    if (cb >= CARRY_NOSE_OPEN - 1e-6) {
     noseIn++;
     // Since 137 the floor's gate is in its byte, read through the texels' filter: where the block
     // meets another hole's ground (the bonus jumps there), its rim may read lawn up to a texel in.
     // Counted (at most 1% of the block's points), not held.
     if (kinds.has(b) && a !== b && meetsOther(on, q, n)) { rim++; continue; }
     if (kinds.has(b)) assert.equal(a, b, `${biome}: round the tees at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
     else if (a !== b) noseDiff++;
    } else if (a !== b) noseDiff++;
    continue;
   }
   // Since 137 the floor's gate is in its byte, read through the texels' filter: where another
   // hole's tee block meets this hole's lawn (the bonus jumps there), the block's desert reaches up
   // to two texels across. Those points are counted (at most 2% of the lawn), not held to its bounds.
   if (kinds.has(a) && !HARD_GROUND.has(a) && (n.d < least - .25 || n.d < line - L - .25) && besideBlock(on, q, n)) { blockEdge++; continue; }
   if (kinds.has(a) && !HARD_GROUND.has(a)) {
    // The minimum lawn, and the inward bound: never nearer than L in of the 132 line.
    assert.ok(n.d >= least - .25, `${biome}: ${a} ${n.d.toFixed(2)} m past the envelope at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
    assert.ok(n.d >= line - L - .25, `${biome}: ${a} more than ${L} m in at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
   }
   // The outward bound: lawn no farther than reach - L past the 132 line (the waste's own reach aside).
   if (a === 'rough' && kinds.has(b) && !HARD_GROUND.has(b) && !HARD_GROUND.has(off.surface(q.x, q.z))) assert.ok(n.d <= Math.max(...soft.map(ch => lf.gates[ch].near + lf.gates[ch].ramp)) + ROCK_RAG.reach - L + .25, `${biome}: lawn ${n.d.toFixed(1)} m out at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
  }
  const ratio = lawnOn / lawnOff;
  t.diagnostic(`${biome}: lawn ${(100 * (ratio - 1)).toFixed(1)}% against the even band; narrower at ${narrower}, wider at ${wider} samples; nose ${noseDiff} of ${nose} moved; past a formation's line ${footMoved} moved; a texel from another hole's tee block ${blockEdge}; a block's rim by another hole ${rim} of ${noseIn}`);
  assert.ok(blockEdge <= .02 * lawnOn, `${biome}: ${blockEdge} points by another hole's tee block`);
  assert.ok(rim <= .01 * noseIn, `${biome}: ${rim} of ${noseIn} block points by another hole read lawn`);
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
test('on the Badlands the semi-rough and the fairway stop at the formation\'s foot, the fairway never under its floor', t => {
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
 // and since 137 its edge FORMATION_BAND short of the line unless the floor holds it (each join a
 // smooth min or max, so within a quarter of FORMATION_EASE of the plain one); and a band of
 // semi-rough at least FORMATION_BAND wide always wraps it (the owner, 9 December 2026: "B: Always
 // keep a thin band of semi-rough round the fairway; the fairway narrows more").
 const semi = on.settings?.semiRough ?? on.holes[0].settings.semiRough, slack = FORMATION_EASE / 4 + 1e-6;
 let rows = 0, floor = 0, narrowedRows = 0, narrowedAll = 0, overRock = 0;
 for (const h of on.holes) for (let z = (h.mowStart ?? h.fairwayStart ?? 22); z <= h.length; z += 1) for (const side of [-1, 1]) {
  const was = fairwayWidth(h, z, 0, side, true), now = fairwayWidth(h, z, 0, side);
  if (!(was > 0)) continue;
  rows++;
  assert.ok(now <= was + 1e-9 && now >= was * FORMATION_FLOOR - 1e-9, `hole ${h.hole} z ${z}: ${now.toFixed(2)} of ${was.toFixed(2)}`);
  assert.ok(fairwayWidth(h, z, semi, side) - now >= Math.min(semi, FORMATION_BAND) - 1e-6, `hole ${h.hole} z ${z}: the band is ${(fairwayWidth(h, z, semi, side) - now).toFixed(2)} m`);
  if (now < was - 1e-9) narrowedAll++;
  // Since generator 139 the cut comes before the rounded ends (course.js `formationWidth`), so in the
  // ends (the first and last 12 m, where either cap is under 1) the width is the cut width times the
  // cap, not the capped width cut: held above (never wider, never under the floor), not to `plain`.
  if (now < was - 1e-9 && z >= (h.mowStart ?? h.fairwayStart ?? 22) + 12 && z <= h.length - 12) {
   narrowedRows++;
   const lim = h.rockLimit(side, z), plain = Math.max(was * FORMATION_FLOOR, Math.min(was, lim - FORMATION_BAND));
   assert.ok(Math.abs(now - plain) <= slack, `hole ${h.hole} z ${z}: the edge ${now.toFixed(2)} against ${plain.toFixed(2)}`);
   if (was * FORMATION_FLOOR > lim - FORMATION_BAND) floor++;
   if (fairwayWidth(h, z, semi, side) > lim + 1e-6) overRock++;
  }
 }
 t.diagnostic(`badlands: ${rows} rows, ${narrowedAll} narrowed (${narrowedRows} between the rounded ends), the floor holds on ${floor}, the band over the line on ${overRock}`);
 assert.ok(rows > 0 && floor < narrowedRows, `rows ${rows}, at the floor ${floor}`);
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
// Desert Mountain on seed '2' since generator 144 (piece 6, part 4, step 3a): on `FAIRWAY` its one
// formation hole (index 5, a par 3) has a deep green since then, its apron is narrower, and no row's
// line came inside the semi-rough's even edge, so the case went unread (0 rows). Seed '2' is the one
// tests/smooth-edges reads for the desert's cut: the shown rock stands inside the even edge there
// (hole index 6), and this test counts those rows (`steps`) and asserts them.
const FORMATION_SEED = {dmountain: '2'};
test('the semi-rough follows a formation\'s foot in a smooth line, never on the rock, on any landscape with formations', t => {
 for (const biome of ['badlands', 'mountains', 'dmountain']) {
  const [on, off] = pair(biome, FORMATION_SEED[biome]);
  const lf = off.landform, chs = ['a', 'b', 'c'].filter(ch => off.wild?.[ch] && HARD_GROUND.has(lf.kinds?.[ch]));
  // Since generator 141 a desert's semi-rough is read against the rock as shown (the baked bytes:
  // rock its gate holds back and never shows may lie under the even semi-rough; course.js DESERT_FOOT).
  const shownRock = (x, z) => Math.abs(x) >= on.wild.ex || Math.abs(z) >= on.wild.ez ? 0 : Math.max(...chs.map(ch => wildAt(on.wild, ch, x, z)));
  const rawRock = (x, z) => Math.abs(x) >= off.wild.ex || Math.abs(z) >= off.wild.ez ? 0 : Math.max(...chs.map(ch => wildAt(off.wild, ch, x, z)));
  const desert = on.holes.some(h => h.rockDesert), rock = desert ? shownRock : rawRock;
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
    // Not mown on the rock: the semi-rough beside the fairway (its rounded ends and the rows where the
    // band round a fairway the floor holds is mown past the line aside: since 137 the rock yields
    // under that band).
    if (outer <= l0 + 1e-6) for (let d = 0; d < outer - .01; d += .5) {
     const q = h.toWorld({x: h.center(z) + side * d, z});
     assert.ok(rock(q.x, q.z) < FORMATION_CUT, `${biome} hole ${h.hole} z ${z}: mown ${d.toFixed(1)} m out on the rock`);
    }
   }
  }
  // A desert's semi-rough is cut only where shown rock stands inside its even edge.
  t.diagnostic(`${biome} ${FORMATION_SEED[biome] ?? SEED}: ${steps} rows with the line inside the semi-rough's even edge, ${cut} cut`);
  assert.ok((desert || cut > 0) && steps > 0, `${biome}: the line inside the semi-rough on ${steps} rows, cut on ${cut}`);
 }
});

// THE ROCK IS NOT TOUCHED (generator 139; course.js, the strip at a standing formation's foot): on
// the Badlands and Mountain the soft ground laid at the line (137) and at both ends of every hole
// (139) is joined into its own kind's byte only, so wherever neither twin is mown, sand or water, the
// ground is rock with the step exactly where it is rock without it, the same kind.
test('on a standing record the strip never moves the rock (the Badlands, Mountain)', t => {
 const mown = new Set(['semi', 'fairway', 'fringe', 'green', 'tee', 'sand', 'water']);
 for (const biome of ['badlands', 'mountains']) {
  const [on, off] = pair(biome);
  let rock = 0, soft = 0;
  for (const q of samples(on)) {
   const a = on.surface(q.x, q.z), b = off.surface(q.x, q.z);
   if (mown.has(a) || mown.has(b)) continue;
   if (HARD_GROUND.has(a) || HARD_GROUND.has(b)) { rock++; assert.equal(a, b, `${biome}: ${a} with the step, ${b} without, at ${q.x.toFixed(1)},${q.z.toFixed(1)}`); }
   else if (a === FORMATION_FOOT_KIND[biome] && b !== a) soft++;
  }
  t.diagnostic(`${biome}: ${rock} rock samples alike; the strip laid on ${soft} more`);
  assert.ok(rock > 0 && soft > 0, `${biome}: rock ${rock}, strip ${soft}`);
 }
});

// Mountain's crag walls never stand under a fairway (measured at generator 135: 0 fairway samples on
// the formation's rock over 3 seeds at 9 and 18 holes), so until 137 its fairways were never
// narrowed. Since 137 a fairway stops FORMATION_BAND short of the line, joined by a smooth min over
// FORMATION_EASE, so it narrows a little where a crag stands within that of its edge, never more
// than to the line less the band. Pinned.
test('on Mountain no fairway lies on a formation, and none narrows but short of a crag', () => {
 const w = generateWorld({seed: SEED, biome: 'mountains', holes: 9}), lf = w.landform;
 const chs = ['a', 'b', 'c'].filter(ch => w.wild?.[ch] && HARD_GROUND.has(lf.kinds?.[ch]));
 assert.ok(chs.length, 'the crag rock\'s channel');
 for (const h of w.holes) for (let z = (h.mowStart ?? h.fairwayStart ?? 22); z <= h.length; z += 2) for (const side of [-1, 1]) {
  const was = fairwayWidth(h, z, 0, side, true), now = fairwayWidth(h, z, 0, side);
  if (now < was - 1e-9) assert.ok(h.rockLimit(side, z) - FORMATION_BAND < was + FORMATION_EASE, `hole ${h.hole} z ${z}: narrowed with no crag near`);
  for (let d = 0; d < was; d += 1) {
   const q = h.toWorld({x: h.center(z) + side * d, z});
   if (Math.abs(q.x) < w.wild.ex && Math.abs(q.z) < w.wild.ez) assert.ok(Math.max(...chs.map(ch => wildAt(w.wild, ch, q.x, q.z))) < FORMATION_CUT, `hole ${h.hole} z ${z}: fairway on the crag`);
  }
 }
});
