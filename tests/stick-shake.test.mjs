// THE FLAGSTICK SHAKES (piece 5, part 2a, the cup's moment; src/shot-moments.js
// stickShake, restartShake, stickShakeAt, stickLeanAt): a ball striking the
// stick, or dropping in beside it with the stick in, tips it about its foot,
// first away from the ball, a damped wobble gone in 2.5 s -- round the upright
// since part 2c (stickLeanAt). Every number is PLACED; these
// hold the table as written, so a tuning is a deliberate edit here too. The
// wiring (renderer, main.js, the lab) is tests/stick-shake-wiring.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {stickShake, restartShake, stickShakeAt, stickLeanAt, contactMoment, MOMENTS} from '../src/shot-moments.js';
import {cupSim, CUP_RADIUS, BALL_RADIUS} from '../src/cup.js';
import {FLAGSTICK_HOLE_R} from '../src/physics.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`);
const PIN = {x: 0, z: 100};
const hit = (speed, at = {x: 0, z: 99.97}) => stickShake({what: 'flagstick', speed, ...at}, {pin: PIN});

test('the table as written', () => {
 assert.deepEqual(MOMENTS.stickShake, {amp: 3.6, perSpeed: .75, cap: 12, cupAmp: 4.5, hz: 3, life: 2.5, near: .5, round: true});
 assert.equal(hit(2).round, true, 'the plan carries the switch');
});

// The lean as a vector on the ground (x = sin, z = cos of its way), degrees.
const leanVec = (s, t) => { const l = stickLeanAt(s, t); return {x: l.deg * Math.sin(l.dir), z: l.deg * Math.cos(l.dir)}; };
test('part 2c, ROUND: the top goes round the upright, first toward the heading, at 3 Hz, shrinking as before, and ends upright', () => {
 const s = hit(4), amp = s.amp;
 assert.deepEqual(stickLeanAt(s, 0), {deg: 0, dir: s.heading});
 // Starts from upright, toward the heading (away from the ball), never a jump.
 const first = leanVec(s, .005);
 assert.ok(first.z > 0 && Math.abs(first.x) < first.z * .2, `first toward the heading (${JSON.stringify(first)})`);
 assert.ok(Math.hypot(first.x, first.z) < .2 * amp, 'grows from upright');
 for (let t = .001; t < .1; t += .001) assert.ok(Math.hypot(...Object.values(leanVec(s, t + .001))) - Math.hypot(...Object.values(leanVec(s, t))) < .15, 'no jump');
 // A quarter turn in, at its full lean, a quarter of the way round.
 const q = stickLeanAt(s, 1 / 12);
 near(q.deg, amp * (1 - 1 / 12 / 2.5) ** 2, 1e-9); near(q.dir, s.heading + Math.PI / 2, 1e-9);
 // Then round: the lean's size is the old envelope and its way turns 3 times a second.
 for (const t of [.2, .5, .75, 1.3, 2]) {
  const l = stickLeanAt(s, t);
  near(l.deg, amp * (1 - t / 2.5) ** 2, 1e-9); near(l.dir, s.heading + 2 * Math.PI * 3 * t, 1e-9);
 }
 // Seen from ANY side, the lean across the view swings left and right at 3 Hz:
 // the sign of the across component reverses every sixth of a second.
 for (const side of [0, Math.PI / 2, Math.PI, 2.2]) {
  const across = t => { const v = leanVec(s, t); return v.x * Math.cos(side) - v.z * Math.sin(side); };
  const flips = []; let last = Math.sign(across(.2));
  for (let t = .2; t < 2.4; t += .001) { const g = Math.sign(across(t)); if (g && g !== last) { flips.push(t); last = g; } }
  const gaps = flips.slice(1).map((t, i) => t - flips[i]);
  assert.ok(gaps.length >= 10 && gaps.every(g => Math.abs(g - 1 / 6) < .01), `seen from ${side.toFixed(2)}: reversals ${gaps.map(g => g.toFixed(3)).join(' ')}`);
 }
 // Never past its amplitude; ends exactly upright.
 for (let t = 0; t <= 2.5; t += .001) assert.ok(stickLeanAt(s, t).deg <= amp + 1e-12 && stickLeanAt(s, t).deg >= 0);
 for (const t of [2.5, 2.51, 4, -1]) assert.equal(stickLeanAt(s, t).deg, 0);
 assert.ok(stickLeanAt(s, 2.499).deg < 1e-4, 'no jump at its end');
 assert.equal(stickLeanAt(null, .1).deg, 0);
});

