// THE ROUND'S WEATHER (piece 2 of the 1.0 work, step C0, 4 December 2026).
//
// Pure: no DOM, no three.js, no clock, no device. Every number comes from a
// seeded stream (challenges.js `seeded`, the one the computer golfers and the
// course of the week use), so two copies of the game in one room, a save
// resumed tomorrow and a friend's challenge replayed all get the same weather.
//
// WHAT A PLAYER SEES TODAY: nothing. Weather is OFF unless chosen (the owner,
// 3 December 2026: "Off unless chosen"), and 'steady' is exactly today's game:
// the course's own wind, dry and clear. With step C0 the play key exists and
// travels (settings-schema.js `PLAY_KEYS`, rival.js `rulesOf`) but nothing
// reads `weatherAt` for the ball, nothing draws it and no menu offers it.
// Steps C1 to C6 (docs/studies/fairway-1-0/PIECE-2-PLAN.md, local) do that.
//
// THE THREE CHOICES (the `weather` play key):
// - 'steady': today's wind (`base` returned untouched), cover 0, rain 0,
//   wetness 0, on every hole and stroke. Also what a missing, unknown or
//   garbled value reads as: a room's `record.settings` arrives unvalidated.
// - 'changing': a round whose wind gusts shot to shot and which may bring one
//   passing front (cloud, rain, a wind that freshens and veers) in its second
//   half. Its streams are keyed on `seed`, whatever the caller passes.
// - 'forecast': the course of the week's own weather (step C6). The same model
//   as 'changing', but its round stream is `seeded(seed + ':weather')`, the
//   name the plan gives it, so the caller passes the WEEK's seed and every copy
//   that week reads the same forecast (`forecastFor`).
//
// THE KEY IS (hole, seat, stroke), never online's `shotNo` (it counts
// taken-back shots and a resync counts differently). `round.stroke` is the
// stroke about to be played: a mulligan restores the round's checkpoint, so
// the replayed stroke has the same number and the same wind; a penalty drop
// skips a number (the stroke counted at the hazard, game.js takeShot, then the
// penalty, takeRelief), which is still unique and the same on every copy. A
// scramble team shares one stroke number, and `shotKeyOf` names the team by
// its first member so every teammate's ball meets the same gust.
//
// THE HOLE'S SKY AND GROUND (cover, rain, wetness) come from (seed, hole) only,
// so everyone on a hole sees the same sky and it never flickers stroke to
// stroke; only the gust uses the seat and the stroke.
//
// EVERY NUMBER BELOW IS PLACED (no published source; RESEARCH.md *Weather*).

import {seeded} from './challenges.js';

export const WEATHER_CHOICES = ['steady', 'changing', 'forecast'];
// Any value that is not one of the three reads as 'steady'.
export const weatherChoice = w => WEATHER_CHOICES.includes(w) ? w : 'steady';

// THE BOUNDS (PLACED, the plan's): a stroke's wind is never more than 40% off
// the course's speed, nor more than 35 degrees off its direction.
export const GUST_SPEED = .4, GUST_DEGREES = 35;
// A ROUND (PLACED): the fair-weather cloud, the chance of a front, how long it
// stays, how hard it rains, how much it freshens and veers.
const FAIR_COVER = [.1, .4];        // the cover before and after a front
const FRONT_CHANCE = .65;           // a changing round brings a front this often
const FRONT_HOLES = [2, 4];         // holes it stays, on 18 (half that on 9, at least one)
const FRONT_COVER = [.9, .98];      // the deck under a front
const RAIN = [.4, 1];               // a front's peak rain, 0 dry to 1 a downpour
const FRESHEN = [.1, .25];          // the front's wind, faster by this share of the course's
const VEER = [10, 25];              // degrees it swings, either way, and stays swung after
// A STROKE (PLACED): the gust on top of the hole's wind, before the bounds.
const GUST_SHARE = .2, GUST_TURN = 10;
// THE GROUND (PLACED): a hole of full rain adds half of soaked; it dries a
// fifth a hole after.
const WET_PER_RAIN = .5, DRY_PER_HOLE = .8;
// Endless (no last hole): its holes are taken eighteen at a time, each block a
// round of its own with its own front.
const ENDLESS_BLOCK = 18;

const lerp = (a, b, t) => a + (b - a) * t;
const range = ([a, b], t) => lerp(a, b, t);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const int = (v, d) => Number.isInteger(v) ? v : d;

