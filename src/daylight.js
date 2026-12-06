import * as T from 'three';

// A live clock, and the light that follows from it.
//
// Deliberately outside courseSettings. The hour you play at belongs to the
// session, not to the landscape: putting it in the course would stamp a time
// into every save and let a shared course dictate your lighting. It is stored
// per device, exactly like the graphics tier, and for the same reason.
//
// The hard rule, held by tests/daylight.test.mjs: nothing here may ever reach
// the generator. No seeded stream reads the clock, so one seed builds identical
// terrain, planting and hazards at dawn and at midnight. That is what keeps
// GENERATOR_VERSION out of this feature entirely.
//
// Everything below is a pure function of (hour, biome sun) so it can be tested
// without a canvas. The renderer only applies what it is handed.

const KEY = 'fairway-time-v1';

// 0 freezes the clock wherever it stands -- what you want for a screenshot, or
// for judging anything else we build without the light moving underneath it.
// 1 is real time: one wall-clock second is one course second.
export const TIME_RATES = [0, 1, 2, 5, 10];
export const RATE_LABELS = {0: 'Frozen', 1: 'Real time', 2: '2× faster', 5: '5× faster', 10: '10× faster'};

// Sunrise and sunset hold at the same hours in every biome; only the noon
// height changes. Real day length swings with latitude and season, but varying
// it here would land a fixed preset ("golden hour") somewhere different in each
// biome, for a difference nobody would notice and a control nobody could aim.
export const SUNRISE = 6, SUNSET = 19.5;

// Hours, not phases: a preset has to land somewhere you can point at. Dusk sits
// just inside sunset rather than past it, where the sun is already properly down
// and the label would be lying.
export const PRESETS = [
 ['Dawn', 6.15], ['Morning', 8.5], ['Midday', 12.75],
 ['Afternoon', 15.5], ['Golden hour', 18.9], ['Dusk', 19.45], ['Night', 23],
];

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a || 1e-6), 0, 1); return t * t * (3 - 2 * t); };
export const wrapHour = h => ((h % 24) + 24) % 24;

// The biome's `sun` field used to be a fixed elevation held all day. It becomes
// the noon peak instead, lifted into a range a real midday reaches -- otherwise
// autumn's 19 would read as permanent dusk rather than as the low northern
// light it is meant to be.
export const peakElevation = biomeSun => 35 + biomeSun * .6;

// Where the old renderer actually put the sun. It built (-.6, sin(e), -.5) and
// then normalised, which quietly raised the angle: pnw's 28 landed nearer 31.
// Reproducing the true figure is what lets a biome's default hour match the
// light it has always had.
export const legacyElevation = biomeSun =>
 Math.atan2(Math.sin(biomeSun * Math.PI / 180), Math.hypot(.6, .5)) * 180 / Math.PI;

// Day runs phase 0..PI, night PI..2PI. Both halves end on sin = 0, so elevation
// is continuous through sunrise and sunset however unequal the two spans are.
export function solarPhase(hour) {
 const h = wrapHour(hour), day = SUNSET - SUNRISE;
 if (h >= SUNRISE && h < SUNSET) return (h - SUNRISE) / day * Math.PI;
 const since = h >= SUNSET ? h - SUNSET : h + 24 - SUNSET;
 return Math.PI + since / (24 - day) * Math.PI;
}

// Hour whose phase puts the sun at a given elevation, taking the afternoon
// solution. Used to give each biome a default hour that reproduces the light it
// shipped with, so nobody's course changes until they move the slider.
export function hourForElevation(elevation, peak) {
 const phase = Math.PI - Math.asin(clamp(elevation / peak, -1, 1));
 return SUNRISE + phase / Math.PI * (SUNSET - SUNRISE);
}

export const defaultHour = biomeSun => hourForElevation(legacyElevation(biomeSun), peakElevation(biomeSun));

