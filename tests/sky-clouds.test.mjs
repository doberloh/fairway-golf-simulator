// The painted cloud banks and the high streaks (src/sky-clouds.js; Fairway
// 1.0, piece 2, steps A2 and A3).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
 bakeSky, measuredCover, measuredStreaks, bankWind, bankLight, sunDirection, DEFAULT_SKY, SKY_SIZE, CLOUD_DAY,
 SKY_BANK_GLSL, SKY_BANK_UNIFORMS, BANK_EDGE, STREAK_EDGE, STREAK_FADE, STREAK_OPACITY, STREAK_DAY, STREAK_ACROSS,
 BANK_GROUND, BANK_GROUND_EDGE, BANK_FADE, PLANE_METRES, SKY_TILE, skyPlane, bankUv, domeOffset, groundShift, bankCoverAt, bankCut,
 bankShadeAt, bankShadeNow, bankShadeFrame, sunCover, domeCoverAt, shaftStrength, SUN_PATCH, SUN_TAPS, SHAFT_DEPTH,
 BANK_SOFT_RADIUS, BANK_SOFT_OPTIONS, BANK_SOFT_HALF, BANK_SOFT_BLUR, BANK_SOFT_MID, bankSoftBand, bankSoftCover, bankSoftCut,
 bakeBankShade, softLevels, MOON_SHADE,
} from '../src/sky-clouds.js';
import {BIOMES} from '../src/biomes.js';
import {solarState, hourForElevation, peakElevation} from '../src/daylight.js';
import {rng} from '../src/course-plan.js';

const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const banksOf = key => BIOMES[key].cloudBanks;

test('the bake is RGBA8 at the stated size, A at 255', () => {
 const b = bakeSky('FAIRWAY', DEFAULT_SKY);
 assert.equal(b.width, SKY_SIZE); assert.equal(b.height, SKY_SIZE);
 assert.ok(b.data instanceof Uint8Array);
 assert.equal(b.data.length, SKY_SIZE * SKY_SIZE * 4);
 for (let i = 3; i < b.data.length; i += 4) { if (b.data[i] !== 255) assert.fail(`texel ${i >> 2}: A ${b.data[i]}`); }
});

// A3 added the streaks in B from their own seeded stream. The banks' R and G
// must be byte for byte what A2 baked, or every bank the owner has seen moves.
// The hashes were taken from A2's bake (3 December 2026, before A3's edit).
test("the streaks moved no bank: R and G are A2's, byte for byte", () => {
 const fnv = data => { let h = 2166136261; for (let i = 0; i < data.length; i += 4) { h ^= data[i]; h = Math.imul(h, 16777619); h ^= data[i + 1]; h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
 // The A2 records (cover, size) of those landscapes, whatever `streaks` says.
 assert.equal(fnv(bakeSky('FAIRWAY', {...banksOf('parkland')}).data), 'a6b0adb8');
 assert.equal(fnv(bakeSky('pin-2', {...banksOf('pacnw')}).data), '6ef0f9d1');
 assert.equal(fnv(bakeSky('FAIRWAY', {...banksOf('dresort')}).data), '39304a2b');
 // And the streaks' amount touches only B.
 const a = bakeSky('s', {cover: .3, size: 1, streaks: 0}).data, b = bakeSky('s', {cover: .3, size: 1, streaks: 1}).data;
 for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1]) assert.fail(`texel ${i >> 2} moved`);
});

// Round 8: the bake hands the shader the sweeps' common axis. It is a unit
// vector, the same for a seed whatever the record, and the streaks lie along
// it: stepping along the axis from a streak texel stays on a streak far more
// often than stepping across it.
test('the bake returns the streaks\' common axis, and they lie along it', () => {
 const a = bakeSky('axis', {cover: .3, size: 1, streaks: 1}), b = bakeSky('axis', {cover: .1, size: .8, streaks: .2});
 const [x, y] = a.streakAxis;
 assert.ok(Math.abs(Math.hypot(x, y) - 1) < 1e-9);
 assert.deepEqual(a.streakAxis, b.streakAxis);
 const W = a.width, on = (i, j) => a.data[((((j % W) + W) % W) * W + (((i % W) + W) % W)) * 4 + 2] >= 128;
 let along = 0, across = 0, n = 0;
 for (let j = 0; j < W; j += 2) for (let i = 0; i < W; i += 2) {
  if (!on(i, j)) continue; n++;
  if (on(Math.round(i + x * 8), Math.round(j + y * 8))) along++;
  if (on(Math.round(i - y * 8), Math.round(j + x * 8))) across++;
 }
 assert.ok(n > 100 && along > across * 2, `along ${along}, across ${across} of ${n}`);
});

test('B holds streaks in proportion to the record: none at 0, more with more', () => {
 const at = s => measuredStreaks(bakeSky('streaks', {cover: .3, size: 1, streaks: s}));
 assert.equal(at(0), 0);
 const low = at(.2), mid = at(.5), high = at(1);
 assert.ok(low > 0 && low < mid && mid < high, `${low} ${mid} ${high}`);
 // Thin and sparse: under a sixth of the sky even at the most (every
 // landscape's record is .5 or less: about 7% or less).
 assert.ok(high < .16, `streak cover ${high}`);
 // Every landscape's record sets its own amount, inside 0 to 1.
 for (const [key, bio] of Object.entries(BIOMES)) assert.ok(bio.cloudBanks.streaks >= 0 && bio.cloudBanks.streaks <= 1, key);
 const src = fs.readFileSync(new URL('../src/biomes.js', import.meta.url), 'utf8');
 assert.equal((src.match(/cloudBanks: \{cover: [.0-9]+, size: [.0-9]+, streaks: /g) || []).length, 16, 'DEFAULTS and the 15 LAND entries');
});

test('the bake is the same for a seed and differs between seeds', () => {
 const a = bakeSky('FAIRWAY', DEFAULT_SKY), b = bakeSky('FAIRWAY', DEFAULT_SKY), c = bakeSky('FAIRWAY2', DEFAULT_SKY);
 assert.ok(same(a.data, b.data));
 let differ = 0;
 for (let i = 0; i < a.data.length; i += 4) if ((a.data[i] >= 128) !== (c.data[i] >= 128)) differ++;
 assert.ok(differ > SKY_SIZE * SKY_SIZE * .1, `only ${differ} texels differ in cover`);
});

test('a missing or partial record bakes the default rather than throwing', () => {
 assert.ok(same(bakeSky('x', undefined).data, bakeSky('x', DEFAULT_SKY).data));
 assert.ok(same(bakeSky('x', null).data, bakeSky('x', DEFAULT_SKY).data));
 assert.ok(same(bakeSky('x', {}).data, bakeSky('x', DEFAULT_SKY).data));
});

// The texture repeats in both axes: across the wrap from the last column to
// the first (and the last row to the first) the field steps no more than it
// does between neighbours inside -- on average and at worst. A blob cut off at
// an edge puts a far bigger step along it (the control test below).
// The step between neighbouring columns x-1 and x (wrapping), mean and worst.
const step = (data, W, H, c, x) => {
 let sum = 0, max = 0;
 for (let y = 0; y < H; y++) { const s = Math.abs(data[(y * W + x) * 4 + c] - data[(y * W + (x + W - 1) % W) * 4 + c]); sum += s; max = Math.max(max, s); }
 return {mean: sum / H, max};
};
// Problems with the wrap between the last column and the first, as messages.
const seamProblems = (data, W, H) => {
 const out = [];
 for (const c of [0, 1, 2]) {
  const seam = step(data, W, H, c, 0);
  // Against the busiest interior column, not the average one: the streaks
  // are sparse, and a stroke that happens to run along the seam's line makes
  // that column busy without any seam (seen in A3 round 3).
  let mean = 0, max = 0;
  for (let x = 1; x < W; x++) { const s = step(data, W, H, c, x); mean = Math.max(mean, s.mean); max = Math.max(max, s.max); }
  if (seam.mean > mean * 1.05 + 1) out.push(`channel ${c}: mean step across the seam ${seam.mean.toFixed(2)}, the busiest column inside ${mean.toFixed(2)}`);
  if (seam.max > max) out.push(`channel ${c}: worst step across the seam ${seam.max}, inside ${max}`);
 }
 return out;
};
const turn = (data, W) => { const t = new Uint8Array(data.length); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) t.set(data.subarray((y * W + x) * 4, (y * W + x) * 4 + 4), (x * W + y) * 4); return t; };

