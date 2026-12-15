import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {world} from './worlds.mjs';
import {generateWorld, teePad, TEE_APRON, TEE_APRON_SCALE} from '../src/course.js';
import {wildAt, wildGround, WILD_WATER} from '../src/landforms.js';
import {RANGE_SETTINGS} from '../src/range.js';
import {biomeOf} from '../src/biomes.js';
import {BIOME_KEYS} from '../src/settings-schema.js';
import {carryOpen, carryRule, holeCarry, carryBonus, carryPair, CARRY_RAMP, CARRY_LEAD, CARRY_FWD_MAX, CARRY_GLSL,
 CARRY_NOSE_LEAD, CARRY_TEE_CLEAR, CARRY_NOSE_LEN, CARRY_NOSE_BACK, CARRY_NOSE_OPEN,
 CARRY_REACH, CARRY_FILL_ROOM, OUTLINE_MIN, OUTLINE_MIN_ROOM, OUTLINE_FLOOR, OUTLINE_SOFT, OUTLINE_RAMP,
 carryOutline, outlineEdge, outlineCap, outlineValue} from '../src/carry-ground.js';

// THE GROUND BETWEEN THE TEES AND THE FAIRWAY (piece 6, part 1, step 9; generator 111;
// carry-ground.js). The owner, 6 December 2026: "on desert biomes, in between the tee boxes and
// fairway, we dont need rough to be there. it should be desert. Make sure other biomes are
// consistent, we might not always want rough to fill up the whole area between tee and fairway."
// And of 111's desert, the same night (generator 113): "There should just be no rough at all
// around the tees and then the rough should be smooth around the start of the fairway."
const SEEDS = ['FAIRWAY', 'PINE', 'BIRDIE'];
const course = (biome, seed) => world({seed, biome, holes: 9});
const bordered = (biome, seed) => world({seed, biome, holes: 9, roughBorder: true});
const DESERT = new Set(['hardpan', 'waste', 'rock']);
const front = h => Math.max(...Object.values(h.tees).map(t => t.z));
// (On the deserts a tee complex's pad, generator 138, by its turned box's front corner, as course.js
// reads it there; elsewhere its centre line's end.)
const padFront = h => Math.max(...Object.values(h.tees).map(teePad).filter(Boolean).map(p => p.own && h.settings?.biome && biomeOf(h.settings.biome).carry?.side === 'gates' ? p.z + Math.abs(p.uz) * p.rz + Math.abs(p.ux) * p.hx : p.z + p.rz));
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
    // (A pad by its own centre and half-width: a tee complex's since generator 138.)
    for (let dz = -p.rz - 15; dz <= p.rz + 15; dz += 1.5) for (let dx = -p.hx - 15; dx <= p.hx + 15; dx += 1.5) {
     const out = Math.hypot(Math.max(0, Math.abs(dx) - p.hx), Math.max(0, Math.abs(dz) - p.rz));
     if (out > 15) continue;
     const x = p.x + dx, z = p.z + dz, qq = h.toWorld({x, z}), nn = w.nearest(qq.x, qq.z);
     if (nn.h !== h) continue;
     const k = w.surface(qq.x, qq.z);
     if (k !== 'rough') continue;
     // Within 3 m (a texel) of another hole's ground: that hole's own rough, painted at the edge
     // between them (generator 138: a complex's pad, three times the old, brings a back tee nearer
     // a neighbour's ground, Desert Resort FAIRWAY #4's against hole 2's green).
     if ([[3, 0], [-3, 0], [0, 3], [0, -3]].some(([a, b]) => { const e = h.toWorld({x: x + a, z: z + b}); return w.nearest(e.x, e.z).h !== h; })) continue;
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
 // Since generator 121 both are 'tees' records: a nose on every hole whose tip is where the strip
 // ended (the cap and the reach), at least CARRY_TEE_CLEAR past the pad. Past the cap (and past the
 // tip's own 2 m) no kind of the landscape's own lies on the centre line of the hole's own ground:
 // the nose has closed there (a fill record's outline ends at the tip too).
 // Since generator 123 both are 'open' records: at the default every gate is open the whole hole
 // long (tests/band-open) and the nose shapes the ground only with the Rough border on, so this
 // reads that world (`roughBorder`), the tees as at 121. Re-keyed from `course(biome, seed)`.
 for (const biome of ['seaside', 'parkland']) for (const seed of SEEDS) {
  const w = bordered(biome, seed);
  assert.ok(w.carryBonus, `${biome}: a nose`);
  for (const h of w.holes) {
   const c = h.carry;
   assert.ok(c?.nose, `${biome} ${seed} #${h.hole + 1}: every hole has its nose`);
   const pad = c.front, capEnd = Math.max(pad + CARRY_FWD_MAX, pad + CARRY_TEE_CLEAR);
   assert.ok(c.tip <= capEnd + 1e-9, `${biome} ${seed} #${h.hole + 1}: the tip ${c.tip.toFixed(1)} past the cap`);
   assert.ok(c.tip >= pad + CARRY_TEE_CLEAR - 1e-9, `${biome} ${seed} #${h.hole + 1}: the tip within the tees' clear`);
   if (c.shaped) assert.ok(c.outline.zB <= c.tip + 1e-9 && c.outline.zA >= pad + CARRY_LEAD, `${biome}: the outline inside the tees' open ground`);
   for (let z = Math.max(c.tip + 2, pad + CARRY_FWD_MAX + 1); z < h.mowStart; z += 1) {
    const q = h.toWorld({x: h.center(z), z}), k = w.surface(q.x, q.z);
    assert.ok(!w.carryKinds.has(k) || w.nearest(q.x, q.z).h !== h, `${biome} ${seed} #${h.hole + 1} at ${z.toFixed(0)}: ${k}`);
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
 // Seaside's upper bound .8 was "rough reaches all the way back on some holes", read on the centre
 // line from the forward tee. Since generator 121 the tees' own ground (its native grass where its
 // field puts it) is open from the forward tee to at least 15 m past the pad on every hole, so the
 // centre line meets native on more holes whatever the reach: 13 of 16 (.81) at 121, measured. Re-set
 // to .9 (PLACED, from that measurement): the reach still leaves some holes rough on the line.
 assert.ok(share.seaside >= .25 && share.seaside <= .9, `Seaside Links ${share.seaside}`);
 // Classic Parkland: its native grass grows round the tees wherever its field puts it since
 // generator 121, but its field seldom lies on the centre line there (0 of 16 holes at 121, as at
 // 111), so the bound stands.
 assert.ok(share.parkland <= .3, `Classic Parkland ${share.parkland}`);
});

// THE BAKED FIELD IS THE OUTLINE, KEPT OVER THE FIELD'S OWN (generator 121; was: the field over .99
// wherever the share opened, the straight strip). On every fill landscape, against the same course
// with the carry switched off (`carryOff`: the same land, holes and tees, the field as the recipe
// baked it): at every texel centre on a hole's own ground inside its corridor, near its outline,
// the byte is the larger of the field's own and the outline's value to one step in 255; every byte
// elsewhere is the field's own, untouched. And the lie inside the outline (1 m in from its edge, the
// bilinear read; clear of the centre line's blend and of water) is the fill's kind. PLACED: 1 m.
const FILL = ['seaside', 'prairie', 'southpines'];
const roomOf = w => h => z => h.width(Math.min(h.length, Math.max(0, z))) + w.settings.semiRough - CARRY_FILL_ROOM;
test('the baked field is the outline kept over the field\'s own, and the lie follows it (the three fill landscapes)', () => {
 for (const biome of FILL) {
  let texels = 0, raised = 0, inside = 0, outlines = 0;
  for (const seed of SEEDS) {
   const w = course(biome, seed), off = generateWorld({seed, biome, holes: 9, carryOff: true});
   const kind = biomeOf(biome).carry.fill, ch = Object.keys(w.landform.kinds).find(k => w.landform.kinds[k] === kind);
   assert.ok(ch && w.wild[ch] && off.wild[ch], `${biome}: the fill's channel`);
   const {Sx, Sz, ex, ez} = w.wild, on = w.wild[ch], own = off.wild[ch], want = Uint8Array.from(own);
   for (const h of w.holes) {
    const o = h.carry?.outline;
    if (!o) continue;
    outlines++;
    const room = roomOf(w)(h);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let z = o.zA - 3; z <= o.zB + 3; z += 1) for (const sd of [-1, 1]) {
     const q = h.toWorld({x: h.center(z) + sd * (h.width(Math.min(h.length, Math.max(0, z))) + w.settings.semiRough + 3), z});
     x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z);
    }
    for (let j = Math.max(0, Math.floor((z0 / ez + 1) * .5 * Sz)); j <= Math.min(Sz - 1, Math.ceil((z1 / ez + 1) * .5 * Sz)); j++)
     for (let i = Math.max(0, Math.floor((x0 / ex + 1) * .5 * Sx)); i <= Math.min(Sx - 1, Math.ceil((x1 / ex + 1) * .5 * Sx)); i++) {
      const tx = ((i + .5) / Sx * 2 - 1) * ex, tz = ((j + .5) / Sz * 2 - 1) * ez, n = w.nearest(tx, tz);
      if (n.h !== h || n.d >= 0) continue;
      const v = Math.round(255 * outlineValue(o, n.p.z, n.p.x - h.center(Math.min(h.length, Math.max(0, n.p.z))), room));
      want[j * Sx + i] = Math.max(want[j * Sx + i], v);
     }
    // The lie, every metre along and half metre across.
    for (let z = o.zA; z <= o.zB; z += 1) for (let dx = -25; dx <= 25; dx += .5) {
     const x = h.center(z) + dx, q = h.toWorld({x, z}), n = w.nearest(q.x, q.z);
     if (n.h !== h || nearWater(w, h, x, z) || Math.abs(dx) < OUTLINE_RAMP) continue;
     const ev = dx < 0 ? outlineEdge(o, 0, z, room) : outlineEdge(o, 1, z, room);
     if (Math.abs(dx) > ev - 1) continue;
     // Solidly inside: the outline over .9 a texel (1.75 m) every way, along as well as across. A
     // short strip's rounding rises the whole width in a few metres along (first run: Seaside BIRDIE
     // #4, 12.6 m long and 36 m wide), so a point a metre in across can lie a texel from the tip.
     if ([-1.75, 0, 1.75].some(a => [-1.75, 0, 1.75].some(b => outlineValue(o, z + a, dx + b, room) < .9))) continue;
     const k = w.surface(q.x, q.z);
     if (k !== kind && k !== 'rough') continue; // mown, sand
     assert.equal(k, kind, `${biome} ${seed} #${h.hole + 1} at ${z.toFixed(0)}, ${dx.toFixed(1)} m across (edge ${ev.toFixed(1)})`);
     inside++;
    }
   }
   for (let k = 0; k < on.length; k++) {
    assert.ok(Math.abs(on[k] - want[k]) <= 1, `${biome} ${seed}: texel ${k % Sx},${Math.floor(k / Sx)} reads ${on[k]}, wants ${want[k]} (its own ${own[k]})`);
    texels++; if (want[k] > own[k]) raised++;
   }
  }
  assert.ok(outlines >= 6 && raised > 200 && inside > 200, `${biome}: ${outlines} outlines, ${raised} texels raised, ${inside} points inside`);
 }
});

