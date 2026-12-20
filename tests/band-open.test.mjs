import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {world} from './worlds.mjs';
import {wildGround, WILD_WATER} from '../src/landforms.js';
import {biomeOf} from '../src/biomes.js';
import {pondShore} from '../src/outline.js';
import {allows} from '../src/grounds.js';
import {carryPair, carryBonus, carryRule, carryGates, openCarry, OPEN_GATE, HARD_GROUND, CARRY_NOSE_BACK, CARRY_NOSE_OPEN} from '../src/carry-ground.js';
import {GROUNDS, GROUND_KINDS, isNatural} from '../src/grounds.js';
import {turfOf, restitution, E_FAST} from '../src/turf.js';
import {addVegetation} from '../src/vegetation.js';
import {TIERS} from '../src/graphics.js';

// THE NATURAL GROUND RIGHT UP TO THE MOWN GRASS (generator 123; carry-ground.js openCarry, course.js's
// open carries, plantSurface and the plants the real ground refuses, vegetation.js's long grass; the
// owner, the work page, 7 December 2026, 4:50 pm: "C: Tees right; take that band away, wild ground
// right up to the mown grass (harder to play)"; the night of 7 to 8 December 2026: "for all BIOMES
// we let the natural land come up against the semi rough and green if it wants to", "i don't want
// natural land replacing ALL rough, but we should not interrupt it at default settings"). The
// generation setting `roughBorder` (on) keeps the band: along the holes the world as at generator
// 122. Seed FAIRWAY, 9 holes; every number PLACED.
// SINCE GENERATOR 124 the hard ground stays back (carry-ground.js HARD_GROUND; the owner, the work
// page, 8 December 2026: "B: Right, and bare rock should stay back from the fairways (a ball on rock
// bounces hard)"): along the holes rock keeps its 122 gates, round the tees it still opens. Redwood
// Coast, rock only, is not opened at all (`HARD_ONLY`).
// The Badlands since generator 125 (land first; its carry record was written 'open' at 123): its
// hardpan comes up to the mown grass, its clay faces (rock) stay back along the holes (the owner, 8
// December 2026: "A: Only rock stays back; scree and hardpan come up to the grass like other natural
// ground"), so it is one of the rock landscapes too. The California Coast since generator 126: its
// bunchgrass opens, its rock (the terraces' risers, the cliff face) stays back.
const OPENED = ['seaside', 'prairie', 'southpines', 'parkland', 'pacnw', 'redwood', 'northwoods', 'hiresort', 'lowgulf', 'flpalms', 'badlands', 'calcoast', 'mountains'];
const HARD_ONLY = ['redwood'];
// The Badlands since generator 127 is `STANDING` instead: its rock is the formations the hole finder
// keeps the holes off, and it is not held back (the owner, 8 December 2026: "The rough is going WAY
// too far up onto the rock formations"; the test at the end).
const ROCKY = ['parkland', 'pacnw', 'redwood', 'northwoods', 'calcoast'];
// Mountain since generator 128 (land first, its crag walls the finder's no-go field; marked standing
// at the session's reading of the owner's Badlands words).
const STANDING = ['badlands', 'mountains'];
const now = (biome, seed = 'FAIRWAY') => world({seed, biome, holes: 9});
const border = (biome, seed = 'FAIRWAY') => world({seed, biome, holes: 9, roughBorder: true});
const grid = (w, step, f) => { for (let x = -w.halfX + step / 2; x < w.halfX; x += step) for (let z = -w.halfZ + step / 2; z < w.halfZ; z += step) f(x, z); };
// course.js ovalDistance: since generator 151 outline.js pondShore, gated as the shader takes it (the
// distance from the shore along the pond's own angle; until then along the line from its centre, the
// two up to 4.3 m apart by a narrow pond's ends: read the old way, 24 points by Seaside's 1st's pond
// stood past WILD_WATER, where the world, measuring the new way, keeps them rough).
const pondDistance = (x, z, p) => pondShore(p, x, z, true);
const pos = t => `${t.kind ?? t.shape ?? ''}:${t.x.toFixed(3)},${t.z.toFixed(3)}`;