test('the bake tiles across both edges', () => {
 for (const seed of ['FAIRWAY', 'tiles-1', 'tiles-2']) {
  const {data, width: W, height: H} = bakeSky(seed, banksOf('pacnw'));
  // Columns as baked, then the texture turned a quarter so the rows' wrap is
  // tested the same way.
  assert.deepEqual(seamProblems(data, W, H), [], `${seed}, across x`);
  assert.deepEqual(seamProblems(turn(data, W), W, H), [], `${seed}, across y`);
  // And the edge is not simply empty: banks do cross it.
  let edge = 0;
  for (let y = 0; y < H; y++) if (data[y * W * 4] >= 128) edge++;
  assert.ok(edge > 0, `${seed}: no cloud crosses the edge`);
 }
});

test('the seam check catches a texture that does not tile', () => {
 // A 512 window cut from a bigger bake: its edges join unrelated sky.
 const big = bakeSky('FAIRWAY', banksOf('pacnw'), 768), W = 512, crop = new Uint8Array(W * W * 4);
 for (let y = 0; y < W; y++) crop.set(big.data.subarray(y * 768 * 4, (y * 768 + W) * 4), y * W * 4);
 assert.ok(seamProblems(crop, W, W).length > 0);
});

test('every landscape has its own cloud-bank record, and the bake lands on it within 2 points', () => {
 const keys = Object.keys(BIOMES);
 assert.equal(keys.length, 15);
 for (const key of keys) {
  const rec = banksOf(key);
  assert.ok(rec && rec.cover > 0 && rec.cover < .9 && rec.size > 0, `${key}: ${JSON.stringify(rec)}`);
  for (const seed of ['FAIRWAY', 'cover-check']) {
   const got = measuredCover(bakeSky(seed, rec));
   assert.ok(Math.abs(got - rec.cover) <= .02, `${key} (${seed}): cover ${got.toFixed(3)} against ${rec.cover}`);
  }
 }
 // Each landscape sets its own, not only the default.
 const src = fs.readFileSync(new URL('../src/biomes.js', import.meta.url), 'utf8');
 assert.equal((src.match(/cloudBanks: \{cover:/g) || []).length, 16, 'DEFAULTS and the 15 LAND entries');
});

test('the desert is sparse and the northwest heavy', () => {
 const cover = key => measuredCover(bakeSky('FAIRWAY', banksOf(key)));
 assert.ok(cover('dresort') < cover('parkland') && cover('parkland') < cover('pacnw'));
 assert.ok(cover('dmountain') < cover('seaside'));
 assert.ok(cover('dresort') <= .15 && cover('pacnw') >= .4);
});

// The aim is under 30 ms at a course start (PLACED; about 12 ms cold and 9
// warm for the heaviest record on the owner's desktop, 3 December 2026). The
// bound here is loose on purpose: ten test files beside a game must not flake.
test('the bake is quick enough for a course start', () => {
 const t0 = performance.now();
 bakeSky('time', banksOf('pacnw'));
 const ms = performance.now() - t0;
 assert.ok(ms < 500, `${ms.toFixed(1)} ms a bake`);
});

test('the drift follows the wind: toward its bearing, faster in a stronger wind', () => {
 const [x, z] = bankWind(0, 90), [x2] = bankWind(20, 90);
 // Bearing 90 blows toward +x; the lookup moves the other way.
 assert.ok(x < 0 && Math.abs(z) < 1e-12);
 assert.ok(x2 < x);
});

// The banks' light (bankLight) as updateDaylight writes it.
const lightAt = (hour, key = 'parkland') => {
 const bio = BIOMES[key], s = solarState(hour, bio.sun, bio.light?.shade);
 const shade = {r: .3, g: .35, b: .5};
 return {s, o: bankLight(s, shade, {lit: {}, shade: {}, sun: [0, 0], streak: {}, glow: {}, glowSun: [0, 0, 0]})};
};
const lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;

test('the sun the banks are lit from is the real sun by day, and does not jump at sunset', () => {
 // By day it is solarState's own direction.
 const {s} = lightAt(12), d = sunDirection(s);
 assert.ok(Math.abs(d[0] - s.direction.x) < 1e-9 && Math.abs(d[1] - s.direction.y) < 1e-9 && Math.abs(d[2] - s.direction.z) < 1e-9);
 // Across the swap to the moon (sunUp flips), the light's place on the sky
 // plane moves in small steps, passing overhead, where the dome's own `sun`
 // crosses the whole sky (about 6.6 plane units, horizon to horizon) in one.
 // Steps of three minutes, 19.0 to 21.0.
 const plane = v => { const l = Math.max(v.y + .3, .09); return [v.x / l, v.z / l]; };
 let last = null, swapped = false, worst = 0, domeJump = 0;
 for (let h = 19; h <= 21; h += .05) {
  const {s: st, o} = lightAt(h), dome = plane(st.direction);
  if (last && last.up !== st.sunUp) { swapped = true; domeJump = Math.hypot(dome[0] - last.dome[0], dome[1] - last.dome[1]); }
  if (last) worst = Math.max(worst, Math.hypot(o.sun[0] - last.sun[0], o.sun[1] - last.sun[1]));
  last = {up: st.sunUp, sun: o.sun.slice(), dome};
 }
 assert.ok(swapped && domeJump > 5, `the test window holds the swap (the dome's sun jumped ${domeJump.toFixed(2)})`);
 assert.ok(worst < 1.5, `the banks' light jumped ${worst.toFixed(2)} plane units in three minutes`);
});

test('noon is as before; golden hour has a gold lit side over a cooler shade; night is dark', () => {
 const noon = lightAt(12.5);
 // Noon: the old cloud white, no gold (warmth 0 above 26 degrees).
 assert.ok(noon.s.elevation > 26);
 for (const k of ['r', 'g', 'b']) assert.ok(Math.abs(noon.o.lit[k] - CLOUD_DAY[k]) < 1e-6, k);
 // Golden hour: the lit side warmer (red over blue) than the shade side, and
 // warmer than the air's tint alone would make it.
 const g = lightAt(18.9), warmLit = g.o.lit.r / g.o.lit.b, warmShade = g.o.shade.r / g.o.shade.b;
 assert.ok(warmLit > warmShade * 1.15, `lit ${warmLit.toFixed(2)} against shade ${warmShade.toFixed(2)}`);
 assert.ok(lum(g.o.lit) > lum(g.o.shade) * 1.3);
 // Midnight: both sides dark.
 const n = lightAt(0);
 assert.ok(lum(n.o.lit) < .12 && lum(n.o.shade) < .12, `${lum(n.o.lit).toFixed(3)} / ${lum(n.o.shade).toFixed(3)}`);
});

test('the streaks: white and seen by day, gold-pink before the banks at a low sun, nearly gone at night', () => {
 const noon = lightAt(12.5), gold = lightAt(18.9), night = lightAt(0);
 for (const k of ['r', 'g', 'b']) assert.ok(Math.abs(noon.o.streak[k] - CLOUD_DAY[k]) < 1e-6, k);
 // Faint by day (STREAK_DAY of the evening's), full at golden hour.
 assert.ok(Math.abs(noon.o.streak.a - STREAK_OPACITY * STREAK_DAY) < 1e-6, `noon opacity ${noon.o.streak.a}`);
 assert.ok(gold.o.streak.a > noon.o.streak.a * 2.5 && gold.o.streak.a <= STREAK_OPACITY, `golden opacity ${gold.o.streak.a}`);
 // Warmer than the banks' lit side at golden hour (red over blue).
 assert.ok(gold.o.streak.r / gold.o.streak.b > gold.o.lit.r / gold.o.lit.b, 'the streaks colour first');
 assert.ok(night.o.streak.a < STREAK_OPACITY * .15 && lum(night.o.streak) < .12);
});

test('the wide glow: faint at noon, strong at a low sun, gone at night, and it never jumps across sunset', () => {
 const strength = o => Math.max(o.glow.r, o.glow.g, o.glow.b);
 const noon = lightAt(12.5), gold = lightAt(18.9);
 assert.ok(strength(noon.o) < .06 && strength(gold.o) > strength(noon.o) * 4, `${strength(noon.o)} ${strength(gold.o)}`);
 for (const h of [21, 23, 0, 3]) assert.equal(strength(lightAt(h).o), 0, `hour ${h}`);
 // Its centre is the sun's own direction, which keeps going under the
 // horizon after sunset: in steps of three minutes it turns a degree or less,
 // where the dome's `sun` turns half the sky at the swap.
 let last = null, worst = 0;
 for (let h = 19; h <= 21; h += .05) {
  const g = lightAt(h).o.glowSun.slice();
  if (last) worst = Math.max(worst, Math.acos(Math.min(1, g[0] * last[0] + g[1] * last[1] + g[2] * last[2])));
  last = g;
 }
 assert.ok(worst < 2 * Math.PI / 180, `the glow's centre turned ${(worst * 180 / Math.PI).toFixed(2)} degrees in three minutes`);
});

test('the shader has no fractal noise and declares what the dome must supply', () => {
 assert.ok(!/fbm/i.test(SKY_BANK_GLSL + SKY_BANK_UNIFORMS));
 for (const u of ['sampler2D skyBanks', 'float bankScale', 'bankOffset', 'bankSun', 'streakAxis', 'bankLit', 'bankShade', 'glowSun', 'glowTint', 'vec4 bankStreak']) assert.ok(SKY_BANK_UNIFORMS.includes(u), u);
 // Round 8: the streaks weighted by how far the view looks across their axis.
 assert.ok(SKY_BANK_GLSL.includes('float across=1.-abs(dot(normalize(q+vec2(.0001)),streakAxis));'));
 assert.ok(SKY_BANK_GLSL.includes(`smoothstep(${STREAK_ACROSS[0]},${STREAK_ACROSS[1]},across)`));
 // The dome's own uniform it reads, which addSky declares. No clock since
 // bank shadows step 2: the drift is folded into `bankOffset` on the processor.
 assert.ok(/\bafterglow\b/.test(SKY_BANK_GLSL));
 assert.ok(!/\bskyTime\b|\bbankWind\b/.test(SKY_BANK_GLSL), 'the banks still read the clock');
 assert.match(SKY_BANK_GLSL, /vec4 skyBank\(vec3 d,out vec4 streak\)/);
 assert.match(SKY_BANK_GLSL, /vec3 skyGlow\(vec3 d\)/);
 // Two texture reads, no more: the streaks come from the first one's B.
 assert.equal((SKY_BANK_GLSL.match(/texture2D\(/g) || []).length, 2);
 assert.match(SKY_BANK_GLSL, /here\.b/);
 // The streaks fade out toward the zenith (A3 round 4: broad ribbons
 // overhead), full below STREAK_FADE[0] and gone above STREAK_FADE[1].
 // Round 7: full below 20 degrees, gone above 45 (round 6's 12 to 30 took
 // the evening sweeps away).
 assert.ok(STREAK_FADE[0] < STREAK_FADE[1] && STREAK_FADE[0] <= Math.sin(21 * Math.PI / 180) && STREAK_FADE[1] <= Math.sin(46 * Math.PI / 180));
 assert.ok(SKY_BANK_GLSL.includes(`1.-smoothstep(${STREAK_FADE[0]},${STREAK_FADE[1]},d.y)`));
 // The cuts are the same numbers the cover tests measure.
 assert.ok(SKY_BANK_GLSL.includes(String(BANK_EDGE)) && SKY_BANK_GLSL.includes(String(STREAK_EDGE)));
 // Words GLSL ES 3.0 reserves, one of which once blanked the course (mist.js).
 for (const w of ['sample', 'patch', 'filter', 'input', 'output', 'common', 'active']) assert.ok(!new RegExp(`\\b${w}\\b`).test(SKY_BANK_GLSL), w);
 // Every number is a float literal (GLSL ES does not convert ints).
 assert.ok(!/[^\w.]\d+[^\w.\d]/.test(SKY_BANK_GLSL.replace(/vec[234]|sampler2D|texture2D/g, '')), 'an integer literal');
});

// The wiring in renderer.js, read as text (the renderer needs a browser): the
// dome has lost the noise and its uniforms, and declares every uniform the
// bank function reads.
test('the dome draws the banks and nothing of the old noise', () => {
 const src = fs.readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');
 const at = src.indexOf(' addSky(sunDir){'), body = src.slice(at, src.indexOf('this.refreshEnvironment();', at));
 assert.ok(at > 0);
 assert.ok(!/\bfbm\s*\(/.test(body), 'fbm is called');
 assert.ok(!/\bcloudAmount\b|\bcloudLight\b|uniform float cloud\b|waterMurk/.test(body), 'an old cloud uniform is left');
 assert.ok(body.includes('${SKY_BANK_UNIFORMS}') && body.includes('${SKY_BANK_GLSL}'));
 // The streaks laid down first, the banks over them (A3).
 assert.match(body, /vec4 streak;vec4 bank=skyBank\(d,streak\);col=mix\(col,streak\.rgb,streak\.a\);col=mix\(col,bank\.rgb,bank\.a\)/);
 for (const u of ['skyBanks', 'bankScale', 'bankOffset', 'bankSun', 'bankLit', 'bankShade', 'bankStreak', 'glowSun', 'glowTint']) assert.ok(new RegExp(`\\b${u}:\\{value:`).test(body), `${u} has no uniform value`);
 // The moon still has its noise.
 assert.match(body, /float noise\(vec2 p\)/);
 // The banks come after the stars and the moon in the composite; the wide
 // glow before them all, beside the sun's own glow.
 const banks = body.indexOf('skyBank(d,streak)');
 assert.ok(banks > body.indexOf('moonAmount>.001') && banks > body.indexOf('starness>.001'));
 assert.ok(body.indexOf('col+=skyGlow(d)') > 0 && body.indexOf('col+=skyGlow(d)') < body.indexOf('starness>.001'));
 // The texture: repeat both ways, linear with mipmaps.
 for (const s of ['RepeatWrapping', 'LinearMipmapLinearFilter', 'generateMipmaps=true', 'magFilter=T.LinearFilter']) assert.ok(body.includes(s), s);
});

// SHADOWS FROM THE BANKS, STEP 1: the arithmetic the dome and the ground's
// shade must share (sky-clouds.js, *SHADOWS FROM THE BANKS*). The shaders
// that read it (steps 2 and 3) are held to it in tests/bank-shade.test.mjs.
const f32 = Math.fround;
// A difference of texture coordinates, modulo 1 (the texture repeats).
const centred = x => x - Math.round(x);
// The bank's hard footprint on the ground at (x, z): the crisp cut steps 3 to
// 5 drew, and since the soft shade (step 6) the outline it is blurred from.
const hardAt = (bake, x, z, shift) => bankCut(bankCoverAt(bake, x * BANK_GROUND + shift[0], z * BANK_GROUND + shift[1]));
// The share of a whole tile (12 km) under the hard footprint, on a grid that
// does not line up with the texels.
const tileShare = (bake, shift, n = 384, at = hardAt) => {
 let s = 0;
 for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) s += at(bake, (i + .5) / n / BANK_GROUND, (j + .5) / n / BANK_GROUND, shift);
 return s / (n * n);
};
const dirAt = (elevation, azimuth) => {
 const e = elevation * Math.PI / 180, a = azimuth * Math.PI / 180;
 return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
};

test('bank shadows: the scale is the dome\'s, 12 km a tile, and no landscape\'s size changes it', () => {
 assert.equal(PLANE_METRES * SKY_TILE, 12000);
 assert.equal(BANK_GROUND, 1 / 12000);
 // A texel on the ground.
 assert.ok(Math.abs(1 / (BANK_GROUND * SKY_SIZE) - 23.4375) < 1e-9);
 // The drift on the ground is the 3D clouds' 9 + 1.6 x wind m/s.
 for (const w of [0, 4, 10]) { const [x, z] = bankWind(w, 37); assert.ok(Math.abs(Math.hypot(x, z) / BANK_GROUND - (9 + 1.6 * w)) < 1e-9, `wind ${w}`); }
 // `size` only sets how many texels a cell spans in the bake: over a whole
 // tile every record's shade share lands on the bake's own cover.
 for (const key of Object.keys(BIOMES)) {
  const bake = bakeSky('FAIRWAY', banksOf(key)), share = tileShare(bake, [.37, .81], 256), cover = measuredCover(bake);
  assert.ok(Math.abs(share - cover) < .01, `${key}: shade ${share.toFixed(3)} against cover ${cover.toFixed(3)}`);
 }
});

test('bank shadows: the read is the card\'s bilinear on R, texel centres, repeating both ways', () => {
 const bake = bakeSky('FAIRWAY', DEFAULT_SKY), W = bake.width, R = (i, j) => bake.data[(((j % W) + W) % W * W + ((i % W) + W) % W) * 4] / 255;
 const r = rng('bilinear');
 for (let k = 0; k < 200; k++) {
  const i = Math.floor(r() * W), j = Math.floor(r() * W);
  assert.ok(Math.abs(bankCoverAt(bake, (i + .5) / W, (j + .5) / W) - R(i, j)) < 1e-12, 'a texel centre');
  assert.ok(Math.abs(bankCoverAt(bake, (i + 1) / W, (j + .5) / W) - (R(i, j) + R(i + 1, j)) / 2) < 1e-12, 'half way along u');
  assert.ok(Math.abs(bankCoverAt(bake, (i + .5) / W, (j + 1) / W) - (R(i, j) + R(i, j + 1)) / 2) < 1e-12, 'half way along v');
  const u = r(), v = r();
  assert.ok(Math.abs(bankCoverAt(bake, u, v) - bankCoverAt(bake, u + 2, v - 3)) < 1e-9, 'repeats');
 }
 // Across the wrap: u = 0 is half way between the last column and the first.
 assert.ok(Math.abs(bankCoverAt(bake, 0, .5 / W) - (R(W - 1, 0) + R(0, 0)) / 2) < 1e-12);
 // The cut: 0 clear, 1 under, a half on the outline, the band BANK_GROUND_EDGE each side.
 assert.equal(bankCut(BANK_EDGE - BANK_GROUND_EDGE), 0); assert.equal(bankCut(BANK_EDGE + BANK_GROUND_EDGE), 1);
 assert.equal(bankCut(BANK_EDGE), .5);
});

test('bank shadows: from any ground point the dome shows over the light exactly what the ground reads there, as the card adds it', () => {
 const bake = bakeSky('identity', banksOf('pacnw')), r = rng('identity'), wind = bankWind(6, 210);
 let worst = 0, worstRead = 0, clamped = 0;
 for (let k = 0; k < 3000; k++) {
  const P = [(r() - .5) * 10000, (r() - .5) * 10000], t = r() * 4e5;
  // Light from 20 degrees under the horizon (the plane's .09 clamp holds from
  // about 12 under; never shaded in play, but the expression is the same) to
  // overhead.
  const e = k % 5 === 0 ? -20 + r() * 10 : -3 + r() * 93, L = dirAt(e, r() * 360);
  if (L[1] + .3 < .09) clamped++;
  const q = skyPlane(L), core = bankUv(P[0], P[1], q, wind, t);
  // The card: float32 uniforms, float32 at every step. The dome stands at P
  // (camera = P) and looks along L; the ground is P with its shift.
  const off = domeOffset(P[0], P[1], wind, t).map(f32), sh = groundShift(L, wind, t).map(f32), x = f32(1 / SKY_TILE), g = f32(BANK_GROUND);
  const dome = [0, 1].map(c => f32(f32(f32(q[c]) * x) + off[c])), ground = [0, 1].map(c => f32(f32(f32(P[c]) * g) + sh[c]));
  for (const c of [0, 1]) worst = Math.max(worst, Math.abs(centred(dome[c] - ground[c])), Math.abs(centred(dome[c] - core[c])));
  worstRead = Math.max(worstRead, Math.abs(bankCoverAt(bake, dome[0], dome[1]) - bankCoverAt(bake, ground[0], ground[1])));
 }
 assert.ok(clamped > 100, `the sample reaches the clamp (${clamped})`);
 // Under a millionth of the tile: about a centimetre on the ground.
 assert.ok(worst < 1e-6, `the dome and the ground differ by ${worst} of a tile`);
 assert.ok(worstRead < 2e-3, `the two reads differ by ${worstRead}`);
});

test('bank shadows: the shade on the ground does not move when the camera does; the dome\'s offset moves with the walk', () => {
 const bake = bakeSky('walk', banksOf('parkland')), wind = bankWind(3, 75), t = 5432.1;
 for (const hour of [9, 12.5, 17]) {
  const s = solarState(hour, BIOMES.parkland.sun), a = bankShadeFrame(0, 0, s, wind, t), b = bankShadeFrame(3500, -1200, s, wind, t);
  assert.deepEqual(a.shift, b.shift); assert.equal(a.now, b.now);
  for (let k = 0; k < 50; k++) { const x = k * 97 - 2400, z = k * 61 - 1500; assert.equal(bankShadeAt(bake, x, z, a.shift), bankShadeAt(bake, x, z, b.shift)); }
  assert.ok(Math.abs(centred(b.offset[0] - a.offset[0] - 3500 * BANK_GROUND)) < 1e-12 && Math.abs(centred(b.offset[1] - a.offset[1] + 1200 * BANK_GROUND)) < 1e-12);
 }
});

test('bank shadows: the shade drifts with the wind at the dome\'s own rate, toward the wind\'s bearing', () => {
 const bake = bakeSky('drift', banksOf('seaside')), r = rng('drift'), L = dirAt(40, 200);
 for (const [w, bearing] of [[0, 0], [5, 90], [10, 300]]) {
  const wind = bankWind(w, bearing), V = [-wind[0] / BANK_GROUND, -wind[1] / BANK_GROUND];
  // The banks move at 9 + 1.6 x wind m/s toward the bearing (90 is +x).
  assert.ok(Math.abs(Math.hypot(...V) - (9 + 1.6 * w)) < 1e-9);
  const a = bearing * Math.PI / 180;
  assert.ok(Math.abs(V[0] / Math.hypot(...V) - Math.sin(a)) < 1e-9 && Math.abs(V[1] / Math.hypot(...V) - Math.cos(a)) < 1e-9);
  let changed = 0;
  for (let k = 0; k < 300; k++) {
   const Q = [(r() - .5) * 4000, (r() - .5) * 4000], t = r() * 1e4, dt = 60;
   const before = bankShadeAt(bake, Q[0], Q[1], groundShift(L, wind, t)), later = groundShift(L, wind, t + dt);
   // What shaded Q a minute ago shades Q + V dt now.
   assert.ok(Math.abs(bankShadeAt(bake, Q[0] + V[0] * dt, Q[1] + V[1] * dt, later) - before) < 1e-6);
   if (Math.abs(bankShadeAt(bake, Q[0], Q[1], later) - before) > .5) changed++;
   // The dome, at any view direction, moves by the same wind x time.
   const q = skyPlane(dirAt(10 + r() * 80, r() * 360)), d0 = bankUv(Q[0], Q[1], q, wind, t), d1 = bankUv(Q[0], Q[1], q, wind, t + dt);
   assert.ok(Math.abs(centred(d1[0] - d0[0] - wind[0] * dt)) < 1e-9 && Math.abs(centred(d1[1] - d0[1] - wind[1] * dt)) < 1e-9);
  }
  // Not vacuous: in a minute the shade has moved on at some of the points.
  assert.ok(changed > 0, `nothing changed in a minute at wind ${w}`);
 }
});

test('bank shadows: the offsets are wrapped to [0, 1), equal to the unwrapped sum modulo 1, and keep a float32\'s precision', () => {
 const r = rng('wrap'), wind = bankWind(10, 123);
 for (let k = 0; k < 2000; k++) {
  const x = (r() - .5) * 2e5, z = (r() - .5) * 2e5, t = r() * 1e6, o = domeOffset(x, z, wind, t);
  const s = groundShift(dirAt(r() * 90, r() * 360), wind, t);
  for (const v of [...o, ...s]) assert.ok(v >= 0 && v < 1 && f32(v) < 1, `${v}`);
  assert.ok(Math.abs(centred(o[0] - (x * BANK_GROUND + wind[0] * t))) < 1e-9 && Math.abs(centred(o[1] - (z * BANK_GROUND + wind[1] * t))) < 1e-9);
 }
 // The edges: a tiny negative is not 1, nor is a value float32 rounds up to 1.
 assert.equal(domeOffset(-1e-17, 0, [0, 0], 0)[0], 0);
 assert.ok(f32(domeOffset((1 - 1e-9) / BANK_GROUND, 0, [0, 0], 0)[0]) < 1);
 // Precision far out and late: the camera 50 km off, 1, 10 and 100 hours on,
 // at the strongest drift. The float32 uniform against float64 modulo 1, and
 // the unwrapped way the card would add it today (bankWind * skyTime, both float32).
 let worst = 0, naive = 0;
 for (const t of [3600.37, 36000.37, 360000.37]) for (const cx of [-50000.3, 50000.3]) {
  const exact = cx * BANK_GROUND + wind[0] * t;
  worst = Math.max(worst, Math.abs(centred(f32(domeOffset(cx, 0, wind, t)[0]) - exact)));
  naive = Math.max(naive, Math.abs(centred(f32(f32(f32(wind[0]) * f32(t)) + f32(cx * BANK_GROUND)) - exact)));
 }
 console.log(`# wrapped offset, worst float32 error ${(worst / BANK_GROUND * 1000).toFixed(2)} mm; unwrapped ${(naive / BANK_GROUND).toFixed(2)} m`);
 assert.ok(worst < 1.2e-7, `wrapped: ${worst}`);
 assert.ok(naive > worst * 10, `unwrapped ${naive}, wrapped ${worst}`);
});

test('bank shadows: the share of ground under the hard footprint follows the landscape\'s cover', () => {
 const out = [];
 for (const cover of [.12, .3, .46]) {
  const bake = bakeSky('FAIRWAY', {cover, size: 1}), share = tileShare(bake, [.123, .456]);
  // And over a course-sized square, 2 km a side, at twenty places.
  const r = rng(`square-${cover}`), squares = [];
  for (let k = 0; k < 20; k++) {
   const x0 = r() * 12000, z0 = r() * 12000;
   let s = 0;
   for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) s += hardAt(bake, x0 + i * 50, z0 + j * 50, [0, 0]);
   squares.push(s / 1600);
  }
  out.push(`cover ${cover}: tile ${share.toFixed(3)}, 2 km squares ${Math.min(...squares).toFixed(2)} to ${Math.max(...squares).toFixed(2)}`);
  assert.ok(Math.abs(share - cover) < .025, `cover ${cover}: shade ${share}`);
 }
 console.log('# ' + out.join('; '));
});

test('bank shadows: the strength fades with the banks at a low light, and never jumps from sun to moon', () => {
 // The dome's own fade on the key light's height: full at noon, none on the
 // horizon, half way between.
 const parkland = BIOMES.parkland.sun;
 assert.equal(bankShadeNow(solarState(12.5, parkland)), 1);
 const peak = peakElevation(parkland), at =e => bankShadeNow(solarState(hourForElevation(e, peak), parkland));
 assert.equal(at(5), 1); assert.equal(at(.5), 0); assert.equal(at(0), 0);
 assert.ok(at(2.5) > .2 && at(2.5) < .8, `${at(2.5)}`);
 const fade = e => { const y = Math.sin(e * Math.PI / 180), t = Math.max(0, Math.min(1, (y - BANK_FADE[0]) / (BANK_FADE[1] - BANK_FADE[0]))); return t * t * (3 - 2 * t); };
 assert.ok(Math.abs(at(3) - fade(3)) < 1e-9);
 // Walk the evening and the morning a game minute at a time, on every landscape.
 let worst = 0, flips = 0, move = 0, eased = 0;
 const plane = d => skyPlane(d);
 for (const [key, bio] of Object.entries(BIOMES)) {
  for (const [from, to] of [[16, 22], [3, 9]]) {
   let last = null;
   for (let m = 0; m <= (to - from) * 60; m++) {
    const s = solarState(from + m / 60, bio.sun), now = bankShadeNow(s), L = plane(s.direction);
    if (last) {
     worst = Math.max(worst, Math.abs(now - last.now));
     if (last.up !== s.sunUp) { flips++; assert.ok(now === 0 && last.now === 0, `${key} at ${from + m / 60}: ${last.now} then ${now} across the swap`); }
     // While the shade is on at both ends, how far its pattern moved on the ground.
     if (now > 0 && last.now > 0) move = Math.max(move, Math.hypot(L[0] - last.L[0], L[1] - last.L[1]) * PLANE_METRES);
    }
    // How far bankLight's eased light strays from the real sun while the shade is on.
    if (s.sunUp && now > 0) {
     const o = bankLight(s, {r: .3, g: .3, b: .4}, {lit: {}, shade: {}, sun: [0, 0]});
     eased = Math.max(eased, Math.hypot(o.sun[0] - L[0], o.sun[1] - L[1]) * PLANE_METRES);
    }
    last = {now, up: s.sunUp, L};
   }
  }
 }
 console.log(`# strength: worst step ${worst.toFixed(3)} a game minute; ${flips} swaps, 0 on both sides of each; pattern moves at most ${move.toFixed(0)} m a game minute while on; the eased bankSun strays up to ${eased.toFixed(0)} m from the sun's place while on`);
 assert.equal(flips, Object.keys(BIOMES).length * 2);
 assert.ok(worst < .12, `the strength stepped ${worst} in a game minute`);
 assert.ok(move < 150, `the pattern moved ${move} m in a game minute`);
 // Under the moon, once it is up: half (MOON_SHADE, the owner's "about half
 // as dark under moonlight", 4 December 2026).
 assert.equal(bankShadeNow(solarState(0, parkland)), MOON_SHADE);
});

test('the moon\'s shade is half the sun\'s, and the handover at the horizon has no step', () => {
 assert.equal(MOON_SHADE, .5);
 const parkland = BIOMES.parkland.sun;
 // By day nothing changed: the fade on the key light's height alone.
 const fade = y => { const t = Math.max(0, Math.min(1, (y - BANK_FADE[0]) / (BANK_FADE[1] - BANK_FADE[0]))); return t * t * (3 - 2 * t); };
 for (const hour of [7, 9.25, 12.5, 15, 17.75]) {
  const s = solarState(hour, parkland);
  if (!s.sunUp) continue;
  const d = s.direction, y = (d.y ?? d[1]) / Math.hypot(d.x ?? d[0], d.y ?? d[1], d.z ?? d[2]);
  assert.ok(Math.abs(bankShadeNow(s) - fade(y)) < 1e-12, `${hour}`);
 }
 // By night, the same fade on the moon's height, halved.
 let nights = 0;
 for (let m = 0; m < 24 * 60; m += 7) {
  const s = solarState(m / 60, parkland);
  if (s.sunUp) continue;
  nights++;
  const d = s.direction, y = (d.y ?? d[1]) / Math.hypot(d.x ?? d[0], d.y ?? d[1], d.z ?? d[2]);
  assert.ok(Math.abs(bankShadeNow(s) - fade(y) * MOON_SHADE) < 1e-12, `${m / 60}`);
  assert.ok(bankShadeNow(s) <= MOON_SHADE);
 }
 assert.ok(nights > 0);
 // A key light with no sunUp (renderer.js: the fixed sun when the clock is
 // off) is the sun: full, never halved.
 assert.equal(bankShadeNow({direction: [0, 1, 0]}), 1);
 assert.equal(bankShadeNow({direction: [0, 1, 0], sunUp: true}), 1);
 assert.equal(bankShadeNow({direction: [0, 1, 0], sunUp: false}), MOON_SHADE);
 // The handover, walked in game seconds on every landscape, evening and
 // morning: 0 on both sides of the swap, and no step anywhere near it larger
 // than the day side's own easing makes in the same time.
 let worst = 0, swaps = 0;
 for (const [key, bio] of Object.entries(BIOMES)) {
  for (const [from, to] of [[16, 22], [3, 9]]) {
   let last = null;
   for (let k = 0; k <= (to - from) * 360; k++) {
    const s = solarState(from + k / 360, bio.sun), now = bankShadeNow(s);
    if (last) {
     worst = Math.max(worst, Math.abs(now - last.now));
     if (last.up !== s.sunUp) { swaps++; assert.ok(now === 0 && last.now === 0, `${key} at ${from + k / 360}: ${last.now} then ${now} across the swap`); }
    }
    last = {now, up: s.sunUp};
   }
  }
 }
 console.log(`# moon at half: worst step ${worst.toFixed(4)} a game ten seconds, ${swaps} swaps, 0 on both sides of each`);
 assert.equal(swaps, Object.keys(BIOMES).length * 2);
 assert.ok(worst < .03, `the strength stepped ${worst} in ten game seconds`);
});

// THE SOFT SHADE (bank shadows step 6, 4 December 2026): A holds the hard
// cut blurred (bakeBankShade), the ground reads it at level `bankBlur` and
// cuts it with the wide band `bankSoft` (sky-clouds.js, *THE SOFT SHADE*).
const W = SKY_SIZE, TEXEL = 1 / (BANK_GROUND * SKY_SIZE);
// A summed-area table of a 0/1 map, wrapping, for counts in a square window.
const windowCounter = map => {
 const S = new Float64Array((W + 1) * (W + 1));
 for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) S[(j + 1) * (W + 1) + i + 1] = map[j * W + i] + S[j * (W + 1) + i + 1] + S[(j + 1) * (W + 1) + i] - S[j * (W + 1) + i];
 const rect = (i0, j0, i1, j1) => S[j1 * (W + 1) + i1] - S[j0 * (W + 1) + i1] - S[j1 * (W + 1) + i0] + S[j0 * (W + 1) + i0];
 // Texels with |di|, |dj| <= r round (i, j), across the wrap.
 return (i, j, r) => {
  let n = 0;
  for (const [a0, a1] of span(i - r, i + r + 1)) for (const [b0, b1] of span(j - r, j + r + 1)) n += rect(a0, b0, a1, b1);
  return n;
 };
};
const span = (a, b) => {
 if (a >= 0 && b <= W) return [[a, b]];
 if (a < 0) return [[a + W, W], [0, b]];
 return [[a, W], [0, b - W]];
};
// The shade at every texel centre for a half-width and a level.
const softMap = (bake, half, blur) => {
 const s = new Float32Array(W * W);
 for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) s[j * W + i] = bankSoftCut(bankSoftCover(bake, (i + .5) / W, (j + .5) / W, blur), half);
 return s;
};