// NO BITE ROUND THE TEES (generator 121; the owner, 7 December 2026: "We should just let whatever
// land type that is trying to grow there to grow around the tee boxes"). On three landscapes with
// open-only records (Classic Parkland, the Pacific Northwest, Lowcountry and Gulf: its cordgrass
// was the owner's screenshot) and one fill (Southern Pines): within 25 m of every pad's centre or
// behind the back tee (and short of the nose's tip, where the open ground closes), on the hole's
// own ground, on rough or the landscape's own ground and clear of water, the lie is what the
// landscape's own field puts there AS IF NO CORRIDOR WERE THERE (landforms.js wildGround read on
// the course's own field with every gate fully open: a distance far past any gate; on a fill
// landscape that field carries the outline too). Pads, collars, mown turf, sand and water keep
// theirs. PLACED: 25 m, the counts below.
const NO_BITE = ['parkland', 'pacnw', 'lowgulf', 'southpines'];
test('the corridor bites nothing round the tees: every kind grows where its own field puts it', t => {
 for (const biome of NO_BITE) {
  let checked = 0, wild = 0;
  for (const seed of SEEDS) {
   const w = course(biome, seed);
   const own = new Set(Object.values(w.landform.kinds)), fallen = w.bio.fallen?.kind;
   for (const h of w.holes) {
    const c = h.carry;
    assert.ok(c?.nose, `${biome} ${seed} #${h.hole + 1}: a nose`);
    const pads = Object.values(h.tees).map(tt => ({t: tt, p: teePad(tt)})).filter(e => e.p), back = Math.min(...pads.map(e => e.p.z - e.p.rz));
    for (let z = back - 25; z < c.tip - 1; z += 1.5) for (let x = h.center(Math.max(0, z)) - 40; x <= h.center(Math.max(0, z)) + 40; x += 1.5) {
     if (z > back && !pads.some(({p}) => Math.hypot(x - p.x, z - p.z) <= 25 + p.rz - 3.6)) continue;
     const q = h.toWorld({x, z}), n = w.nearest(q.x, q.z);
     if (n.h !== h || nearWater(w, h, x, z)) continue;
     const k = w.surface(q.x, q.z);
     if (k !== 'rough' && !own.has(k) && k !== fallen) continue; // a pad, its collar, mown turf, sand, water
     const want = wildGround(w.wild, w.landform, q.x, q.z, 1e6);
     if (want === null) assert.ok(k === 'rough' || k === fallen, `${biome} ${seed} #${h.hole + 1} at ${z.toFixed(0)},${(x - h.center(Math.max(0, z))).toFixed(0)}: ${k} where the field puts nothing`);
     else { assert.equal(k, want, `${biome} ${seed} #${h.hole + 1} at ${z.toFixed(0)},${(x - h.center(Math.max(0, z))).toFixed(0)}: bitten`); wild++; }
     checked++;
    }
   }
  }
  t.diagnostic(`${biome}: ${checked} points round the tees, ${wild} of the landscape's own ground`);
  assert.ok(checked > 2000 && wild > 20, `${biome}: ${checked} checked, ${wild} wild`);
 }
});

