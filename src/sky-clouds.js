// THE PAINTED CLOUD BANKS ON THE SKY DOME (Fairway 1.0, piece 2, step A2).
//
// A small texture baked once at course load replaces the five octaves of
// fractal noise the dome drew its clouds from. The noise read as smears and
// wisps at every cover tried, here and in the Godot trial
// (docs/history/GODOT_EXPERIMENT.md, "Fractal-noise clouds"); round blobs in
// cells were the answer there and are the answer here.
//
// WHAT THE TEXTURE HOLDS. Banks of cells, each cell a core blob with smaller
// puffs round its rim and a few loose bits past it (the broken rim). Nothing
// in it has a direction: the dome is seen from underneath, so the texture's
// "down" points at the horizon on one bearing and at the zenith on the
// opposite one. Every directional look -- the sun side, the shade side, the
// flat-ish shaded base toward the horizon -- is made in the shader from sky
// directions.
//  - R: the shape. The highest of the blobs' bumps, 1 - .5 (d/r)^2, so a blob's
//    outline is exactly where R crosses BANK_EDGE (.5). The shader cuts it
//    there with a narrow smoothstep, so the rim is crisp at any magnification:
//    a baked hard mask would go soft overhead, where a texel covers many pixels.
//  - G: thickness, the blobs' bumps summed and saturated. Thick where cells
//    pile up, thin at the rim. The shader reads it once more, a step toward the
//    light, to find what is shaded.
//  - B: the high streaks (step A3; THE HIGH STREAKS below).
//  - A: 255 from bakeSky (unused by the dome). On High and Ultra the renderer
//    overwrites it with the ground's soft shade, the hard cut of R blurred
//    (bakeBankShade, THE SOFT SHADE below): no second texture, no new sampler.
//
// TILING. Every blob is painted modulo the texture's size, so the texture
// repeats seamlessly in both axes: the sky plane is unbounded and the wind can
// blow from any bearing.
//
// SIZE: 512 x 512, PLACED. The plan placed 1024 x 256. With square texels on
// the sky plane, its short side spans a quarter of its long one, so the banks
// would repeat four times as often across it -- inside a single view, since
// the plane is a disc round the camera, not a strip. 512 x 512 is the same
// number of texels and the same bytes.
//
// PURE: no DOM, no three. Node tests: tests/sky-clouds.test.mjs.
import {rng} from './course-plan.js';

export const SKY_SIZE = 512;
// The dome's sky plane is `d.xz / max(d.y + SKY_LIFT, .09)`, the form the
// fractal noise used. Its offset was .14, which squashed a cell near the
// horizon about twelve times flatter than overhead: in the preview the banks
// went to thin flat streaks below fifteen degrees, the smear again. At .3
// (PLACED, preview round 3) the squash is about six times and the banks keep
// a heaped, cumulus read down to the horizon; they still stack toward it.
// The plane then runs from 0 at the zenith to about 2.1 at ten degrees up and
// 3.3 on the horizon.
export const SKY_LIFT = .3;
// How many plane units one tile spans (PLACED). Six puts the whole of any one
// view's sky inside a tile (the horizon is 3.3 away each way), so a repeat
// never shows in one picture, with 85 texels to a plane unit.
export const SKY_TILE = 6;
// R at a blob's outline. One number for the shader's cut and the cover test.
export const BANK_EDGE = .5;
// The shade's cut: a pixel is in shade where the blend below, read a step
// toward the light, is over this (PLACED, preview round 3).
export const BANK_SHADE = .6;
// How far toward the light (plane units) the shade is looked up: about one
// and a half cells, the depth of the lit crown (PLACED).
export const BANK_REACH = .2;
// The shade is read from a blend of the two channels: the shape (each puff its
// own lit crown) and the thickness (a bank's heavy middle). 0 is thickness
// alone, 1 the puffs alone (PLACED).
export const BANK_PUFF = .5;
// How fast the thickness saturates as blobs pile up.
export const THICK_GAIN = .6;
// How far the shade side goes to the landscape's shade colour, and the banks'
// opacity (PLACED).
export const BANK_SHADE_MIX = .78;
export const BANK_OPACITY = .97;
// The banks fade into the haze between these heights of the view direction
// (sines of elevation, about half a degree to four and a half; PLACED). The
// noise used .02 to .15, which left a bare band about eight degrees deep.
export const BANK_FADE = [.01, .08];
// A cell's radius in plane units at size 1 (PLACED, preview round 3): a
// middling cell is about nineteen degrees across overhead, and at ten degrees
// up about seven wide and three tall.
export const CELL_PLANE = .13;
const CELL = CELL_PLANE * SKY_SIZE / SKY_TILE;

// Cloud cover per landscape lives in each landscape's record, `cloudBanks:
// {cover, size}` (biomes.js; DEFAULTS and every LAND entry). This is the
// fallback when a record is missing or partial, the same as DEFAULTS.
export const DEFAULT_SKY = {cover: .3, size: 1, streaks: .3};

// THE HIGH STREAKS (step A3, 3 December 2026): thin cirrus as tapered brush
// strokes in channel B -- a few long sweeps along one high-wind axis, each
// with a wisp or two off its tail. Drawn from their OWN seeded stream
// (seed + ':streaks'), after the banks, so the banks' R and G are byte for
// byte what A2 baked (tests/sky-clouds.test.mjs pins them). The same soft
// field as the banks, 1 - .5 (d/w)^2 stamped along the stroke and kept as the
// highest, cut at .5 in the shader with fwidth.
// `streaks` (0-1) sets how many: STREAK_SWEEPS x streaks sweeps, rounded.
// Sizes in texels at SKY_SIZE (one texel is 6/512 of a plane unit). All
// PLACED, by eye in the game. Round 1 (10 sweeps, 1.4-3.2 texels wide, 0-2
// wisps) drew hairlines hardly seen from a tee; round 2 (16 sweeps, 3-6.5
// wide, 2-5 wisps) read, but straight, like vapour trails; round 3 bows them
// more (.36 of their length, was .22) and shortens them (110-300, was
// 130-360).
export const STREAK_SWEEPS = 16, STREAK_EDGE = .5;
// Round 4: overhead, where a texel is about .87 degrees, a 6.5-texel radius
// drew broad pale ribbons, and a wisp leaving at up to .48 rad read as a
// split vapour trail. Now 2 to 4 texels (never under 2: round 1's
// hairlines), wisps that trail off the end along the sweep's own heading
// (round 5; round 4 used its start heading, and a bowed tail still split
// from them), and the shader fades the streaks out toward the zenith
// (STREAK_FADE).
const STREAK_LENGTH = [110, 300], STREAK_WIDTH = [2, 4], STREAK_MIN = 2, STREAK_BEND = .36;
// The streaks fade from full strength below the first sine of elevation to
// nothing above the second (20 and 45 degrees; PLACED). Round 4's 35 to 60
// left broad pale ribbons 30 degrees up; round 6's 12 to 30 took away the
// evening sweeps. At 20 to 45 an end-on stroke 30 degrees up hung under a
// bank like two drips at full opacity (round 5); the day factor
// (STREAK_DAY, round 7) is what makes it a faint trace at noon.
export const STREAK_FADE = [.34, .71];

