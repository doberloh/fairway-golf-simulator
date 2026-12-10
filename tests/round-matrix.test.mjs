import test from 'node:test';
import assert from 'node:assert/strict';
import {Round, FORMATS} from '../src/game.js';
import {PLAY_ORDERS} from '../src/play-order.js';
import {awardedPutts, PUTTING_MODES} from '../src/putting.js';
import {skins, decidedHoles, skinsWinner} from '../src/skins.js';
import {goalStatus} from '../src/round-goals.js';
import {recordWeekly} from '../src/weekly.js';
import {compareCards, compareText} from '../src/rival.js';
import {teesOf, parOf, SHORT_PAR} from '../src/short-tees.js';
import {relativeToPar} from '../src/scoring.js';
import {pointsTotal} from '../src/stableford.js';

// EVERY FORMAT, EVERY GROUP. The other round suites each pin one behaviour with
// a hand-written card; this one plays whole rounds of every format with every
// group size and every way of splitting a group into teams, and checks the
// round against a scorer of its own after every shot.
//
// The shots are made up from a seeded random number, so the same seed always
// plays the same round, and a failure names the format, the group and the seed
// that broke it. Along the way a round is saved and restored, a mulligan is
// taken and checked to put everything back, balls go in water and out of
// bounds, a ball is dropped, putts are awarded under every putting mode, and
// golfers join and leave between holes.
//
// The scorer below is written from the rules, not from game.js: it counts
// strokes, penalties and putts for each golfer (or each team, in a scramble),
// and decides honours, match holes and skins itself. The one thing it borrows
// is `awardedPutts` -- how many putts a ball that far away is given -- which
// play.test.mjs checks on its own; this suite checks that the round adds them
// up. Nothing here draws or loads a course: it is the rules only, and what
// main.js does with them is the smoke test's job (docs/TESTING.md).

const PIN = {x: 0, z: 320};
const TEES = {blue: {x: 0, z: 0}, white: {x: 0, z: 15}, red: {x: 0, z: 35}};
// THE PAR 3 TEES (short-tees.js; piece 6, part 3, step 5): the stand-in hole a round reads its
// tees and par through, as main.js and the computer golfers do (`teesOf`, `parOf`). With the
// switch off it hands back TEES itself and the hole's own par, so every round below plays as it
// always did; with it on, every golfer stands on the par 3 place and the hole is a par 3.
const SHORT = {x: 1.5, z: 215, yards: 115, rule: 'line'};
const HOLE = {par: 4, tees: TEES, shortTee: SHORT};
const NAMES = ['Alex', 'Bo', 'Cy', 'Di', 'Ed', 'Flo', 'Gus', 'Hal'];
const cent = v => Math.round(v * 100) / 100;
const far = p => Math.hypot(p.x - PIN.x, p.z - PIN.z);

function random(seed) {
 let a = seed >>> 0;
 return () => {
  a = (a + 0x6D2B79F5) >>> 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
 };
}

// Every way to put n golfers on teams A and B.
function splits(n) {
 const out = [];
 for (let m = 0; m < 2 ** n; m++) out.push([...Array(n)].map((_, i) => (m >> i) & 1 ? 'B' : 'A'));
 return out;
}

// HOW THE SCORER PLAYS EACH FORMAT: whether teams change anything, and the
// fewest golfers it is for. A format game.js offers (`FORMATS`) that is not
// here fails the first test below, so a new format cannot be added without
// being played here: teach the scorer its rules -- whose turn it is, how a hole
// is scored and won, how the round is won, which groups it refuses -- then add
// it to this table and to `allowed`.
const PLAYED = {
 stroke: {teams: false, fewest: 1},
 match: {teams: true, fewest: 2},
 scramble: {teams: true, fewest: 1},
 skins: {teams: false, fewest: 2},
 // Stableford (the fairway-tour goal, 17 November 2026): turns as stroke
 // play; the points are checked against the course's pars on the generated
 // course below.
 stableford: {teams: false, fewest: 1},
};
const PLAYED_FORMATS = Object.keys(PLAYED);

// Whether a group may play a format, by the rules of the round panel.
function allowed(mode, teams, endless) {
 if (teams.length < 1 || teams.length > 4) return false;
 if (mode === 'match' && new Set(teams).size !== 2) return false;
 if (mode === 'skins' && teams.length < 2) return false;
 if (mode === 'match' && endless) return false;
 return true;
}

// A made-up shot from where the ball lies. Long shots come up short of the
// pin, now and then into water or out of bounds; short ones are holed or left
// close. `puttStroke` marks a stroke played on the green.
function shotFrom(at, rand) {
 const d = far(at);
 const onGreenNow = d < 20;
 const result = {puttStroke: onGreenNow};
 if (d > 30 && rand() < .09) {
  result.hazard = rand() < .5 ? 'Water' : 'Out of bounds';
  result.cross = {x: at.x + 8, z: (at.z + PIN.z) / 2};
  return result;
 }
 if (d < 12 && rand() < .45) return {...result, end: {...PIN}, holed: true, onGreen: true};
 const left = d < 12 ? rand() * 3 : d * (.05 + rand() * .45);
 const angle = (rand() - .5) * 1.2;
 result.end = {x: PIN.x + Math.sin(angle) * left, z: PIN.z - Math.cos(angle) * left};
 result.onGreen = left < 25;
 return result;
}

// THE SCORER. Golfers are objects, so they keep their own card when the group
// changes and their seat number moves.
function scorer(round) {
 const golfers = round.players.map(p => ({name: p.name, team: p.team, card: [], putts: []}));
 return {golfers, order: golfers.slice(), match: {A: 0, B: 0}, teamCards: {A: [], B: []}, mode: round.mode, playOrder: round.playOrder};
}

