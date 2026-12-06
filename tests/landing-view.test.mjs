// The landing zone and how much of it a tee sees (src/landing-view.js; piece 6,
// part 1, step 1). Synthetic holes on synthetic ground, so each case says one
// thing: a ridge hides, flat ground does not, a dogleg's zone follows its own
// line, and a par 3 plays to its green.
import test from 'node:test';
import assert from 'node:assert/strict';
import {greenDistance, fairwayWidth} from '../src/course.js';
import {landingZone, landingView, greenSiteSlope, zoneSlope} from '../src/landing-view.js';

// A hole in its own frame, laid on the world with no turn: local and world
// are the same coordinates. `center` is the hole's line.
function hole({par = 4, length = 380, center = () => 0, half = 16} = {}) {
 return {
  par, length, center, phase: 0, greenSize: 17, greenAspect: 1.17, mowStart: 22,
  green: {x: center(length), z: length},
  width: () => half, leftWidth: () => half, rightWidth: () => half,
  tees: {blue: {x: 0, z: 0}, white: {x: 0, z: 12}, red: {x: 0, z: 40}},
  settings: {semiRough: 6},
  toWorld: p => ({x: p.x, z: p.z}),
 };
}
const flat = () => 0;

test('flat ground: every point of every zone is seen', () => {
 const h = hole();
 for (const name of ['blue', 'white', 'red']) {
  const v = landingView(h, name, undefined, flat);
  assert.ok(v.n >= 5, `${name}: a zone of ${v.n} points`);
  assert.equal(v.share, 1, `${name}: ${v.visible} of ${v.n} seen`);
  assert.equal(v.teeY, 0);
  assert.equal(v.landY, 0);
 }
});

test('a ridge in front of the tee hides the whole zone', () => {
 const h = hole();
 // 12 m of ridge 70 to 100 m out, the blue and white tees behind it.
 const ridge = (x, z) => z > 70 && z < 100 ? 12 : 0;
 for (const name of ['blue', 'white']) {
  const v = landingView(h, name, undefined, ridge);
  assert.equal(v.visible, 0, `${name}: ${v.visible} of ${v.n} seen over the ridge`);
  assert.equal(v.share, 0);
 }
 // The same ridge, seen from 30 m up: the zone comes back into view.
 const high = landingView(h, 'blue', 30, ridge);
 assert.ok(high.share > 0, 'raising the eye sees over it');
});

test('blue lands further than white, and red from its own tee', () => {
 const h = hole({length: 480});
 const blue = landingZone(h, 'blue'), white = landingZone(h, 'white'), red = landingZone(h, 'red');
 assert.ok(blue.at.z > white.at.z, `blue ${blue.at.z} beyond white ${white.at.z}`);
 assert.ok(red.at.z > white.at.z, `red ${red.at.z} beyond white ${white.at.z}: the same drive from a tee 28 m ahead`);
});

test("a dogleg's zone lies along its own line", () => {
 // Straight for 150 m, then bending right at 0.8 across per metre along.
 const center = z => z > 150 ? (z - 150) * .8 : 0;
 const h = hole({length: 420, center});
 const zone = landingZone(h, 'blue');
 assert.ok(zone.at.z > 150, 'the drive comes down past the corner');
 assert.ok(Math.abs(zone.at.x - center(zone.at.z)) < 1e-9);
 for (const p of zone.points) {
  const half = fairwayWidth(h, p.z, 0, Math.sign(p.x - center(p.z)) || 1);
  assert.ok(Math.abs(p.x - center(p.z)) <= half + 1e-9, `(${p.x.toFixed(1)}, ${p.z.toFixed(1)}) is on the fairway`);
 }
 // Nowhere near the straight line the tee points down.
 assert.ok(zone.points.every(p => p.x > 20), 'the zone has turned with the hole');
});

test("a par 3's zone is its green", () => {
 const h = hole({par: 3, length: 150});
 const zone = landingZone(h, 'blue');
 assert.deepEqual(zone.at, h.green);
 assert.ok(zone.points.length >= 5, `${zone.points.length} points on the green`);
 for (const p of zone.points) assert.ok(greenDistance(h, p.x, p.z) <= 0, 'on the putting surface');
 assert.equal(landingView(h, 'white', undefined, flat).share, 1);
});

test("a zone's slope counts only the points kept", () => {
 const h = hole();
 const zone = landingZone(h, 'blue');
 // A 40% bank on the right of the centre line, flat on the left.
 const bank = (x, z) => x > 5 ? .4 * (x - 5) : 0;
 assert.ok(Math.abs(zoneSlope(h, zone, bank) - .4) < 1e-9, 'every point: the bank is the steepest');
 assert.equal(zoneSlope(h, zone, bank, q => q.x <= 0), 0, 'the bank left out');
 assert.equal(zoneSlope(h, zone, bank, () => false), -1, 'nothing kept');
});

test("a green site's slope is the fall across it", () => {
 const h = hole();
 assert.equal(greenSiteSlope(h, flat), 0);
 // 5% down the hole.
 const tilt = (x, z) => -.05 * z;
 assert.ok(Math.abs(greenSiteSlope(h, tilt) - .05) < 1e-9);
});
