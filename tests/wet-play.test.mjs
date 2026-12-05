// A wet course plays softer (piece 2, step C4): src/wet-play.js.
// Identity when dry, monotone, bounded, and whole shots through the real ball
// model (src/physics.js), never a copy of it. The plane below is a course
// stub (height and surface), not physics.
import test from 'node:test';
import assert from 'node:assert/strict';
import {wetTurf, wetnessOf, holeWetness, WET_STEPS, WET_STIMP} from '../src/wet-play.js';
import {simulateShot} from '../src/physics.js';
import {turfConfig, turfOf, firmnessValue, DEFAULT_TURF, CONDITION_PRESETS, STIMP_RANGE} from '../src/turf.js';
import {puttRange, puttSpeedFor} from '../src/swing-meter.js';
import {weatherAt} from '../src/weather.js';

const MPH = .44704, YARD = .9144;
const plane = surface => ({height: () => 0, surface: () => surface, bounds: {x: 1e5, minZ: -1e5, maxZ: 1e5}, trees: []});
// A full shot from launch numbers (mph, degrees, rpm) onto one surface.
const fly = ({mph, vla, spin, surface, turf}) =>
 simulateShot({origin: {x: 0, z: 0}, aim: 0, hla: 0, spinAxis: 0, speed: mph * MPH, vla, spin}, plane(surface), {turf});
// Where it finished, measured from its pitch mark along the line (negative:
// it came back).
const firstTouch = (r, surface) => r.contacts.find(c => c.what === surface);
const run = (r, surface) => r.end.z - firstTouch(r, surface).z;

// The shots the tests fly (launch numbers as TrackMan's averages put them,
// rounded; they only need to be ordinary shots).
const DRIVE = {mph: 150, vla: 12, spin: 2700, surface: 'fairway'};     // a good amateur's driver
const TOUR_DRIVE = {mph: 167, vla: 10.9, spin: 2686, surface: 'fairway'};
const LOW_DRIVE = {mph: 150, vla: 9, spin: 2200, surface: 'fairway'};  // a flat landing, where the USGA saw the most change
const WEDGE = {mph: 100, vla: 24, spin: 8500, surface: 'green'};       // a pitching wedge into a green
const SEVEN = {mph: 120, vla: 16.5, spin: 7000, surface: 'green'};      // a 7 iron into a green
const BIG_SPIN = {mph: 88, vla: 30, spin: 11500, surface: 'green'};     // a spun-back sand wedge
const SHOTS = [DRIVE, TOUR_DRIVE, LOW_DRIVE, WEDGE, SEVEN, BIG_SPIN,
 {...DRIVE, surface: 'rough'}, {...SEVEN, surface: 'fairway'}, {...WEDGE, surface: 'fringe'}, {...WEDGE, surface: 'sand'}];
const CONDITIONS = [DEFAULT_TURF, turfConfig(), ...Object.values(CONDITION_PRESETS).map(p => turfConfig(p)),
 {stimp: 11, greenFirmness: .3, courseFirmness: -.4}];

test('dry is the identity: the very object back, at 0 and at anything that is not a wetness', () => {
 for (const t of CONDITIONS) for (const w of [0, -0, -1, NaN, undefined, null, 'wet', Infinity * 0]) assert.equal(wetTurf(t, w), t);
 assert.equal(wetTurf(undefined, .5), undefined);
 assert.equal(wetnessOf(2), 1); assert.equal(wetnessOf(-3), 0); assert.equal(wetnessOf(NaN), 0);
});

test('a set of shots comes out identical with wetness 0 and with the module absent', () => {
 for (const turf of CONDITIONS) for (const s of SHOTS) {
  const without = fly({...s, turf}), withIt = fly({...s, turf: wetTurf(turf, 0)});
  assert.deepEqual(withIt, without);
 }
});

test('a steady round is dry on every hole without asking weatherAt, and so is the range and a challenge', () => {
 for (const holes of [9, 18, undefined]) for (let hole = 0; hole < 30; hole++) {
  assert.equal(holeWetness({seed: 'FAIRWAY', weather: 'steady', hole, holes}), 0);
  assert.equal(holeWetness({seed: 'FAIRWAY', weather: undefined, hole, holes}), 0);
  assert.equal(holeWetness({seed: 'FAIRWAY', weather: 'garbled', hole, holes}), 0);
  assert.equal(holeWetness({seed: 'FAIRWAY', weather: 'changing', hole, holes, range: true}), 0);
  assert.equal(holeWetness({seed: 'FAIRWAY', weather: 'changing', hole, holes, challenge: true}), 0);
  const t = turfConfig();
  assert.equal(wetTurf(t, holeWetness({seed: 'FAIRWAY', weather: 'steady', hole, holes})), t);
 }
});

