// HOW A SHOWER LOOKS (rain-look.js, piece 2 step C2, 4 December 2026). No rain
// is today exactly; rain falls only under a deck; the streaks are a field fixed
// in the world whose wrap is never seen; the fog closes in softly and the
// longest hole still reads; the rain is dark at night and never blooms; the
// water's values are its own when dry; rain.js's shader is the twin of the
// functions tested here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as L from '../src/rain-look.js';
import {HOLD_COVER, luma} from '../src/weather-look.js';
import {bankWind} from '../src/sky-clouds.js';

const TIERS = Object.keys(L.RAIN_TIERS), PICKS = Object.keys(L.RAIN_PICKS);
const FOGS = [{near: 900, far: 3500}, {near: 1300, far: 5500}, {near: 2800, far: 9000}, {near: 3000, far: 10000}];
const same = (a, b, what) => assert.ok(Object.is(a, b), `${what}: ${a} against ${b}`);

test('no rain is today: effective rain 0, gloom exactly 1, no streaks, the fog and the water their own to the bit', () => {
 for (const cover of [0, .3, .85, .9, 1]) {
  const s = L.rainState({cover, rain: 0});
  same(s.rain, 0, 'rain'); same(s.gloom, 1, 'gloom');
 }
 same(L.rainState().gloom, 1, 'no state');
 for (const t of TIERS) for (const p of PICKS) same(L.streakCount(t, 0, p), 0, `${t} ${p}`);
 for (const f of [...FOGS, {near: 123.456, far: 7890.12}]) for (const o of [false, true]) {
  const g = L.rainFog(f, 0, o);
  same(g.near, f.near, 'near'); same(g.far, f.far, 'far');
 }
 for (const base of [{chop: .55, paw: .35, mirror: 0}, {chop: .55, paw: .8133, mirror: .2667}]) {
  const w = L.rainWater(base, 0);
  same(w.chop, base.chop, 'chop'); same(w.paw, base.paw, 'paw'); same(w.mirror, base.mirror, 'mirror');
 }
 same(L.easeRain(0, 0, 1 / 60), 0, 'ease');
});

test('rain falls only under a deck: below HOLD_COVER the effective rain is 0 whatever the state says', () => {
 for (let c = 0; c < HOLD_COVER; c += .01) for (const r of [.1, .5, 1]) same(L.effectiveRain(c, r), 0, `cover ${c}`);
 for (const c of [HOLD_COVER, .9, .98, 1]) for (const r of [0, .4, .77, 1]) same(L.effectiveRain(c, r), r, `cover ${c} rain ${r}`);
 // Garbled values read as none.
 for (const bad of [NaN, undefined, null, 'x', -1]) { same(L.effectiveRain(1, bad), 0, String(bad)); same(L.effectiveRain(bad, 1), 0, String(bad)); }
 assert.equal(L.effectiveRain(1, 7), 1, 'clamped');
 const s = L.rainState({cover: .95, rain: 1});
 assert.equal(s.rain, 1); assert.ok(s.gloom < 1 && s.gloom === 1 - L.RAIN_GLOOM);
});

test('streak counts: whole, growing with the rain, never above the tier and pick, 0 on an unknown tier', () => {
 for (const t of TIERS) for (const p of PICKS) {
  let last = 0;
  for (let r = 0; r <= 1.0001; r += .01) {
   const n = L.streakCount(t, r, p);
   assert.ok(Number.isInteger(n) && n >= last && n <= L.RAIN_POOL, `${t} ${p} ${r}`);
   last = n;
  }
  assert.equal(last, Math.round(L.RAIN_TIERS[t].streaks * L.RAIN_PICKS[p].count));
 }
 assert.equal(L.streakCount('nonsense', 1), 0);
 assert.equal(L.streakCount('ultra', 1, 'nonsense'), L.RAIN_TIERS.ultra.streaks, 'an unknown pick is steady');
 assert.equal(L.RAIN_POOL, Math.ceil(Math.max(...TIERS.map(t => L.RAIN_TIERS[t].streaks)) * Math.max(...PICKS.map(p => L.RAIN_PICKS[p].count))));
 assert.equal(L.streaksShown('overview'), false);
 for (const m of ['player', 'free', 'follow', undefined]) assert.equal(L.streaksShown(m), true);
});

