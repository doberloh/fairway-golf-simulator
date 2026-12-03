// Leaves in the ball's flight (physics.js `simulateShot` with `leaves`,
// 1 December 2026): absent, every flight is what it was; present, a round's
// shot is the same on every call and on every screen, and a friend's challenge
// flown again agrees. Which shots get leaves is leaves.js `leavesFor`.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {simulateShot} from '../src/physics.js';
import {leavesFor, DEFAULT_LEVEL} from '../src/leaves.js';
import {gridShot, shotNumbers, shotFrom} from '../src/rival.js';
import {FLIGHT_CASES} from './leaves-cases.mjs';

// Captured from physics.js BEFORE it learned about leaves (1 December 2026,
// scratch capture-flights.mjs), re-captured 2 December 2026 with leaves absent
// after the fairway crawl change (turf.js, THE FAIRWAY AT A CRAWL), which moved
// only where a ball rolling on fairway or tee stops: every case here ends on
// fairway, and only its end, time and point count moved. [end x, end z, carry,
// time, treeHits, points, contacts]. Absent `leaves` or null, every one must
// come out to the bit.
const BEFORE = {
 'iron7 through an oak (trunk)': [0, 11.560951067554205, 15.445711968980559, 6.8041666666666005, 1, 410, 6],
 'iron7 past an oak': [3.5, 132.29919209956418, 128.2094685067928, 8.354166666666513, 0, 503, 5],
 'driver through a spruce and a pine': [0, 246.36996090180975, 232.29571426166194, 11.408333333333006, 0, 687, 6],
 'wedge over an oak': [2.5, 71.68280969328278, 80.78831703068077, 5.9124999999999845, 0, 357, 4],
 'putt under an oak': [2.5, 33.848374958339456, 0, 2.4833333333333516, 0, 151, 0],
 'iron7 in the open': [0, 132.29919209956418, 128.2094685067928, 8.354166666666513, 0, 503, 5],
};

const fly = (c, extra = {}) => simulateShot(c.shot, c.course, {...(c.options || {}), ...extra});
const facts = r => [r.end.x, r.end.z, r.carry, r.time, r.treeHits, r.points.length, r.contacts.length];

test('without leaves, every flight is the flight it was before', () => {
 const cases = FLIGHT_CASES();
 assert.ok(BEFORE, 'the flights captured before physics.js changed are owed (scratch capture-flights.mjs)');
 assert.deepEqual(Object.keys(BEFORE), Object.keys(cases));
 for (const [name, c] of Object.entries(cases)) {
  assert.deepEqual(facts(fly(c)), BEFORE[name], name);
  assert.deepEqual(facts(fly(c, {leaves: null})), BEFORE[name], name + ', leaves null');
 }
});