// THE OPEN GROUND CLOSES ROUNDED, NOT STRAIGHT (generator 121). Toward the fairway the tees' open
// ground ends where the nose's bonus no longer opens the widest gate fully (carry-ground.js
// carryBonus, read through the world's own `carryBonus`): on the centre line just past the tip,
// further on the further out. So on every hole the close moves on with every step out -- at 0, a
// half and all of the corridor's half-width, and half the widest gate past its edge -- and lies at
// least 5 m further on at the last than on the centre line (PLACED), not across one line.
// Since generator 123 the three are 'open' records, whose nose closes only with the Rough border on
// (at the default nothing closes: tests/band-open); read with it on. Re-keyed from `course(...)`.
test('where the tees\' open ground closes toward the fairway it is rounded, not a straight line', () => {
 for (const biome of ['parkland', 'lowgulf', 'seaside']) for (const seed of SEEDS) {
  const w = bordered(biome, seed), lawn = w.carryLawn;
  assert.ok(lawn > 0, biome);
  for (const h of w.holes) {
   const c = h.carry, cw = z => h.width(Math.min(h.length, Math.max(0, z))) + w.settings.semiRough;
   // The first z past the tip where d + bonus falls under the widest gate's full opening (lawn).
   const closes = x => {
    for (let z = c.tip; z <= c.base + 1; z += .25) {
     const d = Math.abs(x) - cw(z), lx = h.center(z) + x, q = h.toWorld({x: lx, z});
     if (d + w.carryBonus(q.x, q.z, {h, p: {x: lx, z}, d}) < lawn) return z;
    }
    return Infinity;
   };
   const zs = [0, .5, 1].map(f => closes(f * cw(c.tip))).concat(closes(cw(c.tip) + lawn / 2));
   for (let i = 1; i < zs.length; i++) assert.ok(zs[i] >= zs[i - 1], `${biome} ${seed} #${h.hole + 1}: the close steps back at ${i}: ${zs.map(v => v.toFixed(1)).join(', ')}`);
   assert.ok(zs[3] - zs[0] >= 5, `${biome} ${seed} #${h.hole + 1}: closes at ${zs.map(v => v.toFixed(1)).join(', ')}`);
  }
 }
});

