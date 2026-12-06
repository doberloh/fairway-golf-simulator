import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP_GROUND, fineGroundSize, wantsFineGround, fineGroundJob, fineGroundPixels, slicePlan, gridAt, slicedJob,
 mapMayAsk, groundJobPace, holeTileSharp, tileAffine, framingPastWorld} from '../src/map-ground.js';
import {mapLayout, mapPoint} from '../src/course-map.js';

// THE MAPS' GROUND (5 December 2026): the full-course map's ground outside the
// holes came out as a speckle of 10 m squares at full-screen size, then
// blurred; it was made as crisp as the hole map's, and then the hole map was
// made to draw the same picture (the owner: "Shouldnt it just be the zoomed in
// view on the larger map?").

test('the fine tile is 2 m a texel, capped at 2,048 a side, and keeps the world in proportion', () => {
 // A 9-hole world, about 1,524 by 1,214 m: 762 by 607 texels.
 const a = fineGroundSize(762, 607);
 assert.equal(a.w, 762);
 assert.equal(a.h, 607);
 // An 18-hole world of about 3 by 2 km is still under the cap.
 const b = fineGroundSize(1500, 1000);
 assert.equal(b.w, 1500);
 assert.ok(b.w <= MAP_GROUND.max);
 // A larger one is capped on its long side, in proportion.
 const c = fineGroundSize(3000, 1500);
 assert.equal(c.w, MAP_GROUND.max);
 assert.ok(Math.abs(c.w / c.h - 2) < .01, `${c.w}x${c.h}`);
 assert.ok(fineGroundSize(1, 1).w >= 2);
});

test('only a course map that draws the small tile large is the big map', () => {
 // The big map at about 1,900 px over a 1,524 m world: 1.2 px a metre, 12 px a small texel.
 assert.equal(wantsFineGround(1.2, 762, 607), true);
 // The corner map, about 220 px over the same world: 0.14 px a metre.
 assert.equal(wantsFineGround(.14, 762, 607), false);
 // The corner map in free flight on a screen of 2 device pixels a point: about 484 px, 0.3 px a metre.
 assert.equal(wantsFineGround(.3, 762, 607), false);
 // The big map at 1,370 px (0.88 px a metre) does.
 assert.equal(wantsFineGround(.88, 762, 607), true);
 assert.equal(wantsFineGround(NaN, 762, 607), false);
});

test('only a map a player can see may ask for the tile', () => {
 const world = {halfX: 762, halfZ: 607};
 assert.equal(mapMayAsk({onScreen: true, w: 220, h: 290, ...world}), true);
 // Behind the menu, or a phone's map before MAP is pressed: the panel is not displayed.
 assert.equal(mapMayAsk({onScreen: false, w: 220, h: 290, ...world}), false);
 // Before the observer has said anything.
 assert.equal(mapMayAsk({onScreen: undefined, w: 220, h: 290, ...world}), false);
 assert.equal(mapMayAsk({onScreen: true, w: 0, h: 290, ...world}), false);
 assert.equal(mapMayAsk({connected: false, onScreen: true, w: 220, h: 290, ...world}), false);
 // A world with no extent to tile never starts a job that could not end.
 assert.equal(mapMayAsk({onScreen: true, w: 220, h: 290}), false);
 assert.equal(mapMayAsk({onScreen: true, w: 220, h: 290, halfX: NaN, halfZ: 607}), false);
 assert.equal(mapMayAsk({onScreen: true, w: 220, h: 290, halfX: 0, halfZ: 607}), false);
});

