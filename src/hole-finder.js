// FINDING THE HOLES ON THE LAND (piece 6, part 1, step 5; the build plan is
// docs/studies/fairway-1-0/PIECE-6-PART-1-PLAN.md, local, sections 1.3-1.6
// and step 5). The land is made first (land-shape.js) and read (land-read.js);
// this module finds where each planned hole lies on it: its tee, the bearing
// of its chord and its shape (up to two corners, course-plan.js
// `shapedCenter`), so that the line's ARC is the planned yards exactly.
//
// UNWIRED: nothing in the game calls it yet. Its result has the form the
// wiring step needs to hand generateWorld in place of routing.js's: `placed[i]`
// with `origin` (the back tee, world), `rot` (routing.js `placeHole`'s
// rotation: the chord's bearing, atan2(x, z)), `points` (the corridor's discs)
// and `green`/`pin` (the green's centre), plus `shift`, `halfX`, `halfZ` and
// `footprint` (null: the footprint is not used on a land-first course), and
// `found[i]` = {shape: {corners}, teeBase, greenBase, patches, forced, ...},
// what `generateCourse(s, i, found[i])` takes. `origin` and `green` are in
// the LAND MODEL's coordinates; the wiring places each hole at `origin -
// shift` and moves the model by `shift` (land-shape.js `moved`).
//
// THE SEARCH (plan 1.6, approach A): a beam search, hole by hole. For each
// beam state: the K best tee sites within a walk of the last green (the
// first hole's near the box's centre), B bearings, S shapes; each line built
// to the planned arc, tested against the holes already laid (routing.js's
// disc test, through a penetration field), the sea and the rock, scored from
// the read grids, the best few checked for a blind tee shot with
// landing-view.js; the beam keeps the best states by running cost. The
// fallback ladder, one rung a hole, recorded in `found[i].forced`:
//   1 the walk widened to 200 m and the tee sites to 12;
//   2 the climb cap relaxed 1.5 times;
//   3 random placements of the plan's own template line (routing.js:134-149),
//     only the collision, sea, rock and box tests;
//   4 (the whole course) the search box grown by 25% and the search rerun once;
//   5 a hole pushed to the side (routing.js:187).
//
// Deterministic and bounded: fixed loop counts, typed arrays, every draw from
// course-plan.js `rng` on streams of its own (`seed + ':find:...'`), ties
// broken by order of generation. The same settings give the same holes to the
// byte, in any worker. EVERY WEIGHT AND LIMIT HERE IS PLACED unless it names
// routing.js, where it is that file's own number.
import {rng, planCourse, shapedCenter, SHAPE_TURN_MAX} from './course-plan.js';
import {sampleGrid, crossSlopeAt, readLand, READ_CELL} from './land-read.js';
import {landModel} from './land-shape.js';
import {rangeShareOf} from './landforms.js';
import {landingView} from './landing-view.js';
import {landingZones} from './markings.js';