test('part 2c: the switch off is the old to-and-fro, exactly', () => {
 const s = {...hit(4), round: false};
 for (const t of [0, .02, .1, .25, .75, 1.6, 2.49, 2.5]) assert.deepEqual(stickLeanAt(s, t), {deg: stickShakeAt(s, t), dir: s.heading});
});

test('a ball striking the stick: 3.6 degrees plus 0.75 a m/s, at most 12 (part 2c; first 2.4, 0.5, 8); 3 Hz, 2.5 s', () => {
 for (const [speed, amp] of [[0, 3.6], [2, 5.1], [4, 6.6], [11.2, 12], [30, 12]]) near(hit(speed).amp, amp);
 const s = hit(2);
 assert.equal(s.hz, 3); assert.equal(s.life, 2.5);
 // A flagstick contact shakes whatever `pinIn` says: the flight only has one
 // when a stick is standing (this hole's in, or another hole's).
 assert.ok(stickShake({what: 'flagstick', speed: 1, x: 0, z: 99.97}, {pin: PIN, pinIn: false}));
});

test('a ball dropping in with the stick in: a flat 4.5 degrees (part 2c; first 3); with it out, or the made-up drop, nothing', () => {
 for (const speed of [.3, 1.5, 6]) near(stickShake({what: 'cup', speed, x: .03, z: 100}, {pin: PIN, pinIn: true}).amp, 4.5);
 assert.equal(stickShake({what: 'cup', speed: 1.5, x: .03, z: 100}, {pin: PIN, pinIn: false}), null, 'a putt: the stick is out');
 assert.equal(stickShake({what: 'cup', speed: 1.5, x: .03, z: 100}, {pin: PIN}), null, 'pin in is never assumed');
 // main.js soundsOf adds a 'cup' contact for a ball too gentle to make one,
 // marked `made`: it never shakes, so it never doubles a real contact's shake.
 assert.equal(stickShake({what: 'cup', speed: 1, x: 0, z: 100, made: true}, {pin: PIN, pinIn: true}), null);
});

test('nothing else shakes it', () => {
 for (const what of ['green', 'fringe', 'rim', 'sand', 'water', 'trunk', 'canopy', undefined]) assert.equal(stickShake({what, speed: 5, x: 0, z: 100}, {pin: PIN, pinIn: true}), null, String(what));
 assert.equal(stickShake(null), null);
 // And the stick's contacts throw nothing up (contactMoment), as before.
 assert.equal(contactMoment({what: 'flagstick', speed: 5, x: 0, z: 100}, {pin: PIN}), null);
 assert.equal(contactMoment({what: 'cup', speed: 5, x: 0, z: 100}, {pin: PIN}), null);
});

test('it tips first AWAY from the ball: from the contact to the pin, else from where the shot was struck', () => {
 // The ball on the stick's -z side (coming up the hole): tips toward +z.
 near(hit(3, {x: 0, z: 99.97}).heading, 0);
 near(hit(3, {x: -.03, z: 100}).heading, Math.PI / 2, 1e-9);
 near(hit(3, {x: .03, z: 100}).heading, -Math.PI / 2, 1e-9);
 // On the pin's centre (the lab's drop, the made-up contact's place): from `from`.
 near(stickShake({what: 'cup', speed: 1, x: 0, z: 100}, {pin: PIN, pinIn: true, from: {x: -20, z: 100}}).heading, Math.PI / 2, 1e-9);
 assert.equal(stickShake({what: 'cup', speed: 1, x: 0, z: 100}, {pin: PIN, pinIn: true}).heading, 0, 'neither: 0');
});