test('soft shade: the two numbers in one place, option B the default, A, B and C in order of softness', () => {
 assert.equal(BANK_SOFT_HALF, BANK_SOFT_OPTIONS.B.half); assert.equal(BANK_SOFT_BLUR, BANK_SOFT_OPTIONS.B.blur);
 assert.deepEqual(bankSoftBand(), [BANK_SOFT_MID - BANK_SOFT_HALF, BANK_SOFT_MID + BANK_SOFT_HALF]);
 assert.equal(BANK_SOFT_MID, .5);
 const {A, B, C} = BANK_SOFT_OPTIONS;
 assert.ok(A.half < B.half && B.half < C.half && A.blur <= B.blur && B.blur <= C.blur);
 for (const o of [A, B, C]) assert.ok(o.half > 0 && o.half <= .5 && o.blur >= 0);
 // 3 since round 3 of the pictures: 4 took most of the depth off a 350 m lobe.
 assert.equal(BANK_SOFT_RADIUS, 3);
});

test('soft shade: the cut is monotonic in the cover, none below the band, full above it, half at the middle', () => {
 for (const half of [BANK_SOFT_OPTIONS.A.half, BANK_SOFT_HALF, BANK_SOFT_OPTIONS.C.half]) {
  const [lo, hi] = bankSoftBand(half);
  assert.equal(bankSoftCut(lo, half), 0); assert.equal(bankSoftCut(0, half), 0);
  assert.equal(bankSoftCut(hi, half), 1); assert.equal(bankSoftCut(1, half), 1);
  assert.ok(Math.abs(bankSoftCut(.5, half) - .5) < 1e-12);
  let last = -1;
  for (let k = 0; k <= 1000; k++) { const v = bankSoftCut(k / 1000, half); assert.ok(v >= last, `${half} at ${k / 1000}`); last = v; }
 }
});

