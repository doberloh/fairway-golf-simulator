// THE ROUND'S WEATHER (weather.js, piece 2 step C0, 4 December 2026): one
// pure function from (seed, choice, hole, seat, stroke, the course's wind) to
// the sky, the ground and that stroke's wind. 'steady' is today's game to the
// bit; 'changing' stays inside its bounds and brings its front only after the
// turn; the key survives a mulligan, a penalty drop and a scramble; the play
// key travels without ever reaching the generator; a friend's challenge
// carries and compares it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {weatherAt, weatherChoice, shotKeyOf, forecastFor, frontEarliest, roundRains, GUST_SPEED, GUST_DEGREES, WEATHER_CHOICES} from '../src/weather.js';
import {DEFAULT_COURSE, PLAY_KEYS, playScope, generationKeys, validateSettings, migrateSettings, SCHEMA_VERSION} from '../src/settings-schema.js';
import {settingsDiff} from '../src/course-library.js';
import {Round} from '../src/game.js';
import {generateWorld} from '../src/course.js';

const map = new Map();
globalThis.localStorage = {getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k), clear: () => map.clear()};
const R = await import('../src/rival.js');
const lib = await import('../src/round-library.js');
const {readMessage} = await import('../src/online/protocol.js');

const SEEDS = Array.from({length: 300}, (_, i) => `W-${i}`);
const BASES = [{wind: 0, windDirection: 0}, {wind: 4, windDirection: 65}, {wind: 25, windDirection: 359}, {wind: 13, windDirection: 360}, {wind: 7.37, windDirection: 12.5}];
const angle = (a, b) => { const d = Math.abs(((a - b) % 360 + 360) % 360); return Math.min(d, 360 - d); };

test('two copies of the game give the same weather for the same stroke', async () => {
 // A second instance of the module, as another machine in the room would load.
 const other = await import('../src/weather.js?copy=2');
 assert.notEqual(other.weatherAt, weatherAt, 'a separate copy of the module');
 for (const weather of ['changing', 'forecast']) for (const seed of SEEDS.slice(0, 40)) for (let hole = 0; hole < 18; hole++) for (const seat of [0, 3]) for (const stroke of [1, 2, 5]) {
  const q = {seed, weather, hole, seat, stroke, base: {wind: 9, windDirection: 200}, holes: 18};
  assert.deepEqual(other.weatherAt(q), weatherAt(q));
 }
});

test("'steady' is today's wind exactly, dry and clear, on every hole and stroke", () => {
 for (const base of BASES) for (let hole = 0; hole < 18; hole++) for (let seat = 0; seat < 4; seat++) for (let stroke = 1; stroke <= 12; stroke++) {
  const w = weatherAt({seed: 'ANY', weather: 'steady', hole, seat, stroke, base, holes: 18});
  assert.ok(Object.is(w.wind, base.wind) && Object.is(w.windDirection, base.windDirection), 'the base comes back untouched, not multiplied or wrapped');
  assert.deepEqual([w.weather, w.cover, w.rain, w.wetness], ['steady', 0, 0, 0]);
 }
 // The settings themselves will do as the base.
 const w = weatherAt({base: DEFAULT_COURSE});
 assert.deepEqual([w.wind, w.windDirection], [DEFAULT_COURSE.wind, DEFAULT_COURSE.windDirection]);
});

test('a missing, unknown or garbled choice reads as steady', () => {
 for (const bad of [undefined, null, '', 'Changing', 'storm', 42, {}, ['changing']]) {
  assert.equal(weatherChoice(bad), 'steady');
  const w = weatherAt({seed: 'X', weather: bad, hole: 12, stroke: 3, base: {wind: 11, windDirection: 90}});
  assert.deepEqual([w.weather, w.wind, w.windDirection, w.rain], ['steady', 11, 90, 0]);
 }
 assert.deepEqual(WEATHER_CHOICES, ['steady', 'changing', 'forecast']);
 for (const c of WEATHER_CHOICES) assert.equal(weatherChoice(c), c);
});