test('the pace: the big map builds back to back, a corner map gently, and nothing once no map asks', () => {
 // Only a corner map asking.
 assert.deepEqual(groundJobPace({now: 5000, askedAt: 4990}), {slice: MAP_GROUND.sliceCorner, gap: MAP_GROUND.gapCorner});
 assert.deepEqual(groundJobPace({now: 5000, askedAt: 4990, bigAskedAt: 0}), {slice: MAP_GROUND.sliceCorner, gap: MAP_GROUND.gapCorner});
 // A big map asked within the second.
 assert.deepEqual(groundJobPace({now: 5000, askedAt: 4990, bigAskedAt: 4500}), {slice: MAP_GROUND.slice, gap: 0});
 // The big map closed more than a second ago, the corner map still drawn: back to the corner pace.
 assert.deepEqual(groundJobPace({now: 5000, askedAt: 4990, bigAskedAt: 3000}), {slice: MAP_GROUND.sliceCorner, gap: MAP_GROUND.gapCorner});
 // No map drew within the second: stop.
 assert.equal(groundJobPace({now: 5000, askedAt: 3900}), null);
 assert.equal(groundJobPace({now: 5000, askedAt: NaN}), null);
 // The corner slice is shorter than the big map's, and the big map's no longer than 8 ms.
 assert.ok(MAP_GROUND.sliceCorner < MAP_GROUND.slice && MAP_GROUND.slice <= 8);
});

test('the hole map draws the tile only where it is no coarser than its own sampling', () => {
 // A corner hole map, 440 by 580 canvas pixels at about 1.4 px a metre: a 2 m texel is 2.8 px, its own 4.6.
 assert.equal(holeTileSharp(1.4, 440, 580), true);
 // Framed on the green, about 13 px a metre: a 2 m texel would be 26 px, its own 4.6.
 assert.equal(holeTileSharp(13, 440, 580), false);
 assert.equal(holeTileSharp(NaN, 440, 580), false);
});

test('a framing reaches past the world when any corner of the canvas falls outside it', () => {
 const half = [500, 600];
 assert.equal(framingPastWorld([{x: 0, z: 0}, {x: 499, z: 599}, {x: -499, z: -599}, {x: 10, z: -10}], ...half), false);
 assert.equal(framingPastWorld([{x: 0, z: 0}, {x: 501, z: 0}, {x: 0, z: 10}, {x: 1, z: 1}], ...half), true);
 assert.equal(framingPastWorld([{x: 0, z: 0}, {x: 0, z: -600.5}, {x: 0, z: 10}, {x: 1, z: 1}], ...half), true);
 // A corner that cannot be placed is not counted as inside.
 assert.equal(framingPastWorld([{x: NaN, z: 0}], ...half), true);
});

test('the turned tile lands where the map puts the world, on a hole turned any way', () => {
 // A hole as routing.js places one: turned by 0.7 rad about an origin.
 const rot = .7, c = Math.cos(rot), s = Math.sin(rot), origin = {x: 120, z: -80};
 const toLocal = p => { const x = p.x - origin.x, z = p.z - origin.z; return {x: x * c - z * s, z: x * s + z * c}; };
 const m = {w: 440, h: 580, cx: 3, cz: 150, scale: 1.37};
 const toCanvas = (x, z) => mapPoint(m, toLocal({x, z}));
 const halfX = 762, halfZ = 607, w = 762, h = 607, [a, b, cc, d, e, f] = tileAffine(toCanvas, halfX, halfZ, w, h);
 // Every texel's centre goes where the map puts its world point.
 for (const [i, j] of [[0, 0], [100, 400], [761, 606], [380.5, 12]]) {
  const px = i + .5, py = j + .5, x = (px / w * 2 - 1) * halfX, z = (py / h * 2 - 1) * halfZ;
  const want = toCanvas(x, z), got = [a * px + cc * py + e, b * px + d * py + f];
  assert.ok(Math.hypot(got[0] - want[0], got[1] - want[1]) < 1e-6, `${i},${j}: ${got} vs ${want}`);
 }
 // Unturned, it is the big map's own placement: no shear, both axes flipped.
 const full = mapLayout({world: {halfX, halfZ}, hole: 0}, 1900, 1400, true);
 const [a2, b2, c2, d2] = tileAffine((x, z) => mapPoint(full, {x, z}), halfX, halfZ, w, h);
 assert.ok(a2 < 0 && d2 < 0 && Math.abs(b2) < 1e-12 && Math.abs(c2) < 1e-12);
});

const sample = (seen = [], light = 2) => ({w: 4, h: 2, halfX: 4, halfZ: 2,
 land: (x, z) => { seen.push([x, z]); return x < 0 ? -1 : 5; },
 colourAt: (x) => [x / 10, .5, .5], lightAt: () => light, finish: (rgb, l) => rgb.map(c => c * l * 255), water: [1, 2, 3]});