test('soft shade: bakeBankShade writes A once and nothing else; bakeSky itself still leaves A at 255', () => {
 const bake = bakeSky('FAIRWAY', DEFAULT_SKY), before = Uint8Array.from(bake.data);
 for (let i = 3; i < before.length; i += 4) assert.equal(before[i], 255);
 assert.equal(bakeBankShade(bake), true);
 for (let i = 0; i < before.length; i++) if (i % 4 !== 3 && bake.data[i] !== before[i]) assert.fail(`texel ${i >> 2} channel ${i % 4} moved`);
 let partial = 0;
 for (let i = 3; i < bake.data.length; i += 4) if (bake.data[i] > 0 && bake.data[i] < 255) partial++;
 assert.ok(partial > 0, 'A is not blurred');
 const after = Uint8Array.from(bake.data);
 assert.equal(bakeBankShade(bake), false);
 assert.ok(same(after, bake.data), 'a second call wrote again');
 // The twin's level 0 is exactly the bytes in A, read at a texel centre.
 const r = rng('soft-a');
 for (let k = 0; k < 300; k++) {
  const i = Math.floor(r() * W), j = Math.floor(r() * W);
  assert.ok(Math.abs(bankSoftCover(bake, (i + .5) / W, (j + .5) / W, 0) - bake.data[(j * W + i) * 4 + 3] / 255) < 1e-12);
 }
 // The same whether A was written or not (the twin is built from R).
 const fresh = bakeSky('FAIRWAY', DEFAULT_SKY);
 for (let k = 0; k < 100; k++) { const u = r(), v = r(); assert.equal(bankSoftCover(fresh, u, v, 1.7), bankSoftCover(bake, u, v, 1.7)); }
});

