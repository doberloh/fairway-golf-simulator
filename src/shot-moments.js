// THE SHOT'S MOMENTS: SAND AND WATER (Fairway 1.0, piece 5, part 1), TURF
// AND THE DIVOT, AND THE FLAGSTICK SHAKING (part 2a).
//
// What a strike or a ball meeting the ground or water throws up, decided here
// and drawn by shot-visuals.js. Pure: no DOM, no three.js, an injected random
// source, so a Node test can hold every number.
//
// A moment is a plan: particles with a launch velocity (metres a second, in
// the world's own axes, x east-ish and z the hole's frame turned by its
// rotation -- whatever frame `heading` is given in), each with its own life,
// plus rings that grow on the water. Where a particle is at an age is
// `particleAt`; nothing here holds state.
//
// EVERY NUMBER IS PLACED (RESEARCH.md, *The shot's moments*): no source gives
// a cartoon sand blast's grain count. The session tunes them after seeing
// pictures, so they all live in this one table (tests/sand-water-moments.test.mjs
// and tests/turf-moments.test.mjs hold them; tests/shot-moments.test.mjs is the
// shot card's, older).
import {CUP} from './cup.js';
export const GRAVITY = 9.81;
export const MOMENTS = {
 // A strike from a bunker: a fan of sand about the aim, and a little dust.
 blast: {
  // More and larger (the owner, 16 December 2026: "throw more sand on a
  // bunker shot, so it shows better from the shot's own camera"): 90 grains
  // of .085 m and 10 dust dots of .42 m were lost on pale sand from there.
  grains: 150, dot: .14, fan: 34, upMin: 40, upMax: 72,
  // The fastest grain is never under `speedTopMin`: a greenside splash shot
  // sends the ball off slowly and throws the most sand of any, so the blast
  // must not shrink with the ball's speed (the session, from the pictures of
  // a 20 m bunker shot, 15 December 2026).
  speedMin: 3, speedBallShare: .16, speedExtraMax: 7, speedTopMin: 9,
  life: 1.7, fade: .3,
  dust: 16, dustDot: .6, dustDrift: [.6, 2.3], dustRise: [.4, 1.4], dustLife: 1.8, dustOpacity: .35,
 },
 // WATER AT NIGHT (the owner, the same day: "dim the drops and rings at
 // night"). Drops and rings are flat colour with no light on them, so on the
 // night's black water they shone white. Their colour is multiplied by this
 // at full night, by nothing in daylight (`waterTint`).
 waterNight: '#5f7396',
 // A ball landing in sand: a smaller crown thrown all round.
 sandLand: {
  minSpeed: 3, grainsBase: 10, grainsPerSpeed: 2, grainsMin: 16, grainsMax: 48,
  upMin: 45, upMax: 78, speedMin: 1.5, speedShare: .25, speedMax: 6,
  life: .9, fade: .3, dust: 6,
 },
 // A ball landing in water: a crown of drops and rings on the surface.
 splash: {
  minSpeed: 4, dropsBase: 24, dropsPerSpeed: 2.2, dropsMin: 32, dropsMax: 80,
  upMin: 62, upMax: 88, speedMin: 2.5, speedShare: .3, speedMax: 9.5,
  life: 1.9, fade: .3,
  rings: 3, ringsLow: 2, ringGap: .28, ringFrom: .25, ringToBase: 2.6, ringToShare: .1, ringToMax: 6,
  ringLife: 2.6, ringOpacity: .6,
 },
 // A ball rolling in slowly: a few low drops and one small ring.
 plop: {
  drops: 10, upMin: 55, upMax: 80, speedMin: .8, speedMax: 2, life: .6, fade: .2,
  rings: 1, ringFrom: .15, ringTo: 1.8, ringLife: 1.6, ringOpacity: .5,
 },
 // GRAIN SHADES, so sand shows against sand: each grain is dark (the sand
 // colour times `dark`), the sand colour itself, or light (mixed `light` of
 // the way to white), in these shares. Dust is the sand mixed `dust` to white.
 // (Light was .5 and dust .45 until 16 December 2026: with more of both, the
 // blast read as steam. Flat colour with no light on it already draws paler
 // than the lit sand under it.)
 shades: {darkShare: .4, sandShare: .3, dark: .55, light: .25, dust: 0},
 // A ring's band on the water, in metres, thins as it grows: base plus a
 // share of its radius (a mesh simply scaled would end as a fat band).
 ringBand: {base: .1, share: .02},
 // A dot far from the camera is drawn larger so it never falls under this
 // many screen pixels -- up to `seenCap` times its own size.
 seenPx: 2.5, seenCap: 12,
 // PART 2a. A ball landing on grass (5 m/s or more): bits of that grass all
 // round, no dust. The deep grounds (rough, native, heather) throw `deepMore`
 // times as many, darker (the colour times `deepDark`).
 // PART 2c, BOLDER (the owner's question q-p5-turf-look, option B): first
 // 6 + 0.7 a m/s bits (8 to 28) at 0.8 to 4.5 m/s fading over 0.3 s, in the
 // ground's own colour, 0.11 m across -- faint from 8 m, and from a wedge's
 // own landing camera hardly there; at 0.15 s the slowest had already gone
 // and most of the rest were fading. Now more bits, thrown faster (so higher
 // and alive at 0.15 s), fading over their last `fade` s, `dot` metres across
 // and never under `seenPx` pixels, each a 'puff' bit: its ground's colour
 // mixed `strawMix` of the way to `straw` (a pale dry-grass tint: lighter,
 // never white) in the shades of `puffShades` -- the deep grounds' no longer
 // darkened by `deepDark` (it stays for their torn grass). Grass, the deep grounds and
 // the green only; hardpan, pine straw and leaves keep the first look.
 // (Tried first: '#e2dc9c' at .35, which from 8 m read as a cream cluster,
 // sand rather than grass.)
 turfLand: {
  minSpeed: 5, bitsBase: 10, bitsPerSpeed: 1, bitsMin: 12, bitsMax: 40,
  upMin: 45, upMax: 80, speedMin: 1.6, speedShare: .2, speedMax: 5.5,
  life: 1.2, fade: .15, deepMore: 1.25, deepDark: .6,
  dot: .15, seenPx: 7, straw: '#d8e29a', strawMix: .2,
 },
 // The puff bits' shades: few dark, most the mixed colour, the rest lighter
 // still (brightened, same hue, as grassShades).
 puffShades: {darkShare: .15, sandShare: .5, dark: .8, light: 0, lightMul: 1.3, dust: .4},
 // A ball landing on the green: a very small puff, still the smallest (first
 // 4 + 0.25 a m/s bits, 6 to 10, at 0.6 to 2.2 m/s, the grass's 0.11 m).
 greenLand: {bitsBase: 6, bitsPerSpeed: .3, bitsMin: 8, bitsMax: 14, speedMin: 1.3, speedShare: .1, speedMax: 3, dot: .13, seenPx: 6},
 // Hardpan, pine straw, leaves: the grass landing's bits in the ground's
 // tint and a small dust puff of it. `dustMix`: how far the dust goes toward
 // white (sand's own was then .45, which on brown pine straw drew a
 // white blob from 8 m). They keep part 2a's numbers (`bitsBase` to
 // `fade`): they read already.
 looseLand: {dust: 4, dustMix: .12, bitsBase: 6, bitsPerSpeed: .7, bitsMin: 8, bitsMax: 28, speedMin: .8, speedShare: .14, speedMax: 4.5, life: 1.1, fade: .3},
 // A green contact this near the pin (horizontally, metres) may be the cup's
 // own: no puff. cup.js runs from the ball's place one physics step (1/240 s)
 // before it reaches the hole, so that far out at the ball's speed, and hands
 // it back at CUP.zone going away; 0.15 m past CUP.zone (0.26 m in all)
 // covers a ball arriving at up to about 46 m/s along the ground.
 cupNear: CUP.zone + .15,
 // A full iron or wedge from short grass (20 m/s or more): about 36 bits
 // thrown forward along the aim, a third of them soil, and one flying pelt.
 divot: {
  minSpeed: 20, bits: 36, fan: 22, upMin: 25, upMax: 55, speedMin: 2.5, speedMax: 6,
  life: 1.4, fade: .3, soilShare: 1 / 3,
 },
 // The same strike from rough, native or heather: torn grass, darker, no pelt.
 torn: {bits: 40},
 // From hardpan or pine straw: bits of it and dust, no pelt.
 looseStrike: {bits: 24, dust: 6},
 // THE PELT: a flat piece of turf, `w` across by `len` along the aim and `h`
 // thick, flying `distMin` to `distMax` metres forward within `side` degrees
 // of the aim, launched `upMin` to `upMax` degrees above the line to where it
 // lands, tumbling a whole number of half turns so it lands flat (grass up or
 // soil up), lying `lie` seconds, then shrinking away over `shrink`.
 pelt: {w: .09, len: .16, h: .03, distMin: 2.5, distMax: 4.5, side: 8, upMin: 14, upMax: 24, halfTurnsMin: 3, halfTurnsMax: 6, twist: 25, lie: 1.5, shrink: .3},
 // The soil's colour, and the grass's shades (its own table: sand's light
 // shade, half way to white, is a pale mint on grass).
 soil: '#6a5638',
 // `lightMul`: grass's light shade is its colour brightened, same hue (mixed
 // toward white, in three's linear colour, even 12% read pale grey-pink).
 grassShades: {darkShare: .35, sandShare: .4, dark: .6, light: 0, lightMul: 1.35, dust: .4},
 // Turf is grass-coloured on grass: a far bit is never under `seenPx` pixels
 // (sand's 2.5 read as nothing from the shot's camera, 20 m back), and a far
 // pelt grows up to `peltSeenCap` times so it is never under `peltSeenPx`.
 turfSeenPx: 5, peltSeenPx: 9, peltSeenCap: 2.5,
 // THE STICK SHAKES (part 2a, the cup's moment): a ball striking the
 // flagstick tips it `amp` degrees plus `perSpeed` a m/s of the contact's
 // speed, at most `cap`; a ball rattling into the cup with the stick in, a
 // flat `cupAmp`. A wobble of `hz` about its foot, gone in `life` seconds.
 // `near`: a stick within this many metres (horizontally) of the contact is
 // the one it met. Doubled from the first numbers (1.2, .25, 4, 1.5, .8 s)
 // once looked at: 1.5 degrees was 10 pixels at the top of the stick from
 // 3 m, and about 2 from the chip's own camera. Then slowed and lengthened
 // (5 Hz for 1 s to 3 Hz for 2.5 s): on a real chip the camera is still far
 // back when the ball meets the stick and arrives 0.8 s later, when a 1 s
 // shake was over.
 // `round` (part 2c, the owner's question q-p5-stick-sway, option A): the
 // top goes ROUND its foot (stickLeanAt) instead of to and fro along the
 // line from the ball to the pin -- a chip's camera behind the ball saw that
 // end-on, and in stills of a real chip the sway could not be made out.
 // False is the old to-and-fro (stickShakeAt). The amplitudes then raised
 // half again (from 2.4, .5, 8, 3): on a real chip the camera arrives about
 // 1.5 s after the contact, with a sixth of the lean left, and the stick's
 // top on screen turned back and forth only unevenly under the camera's own
 // drift.
 stickShake: {amp: 3.6, perSpeed: .75, cap: 12, cupAmp: 4.5, hz: 3, life: 2.5, near: .5, round: true},
};
// The grounds. GRASS throws a landing puff and, struck with an iron, a divot;
// DEEP a darker, larger puff and torn grass; LOOSE bits and dust (and LOOSE_STRIKE
// a strike of bits and dust); WASTE (sandy waste) plays as sand in its own
// tint. Everything else (path, road, rock, coral, scree, the cup, the
// flagstick, trees) throws nothing.
export const GRASS = new Set(['fairway', 'tee', 'fringe', 'semi']);
export const DEEP = new Set(['rough', 'native', 'heather']);
export const LOOSE = new Set(['hardpan', 'pinestraw', 'litter']);
export const LOOSE_STRIKE = new Set(['hardpan', 'pinestraw']);
export const SANDY = new Set(['sand', 'waste']);
// An iron or a wedge (clubs.js CLUB_KINDS: `iron3` to `iron9`, `wedge`, `gap`,
// `sand`, `lob`). The 'sand' KIND is the sand wedge, never the sand lie. A
// BARE 'iron' is no kind of the bag's: it is main.js onlineStruck's fallback
// for a kind it will not pass (`/^[a-z]{1,12}$/` turns `wood5` and `hybrid3`
// into 'iron'), so it counts only when the club's `code` is an iron's ('7I')
// or a wedge's ('PW', 'GW', 'SW', 'LW'); with no code (a replay's record) it
// keeps the specks.
const WEDGES = new Set(['wedge', 'gap', 'sand', 'lob']);
export function ironOrWedge(kind, code = '') {
 if (kind === 'iron') return /^([0-9]I|[PGSL]W)$/.test(String(code || ''));
 return typeof kind === 'string' && (/^iron[0-9]$/.test(kind) || WEDGES.has(kind));
}
// The two lighter tiers throw half (rounded up) and a splash has two rings.
export const LIGHT_TIERS = new Set(['low', 'phone']);
const light = tier => LIGHT_TIERS.has(tier);
const half = (n, tier) => light(tier) ? Math.ceil(n / 2) : n;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const RAD = Math.PI / 180;

