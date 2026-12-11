// Course difficulty (piece 6, part 5; src/difficulty.js): five steps that move the generator's own
// levers together. Standard is the identity; each lever moves one way from Beginner to
// Championship; an unknown step reads as Standard; every result stays inside its schema bounds.
import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_COURSE,FIELD,bound,validateSettings,STARTING_COURSE} from '../src/settings-schema.js';
import crypto from 'node:crypto';
import {DIFFICULTY_STEPS,DIFFICULTY_LEVERS,DIFFICULTY_CONSTANTS,applyDifficulty,difficultyFactors,difficultyOf,playerSettings} from '../src/difficulty.js';
import {generateCourse,generateWorld} from '../src/course.js';

test('the five steps, in the owner\'s order, Standard the default', () => {
 assert.deepEqual(DIFFICULTY_STEPS, ['beginner', 'casual', 'standard', 'tough', 'championship']);
 assert.equal(DEFAULT_COURSE.difficulty, 'standard');
 assert.equal(difficultyOf({}), 'standard');
 assert.equal(difficultyOf({difficulty: 'nightmare'}), 'standard');
});

test('Standard, and an unknown step, hand the settings back untouched', () => {
 for (const base of [DEFAULT_COURSE, STARTING_COURSE, {...DEFAULT_COURSE, width: 92, bunkerCount: 8, roughBorder: true}]) {
  for (const step of ['standard', 'nightmare', undefined]) {
   const s = {...base, difficulty: step};
   assert.equal(applyDifficulty(s), s, String(step));
  }
 }
 const k = difficultyFactors('standard');
 for (const key of [...Object.keys(DIFFICULTY_LEVERS), ...Object.keys(DIFFICULTY_CONSTANTS)]) assert.equal(k[key], 1, key);
 assert.equal(k.carryStation, true);
 assert.equal(k.roughBorder, false);
});

test('each lever moves one way from Beginner to Championship', () => {
 const base = {...DEFAULT_COURSE, seed: 'STEPS'};
 const out = DIFFICULTY_STEPS.map(step => applyDifficulty({...base, difficulty: step}));
 for (const [key, l] of Object.entries(DIFFICULTY_LEVERS)) {
  const v = out.map(s => s[key]);
  for (let i = 1; i < v.length; i++) {
   if (l.easy === 'up') assert.ok(v[i] <= v[i - 1], `${key} ${v}`); else assert.ok(v[i] >= v[i - 1], `${key} ${v}`);
  }
  assert.notEqual(v[0], v[4], `${key} moves`);
 }
 for (const [key, l] of Object.entries(DIFFICULTY_CONSTANTS)) {
  const v = DIFFICULTY_STEPS.map(step => difficultyFactors(step)[key]);
  for (let i = 1; i < v.length; i++) assert.ok(l.easy === 'down' ? v[i] >= v[i - 1] : v[i] <= v[i - 1], `${key} ${v}`);
 }
 assert.deepEqual(out.map(s => s.roughBorder), [true, true, false, false, false]);
 assert.deepEqual(out.map(s => s.tuned?.carryStation ?? true), [false, false, true, true, true]);
});

test('every stepped result is inside its schema bounds and validates, a whole number where the setting is one', () => {
 const corners = [DEFAULT_COURSE, STARTING_COURSE];
 for (const key of Object.keys(DIFFICULTY_LEVERS)) {
  const f = FIELD[key];
  corners.push({...DEFAULT_COURSE, [key]: bound(f.min, DEFAULT_COURSE)}, {...DEFAULT_COURSE, [key]: bound(f.max, DEFAULT_COURSE)});
 }
 for (const base of corners) for (const step of DIFFICULTY_STEPS) {
  const s = applyDifficulty({...base, seed: 'BOUNDS', difficulty: step});
  for (const key of Object.keys(DIFFICULTY_LEVERS)) {
   const f = FIELD[key];
   assert.ok(s[key] >= bound(f.min, s) && s[key] <= bound(f.max, s), `${step} ${key} ${s[key]}`);
   if (f.kind === 'int') assert.ok(Number.isInteger(s[key]), `${step} ${key}`);
  }
  validateSettings(s);
 }
});

