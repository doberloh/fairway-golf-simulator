// Tee complexes (src/tee-complex.js; piece 6, part 3, step 2; generator 138): the kind by the land
// and the landscape, the sizes (PLACED: about 400 m2 a par 4 or 5, 500 to 600 m2 a par 3), every
// marker on its own pad, and the same pads for the same seed. Then on built courses: every hole of
// a land-first course has one of the five kinds, its markers stand on the tee they mark, and the
// driving range keeps today's mats.
import test from 'node:test';
import assert from 'node:assert/strict';
import {teeComplex, complexKind, padArea, TEE_COMPLEX, TEE_KINDS, TEE_RECORD, TEE_FREE_LIFT, liftCap, leastLift} from '../src/tee-complex.js';
import {random, teePad, teeBox, teeFrame, localSurface, TEE_PAD, TEE_ROUND, TEE_LIFT_CAP, TEE_LIFT_STEP} from '../src/course.js';
import {biomeOf} from '../src/biomes.js';
import {world} from './worlds.mjs';

const plan = (par, L) => par === 3
 ? {blue: {x: 0, z: 0}, white: {x: 0, z: 22}, red: {x: 0, z: 44}}
 : {blue: {x: 0, z: 0}, white: {x: 1.5, z: L * .09}, red: {x: -2, z: L * .18}};
const onPad = (m, p, inset = 0) => Math.abs(m.x - p.x) <= p.hx - inset + 1e-9 && Math.abs(m.z - p.z) <= p.hz - inset + 1e-9;

test('the kind follows the par, the land and the landscape', () => {
 const count = (par, rise, record, L = 380) => {
  const n = {};
  for (let i = 0; i < 400; i++) {
   const k = teeComplex({par, length: L, tees: plan(par, L), rise, record, rng: random('K' + i)}).kind;
   n[k] = (n[k] || 0) + 1;
  }
  return n;
 };
 const flat4 = count(4, .3, TEE_RECORD);
 assert.ok(!flat4.tiered && !flat4.runway, `flat par 4s are never tiered or a runway: ${JSON.stringify(flat4)}`);
 assert.ok(flat4.separate > 100 && flat4.combined > 60, `flat par 4s separate or combined: ${JSON.stringify(flat4)}`);
 const steep4 = count(4, -3.5, TEE_RECORD);
 assert.ok(steep4.tiered > 280, `a hole on a slope is tiered most of the time: ${JSON.stringify(steep4)}`);
 const p3 = count(3, 0, TEE_RECORD, 150);
 assert.ok(p3.runway > 250 && !p3.combined, `par 3s mostly one long tee: ${JSON.stringify(p3)}`);
 // The landscapes' own records (biomes.js `tees`).
 for (const b of ['dmountain', 'dresort']) {
  const r = biomeOf(b).tees;
  for (const [par, rise] of [[4, 0], [3, 0], [5, 5]]) assert.deepEqual(Object.keys(count(par, rise, r)), ['separate'], `${b}: separate pads, standing in the desert`);
 }
 for (const b of ['seaside', 'prairie']) {
  const n = count(4, 0, biomeOf(b).tees), s = count(4, 4, biomeOf(b).tees);
  assert.deepEqual(Object.keys(n), ['freeform'], `${b}: free-form on the flat`);
  assert.ok(!s.tiered, `${b}: never tiered, low`);
 }
 assert.equal(complexKind({par: 4, sets: 1, u: .5}), 'separate', 'one set: one pad');
 assert.equal(complexKind({par: 4, force: 'runway'}), 'runway', 'a forced kind is kept');
});