test('soft shade: the blur keeps the footprint\'s mean, and is full deep inside a bank and nothing far outside one', () => {
 // A cloudy record, so there are bank middles wider than the blur's reach.
 const bake = bakeSky('deep', {cover: .6, size: 1.5}), N = W * W;
 const full = new Uint8Array(N), clear = new Uint8Array(N);
 let hardMean = 0, softMean = 0;
 for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
  const c = bankCut(bake.data[(j * W + i) * 4] / 255);
  full[j * W + i] = c === 1 ? 1 : 0; clear[j * W + i] = c === 0 ? 1 : 0;
  hardMean += c; softMean += bankSoftCover(bake, (i + .5) / W, (j + .5) / W, 0);
 }
 // Three box passes keep the mean (to the byte's rounding).
 assert.ok(Math.abs(hardMean - softMean) / N < 1 / 255, `hard ${hardMean / N}, blurred ${softMean / N}`);
 // The blur reaches 3 x BANK_SOFT_RADIUS texels: a texel with only full
 // footprint that far round is in full shade, one with none is clear.
 const reach = 3 * BANK_SOFT_RADIUS, inFull = windowCounter(full), inClear = windowCounter(clear), whole = (2 * reach + 1) ** 2;
 let deep = 0, far = 0;
 for (let j = 0; j < W; j += 2) for (let i = 0; i < W; i += 2) {
  const at = bankShadeAt(bake, (i + .5) / W / BANK_GROUND, (j + .5) / W / BANK_GROUND, [0, 0], BANK_SOFT_HALF, 0);
  if (inFull(i, j, reach) === whole) { deep++; assert.equal(at, 1, `(${i}, ${j}) deep inside`); }
  if (inClear(i, j, reach) === whole) { far++; assert.equal(at, 0, `(${i}, ${j}) far outside`); }
 }
 assert.ok(deep > 0 && far > 0, `deep ${deep}, far ${far}`);
});