test('the pixels: water unlit, ground lit, every texel sampled at its centre, nothing blurred', () => {
 const seen = [];
 const px = fineGroundPixels(sample(seen));
 assert.deepEqual(seen.slice(0, 4), [[-3, -1], [-1, -1], [1, -1], [3, -1]]);
 assert.deepEqual([...px.slice(0, 4)], [1, 2, 3, 255]);
 assert.deepEqual([...px.slice(4, 8)], [1, 2, 3, 255]);
 // The first land texel keeps its own colour beside the water: a hard edge.
 assert.deepEqual([...px.slice(8, 12)], [51, 255, 255, 255]);
});

test('one pass gives two pictures: the unlit one is the colour at light 1, the same water, and one lookup a texel', () => {
 const seen = [], job = fineGroundJob(sample(seen));
 job.run();
 assert.equal(seen.length, 8);
 // Water is the same bytes in both.
 assert.deepEqual([...job.flat.slice(0, 4)], [1, 2, 3, 255]);
 // Land in the unlit picture is `finish(rgb, 1)`.
 assert.deepEqual([...job.flat.slice(8, 12)], [26, 128, 128, 255]);
 assert.deepEqual([...job.px.slice(8, 12)], [51, 255, 255, 255]);
 // Where the light is 1 the two pictures are the same bytes.
 const one = fineGroundJob(sample([], 1));
 one.run();
 assert.deepEqual([...one.px], [...one.flat]);
 // A renderer's own `unlit` (one per colour) is used when given.
 const own = fineGroundJob({...sample(), unlit: () => [9, 9, 9]});
 own.run();
 assert.deepEqual([...own.flat.slice(8, 12)], [9, 9, 9, 255]);
});

test('the job runs a slice at a time by the clock and ends with the same texels as one go', () => {
 const whole = fineGroundJob(sample());
 whole.run();
 // A clock that moves 1 ms each time it is read: a slice of 2 ms reads it twice.
 let t = 0;
 const job = fineGroundJob({...sample(), every: 3});
 const runs = [];
 while (!job.run(t + 2, () => ++t)) runs.push(job.filled);
 assert.deepEqual(runs, [6]);
 assert.equal(job.done, true);
 assert.equal(job.filled, 8);
 assert.deepEqual([...job.px], [...whole.px]);
 assert.deepEqual([...job.flat], [...whole.flat]);
});

test('a sliced loop fills every index once, in order, however it is cut', () => {
 const got = [], job = slicedJob(10, t => got.push(t), 4);
 assert.equal(job.run(0, () => 1), false);
 assert.deepEqual(got, [0, 1, 2, 3]);
 assert.equal(job.run(), true);
 assert.deepEqual(got, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
 assert.equal(job.run(), true);
 assert.equal(got.length, 10);
});

test('the slice plan: a 9-hole tile is a few hundred 8 ms slices on the big map, a few seconds more at the corner pace', () => {
 const {w, h} = fineGroundSize(762, 607);
 const p = slicePlan(w * h, 3.8);
 assert.ok(p.ms > 1500 && p.ms < 2000, `${p.ms}`);
 assert.equal(p.slices, Math.ceil(p.ms / MAP_GROUND.slice));
 assert.equal(p.wall, p.ms);
 const q = slicePlan(w * h, 3.8, {slice: MAP_GROUND.sliceCorner, gap: MAP_GROUND.gapCorner});
 assert.equal(q.slices, Math.ceil(q.ms / MAP_GROUND.sliceCorner));
 assert.ok(q.wall > 5000 && q.wall < 10000, `${q.wall}`);
});

test('the small tile\'s light is read bilinearly and held at its edges', () => {
 const g = new Float32Array([0, 1, 2, 3]);
 assert.equal(gridAt(g, 2, 0, 0), 0);
 assert.equal(gridAt(g, 2, 1, 1), 3);
 assert.equal(gridAt(g, 2, .5, .5), 1.5);
 assert.equal(gridAt(g, 2, -1, 2), 2);
});
