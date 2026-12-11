// Course difficulty (piece 6, part 5; src/difficulty.js): five steps that move the generator's own
// levers together. Standard is the identity; each lever moves one way from Beginner to
// Championship; an unknown step reads as Standard; every result stays inside its schema bounds.
import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_COURSE,FIELD,bound,validateSettings,STARTING_COURSE} from '../src/settings-schema.js';
import {DIFFICULTY_STEPS,DIFFICULTY_LEVERS,DIFFICULTY_CONSTANTS,applyDifficulty,difficultyFactors,difficultyOf} from '../src/difficulty.js';
import {generateCourse} from '../src/course.js';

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
