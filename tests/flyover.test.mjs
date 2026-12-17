// THE FLYOVER (piece 5, part 4): camera-tours.js makeFlyover -- the hole's
// sweep, a spiral out from the green into the circle, then the circle. On the
// holes tests/hole-sweep.test.mjs walks: three seeds each of Redwood Coast
// (the tallest crowns), Classic Parkland and Desert Mountain (the steepest
// rock), nine holes each, par 3s and the longest holes among them.
import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './worlds.mjs';
import {makeFlyover, makeHoleTour, makeHoleSweep, FLYOVER, FLYOVER_RATE, canopyTop} from '../src/camera-tours.js';
import {introTimes} from '../src/hole-intro.js';

const COURSES = [];
for (const biome of ['redwood', 'parkland', 'dmountain'])
 for (const seed of ['SWEEP-A', 'SWEEP-B', 'SWEEP-C']) COURSES.push({biome, seed, holes: 9});

const FPS = 60, TURN = 25; // degrees a second, after the sweep
const deg = r => r * 180 / Math.PI;
const dir = q => {const x = q.target.x - q.eye.x, y = q.target.y - q.eye.y, z = q.target.z - q.eye.z, l = Math.hypot(x, y, z); return {x: x / l, y: y / l, z: z / l};};
const turned = (a, b) => deg(Math.acos(Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z))));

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

for (const settings of COURSES) {
 test(`the Flyover on ${settings.biome} ${settings.seed}: in order, joined, smooth, clear`, () => {
  const w = world(settings);
  for (const h of w.holes) {
   const name = `${settings.biome} ${settings.seed} hole ${h.hole + 1}`;
   const f = makeFlyover(h, w), S = introTimes(h.length, h.par).sweep, B = FLYOVER.blend;
   // Phases and their times.
   assert.equal(f.sweepSeconds, S); assert.equal(f.joinSeconds, B);
   assert.ok(Math.abs(f.duration - (S + Math.PI * 2 / FLYOVER_RATE + FLYOVER.spinUp / 2)) < 1e-9, `${name}: ${f.duration} s`);
   assert.equal(f.pose(S - .01).phase, 'sweep'); assert.equal(f.pose(S).phase, 'join');
   assert.equal(f.pose(S + B - .01).phase, 'join'); assert.equal(f.pose(S + B).phase, 'circle');
   // The introduction's own sweep, frame for frame, then a join with no jump.
   const intro = makeHoleSweep(h, w, {seconds: S});
   for (const t of [0, S / 3, S * .9]) assert.ok(f.pose(t).eye.distanceTo(intro.pose(t).eye) < 1e-9);
   const end = intro.pose(S), j = f.pose(S);
   assert.ok(j.eye.distanceTo(end.eye) < 1e-6, `${name}: the join starts ${j.eye.distanceTo(end.eye).toFixed(3)} m from where the sweep stopped`);
   assert.ok(j.target.distanceTo(end.look) < 1e-6, `${name}: the join's first look is off the sweep's last`);
   {const a = f.pose(S + B - 1e-7), b = f.pose(S + B);
    assert.ok(a.eye.distanceTo(b.eye) < .01 && a.target.distanceTo(b.target) < .01, `${name}: a jump where the join meets the circle`);}
   // The sweep's own fastest frame and fastest turn.
   let sweepStep = 0, sweepTurn = 0;
   {let last = null;
    for (let i = 0; i <= Math.ceil(S * FPS); i++) {
     const q = intro.pose(Math.min(S, i / FPS)), d = {eye: q.eye, target: q.look};
     if (last) {sweepStep = Math.max(sweepStep, q.eye.distanceTo(last.eye)); sweepTurn = Math.max(sweepTurn, turned(dir(last), dir(d)) * FPS);}
     last = {eye: q.eye.clone(), target: q.look.clone()};
    }}
   // The whole Flyover at 60 frames a second.
   const trees = w.trees.filter(t => Math.hypot(t.x - j.target.x, t.z - j.target.z) < f.circle.radius + h.length + 120);
   let last = null, worstStep = 0, worstTurn = 0, worstSweepTurn = 0, ground = Infinity, crown = Infinity;
   const n = Math.ceil(f.duration * FPS);
   for (let i = 0; i <= n; i++) {
    const t = Math.min(f.duration, i / FPS), q = f.pose(t);
    assert.equal(q.look, q.target);
    if (i < n) assert.ok(!q.done, `${name}: done early at ${t.toFixed(2)} s`);
    if (last) {
     const step = q.eye.distanceTo(last.eye), turn = turned(dir(last), dir(q)) * FPS;
     if (t > S) {worstStep = Math.max(worstStep, step); worstTurn = Math.max(worstTurn, turn);}
     else worstSweepTurn = Math.max(worstSweepTurn, turn);
    }
    last = {eye: q.eye.clone(), target: q.target.clone()};
   }
   assert.ok(f.pose(f.duration).done, `${name}: never done`);
   assert.ok(worstStep <= sweepStep * 1.5 + 1e-9, `${name}: the eye moved ${worstStep.toFixed(2)} m in a frame after the sweep (the sweep's fastest ${sweepStep.toFixed(2)})`);
   assert.ok(worstTurn <= TURN, `${name}: the view turned ${worstTurn.toFixed(1)} degrees a second after the sweep`);
   assert.ok(worstSweepTurn <= sweepTurn + 1e-6, `${name}: the sweep turned faster than the introduction's`);
   // The join's clearance at each of its own samples (FLYOVER.step seconds)
   // up to the last FLYOVER.handover seconds, where the circle's own
   // clearance takes over: ground + FLYOVER.ground and crowns +
   // FLYOVER.canopy, exactly. Nothing lifted it at the seam.
   assert.ok(f.seam[0] < 1e-6, `${name}: the join needed a ${f.seam[0].toFixed(1)} m jump at the seam`);
   const N = Math.round(B / FLYOVER.step);
   for (let k = 0; k * B / N <= B - FLYOVER.handover + 1e-9; k++) {
    const q = f.pose(S + k * B / N), g = w.height(q.eye.x, q.eye.z), c = canopyTop(trees, q.eye.x, q.eye.z);
    ground = Math.min(ground, q.eye.y - g); crown = Math.min(crown, q.eye.y - c);
   }
   assert.ok(ground >= FLYOVER.ground - 1e-6, `${name}: the join came within ${ground.toFixed(1)} m of the ground`);
   assert.ok(crown >= FLYOVER.canopy - 1e-6, `${name}: the join came within ${crown.toFixed(1)} m of a crown`);
   // Every frame of the join, the hand-over included: what the straight line
   // between two samples and the circle's own ring allow (stated: ground +
   // 10 and crowns + 6).
   for (let i = Math.ceil(S * FPS); i <= Math.floor((S + B) * FPS); i++) {
    const q = f.pose(i / FPS);
    assert.ok(q.eye.y - w.height(q.eye.x, q.eye.z) >= FLYOVER.ground - 2, `${name}: ${(q.eye.y - w.height(q.eye.x, q.eye.z)).toFixed(1)} m over the ground at ${(i / FPS).toFixed(2)} s`);
    assert.ok(q.eye.y - canopyTop(trees, q.eye.x, q.eye.z) >= FLYOVER.canopy - 2, `${name}: in a crown at ${(i / FPS).toFixed(2)} s`);
   }
  }
 });
}
