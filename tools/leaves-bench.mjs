// What leaves do to a shot (src/leaves.js), as a player would see it: for each
// strength, stock shots through the middle and the outer third of five
// reference trees, a thousand seeds each.
//
//   node tools/leaves-bench.mjs [--n 1000] [--level real]
//
// THE FLIGHT is the ball model's own air: aero.js `airAcceleration`,
// `spinDecay` and `makeAir`, stepped exactly as physics.js `simulateShot` steps
// a ball in the air (midpoint, 240 a second) over flat ground in still air,
// with the leaves' `crowns().step` called after each step -- where step 2 will
// call it inside simulateShot. physics.js is not edited; the first lines
// printed check this flight's carry against simulateShot's own for every shot.
// The flight ends at the first touchdown: carry, not roll.
//
// PLACED, the bench's own choices: the tree stands where the clean flight has
// flown 35% of its carry, raised or lowered so the flight meets its crown at
// the crown's widest (an ellipsoid's middle, a spire a quarter of the way up);
// "outer third" moves the tree aside by 0.83 of the crown's radius there. The
// punch and the chip are PLACED launches. Seeds are 'bench|<i>' for the shot.
import {airAcceleration, spinDecay, makeAir, R, YARD, MPH} from '../src/aero.js';
import {simulateShot} from '../src/physics.js';
import {CLUB_KINDS} from '../src/clubs.js';
import {crowns, crownShape, crownDepth, LEVELS} from '../src/leaves.js';

const arg = (name, def) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : def; };
const N = Number(arg('n', 1000)), ONLY = arg('level', null);
const DT = 1 / 240, RAD = Math.PI / 180, AIR = makeAir({altitude: 0, temperature: 18});

const launch = k => ({speed: CLUB_KINDS[k].speed, vla: CLUB_KINDS[k].vla, spin: CLUB_KINDS[k].spin, spinAxis: 0, hla: 0, aim: 0});
const SHOTS = {
 '7-iron': launch('iron7'),
 'driver': launch('driver'),
 'wedge': launch('wedge'),
 // PLACED: a 7-iron punched low under the branches.
 'punch': {speed: 90 * MPH, vla: 8, spin: 4000, spinAxis: 0, hla: 0, aim: 0},
};
// PLACED: a lob from beside the green.
const CHIP = {speed: 16, vla: 38, spin: 4000, spinAxis: 0, hla: 0, aim: 0};
const TREES = {
 'oak (r 6 m)': {h: 18, r: 6, kind: 'oak'},
 'spruce (r 3.5 m)': {h: 20, r: 3.5, kind: 'spruce'},
 'white pine (r 5 m)': {h: 25, r: 5, kind: 'whitepine'},
 'palm (r 4 m)': {h: 16, r: 4, kind: 'palm'},
 'live oak (r 15 m)': {h: 16, r: 15, kind: 'liveoak'},
};

// One flight to its first touchdown, as simulateShot flies it in the air.
function fly(shot, trees = [], key = '', level = 'real') {
 const yaw = (shot.aim - shot.hla) * RAD, pitch = shot.vla * RAD;
 const v = [Math.sin(yaw) * Math.cos(pitch) * shot.speed, Math.sin(pitch) * shot.speed, Math.cos(yaw) * Math.cos(pitch) * shot.speed];
 const axis = -shot.spinAxis * RAD, rate = shot.spin * Math.PI / 30;
 const om = [-Math.cos(yaw) * Math.cos(axis) * rate, Math.sin(axis) * rate, Math.sin(yaw) * Math.cos(axis) * rate];
 let p = [0, R, 0];
 const walker = trees.length ? crowns(trees, {key, level}) : null, path = [];
 const a1 = [0, 0, 0], a2 = [0, 0, 0], vm = [0, 0, 0];
 for (let step = 0; step < 70 / DT; step++) {
  const old = [p[0], p[1], p[2]];
  airAcceleration(v, om, AIR, p[1], a1);
  for (let i = 0; i < 3; i++) vm[i] = v[i] + a1[i] * DT / 2;
  airAcceleration(vm, om, AIR, p[1] + vm[1] * DT / 2, a2);
  for (let i = 0; i < 3; i++) { p[i] += vm[i] * DT; v[i] += a2[i] * DT; }
  const f = spinDecay(Math.hypot(v[0], v[1], v[2]), DT, AIR.rho); om[0] *= f; om[1] *= f; om[2] *= f;
  if (walker) walker.step(old, p, v, om);
  if (!walker) path.push([p[0], p[1], p[2]]);
  if (p[1] < R - 1e-6 || (p[1] <= R && v[1] <= 0)) break;
 }
 return {land: {x: p[0], z: p[2]}, carry: Math.hypot(p[0], p[2]), path, log: walker ? walker.log : []};
}
const FLAT = {height: () => 0, surface: () => 'fairway', bounds: {x: 5000, minZ: -5000, maxZ: 5000}, trees: []};

