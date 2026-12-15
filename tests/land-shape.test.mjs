// The land model (piece 6, part 1; src/land-shape.js): seeded and repeatable,
// flat when both reliefs are 0, valleys on each land-first landscape,
// no NaN over the search box, macro + micro the whole land, and `moved`
// moving everything together.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {biomeOf} from '../src/biomes.js';
import {landModel, moved, RELIEF} from '../src/land-shape.js';
import {readLand} from '../src/land-read.js';
import {tideMarshOf, rangeShareOf, formationShareOf, landformOf} from '../src/landforms.js';

// Every land-first landscape: the first three, batch (a)'s four since generator 114, the
// Pacific Northwest since 115, Florida Palms, Desert Resort and Hawaiian Resort since 116, and
// Lowcountry and Gulf since 117, and the Badlands since 125.
const LANDS = Object.keys(RELIEF);
assert.deepEqual(['parkland', 'seaside', 'dmountain', 'northwoods', 'redwood', 'southpines', 'prairie', 'pacnw', 'flpalms', 'dresort', 'hiresort', 'lowgulf', 'badlands', 'calcoast', 'mountains'].filter(b => !LANDS.includes(b)), [], 'a land-first landscape without its relief record');
const model = (biome, extra = {}) => landModel(biomeOf(biome), {seed: 'FAIRWAY', biome, holes: 18, ...extra});
// Points over a box every `step` metres.
function* over(box, step) { for (let z = box.z0; z <= box.z1; z += step) for (let x = box.x0; x <= box.x1; x += step) yield [x, z]; }

test('the same seed gives the same land, another seed other land', () => {
 for (const b of LANDS) {
  const a = model(b), c = model(b), d = model(b, {seed: 'OTHER'});
  let differs = 0;
  for (const [x, z] of over(a.searchBox, 97)) {
   assert.equal(a.macro(x, z), c.macro(x, z), `${b} macro at ${x},${z}`);
   assert.equal(a.micro(x, z), c.micro(x, z), `${b} micro at ${x},${z}`);
   if (Math.abs(a.macro(x, z) - d.macro(x, z)) > .5) differs++;
  }
  assert.ok(differs > 20, `${b}: another seed should move the land (${differs} points differ)`);
 }
});

test('elevation 0 with landform 0 is flat land', () => {
 for (const b of LANDS) {
  const m = model(b, {elevation: 0, landform: 0});
  let lo = Infinity, hi = -Infinity;
  for (const [x, z] of over(m.searchBox, 23)) {
   const y = m.macro(x, z);
   lo = Math.min(lo, y); hi = Math.max(hi, y);
   assert.equal(m.micro(x, z), 0, `${b} micro`);
  }
  assert.ok(hi - lo < 1e-9, `${b}: ${lo}..${hi}`);
 }
});

test('macro + micro is the whole land, inside the bake and far past it', () => {
 for (const b of LANDS) {
  const m = model(b), B = m.searchBox;
  const pts = [...over(B, 61), [B.x1 + 520, B.z0 - 30], [B.x0 - 2000, B.z1 + 900], [B.x1 + 400, B.z1 + 400]];
  for (const [x, z] of pts) assert.ok(Math.abs(m.macro(x, z) + m.micro(x, z) - m.full(x, z)) < 1e-6, `${b} at ${x},${z}`);
 }
});

test('no NaN over the search box', () => {
 for (const b of LANDS) {
  const m = model(b);
  for (const [x, z] of over(m.searchBox, 19)) {
   for (const f of [m.macro, m.micro, m.height, m.rock, m.tilt]) assert.ok(Number.isFinite(f(x, z)), `${b} at ${x},${z}`);
  }
 }
});