test('soft shade: the levels are the card\'s mips of A, read trilinearly', () => {
 const bake = bakeSky('mips', DEFAULT_SKY);
 bakeBankShade(bake);
 assert.equal(softLevels(bake), 10);
 const A = (i, j) => bake.data[((((j % W) + W) % W) * W + ((i % W) + W) % W) * 4 + 3];
 const r = rng('mips');
 for (let k = 0; k < 100; k++) {
  // Level 1 at its texel centre is the 2 x 2 average of level 0, to the byte.
  const i = Math.floor(r() * W / 2), j = Math.floor(r() * W / 2);
  const want = Math.round((A(2 * i, 2 * j) + A(2 * i + 1, 2 * j) + A(2 * i, 2 * j + 1) + A(2 * i + 1, 2 * j + 1)) / 4) / 255;
  assert.ok(Math.abs(bankSoftCover(bake, (i + .5) / (W / 2), (j + .5) / (W / 2), 1) - want) < 1e-12);
  // A fractional level is the mix of the two about it.
  const u = r(), v = r(), a = bankSoftCover(bake, u, v, 2), b = bankSoftCover(bake, u, v, 3);
  assert.ok(Math.abs(bankSoftCover(bake, u, v, 2.25) - (a + (b - a) * .25)) < 1e-12);
  // Clamped to the levels there are.
  assert.equal(bankSoftCover(bake, u, v, -1), bankSoftCover(bake, u, v, 0));
  assert.equal(bankSoftCover(bake, u, v, 40), bankSoftCover(bake, u, v, 9));
 }
});