// A camera on a path: each frame a step, a turn, a tilt, and the rain's own
// fall. A streak that wraps (its place jumps by more than the fall) must be
// faded to nothing, or out of view, both on the frame before and after.
function walk({frames, steps, pitchRange, turn, tilt, lift, seeds, wind, dir, rnd}) {
 const slant = L.rainSlant(wind, dir), dt = 1 / 30, eye = {x: 50, y: 2, z: -30};
 let yaw = rnd() * 6.28, pitch = (pitchRange[0] + pitchRange[1]) / 2, worst = 0, wraps = 0;
 const fwd = () => ({x: Math.cos(pitch) * Math.sin(yaw), y: Math.sin(pitch), z: Math.cos(pitch) * Math.cos(yaw)});
 // In view: within VIEW (60 degrees) of the view's centre, wider than the
 // default 53-degree lens's corners at 16:9 (about 46 degrees).
 const look = (p, e, f) => { const x = p.x - e.x, y = p.y - e.y, z = p.z - e.z, d = Math.hypot(x, y, z); return d > 0 && (x * f.x + y * f.y + z * f.z) / d > Math.cos(VIEW) ? 1 : 0; };
 let t = 1000, f = fwd(), centre = L.rainWindow(eye, f, {}), shift = L.rainShift(t, slant, {});
 let places = seeds.map(s => L.wrapStreak(s, centre, shift, {}));
 for (let k = 0; k < frames; k++) {
  const oldEye = {...eye}, oldF = f, oldCentre = centre;
  const a = rnd() * 6.28, h = rnd() * steps;
  eye.x += Math.cos(a) * h; eye.z += Math.sin(a) * h; eye.y += (rnd() * 2 - 1) * lift;
  yaw += (rnd() * 2 - 1) * turn; pitch = Math.min(pitchRange[1], Math.max(pitchRange[0], pitch + (rnd() * 2 - 1) * tilt));
  t += dt; f = fwd(); centre = L.rainWindow(eye, f, {}); shift = L.rainShift(t, slant, {});
  const fell = slant.speed * dt;
  for (let i = 0; i < seeds.length; i++) {
   const before = places[i], after = L.wrapStreak(seeds[i], centre, shift, {});
   const moved = Math.hypot(after.x - before.x - slant.x * fell, after.y - before.y - slant.y * fell, after.z - before.z - slant.z * fell);
   if (moved > 1e-6) {
    wraps++;
    const fb = look(before, oldEye, oldF) ? L.streakFade(before, oldEye, oldCentre) : 0;
    const fa = look(after, eye, f) ? L.streakFade(after, eye, centre) : 0;
    worst = Math.max(worst, fb, fa);
   }
   places[i] = after;
  }
 }
 return {worst, wraps};
}
const VIEW = 60 * Math.PI / 180;
const stream = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const SEEDS = (() => { const r = stream(7); return Array.from({length: 2500}, () => [r(), r(), r()]); })();

test('the wrap is never seen: a fast camera at a level view (a ball-follow camera, a flyover)', () => {
 for (const [n, wind] of [[1, 0], [2, 12], [3, 30]]) {
  const {worst, wraps} = walk({frames: 240, steps: 3, pitchRange: [-.52, .52], turn: .087, tilt: .035, lift: 1, seeds: SEEDS, wind, dir: n * 97, rnd: stream(n * 31)});
  assert.ok(wraps > 1000, `the path wrapped streaks (${wraps})`);
  assert.ok(worst <= .05, `a wrapping streak showed at ${worst.toFixed(3)} of its strength`);
 }
});

test('the wrap is never seen: any view, looking straight up or down, at a walking pace', () => {
 for (const n of [1, 2, 3]) {
  const {worst, wraps} = walk({frames: 240, steps: .4, pitchRange: [-1.55, 1.55], turn: .035, tilt: .035, lift: .3, seeds: SEEDS, wind: 15, dir: n * 131, rnd: stream(n * 53)});
  assert.ok(wraps > 100, `the path wrapped streaks (${wraps})`);
  assert.ok(worst <= .05, `a wrapping streak showed at ${worst.toFixed(3)} of its strength`);
 }
});

test('a jump of the camera shows the same rain: what falls near a point does not depend on the window', () => {
 const shift = L.rainShift(4321.5, L.rainSlant(9, 40), {}), q = {x: 300, y: 5, z: -200};
 const near = c => SEEDS.map(s => L.wrapStreak(s, c, shift, {})).filter(p => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 5).map(p => [p.x, p.y, p.z].map(v => v.toFixed(6)).join()).sort();
 const a = near({x: 300, y: 5, z: -200}), b = near({x: 310, y: 8, z: -195}), c = near({x: 290, y: 2, z: -210});
 assert.ok(a.length > 0);
 assert.deepEqual(b, a); assert.deepEqual(c, a);
});