// Steepest descent on a field from (x, z), 10 m a step, until nothing lower,
// rock or the sea; the drop it found. Where nothing within 10 m is lower (a
// shelf's flat tread, a plateau) it looks 20 and 40 m out, so it crosses a flat.
function walk(f, m, x, z) {
 const y0 = f(x, z);
 let y = y0;
 for (let s = 0; s < 400; s++) {
  let best = null, by = y;
  for (const d of [10, 20, 40]) {
   for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, nx = x + d * Math.sin(a), nz = z + d * Math.cos(a), ny = f(nx, nz);
    if (ny < by - 1e-9) { by = ny; best = [nx, nz]; }
   }
   if (best) break;
  }
  if (!best || m.rock(best[0], best[1]) > .5 || (m.coast && m.coast.share(best[0], best[1]) > .1)) break;
  [x, z] = best; y = by;
 }
 return y0 - y;
}
// The ridges of a field: points every 40 m that stand above everything within 80 m that is not
// rock. (Since generator 125 the rock is not counted as higher ground: on the Badlands the
// formations, a third of the box, stand over most of the land beside them, and no point of the
// land between stood above all of them -- one ridge on seed FAIRWAY. A ridge is the land's own,
// as its walk down already stops at the rock. On the other landscapes the count can only grow.)
function ridges(f, m) {
 const out = [], B = m.searchBox;
 for (const [x, z] of over(B, 40)) {
  if (m.rock(x, z) > .2 || (m.coast && m.coast.share(x, z) > .05)) continue;
  const y = f(x, z);
  let top = true;
  for (let k = 0; k < 8 && top; k++) for (const d of [40, 80]) { const a = k * Math.PI / 4, px = x + d * Math.sin(a), pz = z + d * Math.cos(a); if (m.rock(px, pz) > .2) continue; if (f(px, pz) > y) { top = false; break; } }
  if (top) out.push([x, z]);
 }
 return out;
}

// A DECLARED-FLAT LANDSCAPE IS HELD TO ITS OWN RECORD (generator 116). The two checks below were
// written for valleys 5 m deep or more, and they stay exactly so for every land-first landscape
// whose `relief.valley.depth` is 5 m or more. A record that declares shallower valleys -- today
// only Florida Palms, 1.5 m: a lowland under its recipe's own ceiling of about 5 m of local relief
// (USDA MLRA 131A, landforms.js `lowland`) -- is held to its declared depth instead: its valley span
// at the default within 0.8-1.2 times the record's depth, still answering elevation, and a walk
// down from a ridge finding SOME drop (median over 1 m). Measured 7 December 2026 on Florida
// Palms, seed FAIRWAY, 18 holes: span 1.50 m at 35 (the record's 1.5), 2.25 at 70, 0 at 0;
// median drop 2.4 m on the land, 1.5 m on the feature layer. The tolerance and the 1 m are PLACED
// from those figures. Whether Florida Palms stays this flat is the owner's open question; if they
// ask for mounds its record goes over 5 m and the full checks apply by themselves. Every landscape
// is checked before the test fails, so one red cannot hide another.
const DEEP = 5;
const deep = b => RELIEF[b].valley.depth >= DEEP;
test('each land-first landscape has valleys: a walk down from a ridge falls 5 m or more (or, declared flat, some)', () => {
 const bad = [];
 for (const b of LANDS) {
  const m = model(b);
  // The land less its tilt (Desert Mountain's bajada leans every point the
  // same way, so a tilted plane has few ridges to start from), and the
  // feature layer alone, so the test fails if the valleys themselves go.
  const land = (x, z) => m.macro(x, z) - m.tilt(x, z);
  for (const [name, f] of [['the land less its tilt', land], ['the feature layer alone', m.parts.features]]) {
   const tops = ridges(f, m);
   if (tops.length < 5) { bad.push(`${b}, ${name}: ${tops.length} ridges`); continue; }
   const drops = tops.map(([x, z]) => walk(f, m, x, z)).sort((p, q) => p - q);
   if (deep(b)) {
    const n = drops.filter(d => d >= DEEP).length;
    if (n / tops.length < .6) bad.push(`${b}, ${name}: ${n} of ${tops.length} ridges reach 5 m lower`);
   } else {
    const median = drops[drops.length >> 1];
    if (!(median > 1)) bad.push(`${b}, ${name} (declared ${RELIEF[b].valley.depth} m): median drop ${median.toFixed(2)} m`);
   }
  }
 }
 assert.deepEqual(bad, []);
});

