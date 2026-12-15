import test from 'node:test';
import assert from 'node:assert/strict';
import {ratingKey, storedRating, storeRating, RATINGS_KEY} from '../src/tour-store.js';
import {GENERATOR_VERSION, BUILT_STAMP, BUILT_VERSION} from '../src/settings-schema.js';

// A store in memory standing in for the browser's.
const memory = () => { const d = new Map(); return {getItem: k => d.get(k) ?? null, setItem: (k, v) => d.set(k, String(v)), removeItem: k => d.delete(k)}; };

test('a rating is kept by the course stamp: one made by an older generator is not read back', () => {
 const before = globalThis.localStorage;
 globalThis.localStorage = memory();
 try {
  const settings = {seed: 'RATED', biome: 'parkland', holes: 18, courseYards: 6600};
  const key = ratingKey(settings, 'white');
  assert.equal(JSON.parse(key).at(-1), GENERATOR_VERSION, 'a generated course is keyed by the generator version');
  // The key as it was before the stamp joined it, and as an older generator's.
  const unstamped = JSON.stringify(['', 'RATED', 'parkland', 18, 6600, 'white']);
  const older = JSON.stringify(['', 'RATED', 'parkland', 18, 6600, 'white', GENERATOR_VERSION - 1]);
  storeRating(unstamped, {scores: [1]});
  storeRating(older, {scores: [2]});
  assert.equal(storedRating(key), null, 'an old rating is not reused for ground that has moved');
  storeRating(key, {scores: [3]});
  assert.deepEqual(storedRating(key), {scores: [3]});
  // The old ones are left behind, untouched, until the cap pushes them out.
  const kept = JSON.parse(globalThis.localStorage.getItem(RATINGS_KEY));
  assert.deepEqual(Object.keys(kept), [unstamped, older, key]);
  // A built course is keyed by its own stamp, never the generator's.
  assert.equal(JSON.parse(ratingKey({built: 'My Course', holes: 9}, 'blue')).at(-1), BUILT_STAMP + BUILT_VERSION);
  // Same course, same tee: same key; another tee: another key.
  assert.equal(ratingKey({...settings}, 'white'), key);
  assert.notEqual(ratingKey(settings, 'blue'), key);
 } finally {
  if (before === undefined) delete globalThis.localStorage; else globalThis.localStorage = before;
 }
});
