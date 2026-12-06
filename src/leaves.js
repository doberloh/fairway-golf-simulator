// LEAVES THAT SLOW OR STOP A BALL (Fairway 1.0, 1 December 2026; the owner:
// "c. Make the leaves slow/stop a ball (but have some level of randomness to
// it like real life. And keep both warnings.").
//
// A crown is a shape (a cone for a spire, an ellipsoid for the rest) with a
// density for its kind of tree. While the ball flies inside a crown it builds
// up leaf depth: the distance flown times the density there, heavier toward
// the middle. Each time the depth passes a random threshold the ball meets
// something -- mostly leaves and twigs, sometimes a branch, rarely a limb --
// and loses speed, line and spin by that kind's share.
//
// THE RANDOMNESS IS SEEDED BY THE SHOT AND THE TREE. Every crossing of a
// crown has its own generator, from the gridded shot's numbers (`shotKey`),
// the tree's place (`treeKey`) and how many times this flight has entered that
// tree. So every screen in an online room, a friend's challenge flown again and
// a replay fly the same ball, and nothing new has to travel with a shot. One
// generator a crossing, not one stream along the flight: a last-bit difference
// between two machines can change one crossing, never every draw after it.
//
// NOT MODELLED, on purpose: a ball staying up in a tree (no published rate,
// and it would need the lost-ball rules mid-flight); a crown by its season (the
// Season setting is looks only); wind in the crown.
//
// No published measurement of a golf ball's loss through a crown was found
// (docs/studies/fairway-1-0/LEAVES-SOURCES.md): EVERY NUMBER BELOW IS PLACED.
// Ranked against Golf Digest's Rock Ridge test (a scratch golfer picking the
// best gap reached 80% of the way through a white pine, 52% an oak, 21% a
// spruce, 12% a red cedar).
//
// Pure: no DOM, no three.js. tests/leaves.test.mjs; tools/leaves-bench.mjs
// measures what a player would see.
//
// WIRED (1 December 2026): physics.js `simulateShot` runs it when a caller
// passes `leaves` -- a round's shot (main.js `flyShot`, not on the range, not
// in a practice challenge, never a putt), a friend's challenge flown again
// (`rivalTrails`) and a computer golfer's full shot in Node (ai/golfer.js).
// Previews never do. flight-trees.js (the warnings) and audio.js (the leaf
// sound) read the same crown (`crownShape`, `crownDepth`).
import {crownRadius, NO_TRUNK, CONIFERS, PALMS} from './species.js';

// THE TUNING, all PLACED.
export const LEAVES = Object.freeze({
 // m: the smallest plant with a crown (flight-trees.js FLIGHT_TREES.minHeight).
 minHeight: 2,
 // share of the tree's height: where the crown starts above the foot.
 base: Object.freeze({spire: .15, pine: .45, broadleaf: .35, palm: .8, open: .4}),
 // no unit: the density's weight w(d) = edge + (axis - edge)(1 - d), d being
 // 0 at the crown's axis and 1 at its skin (1.0 on average through the middle).
 weight: Object.freeze({edge: .4, axis: 1.6}),
 // share of encounters that are limbs: limbScale x level.limb x (edge + axis (1-d)^2).
 limb: Object.freeze({edge: .03, axis: .15}),
 limbScale: Object.freeze({broadleaf: 1, pine: 1.3, open: .7, spire: .5, palm: .3}),
 // share of encounters that are branches: edge + axis (1-d) + branchExtra.
 branch: Object.freeze({edge: .25, axis: .2}),
 branchExtra: Object.freeze({spire: .15, pine: 0, broadleaf: 0, palm: 0, open: 0}),
 // share of the ball's speed kept, drawn evenly between the two.
 kept: Object.freeze({leaves: Object.freeze([.86, .97]), branch: Object.freeze([.45, .8]), limb: Object.freeze([.08, .3])}),
 // degrees: the most a leaf or a branch turns the ball, times slowTurn.
 turn: Object.freeze({leaves: 5, branch: 20}),
 // the turn's factor for a slow ball: clamp(ref / speed (m/s), min, max).
 slowTurn: Object.freeze({ref: 35, min: .7, max: 2}),
 // degrees: how far from head-on a limb's face can be.
 limbFace: 70,
 // share of the speed after a limb that can point down (drawn evenly 0 to it).
 limbDown: .5,
 // share of the spin kept.
 spinKept: Object.freeze({leaves: .92, branch: .6, limb: .3}),
 // count: the most encounters one crossing of one crown can have.
 maxEncounters: 12,
});

