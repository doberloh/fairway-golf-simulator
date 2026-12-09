import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './worlds.mjs';

// NO SEAM WHERE TWO CORRIDORS MEET (PROJECT_HANDOFF; course.js `land`). The
// relief kept behind a tee belonged to the nearest hole, so where one hole's
// tee area met another's fairway the ground switched there as a bank: 2.4 m
// across 1.5 m of Links ST-1's first fairway (Architect, the owner's "weird
// hole"), a 4 m wall in 3 m at the edge of HZ-2's fifth fairway (Classic).
// Measured where the nearest hole changes between neighbouring points, on
// played ground clear of sand, water, paths and tee pads (whose banks are
// meant): the sharpest bend, the height's second difference over 2 m.

const PLAYED = new Set(['fairway', 'fringe', 'green', 'semi']);
const KEEP_CLEAR = new Set(['sand', 'water', 'path', 'tee']);

function sharpestOnSeams(w) {
 let worst = 0, seams = 0;
 const bend = (x, z) => {
  const y = w.height(x, z);
  let c = 0;
  for (const [ax, az] of [[1, 0], [0, 1], [.707, .707], [.707, -.707]]) c = Math.max(c, Math.abs(w.height(x + ax * 2, z + az * 2) + w.height(x - ax * 2, z - az * 2) - 2 * y) / 4);
  return c;
 };
 for (const h of w.holes) for (let z = 0; z < h.length + 30; z += 3) {
  const half = Math.max(h.leftWidth(Math.min(z, h.length)), h.rightWidth(Math.min(z, h.length))) + 30;
  for (let o = -half; o <= half; o += 3) {
   const p = h.toWorld({x: h.center(Math.min(z, h.length)) + o, z});
   if (!PLAYED.has(w.surface(p.x, p.z))) continue;
   const own = w.nearest(p.x, p.z).h;
   if ([[3, 0], [-3, 0], [0, 3], [0, -3]].every(([dx, dz]) => w.nearest(p.x + dx, p.z + dz).h === own)) continue;
   let clear = true;
   for (let a = 0; a < 8 && clear; a++) for (const r of [2, 4, 6]) if (KEEP_CLEAR.has(w.surface(p.x + Math.cos(a * .785) * r, p.z + Math.sin(a * .785) * r))) clear = false;
   if (!clear) continue;
   seams++;
   worst = Math.max(worst, bend(p.x, p.z));
  }
 }
 return {worst, seams};
}

// ON THE OLD PATH (6 December 2026, piece 6 step 7, generator 107). The seams this was written for
// were Seaside Links', which is land first now (below). The Pacific Northwest took their place
// (of nine seeds tried only HZ-2 at 18 holes had more than 8 seam points: 14) and is land first
// itself since generator 115 (piece 6, step 10, batch (a)). California Coast, still routed and the
// last landscape to be switched, takes its place on the same seed: an old-path course is routed
// from its seed alone, so HZ-2 at 18 holes has 14 seam points on every routed landscape tried
// (California Coast, Desert Resort, Hawaiian Resort, Lowcountry and Gulf, Mountain: worst bend 0.001-0.007), and
// HZ-1, HZ-3, ST-1 and S1 have 0-2 on each. The old path goes at step 11, and this case with it.
// California Coast is land first since generator 126: Mountain, the last routed landscape, takes its
// place on the same seed (it had 14 seam points there when counted).
for (const [settings, before] of [
 [{seed: 'HZ-2', holes: 18, biome: 'mountains'}, .94],
]) test(`no bank where two corridors meet: ${settings.biome} ${settings.seed} (was ${before} on Seaside Links)`, () => {
 const {worst, seams} = sharpestOnSeams(world(settings));
 assert.ok(seams > 8, `only ${seams} points where the nearest hole changes -- the course no longer tests a seam`);
 assert.ok(worst < .3, `the played ground bends ${worst.toFixed(2)} where two corridors meet`);
});

// LAND FIRST (piece 6, part 1, step 7; generator 107): on Classic Parkland, Seaside Links and
// Desert Mountain the land is the land model's with no easing under the holes, so there is no seam
// where two holes' easing meets -- `land` reads nothing of a hole but the compact turf mask
// (generator 109, below), never a nearest hole or a corridor distance. What a player can meet on a
// fairway instead is a fold where one of the holes' own compact terms meets the land: a landing
// patch's shoulder, a green's shoulder, a pond's shelf. So every fairway point is measured, with the
// same exclusions and the same 2 m second difference, and must bend under 0.3 like a seam had to.
// Measured 6 December 2026 at generator 107 the worst fairway bend was 0.11 on Parkland, 0.15 on
// Seaside and 0.27 on Desert Mountain (its rumple alone bends 0.30 at that point, 0.18 without it).
// Since generator 109 the rumple is eased on mown ground (course.js `turfMask`, built for blind tee
// shots, not for this; at most TURF_DEPTH of it): 0.110 on Parkland, 0.129 on Seaside and 0.104 on
// Desert Mountain (0.111, 0.191 and 0.173 at 108). The mask is the one term `land` reads of a hole; it is compact and
// continuous, and its crease where two holes' masks cross lies in rough (tests/turf-ease).
function sharpestOnFairway(w) {
 let worst = 0, points = 0;
 const bend = (x, z) => {
  const y = w.height(x, z);
  let c = 0;
  for (const [ax, az] of [[1, 0], [0, 1], [.707, .707], [.707, -.707]]) c = Math.max(c, Math.abs(w.height(x + ax * 2, z + az * 2) + w.height(x - ax * 2, z - az * 2) - 2 * y) / 4);
  return c;
 };
 for (const h of w.holes) for (let z = 0; z < h.length + 30; z += 3) {
  const half = Math.max(h.leftWidth(Math.min(z, h.length)), h.rightWidth(Math.min(z, h.length))) + 30;
  for (let o = -half; o <= half; o += 3) {
   const p = h.toWorld({x: h.center(Math.min(z, h.length)) + o, z});
   if (w.surface(p.x, p.z) !== 'fairway') continue;
   let clear = true;
   for (let a = 0; a < 8 && clear; a++) for (const r of [2, 4, 6]) if (KEEP_CLEAR.has(w.surface(p.x + Math.cos(a * .785) * r, p.z + Math.sin(a * .785) * r))) clear = false;
   if (!clear) continue;
   points++;
   worst = Math.max(worst, bend(p.x, p.z));
  }
 }
 return {worst, points};
}
// Batch (a)'s five since generators 114 and 115 (piece 6, step 10), and Florida Palms, Desert
// Resort and Hawaiian Resort since 116, and Lowcountry and Gulf since 117, and the Badlands since 125.
for (const biome of ['parkland', 'seaside', 'dmountain', 'northwoods', 'redwood', 'southpines', 'prairie', 'pacnw', 'flpalms', 'dresort', 'hiresort', 'lowgulf', 'badlands', 'calcoast']) test(`no fold in a land-first fairway: ${biome}`, () => {
 const {worst, points} = sharpestOnFairway(world({seed: 'FAIRWAY', holes: 9, biome}));
 assert.ok(points > 500, `only ${points} fairway points measured`);
 assert.ok(worst < .3, `the fairway bends ${worst.toFixed(2)}`);
});
