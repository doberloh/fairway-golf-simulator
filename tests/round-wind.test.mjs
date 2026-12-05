// THE ROUND'S WIND (piece 2, step C6, build step 1; the owner, 5 December
// 2026: the wind "should be decoupled from the course it should be a round
// setting"; four strengths, "No wind 0, Light 4, Medium 10, Strong 16"; "A new
// direction each round"). settings-schema.js `WIND_LEVELS`, `STEADY_WIND`;
// stroke-wind.js `roundWindDirection`, `roundWind`, `keptWind`. Which main.js
// path mints it is tests/round-wind-wiring.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {WIND_LEVELS, DEFAULT_WIND_LEVEL, STEADY_WIND, PLAY_KEYS, DEFAULT_COURSE, generationKeys, playScope, randomSettings, surpriseSettings, migrateSettings, validateSettings} from '../src/settings-schema.js';
import {roundWindDirection, roundWind, keptWind, windOf, resumedSettings, RANGE_WIND} from '../src/stroke-wind.js';
import {seeded} from '../src/challenges.js';
import {random} from '../src/course.js';
import {endlessHole, endlessSettings} from '../src/endless.js';
import {weeklySettings, weekWindDirection} from '../src/weekly.js';
import {eventCourse} from '../src/tour.js';
import {Round} from '../src/game.js';