const YARD = .9144;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- the numbers
export const FIND = {
 K: 6, // tee sites a state tries (plan 1.6). PLACED
 K_FIRST: 12, // the first hole's, near the box's centre. PLACED
 FIRST_REACH: .35, // the first tee within this share of R from the centre (plan 1.3). PLACED
 SITE_GAP: 20, // metres between two tee sites a state tries. PLACED
 B: 24, // bearings (plan 1.6). PLACED
 BEAM: 8, // states kept (plan 1.6 said 3-4; at 4, 14 holes in 108 on Classic Parkland needed a fallback). PLACED
 KEEP: 2, // children a state may hand on (at 4 the beam fell to one lineage and walked into corners). PLACED
 W_ROOM: 250, ROOM_R: 30, // the share of the ground round a green with no room for a 30 m corridor: the next tee's. PLACED
 VIEW: 8, // candidates a state checks with landing-view (plan: 30; 8 for time). PLACED
 WALK: [25, 120], // metres from the last green to the next tee, times `spread` (plan 1.6). PLACED
 WALK_WIDE: 200, // rung 1 (plan 1.6). PLACED
 K_WIDE: 12, // rung 1 (plan 1.6). PLACED
 CLIMB: 10, // metres a hole may climb above its tee (plan step 5). PLACED
 CLIMB_RELAX: 1.5, // rung 2 (plan 1.6). PLACED
 STEP: 16, // metres between a corridor's discs (routing.js:54). routing.js
 TEE_R: 10, // the tee's disc (routing.js:54). routing.js
 GREEN_SIZE: 13.5, // a green's radius for its disc: the upper half of holeLine's 10-15 m. PLACED
 GREEN_ASPECT: 1.2, // and its aspect, the upper part of .95-1.33. PLACED
 WIDTH_K: 1, // a fairway's half-width as `width`/2 times this (its edges run .42-1.85, mean 1; 1.25 packed too loosely: the 17th of 18 found no room). PLACED
 W_SNUG: 1.5, SNUG_MAX: 60, // a metre of open ground between a line and the laid holes, past the gap, to 60 m: holes pack beside each other. PLACED
 SHORE: 25, // metres kept off the sea (plan 1.3). PLACED
 TEMPLATE_TRIES: 150, // rung 3 (routing.js:133). routing.js
 // The cost, in routing.js's units (metres of walk); lower is better.
 W_WALK: .9, // routing.js:152. routing.js
 W_TEE: 260, W_LAND: 320, W_GREEN: 300, // the site scores, each 0..1. PLACED
 W_UP: 18, W_DOWN: 3, // a metre climbed, a metre fallen along the line: climb gently, descend steeply (research Q4). PLACED
 W_CREST: 60, // a metre of ground above the tee's sightline to its landing. PLACED
 W_BLIND: 400, // a blind tee shot past the `blindTees` quota. PLACED
 W_CROSS: 2000, CROSS_OK: .03, // the landing's cross-slope past 3%, per unit. PLACED
 W_DRAIN: 150, // a run of three or more discs along a main flow line, with rivers or creeks. PLACED
 DRAIN_Q: .995, // a main flow line: the top half-percent of the box's flow. PLACED
 W_HOME: .45, W_NEAR: .05, // the last three holes of each nine pulled to the first tee; the rest to the box's middle (routing.js:150). routing.js
 W_DOG: 120, // a bent hole more or fewer than `doglegs` asks, so far. PLACED
 W_SHORE: 300, SHORE_NEAR: 150, // a links hole running along the coast within 150 m of it. PLACED
 HUG_SHARE: .85, HUG_WEIGHT: 900, HUG_REACH: 22, // Desert Mountain's ranges (routing.js:45). routing.js
 MOUNT_CLEAR: .02, // a range share that is rock to a hole (routing.js:39). routing.js
 W_AREA: 1 / 1800, // the finished course's bounding box, square metres (routing.js:192). routing.js
};

// ---------------------------------------------------------------- shapes
// The shapes a hole may take (plan 1.6: straight, one bend either way, two
// bends, an S; at most 8). `doglegAngle` caps a corner's turn, `doglegPosition`
// centres the first corner. A par 3 is straight.
function shapesFor(par, s) {
 const T = Math.min(SHAPE_TURN_MAX, Math.max(0, s.doglegAngle ?? 45) * Math.PI / 180), at = clamp((s.doglegPosition ?? 55) / 100, .2, .86);
 const out = [{corners: []}];
 if (par === 3 || T <= 0) return out;
 const a1 = clamp(at - .2, .2, .86), a2 = clamp(at + .2, .2, .86); // two corners .4 of the chord apart. PLACED
 out.push({corners: [{at, turn: T}]}, {corners: [{at, turn: -T}]},
  {corners: [{at, turn: .55 * T}]}, {corners: [{at, turn: -.55 * T}]}, // a gentle bend. PLACED .55
  {corners: [{at: a1, turn: .7 * T}, {at: a2, turn: -.7 * T}]}, {corners: [{at: a1, turn: -.7 * T}, {at: a2, turn: .7 * T}]}, // an S. PLACED .7
  {corners: [{at: a1, turn: .6 * T}, {at: a2, turn: .6 * T}]}); // a double dogleg. PLACED .6
 return out;
}

// One hole's line for a shape, in its own frame: the chord for the planned
// arc, the centre line and the corridor's discs (routing.js:54-57: the tee
// 10 m, the green's disc and fringe and semi-rough near the end, the fairway's
// half-width and semi-rough between, a disc on the green's centre).
function lineFor(planned, shape, s, bio) {
 const A = planned.yards * YARD, unit = shapedCenter(1, shape.corners), L = A / unit.unitArc;
 const line = shapedCenter(L, shape.corners);
 const gs = (s.greenScale ?? 100) / 100, greenR = FIND.GREEN_SIZE * gs * FIND.GREEN_ASPECT * 1.2 + (s.fringe ?? 2) + (s.semiRough ?? 6);
 const half = (s.width ?? 38) / 2 * (bio.fairwayScale ?? 1) * FIND.WIDTH_K, rw = half + (s.semiRough ?? 6);
 const pts = [];
 for (let z = 0; z <= L + 1; z += FIND.STEP) pts.push({x: line.center(z), z, r: z < 18 ? FIND.TEE_R : z > L - 28 ? greenR : rw});
 pts.push({x: 0, z: L, r: greenR});
 return {shape: {corners: line.corners}, L, arc: line.arc, center: line.center, pts, greenR, half, bent: line.corners.length > 0};
}

