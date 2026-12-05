// THE FORECAST (weather.js forecastOf, forecast.js forecastWords; piece 2 step
// C6 item 3, 5 December 2026): the card says only what the weather module
// decides -- the same sky hole by hole as `weatherAt`, a front never before
// the turn, Settled in one line, an endless run a block of eighteen at a time
// -- and names the wind by its level and where it comes from.
import test from 'node:test';
import assert from 'node:assert/strict';
import {weatherAt, forecastOf, forecastFor, frontEarliest} from '../src/weather.js';
import {forecastWords, forecastStretches, windLevelOf, compassFrom, ordinal, DAMP_FROM} from '../src/forecast.js';
import {WIND_LEVELS} from '../src/settings-schema.js';

const SEEDS = Array.from({length: 400}, (_, i) => `F-${i}`);
const BASE = {wind: 10, windDirection: 225};

test('the levels are the shared table: No wind 0, Light 4, Medium 10, Strong 16', () => {
 assert.deepEqual(WIND_LEVELS.map(l => [l.id, l.mph]), [['none', 0], ['light', 4], ['medium', 10], ['strong', 16]]);
});

test('the forecast is the sky weatherAt gives, hole by hole, on 9, 18 and an endless run', () => {
 for (const weather of ['changing', 'forecast']) for (const seed of SEEDS.slice(0, 120)) {
  for (const holes of [9, 18]) {
   const f = forecastOf({seed, weather, holes, base: BASE});
   assert.equal(f.list.length, holes);
   assert.equal(f.endless, false);
   for (const h of f.list) {
    const w = weatherAt({seed, weather, hole: h.hole, seat: 0, stroke: 1, base: BASE, holes});
    assert.deepEqual([h.cover, h.rain, h.wetness], [w.cover, w.rain, w.wetness], `${weather} ${seed} ${holes} hole ${h.hole}`);
   }
  }
  // Endless: the block the player is in, numbered as the run numbers it.
  const e = forecastOf({seed, weather, base: BASE, from: 20});
  assert.equal(e.endless, true);
  assert.deepEqual(e.list.map(h => h.hole), Array.from({length: 18}, (_, i) => 18 + i));
  for (const h of e.list) {
   const w = weatherAt({seed, weather, hole: h.hole, base: BASE});
   assert.deepEqual([h.cover, h.rain, h.wetness], [w.cover, w.rain, w.wetness], `endless ${weather} ${seed} hole ${h.hole}`);
  }
 }
});

test('a hole\'s wind in the forecast is the round\'s, freshened and veered only by the front', () => {
 for (const seed of SEEDS.slice(0, 150)) {
  const f = forecastOf({seed, weather: 'changing', holes: 18, base: BASE});
  for (const h of f.list) {
   assert.ok(h.wind >= BASE.wind && h.wind <= BASE.wind * 1.25 + 1e-9, `${seed} ${h.hole}: ${h.wind}`);
   const off = Math.min(Math.abs(h.windDirection - 225), 360 - Math.abs(h.windDirection - 225));
   assert.ok(off <= 25 + 1e-9, `${seed} ${h.hole}: ${h.windDirection}`);
   if (h.hole < frontEarliest(18)) assert.deepEqual([h.wind, h.windDirection], [10, 225], 'nothing moves before the turn');
  }
  assert.ok(forecastOf({seed, weather: 'changing', holes: 18, base: {wind: 0, windDirection: 225}}).list.every(h => h.wind === 0), 'no wind stays no wind');
 }
 const s = forecastOf({seed: 'X', weather: 'steady', holes: 9, base: {wind: 7.5, windDirection: 12}});
 assert.ok(s.list.every(h => h.cover === 0 && h.rain === 0 && h.wetness === 0 && h.wind === 7.5 && h.windDirection === 12));
});

// forecastFor as it was written before forecastOf (weather.js at 0d189005),
// kept here to prove the rewrite gives the same output.
const forecastForBefore = (weekSeed, holes = 18) => Array.from({length: holes}, (_, hole) => {
 const w = weatherAt({seed: weekSeed, weather: 'forecast', hole, base: {wind: 0, windDirection: 0}, holes});
 return {hole, cover: w.cover, rain: w.rain, wetness: w.wetness};
});
test('forecastFor through forecastOf gives exactly what it gave before', () => {
 const seeds = ['WEEK-2026-49', 'WEEK-2026-50', 'WEEK-2027-01', ...SEEDS.slice(0, 60)];
 for (const seed of seeds) {
  for (const holes of [9, 18]) assert.deepEqual(forecastFor(seed, holes), forecastForBefore(seed, holes), `${seed} ${holes}`);
  assert.deepEqual(forecastFor(seed), forecastForBefore(seed), `${seed} default`);
 }
});

test('the wind is named by its nearest level, and where it comes from', () => {
 const at = mph => windLevelOf(mph).id;
 assert.deepEqual([0, 1.9, 2, 2.1, 4, 6.9, 7, 7.1, 10, 13, 13.1, 16, 25].map(at),
  ['none', 'none', 'none', 'light', 'light', 'light', 'light', 'medium', 'medium', 'medium', 'strong', 'strong', 'strong'], 'halfway takes the lower');
 assert.equal(windLevelOf(NaN).id, 'none');
 assert.equal(windLevelOf(5, null), null);
 assert.equal(windLevelOf(9, [...WIND_LEVELS].reverse()).id, 'medium', 'the table in any order');
 // The setting is the bearing the wind blows TOWARD.
 assert.equal(compassFrom(225), 'from the north-east');
 assert.equal(compassFrom(0), 'from the south');
 assert.equal(compassFrom(180), 'from the north');
 assert.equal(compassFrom(270), 'from the east');
 assert.equal(compassFrom(65), 'from the south-west');
 assert.equal(compassFrom(359), 'from the south');
 assert.equal(compassFrom(undefined), null);
 assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111, 112].map(ordinal), ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '101st', '111th', '112th']);
});

