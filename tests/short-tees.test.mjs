import test from 'node:test';
import assert from 'node:assert/strict';
import {shortTeePlace, lineYards, SHORT_TEES, SHORT_PAR, parOf, teesOf, yardsOf, roundHole, shortOn, shortTeesAllowed} from '../src/short-tees.js';
import {Round} from '../src/game.js';

// THE PAR 3 TEES (piece 6, part 3, steps 4 and 5; src/short-tees.js). The place on a stand-in
// hole whose ground is written out here, then the rule a round reads par, tees and yards through,
// then the place on generated courses.

const YARD = .9144;
// A straight hole down +z: its line x = 0, the green's centre at z = length, a fairway |x| < 15
// from z 40 to 8 m short of the green, a fringe ring, the rest rough. `extra(x, z)` overrides.
function hole({par = 4, length = 380, red = 60, par3Mow = null, extra = null} = {}) {
 const green = {x: 0, z: length};
 const surface = (x, z) => {
  const e = extra?.(x, z);
  if (e) return e;
  const d = Math.sqrt((x - green.x) ** 2 + (z - green.z) ** 2);
  if (d < 14) return 'green';
  if (d < 16) return 'fringe';
  if (Math.abs(red - z) < 4 && Math.abs(x) < 5) return 'tee';
  if (z > 40 && z < length - 8 && Math.abs(x) < 15) return 'fairway';
  return 'rough';
 };
 return {h: {par, length, par3Mow, center: () => 0, green, tees: {blue: {x: 0, z: 0}, white: {x: 0, z: 25}, red: {x: 0, z: red}}}, surface};
}
const once = v => { let n = 0; const f = () => { n++; return v; }; f.calls = () => n; return f; };

test('yards along the line are the card\'s measure: metres over 0.9144', () => {
 const {h} = hole();
 assert.ok(Math.abs(lineYards(h, 380 - 100 * YARD) - 100) < .01);
 assert.equal(lineYards(h, 380), 0);
});

test('a par 4: the place is on mown fairway, 80 to 150 yards out, with one draw from its stream', () => {
 const {h, surface} = hole();
 for (const u of [0, .25, .5, .75, .999]) {
  const rng = once(u), p = shortTeePlace(h, {rng, surface});
  assert.equal(rng.calls(), 1, 'one draw, always');
  assert.equal(p.rule, 'line');
  assert.equal(surface(p.x, p.z), 'fairway');
  assert.ok(p.yards >= SHORT_TEES.yards[0] - .01 && p.yards <= SHORT_TEES.yards[1] + .01, `yards ${p.yards}`);
  // The draw is the target: the first candidate on clean ground is it.
  assert.ok(Math.abs(p.yards - (80 + 70 * u)) < .05, `u ${u}: ${p.yards}`);
 }
 assert.deepEqual(shortTeePlace(h, {rng: once(.4), surface}), shortTeePlace(h, {rng: once(.4), surface}), 'the same draw, the same place');
});

test('water or sand on the line to the green moves the place nearer the green', () => {
 // A pond across the whole hole from z 250 to 262 (128 to 142 yards out).
 const {h, surface} = hole({extra: (x, z) => z > 250 && z < 262 ? 'water' : null});
 const p = shortTeePlace(h, {rng: once(.95), surface});
 assert.ok(p.z > 262, `the place stands past the pond: z ${p.z}`);
 const {h: h2, surface: s2} = hole({extra: (x, z) => z > 300 && z < 305 && Math.abs(x) < 4 ? 'sand' : null});
 const q = shortTeePlace(h2, {rng: once(.95), surface: s2});
 assert.ok(q.z > 305, `the place stands past the bunker on its line: z ${q.z}`);
});

test('a tree standing in the line blocks it; one off the line does not', () => {
 const {h, surface} = hole();
 const free = shortTeePlace(h, {rng: once(.5), surface});
 const inLine = shortTeePlace(h, {rng: once(.5), surface, trees: [{x: 0, z: free.z + 20, r: 3}]});
 assert.ok(inLine.z > free.z + 20, `past the tree: ${inLine.z} against ${free.z}`);
 const aside = shortTeePlace(h, {rng: once(.5), surface, trees: [{x: 12, z: free.z + 20, r: 3}]});
 assert.deepEqual(aside, free);
});

test('the place\'s markers stand on fairway: a place by the fairway\'s edge is passed over', () => {
 // A fairway only 3 m wide each side of the line at the drawn target's distance.
 const {h, surface} = hole({extra: (x, z) => z > 240 && z < 300 && Math.abs(x) > 2 && Math.abs(x) < 15 ? 'semi' : null});
 const p = shortTeePlace(h, {rng: once(.5), surface});
 assert.ok(p.z >= 300 || p.z <= 240, `z ${p.z}`);
 assert.equal(surface(p.x + SHORT_TEES.half, p.z), 'fairway');
 assert.equal(surface(p.x - SHORT_TEES.half, p.z), 'fairway');
});

