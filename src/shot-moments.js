// THE SHOT'S MOMENTS: SAND AND WATER (Fairway 1.0, piece 5, part 1).
//
// What a strike from the sand or a ball meeting sand or water throws up,
// decided here and drawn by shot-visuals.js. Pure: no DOM, no three.js, an
// injected random source, so a Node test can hold every number.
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
// holds them; tests/shot-moments.test.mjs is the shot card's, older).
export const GRAVITY = 9.81;
export const MOMENTS = {
 // A strike from a bunker: a fan of sand about the aim, and a little dust.
 blast: {
  grains: 90, fan: 28, upMin: 40, upMax: 72,
  // The fastest grain is never under `speedTopMin`: a greenside splash shot
  // sends the ball off slowly and throws the most sand of any, so the blast
  // must not shrink with the ball's speed (the session, from the pictures of
  // a 20 m bunker shot, 15 December 2026).
  speedMin: 3, speedBallShare: .16, speedExtraMax: 5.5, speedTopMin: 6.5,
  life: 1.5, fade: .3,
  dust: 10, dustDrift: [.6, 2.3], dustRise: [.4, 1.4], dustLife: 1.8, dustOpacity: .35,
 },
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
 shades: {darkShare: .4, sandShare: .3, dark: .55, light: .5, dust: .45},
 // A ring's band on the water, in metres, thins as it grows: base plus a
 // share of its radius (a mesh simply scaled would end as a fat band).
 ringBand: {base: .1, share: .02},
 // A dot far from the camera is drawn larger so it never falls under this
 // many screen pixels -- up to `seenCap` times its own size.
 seenPx: 2.5, seenCap: 12,
};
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
export function shadeOf(u) {
 const s = MOMENTS.shades;
 return u < s.darkShare ? 'dark' : u < s.darkShare + s.sandShare ? 'sand' : 'light';
}
// The colour {r, g, b} (0 to 1) a shade draws, from the sand's own colour.
// 'dust' is the dust's mix. Anything else is the colour unchanged.
export function shadeColour({r, g, b}, shade) {
 const s = MOMENTS.shades, toWhite = t => ({r: lerp(r, 1, t), g: lerp(g, 1, t), b: lerp(b, 1, t)});
 if (shade === 'dark') return {r: r * s.dark, g: g * s.dark, b: b * s.dark};
 if (shade === 'light') return toWhite(s.light);
 if (shade === 'dust') return toWhite(s.dust);
 return {r, g, b};
}
// A ring's band width in metres at `radius`.
export function ringBandAt(radius) { return MOMENTS.ringBand.base + MOMENTS.ringBand.share * Math.max(0, radius); }
// The inner edge of a unit ring scaled to `radius`, so its band is
// ringBandAt(radius) metres wide: never under 0 (a disc while it is tiny).
export function ringInnerAt(radius) { return radius > 0 ? Math.max(0, 1 - ringBandAt(radius) / radius) : 0; }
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

// A STRIKE. Only a full shot from sand has a moment of its own: the sand
// blast. A putt from sand, and every other lie, keep the strike's own burst.
// `heading` is the aim in radians in the frame the caller draws in.
export function strikeMoment({lie, speed = 0, putt = false, heading = 0, wind = null} = {}, {tier = 'high', rng = Math.random} = {}) {
 if (lie !== 'sand' || putt) return null;
 const m = MOMENTS.blast, top = Math.max(m.speedTopMin, m.speedMin + Math.min(m.speedExtraMax, Math.max(0, speed) * m.speedBallShare));
 const grains = [];
 for (let i = 0, n = half(m.grains, tier); i < n; i++) {
  const h = heading + (rng() * 2 - 1) * m.fan * RAD, up = lerp(m.upMin, m.upMax, rng()), v = lerp(m.speedMin, top, rng());
  grains.push(shaded(launched(h, up, v, m.life, m.fade), rng));
 }
 const dust = dustOf(half(m.dust, tier), wind, rng);
 return {kind: 'sand-blast', material: 'sand', grains, dust, rings: [], life: lifeOf(grains, dust, [])};
}

// A CONTACT from the flight ({t, what, speed, x, y, z}). Sand at 3 m/s or
// more throws a crown; water at 4 m/s or more splashes, slower plops (a ball
// rolling in). Everything else -- canopy, grass, the cup, the flagstick --
// has no moment here.
export function contactMoment(contact, {tier = 'high', rng = Math.random, wind = null} = {}) {
 const what = contact?.what, speed = Math.max(0, contact?.speed || 0);
 if (what === 'sand') {
  const m = MOMENTS.sandLand;
  if (speed < m.minSpeed) return null;
  const n = half(clamp(Math.round(m.grainsBase + speed * m.grainsPerSpeed), m.grainsMin, m.grainsMax), tier);
  const top = Math.min(m.speedMax, m.speedMin + speed * m.speedShare), grains = [];
  for (let i = 0; i < n; i++) grains.push(shaded(launched(rng() * Math.PI * 2, lerp(m.upMin, m.upMax, rng()), lerp(m.speedMin, top, rng()), m.life, m.fade), rng));
  const dust = dustOf(half(m.dust, tier), wind, rng);
  return {kind: 'sand-land', material: 'sand', grains, dust, rings: [], life: lifeOf(grains, dust, [])};
 }
 if (what === 'water') {
  if (speed >= MOMENTS.splash.minSpeed) {
   const m = MOMENTS.splash;
   const n = half(clamp(Math.round(m.dropsBase + speed * m.dropsPerSpeed), m.dropsMin, m.dropsMax), tier);
   const top = Math.min(m.speedMax, m.speedMin + speed * m.speedShare), grains = [];
   for (let i = 0; i < n; i++) grains.push(launched(rng() * Math.PI * 2, lerp(m.upMin, m.upMax, rng()), lerp(m.speedMin, top, rng()), m.life, m.fade));
   const to = Math.min(m.ringToMax, m.ringToBase + speed * m.ringToShare), rings = [];
   for (let i = 0, k = light(tier) ? m.ringsLow : m.rings; i < k; i++) rings.push({delay: i * m.ringGap, from: m.ringFrom, to, life: m.ringLife, opacity: m.ringOpacity});
   return {kind: 'splash', material: 'water', grains, dust: [], rings, life: lifeOf(grains, [], rings)};
  }
  const m = MOMENTS.plop, grains = [];
  for (let i = 0, n = half(m.drops, tier); i < n; i++) grains.push(launched(rng() * Math.PI * 2, lerp(m.upMin, m.upMax, rng()), lerp(m.speedMin, m.speedMax, rng()), m.life, m.fade));
  const rings = [{delay: 0, from: m.ringFrom, to: m.ringTo, life: m.ringLife, opacity: m.ringOpacity}];
  return {kind: 'plop', material: 'water', grains, dust: [], rings, life: lifeOf(grains, [], rings)};
 }
 return null;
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