// WHO SHOULD BE UP, played farthest-out (match play always; the others when
// the group chose the Rules of Golf order): anyone yet to strike on this hole,
// in honour order; then the ball farthest from the hole, a tie to the honour.
// In a scramble the team is up, not a golfer. Worked out here, not borrowed.
function expectedUp(r, ref) {
 const away = i => far(r.positions[i]);
 if (ref.mode === 'scramble') {
  const teams = [...new Set(ref.order.map(g => g.team))].filter(t => !ref.teams[t].done);
  const first = t => ref.golfers.findIndex(g => g.team === t);
  const fresh = teams.find(t => ref.teams[t].strokes === 0);
  if (fresh) return {team: fresh};
  let best = null, d = -Infinity;
  for (const t of teams) if (away(first(t)) > d + 1e-9) { d = away(first(t)); best = t; }
  return {team: best};
 }
 const left = ref.order.filter(g => !g.done);
 const fresh = left.find(g => g.strokes === 0);
 if (fresh) return {golfer: fresh};
 let best = null, d = -Infinity;
 for (const g of left) { const x = away(seatOf(ref, g)); if (x > d + 1e-9) { d = x; best = g; } }
 return {golfer: best};
}
const farthestFirst = ref => ref.mode === 'match' || ref.playOrder === 'farthest';

function beginHole(ref, hole) {
 // Honours: lowest score on the last hole first, ties keeping their order, a
 // golfer with no score there at the back.
 if (hole > 0) {
  const s = g => g.card[hole - 1];
  // Match play: the side that won the hole tees off first, and keeps the
  // honour on a halved hole (Rule 6.4a). Who had it is the side first on
  // the last tee, before the scores reorder anyone.
  const held = ref.order[0]?.team;
  ref.order = ref.order.slice().sort((a, b) => {
   const fa = Number.isFinite(s(a)), fb = Number.isFinite(s(b));
   if (fa && fb) return s(a) - s(b);
   return fa === fb ? 0 : fa ? -1 : 1;
  });
  if (ref.mode === 'match') {
   const a = ref.teamCards.A[hole - 1], b = ref.teamCards.B[hole - 1];
   const lead = Number.isFinite(a) && Number.isFinite(b) && a !== b ? (a < b ? 'A' : 'B') : held;
   ref.order.sort((x, y) => (x.team === lead ? 0 : 1) - (y.team === lead ? 0 : 1));
  }
 }
 for (const g of ref.golfers) Object.assign(g, {strokes: 0, holePutts: 0, done: false});
 ref.teams = {A: {strokes: 0, putts: 0, candidates: [], done: false}, B: {strokes: 0, putts: 0, candidates: [], done: false}};
}

const seatOf = (ref, g) => ref.golfers.indexOf(g);

function finishGolfer(ref, g, hole) {
 g.done = true;
 g.card[hole] = cent(g.strokes);
 g.putts[hole] = cent(g.holePutts);
}

function finishTeam(ref, team, hole) {
 const t = ref.teams[team];
 t.done = true;
 for (const g of ref.golfers.filter(x => x.team === team)) {
  g.done = true;
  g.card[hole] = cent(t.strokes);
  g.putts[hole] = cent(t.putts);
 }
 ref.teamCards[team][hole] = cent(t.strokes);
}

// What the round should look like between shots.
function checkTurn(r, ref, why, dropped) {
 const g = ref.golfers[r.active];
 assert.ok(g, `${why}: the golfer up is a real golfer`);
 assert.equal(r.done[r.active], false, `${why}: the golfer up has not holed out`);
 assert.equal(g.done, false, `${why}: the scorer agrees they have not holed out`);
 // A sim drop leaves the golfer who dropped up to play it, nearest or not.
 // In a scramble the team is checked as its turn starts (no ball yet on its
 // list); its teammates then play in seat order.
 if (farthestFirst(ref) && !dropped && !(r.mode === 'scramble' && r.candidates.length)) {
  const up = expectedUp(r, ref);
  if (up.team) assert.equal(g.team, up.team, `${why}: team ${up.team} is up (honours on the tee, then the ball farthest out)`);
  else assert.equal(g, up.golfer, `${why}: ${up.golfer?.name} is up (honours on the tee, then the ball farthest out)`);
 }
 if (r.mode === 'scramble') {
  assert.ok(!r.candidates.some(c => c.player === r.active), `${why}: a teammate plays once per team shot`);
  assert.equal(r.candidates.length, ref.teams[g.team].candidates.length, `${why}: every team shot is on the list`);
 }
 r.players.forEach((p, i) => {
  assert.equal(p.name, ref.golfers[i].name, `${why}: seat ${i} is still ${ref.golfers[i].name}`);
  if (r.mode !== 'scramble') assert.equal(r.strokes[i], cent(ref.golfers[i].strokes), `${why}: ${p.name}'s strokes on this hole`);
 });
 if (r.mode === 'scramble') for (const t of ['A', 'B']) assert.equal(r.scrambleShots[t], cent(ref.teams[t].strokes), `${why}: team ${t}'s strokes`);
}

// A hole nobody scored is a gap in memory and null in a save; either is "not played".
const asSaved = v => JSON.parse(JSON.stringify(v));
const stripped = round => {const {history, ...rest} = JSON.parse(JSON.stringify(round)); return rest;};