test('the wobble: starts upright, first toward the heading, never past its amplitude, ends exactly upright', () => {
 const s = hit(4);
 assert.equal(stickShakeAt(s, 0), 0);
 assert.ok(stickShakeAt(s, .02) > 0, 'first toward the heading (away from the ball)');
 assert.ok(stickShakeAt(s, .25) < 0, 'then back past upright');
 let peak = 0;
 for (let t = 0; t <= 2.5; t += .001) peak = Math.max(peak, Math.abs(stickShakeAt(s, t)));
 assert.ok(peak <= s.amp && peak > .8 * s.amp, `peak ${peak} of ${s.amp}`);
 // Damped: each swing smaller than the one before (the 3 Hz peaks are a
 // twelfth of a second in, then every sixth).
 near(stickShakeAt(s, 1 / 12), s.amp * (1 - 1 / 12 / 2.5) ** 2, 1e-9);
 for (let k = 0; k < 13; k++) assert.ok(Math.abs(stickShakeAt(s, 1 / 12 + (k + 1) / 6)) < Math.abs(stickShakeAt(s, 1 / 12 + k / 6)), `swing ${k + 1}`);
 // Still a third of its size 0.8 s in, when a chip's camera arrives.
 assert.ok(Math.abs(stickShakeAt(s, .75)) > .4 * s.amp);
 for (const t of [2.5, 2.51, 4, -1]) assert.equal(stickShakeAt(s, t), 0);
 assert.ok(Math.abs(stickShakeAt(s, 2.499)) < 1e-4, 'no jump at its end');
 assert.equal(stickShakeAt(null, .1), 0);
});

test('a second contact while it shakes restarts it, at the larger amplitude, never the sum', () => {
 const strike = hit(8), drop = stickShake({what: 'cup', speed: 1, x: .03, z: 100}, {pin: PIN, pinIn: true});
 near(strike.amp, 9.6);
 // The stick struck, then the ball rattling in beside it 0.2 s later.
 const r = restartShake(strike, .2, drop);
 near(r.amp, 9.6); assert.equal(r.heading, drop.heading); assert.equal(r.life, 2.5);
 // The other way round: the larger wins.
 near(restartShake(drop, .1, strike).amp, 9.6);
 // Past the first's life it is a fresh shake at its own amplitude.
 near(restartShake(strike, 2.5, drop).amp, 4.5);
 near(restartShake(null, 0, drop).amp, 4.5);
 // A made-up drop after a real strike: stickShake gives null, the shake goes on unchanged.
 const made = stickShake({what: 'cup', speed: 1, x: 0, z: 100, made: true}, {pin: PIN, pinIn: true});
 assert.equal(restartShake(strike, .2, made), strike);
});

test('real cup.js runs with the stick in: every stick or cup contact is beside the pin and shakes it; how many holed with no cup contact', () => {
 // Started as physics.js starts them (a step short of the hole), many speeds,
 // lines and descents, the stick in.
 const hole = {x: 0, z: 0, y: 0, gx: 0, gz: 0}, pin = {x: 0, z: 0};
 let shook = 0, holed = 0, holedSilent = 0;
 for (const down of [0, 2, 5, 9, 14]) for (const along of [.5, 1.5, 3, 6, 10, 20]) for (const off of [0, .02, .04, .06]) {
  const back = Math.max(.07, CUP_RADIUS + .012 + along / 240);
  const out = cupSim({p: [off, BALL_RADIUS + (down ? .01 : 0), -back], v: [0, -down, along], w: [0, 0, 0]}, hole, {pin: FLAGSTICK_HOLE_R});
  for (const c of out.contacts) {
   if (c.what !== 'flagstick' && c.what !== 'cup') continue;
   assert.ok(Math.hypot(c.x, c.z) < MOMENTS.stickShake.near, `${c.what} ${Math.hypot(c.x, c.z)} m from the pin`);
   const s = stickShake(c, {pin, pinIn: true, from: {x: 0, z: -5}});
   assert.ok(s && Number.isFinite(s.heading) && s.amp > 0 && s.amp <= MOMENTS.stickShake.cap, `${c.what} at ${c.speed}`);
   shook++;
  }
  if (out.holed) { holed++; if (!out.contacts.some(c => c.what === 'cup')) holedSilent++; }
 }
 assert.ok(shook > 20 && holed > 10, `contacts that shook ${shook}, holed ${holed}`);
 // Held as found (34 holed, none silent): every one of these holed balls made
 // a real cup contact, so the made-up drop never shaking costs none of them
 // their shake.
 assert.equal(holedSilent, 0, `${holedSilent} of ${holed} holed with no real cup contact`);
});