// Azimuth sweeps east through south to west across the day and carries on
// round through the night, so shadows rake one way at breakfast and the other
// way at supper. That sweep is most of what sells a moving sun.
const directionAt = (phase, elevation) => {
 const az = (90 + phase / Math.PI * 180) * Math.PI / 180, el = elevation * Math.PI / 180;
 return new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
};

const SUN_HIGH = new T.Color('#fff0d6'), SUN_WARM = new T.Color('#ffb168'), SUN_LOW = new T.Color('#ff7a42');
const MOON = new T.Color('#b9cdf2');
// How far ahead of the moonlight's arc a drawn moon runs, in phase (radians of
// the night's half-turn; the night is ~10.5 h, so .3 is about 1.25 h).
const MOON_LEAD = .3;
// What the air is pulled toward, and how far. Returned as a tint rather than as
// finished colours so the renderer keeps its own daytime palette as the base:
// the biome sky, the fog and the hemisphere light all start somewhere different
// and all have to come back to exactly where they started by morning.
const DUSK = new T.Color('#e8925c'), NIGHT = new T.Color('#16233f'), GROUND_NIGHT = new T.Color('#1b2334');
// THE TWILIGHT BETWEEN THEM (the cartoon overhaul's lighting, round 3): straight
// from orange to navy, the half-way air was a muddy brown-grey -- every dusk
// capture read as dirt. Half-way is lavender now, the blue hour of the painted
// references, and the luminance still only falls (.385, .213, .015).
const TWILIGHT = new T.Color('#8a77a8');
// The sky and the ground do NOT take the same dusk colour, and using one for
// both was the bug behind tall grass glowing after sunset.
//
// DUSK is a lit sky: luminance .385, more than twice the daytime hemisphere
// ground colour (#777855, .180). Mixing the ground toward it made bounce light
// BRIGHTER as the sun went down -- 62% above its noon value just before sunset.
// Bounce only ever diminishes: the ground is going dark, not catching fire.
//
// It showed only on upright surfaces because a vertical normal draws about half
// its hemisphere light from the ground colour and a flat one draws none. Same
// material, same light, same frame -- the short grass was fine and the tall
// grass beside it glowed, which is the signature of this and nothing else.
const DUSK_GROUND = new T.Color('#6b4526');

const mix = (a, b, t) => a.clone().lerp(b, t);
const luminance = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;

// THE EVENING FILL (piece 2 of the 1.0 work, step B1, 3 December 2026). At a
// low sun the hemisphere's SKY half -- the only light inside a cast shadow --
// went toward DUSK, an orange as warm as the sun's own, so evening shade was
// the sunlit side's colour made darker. Now, as the sun drops, that half is
// pulled toward the landscape's cool shade hue (biomes.js `light.shade`, the
// colour the toon ramp's dark steps already lean to), and its value rises: 1 at
// 15 degrees, the option's `gain` by 3 degrees (eased), back to 1 as the sun
// goes under (by `nightness`, so a night is exactly today's night).
//
// - The rise is in the COLOUR, never `hemi.intensity`: that scales the ground
//   bounce too, and a rising bounce is the tall-grass glow recorded above.
//   The ground half, the bounce, is untouched and still only falls.
// - The pull sets the hue only. The colour is then scaled so its luminance is
//   today's times the gain: the shade colours are far darker than the sky
//   half (#7f93b0 against #cce5ff), and a plain mix toward one would dim the
//   shade further -- the opposite of the point.
// - Nothing moves with the sun 25 degrees up or higher (the owner's midday
//   look): both weights are exactly 0 there, and `hemiSky` then does the old
//   arithmetic, step for step.
// - No light is added (a light count change rebuilds every program) and the
//   exposure is not touched (the Godot dead end: the fill lit the shade, not
//   exposure).
//
// Three strengths were built and one line chooses (`FILL`). THE OWNER PICKED
// MEDIUM from pictures of all three beside 0.9.25 (3 December 2026, "B:
// medium"); the others stay for a capture build to switch to.
// `off` is the light before this, to the last digit. PLACED, all of them: the gains
// 1.12 / 1.25 / 1.4 and pulls .5 / .75 / 1 are the plan's guesses, and the
// anchors 25, 15 and 3 degrees were chosen, not measured.
//
// `hold` is the light after sunset (DUSK_HOLD_TO below): the share of the
// golden-hour shade held through twilight. `off` holds nothing and keeps the
// old arithmetic; the strengths all hold the owner's half. (Between the
// horizon and DUSK_END `off`'s colour is still not the colour before the
// hold, because the air's `tint` it mixes toward turns to night later for
// every option. Outside that band it is the old light to the last digit.)
export const EVENING_FILL = {
 off: {gain: 1, pull: 0, hold: 0},
 mild: {gain: 1.12, pull: .5, hold: .5},
 medium: {gain: 1.25, pull: .75, hold: .5},
 strong: {gain: 1.4, pull: 1, hold: .5},
};
export const FILL = EVENING_FILL.medium;
// A landscape with no `light` record (biomes.js TRAITS default `light: null`)
// is pulled toward this, the cool of the midwest and parkland records. PLACED.
export const FILL_COOL = '#8494bc';
// Elevations, degrees: the pull starts at FILL_FROM and is whole by FILL_FULL;
// the value starts rising at FILL_FULL and peaks at FILL_PEAK.
export const FILL_FROM = 25, FILL_FULL = 15, FILL_PEAK = 3;
const fillOption = f => typeof f === 'string' ? EVENING_FILL[f] ?? FILL : f && Number.isFinite(f.gain) && Number.isFinite(f.pull) ? f : FILL;

