// The painted cloud banks (src/sky-clouds.js; Fairway 1.0, piece 2, step A2).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
 bakeSky, measuredCover, bankWind, bankLight, sunDirection, DEFAULT_SKY, SKY_SIZE, CLOUD_DAY,
 SKY_BANK_GLSL, SKY_BANK_UNIFORMS, BANK_EDGE,
} from '../src/sky-clouds.js';
import {BIOMES} from '../src/biomes.js';
import {solarState} from '../src/daylight.js';

const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const banksOf = key => BIOMES[key].cloudBanks;

test('the bake is RGBA8 at the stated size, the A3 channel left empty', () => {
 const b = bakeSky('FAIRWAY', DEFAULT_SKY);
 assert.equal(b.width, SKY_SIZE); assert.equal(b.height, SKY_SIZE);
 assert.ok(b.data instanceof Uint8Array);
 assert.equal(b.data.length, SKY_SIZE * SKY_SIZE * 4);
 for (let i = 2; i < b.data.length; i += 4) { if (b.data[i] !== 0 || b.data[i + 1] !== 255) assert.fail(`texel ${i >> 2}: B ${b.data[i]}, A ${b.data[i + 1]}`); }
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
 for (const c of [0, 1]) {
  const seam = step(data, W, H, c, 0);
  let mean = 0, max = 0;
  for (let x = 1; x < W; x++) { const s = step(data, W, H, c, x); mean += s.mean / (W - 1); max = Math.max(max, s.max); }
  if (seam.mean > mean * 2 + 1) out.push(`channel ${c}: mean step across the seam ${seam.mean.toFixed(2)}, inside ${mean.toFixed(2)}`);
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
 return {s, o: bankLight(s, shade, {lit: {}, shade: {}, sun: [0, 0]})};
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

test('the shader has no fractal noise and declares what the dome must supply', () => {
 assert.ok(!/fbm/i.test(SKY_BANK_GLSL + SKY_BANK_UNIFORMS));
 for (const u of ['sampler2D skyBanks', 'float bankScale', 'bankWind', 'bankSun', 'bankLit', 'bankShade']) assert.ok(SKY_BANK_UNIFORMS.includes(u), u);
 // The dome's own uniforms it reads, which addSky declares.
 for (const u of ['afterglow', 'skyTime']) assert.ok(new RegExp(`\\b${u}\\b`).test(SKY_BANK_GLSL), u);
 assert.match(SKY_BANK_GLSL, /vec4 skyBank\(vec3 d\)/);
 // Two texture reads, no more.
 assert.equal((SKY_BANK_GLSL.match(/texture2D\(/g) || []).length, 2);
 // The cut is the same number the cover test measures.
 assert.ok(SKY_BANK_GLSL.includes(String(BANK_EDGE)));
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
 assert.match(body, /vec4 bank=skyBank\(d\);col=mix\(col,bank\.rgb,bank\.a\)/);
 for (const u of ['skyBanks', 'bankScale', 'bankWind', 'bankSun', 'bankLit', 'bankShade']) assert.ok(new RegExp(`\\b${u}:\\{value:`).test(body), `${u} has no uniform value`);
 // The moon still has its noise.
 assert.match(body, /float noise\(vec2 p\)/);
 // The banks come after the stars and the moon in the composite.
 assert.ok(body.indexOf('skyBank(d)') > body.indexOf('moonAmount>.001') && body.indexOf('skyBank(d)') > body.indexOf('starness>.001'));
 // The texture: repeat both ways, linear with mipmaps.
 for (const s of ['RepeatWrapping', 'LinearMipmapLinearFilter', 'generateMipmaps=true', 'magFilter=T.LinearFilter']) assert.ok(body.includes(s), s);
});
