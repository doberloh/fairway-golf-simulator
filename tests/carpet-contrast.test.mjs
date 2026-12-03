import test from 'node:test';
import assert from 'node:assert/strict';
import {KINDS, STAND, NATIVE_LOOK, CLUMP_VALUE, CONTRAST, CONTRAST_STOPS, lawnAt, carpetBlades, carpetCell, tileRandom, driftAt,
 bladeSpread, patchColour, bladeRampOf, kindTriangles, standKind, familyColour, standSeen, gramaAt, GRAMA_LIFT} from '../src/floor.js';
import {lawnScene, render, stats, keepPast, easePast, TIERS_SEEN, playElev, pixel, lum, atlasGround} from './carpet-contrast-raster.mjs';
import {easeMottle, easeGlsl, easeRange} from '../src/floor.js';
import {TIERS, PHONE} from '../src/graphics.js';
import {floorTier} from '../src/floor.js';

// THE ROUGH'S CONTRAST (floor.js, 30 November 2026; the study is
// docs/studies/fairway-1-0/ROUGH-CONTRAST.md, local). More light and dark in
// the carpet, its average still the paint's: the owner's rule that nothing
// darker (or lighter) may start at a radius from the camera. Held at every
// stop (CONTRAST_STOPS, the one drawn named by CONTRAST) three ways: the
// exact averages of each lever, a small rasteriser of real lawn patches seen
// from the play camera and above (tests/carpet-contrast-raster.mjs), and a
// floor on the contrast so it is not quietly flattened again. In colour as a
// ratio to the paint; light, shadow and the tone curve are not modelled.

const frac = v => v - Math.floor(v);
// windMaterial's gustHash (Hash without Sine, textures.js) as JS.
const gustHash = (x, y) => { let q0 = frac(x * .1031), q1 = frac(y * .1031), q2 = frac(x * .1031); const d = q0 * (q1 + 33.33) + q1 * (q2 + 33.33) + q2 * (q0 + 33.33); q0 += d; q1 += d; q2 += d; return frac((q0 + q1) * q2); };
const STOPS = Object.keys(CONTRAST_STOPS);
const standAt = (family, stop) => { const v = CONTRAST_STOPS[stop].stand; return {...KINDS[standKind(family)], spread: v.spread, mottle: v.mottle, run: STAND[family].hue ? 0 : v.run, driftTone: v.tone, runCap: v.runCap}; };

test('the stop drawn is one of the stops, and the lawn and the stands are its', () => {
 assert.ok(CONTRAST_STOPS[CONTRAST], CONTRAST);
 const s = CONTRAST_STOPS[CONTRAST];
 for (const k of ['rootDark', 'tipRatio', 'spread', 'mottle', 'warm']) assert.deepEqual(KINDS.lawn[k], s[k], k);
 assert.equal(NATIVE_LOOK.drift.tone, s.stand.tone);
 assert.equal(KINDS[standKind('grassbunch')].mottle, s.stand.mottle);
 // Stronger means stronger, every lever.
 for (const [a, b] of [['medium', 'strong'], ['strong', 'stronger']]) {
  const A = CONTRAST_STOPS[a], B = CONTRAST_STOPS[b];
  assert.ok(B.rootDark <= A.rootDark && B.spread >= A.spread && B.mottle >= A.mottle && B.stand.mottle >= A.stand.mottle, `${a} to ${b}`);
 }
});