// THE LIGHT AFTER SUNSET (piece 2 of the 1.0 work, the dusk trial; THE OWNER
// PICKED C2 from a strip of hours beside today's game, 3 December 2026, 8:51
// pm: "C2: course stays readable, sky stays twilight, never brighter than
// sunset"). Before it the shade's light fell from 52% of its golden-hour
// value at sunset to 17% two degrees under and 1% by three and a half: the
// course went nearly black just after sunset, darker than at night under
// the moon. Now, below the horizon:
//
// - The shade's light AS SHOWN (sky half x hemiScale x the night's exposure
//   lift) is held at no less than the option's `hold` of its golden-hour
//   value, down to DUSK_HOLD_TO, then eased to the old night by DUSK_END. It
//   is a floor: where the old light is brighter, the old light stands, so
//   nothing is ever brighter than sunset. The exposure is divided out (the
//   trial's B and C, without it, read brighter at twilight than at sunset).
// - The cool fill's hue is held at the option's whole pull to the same end.
// - The dome, fog, water, mist and clouds (`tint`) turn to night by DUSK_END
//   instead of by three and a half under, so a readable course sits under a
//   twilight sky, not a night one (the trial's B: a lit course under a navy
//   sky, its clouds' undersides lit against it).
// - Unchanged: `tintAmount`, `nightness`, `groundTint`, `hemiScale` and
//   `hemi.intensity`, so the ground bounce still only falls (the tall-grass
//   glow below). All of it joins the old light between DUSK_JOIN and
//   DUSK_JOINED, so from the horizon up the light is the old light exactly,
//   and from DUSK_END down a night is the old night exactly.
//
// Elevations in degrees, all PLACED (the trial's guesses, picked by eye from
// pictures, not measured): joined between 0 and 1.5 under, held to 3.5 under,
// back to the old night by 6 under (civil twilight's end). DUSK_REFERENCE is
// the golden hour the held share is a share of, the sun 5 degrees up.
export const DUSK_JOIN = 0, DUSK_JOINED = -1.5, DUSK_HOLD_TO = -3.5, DUSK_END = -6, DUSK_REFERENCE = 5;
// The shade's light as shown at DUSK_REFERENCE, before any hold, for this sky
// base and fill option: what the held share is a share of.
const referenceShade = (base, f) => {
 const e = DUSK_REFERENCE, warmth = 1 - smoothstep(1, 26, e), gain = 1 + (f.gain - 1) * smoothstep(FILL_FULL, FILL_PEAK, e);
 return luminance(base.clone().lerp(DUSK, warmth * .55)) * gain * (.30 + .70 * smoothstep(-5, 7, e)) * (1 + .22 * (1 - smoothstep(-5, 7, e)));
};

