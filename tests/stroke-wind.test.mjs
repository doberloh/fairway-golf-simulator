// A stroke's wind and the round's weather seed (piece 2, step C5a and C5b):
// src/stroke-wind.js. Steady is today's to the bit; one key, one wind on every
// copy; the keys through a mulligan, a penalty drop and a scramble; the seed
// rules; a resumed save keeps its own weather.
import test from 'node:test';
import assert from 'node:assert/strict';
import {weatherOn, roundWeatherSeed, strokeWind, strokeKey, resumedSettings, isRoundId, messageKey} from '../src/stroke-wind.js';
import {weatherAt} from '../src/weather.js';
import {Round} from '../src/game.js';
import {DEFAULT_COURSE} from '../src/settings-schema.js';

const BASE = {wind: 9, windDirection: 65};

test('weather is on only when chosen, and never on the range, in a practice challenge or a tour event', () => {
 for (const weather of [undefined, null, '', 'steady', 'garbled', 7]) assert.equal(weatherOn({weather}), false);
 for (const weather of ['changing', 'forecast']) {
  assert.equal(weatherOn({weather}), true);
  assert.equal(weatherOn({weather, range: true}), false);
  assert.equal(weatherOn({weather, challenge: true}), false);
  assert.equal(weatherOn({weather, event: true}), false);
 }
 assert.equal(weatherOn(), false);
});

test('steady is today\'s wind to the bit, for every hole, seat and stroke', () => {
 for (const base of [BASE, {wind: 0, windDirection: 0}, {wind: 12.5, windDirection: 359}, {wind: 3}, {}]) {
  for (let hole = 0; hole < 18; hole++) for (let seat = 0; seat < 4; seat++) for (const stroke of [1, 2, 7]) {
   for (const weather of ['steady', undefined, 'nonsense']) {
    const w = strokeWind({seed: 'X|g123', weather, key: {hole, seat, stroke}, base, holes: 18});
    assert.ok(Object.is(w.wind, base.wind) && Object.is(w.windDirection, base.windDirection));
   }
   // Weather off by the round's place (the range, a challenge, an event):
   const off = strokeWind({seed: 'X|g123', weather: 'changing', on: false, key: {hole, seat, stroke}, base, holes: 18});
   assert.ok(Object.is(off.wind, base.wind) && Object.is(off.windDirection, base.windDirection));
  }
 }
});

test('a changing round: the same key gives the same wind on two copies, and it is weatherAt\'s', () => {
 const seed = roundWeatherSeed({weather: 'changing', courseSeed: 'FAIRWAY', roundId: 'gabc123'});
 let moved = 0;
 for (let hole = 0; hole < 18; hole++) for (let seat = 0; seat < 4; seat++) for (let stroke = 1; stroke <= 6; stroke++) {
  const key = {hole, seat, stroke};
  const a = strokeWind({seed, weather: 'changing', key, base: BASE, holes: 18}), b = strokeWind({seed, weather: 'changing', key: {...key}, base: {...BASE}, holes: 18});
  assert.deepEqual(a, b);
  const w = weatherAt({seed, weather: 'changing', ...key, base: BASE, holes: 18});
  assert.deepEqual(a, {wind: w.wind, windDirection: w.windDirection});
  if (a.wind !== BASE.wind || a.windDirection !== BASE.windDirection) moved++;
 }
 assert.ok(moved > 0, 'a changing round moves the wind');
});

test('the seed: steady none; changing the course with the round; a friend in the same weather the challenger\'s; forecast the week\'s', () => {
 assert.equal(roundWeatherSeed({weather: 'steady', courseSeed: 'A', roundId: 'g1234'}), '');
 assert.equal(roundWeatherSeed({courseSeed: 'A', roundId: 'g1234'}), '');
 const mine = roundWeatherSeed({weather: 'changing', courseSeed: 'A', roundId: 'g1234'});
 assert.equal(mine, 'A|g1234');
 // Another round on the same course has other weather; the same round the same.
 assert.notEqual(roundWeatherSeed({weather: 'changing', courseSeed: 'A', roundId: 'g9999'}), mine);
 assert.equal(roundWeatherSeed({weather: 'changing', courseSeed: 'A', roundId: 'g1234'}), mine);
 // A friend's challenge: the challenger's round when the friend plays the same choice.
 assert.equal(roundWeatherSeed({weather: 'changing', courseSeed: 'A', roundId: 'gmine', rival: {weather: 'changing', round: 'gtheirs'}}), 'A|gtheirs');
 assert.equal(roundWeatherSeed({weather: 'changing', courseSeed: 'A', roundId: 'gmine', rival: {weather: 'steady', round: 'gtheirs'}}), 'A|gmine');
 assert.equal(roundWeatherSeed({weather: 'changing', courseSeed: 'A', roundId: 'gmine', rival: {weather: 'changing', round: 'BAD ID!'}}), 'A|gmine');
 assert.equal(roundWeatherSeed({weather: 'changing', courseSeed: 'A', roundId: 'gmine', rival: {weather: 'changing'}}), 'A|gmine');
 // The forecast: the week's seed (C6), the course's until one is given.
 assert.equal(roundWeatherSeed({weather: 'forecast', courseSeed: 'A', roundId: 'g1234', weekSeed: 'WEEK-2026-49'}), 'WEEK-2026-49');
 assert.equal(roundWeatherSeed({weather: 'forecast', courseSeed: 'A', roundId: 'g1234'}), 'A');
 assert.ok(isRoundId(new Round({}).uid));
});