test('soft shade: the three options, their edges in metres, the half-way line beside the drawn outline, and how much of a tile is in full shade', () => {
 // The PLACED options' edge, from no shade to full shade across a bank's
 // edge: the area in part shade over the length of the half-way line. Bounds
 // round the widths measured at radius 3 (4 December 2026, round 3: A 45 to
 // 46 m, B 137 to 139, C 229 to 231 on these three landscapes).
 const bounds = {A: [30, 65], B: [110, 170], C: [190, 290]};
 // How far (texels, the square window's half-size) the half-way line may stand
 // from the hard outline: where the hard footprint and the soft shade's half
 // disagree, both covered and clear ground must lie this close (measured: at
 // most 3 texels at level 0, 4 at level 3).
 const near = {A: 4, B: 4, C: 6};
 const lines = [];
 for (const key of ['parkland', 'pacnw', 'dresort']) {
  const bake = bakeSky('FAIRWAY', banksOf(key)), cover = measuredCover(bake), N = W * W;
  const hard = new Uint8Array(N), clear = new Uint8Array(N);
  for (let n = 0; n < N; n++) { const h = bake.data[n * 4] / 255 >= BANK_EDGE; hard[n] = h ? 1 : 0; clear[n] = h ? 0 : 1; }
  const inHard = windowCounter(hard), inClear = windowCounter(clear);
  for (const [name, o] of Object.entries(BANK_SOFT_OPTIONS)) {
   const s = softMap(bake, o.half, o.blur);
   let fullN = 0, partN = 0, mean = 0, cross = 0, off = 0, far = 0;
   for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const n = j * W + i, v = s[n];
    mean += v; if (v === 1) fullN++; else if (v > 0) partN++;
    const up = v >= .5;
    if (up !== (s[j * W + (i + 1) % W] >= .5)) cross++;
    if (up !== (s[((j + 1) % W) * W + i] >= .5)) cross++;
    if (up !== !!hard[n]) {
     off++;
     let d = 1;
     while (d <= 24 && !(inHard(i, j, d) > 0 && inClear(i, j, d) > 0)) d++;
     far = Math.max(far, d);
    }
   }
   // Crossings counted along rows and columns run 4 / pi over a line's length.
   const width = cross ? partN / (cross * Math.PI / 4) * TEXEL : 0;
   lines.push(`${key} ${name} (half ${o.half}, level ${o.blur}): edge ${width.toFixed(0)} m; full shade ${(fullN / N * 100).toFixed(1)}% of the tile, part ${(partN / N * 100).toFixed(1)}%, mean ${(mean / N).toFixed(3)} against cover ${cover.toFixed(3)}; half-way line off the outline on ${(off / N * 100).toFixed(2)}%, at most ${far} texels (${(far * TEXEL).toFixed(0)} m)`);
   if (cover > .05) {
    assert.ok(width >= bounds[name][0] && width <= bounds[name][1], `${key} ${name}: edge ${width} m`);
    assert.ok(far <= near[name], `${key} ${name}: the half-way line ${far} texels from the outline`);
    // The middles still reach the tier's full depth: not a grey average.
    assert.ok(fullN / N > .25 * cover, `${key} ${name}: full shade on ${fullN / N} of the tile, cover ${cover}`);
    assert.ok(Math.abs(mean / N - cover) < .06, `${key} ${name}: mean ${mean / N} against cover ${cover}`);
   }
  }
 }
 console.log('# soft shade:\n# ' + lines.join('\n# '));
});

