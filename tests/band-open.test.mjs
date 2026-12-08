import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {world} from './worlds.mjs';
import {wildGround, WILD_WATER} from '../src/landforms.js';
import {biomeOf} from '../src/biomes.js';
import {hazardMetric} from '../src/course.js';
import {allows} from '../src/grounds.js';
import {carryPair, carryBonus, carryRule, openCarry, OPEN_FAR, CARRY_NOSE_BACK, CARRY_NOSE_OPEN} from '../src/carry-ground.js';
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
const OPENED = ['seaside', 'prairie', 'southpines', 'parkland', 'pacnw', 'redwood', 'northwoods', 'hiresort', 'lowgulf', 'flpalms'];
const now = biome => world({seed: 'FAIRWAY', biome, holes: 9});
const border = biome => world({seed: 'FAIRWAY', biome, holes: 9, roughBorder: true});
const grid = (w, step, f) => { for (let x = -w.halfX + step / 2; x < w.halfX; x += step) for (let z = -w.halfZ + step / 2; z < w.halfZ; z += step) f(x, z); };
// course.js ovalDistance, from its exported metric (the world's own pond outline).
const pondDistance = (x, z, p) => { const m = hazardMetric(x, z, p), r = Math.hypot(x - p.x, z - p.z); return (m - 1) * r / Math.max(m, 1e-4); };
const pos = t => `${t.kind ?? t.shape ?? ''}:${t.x.toFixed(3)},${t.z.toFixed(3)}`;

test('the records: every land-first landscape but the deserts is open along the hole; the setting keeps the band', () => {
 for (const b of OPENED) {
  const bio = biomeOf(b), w = now(b);
  assert.equal(bio.carry.side, 'open', b);
  assert.equal(carryRule(bio.carry, w.landform).open, true, b);
  assert.equal(carryRule(bio.carry, w.landform, true).open, false, `${b}: the rough border keeps the band`);
  assert.ok(w.holes.every(h => h.carry?.open), b);
  assert.ok(border(b).holes.every(h => !h.carry?.open), `${b}: nothing opened with the rough border on`);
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
// pond's distance is course.js's own, `hazardMetric` as its `ovalDistance` reads it: a circle round
// the pond missed a long pond's wavy ends on Seaside's and Prairie's 7th). With the rough
// border on there is more plain rough.
test('the natural ground right up to the mown grass the whole hole long', t => {
 for (const b of OPENED) {
  const w = now(b), k = border(b);
  const recipe = {...w.landform, gates: Object.fromEntries(Object.keys(w.landform.gates).map(ch => [ch, {near: -1e6, ramp: 1}]))};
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
    const want = wildGround(w.wild, recipe, q.x, q.z, 1e6);
    checked++;
    if (s === 'rough') rough++;
    if (sk === 'rough') roughKept++;
    if (!(want === null ? s === 'rough' || s === fallen : s === want)) { bad++; if (off.length < 3) off.push(`#${h.hole + 1} z ${z} dx ${dx}: ${s}, the field ${want}`); }
   }
  }
  t.diagnostic(`${b}: ${checked} points, ${bad} off, ${water} by the water; plain rough ${roughKept} with the rough border -> ${rough}`);
  assert.ok(checked > 4000, `${b}: ${checked} checked`);
  assert.equal(bad, 0, `${b}: ${bad} points not the open field's (${off.join('; ')})`);
  assert.ok(rough < roughKept, `${b}: plain rough ${roughKept} -> ${rough}`);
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

// THE SHADER IS HANDED THE SAME PAIR. The route table's carry channels hold `carryPair(h.carry)` in
// every row of a hole (ground.js), stored as float32; the shader's closed form on that pair gives the
// world's bonus (carry-ground.js carryBonus) to 1 mm on every row of an open hole: the full bonus,
// the lawn's width plus CARRY_NOSE_OPEN, from behind the tees to behind the green.
test('the bonus the world plays is the bonus the table hands the shader: full the whole hole long', () => {
 const noseBonus = (tip, base, z, w) => { if (!(base > tip) || z >= base) return 0; const t = (base - z) / (base - tip); return t <= 1 ? w * (1 - Math.sqrt(Math.max(0, 1 - t * t))) : w + Math.min(CARRY_NOSE_BACK * (tip - z), CARRY_NOSE_OPEN); };
 for (const b of ['prairie', 'parkland', 'lowgulf']) {
  const w = now(b);
  for (const h of w.holes) {
   const [tip, base] = Float32Array.from(carryPair(h.carry));
   assert.ok(tip >= OPEN_FAR - 1, `${b} #${h.hole + 1}: the pair far past the hole`);
   for (let z = -40; z <= h.length + 60; z += 3.7) {
    const p = h.toWorld({x: h.center(Math.max(0, Math.min(z, h.length))), z}), n = w.nearest(p.x, p.z);
    if (n.h !== h) continue;
    const lawn = w.carryLawn + h.width(Math.max(0, Math.min(n.p.z, h.length))) + w.settings.semiRough, bonus = w.carryBonus(p.x, p.z, n);
    assert.ok(Math.abs(bonus - noseBonus(tip, base, n.p.z, lawn)) < 1e-3, `${b} #${h.hole + 1} at ${z.toFixed(1)}`);
    assert.ok(Math.abs(bonus - (lawn + CARRY_NOSE_OPEN)) < 1e-3, `${b} #${h.hole + 1} at ${z.toFixed(1)}: not the full bonus`);
   }
  }
 }
});

test('an open carry: its 121 tip and base kept, the shader handed a pair far past any hole', () => {
 const c = openCarry({tip: 60, base: 90, nose: true});
 assert.deepEqual([c.tip, c.base, c.open], [60, 90, true]);
 assert.deepEqual(carryPair(c), [OPEN_FAR, OPEN_FAR + 30]);
 assert.deepEqual(carryPair({tip: 60, base: 90, nose: true}), [60, 90], 'a carry that is not open: its own pair');
 assert.equal(carryBonus(c, 300, 20), 20 + CARRY_NOSE_OPEN);
 assert.equal(carryBonus(c, 300, 20, true), 0, 'kept: as at 121, nothing past the base');
 assert.equal(openCarry({z0: 1, z1: 2}).open, undefined, 'a share carry is left alone');
});