test('a stroke’s wind stays within 40% of the course’s speed and 35 degrees of its direction', () => {
 let widest = 0, turned = 0;
 for (const weather of ['changing', 'forecast']) for (const holes of [9, 18, undefined]) for (const seed of SEEDS.slice(0, 120)) for (const base of BASES)
  for (let hole = 0; hole < (holes ?? 40); hole++) for (const stroke of [1, 3]) {
   const w = weatherAt({seed, weather, hole, seat: hole % 4, stroke, base, holes});
   if (base.wind > 0) { const share = Math.abs(w.wind / base.wind - 1); assert.ok(share <= GUST_SPEED + 1e-12, `${share}`); widest = Math.max(widest, share); }
   else assert.equal(w.wind, 0);
   const a = angle(w.windDirection, base.windDirection);
   assert.ok(a <= GUST_DEGREES + 1e-9, `${a}`); turned = Math.max(turned, a);
   assert.ok(w.windDirection >= 0 && w.windDirection < 360);
   for (const k of ['cover', 'rain', 'wetness']) assert.ok(w[k] >= 0 && w[k] <= 1, k);
  }
 // The bounds are reached, not merely respected by a weather that never moves.
 assert.ok(widest > .35 && turned > 30, `widest ${widest}, turned ${turned}`);
});

test('a front never comes before hole 10 of 18, or hole 6 of 9, and can come on it', () => {
 assert.equal(frontEarliest(18), 9);
 assert.equal(frontEarliest(9), 5);
 for (const holes of [18, 9]) {
  const first = frontEarliest(holes);
  let fronts = 0, onTheTurn = 0;
  for (const seed of SEEDS) for (const weather of ['changing', 'forecast']) {
   const rainy = [];
   for (let hole = 0; hole < holes; hole++) {
    const w = weatherAt({seed, weather, hole, stroke: 1, base: {wind: 10, windDirection: 0}, holes});
    if (w.rain > 0) rainy.push(hole);
    // Before the front, only the gust moves the wind (at most 20%, PLACED).
    if (hole < first) { assert.equal(w.rain, 0); assert.equal(w.wetness, 0); assert.ok(Math.abs(w.wind / 10 - 1) <= .2 + 1e-12); assert.ok(angle(w.windDirection, 0) <= 10 + 1e-9); }
   }
   if (rainy.length) { fronts++; if (rainy[0] === first) onTheTurn++; assert.ok(rainy[0] >= first); }
  }
  assert.ok(fronts > SEEDS.length * .4 && fronts < SEEDS.length * 2, `${fronts} fronts in ${SEEDS.length * 2} rounds`);
  assert.ok(onTheTurn > 0, 'the earliest hole is reachable');
 }
});

test('the hole’s sky and ground are the same for every seat and stroke; the gust is the stroke’s own', () => {
 let differ = 0, n = 0;
 for (const seed of SEEDS.slice(0, 30)) for (let hole = 0; hole < 18; hole++) {
  const a = weatherAt({seed, weather: 'changing', hole, seat: 0, stroke: 1, base: {wind: 10, windDirection: 100}, holes: 18});
  for (const [seat, stroke] of [[1, 1], [0, 2], [3, 7]]) {
   const b = weatherAt({seed, weather: 'changing', hole, seat, stroke, base: {wind: 10, windDirection: 100}, holes: 18});
   assert.deepEqual([b.cover, b.rain, b.wetness], [a.cover, a.rain, a.wetness]);
   n++; if (b.wind !== a.wind || b.windDirection !== a.windDirection) differ++;
  }
  // Asked again, the same answer.
  assert.deepEqual(weatherAt({seed, weather: 'changing', hole, seat: 0, stroke: 1, base: {wind: 10, windDirection: 100}, holes: 18}), a);
 }
 assert.equal(differ, n, 'another seat or stroke draws its own gust');
 // Another seed, another round.
 assert.notDeepEqual(SEEDS.slice(0, 20).map(seed => weatherAt({seed, weather: 'changing', hole: 0, base: {wind: 10, windDirection: 0}}).wind),
  SEEDS.slice(20, 40).map(seed => weatherAt({seed, weather: 'changing', hole: 0, base: {wind: 10, windDirection: 0}}).wind));
});