// How long a particle launched upward at `vy` takes to come back to the level
// it left, capped.
export function flightLife(vy, cap) { return Math.min(cap, Math.max(0, 2 * vy / GRAVITY)); }

// One particle launched at `up` degrees above level along `heading` (radians,
// measured as shot-visuals.js measures the aim: x = sin, z = cos).
function launched(heading, up, speed, cap, fade) {
 const h = Math.cos(up * RAD) * speed, vy = Math.sin(up * RAD) * speed;
 return {vx: Math.sin(heading) * h, vy, vz: Math.cos(heading) * h, life: flightLife(vy, cap), fade};
}
// A grain's shade from one draw `u` in [0, 1): 'dark', 'sand' or 'light'.
// `table`: the sand's shades unless given (grass has its own, `grassShades`).
export function shadeOf(u, table = MOMENTS.shades) {
 const s = table;
 return u < s.darkShare ? 'dark' : u < s.darkShare + s.sandShare ? 'sand' : 'light';
}
// The colour {r, g, b} (0 to 1) a shade draws, from the sand's own colour.
// 'dust' is the dust's mix. Anything else is the colour unchanged.
export function shadeColour({r, g, b}, shade, table = MOMENTS.shades) {
 const s = table, toWhite = t => ({r: lerp(r, 1, t), g: lerp(g, 1, t), b: lerp(b, 1, t)});
 if (shade === 'dark') return {r: r * s.dark, g: g * s.dark, b: b * s.dark};
 if (shade === 'light') return s.lightMul ? {r: Math.min(1, r * s.lightMul), g: Math.min(1, g * s.lightMul), b: Math.min(1, b * s.lightMul)} : toWhite(s.light);
 if (shade === 'dust') return toWhite(s.dust);
 return {r, g, b};
}
// A turf bit's colour {r, g, b}: `ground` (the ground's own colour) or `soil`
// by its tone, the deep grounds' ground darkened by `deepDark`, then its
// shade in the grass's table. A 'puff' bit (a landing on grass, the deep
// grounds or the green; part 2c) is the ground's own colour -- never
// darkened, the deep grounds' too, since the puff is to be lighter than the
// ground -- mixed turfLand.strawMix of the way to `straw` (turfLand.straw as
// the caller draws colours: three's linear colour in shot-visuals), shaded
// in puffShades; with no `straw` given, unmixed.
export function bitColour(ground, soil, {tone, shade} = {}, deep = false, straw = null) {
 if (tone === 'puff') {
  const t = straw ? MOMENTS.turfLand.strawMix : 0;
  const mixed = straw ? {r: lerp(ground.r, straw.r, t), g: lerp(ground.g, straw.g, t), b: lerp(ground.b, straw.b, t)} : ground;
  return shadeColour(mixed, shade, MOMENTS.puffShades);
 }
 const k = MOMENTS.turfLand.deepDark, base = tone === 'soil' ? soil : deep ? {r: ground.r * k, g: ground.g * k, b: ground.b * k} : ground;
 return shadeColour(base, shade, MOMENTS.grassShades);
}
// A ring's band width in metres at `radius`.
export function ringBandAt(radius) { return MOMENTS.ringBand.base + MOMENTS.ringBand.share * Math.max(0, radius); }
// The inner edge of a unit ring scaled to `radius`, so its band is
// ringBandAt(radius) metres wide: never under 0 (a disc while it is tiny).
export function ringInnerAt(radius) { return radius > 0 ? Math.max(0, 1 - ringBandAt(radius) / radius) : 0; }
// What a drop's or a ring's colour is multiplied by: white by day (`dayness`
// 1, daylight.js solarState), `night` (linear r, g, b) when it is 0.
export function waterTint(dayness, night) {
 const d = Number.isFinite(dayness) ? Math.min(1, Math.max(0, dayness)) : 1;
 return {r: lerp(night.r, 1, d), g: lerp(night.g, 1, d), b: lerp(night.b, 1, d)};
}
const shaded = (grain, rng) => { grain.shade = shadeOf(rng()); return grain; };
function dustOf(n, wind, rng) {
 const m = MOMENTS.blast, len = Math.hypot(wind?.x || 0, wind?.z || 0), out = [];
 for (let i = 0; i < n; i++) {
  // With the wind where there is some; otherwise each drifts its own way.
  const a = len > 1e-6 ? Math.atan2(wind.x, wind.z) + (rng() - .5) * .6 : rng() * Math.PI * 2;
  const drift = lerp(m.dustDrift[0], m.dustDrift[1], rng());
  out.push({vx: Math.sin(a) * drift, vy: lerp(m.dustRise[0], m.dustRise[1], rng()), vz: Math.cos(a) * drift, life: m.dustLife, opacity: m.dustOpacity, floats: true});
 }
 return out;
}