test('the seed is the round\'s own: a guest\'s round and a resumed save rebuilt from it read the same', () => {
 const host = new Round({holes: 18, players: [{name: 'A', team: 'A'}, {name: 'B', team: 'B'}]});
 const guest = Round.restore(JSON.parse(JSON.stringify(host.toJSON())), false);
 const saved = Round.restore(JSON.parse(JSON.stringify(host.toJSON())));
 const s = r => roundWeatherSeed({weather: 'changing', courseSeed: 'FAIRWAY', roundId: r.uid});
 assert.equal(s(guest), s(host));
 assert.equal(s(saved), s(host));
 assert.notEqual(s(new Round({holes: 18})), s(host));
});

// (A penalty drop skipping a number is held by tests/weather.test.mjs, through
// game.js itself.)
test('the stroke key: a mulligan replays the same stroke, a scramble team shares one', () => {
 const r = new Round({holes: 9, players: [{name: 'A', team: 'A'}, {name: 'B', team: 'B'}]});
 const first = strokeKey(r);
 assert.deepEqual(first, {hole: 0, seat: r.active, stroke: 1});
 // Taking the shot back restores the checkpoint: the same key, the same wind.
 const snap = JSON.stringify(r.toJSON());
 const back = Round.restore(JSON.parse(snap));
 assert.deepEqual(strokeKey(back), first);
 // A scramble: every teammate on stroke 1 keys on the team's first seat.
 const sc = new Round({holes: 9, mode: 'scramble', players: [{name: 'A', team: 'A'}, {name: 'B', team: 'A'}, {name: 'C', team: 'B'}, {name: 'D', team: 'B'}]});
 const team = sc.team, mates = sc.players.map((p, i) => i).filter(i => sc.players[i].team === team);
 const keys = mates.map(i => { sc.active = i; return strokeKey(sc); });
 for (const k of keys) assert.deepEqual(k, keys[0]);
 assert.equal(keys[0].seat, mates[0]);
});

test('a remote shot\'s key is its message\'s, keyed as shotKeyOf keys the striker\'s own round', () => {
 // Stroke play: the message's own numbers, whatever this copy's round says.
 const r = new Round({holes: 9, players: [{name: 'A', team: 'A'}, {name: 'B', team: 'B'}]});
 assert.deepEqual(messageKey(r, {hole: 3, seat: 1, stroke: 4}), {hole: 3, seat: 1, stroke: 4});
 // The striker's copy, at that stroke, keys it the same.
 for (const seat of [0, 1]) { r.active = seat; assert.deepEqual(messageKey(r, {hole: r.hole, seat, stroke: r.stroke}), strokeKey(r)); }
 // A scramble: any teammate's message keys on the team's first seat.
 const sc = new Round({holes: 9, mode: 'scramble', players: [{name: 'A', team: 'B'}, {name: 'B', team: 'A'}, {name: 'C', team: 'B'}, {name: 'D', team: 'A'}]});
 assert.equal(messageKey(sc, {hole: 0, seat: 2, stroke: 1}).seat, 0);
 assert.equal(messageKey(sc, {hole: 0, seat: 3, stroke: 1}).seat, 1);
 for (const seat of [0, 1, 2, 3]) { sc.active = seat; assert.deepEqual(messageKey(sc, {hole: sc.hole, seat, stroke: sc.stroke}), strokeKey(sc)); }
});

test('a resumed round takes the save\'s own weather, never the live one', () => {
 const live = {...DEFAULT_COURSE, seed: 'LIVE', weather: 'changing'}, steadySave = {...DEFAULT_COURSE, seed: 'SAVED', turf: {stimp: 9}};
 const r = resumedSettings(live, steadySave);
 assert.equal(r.weather, undefined, 'a steady save resumed after a changing round stays steady');
 assert.equal(r.seed, 'SAVED');
 assert.equal(resumedSettings(live, {...steadySave, weather: 'forecast'}).weather, 'forecast');
 assert.equal(resumedSettings(live, {...steadySave, weather: 'garbage'}).weather, 'steady');
 // With no weather anywhere it is the merge it always was, and the wind the
 // save's own (step C6; this save has none, so today's old 4 toward 65).
 const today = {...DEFAULT_COURSE, seed: 'LIVE', wind: 16, windDirection: 10};
 assert.deepEqual(resumedSettings(today, steadySave), {...today, ...steadySave, wind: 4, windDirection: 65});
 assert.deepEqual(resumedSettings(today, {...steadySave, wind: 13, windDirection: 200}), {...today, ...steadySave, wind: 13, windDirection: 200});
});