test('each blade\'s spread averages 1 by area over a patch, heads untouched, at every stop', () => {
 for (const stop of STOPS) {
  const kinds = [['lawn', lawnAt(stop)], ...Object.keys(STAND).map(f => [standKind(f), standAt(f, stop)])];
  for (const [name, k] of kinds) {
   const b = carpetBlades(name === 'lawn' ? {...k, key: 'lawn'} : name, 'contrast'), f = bladeSpread(k, b);
   assert.ok(f, `${stop} ${name} has a spread`);
   let area = 0, sum = 0, lo = Infinity, hi = -Infinity;
   for (let t = 0; t * 3 < f.length; t++) {
    if (b.hide[t * 3]) { assert.equal(f[t * 3], 1, `${name}: a stem or head keeps its colour`); continue; }
    const p = i => [b.position[(t * 3 + i) * 3], b.position[(t * 3 + i) * 3 + 1] * k.nominal, b.position[(t * 3 + i) * 3 + 2]];
    const a = p(0), c = p(1), d = p(2), u = c.map((v, i) => v - a[i]), w = d.map((v, i) => v - a[i]);
    const A = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
    area += A; sum += A * f[t * 3]; lo = Math.min(lo, f[t * 3]); hi = Math.max(hi, f[t * 3]);
    assert.ok(f[t * 3] === f[t * 3 + 1] && f[t * 3] === f[t * 3 + 2], 'one factor a blade');
   }
   assert.ok(Math.abs(sum / area - 1) < 1e-6, `${stop} ${name}: ${sum / area}`); // float32 vertex factors
   assert.ok(hi - lo > k.spread, `${stop} ${name}: the blades differ (${lo.toFixed(3)}-${hi.toFixed(3)})`);
   assert.ok(lo > 1 - k.spread * 1.2 && hi < 1 + k.spread * 1.2, `${stop} ${name}: within its spread`);
  }
 }
 assert.equal(bladeSpread(KINDS.fescue, carpetBlades('fescue', 'x')), null, 'Seaside\'s fescue rough is as it was');
});

test('the spread rides in the root\'s ramp colour too, so a ramp of 4 does not multiply it', () => {
 const name = standKind('grassbunch'), k = KINDS[name], b = carpetBlades(name, 'contrast'), f = bladeSpread(k, b);
 const r = bladeRampOf(k, b.shade, b.hide, f);
 for (let v = 0; v < b.shade.length; v++) assert.ok(Math.abs(r[v * 4 + 3] - k.rootDark * f[v]) < 1e-6);
 // The fragment's colour (floor.js RAMP_FRAGMENT): root + (vColor - root) x min(1, sK) / s. With the
 // vertex colour and the root both carrying the factor, every point of the blade is exactly f times.
 const at = (s, fac) => { const root = k.rootDark * fac, tip = 1.4 * fac, vc = root + (tip - root) * s; return root + (vc - root) * Math.min(1, s * k.ramp) / Math.max(s, 1e-4); };
 for (const s of [.01, .1, .3, 1]) assert.ok(Math.abs(at(s, 1.1) - 1.1 * at(s, 1)) < 1e-9);
});

test('a patch\'s own colour averages the paint over a tile and any 8 m circle, at every stop', () => {
 const tier = {tile: 16, range: 2, fade: [20, 32], density: 1}, n = 36 * 36;
 for (const stop of STOPS) {
  const lawn = lawnAt(stop), rnd = tileRandom('contrast', 3, -2), sum = [0, 0, 0], cells = [];
  // The lawn eases (floor.js `ease`): its instance colour is the paint alone,
  // and its mottle is on the card, by gustHash at the patch's root (easeGlsl).
  assert.ok(lawn.ease);
  for (const v of [.97, 1, 1.03]) assert.deepEqual(patchColour(lawn, v), [1, 1, 1]);
  for (let i = 0; i < n; i++) { const s = carpetCell(rnd, 3, -2, tier, i), c = easeMottle(lawn, gustHash(s.x * 3.71 + 1.3, s.z * 3.71 + .2)); cells.push({s, c}); for (let j = 0; j < 3; j++) sum[j] += c[j]; }
  sum.forEach((v, j) => assert.ok(Math.abs(v / n - 1) < .005, `${stop} channel ${j}: ${v / n}`));
  const cx = 3 * 16 + 8, cz = -2 * 16 + 8, inC = cells.filter(({s}) => Math.hypot(s.x - cx, s.z - cz) < 8), m = [0, 0, 0];
  for (const {c} of inC) for (let j = 0; j < 3; j++) m[j] += c[j] / inC.length;
  m.forEach((v, j) => assert.ok(Math.abs(v - 1) < .01, `${stop} 8 m circle, channel ${j}: ${v}`));
  // The GLSL carries the same numbers.
  const glsl = easeGlsl(lawn, [9.6, 24]);
  assert.ok(glsl.includes(`vec3(${[0, 1, 2].map(i => (lawn.mottle + lawn.warm[i]).toFixed(3)).join(',')})`) && glsl.includes('smoothstep(9.600,24.000,carpetFar)'), glsl);
  const lo = easeMottle(lawn, 0), hi = easeMottle(lawn, 1);
  assert.ok(Math.abs(lum(hi) - 1 - lawn.mottle) < .015 && Math.abs(1 - lum(lo) - lawn.mottle) < .015, stop);
  assert.ok(hi[0] / hi[2] > lo[0] / lo[2], 'a lighter patch a touch yellower');
 }
 // A kind without the levers is exactly as before.
 for (const v of [.97, 1, 1.03]) for (const dr of [-1, 0, .5]) assert.deepEqual(patchColour(KINDS.fescue, v, dr), [0, 1, 2].map(() => v * (1 + NATIVE_LOOK.drift.tone * dr)));
});