// The bake. Deterministic for a seed; `record` is {cover, size, streaks},
// missing fields taken from DEFAULT_SKY. Returns RGBA8.
export function bakeSky(seed, record = DEFAULT_SKY, size = SKY_SIZE) {
 record = record || DEFAULT_SKY;
 const W = size, H = size, N = W * H, r = rng(String(seed) + ':sky');
 const top = new Float32Array(N), sum = new Float32Array(N);
 const goal = Math.max(0, Math.min(.9, record.cover ?? DEFAULT_SKY.cover)) * N;
 const cell = CELL * (record.size ?? 1) * size / SKY_SIZE;
 let covered = 0;
 // One blob: the bump 1 - .5 (d/r)^2 out to where it reaches 0 (d = r sqrt 2),
 // kept as the highest at each texel; the thickness 1 - (d/r)^2 inside the
 // outline, summed.
 const blob = (cx, cy, rad) => {
  // Never under two texels: a smaller one draws as a blocky diamond overhead
  // and is gone in the first mip.
  rad = Math.max(2, rad);
  const reach = rad * Math.SQRT2, inv = 1 / (rad * rad);
  const x0 = Math.floor(cx - reach), x1 = Math.ceil(cx + reach), y0 = Math.floor(cy - reach), y1 = Math.ceil(cy + reach);
  for (let y = y0; y <= y1; y++) {
   const row = ((y % H) + H) % H * W, dy = y - cy;
   for (let x = x0; x <= x1; x++) {
    const dx = x - cx, d2 = (dx * dx + dy * dy) * inv;
    if (d2 >= 2) continue;
    const i = row + ((x % W) + W) % W, v = 1 - .5 * d2;
    if (v > top[i]) { if (top[i] < BANK_EDGE && v >= BANK_EDGE) covered++; top[i] = v; }
    if (d2 < 1) sum[i] += 1 - d2;
   }
  }
 };
 // One cell: a core, puffs round its rim, and now and then a loose bit just
 // past it -- the broken rim.
 const puff = (cx, cy, rc) => {
  blob(cx, cy, rc);
  const n = 4 + Math.floor(r() * 4), turn = r() * Math.PI * 2;
  for (let k = 0; k < n; k++) {
   const a = turn + (k + r() * .6) / n * Math.PI * 2, at = rc * (.55 + .3 * r());
   blob(cx + Math.cos(a) * at, cy + Math.sin(a) * at, rc * (.34 + .26 * r()));
  }
  const loose = Math.floor(r() * 3);
  for (let k = 0; k < loose; k++) {
   const a = r() * Math.PI * 2, at = rc * (1.12 + .25 * r());
   blob(cx + Math.cos(a) * at, cy + Math.sin(a) * at, rc * (.12 + .1 * r()));
  }
 };
 // Banks lie roughly along one axis (cloud streets), each a short chain of
 // cells, biggest in the middle. The axis is the seed's, not yet the wind's:
 // real streets run with the wind, which a later pass could feed in.
 const axis = r() * Math.PI;
 for (let guard = 0; covered < goal && guard < 4000; guard++) {
  const n = 2 + Math.floor(r() * 5), dir = axis + (r() - .5) * .7, ux = Math.cos(dir), uy = Math.sin(dir);
  let x = r() * W, y = r() * H;
  for (let i = 0; i < n && covered < goal; i++) {
   const hump = .7 + .55 * Math.sin(Math.PI * (i + .5) / n), rc = cell * hump * (.75 + .5 * r());
   const side = (r() - .5) * .5 * rc;
   puff(x - uy * side, y + ux * side, rc);
   const step = rc * (1.1 + .4 * r());
   x += ux * step; y += uy * step;
  }
 }
 // The streaks, from their own stream (above).
 const streak = new Float32Array(N), rs = rng(String(seed) + ':streaks'), k = size / SKY_SIZE;
 const stamp = (cx, cy, rad) => {
  rad = Math.max(STREAK_MIN * k, rad);
  const reach = rad * Math.SQRT2, inv = 1 / (rad * rad);
  const x0 = Math.floor(cx - reach), x1 = Math.ceil(cx + reach), y0 = Math.floor(cy - reach), y1 = Math.ceil(cy + reach);
  for (let y = y0; y <= y1; y++) {
   const row = ((y % H) + H) % H * W, dy = y - cy;
   for (let x = x0; x <= x1; x++) {
    const dx = x - cx, d2 = (dx * dx + dy * dy) * inv;
    if (d2 >= 2) continue;
    const i = row + ((x % W) + W) % W, v = 1 - .5 * d2;
    if (v > streak[i]) streak[i] = v;
   }
  }
 };
 // One stroke: from (x, y) along `dir` for `len` texels, bowed sideways by
 // `bend` of its length, its width swelling from the ends to `wide` in the
 // middle (sin^.6, so the ends taper to points, not blobs).
 const stroke = (x, y, dir, len, wide, bend) => {
  const ux = Math.cos(dir), uy = Math.sin(dir);
  for (let s = 0; s <= len;) {
   const t = s / len, w = wide * Math.sin(Math.PI * t) ** .6, off = bend * len * Math.sin(Math.PI * t);
   stamp(x + ux * s - uy * off, y + uy * s + ux * off, w);
   s += Math.max(.6 * k, w * .5);
  }
 };
 const sweeps = Math.round(Math.max(0, Math.min(1, record.streaks ?? DEFAULT_SKY.streaks)) * STREAK_SWEEPS), high = rs() * Math.PI;
 for (let j = 0; j < sweeps; j++) {
  const dir = high + (rs() - .5) * .35, len = (STREAK_LENGTH[0] + (STREAK_LENGTH[1] - STREAK_LENGTH[0]) * rs()) * k;
  const wide = (STREAK_WIDTH[0] + (STREAK_WIDTH[1] - STREAK_WIDTH[0]) * rs()) * k, bend = (rs() - .5) * 2 * STREAK_BEND;
  const x = rs() * W, y = rs() * H;
  stroke(x, y, dir, len, wide, bend);
  // Wisps trailing off the tail end: nearly parallel to the sweep (round 4;
  // at up to .48 rad away they read as a split trail), shorter, thinner.
  const wisps = 1 + Math.floor(rs() * 2);
  for (let q = 0; q < wisps; q++) {
   // Leaving along the sweep's own heading at that point (its bow turns it:
   // round 4's wisps kept the sweep's start heading and so split away from
   // the bowed tail), bowed the same way, a hair to one side.
   const t = .72 + .2 * rs(), at = len * t, ux = Math.cos(dir), uy = Math.sin(dir), off = bend * len * Math.sin(Math.PI * t);
   const heading = dir + Math.atan(bend * Math.PI * Math.cos(Math.PI * t)) + (rs() < .5 ? -1 : 1) * (.02 + .03 * rs());
   stroke(x + ux * at - uy * off, y + uy * at + ux * off, heading, len * (.2 + .2 * rs()), wide * (.55 + .2 * rs()), bend * (.3 + .3 * rs()));
  }
 }
 const data = new Uint8Array(N * 4);
 for (let i = 0; i < N; i++) {
  data[i * 4] = Math.round(Math.min(1, top[i]) * 255);
  data[i * 4 + 1] = Math.round((1 - Math.exp(-THICK_GAIN * sum[i])) * 255);
  data[i * 4 + 2] = Math.round(Math.min(1, streak[i]) * 255);
  data[i * 4 + 3] = 255;
 }
 // The sweeps' common axis (every sweep is within .175 rad of it), as a unit
 // vector on the sky plane: texture x is the plane's x, texture y its z. The
 // shader fades the streaks where the view looks along it (round 8).
 return {width: W, height: H, data, streakAxis: [Math.cos(high), Math.sin(high)]};
}

