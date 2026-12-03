// A DRIVE THAT CREPT DOWN THE FAIRWAY (the owner, 2 December 2026: "ive
// noticed the drive creeping on fairways happening"). With the green's speed
// law on fairway turf, a ball on a fairway a little steeper than the steepest
// it rests on found a speed where slope and resistance balanced, and crept
// down at 0.5-1 m/s for 30 s and more. Fairway and tee now sit a ball down
// below 1 m/s (turf.js, THE FAIRWAY AT A CRAWL; RESEARCH, *A drive that crept
// down the fairway*). Their rolling constant is NOT rescaled: at and above
// 1 m/s they roll exactly as before, and a Stimpmeter would read about 7% less
// than the table's `stimp` (PLACED). What can be silently wrong: the fast part
// of a fairway roll moving at all, the Stimp reading drifting from the figures
// written in the docs, a steady crawl surviving on some slope, any other
// surface's rolling or any putt moving at all, and the stock clubs going
// shorter or longer on flat fairway.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {simulateShot, YARD} from '../src/physics.js';
import {turfOf, rollDecelerationAt, rollOut, releasedDistance, STIMP_RELEASE_SPEED, FOOT} from '../src/turf.js';
import {CLUBS} from '../src/clubs.js';
import {SPEEDS, SURFACES, MOWN, FAST, CONDITIONS, PUTTS, plane} from './fairway-creep-cases.mjs';

// Written from the code before the fix (docs/studies/fairway-1-0/creep-capture.mjs).
const BEFORE = JSON.parse(readFileSync(new URL('./fixtures/fairway-creep/before.json', import.meta.url), 'utf8'));
const G = 9.80665, FIRMS = ['soft', 'medium', 'firm'];
const release = (speed, extra = {}) => ({origin: {x: 0, z: 0}, aim: 0, hla: 0, spinAxis: 0, speed, vla: 0, spin: 0, roll: speed, ...extra});

test('fairway and tee roll exactly as before at and above 1 m/s, to the bit', () => {
 for (const s of MOWN) for (const [name, c] of Object.entries(CONDITIONS)) {
  const was = BEFORE.fast[`${s} ${name}`];
  assert.equal(turfOf(s, c).c, was.c, `${s} ${name}: c`);
  assert.deepEqual(FAST.map(v => rollDecelerationAt(s, c, v)), was.at, `${s} ${name}: deceleration`);
 }
});

test('fairway and tee read about 7% under their table Stimp, as the docs say', () => {
 // The table (3.9 / 4.9 / 6.2 and 3.3 / 4.0 / 5.0 ft) sets c; this is what a
 // Stimpmeter would read (turf.js, RESEARCH).
 const read = {fairway: [3.63, 4.56, 5.77], tee: [3.07, 3.72, 4.65]};
 for (const [surface, feet] of Object.entries(read)) FIRMS.forEach((firm, i) => {
  const c = {courseFirmness: firm};
  const closed = releasedDistance(STIMP_RELEASE_SPEED, c, surface) / FOOT;
  assert.ok(Math.abs(closed - feet[i]) < .01, `${surface} ${firm}, closed form: ${closed.toFixed(3)} ft`);
  const r = simulateShot(release(STIMP_RELEASE_SPEED), plane(surface, 0), {turf: c});
  assert.ok(Math.abs(r.total / FOOT - feet[i]) < feet[i] * .01, `${surface} ${firm}, integrated: ${(r.total / FOOT).toFixed(3)} ft`);
 });
});

test('closed form and integration agree on fairway run-outs, below and above the floor', () => {
 for (const firm of FIRMS) for (const v of [.3, .8, 1.5, 3]) {
  const c = {courseFirmness: firm}, r = simulateShot(release(v), plane('fairway', 0), {turf: c});
  const closed = rollOut(turfOf('fairway', c), v);
  assert.ok(Math.abs(closed / r.total - 1) < .02, `${firm}, ${v} m/s: closed ${closed.toFixed(3)} against ${r.total.toFixed(3)}`);
 }
});

