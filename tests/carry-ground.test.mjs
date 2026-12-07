import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {world} from './worlds.mjs';
import {generateWorld, teePad} from '../src/course.js';
import {wildAt, WILD_WATER} from '../src/landforms.js';
import {RANGE_SETTINGS} from '../src/range.js';
import {biomeOf} from '../src/biomes.js';
import {BIOME_KEYS} from '../src/settings-schema.js';
import {carryOpen, carryRule, holeCarry, carryBonus, carryPair, CARRY_RAMP, CARRY_LEAD, CARRY_FWD_MAX, CARRY_GLSL,
 CARRY_NOSE_LEAD, CARRY_TEE_CLEAR, CARRY_NOSE_LEN, CARRY_NOSE_BACK, CARRY_NOSE_OPEN} from '../src/carry-ground.js';

// THE GROUND BETWEEN THE TEES AND THE FAIRWAY (piece 6, part 1, step 9; generator 111;
// carry-ground.js). The owner, 6 December 2026: "on desert biomes, in between the tee boxes and
// fairway, we dont need rough to be there. it should be desert. Make sure other biomes are
// consistent, we might not always want rough to fill up the whole area between tee and fairway."
// And of 111's desert, the same night (generator 113): "There should just be no rough at all
// around the tees and then the rough should be smooth around the start of the fairway."
const SEEDS = ['FAIRWAY', 'PINE', 'BIRDIE'];
const course = (biome, seed) => world({seed, biome, holes: 9});
const DESERT = new Set(['hardpan', 'waste', 'rock']);
const front = h => Math.max(...Object.values(h.tees).map(t => t.z));
const padFront = h => Math.max(...Object.values(h.tees).map(teePad).filter(Boolean).map(p => p.z + p.rz));
// Within a pond's or creek's WILD_WATER, rough keeps its place (the gates never open there).
const nearWater = (w, h, x, z) => {
 const q = h.toWorld({x, z}), st = w.streams.at(q.x, q.z);
 return h.ponds.some(p => Math.hypot(x - p.x, z - p.z) < Math.max(p.rx, p.rz) + WILD_WATER + 2) || !!(st && st.edge < WILD_WATER + 1);
};

test('every landscape has a carry record, and only its own ground kinds', () => {
 for (const key of BIOME_KEYS) {
  const b = biomeOf(key), kinds = Object.values(b.landform?.kinds || {});
  assert.ok(b.carry, `${key}: no carry record`);
  for (const k of b.carry.kinds) assert.ok(kinds.includes(k), `${key}: ${k} is not one of its kinds`);
  if (b.carry.fill) assert.ok(b.carry.kinds.includes(b.carry.fill), key);
 }
});

test('a share carry starts past the forward pad, ends at the turf, and the reach and the cap hold', () => {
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
 assert.equal(carryBonus(c, 70, 30), 0, 'a share has no bonus');
 assert.deepEqual(carryPair(c), [c.z0, c.z1]);
});

test('a desert\'s nose: the tip, the base, and a bonus that opens behind and rounds ahead', () => {
 const rec = biomeOf('dmountain').carry, draw = () => { throw new Error('a desert draws nothing'); };
 // Long strip: the tip 10 m short of the turf; the nose's length the lawn's half-width, held.
 const c = holeCarry(rec, 40, 120, draw, 28);
 assert.equal(c.tip, 120 - CARRY_NOSE_LEAD);
 assert.equal(c.base, c.tip + 28);
 assert.deepEqual(carryPair(c), [c.tip, c.base]);
 assert.equal(holeCarry(rec, 40, 120, draw, 5).base - c.tip, CARRY_NOSE_LEN[0]);
 assert.equal(holeCarry(rec, 40, 120, draw, 90).base - c.tip, CARRY_NOSE_LEN[1]);
 // Short strip, or none at all: the tip is kept CARRY_TEE_CLEAR past the forward pad, and every
 // hole has one (the tee block is desert on every hole).
 assert.equal(holeCarry(rec, 40, 50, draw, 28).tip, 40 + CARRY_TEE_CLEAR);
 assert.equal(holeCarry(rec, 40, 30, draw, 28).tip, 40 + CARRY_TEE_CLEAR);
 const W = 30;
 // Past the base: nothing; at the tip: the whole half-width, so the edge is on the centre line.
 assert.equal(carryBonus(c, c.base, W), 0);
 assert.equal(carryBonus(c, c.base + 50, W), 0);
 assert.equal(carryBonus(c, c.tip, W), W);
 // Behind the tip it grows, to the cap.
 assert.equal(carryBonus(c, c.tip - 3, W), W + CARRY_NOSE_BACK * 3);
 assert.equal(carryBonus(c, c.tip - 1000, W), W + CARRY_NOSE_OPEN);
 // The lawn's edge from the centre line, W - bonus, narrows without a rise from the base to the
 // tip, sits on the quarter ellipse, and meets the lawn's sides with no step at the base.
 let last = Infinity;
 for (let z = c.base; z >= c.tip; z -= .25) {
  const e = W - carryBonus(c, z, W), t = (c.base - z) / (c.base - c.tip);
  assert.ok(e <= last + 1e-9, `rises at ${z}`);
  assert.ok(Math.abs(e - W * Math.sqrt(Math.max(0, 1 - t * t))) < 1e-9, `off the ellipse at ${z}`);
  last = e;
 }
 assert.ok(carryBonus(c, c.base - .5, W) < .01, 'no step at the base');
 assert.equal(carryBonus(null, 10, W), 0);
});

