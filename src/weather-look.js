// HOW THE WEATHER LOOKS (piece 2 of the 1.0 work, steps C1 and C3, overcast
// and a wet look, 4 December 2026). Drawn only: nothing here changes how a
// ball flies or rolls.
//
// Pure: no DOM, no three.js. A colour is any {r, g, b} (three's Color is one),
// written in place. renderer.js applies the result each frame from one state
// on the view, `weather` = {cover, wetness, rain}, default {0, 0, 0} (rain:
// step C2; the shower's own numbers are in rain-look.js). Nothing in the
// game sets it yet (steps C5 and C6 will, from weather.js `weatherAt`); a
// capture sets `window.__view.weather` to show it.
//
// THE RULE IT KEEPS: NO PROGRAM CHANGES. Overcast and the wet look are made
// only by moving values the game already has: the key light's colour, the
// hemisphere's sky colour, each sun shadow's `intensity` (three's own
// uniform), whether the sun's shadow map is redrawn (`autoUpdate`), the
// dome's and banks' uniforms, the fog and background colours, the exposure,
// the turf tint uniforms the colour lab drives, the sheen cue, the tree bark
// materials' colour. No shader text, no uniform added to any program, no
// define, no `castShadow` switch.
//
// AT {cover 0, wetness 0} EVERY OUTPUT IS TODAY'S VALUE EXACTLY (`identity`
// true, every factor 1 and every amount 0; tests/weather-look.test.mjs), and
// the renderer then skips every per-frame write, so a steady round is today's
// frame by the code and its tests (pictures agree only within their own noise).
//
// EVERY NUMBER BELOW IS PLACED (chosen, not measured or published), except
// BANK_DECK, which is the bake's own cap (sky-clouds.js bakeSky), and
// SAND_WET / SAND_WET_MIX, which are the beach's wet sand (ground.js WET SAND).

// OVERCAST (C1).
// The key light (the sun by day, the moon by night) at a full deck, as a
// share of today's: the plan's figure.
export const KEY_OVERCAST = .35;
// AT NIGHT THE MOON IS NOT DIMMED, AND THE DECK IS A SOFT GREY (the owner's
// pick, C of three, from optnight-parkland-high.jpg on the work page, 4
// December 2026: "C: moon not dimmed, soft grey sky"). At a moon dimmed like
// the sun (A, .35) a night under a deck with the lamps off was nearly black.
// KEY_NIGHT is the key's share at a full deck at night (1: undimmed), eased to
// KEY_OVERCAST by day with `dayness`; DECK_NIGHT_FLOOR is the least luminance
// (linear) the deck's grey takes at night, eased to none by day. Both PLACED.
export const KEY_NIGHT = 1, DECK_NIGHT_FLOOR = .1;
// Over this range of cover the key falls, the sky greys and the light flattens
// (smoothstep). A fair-weather sky (weather.js FAIR_COVER, .1 to .4) dims a
// little; a front (.9 to .98) is nearly the whole deck.
export const DIM_FROM = .25, DIM_FULL = .95;
// The sun's cast shadow fades from full at SHADOW_FROM to nothing at
// HOLD_COVER (smoothstep, exactly 0 there and above).
export const SHADOW_FROM = .25;
// From this cover up (the plan's figure): the sun's shadow map is no longer
// redrawn, the god rays stop and the banks' ground shade stops. Its strength
// is already exactly 0 here, so a map left as it was cannot be seen.
export const HOLD_COVER = .85;
// The banks' cover at a full deck: bakeSky clamps its goal to .9.
export const BANK_DECK = .9;
// The banks are baked again only when the goal moves a whole step, so a cover
// that wanders a little bakes nothing.
export const BANK_STEP = .05;
// How far the key's colour, the hemisphere's sky colour and the dome go grey
// at a full deck (0 none, 1 all the way to their own luminance).
export const KEY_GREY = .6, HEMI_GREY = .7, SKY_GREY = .9;
// The shade's light rises under a deck: the hemisphere's SKY COLOUR is
// scaled by this at a full deck by day (eased to 1 at night by `dayness`).
// Never `hemi.intensity`: that scales the ground bounce too (the tall-grass
// glow, daylight.js THE EVENING FILL).
export const HEMI_GAIN = 1.3;
// More exposure under a full deck by day, as a camera opens up: OFF (1).
// daylight.js THE EVENING FILL records lighting the shade through the
// exposure as a dead end (the Godot trial: the fill lit the shade, not
// exposure), so it is not used; the plumbing stays for the session to decide
// from pictures. It is the renderer's exposure value, not a program change.
export const EXPOSURE_LIFT = 1;
// The deck's grey: the horizon's own luminance, a touch cool.
export const DECK_TINT = [.96, 1, 1.06];
// The dome's crown a little brighter than its horizon under a deck.
export const DECK_TOP = 1.06;
// The banks' lit side and shade side, as shares of the deck's grey.
export const BANK_LIT_DECK = 1.04, BANK_SHADE_DECK = .8;
// Water goes this share of the way to the deck's grey.
export const WATER_GREY = .5;