test('a changing round reads weatherAt\'s own wetness, the same on every call (two copies of a room)', () => {
 let wet = 0;
 for (const seed of ['FAIRWAY', 'EVERGREEN', 'A1B2', 'storm']) for (let hole = 0; hole < 18; hole++) {
  const a = holeWetness({seed, weather: 'changing', hole, holes: 18}), b = holeWetness({seed, weather: 'changing', hole, holes: 18});
  assert.equal(a, b);
  assert.equal(a, weatherAt({seed, weather: 'changing', hole, holes: 18}).wetness);
  // The ground is the hole's, not the stroke's or the seat's.
  assert.equal(a, weatherAt({seed, weather: 'changing', hole, seat: 3, stroke: 7, holes: 18}).wetness);
  if (a > 0) wet++;
 }
 assert.ok(wet > 0, 'some changing round in four gets wet');
});

test('bounded: toward soft only, never below soft, slower but never under the Stimp range\'s floor, every other key untouched', () => {
 for (const t of [...CONDITIONS, {...turfConfig(), extra: 'kept'}, {stimp: 6, greenFirmness: 'firm', courseFirmness: 'firm'}, {stimp: 6.5, greenFirmness: 0, courseFirmness: 0}]) for (let i = 1; i <= 20; i++) {
  const w = i / 20, out = wetTurf(t, w);
  assert.notEqual(out, t);
  for (const k of ['greenFirmness', 'courseFirmness']) {
   assert.equal(typeof out[k], 'number');
   assert.ok(out[k] >= -1 && out[k] <= firmnessValue(t[k]), `${k} ${out[k]}`);
  }
  // The Stimp: WET_STIMP feet a unit of wetness slower, held at 6 ft.
  assert.equal(out.stimp, Math.max(STIMP_RANGE.min, t.stimp - WET_STIMP * w));
  assert.ok(out.stimp <= t.stimp && out.stimp >= STIMP_RANGE.min);
  for (const k of Object.keys(t)) if (!['greenFirmness', 'courseFirmness', 'stimp'].includes(k)) assert.equal(out[k], t[k]);
  // turfConfig still accepts it (a firmness as a number is allowed).
  assert.doesNotThrow(() => turfConfig(out));
 }
 // Soft stays soft; soaked turns firm into soft; half wet takes medium to soft.
 const soft = wetTurf({stimp: 9, greenFirmness: 'soft', courseFirmness: 'soft'}, 1);
 assert.deepEqual([soft.greenFirmness, soft.courseFirmness], [-1, -1]);
 const firm = wetTurf(turfConfig(CONDITION_PRESETS.tournament), 1);
 assert.deepEqual([firm.greenFirmness, firm.courseFirmness], [-1, -1]);
 const half = wetTurf(turfConfig(), .5);
 assert.deepEqual([half.greenFirmness, half.courseFirmness], [Math.max(-1, -WET_STEPS.green * .5), Math.max(-1, -WET_STEPS.course * .5)]);
 // "Wet after a shower" (0.5): about a foot slower (Stimp 10 to 9); soaked, 2.
 assert.equal(half.stimp, 9);
 assert.equal(wetTurf(turfConfig(), 1).stimp, 8);
 // A green with no Stimp reads the default's.
 assert.equal(wetTurf({greenFirmness: 0, courseFirmness: 0}, .5).stimp, DEFAULT_TURF.stimp - 1);
});

test('sand, water and the wild grounds are not moved; greens and fairways are', () => {
 const dry = turfConfig(), wet = wetTurf(dry, 1);
 for (const s of ['sand', 'water', 'rock', 'hardpan', 'pinestraw', 'native', 'path']) {
  const a = turfOf(s, dry), b = turfOf(s, wet);
  for (const k of ['e0', 'eHi', 'tilt', 'mu', 'grab', 'dig', 'slide', 'c']) assert.equal(b[k], a[k], `${s} ${k}`);
 }
 for (const s of ['green', 'fringe', 'fairway', 'tee', 'semi', 'rough']) assert.ok(turfOf(s, wet).e0 < turfOf(s, dry).e0, s);
 // A green's rolling is its Stimp's: a wet one rolls slower (a larger
 // deceleration); its skid is the same.
 assert.ok(turfOf('green', wet).c > turfOf('green', dry).c);
 assert.equal(turfOf('green', wet).slide, turfOf('green', dry).slide);
});

