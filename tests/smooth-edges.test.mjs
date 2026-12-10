import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, fairwayWidth} from '../src/course.js';

// NO SHARP EDGES ON ROUGH OR SEMI-ROUGH (generator 137; the owner, the work page, 9 December 2026:
// "the edges of rough and semi rough can be "squiggly" but they should always be smooth, no sharp
// edges", of a picture of Desert Mountain, seed FAIRWAY, hole 6 from above with a notch and a hook
// circled on the lawn's outer edge). Two edges, traced as lines and held to a bound on how fast their
// direction turns (PLACED: TURN degrees over a metre, a curve no tighter than about 5 m):
// - the semi-rough's outer edge beside every hole that meets a formation (course.js `formationCut`,
//   `fairwayWidth`), on the Badlands, Mountain and Desert Mountain, along the hole from 12 m plus the
//   semi-rough past the fairway's mown start (the fairway's own rounded start, where it rises past the
//   line in a few metres, is its own shape) to 8 m short of the green;
// - the lawn's outer edge on Desert Mountain round the owner's picture (hole index 5, both sides,
//   where its nose ends short of the green: the hook) and beside the formation (the notch), as the
//   distance out from the semi-rough's edge to the first ground that is not rough, every half metre
//   along the hole; a jump of more than 2 m between two rows is a fold of the edge across the hole,
//   not a turn, and is skipped. Its bound, LAWN_TURN, is looser (PLACED: 30 degrees, a curve no
//   tighter than about 2 m; measured at 137, 23 degrees at the most; at 136 the hook turned 47 and
//   39 degrees in a metre): the lawn's edge is "squiggly" by the owner's word, its rag's own waves.
const TURN = 12, LAWN_TURN = 30, SEED = 'FAIRWAY';
const turn = (a, b, c) => {
 const t1 = Math.atan2(b.z - a.z, b.x - a.x), t2 = Math.atan2(c.z - b.z, c.x - b.x);
 let d = Math.abs(t2 - t1) * 180 / Math.PI;
 return d > 180 ? 360 - d : d;
};

test('the semi-rough\'s edge beside a formation turns no faster than the bound', t => {
 for (const biome of ['badlands', 'mountains', 'dmountain']) {
  const w = generateWorld({seed: SEED, biome, holes: 9}), semi = w.settings?.semiRough ?? w.holes[0].settings.semiRough;
  let rows = 0, most = 0;
  for (const h of w.holes) {
   if (!h.rockLimit) continue;
   const z0 = (h.mowStart ?? h.fairwayStart ?? 22) + 12 + semi, z1 = h.length - 8;
   for (const side of [-1, 1]) {
    const p = [];
    for (let z = z0; z <= z1; z += .5) p.push(h.toWorld({x: h.center(z) + side * fairwayWidth(h, z, semi, side), z}));
    for (let k = 2; k < p.length; k++) {
     const d = turn(p[k - 2], p[k - 1], p[k]);
     rows++; most = Math.max(most, d);
     assert.ok(d <= TURN, `${biome} hole ${h.hole}: the semi-rough's edge turns ${d.toFixed(1)} degrees in a metre at ${(z0 + (k - 1) * .5).toFixed(1)} m`);
    }
   }
  }
  t.diagnostic(`${biome}: ${rows} half-metre steps, the most a metre turns ${most.toFixed(1)} degrees`);
  assert.ok(rows > 50, `${biome}: ${rows} steps`);
 }
});

test('Desert Mountain\'s lawn edge in the owner\'s picture turns no faster than the bound', t => {
 const w = generateWorld({seed: SEED, biome: 'dmountain', holes: 9}), h = w.holes[5], semi = w.settings?.semiRough ?? h.settings.semiRough;
 let rows = 0, folds = 0, most = 0;
 for (const side of [-1, 1]) {
  const e = [];
  for (let z = (h.mowStart ?? h.fairwayStart ?? 22) - 20; z <= h.length - 5; z += .5) {
   const s0 = fairwayWidth(h, z, semi, side, true);
   // The first change from mown ground, sand or rough to natural ground; a row whose last cell
   // before it is not rough (a bunker's or the semi-rough's own edge) has no lawn edge there.
   let out = null, last = null;
   for (let x = Math.max(0, s0); x <= s0 + 40; x += .1) {
    const q = h.toWorld({x: h.center(z) + side * x, z}), s = w.surface(q.x, q.z);
    if (s === 'rough' || s === 'semi' || s === 'fairway' || s === 'fringe' || s === 'green' || s === 'sand' || s === 'tee') { out = x; last = s; continue; }
    if (out !== null) break;
   }
   e.push(out === null || last !== 'rough' ? null : h.toWorld({x: h.center(z) + side * out, z}));
  }
  for (let k = 2; k < e.length; k++) {
   const a = e[k - 2], b = e[k - 1], c = e[k];
   if (!a || !b || !c) continue;
   if (Math.hypot(b.x - a.x, b.z - a.z) > 2 || Math.hypot(c.x - b.x, c.z - b.z) > 2) { folds++; continue; }
   const d = turn(a, b, c);
   rows++; most = Math.max(most, d);
   assert.ok(d <= LAWN_TURN, `side ${side}: the lawn's edge turns ${d.toFixed(1)} degrees in a metre`);
  }
 }
 t.diagnostic(`dmountain hole 6: ${rows} steps, ${folds} folds, the most a metre turns ${most.toFixed(1)} degrees`);
 assert.ok(rows > 100, `${rows} steps`);
});