// THE WET LOOK (C3).
// Turf darker when soaked, as a share of its colour taken away; greens a
// little less (watered every day, they show the rain least).
// THE STRENGTH IS THE OWNER'S PICK (B of three, from optwet-parkland-high.jpg
// on the work page, 4 December 2026: "B: about twice as strong"): the first
// values (rough and semi .16, fairway .14, fringe .12, green .1, bark .25, the
// sand's mix .7) times 2.2. PLACED.
export const TURF_DARK = {rough: .352, semi: .352, fairway: .308, fringe: .264, green: .22};
// Wet sand: the beach's swash colour and strength (ground.js WET SAND).
// The mix is past 1 at the owner's strength (.7 times 2.2): soaked sand goes
// beyond the beach's wet colour, along the same line (about .6, .63, .69 of dry).
export const SAND_WET = [.74, .76, .8], SAND_WET_MIX = 1.54;
// The sheen cue raised by this share when soaked (wet blades shine more). The
// shader clamps the result (ground.js GRASS SHEEN: .72 to 1.3 off the green,
// one plus or minus `sheenSpan` on a putting surface), so the gain is small
// where the sheen is already strong.
export const SHEEN_WET = .6;
// Tree bark darker when soaked, as a share of its material's colour. Only
// materials tagged `userData.wetRole = 'bark'` where they are made
// (vegetation.js: a model tree's bark, a procedural tree's trunk); benches,
// stakes, signs, logs, rocks and other props are not tagged and stay as they
// are.
export const BARK_DARK = .55;
// The tag (a `userData` key: three never reads userData into a program's
// cache key, so tagging changes no program).
export const WET_ROLE = 'bark';
// Wetness is applied in whole steps: each step repaints the Phone tier's
// baked ground and the grass carpet's tiles once.
export const WET_STEP = .05;

const clamp01 = v => Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const step = (v, s) => Math.round(v / s) * s;

// RAIN (step C2, the passing shower; the rest of the shower's numbers are in
// rain-look.js, which re-exports these three). Rain falls only from a cover
// of HOLD_COVER up, where the sun's map, the cascades and the god rays have
// already stopped: below it the effective rain is exactly 0, whatever the
// state says. In rain the deck's grey is RAIN_GLOOM darker at full rain (PLACED);
// at night the deck's floor (DECK_NIGHT_FLOOR, the owner's pick) still wins,
// so a rainy night is never darker than a dry one under the same deck.
export const RAIN_GLOOM = .12;
export function effectiveRain(cover, rain) {
 const c = clamp01(cover), r = clamp01(rain);
 return c >= HOLD_COVER ? r : 0;
}
// The rain's two fields of the look: the effective rain, and `gloom`, the
// deck grey's factor (deckGrey's `k`), exactly 1 with no rain.
export function rainState({cover = 0, rain = 0} = {}) {
 const r = effectiveRain(cover, rain);
 return {rain: r, gloom: r > 0 ? 1 - RAIN_GLOOM * r : 1};
}