// THE ROLLS DID NOT MOVE. The wind was the last two draws of `randomSettings`;
// Endless draws a hole's length from the same stream after it, so the two
// draws are still taken (settings-schema.js). Every value below was printed by
// the build before schema 49 (286ce35c plus the session's C4 finish,
// 0d189005), wind and direction left out: they are the round's now.
const PINNED = {
 surprise: {holes: 9, seed: 'QUARRY-7018', courseYards: 3190, biome: 'badlands', season: 'today', landform: 30, elevation: 28, blindTees: 0, footprint: 'figure8', spacing: 34, doglegs: 30, doglegAngle: 36, doglegPosition: 69, width: 42, mowFairway: 'stripes', mowGreen: 'diamonds', fringe: 3.25, semiRough: 4, greenShape: 70, greenScale: 110, bunkerShape: 90, greenDifficulty: 37, raisedGreens: 5, sunkenGreens: 5, falseFronts: 5, pinDay: 'Thursday', bunkerCount: 3, fairwayBunkers: 20, bunkerGap: 4, water: 15, pondSize: 160, lakes: 1, lakeSize: 240, waterMin: 2, waterMax: 5, rivers: 0, creeks: 2, riverWidth: 8, creekWidth: 2.5, streamDepth: 1.6, streamBends: 73, trees: 80, greenTrees: 50, fairwayFeature: 5, homes: true, homeDensity: 26, homeSetback: 38, residentialOB: false},
 rolled: {holes: 9, seed: 'WANDER-4420', courseYards: 3120, biome: 'calcoast', season: 'today', landform: 31, elevation: 24, blindTees: 0, footprint: 'coast', spacing: 26, doglegs: 67, doglegAngle: 41, doglegPosition: 70, width: 39, mowFairway: 'stripes', mowGreen: 'diamonds', fringe: 1.5, semiRough: 8, greenShape: 30, greenScale: 100, bunkerShape: 30, greenDifficulty: 16, raisedGreens: 0, sunkenGreens: 10, falseFronts: 25, pinDay: 'Thursday', bunkerCount: 5, fairwayBunkers: 20, bunkerGap: 1, water: 28, pondSize: 170, lakes: 2, lakeSize: 200, waterMin: 0.9, waterMax: 4.6, rivers: 0, creeks: 1, riverWidth: 11, creekWidth: 3.5, streamDepth: 0.6, streamBends: 82, trees: 48, greenTrees: 40, fairwayFeature: 20, homes: false, homeDensity: 31, homeSetback: 49, residentialOB: false},
 endless0: {holes: 1, seed: 'DRIFT-1234-1', courseYards: 612, biome: 'southpines', season: 'today', landform: 47, elevation: 44, blindTees: 0, footprint: 'oval', spacing: 24, doglegs: 43, doglegAngle: 40, doglegPosition: 58, width: 44, mowFairway: 'stripes', mowGreen: 'diamonds', fringe: 2.25, semiRough: 6.5, greenShape: 30, greenScale: 100, bunkerShape: 30, greenDifficulty: 26, raisedGreens: 30, sunkenGreens: 20, falseFronts: 10, pinDay: 'Thursday', bunkerCount: 5, fairwayBunkers: 10, bunkerGap: 3, water: 55, pondSize: 120, lakes: 0, lakeSize: 180, waterMin: 0.5, waterMax: 3, rivers: 0, creeks: 0, riverWidth: 16, creekWidth: 3, streamDepth: 1.7, streamBends: 30, trees: 100, greenTrees: 40, fairwayFeature: 20, homes: false, homeDensity: 33, homeSetback: 38, residentialOB: false},
 endless6: {holes: 1, seed: 'COVE-5678~seaside-7', courseYards: 340, biome: 'seaside', season: 'today', landform: 60, elevation: 72, blindTees: 0, footprint: 'organic', spacing: 30, doglegs: 51, doglegAngle: 50, doglegPosition: 51, width: 40, mowFairway: 'stripes', mowGreen: 'diamonds', fringe: 2, semiRough: 4.5, greenShape: 30, greenScale: 100, bunkerShape: 30, greenDifficulty: 63, raisedGreens: 25, sunkenGreens: 20, falseFronts: 10, pinDay: 'Thursday', bunkerCount: 2, fairwayBunkers: 13, bunkerGap: 1.5, water: 55, pondSize: 130, lakes: 0, lakeSize: 180, waterMin: 0.7, waterMax: 3.5, rivers: 0, creeks: 0, riverWidth: 10, creekWidth: 2, streamDepth: 1.6, streamBends: 74, trees: 100, greenTrees: 40, fairwayFeature: 20, homes: false, homeDensity: 46, homeSetback: 34, residentialOB: false},
 week: {holes: 18, seed: 'WEEK-2026-50', courseYards: 6730, biome: 'parkland', season: 'today', landform: 70, elevation: 35, blindTees: 0, footprint: 'organic', spacing: 18, doglegs: 30, doglegAngle: 45, doglegPosition: 55, width: 42, mowFairway: 'stripes', mowGreen: 'diamonds', fringe: 2, semiRough: 4, greenShape: 70, greenScale: 110, bunkerShape: 90, greenDifficulty: 35, raisedGreens: 5, sunkenGreens: 5, falseFronts: 5, pinDay: 'Thursday', bunkerCount: 5, fairwayBunkers: 20, bunkerGap: 4, water: 15, pondSize: 120, lakes: 1, lakeSize: 160, waterMin: 2, waterMax: 5, rivers: 0, creeks: 0, riverWidth: 14, creekWidth: 3, streamDepth: 1.2, streamBends: 55, trees: 80, greenTrees: 50, fairwayFeature: 5, homes: false, homeDensity: 45, homeSetback: 35, residentialOB: false},
};

test('Surprise me, a rolled course, two Endless holes and a week\'s course roll exactly what they did, less the wind', () => {
 const now = {
  surprise: surpriseSettings(random('PIN-SURPRISE')),
  rolled: randomSettings(random('PIN-ROLLED')),
  endless0: endlessHole('DRIFT-1234', 0),
  endless6: endlessHole('COVE-5678~seaside', 6),
  week: weeklySettings(new Date('2026-12-09T12:00:00Z')),
 };
 for (const [k, v] of Object.entries(PINNED)) assert.deepEqual(now[k], v, k);
 for (const s of Object.values(now)) assert.ok(!('wind' in s) && !('windDirection' in s), 'no roll carries a wind');
});

test('the owner\'s four strengths, Light first in a round, and the two old defaults', () => {
 assert.deepEqual(WIND_LEVELS.map(l => [l.id, l.name, l.mph]), [['none', 'No wind', 0], ['light', 'Light', 4], ['medium', 'Medium', 10], ['strong', 'Strong', 16]]);
 assert.equal(DEFAULT_WIND_LEVEL, 'light');
 assert.deepEqual({...STEADY_WIND}, {wind: 4, windDirection: 65});
 assert.deepEqual({...RANGE_WIND}, {wind: 0, windDirection: 65});
 assert.ok(Object.isFrozen(WIND_LEVELS) && WIND_LEVELS.every(Object.isFrozen));
});