// THE THREE STRENGTHS (the owner chooses from tools/leaves-bench.mjs's table).
// `density`: encounters a metre at weight 1, by class. `limb`: the limb share's
// factor. Only these differ, so a branch is always a branch.
export const LEVELS = Object.freeze({
 light: Object.freeze({density: Object.freeze({spire: .3, broadleaf: .065, palm: .06, open: .04, pine: .035}), limb: .5}),
 real: Object.freeze({density: Object.freeze({spire: .6, broadleaf: .13, palm: .12, open: .08, pine: .07}), limb: 1}),
 harsh: Object.freeze({density: Object.freeze({spire: .96, broadleaf: .21, palm: .19, open: .13, pine: .11}), limb: 1.5}),
});
// THE STRENGTH THE GAME PLAYS: the one constant to change when the owner
// chooses (light, real or harsh; tools/leaves-bench.mjs has the table).
export const DEFAULT_LEVEL = 'real';
// WHICH SHOTS THE LEAVES TOUCH, the one place it is decided (the coordinator,
// 1 December 2026): a round's shot, a person's, a monitor's or a computer
// golfer's alike. Not on the range (practice off the mat), not in a practice
// challenge (a medal stays one test), never a putt (a putt rolls; the putter
// is never in the air). Previews never ask. Returns the level, or null.
export function leavesFor({range = false, challenge = false, putt = false} = {}) {
 return range || challenge || putt ? null : DEFAULT_LEVEL;
}
const levelOf = level => typeof level === 'string' ? LEVELS[level] || LEVELS[DEFAULT_LEVEL] : level || LEVELS[DEFAULT_LEVEL];

// THE KINDS OF CROWN. Lists, not name matching: a Cook pine is a narrow dense
// column, not an open pine. Every conifer not in PINE is a spire.
export const PINE_KINDS = new Set(['norpine', 'mtponderosa', 'mtlodge', 'slshore', 'ccmpine', 'cctorrey', 'drafghan', 'draleppo',
 'pine', 'lodgepole', 'whitepine', 'longleafpine', 'loblollypine', 'slashpine', 'aleppopine', 'afghanpine',
 'southloblolly', 'southlongleaf', 'southwhitepine', 'montereypine', 'torreypine', 'ponderosa', 'sugarpine',
 'pinyonpine', 'shortleafpine', 'pitchpine', 'redpine', 'jackpine', 'shorepine', 'westernlarch', 'tamarack', 'casuarina']);
export const OPEN_KINDS = new Set(['aspen', 'mtaspen', 'paperbirch', 'nobirch', 'mesquite', 'dtmesquite', 'palo', 'dtpaloverde',
 'ironwood', 'desertwillow', 'tamarisk', 'eucalyptus', 'cceuc', 'joshuatree', 'soaptreeyucca', 'olivetree', 'drolive', 'jacaranda']);
// No crown at all: a column of water in a skin.
export const NO_CROWN = new Set(['cactus', 'dtsaguaro']);
export function crownClass(kind) {
 if (kind != null && (NO_TRUNK.has(kind) || NO_CROWN.has(kind))) return null;
 if (PALMS.has(kind)) return 'palm';
 if (PINE_KINDS.has(kind)) return 'pine';
 if (CONIFERS.has(kind) || kind === 'seedling') return 'spire';
 if (OPEN_KINDS.has(kind)) return 'open';
 return 'broadleaf';
}

// A tree's crown, in the tree's own frame: {x, z, base, top, r, cls, tree},
// or null when it has none.
export function crownShape(tree) {
 if (!tree) return null;
 const cls = crownClass(tree.kind), h = tree.h;
 if (!cls || !(h >= LEAVES.minHeight)) return null;
 const r = crownRadius(tree);
 if (!(r > 0)) return null;
 const foot = tree.y ?? 0;
 return {x: tree.x, z: tree.z, base: foot + LEAVES.base[cls] * h, top: foot + h, r, cls, tree};
}
// How deep a point is in a crown: 0 on the axis, 1 at the skin; null outside.
// A spire is a cone, widest at its base; the rest are ellipsoids.
export function crownDepth(s, x, y, z) {
 if (!s || !(y >= s.base) || !(y <= s.top)) return null;
 const rho = Math.hypot(x - s.x, z - s.z);
 let d;
 if (s.cls === 'spire') {
  const reach = s.r * (s.top - y) / (s.top - s.base);
  if (!(reach > 0)) return null;
  d = rho / reach;
 } else {
  const mid = (s.base + s.top) / 2, half = (s.top - s.base) / 2;
  if (!(half > 0)) return null;
  d = Math.hypot(rho / s.r, (y - mid) / half);
 }
 return d <= 1 ? d : null;
}
// The crown's radius at its widest, for a bench or a picture.
export const crownWidest = s => s.r;