test('the ground stays wet after the rain and dries hole by hole', () => {
 let checked = 0;
 for (const seed of SEEDS) {
  const ws = Array.from({length: 18}, (_, hole) => weatherAt({seed, weather: 'changing', hole, base: {wind: 5, windDirection: 0}, holes: 18}));
  const last = ws.findLastIndex(w => w.rain > 0);
  if (last < 0 || last === 17) continue;
  checked++;
  assert.ok(ws[last + 1].wetness > 0 && ws[last + 1].wetness < ws[last].wetness, 'the hole after the rain is drying');
 }
 assert.ok(checked > 10);
});

test('an endless run is taken eighteen holes at a time, each block a round of its own', () => {
 const at = hole => weatherAt({seed: 'END', weather: 'changing', hole, seat: 0, stroke: 1, base: {wind: 8, windDirection: 30}});
 for (let hole = 0; hole < 54; hole++) { const w = at(hole); assert.ok(Number.isFinite(w.wind) && w.wetness >= 0 && w.wetness <= 1); }
 // Each block its own round: the second eighteen is not the first again.
 for (const seed of SEEDS.slice(0, 20)) {
  const block = b => Array.from({length: 18}, (_, i) => { const w = weatherAt({seed, weather: 'changing', hole: b * 18 + i, base: {wind: 8, windDirection: 30}}); return [w.cover, w.rain, w.wind]; });
  assert.notDeepEqual(block(1), block(0));
 }
 // Hole 1000 costs what hole 10 does: no loop grows with the hole.
 const t = performance.now(); for (let i = 0; i < 200; i++) at(100000 + i); assert.ok(performance.now() - t < 500);
});

test('the week’s forecast comes from the week’s seed alone', () => {
 assert.deepEqual(forecastFor('WEEK-2026-49'), forecastFor('WEEK-2026-49'));
 assert.equal(forecastFor('WEEK-2026-49').length, 18);
 assert.equal(forecastFor('WEEK-2026-49', 9).length, 9);
 assert.notDeepEqual(forecastFor('WEEK-2026-49'), forecastFor('WEEK-2026-50'));
});

// THE KEY, AS THE ROUND NUMBERS ITS STROKES (game.js).
const PIN = {x: 0, z: 300};
test('a mulligan replays the stroke in the same wind', () => {
 const r = new Round({players: [{name: 'Al', team: 'A'}, {name: 'Bo', team: 'B'}], holes: 9});
 r.takeShot({end: {x: 0, z: 200}}, PIN);
 const key = shotKeyOf(r), q = k => weatherAt({seed: 'M', weather: 'changing', ...k, base: {wind: 12, windDirection: 45}, holes: 9});
 assert.deepEqual(key, {hole: 0, seat: 0, stroke: 2});
 r.takeShot({end: {x: 0, z: 280}}, PIN);
 assert.deepEqual(shotKeyOf(r).stroke, 3);
 assert.ok(r.mulligan());
 assert.deepEqual(shotKeyOf(r), key);
 assert.deepEqual(q(shotKeyOf(r)), q(key));
});