test('the wind is the round\'s: a play key, never a course\'s or the world\'s', () => {
 for (const k of ['wind', 'windDirection']) {
  assert.ok(PLAY_KEYS.includes(k), k);
  assert.ok(!generationKeys().includes(k), `${k} is still a generation key`);
  assert.ok(!(k in DEFAULT_COURSE), `${k} is still in DEFAULT_COURSE`);
 }
 // Carried across a settings object rebuilt from scratch, as an Endless hole is.
 const grown = {...DEFAULT_COURSE, seed: 'NEXT', ...playScope({...DEFAULT_COURSE, wind: 16, windDirection: 200})};
 assert.deepEqual(windOf(grown), {wind: 16, windDirection: 200});
 // An Endless hole after the first keeps the run's wind (main.js endlessFor).
 const hole = {...endlessSettings(endlessHole('DRIFT-1234', 3)), ...playScope({wind: 10, windDirection: 12})};
 assert.deepEqual(windOf(hole), {wind: 10, windDirection: 12});
 // Validated as the old sliders were, when present.
 assert.throws(() => validateSettings({...DEFAULT_COURSE, wind: 26}), /Wind speed/);
 assert.throws(() => validateSettings({...DEFAULT_COURSE, windDirection: 360}), /Wind direction/);
 assert.throws(() => validateSettings({...DEFAULT_COURSE, wind: NaN}), /Wind speed/);
 assert.doesNotThrow(() => validateSettings({...DEFAULT_COURSE, wind: 16, windDirection: 359}));
 assert.doesNotThrow(() => validateSettings({...DEFAULT_COURSE}));
});

test('a new direction each round: drawn from the course\'s seed and the round\'s id, the same on every copy', () => {
 const a = new Round({holes: 9}), b = new Round({holes: 9});
 const d = r => roundWindDirection({courseSeed: 'FAIRWAY', roundId: r.uid});
 // Reproducible: the plan's draw, written out.
 assert.equal(d(a), Math.floor(360 * seeded(`FAIRWAY|${a.uid}|wind`)()));
 assert.equal(d(Round.restore(JSON.parse(JSON.stringify(a.toJSON())))), d(a), 'a guest or a resumed save draws the same');
 // Across many rounds on one course the bearing goes all the way round.
 const seen = new Set(), quarters = new Set();
 for (let i = 0; i < 200; i++) {
  const v = roundWindDirection({courseSeed: 'FAIRWAY', roundId: `g${i.toString(36)}abc`});
  assert.ok(Number.isInteger(v) && v >= 0 && v <= 359, String(v));
  seen.add(v); quarters.add(Math.floor(v / 90));
 }
 assert.ok(seen.size > 120 && quarters.size === 4, `${seen.size} bearings`);
 // Two rounds are two draws (equal only by the one-in-360 chance).
 assert.equal(d(b), Math.floor(360 * seeded(`FAIRWAY|${b.uid}|wind`)()));
});

test('a round starts on Light; a fixed mode keeps what it is given', () => {
 const r = roundWind({courseSeed: 'FAIRWAY', roundId: 'gabc123'});
 assert.equal(r.wind, 4);
 assert.equal(r.windDirection, roundWindDirection({courseSeed: 'FAIRWAY', roundId: 'gabc123'}));
 assert.equal(roundWind({courseSeed: 'X', roundId: 'gabc123', level: 'strong'}).wind, 16);
 assert.equal(roundWind({courseSeed: 'X', roundId: 'gabc123', level: 'none'}).wind, 0);
 assert.equal(roundWind({courseSeed: 'X', roundId: 'gabc123', level: 'gale'}).wind, 4, 'an unknown level is Light');
 // Practice challenges, the challenge of the week and the studio: 4 toward 65.
 assert.deepEqual(roundWind({courseSeed: 'CHALLENGE-13', roundId: 'gabc123', ...STEADY_WIND}), {...STEADY_WIND});
 // The range: no wind.
 assert.deepEqual(roundWind({courseSeed: 'RANGE', roundId: 'gabc123', ...RANGE_WIND}), {...RANGE_WIND});
 // A friend: the challenger's strength and bearing; a mph alone keeps its strength and draws a bearing.
 assert.deepEqual(roundWind({courseSeed: 'X', roundId: 'gabc123', wind: 16, windDirection: 200}), {wind: 16, windDirection: 200});
 assert.equal(roundWind({courseSeed: 'X', roundId: 'gabc123', wind: 0}).wind, 0);
 // Out of bounds is not kept.
 assert.equal(roundWind({courseSeed: 'X', roundId: 'gabc123', wind: 40}).wind, 4);
 assert.notEqual(roundWind({courseSeed: 'X', roundId: 'gabc123', windDirection: 400}).windDirection, 400);
});