// The density at depth d, at this level, a metre.
const weightAt = d => LEAVES.weight.edge + (LEAVES.weight.axis - LEAVES.weight.edge) * (1 - d);
export const densityAt = (s, d, level = DEFAULT_LEVEL) => levelOf(level).density[s.cls] * weightAt(d);

// THE SEED. A small 32-bit generator from a string (the same as
// challenges.js `seeded`; its own copy so physics need not import challenges).
export function seeded(seed) {
 let h = 2166136261;
 for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
 return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// The gridded shot as whole numbers: the integers rival.js `gridShot` rounds
// to, so a shot and its gridded copy give the same key.
const K = (v, steps) => Math.round((Number(v) || 0) * steps);
export function shotKey(shot) {
 const o = shot.origin || {};
 const parts = [K(o.x, 1000), K(o.z, 1000), K(shot.aim, 1000), K(shot.speed, 100), K(shot.vla, 100), K(shot.hla, 100), K(shot.spin, 1), K(shot.spinAxis, 100)];
 if (Number.isFinite(shot.height) && shot.height) parts.push('h' + K(shot.height, 1000));
 if (Number.isFinite(shot.roll) && shot.roll) parts.push('r' + K(shot.roll, 100));
 return parts.join(',');
}
// A tree's place to the centimetre. The caller passes the tree's WORLD place
// (physics flies in a hole's frame; `keyOf` maps back).
export const treeKey = t => `${Math.round(t.x * 100)}|${Math.round(t.z * 100)}`;
const expo = rng => -Math.log(1 - rng());

// ONE ENCOUNTER. `u`: four draws in [0, 1): kind, loss, turn, side. `v` (m/s)
// and `om` (rad/s) are changed in place. Returns the kind.
export function encounter(u, cls, d, v, om, level = DEFAULT_LEVEL) {
 const L = levelOf(level), s = 1 - Math.min(1, Math.max(0, d));
 const pLimb = Math.min(.9, LEAVES.limbScale[cls] * L.limb * (LEAVES.limb.edge + LEAVES.limb.axis * s * s));
 const pBranch = Math.min(1 - pLimb, LEAVES.branch.edge + LEAVES.branch.axis * s + (LEAVES.branchExtra[cls] || 0));
 const kind = u[0] < pLimb ? 'limb' : u[0] < pLimb + pBranch ? 'branch' : 'leaves';
 const [lo, hi] = LEAVES.kept[kind], kept = lo + (hi - lo) * u[1];
 const speed = Math.hypot(v[0], v[1], v[2]);
 const spin = LEAVES.spinKept[kind];
 om[0] *= spin; om[1] *= spin; om[2] *= spin;
 if (!(speed > 1e-9)) return kind;
 const after = speed * kept;
 if (kind === 'limb') {
  // Knocked back off a face within limbFace of head-on, and down.
  const hs = Math.hypot(v[0], v[2]);
  const hx = hs > 1e-9 ? v[0] / hs : 1, hz = hs > 1e-9 ? v[2] / hs : 0;
  const a = (2 * u[2] - 1) * LEAVES.limbFace * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  // The face's normal: the reversed heading turned by a.
  const nx = -(hx * ca - hz * sa), nz = -(hx * sa + hz * ca);
  const dot = hx * nx + hz * nz;
  let rx = hx - 2 * dot * nx, rz = hz - 2 * dot * nz;
  const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
  const down = LEAVES.limbDown * u[3], flat = Math.sqrt(1 - down * down);
  v[0] = rx * flat * after; v[1] = -down * after; v[2] = rz * flat * after;
  return kind;
 }
 // Leaves and branches: turned by up to their angle, about a random side.
 const k = Math.min(LEAVES.slowTurn.max, Math.max(LEAVES.slowTurn.min, LEAVES.slowTurn.ref / speed));
 const theta = LEAVES.turn[kind] * k * u[2] * Math.PI / 180, phi = 2 * Math.PI * u[3];
 const dx = v[0] / speed, dy = v[1] / speed, dz = v[2] / speed;
 // Two directions square to the line of flight.
 let hx = 0, hy = 1, hz = 0;
 if (Math.abs(dy) > .9) { hx = 1; hy = 0; }
 let ax = dy * hz - dz * hy, ay = dz * hx - dx * hz, az = dx * hy - dy * hx;
 const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
 const bx = dy * az - dz * ay, by = dz * ax - dx * az, bz = dx * ay - dy * ax;
 const ct = Math.cos(theta), st = Math.sin(theta), cp = Math.cos(phi), sp = Math.sin(phi);
 v[0] = (dx * ct + (ax * cp + bx * sp) * st) * after;
 v[1] = (dy * ct + (ay * cp + by * sp) * st) * after;
 v[2] = (dz * ct + (az * cp + bz * sp) * st) * after;
 return kind;
}

// THE CROWNS FOR ONE FLIGHT. `trees` in the flight's frame; `key` the shot's
// key (shotKey); `keyOf(tree)` the tree's world key (treeKey by default).
// `step(old, p, v, om)` after each air step: adds this step's leaf depth to
// each crown the ball is now in, and changes v and om for every encounter.
// Returns the encounters of this step; `log` holds every one of the flight.
// m: the crown grid's cell. Each cell lists its crowns in the trees' own
// order, so the size never changes which crown is met first.
const CELL = 12;
// THE CROWNS OF A COURSE, found once: every tree's crown and a 24 m grid of
// them. Nothing in it belongs to one flight, so a caller may keep it for a
// course and pass it as `index` (physics.js keeps one per hole frame: a
// Redwood Coast course has 35,000 trees, and building this on every shot cost
// about 24 ms a shot, 1 December 2026).
export function crownIndex(trees) {
 const cells = new Map(), shapes = [];
 for (const t of trees || []) {
  const s = crownShape(t);
  if (!s) continue;
  shapes.push(s);
  for (let i = Math.floor((s.x - s.r) / CELL); i <= Math.floor((s.x + s.r) / CELL); i++)
   for (let j = Math.floor((s.z - s.r) / CELL); j <= Math.floor((s.z + s.r) / CELL); j++) {
    const c = i + ',' + j;
    if (!cells.has(c)) cells.set(c, []);
    cells.get(c).push(s);
   }
 }
 return {cells, shapes};
}
export function crowns(trees, {key = '', level = DEFAULT_LEVEL, keyOf = treeKey, index = null} = {}) {
 const L = levelOf(level), {cells, shapes} = index || crownIndex(trees);
 const state = new Map(), log = [];
 let active = [];
 function step(old, p, v, om) {
  const found = [], now = [];
  if (!cells.size) return found;
  const ds = Math.hypot(p[0] - old[0], p[1] - old[1], p[2] - old[2]);
  for (const s of cells.get(Math.floor(p[0] / CELL) + ',' + Math.floor(p[2] / CELL)) || []) {
   // Outside the crown's square is outside the crown (crownDepth would say
   // the same, slower).
   if (Math.abs(p[0] - s.x) > s.r || Math.abs(p[2] - s.z) > s.r) continue;
   const d = crownDepth(s, p[0], p[1], p[2]);
   if (d == null) continue;
   let st = state.get(s);
   if (!st || !st.inside) {
    const n = st ? st.n + 1 : 0, rng = seeded(`leaves|${key}|${keyOf(s.tree)}|${n}`);
    st = {inside: true, n, rng, tau: 0, next: expo(rng), count: 0};
    state.set(s, st);
   }
   now.push(st);
   st.tau += L.density[s.cls] * weightAt(d) * ds;
   while (st.tau >= st.next && st.count < LEAVES.maxEncounters) {
    const u = [st.rng(), st.rng(), st.rng(), st.rng()];
    const before = [v[0], v[1], v[2]];
    const kind = encounter(u, s.cls, d, v, om, L);
    const e = {kind, tree: s.tree, d, before, after: [v[0], v[1], v[2]], at: [p[0], p[1], p[2]]};
    found.push(e); log.push(e);
    st.next += expo(st.rng); st.count++;
   }
  }
  // Out of a crown since the last step: the next entry is a new crossing.
  for (const st of active) if (!now.includes(st)) st.inside = false;
  active = now;
  return found;
 }
 return {step, log, shapes};
}

// THE ODDS ALONG A FLIGHT, for the warning's words: the leaf depth `tau` the
// points pass through and the chance of meeting nothing, exp(-tau). The flight
// is cut into pieces of at most `piece` metres, each counted at its middle.
export function crownOdds(points, trees, level = DEFAULT_LEVEL, piece = .25) {
 const shapes = [];
 for (const t of trees || []) { const s = crownShape(t); if (s) shapes.push(s); }
 let tau = 0;
 const met = new Set();
 if (shapes.length && points?.length > 1) for (let i = 0; i + 1 < points.length; i++) {
  const a = points[i], b = points[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
  const n = Math.max(1, Math.ceil(len / piece)), ds = len / n;
  for (let k = 0; k < n; k++) {
   const f = (k + .5) / n, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, z = a.z + (b.z - a.z) * f;
   for (const s of shapes) {
    if (Math.abs(x - s.x) > s.r || Math.abs(z - s.z) > s.r) continue;
    const d = crownDepth(s, x, y, z);
    if (d == null) continue;
    tau += densityAt(s, d, level) * ds; met.add(s.tree);
   }
  }
 }
 return {tau, clean: Math.exp(-tau), crowns: met.size};
}