// Desert Resort since generator 116 (piece 6, step 10, batch (c)): land first, it carries the same
// nose by its own carry record (biomes.js `CARRY.dresort`), with its wider floor gate (hardpan,
// gate 14 + 3/2: the lawn's edge 15.5 m out).
for (const [biome, name, gateMid, gateWords] of [['dmountain', 'Desert Mountain', 4, 'gate 2 + 4/2'], ['dresort', 'Desert Resort', 15.5, 'gate 14 + 3/2']]) {
test(`${name}: no rough round the tees, desert to the nose, and the nose ends on the centre line`, () => {
 let holes = 0, metres = 0, near = 0;
 for (const seed of SEEDS) {
  const w = course(biome, seed), lawn = w.carryLawn;
  assert.equal(lawn, gateMid, `the floor gate's middle (hardpan, ${gateWords})`);
  for (const h of w.holes) {
   const c = h.carry, tag = `${seed} #${h.hole + 1}`;
   assert.ok(c?.nose, `${tag}: no nose`);
   assert.ok(c.tip >= padFront(h) + CARRY_TEE_CLEAR - 1e-9, `${tag}: tip within the tees' clear`);
   // At the tip, on the centre line, the lawn's edge is the centre line itself.
   const q = h.toWorld({x: h.center(c.tip), z: c.tip}), n = w.nearest(q.x, q.z);
   // (Within a millimetre: the point goes to the world's frame and back.)
   if (n.h === h) assert.ok(Math.abs(n.d + w.carryBonus(q.x, q.z, n) - lawn) < 1e-3,`${tag}: the nose ends ${(n.d + w.carryBonus(q.x, q.z, n) - lawn).toFixed(2)} m off its edge`);
   // No rough within 15 m of any pad on the hole's own ground (water's 12 m aside).
   for (const t of Object.values(h.tees)) {
    const p = teePad(t); if (!p) continue;
    for (let dz = -p.rz - 15; dz <= p.rz + 15; dz += 1.5) for (let dx = -18; dx <= 18; dx += 1.5) {
     const out = Math.hypot(Math.max(0, Math.abs(dx) - 3), Math.max(0, Math.abs(dz) - p.rz));
     if (out > 15) continue;
     const x = t.x + dx, z = p.z + dz, qq = h.toWorld({x, z}), nn = w.nearest(qq.x, qq.z);
     if (nn.h !== h) continue;
     const k = w.surface(qq.x, qq.z);
     if (k !== 'rough') continue;
     assert.ok(nearWater(w, h, x, z), `${tag}: rough ${out.toFixed(1)} m from a pad at ${x.toFixed(0)},${z.toFixed(0)}`);
     near++;
    }
   }
   // The centre line from the back tee to the nose's tip: desert, mown turf, water, sand, or rough
   // within water's 12 m.
   for (let z = Math.min(...Object.values(h.tees).map(t => t.z)); z < Math.min(c.tip, h.mowStart) - .5; z += 1) {
    const x = h.center(z), k = h.surface(x, z);
    if (DESERT.has(k)) { metres++; continue; }
    if (['water', 'sand', 'tee', 'semi', 'fairway'].includes(k)) continue;
    assert.ok(k === 'rough' && nearWater(w, h, x, z), `${tag} at ${z.toFixed(0)}: ${k}`);
   }
   holes++;
  }
 }
 assert.ok(holes >= 27 && metres > 400, `${holes} holes, ${metres} m of desert`);
});

test(`${name}: the nose is rounded, narrowing to the tip and meeting the lawn's sides with no step`, () => {
 let checked = 0;
 for (const seed of SEEDS) {
  const w = course(biome, seed), lawn = w.carryLawn;
  for (const h of w.holes) {
   const c = h.carry;
   // The edge as the gates see it: the first point out from the centre line where the floor's
   // distance with the bonus reaches the lawn's edge, on each side, on the hole's own ground.
   const edge = (z, sd) => {
    for (let x = 0; x < 80; x += .1) {
     const q = h.toWorld({x: h.center(z) + sd * x, z}), n = w.nearest(q.x, q.z);
     if (n.h !== h) return null;
     if (n.d + w.carryBonus(q.x, q.z, n) >= lawn) return x;
    }
    return null;
   };
   // The lawn's own half-width at z (the corridor's, as `d` measures it, plus the gate's middle):
   // inside the nose the edge's share of it only grows going forward, as the corridor itself may
   // narrow or widen.
   const W = z => h.width(z) + w.settings.semiRough + lawn;
   for (const sd of [-1, 1]) {
    let last = -Infinity, ok = true;
    const es = [];
    for (let z = c.tip; z <= c.base + 10; z += 1) { const e = edge(z, sd); if (e == null) { ok = false; break; } es.push(e); }
    if (!ok) continue;
    es.forEach((e, i) => {
     const z = c.tip + i;
     if (z > c.base) return;
     const r = e / W(z);
     assert.ok(r >= last - .3 / W(z), `${seed} #${h.hole + 1} side ${sd} at ${z.toFixed(0)}: the nose narrows going forward (${last.toFixed(3)} to ${r.toFixed(3)})`);
     last = Math.max(last, r);
    });
    assert.ok(es[0] < .5, `${seed} #${h.hole + 1}: ${es[0].toFixed(1)} m of lawn at the tip`);
    // The last metres before the base and past it: no step between them.
    const at = c.base - c.tip, i0 = Math.floor(at) - 1;
    for (let i = Math.max(1, i0); i < es.length; i++) assert.ok(Math.abs(es[i] - es[i - 1]) < 1.5, `${seed} #${h.hole + 1}: a step of ${(es[i] - es[i - 1]).toFixed(1)} m at the base`);
    checked++;
   }
  }
 }
 assert.ok(checked >= 20, `${checked} sides checked`);
});
}