// A bit of turf: its tone ('ground', the ground's own colour, or 'soil') then
// its shade in the grass's table, one draw each, after its launch draws.
const toned = (bit, tone, rng, table = MOMENTS.grassShades) => { bit.tone = tone; bit.shade = shadeOf(rng(), table); return bit; };
// `n` bits in a fan of `fan` degrees about `heading`; `soilShare` of them soil.
function fanBits(n, heading, m, rng, soilShare = 0) {
 const out = [];
 for (let i = 0; i < n; i++) {
  const b = launched(heading + (rng() * 2 - 1) * m.fan * RAD, lerp(m.upMin, m.upMax, rng()), lerp(m.speedMin, m.speedMax, rng()), m.life, m.fade);
  out.push(toned(b, soilShare > 0 && rng() < soilShare ? 'soil' : 'ground', rng));
 }
 return out;
}

// THE PELT's flight, decided at the strike (shot-visuals draws it): how far
// along the aim it lands (`dist` metres, `side` degrees off the aim), how long
// it flies (`flight` s: a ballistic arc launched `up` degrees above the line
// to where it lands, so it comes down on the ground there whatever the
// slope), how many half turns it tumbles and its twist about the vertical.
export function peltOf(rng = Math.random) {
 const p = MOMENTS.pelt, dist = lerp(p.distMin, p.distMax, rng()), side = (rng() * 2 - 1) * p.side, up = lerp(p.upMin, p.upMax, rng());
 const flight = Math.sqrt(2 * dist * Math.tan(up * RAD) / GRAVITY), vy = GRAVITY * flight / 2;
 const halfTurns = Math.min(p.halfTurnsMax, p.halfTurnsMin + Math.floor(rng() * (p.halfTurnsMax - p.halfTurnsMin + 1)));
 const twist = (rng() * 2 - 1) * p.twist;
 return {dist, side, up, flight, vy, halfTurns, twist, lie: p.lie, shrink: p.shrink, life: flight + p.lie + p.shrink, w: p.w, len: p.len, h: p.h};
}
// Where the pelt is at `age`: `along` 0 to 1 of the way to where it lands,
// `arc` metres above the straight line there, `roll` radians tumbled (a whole
// number of half turns once down, so it lies flat; `soilUp` when an odd
// number), `scale` 1 until it has lain its time, then to 0. Null past its life.
export function peltAt(pelt, age) {
 if (!pelt || age < 0 || age >= pelt.life) return null;
 const t = Math.min(age, pelt.flight), along = t / pelt.flight;
 const arc = Math.max(0, pelt.vy * t - .5 * GRAVITY * t * t), gone = pelt.flight + pelt.lie;
 return {along, arc, roll: pelt.halfTurns * Math.PI * along, scale: age <= gone ? 1 : Math.max(0, 1 - (age - gone) / pelt.shrink), landed: age >= pelt.flight, soilUp: pelt.halfTurns % 2 === 1};
}

