// A WET COURSE PLAYS SOFTER (piece 2 of the 1.0 work, step C4, 4 December 2026).
//
// Pure: no DOM, no three.js. The owner, 3 December 2026: rain means "Softer
// greens and less fairway roll", and weather is "Off unless chosen". So a
// hole's wetness (weather.js `weatherAt`, 0 dry to 1 soaked) moves the round's
// two firmness conditions toward soft, and nothing else:
//
//   greenFirmness    greens and their collars (turf.js, firm: 'green')
//   courseFirmness   tees, fairways, semi-rough and rough (firm: 'course')
//
// THE LEVER IS THE GAME'S OWN. turf.js already plays a ball off a firmness
// anywhere from -1 (soft) to +1 (firm), every column of the surface table
// read between its soft, medium and firm values (`turfOf`). The soft columns
// are the wet ones: the soft green is Haake's "soft, wet" green (the spin
// spent in one bite, the ball stopping near its mark), and the soft fairway
// was placed from the USGA's one irrigation cycle (0.15 to 0.2 in of water
// cost a drive 7.7 yd of bounce and roll; docs/BALL_PHYSICS.md, *What the
// other surfaces rest on*). So a wet course is the same course a step or two
// softer, through the same rows a player's Soft setting reaches -- no new
// column, no new number in the ball model.
//
// A WET GREEN ALSO PUTTS A LITTLE SLOWER (5 December 2026): the owner, on the
// work page, 4 December 2026, 11:41 pm, asked whether a wet green should putt
// slower: "B: yes, a little slower when wet". So the Stimp drops too
// (`WET_STIMP`, below): the green's rolling comes from the Stimp alone, so a
// putt, and the last of every chip and approach, rolls shorter on a wet green.
//
// WHAT IT LEAVES ALONE: the sand, the water and the wild ground types
// (grounds.js, firm: null); the fairway's own rolling constant beyond what its
// firmness column does; the air.
//
// THE SOFT FLOOR. turf.js reads no firmness below -1, so a course already on
// Soft stays as it is in the rain (the plan's option, "a soft course staying
// soft"), and a medium course reaches soft at wetness 0.5 and plays no softer
// past it. Wetter-than-soft columns would need their own sources.
//
// AT WETNESS 0 THE CONDITIONS COME BACK UNTOUCHED: the very object passed in,
// so a steady round (every round today) flies every ball to the bit.
//
// The result is for the ball only. Never write it into `settings.turf`: the
// menus, `presetOf` and a friend's challenge read the player's own conditions.

import {firmnessValue, STIMP_RANGE, DEFAULT_TURF} from './turf.js';
import {weatherAt, weatherChoice} from './weather.js';

// HOW FAR A UNIT OF WETNESS MOVES EACH FIRMNESS, in firmness steps (soft to
// medium is one step, medium to firm another). PLACED, 4 December 2026:
// - one step is one irrigation cycle on the USGA's fairway (above), and the
//   soft green is Haake's wet green;
// - weather.js adds half of soaked for a hole of full rain (`WET_PER_RAIN`),
//   and a hole of full rain is taken as about one irrigation cycle of water
//   (4 to 5 mm in a quarter of an hour of heavy rain). That equation of
//   weather.js's wetness with millimetres of water is itself PLACED: nothing
//   publishes it.
// So wetness 0.5 (a hole of downpour, or two or three of an ordinary shower)
// is one step softer, and soaked is two: a firm course turns soft.
export const WET_STEPS = Object.freeze({green: 2, course: 2});

// HOW MUCH SLOWER A WET GREEN PUTTS, in feet of Stimp per unit of wetness.
// PLACED, 5 December 2026: no measured figure was found. The one number seen
// is a superintendent's unmeasured "easily a full foot slower" after rain on
// greens rolled to 12 ft 1 in (RESEARCH, *step C4*); the USGA's guidance is
// that a golfer cannot tell under 6 in apart, so a foot is "a little" that
// is still felt. So wetness 0.5 (wet after a shower) is about 1 ft slower and
// soaked 2 ft, never below the Stimp range's floor (turf.js `STIMP_RANGE.min`,
// 6 ft), and a green already under the floor is never made faster.
export const WET_STIMP = 2;

const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;

// A hole's wetness, read safely: a missing or garbled value is dry.
export const wetnessOf = w => Number.isFinite(w) ? clamp(w, 0, 1) : 0;

// THE CONDITIONS A WET HOLE PLAYS UNDER.
// In:  turf (the round's conditions, turf.js: {stimp, greenFirmness,
//      courseFirmness}, names or numbers), wetness (0 dry to 1 soaked).
// Out: at wetness 0, `turf` itself; otherwise a copy with both firmnesses as
//      numbers moved toward soft, never below -1, the Stimp lowered by
//      `WET_STIMP` a unit of wetness and held at the range's floor, and every
//      other key as it was.
export function wetTurf(turf, wetness) {
 const w = wetnessOf(wetness);
 if (!(w > 0) || !turf) return turf;
 const g = firmnessValue(turf.greenFirmness), c = firmnessValue(turf.courseFirmness);
 const s = Number.isFinite(turf.stimp) ? turf.stimp : DEFAULT_TURF.stimp;
 return {...turf, stimp: Math.max(Math.min(s, STIMP_RANGE.min), s - WET_STIMP * w),
  greenFirmness: Math.max(-1, g - WET_STEPS.green * w), courseFirmness: Math.max(-1, c - WET_STEPS.course * w)};
}

// THE WETNESS A HOLE PLAYS ON, from the round's weather (weather.js
// `weatherAt`: the ground comes from the seed and the hole only, so every
// golfer on a hole, every copy in a room and a resumed round read the same).
// Steady (every round today, and any unknown value), the range and a
// practice challenge are dry without asking weatherAt: a challenge's medal
// stays one test and the range is a mat.
// In: {seed, weather, hole (0-based), holes (9 or 18; an endless run passes
// nothing), range, challenge}.
export function holeWetness({seed = '', weather = 'steady', hole = 0, holes, range = false, challenge = false} = {}) {
 if (range || challenge || weatherChoice(weather) === 'steady') return 0;
 return wetnessOf(weatherAt({seed, weather, hole, holes}).wetness);
}