function saveAndRestore(r, why) {
 const copy = Round.restore(JSON.parse(JSON.stringify(r)));
 assert.deepEqual(stripped(copy), stripped(r), `${why}: a save comes back exactly as it was`);
 assert.equal(copy.history.length, r.history.length, `${why}: with its mulligans`);
 return copy;
}

function playHole(r, ref, rand, cfg, why) {
 const hole = r.hole;
 r.placeTee(teesOf(HOLE, r));
 // With the par 3 tees on, every golfer starts the hole on the par 3 place, whatever set they
 // carry, and the round's own tee stays one of the six sets.
 if (r.shortTees) r.positions.forEach((p, i) => assert.deepEqual(p, {x: SHORT.x, z: SHORT.z}, `${why}: golfer ${i + 1} on the par 3 tee, hole ${hole + 1}`));
 else r.positions.forEach((p, i) => assert.ok(Object.values(TEES).some(t => t.x === p.x && t.z === p.z), `${why}: golfer ${i + 1} on a tee, hole ${hole + 1}`));
 beginHole(ref, hole);
 assert.deepEqual(r.order.map(id => ref.golfers[id]), ref.order, `${why}: honours decide the order`);
 assert.equal(ref.golfers[r.active], ref.order[0], `${why}: the first in the order tees off`);
 let guard = 0, dropped = false;
 while (!r.holeComplete) {
  assert.ok(++guard < 500, `${why}: the hole ends`);
  if (rand() < .04) r = saveAndRestore(r, `${why}, mid-hole`);
  if (r.scrambleSelection) {
   const g = ref.golfers[r.active], t = ref.teams[g.team];
   assert.equal(r.candidates.length, t.candidates.length, `${why}: every teammate's ball is offered`);
   const k = Math.floor(rand() * t.candidates.length), c = t.candidates[k];
   r.chooseScramble(k, PIN);
   t.strokes += 1 + c.penalty + c.putts;
   t.putts += (c.puttStroke ? 1 : 0) + c.putts;
   t.candidates = [];
   if (c.putts > 0) finishTeam(ref, g.team, hole);
   continue;
  }
  checkTurn(r, ref, `${why}, hole ${hole + 1} shot ${guard}`, dropped);
  if (rand() < .03 && !(r.mode === 'scramble' && r.candidates.length)) {
   const to = shotFrom(r.position, rand).end;
   if (to) { r.simDrop(to); dropped = true; continue; }
  }
  const i = r.active, g = ref.golfers[i], team = g.team, shot = shotFrom(r.position, rand);
  if (rand() < .05) {
   const before = stripped(r);
   r.takeShot(shot, PIN);
   assert.ok(r.canMulligan(), `${why}: a shot on this hole can be taken back`);
   assert.ok(r.mulligan(), `${why}: the mulligan is taken`);
   assert.deepEqual(stripped(r), before, `${why}: a mulligan puts everything back`);
   continue;
  }
  const res = r.takeShot(shot, PIN);
  dropped = false;
  assert.equal(res.player, i, `${why}: the shot is the golfer's who was up`);
  if (shot.hazard) {
   assert.ok(r.relief, `${why}: a ball in trouble waits for relief`);
   if (rand() < .3) r = saveAndRestore(r, `${why}, waiting for relief`);
   const twoStroke = shot.hazard === 'Out of bounds' && cfg.outOfBounds === 'e5' && rand() < .5;
   const penalty = twoStroke ? 2 : 1;
   const spot = twoStroke ? {x: shot.cross.x - 3, z: shot.cross.z} : {...r.relief.from};
   r.takeRelief({spot, penalty}, PIN);
   if (r.mode === 'scramble') ref.teams[team].candidates.push({penalty, putts: 0, puttStroke: shot.puttStroke});
   else { g.strokes += 1 + penalty; g.holePutts += shot.puttStroke ? 1 : 0; }
   continue;
  }
  const putts = shot.holed ? 0 : awardedPutts(far(shot.end), shot.onGreen === true, r.putting);
  if (r.mode === 'scramble') {
   const t = ref.teams[team];
   if (shot.holed) { t.strokes += 1; t.putts += shot.puttStroke ? 1 : 0; finishTeam(ref, team, hole); }
   else t.candidates.push({penalty: 0, putts, puttStroke: shot.puttStroke});
  } else {
   g.strokes += 1 + putts;
   g.holePutts += (shot.puttStroke ? 1 : 0) + putts;
   if (shot.holed || putts > 0) finishGolfer(ref, g, hole);
   else if (!farthestFirst(ref)) assert.equal(r.active, i, `${why}: hole-out order keeps the golfer up until they hole out`);
  }
 }
 // The hole is over: every card as the scorer has it.
 ref.golfers.forEach((x, i) => {
  assert.ok(x.done, `${why}: ${x.name} finished hole ${hole + 1}`);
  assert.equal(r.cards[i][hole], x.card[hole], `${why}: ${x.name}'s score on hole ${hole + 1}`);
  assert.equal(r.puttCards[i][hole], x.putts[hole], `${why}: ${x.name}'s putts on hole ${hole + 1}`);
 });
 if (r.mode === 'match') {
  const best = t => Math.min(...ref.golfers.filter(x => x.team === t).map(x => x.card[hole]));
  const a = best('A'), b = best('B');
  ref.teamCards.A[hole] = a; ref.teamCards.B[hole] = b;
  if (a < b) ref.match.A++;
  if (b < a) ref.match.B++;
  assert.deepEqual(r.match, ref.match, `${why}: the match after hole ${hole + 1}`);
 }
 if (r.mode === 'match' || r.mode === 'scramble') for (const t of ['A', 'B']) {
  if (ref.golfers.some(x => x.team === t)) assert.equal(r.teamCards[t][hole], ref.teamCards[t][hole], `${why}: team ${t} on hole ${hole + 1}`);
 }
 const lead = Math.abs(ref.match.A - ref.match.B), left = r.holes - hole - 1;
 const over = !r.endless && (hole + 1 >= r.holes || (r.mode === 'match' && lead > left));
 assert.equal(r.finished, over, `${why}: the round ${over ? 'ends' : 'goes on'} after hole ${hole + 1}`);
 return r;
}

