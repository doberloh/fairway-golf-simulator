// THE MAIN MENU'S PASS (piece 5, part 4): camera-tours.js makeMenuPass, a
// slow pass along the showcase hole that fades out, holds dark and starts
// again. On the holes tests/hole-sweep.test.mjs walks: three seeds each of
// Redwood Coast, Classic Parkland and Desert Mountain, nine holes each.
import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './worlds.mjs';
import {makeMenuPass, menuPassFade, MENU_PASS, canopyTop, makeHoleSweep} from '../src/camera-tours.js';

const COURSES = [];
for (const biome of ['redwood', 'parkland', 'dmountain'])
 for (const seed of ['SWEEP-A', 'SWEEP-B', 'SWEEP-C']) COURSES.push({biome, seed, holes: 9});

test('the menu\'s numbers are one table, each a single number', () => {
 for (const k of ['speed', 'minSeconds', 'maxSeconds', 'easeSeconds', 'floor', 'endLift', 'short', 'fadeOut', 'fadeIn', 'hold'])
  assert.ok(Number.isFinite(MENU_PASS[k]), k);
 assert.ok(Object.isFrozen(MENU_PASS));
});

test('the fade is a pure function of loop time: clear in the pass, dark in the hold, monotone between', () => {
 const D = 40, {fadeIn, fadeOut, hold} = MENU_PASS, loop = D + hold;
 assert.equal(menuPassFade(0, D), 1, 'the loop opens dark (it follows the hold)');
 for (let t = fadeIn; t <= D - fadeOut; t += .05) assert.equal(menuPassFade(t, D), 0, `dark at ${t.toFixed(2)} s`);
 for (let t = D; t < loop; t += .02) assert.equal(menuPassFade(t, D), 1, `not dark in the hold at ${t.toFixed(2)} s`);
 for (let t = 0; t < fadeIn; t += .01) assert.ok(menuPassFade(t + .01, D) <= menuPassFade(t, D) + 1e-12, 'the fade in only clears');
 for (let t = D - fadeOut; t < D; t += .01) assert.ok(menuPassFade(t + .01, D) >= menuPassFade(t, D) - 1e-12, 'the fade out only darkens');
 // The loop: the same at t and t + loop.
 for (const t of [.3, 10, D - .2, D + .1]) assert.ok(Math.abs(menuPassFade(t, D) - menuPassFade(t + loop, D)) < 1e-12);
});

test('the introduction\'s sweep is the same arithmetic with the options at their defaults', () => {
 const w = world(COURSES[1]), h = w.holes[0];
 const a = makeHoleSweep(h, w, {seconds: 5}), b = makeHoleSweep(h, w, {seconds: 5, endLift: 22, short: 55, floor: 12, ease: 'whole', easeSeconds: 3});
 for (let t = 0; t <= 5; t += .13) {const p = a.pose(t), q = b.pose(t); for (const k of ['x', 'y', 'z']) {assert.equal(p.eye[k], q.eye[k]); assert.equal(p.look[k], q.look[k]);}}
});

for (const settings of COURSES) {
 test(`the menu's pass on ${settings.biome} ${settings.seed}: its time, an even pace, clear, at rest at its ends`, () => {
  const w = world(settings);
  for (const h of w.holes) {
   const name = `${settings.biome} ${settings.seed} hole ${h.hole + 1}`;
   const p = makeMenuPass(h, w), D = p.duration, e = MENU_PASS.easeSeconds;
   // Its time, by the line's length, inside the clamp.
   const want = Math.min(MENU_PASS.maxSeconds, Math.max(MENU_PASS.minSeconds, p.length / MENU_PASS.speed + e));
   assert.ok(Math.abs(D - want) < 1e-9, `${name}: ${D} s`);
   assert.ok(D >= MENU_PASS.minSeconds && D <= MENU_PASS.maxSeconds);
   assert.ok(Math.abs(p.loop - (D + MENU_PASS.hold)) < 1e-9);
   // An even pace in the middle (ground covered, a second at a time): within
   // 10% of the cruise, which is the line's length over D less one ramp.
   const cruise = p.length / (D - e);
   const flat = t => {const a = p.pose(t).eye, b = p.pose(t + .5).eye; return Math.hypot(b.x - a.x, b.z - a.z) / .5;};
   for (let t = e + .5; t <= D - e - 1; t += .5) {
    const v = flat(t);
    assert.ok(Math.abs(v - cruise) <= cruise * .1, `${name}: ${v.toFixed(2)} m/s at ${t.toFixed(1)} s against ${cruise.toFixed(2)}`);
   }
   if (D > MENU_PASS.minSeconds + 1e-9 && D < MENU_PASS.maxSeconds - 1e-9) assert.ok(Math.abs(cruise - MENU_PASS.speed) < 1e-6, `${name}: cruises at ${cruise.toFixed(2)} m/s`);
   // At rest at both ends.
   const speed = t => p.pose(t + .01).eye.distanceTo(p.pose(t).eye) / .01;
   assert.ok(speed(0) < cruise * .05 && speed(D - .011) < cruise * .05, `${name}: not at rest at its ends`);
   // Clear, every quarter second: ground + floor - 10 (the floor holds at the
   // line's samples, sampled 12 m to each side; the curve between samples
   // and the eased height may come within 10 of it) and over every crown by
   // 6 (SWEEP_CANOPY 8 at the samples; 2 m for the curve between them).
   const trees = w.trees.filter(t => Math.hypot(t.x - h.worldGreen.x, t.z - h.worldGreen.z) < h.length + 200);
   for (let t = 0; t <= D; t += .25) {
    const q = p.pose(t).eye, g = w.height(q.x, q.z), c = canopyTop(trees, q.x, q.z);
    assert.ok(q.y - g >= MENU_PASS.floor - 10, `${name}: ${(q.y - g).toFixed(1)} m over the ground at ${t.toFixed(2)} s`);
    assert.ok(q.y - c >= 6, `${name}: ${(q.y - c).toFixed(1)} m over a crown at ${t.toFixed(2)} s`);
   }
   // The hold sits on the last picture.
   assert.ok(p.pose(D + .2).eye.distanceTo(p.pose(D).eye) < 1e-9);
  }
 });
}
