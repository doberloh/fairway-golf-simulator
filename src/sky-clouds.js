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
//  - B: free, for A3's high streaks.
//  - A: 255 (unused).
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
export const DEFAULT_SKY = {cover: .3, size: 1};

// The bake. Deterministic for a seed; `record` is {cover, size}, missing
// fields taken from DEFAULT_SKY. Returns RGBA8.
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
 const data = new Uint8Array(N * 4);
 for (let i = 0; i < N; i++) {
  data[i * 4] = Math.round(Math.min(1, top[i]) * 255);
  data[i * 4 + 1] = Math.round((1 - Math.exp(-THICK_GAIN * sum[i])) * 255);
  data[i * 4 + 3] = 255;
 }
 return {width: W, height: H, data};
}

// The share of the texture under cloud as the shader cuts it.
export function measuredCover(bake) {
 const {data} = bake, edge = BANK_EDGE * 255;
 let n = 0;
 for (let i = 0; i < data.length; i += 4) if (data[i] >= edge) n++;
 return n / (data.length / 4);
}

// The drift, in texture units a second, for the course's wind: the same
// bearing and speed rule as the 3D clouds (clouds.js: 9 + 1.6 x wind m/s,
// toward `windDirection`), on a plane PLACED at 2 km per unit. Negated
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
 return out;
}

const f = x => (Number.isInteger(x) ? x.toFixed(1) : String(x));

// The dome's uniforms for the banks. `skyBanks` is the bake (RGBA8, repeat both
// ways, linear with mipmaps); `bankScale` is 1 / SKY_TILE; `bankWind` from
// bankWind(), set once per course; `bankLit`, `bankShade` and `bankSun` (the
// light's place on the sky plane) from bankLight(), every frame.
export const SKY_BANK_UNIFORMS = 'uniform sampler2D skyBanks;uniform float bankScale;uniform vec2 bankWind,bankSun;uniform vec3 bankLit,bankShade;';

// The banks' colour and opacity for a sky direction. Reads the dome's own
// `afterglow` and `skyTime`. Two texture reads, always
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
//  The shade side goes toward the landscape's shade colour and, as the sun
//  sets, toward a dusky pink underside (round 3: a warm cream one left the
//  two sides the same colour at sunset), scaled by the light so it fades at
//  night.
export const SKY_BANK_GLSL = `
vec4 skyBank(vec3 d){
 vec2 q=d.xz/max(d.y+${f(SKY_LIFT)},.09);
 vec2 uv=q*bankScale+bankWind*skyTime;
 float shape=texture2D(skyBanks,uv).r;
 float sw=fwidth(shape)*.75+.004;
 float cover=smoothstep(${f(BANK_EDGE)}-sw,${f(BANK_EDGE)}+sw,shape)*smoothstep(${f(BANK_FADE[0])},${f(BANK_FADE[1])},d.y);
 vec2 toSun=bankSun-q;
 vec2 reach=toSun*(${f(BANK_REACH)}/max(length(toSun),1.));
 vec2 lit=texture2D(skyBanks,uv+reach*bankScale).rg;
 float thick=mix(lit.g,lit.r,${f(BANK_PUFF)});
 float tw=fwidth(thick)*.75+.004;
 float shade=smoothstep(${f(BANK_SHADE)}-tw,${f(BANK_SHADE)}+tw,thick);
 vec3 under=mix(bankShade,vec3(.78,.44,.5)*max(max(bankLit.r,bankLit.g),bankLit.b),afterglow*.6);
 return vec4(mix(bankLit,under,shade*${f(BANK_SHADE_MIX)}),cover*${f(BANK_OPACITY)});
}`;