// Between holes, now and then, somebody leaves or somebody joins.
function changeGroup(r, ref, rand, why) {
 const kept = ref.golfers.map((g, seat) => ({g, seat}));
 let next;
 if (rand() < .5 && kept.length > 1) {
  const out = Math.floor(rand() * kept.length);
  next = kept.filter((_, k) => k !== out);
 } else if (kept.length < 4) {
  const name = NAMES.find(n => !ref.golfers.some(g => g.name === n));
  const g = {name, team: rand() < .5 ? 'A' : 'B', card: [], putts: []};
  next = [...kept, {g, seat: -1}];
 } else return;
 const teams = next.map(x => x.g.team);
 if (!allowed(r.mode, teams, r.endless)) {
  assert.throws(() => r.setPlayers(next.map(x => ({name: x.g.name, team: x.g.team, seat: x.seat})), teesOf(HOLE, r)), `${why}: a group the format cannot take is refused`);
  return;
 }
 r.setPlayers(next.map(x => ({name: x.g.name, team: x.g.team, ...(x.seat >= 0 ? {seat: x.seat} : {})})), teesOf(HOLE, r));
 // A golfer who joins a par 3 tee round starts on the par 3 place.
 if (r.shortTees) next.forEach((x, i) => { if (x.seat < 0) assert.deepEqual(r.positions[i], {x: SHORT.x, z: SHORT.z}, `${why}: ${x.g.name} joins on the par 3 tee`); });
 const left = ref.golfers.filter(g => !next.some(x => x.g === g));
 ref.golfers = next.map(x => x.g);
 ref.order = [...ref.order.filter(g => !left.includes(g)), ...ref.golfers.filter(g => !ref.order.includes(g))];
 ref.golfers.forEach((g, i) => assert.deepEqual(asSaved(r.cards[i]), asSaved(g.card), `${why}: ${g.name} keeps their own card through the change`));
}

// The skins every golfer has won, decided here from the cards.
function expectedSkins(golfers, decided) {
 const won = golfers.map(() => 0);
 let carry = 0;
 for (let h = 0; h < decided; h++) {
  const scores = golfers.map(g => g.card[h]).map(s => Number.isFinite(s) ? s : Infinity);
  const low = Math.min(...scores), at = scores.flatMap((s, i) => s === low ? [i] : []);
  if (at.length === 1 && low < Infinity) { won[at[0]] += carry + 1; carry = 0; }
  else carry += 1;
 }
 return won;
}

function playRound(cfg, seed) {
 const rand = random(seed);
 // `cfg.cpu`: which seats are computer golfers (the fairway-tour goal). A
 // computer seat is the same golfer to the rules; nothing may score it
 // differently.
 const players = cfg.teams.map((team, i) => cfg.cpu?.[i] ? {name: NAMES[i], team, input: 'cpu', cpu: {handicap: 4 + 6 * i, id: `g00${i + 1}`}} : {name: NAMES[i], team});
 let r = new Round({players, mode: cfg.mode, holes: cfg.holes, gimme: 0, putting: {mode: cfg.putting}, endless: cfg.endless, outOfBounds: cfg.outOfBounds, playOrder: cfg.playOrder || 'holeOut', goal: cfg.goal || '', weekly: cfg.weekly || '', rival: cfg.rival || '', shortTees: !!cfg.shortTees});
 assert.equal(r.shortTees, !!cfg.shortTees && !cfg.weekly && !cfg.goal, 'the par 3 tees as the round was set up (never on a course of the week or with a goal)');
 const ref = scorer(r);
 const why = `${cfg.mode}${cfg.endless ? ' (endless)' : ''}, ${cfg.teams.join('')}, ${cfg.holes} holes, ${cfg.putting} putting, ${cfg.playOrder || 'holeOut'} order, seed ${seed}`;
 const holes = cfg.endless ? cfg.holes + 2 : cfg.holes;
 for (let h = 0; h < holes; h++) {
  // A round with a goal (round-goals.js) is told its par, as main.js does.
  if (cfg.goal) r.pars[r.hole] = 4;
  // On a real course (the generated-course test below): its own par.
  if (cfg.pars) r.pars[r.hole] = cfg.pars[r.hole % cfg.pars.length];
  // The par 3 tees: the hole's par read through `parOf`, as main.js records it.
  if (cfg.shortTees) r.pars[r.hole] = parOf(cfg.pars ? {...HOLE, par: cfg.pars[r.hole % cfg.pars.length]} : HOLE, r);
  r = playHole(r, ref, rand, cfg, why);
  if (cfg.goal) checkGoal(r, why, h);
  cfg.onHole?.(r, h, why);
  if (r.mode === 'skins') {
   const got = skins(r.cards, decidedHoles(r)).won;
   assert.deepEqual(got, expectedSkins(ref.golfers, decidedHoles(r)), `${why}: skins after hole ${h + 1}`);
  }
  if (rand() < .1) r = saveAndRestore(r, `${why}, between holes`);
  if (r.finished) break;
  if (cfg.changes && rand() < .2) changeGroup(r, ref, rand, `${why}, before hole ${h + 2}`);
  assert.ok(r.nextHole(), `${why}: on to hole ${h + 2}`);
 }
 if (cfg.endless) {
  assert.equal(r.finished, false, `${why}: an endless run never finishes`);
  assert.ok(r.hole >= cfg.holes, `${why}: it goes past its nominal last hole`);
 } else {
  assert.ok(r.finished, `${why}: the round finishes`);
  assert.equal(r.nextHole(), false, `${why}: there is no hole after the last`);
  assert.throws(() => r.takeShot({end: {...PIN}, holed: true}, PIN), `${why}: nothing is hit after the round ends`);
  if (r.mode === 'skins') {
   const won = expectedSkins(ref.golfers, decidedHoles(r));
   assert.equal(skinsWinner(skins(r.cards, decidedHoles(r)).won), skinsWinner(won), `${why}: who won the skins`);
  }
 }
 return r;
}

