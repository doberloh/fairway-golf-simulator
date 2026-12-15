// THE PAR 3 TEES (piece 6, part 3, steps 4 and 5; generator 142). Pure: no DOM, no three.js.
//
// The owner, 6 December 2026, in chat: "Make the par three tees a toggle when setting up a round.
// They should not render of not turned on". On the work page, 9 December 2026, how they look: "A:
// Markers only, on mown ground (nothing shows when off)"; who plays them: "A: The whole round:
// everyone plays the par 3 tees, par 3 on every hole". Generated courses keep their three tee sets;
// the par 3 tees are a fourth, used only by a round that has them on. The Builder's six sets are
// not touched, and a built course has no par 3 tees.
//
// TWO HALVES.
// - THE PLACE (generation, step 4): `shortTeePlace` picks, on every generated hole, one spot from
//   which the hole plays as a par 3 -- a short course inside the full one. It is data only
//   (`h.shortTee`, in the hole's own frame: x across, z along): no pad, no earthwork, no paint, so
//   the ground, the planting and every other draw are the same with it as without it. It is chosen
//   on the FINISHED course (course.js, at the end of `generateWorldSteps`), reading the world's own
//   surface, so "on mown ground, never on water, sand, rock, a green or another hole's ground" is
//   read from what the ball would actually find, not from a stand-in.
// - THE RULE (play, step 5): a round with `shortTees` on plays every hole from that place, par 3
//   on every hole, for every golfer. `parOf`, `teesOf` and `yardsOf` are the one place main.js,
//   the computer golfers and the scorecard read a hole's par, tees and yards through.
//
// Every number in SHORT_TEES is PLACED (docs/RESEARCH.md, *Part 3, the tees: the par 3 tees*).
import {teeOn} from './tees.js';

export const SHORT_PAR = 3;
// The marker colour (PLACED: orange, a colour no other set uses, seen on mown green grass).
export const SHORT_TEE_COLOUR = '#e8812b';
export const SHORT_TEES = {
 // How far from the green's centre a place may stand, in yards along the hole's line (PLACED:
 // a short-course hole of 80 to 150 yards; an 18 of about 1,800 to 2,300 yards).
 yards: [80, 150],
 // Candidates this many yards apart, from a drawn target out to both ends.
 step: 5,
 // The place's own ground: mown fairway on the line and this many metres to each side of it,
 // where its two markers stand.
 half: 2.5,
 // The line to the green walked every `sample` m; a crown nearer it than its radius plus
 // `treeClear` m blocks it.
 sample: 2, treeClear: .5,
 // The share of the green the place must see (landing-view.js, the green as the zone).
 seen: .5,
 // A place stands at least `pastRed` m ahead of the red tee's marker.
 pastRed: 10,
 // On a par 3 played from the red tee, the place stands `redAhead` m ahead of the red marker
 // where that is still on the tee, so the two pairs of markers do not stand on one spot.
 redAhead: 2,
};
const YARD = .9144;

// Yards from z to the green's centre along the hole's centre line, as course.js measures a tee's
// card yardage (metre steps; a square root, not Math.hypot).
export function lineYards(h, z) {
 let d = 0;
 for (let a = z; a < h.length; a += 1) {
  const b = Math.min(h.length, a + 1), dx = h.center(b) - h.center(a), dz = b - a;
  d += Math.sqrt(dx * dx + dz * dz);
 }
 return d / YARD;
}

// The z on the centre line `yards` from the green's centre, walking back from the green.
function zAtYards(h, yards) {
 const want = yards * YARD;
 let d = 0;
 for (let a = h.length; a > 0; a -= 1) {
  const b = Math.max(0, a - 1), dx = h.center(a) - h.center(b), dz = a - b, s = Math.sqrt(dx * dx + dz * dz);
  if (d + s >= want) return a - (want - d) / s * (a - b);
  d += s;
 }
 return null;
}

// Distance from point p to the segment a-b, all {x, z}.
function segmentGap(p, a, b) {
 const dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz;
 const u = L ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / L)) : 0;
 const ex = a.x + dx * u - p.x, ez = a.z + dz * u - p.z;
 return Math.sqrt(ex * ex + ez * ez);
}

