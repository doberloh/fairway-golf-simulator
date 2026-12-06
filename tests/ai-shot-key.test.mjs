// A COMPUTER GOLFER'S SHOT KEY (ai/play.js shotKey, 4 December 2026). The key
// names the round, the hole, the seat and the stroke, and the golfer's random
// numbers come from it, so a mulligan or a reload replays the same shot. In a
// scramble game.js counts the team's strokes (`scrambleShots`), never the
// seat's (`strokes`), so the key read a count that stayed at 0 all hole and
// every scramble shot a computer golfer played on one hole drew the same
// numbers. The key now reads the team's count in a scramble, and is the same
// string as before, character for character, in every other format.
import test from 'node:test';
import assert from 'node:assert/strict';
import {shotKey, playHole} from '../src/ai/play.js';
import {computerGolfer} from '../src/ai/golfer.js';
import {Round, FORMATS} from '../src/game.js';
import {STARTING_COURSE} from '../src/settings-schema.js';
import {world} from './worlds.mjs';

// The key exactly as it was before this fix: the reference every format but
// the scramble must still match.
const oldKey = (round, seat, roundKey = '') => `${roundKey || round.seed || 'r'}|h${round.hole}|p${seat}|s${round.strokes?.[seat] ?? 0}`;

const PIN = {x: 0, z: 300};
const cpu = (name, team, handicap = 10) => ({name, team, input: 'cpu', cpu: {handicap}});
const reload = r => Round.restore(JSON.parse(JSON.stringify(r.toJSON())));

// One scramble hole driven through Round as main.js drives a computer seat:
// ask for the key of the seat up, then play its shot. Never holed, never on
// the green, so the hole runs for `actions` turns.
function scrambleKeys(r, actions, roundKey = 'U') {
 const keys = new Map();
 let step = 0;
 for (let n = 0; n < actions; n++) {
  if (r.scrambleSelection) { r.chooseScramble(0, PIN); continue; }
  const seat = r.active;
  if (!keys.has(seat)) keys.set(seat, []);
  keys.get(seat).push(shotKey(r, seat, roundKey));
  step++;
  r.takeShot({end: {x: (step % 3) - 1, z: Math.min(260, 40 * step)}, onGreen: false}, PIN);
 }
 return keys;
}

test('a computer golfer\'s successive scramble shots on one hole ask for different keys', () => {
 const r = new Round({mode: 'scramble', players: [cpu('A1', 'A'), cpu('A2', 'A'), cpu('B1', 'B'), cpu('B2', 'B')], holes: 9, putting: {mode: 'holeout'}, seed: 'SCR'});
 const keys = scrambleKeys(r, 18);
 for (const [seat, list] of keys) {
  assert.ok(list.length >= 2, `seat ${seat} played at least two shots on the hole`);
  assert.equal(new Set(list).size, list.length, `seat ${seat} asked for the same key twice on one hole: ${list.join(', ')}`);
 }
});

test('a scramble played by computer golfers on a real course draws new numbers for every shot', () => {
 const settings = {...STARTING_COURSE, holes: 9, seed: 'AI-TEST'}, w = world(settings);
 const players = ['A', 'A', 'B', 'B'].map((team, i) => cpu(`C${i}`, team, 5 + 7 * i));
 const asked = [];
 const golfers = players.map((p, i) => {
  const g = computerGolfer({handicap: p.cpu.handicap, seed: `scramble${i}`, settings});
  const shot = g.shot.bind(g);
  g.shot = args => { asked.push({hole: r.hole, seat: i, key: args.key}); return shot(args); };
  return g;
 });
 const r = new Round({players, mode: 'scramble', holes: 9, putting: {mode: 'holeout'}, tee: 'white', seed: 'scramble'});
 for (let h = 0; h < 3; h++) {
  assert.ok(playHole(r, w.holes[h], golfers, {roundKey: 'scramble'}).complete, `hole ${h + 1} unfinished`);
  r.nextHole();
 }
 const seen = new Set();
 for (const a of asked) {
  assert.ok(!seen.has(a.key), `hole ${a.hole + 1}, seat ${a.seat} asked again for ${a.key}`);
  seen.add(a.key);
 }
 assert.ok(asked.some(a => /\|s[1-9]/.test(a.key)), 'later team strokes are numbered past the first');
});

// Every format but the scramble, as the formats are listed in game.js: a hole
// with a water ball and its drop, a second hole, and a reload mid-hole. The
// key is the old string at every turn, for every seat, with and without a
// round key.
test('outside a scramble the key is the same string as before, in every format', () => {
 const groups = {stroke: ['A', 'A', 'A'], match: ['A', 'B'], skins: ['A', 'A', 'A'], stableford: ['A', 'B', 'A', 'B']};
 const others = FORMATS.filter(f => f !== 'scramble');
 assert.deepEqual(others.slice().sort(), Object.keys(groups).sort(), 'every format but the scramble is checked here');
 let checked = 0;
 for (const mode of others) for (const playOrder of ['holeOut', 'farthest']) for (const seed of ['', 'SEED-1']) {
  let r = new Round({players: groups[mode].map((t, i) => cpu(`P${i}`, t, 4 * i)), mode, holes: 9, putting: {mode: 'holeout'}, seed, playOrder});
  const same = () => {
   for (let seat = 0; seat < r.players.length; seat++) for (const roundKey of ['', 'uid-7f3a']) {
    assert.equal(shotKey(r, seat, roundKey), oldKey(r, seat, roundKey), `${mode}/${playOrder}/${seed || 'no seed'}: seat ${seat}`);
    checked++;
   }
  };
  for (let hole = 0; hole < 2; hole++) {
   same();
   r.takeShot({hazard: 'Water', end: {x: 0, z: 150}, cross: {x: 0, z: 140}}, PIN); same();
   r.takeRelief({spot: {x: 0, z: 130}, penalty: 1}, PIN); same();
   for (let n = 0; n < 6 && !r.holeComplete; n++) { r.takeShot({end: {x: n, z: 160 + 20 * n}, onGreen: false}, PIN); same(); if (n === 2) { r = reload(r); same(); } }
   r.nextHole();
  }
 }
 assert.ok(checked > 300, `${checked} keys compared`);
});

