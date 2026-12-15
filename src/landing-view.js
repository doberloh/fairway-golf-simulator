// WHERE A TEE SHOT COMES DOWN, AND HOW MUCH OF IT THE GOLFER CAN SEE FROM THE
// TEE (piece 6, part 1, step 1: docs/RESEARCH.md, *Piece 6: land first*).
//
// A pure module: no DOM, no three.js. It is ONE function for the bench's count
// and, later, for the hole finder that sites tees above their landing areas,
// so the two cannot drift (tools/metrics.mjs, the header: every metric imports
// its geometry from `src`).
//
// A tee shot is BLIND when none of its landing zone can be seen from the tee.
// That is a count, not a rule the generator obeys yet: step 1 changes nothing a
// player sees.
//
// `height` is always a world-space sampler `(x, z) => y`, as `sightline`'s
// `sample` is. Nothing here reads a world object, so the finder can call it on
// land that has no course on it yet.
import {fairwayWidth, greenDistance, TEE_EYE} from './course.js';
import {landingZones} from './markings.js';
import {teeOn} from './tees.js';

// The zone round a landing point (PLACED): 5 points along it, 10 m apart (so
// 40 m from first to last), and 3 across it -- the centre line and 0.8 of the
// fairway's half-width each side, so the side points stay on mown ground where
// the fairway's edge wanders.
const ALONG = [-20, -10, 0, 10, 20];
const ACROSS = .8;
// On a par 3 the zone is the green: a lattice over the green's own size, kept
// where it is on the putting surface (PLACED: 5 along at 0.35 of the green's
// size apart, 3 across at 0.5 of it).
const GREEN_ALONG = [-.7, -.35, 0, .35, .7];
const GREEN_ACROSS = [-.5, 0, .5];
// THE LINE OF SIGHT ENDS JUST ABOVE THE GROUND, AND STOPS SHORT OF IT (PLACED).
// A line drawn to a point exactly on the ground grazes it at the end, so any
// ripple in the last few metres would hide a ball sitting in plain view on a
// slope that faces the tee. The line is aimed 0.15 m above the ground (a
// ball is 0.043 m across; the rest stands for the height field's own
// roughness, the same 0.15 m `sightline` ignores), and the walk ends 4 m
// short of the ball.
const BALL_SEEN = .15, SHORT = 4;
// Sampled every 2 m from 2 m out, as `blind` in tools/metrics.mjs walks:
// `sightline` starts at 12 m, past its own pad, and so never looks at the
// ground just in front of a tee.
const STEP = 2;

// Which golfer a tee is played by, by the set it is (PLACED): the back tee
// (blue) a good player's drive, the middle (white) an average golfer's, the
// forward (red) an average golfer's drive measured from the red tee itself.
function golferOf(h, name) {
 const t = h.tees[name];
 if (t && t === teeOn(h.tees, 'blue')) return 'good';
 if (t && t === teeOn(h.tees, 'red') && t !== teeOn(h.tees, 'white')) return 'red';
 return 'average';
}

// The landing points for one tee, in the hole's own frame (`x` across, `z`
// along), with the zone's centre. `tee` is a set name, a key of `h.tees`.
export function landingZone(h, tee) {
 const t = h.tees[tee];
 if (!t) return null;
 if (h.par === 3) {
  // The green, from the hole's green centre, with the green's own shape
  // deciding which lattice points are on it (the centre always is).
  const c = h.green ?? h.pin ?? {x: h.center(h.length), z: h.length};
  const size = h.greenSize ?? 17, aspect = h.greenAspect ?? 1.17;
  const points = [];
  for (const a of GREEN_ALONG) for (const b of GREEN_ACROSS) {
   const p = {x: c.x + b * size * aspect, z: c.z + a * size};
   if ((a === 0 && b === 0) || greenDistance(h, p.x, p.z) <= 0) points.push(p);
  }
  return {at: {x: c.x, z: c.z}, points, golfer: 'green'};
 }
 const golfer = golferOf(h, tee);
 const zones = golfer === 'red'
  ? landingZones({center: h.center, length: h.length, tees: {red: t}})
  : landingZones(h);
 const z0 = golfer === 'good' ? zones.good : zones.average;
 const points = [];
 for (const dz of ALONG) {
  const z = Math.max(0, Math.min(h.length, z0 + dz)), c = h.center(z);
  points.push({x: c, z});
  const left = fairwayWidth(h, z, 0, -1), right = fairwayWidth(h, z, 0, 1);
  if (left > 0) points.push({x: c - left * ACROSS, z});
  if (right > 0) points.push({x: c + right * ACROSS, z});
 }
 return {at: {x: h.center(z0), z: z0}, points, golfer};
}

