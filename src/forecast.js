// THE FORECAST IN WORDS (piece 2 of the 1.0 work, step C6 item 3, 5 December
// 2026; docs/studies/fairway-1-0/p2-controls/PLAN.md sections 7 and 8, local).
//
// Pure: no DOM, no three.js, no clock. It words what weather.js `forecastOf`
// says the round will do -- and nothing it does not decide. The lines are
// what the forecast card at the first tee and the pause screen show; no screen
// reads them yet.
//
// - The wind: its strength by the name of its level ("Light wind") and where
//   it comes FROM as a compass phrase ("from the north-east"). `windDirection`
//   is the bearing the wind blows TOWARD (settings-schema.js), so the phrase
//   names the opposite point.
// - The holes ahead in stretches: "Dry to the 11th. Cloud builds on the
//   12th. A shower on the 13th to 15th. Clearing, still damp, to the finish."
//   Each stretch is a run of holes in one state, read from the hole's own sky
//   (weather.js holeState, through `forecastOf`), so a front is never worded
//   earlier than weather.js lets it come (`frontEarliest`: never before the
//   turn, the hole before it only clouding over).
// - Settled: one line. Endless (no last hole): weather.js takes a run
//   eighteen holes at a time, each block a round of its own with at most one
//   front, so the words cover the block the player is in and say so.
//
// THE LEVELS are settings-schema.js `WIND_LEVELS` ([{id, name, mph}]: No wind
// 0, Light 4, Medium 10, Strong 16, the owner's A), the default of every
// `levels` here, so the numbers live in one place. `windLevelOf` is the one
// place a speed is named by its NEAREST level (settings-schema `levelOfMph`
// takes only an exact match).
//
// PLACED (no source; RESEARCH.md *Weather*): the rain words' thresholds, the
// wetness still called damp, the tie rule between two levels, the eight
// compass points.
import {WIND_LEVELS} from './settings-schema.js';

// THE NEAREST LEVEL to a speed in mph. A speed halfway between two levels
// takes the lower (PLACED). Null with no levels; a speed that is not a number
// reads as the lowest level.
export function windLevelOf(mph, levels = WIND_LEVELS) {
 if (!Array.isArray(levels) || !levels.length) return null;
 const v = Number.isFinite(mph) ? mph : -Infinity, sorted = [...levels].sort((a, b) => a.mph - b.mph);
 let best = sorted[0];
 for (const l of sorted) if (Math.abs(l.mph - v) < Math.abs(best.mph - v)) best = l;
 return best;
}

// Eight points, from the north clockwise (PLACED: eight, not sixteen).
const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
// Where a wind blowing TOWARD `bearing` (compass degrees) comes from: "from
// the north-east". Null when the bearing is not a number.
export function compassFrom(bearing) {
 if (!Number.isFinite(bearing)) return null;
 const from = ((bearing + 180) % 360 + 360) % 360;
 return `from the ${POINTS[Math.round(from / 45) % 8]}`;
}

// 1st, 2nd, 3rd, 4th ... 11th, 12th, 13th ... 21st.
export function ordinal(n) {
 const t = n % 100, s = t >= 11 && t <= 13 ? 'th' : ({1: 'st', 2: 'nd', 3: 'rd'})[n % 10] || 'th';
 return `${n}${s}`;
}

// PLACED: a hole after the rain still called damp while its wetness is at
// least this (it dries a fifth a hole: weather.js DRY_PER_HOLE); and the rain
// words by the stretch's heaviest hole (weather.js RAIN is .4 to 1, times .6
// to 1 a hole).
export const DAMP_FROM = .15;
const rainWord = peak => peak >= .75 ? 'Heavy rain' : peak >= .5 ? 'Rain' : 'A shower';

// THE STATE OF ONE HOLE, for grouping: 'rain' (any rain), 'build' (the cloud
// building the hole before a front: cover above fair and no rain, before any
// rain), 'damp' (dry, after rain, still wet), 'dry'.
function stateOf(h, fair, rained) {
 if (h.rain > 0) return 'rain';
 if (!rained && h.cover > fair + 1e-9) return 'build';
 if (rained && h.wetness >= DAMP_FROM) return 'damp';
 return 'dry';
}