// THE FRONT'S EARLIEST HOLE (0-based): the second half of the round. Hole 10
// of 18 (index 9) and, the matching rule for nine, hole 6 of 9 (index 5): never
// before the turn, so a round always opens in the weather it was set up in.
export const frontEarliest = holes => Math.ceil(holes / 2);

// A round's plan, drawn in a fixed order from one stream.
function roundPlan(seed, kind, holes, block) {
 const r = kind === 'forecast' ? seeded(`${seed}:weather${block ? ':' + block : ''}`) : seeded(`${seed}|changing|b${block}`);
 const fair = range(FAIR_COVER, r()), comes = r() < FRONT_CHANCE;
 const from = frontEarliest(holes), at = from + Math.floor(r() * (holes - from));
 const length = Math.max(1, Math.round(range(FRONT_HOLES, r()) * holes / 18));
 const rain = range(RAIN, r()), freshen = range(FRESHEN, r());
 const veer = (r() < .5 ? -1 : 1) * range(VEER, r());
 return {fair, front: comes ? {from: at, to: Math.min(holes, at + length), rain, freshen, veer} : null};
}

// One hole's sky and its wind's drift, before any gust.
function holeState(seed, kind, plan, i, block) {
 const f = plan.front;
 if (!f || i < f.from - 1) return {cover: plan.fair, rain: 0, freshen: 0, veer: 0};
 // The hole before it: the cloud builds (halfway to the deck), nothing else
 // yet, so the front itself, its rain and its wind, never comes before the turn.
 if (i === f.from - 1) return {cover: (plan.fair + FRONT_COVER[0]) / 2, rain: 0, freshen: 0, veer: 0};
 if (i < f.to) {
  // Keyed on the block too, so an endless run's blocks never repeat a sky.
  const r = seeded(`${seed}|${kind}|sky|b${block}|h${i}`);
  return {cover: range(FRONT_COVER, r()), rain: f.rain * lerp(.6, 1, r()), freshen: f.freshen, veer: f.veer};
 }
 // Behind the front the sky clears and the wind stays veered.
 return {cover: plan.fair, rain: 0, freshen: 0, veer: f.veer};
}

// THE WEATHER FOR ONE STROKE.
// In:  seed (string, the caller's: see the file's top), weather (a choice),
//      hole (0-based), seat (0-3, or a team's first seat: `shotKeyOf`),
//      stroke (the stroke about to be played, from 1), base ({wind, windDirection}:
//      the course's wind in mph and compass degrees, the settings themselves
//      will do), holes (9 or 18; an endless run passes nothing and is taken
//      eighteen at a time).
// Out: {weather, cover 0..1, rain 0..1, wetness 0..1, wind (mph),
//      windDirection (degrees)}. 'steady' returns base.wind and
//      base.windDirection untouched (no multiply, no wrap), so a caller can
//      spread them over the settings and fly today's ball to the bit.
export function weatherAt({seed = '', weather = 'steady', hole = 0, seat = 0, stroke = 1, base = {}, holes} = {}) {
 const kind = weatherChoice(weather);
 if (kind === 'steady') return {weather: kind, cover: 0, rain: 0, wetness: 0, wind: base.wind, windDirection: base.windDirection};
 const n = holes === 9 || holes === 18 ? holes : ENDLESS_BLOCK;
 const h = Math.max(0, int(hole, 0)), block = Math.floor(h / n), i = h % n;
 const plan = roundPlan(String(seed), kind, n, block), sky = holeState(String(seed), kind, plan, i, block);
 // The ground: every hole so far in this block (at most eighteen steps).
 let wetness = 0;
 for (let k = 0; k <= i; k++) wetness = clamp(wetness * DRY_PER_HOLE + holeState(String(seed), kind, plan, k, block).rain * WET_PER_RAIN, 0, 1);
 const g = seeded(`${seed}|${kind}|gust|h${h}|p${seat}|s${int(stroke, 1)}`);
 const share = clamp(sky.freshen + (2 * g() - 1) * GUST_SHARE, -GUST_SPEED, GUST_SPEED);
 const turn = clamp(sky.veer + (2 * g() - 1) * GUST_TURN, -GUST_DEGREES, GUST_DEGREES);
 const speed = Number.isFinite(base.wind) ? base.wind : 0, dir = Number.isFinite(base.windDirection) ? base.windDirection : 0;
 return {weather: kind, cover: sky.cover, rain: sky.rain, wetness, wind: speed * (1 + share), windDirection: ((dir + turn) % 360 + 360) % 360};
}