// A STRIKE. A full shot from sand or sandy waste: the sand blast. A full iron
// or wedge (`club`, a clubs.js kind, and its `code`: ironOrWedge) at 20 m/s or more: from short grass the
// divot (bits and a pelt), from rough, native or heather torn grass, from
// hardpan or pine straw bits and dust. A putt, any other club or lie, and a
// softer strike keep the strike's own burst (null).
// `heading` is the aim in radians in the frame the caller draws in.
export function strikeMoment({lie, speed = 0, putt = false, heading = 0, wind = null, club = null, code = ''} = {}, {tier = 'high', rng = Math.random} = {}) {
 if (putt) return null;
 if (SANDY.has(lie)) {
  const m = MOMENTS.blast, top = Math.max(m.speedTopMin, m.speedMin + Math.min(m.speedExtraMax, Math.max(0, speed) * m.speedBallShare));
  const grains = [];
  for (let i = 0, n = half(m.grains, tier); i < n; i++) {
   const h = heading + (rng() * 2 - 1) * m.fan * RAD, up = lerp(m.upMin, m.upMax, rng()), v = lerp(m.speedMin, top, rng());
   grains.push(shaded(launched(h, up, v, m.life, m.fade), rng));
  }
  const dust = dustOf(half(m.dust, tier), wind, rng);
  return {kind: 'sand-blast', material: 'sand', tint: lie, surface: lie, grains, dust, dot: m.dot, dustDot: m.dustDot, rings: [], pelt: null, life: lifeOf(grains, dust, [])};
 }
 if (!ironOrWedge(club, code) || speed < MOMENTS.divot.minSpeed) return null;
 const m = MOMENTS.divot;
 if (GRASS.has(lie)) {
  const grains = fanBits(half(m.bits, tier), heading, m, rng, m.soilShare), pelt = peltOf(rng);
  return {kind: 'divot', material: 'turf', tint: lie, surface: lie, deep: false, grains, dust: [], rings: [], pelt, life: Math.max(lifeOf(grains, [], []), pelt.life)};
 }
 if (DEEP.has(lie)) {
  const grains = fanBits(half(MOMENTS.torn.bits, tier), heading, m, rng);
  return {kind: 'torn-turf', material: 'turf', tint: lie, surface: lie, deep: true, grains, dust: [], rings: [], pelt: null, life: lifeOf(grains, [], [])};
 }
 if (LOOSE_STRIKE.has(lie)) {
  const grains = fanBits(half(MOMENTS.looseStrike.bits, tier), heading, m, rng), dust = dustOf(half(MOMENTS.looseStrike.dust, tier), wind, rng);
  return {kind: 'loose-strike', material: 'turf', tint: lie, surface: lie, deep: false, grains, dust, rings: [], pelt: null, life: lifeOf(grains, dust, [])};
 }
 return null;
}