// A hole as landing-view.js reads one, without a course: the back tee
// (named blue) at the tee, the line, a fairway `half` wide each side.
export function pseudoHole(entry, s, bio) {
 const {L, center, rot, origin, par} = entry, c = Math.cos(rot), sn = Math.sin(rot);
 const half = entry.half ?? (s.width ?? 38) / 2 * (bio?.fairwayScale ?? 1);
 return {par, length: L, center, tees: {blue: {x: 0, z: 0}}, settings: s, mowStart: 22,
  leftWidth: () => half, rightWidth: () => half, width: () => half,
  green: {x: 0, z: L}, greenSize: FIND.GREEN_SIZE, greenAspect: FIND.GREEN_ASPECT, phase: 0,
  toWorld: p => ({x: origin.x + p.x * c + p.z * sn, z: origin.z - p.x * sn + p.z * c})};
}

// ---------------------------------------------------------------- the field of laid holes
// For every read cell, the most any laid disc reaches past it: max over discs
// q of (r_q + gap - |cell - q|), -Infinity where none reaches. A disc p
// collides with a laid one when this exceeds -r_p (routing.js:147's test,
// |p - q| < r_p + r_q + gap), read conservatively half a cell's diagonal.
const REACH_MAX = 60; // metres past a laid disc the field is written: more than any disc's radius. PLACED
function layDiscs(M, read, pts, gap) {
 const {x0, z0, cell, nx, nz} = read;
 for (const q of pts) {
  const R = q.r + gap + REACH_MAX, i0 = Math.max(0, Math.floor((q.x - R - x0) / cell)), i1 = Math.min(nx - 1, Math.ceil((q.x + R - x0) / cell));
  const j0 = Math.max(0, Math.floor((q.z - R - z0) / cell)), j1 = Math.min(nz - 1, Math.ceil((q.z + R - z0) / cell));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
   const v = q.r + gap - Math.hypot(x0 + i * cell - q.x, z0 + j * cell - q.z), k = j * nx + i;
   if (v > M[k]) M[k] = v;
  }
 }
}