function configs({holes = 3, changes = false} = {}) {
 const out = [];
 for (const mode of PLAYED_FORMATS)
  for (let n = 1; n <= 4; n++)
   // Teams only mean something in match play and scramble; the other formats
   // are played with everyone on A and with the group split, once each.
   for (const teams of PLAYED[mode].teams ? splits(n) : [Array(n).fill('A'), [...Array(n)].map((_, i) => i % 2 ? 'B' : 'A')].filter((t, k) => k === 0 || n > 1))
    for (const endless of [false, true])
     if (allowed(mode, teams, endless))
      for (const putting of PUTTING_MODES)
       // Both orders of play (play-order.js), alternating in pairs so they
       // do not follow the out-of-bounds rule's alternation.
       out.push({mode, teams, endless, putting, holes, changes, outOfBounds: out.length % 2 ? 'e5' : 'stroke', playOrder: Math.floor(out.length / 2) % 2 ? 'farthest' : 'holeOut'});
 return out;
}

const SEEDS = [1, 2, 3];

test('the matrix plays every format the game offers', () => {
 assert.deepEqual([...PLAYED_FORMATS].sort(), [...FORMATS].sort(),
  'game.js FORMATS and this file disagree: a format was added or removed. Teach the scorer above its rules and add it to PLAYED and allowed()');
});

for (const mode of PLAYED_FORMATS) {
 test(`${mode}: every group size and team split plays whole rounds, scored shot by shot`, () => {
  const list = configs().filter(c => c.mode === mode);
  assert.ok(list.length > 0);
  for (const cfg of list) for (const seed of SEEDS) playRound(cfg, seed);
 });
}

test('every format over 18 holes with four golfers, golfers joining and leaving between holes', () => {
 const list = configs({holes: 18, changes: true}).filter(c => c.teams.length === 4 && !c.endless && c.putting === 'decimal');
 assert.ok(list.length >= 4);
 for (const cfg of list) for (const seed of [7, 8]) playRound(cfg, seed);
});

test('golfers come and go between holes in every format and group size', () => {
 for (const cfg of configs({holes: 9, changes: true}).filter(c => c.putting === 'dartboard'))
  for (const seed of [11, 12]) playRound(cfg, seed);
});

test('computer golfers in the seats change nothing about the rules, in every format and group', () => {
 // Every other seat a computer golfer, then every seat but the first: the
 // same rounds, the same scorer, and the seats still computer golfers after
 // the saves and restores the matrix takes along the way.
 for (const pattern of [i => i % 2 === 1, i => i > 0])
  for (const cfg of configs().filter(c => c.putting === 'holeout' && c.teams.length > 1)) {
   const cpu = cfg.teams.map((_, i) => pattern(i));
   const r = playRound({...cfg, cpu}, 21);
   r.players.forEach((p, i) => assert.equal(p.input === 'cpu', cpu[i], `${cfg.mode} ${cfg.teams.join('')}: seat ${i + 1} kept`));
  }
});

test('the matrix reaches every format, every group size and both team splits', () => {
 const list = configs();
 for (const mode of PLAYED_FORMATS)
  for (let n = PLAYED[mode].fewest; n <= 4; n++)
   assert.ok(list.some(c => c.mode === mode && c.teams.length === n), `${mode} with ${n}`);
 assert.ok(list.some(c => c.mode === 'match' && c.teams.join('') === 'ABBB'), 'match play one against three');
 assert.ok(list.some(c => c.mode === 'scramble' && c.teams.join('') === 'AAAA'), 'a scramble of one team of four');
 assert.ok(list.some(c => c.endless && c.mode === 'skins'), 'skins run endlessly');
 // Every putting mode (putting.js PUTTING_MODES, the gimme circle since 10
 // November 2026) is played in every format.
 for (const putting of PUTTING_MODES) for (const mode of PLAYED_FORMATS)
  assert.ok(list.some(c => c.mode === mode && c.putting === putting), `${mode} with ${putting} putting`);
 // Both orders of play (play-order.js, 19 November 2026) in every format and
 // every group size of two or more, where the order means anything.
 for (const playOrder of PLAY_ORDERS) for (const mode of PLAYED_FORMATS) for (let n = Math.max(2, PLAYED[mode].fewest); n <= 4; n++)
  assert.ok(list.some(c => c.mode === mode && c.teams.length === n && c.playOrder === playOrder), `${mode} with ${n} golfers, ${playOrder} order`);
});

