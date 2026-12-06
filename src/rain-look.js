// HOW A SHOWER LOOKS (piece 2 of the 1.0 work, step C2, a passing shower, 4
// December 2026). Drawn only: nothing here changes how a ball flies or rolls.
//
// Pure: no DOM, no three.js. renderer.js applies the result; rain.js draws the
// streaks from it. Every number a frame needs comes from here, so it is tested
// in Node (tests/rain-look.test.mjs).
//
// THE RULE IT KEEPS: RAIN IS PAID FOR BY THE DECK. Rain falls only from a cover
// of HOLD_COVER (.85) up, where step C1 has already stopped the sun's shadow
// redraws, the cascades and the god rays (weather-look.js). Below it the
// effective rain is exactly 0, whatever the state says, so a capture asking
// for rain in a clear sky draws nothing. weather.js's fronts rain only under a
// cover of .9 to .98, so the game never asks.
//
// AT RAIN 0 EVERYTHING HERE IS TODAY'S VALUE EXACTLY: the fog is the tier's
// own, the water's values their own, the gloom 1, the streak count 0.
//
// JOINED WITH weather-look.js: the effective rain and the deck's gloom live
// there (`rainState`, `effectiveRain`, RAIN_GLOOM, re-exported here), so
// `weatherLook` carries `rain` and `gloom` and its `identity` is `cover 0 and
// wetness 0 and effective rain 0`, with no import going both ways.
//
// EVERY NUMBER BELOW IS PLACED (chosen, not measured or published), except
// FALL's reference (a 2 mm drop falls at about 6.5 m/s) and the bloom
// threshold LAMP_CAP stays under (bloom.js, 1.05).

import {smooth, luma} from './weather-look.js';
export {RAIN_GLOOM, effectiveRain, rainState} from './weather-look.js';

const clamp01 = v => Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
const fin = (v, d = 0) => Number.isFinite(v) ? v : d;
const wrap = (v, b) => ((v % b) + b) % b;

// THE STREAKS BY TIER at full rain, and the streak's length in metres. Phone
// and Low have no C1 saving with a still camera: their streaks stay only if
// the count (fog saving against the streaks' draw) pays for them; 0 here
// takes them away and nothing else changes.
export const RAIN_TIERS = {
 phone: {streaks: 1200, length: .55},
 low: {streaks: 1500, length: .6},
 medium: {streaks: 4000, length: .7},
 high: {streaks: 6000, length: .7},
 ultra: {streaks: 8000, length: .7},
};
// THE LOOK OPTIONS (pictures for the owner from one build: `view.rainPick`):
// shares of the count, the length and the opacity. 'steady' is the default.
export const RAIN_PICKS = {
 fine: {count: .6, length: .7, alpha: .8},
 steady: {count: 1, length: 1, alpha: 1},
 heavy: {count: 1.4, length: 1.35, alpha: 1.15},
};
// The pool rain.js builds once: enough for every tier and pick, so a change of
// tier or pick never rebuilds anything.
export const RAIN_POOL = Math.ceil(Math.max(...Object.values(RAIN_TIERS).map(t => t.streaks)) * Math.max(...Object.values(RAIN_PICKS).map(p => p.count)));

// THE WINDOW. The rain is a field fixed in the world and repeating every BOX
// metres; it is drawn only inside a box this size whose centre sits AHEAD
// metres along the view from the eye. A streak leaves the box on one face and
// comes back on the opposite one (the wrap); the fades below are 0 wherever
// that can be seen, so nothing pops (tests/rain-look.test.mjs: a camera
// moving 3 m and climbing 1 m a frame, turning 5 degrees, with a view up to
// 60 degrees off its centre, which covers the default 53-degree lens at
// 16:9; a player's own lens past about 100 degrees could see a face).
// The box is world-aligned (the field repeats along the world's axes), so its
// faces are nearer the eye on the diagonal; 32 m tall so the top and bottom
// faces stay past the far fade wherever they can be seen.
export const BOX = [36, 32, 36];
export const AHEAD = 10;
// Streaks fade in from NEAR[0] to NEAR[1] metres from the eye (none in the
// player's face) and out from FAR[0] to FAR[1]. FAR[1] is half the box's
// width: a side face is never nearer the eye than that.
export const NEAR = [1.2, 2.5], FAR = [13, BOX[0] / 2];
// And out over the last EDGE metres inside each face (the top and bottom
// faces, which the far fade does not always reach).
export const EDGE = 5;

// THE FALL. Metres a second (a 2 mm drop falls at about 6.5; a cartoon reads a
// little slower than it falls, and this is a touch faster to read as rain).
export const FALL = 7;
// The wind's speed carried sideways (m/s per m/s), and never more than this
// many degrees from upright.
export const SLANT_SHARE = .7, SLANT_MAX = 30;
const MPH = .44704;