test('the records: every land-first landscape but the deserts is open along the hole; the setting keeps the band', () => {
 for (const b of OPENED) {
  const bio = biomeOf(b), w = now(b), hardOnly = HARD_ONLY.includes(b);
  assert.equal(bio.carry.side, 'open', b);
  assert.equal(carryRule(bio.carry, w.landform).open, !hardOnly, b);
  assert.equal(carryRule(bio.carry, w.landform, true).open, false, `${b}: the rough border keeps the band`);
  // Every hole has a carry (the soft kinds' gate is open at any distance, which equals 123's bonus
  // only where every hole has one).
  assert.ok(w.holes.every(h => h.carry?.nose && (h.carry.open || hardOnly)), b);
  assert.ok(border(b).holes.every(h => !h.carry?.open), `${b}: nothing opened with the rough border on`);
  // With the rough border on the wild ground reads the landform's own gates (as at 122), and every
  // hole hands its own nose; generator 124 changes nothing there.
  assert.equal(border(b).wildGates, border(b).landform.gates, `${b}: the rough border's gates`);
  assert.ok(border(b).holes.every(h => !h.carry || h.carry.nose && !h.carry.open), b);
 }
 for (const b of ['dresort', 'dmountain']) assert.equal(biomeOf(b).carry.side, 'gates');
});

// THE LAND AND THE PLANTS. The land, holes and tee sites are generator 122's either way; with the
// rough border on the surface is the 122 surface (`plantSurface`, the surface every planting decision
// reads, equals it); the plants at 123 are those at 122 (the rough border's) less the ones the real
// ground now refuses -- none added, none moved -- and every one left stands on ground that takes it.
test('the land as at 122; the plants as at 122 less those the real ground refuses', t => {
 for (const b of OPENED) {
  const w = now(b), k = border(b);
  grid(w, 23, (x, z) => {
   assert.ok(Object.is(w.height(x, z), k.height(x, z)) && Object.is(w.land(x, z), k.land(x, z)), `${b}: the ground moved at ${x.toFixed(0)},${z.toFixed(0)}`);
   assert.equal(w.plantSurface(x, z), k.surface(x, z), `${b}: plantSurface is not the rough border's surface at ${x.toFixed(0)},${z.toFixed(0)}`);
  });
  assert.deepEqual(w.holes.map(h => [h.worldTee, h.rotation, h.length]), k.holes.map(h => [h.worldTee, h.rotation, h.length]), b);
  assert.deepEqual(w.teeSites, k.teeSites, `${b}: tee sites`);
  const drop = {};
  for (const [name, a, z, what] of [['trees', w.trees, k.trees, 'trees'], ['rocks', w.rocks || [], k.rocks || [], 'boulders']]) {
   const mine = new Set(a.map(pos)), was = z.map(pos);
   assert.ok(a.every(p => was.includes(pos(p))), `${b}: a ${name} entry added or moved`);
   const gone = z.filter(p => !mine.has(pos(p)));
   for (const p of gone) assert.ok(!p.feature && !allows(w.surface(p.x, p.z), what), `${b}: a ${name} entry dropped on ground that takes it`);
   for (const p of a) if (!p.feature && !p.island) assert.ok(allows(w.surface(p.x, p.z), what) || !allows(w.plantSurface(p.x, p.z), what), `${b}: a ${name} entry stands on ground that refuses it`);
   drop[name] = gone.length;
  }
  assert.deepEqual((w.homes || []).map(h => `${h.x},${h.z}`), (k.homes || []).map(h => `${h.x},${h.z}`), `${b}: homes`);
  t.diagnostic(`${b}: dropped ${drop.trees} trees and shrubs of ${k.trees.length}, ${drop.rocks} boulders of ${(k.rocks || []).length}`);
 }
});

