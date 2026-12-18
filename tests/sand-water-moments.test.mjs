// THE SHOT'S MOMENTS (piece 5, part 1; src/shot-moments.js): what a strike
// from sand, or a ball meeting sand or water, throws up -- counts, launch
// angles and speeds, lives, rings, the lighter tiers' halves, the grain
// shades, the rings' thinning band, and the size rule that keeps a far moment
// seen. Every number is PLACED; these hold the table as written, so a tuning
// is a deliberate edit here too.
import test from 'node:test';
import assert from 'node:assert/strict';
import {strikeMoment, contactMoment, particleAt, ringAt, seenSize, pointSizeFor, flightLife, lifeOf, shadeOf, shadeColour, ringBandAt, ringInnerAt, waterTint, MOMENTS, GRAVITY} from '../src/shot-moments.js';

// A fixed sequence, so every draw is known.
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };
const mid = () => .5;
const RAD = Math.PI / 180;
const upOf = p => Math.atan2(p.vy, Math.hypot(p.vx, p.vz)) / RAD;
const speedOf = p => Math.hypot(p.vx, p.vy, p.vz);
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`);

test('only a full shot from sand has a strike moment', () => {
 for (const lie of ['tee', 'fairway', 'rough', 'green', 'semi', undefined]) assert.equal(strikeMoment({lie, speed: 40}), null, lie);
 assert.equal(strikeMoment({lie: 'sand', speed: 5, putt: true}), null);
 const m = strikeMoment({lie: 'sand', speed: 30}, {rng: mid});
 assert.equal(m.kind, 'sand-blast');
 assert.equal(m.grains.length, 150); assert.equal(m.dot, .14, 'larger than any other grain');
 assert.equal(m.dust.length, 16); assert.equal(m.dustDot, .6);
 assert.equal(m.rings.length, 0);
});

test('the sand blast does not shrink for a soft greenside shot: its fastest grain is never under 9 m/s', () => {
 const top = speed => speedOf(strikeMoment({lie: 'sand', speed, heading: 0}, {rng: () => 1 - 1e-12}).grains[0]);
 near(top(0), 9, 1e-6);
 near(top(12), 9, 1e-6);
 near(top(37.5), 9, 1e-6);
 near(top(40), 9.4, 1e-6);
 near(top(60), 10, 1e-6);
});
test('the sand blast: a fan of 34 degrees about the aim, 40 to 72 up, 3 m/s plus up to min(7, speed x 0.16)', () => {
 // rng 0: the left edge, the lowest angle and the slowest grain.
 const lo = strikeMoment({lie: 'sand', speed: 30, heading: 0}, {rng: () => 0}).grains[0];
 near(Math.atan2(lo.vx, lo.vz) / RAD, -34, 1e-6);
 near(upOf(lo), 40, 1e-6);
 near(speedOf(lo), 3, 1e-9);
 // rng just under 1: the right edge, the steepest and fastest.
 const hi = strikeMoment({lie: 'sand', speed: 40, heading: 0}, {rng: () => 1 - 1e-12}).grains[0];
 near(Math.atan2(hi.vx, hi.vz) / RAD, 34, 1e-6);
 near(upOf(hi), 72, 1e-6);
 near(speedOf(hi), 3 + 40 * .16, 1e-6);
 // A hard strike is capped at 7 m/s more.
 const capped = strikeMoment({lie: 'sand', speed: 80}, {rng: () => 1 - 1e-12}).grains[0];
 near(speedOf(capped), 10, 1e-6);
 // The fan turns with the aim.
 const turned = strikeMoment({lie: 'sand', speed: 30, heading: Math.PI / 2}, {rng: mid}).grains[0];
 near(Math.atan2(turned.vx, turned.vz), Math.PI / 2, 1e-9);
});

test('a grain lives until it is back at its level, 1.7 s at most, and fades over its last 0.3 s', () => {
 const m = strikeMoment({lie: 'sand', speed: 30}, {rng: mid});
 for (const g of m.grains) { near(g.life, Math.min(1.7, 2 * g.vy / GRAVITY)); assert.equal(g.fade, .3); }
 const g = {vx: 1, vy: 9.81, vz: 0, life: 1.4, fade: .3};
 assert.equal(particleAt(g, 0).alpha, 1);
 near(particleAt(g, 1.25).alpha, .5, 1e-9);
 assert.equal(particleAt(g, 1.4).alpha, 0);
 // Ballistic, and never under where it started.
 near(particleAt(g, 1).y, 9.81 - 4.905, 1e-9);
 const fall = {vx: 0, vy: 1, vz: 0, life: 5, fade: .3};
 assert.equal(particleAt(fall, 3).y, 0);
 assert.equal(flightLife(1, 9), 2 / GRAVITY);
});

test('blast dust: with the wind at 0.6 to 2.3 m/s, rising 0.4 to 1.4, 1.8 s, opacity 0.35 to nothing', () => {
 const m = strikeMoment({lie: 'sand', speed: 30, wind: {x: 0, z: 3}}, {rng: mid});
 for (const d of m.dust) {
  near(Math.hypot(d.vx, d.vz), 1.45, 1e-9);
  near(d.vy, .9, 1e-9);
  assert.ok(d.vz > 0 && Math.abs(d.vx) < 1e-9, 'downwind');
  assert.equal(d.life, 1.8);
  near(particleAt(d, 0).alpha, .35);
  near(particleAt(d, .9).alpha, .175);
  near(particleAt(d, 1).y, .9);
 }
 assert.ok(m.life >= 1.8);
});

test('grain shades: about 40% dark, 30% the sand, 30% light; drops have none', () => {
 assert.equal(shadeOf(0), 'dark'); assert.equal(shadeOf(.39), 'dark');
 assert.equal(shadeOf(.41), 'sand'); assert.equal(shadeOf(.69), 'sand');
 assert.equal(shadeOf(.71), 'light'); assert.equal(shadeOf(.999), 'light');
 const sand = {r: .8, g: .6, b: .4};
 const dark = shadeColour(sand, 'dark');
 near(dark.r, .8 * .55); near(dark.g, .6 * .55); near(dark.b, .4 * .55);
 assert.deepEqual(shadeColour(sand, 'sand'), sand);
 const light = shadeColour(sand, 'light');
 near(light.r, .85); near(light.g, .7); near(light.b, .55);
 // The dust is the sand's own colour: whiter, the larger blast read as steam.
 const dust = shadeColour(sand, 'dust');
 near(dust.r, .8); near(dust.b, .4);
 // The shade is the fourth draw of each grain, after its three launch draws.
 const blast = strikeMoment({lie: 'sand', speed: 30}, {rng: seq(.5, .5, .5, .1, .5, .5, .5, .5, .5, .5, .5, .9)});
 assert.deepEqual(blast.grains.slice(0, 3).map(g => g.shade), ['dark', 'sand', 'light']);
 for (const g of contactMoment({what: 'sand', speed: 10}, {rng: () => 0}).grains) assert.equal(g.shade, 'dark');
 for (const g of contactMoment({what: 'water', speed: 15}, {rng: mid}).grains) assert.equal(g.shade, undefined);
 // Over many grains, near the shares.
 let r = 1; const lcg = () => (r = (r * 16807) % 2147483647) / 2147483647;
 const all = []; for (let i = 0; i < 40; i++) all.push(...strikeMoment({lie: 'sand', speed: 30}, {rng: lcg}).grains);
 const share = k => all.filter(g => g.shade === k).length / all.length;
 near(share('dark'), .4, .04); near(share('sand'), .3, .04); near(share('light'), .3, .04);
});

test('a sand landing: 3 m/s or more, clamp(10 + 2 x speed, 16, 48) grains all round, 45 to 78 up, 0.9 s at most, 6 dust', () => {
 assert.equal(contactMoment({what: 'sand', speed: 2.99}), null);
 const counts = [[3, 16], [1, null], [2, null], [10, 30], [30, 48], [3.1, 16], [5, 20]];
 for (const [speed, n] of counts) {
  const m = contactMoment({what: 'sand', speed}, {rng: mid});
  if (n === null) { assert.equal(m, null); continue; }
  assert.equal(m.kind, 'sand-land'); assert.equal(m.grains.length, n, `speed ${speed}`); assert.equal(m.dust.length, 6);
 }
 const lo = contactMoment({what: 'sand', speed: 10}, {rng: () => 0}).grains[0];
 near(upOf(lo), 45, 1e-6); near(speedOf(lo), 1.5, 1e-9);
 const hi = contactMoment({what: 'sand', speed: 10}, {rng: () => 1 - 1e-12}).grains[0];
 near(upOf(hi), 78, 1e-6); near(speedOf(hi), 4, 1e-6);
 const fast = contactMoment({what: 'sand', speed: 40}, {rng: () => 1 - 1e-12}).grains[0];
 near(speedOf(fast), 6, 1e-6);
 for (const g of contactMoment({what: 'sand', speed: 40}, {rng: () => 1 - 1e-12}).grains) assert.ok(g.life <= .9);
});

test('a splash: 4 m/s or more, clamp(24 + 2.2 x speed, 32, 80) drops, 62 to 88 up, three rings 0.28 s apart', () => {
 const m = contactMoment({what: 'water', speed: 15}, {rng: mid});
 assert.equal(m.kind, 'splash');
 assert.equal(m.grains.length, 57);
 assert.equal(contactMoment({what: 'water', speed: 4}, {rng: mid}).grains.length, 33);
 assert.equal(contactMoment({what: 'water', speed: 40}, {rng: mid}).grains.length, 80);
 const lo = contactMoment({what: 'water', speed: 15}, {rng: () => 0}).grains[0];
 near(upOf(lo), 62, 1e-6); near(speedOf(lo), 2.5, 1e-9);
 const hi = contactMoment({what: 'water', speed: 15}, {rng: () => 1 - 1e-12}).grains[0];
 near(upOf(hi), 88, 1e-6); near(speedOf(hi), 2.5 + 15 * .3, 1e-6);
 near(speedOf(contactMoment({what: 'water', speed: 60}, {rng: () => 1 - 1e-12}).grains[0]), 9.5, 1e-6);
 for (const g of m.grains) assert.ok(g.life <= 1.9);
 assert.deepEqual(m.rings.map(r => r.delay), [0, .28, .56]);
 for (const r of m.rings) { assert.equal(r.from, .25); near(r.to, 2.6 + 15 * .1); assert.equal(r.life, 2.6); assert.equal(r.opacity, .6); }
 assert.equal(contactMoment({what: 'water', speed: 60}).rings[0].to, 6);
 near(m.life, .56 + 2.6);
});

test('a ring grows from its start to its end radius over its life, 0.6 down to nothing', () => {
 const r = {delay: .28, from: .25, to: 4.1, life: 2.6, opacity: .6};
 assert.equal(ringAt(r, .2), null);
 const first = ringAt(r, .28);
 near(first.radius, .25); near(first.opacity, .6);
 const mid = ringAt(r, .28 + 1.3);
 assert.ok(mid.radius > .25 + (4.1 - .25) / 2, 'eased out: past half way at half its life');
 near(mid.opacity, .3);
 assert.equal(ringAt(r, .28 + 2.6 + 1e-9), null);
});

test('a ring\'s band is 0.10 m plus 0.02 of its radius, so it thins as it grows', () => {
 near(ringBandAt(0), .1); near(ringBandAt(1), .12); near(ringBandAt(6), .22);
 // The unit ring's inner edge, scaled by the radius, leaves exactly that band.
 for (const radius of [.25, 1, 2.5, 6]) near((1 - ringInnerAt(radius)) * radius, ringBandAt(radius), 1e-12);
 // Thinner, as a share of the ring, the larger it grows.
 assert.ok(ringInnerAt(6) > ringInnerAt(1) && ringInnerAt(1) > ringInnerAt(.25));
 // A ring smaller than its band is a disc, never inside out.
 assert.equal(ringInnerAt(.05), 0); assert.equal(ringInnerAt(0), 0);
});

test('a plop: under 4 m/s, 10 low drops at 0.8 to 2 m/s and one ring to 1.8 m', () => {
 const m = contactMoment({what: 'water', speed: 3.9}, {rng: mid});
 assert.equal(m.kind, 'plop');
 assert.equal(m.grains.length, 10);
 assert.equal(m.rings.length, 1);
 assert.equal(m.rings[0].to, 1.8);
 near(speedOf(contactMoment({what: 'water', speed: 1}, {rng: () => 0}).grains[0]), .8);
 for (const g of m.grains) assert.ok(speedOf(g) <= 2 + 1e-9);
 assert.ok(contactMoment({what: 'water', speed: 0}), 'a ball rolling in at any speed plops');
});

test('drops and rings take the night: white by day, the night\'s colour at full night, between them at dusk', () => {
 const night = {r: .1, g: .2, b: .4};
 assert.deepEqual(waterTint(1, night), {r: 1, g: 1, b: 1});
 assert.deepEqual(waterTint(0, night), night);
 const dusk = waterTint(.5, night);
 near(dusk.r, .55); near(dusk.g, .6); near(dusk.b, .7);
 // No hour known: as by day, never dark.
 assert.deepEqual(waterTint(undefined, night), {r: 1, g: 1, b: 1});
 assert.deepEqual(waterTint(NaN, night), {r: 1, g: 1, b: 1});
});

test('nothing else has a moment', () => {
 for (const what of ['canopy', 'tree', 'fairway', 'rough', 'green', 'cup', 'flagstick', 'pole', 'home', undefined]) assert.equal(contactMoment({what, speed: 30}), null, what);
 assert.equal(contactMoment(null), null);
});

test('Low and Phone throw half (rounded up) and a splash has two rings', () => {
 for (const tier of ['low', 'phone']) {
  const b = strikeMoment({lie: 'sand', speed: 30}, {tier, rng: mid});
  assert.equal(b.grains.length, 75); assert.equal(b.dust.length, 8);
  const l = contactMoment({what: 'sand', speed: 3}, {tier, rng: mid});
  assert.equal(l.grains.length, 8); assert.equal(l.dust.length, 3);
  const s = contactMoment({what: 'water', speed: 15}, {tier, rng: mid});
  assert.equal(s.grains.length, 29); assert.equal(s.rings.length, 2);
  const p = contactMoment({what: 'water', speed: 1}, {tier, rng: mid});
  assert.equal(p.grains.length, 5); assert.equal(p.rings.length, 1);
 }
 for (const tier of ['medium', 'high', 'ultra']) assert.equal(contactMoment({what: 'water', speed: 15}, {tier, rng: mid}).rings.length, 3);
});

test('the size rule: never under 2.5 pixels far away, never over 12 times the dot', () => {
 // Near: the dot's own size.
 assert.equal(seenSize(.05, 5, 50, 1080), .05);
 // Far: 2.5 pixels' worth of metres at that distance.
 const d = 150, px = 2 * d * Math.tan(25 * RAD) / 1080;
 near(seenSize(.05, d, 50, 1080), 2.5 * px, 1e-12);
 // Very far: capped.
 near(seenSize(.05, 2000, 50, 1080), .6, 1e-12);
 // A taller drawing needs less growth.
 assert.ok(seenSize(.05, d, 50, 2160) < seenSize(.05, d, 50, 1080));
 // three's size is world size over tan(fov/2).
 near(pointSizeFor(.1, 90), .1, 1e-12);
});

test('a moment plays for its longest part', () => {
 assert.equal(lifeOf([{life: .3}], [{life: 1.6}], []), 1.6);
 assert.equal(lifeOf([], [], [{delay: .56, life: 2.4}]), 2.96);
 const m = contactMoment({what: 'sand', speed: 10}, {rng: seq(.1, .9, .4, .7)});
 assert.equal(m.life, lifeOf(m.grains, m.dust, m.rings));
});