// A CONTACT from the flight ({t, what, speed, x, y, z}). Sand or sandy waste
// at 3 m/s or more throws a crown; water at 4 m/s or more splashes, slower
// plops (a ball rolling in). Grass, the green and the loose grounds at 5 m/s
// or more throw a puff -- only when `pin` (the hole's pin, the contact's
// frame) is given: cup.js reports the ball meeting the green beside the hole
// as 'green' too, and a green contact within `cupNear` of the pin is the
// cup's, never a landing. Everything else -- canopy, path, rock, the cup,
// the flagstick -- has no moment here.
export function contactMoment(contact, {tier = 'high', rng = Math.random, wind = null, pin = null} = {}) {
 const what = contact?.what, speed = Math.max(0, contact?.speed || 0);
 if (SANDY.has(what)) {
  const m = MOMENTS.sandLand;
  if (speed < m.minSpeed) return null;
  const n = half(clamp(Math.round(m.grainsBase + speed * m.grainsPerSpeed), m.grainsMin, m.grainsMax), tier);
  const top = Math.min(m.speedMax, m.speedMin + speed * m.speedShare), grains = [];
  for (let i = 0; i < n; i++) grains.push(shaded(launched(rng() * Math.PI * 2, lerp(m.upMin, m.upMax, rng()), lerp(m.speedMin, top, rng()), m.life, m.fade), rng));
  const dust = dustOf(half(m.dust, tier), wind, rng);
  return {kind: 'sand-land', material: 'sand', tint: what, surface: what, grains, dust, rings: [], pelt: null, life: lifeOf(grains, dust, [])};
 }
 const green = what === 'green', deep = DEEP.has(what), loose = LOOSE.has(what);
 if (green || deep || loose || GRASS.has(what)) {
  const m = MOMENTS.turfLand;
  if (!pin || speed < m.minSpeed) return null;
  if (green && Math.hypot((contact.x ?? 0) - pin.x, (contact.z ?? 0) - pin.z) < MOMENTS.cupNear) return null;
  // The green's own counts and speeds; the loose grounds part 2a's; grass and
  // the deep grounds turfLand's. Only the loose grounds' bits keep the
  // ground's own tone; the rest are 'puff' bits (bitColour), drawn `dot`
  // metres across, never under `seenPx` pixels.
  const g = green ? MOMENTS.greenLand : loose ? MOMENTS.looseLand : m, life = loose ? g.life : m.life, fade = loose ? g.fade : m.fade;
  let n = clamp(Math.round(g.bitsBase + speed * g.bitsPerSpeed), g.bitsMin, g.bitsMax);
  if (deep) n = Math.round(n * m.deepMore);
  n = half(n, tier);
  const top = Math.min(g.speedMax, g.speedMin + speed * g.speedShare), grains = [];
  for (let i = 0; i < n; i++) grains.push(toned(launched(rng() * Math.PI * 2, lerp(m.upMin, m.upMax, rng()), lerp(g.speedMin, top, rng()), life, fade), loose ? 'ground' : 'puff', rng, loose ? MOMENTS.grassShades : MOMENTS.puffShades));
  const dust = loose ? dustOf(half(MOMENTS.looseLand.dust, tier), wind, rng) : [];
  const plan = {kind: 'turf-land', material: 'turf', tint: what, surface: what, deep, grains, dust, rings: [], pelt: null, life: lifeOf(grains, dust, [])};
  if (!loose) Object.assign(plan, {dot: g.dot, seenPx: g.seenPx});
  return plan;
 }
 if (what === 'water') {
  if (speed >= MOMENTS.splash.minSpeed) {
   const m = MOMENTS.splash;
   const n = half(clamp(Math.round(m.dropsBase + speed * m.dropsPerSpeed), m.dropsMin, m.dropsMax), tier);
   const top = Math.min(m.speedMax, m.speedMin + speed * m.speedShare), grains = [];
   for (let i = 0; i < n; i++) grains.push(launched(rng() * Math.PI * 2, lerp(m.upMin, m.upMax, rng()), lerp(m.speedMin, top, rng()), m.life, m.fade));
   const to = Math.min(m.ringToMax, m.ringToBase + speed * m.ringToShare), rings = [];
   for (let i = 0, k = light(tier) ? m.ringsLow : m.rings; i < k; i++) rings.push({delay: i * m.ringGap, from: m.ringFrom, to, life: m.ringLife, opacity: m.ringOpacity});
   return {kind: 'splash', material: 'water', tint: 'water', surface: 'water', grains, dust: [], rings, pelt: null, life: lifeOf(grains, [], rings)};
  }
  const m = MOMENTS.plop, grains = [];
  for (let i = 0, n = half(m.drops, tier); i < n; i++) grains.push(launched(rng() * Math.PI * 2, lerp(m.upMin, m.upMax, rng()), lerp(m.speedMin, m.speedMax, rng()), m.life, m.fade));
  const rings = [{delay: 0, from: m.ringFrom, to: m.ringTo, life: m.ringLife, opacity: m.ringOpacity}];
  return {kind: 'plop', material: 'water', tint: 'water', surface: 'water', grains, dust: [], rings, pelt: null, life: lifeOf(grains, [], rings)};
 }
 return null;
}
// THE STICK SHAKES. A contact ({what, speed, x, z, made}) meeting the stick
// standing at `pin` ({x, z}, the contact's frame): a 'flagstick' contact (the
// ball strikes it; the flight only has one when the stick is in), or a 'cup'
// contact while the stick is in (`pinIn`: the ball rattles down beside it).
// The 'cup' contact soundsOf makes up for a ball that slid in too gently to
// make one (`made`) never shakes it, so it never doubles a real one. Null
// otherwise. `heading` (radians, x = sin, z = cos, the contact's frame): the
// way the stick tips first, AWAY from the ball -- from the contact to the
// pin; when the ball is on the pin's centre, from `from` (where the shot was
// struck) to the pin; failing both, 0.
export function stickShake(contact, {pinIn = false, pin = null, from = null} = {}) {
 const m = MOMENTS.stickShake, what = contact?.what;
 if (what !== 'flagstick' && !(what === 'cup' && pinIn && !contact.made)) return null;
 const speed = Math.max(0, contact.speed || 0);
 const amp = what === 'cup' ? m.cupAmp : Math.min(m.cap, m.amp + m.perSpeed * speed);
 let heading = 0;
 if (pin) {
  const dx = pin.x - (contact.x ?? pin.x), dz = pin.z - (contact.z ?? pin.z);
  if (Math.hypot(dx, dz) > 1e-3) heading = Math.atan2(dx, dz);
  else if (from && Math.hypot(pin.x - from.x, pin.z - from.z) > 1e-3) heading = Math.atan2(pin.x - from.x, pin.z - from.z);
 }
 return {amp, hz: m.hz, life: m.life, heading, round: !!m.round};
}
// A second contact while the stick still shakes: the new one's shake, started
// again, at the larger of the two amplitudes (never their sum).
export function restartShake(current, age, next) {
 if (!next) return current;
 if (!current || age >= current.life) return next;
 return {...next, amp: Math.max(current.amp, next.amp)};
}
// The stick's tip in degrees at `age` (toward `heading` when positive): a
// sine at `hz` starting toward the heading, under an envelope falling as the
// square to nothing at `life`, so it ends exactly upright. 0 outside its life.
export function stickShakeAt(shake, age) {
 if (!shake || !(age > 0) || age >= shake.life) return 0;
 const u = 1 - age / shake.life;
 return shake.amp * u * u * Math.sin(2 * Math.PI * shake.hz * age);
}
// THE STICK'S LEAN at `age`: {deg, dir} -- tipped `deg` degrees toward the
// way `dir` (radians, x = sin, z = cos). The old to-and-fro (`round` false):
// stickShakeAt along the heading. ROUND (part 2c): the way turns at `hz`
// turns a second, starting along the heading, so the top traces a circle
// about the upright under the same envelope (u squared, nothing at `life`),
// and from any side the lean seen swings left and right at `hz`. Its first
// quarter turn the lean grows as the old one did (amp u^2 sin), so the stick
// starts from upright, toward the heading, and never jumps.
export function stickLeanAt(shake, age) {
 if (!shake || !(age > 0) || age >= shake.life) return {deg: 0, dir: shake?.heading ?? 0};
 if (!shake.round) return {deg: stickShakeAt(shake, age), dir: shake.heading};
 const u = 1 - age / shake.life, w = 2 * Math.PI * shake.hz * age;
 return {deg: shake.amp * u * u * (w < Math.PI / 2 ? Math.sin(w) : 1), dir: shake.heading + w};
}