test('the deserts are the same with the rough border on or off', () => {
 for (const b of ['dresort', 'dmountain']) {
  const w = now(b), k = border(b);
  grid(w, 9, (x, z) => assert.equal(w.surface(x, z), k.surface(x, z), `${b} at ${x.toFixed(0)},${z.toFixed(0)}`));
  assert.deepEqual(w.trees.map(pos), k.trees.map(pos), b);
 }
});

// THE WHOLE HOLE: at every point of a hole's surroundings -- from 40 m behind the back tee to 40 m
// behind the green, 70 m each side, on the hole's own ground (it is the nearest hole) -- that is plain
// rough or the landscape's own ground, the lie is what the landscape's field gives with every gate
// fully open: in front of the tees, beside the fairway's start, round and behind the green, no
// exemption. The one rule that still holds rough there is the water's: no wild ground within
// WILD_WATER of a stream or of the hole's pond (landforms.js; the points are counted and named; the
// pond's distance is course.js's own, `pondShore` as its `ovalDistance` reads it: a circle round
// the pond missed a long pond's wavy ends on Seaside's and Prairie's 7th). With the rough
// border on there is more plain rough.
// Since generator 124 the hard kinds keep their own gates, read at the distance plus the nose's
// metres (the world's `carryBonus`, the 121 nose) and a rock tee's outcrop, as at 122; the test's
// recipe is built here from HARD_GROUND, not taken from the world's `wildGates`. Redwood Coast (rock
// only) has as much plain rough either way.
test('the natural ground right up to the mown grass the whole hole long', t => {
 for (const b of OPENED) {
  const w = now(b), k = border(b);
  // (Since generator 127 a standing record's hard kinds open too: the Badlands' formations.)
  const recipe = {...w.landform, gates: Object.fromEntries(Object.entries(w.landform.gates).map(([ch, g]) => [ch, HARD_GROUND.has(w.landform.kinds[ch]) && !STANDING.includes(b) ? g : {near: -1e6, ramp: 1}]))};
  const fallen = w.bio.fallen?.kind, own = new Set(Object.values(w.landform.kinds));
  let checked = 0, bad = 0, rough = 0, roughKept = 0, water = 0;
  const off = [];
  for (const h of w.holes) {
   for (let z = -40; z <= h.length + 40; z += 2) for (let dx = -70; dx <= 70; dx += 2) {
    const q = h.toWorld({x: h.center(Math.min(Math.max(z, 0), h.length)) + dx, z}), n = w.nearest(q.x, q.z);
    if (n.h !== h || Math.abs(q.x) > w.halfX || Math.abs(q.z) > w.halfZ) continue;
    const s = w.surface(q.x, q.z), sk = k.surface(q.x, q.z);
    if (s !== 'rough' && !own.has(s) && s !== fallen) continue;
    const st = w.streams.at(q.x, q.z);
    if ((st && st.edge < WILD_WATER + 1) || h.ponds.some(p => pondDistance(n.p.x, n.p.z, p) < WILD_WATER + .5)) { water++; continue; }
    const want = wildGround(w.wild, recipe, q.x, q.z, n.d, w.perchOpen?.(q.x, q.z) ?? 0, 0, w.carryKinds, w.carryBonus(q.x, q.z, n));
    checked++;
    if (s === 'rough') rough++;
    if (sk === 'rough') roughKept++;
    if (!(want === null ? s === 'rough' || s === fallen : s === want)) { bad++; if (off.length < 3) off.push(`#${h.hole + 1} z ${z} dx ${dx}: ${s}, the field ${want}`); }
   }
  }
  t.diagnostic(`${b}: ${checked} points, ${bad} off, ${water} by the water; plain rough ${roughKept} with the rough border -> ${rough}`);
  assert.ok(checked > 4000, `${b}: ${checked} checked`);
  assert.equal(bad, 0, `${b}: ${bad} points not the open field's (${off.join('; ')})`);
  if (HARD_ONLY.includes(b)) assert.equal(rough, roughKept, `${b}: plain rough ${roughKept} -> ${rough}`);
  else assert.ok(rough < roughKept, `${b}: plain rough ${roughKept} -> ${rough}`);
 }
});

