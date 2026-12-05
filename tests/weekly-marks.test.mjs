// THE ONE BOARD, MARKED (weekly.js, piece 2 step C6 item 3, 5 December 2026;
// the owner: "One board, each score marked calm or weather"). A week's best is
// the lowest score whatever it was played in, and says what that was; an old
// plain number reads as settled, light wind; until main.js passes a mark the
// stored best stays the plain number the screens print; a backup round trip
// keeps both forms. And the week's own wind: one bearing for everyone, and a
// strength from its seed, Light, Medium or Strong 2:2:1.
import test from 'node:test';
import assert from 'node:assert/strict';
import {recordWeekly, normaliseWeekly, bestEverWeekly, weeklyEntry, weeklyScore, weeklyMark, weeklyMarkWords, weeklyMarkWord, weekStrength, weekWindDirection, WEEK_STRENGTH_WEIGHTS, weekSeed} from '../src/weekly.js';
import {seeded} from '../src/challenges.js';

const K = 'WEEK-2026-49@g140', K2 = 'WEEK-2026-50@g140';

test('an old plain number reads as settled, light wind; a marked best reads as itself', () => {
 assert.deepEqual(weeklyEntry(78), {s: 78, w: 'settled', l: 'light'});
 assert.deepEqual(weeklyEntry({s: 75, w: 'week', l: 'strong'}), {s: 75, w: 'week', l: 'strong'});
 for (const bad of [0, -3, 1000, 7.5, '72', null, undefined, {s: 72}, {s: 72, w: 'storm', l: 'light'}, {s: 72, w: 'settled', l: 'gale'}, {s: 0, w: 'settled', l: 'light'}]) assert.equal(weeklyEntry(bad), null, JSON.stringify(bad));
 assert.equal(weeklyScore(78), 78);
 assert.equal(weeklyScore({s: 75, w: 'changing', l: 'none'}), 75);
 assert.equal(weeklyScore(undefined), null);
});

test('the mark in words, and a round\'s mark', () => {
 assert.equal(weeklyMarkWords(72), 'settled, light wind');
 assert.equal(weeklyMarkWords({s: 75, w: 'week', l: 'strong'}), 'this week\'s weather, strong wind');
 assert.equal(weeklyMarkWords({s: 75, w: 'changing', l: 'medium'}), 'changing weather, medium wind');
 assert.equal(weeklyMarkWords({s: 75, w: 'settled', l: 'none'}), 'settled, no wind');
 assert.equal(weeklyMarkWords({s: 75, w: 'settled', l: 'strong'}, null), 'settled, strong wind', 'the id is the word without a table');
 assert.equal(weeklyMarkWords('nonsense'), '');
 assert.deepEqual(weeklyMark({weather: 'steady', wind: 4}), {w: 'settled', l: 'light'});
 assert.deepEqual(weeklyMark({weather: 'changing', wind: 0}), {w: 'changing', l: 'none'});
 assert.deepEqual(weeklyMark({weather: 'forecast', wind: 16}), {w: 'week', l: 'strong'});
 assert.deepEqual(weeklyMark({weather: undefined, wind: 11}), {w: 'settled', l: 'medium'});
});

test('one board: the lowest score is the best whatever its mark', () => {
 const prof = {};
 assert.deepEqual(recordWeekly(prof, K, 80, {w: 'settled', l: 'light'}), {first: true, better: false});
 assert.deepEqual(prof.weekly[K], {s: 80, w: 'settled', l: 'light'});
 assert.deepEqual(recordWeekly(prof, K, 82, {w: 'week', l: 'strong'}), {first: false, better: false});
 assert.deepEqual(prof.weekly[K], {s: 80, w: 'settled', l: 'light'}, 'a worse round in harder weather does not replace it');
 assert.deepEqual(recordWeekly(prof, K, 77, {w: 'week', l: 'strong'}), {first: false, better: true});
 assert.deepEqual(prof.weekly[K], {s: 77, w: 'week', l: 'strong'});
 assert.deepEqual(recordWeekly(prof, K, 77, {w: 'settled', l: 'none'}), {first: false, better: false}, 'a tie is not better');
 // An old plain best is kept by a worse marked round and beaten by a better one.
 prof.weekly[K2] = 74;
 assert.deepEqual(recordWeekly(prof, K2, 76, {w: 'changing', l: 'medium'}), {first: false, better: false});
 assert.equal(prof.weekly[K2], 74);
 assert.deepEqual(recordWeekly(prof, K2, 73, {w: 'changing', l: 'medium'}), {first: false, better: true});
 assert.deepEqual(prof.weekly[K2], {s: 73, w: 'changing', l: 'medium'});
 assert.equal(bestEverWeekly(prof), 73);
 assert.equal(bestEverWeekly({weekly: {[K]: 79, [K2]: {s: 71, w: 'settled', l: 'none'}}}), 71);
 assert.equal(bestEverWeekly({}), null);
});

