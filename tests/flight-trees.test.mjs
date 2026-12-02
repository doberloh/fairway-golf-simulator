import test from 'node:test';
import assert from 'node:assert/strict';
import {treeInFlight, flightOnHole, FLIGHT_TREES} from '../src/flight-trees.js';
import {trunkRadius} from '../src/physics.js';
import {previewFlight, previewTrack, shapedLaunch} from '../src/swing-meter.js';
import {bagClubs, stockBag} from '../src/clubs.js';

// A plain flight straight down +z from the ball at (0, 0, 0): up to 30 m at
// 100 m and down at 200 m, a point every 2 m.
const arc = () => Array.from({length: 101}, (_, i) => { const z = i * 2; return {x: 0, y: .0213 + 30 * (1 - ((z - 100) / 100) ** 2), z}; });
const tree = (x, z, h = 15, r = 4, y = 0) => ({x, z, y, h, r, kind: 'oak'});

test('a trunk on the line low in the flight is a trunk, and where the flight meets it', () => {
 const t = tree(0, 20), hit = treeInFlight(arc(), [t]);
 assert.equal(hit.tree, t);
 assert.equal(hit.kind, 'trunk');
 // Met at the near edge of the pole's reach, below the top.
 const pole = trunkRadius(t) + .021335 + FLIGHT_TREES.trunkMargin;
 assert.ok(Math.abs(hit.at.z - (20 - pole)) < .05, `met at ${hit.at.z}`);
 assert.ok(hit.at.y < t.h && Math.abs(hit.along - hit.at.z) < 1e-6);
 assert.equal(hit.trunk.tree, t);
});

test('off the pole but inside the crown is a crown; outside both is clear', () => {
 const t = tree(2, 20);
 assert.ok(2 > trunkRadius(t) + .021335 + FLIGHT_TREES.trunkMargin, 'clear of the pole');
 const hit = treeInFlight(arc(), [t]);
 assert.equal(hit.kind, 'crown');
 assert.equal(hit.trunk, null);
 assert.equal(treeInFlight(arc(), [tree(6, 20)]), null);
});

test('a flight over the top, a bush under it, and a ball against a trunk are all clear', () => {
 assert.equal(treeInFlight(arc(), [tree(0, 100)]), null, 'thirty metres up at the top of the flight');
 assert.equal(treeInFlight(arc(), [tree(0, 30, 1.5, 1)]), null, 'a bush under 2 m');
 // The ball sits against the trunk: the swing is played away from it.
 assert.equal(treeInFlight(arc(), [tree(0, .1, 15, 0)]), null);
 // A tree on higher ground stands taller into the flight.
 assert.equal(treeInFlight(arc(), [tree(0, 150, 10)]), null);
 assert.equal(treeInFlight(arc(), [tree(0, 150, 10, 4, 15)])?.kind, 'trunk');
});

test('the first tree along the flight is the one reported, and the first trunk beyond it too', () => {
 const near = tree(2, 20), far = tree(0, 40, 25), hit = treeInFlight(arc(), [far, near]);
 assert.equal(hit.tree, near);
 assert.equal(hit.kind, 'crown');
 assert.equal(hit.trunk.tree, far);
 assert.ok(hit.trunk.along > hit.along);
});

test('which kinds are shown is one setting: both by default; crowns off leaves the first trunk beyond', async () => {
 const {treeWayShown, TREE_WAY_SHOWN} = await import('../src/flight-trees.js');
 assert.deepEqual({...TREE_WAY_SHOWN}, {trunk: true, crown: true});
 const near = tree(2, 20), far = tree(0, 40, 25), hit = treeInFlight(arc(), [far, near]);
 assert.equal(treeWayShown(hit), hit);
 const trunkOnly = treeWayShown(hit, {trunk: true, crown: false});
 assert.equal(trunkOnly.kind, 'trunk'); assert.equal(trunkOnly.tree, far);
 assert.equal(treeWayShown(treeInFlight(arc(), [near]), {trunk: true, crown: false}), null);
 assert.equal(treeWayShown(null), null);
});

test('the crown is the leaves\' own shape: a punch under the branches and a spire\'s narrow top are clear', async () => {
 const {crownShape} = await import('../src/leaves.js');
 const low = Array.from({length: 61}, (_, i) => ({x: 0, y: 3, z: i}));
 const t = tree(2, 30); // an oak 15 m tall: its crown starts 5.25 m up
 assert.ok(crownShape(t).base > 3);
 assert.equal(treeInFlight(low, [t]), null, 'under the branches, clear of the pole');
 assert.equal(treeInFlight(low.map(p => ({...p, y: 9})), [t])?.kind, 'crown', 'through the leaves');
 // A spruce narrows to its top: 1.5 m off its axis near the top is clear.
 const spruce = {x: 1.5, z: 30, y: 0, h: 20, r: 3.5, kind: 'spruce'};
 assert.equal(treeInFlight(low.map(p => ({...p, y: 18})), [spruce]), null);
 assert.equal(treeInFlight(low.map(p => ({...p, y: 6})), [spruce])?.kind, 'crown');
 // A cactus has no crown, only its pole.
 assert.equal(treeInFlight(low.map(p => ({...p, y: 4})), [{x: 2.5, z: 30, y: 0, h: 10, r: 2, kind: 'cactus'}]), null);
});

test('a tree landed into on the way down counts', () => {
 const hit = treeInFlight(arc(), [tree(0, 195)]);
 assert.equal(hit?.kind, 'trunk');
});

test('the flight is laid on the hole as the aim line is: turned, scaled to the circle, on the ball\'s ground', () => {
 const flight = arc(), laid = flightOnHole(flight, {origin: {x: 10, z: 5}, aim: 90, range: 100, ground: 3});
 const end = laid.at(-1);
 assert.ok(Math.abs(end.x - 110) < 1e-6 && Math.abs(end.z - 5) < 1e-6, `ends at ${end.x}, ${end.z}`);
 assert.ok(Math.abs(Math.max(...laid.map(p => p.y)) - (3 + 15.0107)) < .02, 'the height scaled with the length');
 assert.deepEqual(flightOnHole([], {origin: {x: 0, z: 0}, aim: 0, range: 10}), []);
});

test('the club\'s flight with its height follows the same ground track as the aim line', () => {
 const clubs = bagClubs(stockBag()), c = clubs.iron7;
 for (const shape of [{}, {curve: 'draw'}]) {
  const launch = shapedLaunch(c, shape), track = previewTrack(c, launch, c.speed), flight = previewFlight(c, launch, c.speed);
  assert.equal(track.length, flight.length);
  flight.forEach((p, i) => { assert.equal(p.x, track[i].x); assert.equal(p.z, track[i].z); });
  const top = Math.max(...flight.map(p => p.y));
  assert.ok(top > 10 && top < 60, `apex ${top}`);
  assert.ok(flight.at(-1).y < 1, 'it ends where it lands');
 }
});