// THE LOOK FOR ONE STATE.
// In:  cover 0..1 (0 today's sky, 1 a full deck), wetness 0..1 (0 dry, 1
//      soaked), dayness 0..1 (daylight.js solarState's), all optional; a
//      missing or garbled value reads as 0 (dayness as 1).
// Out: identity (true at cover 0 and wetness 0), cover, wetness, and
//  - dim 0..1: how far the light has flattened.
//  - key: the key light's share (1 today, KEY_OVERCAST at a full deck).
//  - keyGrey, hemiGrey, sky: how far the key's colour, the hemisphere's sky
//    colour and the dome, fog, banks and background go grey.
//  - hemiGain: the hemisphere's sky colour scaled by this.
//  - exposure: the exposure multiplied by this.
//  - shadow: each sun shadow's `intensity` (1 today, 0 from HOLD_COVER up).
//  - hold: true from HOLD_COVER up: the sun's map is not redrawn.
//  - rays: the god rays' strength share (0 from HOLD_COVER up: they then skip
//    their passes altogether, godrays.js returns at a strength of 0).
//  - cloudShade: the banks' ground shade share (0 from HOLD_COVER up).
//  - starsMoon: the stars', drawn moon's, afterglow's, sun glow's and
//    streaks' share (1 - sky).
//  - wet: wetness in whole WET_STEPs (0 dry), and sheen: the sheen cue's
//    factor (1 dry).
//  - rain: the effective rain (step C2: 0 below HOLD_COVER), and gloom: the
//    deck grey's factor in rain (1 with none). `rain` in is 0..1, optional.
export function weatherLook({cover = 0, wetness = 0, rain = 0, dayness = 1} = {}) {
 const c = clamp01(cover), w = clamp01(wetness), day = Number.isFinite(dayness) ? clamp01(dayness) : 1;
 const dim = smooth(DIM_FROM, DIM_FULL, c);
 const shadow = 1 - smooth(SHADOW_FROM, HOLD_COVER, c), hold = c >= HOLD_COVER;
 const wet = Math.min(1, step(w, WET_STEP));
 const rs = rainState({cover: c, rain});
 return {
  identity: c === 0 && w === 0 && rs.rain === 0, cover: c, wetness: w, rain: rs.rain, gloom: rs.gloom,
  dim, key: 1 - (1 - (KEY_NIGHT + (KEY_OVERCAST - KEY_NIGHT) * day)) * dim, deckFloor: DECK_NIGHT_FLOOR * (1 - day) * dim,
  keyGrey: KEY_GREY * dim, hemiGrey: HEMI_GREY * dim, sky: SKY_GREY * dim,
  hemiGain: 1 + (HEMI_GAIN - 1) * dim * day, exposure: 1 + (EXPOSURE_LIFT - 1) * dim * day,
  shadow: hold ? 0 : shadow, hold, rays: hold ? 0 : shadow, cloudShade: hold ? 0 : shadow,
  starsMoon: 1 - SKY_GREY * dim,
  wet, sheen: 1 + SHEEN_WET * wet,
 };
}

// THE BANKS' COVER for a landscape's own (biomes.js `cloudBanks.cover`, as
// bakeSky reads it, default .3) and the weather's: the landscape's own at
// cover 0, exactly, so no bake happens; rising to BANK_DECK at a full deck,
// in whole BANK_STEPs, never below the landscape's own.
export function bankCoverFor(base, cover) {
 const b = Math.min(BANK_DECK, Math.max(0, Number.isFinite(base) ? base : .3)), c = clamp01(cover);
 if (c === 0) return b;
 return Math.max(b, Math.min(BANK_DECK, step(b + (BANK_DECK - b) * c, BANK_STEP)));
}

// COLOURS, in place. Linear values (three's working space). With an amount of
// 0 each returns its colour untouched, to the bit.
export const luma = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
export function lerpInto(c, r, g, b, t) {
 if (!(t > 0)) return c;
 c.r += (r - c.r) * t; c.g += (g - c.g) * t; c.b += (b - c.b) * t;
 return c;
}
// Toward its own luminance (the colour's brightness kept, its hue taken out).
export function greyInto(c, t) { const y = luma(c); return lerpInto(c, y, y, y, t); }
export function scaleInto(c, k) { if (k !== 1) { c.r *= k; c.g *= k; c.b *= k; } return c; }
// The deck's grey for a horizon colour (the clock's horizon, so the deck goes
// warm-dull at dusk and dark at night with no colour of its own), times `k`.
export function deckGrey(horizon, out, k = 1) {
 const y = luma(horizon) * k;
 out.r = y * DECK_TINT[0]; out.g = y * DECK_TINT[1]; out.b = y * DECK_TINT[2];
 return out;
}