test('the course of the week: one bearing for everyone that week, whatever the round', () => {
 const week = weeklySettings(new Date('2026-12-09T12:00:00Z'));
 const one = roundWind({courseSeed: week.seed, roundId: 'gfirst1', week: true}), two = roundWind({courseSeed: week.seed, roundId: 'gsecond2', week: true});
 assert.deepEqual(one, two);
 assert.equal(one.windDirection, Math.floor(360 * seeded(`${week.seed}:wind`)()));
 // The same bearing the week's forecast names (weekly.js `weekWindDirection`).
 for (let w = 40; w < 50; w++) assert.equal(roundWindDirection({courseSeed: `WEEK-2026-${w}`, week: true}), weekWindDirection(`WEEK-2026-${w}`));
 const next = roundWind({courseSeed: weeklySettings(new Date('2026-12-16T12:00:00Z')).seed, roundId: 'gfirst1', week: true});
 assert.equal(next.wind, 4, 'the strength is the player\'s level, Light until the menu');
 assert.ok(Number.isInteger(next.windDirection));
});

test('a kept wind: each number when it is there and in bounds, today\'s old one otherwise', () => {
 assert.deepEqual(keptWind({wind: 13, windDirection: 200}), {wind: 13, windDirection: 200});
 assert.deepEqual(keptWind({}), {...STEADY_WIND});
 assert.deepEqual(keptWind(undefined), {...STEADY_WIND});
 assert.deepEqual(keptWind({wind: 0}), {wind: 0, windDirection: 65});
 assert.deepEqual(keptWind({wind: 'x', windDirection: -4}), {...STEADY_WIND});
});

test('a tour event keeps its course\'s own wind, never a drawn one', () => {
 const ev = eventCourse('pacnw', 'T1', 'An Open');
 assert.deepEqual(windOf(ev.settings), {...STEADY_WIND}, 'a new event\'s course carries today\'s old wind, as it always did');
 assert.deepEqual(keptWind(ev.settings), {...STEADY_WIND});
 // An event course stored with another wind (an old library course) keeps it.
 assert.deepEqual(keptWind({...ev.settings, wind: 9, windDirection: 300}), {wind: 9, windDirection: 300});
 // A library course picked for an event since schema 49 carries none: today's old wind (PLACED).
 const {wind: _w, windDirection: _d, ...bare} = ev.settings;
 assert.deepEqual(keptWind(bare), {...STEADY_WIND});
});

test('a round in progress from before keeps its exact wind; a resumed save never takes the live one', () => {
 // A schema 48 save at 13 mph toward 200 degrees: migrated, validated, resumed.
 const old = migrateSettings({...DEFAULT_COURSE, seed: 'OLDROUND', wind: 13, windDirection: 200}, 48);
 const saved = validateSettings(old);
 const live = {...DEFAULT_COURSE, seed: 'LIVE', wind: 16, windDirection: 10};
 assert.deepEqual(windOf(resumedSettings(live, saved)), {wind: 13, windDirection: 200});
 // A save with none at all plays today's old wind, not the live round's.
 const {wind: _w, windDirection: _d, ...bare} = saved;
 assert.deepEqual(windOf(resumedSettings(live, bare)), {...STEADY_WIND});
});
