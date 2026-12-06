import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP_GROUND, fineGroundSize, wantsFineGround, fineGroundPixels, softenPixels, gridAt} from '../src/map-ground.js';

// THE BIG MAP'S GROUND (5 December 2026): the full-course map's ground outside
// the holes came out as a speckle of 10 m squares at full-screen size.

test('the fine tile is about 5 m a texel, capped, and keeps the world in proportion', () => {
 // A 9-hole world, about 1,524 by 1,214 m.
 const a = fineGroundSize(762, 607);
 assert.equal(a.w, 305);
 assert.ok(Math.abs(a.w / a.h - 762 / 607) < .01, `${a.w}x${a.h}`);
 // An 18-hole world is larger: capped on its long side.
 const b = fineGroundSize(1400, 1000);
 assert.equal(b.w, MAP_GROUND.max);
 assert.ok(Math.abs(b.w / b.h - 1.4) < .01);
 // Never finer than the small tile is coarse, and never empty.
 assert.ok(fineGroundSize(1, 1).w >= 2);
});

test('only a map that draws the small tile large asks for the fine one', () => {
 // The big map at about 1,900 px over a 1,524 m world: 1.2 px a metre, 12 px a small texel.
 assert.equal(wantsFineGround(1.2, 762, 607), true);
 // The corner map, about 220 px over the same world: 0.14 px a metre.
 assert.equal(wantsFineGround(.14, 762, 607), false);
 assert.equal(wantsFineGround(NaN, 762, 607), false);
});

test('the pixels: water unlit, ground lit, every texel sampled at its centre', () => {
 const seen = [];
 const px = fineGroundPixels({w: 4, h: 2, halfX: 4, halfZ: 2,
  land: (x, z) => { seen.push([x, z]); return x < 0 ? -1 : 5; },
  colourAt: () => [.5, .5, .5], lightAt: () => 2, finish: (rgb, l) => rgb.map(c => c * l * 255), water: [1, 2, 3]});
 assert.deepEqual(seen.slice(0, 4), [[-3, -1], [-1, -1], [1, -1], [3, -1]]);
 assert.deepEqual([...px.slice(0, 4)], [1, 2, 3, 255]);
 assert.deepEqual([...px.slice(8, 12)], [255, 255, 255, 255]);
});

test('softening blends a hard edge over a texel each side and keeps flat colour and alpha', () => {
 const w = 4, h = 1, px = new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 255, 200, 200, 200, 255, 200, 200, 200, 255]);
 softenPixels(px, w, h);
 assert.deepEqual([...px].filter((_, k) => k % 4 === 0), [0, 50, 150, 200]);
 assert.ok([...px].filter((_, k) => k % 4 === 3).every(a => a === 255));
});

test('the small tile\'s light is read bilinearly and held at its edges', () => {
 const g = new Float32Array([0, 1, 2, 3]);
 assert.equal(gridAt(g, 2, 0, 0), 0);
 assert.equal(gridAt(g, 2, 1, 1), 3);
 assert.equal(gridAt(g, 2, .5, .5), 1.5);
 assert.equal(gridAt(g, 2, -1, 2), 2);
});
