// HOLE INTRODUCTIONS (piece 5, part 3): the pure rule, times, card and state
// (src/hole-intro.js). The sweep's path is tests/hole-sweep.test.mjs; the
// wiring tests/hole-intro-wiring.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {INTRO, introWanted, introTimes, introCard, introCardUp, introKey, createIntro} from '../src/hole-intro.js';

// The card leaves before the green fills the picture, and is up long enough
// to be read on the shortest sweep.
test('the card is up for the first seven tenths of the sweep, three seconds at least', () => {
 for (const L of [80, 130, 300, 520, 700]) for (const par of [3, 4, 5]) {
  const {sweep} = introTimes(L, par);
  assert.ok(sweep * INTRO.cardShare >= 3, `${L} m par ${par}: the card is up ${sweep * INTRO.cardShare} s`);
  assert.equal(introCardUp(0, sweep), true);
  assert.equal(introCardUp(sweep * INTRO.cardShare - .01, sweep), true);
  assert.equal(introCardUp(sweep * INTRO.cardShare, sweep), false);
  assert.equal(introCardUp(sweep, sweep), false);
 }
});
import {holeSlab} from '../src/round-hud.js';

const base = {fresh: true, range: false, challenge: false, prefs: {holeIntro: true}, seenKey: 'r1:0', seen: new Set()};

test('a fresh hole with the switch on gets one', () => {
 assert.equal(introWanted(base), true);
 // An old camera object without the key: on.
 assert.equal(introWanted({...base, prefs: {}}), true);
});

test('never on a hole already started, the range, a challenge, or with the switch off', () => {
 assert.equal(introWanted({...base, fresh: false}), false);
 assert.equal(introWanted({...base, range: true}), false);
 assert.equal(introWanted({...base, challenge: true}), false);
 assert.equal(introWanted({...base, prefs: {holeIntro: false}}), false);
 assert.equal(introWanted(), false);
});

test('once per hole of a round in a run of the game: Menu then Continue does not replay it', () => {
 const seen = new Set([introKey('r1', 0)]);
 assert.equal(introWanted({...base, seen}), false);
 // The next hole, or the same hole of another round, still gets one.
 assert.equal(introWanted({...base, seen, seenKey: introKey('r1', 1)}), true);
 assert.equal(introWanted({...base, seen, seenKey: introKey('r2', 0)}), true);
});

test('times: 4.5 s for a short hole to 7 s for a long par 5, a par 3 no more than 5, and 8 s in all at most', () => {
 assert.equal(INTRO.settle, 1);
 assert.equal(introTimes(100, 3).sweep, INTRO.minSweep);
 assert.equal(introTimes(600, 5).sweep, INTRO.maxSweep);
 assert.ok(introTimes(200, 3).sweep <= INTRO.par3Sweep);
 let last = 0;
 for (let L = 80; L <= 700; L += 20) {
  const t = introTimes(L, 4);
  assert.ok(t.sweep >= INTRO.minSweep && t.sweep <= INTRO.maxSweep, `${L} m: ${t.sweep}`);
  assert.ok(t.sweep >= last, 'a longer hole never sweeps quicker');
  assert.ok(t.total <= INTRO.maxTotal, `${L} m: ${t.total} s in all`);
  assert.equal(t.total, t.sweep + t.settle);
  last = t.sweep;
 }
 // Nonsense in: still inside the bounds.
 for (const L of [NaN, -5, undefined]) assert.equal(introTimes(L).sweep, INTRO.minSweep);
});

test('the card says what the hole slab says: number, the course, par, yards', () => {
 const named = introCard(holeSlab({hole: 6, par: 4, yards: 412.4, course: 'Sitka Bluff'}));
 assert.deepEqual(named, {hole: 'HOLE 7', name: 'SITKA BLUFF', par: 'PAR 4', yards: '412 YDS'});
 const plain = introCard(holeSlab({hole: 0, par: 3, yards: 151}));
 assert.deepEqual(plain, {hole: 'HOLE 1', name: '', par: 'PAR 3', yards: '151 YDS'});
 // A hole has no name of its own (the owner, 17 December 2026): one handed in
 // is not shown, on the card or the slab.
 const old = holeSlab({hole: 6, par: 4, yards: 412, course: 'Sitka Bluff', title: 'Left Turn'});
 assert.ok(!JSON.stringify([old, introCard(old)]).toUpperCase().includes('LEFT TURN'));
 // Nothing else: not the pin.
 const withPin = introCard(holeSlab({hole: 2, par: 5, yards: 530, course: 'Sitka Bluff', pin: 'back'}));
 assert.ok(!JSON.stringify(withPin).includes('PIN'));
 assert.deepEqual(introCard(), {hole: '', name: '', par: '', yards: ''});
});

test('the state: idle -> waiting -> playing -> ending -> idle; skip legal anywhere and idempotent', () => {
 const s = createIntro();
 assert.equal(s.state, 'idle');
 assert.equal(s.busy(), false);
 assert.equal(s.skip('key'), false, 'nothing to skip');
 assert.equal(s.begin(), false);
 assert.equal(s.settle(), false);
 s.request('r1:0', 5, 1000);
 assert.equal(s.state, 'waiting');
 assert.ok(s.busy());
 assert.equal(s.skippable(), false, 'the forecast card answers its own taps while it waits');
 assert.equal(s.settle(), false, 'cannot settle before it plays');
 assert.ok(s.begin());
 assert.equal(s.state, 'playing');
 assert.ok(s.skippable());
 assert.equal(s.begin(), false);
 assert.ok(s.settle());
 assert.equal(s.state, 'ending');
 assert.ok(s.skippable());
 assert.ok(s.skip('done'));
 assert.equal(s.state, 'idle');
 assert.equal(s.reason, 'done');
 assert.equal(s.skip('again'), false);
 assert.equal(s.reason, 'done', 'a second skip changes nothing');
 // Skipped while waiting, or while playing.
 s.request('r1:1', 5, 0); assert.ok(s.skip('shot')); assert.equal(s.state, 'idle');
 s.request('r1:2', 5, 0); s.begin(); assert.ok(s.skip('key')); assert.equal(s.state, 'idle');
});

test('a wait has a wall-clock cap, so a computer golfer is never held for ever', () => {
 const s = createIntro();
 s.request('r1:0', 5, 0);
 assert.equal(s.waitedTooLong(INTRO.maxWait * 1000 - 1), false);
 assert.equal(s.waitedTooLong(INTRO.maxWait * 1000 + 1), true);
 s.begin();
 assert.equal(s.waitedTooLong(1e12), false, 'only a wait is capped');
});
