// A STROKE'S WIND AND THE ROUND'S WEATHER SEED (piece 2 of the 1.0 work, step
// C5a, 4 December 2026).
//
// Pure: no DOM, no three.js. weather.js says what the weather is for a seed,
// a hole, a seat and a stroke; this file says WHICH seed a round's weather is
// drawn from, WHEN a round has weather at all, and the wind ONE stroke is
// flown in, so the wind a player is shown before the swing is the wind the
// ball flies in (step C5c wires every reader to `strokeWind`; until then
// nothing in the game calls it for the flight).
//
// The owner (3 December 2026): weather is "Off unless chosen"; "A forecast
// before the round, and the wind before each shot". Everything below that the
// owner did not say is PLACED (the session's rules, 4 December 2026):
//
// - WHEN (`weatherOn`, PLACED): never on the range, in a practice challenge
//   (a medal stays one test) or in a tour event (Q6: tour events stay steady,
//   the field's scores being drawn from a model with no weather); otherwise
//   when the round's `weather` is not 'steady'.
// - WHICH SEED (`roundWeatherSeed`, PLACED):
//   - 'changing': the course's seed and the ROUND's own id together, so a
//     course does not have the same weather every time it is played, and
//     every copy of one round agrees: the id (game.js `Round.uid`) is made
//     once, when the round is made, and travels in a room's record (a guest
//     builds the host's round from it), in a save, and through a mulligan's
//     checkpoint. Nothing new is stored for it: a steady round's settings
//     and saves are exactly today's.
//   - a friend's challenge (PLACED): when the friend plays the same weather
//     choice as the challenger, the challenger's round id from the code's
//     rules, so the friend meets the challenger's own fronts. Chosen
//     otherwise, the friend's own round.
//   - 'forecast': the week's seed (weather.js, C6 passes it); until C6 gives
//     one, the course's seed.
// - THE STROKE (weather.js `shotKeyOf`): (hole, seat, stroke), never online's
//   `shotNo`. A mulligan restores the round's checkpoint, so the retaken
//   stroke has the same number and the same wind; a penalty drop skips a
//   number; a scramble team is keyed on its first seat, one gust a team.

import {weatherAt, weatherChoice, shotKeyOf} from './weather.js';
import {seeded} from './challenges.js';
import {weekWindDirection} from './weekly.js';
import {STEADY_WIND, DEFAULT_WIND_LEVEL, windLevel, isWindMph, isWindBearing} from './settings-schema.js';

// DOES THIS ROUND HAVE WEATHER (PLACED, above).
export function weatherOn({weather, range = false, challenge = false, event = false} = {}) {
 return !range && !challenge && !event && weatherChoice(weather) !== 'steady';
}

// A round id as game.js makes and checks it.
export const isRoundId = id => typeof id === 'string' && /^[a-z0-9]{4,32}$/.test(id);

// THE ROUND'S WEATHER SEED.
// In:  weather (the round's choice), courseSeed (settings.seed; an endless
//      run's own `round.seed`), roundId (round.uid), rival ({weather, round}:
//      a friend's challenge rules' weather and the challenger's round id, or
//      nothing), weekSeed (C6).
// Out: a string; '' when steady (nothing reads it then).
export function roundWeatherSeed({weather, courseSeed = '', roundId = '', rival = null, weekSeed = ''} = {}) {
 const kind = weatherChoice(weather);
 if (kind === 'steady') return '';
 if (kind === 'forecast') return String(weekSeed || courseSeed);
 const theirs = rival && weatherChoice(rival.weather) === kind && isRoundId(rival.round) ? rival.round : '';
 return `${courseSeed}|${theirs || roundId}`;
}

// A SAVED ROUND RESUMED (step C5b; PROJECT_HANDOFF *A RESUMED ROUND TAKES THE
// LIVE WEATHER*, closed here): main.js `resumeRound` laid the save's settings
// over the live ones, so a save with no `weather` key (every steady save:
// nothing writes the key for steady) took whatever the live round had. The
// save's own weather is the round's: present, it is read through
// `weatherChoice`; absent, the round is steady and the key stays absent, so a
// steady save resumes with exactly the settings it always did.
export function resumedSettings(live = {}, saved = {}) {
 const out = {...live, ...saved};
 if (saved?.weather === undefined) delete out.weather;
 else out.weather = weatherChoice(saved.weather);
 // The wind likewise (step C6): the save's own two numbers. A save always has
 // them (minted at its round's start, or written by the schema 49 migration);
 // one that somehow has not plays today's old wind, never the live round's.
 Object.assign(out, keptWind(saved));
 return out;
}