test('without a mark the stored best stays a plain number, so the screens that print it still print a number', () => {
 const prof = {};
 recordWeekly(prof, K, 80);
 recordWeekly(prof, K, 78, {w: 'nonsense', l: 'light'});
 assert.equal(prof.weekly[K], 78, 'an unreadable mark is no mark');
 assert.equal(`${prof.weekly[K]}`, '78');
});

test('the record is cleaned on the way in, each best kept in the form it came in', () => {
 const raw = {[K]: 77, [K2]: {s: 75, w: 'week', l: 'strong', extra: 1}, 'WEEK-2026-51@g140': {s: 70, w: 'hail', l: 'light'}, nonsense: 3, 'WEEK-2026-52@g140': -1};
 assert.deepEqual(normaliseWeekly(raw), {[K]: 77, [K2]: {s: 75, w: 'week', l: 'strong'}});
 assert.deepEqual(normaliseWeekly(null), {});
});

test('a backup keeps plain and marked bests, and an old backup restores as it was', async () => {
 const map = new Map();
 globalThis.localStorage = {getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k), clear: () => map.clear()};
 const {addProfile, exportProfiles, importProfiles, findProfile} = await import('../src/profile.js');
 const {store, profile} = addProfile(null, 'Sam');
 profile.weekly = {[K]: 78, [K2]: {s: 74, w: 'week', l: 'strong'}};
 const back = importProfiles(null, exportProfiles(store));
 assert.deepEqual(findProfile(back.store, profile.id).weekly, {[K]: 78, [K2]: {s: 74, w: 'week', l: 'strong'}});
 // A backup written before marks: plain numbers only, read as before.
 const old = JSON.parse(exportProfiles(store));
 old.profiles[0].weekly = {[K]: 81};
 map.clear();
 const again = importProfiles(null, JSON.stringify(old));
 const p = findProfile(again.store, profile.id);
 assert.deepEqual(p.weekly, {[K]: 81});
 assert.deepEqual(weeklyEntry(p.weekly[K]), {s: 81, w: 'settled', l: 'light'});
});

test('the week\'s wind: one bearing and one strength from its seed, Light, Medium or Strong 2:2:1', () => {
 const seed = weekSeed({year: 2026, week: 49});
 assert.equal(weekStrength(seed), weekStrength(seed));
 assert.equal(weekWindDirection(seed), Math.floor(360 * seeded(`${seed}:wind`)()), 'the formula builder A\'s fixed mode calls');
 const count = {light: 0, medium: 0, strong: 0}, bearings = new Set();
 const N = 6000;
 for (let i = 0; i < N; i++) {
  const s = `WEEK-${2027 + Math.floor(i / 60)}-${String(i % 60).padStart(2, '0')}`, k = weekStrength(s), d = weekWindDirection(s);
  assert.ok(k in count, k);
  count[k]++;
  assert.ok(Number.isInteger(d) && d >= 0 && d < 360, `${d}`);
  bearings.add(Math.floor(d / 45));
 }
 assert.deepEqual(WEEK_STRENGTH_WEIGHTS, [['light', 2], ['medium', 2], ['strong', 1]]);
 for (const [k, w] of WEEK_STRENGTH_WEIGHTS) assert.ok(Math.abs(count[k] / N - w / 5) < .03, `${k}: ${count[k]}`);
 assert.equal(bearings.size, 8, 'every way round the compass');
});

// The board's one word (the owner: "each score marked calm or weather").
test('a best is marked in one word: CALM settled (an old plain number too), WEATHER otherwise', () => {
 assert.equal(weeklyMarkWord(71), 'CALM');
 assert.equal(weeklyMarkWord({s: 73, w: 'settled', l: 'none'}), 'CALM');
 assert.equal(weeklyMarkWord({s: 76, w: 'changing', l: 'strong'}), 'WEATHER');
 assert.equal(weeklyMarkWord({s: 74, w: 'week', l: 'medium'}), 'WEATHER');
 assert.equal(weeklyMarkWord(undefined), '');
 assert.equal(weeklyMarkWord({s: 74, w: 'bad', l: 'medium'}), '');
});
