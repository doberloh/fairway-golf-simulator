import test from 'node:test';
import assert from 'node:assert/strict';
import {groveClusters, groveMask} from '../src/groves.js';
import {BIOMES} from '../src/biomes.js';

// THE PACIFIC NORTHWEST'S NATIVE GRASS IN GROVES (groves.js; generator 105;
// the owner, 1 December 2026: "combining into one shape so it doesnt look like
// bubbles under the trees ... only add it if there are a certain amount of
// trees close to one another"). The rule on a grid of its own, no course.

const O = BIOMES.pacnw.landform.groves;
const GRID = {Sx: 400, Sz: 400, ex: 200, ez: 200};
const texel = 2 * GRID.ex / GRID.Sx;
const at = (mask, x, z) => mask[Math.floor((z / GRID.ez + 1) * .5 * GRID.Sz) * GRID.Sx + Math.floor((x / GRID.ex + 1) * .5 * GRID.Sx)];
// The pieces of the shape (4-connected), each a list of texel indices.
function pieces(mask) {
 const seen = new Uint8Array(mask.length), out = [];
 for (let s = 0; s < mask.length; s++) {
  if (!mask[s] || seen[s]) continue;
  const list = [s]; seen[s] = 1;
  for (let h = 0; h < list.length; h++) {
   const k = list[h], i = k % GRID.Sx, j = (k - i) / GRID.Sx;
   for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + di, nj = j + dj, m = nj * GRID.Sx + ni; if (ni >= 0 && nj >= 0 && ni < GRID.Sx && nj < GRID.Sz && mask[m] && !seen[m]) { seen[m] = 1; list.push(m); } }
  }
  out.push(list);
 }
 return out;
}
const sum = m => m.reduce((n, v) => n + v, 0);

test('the record: a grove is four trees or more, linked within a crown or two, and a lone grove tree\'s edge about a crown past its trunk', () => {
 assert.ok(O.min >= 3, 'a pair or a lone tree would make a grove');
 assert.ok(O.level > 0 && O.level * (1 + O.wobble) < 1, 'a trunk could fall outside its own grove');
 const edge = O.reach * Math.sqrt(1 - Math.sqrt(O.level));
 assert.ok(edge > 5 && edge < 12, `a lone grove tree's edge ${edge.toFixed(1)} m out`);
});

// (The owner chose B, 1 December 2026: three trees chained make a grove.)
test('a lone tree and an isolated pair lay no native ground, close or far apart', () => {
 assert.equal(O.min, 3);
 for (const trees of [[{x: 0, z: 0}], [{x: 0, z: 0}, {x: 6, z: 0}], [{x: 0, z: 0}, {x: O.link - 1, z: 0}], [{x: 0, z: 0}, {x: 6, z: 0}, {x: 6 + O.link + 2, z: 0}]]) {
  const {mask, groves} = groveMask(trees, O, GRID);
  assert.equal(groves.length, 0);
  assert.equal(sum(mask), 0, `${trees.length} trees laid ground`);
 }
});

test('three trees chained along a line make a grove: one band holding all three trunks', () => {
 const trees = [{x: -O.link + 1, z: 0}, {x: 0, z: 2}, {x: O.link - 1, z: 0}];
 for (const noise of [() => .5, () => 0, () => 1, (x, z) => .5 + .5 * Math.sin(x / 7) * Math.cos(z / 5)]) {
  const {mask, groves} = groveMask(trees, O, GRID, noise);
  assert.equal(groves.length, 1);
  assert.equal(pieces(mask).length, 1, 'the band broke into beads');
  for (const t of trees) assert.equal(at(mask, t.x, t.z), 1, 'a trunk outside its band');
 }
});

test('trees too far apart to link make no grove, however many', () => {
 const trees = Array.from({length: 8}, (_, k) => ({x: k * (O.link + 3) - 60, z: 0}));
 assert.equal(groveClusters(trees, O).length, 0);
 assert.equal(sum(groveMask(trees, O, GRID).mask), 0);
});

test('a grove is one connected shape holding every trunk, its middle filled', () => {
 // A ring of eight trees 9 m apart round an open middle, and two straying off it in a chain.
 const ring = Array.from({length: 8}, (_, k) => ({x: 12 * Math.cos(k * Math.PI / 4), z: 12 * Math.sin(k * Math.PI / 4)}));
 const trees = [...ring, {x: 22, z: 0}, {x: 32, z: 2}];
 for (const wobble of [0, O.wobble]) for (const noise of [() => .5, (x, z) => .5 + .5 * Math.sin(x / 7) * Math.cos(z / 5)]) {
  const {mask, groves} = groveMask(trees, {...O, wobble}, GRID, noise);
  assert.equal(groves.length, 1);
  assert.equal(groves[0].length, trees.length, 'the chain joins the ring');
  const p = pieces(mask);
  assert.equal(p.length, 1, `${p.length} pieces`);
  for (const t of trees) assert.equal(at(mask, t.x, t.z), 1, `a trunk outside at ${t.x}, ${t.z}`);
  assert.equal(at(mask, 0, 0), 1, 'the middle of the ring left open');
  // Ground between linked neighbours: the midpoint of every link is inside.
  for (const a of trees) for (const b of trees) if (a !== b && Math.hypot(a.x - b.x, a.z - b.z) <= O.link) assert.equal(at(mask, (a.x + b.x) / 2, (a.z + b.z) / 2), 1, 'a gap between linked trees');
  // And nothing far past the outer trunks.
  assert.equal(at(mask, 32 + O.reach + 2, 2), 0);
 }
});

test('a lone tree beside a grove adds nothing of its own', () => {
 const grove = [{x: 0, z: 0}, {x: 8, z: 0}, {x: 4, z: 7}, {x: 12, z: 6}];
 const lone = {x: 60, z: 0};
 const a = groveMask(grove, O, GRID).mask, b = groveMask([...grove, lone], O, GRID).mask;
 assert.deepEqual(b, a);
 assert.equal(at(b, lone.x, lone.z), 0);
});

test('a big open space inside a ring of groves stays open; a small pocket is filled', () => {
 // A ring 60 m across, trees 9 m apart: its middle (about 2,000 m2 of open ground) is no pocket.
 const n = Math.round(2 * Math.PI * 30 / 9), big = Array.from({length: n}, (_, k) => ({x: 30 * Math.cos(k * 2 * Math.PI / n), z: 30 * Math.sin(k * 2 * Math.PI / n)}));
 const {mask} = groveMask(big, {...O, wobble: 0}, GRID);
 assert.equal(at(mask, 0, 0), 0, 'a clearing bigger than `fill` was filled');
 assert.ok(30 * 30 * Math.PI > O.fill, 'the test\'s clearing is not bigger than fill');
 // Under the same rule with `fill` larger than it, it is filled.
 assert.equal(at(groveMask(big, {...O, wobble: 0, fill: 4000}, GRID).mask, 0, 0), 1);
 assert.ok(texel > 0);
});