// THE HARD GROUND IS THE TABLE'S (generator 124). HARD_GROUND is every natural ground the ball's
// surface table plays as hard (no tilt, its full restitution at any speed); and that is the same as
// keeping, at a fast landing (E_FAST), more than twice the restitution of any ground that is not.
test('the hard ground is what the ball\'s table plays as hard: rock and coral rock', () => {
 const natural = GROUND_KINDS.filter(isNatural);
 assert.deepEqual([...HARD_GROUND].sort(), natural.filter(k => GROUNDS[k].turf.hard).sort());
 assert.deepEqual([...HARD_GROUND].sort(), ['coral', 'rock']);
 const fast = k => restitution(turfOf(k, {}), E_FAST);
 const hardLeast = Math.min(...[...HARD_GROUND].map(fast)), softMost = Math.max(...natural.filter(k => !HARD_GROUND.has(k)).map(fast));
 assert.ok(hardLeast > 2 * softMost, `hard ${hardLeast} against ${softMost}`);
 for (const k of ['scree', 'hardpan', 'waste']) assert.ok(!HARD_GROUND.has(k), k);
});

// BARE ROCK STAYS BACK, BOTH WAYS (generator 124; the owner, 8 December 2026). On the four rock
// landscapes, three seeds each, at every point of a hole's surroundings (as above) on its own ground:
// where the lie is a hard kind at default settings it is that kind with the rough border on, and
// where it is a hard kind with the rough border on it is that kind at default settings -- so no rock
// came up to the fairway, and none was lost round the tees (counted: rock there, behind the nose's
// tip, on every landscape). And the soft kinds still open: points that are plain rough with the
// rough border on and the landscape's own soft ground at default settings, on every landscape but
// Redwood Coast (rock only, so nothing opens).
test('bare rock as at 122 along the holes and round the tees, the soft ground still open', t => {
 let allHard = 0, allTees = 0;
 for (const b of ROCKY) for (const seed of ['FAIRWAY', 'ROCK-2', 'ROCK-3']) {
  const w = now(b, seed), k = border(b, seed), own = new Set(Object.values(w.landform.kinds));
  let hard = 0, tees = 0, opened = 0, bad = 0;
  const off = [];
  for (const h of w.holes) for (let z = -40; z <= h.length + 40; z += 2) for (let dx = -70; dx <= 70; dx += 2) {
   const q = h.toWorld({x: h.center(Math.min(Math.max(z, 0), h.length)) + dx, z}), n = w.nearest(q.x, q.z);
   if (n.h !== h || Math.abs(q.x) > w.halfX || Math.abs(q.z) > w.halfZ) continue;
   const s = w.surface(q.x, q.z), sk = k.surface(q.x, q.z);
   if (HARD_GROUND.has(s) || HARD_GROUND.has(sk)) {
    hard++;
    if (s !== sk) { bad++; if (off.length < 3) off.push(`#${h.hole + 1} z ${z} dx ${dx}: ${s}, with the border ${sk}`); }
    if (HARD_GROUND.has(sk) && n.p.z < h.carry.tip) tees++;
   } else if (sk === 'rough' && own.has(s)) opened++;
  }
  t.diagnostic(`${b} ${seed}: ${hard} points of hard ground, ${tees} of them round the tees; ${opened} points of soft ground opened`);
  assert.equal(bad, 0, `${b} ${seed}: ${bad} points (${off.join('; ')})`);
  allHard += hard; allTees += tees;
  if (HARD_ONLY.includes(b)) assert.equal(opened, 0, `${b} ${seed}`);
  else assert.ok(opened > 0, `${b} ${seed}: nothing soft opened`);
 }
 // Some courses have no rock near a hole at all (Classic Parkland's FAIRWAY): counted over them all.
 assert.ok(allHard > 1000 && allTees > 100, `${allHard} points of hard ground, ${allTees} round the tees`);
});