test('the forward tee never faces more than the cap of a carry kind (Seaside Links, Classic Parkland)', () => {
 for (const biome of ['seaside', 'parkland']) for (const seed of SEEDS) {
  const w = course(biome, seed);
  assert.equal(w.carryBonus, null, `${biome}: a share, never a nose`);
  for (const h of w.holes) {
   if (!h.carry) continue;
   assert.ok(!h.carry.nose, biome);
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
    if (nearWater(w, h, x, z)) continue;
    assert.equal(k, 'native', `${seed} #${h.hole + 1} at ${z.toFixed(0)}`);
    checked++;
   }
  }
 }
 assert.ok(checked > 50, `${checked}`);
});

test('no carry where the land is not land first, nor on the range', () => {
 // Desert Resort, which this used, is land first since generator 116 (piece 6, step 10) and carries
 // its desert nose; Mountain, still routed, takes its place (seed FAIRWAY, 9 holes: no carry share,
 // no nose, no hole with a carry, measured 7 December 2026).
 for (const s of [{seed: 'FAIRWAY', biome: 'mountains', holes: 9}, {...RANGE_SETTINGS, biome: 'dmountain'}]) {
  const w = world(s);
  assert.equal(w.carryOpen, null, JSON.stringify(s));
  assert.equal(w.carryBonus, null, JSON.stringify(s));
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

test('the shader reads the same two numbers by the same closed forms', () => {
 const src = fs.readFileSync(new URL('../src/ground.js', import.meta.url), 'utf8');
 assert.match(src, /\.\.\.carryPair\(h\.carry\)\]/, 'the route table carries carryPair');
 assert.match(src, /co=carryNose\.x>\.5\?0\.:carryOpen\(p\.y,hd,carryZ,carrySide\),cb=carryNose\.x>\.5\?carryBonus\(p\.y,carryZ,curve\.w\+info\.w\+carryNose\.y\):0\.;/);
 assert.match(src, /carryNose: \{value: new T\.Vector2\(w\.carryBonus \? 1 : 0, w\.carryLawn \?\? 0\)\}/);
 assert.ok(src.includes('${CARRY_GLSL}'));
 assert.match(CARRY_GLSL, new RegExp(`smoothstep\\(zz\\.x,zz\\.x\\+${CARRY_RAMP}\\.0,y\\)`));
 // The nose: the same ellipse, the same growth behind the tip and the same cap.
 assert.ok(CARRY_GLSL.includes('w*(1.-sqrt(max(0.,1.-t*t)))'));
 assert.ok(CARRY_GLSL.includes(`w+min(${CARRY_NOSE_BACK.toFixed(1)}*(zz.x-y),${CARRY_NOSE_OPEN.toFixed(1)})`));
 // The across fade and the lawn the shader is handed are the rule's.
 const w = course('dmountain', 'FAIRWAY'), rule = carryRule(biomeOf('dmountain').carry, w.landform);
 assert.deepEqual(w.carrySide, rule.side);
 assert.equal(w.carryLawn, rule.nose.lawn);
});