test('a green not seen from any spot: the most seen spot on clean ground, called open', () => {
 const {h, surface} = hole();
 const p = shortTeePlace(h, {rng: once(.5), surface, seen: q => q.z > 300 ? .3 : .1});
 assert.equal(p.rule, 'open');
 assert.ok(p.z > 300);
 // A line that crosses rough (a gap in the fairway) is open, not line.
 const {h: h2, surface: s2} = hole({extra: (x, z) => z > 330 && z < 340 ? 'rough' : null});
 assert.equal(shortTeePlace(h2, {rng: once(.1), surface: s2}).rule, 'open');
});

test('a par 3: the red tee when it is 150 yards or less, or the hole has no fairway', () => {
 const {h, surface} = hole({par: 3, length: 180, red: 50});
 const p = shortTeePlace(h, {rng: once(.5), surface});
 assert.equal(p.rule, 'red');
 assert.equal(p.x, 0);
 assert.equal(p.z, 50 + SHORT_TEES.redAhead, 'two metres ahead of the red marker, still on the tee');
 assert.ok(Math.abs(p.yards - lineYards(h, p.z)) < 1e-9);
 const none = hole({par: 3, length: 230, red: 40, par3Mow: 'none'});
 assert.equal(shortTeePlace(none.h, {rng: once(.5), surface: none.surface}).rule, 'red');
 // A long par 3 with a fairway plays from the fairway.
 const long = hole({par: 3, length: 230, red: 40, par3Mow: 'full'});
 const q = shortTeePlace(long.h, {rng: once(.5), surface: long.surface});
 assert.equal(q.rule, 'line');
 assert.ok(q.yards <= 150.01);
});

test('water across every line: a carry from the fairway, not the red tee', () => {
 // A pond across the hole just short of the green: every candidate's line crosses it.
 const {h, surface} = hole({extra: (x, z) => z > 358 && z < 363 ? 'water' : null});
 const p = shortTeePlace(h, {rng: once(.5), surface});
 assert.equal(p.rule, 'carry');
 assert.equal(surface(p.x, p.z), 'fairway');
 assert.ok(Math.abs(p.yards - 115) < .05, 'the drawn target, the first candidate');
 // A tree in every line too: the first clean of trees is still preferred.
 const q = shortTeePlace(h, {rng: once(.5), surface, trees: [{x: 0, z: 290, r: 2}]});
 assert.equal(q.rule, 'carry');
 assert.ok(q.z > 292.5, `past the tree: ${q.z}`);
});

test('no fairway in range at all: the red tee, the last resort', () => {
 const {h, surface} = hole({extra: (x, z) => z > 40 && z < 372 ? 'rough' : null});
 assert.equal(shortTeePlace(h, {rng: once(.5), surface}).rule, 'red');
});

// ---- the rule ----------------------------------------------------------------------------------
const H = {par: 5, tees: {blue: {x: 0, z: 0, yards: 520}, white: {x: 0, z: 20, yards: 498}, red: {x: 1, z: 60, yards: 455}}, shortTee: {x: 2, z: 380, yards: 120, rule: 'line'}};

test('off, a hole is itself: its par, its tees (the same object), its yards', () => {
 for (const round of [null, {shortTees: false}, {}]) {
  assert.equal(parOf(H, round), 5);
  assert.equal(teesOf(H, round), H.tees);
  assert.equal(yardsOf(H, {...round, tee: 'white'}), 498);
  assert.equal(shortOn(H, round), false);
 }
});

test('on, every set stands on the place, the par is 3 and the yards are the place\'s', () => {
 const round = {shortTees: true, tee: 'blue'};
 assert.equal(parOf(H, round), SHORT_PAR);
 const t = teesOf(H, round);
 assert.deepEqual(Object.keys(t), Object.keys(H.tees), 'the same set names, so a golfer\'s own set still resolves');
 for (const k of Object.keys(t)) assert.deepEqual(t[k], {x: 2, z: 380, yards: 120, short: true});
 assert.equal(yardsOf(H, round), 120);
 assert.equal(yardsOf(H, round, 'gold'), 120, 'a set the course lacks finds the nearest, which is the place too');
 assert.deepEqual(roundHole(H, round), {par: 3, yards: 120, tee: {x: 2, z: 380}, short: true});
 assert.equal(H.tees.blue.x, 0, 'the hole\'s own tees are not touched');
});

test('a hole with no place (a built course, the range) plays as itself with the switch on', () => {
 const built = {par: 4, tees: {blue: {x: 0, z: 0, yards: 400}}};
 assert.equal(parOf(built, {shortTees: true}), 4);
 assert.equal(teesOf(built, {shortTees: true}), built.tees);
 assert.equal(parOf(undefined, {shortTees: true}), undefined);
 assert.equal(teesOf(undefined, {shortTees: true}), undefined);
});