test('a stand\'s variance moves its average by under 1%, on every family, at every stop', () => {
 // A cream-over-green look (Florida's plume) and a green-over-gold one.
 const looks = [{leaf: [.08, .2, .04], accent: [.45, .3, .1]}, {leaf: [.06, .18, .03], accent: [.85, .82, .7]}];
 const mean = (k, f) => {
  const m = [0, 0, 0]; let n = 0;
  for (let z = 0; z < 400; z += 2) for (let x = 0; x < 400; x += 2) { const v = 1 + (frac(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) * 2 - 1) * CLUMP_VALUE, c = f(k, v, driftAt(x, z)); for (let j = 0; j < 3; j++) m[j] += c[j]; n++; }
  return m.map(v => v / n);
 };
 for (const stop of STOPS) for (const look of looks) for (const family of Object.keys(STAND)) {
  const k = standAt(family, stop);
  assert.equal(!!k.run, !STAND[family].hue, `${family}: a run, or its own hue`);
  // Against the stand before the contrast: its value, the drift's tone .1 and its hue.
  const now = mean(k, (kk, v, dr) => patchColour(kk, v, dr, look)), was = mean(k, (kk, v, dr) => [0, 1, 2].map(i => v * (1 + .1 * dr) * (kk.hue ? 1 + kk.hue[i] * dr : 1)));
  now.forEach((v, j) => assert.ok(Math.abs(v / was[j] - 1) < .01, `${stop} ${family} channel ${j}: ${(v / was[j]).toFixed(4)}`));
  // The run's guard: no channel moved more than the stop's cap a unit of drift by it.
  if (k.run) { const c1 = patchColour(k, 1, 1, look), c0 = patchColour(k, 1, 0, look); c1.forEach((v, j) => assert.ok(Math.abs(v / c0[j] / (1 + k.driftTone) - 1) <= k.runCap + 1e-9, `${stop} ${family}: run past its cap`)); }
 }
 // The far tint reads only the run's middle, which the wider runs kept.
 for (const [f, mid] of [['grasstallfescue', .275], ['grassalpine', .25], ['grasssedge', .3]]) assert.ok(Math.abs((STAND[f].mix[0] + STAND[f].mix[1]) / 2 - mid) < 1e-9, f);
 assert.ok(standSeen(KINDS[standKind('grasssedge')], [.2, .2, .1], looks[0], .5).every(Number.isFinite));
 assert.ok(familyColour(looks[0], .5).every(Number.isFinite));
});

test('nothing added: the same triangles a patch', () => {
 // Pinned at c92be11b's counts (no blade or head added by the contrast).
 const want = {lawn: 14, fescue: 12, 'grassfescue:stand': 14, 'grasstallfescue:stand': 14, 'grassbluestem:stand': 14, 'grassmarram:stand': 14, 'grassbunch:stand': 14,
  'grassalpine:stand': 14, 'grassplume:stand': 14, 'grasssedge:stand': 14, 'grasswheat:stand': 14, 'grassgrama:stand': 14};
 for (const [k, n] of Object.entries(want)) assert.equal(kindTriangles(KINDS[k]), n, k);
 for (const stop of STOPS) assert.equal(kindTriangles(lawnAt(stop)), 14, stop);
});

