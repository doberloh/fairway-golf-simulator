// A TREE IN THE WAY OF THE SHOT (Fairway 1.0, 30 November 2026; the owner:
// "we need to make it clear if the tree is in between the ball and the aim
// point so users dont make mistakes").
//
// Given the shot's flight with its height and the course's trees, which tree
// does the flight meet first, where, and how:
//   trunk  the flight passes within the trunk's radius, the ball's and a
//          margin of the pole, below the tree's top: the ball will probably
//          stop or turn there. Only trunks are solid in this game (physics.js:
//          every tree is a pole of `trunkRadius` from its foot to its top).
//   crown  the flight goes through the crown, clear of the pole: the leaves
//          may slow or stop the ball (leaves.js, since 1 December 2026). The
//          crown is leaves.js's own shape (`crownShape`, `crownDepth`), the
//          one the physics flies through, so a punch under the branches is
//          not warned and a ball the leaves touch is a ball that was.
// Both are reported; how each is shown is the interface's business.
//
// A PICTURE OF THE SHOT, NOT A FORECAST, as the curved aim line is (main.js
// `shapeTrack`): the flight is the club's swing flown once on level ground in
// still air (swing-meter.js `previewFlight`), turned onto the aim and scaled to
// the circle (`flightOnHole`). Wind and slope are left out, and so is the
// spread of a real swing -- which is what the trunk's margin is for.
//
// Pure: no DOM, no three.js. tests/flight-trees.test.mjs.
import {R} from './aero.js';
import {trunkRadius} from './physics.js';
import {crownShape, crownDepth} from './leaves.js';

// PLACED: how far either side of the pole a flight still counts as meeting
// it (a swing's spread, the ball's bounce off a limb), and the smallest plant
// asked about (a bush under 2 m is never "in the way" of a shot in the air).
export const FLIGHT_TREES = Object.freeze({trunkMargin: .75, minHeight: 2});
// WHICH KINDS THE PLAYER IS SHOWN -- the one place this is decided (the
// coordinator, 30 November 2026: the owner will decide later whether leaves
// should warn at all). PLACED: both. A trunk is a strong warning, a crown a
// quiet note (round-hud.js `treeWayText`, tree-way.js).
export const TREE_WAY_SHOWN = Object.freeze({trunk: true, crown: true});
// The verdict as shown: the first tree when its kind is shown; with crowns
// not shown, the first trunk beyond it; else null.
export function treeWayShown(hit, shown = TREE_WAY_SHOWN) {
 if (!hit) return null;
 if (shown[hit.kind]) return hit;
 if (shown.trunk && hit.trunk) return {tree: hit.trunk.tree, kind: 'trunk', at: hit.trunk.at, along: hit.trunk.along, trunk: hit.trunk};
 return null;
}

// The level-ground flight (swing-meter.js previewFlight, aim-0 frame, ball
// centre heights) laid on the hole: turned onto `aim` (degrees, the hole's
// own bearing convention), its length scaled to `range` (metres) as the aim
// line's is -- and its height by the same factor, PLACED: a shorter swing to
// the circle flies lower as well as shorter -- standing on `ground`, the
// ball's own ground height. Points come back in the hole's frame, like the
// ball's position `origin`.
export function flightOnHole(flight, {origin, aim, range, ground = 0}) {
 if (!flight?.length) return [];
 const end = flight.at(-1), k = range / Math.max(1, Math.hypot(end.x, end.z));
 const a = aim * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
 return flight.map(p => ({x: origin.x + (p.x * ca + p.z * sa) * k, y: ground + p.y * k, z: origin.z + (-p.x * sa + p.z * ca) * k}));
}

// Where a segment a -> b (flat) first comes within `radius` of (cx, cz):
// the span [s0, s1] of its parameter inside the circle, or null.
function inside(a, b, cx, cz, radius) {
 const dx = b.x - a.x, dz = b.z - a.z, ox = a.x - cx, oz = a.z - cz;
 const A = dx * dx + dz * dz, B = 2 * (ox * dx + oz * dz), C = ox * ox + oz * oz - radius * radius;
 if (A < 1e-12) return C <= 0 ? [0, 1] : null;
 const disc = B * B - 4 * A * C;
 if (disc < 0) return null;
 const q = Math.sqrt(disc), s0 = Math.max(0, (-B - q) / (2 * A)), s1 = Math.min(1, (-B + q) / (2 * A));
 return s0 <= s1 ? [s0, s1] : null;
}
// The first parameter in [s0, s1] at which the segment's height is between
// `low` and `high` (it is straight, so this is a clip of one line), or null.
function heightIn(a, b, s0, s1, low, high) {
 const dy = b.y - a.y, y0 = a.y + dy * s0, y1 = a.y + dy * s1;
 if (Math.min(y0, y1) > high || Math.max(y0, y1) < low) return null;
 if (y0 <= high && y0 >= low) return s0;
 // Entering the band partway along: where it crosses the edge it came from.
 const edge = y0 > high ? high : low;
 return Math.abs(dy) < 1e-9 ? s0 : Math.min(s1, Math.max(s0, (edge - a.y) / dy));
}

