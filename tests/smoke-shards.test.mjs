// tools/smoke-shards.mjs: how the journeys are shared out, and how a smoke
// process's last line is read. The run itself needs a browser and is not
// tested here.
import test from 'node:test';
import assert from 'node:assert/strict';
import {sharesOf, readRun} from '../tools/smoke-shards.mjs';

const NAMES = ['boot', 'menu', 'online', 'range', 'online-group', 'sound', 'studio', 'online-again', 'look'];

test('every journey lands in exactly one share, the online ones together and in order', () => {
 for (const n of [1, 2, 3, 4, 6]) {
  const shares = sharesOf(NAMES, n);
  assert.deepEqual(shares.flat().sort(), [...NAMES].sort(), `${n} shares: all of them, once`);
  assert.ok(shares.length <= n);
  if (n > 1) {
   assert.deepEqual(shares[0], ['online', 'online-group', 'online-again']);
   for (const s of shares.slice(1)) assert.ok(!s.some(x => /^online/.test(x)));
  }
 }
 assert.deepEqual(sharesOf(NAMES, 1), [NAMES], 'one share is the list as it stands');
 assert.deepEqual(sharesOf(NAMES, 3)[1], ['boot', 'range', 'studio'], 'the rest dealt in the list\'s order');
});

test('more shares than journeys, and a list with no online journey, leave no empty share', () => {
 assert.deepEqual(sharesOf(['boot', 'menu'], 6), [['boot'], ['menu']]);
 assert.deepEqual(sharesOf(['boot', 'menu', 'range'], 3), [['boot'], ['menu'], ['range']], 'no online journey: every share takes its turn');
 assert.deepEqual(sharesOf(['boot', 'online', 'menu', 'range'], 3), [['online'], ['boot', 'range'], ['menu']]);
 assert.deepEqual(sharesOf([], 3), [[]]);
});

test('a smoke run\'s last line: the count, the failed journeys, and a run that never got that far', () => {
 assert.deepEqual(readRun('boot\n   ✓ menu ready\n23 of 23 journeys passed in 612s\n'),
  {passed: 23, total: 23, failed: [], finished: true, last: '23 of 23 journeys passed in 612s'});
 const r = readRun('x\n21 of 23 journeys passed in 659s · FAILED: home-screen, bridge-bundle');
 assert.equal(r.passed, 21); assert.equal(r.total, 23);
 assert.deepEqual(r.failed, ['home-screen', 'bridge-bundle']);
 const refused = readRun('The build is older than src/main.js. Run `npm run build` first.');
 assert.equal(refused.finished, false); assert.equal(refused.passed, 0); assert.deepEqual(refused.failed, []);
});
