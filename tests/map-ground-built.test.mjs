// A BUILT COURSE ON THE MAPS' GROUND (6 December 2026). The hole map now
// paints from the lie past the world's edge, and the fine tile is built for
// every world a visible map asks for; no smoke journey plays a built course,
// so this stands in: a Course Builder world has finite half-extents, answers
// for its land and its ground inside the world and well past its edge, and
// the fine job runs to the end on it with every pixel written.
import test from 'node:test';
import assert from 'node:assert/strict';
import {worldFromDoc} from '../src/built-world.js';
import {GROUNDS} from '../src/grounds.js';
import {fineGroundSize, fineGroundJob, mapMayAsk} from '../src/map-ground.js';

const box = (x0, z0, x1, z1) => [[[x0, z0], [x1, z0], [x1, z1], [x0, z1]]];
const disc = (cx, cz, r, n = 48) => [Array.from({length: n}, (_, i) => [cx + r * Math.cos(i / n * Math.PI * 2), cz + r * Math.sin(i / n * Math.PI * 2)])];
function doc() {
 const nx = 241, nz = 241, heights = new Float32Array(nx * nz);
 for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) heights[j * nx + i] = 300 + i * .05;
 const holes = Array.from({length: 9}, (_, i) => ({number: i + 1, par: 4, index: i + 1, tees: [{x: -10 + i, z: -100, set: 'back'}, {x: -10 + i, z: -80, set: 'front'}], green: {x: 0, z: 90}, line: [[-10 + i, -100], [0, 0], [0, 90]]}));
 return {type: 'built', name: 'Hand', landscape: 'parkland', halfX: 120, halfZ: 120,
  land: {x0: -120, z0: -120, cell: 1, nx, nz, heights},
  patches: [],
  surfaces: {green: [disc(0, 90, 12)], fairway: [box(-15, -60, 15, 70)], tee: [box(-14, -104, 3, -96)], sand: [disc(20, 80, 4)], semi: [box(-22, -66, 22, 76)],
   heather: [box(60, -100, 110, 100)], path: [box(-30, -60, -27, 60)], hardpan: [box(-110, -100, -60, 100)]},
  water: [{rings: disc(-50, 0, 8), level: 297, kind: 'pond'}],
  holes, trees: new Float32Array([40, 40, 18, 5, .5, 2, -1]), treeKinds: []};
}

test('a built course answers the maps inside its world and past its edge, and its fine tile builds whole', () => {
 const world = worldFromDoc(doc());
 assert.ok(world.built, 'a built world');
 assert.ok(Number.isFinite(world.halfX) && world.halfX > 0 && Number.isFinite(world.halfZ) && world.halfZ > 0, 'finite half-extents');
 assert.ok(mapMayAsk({connected: true, onScreen: true, w: 300, h: 300, halfX: world.halfX, halfZ: world.halfZ}), 'its visible map may ask for the tile');
 // Inside and out to twice the half-size, as the hole map's own sampling now asks.
 let asked = 0;
 for (let z = -2; z <= 2; z += .25) for (let x = -2; x <= 2; x += .25) {
  const px = x * world.halfX, pz = z * world.halfZ, y = world.land(px, pz), s = world.surface(px, pz);
  assert.ok(Number.isFinite(y), `land at ${px},${pz} is ${y}`);
  assert.ok(s == null || typeof s === 'string', `surface at ${px},${pz} is ${s}`);
  asked++;
 }
 assert.equal(asked, 17 * 17);
 // The fine job, with the renderer's colour rule in plain numbers.
 const {w, h} = fineGroundSize(world.halfX, world.halfZ), rough = [80, 120, 60];
 const job = fineGroundJob({w, h, halfX: world.halfX, halfZ: world.halfZ, land: (x, z) => world.land(x, z), water: [110, 184, 192],
  finish: (rgb, lit) => rgb.map(v => Math.min(255, v * lit)), colourAt: (x, z) => GROUNDS[world.surface(x, z)]?.map ? [150, 130, 90] : rough, lightAt: () => 1});
 let t = 0;
 for (let i = 0; i < 100000 && !job.run(++t, () => t); i++);
 assert.ok(job.done, 'the job ends');
 assert.equal(job.px.length, w * h * 4);
 assert.equal(job.flat.length, w * h * 4);
 for (let k = 3; k < job.px.length; k += 4 * 97) assert.equal(job.px[k], 255, `pixel ${k >> 2} was written`);
});