// TREE CROWNS THAT GLOW AT A LOW SUN (piece 2 of the 1.0 work, step B2:
// docs/RESEARCH.md, *Step B2: crowns that glow at a low sun*). ON IN THE GAME,
// on every tier, at the owner's pick of 5 December 2026 from pictures: "B:
// Bolder 1, brighter leaves". Facing a low sun, a painted crown standing
// between the eye and the sun has its ramp coordinate pulled up over its
// outer part, as if the sun were on it, and the sun's light on the leaf made
// brighter there: the crown's own green, strongest at the silhouette, dark at
// the core. It passes the crown's sunlit side ON PURPOSE: the design's first
// ceiling (never brighter than the sunlit side) left about 7 levels of 255
// and read as nothing (docs/RESEARCH.md, *Why the trial was faint, and three
// bolder candidates*). Passed over in the same pictures: mild, medium and
// strong (that first ceiling), bold2 (light through the leaves) and bold3
// (a golden edge).
//
// The curve, degrees of sun, all PLACED (the plan's choice, not measured or
// published): nothing from GLOW_FROM up, whole by GLOW_FULL, held whole down
// to GLOW_HOLD, gone again at GLOW_END (the horizon), and nothing while the
// sun is down (`solarState` gives 0 when `!sunUp`, so the moon never glows a
// crown and the light after sunset carries none). Dawn takes the same heights.
export const GLOW_FROM = 20, GLOW_FULL = 6, GLOW_HOLD = 2, GLOW_END = 0;
export const crownGlow = elevation => smoothstep(GLOW_FROM, GLOW_FULL, elevation) * smoothstep(GLOW_END, GLOW_HOLD, elevation);
// The glow's numbers, the owner's pick ("Bolder 1"), all PLACED: picked by
// eye from pictures on 5 December 2026, not measured or published.
//   CROWN_GLOW_CEIL       the ramp coordinate the pull goes toward (1: the
//                         top of the ramp, the sunlit side)
//   CROWN_GLOW_BEHIND_POW behind's power: how narrow the angle to the sun it
//                         shows in (a whole number: the shader multiplies)
//   CROWN_GLOW_EDGE_POW   edge's power: how fast it falls from the silhouette
//                         toward the middle (a whole number, as above)
//   CROWN_GLOW_GAIN       the sun's term on the leaf times (1 + gain x w)
export const CROWN_GLOW_CEIL = 1, CROWN_GLOW_BEHIND_POW = 2, CROWN_GLOW_EDGE_POW = 1, CROWN_GLOW_GAIN = 1.5;
// The shader's numbers at one pixel, in JavaScript, for the tests
// (textures.js CROWN_GLOW_GLSL works the same): `base` the unglowed ramp
// coordinate (N.L x .5 + .5), `glow` crownGlow's 0 to 1, `behind` how far the
// sun stands behind the crown (the view direction against the light, 0 to 1),
// `edge` 1 - N.V (1 at the silhouette). Gives `w` the weight, `coord` the
// ramp coordinate and `gain` what the sun's term on the leaf is multiplied
// by. A pull, not a floor: a floor of ceil x edge^2 rose above `base` only on
// the outer few percent of a round crown (found in review, before any shader
// was written).
export function crownGlowAt(base, glow, behind, edge) {
 const w = glow * Math.max(behind, 0) ** CROWN_GLOW_BEHIND_POW * Math.max(edge, 0) ** CROWN_GLOW_EDGE_POW;
 return {w, coord: base + (Math.max(base, CROWN_GLOW_CEIL) - base) * w, gain: 1 + CROWN_GLOW_GAIN * w};
}