test('the window: AHEAD along the view, at the eye with no view, never NaN', () => {
 const eye = {x: 3, y: 4, z: 5};
 for (const f of [{x: 0, y: 0, z: 1}, {x: 0, y: -1, z: 0}, {x: 0, y: 1, z: 0}, {x: .6, y: -.48, z: .64}, {x: 3, y: 0, z: 4}]) {
  const c = L.rainWindow(eye, f);
  assert.ok(Math.abs(Math.hypot(c.x - 3, c.y - 4, c.z - 5) - L.AHEAD) < 1e-9);
 }
 for (const f of [undefined, {x: 0, y: 0, z: 0}, {x: NaN, y: 1, z: 0}]) {
  const c = L.rainWindow(eye, f);
  assert.ok([c.x, c.y, c.z].every(Number.isFinite));
 }
 assert.deepEqual(L.rainWindow(eye, {x: 0, y: 0, z: 0}), {x: 3, y: 4, z: 5});
 // The side faces are never nearer the eye than the far fade's end.
 assert.ok(L.FAR[1] <= L.BOX[0] / 2 && L.FAR[1] <= L.BOX[2] / 2);
});

test('the slant: upright in a calm, never past SLANT_MAX, drifting the way the banks drift', () => {
 const calm = L.rainSlant(0, 123);
 assert.ok(Math.abs(calm.x) < 1e-12 && Math.abs(calm.z) < 1e-12 && calm.y === -1 && calm.speed === L.FALL);
 for (const wind of [1, 5, 12, 25, 60]) for (const dir of [0, 45, 90, 180, 270, 359]) {
  const s = L.rainSlant(wind, dir), b = bankWind(wind, dir);
  assert.ok(Math.abs(Math.hypot(s.x, s.y, s.z) - 1) < 1e-12);
  assert.ok(Math.acos(-s.y) * 180 / Math.PI <= L.SLANT_MAX + 1e-9, `${wind} mph`);
  for (const [v, w] of [[s.x, b[0]], [s.z, b[1]]]) if (Math.abs(w) > 1e-9) assert.equal(Math.sign(v), Math.sign(w), `${wind} mph from ${dir}`);
 }
 const garbled = L.rainSlant(NaN, NaN);
 assert.ok([garbled.x, garbled.y, garbled.z].every(Number.isFinite));
});

test('the fall is worked in doubles: after ten hours its offset is still inside the box and exact', () => {
 const s = L.rainSlant(10, 30), t = 36000.25, o = L.rainShift(t, s);
 for (const [v, b] of [[o.x, L.BOX[0]], [o.y, L.BOX[1]], [o.z, L.BOX[2]]]) assert.ok(v >= 0 && v < b);
 const d = t * s.speed;
 assert.ok(Math.abs(o.y - (((s.y * d) % L.BOX[1]) + L.BOX[1]) % L.BOX[1]) < 1e-9);
});

test('the fog: the tier\'s at no rain, never further, the pick at full rain, closing steadily; the overview keeps the course', () => {
 for (const f of FOGS) for (const pick of [...Object.keys(L.FOG_PICKS), undefined]) {
  let last = f;
  for (let r = 0; r <= 1.0001; r += .05) {
   const g = L.rainFog(f, r, false, pick);
   assert.ok(g.near <= f.near && g.far <= f.far && g.near <= last.near + 1e-9 && g.far <= last.far + 1e-9 && g.near < g.far);
   last = g;
  }
  const to = L.FOG_PICKS[pick] || L.FOG_PICKS.close;
  assert.ok(Math.abs(last.near - Math.min(f.near, to.near)) < 1e-6 && Math.abs(last.far - Math.min(f.far, to.far)) < 1e-6);
  const o = L.rainFog(f, 1, true);
  assert.ok(Math.abs(o.far - f.far * L.FOG_OVERVIEW) < 1e-9);
 }
});

test('in full rain the longest hole still reads: its green is less than a quarter fogged from 600 m', () => {
 const share = (fog, d) => Math.min(1, Math.max(0, (d - fog.near) / (fog.far - fog.near)));
 for (const f of FOGS) {
  const g = L.rainFog(f, 1, false, 'close');
  assert.ok(share(g, 600) < .25, `${share(g, 600)}`);
  // and the camera's far plane (renderer.js: 5% past the fog, at least 1.5 km) stays past the fog.
  assert.ok(Math.max(1500, g.far * 1.05) >= g.far);
 }
});

test('at night with the lamps off the rain is the fog\'s grey, never brighter; under lamps it never blooms', () => {
 const night = {r: .012, g: .016, b: .03}, day = {r: .55, g: .6, b: .68}, lamp = {r: 1, g: .92, b: .78};
 for (const fog of [night, day]) {
  const c = L.rainColour(fog, 0, lamp);
  assert.ok(Math.abs(luma(c) - Math.min(L.LAMP_CAP, luma(fog) * L.RAIN_BRIGHT)) < 1e-12);
 }
 for (const lit of [0, .3, 1]) for (const fog of [night, day, {r: 3, g: 3, b: 3}]) assert.ok(luma(L.rainColour(fog, lit, {r: 9, g: 9, b: 9})) <= L.LAMP_CAP + 1e-12);
 assert.ok(L.LAMP_CAP < 1.05, 'under bloom.js threshold');
 assert.ok(luma(L.rainColour(night, 1, lamp)) > luma(L.rainColour(night, 0, lamp)), 'lamps light the rain');
});