// The forecast's holes in stretches: [{state, from, to (hole numbers from 1),
// rain (the stretch's heaviest)}].
export function forecastStretches(forecast) {
 const holes = forecast?.list ?? [];
 if (!holes.length) return [];
 // The fair-weather cover is the first hole's: weather.js never builds or
 // rains on the first hole of a block (the front comes after the turn).
 const fair = holes[0].cover, out = [];
 let rained = false;
 for (const h of holes) {
  const state = stateOf(h, fair, rained);
  if (state === 'rain') rained = true;
  const last = out[out.length - 1], n = h.hole + 1;
  if (last && last.state === state) { last.to = n; last.rain = Math.max(last.rain, h.rain); } else out.push({state, from: n, to: n, rain: h.rain});
 }
 return out;
}

// One stretch in words. `end` the last hole number of what is worded,
// `finish` whether that is the round's end (an endless block is not).
function stretchWords(s, {first, end, finish, wind}) {
 const span = s.from === s.to ? `on the ${ordinal(s.from)}` : `on the ${ordinal(s.from)} to ${ordinal(s.to)}`;
 const toEnd = s.to === end, startsIt = s.from === first;
 const upTo = finish ? 'to the finish' : `to the ${ordinal(end)}`;
 switch (s.state) {
  case 'dry':
   if (startsIt && toEnd) return finish ? 'Dry all round.' : `Dry ${upTo}.`;
   if (toEnd) return `Dry ${upTo}.`;
   if (startsIt) return `Dry to the ${ordinal(s.to)}.`;
   return `Dry ${span}.`;
  case 'build':
   return `Cloud builds ${span}.`;
  case 'rain': {
   const where = toEnd && s.from !== s.to ? `from the ${ordinal(s.from)} ${upTo}` : span;
   return `${rainWord(s.rain)} ${where}${wind ? ', the wind stronger and turning' : ''}.`;
  }
  case 'damp':
   return toEnd ? `Clearing, still damp, ${upTo}.` : `Clearing, still damp, ${span}.`;
  default: return '';
 }
}

// THE FORECAST'S WORDS.
// In:  forecast (weather.js `forecastOf`), levels (settings-schema.js
//      `WIND_LEVELS` unless given).
// Out: {wind, sky, lines, text}: `wind` the wind's line ("Light wind from the
//      north-east."), `sky` the holes ahead ("Dry to the 11th. ..."), `lines`
//      what a card shows -- ONE line for Settled, the wind and then the sky
//      otherwise -- and `text` those lines joined.
export function forecastWords(forecast, levels = WIND_LEVELS) {
 const f = forecast || {}, mph = f.wind, level = windLevelOf(mph, levels);
 const calm = level ? level.mph === 0 : !(mph > 0), from = calm ? null : compassFrom(f.windDirection);
 const name = level ? level.name : Number.isFinite(mph) ? `${Math.round(mph)} mph` : null;
 // "No wind" stays as it is; any other level reads "<Level> wind".
 const windName = calm ? 'No wind' : name ? `${name} wind` : 'Wind';
 if (f.weather === 'steady' || !f.weather) {
  const line = `Settled: dry and clear, ${calm ? 'no wind' : `${windName.toLowerCase()}${from ? ' ' + from : ''}`}.`;
  return {wind: line, sky: '', lines: [line], text: line};
 }
 // A changing round's wind is the round's, give or take a gust each shot
 // (weather.js GUST_SPEED, GUST_DEGREES); at No wind there is no gust to have.
 const wind = `${windName}${from ? ' ' + from : ''}${calm ? '' : ', gusting shot to shot'}.`;
 const stretches = forecastStretches(f), list = f.list ?? [];
 const first = list.length ? list[0].hole + 1 : 1, end = list.length ? list[list.length - 1].hole + 1 : 1;
 const finish = !f.endless;
 let sky = stretches.map(s => stretchWords(s, {first, end, finish, wind: !calm})).join(' ');
 // Endless: the words are this block of eighteen, and the next block brings
 // weather of its own.
 if (f.endless && list.length) sky = `Holes ${first} to ${end}: ${sky} After that, the next eighteen bring their own weather.`;
 const lines = [wind, sky].filter(Boolean);
 return {wind, sky, lines, text: lines.join(' ')};
}