// ---------------------------------------------------------------- the finder
// `ctx`: {plan, model, read, s, bio}; `opts.forcedAll` a rung every hole
// carries (4, when the box was grown); `opts.pushAside` allows rung 5.
// Returns {placed, found, cost, failedAt} (failedAt -1 when every hole was laid).
export function findHoles(ctx, opts = {}) {
 const {plan, model, read, s, bio} = ctx, n = plan.holes.length, box = read.box;
 const spread = bio.spread || 1, gap = (s.spacing ?? 18) + (spread - 1) * 50; // routing.js:29
 const {x0, z0, cell, nx, nz} = read, N = nx * nz;
 const cx = (box.x0 + box.x1) / 2, cz = (box.z0 + box.z1) / 2, R = model.searchBox.R;
 const slack = cell * .7072;
 // Rock: the ranges' own share (routing.js:39), baked on the read grid.
 const share = rangeShareOf(bio.landform, s.seed);
 const shareGrid = share ? new Float32Array(N) : null;
 if (share) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) shareGrid[j * nx + i] = share(x0 + i * cell, z0 + j * cell);
 const shareAt = (x, z) => sampleGrid(read, shareGrid, x, z);
 // The sea: the coast's line, the sea from half its fall, kept SHORE metres off.
 const coast = model.coast, seaLimit = coast ? z => coast.at(z) + coast.shore * .5 - FIND.SHORE : null;
 // Main flow lines, with rivers or creeks.
 let flowTop = Infinity;
 if ((s.rivers ?? 0) + (s.creeks ?? 0) > 0) {
  const v = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * cell, z = z0 + j * cell; if (x >= box.x0 && x <= box.x1 && z >= box.z0 && z <= box.z1) v.push(read.flow[j * nx + i]); }
  const f = Float32Array.from(v).sort(); flowTop = f[Math.floor(FIND.DRAIN_Q * (f.length - 1))];
 }
 // Who wants a range's side (routing.js:45, its own stream).
 const hugRng = share ? rng(s.seed + ':find:hug') : null, wantsHug = plan.holes.map(() => share ? hugRng() < FIND.HUG_SHARE : false);
 const pull = bio.routeParallel || null;
 const blindQuota = Math.floor((s.blindTees ?? 0) / 100 * n);
 const dogShare = (s.doglegs ?? 65) / 100;
 const lines = plan.holes.map(p => shapesFor(p.par, s).map(sh => lineFor(p, sh, s, bio)));
 const H = read.height, hAt = (x, z) => sampleGrid(read, H, x, z);
 const nineEnd = i => n >= 18 ? (i < 9 ? 8 : 17) : n - 1;

 const world = (line, T, b) => {
  const c = Math.cos(b), sn = Math.sin(b);
  return line.pts.map(p => ({x: T.x + p.x * c + p.z * sn, z: T.z - p.x * sn + p.z * c, r: p.r}));
 };
 // Hard tests: inside the box, off the laid holes, off the sea, off the rock.
 // Why a line does not fit (a short word), or '' when it does.
 const misfit = (pts, M) => {
  for (const p of pts) {
   if (p.x < box.x0 || p.x > box.x1 || p.z < box.z0 || p.z > box.z1) return 'box';
   const i = Math.round((p.x - x0) / cell), j = Math.round((p.z - z0) / cell);
   if (i < 0 || j < 0 || i >= nx || j >= nz) return 'box';
   if (M[j * nx + i] + slack > -p.r) return 'hole';
   if (seaLimit && p.x + p.r > seaLimit(p.z)) return 'sea';
   if (shareGrid && shareAt(p.x, p.z) > FIND.MOUNT_CLEAR) return 'rock';
  }
  return '';
 };
 const fits = (pts, M) => !misfit(pts, M);
 // A range within HUG_REACH of the rough on either side, as a share of the
 // line (routing.js:46).
 const hugOf = pts => {
  let k = 0, m = 0;
  for (let q = 1; q < pts.length - 2; q++) {
   const a = pts[q - 1], c = pts[q + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, ux = dz / l, uz = -dx / l, p = pts[q], o = p.r + FIND.HUG_REACH;
   m++; if (shareAt(p.x + ux * o, p.z + uz * o) > .35 || shareAt(p.x - ux * o, p.z - uz * o) > .35) k++;
  }
  return m ? k / m : 0;
 };

 // The cheap score of one placed line: its cost before the blind check.
 const scoreLine = (i, line, T, b, pts, st, climbCap) => {
  const planned = plan.holes[i], c = Math.cos(b), sn = Math.sin(b);
  const at = (x, z) => ({x: T.x + x * c + z * sn, z: T.z - x * sn + z * c});
  const hT = hAt(T.x, T.z);
  // Along the line: the climb (hard cap), up and down, drainage runs.
  let top = -Infinity, up = 0, down = 0, prev = hT, run = 0, runs = 0;
  for (let q = 1; q < pts.length - 1; q++) {
   const p = pts[q], y = hAt(p.x, p.z);
   if (y > top) top = y;
   if (y > prev) up += y - prev; else down += prev - y;
   prev = y;
   if (flowTop < Infinity) { if (sampleGrid(read, read.flow, p.x, p.z) >= flowTop) { run++; if (run === 3) runs++; } else run = 0; }
  }
  if (top - hT > climbCap) return null;
  const g = at(0, line.L);
  let cost = -FIND.W_TEE * sampleGrid(read, read.teeSite, T.x, T.z) - FIND.W_GREEN * sampleGrid(read, read.greenSite, g.x, g.z)
   + FIND.W_UP * up + FIND.W_DOWN * down + FIND.W_DRAIN * runs;
  // The landing areas (par 4 and 5): the good and the average drive, and a par
  // 5's second; their site score, and the cross-slope at the good drive.
  let crest = 0;
  if (planned.par !== 3) {
   const zones = landingZones({center: line.center, length: line.L, tees: {blue: {x: 0, z: 0}, white: {x: 0, z: 0}}});
   const zs = [zones.good, zones.average];
   if (planned.par === 5) zs.push(Math.min(line.L - 110, zones.good + 200)); // a par 5's second landing. PLACED
   let land = 0;
   for (const z of zs) { const p = at(line.center(z), z); land += sampleGrid(read, read.landingSite, p.x, p.z); }
   cost -= FIND.W_LAND * land / zs.length;
   const zg = zones.good, lp = at(line.center(zg), zg), dx = (line.center(zg + 2) - line.center(zg - 2)) / 4;
   const wx = dx * c + sn, wz = -dx * sn + c;
   cost += FIND.W_CROSS * Math.max(0, crossSlopeAt(read, lp.x, lp.z, Math.atan2(wx, wz)) - FIND.CROSS_OK);
   // The crest: ground above the straight sightline from the eye to the ball.
   const eye = hT + 1.6, yL = hAt(lp.x, lp.z) + .15, span = Math.hypot(lp.x - T.x, lp.z - T.z);
   for (let d = 10; d < span - 4; d += 10) { const u = d / span, y = hAt(T.x + (lp.x - T.x) * u, T.z + (lp.z - T.z) * u), over = y - (eye + (yL - eye) * u); if (over > crest) crest = over; }
   cost += FIND.W_CREST * crest;
  } else {
   cost -= FIND.W_LAND * .5; // a par 3 has no landing area: the middle of the range. PLACED
  }
  // Course terms: the walk, the pull home or to the middle, the dogleg share.
  const walk = st.last ? Math.hypot(T.x - st.last.x, T.z - st.last.z) : 0;
  cost += FIND.W_WALK * walk;
  const end = pts[pts.length - 1];
  cost += i >= nineEnd(i) - 2 && st.first ? FIND.W_HOME * Math.hypot(end.x - st.first.x, end.z - st.first.z) : FIND.W_NEAR * Math.hypot(end.x - cx, end.z - cz);
  if (planned.par !== 3) {
   const c0 = st.long, b0 = st.bent, c1 = c0 + 1, b1 = b0 + (line.bent ? 1 : 0);
   cost += FIND.W_DOG * (Math.abs(b1 - dogShare * c1) - Math.abs(b0 - dogShare * c0));
  }
  // A links: beside an earlier hole (routing.js:157-165), and along the coast.
  if (pull && st.holes.length) {
   const dx = end.x - pts[0].x, dz = end.z - pts[0].z, dl = Math.hypot(dx, dz) || 1, mid = pts[Math.floor(pts.length / 2)];
   const partner = i >= Math.ceil(n / 2) ? n - 1 - i : -1;
   for (let j = 0; j < st.holes.length; j++) {
    const prev = st.holes[j], px = prev.green.x - prev.origin.x, pz = prev.green.z - prev.origin.z, pl = Math.hypot(px, pz) || 1;
    if (Math.abs((dx * px + dz * pz) / (dl * pl)) < .8) continue;
    let near = Infinity; for (const q of prev.points) near = Math.min(near, Math.hypot(q.x - mid.x, q.z - mid.z) - q.r - mid.r);
    if (near < pull.gap) { cost -= pull.weight * (j === partner ? 2 : 1); break; }
   }
  }
  if (coast) {
   let k = 0; for (const p of pts) if (seaLimit(p.z) - p.x < FIND.SHORE_NEAR) k++;
   cost -= FIND.W_SHORE * (k / pts.length) * Math.abs(Math.cos(b));
  }
  if (wantsHug[i]) cost -= FIND.HUG_WEIGHT * hugOf(pts);
  // Snug: the open ground left between this line and the laid holes.
  if (st.holes.length) {
   let open = 0;
   for (const p of pts) { const k = Math.round((p.z - z0) / cell) * nx + Math.round((p.x - x0) / cell), m = st.M[k]; open += m === -Infinity ? FIND.SNUG_MAX : Math.min(FIND.SNUG_MAX, Math.max(0, -m - p.r)); }
   cost += FIND.W_SNUG * open / pts.length;
  }
  return {cost, walk, crest, hT};
 };

 // Tee sites for a state: the best `K` read cells by tee score within the
 // walk, SITE_GAP apart, off the laid holes; ties by index.
 const teeSites = (st, K, walkMax) => {
  const c0 = st.last ?? {x: cx, z: cz}, rMax = st.last ? walkMax * spread : FIND.FIRST_REACH * R, rMin = st.last ? FIND.WALK[0] : 0;
  const i0 = Math.max(0, Math.floor((c0.x - rMax - x0) / cell)), i1 = Math.min(nx - 1, Math.ceil((c0.x + rMax - x0) / cell));
  const j0 = Math.max(0, Math.floor((c0.z - rMax - z0) / cell)), j1 = Math.min(nz - 1, Math.ceil((c0.z + rMax - z0) / cell));
  const cand = [];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
   const x = x0 + i * cell, z = z0 + j * cell, d = Math.hypot(x - c0.x, z - c0.z), k = j * nx + i;
   if (d > rMax || d < rMin || x < box.x0 || x > box.x1 || z < box.z0 || z > box.z1) continue;
   if (st.M[k] + slack > -FIND.TEE_R) continue;
   cand.push(k);
  }
  cand.sort((a, b) => (read.teeSite[b] - read.teeSite[a]) || (a - b));
  const out = [];
  for (const k of cand) {
   const x = x0 + (k % nx) * cell, z = z0 + Math.floor(k / nx) * cell;
   if (out.some(p => Math.hypot(p.x - x, p.z - z) < FIND.SITE_GAP)) continue;
   out.push({x, z});
   if (out.length >= K) break;
  }
  return out;
 };
 // A links is also offered tees beside its earlier holes (routing.js:74-106):
 // on the line beside each, level with the last green, either way along it.
 const besideTees = (i, st) => {
  if (!pull || !st.last || plan.holes[i].par === 3) return [];
  const out = [], partner = i >= Math.ceil(n / 2) ? n - 1 - i : -1, rThis = Math.max(...lines[i][0].pts.map(p => p.r));
  for (let j = 0; j < st.holes.length; j++) {
   const o = st.holes[j], fx = Math.sin(o.rot), fz = Math.cos(o.rot), t = (st.last.x - o.origin.x) * fx + (st.last.z - o.origin.z) * fz;
   const L = rThis + Math.max(...o.points.map(p => p.r)) + gap + 2;
   for (const dir of [1, -1]) for (const side of [-1, 1]) {
    const T = {x: o.origin.x + fx * t + side * L * fz, z: o.origin.z + fz * t - side * L * fx};
    if (Math.hypot(T.x - st.last.x, T.z - st.last.z) > pull.walk * (j === partner ? 1.6 : 1) * spread) continue;
    out.push({T, b: o.rot + (dir > 0 ? 0 : Math.PI)});
   }
  }
  return out;
 };

 // Children of one state for hole i at a rung: the best KEEP, blind-checked.
 const expand = (i, st, rung) => {
  const K = rung >= 1 ? FIND.K_WIDE : st.last ? FIND.K : FIND.K_FIRST, walkMax = rung >= 1 ? FIND.WALK_WIDE : FIND.WALK[1];
  const climbCap = FIND.CLIMB * (rung >= 2 ? FIND.CLIMB_RELAX : 1);
  const pairs = [];
  for (const T of teeSites(st, K, walkMax)) for (let b = 0; b < FIND.B; b++) pairs.push({T, b: b * 2 * Math.PI / FIND.B});
  for (const p of besideTees(i, st)) pairs.push(p);
  const cands = [];
  for (const {T, b} of pairs) for (const line of lines[i]) {
   const pts = world(line, T, b);
   diag.tried++;
   const why = misfit(pts, st.M);
   if (why) { diag.why[why] = (diag.why[why] || 0) + 1; continue; }
   diag.fit++;
   const sc = scoreLine(i, line, T, b, pts, st, climbCap);
   if (sc) cands.push({line, T, b, pts, ...sc});
  }
  diag.scored += cands.length;
  cands.sort((a, b) => a.cost - b.cost);
  const top = cands.slice(0, FIND.VIEW);
  for (const c of top) {
   // Room for the next tee round this green: open ground on rings 60, 120 and
   // 180 m out, off the laid holes, this one, the sea and the box's edge.
   if (i < n - 1) {
    const g = c.pts[c.pts.length - 1];
    let free = 0;
    for (const rr of [60, 120, 180]) for (let a = 0; a < 16; a++) {
     const x = g.x + rr * Math.sin(a * Math.PI / 8), z = g.z + rr * Math.cos(a * Math.PI / 8);
     if (x < box.x0 || x > box.x1 || z < box.z0 || z > box.z1 || (seaLimit && x > seaLimit(z))) continue;
     if (shareGrid && shareAt(x, z) > FIND.MOUNT_CLEAR) continue;
     const k = Math.round((z - z0) / cell) * nx + Math.round((x - x0) / cell);
     if (st.M[k] + slack > -FIND.ROOM_R) continue;
     let mine = false; for (const p of c.pts) if (Math.hypot(p.x - x, p.z - z) < p.r + gap + FIND.ROOM_R) { mine = true; break; }
     if (!mine) free++;
    }
    c.cost += FIND.W_ROOM * (1 - free / 48);
   }
   if (plan.holes[i].par === 3) { c.blind = false; continue; }
   const v = landingView(pseudoHole({L: c.line.L, center: c.line.center, rot: c.b, origin: c.T, par: plan.holes[i].par, half: c.line.half}, s, bio), 'blue', undefined, hAt);
   c.blind = v.share === 0;
   if (c.blind && st.blind >= blindQuota) c.cost += FIND.W_BLIND;
  }
  top.sort((a, b) => a.cost - b.cost);
  return top.slice(0, FIND.KEEP);
 };
 // Rung 3: random tries of the plan's template line (routing.js:134-149).
 const template = (i, st, k) => {
  const planned = plan.holes[i], T0 = Math.min(SHAPE_TURN_MAX, (s.doglegAngle ?? 45) * Math.PI / 180);
  const line = lineFor(planned, {corners: planned.turnSign && planned.par !== 3 ? [{at: clamp((s.doglegPosition ?? 55) / 100, .2, .86), turn: planned.turnSign * T0 * .86}] : []}, s, bio);
  const r = rng(s.seed + ':find:template:' + i + ':' + k);
  let best = null;
  // As many tries again with the tee anywhere in the box, the walk scored as
  // any walk. PLACED.
  for (let t = 0; t < 2 * FIND.TEMPLATE_TRIES; t++) {
   const a = r() * Math.PI * 2, rot = r() * Math.PI * 2, d = r();
   let T, walk;
   if (t < FIND.TEMPLATE_TRIES) {
    walk = st.last ? (58 + d * 55 + t * 2) * spread : d * FIND.FIRST_REACH * R; // routing.js:139 (58 + 55), widening as it tries. PLACED: the 2 m a try
    const c0 = st.last ?? {x: cx, z: cz}; T = {x: c0.x + Math.sin(a) * walk, z: c0.z + Math.cos(a) * walk};
   } else {
    T = {x: box.x0 + (box.x1 - box.x0) * d, z: box.z0 + (box.z1 - box.z0) * (a / (Math.PI * 2))};
    walk = st.last ? Math.hypot(T.x - st.last.x, T.z - st.last.z) : 0;
   }
   const pts = world(line, T, rot);
   if (!fits(pts, st.M)) continue;
   const end = pts[pts.length - 1], cost = FIND.W_WALK * (st.last ? walk : 0) + FIND.W_NEAR * Math.hypot(end.x - cx, end.z - cz);
   if (!best || cost < best.cost) best = {line, T, b: rot, pts, cost, walk: st.last ? walk : 0, crest: 0, hT: hAt(T.x, T.z), blind: false};
  }
  return best ? [best] : [];
 };
 // Rung 5: pushed to the side of everything laid (routing.js:187).
 const aside = (i, st) => {
  const line = lineFor(plan.holes[i], {corners: []}, s, bio), all = st.holes.flatMap(h => h.points);
  const maxX = all.length ? Math.max(...all.map(p => p.x + p.r)) : cx, rMax = Math.max(...line.pts.map(p => p.r));
  const T = {x: maxX + rMax + gap + 25, z: (st.last ?? {z: cz}).z - line.L / 2};
  return {line, T, b: 0, pts: world(line, T, 0), cost: 1e6, walk: 350, crest: 0, hT: hAt(T.x, T.z), blind: false};
 };
 const child = (st, i, c, rungs) => {
  const M = Float32Array.from(st.M);
  layDiscs(M, read, c.pts, gap);
  const green = c.pts[c.pts.length - 1];
  const hole = {origin: c.T, rot: c.b, points: c.pts, green: {x: green.x, z: green.z}, pin: {x: green.x, z: green.z}, walk: c.walk, line: c.line, rungs: [...(opts.forcedAll ?? []), ...rungs], blind: c.blind, crest: c.crest};
  const long = plan.holes[i].par !== 3;
  return {cost: st.cost + c.cost, M, holes: [...st.holes, hole], last: hole.green, first: st.first ?? c.T,
   bent: st.bent + (long && c.line.bent ? 1 : 0), long: st.long + (long ? 1 : 0), blind: st.blind + (c.blind ? 1 : 0)};
 };

 // Diagnostics: candidate lines tried, fitting, scored (under the climb cap).
 const diag = {tried: 0, fit: 0, scored: 0, why: {}};
 const M0 = new Float32Array(N).fill(-Infinity);
 let beam = [{cost: 0, M: M0, holes: [], last: null, first: null, bent: 0, long: 0, blind: 0}], failedAt = -1;
 for (let i = 0; i < n; i++) {
  const kids = [];
  for (let si = 0; si < beam.length; si++) {
   const st = beam[si];
   let got = [], rung = 0;
   for (; rung <= 2 && !got.length; rung++) got = expand(i, st, rung);
   const rungs = rung - 1 ? [rung - 1] : [];
   if (!got.length) { got = template(i, st, si); if (got.length) rungs.splice(0, rungs.length, 3); }
   for (const c of got) kids.push({st, c, rungs: [...rungs], order: kids.length});
  }
  if (!kids.length) {
   if (!opts.pushAside) { failedAt = i; break; }
   const st = beam[0];
   kids.push({st, c: aside(i, st), rungs: [5], order: 0});
  }
  kids.sort((a, b) => (a.st.cost + a.c.cost) - (b.st.cost + b.c.cost) || a.order - b.order);
  beam = kids.slice(0, FIND.BEAM).map(k => child(k.st, i, k.c, k.rungs));
 }
 if (failedAt >= 0) return {failedAt, placed: null, found: null, diag};
 // The finished course: its bounding box (routing.js:192).
 const finish = st => {
  let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
  for (const h of st.holes) for (const p of h.points) { a = Math.min(a, p.x - p.r); b = Math.max(b, p.x + p.r); c = Math.min(c, p.z - p.r); d = Math.max(d, p.z + p.r); }
  return {cost: st.cost + (b - a) * (d - c) * FIND.W_AREA, bounds: {minX: a, maxX: b, minZ: c, maxZ: d}};
 };
 let best = null;
 for (const st of beam) { const f = finish(st); if (!best || f.cost < best.cost) best = {st, ...f}; }
 const placed = best.st.holes;
 const found = placed.map((h, i) => {
  const c = Math.cos(h.rot), sn = Math.sin(h.rot), at = (x, z) => ({x: h.origin.x + x * c + z * sn, z: h.origin.z - x * sn + z * c});
  const macro = model.macro;
  // The green's base: the median of macro over the green's disc (plan 1.2).
  const gv = [];
  for (let q = 0; q < 9; q++) { const a = q * Math.PI / 4, r = q ? 12 : 0, p = at(r * Math.sin(a), h.line.L + r * Math.cos(a)); gv.push(macro(p.x, p.z)); } // 8 points 12 m out and the centre. PLACED
  gv.sort((p, q) => p - q);
  // Landing patches at the good and the average drive, and a par 5's second
  // (plan 1.2; the patch's own size is the wiring's).
  const patches = [];
  if (plan.holes[i].par !== 3) {
   const zones = landingZones({center: h.line.center, length: h.line.L, tees: {blue: {x: 0, z: 0}, white: {x: 0, z: 0}}});
   const zs = [zones.good, zones.average];
   if (plan.holes[i].par === 5) zs.push(Math.min(h.line.L - 110, zones.good + 200));
   for (const z of zs) { const x = h.line.center(z), w = at(x, z); patches.push({x, z, world: w}); }
  }
  return {shape: h.line.shape, teeBase: macro(h.origin.x, h.origin.z), greenBase: gv[4], patches, forced: h.rungs,
   tee: h.origin, bearing: h.rot, chord: h.line.L, arc: h.line.arc, yards: plan.holes[i].yards, par: plan.holes[i].par, blind: h.blind, crest: h.crest};
 });
 return {failedAt: -1, diag, cost: best.cost, bounds: best.bounds, placed: placed.map(h => ({origin: h.origin, rot: h.rot, points: h.points, green: h.green, pin: h.pin, walk: h.walk})), found, lines: placed.map(h => h.line)};
}