// THE ROUGH ENDS AT THE BASE OF A FORMATION (generator 127; carry-ground.js `standing`; the owner, 8
// December 2026, of the Badlands land first: "The rough is going WAY too far up onto the rock
// formations. We need to prevent that from happening while keeping the fairways able to be close to
// the rocks"; "Just need to make sure the rough ends at the base of the formation"). On a standing
// record, three seeds, at every point of a hole's surroundings: where the formation's own field is
// rock (the landform's channel a, asked with its gate open at any distance) the lie is never rough
// -- it is rock, or a surface a person made (mown grass, sand, a path), but within the water's own
// band of a stream or pond (WILD_WATER, skipped); and the record's hard kinds
// are not held back at all. With the rough border on the band comes back: rough on the formation.
test('standing rock: no rough on a formation beside a hole; the rough border brings it back', t => {
 for (const b of STANDING) {
  const rule = carryRule(biomeOf(b).carry, now(b).landform);
  assert.ok(rule.open && rule.hard.size === 0, `${b}: its hard kinds are held back`);
  // ROCK-5 stood in for ROCK-2 at generator 149 (piece 6, part 4, step 8; ROCK-4 was tried first and
  // has only 619 points of formation beside Mountain's holes): on Mountain's ROCK-2 a
  // large pond now lies along a fairway beside the formation, the water's rule sets its points
  // aside (below), and the rough border's count there fell from 257 to 127, under this test's
  // floor of 200 (120 with step 8b's fillet off, so the pond, not the fillet). The floors are
  // unchanged.
  for (const seed of ['FAIRWAY', 'ROCK-5', 'ROCK-3']) {
   const w = now(b, seed), k = border(b, seed), field = {kinds: {a: w.landform.kinds.a}, gates: {a: OPEN_GATE}};
   assert.ok(HARD_GROUND.has(w.landform.kinds.a), `${b}: channel a is its rock`);
   let rock = 0, made = 0, rough = 0, banded = 0;
   const off = [];
   for (const h of w.holes) for (let z = -40; z <= h.length + 40; z += 2) for (let dx = -70; dx <= 70; dx += 2) {
    const q = h.toWorld({x: h.center(Math.min(Math.max(z, 0), h.length)) + dx, z}), n = w.nearest(q.x, q.z);
    if (n.h !== h || Math.abs(q.x) > w.halfX || Math.abs(q.z) > w.halfZ) continue;
    if (wildGround(w.wild, field, q.x, q.z, 0) !== field.kinds.a) continue;
    // The water's rule still holds rough beside a stream or the hole's pond (as in the test above).
    const st = w.streams.at(q.x, q.z);
    if ((st && st.edge < WILD_WATER + 1) || h.ponds.some(p => pondDistance(n.p.x, n.p.z, p) < WILD_WATER + .5)) continue;
    const s = w.surface(q.x, q.z);
    if (s === field.kinds.a) rock++;
    else if (s === 'rough') { rough++; if (off.length < 3) off.push(`#${h.hole + 1} z ${z} dx ${dx}`); }
    else made++;
    if (k.surface(q.x, q.z) === 'rough') banded++;
   }
   t.diagnostic(`${b} ${seed}: ${rock} points of formation beside the holes are rock, ${made} a made surface, ${rough} rough; ${banded} rough with the rough border on`);
   assert.equal(rough, 0, `${b} ${seed}: ${rough} points of formation are rough (${off.join('; ')})`);
   assert.ok(rock > 500, `${b} ${seed}: only ${rock} points of formation beside the holes`);
   assert.ok(banded > 200, `${b} ${seed}: the rough border brought back ${banded} points`);
  }
 }
});