// The hemisphere's sky colour for one instant, written into `out`: the base
// (renderer.js hemiSkyBase) pulled toward the air's tint as it always was,
// then -- only where the evening fill or the hold after sunset is at work --
// its hue moved toward the cool fill and its value lifted. The renderer
// applies exactly this.
export function hemiSky(base, s, out = new T.Color()) {
 out.copy(base).lerp(s.tint, s.tintAmount);
 if (!(s.fillShare > 0) && (s.fillGain ?? 1) === 1 && !(s.duskFloor > 0)) return out;
 const today = luminance(out);
 let target = today * s.fillGain;
 // The hold after sunset: a floor on the light as shown, so the hemisphere's
 // scale and the night's exposure lift are divided out of it.
 if (s.duskFloor > 0) target = Math.max(target, s.duskFloor * referenceShade(base, s.fill || FILL) / (s.hemiScale * s.exposureScale));
 out.copy(base).lerp(s.fillTint, s.tintAmount);
 return out.multiplyScalar(target / Math.max(luminance(out), 1e-6));
}

// Everything the renderer needs for one instant, derived from sun elevation
// rather than from the clock. Keying off elevation means a biome with a high
// noon and one with a low noon both get a correct dusk without a special case.
//
// `shade` (the landscape's `light.shade`) and `fill` (an EVENING_FILL option or
// its key) only shape the evening fill; a caller that passes neither gets the
// fallback cool and the chosen FILL.
export function solarState(hour, biomeSun, shade = null, fill = FILL) {
 const peak = peakElevation(biomeSun), phase = solarPhase(hour);
 const elevation = Math.sin(phase) * peak;
 // The moon rides the opposite half of the same arc, so it is up exactly when
 // the sun is down and no second clock is needed.
 const moonPhase = phase + Math.PI, moonElevation = Math.sin(moonPhase) * peak * .8;

 const dayness = smoothstep(-5, 7, elevation);
 // Warmth follows how much atmosphere the light is crossing: strongest on the
 // horizon, gone by the time the sun is properly up.
 const warmth = 1 - smoothstep(1, 26, elevation);
 const night = 1 - dayness;

 const sunUp = elevation > moonElevation;

 // Warm first, then blue: the air goes orange as the sun drops and only turns
 // over to night once it is properly down, which is the order it happens in.
 //
 // The warm half tracks warmth alone. Scaling it by night as well -- the first
 // thing I tried -- cancelled the sunset out, because the air is at its most
 // orange while it is still unmistakably day.
 //
 // The cold half is keyed straight off elevation rather than through dayness.
 // dayness only bottoms out five degrees under the horizon, which left a band
 // just below it where the sun had stopped contributing entirely but the ambient
 // was still at dusk brightness and dusk colour. Flat ground went dark on cue;
 // anything standing upright stayed lit, because a vertical surface draws about
 // half its hemisphere light from the ground colour and that colour was still a
 // lit warm brown. Tall links grass showed it worst -- a field of bright gold
 // blades over black turf -- while the near-flat short grass beside it looked
 // fine, which is exactly the tell for a hemisphere-ground problem.
 // Finishes by three and a half degrees under. Civil twilight runs to six, but
 // this is a cartoon sky over a dark course, not an atmosphere sim: holding any
 // dusk warmth past about three degrees leaves the sky reading as night while
 // the ambient is still lighting upright surfaces for a sunset that is over.
 // That reasoning still governs the GROUND half (`groundTint`, `tintAmount`),
 // which is why both stay on `nightness`. The sky's own colour, `tint`, now
 // turns to night by DUSK_END (the light after sunset, above), because the
 // course is now lit through the twilight and the sky has to agree with it.
 const nightness = smoothstep(1.5, -3.5, elevation);
 // 0 from DUSK_JOIN up, 1 from DUSK_JOINED down: how far the light after
 // sunset has taken over from the old light.
 const join = smoothstep(DUSK_JOIN, DUSK_JOINED, elevation);
 // 1 down to DUSK_HOLD_TO, 0 by DUSK_END: how much of the hold is left.
 const held = smoothstep(DUSK_END, DUSK_HOLD_TO, elevation);
 const skyNight = nightness + (smoothstep(1.5, DUSK_END, elevation) - nightness) * join;
 const tint = skyNight < .5 ? mix(DUSK, TWILIGHT, skyNight * 2) : mix(TWILIGHT, NIGHT, skyNight * 2 - 1);
 // Reaches a full 1. The old ceiling of .92 left eight percent of the daytime
 // sky blue mixed into the ambient permanently, so night never quite arrived.
 const tintAmount = Math.max(warmth * .55, nightness);
 // The evening fill (EVENING_FILL above). The gain is exactly 1 from FILL_FROM
 // up and once nightness is 1; the hue's pull is 0 from FILL_FROM up and from
 // DUSK_END down, held at the option's whole pull through the twilight.
 const f = fillOption(fill), evening = 1 - nightness;
 const pullBefore = f.pull * smoothstep(FILL_FROM, FILL_FULL, elevation) * evening;
 const fillShare = pullBefore + (f.pull * held - pullBefore) * join;
 const fillGain = 1 + (f.gain - 1) * smoothstep(FILL_FULL, FILL_PEAK, elevation) * evening;
 const fillTint = fillShare > 0 ? mix(tint, new T.Color(shade || FILL_COOL), fillShare) : tint;
 // The hold after sunset, as a share of golden hour's shade (hemiSky applies
 // it). Off from the horizon up, where the old light is higher anyway (52% of
 // golden hour at sunset), so the day keeps its exact arithmetic.
 const duskFloor = elevation < DUSK_JOIN ? (f.hold ?? 0) * held : 0;

 return {
  hour: wrapHour(hour), phase, elevation, moonElevation, dayness, warmth, sunUp, nightness,
  // The key light is whichever body is higher. They swap within a degree or two
  // of the horizon, where both are near zero intensity, so it is not a pop.
  direction: sunUp ? directionAt(phase, elevation) : directionAt(moonPhase, moonElevation),
  // The key light is tinted from whatever colour the renderer already uses, so
  // a biome that ships a warm sun -- autumn's #ffcc8e -- keeps it, and reddens
  // from there rather than being overwritten by a generic one.
  keyTint: sunUp ? (warmth < .5 ? mix(SUN_HIGH, SUN_WARM, warmth * 2) : mix(SUN_WARM, SUN_LOW, (warmth - .5) * 2)) : MOON.clone(),
  keyTintAmount: sunUp ? warmth : 1,
  // Scale, not an absolute: at full day this is exactly 1, so the default hour
  // reproduces the light the renderer has always had. Moonlight is not a dim
  // sun -- cool, soft, about an eighth as bright -- so it is its own number.
  keyScale: sunUp ? dayness : 0,
  moonIntensity: sunUp ? 0 : .34 * smoothstep(-2, 10, moonElevation),
  tint, tintAmount,
  // The hemisphere's sky half only (hemiSky); the dome, fog, water and mist
  // keep `tint` and `tintAmount`. `fill` is the option, for hemiSky's
  // reference; `duskFloor` the hold after sunset.
  fillTint, fillShare, fillGain, duskFloor, fill: f,
  groundTint: mix(DUSK_GROUND, GROUND_NIGHT, nightness),
  // Also a scale reaching exactly 1 by day. Ambient never falls to zero: a
  // course you cannot read is a bug, not a mood, and the glow ball only solves
  // finding the ball.
  hemiScale: .30 + .70 * dayness,
  // Opening up after dark keeps dusk moody rather than merely dim.
  exposureScale: 1 + .22 * night,
  // Crossfaded so twilight is not a switch. Drives stars and the heavier night
  // mist.
  starness: smoothstep(2, -6, elevation),
  // Where a DRAWN moon sits (a biome's `moon`). Not the moonlight's own arc:
  // that one only clears the horizon once the sun is down, and a harvest moon
  // is the one hanging low and huge in the east while the sun sets. So the
  // disc runs MOON_LEAD ahead -- about an hour and a quarter -- and is already
  // some ten degrees up at sunset. The price: late at night the disc stands a
  // little away from where the moonlight's shadows come from.
  moonDiscDirection: directionAt(moonPhase + MOON_LEAD, Math.sin(moonPhase + MOON_LEAD) * peak * .8),
  moonDiscElevation: Math.sin(moonPhase + MOON_LEAD) * peak * .8,
  // When artificial light is wanted. Comes up earlier than starness on purpose:
  // you reach for a light while there is still colour in the sky, well before
  // the first star shows.
  lamplight: smoothstep(10, -2, elevation),
  // How much a crown between the eye and a low sun glows (crownGlow above):
  // 0 to 1, and 0 whenever the key light is the moon. The renderer writes it
  // into the crowns' one uniform every frame (textures.js rimLit).
  crownGlow: sunUp ? crownGlow(elevation) : 0,
 };
}

