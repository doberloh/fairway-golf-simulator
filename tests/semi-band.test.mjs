import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, BIOMES, fairwayWidth, FORMATION_EASE} from '../src/course.js';

// THE SEMI-ROUGH IS ONE EVEN WIDTH, AND NATURAL GROUND STAYS OUT OF IT (generator 135; the owner,
// the work page, 9 December 2026: "C: Put it back to one even width", and "Natural ground should not
// cut into the semi rough. It should always stay out."). On every landscape, at default settings,
// no point of a hole's semi-rough band -- from the fairway's edge out to `semiRough`, the hole's own
// ground (`nearest().h` the hole: where two holes' bands meet, the nearer hole's ground is read and
// is counted apart in RESEARCH) -- reads one of the landscape's own grounds, except where the band is
// cut on purpose: past a formation's foot (`h.rockLimit`: Mountain and the Badlands at generator
// 135; since 136 every landscape whose rock is formations, the deserts too) and the
// Lowcountry's marsh (`h.marshLimit`). And the band's width does not wander: both sides of every
// hole are the full setting wherever nothing cuts them.
const SEED = 'FAIRWAY';

test('the semi-rough is one even width, and no natural ground grows in it but past a formation\'s foot or the marsh', () => {
 for (const biome of Object.keys(BIOMES)) {
  const w = generateWorld({seed: SEED, biome, holes: 9});
  const own = new Set(Object.values(w.landform?.kinds || {}));
  if (BIOMES[biome].fallen?.kind) own.add(BIOMES[biome].fallen.kind);
  const semi = w.settings?.semiRough ?? w.holes[0].settings.semiRough;
  let band = 0, cut = 0;
  for (const h of w.holes) for (let z = (h.mowStart ?? h.fairwayStart ?? 22) + 2; z <= h.length - 2; z += 3) for (const side of [-1, 1]) {
   const inner = fairwayWidth(h, z, 0, side, true), outer = fairwayWidth(h, z, semi, side, true);
   if (!(inner > 0)) continue;
   // One even width where nothing cuts it: the band is the full setting (the rounded ends aside).
   // Since generator 136 a formation's cut is read row by row: a hole that meets one keeps the full
   // band wherever its limit lies past the band's uncut edge.
   // Since 137 the limit joins the even width by a smooth min over FORMATION_EASE metres, so a row
   // whose limit lies within that of the band's uncut edge is cut a little too.
   if (!(h.rockLimit && h.rockLimit(side, z) < outer + FORMATION_EASE) && !h.marshLimit && z >(h.mowStart ?? h.fairwayStart ?? 22) + 14 && z < h.length - 14) assert.ok(Math.abs(fairwayWidth(h, z, semi, side) - inner - semi) < 1e-6, `${biome} hole ${h.hole} z ${z}: the band is ${(fairwayWidth(h, z, semi, side) - inner).toFixed(2)} m`);
   const edge = fairwayWidth(h, z, semi, side);
   for (let d = inner + .25; d < outer - .2; d += .75) {
    const q = h.toWorld({x: h.center(z) + side * d, z});
    if (Math.abs(q.x) >= w.halfX || Math.abs(q.z) >= w.halfZ || w.nearest(q.x, q.z).h !== h) continue;
    band++;
    const a = w.surface(q.x, q.z);
    if (!own.has(a)) continue;
    // Past the band's own cut (a formation's foot or the marsh) the landscape's ground may stand.
    if (d >= edge - .01 && (h.rockLimit || h.marshLimit)) { cut++; continue; }
    assert.fail(`${biome} hole ${h.hole}: ${a} in the semi-rough ${d.toFixed(2)} m out at z ${z}`);
   }
  }
  assert.ok(band > 1000, `${biome}: ${band} band samples`);
 }
});