// THE OUTLINE ITSELF (generator 121; carry-ground.js carryOutline, outlineEdge, outlineValue).
// PLACED: the numbers below are the design's (docs/studies/fairway-1-0/PIECE-6-118-119-PLAN.md, B.2).
const streamOf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const fillRec = {kinds: ['waste'], fill: 'waste', reach: {none: 1, part: 0, full: 0}, cap: CARRY_FWD_MAX, side: 'tees'};
test('a \'tees\' record: a nose on every hole, its tip where the strip ended, the outline to the tip, every kind opened', () => {
 const W = 30, c = holeCarry(fillRec, 50, 140, () => 0, W);
 assert.ok(c.nose && c.shaped);
 assert.equal(c.front, 50);
 assert.equal(c.zA, 50 + CARRY_LEAD + CARRY_RAMP / 2, 'where the straight strip\'s lie turned');
 assert.equal(c.tip, 50 + CARRY_FWD_MAX, 'the cap');
 assert.equal(c.zB, c.tip, 'the outline runs to the tip');
 assert.equal(c.base, c.tip + W);
 assert.deepEqual(carryPair(c), [c.tip, c.base], 'the shader is handed the tip and the base');
 // With no cap the tip is CARRY_NOSE_LEAD short of the turf; rough all the way, CARRY_TEE_CLEAR past
 // the pad with no outline; an outline under OUTLINE_MIN, none, the nose kept.
 assert.equal(holeCarry({...fillRec, cap: null}, 50, 140, () => 0, W).tip, 140 - CARRY_NOSE_LEAD);
 const full = holeCarry({...fillRec, reach: {none: 0, part: 0, full: 1}}, 50, 140, () => .5, W);
 assert.ok(full.nose && !full.shaped && full.tip === 50 + CARRY_TEE_CLEAR);
 const short = holeCarry({...fillRec, cap: null}, 50, 50 + CARRY_LEAD + CARRY_RAMP / 2 + OUTLINE_MIN - 1 + CARRY_NOSE_LEAD, () => 0, W);
 assert.ok(short.nose && !short.shaped, 'too short for an outline, the nose kept');
 assert.ok(holeCarry(fillRec, 50, 40, () => 0, W).nose, 'a nose even with the turf behind the pad');
 // The draws: the same as before, in the same order (one for the reach, a second for a part).
 let n = 0; holeCarry({...fillRec, reach: {none: 0, part: 1, full: 0}}, 50, 140, () => (n++, .5), W); assert.equal(n, 2);
 // Every kind of the landscape's own ground is opened, and the lawn is the widest full opening.
 const rule = carryRule({kinds: ['native'], side: 'tees'}, {kinds: {a: 'rock', b: 'native', c: 'scree'}, gates: {a: {near: 12, ramp: 10}, b: {near: 9, ramp: 14}, c: {near: 2, ramp: 3}}});
 assert.deepEqual([...rule.kinds].sort(), ['native', 'rock', 'scree']);
 assert.equal(rule.nose.lawn, 23);
 assert.deepEqual(carryRule({kinds: ['native'], reach: CARRY_REACH}, {}).side, [-6, 0], 'a record that is not \'tees\' keeps its share');
});

