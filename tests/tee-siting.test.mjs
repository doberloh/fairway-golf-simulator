// Tees set into the land (piece 6, part 3, step 3; generator 140; course.js `collarOf`, `padShape`,
// the siting's pair level and benching). The collar a fixed width round a complex's pad (the owner,
// 9 December 2026: "B: A fixed narrow collar all round every tee"), an old pad's 1.45 times kept; a
// tier pair levelled as one, the bank between the tiers mown and played as collar; no complex pad
// lifted past TEE_LIFT_CAP, a free-form one past TEE_FREE_LIFT (0.5 m, generator 143; none until
// then).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {collarOf, TEE_COLLAR, TEE_APRON_SCALE, TEE_LIFT_CAP, localSurface, generateWorld} from '../src/course.js';
import {TEE_FREE_LIFT} from '../src/tee-complex.js';

test('a complex\'s collar is TEE_COLLAR m round its pad; an old pad keeps 1.45 times', () => {
 assert.equal(TEE_COLLAR, 2.5);
 assert.deepEqual(collarOf({own: true, hx: 5, rz: 20, r: 1.6}), {hx: 7.5, rz: 22.5, r: 4.1});
 const old = collarOf({own: false, hx: 3, rz: 3.6, r: 1.1});
 assert.equal(old.hx, 3 * TEE_APRON_SCALE); assert.equal(old.rz, 3.6 * TEE_APRON_SCALE); assert.equal(old.r, 1.1 * TEE_APRON_SCALE);
});

test('tier pairs step the way the land goes, the bank between them mown and played as collar', () => {
 let pairs = 0, free = 0;
 for (const [biome, seed] of [['parkland', 'FAIRWAY'], ['pacnw', 'S1'], ['seaside', 'FAIRWAY']]) {
  const w = generateWorld({seed, biome, holes: 9, trees: 0});
  for (const h of w.holes) {
   const sites = w.teeSites.filter(p => p.hole === h.hole);
   for (const p of sites) {
    assert.ok(p.lift <= TEE_LIFT_CAP + 1e-9, `${biome} #${h.hole + 1}: lifted ${p.lift}`);
    if (p.kind === 'freeform') { free++; assert.ok(p.lift <= TEE_FREE_LIFT + 1e-9, `${biome} #${h.hole + 1}: a free-form pad lifted ${p.lift}`); }
   }
   const tiers = sites.filter(p => p.tier);
   if (tiers.length !== 2) continue;
   const [a, b] = tiers.map(p => ({...p, l: h.toLocal({x: p.x, z: p.z})})).sort((m, n) => m.l.z - n.l.z);
   if (!a.rigid) continue;
   pairs++;
   // Forward minus back is the step, signed by the hole's rise.
   assert.ok(Math.abs(b.level - a.level - b.step) < 1e-6);
   assert.ok(Math.sign(b.step) === ((h.teeRise ?? 0) < 0 ? -1 : 1) && Math.abs(b.step) >= .3 - 1e-9 && Math.abs(b.step) <= .6 + 1e-9);
   // Along the axis from one tier's centre to the other: every point is tee or the collar's
   // semi-rough (no rough between the collars), and the ground runs from one level to the other
   // without passing either (no hump, no dip).
   const lo = Math.min(a.level, b.level) - .02, hi = Math.max(a.level, b.level) + .02;
   for (let i = 0; i <= 40; i++) {
    const u = i / 40, x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, l = h.toLocal({x, z});
    const s = localSurface(h, l.x, l.z);
    assert.ok(s === 'tee' || s === 'semi', `${biome} #${h.hole + 1}: ${s} between the tiers at ${u}`);
    const y = w.height(x, z);
    assert.ok(y >= lo && y <= hi, `${biome} #${h.hole + 1}: ground ${y.toFixed(2)} between tiers at ${a.level.toFixed(2)} and ${b.level.toFixed(2)}`);
   }
   // Each tier flat to its pad's facing edge (the bank starts 0.5 m past it): from each centre to
   // its pad's edge the ground stands at its level (the pond-shelf restore once flattened the
   // collar instead and the fall began on the back pad).
   const span = Math.sqrt((b.x - a.x) ** 2 + (b.z - a.z) ** 2);
   for (const [p, sign] of [[a, 1], [b, -1]]) for (let d = 0; d <= p.rz; d += 1) {
    const u = sign > 0 ? d / span : 1 - d / span, x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u;
    assert.ok(Math.abs(w.height(x, z) - p.level) < .03, `${biome} #${h.hole + 1}: a tier ${(w.height(x, z) - p.level).toFixed(2)} m off its level ${d} m from its centre`);
   }
  }
 }
 assert.ok(pairs > 0, 'no tier pair in the fixture');
 assert.ok(free > 0, 'no free-form pad in the fixture');
});

// Generator 143: the siting prices a free-form site with the 0.5 m it may take (`mayLift`), so a
// site its small lift lets see is chosen and lifted. With the lift alone and the siting blind to it,
// Prairie S3 had one free-form pad lifted (the 7th); with the siting counting it, five on four holes.
test('a free-form site is priced with its small lift, and blind pads take it (generator 143: Prairie S3)', () => {
 const w = generateWorld({seed: 'S3', biome: 'prairie', holes: 9, trees: 0});
 const lifted = w.teeSites.filter(p => p.kind === 'freeform' && p.lift > 0);
 assert.ok(lifted.length >= 3, `only ${lifted.length} free-form pads lifted`);
 for (const p of lifted) assert.ok(p.lift <= TEE_FREE_LIFT + 1e-9, `#${p.hole + 1}: lifted ${p.lift}`);
});

test('the ground shader leaves a complex\'s own mown ground untinted by slope', () => {
 const src = fs.readFileSync(new URL('../src/ground.js', import.meta.url), 'utf8');
 assert.match(src, /if\(padOwn&&apronD<0\.&&kind<1\.5\)teeOwn=1\./);
 assert.match(src, /teeOwn>\.5&&kind==1\.\?0\.:1\./);
});
