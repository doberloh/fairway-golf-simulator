// Leaves that slow or stop a ball (src/leaves.js): the pure rule. The
// flights a player sees are measured by tools/leaves-bench.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {LEAVES, LEVELS, crownClass, crownShape, crownDepth, crowns, crownOdds, encounter, shotKey, treeKey, seeded,
 PINE_KINDS, OPEN_KINDS, NO_CROWN} from '../src/leaves.js';
import {TREE_SIZE, CONIFERS, PALMS} from '../src/species.js';
import {FAMILY_OF} from '../src/plant-families.js';
import * as built from '../src/built-world.js';
import {gridShot} from '../src/rival.js';

const OAK = {x: 0, z: 30, y: 0, h: 18, r: 6, kind: 'oak'};
const SPRUCE = {x: 0, z: 30, y: 0, h: 20, r: 3.5, kind: 'spruce'};
const PINE = {x: 0, z: 30, y: 0, h: 25, r: 5, kind: 'whitepine'};

// A ball carried along a straight line at a fixed speed, 240 steps a second;
// the rule changes v and om but not where the line goes (the rule alone).
function chord(trees, {key = 'k', level = 'real', from = [0, 10, 0], to = [0, 10, 60], speed = 40, om = [-600, 0, 0]} = {}) {
 const w = crowns(trees, {key, level}), len = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
 const dir = [(to[0] - from[0]) / len, (to[1] - from[1]) / len, (to[2] - from[2]) / len];
 const v = dir.map(c => c * speed), spin = [...om], dt = 1 / 240, n = Math.ceil(len / (speed * dt));
 let p = [...from];
 for (let i = 0; i < n; i++) {
  const old = p, f = Math.min(1, (i + 1) / n);
  p = [from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f, from[2] + (to[2] - from[2]) * f];
  w.step(old, p, v, spin);
 }
 return {v, om: spin, log: w.log};
}
// Middle of the oak's crown: base 6.3 m, top 18 m.
const MID_OAK = {from: [0, 12.15, 0], to: [0, 12.15, 60]};
const share = (n, f) => { let k = 0; for (let i = 0; i < n; i++) if (f(i)) k++; return k / n; };

test('every kind of tree has the crown its form gives it', () => {
 assert.equal(crownClass('spruce'), 'spire');
 assert.equal(crownClass('cookpine'), 'spire', 'a Cook pine is a dense column, not an open pine');
 assert.equal(crownClass('whitepine'), 'pine');
 assert.equal(crownClass('oak'), 'broadleaf');
 assert.equal(crownClass('liveoak'), 'broadleaf');
 assert.equal(crownClass('palm'), 'palm');
 assert.equal(crownClass('aspen'), 'open');
 for (const k of ['fern', 'juniper', 'ocotillo', 'cactus', 'dtsaguaro']) assert.equal(crownClass(k), null, k);
 // Every name in the lists is a kind the game grows (a typo would class nothing).
 const known = new Set([...Object.keys(TREE_SIZE), ...Object.keys(FAMILY_OF), ...CONIFERS, ...PALMS, 'cactus', 'palo', 'mesquite', 'ironwood']);
 for (const k of [...PINE_KINDS, ...OPEN_KINDS, ...NO_CROWN]) assert.ok(known.has(k), `${k} is not a kind`);
 for (const k of PINE_KINDS) if (k !== 'casuarina') assert.ok(CONIFERS.has(k), `${k} is a pine but not a conifer`);
 // The lists moved to species.js; built-world.js hands its importers the same sets.
 assert.equal(built.CONIFERS, CONIFERS); assert.equal(built.PALMS, PALMS);
});