// A long strip for the shape's own checks: no cap, so it runs 152 m to the turf.
const longRec = {...fillRec, cap: null};
test('the outline: the same draws give the same outline, rounded tips, uneven sides inside the room', () => {
 const c = holeCarry(longRec, 40, 200, () => 0), room = () => 20;
 assert.deepEqual(carryOutline(c, streamOf(7), room), carryOutline(c, streamOf(7), room), 'deterministic');
 assert.notDeepEqual(carryOutline(c, streamOf(7), room), carryOutline(c, streamOf(8), room), 'another hole, another outline');
 assert.equal(carryOutline(c, streamOf(7), () => OUTLINE_MIN_ROOM - .5), null, 'too little room');
 assert.equal(carryOutline({...c, shaped: false}, streamOf(7), room), null);
 let sides = 0, straight = 0, runs = 0;
 for (let k = 1; k <= 40; k++) {
  const narrow = k % 2 ? room : z => 14 + 6 * Math.sin(z / 23);
  const o = carryOutline(c, streamOf(k), narrow), len = o.zB - o.zA;
  for (const sd of [0, 1]) {
   const s = o.sides[sd];
   // The tips: 0 at each end, rising monotonically over the rounding (the wave off).
   assert.equal(outlineEdge(o, sd, o.zA, narrow), 0);
   assert.equal(outlineEdge(o, sd, o.zB, narrow), 0);
   const flat = {...o, A: 0};
   let last = 0;
   // (On the even room only: a room that narrows inside the rounding may hold the edge down.)
   if (narrow === room) for (let z = o.zA; z <= o.zA + s.rb; z += .25) { const e = outlineEdge(flat, sd, z, narrow); assert.ok(e >= last - 1e-9, `rises at ${z}`); last = e; }
   // On a wide room, with the wave off, the quarter ellipse to 0.3 m.
   if (narrow === room) for (let t = 0; t <= 1; t += .1) {
    const z = o.zA + t * s.rb, want = o.W * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
    if (z < o.zB - s.rf) assert.ok(Math.abs(outlineEdge(flat, sd, z, narrow) - want) < .3, `off the ellipse at ${t.toFixed(1)}`);
   }
   // Held between the floor and the room everywhere; negative past a tip.
   const es = [];
   for (let z = o.zA; z <= o.zB; z += 1) {
    const e = outlineEdge(o, sd, z, narrow), cap = outlineCap(o, s, z);
    assert.ok(e <= Math.max(0, narrow(z)) + 1e-9 && e >= Math.min(OUTLINE_FLOOR * o.W * cap, narrow(z)) - 1e-9, `side ${sd} at ${z}: ${e}`);
    es.push(e);
   }
   assert.ok(outlineEdge(o, sd, o.zA - 3, narrow) === -3 && outlineEdge(o, sd, o.zB + 2, narrow) === -2, 'negative past the tips');
   // UNEVEN: the middle of the strip (past the roundings) varies by 2 m or more, p5 to p95, on a
   // strip 40 m long or more; and no 15 m stretch moves under 0.3 m unless held at the room.
   const mid = [];
   for (let z = o.zA + s.rb; z <= o.zB - s.rf; z += 1) mid.push(outlineEdge(o, sd, z, narrow));
   if (len >= 40 && mid.length >= 15) {
    const m = [...mid].sort((a, b) => a - b);
    if (m[Math.floor(m.length * .95)] - m[Math.floor(m.length * .05)] >= 2) sides++;
    for (let i = 0; i + 15 < mid.length; i++) {
     runs++;
     const run = mid.slice(i, i + 16), z0 = o.zA + s.rb + i;
     const held = run.every((e, j) => e >= narrow(z0 + j) - OUTLINE_SOFT);
     if (Math.max(...run) - Math.min(...run) < .3 && !held) straight++;
    }
   }
  }
  // The two sides differ by 1 m on average -- on the even room only: where the room narrows to
  // under the width (the odd room here, 8-20 m) both sides are held to it, the same edge, and the
  // first run read 0.59 m on outline 2 of that kind (the clamp, not the waves).
  let diff = 0, n = 0;
  for (let z = o.zA; z <= o.zB; z += 1) { diff += Math.abs(outlineEdge(o, 0, z, narrow) - outlineEdge(o, 1, z, narrow)); n++; }
  if (narrow === room) assert.ok(diff / n >= 1, `outline ${k}: the sides differ by ${(diff / n).toFixed(2)} m on average`);
 }
 assert.ok(sides >= 60, `${sides} of 80 sides vary by 2 m or more`);
 assert.ok(straight <= .2 * runs, `${straight} straight 15 m runs of ${runs}`);
});

