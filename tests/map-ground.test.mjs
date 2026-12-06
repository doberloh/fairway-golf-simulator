import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP_GROUND, fineGroundSize, wantsFineGround, fineGroundJob, fineGroundPixels, slicePlan, gridAt} from '../src/map-ground.js';

// THE BIG MAP'S GROUND (5 December 2026): the full-course map's ground outside
// the holes came out as a speckle of 10 m squares at full-screen size, then
// blurred; it is to look like the hole map's ground, crisp.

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

test('only a map that draws the small tile large asks for the fine one', () => {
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

const sample = (seen = []) => ({w: 4, h: 2, halfX: 4, halfZ: 2,
 land: (x, z) => { seen.push([x, z]); return x < 0 ? -1 : 5; },
 colourAt: (x) => [x / 10, .5, .5], lightAt: () => 2, finish: (rgb, l) => rgb.map(c => c * l * 255), water: [1, 2, 3]});

test('the pixels: water unlit, ground lit, every texel sampled at its centre, nothing blurred', () => {
 const seen = [];
 const px = fineGroundPixels(sample(seen));
 assert.deepEqual(seen.slice(0, 4), [[-3, -1], [-1, -1], [1, -1], [3, -1]]);
 assert.deepEqual([...px.slice(0, 4)], [1, 2, 3, 255]);
 assert.deepEqual([...px.slice(4, 8)], [1, 2, 3, 255]);
 // The first land texel keeps its own colour beside the water: a hard edge.
 assert.deepEqual([...px.slice(8, 12)], [51, 255, 255, 255]);
});

test('the job runs a slice at a time by the clock and ends with the same texels as one go', () => {
 const whole = fineGroundPixels(sample());
 // A clock that moves 1 ms each time it is read: a slice of 2 ms reads it twice.
 let t = 0;
 const job = fineGroundJob({...sample(), every: 3});
 const runs = [];
 while (!job.run(t + 2, () => ++t)) runs.push(job.filled);
 assert.deepEqual(runs, [6]);
 assert.equal(job.done, true);
 assert.equal(job.filled, 8);
 assert.deepEqual([...job.px], [...whole]);
});

test('the slice plan: a 9-hole tile is a few hundred 8 ms slices, never one long task', () => {
 const {w, h} = fineGroundSize(762, 607);
 const p = slicePlan(w * h, 3.8);
 assert.ok(p.ms > 1500 && p.ms < 2000, `${p.ms}`);
 assert.equal(p.slices, Math.ceil(p.ms / MAP_GROUND.slice));
 assert.ok(MAP_GROUND.slice <= 8);
});

test('the small tile\'s light is read bilinearly and held at its edges', () => {
 const g = new Float32Array([0, 1, 2, 3]);
 assert.equal(gridAt(g, 2, 0, 0), 0);
 assert.equal(gridAt(g, 2, 1, 1), 3);
 assert.equal(gridAt(g, 2, .5, .5), 1.5);
 assert.equal(gridAt(g, 2, -1, 2), 2);
});