// WILL THIS ROUND RAIN ANYWHERE (step C2, the passing shower): true when any
// hole of the round has rain, so the view can build the rain behind the loading
// screen (renderer.js `rainAhead`) and a steady round builds nothing. Nothing
// calls it yet: steps C5 and C6 set `rainAhead` from it. A front always rains
// (RAIN starts at .4, times .6 at least) on every hole it covers, so a round
// rains exactly when its plan has a front. An endless run (no 9 or 18) has a
// front of its own in each block of eighteen, so it may always rain: true
// unless steady.
export function roundRains({seed = '', weather = 'steady', holes} = {}) {
 const kind = weatherChoice(weather);
 if (kind === 'steady') return false;
 if (holes !== 9 && holes !== 18) return true;
 return !!roundPlan(String(seed), kind, holes, 0).front;
}

// WHERE A STROKE IS, as the key wants it: the hole, the seat, and the stroke
// about to be played (game.js `Round`: `hole` 0-based, `stroke` from 1). A
// scramble's teammates share a stroke number, and here a seat too: the team's
// first member, so every ball the team hits for that stroke meets one gust.
export function shotKeyOf(round) {
 const seat = round.mode === 'scramble' ? Math.max(0, round.players.findIndex(p => p.team === round.team)) : round.active;
 return {hole: round.hole, seat, stroke: round.stroke};
}

// THE ROUND'S FORECAST (step C6 item 3, 5 December 2026): each hole's sky and
// the hole's own wind before any gust, from the same plan and hole states
// `weatherAt` reads, so the card (forecast.js `forecastWords`) can never say
// what the round will not do; a test holds the two equal hole by hole.
// In:  seed, weather (a choice), holes (9 or 18; anything else is an endless
//      run, taken eighteen holes at a time), base ({wind, windDirection}: the
//      round's wind), from (an endless run's hole, 0-based: the block it is in
//      is forecast; ignored otherwise).
// Out: {weather, holes (9, 18 or null), endless, wind, windDirection (the
//      base's), list: [{hole (0-based, the run's own number on an endless
//      run), cover, rain, wetness, wind, windDirection}]}. A hole's wind is the
//      base freshened and veered by the front, before a stroke's gust;
//      'steady' is the base on every hole, dry and clear.
export function forecastOf({seed = '', weather = 'steady', holes, base = {}, from = 0} = {}) {
 const kind = weatherChoice(weather), fixed = holes === 9 || holes === 18, n = fixed ? holes : ENDLESS_BLOCK;
 const block = fixed ? 0 : Math.floor(Math.max(0, int(from, 0)) / n);
 const speed = Number.isFinite(base.wind) ? base.wind : 0, dir = Number.isFinite(base.windDirection) ? base.windDirection : 0;
 const out = {weather: kind, holes: fixed ? holes : null, endless: !fixed, wind: base.wind, windDirection: base.windDirection, list: []};
 if (kind === 'steady') {
  for (let i = 0; i < n; i++) out.list.push({hole: block * n + i, cover: 0, rain: 0, wetness: 0, wind: base.wind, windDirection: base.windDirection});
  return out;
 }
 const plan = roundPlan(String(seed), kind, n, block);
 let wetness = 0;
 for (let i = 0; i < n; i++) {
  const sky = holeState(String(seed), kind, plan, i, block);
  wetness = clamp(wetness * DRY_PER_HOLE + sky.rain * WET_PER_RAIN, 0, 1);
  out.list.push({hole: block * n + i, cover: sky.cover, rain: sky.rain, wetness, wind: speed * (1 + sky.freshen), windDirection: ((dir + sky.veer) % 360 + 360) % 360});
 }
 return out;
}

// THE WEEK'S FORECAST: each hole's sky, from the week's seed alone, through
// `forecastOf` (the output it always had: hole, cover, rain, wetness).
export function forecastFor(weekSeed, holes = 18) {
 return forecastOf({seed: weekSeed, weather: 'forecast', holes, base: {wind: 0, windDirection: 0}}).list.map(({hole, cover, rain, wetness}) => ({hole, cover, rain, wetness}));
}