// How long the whole moment plays: its longest-lived part.
export function lifeOf(grains, dust, rings) {
 let t = 0;
 for (const g of grains) t = Math.max(t, g.life);
 for (const d of dust) t = Math.max(t, d.life);
 for (const r of rings) t = Math.max(t, r.delay + r.life);
 return t;
}

// WHERE A PARTICLE IS at `age` seconds, from where it started: ballistic and
// clamped at the level it left (the ground, or the water's surface), or for
// dust carried and rising. `alpha` 1 to 0 -- a grain fades over its last
// `fade` seconds, dust from its opacity down to nothing over its life. Past
// its life, alpha 0.
export function particleAt(p, age) {
 if (age >= p.life || age < 0) return {x: 0, y: 0, z: 0, alpha: 0};
 if (p.floats) return {x: p.vx * age, y: p.vy * age, z: p.vz * age, alpha: p.opacity * (1 - age / p.life)};
 const y = Math.max(0, p.vy * age - .5 * GRAVITY * age * age);
 const left = p.life - age, alpha = p.fade > 0 ? Math.min(1, left / p.fade) : 1;
 return {x: p.vx * age, y, z: p.vz * age, alpha};
}
// A ring on the water at `age`: its radius (eased out, as a ripple slows) and
// opacity; null before it starts and after it ends.
export function ringAt(r, age) {
 const u = (age - r.delay) / r.life;
 if (u < 0 || u >= 1) return null;
 const e = 1 - (1 - u) * (1 - u);
 return {radius: r.from + (r.to - r.from) * e, opacity: r.opacity * (1 - u)};
}

// SEEN FROM FAR. A dot of `base` metres, `distance` metres from a camera with
// a vertical field of view of `fovDeg` drawn `heightPx` pixels tall, grows so
// it is never under `minPx` pixels -- up to `cap` times its own size, so a
// moment across the course is a speck and not a blot.
export function seenSize(base, distance, fovDeg, heightPx, minPx = MOMENTS.seenPx, cap = MOMENTS.seenCap) {
 const metresPerPx = 2 * Math.max(0, distance) * Math.tan(fovDeg * RAD / 2) / Math.max(1, heightPx);
 return Math.min(base * cap, Math.max(base, minPx * metresPerPx));
}
// The PointsMaterial `size` that draws a dot `worldSize` metres across: three
// scales `size` by half the drawing height over the depth and knows nothing
// of the field of view, so the tangent is put in here.
export function pointSizeFor(worldSize, fovDeg) { return worldSize / Math.tan(fovDeg * RAD / 2); }
