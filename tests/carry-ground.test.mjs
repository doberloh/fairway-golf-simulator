import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {world} from './worlds.mjs';
import {generateWorld, teePad} from '../src/course.js';
import {wildAt, WILD_WATER} from '../src/landforms.js';
import {RANGE_SETTINGS} from '../src/range.js';
import {biomeOf} from '../src/biomes.js';
import {BIOME_KEYS} from '../src/settings-schema.js';
import {carryOpen, carryRule, holeCarry, CARRY_RAMP, CARRY_LEAD, CARRY_FWD_MAX, CARRY_GLSL} from '../src/carry-ground.js';

// THE GROUND BETWEEN THE TEES AND THE FAIRWAY (piece 6, part 1, step 9; generator 111;
// carry-ground.js). The owner, 6 December 2026: "on desert biomes, in between the tee boxes and
// fairway, we dont need rough to be there. it should be desert. Make sure other biomes are
// consistent, we might not always want rough to fill up the whole area between tee and fairway."
const SEEDS = ['FAIRWAY', 'PINE', 'BIRDIE'];
const course = (biome, seed) => world({seed, biome, holes: 9});
const DESERT = new Set(['hardpan', 'waste', 'rock']);
const front = h => Math.max(...Object.values(h.tees).map(t => t.z));
const padFront = h => Math.max(...Object.values(h.tees).map(teePad).filter(Boolean).map(p => p.z + p.rz));

test('every landscape has a carry record, and only its own ground kinds', () => {
 for (const key of BIOME_KEYS) {
  const b = biomeOf(key), kinds = Object.values(b.landform?.kinds || {});
  assert.ok(b.carry, `${key}: no carry record`);
  for (const k of b.carry.kinds) assert.ok(kinds.includes(k), `${key}: ${k} is not one of its kinds`);
  if (b.carry.fill) assert.ok(b.carry.kinds.includes(b.carry.fill), key);
 }
});

test('a carry starts past the forward pad, ends at the turf, and the reach and the cap hold', () => {
 const rec = {kinds: ['native'], reach: {none: 1, part: 0, full: 0}, cap: CARRY_FWD_MAX};
 const c = holeCarry(rec, 50, 140, () => 0);
 assert.equal(c.z0, 50 + CARRY_LEAD);
 assert.equal(c.z1 - CARRY_RAMP / 2, 50 + CARRY_FWD_MAX, 'the cap');
 assert.equal(holeCarry({...rec, cap: null}, 50, 140, () => 0).z1 - CARRY_RAMP / 2, 140, 'to the turf');
 assert.equal(holeCarry({...rec, reach: {none: 0, part: 0, full: 1}}, 50, 140, () => 0), null, 'rough all the way');
 assert.equal(holeCarry(rec, 50, 58, () => 0), null, 'too short to show');
 // The lie turns at the middle of each ramp.
 const side = [-6, 0];
 assert.equal(carryOpen(c, side, c.z0 + CARRY_RAMP / 2, -20), .5);
 assert.equal(carryOpen(c, side, c.z1 - CARRY_RAMP / 2, -20), .5);
 assert.equal(carryOpen(c, side, (c.z0 + c.z1) / 2, -20), 1);
 assert.equal(carryOpen(c, side, (c.z0 + c.z1) / 2, 1), 0, 'outside the corridor');
 assert.equal(carryOpen(null, side, 70, -20), 0);
});

test('Desert Mountain: desert from just past the tees to the fairway on every hole', () => {
 let holes = 0, metres = 0;
 for (const seed of SEEDS) {
  const w = course('dmountain', seed);
  for (const h of w.holes) {
   // Only a strip too short to show goes without (under a ramp and a half past the lead).
   if (!h.carry) { assert.ok(h.mowStart - padFront(h) < CARRY_LEAD + CARRY_RAMP * 1.5, `${seed} #${h.hole + 1}: no carry`); continue; }
   for (let z = h.carry.z0 + 8; z <= h.mowStart - 8; z += 1) {
    const x = h.center(z), k = h.surface(x, z), q = h.toWorld({x, z});
    const tag = `${seed} #${h.hole + 1} at ${z.toFixed(0)}: ${k}`;
    if (DESERT.has(k)) { metres++; continue; }
    // Water and its 12 m of turf (WILD_WATER), and a bunker, keep their own.
    if (k === 'water' || k === 'sand') continue;
    const st = w.streams.at(q.x, q.z), nearPond = h.ponds.some(p => Math.hypot(x - p.x, z - p.z) < Math.max(p.rx, p.rz) + WILD_WATER + 2);
    assert.ok(k === 'rough' && (nearPond || (st && st.edge < WILD_WATER + 1)), tag);
   }
   holes++;
  }
 }
 assert.ok(metres > 200, `only ${metres} m of desert`);
});

test('the forward tee never faces more than the cap of a carry kind (Seaside Links, Classic Parkland)', () => {
 for (const biome of ['seaside', 'parkland']) for (const seed of SEEDS) {
  const w = course(biome, seed);
  for (const h of w.holes) {
   if (!h.carry) continue;
   const pad = h.carry.z0 - CARRY_LEAD;
   assert.ok(h.carry.z1 - CARRY_RAMP / 2 <= pad + CARRY_FWD_MAX + 1e-9, `${biome} ${seed} #${h.hole + 1}`);
   for (let z = pad + CARRY_FWD_MAX + 1; z < h.mowStart; z += 1) {
    const k = h.surface(h.center(z), z);
    assert.ok(!biomeOf(biome).carry.kinds.includes(k) || w.nearest(h.toWorld({x: h.center(z), z}).x, h.toWorld({x: h.center(z), z}).z).h !== h, `${biome} ${seed} #${h.hole + 1} at ${z.toFixed(0)}: ${k}`);
   }
  }
 }
});