// THE DOME, THE BANKS, THE FOG AND THE BACKGROUND under a deck, all in place.
// `u` holds the colours the renderer has just written for the clock: top,
// horizon, bankLit, bankShade, discColor, glowColor, glowTint (each {r,g,b}),
// and the numbers starness, moonAmount, afterglow and streak (the streaks'
// opacity). `air` is a list of other colours that must stay matched to the
// horizon (the fog, the background). Returns the deck's grey (`scratch`).
export function deckSky(look, u, air = [], scratch = {r: 0, g: 0, b: 0}) {
 const t = look.sky;
 if (!(t > 0)) return scratch;
 // In rain the grey is `gloom` darker (1 with none, so dry is unchanged).
 const g = deckGrey(u.horizon, scratch, look.gloom ?? 1);
 // At night the deck's grey is never darker than its floor (`deckFloor`, 0 by
 // day): a soft dark grey, so the tree line still reads against it. Applied
 // after the rain's gloom, so a rainy night keeps the floor too.
 { const y = luma(g), f = look.deckFloor || 0; if (y < f) { if (y > 0) { const k = f / y; g.r *= k; g.g *= k; g.b *= k; } else { g.r = f * DECK_TINT[0]; g.g = f * DECK_TINT[1]; g.b = f * DECK_TINT[2]; } } }
 lerpInto(u.top, g.r * DECK_TOP, g.g * DECK_TOP, g.b * DECK_TOP, t);
 lerpInto(u.horizon, g.r, g.g, g.b, t);
 for (const c of air) if (c) lerpInto(c, g.r, g.g, g.b, t);
 if (u.bankLit) lerpInto(u.bankLit, g.r * BANK_LIT_DECK, g.g * BANK_LIT_DECK, g.b * BANK_LIT_DECK, t);
 if (u.bankShade) lerpInto(u.bankShade, g.r * BANK_SHADE_DECK, g.g * BANK_SHADE_DECK, g.b * BANK_SHADE_DECK, t);
 if (u.discColor) lerpInto(u.discColor, g.r, g.g, g.b, t);
 const k = look.starsMoon;
 if (u.glowColor) scaleInto(u.glowColor, k);
 if (u.glowTint) scaleInto(u.glowTint, k);
 for (const n of ['starness', 'moonAmount', 'afterglow', 'streak']) if (Number.isFinite(u[n])) u[n] *= k;
 return g;
}

// THE KEY LIGHT'S COLOUR under a deck: greyed, then scaled by `key`. The
// renderer puts the whole fall in the colour, not the intensity, so the water's
// glint (which reads the sun's colour) dims with it.
export function keyColour(look, c) { return scaleInto(greyInto(c, look.keyGrey), look.key); }
// THE HEMISPHERE'S SKY COLOUR under a deck: greyed and lifted. The ground
// half, the bounce, is never touched.
export function hemiColour(look, c) { return scaleInto(greyInto(c, look.hemiGrey), look.hemiGain); }

// ONE TURF TINT when wet, from its DRY colour `dry` into `out`. `kind` is the
// ground's tint name (rough, semi, fairway, fringe, green, sand) or 'bark' (a
// bark material's colour); any other kind is copied untouched. Wet 0 copies
// `dry` exactly.
export function wetTint(kind, dry, wet, out = {r: 0, g: 0, b: 0}) {
 out.r = dry.r; out.g = dry.g; out.b = dry.b;
 if (!(wet > 0)) return out;
 if (kind === 'sand') return lerpInto(out, dry.r * SAND_WET[0], dry.g * SAND_WET[1], dry.b * SAND_WET[2], wet * SAND_WET_MIX);
 if (kind === 'bark') return scaleInto(out, 1 - BARK_DARK * wet);
 const d = TURF_DARK[kind];
 return d ? scaleInto(out, 1 - d * wet) : out;
}
// The kinds the wet look moves (ground.js `tint_` uniforms).
export const WET_KINDS = ['rough', 'semi', 'fairway', 'fringe', 'green', 'sand'];

// WET BARK ON A SET OF MATERIALS, AND BACK. `materials` is any iterable of
// materials ({color, userData}; null and untagged ones are passed over),
// `dry` a WeakMap the caller keeps (the view's), from a material to its dry
// colour, `wet` the look's whole-step wetness. Each tagged material's colour
// is written from its dry colour, never from its current one, so going from
// one wetness to another never compounds; the first time a material is seen
// wet its present colour is taken as dry. Back at 0 every material in the map
// is written back exactly and dropped from it; a material seen only while dry
// is never recorded. The dry colours live in the map, not in `userData`:
// Material.clone copies userData through JSON, which would turn a colour
// into a plain number on a copy. Returns how many materials were written.
// THE ONE LIMIT: a copy cloned from a material while it is wet would be
// taken as dry and darkened again. None is made then today: the see-through
// and fading copies (instance-cull.js fadeMaterial) are cloned when a course
// is built, before the weather's first frame on it.
export function wetMaterials(materials, dry, wet) {
 let n = 0;
 for (const m of materials) {
  if (!m?.color || m.userData?.wetRole !== WET_ROLE) continue;
  let d = dry.get(m);
  if (!d) { if (!(wet > 0)) continue; d = {r: m.color.r, g: m.color.g, b: m.color.b}; dry.set(m, d); }
  wetTint('bark', d, wet, m.color); n++;
  if (!(wet > 0)) dry.delete(m);
 }
 return n;
}