test('a penalty drop skips a stroke number, and the next stroke is still its own', () => {
 const r = new Round({players: [{name: 'Al', team: 'A'}], holes: 9});
 assert.equal(shotKeyOf(r).stroke, 1);
 r.takeShot({hazard: 'Water', end: {x: 0, z: 150}, cross: {x: 0, z: 140}}, PIN);
 assert.equal(shotKeyOf(r).stroke, 2, 'the stroke into the water is counted at once');
 r.takeRelief({spot: {x: 0, z: 130}, penalty: 1}, PIN);
 assert.equal(shotKeyOf(r).stroke, 3, 'the penalty stroke is never struck: the next shot is the third');
});

test('a scramble team’s balls for one stroke share one key, and so one gust', () => {
 const r = new Round({mode: 'scramble', players: [{name: 'Al', team: 'A'}, {name: 'Bo', team: 'A'}, {name: 'Cy', team: 'B'}, {name: 'Di', team: 'B'}], holes: 9});
 const first = shotKeyOf(r);
 r.takeShot({end: {x: 0, z: 200}}, PIN);
 assert.notEqual(r.active, 0, 'the teammate is up');
 assert.deepEqual(shotKeyOf(r), first, 'the teammate plays the same stroke under the same key');
});

// THE PLAY KEY.
test('weather is a play key: it rides along, defaults to steady, and never reaches the generator', () => {
 assert.ok(PLAY_KEYS.includes('weather'));
 assert.ok(!generationKeys().includes('weather'));
 assert.ok(!('weather' in DEFAULT_COURSE), 'a missing key is the default, steady');
 const mine = {...DEFAULT_COURSE, seed: 'MINE', weather: 'changing'};
 assert.equal(playScope(mine).weather, 'changing');
 assert.deepEqual(playScope({...DEFAULT_COURSE}), {});
 assert.equal(validateSettings(mine).weather, 'changing');
 assert.equal(migrateSettings({seed: 'OLD', weather: 'changing'}, 1).weather, 'changing');
 assert.equal(migrateSettings({seed: 'OLD'}, SCHEMA_VERSION).weather, undefined, 'an old save has none, and none is steady');
 // A course as a library entry or a challenge code carries it: only generation keys.
 assert.deepEqual(settingsDiff(mine), settingsDiff({...DEFAULT_COURSE, seed: 'MINE'}));
});

test('the world for a seed is the same in any weather', () => {
 const base = {...DEFAULT_COURSE, seed: 'WEATHER-WORLD', holes: 9};
 const a = generateWorld({...base, weather: 'steady'}), b = generateWorld({...base, weather: 'changing'});
 assert.deepEqual(a.holes.map(h => [h.par, h.pin, h.tee, h.rotation]), b.holes.map(h => [h.par, h.pin, h.tee, h.rotation]));
 for (let x = -300; x <= 300; x += 75) for (let z = -300; z <= 900; z += 75) {
  assert.equal(a.height(x, z), b.height(x, z));
  assert.equal(a.surface(x, z), b.surface(x, z));
 }
});

// A FRIEND'S CHALLENGE.
const rules = {tee: 'white', putting: {mode: 'holeout', one: 3, two: 10, three: 20, gimme: 3}, ob: 'stroke', lie: true, input: 'meter', turf: {stimp: 11, greenFirmness: 'medium', courseFirmness: 'medium'}};
const code = r => R.makeRivalCode({name: 'Sam', course: 'Dune Run', version: '0.9.0', settings: {...DEFAULT_COURSE, seed: 'RIVAL-W', holes: 9}, holes: 9, pars: [4, 5, 3, 4, 4, 5, 3, 4, 4], card: [4, 5, 3, 4, 4, 6, 3, 5, 4], rules: r, log: [], seat: 0, day: '2026-12-04'});

