// THE HOLE'S SWEEP (piece 5, part 3: hole introductions), on real holes:
// camera-tours.js makeHoleSweep and makeIntroPath. Three seeds of Redwood
// Coast (the tallest crowns), Classic Parkland and Desert Mountain (the
// steepest rock), nine holes each.
import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './worlds.mjs';
import {makeHoleSweep, makeIntroPath, holeEstablishingPose, SETTLE_BACK} from '../src/camera-tours.js';
import {introTimes, INTRO} from '../src/hole-intro.js';

const COURSES = [];
for (const biome of ['redwood', 'parkland', 'dmountain'])
 for (const seed of ['SWEEP-A', 'SWEEP-B', 'SWEEP-C']) COURSES.push({biome, seed, holes: 9});

const FPS = 60;
const canopyAt = (trees, x, z) => {
 let top = -Infinity;
 for (const t of trees) if (Math.hypot(x - t.x, z - t.z) < t.r * 1.9 + 4) top = Math.max(top, t.y + t.h * 1.18);
 return top;
};

for (const settings of COURSES) {
 test(`the sweep on ${settings.biome} ${settings.seed}: clear, smooth, down the hole to the pin`, () => {
  const w = world(settings);
  let bent = 0;
  for (const h of w.holes) {
   const name = `${settings.biome} ${settings.seed} hole ${h.hole + 1}`;
   const times = introTimes(h.length, h.par);
   assert.ok(times.sweep >= INTRO.minSweep && times.sweep <= INTRO.maxSweep, `${name}: ${times.sweep} s`);
   assert.ok(times.total <= INTRO.maxTotal + 1e-9, `${name}: ${times.total} s in all`);
   const s = makeHoleSweep(h, w, {seconds: times.sweep});
   assert.equal(s.duration, times.sweep);
   // Starts where the establishing pose stands, looking down the hole.
   const p0 = s.pose(0), est = holeEstablishingPose(h), green = h.worldGreen;
   assert.ok(Math.hypot(p0.eye.x - est.eye.x, p0.eye.z - est.eye.z) < 1e-6, `${name}: starts away from the establishing pose`);
   assert.ok(Math.hypot(green.x - p0.look.x, green.z - p0.look.z) < Math.hypot(green.x - p0.eye.x, green.z - p0.eye.z), `${name}: starts looking away from the green`);
   // Ends looking at the pin, short of it and above it.
   const end = s.pose(s.duration), pin = h.worldPin, pinY = w.height(pin.x, pin.z);
   assert.ok(end.done);
   const fx = end.look.x - end.eye.x, fy = end.look.y - end.eye.y, fz = end.look.z - end.eye.z;
   const px = pin.x - end.eye.x, py = pinY + 1 - end.eye.y, pz = pin.z - end.eye.z;
   const cos = (fx * px + fy * py + fz * pz) / (Math.hypot(fx, fy, fz) * Math.hypot(px, py, pz));
   // Within 8 degrees of the middle: inside even an upright phone's picture
   // (about 26 degrees across at the play camera's 53 degree height).
   assert.ok(cos > Math.cos(8 * Math.PI / 180), `${name}: the pin is ${(Math.acos(cos) * 180 / Math.PI).toFixed(1)} degrees off the middle`);
   assert.ok(Math.hypot(px, pz) > 20, `${name}: ends ${Math.hypot(px, pz).toFixed(0)} m from the pin`);
   // The hole's line, for "followed the dogleg".
   const line = [];
   for (let z = -80; z <= h.length; z += 2) line.push(h.toWorld({x: h.center(Math.max(0, Math.min(h.length, z))), z}));
   const offLine = q => Math.min(...line.map(p => Math.hypot(p.x - q.x, p.z - q.z)));
   // How far the straight tee-green chord strays from the line: a bend.
   {const a = h.worldTee, b = green, lx = b.x - a.x, lz = b.z - a.z, ll = Math.hypot(lx, lz) || 1;
    const stray = Math.max(...line.map(p => Math.abs((p.x - a.x) * lz - (p.z - a.z) * lx) / ll));
    if (stray > 25) bent++;}
   const trees = w.trees.filter(t => line.some(p => Math.abs(p.x - t.x) < 90 && Math.abs(p.z - t.z) < 90));
   let last = null, lastStep = null, lastLook = null;
   const n = Math.ceil(s.duration * FPS);
   for (let i = 0; i <= n; i++) {
    const t = Math.min(s.duration, i / FPS), q = s.pose(t);
    if (i % 6 === 0) {
     const ground = w.height(q.eye.x, q.eye.z);
     assert.ok(q.eye.y - ground >= 3, `${name}: ${(q.eye.y - ground).toFixed(1)} m over the ground at ${t.toFixed(2)} s`);
     const crown = canopyAt(trees, q.eye.x, q.eye.z);
     assert.ok(q.eye.y > crown, `${name}: inside a crown at ${t.toFixed(2)} s (${q.eye.y.toFixed(1)} against ${crown.toFixed(1)} m)`);
     assert.ok(offLine(q.eye) < 4, `${name}: ${offLine(q.eye).toFixed(1)} m off the hole's line at ${t.toFixed(2)} s`);
    }
    if (last) {
     const step = Math.hypot(q.eye.x - last.x, q.eye.y - last.y, q.eye.z - last.z);
     assert.ok(step < 3, `${name}: the eye jumped ${step.toFixed(2)} m in a frame at ${t.toFixed(2)} s`);
     if (lastStep !== null) assert.ok(Math.abs(step - lastStep) < .25, `${name}: the eye's pace changed by ${Math.abs(step - lastStep).toFixed(2)} m between frames at ${t.toFixed(2)} s`);
     const lookStep = Math.hypot(q.look.x - lastLook.x, q.look.y - lastLook.y, q.look.z - lastLook.z);
     assert.ok(lookStep < 4, `${name}: the look jumped ${lookStep.toFixed(2)} m in a frame at ${t.toFixed(2)} s`);
     lastStep = step;
    }
    last = q.eye.clone(); lastLook = q.look.clone();
   }
   // Eased: leaves and arrives at rest.
   const v = t => s.pose(t + .01).eye.distanceTo(s.pose(t).eye) / .01, mid = v(s.duration / 2);
   assert.ok(v(0) < mid * .1 && v(s.duration - .011) < mid * .1, `${name}: not eased at its ends`);
  }
  return bent;
 });
}