// The night sky turns once a day, around the celestial pole rather than around
// straight up: a vertical axis would spin the stars about the zenith like a
// planetarium parked at the north pole. Tilting it toward north puts the stars
// on the same east-to-west arc the sun takes, which is what it looks like from
// anywhere people actually play golf.
//
// Kept here rather than in the shader so it is one testable number, and so the
// period stays tied to the same 24 hours the sun uses. Negative because the sky
// wheels the same way the sun travels.
export const starRotation = hour => -wrapHour(hour) / 24 * Math.PI * 2;

// North is +Z in the sun path above, so the pole leans that way, lifted to a
// mid-latitude. Already unit length.
export const STAR_AXIS = [0, .7071, .7071];

// How much mist the ground is holding, on a scale of 0 to 1.
//
// Keyed off the clock rather than off sun elevation, unlike everything else
// here, because mist is a story about heat rather than about light. The ground
// radiates warmth away through the night, the air over it reaches dew point
// before dawn, and then the first hours of sun burn it off. That schedule is
// about hours since sunrise, not about how high the sun happens to be.
export function mistAmount(hour) {
 const h = wrapHour(hour);
 // Burning off: thickest right at first light, gone a few hours later.
 const sinceSunrise = wrapHour(h - SUNRISE);
 const burningOff = 1 - smoothstep(.4, 3.2, sinceSunrise);
 // Re-forming: nothing at sunset, building through the night.
 const nightLength = 24 - (SUNSET - SUNRISE);
 const sinceSunset = wrapHour(h - SUNSET);
 const forming = sinceSunset <= nightLength ? smoothstep(0, nightLength * .7, sinceSunset) : 0;
 return Math.max(burningOff, forming);
}