test('a challenge’s rules carry the weather and compare it', () => {
 const round = new Round({players: [{name: 'Al', team: 'A'}], holes: 9});
 assert.equal(R.rulesOf(round, 0, {}, 'monitor').weather, 'steady', 'no key: steady');
 assert.equal(R.rulesOf(round, 0, {weather: 'storm'}, 'monitor').weather, 'steady');
 assert.equal(R.rulesOf(round, 0, {weather: 'changing'}, 'monitor').weather, 'changing');
 // The list a player sees is unchanged in steady weather, and names any other.
 assert.ok(!R.describeRules({...rules, weather: 'steady'}).some(([k]) => k === 'Weather'));
 assert.ok(!R.describeRules(rules).some(([k]) => k === 'Weather'));
 assert.deepEqual(R.describeRules({...rules, weather: 'changing'}).at(-1), ['Weather', 'changing']);
 // Compared both ways, and an old challenge with no weather is steady.
 assert.deepEqual(R.rulesDiff({...rules, weather: 'changing'}, rules, 'Sam'), ['Weather: Sam changing, you steady.']);
 assert.deepEqual(R.rulesDiff(rules, {...rules, weather: 'changing'}, 'Sam'), ['Weather: Sam steady, you changing.']);
 assert.deepEqual(R.rulesDiff(rules, {...rules, weather: 'steady'}, 'Sam'), []);
});

test('a steady challenge code is the code it always was; a changing one carries its weather', () => {
 assert.equal(code({...rules, weather: 'steady'}), code(rules), 'steady adds nothing to the code');
 const back = R.readRivalCode(code({...rules, weather: 'changing'}));
 assert.equal(back.rules.weather, 'changing');
 assert.equal(R.readRivalCode(code(rules)).rules.weather, undefined, 'none read back is steady');
 assert.equal(weatherChoice(R.readRivalCode(code(rules)).rules.weather), 'steady');
 // Kept on this device and read back, it is still the challenger's.
 const kept = R.saveRival(code({...rules, weather: 'changing'}));
 assert.equal(R.findRival(kept.id).rules.weather, 'changing');
});

test('the weather travels in a saved round and a room’s start, as the turf does', () => {
 const round = new Round({players: [{name: 'Al', team: 'A'}], holes: 9}).toJSON();
 const saved = lib.saveRound({name: 'Wet one', settings: {...DEFAULT_COURSE, holes: 9, weather: 'changing', turf: {stimp: 11}}, round});
 assert.equal(lib.findRound(saved.id).settings.weather, 'changing');
 assert.equal(lib.findRound(saved.id).settings.turf.stimp, 11);
 const plain = lib.saveRound({name: 'Dry one', settings: {...DEFAULT_COURSE, holes: 9}, round});
 assert.equal(lib.findRound(plain.id).settings.weather, undefined, 'none saved, none read: steady');
 const start = readMessage({t: 'start', record: {settings: {...DEFAULT_COURSE, courseName: 'Pines', weather: 'changing'}, round}, shotNo: 0, seq: 1});
 assert.equal(start.record.settings.weather, 'changing');
});

// Step C2: whether the view builds the rain behind the loading screen.
test('a round rains somewhere exactly when roundRains says so; steady never', () => {
 let rains = 0, dry = 0;
 for (const weather of ['changing', 'forecast']) for (const holes of [9, 18]) for (const seed of SEEDS.slice(0, 200)) {
  const any = Array.from({length: holes}, (_, hole) => weatherAt({seed, weather, hole, holes, base: BASES[1]}).rain > 0).some(Boolean);
  assert.equal(roundRains({seed, weather, holes}), any, `${weather} ${holes} ${seed}`);
  any ? rains++ : dry++;
 }
 assert.ok(rains > 0 && dry > 0, 'both kinds of round are seen');
 for (const holes of [9, 18, undefined]) for (const seed of SEEDS.slice(0, 20)) assert.equal(roundRains({seed, weather: 'steady', holes}), false);
 assert.equal(roundRains({seed: 'x', weather: 'nonsense', holes: 18}), false, 'a garbled choice is steady');
 assert.equal(roundRains(), false);
 // An endless run may rain in any block of eighteen.
 assert.equal(roundRains({seed: 'x', weather: 'changing'}), true);
});