// A STREAK: this many CSS pixels wide (times the pixel ratio), with about a
// pixel of soft side; its peak opacity at full rain.
export const WIDTH_PX = 1.4, ALPHA = .32;

// THE COLOUR: the fog's grey times RAIN_BRIGHT, so the rain is lit by the sky
// it falls from and is dark at night. Under lit floodlights it goes LAMP_LIFT
// of the way to the lamps' colour where the air is lit, never brighter than
// LAMP_CAP (bloom starts at 1.05, bloom.js).
export const RAIN_BRIGHT = 1.25, LAMP_LIFT = .55, LAMP_CAP = .9;
// How lit the air near the camera is: full within LAMP_NEAR metres of a lit
// lamp, nothing past LAMP_FAR. Checked every LAMP_EVERY seconds, not every
// frame.
export const LAMP_NEAR = 25, LAMP_FAR = 70, LAMP_EVERY = .5;

// THE DISTANCE CLOSES IN: the fog's near and far at full rain, metres, never
// further than the tier's own (`view.rainFogPick`; 'close' is the default).
// The overview's own fog is multiplied by FOG_OVERVIEW at full rain instead
// (the whole course must still show from up there).
export const FOG_PICKS = {
 veil: {near: 400, far: 3000},
 close: {near: 200, far: 2000},
 thick: {near: 120, far: 1200},
};
export const FOG_OVERVIEW = .6;

// THE EASE: the drawn rain (its streaks, its fog, its water) moves to a new
// strength at a whole rain a this many seconds, never in a jump.
export const EASE = 3;

// THE WATER RAINED ON (no program: values the water already has). Added at
// full rain to the shared chop (renderer.js waterChop, .55 today), each
// pond's cat's-paw strength (pawK, .35 to 1 today) and the pond mirror's
// blur (mirrorWind, 0 to 1 today, kept at most 1).
export const WATER_CHOP = .35, WATER_PAW = .5, WATER_MIRROR = .6;

// THE EASE: from the last drawn strength toward the goal at 1/EASE a second;
// exactly the goal once within a step; 0 stays 0 with a goal of 0.
export function easeRain(last, goal, dt) {
 const a = clamp01(last), g = clamp01(goal), step = Math.max(0, fin(dt)) / EASE;
 if (Math.abs(g - a) <= step) return g;
 return a + Math.sign(g - a) * step;
}

const pickOf = p => RAIN_PICKS[p] || RAIN_PICKS.steady;
// Streaks drawn: a whole number, 0 at no rain or on an unknown tier, never
// above the pool.
export function streakCount(tier, rain, pick) {
 const t = RAIN_TIERS[tier], r = clamp01(rain);
 if (!t || !(r > 0)) return 0;
 return Math.min(RAIN_POOL, Math.round(t.streaks * pickOf(pick).count * r));
}
export function streakLength(tier, pick) { return (RAIN_TIERS[tier]?.length ?? .7) * pickOf(pick).length; }
export function streakAlpha(rain, pick) { return ALPHA * pickOf(pick).alpha * (.5 + .5 * clamp01(rain)); }
// No streaks in the overview: its near plane is lifted to as much as 25 m
// (renderer.js), past most of the window, so they would be paid for and clipped.
export const streaksShown = mode => mode !== 'overview';

// THE FALL'S DIRECTION for the course's wind (mph, compass degrees): a unit
// vector {x, y, z} (y down) and the drop's speed in m/s. Upright in a calm;
// drifting the way the cloud banks drift (sky-clouds.js bankWind: toward
// -sin, -cos of the wind's bearing); never past SLANT_MAX.
export function rainSlant(wind = 0, windDirection = 0) {
 const a = fin(windDirection) * Math.PI / 180;
 const side = Math.min(Math.max(0, fin(wind)) * MPH * SLANT_SHARE, FALL * Math.tan(SLANT_MAX * Math.PI / 180));
 const vx = -Math.sin(a) * side, vz = -Math.cos(a) * side, vy = -FALL, speed = Math.hypot(vx, vy, vz);
 return {x: vx / speed, y: vy / speed, z: vz / speed, speed};
}

// THE WINDOW'S CENTRE: AHEAD metres along the view (a unit `forward`; any
// other length is normalised, and a missing or zero one leaves the centre at
// the eye). Continuous in the view, never NaN.
export function rainWindow(eye, forward, out = {x: 0, y: 0, z: 0}) {
 const fx = fin(forward?.x), fy = fin(forward?.y), fz = fin(forward?.z), l = Math.hypot(fx, fy, fz);
 const k = l > 1e-9 ? AHEAD / l : 0;
 out.x = fin(eye?.x) + fx * k; out.y = fin(eye?.y) + fy * k; out.z = fin(eye?.z) + fz * k;
 return out;
}