// Where the flight meets the tree: the tree placed under it, its crown's widest
// at the flight's height there.
function place(spec, clean, {at = .35, outer = false, descending = false, height = null} = {}) {
 let q;
 if (height == null) q = clean.path.find(p => Math.hypot(p[0], p[2]) >= at * clean.carry);
 else { const apex = clean.path.reduce((m, p, i) => p[1] > clean.path[m][1] ? i : m, 0); q = clean.path.slice(apex).find(p => p[1] <= height); }
 const probe = crownShape({...spec, x: 0, z: 0, y: 0});
 const widestAt = probe.cls === 'spire' ? probe.base + .25 * (probe.top - probe.base) : (probe.base + probe.top) / 2;
 const foot = height == null ? q[1] - widestAt : 0;
 const reach = probe.cls === 'spire' ? probe.r * .75 : probe.r;
 const tree = {...spec, x: q[0] + (outer ? .83 * reach : 0), z: q[2], y: foot};
 const s = crownShape(tree);
 if (crownDepth(s, q[0], q[1], q[2]) == null) throw Error(`the flight misses the ${spec.kind}`);
 return {tree, reach: s.r};
}
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
function row(shot, clean, placed, level) {
 let untouched = 0, far = 0, dropped = 0; const lost = [];
 for (let i = 0; i < N; i++) {
  const r = fly(shot, [placed.tree], `bench|${i}`, level);
  if (!r.log.length) untouched++;
  const t = placed.tree, under = Math.hypot(r.land.x - t.x, r.land.z - t.z) < placed.reach;
  if (under) dropped++; else if (r.land.z > t.z + placed.reach) far++;
  lost.push((clean.carry - r.carry) / YARD);
 }
 const p = k => `${Math.round(100 * k / N)}%`;
 return `| ${p(untouched)} | ${p(far)} | ${p(dropped)} | ${f1(pct(lost, .5))} | ${f1(pct(lost, .1))} to ${f1(pct(lost, .9))} |`;
}

console.log(`# Leaves bench: ${N} seeds a row\n`);
console.log('The flight against simulateShot (carry, yd):');
const cleans = {};
for (const [name, shot] of [...Object.entries(SHOTS), ['chip', CHIP]]) {
 const c = fly(shot), s = simulateShot({...shot, origin: {x: 0, z: 0}}, FLAT, {untilLanding: true});
 cleans[name] = c;
 console.log(`- ${name}: ${f1(c.carry / YARD)} here, ${f1(s.carry / YARD)} simulateShot`);
}
for (const level of Object.keys(LEVELS)) {
 if (ONLY && level !== ONLY) continue;
 console.log(`\n## ${level}\n`);
 console.log('| Shot | Tree | Through | Untouched | Out the far side | Dropped under it | Carry lost, median yd | 10th to 90th, yd |');
 console.log('|---|---|---|---|---|---|---|---|');
 for (const [name, shot] of Object.entries(SHOTS)) for (const [tname, spec] of Object.entries(TREES)) for (const outer of [false, true]) {
  const placed = place(spec, cleans[name], {outer});
  console.log(`| ${name} (${f1(cleans[name].carry / YARD)} yd) | ${tname} | ${outer ? 'outer third' : 'middle'} ${row(shot, cleans[name], placed, level)}`);
 }
 // A chip lobbed into a spruce's skirt: the spruce standing on the ground, the
 // chip coming down through its lowest branches.
 const skirt = {h: 12, r: 3, kind: 'spruce'}, s0 = crownShape({...skirt, x: 0, z: 0, y: 0});
 const placed = place(skirt, cleans.chip, {height: s0.base + .1 * (s0.top - s0.base)});
 console.log(`| chip (${f1(cleans.chip.carry / YARD)} yd) | spruce skirt (h 12 m) | lowest branches ${row(CHIP, cleans.chip, placed, level)}`);
}