// Can the golfer see this point from this eye? Walked like `sightline`: along
// the straight line in the hole's own frame, ground far outside the corridor
// ignored (a dogleg's line to its landing area crosses the rough at the
// corner, and the woods beyond the corridor are not what hides the ball).
function seen(h, tee, eyeY, p, height) {
 const pw = h.toWorld(p), target = height(pw.x, pw.z) + BALL_SEEN;
 // A square root, not Math.hypot: hypot's last bit differs between engines
 // and this span bounds the walk (hole-finder.js, SAME HOLES IN EVERY ENGINE).
 const dx = p.x - tee.x, dz = p.z - tee.z, span = Math.sqrt(dx * dx + dz * dz) || 1;
 const wide = (h.settings?.semiRough ?? 6) + 45;
 for (let d = STEP; d < span - SHORT; d += STEP) {
  const u = d / span, lx = tee.x + (p.x - tee.x) * u, lz = tee.z + (p.z - tee.z) * u;
  const centre = h.center(lz), half = fairwayWidth(h, lz, 0, Math.sign(lx - centre) || 1);
  if (half && Math.abs(lx - centre) > half + wide) continue;
  const q = h.toWorld({x: lx, z: lz});
  if (height(q.x, q.z) > eyeY + (target - eyeY) * u) return false;
 }
 return true;
}

// How much of a tee's landing zone the golfer sees: `share` of the `n` zone
// points, `visible` of them seen, the ground at the tee (`teeY`) and at the
// zone's centre (`landY`). `eyeY` defaults to the tee's ground plus TEE_EYE.
export function landingView(h, tee, eyeY, height) {
 const t = h.tees[tee], zone = landingZone(h, tee);
 if (!zone) return null;
 const tw = h.toWorld(t), teeY = height(tw.x, tw.z);
 const eye = eyeY ?? teeY + TEE_EYE;
 const aw = h.toWorld(zone.at), landY = height(aw.x, aw.z);
 let visible = 0;
 for (const p of zone.points) if (seen(h, t, eye, p, height)) visible++;
 const n = zone.points.length;
 return {share: n ? visible / n : 0, visible, n, teeY, landY, zone};
}

// The steepest slope of the ground over a zone's points, as a fraction (0.1
// is 10%). Central differences 1.5 m each way, as the bench's `normalAt`
// (PLACED: wide enough to step over the height field's own grain).
export function slopeAt(height, x, z, e = 1.5) {
 const gx = (height(x + e, z) - height(x - e, z)) / (2 * e);
 const gz = (height(x, z + e) - height(x, z - e)) / (2 * e);
 return Math.sqrt(gx * gx + gz * gz);
}
// `keep(q, p)` (optional) chooses which points count, given each point in the
// world (`q`) and in the hole's frame (`p`): the bench keeps only the mown
// ground a drive is meant to land on, read from the world's own surface, so
// this module never needs a world. Returns -1 when no point is kept.
export function zoneSlope(h, zone, height, keep = null) {
 let worst = -1;
 for (const p of zone.points) {
  const q = h.toWorld(p);
  if (keep && !keep(q, p)) continue;
  worst = Math.max(worst, slopeAt(height, q.x, q.z));
 }
 return worst;
}

// The fall of the land across a green's site, as a fraction: the plane through
// the ground at the green's rim, along the hole and across it, at the green's
// own size from its centre (PLACED: one green size, `greenSize`, about the
// green's radius). Pass the land before the green was shaped to judge
// the site rather than the green built on it.
export function greenSiteSlope(h, height) {
 const c = h.green ?? h.pin, r = h.greenSize ?? 17;
 const at = (dx, dz) => {const q = h.toWorld({x: c.x + dx, z: c.z + dz}); return height(q.x, q.z);};
 const gx = (at(r, 0) - at(-r, 0)) / (2 * r), gz = (at(0, r) - at(0, -r)) / (2 * r);
 return Math.sqrt(gx * gx + gz * gz);
}