// THE PLACE. `h`: a finished generated hole (its `center`, `length`, `green`, `par`, `par3Mow`,
// `tees`). `surface(x, z)`: the world's surface in the hole's own frame. `trees`: the standing
// trees near the hole in the hole's own frame ({x, z, r}). `seen(place)`: the share of the green
// seen from a place (0 to 1), or null to skip the check. `rng`: the hole's own stream
// (':par3-tees:<hole>'), one draw always.
//
// Returns {x, z, yards, rule}, `rule` saying which test it passed:
// - 'line': on mown fairway, the straight line to the green mown all the way (fairway, fringe,
//   green), no water, sand or tree on it, the green seen;
// - 'open': on mown fairway, no water, sand or tree on the line, the most green seen of those
//   (the line may cross semi-rough or rough);
// - 'carry': on mown fairway, but its line crosses water or sand (or a tree), the first clean of
//   trees preferred -- a par 3 over a hazard, as many real ones are;
// - 'red': the red tee (a par 3 of 150 yards or less from it, a par 3 with no fairway, or -- the
//   last resort -- a hole with no fairway spot in range at all).
// Null only for a hole with no tees at all (none is generated).
export function shortTeePlace(h, {rng, surface, trees = [], seen = null}) {
 const C = SHORT_TEES, u = rng();
 const red = teeOn(h.tees, 'red');
 const green = h.green ?? h.pin ?? {x: h.center(h.length), z: h.length};
 const redPlace = () => {
  if (!red) return null;
  const ahead = red.z + C.redAhead;
  const z = surface(red.x, ahead) === 'tee' ? ahead : red.z;
  return {x: red.x, z, yards: lineYards(h, z), rule: 'red'};
 };
 if (h.par === 3 && (h.par3Mow === 'none' || !red || lineYards(h, red.z) <= C.yards[1])) {
  const r = redPlace();
  if (r) return r;
 }
 const [lo, hi] = C.yards;
 const target = lo + (hi - lo) * u;
 const list = [target];
 for (let k = 1; k * C.step <= hi - lo; k++) {
  if (target + k * C.step <= hi) list.push(target + k * C.step);
  if (target - k * C.step >= lo) list.push(target - k * C.step);
 }
 const floor = red ? red.z + C.pastRed : 0;
 let best = null, carry = null;
 for (const yards of list) {
  const z = zAtYards(h, yards);
  if (z === null || z <= floor) continue;
  const x = h.center(z);
  // The place's own ground, and its two markers' ground across the line.
  const tx = h.center(Math.min(h.length, z + 1)) - x, tl = Math.sqrt(tx * tx + 1), px = 1 / tl, pz = -tx / tl;
  if (surface(x, z) !== 'fairway' || surface(x + px * C.half, z + pz * C.half) !== 'fairway' || surface(x - px * C.half, z - pz * C.half) !== 'fairway') continue;
  // The line to the green: nothing that swallows a ball, nothing standing in it.
  const dx = green.x - x, dz = green.z - z, span = Math.sqrt(dx * dx + dz * dz) || 1;
  let clear = true, mown = true;
  for (let d = C.sample; d < span; d += C.sample) {
   const s = surface(x + dx * d / span, z + dz * d / span);
   if (s === 'green') break;
   if (s === 'water' || s === 'sand') { clear = false; break; }
   if (s !== 'fairway' && s !== 'fringe') mown = false;
  }
  const place = {x, z};
  const blocked = trees.some(t => segmentGap(t, place, green) < (t.r ?? 2) + C.treeClear);
  // A carry: a place on fairway whose line crosses water or sand (as many real par 3s play), or
  // a tree. The first clean of trees wins over the first that is not.
  if (!clear || blocked) {
   if (!carry || (carry.blocked && !blocked)) carry = {x, z, blocked};
   continue;
  }
  const share = seen ? seen(place) : 1;
  if (mown && share >= C.seen) return {x, z, yards: lineYards(h, z), rule: 'line'};
  if (!best || share > best.share) best = {x, z, share};
 }
 if (best) return {x: best.x, z: best.z, yards: lineYards(h, best.z), rule: 'open'};
 if (carry) return {x: carry.x, z: carry.z, yards: lineYards(h, carry.z), rule: 'carry'};
 // No fairway spot in range at all: the red tee, the last resort (on a par 4 or 5 a long "par 3";
 // tests/short-tees counts these on generated courses and expects none).
 return redPlace();
}

// ---- the round --------------------------------------------------------------------------------
// Where a round may have them (PLACED, the plan's section 4.5): not the course of the week (its
// bests compare like with like), not a tour event (its field is drawn from the full course), not a
// built course (the owner: not unless asked) and not the range. A friend's challenge carries the
// switch from the code, so both play the same holes.
// Nor a round with a goal (Sudden death, Bogey-free nine: round-goals.js), which is the same test
// for everyone as the course of the week is (PLACED).
export function shortTeesAllowed({weekly = '', event = '', goal = '', built = false, range = false} = {}) {
 return !weekly && !event && !goal && !built && !range;
}
// Whether this hole is played from its par 3 tee in this round. A hole with no place (a built
// course, the range) plays as itself whatever the switch says, its par and its tees together.
export const shortOn = (hole, round) => !!(round?.shortTees && hole?.shortTee);
// The hole's par in this round.
export const parOf = (hole, round) => shortOn(hole, round) ? SHORT_PAR : hole?.par;
// The hole's tees in this round: its own, or -- with the par 3 tees on -- every set's name on the
// par 3 place, so whichever set a golfer carries (game.js `placeTee`, tees.js `teeOn`) they stand
// on it, and the round's own `tee` stays one of the six sets.
export function teesOf(hole, round) {
 if (!shortOn(hole, round)) return hole?.tees;
 const p = hole.shortTee, out = {};
 for (const k of Object.keys(hole.tees || {})) out[k] = {x: p.x, z: p.z, yards: p.yards, short: true};
 return out;
}
// The hole's yards from a set (the round's own when none is named) in this round.
export const yardsOf = (hole, round, tee = round?.tee) => teeOn(teesOf(hole, round), tee)?.yards;
// Everything a round reads of a hole at once.
export function roundHole(hole, round, tee = round?.tee) {
 const t = teeOn(teesOf(hole, round), tee);
 return {par: parOf(hole, round), yards: t?.yards, tee: t ? {x: t.x, z: t.z} : null, short: shortOn(hole, round)};
}