test('groups a format cannot take are refused at the start', () => {
 const make = (mode, teams, extra = {}) => () => new Round({mode, players: teams.map((team, i) => ({name: NAMES[i], team})), ...extra});
 assert.throws(make('match', ['A']), /both teams/);
 assert.throws(make('match', ['A', 'A', 'A']), /both teams/);
 assert.throws(make('skins', ['A']), /two to four/);
 assert.throws(make('match', ['A', 'B'], {endless: true}), /cannot run endlessly/);
 assert.throws(make('stroke', ['A', 'A', 'A', 'A', 'B']), /1–4/);
 assert.throws(make('stroke', []), /1–4/);
 for (const mode of ['stroke', 'scramble']) assert.doesNotThrow(make(mode, ['A']), `${mode} for one golfer`);
});

test('a round somebody joined mid-round saves, loads and takes a mulligan', () => {
 // Found by the matrix: a joined golfer's card has gaps for the holes they
 // missed, a save writes those gaps as null, and loading refused null -- so
 // Continue lost the round and the mulligan threw.
 for (const mode of ['stroke', 'scramble', 'skins', 'match']) {
  const r = new Round({mode, holes: 9, players: [{name: 'Alex', team: 'A'}, {name: 'Bo', team: 'B'}]});
  r.placeTee(TEES);
  for (let h = 0; h < 2; h++) {
   while (!r.holeComplete) {
    if (r.scrambleSelection) r.chooseScramble(0);
    else r.takeShot({end: {...PIN}, holed: true, onGreen: true}, PIN);
   }
   r.setPlayers([...r.players.map(p => ({name: p.name, team: p.team, seat: p.id})), ...(h === 0 ? [{name: 'Cy', team: 'B'}] : [])], TEES);
   r.nextHole();
   r.placeTee(TEES);
  }
  r.takeShot({end: {x: 0, z: 200}, onGreen: false}, PIN);
  const back = Round.restore(JSON.parse(JSON.stringify(r)));
  assert.deepEqual(asSaved(back.cards), asSaved(r.cards), `${mode}: the cards come back`);
  assert.equal(back.cards[2][0], undefined, `${mode}: a hole Cy never played is still not played`);
  assert.ok(Number.isFinite(back.cards[2][1]), `${mode}: and the hole Cy did play is scored`);
  assert.ok(back.mulligan(), `${mode}: the mulligan works after loading`);
  assert.ok(r.mulligan(), `${mode}: and without loading`);
 }
});

// ROUNDS WITH A GOAL (round-goals.js, 16 October 2026): Sudden death on an
// endless run and Bogey-free nine on nine holes, with every group and putting
// mode, saves and mulligans and golfers coming and going as for any round. The
// goal changes nothing about play, so the scorer above checks the play; this
// checks the goal against its own reading of the card after every hole, and
// that the goal rides through every save.
function checkGoal(r, why, h) {
 assert.ok(['suddendeath', 'bogeyfree'].includes(r.goal), `${why}: the goal survives the hole ${h + 1}`);
 const got = goalStatus(r.goal, r);
 r.cards.forEach((card, seat) => {
  let score = 0, out = false;
  for (let k = 0; k < card.length; k++) {
   if (!Number.isFinite(card[k])) continue;
   const bogey = Math.round(card[k]) > 4;
   if (r.goal === 'suddendeath') { if (bogey) { out = true; break; } score++; } else if (bogey) score++;
  }
  if (r.goal === 'bogeyfree') out = r.finished;
  assert.deepEqual(got.seats[seat], {score, out}, `${why}: golfer ${seat + 1}'s goal after hole ${h + 1}`);
 });
 assert.equal(got.over, got.seats.every(x => x.out), `${why}: over when everyone is decided`);
}
test('rounds with a goal: sudden death and bogey-free nine, every group', () => {
 let played = 0;
 for (let n = 1; n <= 4; n++) for (const putting of PUTTING_MODES) for (const seed of SEEDS) {
  const teams = Array(n).fill('A');
  playRound({mode: 'stroke', teams, endless: true, putting, holes: 3, changes: true, outOfBounds: 'stroke', goal: 'suddendeath'}, seed);
  playRound({mode: 'stroke', teams, endless: false, putting, holes: 9, changes: true, outOfBounds: 'e5', goal: 'bogeyfree'}, seed);
  played += 2;
 }
 assert.equal(played, 4 * PUTTING_MODES.length * SEEDS.length * 2);
 // A goal the round cannot carry is refused.
 const p = [{name: 'Alex', team: 'A'}];
 assert.throws(() => new Round({players: p, goal: 'suddendeath'}), /endless/);
 assert.throws(() => new Round({players: p, holes: 18, goal: 'bogeyfree'}), /nine/);
 assert.throws(() => new Round({players: p, mode: 'skins', endless: true, goal: 'suddendeath'}), /stroke play|two to four/);
 assert.throws(() => new Round({players: p, goal: 'nonsense'}), /goal/);
 assert.equal(new Round({players: p}).goal, '');
});

// THE COURSE OF THE WEEK AND A FRIEND'S CHALLENGE (UI/UX pass V3: the owner
// asked for the simulated rounds to cover every mode, and these two were only
// tested a piece at a time). Both are stroke play as main.js starts them
// (startWeeklyRound, startRivalRound); what is theirs is checked here: the
// week's round is eighteen holes that keep their week through saves and keep
// each golfer's best for the week; a friend's challenge compares every
// golfer's card with the friend's, hole by hole, against a count of its own.
const total = card => cent(card.filter(Number.isFinite).reduce((a, b) => a + b, 0));