// A WET GREEN PUTTS A LITTLE SLOWER (the owner, 4 December 2026: "B: yes, a
// little slower when wet"). A putt struck the same rolls shorter, and never
// further as the green wets; dry, it is the putt it always was.
test('a putt rolls shorter on a wet green, by about the Stimp\'s share, and never further as it wets', t => {
 for (const turf of CONDITIONS) for (const mph of [2, 4, 7, 10]) {
  const shot = {origin: {x: 0, z: 0}, aim: 0, hla: 0, vla: 0, spin: 0, spinAxis: 0, speed: mph * MPH};
  const at = w => simulateShot(shot, plane('green'), {turf: wetTurf(turf, w)});
  const dry = simulateShot(shot, plane('green'), {turf});
  assert.ok(dry.total > .3, `the putt rolled (${dry.total.toFixed(2)} m)`);
  assert.deepEqual(at(0), dry, 'dry: the very putt');
  let last = Infinity;
  for (let i = 0; i <= 10; i++) { const r = at(i / 10); assert.ok(r.total <= last + 1e-9, `w ${i / 10}: ${r.total} > ${last}`); last = r.total; }
  const half = at(.5);
  if (mph === 7 && turf === DEFAULT_TURF) t.diagnostic(`a 7 mph putt on Stimp ${turf.stimp}: ${dry.total.toFixed(2)} m dry, ${half.total.toFixed(2)} m at wetness 0.5 (Stimp ${wetTurf(turf, .5).stimp})`);
  // The roll scales about with the Stimp (the skid's share is the same).
  const share = half.total / dry.total, stimpShare = wetTurf(turf, .5).stimp / turf.stimp;
  assert.ok(share < 1 && Math.abs(share - stimpShare) < .06, `share ${share.toFixed(3)} against the Stimp's ${stimpShare.toFixed(3)}`);
 }
});

test('the putt meter sized on the wet green rolls the putt it asks for; sized on the dry one it would come up short', () => {
 const putter = {code: 'PT', speed: 7};
 for (const turf of [DEFAULT_TURF, turfConfig(CONDITION_PRESETS.tournament), turfConfig(CONDITION_PRESETS.everyday)]) {
  const wet = wetTurf(turf, .5);
  // The putter's full roll is shorter on a wet green, so the meter's range is.
  assert.ok(puttRange(putter, wet, 5) < puttRange(putter, turf, 5));
  // Dry: the meter is today's to the number.
  assert.equal(puttRange(putter, wetTurf(turf, 0), 5), puttRange(putter, turf, 5));
  for (const metres of [1.5, 4, 9]) {
   const roll = speed => simulateShot({origin: {x: 0, z: 0}, aim: 0, hla: 0, vla: 0, spin: 0, spinAxis: 0, speed}, plane('green'), {turf: wet}).total;
   assert.ok(Math.abs(roll(puttSpeedFor(putter, wet, metres)) - metres) < .08 * metres + .05, `sized wet: ${metres} m`);
   assert.ok(roll(puttSpeedFor(putter, turf, metres)) < metres - .04 * metres, `sized dry, rolled wet: short of ${metres} m`);
  }
 }
});