test('a scramble\'s first stroke on a hole keeps its old key; later strokes move with the team', () => {
 const r = new Round({mode: 'scramble', players: [cpu('A1', 'A'), cpu('A2', 'A')], holes: 9, putting: {mode: 'holeout'}, seed: 'S'});
 assert.equal(shotKey(r, 0, 'U'), oldKey(r, 0, 'U'));
 assert.equal(shotKey(r, 0, 'U'), 'U|h0|p0|s0');
 r.takeShot({end: {x: 0, z: 200}, onGreen: false}, PIN);
 assert.equal(shotKey(r, 1, 'U'), 'U|h0|p1|s0', 'the teammate plays the same team stroke');
 r.takeShot({end: {x: 1, z: 190}, onGreen: false}, PIN);
 r.chooseScramble(0, PIN);
 assert.equal(r.stroke, 2);
 assert.equal(shotKey(r, r.active, 'U'), `U|h0|p${r.active}|s1`, 'the second team stroke');
 assert.notEqual(shotKey(r, r.active, 'U'), oldKey(r, r.active, 'U'));
});

test('two computer teammates hitting the same team stroke get different keys', () => {
 const r = new Round({mode: 'scramble', players: [cpu('A1', 'A'), cpu('A2', 'A'), cpu('B1', 'B'), cpu('B2', 'B')], holes: 9, putting: {mode: 'holeout'}, seed: 'T'});
 for (let stroke = 0; stroke < 3; stroke++) {
  const team = r.team, count = r.scrambleShots[team];
  const first = shotKey(r, r.active, 'U');
  r.takeShot({end: {x: -1, z: 60 + 50 * stroke}, onGreen: false}, PIN);
  assert.equal(r.team, team, 'the teammate is up');
  assert.equal(r.scrambleShots[team], count, 'the same team stroke');
  const second = shotKey(r, r.active, 'U');
  assert.notEqual(first, second, `team stroke ${stroke + 1}: both teammates asked for ${first}`);
  r.takeShot({end: {x: 1, z: 55 + 50 * stroke}, onGreen: false}, PIN);
  r.chooseScramble(0, PIN);
 }
});

test('a mulligan or a reload in a scramble asks for the same key again', () => {
 const r = new Round({mode: 'scramble', players: [cpu('A1', 'A'), cpu('A2', 'A'), cpu('B1', 'B')], holes: 9, putting: {mode: 'holeout'}, seed: 'M'});
 scrambleKeys(r, 7);
 assert.ok(r.scrambleShots.A + r.scrambleShots.B > 0, 'the hole is under way');
 for (let n = 0; n < 4; n++) {
  if (r.scrambleSelection) r.chooseScramble(0, PIN);
  const seat = r.active, key = shotKey(r, seat, 'U');
  // A reload mid-hole, as a saved round resumed.
  const back = reload(r);
  assert.equal(back.active, seat);
  assert.equal(shotKey(back, seat, 'U'), key, 'a reloaded round asks for the same key');
  r.takeShot({end: {x: 2, z: 200 + 10 * n}, onGreen: false}, PIN);
  assert.ok(r.mulligan(), 'the shot is taken back');
  assert.equal(r.active, seat);
  assert.equal(shotKey(r, seat, 'U'), key, 'the mulligan asks for the same key');
  r.takeShot({end: {x: 2, z: 200 + 10 * n}, onGreen: false}, PIN);
 }
 // Taking back the shot that closed a team stroke restores the team's count.
 while (!r.scrambleSelection) r.takeShot({end: {x: 0, z: 250}, onGreen: false}, PIN);
 r.chooseScramble(0, PIN);
 const seat = r.active, key = shotKey(r, seat, 'U');
 r.takeShot({end: {x: 0, z: 255}, onGreen: false}, PIN);
 while (!r.scrambleSelection) r.takeShot({end: {x: 0, z: 256}, onGreen: false}, PIN);
 r.chooseScramble(0, PIN);
 assert.notEqual(shotKey(r, r.active, 'U'), key, 'the next team stroke has its own key');
});

test('the key\'s old form still reads a plain record', () => {
 assert.equal(shotKey({seed: 'X', hole: 2, strokes: [3]}, 0), 'X|h2|p0|s3');
 assert.equal(shotKey({hole: 0}, 1), 'r|h0|p1|s0');
});