test('pad areas in the placed ranges, markers on their pads, pads in order and apart', () => {
 const kinds = {};
 for (let i = 0; i < 600; i++) {
  const par = 3 + (i % 3), L = par === 3 ? 120 + (i % 7) * 12 : par === 4 ? 260 + (i % 9) * 20 : 430 + (i % 6) * 25;
  const rise = ((i * 37) % 11) - 5, force = TEE_KINDS[i % 5];
  // (Never chosen: a par 3 has no combined tee, a long hole no runway: `complexKind`.)
  if ((force === 'combined' && par === 3) || (force === 'runway' && par !== 3)) continue;
  const tees = plan(par, L), c = teeComplex({par, length: L, tees, rise, rng: random('S' + i), force});
  kinds[c.kind] = (kinds[c.kind] || 0) + 1;
  const [lo, hi] = par === 3 ? [500, 600] : [360, 440];
  assert.ok(c.area >= lo && c.area <= hi, `${c.kind} par ${par}: ${c.area.toFixed(0)} m2 outside ${lo}-${hi}`);
  assert.ok(Math.abs(c.area - c.pads.reduce((s, p) => s + padArea(p), 0)) < 1e-6);
  // Every set has a marker, on the pad that lists it, inside it.
  const named = c.pads.flatMap(p => p.sets);
  assert.deepEqual([...named].sort(), Object.keys(tees).sort(), `${c.kind}: every set on exactly one pad`);
  for (const p of c.pads) {
   assert.ok(p.r > 0 && p.r <= Math.min(p.hx, p.hz) + 1e-9, `${c.kind}: a corner that fits`);
   for (const k of p.sets) assert.ok(onPad(c.markers[k], p, .5), `${c.kind} par ${par}: ${k} off its pad`);
  }
  // Back to front, and never touching the pad in front.
  for (let j = 1; j < c.pads.length; j++) {
   const a = c.pads[j - 1], b = c.pads[j];
   assert.ok(b.z - b.hz - (a.z + a.hz) >= a.gap - 1e-6, `${c.kind}: pad ${j} runs into the one behind it`);
  }
  // The forward pad's front no further forward than the forward set's place, plus a runway's end.
  const front = c.pads[c.pads.length - 1];
  assert.ok(front.z + front.hz <= Math.max(...Object.values(tees).map(t => t.z)) + front.hz + TEE_COMPLEX.runwayEnd + 1e-6, `${c.kind}: the complex ran forward`);
  // The back tee is the back marker.
  const zs = Object.fromEntries(Object.entries(c.markers).map(([k, m]) => [k, m.z]));
  assert.ok(zs.blue <= zs.white && zs.white <= zs.red, `${c.kind}: markers out of order ${JSON.stringify(zs)}`);
  // GENERATOR 140: only the back two sets are tiers (the owner: "C: Tier only the back two; the
  // forward tee keeps its own place further up the hole"), the forward tier `step` from the back
  // one the way the land goes, their collars meeting (2 x the margin edge to edge); the forward
  // set a separate pad, at its own plan place unless the tiers' room pushed it, kept the separate
  // pads' gap.
  if (c.kind === 'tiered') {
   const tiers = c.pads.filter(p => p.tier), rest = c.pads.filter(p => !p.tier);
   assert.equal(tiers.length, Math.min(TEE_COMPLEX.tierSets, c.pads.length), 'the back two are tiers');
   assert.ok(c.pads.slice(0, tiers.length).every(p => p.tier), 'the tiers are the back pads');
   assert.equal(tiers[0].step, 0, 'the back tier is the base');
   for (const p of tiers.slice(1)) assert.ok(Math.abs(p.step) >= .3 - 1e-9 && Math.abs(p.step) <= .6 + 1e-9 && Math.sign(p.step) === (rise < 0 ? -1 : 1), 'a tier steps the way the land goes');
   for (let j = 1; j < tiers.length; j++) assert.ok(Math.abs(tiers[j].z - tiers[j].hz - tiers[j - 1].z - tiers[j - 1].hz - 2 * 2.5 - TEE_COMPLEX.tierGap) < 1e-6, 'tier collars meet');
   for (const p of rest) {
    assert.equal(p.step, 0, 'the forward pad is not a tier');
    assert.ok(Math.abs(p.z - tees[p.sets[0]].z) < 1e-6 && Math.abs(p.x - tees[p.sets[0]].x) < 1e-6, 'the forward set keeps its own place');
   }
   if (rest.length) assert.ok(rest[0].z - rest[0].hz - tiers[tiers.length - 1].z - tiers[tiers.length - 1].hz >= 2 * 2.5 + TEE_COMPLEX.collarGap - 1e-6, 'the forward pad keeps the separate pads\' gap from the tiers');
  } else if (c.kind === 'separate' && par !== 3) for (let j = 1; j < c.pads.length; j++) {
   const a = c.pads[j - 1], b = c.pads[j];
   assert.ok(b.z - b.hz - (a.z + a.hz) >= 2 * 2.5 + TEE_COMPLEX.collarGap - 1e-6, 'separate collars (2.5 m round each pad) keep collarGap apart');
  }
 }
 assert.equal(Object.keys(kinds).length, 5, `all five kinds made: ${JSON.stringify(kinds)}`);
});