// The first parameter in [s0, s1] at which the segment is inside the crown
// (leaves.js's shape), stepped every 25 cm, or null.
function inCrown(a, b, s0, s1, crown) {
 const len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) * (s1 - s0), n = Math.max(1, Math.ceil(len / .25));
 for (let k = 0; k <= n; k++) {
  const s = s0 + (s1 - s0) * k / n;
  if (crownDepth(crown, a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s, a.z + (b.z - a.z) * s) != null) return s;
 }
 return null;
}

// The first tree the flight meets: {tree, kind: 'trunk' | 'crown', at: {x, y,
// z}, along: metres flown over the ground to it, trunk: the first trunk the
// flight meets, this tree's or one beyond it (null when none)}; or null when
// the way is clear. `points`: the flight in one frame with the trees (the
// hole's, from flightOnHole, with trees from course.toLocal; or both in the
// world). A tree whose pole the flight starts inside -- the ball against its
// trunk -- is left out: the swing is played away from it.
export function treeInFlight(points, trees, rules = FLIGHT_TREES) {
 if (!points || points.length < 2 || !trees?.length) return null;
 // Only the trees whose crown can reach the flight's own box.
 let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
 for (const p of points) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
 const start = points[0], near = [];
 for (const t of trees) {
  if (!((t.h ?? 0) >= rules.minHeight)) continue;
  const pole = trunkRadius(t) > 0 ? trunkRadius(t) + R + rules.trunkMargin : 0, crown = crownShape(t), reach = Math.max(crown?.r ?? 0, pole);
  if (t.x + reach < x0 || t.x - reach > x1 || t.z + reach < z0 || t.z - reach > z1) continue;
  if (pole && Math.hypot(start.x - t.x, start.z - t.z) < trunkRadius(t) + R) continue;
  near.push({t, pole, crown});
 }
 if (!near.length) return null;
 let first = null, trunk = null, flown = 0;
 for (let i = 0; i + 1 < points.length && !(first && trunk); i++) {
  const a = points[i], b = points[i + 1], len = Math.hypot(b.x - a.x, b.z - a.z);
  let best = null, bestTrunk = null;
  for (const n of near) {
   const t = n.t, foot = t.y ?? 0, top = foot + t.h;
   if (n.pole && !trunk) {
    const span = inside(a, b, t.x, t.z, n.pole), s = span && heightIn(a, b, span[0], span[1], foot, top);
    if (s != null && (!bestTrunk || s < bestTrunk.s)) bestTrunk = {t, s};
   }
   if (!first && n.crown) {
    const span = inside(a, b, t.x, t.z, n.crown.r), s = span && inCrown(a, b, span[0], span[1], n.crown);
    if (s != null && (!best || s < best.s)) best = {t, s};
   }
  }
  const point = s => ({x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s, z: a.z + (b.z - a.z) * s});
  if (bestTrunk && !trunk) trunk = {tree: bestTrunk.t, at: point(bestTrunk.s), along: flown + len * bestTrunk.s};
  // The first tree met is the first crown or trunk met, whichever comes
  // first: under a crown's base the pole is met with no leaves before it.
  if (!first) {
   const crownS = best ? best.s : Infinity, trunkS = bestTrunk ? bestTrunk.s : Infinity;
   if (crownS <= trunkS && best) first = {tree: best.t, s: best.s};
   else if (bestTrunk) first = {tree: bestTrunk.t, s: bestTrunk.s};
   if (first) first = {tree: first.tree, at: point(first.s), along: flown + len * first.s};
  }
  flown += len;
 }
 if (!first) return null;
 // The first tree is a trunk when the flight also meets its own pole.
 const kind = trunk && trunk.tree === first.tree ? 'trunk' : 'crown';
 return {tree: first.tree, kind, at: kind === 'trunk' ? trunk.at : first.at, along: kind === 'trunk' ? trunk.along : first.along, trunk};
}