test('Settled is one line', () => {
 const w = forecastWords(forecastOf({seed: 'S', weather: 'steady', holes: 18, base: {wind: 4, windDirection: 225}}));
 assert.deepEqual(w.lines, ['Settled: dry and clear, light wind from the north-east.']);
 assert.equal(w.text, w.lines[0]);
 assert.deepEqual(forecastWords(forecastOf({weather: 'steady', holes: 9, base: {wind: 0, windDirection: 65}})).lines, ['Settled: dry and clear, no wind.']);
 assert.deepEqual(forecastWords(forecastOf({weather: 'nonsense', holes: 9, base: {wind: 16, windDirection: 90}})).lines, ['Settled: dry and clear, strong wind from the west.'], 'an unknown choice is steady');
});

test('the stretches read as the example does', () => {
 const hole = (i, cover, rain, wetness) => ({hole: i, cover, rain, wetness, wind: 10, windDirection: 225});
 const list = [];
 for (let i = 0; i < 11; i++) list.push(hole(i, .2, 0, 0));
 list.push(hole(11, .55, 0, 0));
 for (let i = 12; i < 15; i++) list.push(hole(i, .95, .45, .5));
 for (let i = 15; i < 18; i++) list.push(hole(i, .2, 0, .4));
 const f = {weather: 'changing', holes: 18, endless: false, wind: 10, windDirection: 225, list};
 const w = forecastWords(f);
 assert.equal(w.wind, 'Medium wind from the north-east, gusting shot to shot.');
 assert.equal(w.sky, 'Dry to the 11th. Cloud builds on the 12th. A shower on the 13th to 15th, the wind stronger and turning. Clearing, still damp, to the finish.');
 assert.deepEqual(w.lines, [w.wind, w.sky]);
 // Drying out before the end; heavier rain; no wind.
 for (let i = 16; i < 18; i++) list[i] = hole(i, .2, 0, DAMP_FROM / 2);
 list[13] = hole(13, .95, .8, .6);
 const calm = forecastWords({...f, wind: 0, list});
 assert.equal(calm.wind, 'No wind.');
 assert.equal(calm.sky, 'Dry to the 11th. Cloud builds on the 12th. Heavy rain on the 13th to 15th. Clearing, still damp, on the 16th. Dry to the finish.');
 // A front to the last hole.
 const late = forecastWords({...f, list: [...list.slice(0, 15), ...list.slice(12, 15).map((h, k) => ({...h, hole: 15 + k, rain: .6}))]});
 assert.match(late.sky, /Cloud builds on the 12th\. Heavy rain from the 13th to the finish, the wind stronger and turning\.$/);
 // No front at all.
 assert.equal(forecastWords({...f, list: list.slice(0, 11).concat(Array.from({length: 7}, (_, k) => hole(11 + k, .2, 0, 0)))}).sky, 'Dry all round.');
});

test('the words never bring a front before the weather module does', () => {
 let fronts = 0, none = 0;
 for (const weather of ['changing', 'forecast']) for (const holes of [9, 18]) for (const seed of SEEDS) {
  const f = forecastOf({seed, weather, holes, base: BASE}), w = forecastWords(f), st = forecastStretches(f);
  const firstRain = f.list.find(h => h.rain > 0);
  if (!firstRain) { none++; assert.equal(w.sky, 'Dry all round.', `${seed}`); continue; }
  fronts++;
  const n = firstRain.hole + 1, rain = st.find(s => s.state === 'rain');
  assert.equal(rain.from, n);
  assert.ok(n > frontEarliest(holes), `${weather} ${holes} ${seed}: rain worded on the ${n}`);
  // The hole before it is the cloud building, and only that hole.
  assert.ok(w.sky.includes(`Cloud builds on the ${ordinal(n - 1)}.`), `${seed}: ${w.sky}`);
  assert.equal(st.filter(s => s.state === 'build').length, 1);
  assert.equal(st[0].state, 'dry', 'a round opens dry');
  assert.equal(st.filter(s => s.state === 'rain').length, 1, 'one front a round');
  // Every hole is in exactly one stretch, in order.
  assert.deepEqual(st.flatMap(s => Array.from({length: s.to - s.from + 1}, (_, k) => s.from + k)), Array.from({length: holes}, (_, k) => k + 1));
 }
 assert.ok(fronts > 300 && none > 100, `${fronts} fronts, ${none} without`);
});

test('an endless run is worded a block of eighteen at a time, and says so', () => {
 let rainy = 0;
 for (const seed of SEEDS.slice(0, 100)) {
  const w = forecastWords(forecastOf({seed, weather: 'changing', base: BASE, from: 40}));
  assert.ok(w.sky.startsWith('Holes 37 to 54: '), w.sky);
  assert.ok(w.sky.endsWith('After that, the next eighteen bring their own weather.'), w.sky);
  assert.ok(!w.sky.includes('finish'), 'a run has no finish');
  if (w.sky.includes('Cloud builds')) rainy++;
 }
 assert.ok(rainy > 30);
 const first = forecastWords(forecastOf({seed: 'E', weather: 'changing', base: BASE}));
 assert.ok(first.sky.startsWith('Holes 1 to 18: '));
});