// THE TALL GRASS FOLLOWS THE GROUND (vegetation.js addLongGrass): the long grass's colonies were kept
// `near` metres outside every corridor whatever the ground (the halo seen from above at 123's first
// pictures, Seaside's 14 m). With the band taken away clumps stand inside that distance, every one of
// them on the landscape's own ground; with the rough border on, none (as at 122). Seaside, High.
test('the long grass stands on the natural ground right up to the holes, and keeps off them with the rough border', () => {
 const b = 'seaside', near = biomeOf(b).longGrass.near;
 const clumps = w => {
  const view = {world: w, style: 'cartoon', group: new T.Group(), treeInstances: [], quality: TIERS.high, resources: [], lazyMaterials: [], standIns: [], camera: {position: new T.Vector3()}, ball: {visible: true, position: new T.Vector3()}, config: {mode: 'play'}};
  addVegetation(view);
  let lg = null; view.group.traverse(o => { if (o.name === 'Long grass') lg = o; });
  const out = [], m = new T.Matrix4(), p = new T.Vector3();
  lg.traverse(o => { if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); p.setFromMatrixPosition(m); out.push({x: p.x, z: p.z}); } });
  return out;
 };
 const w = now(b), k = border(b), own = new Set(Object.values(w.landform.kinds));
 // A colony's clumps stand up to COLONY.spread (4 m) from its centre and a satellite 0.85 m further,
 // so a centre kept at `near` puts clumps down to about near - 5 m: inside near - 6 m none with the
 // rough border on (the first run, at near - 1 m, met 1,473 such clumps of centres outside `near`).
 const inside = list => list.filter(c => w.nearest(c.x, c.z).d < near - 6);
 const mine = inside(clumps(w)), kept = inside(clumps(k));
 assert.ok(mine.length > 1000, `${mine.length} clumps inside ${near - 6} m`);
 // A satellite clump stands 0.45-0.85 m off its clump on ground that allows long grass; the clump itself
 // on the landscape's own ground.
 assert.ok(mine.filter(c => !own.has(w.surface(c.x, c.z)) && !allows(w.surface(c.x, c.z), 'grass')).length === 0, 'a clump on ground that refuses it');
 assert.equal(kept.length, 0, 'with the rough border on, none inside the near distance');
});

// THE SHADER IS HANDED THE SAME PAIR AND THE SAME GATES (generator 124). The route table's carry
// channels hold `carryPair(h.carry)` in every row of a hole (ground.js), stored as float32: on every
// hole, open or not, its own 121 tip and base, and the shader's closed form on that pair gives the
// world's bonus (carry-ground.js carryBonus) to 1 mm on every row. The gate uniforms are the world's
// `wildGates` (ground.js wildUniforms): on an open landscape every soft channel's gate is OPEN_GATE
// (open at any distance, the whole hole long), every hard channel's the landform's own; on Redwood
// Coast (rock only) the landform's own throughout.
test('the bonus and the gates the world plays are what the table and the uniforms hand the shader', () => {
 const noseBonus = (tip, base, z, w) => { if (!(base > tip) || z >= base) return 0; const t = (base - z) / (base - tip); return t <= 1 ? w * (1 - Math.sqrt(Math.max(0, 1 - t * t))) : w + Math.min(CARRY_NOSE_BACK * (tip - z), CARRY_NOSE_OPEN); };
 for (const b of ['prairie', 'parkland', 'lowgulf', 'redwood']) {
  const w = now(b);
  for (const [ch, g] of Object.entries(w.landform.gates)) {
   const hard = HARD_GROUND.has(w.landform.kinds[ch]) || HARD_ONLY.includes(b);
   assert.deepEqual(w.wildGates[ch], hard ? g : OPEN_GATE, `${b} ${ch}`);
  }
  for (const h of w.holes) {
   const [tip, base] = Float32Array.from(carryPair(h.carry));
   assert.ok(Math.abs(tip - h.carry.tip) < 1e-3 && Math.abs(base - h.carry.base) < 1e-3, `${b} #${h.hole + 1}: the hole's own nose`);
   for (let z = -40; z <= h.length + 60; z += 3.7) {
    const p = h.toWorld({x: h.center(Math.max(0, Math.min(z, h.length))), z}), n = w.nearest(p.x, p.z);
    if (n.h !== h) continue;
    const lawn = w.carryLawn + h.width(Math.max(0, Math.min(n.p.z, h.length))) + w.settings.semiRough, bonus = w.carryBonus(p.x, p.z, n);
    assert.ok(Math.abs(bonus - noseBonus(tip, base, n.p.z, lawn)) < 1e-3, `${b} #${h.hole + 1} at ${z.toFixed(1)}`);
   }
  }
 }
});

