import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, ovalRadius, landingCore, outsideLandingCore, POND_CLEAR} from '../src/course.js';
import {endlessHole, endlessSettings} from '../src/endless.js';
import {METRICS} from '../tools/metrics.mjs';
import {virtualGolfer} from './virtual-golfer.mjs';

// A POND KEPT CLEAR OF THE LANDING (piece 6, part 1, generator 108). On a land-first hole a pond
// was sited with its water inside the landing patches' cores; the patch held its ground 1.5 m under
// its plane right up to the water and the pond's shore shelf spread the step back over the fairway,
// 20 to 32% across, and a good drive rolled into the pond (tests/challenge-virtual's Sudden death,
// 6 December 2026). course.js `generateCourse` now moves such a pond out from the hole until its
// water lies POND_CLEAR m outside every core of its own hole. The two holes that found it are the
// fixtures: endless run SUDDEN's 2nd (Desert Mountain, seed SUDDEN-2) and SURVEY~parkland's 9th
// (Classic Parkland). Single-hole worlds, so no fairway is widened by a neighbour after siting.
const HOLES = [['SUDDEN', 1], ['SURVEY~parkland', 8]];
const built = HOLES.map(([run, i]) => {
 const s = endlessSettings(endlessHole(run, i));
 return {name: `${run} #${i + 1} (${s.biome} ${s.seed})`, s, w: generateWorld(s)};
});

test('the fixtures are land-first holes with ponds (else this test proves nothing)', () => {
 for (const {name, w} of built) {
  const h = w.holes[0];
  assert.ok(h.patches?.length, `${name}: no landing patches, so not land first`);
  assert.ok(h.ponds.some(p => !p.large && !p.sink), `${name}: no pond left to check`);
 }
});

test('a pond\'s water lies at least POND_CLEAR m outside every landing core of its hole', () => {
 for (const {name, w} of built) {
  const h = w.holes[0], cores = h.patches.map(p => landingCore(h, p));
  for (const p of h.ponds) {
   if (p.large || p.sink) continue;
   let near = Infinity;
   for (let i = 0; i < 96; i++) {
    const e = ovalRadius(p, i * Math.PI / 48), q = h.toWorld({x: p.x + e.x, z: p.z + e.z});
    for (const t of cores) near = Math.min(near, outsideLandingCore(t, q.x, q.z));
   }
   // 0.5 m: the siting reads 64 outline points, this 96.
   assert.ok(near >= POND_CLEAR - .5, `${name}: a pond's water ${near.toFixed(1)} m outside a landing core (wants ${POND_CLEAR})`);
  }
 }
});

test('no landing fairway tips toward water (tools/metrics.mjs, landingTipsToWater)', () => {
 for (const {name, w} of built) {
  const {counts} = METRICS.land.run(w);
  assert.equal(counts.landingTipsToWater, 0, `${name}: ${counts.landingTipsToWater} landing points fall over 15% toward water`);
 }
});

test('the drive that found it stays dry', () => {
 // The same golfer and shot as challenge-virtual's Sudden death and the trace (seed sd:0, back tee).
 for (const {name, w} of built) {
  const h = w.holes[0], g = virtualGolfer({seed: 'sd:0'}), shot = g.shot({hole: h, from: {...h.tees[Object.keys(h.tees)[0]]}});
  assert.notEqual(shot.result.hazard, 'Water', `${name}: the drive ends in water at ${shot.result.end.x.toFixed(1)}, ${shot.result.end.z.toFixed(1)}`);
 }
});