test('a crown has a base, a top and a skin', () => {
 const s = crownShape(OAK);
 assert.equal(s.base, LEAVES.base.broadleaf * 18);
 assert.equal(crownDepth(s, 0, s.base - .01, 30), null, 'under the base');
 assert.equal(crownDepth(s, 0, 18.01, 30), null, 'over the top');
 assert.equal(crownDepth(s, 6.01, (s.base + s.top) / 2, 30), null, 'outside the radius');
 assert.equal(crownDepth(s, 0, (s.base + s.top) / 2, 30), 0, 'the axis at mid-height');
 const c = crownShape(SPRUCE);
 assert.equal(crownDepth(c, 0, c.base, 30), 0);
 assert.ok(crownDepth(c, 3.4, c.base, 30) > .9);
 assert.equal(crownDepth(c, 3, c.top - .5, 30), null, 'a spire narrows to its top');
 assert.equal(crownShape({...OAK, h: 1.5}), null, 'too small');
 assert.equal(crownShape({...OAK, r: undefined}), null, 'no crown radius');
 assert.equal(crownShape({...OAK, kind: 'fern'}), null);
});

test('the same shot through the same tree comes out the same; another key does not', () => {
 const a = chord([SPRUCE], {key: 'shot-1', from: [0, 6, 0], to: [0, 6, 60]}), b = chord([SPRUCE], {key: 'shot-1', from: [0, 6, 0], to: [0, 6, 60]});
 assert.ok(a.log.length > 0, 'the spruce met the ball');
 assert.deepEqual(a.v, b.v); assert.deepEqual(a.om, b.om); assert.equal(a.log.length, b.log.length);
 let differ = 0;
 for (let i = 0; i < 20; i++) { const c = chord([SPRUCE], {key: 'shot-' + (i + 2), from: [0, 6, 0], to: [0, 6, 60]}); if (c.v.some((x, j) => x !== a.v[j])) differ++; }
 assert.ok(differ >= 19, `another shot, another draw (${differ} of 20)`);
 // The same shot past the same tree moved a centimetre: another tree.
 const moved = chord([{...SPRUCE, x: .01}], {key: 'shot-1', from: [0, 6, 0], to: [0, 6, 60]});
 assert.ok(moved.v.some((x, j) => x !== a.v[j]), 'a different tree draws differently');
 // A tree elsewhere does not change this crossing.
 const more = chord([SPRUCE, {...OAK, x: 200, z: 200}], {key: 'shot-1', from: [0, 6, 0], to: [0, 6, 60]});
 assert.deepEqual(more.v, a.v);
});

test('the shot key is the gridded shot, and changes with any launch number', () => {
 const shot = {origin: {x: 1.23456, z: -7.5}, aim: 12.3456789, speed: 50.123, vla: 16.234, hla: -1.111, spin: 6500.4, spinAxis: 2.345};
 assert.equal(shotKey(shot), shotKey(gridShot(shot)));
 for (const k of ['aim', 'speed', 'vla', 'hla', 'spin', 'spinAxis']) assert.notEqual(shotKey({...shot, [k]: shot[k] + 1}), shotKey(shot), k);
 assert.notEqual(shotKey({...shot, origin: {x: 1.3, z: -7.5}}), shotKey(shot));
 assert.equal(treeKey({x: 1.234, z: -5.678}), '123|-568');
});

test('a ball that misses every crown, passes under one or over it is untouched to the bit', () => {
 const om = [-612.5, 3.25, 1.5];
 for (const [what, from, to] of [
  ['beside', [7, 12, 0], [7, 12, 60]],
  ['under the base', [0, 6, 0], [0, 6, 60]],
  ['over the top', [0, 18.5, 0], [0, 18.5, 60]],
 ]) {
  for (let i = 0; i < 50; i++) {
   const r = chord([OAK], {key: what + i, from, to, om});
   assert.equal(r.log.length, 0, what);
   assert.ok(Object.is(r.v[0], 0) && Object.is(r.v[1], 0) && r.v[2] === 40, what);
   assert.deepEqual(r.om, om, what);
  }
 }
 // No trees at all.
 const none = chord([], {});
 assert.deepEqual(none.v, [0, 0, 40]);
});