// THE SHADER AND THE CARPET READ THE WORLD'S GATES (generator 124). Nothing above draws, so the
// wiring is held by the source: the ground shader's gate uniforms (ground.js wildUniforms) and the
// carpet's gates (vegetation.js carpetPainter) read `world.wildGates`, which course.js builds from the
// same `wildRecipe` the lie reads; the planting alone reads the landform's own.
test('the shader\'s gate uniforms and the carpet read the world\'s gates, as the lie does', () => {
 const src = f => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
 assert.match(src('ground.js'), /gates = w\.wildGates \|\| r\.gates \|\| \{\};/);
 assert.match(src('ground.js'), /wildGateA: \{value: gate\(gates\.a\)\}, wildGateB: \{value: gate\(gates\.b\)\}, wildGateF: \{value: gate\(gates\.c \?\? gates\.floor\)\}/);
 const veg = src('vegetation.js');
 assert.match(veg, /lfGates=w\.wildGates\?\?lf\?\.gates,/);
 assert.match(veg, /gate=ch\?lfGates\?\.\[ch\]:null;/);
 assert.match(veg, /const gate3=lfGates\?\.\[c\],/);
 assert.ok(!/lf\.gates/.test(veg), 'no reader of the landform\'s own gates left in vegetation.js');
 const course = src('course.js');
 // Since generator 134 a desert's soft gates are lowered there too (course.js DESERT_LAWN), so every
 // reader still takes one value.
 // Since generator 137 a desert's rock and floor gates are baked whole into their bytes and the
 // readers' gates for them opened, after the bake: still one value for every reader.
 assert.match(course, /const bakeRecipe=carry\?\.open\?\{\.\.\.landform,gates:carryGates\(landform,carry\)\}:deserted\?\{\.\.\.landform,gates:/);
 assert.match(course, /const wildRecipe=openedChs\.length\?\{\.\.\.bakeRecipe,gates:\{\.\.\.bakeRecipe\.gates,\.\.\.Object\.fromEntries\(openedChs\.map\(ch=>\[ch,OPEN_GATE\]\)\)\}\}:bakeRecipe;/);
 assert.match(course, /wildGround\(wild,plants\?landform:wildRecipe,/);
 assert.match(course, /wildGates:wildRecipe\?\.gates\?\?null,/);
});

test('an open carry: its 121 tip and base kept and handed on; the soft gates open, the hard kept', () => {
 const c = openCarry({tip: 60, base: 90, nose: true});
 assert.deepEqual([c.tip, c.base, c.open], [60, 90, true]);
 assert.deepEqual(carryPair(c), [60, 90]);
 assert.equal(carryBonus(c, 300, 20), 0, 'past the base, as at 121');
 assert.equal(carryBonus(c, 75, 20), carryBonus({tip: 60, base: 90, nose: true}, 75, 20));
 assert.equal(openCarry({z0: 1, z1: 2}).open, undefined, 'a share carry is left alone');
 const recipe = {kinds: {a: 'rock', b: 'native'}, gates: {a: {near: 12, ramp: 10}, b: {near: 12, ramp: 12}}};
 const rule = carryRule({kinds: ['native'], side: 'open'}, recipe);
 assert.deepEqual([rule.open, [...rule.hard]], [true, ['rock']]);
 assert.deepEqual(carryGates(recipe, rule), {a: recipe.gates.a, b: OPEN_GATE});
 assert.equal(carryGates(recipe, carryRule({kinds: ['native'], side: 'open'}, recipe, true)), recipe.gates, 'the rough border: the landform\'s own');
 const rockOnly = carryRule({kinds: [], side: 'open'}, {kinds: {a: 'rock'}, gates: {a: {near: 12, ramp: 12}}});
 assert.deepEqual([rockOnly.open, rockOnly.hard.size], [false, 0], 'rock only: not opened');
});