test('below 1 m/s the fairway holds a ball harder the slower it goes', () => {
 for (const firm of FIRMS) {
  const a = v => rollDecelerationAt('fairway', {courseFirmness: firm}, v);
  for (let v = 0; v < 1; v += .05) assert.ok(a(v) > a(v + .05) - 1e-12, `${firm} at ${v.toFixed(2)} m/s`);
  assert.ok(Math.abs(a(0) / a(1) - 1.15) < 1e-9, 'fifteen per cent harder at a standstill');
 }
});

// On a plane of every grade up to 25%, a ball set rolling below 1 m/s either
// stops or runs on past 1 m/s: no steady crawl. Before the fix, on 12% medium
// fairway a ball released at 0.5 m/s was still crawling at 0.53 m/s at 70 s.
test('no fairway slope keeps a ball crawling under 1 m/s', () => {
 for (const firm of FIRMS) for (let pct = 0; pct <= 25; pct += .5) for (const v0 of [.2, .5, .8]) {
  const r = simulateShot(release(v0), plane('fairway', pct / 100), {turf: {courseFirmness: firm}});
  const pts = r.points.filter(p => p.v != null);
  const passed = pts.findIndex(p => p.v > 1);
  const under = passed < 0 ? r.time : pts[passed].t;
  assert.ok(r.time < 69 || passed >= 0, `${firm}, ${pct}%, from ${v0} m/s: never stopped and never passed 1 m/s`);
  assert.ok(under < 30, `${firm}, ${pct}%, from ${v0} m/s: ${under.toFixed(1)} s under 1 m/s`);
 }
});

test('a drive on a 12% downhill medium fairway comes to rest', () => {
 // Before the fix it ran to the 70 s cap, 59.8 yd of roll, still moving.
 const c = CLUBS.driver;
 const r = simulateShot({origin: {x: 0, z: 0}, aim: 0, hla: 0, spinAxis: 0, speed: c.speed, vla: c.vla, spin: c.spin}, plane('fairway', .12), {turf: {stimp: 10, greenFirmness: 'medium', courseFirmness: 'medium'}});
 assert.ok(r.time < 40, `still rolling at ${r.time.toFixed(1)} s`);
 assert.ok((r.total - r.carry) / YARD < 40, `rolled ${((r.total - r.carry) / YARD).toFixed(1)} yd`);
});

test('every other surface rolls exactly as before, to the bit', () => {
 for (const s of SURFACES) for (const [name, c] of Object.entries(CONDITIONS)) {
  const was = BEFORE.roll[`${s} ${name}`], row = turfOf(s, c);
  assert.equal(row.c, was.c, `${s} ${name}: c`);
  assert.deepEqual(SPEEDS.map(v => rollDecelerationAt(s, c, v)), was.at, `${s} ${name}: deceleration`);
  assert.deepEqual(SPEEDS.map(v => rollOut(row, v)), was.out, `${s} ${name}: run-out`);
 }
});

test('eighteen putts run exactly as before, to the bit', () => {
 assert.equal(PUTTS.length, 18);
 for (const p of PUTTS) {
  const r = simulateShot({origin: {x: 0, z: 0}, aim: 0, hla: 0, spinAxis: 0, speed: p.mph * .44704, vla: 0, spin: 0}, plane('green', p.grade), {turf: {stimp: p.stimp, greenFirmness: 'medium', courseFirmness: 'medium'}});
  const was = BEFORE.putts[`${p.mph} mph, Stimp ${p.stimp}, grade ${p.grade}`];
  assert.equal(r.total, was.total); assert.equal(r.time, was.time); assert.deepEqual(r.end, was.end);
 }
});

test('the stock driver, 7 iron and wedge go as far on flat fairway as before', () => {
 // Measured with the fix: 0.04 to 0.15 yd shorter for every one of them.
 for (const firm of FIRMS) for (const id of ['driver', 'iron7', 'wedge']) {
  const c = CLUBS[id];
  const r = simulateShot({origin: {x: 0, z: 0}, aim: 0, hla: 0, spinAxis: 0, speed: c.speed, vla: c.vla, spin: c.spin}, plane('fairway', 0), {turf: {stimp: 10, greenFirmness: 'medium', courseFirmness: firm}});
  const was = BEFORE.clubs[`${id} ${firm}`], now = r.total / YARD;
  assert.ok(Math.abs(now - was) < .25, `${id} ${firm}: ${now.toFixed(2)} yd against ${was.toFixed(2)}`);
 }
});