test('a longer path or a denser crown never makes a clean pass likelier', () => {
 const N = 1500;
 const clean = (trees, o) => share(N, i => chord(trees, {key: 'm' + i, ...o}).log.length === 0);
 const short = clean([OAK], {from: [4, 12.15, 0], to: [4, 12.15, 60]});
 const long = clean([OAK], MID_OAK);
 assert.ok(long <= short + .02, `edge ${short} against middle ${long}`);
 const wide = clean([{...OAK, r: 12}], MID_OAK);
 assert.ok(wide <= long + .02, `a wider crown ${wide} against ${long}`);
 const two = clean([OAK, {...OAK, z: 45}], MID_OAK);
 assert.ok(two <= long + .02, `two oaks ${two} against one ${long}`);
 const light = clean([OAK], {...MID_OAK, level: 'light'}), real = long, harsh = clean([OAK], {...MID_OAK, level: 'harsh'});
 assert.ok(light > real + .05 && real > harsh + .03, `light ${light}, real ${real}, harsh ${harsh}`);
 const spruce = clean([{...SPRUCE, y: 3}], {from: [0, 9, 0], to: [0, 9, 60]}), pine = clean([PINE], {from: [0, 17.5, 0], to: [0, 17.5, 60]});
 assert.ok(spruce < real && real < pine, `spruce ${spruce} < oak ${real} < pine ${pine}`);
});

test('the levels order the speed kept as well as the clean passes', () => {
 const N = 800;
 const kept = level => { let s = 0; for (let i = 0; i < N; i++) s += Math.hypot(...chord([OAK], {key: 'k' + i, level, ...MID_OAK}).v) / 40; return s / N; };
 const l = kept('light'), r = kept('real'), h = kept('harsh');
 assert.ok(l > r && r > h, `light ${l}, real ${r}, harsh ${h}`);
});

test('every encounter stays inside its kind\'s bands', () => {
 const seen = {leaves: 0, branch: 0, limb: 0};
 for (let i = 0; i < 1500; i++) {
  const {log} = chord([OAK], {key: 'b' + i, ...MID_OAK});
  for (const e of log) {
   seen[e.kind]++;
   const s0 = Math.hypot(...e.before), s1 = Math.hypot(...e.after), [lo, hi] = LEAVES.kept[e.kind];
   assert.ok(s1 >= s0 * lo - 1e-9 && s1 <= s0 * hi + 1e-9, `${e.kind} kept ${s1 / s0}`);
   if (e.kind === 'limb') { assert.ok(e.after[1] <= 1e-9, 'a limb never knocks a ball up'); continue; }
   const cos = (e.before[0] * e.after[0] + e.before[1] * e.after[1] + e.before[2] * e.after[2]) / (s0 * s1);
   const angle = Math.acos(Math.min(1, cos)) * 180 / Math.PI, k = Math.min(LEAVES.slowTurn.max, Math.max(LEAVES.slowTurn.min, LEAVES.slowTurn.ref / s0));
   assert.ok(angle <= LEAVES.turn[e.kind] * k + 1e-6, `${e.kind} turned ${angle}`);
  }
 }
 for (const k of ['leaves', 'branch', 'limb']) assert.ok(seen[k] > 20, `${k}: ${seen[k]}`);
 assert.ok(seen.leaves > seen.branch && seen.branch > seen.limb, JSON.stringify(seen));
 // Spin is kept by its kind's share, exactly.
 for (const kind of ['leaves', 'branch', 'limb']) {
  const u = kind === 'limb' ? [0, .5, .5, .5] : kind === 'branch' ? [.5, .5, .5, .5] : [.99, .5, .5, .5];
  const v = [0, 5, 40], om = [-600, 10, 20];
  assert.equal(encounter(u, 'broadleaf', 0, v, om), kind);
  assert.deepEqual(om, [-600 * LEAVES.spinKept[kind], 10 * LEAVES.spinKept[kind], 20 * LEAVES.spinKept[kind]]);
 }
 // A crown's middle holds more limbs than its edge.
 const limbs = d => share(4000, i => { const r = seeded('l' + i); return encounter([r(), r(), r(), r()], 'broadleaf', d, [0, 0, 40], [0, 0, 0]) === 'limb'; });
 assert.ok(limbs(0) > limbs(.9) + .05);
});