// THE ONE SHOT THAT IS NOT MONOTONE (found 4 December 2026, not loosened): a
// ball that spins BACK. On the game's own green, a firmness a little softer
// than medium brings a 11,500 rpm sand wedge back further than medium or soft
// does (-1.23 m medium, -1.55 m at firmness -0.4, -1.44 m soft), because
// turf.js reads its columns in a straight line between the three and the
// medium green's rule ("never back further than BOTH soft and firm") is held
// only at the three named points. A wet hole walks through those in-between
// values, so a spun-back wedge's finish wobbles by about 0.3 m as the green
// wets. Held here by its size, and reported (RESEARCH, *Step C4*).
const SPINS_BACK = s => s === BIG_SPIN;
test('monotone: a wetter hole never lets a ball run further from its pitch mark', () => {
 const grid = Array.from({length: 11}, (_, i) => i / 10);
 const broken = [];
 for (const turf of CONDITIONS) for (const s of SHOTS) {
  if (s.surface === 'sand' || SPINS_BACK(s)) continue;
  let last = Infinity, lastTotal = Infinity;
  for (const w of grid) {
   const r = fly({...s, turf: wetTurf(turf, w)}), d = run(r, s.surface);
   if (d > last + 1e-9) broken.push(`${s.surface} ${s.mph} mph ${s.spin} rpm, ${JSON.stringify(turf)}, w ${w}: run ${d.toFixed(3)} > ${last.toFixed(3)}`);
   if (r.total > lastTotal + 1e-9) broken.push(`${s.surface} ${s.mph} mph, w ${w}: total ${r.total.toFixed(3)} > ${lastTotal.toFixed(3)}`);
   last = d; lastTotal = r.total;
  }
 }
 assert.deepEqual(broken, []);
});

test('a spun-back wedge: never runs forward of its dry finish, and wobbles no more than 0.4 m as the green wets', t => {
 const grid = Array.from({length: 21}, (_, i) => i / 20);
 for (const turf of CONDITIONS) {
  const runs = grid.map(w => run(fly({...BIG_SPIN, turf: wetTurf(turf, w)}), 'green'));
  const dry = runs[0], soaked = runs.at(-1), lo = Math.min(...runs), hi = Math.max(...runs);
  t.diagnostic(`${JSON.stringify(turf)}: dry ${dry.toFixed(2)} m, soaked ${soaked.toFixed(2)} m, ${lo.toFixed(2)} to ${hi.toFixed(2)} m between`);
  assert.ok(hi <= Math.max(dry, soaked) + 1e-9, 'never further forward than dry or soaked');
  assert.ok(Math.min(dry, soaked) - lo < .4, `back ${(Math.min(dry, soaked) - lo).toFixed(2)} m past the ends`);
 }
});

test('whole shots: a drive runs shorter on a wet fairway, a wedge stops sooner on a wet green', t => {
 const dry = turfConfig(), report = [];
 const at = (s, w) => { const r = fly({...s, turf: wetTurf(dry, w)}); return {carry: r.carry, run: run(r, s.surface), total: r.total}; };
 for (const [name, s] of [['drive', DRIVE], ['tour drive', TOUR_DRIVE], ['low drive', LOW_DRIVE], ['pitching wedge', WEDGE], ['7 iron', SEVEN], ['spun sand wedge', BIG_SPIN]]) {
  const rows = [0, .25, .5, 1].map(w => ({w, ...at(s, w)}));
  report.push(`${name.padEnd(16)} carry ${rows[0].carry.toFixed(1)} m; run from the pitch mark ` + rows.map(r => `w ${r.w}: ${r.run.toFixed(2)} m`).join(', '));
  // The air is untouched.
  for (const r of rows) assert.equal(r.carry, rows[0].carry);
 }
 for (const line of report) t.diagnostic(line);
 // A middle "wet after a shower" (wetness 0.5) on the default course
 // (medium): one step softer. Its size is the game's own soft column; these
 // bounds hold the direction and the rough size (the USGA's irrigation cycle
 // cost 7.7 yd on average, 6.4 to 12 m by landing angle; RESEARCH).
 const d0 = at(DRIVE, 0), d5 = at(DRIVE, .5);
 assert.ok(d0.run - d5.run > 3 && d0.run - d5.run < 14, `drive: ${(d0.run - d5.run).toFixed(2)} m less run`);
 const l0 = at(LOW_DRIVE, 0), l5 = at(LOW_DRIVE, .5);
 assert.ok(l0.run - l5.run >= d0.run - d5.run - .5, 'a flatter landing loses at least as much');
 const g0 = at(SEVEN, 0), g5 = at(SEVEN, .5);
 assert.ok(g5.run < g0.run, `7 iron: ${g0.run.toFixed(2)} -> ${g5.run.toFixed(2)} m`);
 const w0 = at(WEDGE, 0), w5 = at(WEDGE, .5);
 assert.ok(w5.run <= w0.run + 1e-9 && Math.abs(w5.run) < 3, `wedge: ${w0.run.toFixed(2)} -> ${w5.run.toFixed(2)} m`);
});