export function formatClock(hour) {
 // Round to whole minutes first. Taking the fraction and flooring it reads 6.15
 // as 6:08, because .15 of an hour is 8.999999999999995 minutes in binary.
 const total = Math.round(wrapHour(hour) * 60) % 1440;
 const whole = Math.floor(total / 60), minute = total % 60;
 return `${whole % 12 === 0 ? 12 : whole % 12}:${String(minute).padStart(2, '0')} ${whole < 12 ? 'AM' : 'PM'}`;
}

export function phaseName(state) {
 if (state.elevation < -3) return 'night';
 if (state.elevation < 8) return state.phase < Math.PI / 2 ? 'dawn' : 'dusk';
 return 'day';
}

export const PHASE_ICONS = {dawn: 'sunrise', day: 'sun', dusk: 'sunset', night: 'moon'};

const clean = t => ({
 hour: Number.isFinite(t?.hour) ? wrapHour(t.hour) : null,
 rate: TIME_RATES.includes(t?.rate) ? t.rate : 1,
 syncToLocal: !!t?.syncToLocal,
 // On by default, and not only because it looks good: a white ball on an unlit
 // course at midnight cannot be found. The glow is what makes night playable.
 glowBall: t?.glowBall !== false,
 // Off by default. Floodlit golf is a deliberate thing to ask for, not what a
 // course looks like, and the poles are a skyline change as much as a lighting
 // one -- nothing is shown and nothing is lit until it is switched on.
 floodlights: !!t?.floodlights,
 // On by default: the haze is what gives distance its depth, and a course
 // without it reads as a diorama. This is the first weather control rather than
 // a lighting one -- when there are more of them they belong together.
 fog: t?.fog !== false,
 // The two strength sliders, as multiples of the tuned brightness: 0 to 2, 1
 // being exactly what Fairway drew before they existed.
 floodStrength: strength(t?.floodStrength),
 glowStrength: strength(t?.glowStrength),
});
function strength(v) {
 return Number.isFinite(v) ? Math.max(0, Math.min(2, v)) : 1;
}