test('the course of the week: eighteen holes of stroke play for every group, and each golfer\'s best for the week', () => {
 const key = 'WEEK-2026-43@g1';
 let played = 0;
 for (let n = 1; n <= 4; n++) for (const putting of PUTTING_MODES) {
  const profs = Array.from({length: n}, () => ({}));
  for (const seed of SEEDS) {
   const r = playRound({mode: 'stroke', teams: Array(n).fill('A'), endless: false, putting, holes: 18, changes: false, outOfBounds: 'stroke', weekly: key}, seed);
   const why = `week, ${n} golfers, ${putting}, seed ${seed}`;
   assert.equal(r.holes, 18, `${why}: eighteen holes`);
   assert.equal(r.weekly, key, `${why}: the round remembers its week`);
   assert.equal(Round.restore(JSON.parse(JSON.stringify(r))).weekly, key, `${why}: through a save`);
   r.cards.forEach((card, i) => {
    assert.equal(card.filter(Number.isFinite).length, 18, `${why}: golfer ${i + 1} has every hole`);
    const score = total(card), was = profs[i].weekly?.[key];
    const got = recordWeekly(profs[i], key, score);
    // The first finish counts; after that only a better round replaces the best.
    assert.equal(got.first, was === undefined, `${why}: first finish`);
    assert.equal(got.better, was !== undefined && score < was, `${why}: a better round`);
    assert.equal(profs[i].weekly[key], was === undefined ? score : Math.min(was, score), `${why}: the week's best`);
   });
   played++;
  }
 }
 assert.equal(played, 4 * PUTTING_MODES.length * SEEDS.length);
});

test('a friend\'s challenge: every group against the friend\'s card, compared hole by hole', () => {
 let played = 0;
 for (const holes of [9, 18]) for (const seed of SEEDS) {
  // The friend's card: one golfer's finished round on the same holes.
  const friend = playRound({mode: 'stroke', teams: ['A'], endless: false, putting: 'holeout', holes, changes: false, outOfBounds: 'stroke'}, 100 + seed).cards[0];
  for (let n = 1; n <= 4; n++) {
   const cfg = {mode: 'stroke', teams: Array(n).fill('A'), endless: false, putting: 'holeout', holes, changes: false, outOfBounds: 'stroke', rival: 'fsimfriend',
    // After every hole each golfer's line against the friend is what the cards say.
    onHole: (r, h, why) => r.cards.forEach((card, i) => {
     const cmp = compareCards(friend, card);
     const both = friend.map((t, k) => [t, card[k]]).filter(([t, m]) => Number.isFinite(t) && Number.isFinite(m));
     assert.equal(cmp.played, both.length, `${why}: golfer ${i + 1} holes compared after hole ${h + 1}`);
     assert.equal(cmp.lead, cent(both.reduce((a, [t, m]) => a + t - m, 0)), `${why}: golfer ${i + 1}'s lead after hole ${h + 1}`);
     assert.equal(cmp.won + cmp.lost + cmp.halved, both.length, `${why}: every compared hole won, lost or halved`);
    })};
   const r = playRound(cfg, seed);
   assert.equal(r.rival, 'fsimfriend');
   assert.equal(Round.restore(JSON.parse(JSON.stringify(r))).rival, 'fsimfriend', 'a friend’s challenge rides through a save');
   r.cards.forEach((card, i) => {
    const cmp = compareCards(friend, card), lead = cent(total(friend) - total(card));
    assert.ok(cmp.finished, `${holes} holes, ${n} golfers, seed ${seed}: golfer ${i + 1}'s comparison is final`);
    assert.equal(cmp.lead, lead);
    // The line the scorecard prints says who won and by how much.
    const line = compareText(cmp, 'Sam');
    assert.match(line, lead > 0 ? /^You beat Sam by / : lead < 0 ? /^Sam wins by / : /^You tied with Sam$/);
   });
   played++;
  }
 }
 assert.equal(played, 2 * SEEDS.length * 4);
});

// ON A REAL COURSE. The rules above are played against a stand-in pin,
// whatever built the course. Here a real generated nine gives each hole its
// par, every format plays over it with every group size, and each golfer's
// score to par must add up against that course's own pars. (It played an
// Architect nine too until the designer was removed, 2 November 2026.)
test('every format plays a round on a generated course', async () => {
 const {world} = await import('./worlds.mjs');
 const {relativeToPar} = await import('../src/scoring.js');
 for (const designer of ['generator']) {
  const w = world({seed: 'MATRIX-1', holes: 9, biome: 'heartland'});
  const pars = w.holes.map(h => h.par);
  assert.equal(pars.length, 9);
  for (const cfg of configs({holes: 9}).filter(c => !c.endless && c.putting === 'holeout')) {
   const r = playRound({...cfg, pars}, 7);
   for (const [i] of r.players.entries()) {
    const card = r.mode === 'scramble' ? r.teamCards[r.players[i].team] : r.cards[i];
    const {rel, played} = relativeToPar(card, r.pars.slice(0, 9));
    const expect = card.slice(0, 9).reduce((s, v, h) => s + (Number.isFinite(v) ? v - pars[h] : 0), 0);
    assert.equal(rel, Math.round(expect * 100) / 100, `${designer}, ${cfg.mode} ${cfg.teams.join('')}: golfer ${i + 1} to par`);
    assert.equal(played, card.slice(0, 9).filter(Number.isFinite).length);
    // Stableford: two points for par, one less a stroke more, none past
    // double bogey -- counted here by hand, not by stableford.js.
    if (r.mode === 'stableford') {
     const {pointsTotal} = await import('../src/stableford.js');
     const byHand = card.slice(0, 9).reduce((s, v, h) => s + (Number.isFinite(v) ? Math.max(0, 2 + pars[h] - v) : 0), 0);
     assert.equal(pointsTotal(card.slice(0, 9), pars), byHand, `stableford ${cfg.teams.join('')}: golfer ${i + 1}'s points`);
    }
   }
  }
 }
});

