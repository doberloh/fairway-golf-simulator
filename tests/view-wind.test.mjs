// THE SCENE FOLLOWS THE ROUND'S WIND (view-wind.js, renderer.js setWind;
// piece 2 step C6 item 2, 5 December 2026). The renderer reads the wind in one
// place, `windNow`, which falls back to the world's settings until the round
// sets its own; every formula moved out of the renderer gives what it gave
// before; the flag hangs at No wind and stays sane at Strong; and the source
// keeps every reader going through the one fallback.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {windOf, sameWind, cleanWind, breezeOf, windVecOf, pawKOf, pawDriftOf, mirrorWindOf, shoreLee, flagMotion} from '../src/view-wind.js';

const renderer = readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');

test('the view\'s wind when set, else the world\'s, as the renderer read it', () => {
 assert.deepEqual(windOf(null, {wind: 7, windDirection: 200}), {wind: 7, windDirection: 200});
 assert.deepEqual(windOf({wind: 16, windDirection: 10}, {wind: 7, windDirection: 200}), {wind: 16, windDirection: 10});
 assert.deepEqual(windOf(undefined, undefined), {wind: 0, windDirection: 0});
 assert.deepEqual(windOf(null, {}), {wind: 0, windDirection: 0}, 'missing reads as 0, as `||0` did');
 assert.deepEqual(windOf({wind: 0, windDirection: 0}, {wind: 7, windDirection: 200}), {wind: 0, windDirection: 0}, 'No wind set is No wind, not the fallback');
 assert.deepEqual(cleanWind({wind: '10', windDirection: -90}), {wind: 10, windDirection: 270});
 assert.deepEqual(cleanWind({wind: -3, windDirection: 725}), {wind: 0, windDirection: 5});
 assert.equal(cleanWind(null), null);
 assert.ok(sameWind(null, null) && sameWind({wind: 4, windDirection: 65}, {wind: 4, windDirection: 65}));
 assert.ok(!sameWind(null, {wind: 4, windDirection: 65}) && !sameWind({wind: 4, windDirection: 65}, {wind: 4, windDirection: 66}));
});

test('every moved formula is the one the renderer used', () => {
 for (const w of [0, 4, 7.5, 10, 12, 15, 16, 25]) {
  assert.equal(breezeOf(w), .55 + w * .07);
  assert.equal(pawKOf(w), .35 + .65 * Math.min(1, w / 12));
  assert.equal(pawDriftOf(w, 10), Math.max(1, w * .447) / 10);
  assert.equal(mirrorWindOf(w), Math.min(1, w / 15));
 }
 for (const d of [0, 65, 200, 359]) { const a = d * Math.PI / 180; assert.deepEqual(windVecOf(d), [Math.sin(a), Math.cos(a)]); }
 // The shore's lee against the loop as it was written in addShoreFoam.
 const before = (points, inward, wind, dir) => {
  const n = points.length, wa = (dir || 0) * Math.PI / 180, wx = Math.sin(wa), wz = Math.cos(wa), wk = Math.min(1, (wind || 0) / 12), lee = [];
  for (let i = 0; i <= n; i++) { const a = points[(i - 1 + n) % n], b = points[(i + 1) % n]; let tx = b.x - a.x, ty = b.y - a.y; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L; const face = (ty * inward) * wx + (tx * inward) * wz, windward = .5 + .5 * face * wk; lee.push(windward, windward); }
  return lee;
 };
 const pond = Array.from({length: 64}, (_, j) => ({x: 30 * Math.cos(j / 64 * 2 * Math.PI) + 5, y: 18 * Math.sin(j / 64 * 2 * Math.PI) - 3}));
 for (const [wind, dir] of [[0, 0], [4, 65], [10, 200], [16, 330], [25, 90]]) for (const inward of [1, -1]) {
  const got = shoreLee(pond, inward, wind, dir), want = Float32Array.from(before(pond, inward, wind, dir));
  assert.deepEqual(got, want, `${wind} mph toward ${dir}, inward ${inward}`);
 }
 // No wind: every bank alike, calm.
 assert.ok(shoreLee(pond, 1, 0, 123).every(v => v === .5));
});