// THE ROUND'S WIND (piece 2, step C6, build step 1; the owner, 5 December
// 2026: "wind should be decoupled from the course it should be a round
// setting no wind -> light -> medium -> strong"; "B: A new direction each
// round"). Both numbers are play keys (settings-schema.js `PLAY_KEYS`), written
// ONCE where a round is made (main.js `mintWind`, beside every `new Round` that
// starts one; tests/round-wind-wiring.test.mjs), never by `settleSettings`,
// which runs again mid-round. Stored rather than worked out each time, so a
// save, a room's record and a friend's code carry them as they carry the turf
// and the weather, and a fixed mode can set a bearing that is not drawn.
//
// THE BEARING (PLACED, the plan's section 2): drawn from the course's seed and
// the round's own id, `floor(360 * seeded('<seed>|<uid>|wind')())`, so it is
// reproducible and every copy of one round agrees. The course of the week
// (`week`): one bearing for everyone that week, from the week's seed alone
// (`seeded('<weekSeed>:wind')`). A given `windDirection` (a fixed mode, a
// resumed save) is kept as it is.
// The week's bearing is weekly.js `weekWindDirection`, the one the week's
// forecast names.
export function roundWindDirection({courseSeed = '', roundId = '', week = false} = {}) {
 if (week) return weekWindDirection(courseSeed);
 return Math.floor(360 * seeded(`${courseSeed}|${roundId}|wind`)()) % 360;
}

// THE ROUND'S TWO NUMBERS. In: the course's seed (an Endless run's own seed),
// the round's id, and what is fixed: `wind` (mph) and `windDirection`
// (degrees) kept when given and in bounds, `week` for the week's bearing,
// `level` (WIND_LEVELS id) for the strength when no mph is given; Light by
// default (a round starts on Light until the menu's Wind control, step 4).
// Out: {wind, windDirection}.
export function roundWind({courseSeed = '', roundId = '', wind, windDirection, week = false, level = DEFAULT_WIND_LEVEL} = {}) {
 return {
  wind: isWindMph(wind) ? wind : windLevel(level).mph,
  windDirection: isWindBearing(windDirection) ? windDirection : roundWindDirection({courseSeed, roundId, week}),
 };
}

// THE WIND A FIXED MODE KEEPS (PLACED): a tour event's stored course, a
// friend's code's rules, a resumed save, the lab's course: each number kept
// when it is there and in bounds, today's old 4 mph toward 65 degrees
// otherwise (`STEADY_WIND`, what a missing key always meant).
export function keptWind(s = {}, fallback = STEADY_WIND) {
 return {wind: isWindMph(s?.wind) ? s.wind : fallback.wind, windDirection: isWindBearing(s?.windDirection) ? s.windDirection : fallback.windDirection};
}
// The round's two numbers out of a settings object, as they are, for a copy
// that must follow the round (main.js writes them onto the world's settings,
// which the scene reads, until the scene reads the round's own: step 2).
export const windOf = s => ({wind: s?.wind, windDirection: s?.windDirection});
// What is fixed in each mode that does not draw (the plan's section 2,
// PLACED): practice challenges, the challenge of the week and the studio's
// preview play today's 4 mph toward 65 degrees; the range has no wind.
export const RANGE_WIND = Object.freeze({wind: 0, windDirection: STEADY_WIND.windDirection});

// THE KEY OF THE STROKE ABOUT TO BE PLAYED, from the round (weather.js).
export const strokeKey = round => shotKeyOf(round);
// THE KEY OF A SHOT STRUCK ON ANOTHER MACHINE (step C5c), from its message
// (protocol.js `flown` and `shot` carry hole, seat and stroke): the message's
// own numbers, never this copy's round, which may lag while turns interleave.
// A scramble's seat is its team's first, as `shotKeyOf` keys it.
export function messageKey(round, {hole, seat, stroke} = {}) {
 const p = round?.players?.[seat];
 const s = round?.mode === 'scramble' && p ? Math.max(0, round.players.findIndex(q => q.team === p.team)) : seat;
 return {hole, seat: s, stroke};
}

// THE WIND ONE STROKE IS FLOWN IN, in the course's own terms ({wind mph,
// windDirection degrees}, ready to spread over the settings for
// shot-visuals.js `localWind`). Steady (or weather off) returns `base`'s own
// two numbers untouched, so a steady round flies today's ball to the bit.
// In: {seed, weather, on (weatherOn's answer; default from `weather` alone),
//     key {hole, seat, stroke}, base {wind, windDirection}, holes}.
export function strokeWind({seed = '', weather = 'steady', on, key = {}, base = {}, holes} = {}) {
 const live = on ?? weatherChoice(weather) !== 'steady';
 if (!live) return {wind: base.wind, windDirection: base.windDirection};
 const w = weatherAt({seed, weather, hole: key.hole, seat: key.seat, stroke: key.stroke, base, holes});
 return {wind: w.wind, windDirection: w.windDirection};
}