test('which shots get leaves: a round\'s shot only; not the range, a practice challenge or a putt', () => {
 assert.equal(leavesFor(), DEFAULT_LEVEL);
 assert.equal(leavesFor({range: false, challenge: false, putt: false}), DEFAULT_LEVEL);
 assert.equal(leavesFor({range: true}), null);
 assert.equal(leavesFor({challenge: true}), null);
 assert.equal(leavesFor({putt: true}), null);
 // Only three callers pass leaves; every preview, trial putt and lab flight
 // calls simulateShot without them.
 const calls = [];
 for (const file of ['main.js', 'ai/golfer.js', 'swing-meter.js', 'plays-like.js', 'clubs.js', 'caddie.js', 'ai/play.js', 'ai/rating.js', 'aim-preview.js', 'lab.js']) {
  let src = '';
  try { src = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8'); } catch { continue; }
  for (const m of src.matchAll(/\bleaves:\s*(?:leaves \? )?leavesFor\(/g)) calls.push(file);
 }
 assert.deepEqual(calls.sort(), ['ai/golfer.js', 'main.js', 'main.js'], 'flyShot, rivalTrails and the golfer\'s full shot');
 const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
 assert.match(main, /leaves:leavesFor\(\{range:rangeMode,challenge:!!challenge,putt:lie==='green'\|\|c\.code==='PT'\}\)/, 'flyShot');
 assert.match(main, /leaves:leavesFor\(\{putt:!f\.flagstick\}\)/, 'rivalTrails');
});

test('a round\'s shot through trees is the same flight on every call', () => {
 const c = FLIGHT_CASES()['driver through a spruce and a pine'];
 for (let i = 0; i < 12; i++) {
  const shot = gridShot({...c.shot, aim: c.shot.aim + i * .137, vla: c.shot.vla + i * .05});
  const a = simulateShot(shot, c.course, {leaves: 'real'}), b = simulateShot(shot, c.course, {leaves: 'real'});
  assert.deepEqual(facts(a), facts(b));
  assert.deepEqual(a.points, b.points);
  assert.deepEqual(a.contacts, b.contacts);
  assert.equal(a.leafHits, b.leafHits);
 }
});

test('leaves change shots through crowns, and only those', () => {
 const cases = FLIGHT_CASES();
 let changed = 0, hits = 0;
 for (let i = 0; i < 40; i++) {
  const c = cases['driver through a spruce and a pine'], shot = gridShot({...c.shot, aim: c.shot.aim + (i - 20) * .05});
  const off = simulateShot(shot, c.course), on = simulateShot(shot, c.course, {leaves: 'real'});
  const moved = on.end.x !== off.end.x || on.end.z !== off.end.z;
  // A ball moves exactly when the leaves met it; one they missed is untouched to the bit.
  assert.equal(moved, on.leafHits > 0, `drive ${i}: moved ${moved}, ${on.leafHits} encounters`);
  if (!moved) assert.deepEqual(facts(on), facts(off));
  if (moved) changed++;
  hits += on.leafHits;
  for (const k of on.contacts.filter(k => k.leaf)) assert.ok(k.what === 'canopy' || k.what === 'trunk', k.what);
  assert.equal(off.leafHits, 0);
 }
 // Through a spruce's upper crown then a pine, about half the drives meet
 // something (18 of 40 on 1 December 2026: the rest found the gaps).
 assert.ok(changed >= 10 && changed < 40, `${changed} of 40 drives through a spruce changed`);
 assert.ok(hits >= changed, `${hits} encounters`);
 // A putt rolls under the oak; a shot in the open meets no crown: untouched.
 for (const name of ['putt under an oak', 'iron7 in the open']) {
  const c = cases[name];
  assert.deepEqual(facts(fly(c, {leaves: 'harsh'})), facts(fly(c)), name);
 }
});

test('the crowns a course keeps fly the same ball as crowns found afresh, to the bit', async () => {
 const {world} = await import('./worlds.mjs');
 const {STARTING_COURSE} = await import('../src/settings-schema.js');
 const {worldCases} = await import('./leaves-cases.mjs');
 const w = world({...STARTING_COURSE, holes: 9, seed: 'LEAVES-1'});
 const cases = Object.values(worldCases(w));
 assert.ok(cases.length >= 4);
 let hits = 0;
 for (let i = 0; i < 50; i++) {
  const c = cases[i % cases.length], shot = gridShot({...c.shot, aim: c.shot.aim + (Math.floor(i / cases.length) - 4) * .4});
  // The hole itself keeps its crowns after the first call; a copy of it is
  // a new object and finds them afresh.
  const kept = simulateShot(shot, c.course, {...c.options, leaves: 'real'});
  const fresh = simulateShot(shot, {...c.course}, {...c.options, leaves: 'real'});
  assert.deepEqual(facts(kept), facts(fresh));
  assert.deepEqual(kept.points, fresh.points);
  assert.deepEqual(kept.contacts, fresh.contacts);
  hits += kept.leafHits;
 }
 assert.ok(hits > 0, 'some of the fifty met leaves');
});

test('a friend\'s challenge flown again meets the same leaves: nothing new travels in the code', () => {
 const cases = FLIGHT_CASES();
 for (const name of ['driver through a spruce and a pine', 'iron7 through an oak (trunk)', 'iron7 past an oak']) {
  const c = cases[name];
  for (let i = 0; i < 8; i++) {
   // As main.js: grid the shot, fly it with flyShot's leaves (a full shot,
   // the flagstick in), log it; then as rivalTrails: read it back and fly.
   const shot = gridShot({...c.shot, aim: c.shot.aim + i * .0123456, speed: c.shot.speed + i * .00777});
   const flown = simulateShot(shot, c.course, {leaves: leavesFor({putt: false}), flagsticks: {current: true}});
   const back = shotFrom(shotNumbers(shot, flown.end, {flagstick: true}));
   const again = simulateShot(back.shot, c.course, {leaves: leavesFor({putt: !back.flagstick}), flagsticks: {current: back.flagstick}});
   assert.equal(again.end.x, flown.end.x, name);
   assert.equal(again.end.z, flown.end.z, name);
   assert.equal(again.leafHits, flown.leafHits, name);
  }
 }
});
