// THE HOLE-OUT OVERVIEW AND THE GREEN VIEW LOOK DOWN THE HOLE'S OWN BEARING
// (9 December 2026). `summaryOrbit` started its orbit from world -z, which is
// behind the tee only on a hole along world +z -- every hole before piece 6.
// On land-first holes it put the cup within 60 px of the screen's edge or off
// it on 34% of 400 Endless holes (4% before piece 6), and smoke's `look`
// journey saw "the flourish drew 0 pixels" over a cup at x = -7. camera.js
// `holeBearing`, `summaryOrbitPose`, `holeOffset`; RESEARCH.md, *The hole-out
// overview looked from a fixed compass direction*.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {generateWorld} from '../src/course.js';
import {endlessHole, endlessSettings} from '../src/endless.js';
import {DEFAULT_CAMERA} from '../src/camera-prefs.js';
import {holeBearing, holeOffset, summaryOrbitPose, summaryOrbitStart, SUMMARY_TURN, GREEN_VIEW_OFFSET} from '../src/camera.js';

const W = 1920, H = 1080;
// Where the cup is on a 1920x1080 screen through the summary camera at
// `seconds` into the orbit; the same projection as renderer.js `screenPoint`.
function cupOnScreen(h, seconds = 0) {
 const q = summaryOrbitPose(h, seconds);
 const cam = new T.PerspectiveCamera(DEFAULT_CAMERA.fov, W / H, .15, 20000);
 cam.position.set(q.eye.x, q.eye.y, q.eye.z); cam.lookAt(q.look.x, q.look.y, q.look.z);
 cam.updateMatrixWorld(); cam.updateProjectionMatrix();
 const w = h.toWorld(h.pin), v = new T.Vector3(w.x, h.height(h.pin.x, h.pin.z), w.z).project(cam);
 return {x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, behind: v.z > 1 || v.z < -1};
}
const inMiddle = s => !s.behind && s.x >= W * .1 && s.x <= W * .9 && s.y >= H * .1 && s.y <= H * .9;

test('the hole-out overview puts the cup in the middle 80% of the screen on 60 Endless holes', () => {
 const bad = [];
 for (let i = 0; i < 60; i++) {
  const h = generateWorld(endlessSettings(endlessHole(`SUMMARY-${i}`, 0))).holes[0];
  const s = cupOnScreen(h);
  if (!inMiddle(s)) bad.push(`SUMMARY-${i}: cup at ${Math.round(s.x)},${Math.round(s.y)}${s.behind ? ' (behind)' : ''}`);
 }
 assert.deepEqual(bad, []);
});

test('and on every hole of a 9-hole course on three landscapes', () => {
 const bad = [];
 for (const biome of ['redwood', 'prairie', 'dresort']) {
  const w = generateWorld({seed: `SUMMARY-${biome}`, holes: 9, biome});
  w.holes.forEach((h, i) => { const s = cupOnScreen(h); if (!inMiddle(s)) bad.push(`${biome} hole ${i + 1}: cup at ${Math.round(s.x)},${Math.round(s.y)}`); });
 }
 assert.deepEqual(bad, []);
});

// A hole as routing.js builds one: its frame turned by `rotation`.
const hole = (rotation, origin = {x: 40, z: -25}) => {
 const c = Math.cos(rotation), s = Math.sin(rotation);
 return {length: 360, center: () => 0, height: () => 3, pin: {x: 2, z: 355},
  toWorld: p => ({x: origin.x + p.x * c + p.z * s, z: origin.z - p.x * s + p.z * c})};
};

test('a hole along world +z frames exactly as before: the old pi, the offset unchanged', () => {
 const h = hole(0);
 assert.equal(holeBearing(h), 0);
 assert.equal(summaryOrbitStart(h), Math.PI);
 assert.deepEqual(holeOffset(h, GREEN_VIEW_OFFSET), {...GREEN_VIEW_OFFSET});
});

test('the orbit starts behind the tee on any bearing, and still turns', () => {
 for (const r of [.3, 1.2, 2.5, -2.0, Math.PI]) {
  const h = hole(r), q = summaryOrbitPose(h, 0);
  const tee = h.toWorld({x: 0, z: 0}), green = h.toWorld({x: 0, z: h.length});
  // Nearer the tee than the green, and the green ahead of the camera.
  assert.ok(Math.hypot(q.eye.x - tee.x, q.eye.z - tee.z) < Math.hypot(q.eye.x - green.x, q.eye.z - green.z), `rotation ${r}`);
  const later = summaryOrbitPose(h, 10);
  assert.ok(Math.abs(later.angle - q.angle - 10 * SUMMARY_TURN) < 1e-12);
  assert.ok(Math.hypot(later.eye.x - q.eye.x, later.eye.z - q.eye.z) > 1);
 }
});

test('the green view stands beyond the green on the hole own bearing', () => {
 for (const r of [0, .7, 2.2, -1.4]) {
  const h = hole(r), o = holeOffset(h, GREEN_VIEW_OFFSET);
  const dir = {x: Math.sin(holeBearing(h)), z: Math.cos(holeBearing(h))};
  // 34 m further down the hole than the pin, 28 m to its right, 21 up.
  assert.ok(Math.abs(o.x * dir.x + o.z * dir.z - GREEN_VIEW_OFFSET.z) < 1e-9, `rotation ${r}`);
  assert.ok(Math.abs(Math.hypot(o.x, o.z) - Math.hypot(GREEN_VIEW_OFFSET.x, GREEN_VIEW_OFFSET.z)) < 1e-9);
  assert.equal(o.y, GREEN_VIEW_OFFSET.y);
 }
});