// THE FIELD'S OFFSET at time `t` seconds: how far the rain has fallen, wrapped
// to the box on each axis. Worked here in doubles: the shader never sees
// FALL x time, which after an hour is 25 km and jitters in 32-bit floats.
export function rainShift(t, slant, out = {x: 0, y: 0, z: 0}) {
 const d = fin(t) * slant.speed;
 out.x = wrap(slant.x * d, BOX[0]); out.y = wrap(slant.y * d, BOX[1]); out.z = wrap(slant.z * d, BOX[2]);
 return out;
}

// THE SHADER'S TWINS (rain.js's vertex shader does exactly this; the tests
// hold the two to each other by reading rain.js). A streak's place: its seed
// (three numbers 0..1) spread over the box, moved by the shift, wrapped into
// the window.
export function wrapStreak(seed, centre, shift, out = {x: 0, y: 0, z: 0}) {
 const lo = [centre.x - BOX[0] / 2, centre.y - BOX[1] / 2, centre.z - BOX[2] / 2];
 out.x = lo[0] + wrap(seed[0] * BOX[0] + shift.x - lo[0], BOX[0]);
 out.y = lo[1] + wrap(seed[1] * BOX[1] + shift.y - lo[1], BOX[1]);
 out.z = lo[2] + wrap(seed[2] * BOX[2] + shift.z - lo[2], BOX[2]);
 return out;
}
// Its fade, 0..1: in near the eye, out far from it, out at every face.
export function streakFade(p, eye, centre) {
 const face = (v, c, b) => smooth(0, EDGE, b / 2 - Math.abs(v - c));
 const edge = face(p.x, centre.x, BOX[0]) * face(p.y, centre.y, BOX[1]) * face(p.z, centre.z, BOX[2]);
 const r = Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z);
 return edge * smooth(NEAR[0], NEAR[1], r) * (1 - smooth(FAR[0], FAR[1], r));
}

// THE FOG IN RAIN: the tier's (or the overview's) near and far, exactly, at
// no rain; never further than them; the pick's at full rain.
export function rainFog(fog, rain, overview = false, pick) {
 const r = clamp01(rain), near = fin(fog?.near), far = fin(fog?.far);
 if (!(r > 0)) return {near, far};
 if (overview) { const k = 1 - (1 - FOG_OVERVIEW) * r; return {near: near * k, far: far * k}; }
 const to = FOG_PICKS[pick] || FOG_PICKS.close;
 return {near: near + (Math.min(near, to.near) - near) * r, far: far + (Math.min(far, to.far) - far) * r};
}

// HOW LIT THE AIR NEAR THE CAMERA IS by the floodlights: 0..1 from the eye
// and the LIT lamps' places ({x, y, z} each). No lamps, or none lit: 0.
export function lampAir(eye, lamps = []) {
 let best = 0;
 for (const l of lamps || []) {
  if (!l) continue;
  const d = Math.hypot(fin(l.x) - fin(eye?.x), fin(l.y) - fin(eye?.y), fin(l.z) - fin(eye?.z));
  best = Math.max(best, 1 - smooth(LAMP_NEAR, LAMP_FAR, d));
  if (best >= 1) break;
 }
 return best;
}

// THE STREAKS' COLOUR (linear), in place: the fog's colour times RAIN_BRIGHT,
// lifted toward the lamps' colour by how lit the air is, its luminance never
// above LAMP_CAP. With the lamps off at night it is the dark fog's grey.
export function rainColour(fogColour, lit = 0, lampColour = {r: 1, g: .9, b: .75}, out = {r: 0, g: 0, b: 0}) {
 out.r = fin(fogColour?.r) * RAIN_BRIGHT; out.g = fin(fogColour?.g) * RAIN_BRIGHT; out.b = fin(fogColour?.b) * RAIN_BRIGHT;
 const t = LAMP_LIFT * clamp01(lit);
 if (t > 0) { out.r += (fin(lampColour.r) - out.r) * t; out.g += (fin(lampColour.g) - out.g) * t; out.b += (fin(lampColour.b) - out.b) * t; }
 const y = luma(out);
 if (y > LAMP_CAP) { const k = LAMP_CAP / y; out.r *= k; out.g *= k; out.b *= k; }
 return out;
}

// THE WATER'S VALUES IN RAIN from its own (`base` = {chop, paw, mirror}):
// exactly its own at no rain.
export function rainWater(base, rain) {
 const r = clamp01(rain), chop = fin(base?.chop), paw = fin(base?.paw), mirror = fin(base?.mirror);
 if (!(r > 0)) return {chop, paw, mirror};
 return {chop: chop + WATER_CHOP * r, paw: paw + WATER_PAW * r, mirror: Math.min(1, Math.max(mirror, mirror + WATER_MIRROR * r))};
}