test('at least some of the holes walked bend, so "follows the dogleg" is tested on one', () => {
 let bent = 0;
 for (const settings of COURSES) {
  const w = world(settings);
  for (const h of w.holes) {
   const a = h.worldTee, b = h.worldGreen, lx = b.x - a.x, lz = b.z - a.z, ll = Math.hypot(lx, lz) || 1;
   let stray = 0;
   for (let z = 0; z <= h.length; z += 5) {const p = h.toWorld({x: h.center(z), z}); stray = Math.max(stray, Math.abs((p.x - a.x) * lz - (p.z - a.z) * lx) / ll);}
   if (stray > 25) bent++;
  }
 }
 assert.ok(bent >= 3, `only ${bent} holes bend by more than 25 m`);
});

test('the settle cuts to just behind and above the address view and eases into it', () => {
 const w = world(COURSES[1]), h = w.holes[0];
 const s = makeHoleSweep(h, w, {seconds: 5});
 const address = {eye: {x: 10, y: 9 + w.height(10, 0), z: 0}, look: {x: 10, y: w.height(10, 40), z: 40}};
 const p = makeIntroPath(s, address, w, {settle: 1});
 assert.equal(p.duration, 6);
 assert.equal(p.sweepSeconds, 5);
 // The sweep is the sweep until its end.
 assert.ok(p.pose(4.9).eye.distanceTo(s.pose(4.9).eye) < 1e-9);
 assert.ok(!p.pose(4.99).done);
 // The settle's first picture: behind (away from the look) and above.
 const a = p.pose(5);
 assert.ok(a.eye.z < address.eye.z - SETTLE_BACK + .01, `settle starts at z ${a.eye.z}`);
 assert.ok(a.eye.y > address.eye.y, 'the settle starts above the address view');
 // Ends exactly on the address view, at rest.
 const end = p.pose(6);
 assert.ok(end.done);
 for (const k of ['x', 'y', 'z']) assert.ok(Math.abs(end.eye[k] - address.eye[k]) < 1e-9, `ended off on ${k}`);
 assert.ok(Math.abs(end.look.z - address.look.z) < 1e-9);
 const speed = t => p.pose(t + .01).eye.distanceTo(p.pose(t).eye) / .01;
 assert.ok(speed(5.989) < speed(5.5) * .1, 'arrives at rest');
});