// The share of the texture under a streak as the shader cuts it.
export function measuredStreaks(bake) {
 const {data} = bake, edge = STREAK_EDGE * 255;
 let n = 0;
 for (let i = 2; i < data.length; i += 4) if (data[i] >= edge) n++;
 return n / (data.length / 4);
}

// The share of the texture under cloud as the shader cuts it.
export function measuredCover(bake) {
 const {data} = bake, edge = BANK_EDGE * 255;
 let n = 0;
 for (let i = 0; i < data.length; i += 4) if (data[i] >= edge) n++;
 return n / (data.length / 4);
}

// The drift, in texture units a second, for the course's wind: the same
// bearing and speed rule the 3D clouds had (removed 4 December 2026): 9 +
// 1.6 x wind m/s, toward `windDirection`, on a plane PLACED at 2 km per unit. Negated
// because the lookup moves against the clouds. Set once per course.
export const PLANE_METRES = 2000;
export function bankWind(wind = 0, windDirection = 0) {
 const a = windDirection * Math.PI / 180, speed = (9 + 1.6 * wind) / PLANE_METRES / SKY_TILE;
 return [-Math.sin(a) * speed, -Math.cos(a) * speed];
}

// THE BANKS' OWN LIGHT, from the clock (renderer.js updateDaylight, every
// frame; uniform writes only). Plain numbers in and out, so it is tested in
// Node: `solar` is daylight.js solarState's result (its colours are read as
// {r, g, b}, linear), `shadeBase` the landscape's light.shade as linear
// {r, g, b}, and `out` holds `lit` and `shade` ({r, g, b}, e.g. three Colors)
// and `sun` (a 2-array: the light's place on the sky plane).
//
// - LIT: the day's near-white pulled toward the key light's colour, creamed
//   (below), by LIT_KEY x warmth: nothing at noon (warmth 0), cream-gold on
//   the sun side at golden hour; then the air's tint, lightly by day and fully
//   by night. After sunset the key is the moon, so the low sun's own colour
//   (daylight.js SUN_LOW, #ff7a42, which keyTint reaches on the horizon) stands
//   in and fades out with nightness: no jump at the swap.
// - SHADE: the landscape's shade colour, taking the tint only by SHADE_TINT of
//   it by day, so the underside stays cool against the gold side, and fully by
//   night, so it goes dark with the sky.
// - SUN: the SUN's own direction even after it sets (solarState's `phase` and
//   `elevation`, on daylight.js's arc, directionAt), eased to the moon's (the
//   same arc half a turn on) as nightness rises. The dome's `sun`
//   uniform swaps to the moon in one frame at sunset; lit by it the banks'
//   lit side jumped across the sky (preview r6).
export const CLOUD_DAY = {r: .97, g: .975, b: .96};
// PLACED, game round 3 (3 December 2026). Round 2 had the lit side take the
// air's tint at .92 and the key's colour as it is: in the game at golden hour
// both sides went the same peach-pink, the lit one only a little lighter. Now
// the key's colour is taken 70% of the way to a cream-gold (KEY_CREAM to
// CREAM, #ffe9a8), the lit side takes the air's tint only by LIT_TINT by day
// (all of .92 by night, so it still goes dark), and the shade side by
// SHADE_TINT, so it stays lavender under the gold.
// Round 3 in the game: at night the lit side, at .92 of the night tint as the
// noise clouds had it, stood pale grey on the dark sky (LIT_NIGHT .96 now);
// at golden hour the lavender shade sat at the sky's own brightness, so it is
// dimmed by SHADE_DIM x warmth (nothing at noon).
export const LIT_KEY = .6, LIT_TINT = .3, LIT_NIGHT = .96, SHADE_TINT = .3, SHADE_DIM = .22, KEY_CREAM = .7;
const toLinear = c => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
const hex = h => ({r: toLinear((h >> 16 & 255) / 255), g: toLinear((h >> 8 & 255) / 255), b: toLinear((h & 255) / 255)});
const SUN_LOW = hex(0xff7a42), CREAM = hex(0xffe9a8);
const lerp = (out, a, b, t) => { out.r = a.r + (b.r - a.r) * t; out.g = a.g + (b.g - a.g) * t; out.b = a.b + (b.b - a.b) * t; return out; };
// daylight.js directionAt, on plain numbers: the sun at `phase`, the moon at
// `phase + PI` (solarState's `moonElevation` is the moon's).
const directionAt = (phase, elevation) => {
 const az = (90 + phase / Math.PI * 180) * Math.PI / 180, el = elevation * Math.PI / 180;
 return [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
};
export const sunDirection = solar => directionAt(solar.phase, solar.elevation);
export const moonDirection = solar => directionAt(solar.phase + Math.PI, solar.moonElevation);
export function bankLight(solar, shadeBase, out) {
 const t = solar.tintAmount, night = solar.nightness ?? 0;
 const gold = lerp({}, solar.sunUp ? solar.keyTint : SUN_LOW, CREAM, KEY_CREAM);
 lerp(out.lit, CLOUD_DAY, gold, LIT_KEY * (solar.warmth ?? 0) * (1 - night));
 lerp(out.lit, out.lit, solar.tint, t * (LIT_TINT + (LIT_NIGHT - LIT_TINT) * night));
 lerp(out.shade, shadeBase, solar.tint, t * (SHADE_TINT + (1 - SHADE_TINT) * night));
 const dim = 1 - SHADE_DIM * (solar.warmth ?? 0) * (1 - night);
 out.shade.r *= dim; out.shade.g *= dim; out.shade.b *= dim;
 // Eased by nightness alone, never by `sunUp`: the moon's own direction, not
 // `solar.direction`, which is the sun's until the swap and the moon's after.
 // Sun and moon stand on opposite horizons at the swap, so a straight blend
 // of the two is near zero half way and its direction flips in a moment
 // (traced: across the sky in three game minutes). The added sin(PI w) lift
 // carries the light up over the zenith instead, spread across the whole of
 // nightness's ramp (about twenty game minutes).
 const s = sunDirection(solar), m = moonDirection(solar), w = night, up = Math.sin(Math.PI * w);
 let x = s[0] + (m[0] - s[0]) * w, y = s[1] + (m[1] - s[1]) * w + up, z = s[2] + (m[2] - s[2]) * w;
 const n = Math.hypot(x, y, z) || 1; x /= n; y /= n; z /= n;
 const lift = Math.max(y + SKY_LIFT, .09);
 out.sun[0] = x / lift; out.sun[1] = z / lift;
 // THE STREAKS' LIGHT (A3): white by day; toward a gold-pink by the whole of
 // warmth (the banks' lit side takes only LIT_KEY of it), so they colour
 // before the banks do; the air's tint as the lit side takes it; opacity
 // falling to a tenth by night.
 if (out.streak) {
  lerp(out.streak, CLOUD_DAY, STREAK_WARM, Math.min(1, (solar.warmth ?? 0) * STREAK_WARMTH) * (1 - night));
  lerp(out.streak, out.streak, solar.tint, t * (LIT_TINT + (LIT_NIGHT - LIT_TINT) * night));
  // Faint by day, full at a low sun (round 6): the streaks are an evening
  // thing; at noon they are STREAK_DAY of their evening strength.
  out.streak.a = STREAK_OPACITY * (STREAK_DAY + (1 - STREAK_DAY) * (solar.warmth ?? 0)) * (1 - STREAK_NIGHT * night);
 }
 // THE SUN'S WIDE GLOW (A3): centred on the SUN's own direction (`s`, which
 // goes on below the horizon after sunset and never jumps), the key's colour
 // (the low sun's after the swap, as the lit side), barely there at noon and
 // strongest at a low sun, faded out by nightness -- so it is gone before
 // the dome's `sun` would have carried it to the moon.
 if (out.glow) {
  const key = solar.sunUp ? solar.keyTint : SUN_LOW, k = (GLOW_NOON + (GLOW_LOW - GLOW_NOON) * (solar.warmth ?? 0)) * (1 - night);
  out.glow.r = key.r * k; out.glow.g = key.g * k; out.glow.b = key.b * k;
  out.glowSun[0] = s[0]; out.glowSun[1] = s[1]; out.glowSun[2] = s[2];
 }
 return out;
}
// PLACED, A3 rounds 1-2 (opacity .45 in round 1, .5 since). STREAK_WARM
// #ffc4a2. GLOW_* is the wide halo's strength at noon and at a low sun.
export const STREAK_OPACITY = .5, STREAK_DAY = .3, STREAK_WARMTH = 1, STREAK_NIGHT = .9, GLOW_NOON = .04, GLOW_LOW = .42, GLOW_POWER = 8;
const STREAK_WARM = hex(0xffc4a2);

const f = x => (Number.isInteger(x) ? x.toFixed(1) : String(x));

// The dome's uniforms for the banks. `skyBanks` is the bake (RGBA8, repeat both
// ways, linear with mipmaps); `bankScale` is 1 / SKY_TILE; `bankOffset` from
// bankShadeFrame() (domeOffset: the camera's ground position and the drift,
// wrapped), every frame, since bank shadows step 2 (it replaced `bankWind`,
// which the shader multiplied by `skyTime`); `bankLit`, `bankShade` and
// `bankSun` (the light's place on the sky plane) from bankLight(), every frame.
// A3 adds `bankStreak` (the streaks' colour and opacity) and the wide glow's
// `glowSun` (the sun's own direction) and `glowTint` (its colour times its
// strength), from bankLight() too.
// Round 8 adds `streakAxis`, the bake's `streakAxis` (set once per course).
export const SKY_BANK_UNIFORMS = 'uniform sampler2D skyBanks;uniform float bankScale;uniform vec2 bankOffset,bankSun,streakAxis;uniform vec3 bankLit,bankShade,glowSun,glowTint;uniform vec4 bankStreak;';
// THE STREAKS ONLY ACROSS THE VIEW (round 8, PLACED). A sweep running toward
// the viewer on the sky plane projects as a vertical bar (rounds 5 to 7: two
// pale strips hanging under a bank at noon, a pale bar beside the good arc
// at golden hour); fades and opacity cannot cure that, it is geometry. All
// sweeps share one axis, so the streak's alpha is weighted by how far the
// view's bearing on the plane is from it: none looking along it either
// way, full looking across it.
export const STREAK_ACROSS = [.3, .7];

// The banks' colour and opacity for a sky direction. Reads the dome's own
// `afterglow` (no clock: the drift is in `bankOffset`). Two texture reads, always
// (no branch: a read or a derivative inside a branch the pixels of a quad can
// disagree on is undefined), and about 65 scalar arithmetic operations,
// against about 330 for the noise's five octaves (four hashes, a smoothing and
// three mixes each). Counted from the text, not measured on a card.
//  1. The shape at the pixel, cut crisply at BANK_EDGE (fwidth keeps it one
//     pixel wide whatever the magnification).
//  2. The thickness a step toward the sun's place on the same plane. Thick
//     there: something stands between this pixel and the light, so it is in
//     shade. Near the horizon the sun's place is up the screen, so the lower
//     part of each bank is shaded and its round top lit; overhead at noon the
//     step shrinks to nothing and the thick middles are the grey bellies with
//     lit rims; at a low sun the side toward it is lit.
//  A3: the first read's B channel is the high streaks, cut at STREAK_EDGE
//  the same way and handed back through `streak` (colour, opacity) for the
//  dome to lay down BEFORE the banks -- no third read, about 8 operations
//  more. `skyGlow` is the sun's wide halo, pow(dot, GLOW_POWER) times
//  `glowTint`, added under the banks: about 5 operations.
//  The shade side goes toward the landscape's shade colour and, as the sun
//  sets, toward a dusky pink underside (round 3: a warm cream one left the
//  two sides the same colour at sunset), scaled by the light so it fades at
//  night.
export const SKY_BANK_GLSL = `
vec3 skyGlow(vec3 d){
 return glowTint*pow(max(dot(d,glowSun),0.),${f(GLOW_POWER)});
}
vec4 skyBank(vec3 d,out vec4 streak){
 vec2 q=d.xz/max(d.y+${f(SKY_LIFT)},.09);
 vec2 uv=q*bankScale+bankOffset;
 vec4 here=texture2D(skyBanks,uv);
 float shape=here.r;
 float sw=fwidth(shape)*.75+.004;
 float fade=smoothstep(${f(BANK_FADE[0])},${f(BANK_FADE[1])},d.y);
 float cover=smoothstep(${f(BANK_EDGE)}-sw,${f(BANK_EDGE)}+sw,shape)*fade;
 float hw=fwidth(here.b)*.75+.004;
 float across=1.-abs(dot(normalize(q+vec2(.0001)),streakAxis));
 streak=vec4(bankStreak.rgb,smoothstep(${f(STREAK_EDGE)}-hw,${f(STREAK_EDGE)}+hw,here.b)*fade*(1.-smoothstep(${f(STREAK_FADE[0])},${f(STREAK_FADE[1])},d.y))*smoothstep(${f(STREAK_ACROSS[0])},${f(STREAK_ACROSS[1])},across)*bankStreak.a);
 vec2 toSun=bankSun-q;
 vec2 reach=toSun*(${f(BANK_REACH)}/max(length(toSun),1.));
 vec2 lit=texture2D(skyBanks,uv+reach*bankScale).rg;
 float thick=mix(lit.g,lit.r,${f(BANK_PUFF)});
 float tw=fwidth(thick)*.75+.004;
 float shade=smoothstep(${f(BANK_SHADE)}-tw,${f(BANK_SHADE)}+tw,thick);
 vec3 under=mix(bankShade,vec3(.78,.44,.5)*max(max(bankLit.r,bankLit.g),bankLit.b),afterglow*.6);
 return vec4(mix(bankLit,under,shade*${f(BANK_SHADE_MIX)}),cover*${f(BANK_OPACITY)});
}`;

// SHADOWS FROM THE BANKS: THE ARITHMETIC (piece 2, bank shadows step 1,
// 3 December 2026). The contract the dome (step 2: `bankOffset`, every tier)
// and the ground's shade (step 3: BANK_GROUND_GLSL, cloud-shadows.js, High and
// Ultra; since step 5, 4 December 2026, the game's only cloud shadow, the 3D
// clouds removed; since step 6 the same day soft, THE SOFT SHADE below) match,
// pinned in tests/sky-clouds.test.mjs; renderer.js `updateBankShade` writes
// both from bankShadeFrame each frame. RESEARCH.md, *Shadows from the painted
// banks*, steps 1 to 5, and *the soft shade*.
//
// THE IDEA. The banks are pinned to the course instead of the camera: the
// dome's lookup gains the camera's ground position, and a ground point P reads
// the same texture at the same uv the dome shows, standing at P, in the
// direction of the light. One expression gives both (bankUv):
//
//   uv = (x, z) / (PLANE_METRES x SKY_TILE) + q / SKY_TILE + bankWind x t
//
// with (x, z) the ground position in metres (the camera's for the dome, the
// point's for the ground), q the sky plane of a direction (skyPlane: the
// dome's own `d.xz / max(d.y + SKY_LIFT, .09)`; the view direction for the
// dome, the light's for the ground) and t the dome's clock (skyTime, the
// renderer's `elapsed`, seconds). So "P is in shade exactly when the dome,
// seen from P, shows a bank over the light" holds by construction (since
// the soft shade, of the shade's half-way line on a straight edge: the shade
// itself is the bank's footprint blurred, its small lobes rounded off).
//
// THE SCALE. One plane unit is PLANE_METRES (2000 m), so one tile is 12 km
// and one texel 23.4 m, on every landscape: a record's `size` only sets how
// many texels a cell spans in the bake, never the uv scale.
//
// SPLIT FOR THE CARD. Everything but the per-pixel term is folded on the
// processor into one wrapped vec2, in [0, 1), so a float32 uniform keeps its
// precision after hours of play and far from the origin:
//  - the dome:   uv = q * bankScale + bankOffset, bankOffset = domeOffset(camera);
//                one vec2 multiply fewer than the `q*bankScale+bankWind*skyTime`
//                it replaced in step 2 (counted from the text, not measured).
//  - the ground: uv = P.xz * BANK_GROUND + bankShift, bankShift = groundShift(light).
// HEIGHT IS IGNORED (the camera's and the ground's): PLAN, section 3.

// Texture units a metre on the ground: 1 / 12 000.
export const BANK_GROUND = 1 / (PLANE_METRES * SKY_TILE);
// The hard cut: R from BANK_EDGE - this to BANK_EDGE + this, a constant band
// in R so no fwidth is needed. R falls 1 / r a texel at a blob's outline (r its
// radius in texels), so the band is about 1 m wide on the smallest puffs (2
// texels), about 6 m on a middling cell (11 texels) and about 12 m on the
// largest (21 texels on the Pacific Northwest). PLACED. From step 3 to 4
// December 2026 the ground's shade was this cut, crisp; since the soft shade
// (below) it is the sun's cover's band (domeCoverAt, sunCover: the shafts are
// unchanged) and the outline the soft shade is blurred from, no longer what
// the ground draws.
export const BANK_GROUND_EDGE = .012;

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Wrapped to [0, 1), and still below 1 once rounded to float32 (Math.fround of
// .99999999 is 1; a tiny negative less its floor is exactly 1 in float64).
const wrap01 = v => { const r = v - Math.floor(v); return Math.fround(r) < 1 ? r : 0; };
const vx = d => d.x ?? d[0], vy = d => d.y ?? d[1], vz = d => d.z ?? d[2];

// The sky plane of a direction ({x, y, z} or [x, y, z]), as the dome's GLSL.
export function skyPlane(d, out = [0, 0]) {
 const lift = Math.max(vy(d) + SKY_LIFT, .09);
 out[0] = vx(d) / lift; out[1] = vz(d) / lift;
 return out;
}

// THE ONE EXPRESSION, wrapped: ground position (x, z) in metres, sky plane q,
// the drift `wind` (bankWind()) and the clock t in seconds.
export function bankUv(x, z, q, wind, t, out = [0, 0]) {
 out[0] = wrap01(x * BANK_GROUND + q[0] / SKY_TILE + wind[0] * t);
 out[1] = wrap01(z * BANK_GROUND + q[1] / SKY_TILE + wind[1] * t);
 return out;
}

// The dome's one uniform (step 2: `bankOffset`, in place of bankWind*skyTime):
// the camera's ground position and the drift, wrapped. bankUv with q = 0.
export function domeOffset(cx, cz, wind, t, out = [0, 0]) { return bankUv(cx, cz, [0, 0], wind, t, out); }

// The ground's one uniform (step 3: `bankShift`): the light's place on the sky
// plane and the drift, wrapped. bankUv at the origin with q = the light's.
export function groundShift(light, wind, t, out = [0, 0]) { return bankUv(0, 0, skyPlane(light), wind, t, out); }

// The shape channel R at a texture uv, 0..1, filtered as the card filters the
// base level: texel centres at (i + .5) / W, repeat both ways, bilinear, no
// flip (row 0 is v = 0, texture y is the plane's z). LOD 0 only: the card's
// mipmaps soften far ground, which this twin does not model.
export function bankCoverAt(bake, u, v) {
 const {width: W, height: H, data} = bake;
 const x = u * W - .5, y = v * H - .5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
 const i0 = ((x0 % W) + W) % W, i1 = (i0 + 1) % W, j0 = ((y0 % H) + H) % H, j1 = (j0 + 1) % H;
 const a = data[(j0 * W + i0) * 4], b = data[(j0 * W + i1) * 4], c = data[(j1 * W + i0) * 4], e = data[(j1 * W + i1) * 4];
 return ((a + (b - a) * fx) * (1 - fy) + (c + (e - c) * fx) * fy) / 255;
}

// The hard cut, 0 clear to 1 under a bank: smoothstep(.5 - edge, .5 + edge, R).
// The sun's cover reads it (domeCoverAt); the soft shade is blurred from it.
export const bankCut = (r, edge = BANK_GROUND_EDGE) => smooth(BANK_EDGE - edge, BANK_EDGE + edge, r);

// THE SOFT SHADE (bank shadows step 6, 4 December 2026). The owner, of the
// crisp cut steps 3 to 5 drew on the ground: "these shadows on the ground
// don't really look like the shape of the cloud ... it should be roughly the
// same shape with smoothing and very soft edges."
//
// WHAT THE BAKE GIVES. R is a smooth field only near an outline: the highest
// of the blobs' bumps, rising to 1 at a blob's centre and falling to 0 about
// .41 of a radius outside it (a texel or two past a small puff, four or five
// past a middling cell), and lopsided about .5. A wide band cut straight from R
// would move the outline (inward on small puffs, outward where cells overlap)
// and could not go wider than R's own short slope; R's mips are box averages
// of that lopsided field, and blocky read bilinearly at the levels that would
// blur enough. So the soft shade is made from the hard cut itself, blurred:
//
//  - A (free: 255, unused) is overwritten with the hard cut bankCut(R), blurred
//    by three box passes each way of BANK_SOFT_RADIUS (3) texels, wrapping (the
//    texture repeats): close to a Gaussian of sigma sqrt(((2r + 1)^2 - 1) / 4)
//    texels. Done once per course, on High and Ultra only (bakeBankShade,
//    called where the renderer builds the cloud shade; a few milliseconds of
//    plain loops, not measured), so Phone, Low and Medium bake nothing more.
//    The card's own mips of A then come with the texture's upload.
//  - The ground reads A once, at an explicit mip level (`textureLod`, level
//    `bankBlur`: more smoothing for free, the card's mips), and cuts it with a
//    WIDE smoothstep about .5 (`bankSoft`, lo and hi). A blurred cover of .5 is
//    the outline itself on a straight edge, so the shade's half-way line stays
//    on the drawn bank; small lobes and loose bits round off, which is what
//    the owner asked for. Where A reaches hi the shade is full: the tier's
//    `cloudDepth` under a bank's middle, as before.
//
// THE TWO NUMBERS, PLACED (4 December 2026, before the owner's pick from
// pictures): the band's half-width BANK_SOFT_HALF and the blur level
// BANK_SOFT_BLUR. Both are uniforms on the ground (cloud-shadows.js `bankSoft`,
// `bankBlur`), set from these at build and never written per frame, so a
// capture can show the three options below from one build. Edge widths, the
// ground from no shade to full shade across a straight edge, worked out from
// the blur's sigma (sigma x (z(.5 + half) - z(.5 - half)), z the normal
// quantile, one texel 23.4 m; the card's mips taken as adding a sigma of
// 2^(level - 1) texels), and as measured on three landscapes' bakes
// (tests/sky-clouds.test.mjs, the area in part shade over the half-way line's
// length):
//  - A, soft:    half .10 at level 0: about 46 m worked out, 45 m measured.
//  - B, softer:  half .28 at level 0: about 125 m worked out, 138 m measured.
//                THE DEFAULT, pending the owner's pick.
//  - C, softest: half .30 at level 3: about 210 m worked out, 230 m measured,
//                a broad gentle dimming.
// THE RADIUS, round 3 of the pictures (4 December 2026): 4 texels (sigma
// 4.47, 105 m) took most of the depth off a 350 m lobe of a Desert Resort
// bank, clearly drawn in the sky (a disc of radius R texels reaches
// 1 - exp(-R^2 / 2 sigma^2) of full cover at its middle: .75 at R 7.5, about
// B's top then). At 3 (sigma 3.46, 81 m) the same lobe reaches .9; B's band
// was widened from .22 to .28 to keep its edge about as wide.
// RESEARCH.md, *Shadows from the painted banks: the soft shade*.
export const BANK_SOFT_RADIUS = 3;
export const BANK_SOFT_OPTIONS = {A: {half: .1, blur: 0}, B: {half: .28, blur: 0}, C: {half: .3, blur: 3}};
export const BANK_SOFT_HALF = BANK_SOFT_OPTIONS.B.half, BANK_SOFT_BLUR = BANK_SOFT_OPTIONS.B.blur;
// Half covered: the blurred cover at the outline of a straight edge.
export const BANK_SOFT_MID = .5;
// The ground's `bankSoft` uniform: [lo, hi].
export const bankSoftBand = (half = BANK_SOFT_HALF) => [BANK_SOFT_MID - half, BANK_SOFT_MID + half];

// The blurred cover's levels, 0..1 per texel: level 0 the bytes A holds,
// then 2 x 2 averages down to one texel, as the card's generateMipmap makes
// them (box filtering is what drivers do, not what the specification
// promises: the twin is close at levels above 0, exact at 0). Built from R
// alone, so it is the same whether or not A has been written yet; cached per
// bake, each level made when first asked for.
const softCache = new WeakMap();
const boxPasses = (a, b, W, H) => {
 const r = BANK_SOFT_RADIUS, w = 2 * r + 1;
 const pass = (src, dst, n, lines, step, stride) => {
  for (let l = 0; l < lines; l++) {
   const o = l * stride;
   let s = 0;
   for (let k = -r; k <= r; k++) s += src[o + ((k % n) + n) % n * step];
   for (let i = 0; i < n; i++) {
    dst[o + i * step] = s / w;
    s += src[o + (i + r + 1) % n * step] - src[o + ((i - r) % n + n) % n * step];
   }
  }
 };
 // Three passes along x, three along z (rows are W long, step 1; columns H long, step W).
 for (let k = 0; k < 3; k++) { pass(a, b, W, H, 1, W); pass(b, a, H, W, W, 1); }
 return a;
};
function softLevel(bake, level) {
 let levels = softCache.get(bake);
 if (!levels) {
  const {width: W, height: H, data} = bake, N = W * H, a = new Float32Array(N);
  for (let i = 0; i < N; i++) a[i] = bankCut(data[i * 4] / 255);
  boxPasses(a, new Float32Array(N), W, H);
  const v = new Uint8Array(N);
  for (let i = 0; i < N; i++) v[i] = Math.round(Math.max(0, Math.min(1, a[i])) * 255);
  levels = [{w: W, h: H, v}];
  softCache.set(bake, levels);
 }
 while (levels.length <= level) {
  const p = levels.at(-1);
  if (p.w === 1 && p.h === 1) return p;
  const w = Math.max(1, p.w >> 1), h = Math.max(1, p.h >> 1), v = new Uint8Array(w * h);
  const at = (i, j) => p.v[Math.min(p.h - 1, j) * p.w + Math.min(p.w - 1, i)];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) v[j * w + i] = Math.round((at(2 * i, 2 * j) + at(2 * i + 1, 2 * j) + at(2 * i, 2 * j + 1) + at(2 * i + 1, 2 * j + 1)) / 4);
  levels.push({w, h, v});
 }
 return levels[level];
}
// How many levels the card has for a bake (512: 10, levels 0 to 9).
export const softLevels = bake => Math.floor(Math.log2(Math.max(bake.width, bake.height))) + 1;
// One level read bilinearly, texel centres, repeating both ways (bankCoverAt's rule).
const levelRead = (L, u, v) => {
 const {w: W, h: H, v: d} = L;
 const x = u * W - .5, y = v * H - .5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
 const i0 = ((x0 % W) + W) % W, i1 = (i0 + 1) % W, j0 = ((y0 % H) + H) % H, j1 = (j0 + 1) % H;
 const a = d[j0 * W + i0], b = d[j0 * W + i1], c = d[j1 * W + i0], e = d[j1 * W + i1];
 return ((a + (b - a) * fx) * (1 - fy) + (c + (e - c) * fx) * fy) / 255;
};

// The blurred cover at a texture uv, 0..1, as `textureLod(skyBanks, uv,
// blur).a` reads it: trilinear between the two levels about `blur`, clamped
// to the levels there are.
export function bankSoftCover(bake, u, v, blur = BANK_SOFT_BLUR) {
 const top = softLevels(bake) - 1, lod = Math.max(0, Math.min(top, blur)), l0 = Math.floor(lod), f = lod - l0;
 const a = levelRead(softLevel(bake, l0), u, v);
 return f > 0 ? a + (levelRead(softLevel(bake, Math.min(top, l0 + 1)), u, v) - a) * f : a;
}

// The soft cut of a blurred cover, 0 clear to 1 under a bank.
export const bankSoftCut = (a, half = BANK_SOFT_HALF) => smooth(BANK_SOFT_MID - half, BANK_SOFT_MID + half, a);

// Writes the soft shade into the bake's A (the renderer's DataTexture image,
// {data, width, height}, or a bake), once: true when it wrote, false when it
// had already. The caller sets the texture's needsUpdate, which re-uploads it
// and makes the card's mips of A with it.
export function bakeBankShade(image) {
 if (image.bankShaded) return false;
 const {v} = softLevel(image, 0), {data} = image;
 for (let i = 0; i < v.length; i++) data[i * 4 + 3] = v[i];
 image.bankShaded = true;
 return true;
}

// THE GROUND'S READ ON THE CARD, the GLSL twin of bankShadeAt: one read of A
// at P.xz * BANK_GROUND + bankShift at level `bankBlur`, cut by the wide
// smoothstep `bankSoft` (lo, hi), 0 clear to 1 under a bank. An explicit
// level needs no derivatives, so the read is defined inside a branch and in a
// vertex shader too; its caller (cloud-shadows.js) declares `skyBanks`,
// `bankShift`, `bankSoft` and `bankBlur`, and still keeps it free of any
// branch. No loop, no branch, the same one sampler as before.
export const BANK_GROUND_GLSL = `float bankGroundShade(vec2 xz){return smoothstep(bankSoft.x,bankSoft.y,textureLod(skyBanks,xz*${BANK_GROUND}+bankShift,bankBlur).a);}`;

// THE SHADE AT A GROUND POINT (x, z) in metres, 0..1: the one read the ground
// shader makes, `bankSoftCut(textureLod(skyBanks, P.xz * BANK_GROUND + shift,
// blur).a)`. The strength (bankShadeNow) and the tier's depth multiply it
// outside. `half` and `blur` default to the game's; a capture's uniforms may
// differ.
export function bankShadeAt(bake, x, z, shift, half = BANK_SOFT_HALF, blur = BANK_SOFT_BLUR) {
 return bankSoftCut(bankSoftCover(bake, x * BANK_GROUND + shift[0], z * BANK_GROUND + shift[1], blur), half);
}

// THE SHADE'S STRENGTH NOW, 0..1, from solarState's result. The light is the
// KEY light, `solar.direction` -- the sun by day, the moon by night -- the light
// whose direct share the shade takes, as the removed 3D clouds' disc shadows
// took it.
// Faded by the dome's own BANK_FADE on its height, so the shade goes with the
// banks the dome fades into the haze (gone below about .6 degrees, full above
// about 4.6). The key swaps from sun to moon where both stand at 0 degrees
// (daylight.js: `sunUp` is elevation > moonElevation, and the moon's is -.8 of
// the sun's), so the strength is 0 on both sides of the swap and never jumps.
// NOT `bankSun` (bankLight's eased light): it leaves the sun's place from
// 1.5 degrees of sun while the shade is still on, and is lifted over the zenith
// through the handover, which would bring the shade back mid-dusk.
// At night the shade is the moonlight's, as the discs' was (PLACED; the drawn moon
// disc leads the moonlight by MOON_LEAD, so at night a bank over the drawn
// disc is not exactly the one shading the ground).
// UNDER THE MOON, HALF AS DARK (MOON_SHADE, 4 December 2026). The owner, on
// the work page, to "Night with the lamps off: how dark should cloud shade
// be?": "Lighter: about half as dark under moonlight". While the key is the
// moon (`sunUp` false) the strength is multiplied by .5 (PLACED at the
// owner's "about half"). By day nothing changes. The swap is still smooth:
// the strength is 0 on both sides of it, so halving one side adds no step.
// A solar with no `sunUp` (renderer.js updateBankShade's fixed sun when the
// clock is off) is the sun.
export const MOON_SHADE = .5;
export function bankShadeNow(solar) {
 const d = solar.direction, len = Math.hypot(vx(d), vy(d), vz(d)) || 1;
 const s = smooth(BANK_FADE[0], BANK_FADE[1], vy(d) / len);
 return solar.sunUp === false ? s * MOON_SHADE : s;
}

// THE SUN'S SHAFTS BEHIND A BANK (bank shadows step 4, 3 December 2026). The
// god rays (godrays.js) smear a mask of solid things away from the sun; the
// banks are a texture on the dome, not geometry, so nothing in that mask hid
// the shafts when a bank was drawn over the sun. sunCover says how much of the
// DRAWN sun the banks cover, as the dome shows it from the camera, 0 clear to
// 1 covered; renderer.js updateBankShade turns it into the shafts' strength
// (SHAFT_DEPTH) each frame: one look-up on the processor, nothing on the card.
//
// One tap (domeCoverAt) is the dome's own expression for a direction d: the
// sky plane of d normalised, `q * bankScale + bankOffset`, R cut at BANK_EDGE
// (the constant band bankCut uses, not the dome's fwidth, which is a pixel's
// width on screen), times the dome's horizon fade BANK_FADE on d's height, so
// a bank the dome has faded into the haze hides nothing. Not the bank's
// opacity (BANK_OPACITY .97): SHAFT_DEPTH sets how much a covered sun keeps.
//
// The cover is the mean of SUN_TAPS taps over a patch SUN_PATCH across round
// the sun, never one tap: a single crisp tap snapped the shafts on and off as
// a bank's edge crossed the sun's centre. The drawn disc's rim runs from about
// 1.1 to 1.7 degrees out (the dome's smoothstep(.99955, .9998) on the dot);
// SUN_PATCH is 2 degrees, the disc and a little more, PLACED. A centre tap and
// two rings of eight at 1 and 2 degrees, the outer turned half a step (17
// taps): an edge sweeps across them one at a time, each eased over the cut's
// band, so the cover eases from 0 to 1 instead of jumping (tests/sky-clouds,
// *the sun's cover eases*).
export const SUN_PATCH = 2 * Math.PI / 180;
export const SUN_RINGS = 2, SUN_RING_TAPS = 8, SUN_TAPS = 1 + SUN_RINGS * SUN_RING_TAPS;
// How much of the shafts a fully covered sun takes away. PLACED, round 1:
// .95, a faint trace left, as the bank itself (opacity .97) leaves a trace of
// the disc's glow; 1 would end the pass altogether.
export const SHAFT_DEPTH = .95;
const tapDir = [0, 0, 0], tapQ = [0, 0];
export function domeCoverAt(bake, d, offset) {
 const len = Math.hypot(vx(d), vy(d), vz(d)) || 1;
 tapDir[0] = vx(d) / len; tapDir[1] = vy(d) / len; tapDir[2] = vz(d) / len;
 skyPlane(tapDir, tapQ);
 const fade = smooth(BANK_FADE[0], BANK_FADE[1], tapDir[1]);
 if (fade <= 0) return 0;
 return bankCut(bankCoverAt(bake, tapQ[0] / SKY_TILE + offset[0], tapQ[1] / SKY_TILE + offset[1])) * fade;
}
// `bake` the bake (or the DataTexture's `image`: {data, width, height}), `sun`
// the direction the dome draws the sun disc at and the shafts start from
// (renderer.js `sunDir`), `offset` this frame's `bankOffset` (bankShadeFrame).
const sunTap = [0, 0, 0];
export function sunCover(bake, sun, offset) {
 const len = Math.hypot(vx(sun), vy(sun), vz(sun)) || 1, dx = vx(sun) / len, dy = vy(sun) / len, dz = vz(sun) / len;
 // Two directions square to the sun's and to each other: the patch is laid in
 // angle round the sun, not on the sky plane, which stretches toward the horizon.
 let ux = -dz, uy = 0, uz = dx, ul = Math.hypot(ux, uz);
 if (ul < 1e-6) { ux = 1; uz = 0; ul = 1; }
 ux /= ul; uz /= ul;
 const wx = dy * uz - dz * uy, wy = dz * ux - dx * uz, wz = dx * uy - dy * ux;
 let sum = domeCoverAt(bake, [dx, dy, dz], offset);
 for (let ring = 1; ring <= SUN_RINGS; ring++) {
  const a = SUN_PATCH * ring / SUN_RINGS, c = Math.cos(a), s = Math.sin(a);
  for (let k = 0; k < SUN_RING_TAPS; k++) {
   const b = (k + (ring % 2 ? 0 : .5)) * 2 * Math.PI / SUN_RING_TAPS, cb = Math.cos(b) * s, sb = Math.sin(b) * s;
   sunTap[0] = dx * c + ux * cb + wx * sb; sunTap[1] = dy * c + uy * cb + wy * sb; sunTap[2] = dz * c + uz * cb + wz * sb;
   sum += domeCoverAt(bake, sunTap, offset);
  }
 }
 return sum / SUN_TAPS;
}
// The shafts' strength for a cover: 1 in clear sky, 1 - SHAFT_DEPTH behind a bank.
export const shaftStrength = cover => 1 - cover * SHAFT_DEPTH;

// One frame's numbers for the renderer: the dome's offset from the camera's
// ground position, the ground's shift and the strength, from the same clock.
export function bankShadeFrame(cx, cz, solar, wind, t, out = {offset: [0, 0], shift: [0, 0], now: 0}) {
 domeOffset(cx, cz, wind, t, out.offset);
 groundShift(solar.direction, wind, t, out.shift);
 out.now = bankShadeNow(solar);
 return out;
}