test('how lit the air is: none without lit lamps, full beside one, nothing far off, falling with distance', () => {
 const eye = {x: 0, y: 2, z: 0};
 assert.equal(L.lampAir(eye, []), 0); assert.equal(L.lampAir(eye), 0); assert.equal(L.lampAir(eye, [null]), 0);
 assert.equal(L.lampAir(eye, [{x: 10, y: 20, z: 0}]), 1);
 assert.equal(L.lampAir(eye, [{x: 200, y: 20, z: 0}]), 0);
 let last = 1;
 for (let d = 0; d < 100; d += 2) { const v = L.lampAir(eye, [{x: d, y: 2, z: 0}]); assert.ok(v <= last && v >= 0 && v <= 1); last = v; }
 assert.equal(L.lampAir(eye, [{x: 200, y: 2, z: 0}, {x: 30, y: 2, z: 0}]), L.lampAir(eye, [{x: 30, y: 2, z: 0}]), 'the nearest lit lamp counts');
});

test('the water in rain: rougher, its mirror broken, never past 1, its own when dry', () => {
 const base = {chop: .55, paw: .35, mirror: .5};
 let last = L.rainWater(base, 0);
 for (let r = .1; r <= 1.0001; r += .1) {
  const w = L.rainWater(base, r);
  assert.ok(w.chop > last.chop && w.paw > last.paw && w.mirror >= last.mirror && w.mirror <= 1);
  last = w;
 }
 assert.ok(Math.abs(last.chop - (.55 + L.WATER_CHOP)) < 1e-9);
});

test('the ease: 0 stays 0, a goal is reached exactly in EASE seconds a whole rain, never overshot', () => {
 const dt = 1 / 60;
 let v = 0, k = 0;
 while (v !== 1 && k < 1000) { const n = L.easeRain(v, 1, dt); assert.ok(n >= v && n <= 1); v = n; k++; }
 assert.equal(v, 1); assert.ok(Math.abs(k * dt - L.EASE) < 2 * dt, `${k * dt} s`);
 while (v !== .4) { const n = L.easeRain(v, .4, dt); assert.ok(n <= v && n >= .4); v = n; }
 assert.equal(L.easeRain(.5, .5, dt), .5);
 assert.equal(L.easeRain(0, 0, 10), 0);
 assert.equal(L.easeRain(.3, 1, NaN), .3, 'a garbled frame moves nothing');
 assert.equal(L.easeRain(.3, 1, -1), .3);
});

test('rain-look.js is pure, and rain.js\'s shader is its twin', () => {
 const look = fs.readFileSync(new URL('../src/rain-look.js', import.meta.url), 'utf8');
 assert.ok(!/^import .*three/m.test(look) && !/\b(document|window)\.[A-Za-z_]/.test(look));
 const rain = fs.readFileSync(new URL('../src/rain.js', import.meta.url), 'utf8').replace(/\s+/g, '');
 // The wrap (wrapStreak) and the fade (streakFade), written as the shader has them.
 assert.ok(rain.includes('vec3lo=rainCentre-.5*rainBox;'));
 assert.ok(rain.includes('p=lo+mod(seed.xyz*rainBox+rainShift-lo,rainBox);'));
 assert.ok(rain.includes('face=.5*rainBox-abs(p-rainCentre);'));
 assert.ok(rain.includes('smoothstep(0.,rainEdge,face.x)*smoothstep(0.,rainEdge,face.y)*smoothstep(0.,rainEdge,face.z)*smoothstep(rainNear.x,rainNear.y,r)*(1.-smoothstep(rainFar.x,rainFar.y,r))'));
 // Its numbers from rain-look.js, never its own; the colour under bloom needs
 // the tone mapping and colour space a lit material has.
 for (const name of ['BOX', 'NEAR', 'FAR', 'EDGE', 'WIDTH_PX', 'RAIN_POOL', 'rainShift', 'rainWindow', 'rainSlant', 'streakCount']) assert.ok(rain.includes(name), name);
 assert.ok(rain.includes('#include<tonemapping_fragment>') && rain.includes('#include<colorspace_fragment>'));
 // Kept out of the sun mask, the shadow maps and the cull; never cast.
 for (const s of ['noSunMask=true', 'noCull=true', 'castShadow=false', 'frustumCulled=false']) assert.ok(rain.includes(s), s);
});