test('the non-grass sway reads exactly 0 at No wind; the grass breathes as it did', () => {
 // textures.js `body`: the level is (breeze - .55) x .8929, clamped.
 const level = mph => Math.min(1, Math.max(0, (breezeOf(mph) - .55) * .8929));
 assert.equal(level(0), 0);
 assert.ok(Math.abs(level(16) - 1) < 1e-3 && level(25) === 1);
 assert.equal(breezeOf(0), .55, 'the grass at No wind: the breeze it always had');
});

test('the flag: hangs at No wind, ripples more and faster as it blows, sane at Strong', () => {
 const f = Object.fromEntries([0, 4, 10, 16, 25].map(w => [w, flagMotion(w)]));
 assert.deepEqual([f[0].amp, f[0].droop.toFixed(2)], [0, '1.20'], 'no ripple, hanging about 69 degrees');
 assert.ok(Math.abs(f[4].amp - .08) < 1e-9 && Math.abs(f[4].droop - .048) < 1e-9 && Math.abs(f[4].speed - 3.4) < 1e-9);
 assert.ok(Math.abs(f[10].amp - .2) < 1e-9 && f[10].droop === 0 && Math.abs(f[10].speed - 5.5) < 1e-9);
 assert.ok(f[16].amp === .25 && f[16].droop === 0 && Math.abs(f[16].speed - 7.6) < 1e-9);
 assert.equal(f[25].amp, .25, 'capped');
 // The tip's swing (amp x the cloth's .48): 12 cm at most, against 18 cm before at 16 mph.
 assert.ok(f[16].amp * .48 <= .12 + 1e-9 && (.12 + .016 * 16) * .48 > .18);
});

test('renderer.js reads the wind only through windNow, and sets it only in setWind', () => {
 // No reader takes the wind from the world's settings itself.
 assert.deepEqual(renderer.match(/settings\??\.wind(Direction)?\b/g) ?? [], [], 'a direct read of settings.wind or windDirection');
 assert.equal((renderer.match(/windOf\(/g) || []).length, 1, 'the one fallback');
 assert.ok(renderer.includes('windNow(){return windOf(this.wind,this.world?.settings);}'));
 // Assigned in one place.
 assert.deepEqual(renderer.match(/this\.wind=/g), ['this.wind='], 'this.wind is written only by setWind');
 assert.ok(/setWind\(w\)\{\s*const next=cleanWind\(w\);\s*if\(sameWind\(this\.wind\?\?null,next\)\)return false;\s*this\.wind=next;this\.applyWind\(\);return true;/.test(renderer));
 // Every reader goes through it: the sway and the flag each frame, the flag's
 // heading and hang, the rain, the clouds, the paws, the mirror, the shore.
 for (const reader of ['this.breeze.value=breezeOf(now.wind)', 'flagMotion(this.windNow().wind)', 'droop=flagMotion(now.wind).droop', 'const s=this.windNow();', 'drift=bankWind(now.wind,now.windDirection)', 'pawKOf(this.windNow().wind)', 'pawDriftOf(this.windNow().wind', 'mirrorWindOf(this.windNow().wind)', 'shoreLee(points,inward,now.wind,now.windDirection)'])
  assert.ok(renderer.includes(reader), reader);
 // applyWind writes the built values again, the lee in place.
 for (const s of ['u.pawBase=pawKOf(wind)', 'u.pawDrift.value=pawDriftOf(wind', 'this.skyDrift=bankWind(wind,windDirection)', 'a.array.set(shoreLee(s.points,s.inward,wind,windDirection));a.needsUpdate=true;', 'this.rainWaterBase.mirror=v'])
  assert.ok(renderer.includes(s), s);
 assert.ok(renderer.includes('this.waterBodies=[];this.shoreStrips=[];'), 'the strips are the course\'s own');
});