test('the outline\'s value: 1 inside, a half on its edge, 0 by the ramp outside, nothing stepping at the centre line', () => {
 const c = holeCarry(longRec, 40, 200, () => 0), room = () => 20, o = carryOutline(c, streamOf(3), room);
 for (let z = o.zA + 10; z <= o.zB - 10; z += 5) for (const sd of [0, 1]) {
  const e = outlineEdge(o, sd, z, room), s = sd ? 1 : -1;
  assert.ok(Math.abs(outlineValue(o, z, s * e, room) - .5) < 1e-9, `the edge at ${z}`);
  assert.equal(outlineValue(o, z, s * (e + OUTLINE_RAMP), room), 0);
  assert.equal(outlineValue(o, z, s * (e - OUTLINE_RAMP), room), 1);
 }
 for (let z = o.zA; z <= o.zB; z += .5) assert.ok(Math.abs(outlineValue(o, z, -.01, room) - outlineValue(o, z, .01, room)) < .02, `a step at the centre line at ${z}`);
 assert.equal(outlineValue(o, o.zA - OUTLINE_RAMP, 0, room), 0, 'nothing past the back tip');
 assert.equal(outlineValue(o, o.zB + OUTLINE_RAMP, 0, room), 0, 'nothing past the front tip');
 assert.equal(outlineValue(null, 50, 0, room), 0);
});

test('no carry on the range', () => {
 // This also held a routed landscape until generator 128 made Mountain, the last of them, land
 // first; the old path went at step 11, so the range alone is left to carry the claim.
 for (const s of [{...RANGE_SETTINGS, biome: 'dmountain'}]) {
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