test('the valley layer answers elevation, and only elevation', () => {
 const bad = [];
 for (const b of LANDS) {
  const span = m => { const v = []; for (const [x, z] of over(m.searchBox, 29)) v.push(m.parts.valleys(x, z)); v.sort((p, q) => p - q); return v[Math.round(.95 * (v.length - 1))] - v[Math.round(.05 * (v.length - 1))]; };
  const at35 = span(model(b)), at70 = span(model(b, {elevation: 70})), at0 = span(model(b, {elevation: 0})), lf0 = span(model(b, {landform: 0}));
  const depth = RELIEF[b].valley.depth;
  if (deep(b)) { if (!(at35 >= DEEP)) bad.push(`${b}: valleys ${at35.toFixed(1)} m deep at the default`); }
  else if (!(at35 >= .8 * depth && at35 <= 1.2 * depth)) bad.push(`${b}: valleys ${at35.toFixed(2)} m deep at the default against its declared ${depth} m`);
  if (!(at70 > at35 * 1.2)) bad.push(`${b}: deeper at 70 (${at70.toFixed(1)} against ${at35.toFixed(1)})`);
  if (at0 !== 0) bad.push(`${b}: ${at0} m at elevation 0`);
  if (!(Math.abs(lf0 - at35) < 1e-9)) bad.push(`${b}: landform moves the valleys`);
  if (!(depth > 0)) bad.push(`${b}: no valley depth`);
 }
 assert.deepEqual(bad, []);
});

// A LANDSCAPE WHOSE RECIPE SETS A LEVEL IS COUNTED OFF ITS MARSH (generator 117; the session's
// ruling, 7 December 2026). The Lowcountry's marsh is laid level at the tide line on purpose
// (landforms.js `lowland` with `tide`, land-shape.js), a platform at 1.9 m among higher hammocks,
// and the land reader, which sees no sea on a landscape without `edgeCoast`, reads it as closed
// hollow: 17.4% of the box on this seed, all of it the marsh (share over .5) or its rim (.02-.5),
// 0.0% off it (seeds FAIRWAY and S1-S5 at 18 holes, measured 7 December 2026). So there the
// closed share is counted on ground off the marsh -- cells whose marsh share (`tideMarshOf`,
// imported) is under 0.5 -- as a share of the whole box, under the same 8%; and, so a real
// un-drained hollow off the marsh still goes red, the closed share where the marsh share is
// under .02 must be under 1% (PLACED; measured 0.0%). Every other landscape's check is unchanged.
test('the land drains: closed hollows are a small share of the box', () => {
 // Classic Parkland was 19% closed hollow and Seaside 23% before the drain pass.
 for (const b of LANDS) {
  const m = model(b), r = readLand(m, m.searchBox, 12);
  const marsh = tideMarshOf(biomeOf(b).landform, 'FAIRWAY');
  let closed = 0, all = 0, offMarsh = 0, clear = 0;
  for (let j = 0; j < r.nz; j++) for (let i = 0; i < r.nx; i++) {
   const x = r.x0 + i * r.cell, z = r.z0 + j * r.cell, B = m.searchBox;
   if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) continue;
   all++;
   if (r.pond[j * r.nx + i] > .3) {
    closed++;
    if (marsh) { const v = marsh(x, z); if (v < .5) offMarsh++; if (v < .02) clear++; }
   }
  }
  if (!marsh) { assert.ok(closed / all < .08, `${b}: ${(100 * closed / all).toFixed(1)}% closed`); continue; }
  console.log(`${b}: ${(100 * closed / all).toFixed(1)}% closed in all, ${(100 * offMarsh / all).toFixed(1)}% off the marsh (share under .5), ${(100 * clear / all).toFixed(1)}% clear of it (under .02)`);
  assert.ok(offMarsh / all < .08, `${b}: ${(100 * offMarsh / all).toFixed(1)}% closed off the marsh`);
  assert.ok(clear / all < .01, `${b}: ${(100 * clear / all).toFixed(1)}% closed clear of the marsh`);
 }
});