// ---------------------------------------------------------------- one call
// Everything from the settings: the land model, its reading, the plan, the
// holes; rung 4 (the box grown 25% and the search run again) and rung 5 when
// the first try fails. Returns findHoles' result with `model`, `read`, `plan`,
// `shift`, `halfX`, `halfZ` and `footprint: null`, the form routing.js's
// `routeHoles` returns: the property is the holes' box plus 125 m
// (routing.js:197) and, on a coast, the coast band plus 150 m (plan 1.3).
export const BOX_GROW = 1.25; // rung 4 (plan 1.6). PLACED
export const COAST_BAND = 150; // metres of coast kept inside the property (plan 1.3). PLACED
export const OPEN_SHARE = .85; // the search box's share that must be open ground (below). PLACED
export function layoutHoles(bio, settings, {cell = READ_CELL, model: given = null} = {}) {
 const model = given ?? landModel(bio, settings), s = model.settings, plan = planCourse(s);
 // THE BOX SIZED FOR ITS LAND: the search box is sized for the course's
 // footprint (land-shape.js), but on Desert Mountain a quarter to a third of
 // it is rock, and four seeds in six ran out of room. Where under OPEN_SHARE
 // of it is open (off the rock, short of the sea, on a 20 m lattice), it is
 // grown about its middle until that much open ground would fit. Still fixed
 // before any hole; not a fallback rung. PLACED: .85, the 20 m lattice.
 const sb = model.searchBox, share = rangeShareOf(bio.landform, s.seed);
 let open = 0, all = 0;
 for (let z = sb.z0; z <= sb.z1; z += 20) for (let x = sb.x0; x <= sb.x1; x += 20) {
  all++;
  if (share && share(x, z) > FIND.MOUNT_CLEAR) continue;
  if (model.coast && x > model.coast.at(z) + model.coast.shore * .5 - FIND.SHORE) continue;
  open++;
 }
 const g0 = open / all < OPEN_SHARE ? Math.sqrt(OPEN_SHARE * all / Math.max(1, open)) : 1;
 const grow = (b, k) => { const gx = (b.x1 - b.x0) * (k - 1) / 2, gz = (b.z1 - b.z0) * (k - 1) / 2; return {x0: b.x0 - gx, z0: b.z0 - gz, x1: b.x1 + gx, z1: b.z1 + gz}; };
 const box0 = g0 > 1 ? grow(sb, g0) : {x0: sb.x0, z0: sb.z0, x1: sb.x1, z1: sb.z1};
 let read = readLand(model, box0, cell);
 let out = findHoles({plan, model, read, s, bio});
 const first = {failedAt: out.failedAt, diag: out.diag};
 if (out.failedAt >= 0) {
  read = readLand(model, grow(box0, BOX_GROW), cell);
  out = findHoles({plan, model, read, s, bio}, {forcedAll: [4], pushAside: true});
 }
 const {minX, maxX, minZ, maxZ} = out.bounds;
 let x0 = minX - 125, x1 = maxX + 125, z0 = minZ - 125, z1 = maxZ + 125; // routing.js:197
 if (model.coast) x1 = Math.max(x1, model.coast.line + COAST_BAND);
 const shift = {x: (x0 + x1) / 2, z: (z0 + z1) / 2};
 return {...out, first, boxGrowth: g0, model, read, plan, shift, halfX: (x1 - x0) / 2, halfZ: (z1 - z0) / 2, footprint: null};
}