// THE BADLANDS' GRAMA ROUGH (the last five, round 2): grama's blade shape and
// height with the lawn's levers at the stop drawn, its tip's lift scaled
// (floor.js GRAMA_LIFT) so the play camera's mean is the paint's; held as the
// lawn is, at the stop drawn.
test('the Badlands\' grama rough averages the paint within 1% from every height and distance, and carries light and dark', () => {
 const g = gramaAt(CONTRAST);
 assert.deepEqual(KINDS.grama, g);
 for (const k of ['rootDark', 'spread', 'mottle', 'warm']) assert.deepEqual(g[k], CONTRAST_STOPS[CONTRAST][k], k);
 const scene = lawnScene(g, 'contrast', true), seen = [];
 for (const elev of [13, 16.1, 21.4, 31, 90]) { const m = stats(render(scene, elev)).mean; seen.push(`${elev}: ${m.toFixed(4)}`); assert.ok(Math.abs(m - 1) < .01, `${elev} degrees: ${m.toFixed(4)}`); }
 for (const t of TIERS_SEEN) for (const d of [0, 8, 16, 24]) { const m = stats(render(scene, playElev(d), {keepOf: keepPast(d, t), easeOf: easePast(d, t)})).mean; seen.push(`${t.density}/${d} m: ${m.toFixed(4)}`); assert.ok(Math.abs(m - 1) < .01, `density ${t.density}, ${d} m: ${m.toFixed(4)}`); }
 const s = stats(render(scene, 21.4, {px: .006}), pixel(Math.hypot(23, 9)));
 console.log(`grama at ${CONTRAST} (lift ${GRAMA_LIFT}):`, seen.join(', '), `| s.d. per screen pixel at the ball ${(s.sd * 100).toFixed(1)}%`);
 // Nine tenths of the lawn's floor (PLACED, the carpet's end, 30 November
 // 2026): with the root and tip made gentle for low cameras, grama's narrower
 // blades show 8.6% at the stronger stop against the lawn's 10.3%.
 assert.ok(s.sd >= CONTRAST_STOPS[CONTRAST].floor * .9, `${(s.sd * 100).toFixed(1)}%`);
 assert.equal(kindTriangles(g), 14);
});

for (const stop of STOPS) {
 const scene = lawnScene(lawnAt(stop));
 test(`${stop}: the lawn carpet averages the paint within 1% from every height (density 1, no thinning)`, () => {
  // The play camera at the ball (21.4 degrees) and 8 and 16 m past it, the
  // 18 m-up camera, and straight down. Not lower: a dark root under a light
  // tip is lighter seen edge-on, and at 9.3 degrees a whole unthinned carpet
  // measures 1.009 to 1.014 -- a view the play camera has only 32 m past the
  // ball, where the carpet is gone (the next test, which thins it, holds there).
  const seen = [];
  for (const elev of [13, 16.1, 21.4, 31, 90]) {
   const m = stats(render(scene, elev)).mean;
   seen.push(`${elev}: ${m.toFixed(4)}`);
   assert.ok(Math.abs(m - 1) < .01, `${elev} degrees: ${m.toFixed(4)}`);
  }
  console.log(`${stop}: lawn carpet over the paint, by elevation:`, seen.join(', '));
 });
 test(`${stop}: the lawn carpet averages the paint within 1% at every distance from the ball, on every tier's density`, () => {
  const seen = [];
  for (const t of TIERS_SEEN) for (const d of [0, 8, 16, 24]) {
   const m = stats(render(scene, playElev(d), {keepOf: keepPast(d, t), easeOf: easePast(d, t)})).mean;
   seen.push(`${t.density}/${d} m: ${m.toFixed(4)}`);
   assert.ok(Math.abs(m - 1) < .01, `density ${t.density}, ${d} m past the ball: ${m.toFixed(4)}`);
  }
  console.log(`${stop}: lawn carpet over the paint, by density and distance past the ball:`, seen.join(', '));
 });
 test(`${stop}: the lawn carpet carries light and dark: a floor on its contrast from the play camera`, () => {
  // The s.d. between screen pixels at the ball over flat paint: 2.7% with
  // c92be11b's lawn. Each stop's floor is its own (CONTRAST_STOPS `floor`, PLACED).
  const img = render(scene, 21.4, {px: .006}), st = Math.sin(21.4 * Math.PI / 180), s = stats(img, pixel(Math.hypot(23, 9))), p = stats(img, .45, .45 * st);
  console.log(`${stop}: s.d. per screen pixel at the ball ${(s.sd * 100).toFixed(1)}%, per 0.45 m patch ${(p.sd * 100).toFixed(1)}%`);
  assert.ok(s.sd >= CONTRAST_STOPS[stop].floor, `${(s.sd * 100).toFixed(1)}%`);
 });
}