// THE PAR 3 TEES (short-tees.js; the owner, 9 December 2026: "A: The whole round: everyone plays
// the par 3 tees, par 3 on every hole"). Every format with every group of one to four, nine and
// eighteen holes and endless, golfers joining and leaving: each hole starts with every golfer on
// the par 3 place (checked in playHole above), the par is 3 on every hole, the switch rides
// through every save, and to par and Stableford points are counted against the 3s by hand.
function checkShort(r, why) {
 assert.equal(r.shortTees, true, `${why}: the round keeps its par 3 tees`);
 assert.equal(Round.restore(JSON.parse(JSON.stringify(r))).shortTees, true, `${why}: through a save`);
 // The holes played (a match can end early): each had its par recorded at its start.
 const n = r.pars.length;
 assert.ok(n > 0 && r.pars.every(p => p === SHORT_PAR),`${why}: par 3 on every hole (${r.pars.slice(0, n).join(',')})`);
 for (const [i] of r.players.entries()) {
  const card = (r.mode === 'scramble' ? r.teamCards[r.players[i].team] : r.cards[i]).slice(0, n);
  const {rel} = relativeToPar(card, r.pars.slice(0, n));
  assert.equal(rel, cent(card.reduce((s, v) => s + (Number.isFinite(v) ? v - SHORT_PAR : 0), 0)), `${why}: golfer ${i + 1} to par against the 3s`);
  if (r.mode === 'stableford') {
   const byHand = card.reduce((s, v) => s + (Number.isFinite(v) ? Math.max(0, 2 + SHORT_PAR - v) : 0), 0);
   assert.equal(pointsTotal(card, r.pars.slice(0, n)), byHand, `${why}: golfer ${i + 1}'s Stableford points against the 3s`);
  }
 }
}

for (const mode of PLAYED_FORMATS) {
 test(`par 3 tees, ${mode}: every group size and team split plays whole rounds from the par 3 place`, () => {
  const list = configs().filter(c => c.mode === mode && c.putting === 'holeout');
  assert.ok(list.length > 0);
  for (const cfg of list) for (const seed of SEEDS) {
   const r = playRound({...cfg, shortTees: true}, 40 + seed);
   checkShort(r, `par 3 tees, ${mode} ${cfg.teams.join('')}${cfg.endless ? ' endless' : ''}, seed ${seed}`);
  }
 });
}

test('par 3 tees: nine and eighteen holes in every format with four golfers, golfers joining and leaving', () => {
 for (const holes of [9, 18])
  for (const cfg of configs({holes, changes: true}).filter(c => c.teams.length === 4 && !c.endless && c.putting === 'decimal')) {
   const r = playRound({...cfg, shortTees: true}, 51);
   checkShort(r, `par 3 tees, ${cfg.mode} ${cfg.teams.join('')}, ${holes} holes`);
  }
});

test('par 3 tees: golfers come and go in every format and group size, and computer golfers play from the place', () => {
 for (const cfg of configs({holes: 9, changes: true}).filter(c => c.putting === 'dartboard')) {
  const r = playRound({...cfg, shortTees: true}, 61);
  checkShort(r, `par 3 tees, ${cfg.mode} ${cfg.teams.join('')}, joining and leaving`);
 }
 for (const cfg of configs().filter(c => c.putting === 'holeout' && c.teams.length > 1)) {
  const cpu = cfg.teams.map((_, i) => i % 2 === 1);
  const r = playRound({...cfg, cpu, shortTees: true}, 71);
  checkShort(r, `par 3 tees, ${cfg.mode} ${cfg.teams.join('')} with computer golfers`);
 }
});

test('par 3 tees: never on a course of the week; off by default and for a save from before them', () => {
 const week = playRound({mode: 'stroke', teams: ['A', 'A'], endless: false, putting: 'holeout', holes: 18, changes: false, outOfBounds: 'stroke', weekly: 'WEEK-2026-43@g1', shortTees: true}, 81);
 assert.equal(week.shortTees, false, 'the course of the week plays its full course');
 assert.ok(week.pars.every(p => p === undefined || p === null || p === 4), 'and its own pars');
 const off = playRound({mode: 'stroke', teams: ['A'], endless: false, putting: 'holeout', holes: 9, changes: false, outOfBounds: 'stroke'}, 82);
 assert.equal(off.shortTees, false);
 const {shortTees: _, ...old} = JSON.parse(JSON.stringify(off));
 assert.equal(Round.restore(old).shortTees, false, 'a save without the switch loads with it off');
});

test('par 3 tees on a generated course: every hole has its place and plays as a par 3 in every format', async () => {
 const {world} = await import('./worlds.mjs');
 const w = world({seed: 'MATRIX-1', holes: 9, biome: 'heartland'});
 assert.ok(w.holes.every(h => h.shortTee && Number.isFinite(h.shortTee.x) && Number.isFinite(h.shortTee.z)), 'every hole has a par 3 place');
 for (const cfg of configs({holes: 9}).filter(c => !c.endless && c.putting === 'holeout')) {
  const r = playRound({...cfg, pars: w.holes.map(h => h.par), shortTees: true}, 91);
  checkShort(r, `generated nine, ${cfg.mode} ${cfg.teams.join('')}`);
  // And each hole's own tees, read through the rule, are the place.
  for (const h of w.holes) for (const t of Object.values(teesOf(h, r))) assert.deepEqual({x: t.x, z: t.z}, {x: h.shortTee.x, z: h.shortTee.z});
 }
});