export function loadDaylight() {
 try {
  return clean(JSON.parse(localStorage.getItem(KEY) || 'null'));
 } catch {
  return clean(null);
 }
}

export function saveDaylight(t) {
 const next = clean(t);
 try {
  localStorage.setItem(KEY, JSON.stringify(next));
 } catch {}
 return next;
}

export const localHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };

// Advance the clock. Rate is a multiplier on real time, so rate 1 moves the
// hour by dt seconds. Rate 0 holds.
export const advance = (hour, rate, dt) => wrapHour(hour + rate * dt / 3600);

// The hours the main menu shows its showcase hole at, and whether each is dark
// enough to want the floodlights on.
//
// The menu is a shop window: it should show a hole at a flattering and DIFFERENT
// time each visit. It used to inherit the player's clock, so somebody who had
// been putting at one in the morning saw nothing but dark holes from then on --
// and once floodlights existed, nothing but dark FLOODLIT holes.
//
// DAYLIGHT ONLY, dawn to golden hour (the owner, 30 September). There were
// three night slots and a dusk one, so a floodlit hole came round as one of the
// looks -- but a dark hole is a poor first picture, and the floodlit shaders
// were built on the starting screen for it. A player who wants night sets the
// clock once in a round. The second element stays (whether the hour is dark
// enough for the floodlights) so a night slot can come back as a decision
// rather than as a code change.
export const MENU_HOURS = [
 [6.4, false], [7.3, false], [8.2, false], [10.5, false], [12.6, false],
 [13.9, false], [15.1, false], [16.5, false], [17.8, false],
];
// Takes a number in [0,1) rather than a seed, so the caller owns the stream and
// this stays testable without pulling the generator in.
export const showcaseHour = r => MENU_HOURS[Math.min(MENU_HOURS.length - 1, Math.floor(r * MENU_HOURS.length))];

// The hour a round starts at. Never null: an unset hour reads as 0:00 everywhere
// it is used (wrapHour(null) is 0), and only a fresh build gives the renderer the
// chance to swap it for a biome default -- so a round that keeps the world it was
// handed, Endless adopting the menu's hole, started at midnight on any device
// whose clock had never been set (16 October 2026).
//
// - "Start at my local time" wins over everything: the player chose it.
// - Endless adopting the menu's hole keeps the hour that hole is shown at
//   (`showcase`), so the hole you picked is the hole you play, in the same light
//   -- there is no loading screen to hide a jump to some other hour.
// - Anything else -- a course from Play, Surprise me, the studio, an endless run
//   that grows its first hole (a replay, or Endless chosen during a round) --
//   starts at midday (the owner, 30 September). The grown endless run is PLACED:
//   nothing decided it, and it was following the player's old clock.
export const roundHour = (syncToLocal, local, showcase = null) =>
 syncToLocal ? local : Number.isFinite(showcase) ? showcase : 12;