// THE CARPET'S END (the owner, 30 November 2026, shown Badlands at knee
// height: the textured blades stopping along a line -- "Yes, fix it"). The
// lawn at the stop drawn, over the paint WITH its grain (the rough's detail
// atlas as ground.js reads it, held back by how much ground a pixel covers),
// band by band outward from the ring's centre at 4 m steps, as each tier's
// carpet (its own fade and density) is seen from two cameras: knee height
// (an eye 1.25 m up, the ring at its feet, as rough-ball's side still) and the
// play camera (9 m up, 23 m behind the ball the ring is on). Held:
//  - the mean within 1% of the paint in every band, and past the carpet
//    within .2% (the paint alone: nothing changed there);
//  - the texture (s.d. between screen pixels) falling no more than 5 points
//    from one 4 m band to the next (STEP, PLACED: 0fe222c9's carpet fell 6.4
//    points between 24 and 28 m at knee height on High, the line the owner
//    saw; this one falls at most 4.6, between 12 and 16 m, where the ground
//    is still spread over many rows);
//  - from the fade's start on, the carpet's texture within 1.5 points of the
//    bare paint's at the same view (END, PLACED): what a slope falling with
//    the eye packs into a dozen rows must already look like the paint
//    (0fe222c9's: 11.5 against about 2 at 24 m).
test('the carpet ends without a line: its mean and its texture ease into the painted ground, every tier, knee height and play camera', () => {
 const scene = lawnScene(KINDS.lawn), out = [], bad = [], STEP = .05, END = .015;
 for (const [name, q] of [['high', TIERS.high], ['low', TIERS.low], ['phone', TIERS[PHONE]]]) {
  const ft = floorTier(q), t = {density: ft.density, fade: ft.fade};
  // `slope`: ground falling away from a knee-height eye at the eye's own
  // line, so every band is seen at the same 10 degrees (the Badlands still:
  // 12 to 40 m inside a dozen rows), the case no distance fade can soften.
  for (const [vn, v] of [['knee', {h: 1.25, back: 0}], ['play', {h: 9, back: 23}], ['slope', {h: 1.25, back: 0, e: 10}]]) {
   let last = null; const row = [];
   for (let d = 4; d <= ft.fade[1] + 8; d += 4) {
    const D = v.back + d, e = v.e ?? Math.atan2(v.h, D) * 180 / Math.PI, p = pixel(Math.hypot(D, v.h)), foot = p / Math.sin(e * Math.PI / 180);
    const s = stats(render(scene, e, {px: Math.min(.006, p / 2), win: 3, keepOf: keepPast(d, t), easeOf: easePast(d, t), ground: atlasGround(.3, foot)}), p, p);
    row.push(`${d}:${s.mean.toFixed(3)}/${(s.sd * 100).toFixed(1)}`);
    if (!(Math.abs(s.mean - 1) < (d > ft.fade[1] ? .002 : .01))) bad.push(`${name} ${vn} ${d} m: mean ${s.mean.toFixed(4)}`);
    // From the fade's start on -- where the blades shrink away, and where a
    // slope falling with the eye packs the rest of the carpet into a few rows
    // -- the carpet's texture is the bare paint's own, within END points.
    if (d >= ft.fade[0]) { const bare = stats(render(scene, e, {px: Math.min(.006, p / 2), win: 3, keepOf: () => 0, ground: atlasGround(.3, foot)}), p, p).sd;
     if (!(Math.abs(s.sd - bare) <= END)) bad.push(`${name} ${vn} ${d} m: texture ${(s.sd * 100).toFixed(1)} against the paint's ${(bare * 100).toFixed(1)}`); }
    if (last !== null && !(last - s.sd <= STEP)) bad.push(`${name} ${vn}: texture falls ${((last - s.sd) * 100).toFixed(1)} points by ${d} m`);
    last = s.sd;
   }
   out.push(`${name} ${vn}: ${row.join(' ')}`);
  }
 }
 console.log('the carpet\'s end, band by band (metres from the ring\'s centre: mean / s.d. %):\n ' + out.join('\n '));
 assert.deepEqual(bad, []);
});