test('where a round may have them: not the course of the week, a tour event, a built course or the range', () => {
 assert.equal(shortTeesAllowed({}), true);
 assert.equal(shortTeesAllowed({weekly: 'WEEK-2026-43@g1'}), false);
 assert.equal(shortTeesAllowed({event: 'tour.ev.0'}), false);
 assert.equal(shortTeesAllowed({goal: 'suddendeath'}), false);
 assert.equal(shortTeesAllowed({built: true}), false);
 assert.equal(shortTeesAllowed({range: true}), false);
});

test('the Round: off by default, refused if not a yes or no, kept through a save, off for a save from before', () => {
 assert.equal(new Round().shortTees, false);
 assert.equal(new Round({shortTees: true}).shortTees, true);
 assert.throws(() => new Round({shortTees: 'yes'}), /par 3 tee/);
 assert.equal(new Round({shortTees: true, weekly: 'WEEK-2026-43@g1', holes: 18}).shortTees, false);
 assert.equal(new Round({shortTees: true, event: 'tour.ev.0'}).shortTees, false);
 assert.equal(new Round({shortTees: true, endless: true, goal: 'suddendeath'}).shortTees, false);
 const r = new Round({shortTees: true});
 assert.equal(Round.restore(JSON.parse(JSON.stringify(r))).shortTees, true);
 const {shortTees: _, ...old} = JSON.parse(JSON.stringify(r));
 assert.equal(Round.restore(old).shortTees, false);
 // Every golfer on the place, whatever set they carry.
 const g = new Round({shortTees: true, players: [{name: 'A', team: 'A'}, {name: 'B', team: 'A', tee: 'red'}]});
 g.placeTee(teesOf(H, g));
 assert.deepEqual(g.positions, [{x: 2, z: 380}, {x: 2, z: 380}]);
 assert.equal(g.tee, 'blue', 'the round\'s own tee stays a set');
});

test('a friend\'s challenge carries the par 3 tees only when on; the handicap index does not count them', async () => {
 const {rulesOf, describeRules} = await import('../src/rival.js');
 const {qualifies} = await import('../src/profile.js');
 const on = rulesOf(new Round({shortTees: true}), 0), off = rulesOf(new Round(), 0);
 assert.equal(on.short, true);
 assert.equal('short' in off, false, 'a code from any other round is as it always was');
 assert.equal(new Map(describeRules(on)).get('Tees'), 'Par 3 tees');
 assert.equal(new Map(describeRules(off)).get('Tees'), 'Blue');
 const card = Array.from({length: 9}, () => ({par: 3, yards: 110, score: 3}));
 assert.equal(qualifies({holes: 9, mode: 'stroke', card}), true);
 assert.equal(qualifies({holes: 9, mode: 'stroke', card, short: true}), false);
});

// ---- on generated courses ----------------------------------------------------------------------
test('every hole of generated nines and eighteens has a place that passes, on mown ground', async () => {
 const {world} = await import('./worlds.mjs');
 const rules = {line: 0, open: 0, carry: 0, red: 0}, longest = {line: 0, open: 0, carry: 0, red: 0};
 for (const [biome, holes] of [['heartland', 18], ['dmountain', 9], ['seaside', 9], ['mountains', 9]]) {
  const w = world({seed: 'SHORT-1', holes, biome});
  for (const h of w.holes) {
   const p = h.shortTee, why = `${biome} hole ${h.hole + 1}`;
   assert.ok(p && ['line', 'open', 'carry', 'red'].includes(p.rule), `${why}: a place (${JSON.stringify(p)})`);
   rules[p.rule]++;longest[p.rule] = Math.max(longest[p.rule], Math.round(p.yards));
   // A par 4 or 5 from its red tee would be a 300-yard "par 3": none should fall that far.
   assert.ok(h.par === 3 || p.rule !== 'red', `${why}: a par ${h.par} played from its red tee (${Math.round(p.yards)} yd)`);
   const s = h.surface(p.x, p.z);
   if (p.rule === 'red') {
    assert.ok(['tee', 'semi', 'fairway'].includes(s), `${why}: the red tee's place is on ${s}`);
    const r = h.tees.red, dx = p.x - r.x, dz = p.z - r.z;
    assert.ok(Math.sqrt(dx * dx + dz * dz) <= SHORT_TEES.redAhead + 1e-9, `${why}: at the red tee`);
   } else {
    assert.equal(s, 'fairway', `${why}: on fairway`);
    assert.ok(p.yards >= SHORT_TEES.yards[0] - .01 && p.yards <= SHORT_TEES.yards[1] + .01, `${why}: ${p.yards} yd`);
   }
   if (h.par === 3) assert.ok(p.rule === 'red' || h.par3Mow !== 'none', `${why}: a par 3 without a fairway plays from the red tee`);
  }
 }
 assert.ok(rules.line + rules.open + rules.carry + rules.red > 0);
 console.log(`par 3 places by rule: ${JSON.stringify(rules)}; longest yards by rule: ${JSON.stringify(longest)}`);
});