test('how much of the strip turned from rough, by landscape', t => {
 const share = {};
 for (const biome of ['dmountain', 'seaside', 'parkland']) {
  let turned = 0, n = 0, metres = 0;
  // Holes whose turf starts at least 30 m past the forward pad: a shorter strip is mostly the
  // lawn ahead of the pads and the fairway's collar whatever lies between.
  for (const seed of SEEDS) for (const h of course(biome, seed).holes) {
   if (h.mowStart - padFront(h) < 30) continue;
   let m = 0;
   for (let z = front(h); z < h.mowStart; z += 1) { const k = h.surface(h.center(z), z); if (biomeOf(biome).carry.kinds.includes(k)) m++; }
   n++; metres += m; if (m >= 4) turned++;
  }
  share[biome] = turned / n;
  t.diagnostic(`${biome}: ${turned} of ${n} holes, ${metres} m of centre line`);
 }
 assert.ok(share.dmountain >= .85, `Desert Mountain ${share.dmountain}`);
 assert.ok(share.seaside >= .25 && share.seaside <= .8, `Seaside Links ${share.seaside}`);
 assert.ok(share.parkland <= .3, `Classic Parkland ${share.parkland}`);
});

test('the lie agrees with the baked field: Seaside\'s native is laid in its channel wherever the carry opens', () => {
 let checked = 0;
 for (const seed of SEEDS) {
  const w = course('seaside', seed), ch = 'a';
  assert.equal(w.landform.kinds[ch], 'native');
  for (const h of w.holes) {
   if (!h.carry) continue;
   for (let z = h.carry.z0 + 6; z < h.carry.z1 - 6; z += 2) for (const dx of [-8, 0, 8]) {
    const x = h.center(z) + dx, q = h.toWorld({x, z}), n = w.nearest(q.x, q.z);
    if (n.h !== h) continue;
    const open = w.carryOpen(q.x, q.z, n), k = w.surface(q.x, q.z);
    if (open < .55 || !['native', 'rough'].includes(k)) continue;
    assert.ok(wildAt(w.wild, ch, q.x, q.z) > .99, `${seed} #${h.hole + 1}: field not baked`);
    const st = w.streams.at(q.x, q.z);
    if (h.ponds.some(p => Math.hypot(x - p.x, z - p.z) < Math.max(p.rx, p.rz) + WILD_WATER + 2) || (st && st.edge < WILD_WATER + 1)) continue;
    assert.equal(k, 'native', `${seed} #${h.hole + 1} at ${z.toFixed(0)}`);
    checked++;
   }
  }
 }
 assert.ok(checked > 50, `${checked}`);
});

test('no carry where the land is not land first, nor on the range', () => {
 for (const s of [{seed: 'FAIRWAY', biome: 'dresort', holes: 9}, {...RANGE_SETTINGS, biome: 'dmountain'}]) {
  const w = world(s);
  assert.equal(w.carryOpen, null, JSON.stringify(s));
  assert.ok(w.holes.every(h => !h.carry), JSON.stringify(s));
 }
});

test('the land does not move with the carry (Desert Mountain and Seaside, carry on and off)', () => {
 for (const biome of ['dmountain', 'seaside']) {
  const on = course(biome, 'PINE'), off = generateWorld({seed: 'PINE', biome, holes: 9, carryOff: true});
  assert.ok(on.holes.some(h => h.carry) && off.holes.every(h => !h.carry), biome);
  for (let j = 0; j < 60; j++) for (let i = 0; i < 60; i++) {
   const x = (i / 59 * 2 - 1) * on.halfX, z = (j / 59 * 2 - 1) * on.halfZ;
   assert.ok(Object.is(on.height(x, z), off.height(x, z)) && Object.is(on.land(x, z), off.land(x, z)), `${biome} at ${x.toFixed(0)},${z.toFixed(0)}`);
  }
  assert.deepEqual(on.teeSites, off.teeSites, `${biome}: tee sites`);
 }
});

test('the shader reads the same two numbers by the same closed form', () => {
 const src = fs.readFileSync(new URL('../src/ground.js', import.meta.url), 'utf8');
 assert.match(src, /h\.carry\?\.z0\?\?0,h\.carry\?\.z1\?\?0\]/, 'the route table carries z0 and z1');
 assert.match(src, /co=carryOpen\(p\.y,hd,carryZ,carrySide\)/);
 assert.ok(src.includes('${CARRY_GLSL}'));
 assert.match(CARRY_GLSL, new RegExp(`smoothstep\\(zz\\.x,zz\\.x\\+${CARRY_RAMP}\\.0,y\\)`));
 // The across fade the shader is handed is the rule's.
 const w = course('dmountain', 'FAIRWAY');
 assert.deepEqual(w.carrySide, carryRule(biomeOf('dmountain').carry, w.landform).side);
});