test('moved moves every function, the box and the coast together', () => {
 for (const b of LANDS) {
  const m = model(b), sh = {x: 137, z: -59}, n = moved(m, sh);
  for (const [x, z] of over(n.searchBox, 113)) {
   const ox = x + sh.x, oz = z + sh.z;
   assert.equal(n.macro(x, z), m.macro(ox, oz));
   assert.equal(n.micro(x, z), m.micro(ox, oz));
   assert.equal(n.height(x, z), m.height(ox, oz));
   assert.equal(n.rock(x, z), m.rock(ox, oz));
   assert.equal(n.tilt(x, z), m.tilt(ox, oz));
   assert.equal(n.parts.valleys(x, z), m.parts.valleys(ox, oz));
   assert.equal(n.parts.recipe.lift(x, z), m.parts.recipe.lift(ox, oz));
   // The recipe's paint too, handed a height sampler in its own frame (generator 125: the
   // Badlands' `raw` reads how the ground bends round the point through it; every other recipe
   // ignores it, and must read the same either way).
   const hM = (a, c) => m.full(a, c), hN = (a, c) => hM(a + sh.x, c + sh.z);
   // (Within 1e-6, not to the bit: the moved sampler adds the shift and takes it off again.)
   const rn = n.parts.recipe.raw(x, z, hN(x, z), .3, hN), rm = m.parts.recipe.raw(ox, oz, hM(ox, oz), .3, hM);
   assert.equal(rn.length, rm.length, `${b}: the recipe's paint at ${x},${z}`);
   rn.forEach((v, i) => assert.ok(Math.abs(v - rm[i]) < 1e-6, `${b}: the recipe's paint, channel ${i}, at ${x},${z}: ${v} against ${rm[i]}`));
   if (m.coast) {
    assert.equal(n.coast.share(x, z), m.coast.share(ox, oz));
    assert.ok(Math.abs(n.coast.at(z) - (m.coast.at(oz) - sh.x)) < 1e-9);
   }
  }
  assert.equal(n.searchBox.x0, m.searchBox.x0 - sh.x);
  assert.equal(n.searchBox.z1, m.searchBox.z1 - sh.z);
  assert.equal(moved(m, {x: 0, z: 0}), m);
 }
});

// THE CALIFORNIA COAST'S CLIFF, THE MODEL'S OWN COAST (generator 126). Short of the cliff's top the
// coast does nothing (`share` 0, `apply` the height itself: turf-ease and terrain-true mask on
// exactly that); past its foot the sea is at least 9 m deep; the finder's keep-off line (its own
// formula, hole-finder.js) stands `25 - width + setback` m inside the top; the generic coast
// (Seaside Links) has no cliff.
test('the California Coast\'s cliff: nothing short of its top, deep water past its foot, the holes kept back', () => {
 const m = model('calcoast'), c = m.coast, o = biomeOf('calcoast').cliffCoast, setback = RELIEF.calcoast.setback;
 assert.ok(c && c.cliff && typeof c.top === 'function');
 assert.equal(c.shore, 2 * o.width);
 for (let z = m.searchBox.z0; z <= m.searchBox.z1; z += 7) {
  const top = c.top(z);
  for (const x of [top - 300, top - 40, top - .01]) {
   assert.equal(c.share(x, z), 0, `share short of the top at ${z}`);
   assert.equal(c.apply(17.25, x, z), 17.25, `apply short of the top at ${z}`);
  }
  assert.ok(c.share(top + 2 * o.width + 1, z) === 1 && c.apply(30, top + 2 * o.width + 1, z) <= -9, `deep water past the foot at ${z}`);
  const keepOff = c.at(z) + c.shore * .5 - 25;
  assert.ok(Math.abs(top - keepOff - (25 - o.width + setback)) < 1e-9, `keep-off line at ${z}`);
 }
 assert.ok(!model('seaside').coast.cliff);
 // THE BENCH (generator 129, `bench` [in, out]): within `in` m of the top the land is its base roll
 // alone (macro and full equal `parts.base`), and past `out` m the bench takes nothing away (the same
 // land as with no bench record). The setback the record sets is 0 since 129: corridors 14 m short.
 const [bin, bout] = RELIEF.calcoast.bench, plain = landModel(biomeOf('calcoast'), {seed: 'FAIRWAY', biome: 'calcoast', holes: 18}, {relief: {...RELIEF.calcoast, bench: undefined}});
 assert.equal(25 - o.width + setback, 14);
 let onBench = 0;
 for (let z = m.searchBox.z0; z <= m.searchBox.z1; z += 23) {
  const top = c.top(z);
  for (const d of [1, bin / 2, bin - 1]) { const x = top - d; assert.ok(Math.abs(m.full(x, z) - m.parts.base(x, z)) < 1e-9 && Math.abs(m.macro(x, z) - m.parts.base(x, z)) < 1e-9, `bench at ${d} m from the top, z ${z}`); onBench++; }
  for (const d of [bout + 1, bout + 150]) { const x = top - d; assert.ok(Math.abs(m.full(x, z) - plain.full(x, z)) < 1e-9, `past the bench at ${d} m, z ${z}`); }
 }
 assert.ok(onBench > 30);
 // Moved with a course's shift, it keeps its flag and its top.
 const n = moved(m, {x: 137, z: -59});
 assert.ok(n.coast.cliff);
 assert.ok(Math.abs(n.coast.top(10) - (c.top(10 - 59) - 137)) < 1e-9);
});