test('crownOdds agrees with the simulated clean passes', () => {
 const N = 3000;
 for (const [trees, o] of [[[OAK], MID_OAK], [[OAK], {from: [3, 10, 0], to: [3, 14, 60]}], [[PINE, {...OAK, z: 50}], {from: [0, 16, 0], to: [0, 11, 70]}]]) {
  for (const level of ['light', 'real', 'harsh']) {
   const sim = share(N, i => chord(trees, {key: 'o' + i, level, ...o}).log.length === 0);
   const p = [{x: o.from[0], y: o.from[1], z: o.from[2]}, {x: o.to[0], y: o.to[1], z: o.to[2]}];
   const odds = crownOdds(p, trees, level);
   assert.ok(Math.abs(odds.clean - sim) < .035, `${level}: odds ${odds.clean.toFixed(3)} against ${sim.toFixed(3)}`);
  }
 }
 assert.deepEqual(crownOdds([{x: 0, y: 1, z: 0}, {x: 0, y: 1, z: 60}], [OAK]), {tau: 0, clean: 1, crowns: 0});
 assert.equal(crownOdds([], [OAK]).clean, 1);
});

test('no NaN: a ball at rest, a vertical ball, a ball starting inside a crown', () => {
 for (const kind of ['leaves', 'branch', 'limb']) {
  const u = kind === 'limb' ? [0, .3, .2, .9] : kind === 'branch' ? [.5, .3, .2, .9] : [.99, .3, .2, .9];
  for (const v0 of [[0, 0, 0], [0, 30, 0], [0, -30, 0], [0, 1e-12, 0], [1e-7, 0, 0]]) {
   for (const d of [0, .5, 1]) {
    const v = [...v0], om = [100, 0, 0];
    encounter(u, 'spire', d, v, om, 'harsh');
    assert.ok([...v, ...om].every(Number.isFinite), `${kind} ${v0} ${d}: ${v} ${om}`);
   }
  }
 }
 for (let i = 0; i < 300; i++) {
  const r = chord([SPRUCE], {key: 'z' + i, from: [0, 6, 30], to: [0, 6, 31], speed: 2});
  assert.ok([...r.v, ...r.om].every(Number.isFinite));
  const up = chord([SPRUCE], {key: 'u' + i, from: [0, 3.5, 30], to: [0, 17, 30], speed: 30});
  assert.ok([...up.v, ...up.om].every(Number.isFinite));
 }
});

test('a crossing meets at most maxEncounters, and a second entry is a new crossing', () => {
 const thick = {x: 0, z: 100, y: 0, h: 30, r: 90, kind: 'spruce'};
 for (let i = 0; i < 20; i++) assert.ok(chord([thick], {key: 'x' + i, from: [0, 5, 20], to: [0, 5, 180], level: 'harsh'}).log.length <= LEAVES.maxEncounters);
 // In and out of the same oak twice: the two crossings draw from different seeds.
 const w = crowns([OAK], {key: 'twice'}), v = [0, 0, 40], om = [0, 0, 0];
 const path = [];
 for (let z = 20; z <= 40; z += 1 / 6) path.push([0, 12, z]);
 for (let z = 40; z >= 20; z -= 1 / 6) path.push([0, 12, z]);
 for (let i = 1; i < path.length; i++) w.step(path[i - 1], path[i], v, om);
 assert.ok(w.log.length <= 2 * LEAVES.maxEncounters && [...v, ...om].every(Number.isFinite));
 // Each crossing its own seed: the way back is not the way out replayed.
 const out = crowns([OAK], {key: 'twice'}), v2 = [0, 0, 40], om2 = [0, 0, 0];
 for (let i = 1; i < path.length / 2; i++) out.step(path[i - 1], path[i], v2, om2);
 assert.ok(out.log.length <= w.log.length);
 assert.ok(Object.isFrozen(LEVELS.real) && Object.isFrozen(LEAVES));
});