// The sight lift (generator 143; the work page's option B, built first: "Give the low oval tees on
// Seaside and Prairie a small lift (up to about half a metre) where it buys a view"). A pad whose
// sets are blind until the eye stands `need` m higher; `Infinity`: no lift sees.
const blindUntil = need => L => L < need - 1e-9;
test('a blind free-form tee takes the least step up to 0.5 m; other kinds as before', () => {
 assert.equal(TEE_FREE_LIFT, .5);
 assert.equal(liftCap('freeform', TEE_LIFT_CAP), .5);
 for (const k of ['separate', 'combined', 'runway', 'tiered']) assert.equal(liftCap(k, TEE_LIFT_CAP), TEE_LIFT_CAP);
 const lift = (kind, need, from = 0) => leastLift(blindUntil(need), {lift: from, cap: liftCap(kind, TEE_LIFT_CAP), step: TEE_LIFT_STEP});
 // Free-form: the least of the 0.3 m steps to the 0.5 m cap that sees.
 assert.equal(lift('freeform', .2), .3);
 assert.equal(lift('freeform', .3), .3);
 assert.equal(lift('freeform', .45), .5);
 assert.equal(lift('freeform', .5), .5);
 // Sightline's own lift, when it is less and sees, is taken.
 assert.equal(lift('freeform', .2, .25), .25);
 // 0.5 m does not buy the view: none.
 assert.equal(lift('freeform', .6), 0);
 assert.equal(lift('freeform', Infinity), 0);
 // A tee that sees is not touched, whatever sightline asked.
 assert.equal(lift('freeform', 0), 0);
 assert.equal(lift('freeform', 0, .4), 0);
 // Other kinds: the 0.3 m steps to 1.2 m, exactly as at generator 142.
 for (const k of ['separate', 'combined', 'runway', 'tiered']) {
  assert.equal(lift(k, 0), 0);
  assert.equal(lift(k, .2), .3);
  assert.equal(lift(k, .45), .6);
  assert.equal(lift(k, .7), 3 * .3);
  assert.equal(lift(k, 1.1), 1.2);
  assert.equal(lift(k, 1.3), 0);
  assert.equal(lift(k, .7, .8), .8);
 }
 // No cap, no lift (a forward tier waits for its pair; a hole that keeps its blind shot).
 assert.equal(leastLift(blindUntil(.2), {lift: 0, cap: 0, step: TEE_LIFT_STEP}), 0);
});

test('the same seed makes the same complex, from three draws', () => {
 const a = teeComplex({par: 4, length: 380, tees: plan(4, 380), rise: 1, rng: random('SAME')});
 const b = teeComplex({par: 4, length: 380, tees: plan(4, 380), rise: 1, rng: random('SAME')});
 assert.deepEqual(a, b);
 let n = 0; const r = random('COUNT'), counted = () => { n++; return r(); };
 teeComplex({par: 3, length: 150, tees: plan(3, 150), rng: counted});
 assert.equal(n, 3, 'three draws a hole, whatever the kind');
});

test('on a land-first course every hole has a complex, painted and played where it stands', () => {
 for (const biome of ['parkland', 'seaside', 'dmountain']) {
  const w = world({seed: 'FAIRWAY', biome, holes: 9});
  for (const h of w.holes) {
   assert.ok(TEE_KINDS.includes(h.teeKind), `${biome} hole ${h.hole + 1}: a kind (${h.teeKind})`);
   let area = 0;
   for (const [k, t] of Object.entries(h.tees)) {
    const own = teePad(t), p = own ?? teePad(h.tees[t.on]);
    assert.ok(p, `${biome} hole ${h.hole + 1} ${k}: stands on a pad`);
    if (own) { assert.ok(t.pad, 'a complex pad'); area += 4 * p.hx * p.rz - (4 - Math.PI) * p.r * p.r; }
    // The marker on the pad's centre line, inside it, and the lie there a tee.
    const f = teeFrame(t.x - p.x, t.z - p.z, p.ux, p.uz);
    assert.ok(Math.abs(f.across) < .05, `${biome} hole ${h.hole + 1} ${k}: on the pad's centre line (${f.across.toFixed(2)})`);
    assert.ok(teeBox(f.across, f.along, p.hx, p.rz, p.r) < -.5, `${biome} hole ${h.hole + 1} ${k}: inside its pad`);
    assert.equal(localSurface(h, t.x, t.z), 'tee');
   }
   const [lo, hi] = h.par === 3 ? [500, 600] : [360, 440];
   assert.ok(area >= lo * .5 && area <= hi + 1, `${biome} hole ${h.hole + 1}: ${area.toFixed(0)} m2 of tee`);
  }
  assert.ok(w.teeRefusals && w.teeRefusals.tried > 0 && w.teeRefusals.otherHole >= 0, `${biome}: the siting's refusals counted`);
 }
});

test('the driving range keeps its mats: no complex, today\'s pads', () => {
 const w = world({seed: 'FAIRWAY', range: true});
 for (const h of w.holes) for (const t of Object.values(h.tees)) {
  assert.equal(t.pad, undefined, 'a range mat has no complex');
  const p = teePad(t);
  assert.deepEqual([p.x, p.hx, p.rz, p.r], [t.x, TEE_PAD.x, TEE_PAD.z, TEE_ROUND]);
 }
});