// STEP 4: the sun's shafts behind a bank (sky-clouds.js sunCover). The cover
// of the drawn sun as the dome shows it from the camera, eased over a patch.
const fadeAt = y => { const t = Math.max(0, Math.min(1, (y - BANK_FADE[0]) / (BANK_FADE[1] - BANK_FADE[0]))); return t * t * (3 - 2 * t); };

test('the sun\'s cover: the centre tap is the dome\'s own lookup toward the sun from the camera', () => {
 const bake = bakeSky('centre', banksOf('parkland')), r = rng('centre'), wind = bankWind(8, 40);
 for (let k = 0; k < 500; k++) {
  const cx = (r() - .5) * 6000, cz = (r() - .5) * 6000, t = r() * 1e5, e = 2 + r() * 86, d = dirAt(e, r() * 360);
  // Unnormalised on purpose: the dome normalises its direction first.
  const big = d.map(x => x * 3.7), off = domeOffset(cx, cz, wind, t), uv = bankUv(cx, cz, skyPlane(d), wind, t);
  const want = bankCut(bankCoverAt(bake, uv[0], uv[1])) * fadeAt(d[1]);
  assert.ok(Math.abs(domeCoverAt(bake, big, off) - want) < 1e-9, `${domeCoverAt(bake, big, off)} against ${want}`);
 }
});

test('the sun\'s cover: 0 in clear sky, 1 deep in a bank, never outside 0..1, faded near the horizon', () => {
 const bake = bakeSky('FAIRWAY', banksOf('parkland')), r = rng('cover'), wind = bankWind(0, 0);
 let zero = 0, one = 0;
 for (let k = 0; k < 3000; k++) {
  const off = [r(), r()], d = dirAt(10 + r() * 70, r() * 360), c = sunCover(bake, d, off);
  assert.ok(c >= 0 && c <= 1, `${c}`);
  if (c === 0) zero++; if (c === 1) one++;
  // In clear sky exactly 0, so the shafts are exactly today's.
  if (c === 0) assert.equal(shaftStrength(c), 1);
 }
 assert.ok(zero > 600 && one > 100, `clear ${zero}, covered ${one} of 3000`);
 // Where the dome has faded every bank, the whole patch included (its top tap
 // under about .57 degrees): no cover, wherever the banks are.
 const reach = SUN_PATCH * 180 / Math.PI;
 for (let k = 0; k < 300; k++) assert.equal(sunCover(bake, dirAt(.5 - reach - r() * 2, r() * 360), [r(), r()]), 0);
 // Part way up the fade, never more than the top of the patch's fade allows.
 for (let k = 0; k < 300; k++) {
  const e = 2 + r() * 2, top = Math.sin((e + SUN_PATCH * 180 / Math.PI) * Math.PI / 180);
  assert.ok(sunCover(bake, dirAt(e, r() * 360), [r(), r()]) <= fadeAt(top) + 1e-12);
 }
 // The strength: full in clear sky, a trace behind a bank.
 assert.equal(shaftStrength(0), 1); assert.ok(Math.abs(shaftStrength(1) - (1 - SHAFT_DEPTH)) < 1e-12);
 assert.equal(SUN_TAPS, 17);
});

test('the sun\'s cover eases as a bank\'s edge drifts across the sun, where one tap snaps', () => {
 // Wind 20 mph, the camera still, the clock in 1/60 s frames for ten minutes,
 // at a low, a middling and a high sun.
 const bake = bakeSky('FAIRWAY', banksOf('parkland')), wind = bankWind(20, 90), out = [];
 for (const e of [8, 12, 30, 60]) {
  const d = dirAt(e, 250);
  let patch = 0, single = 0, crossings = 0, last = null;
  for (let f = 0; f < 36000; f++) {
   const off = domeOffset(0, 0, wind, f / 60), c = sunCover(bake, d, off), one = domeCoverAt(bake, d, off);
   if (last) { patch = Math.max(patch, Math.abs(c - last.c)); single = Math.max(single, Math.abs(one - last.one)); if ((c > .5) !== (last.c > .5)) crossings++; }
   last = {c, one};
  }
  out.push(`${e} degrees: worst frame step ${patch.toFixed(3)} (one tap ${single.toFixed(3)}), ${crossings} crossings`);
  assert.ok(crossings > 0, `no bank crossed a ${e} degree sun in ten minutes`);
  // About one tap's share (1/17) a frame at most, against a third or more for one tap.
  assert.ok(patch < .08, `${e} degrees: the cover stepped ${patch} in a frame`);
  assert.ok(patch * 4 < single, `${e} degrees: patch ${patch}, one tap ${single}`);
 }
 console.log('# ' + out.join('; '));
});
