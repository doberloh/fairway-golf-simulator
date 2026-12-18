// THE FLYOVER: camera-tours.js makeFlyover -- the hole's sweep alone (since
// 17 December 2026), and `sweep:false`, the old circle the device watch
// flies. On the holes tests/hole-sweep.test.mjs walks: three seeds each of
// Redwood Coast (the tallest crowns), Classic Parkland and Desert Mountain
// (the steepest rock), nine holes each, par 3s and the longest holes among
// them.
import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './worlds.mjs';
import {makeFlyover, makeHoleTour, makeHoleSweep, FLYOVER_RATE} from '../src/camera-tours.js';
import {introTimes} from '../src/hole-intro.js';

const COURSES = [];
for (const biome of ['redwood', 'parkland', 'dmountain'])
 for (const seed of ['SWEEP-A', 'SWEEP-B', 'SWEEP-C']) COURSES.push({biome, seed, holes: 9});

const FPS = 60;

test('sweep:false is exactly today\'s circle, pose for pose', () => {
 const w = world(COURSES[1]);
 for (const h of w.holes.slice(0, 3)) {
  const f = makeFlyover(h, w, {sweep: false}), c = makeHoleTour(h, w);
  assert.equal(f.duration, c.duration);
  assert.ok(Math.abs(f.duration - 55.85) < .01, `${f.duration} s`);
  assert.equal(f.sweepSeconds, 0); assert.equal(f.joinSeconds, 0);
  for (let t = 0; t <= c.duration + .5; t += .37) {
   const a = f.pose(t), b = c.pose(t);
   for (const k of ['x', 'y', 'z']) {assert.equal(a.eye[k], b.eye[k]); assert.equal(a.target[k], b.target[k]);}
   assert.equal(a.look, a.target); assert.equal(a.done, b.done); assert.equal(a.phase, 'circle');
  }
 }
});

test('the circle\'s start angle: angle 0 unless given, and a given one only turns it', () => {
 const w = world(COURSES[1]), h = w.holes[0];
 const a = makeHoleTour(h, w), b = makeHoleTour(h, w, {start: 1.3});
 assert.equal(a.duration, b.duration);
 // b at time t stands where a stands 1.3 radians later.
 const t = 1.3 / FLYOVER_RATE, p = a.pose(t), q = b.pose(0);
 for (const k of ['x', 'y', 'z']) assert.ok(Math.abs(p.eye[k] - q.eye[k]) < 1e-6);
 assert.ok(b.pose(0).eye.distanceTo(b.pose(b.duration).eye) < 1e-6, 'the lap closes on itself from any start');
});

// The player's Flyover is the sweep alone (the owner, 17 December 2026:
// "Only the sweep, then back to the ball"): the introduction's own sweep pose
// for pose, phase 'sweep' throughout, not done before its last second and done
// at it -- which is what makes main.js stopTour fly the camera back to the
// ball. (Until then it went on into a spiral out from the green and the
// circle; this test walked their joins and clearances.)
for (const settings of COURSES) {
 test(`the Flyover on ${settings.biome} ${settings.seed}: the sweep alone, then done`, () => {
  const w = world(settings);
  for (const h of w.holes) {
   const name = `${settings.biome} ${settings.seed} hole ${h.hole + 1}`;
   const f = makeFlyover(h, w), S = introTimes(h.length, h.par).sweep;
   assert.equal(f.sweepSeconds, S); assert.equal(f.duration, S);
   assert.ok(!('joinSeconds' in f) && !('circle' in f), `${name}: nothing after the sweep`);
   const intro = makeHoleSweep(h, w, {seconds: S});
   const n = Math.ceil(S * FPS);
   for (let i = 0; i <= n; i++) {
    const t = Math.min(S, i / FPS), q = f.pose(t), r = intro.pose(t);
    assert.equal(q.phase, 'sweep', `${name}: the ${q.phase} at ${t.toFixed(2)} s`);
    assert.equal(q.look, q.target);
    assert.ok(q.eye.distanceTo(r.eye) < 1e-9 && q.look.distanceTo(r.look) < 1e-9, `${name}: off the introduction's sweep at ${t.toFixed(2)} s`);
    if (t < S) assert.ok(!q.done, `${name}: done early at ${t.toFixed(2)} s`);
   }
   assert.ok(f.pose(S).done, `${name}: not done at the sweep's end`);
   // Past its end (a late frame) it holds the sweep's last pose, still done.
   const late = f.pose(S + 1), end = intro.pose(S);
   assert.ok(late.done && late.phase === 'sweep' && late.eye.distanceTo(end.eye) < 1e-9);
   // At rest when it ends, so the flight back to the ball starts from still.
   assert.ok(f.pose(S - 1 / FPS).eye.distanceTo(end.eye) < .05, `${name}: still moving ${f.pose(S - 1 / FPS).eye.distanceTo(end.eye).toFixed(3)} m a frame at the end`);
  }
 });
}

test('the Flyover\'s length: the introduction\'s sweep seconds, or `seconds` when given', () => {
 const w = world(COURSES[1]), h = w.holes[0];
 assert.equal(makeFlyover(h, w).duration, introTimes(h.length, h.par).sweep);
 assert.equal(makeFlyover(h, w, {par: 3}).duration, introTimes(h.length, 3).sweep);
 const f = makeFlyover(h, w, {seconds: 4});
 assert.equal(f.duration, 4); assert.ok(!f.pose(3.99).done && f.pose(4).done);
});