// THE BADLANDS, LAND FIRST (generator 125). Their formations are the field no hole may take: the
// finder and the model's `rock` read `rangeShareOf`, which for a routed `badlands` recipe is now
// `formationShareOf` -- the same function routing.js already read (`rangeShareOf(...) ??
// formationShareOf(...)`), so a course routed the old way would get the same field, value for value.
// (This pins the branch and that the field is neither empty nor closed; it is the same call by
// construction. That no routed course moved rests on routing.js:39 being the old path's only reader
// and on the fingerprint moving the Badlands alone; since 125 no course routes the Badlands at all.)
test('the Badlands\' formations are the field no hole may take, the one routing.js read', () => {
 const o = biomeOf('badlands').landform;
 for (const seed of ['FAIRWAY', 'S1']) {
  const r = rangeShareOf(o, seed), f = formationShareOf(o, seed), routing = rangeShareOf(o, seed) ?? formationShareOf(o, seed);
  assert.ok(r && f, `${seed}: a field`);
  let on = 0, off = 0;
  for (let z = -1400; z <= 1400; z += 37) for (let x = -1400; x <= 1400; x += 37) {
   const v = f(x, z);
   assert.equal(r(x, z), v, `${seed} at ${x},${z}`);
   assert.equal(routing(x, z), v, `${seed} at ${x},${z}: routing.js's field`);
   if (v > .5) on++; else if (v === 0) off++;
  }
  // Not an empty field, and not a closed one.
  assert.ok(on > 100 && off > 100, `${seed}: ${on} points on the formations, ${off} clear of them`);
 }
 // A Badlands recipe that is not routed has no field (as before).
 assert.equal(rangeShareOf({...o, routed: false}, 'FAIRWAY'), null);
});

test('the Badlands\' formations stand at full height in the land model, and the recipe handed on does not sink', () => {
 const m = model('badlands'), whole = landformOf(biomeOf('badlands'), 'FAIRWAY');
 // The record's own recipe still sinks (the old path's), the model's does not.
 assert.equal(whole.sinks, true);
 assert.equal(m.parts.recipe.sinks, undefined);
 assert.equal(m.parts.recipe.routed, true);
 const share = rangeShareOf(biomeOf('badlands').landform, 'FAIRWAY'), [r0, r1] = RELIEF.badlands.rock;
 let tall = 0;
 for (const [x, z] of over(m.searchBox, 53)) {
  // Full height: the model's own lift (at the default Landscape character, 70: scale 1) is the
  // recipe's with the fade at 1, nothing taken off the top.
  assert.equal(m.parts.lift(x, z), whole.lift(x, z, 1), `lift at ${x},${z}`);
  if (whole.lift(x, z, 1) > 10) tall++;
  // The formations are the model's rock, from the record's thresholds on their share.
  const t = Math.min(1, Math.max(0, (share(x, z) - r0) / (r1 - r0)));
  assert.ok(Math.abs(m.rock(x, z) - t * t * (3 - 2 * t)) < 1e-9, `rock at ${x},${z}`);
 }
 assert.ok(tall > 20, `only ${tall} points of the box stand 10 m up on a formation`);
});