test('a course is stepped once, however it is entered; the range and built courses are not stepped', () => {
 const once = applyDifficulty({...DEFAULT_COURSE, difficulty: 'beginner'});
 assert.equal(applyDifficulty(once), once);
 assert.equal(applyDifficulty({...once}).width, once.width);
 const range = {...DEFAULT_COURSE, difficulty: 'championship', range: true};
 assert.equal(applyDifficulty(range), range);
 const h = generateCourse({...DEFAULT_COURSE, seed: 'ONCE', difficulty: 'beginner'}, 0);
 assert.equal(h.settings.width, once.width, 'generateCourse steps its settings once');
});

// A COURSE ON A STEP COMES BACK AS THE SAME COURSE (part 5b). A world's `settings` are the stepped
// copy, marked by `tuned`, which no store keeps (courseSettings copies schema keys only). What is
// stored is the player's own settings (playerSettings): through validateSettings, a saved course
// and a course code, the course regenerates to the same ground, still on its step, with the
// player's unscaled sliders.
const n4 = v => (typeof v === 'number' && Number.isFinite(v) ? v.toFixed(4) : String(v));
function pinOf(w) { // tests/old-path-pin.test.mjs's hash, copied (importing it would run its tests)
 const h = crypto.createHash('sha1');
 h.update(`${n4(w.halfX)},${n4(w.halfZ)},${n4(w.waterLevel)}|`);
 for (const hole of w.holes) {
  h.update(`H${hole.hole},${n4(hole.origin.x)},${n4(hole.origin.z)},${n4(hole.rotation)},${n4(hole.worldGreen.x)},${n4(hole.worldGreen.z)};`);
  for (const t of Object.values(hole.tees || {})) h.update(`t${n4(t.x)},${n4(t.z)};`);
 }
 const N = 60;
 for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = -w.halfX + (i + .5) / N * 2 * w.halfX, z = -w.halfZ + (j + .5) / N * 2 * w.halfZ;
  h.update(n4(w.height(x, z)) + w.surface(x, z) + ';');
 }
 return h.digest('hex').slice(0, 16);
}

test('a course on a step reloads as the same course from a save and a course code', async () => {
 const map = new Map();
 globalThis.localStorage = {getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k), clear: () => map.clear()};
 const {exportCourse, importCourse, saveCourse, findCourse, courseSettings} = await import('../src/course-library.js');
 const standard = pinOf(generateWorld({...DEFAULT_COURSE, seed: 'RELOAD', holes: 9, difficulty: 'standard'}));
 for (const step of ['tough', 'beginner']) {
  const asked = {...DEFAULT_COURSE, seed: 'RELOAD', holes: 9, difficulty: step};
  const w = generateWorld(asked), first = pinOf(w);
  assert.ok(w.settings.tuned, `${step}: the world's settings are the stepped copy`);
  assert.notEqual(first, standard, `${step}: the step moved the course`);
  const stored = playerSettings(w.settings);
  assert.equal(stored.tuned, undefined);
  assert.deepEqual(courseSettings(validateSettings(stored)), courseSettings(validateSettings(asked)), `${step}: the stored settings are the player's`);
  const back = importCourse(exportCourse({name: 'Reload', settings: validateSettings(stored)})).settings;
  const saved = findCourse(saveCourse({name: 'Reload', settings: stored}).id).settings;
  assert.deepEqual(saved, back, `${step}: a saved course and a code agree`);
  assert.equal(back.difficulty, step);
  for (const key of [...Object.keys(DIFFICULTY_LEVERS), 'roughBorder']) assert.equal(back[key], asked[key], `${step} ${key} is the player's own`);
  assert.equal(pinOf(generateWorld(back)), first, `${step}: the code's course is the same ground`);
 }
});