// MOUNTAIN'S CRAG WALLS (generator 128; landforms.js `cragWallOf`): the field no hole may take is the
// crags' own lift from `walls[0]` m to all of it by `walls[1]`, neither empty nor closed; only a
// record with `walls` has one (the other `crags` landscapes, the Pacific Northwest's region and the
// Redwood Coast's, still none); the model stands the crags at full height and reads them as `rock`.
test('Mountain\'s crag walls are the field no hole may take, and stand at full height in the model', () => {
 const o = biomeOf('mountains').landform, [w0, w1] = o.walls, whole = landformOf(biomeOf('mountains'), 'FAIRWAY');
 for (const seed of ['FAIRWAY', 'S2']) {
  const share = rangeShareOf(o, seed);
  assert.ok(share, `${seed}: a field`);
  let on = 0, off = 0;
  for (let z = -1400; z <= 1400; z += 37) for (let x = -1400; x <= 1400; x += 37) { const v = share(x, z); if (v > .5) on++; else if (v === 0) off++; }
  assert.ok(on > 50 && off > 100, `${seed}: ${on} points on the walls, ${off} clear of them`);
 }
 assert.equal(rangeShareOf({...o, walls: undefined}, 'FAIRWAY'), null, 'no walls, no field');
 for (const b of ['pacnw', 'redwood']) if (biomeOf(b).landform?.type === 'crags') assert.equal(rangeShareOf(biomeOf(b).landform, 'FAIRWAY'), null, b);
 // The field read with room (`wallReach`): never less than the point's own wall share, and with no
 // reach exactly that; `rock` from the record's thresholds on the field.
 const m = model('mountains'), share = rangeShareOf(o, 'FAIRWAY'), bare = rangeShareOf({...o, wallReach: 0}, 'FAIRWAY'), [r0, r1] = RELIEF.mountains.rock;
 assert.ok(o.wallReach > 0);
 let wider = 0;
 for (const [x, z] of over(m.searchBox, 61)) {
  const lift = whole.lift(x, z);
  assert.equal(m.parts.lift(x, z), lift, `lift at ${x},${z}`);
  const t = Math.min(1, Math.max(0, (lift - w0) / (w1 - w0))), sv = t * t * (3 - 2 * t);
  assert.ok(Math.abs(bare(x, z) - sv) < 1e-12, `the point's own share at ${x},${z}`);
  const v = share(x, z);
  assert.ok(v >= sv - 1e-12, `the field less than the point's own share at ${x},${z}`);
  if (v > sv + .01) wider++;
  const u = Math.min(1, Math.max(0, (v - r0) / (r1 - r0)));
  assert.ok(Math.abs(m.rock(x, z) - u * u * (3 - 2 * u)) < 1e-9, `rock at ${x},${z}`);
 }
 assert.ok(wider > 0, 'the reach widens the field somewhere');
});

test('the search box holds the course and the coast is on its +x side', () => {
 const s9 = model('parkland', {holes: 9}).searchBox, s18 = model('parkland').searchBox;
 assert.ok((s18.x1 - s18.x0) * (s18.z1 - s18.z0) > 1.5 * (s9.x1 - s9.x0) * (s9.z1 - s9.z0));
 const sea = model('seaside');
 assert.ok(sea.coast && sea.coast.share(sea.searchBox.x1 + 100, 0) > .9 && sea.coast.share(sea.searchBox.x0, 0) === 0);
 assert.equal(model('parkland').coast, null);
});
