// THE LAND MODEL (piece 6, part 1, "land first"; the build plan is
// docs/studies/fairway-1-0/PIECE-6-PART-1-PLAN.md, local, sections 1.1-1.3
// and 1.7). The land is given its features -- valleys, shelves, hollows --
// before any hole exists, and the holes are found on it later
// (src/land-read.js reads it, and src/hole-finder.js searches that reading).
//
// WIRED since generator 106 (step 6) on the land-first landscapes
// (biomes.js `landFirst`: Classic Parkland, Seaside Links, Desert Mountain
// at first; every landscape since generator 128):
// course.js `layoutCourse` makes this model, the finder finds the holes on
// it, and `land` is its `full` with no easing under the holes (step 7,
// generator 107). Each landscape's `relief` record is in its biomes.js
// entry. course.js still keeps its own copies of the lines mirrored here for
// the driving range alone, the one hole not laid land first (step 11, 9
// December 2026; listed at each mirror below).
//
// `landModel(bio, s)` returns
//   macro(x, z)   metres: everything with a wavelength of about 60 m or more --
//                 the base height and roll, the tilt, the hills, the feature
//                 layer and the low-passed share of the landscape's recipe
//   micro(x, z)   metres: the rest of the recipe's lift, the small rumple
//                 (macro + micro is the whole land, to rounding: `full`)
//   full(x, z)    macro + micro, computed directly (cheaper)
//   height(x, z)  macro with the coast laid on: what the land reader reads
//   rock(x, z)    0..1, where no hole may go (Desert Mountain's ranges; the
//                 Lowcountry's marsh since generator 117)
//   coast         null, or {at(z), share(x, z), apply(y, x, z)}: the sea on the
//                 search box's +x side (an `edgeCoast` landscape)
//   tilt(x, z)    metres: the bajada toward the big mountain (in macro too)
//   searchBox     {x0, z0, x1, z1, cx, cz, Rx, Rz, R}: fixed before any hole
//   parts         each term on its own: base, hills, valleys, hollows,
//                 lift, liftMacro, and `recipe`, the landform object as
//                 landforms.js builds it (turned, if the record turns it)
// `moved(model, shift)` is the same model with every function and the box
// moved by a course's `shift`, as course.js:1396-1397 moves the landform.
//
// THE SETTINGS (plan section 7, question 2; decided by the session):
// `elevation` scales every macro relief (base roll, hills, tilt, the feature
// layer), `landform` the recipe's lift; both at 0 give flat land. At the
// defaults (35 and 70) the base, hills and tilt are today's formulas, scaled
// only by a record's `roll` and `hills`.
// DEPARTURES FROM course.js, for the owner's one line: the hills no longer
// ride on `landform` (today `relief * ...`, course.js:1561-1563), their fixed
// part and the tilt fade out as `elevation` goes from 35 to 0 (today the hills'
// fixed part stays, and the tilt keeps 40% at 0); and Classic Parkland's roll
// and hills are .6 of today's, Seaside Links' .35 and .4 (`RELIEF`), so the
// features are not buried under the generic roll.
//
// Pure: no DOM, no three.js. Deterministic: fixed loop counts, typed arrays,
// seeded only from streams named here (`saltOf(seed, 'land-...')`), so no
// existing random draw moves.
import {landformOf, rangeShareOf, massifHeading, saltOf, fbm, carvedValleys, terrace, scatter} from './landforms.js';
import {rng, planCourse} from './course-plan.js';
import {DEFAULT_COURSE} from './settings-schema.js';
import {BIOMES} from './biomes.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// course.js's one-argument smoothstep (course.js:38), and landforms.js's
// three-argument one; they are different functions.
const smooth1 = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const smooth = (a, b, t) => smooth1((t - a) / (b - a));
const YARD = .9144;

// ---------------------------------------------------------------- relief records
//
// EACH LANDSCAPE'S FEATURE LAYER (approach L2, plan 1.7). Each record lives in
// its landscape's biomes.js entry as `relief` (moved there unchanged by the
// wiring step, generator 106), beside `landFirst`. EVERY NUMBER IS PLACED,
// tuned on the hillshades of tools/land-map.mjs (seed FAIRWAY, 18 holes), not
// taken from a source; the targets are the plan's (1.7) and the real fairway
// widths of 23-59 m (PIECE-6-RESEARCH.md). The fields:
//
//  valley   the connected valleys: `carve` run coarse
//    depth     metres from a valley floor to the ridge beside it, at elevation 35
//    spacing   metres: the grain of the outlets and of the high-pass that keeps
//              valleys of about this spacing
//    cell      metres a carving cell
//    wander    how far a channel strays (carve's heavy-tailed step cost)
//    low       share of the ground that is outlet lowland (0 on every record)
//    line      half-width, in noise units, of the trunk lines that are the
//              outlets: valleys are carved up from them and join into networks
//              (border-only outlets left one plateau; lowland patches drained
//              into pits and read as basins between knife ridges -- both tried
//              on Classic Parkland, rounds 1-2)
//    trunk     the trunk lines' noise scale, in `spacing`s (sets the spacing)
//    h0        the plateau: heights eased toward it at h0 times their median
//              (`mode: 'hp'`, a high-pass instead, gave the basins of round 1)
//    floor     share of the valley profile flattened into its floor
//    blur      carve's own smoothing passes
//    stretch   the valleys drawn this many times longer along `along`
//    along     'z' (Seaside: along the coast), 'tilt' (down the bajada) or none
//  shelves  `terrace` on the valley sides: steps, riser share, mix (0 none, 1 full)
//  hollows  `scatter` of round hollows: cell, chance, radius [min, max], size
//           [min, max] metres deep (kettles, slacks, basins)
//  hills    a scale on the landscape's hills; roll, on its base roll (Seaside
//           .4 and .35: at 1 the generic roll, 25 m across the box, buried
//           the dunes, round 2-3)
//  turn     radians the recipe's own pattern is turned (Seaside: its dune
//           crests run along x in landforms.js; turned to run along the coast)
//  wash     Desert Mountain: the recipe's washes (landforms.js `knobs`
//           `washOf`, the same stream), wider and deeper: scale, width, depth
//  rock     the range share at which ground starts and ends being rock
// The records by landscape, read from biomes.js (tools/land-map.mjs tunes
// against them; tests read them). Not a second copy: the same objects.
export const RELIEF = Object.fromEntries(Object.entries(BIOMES).filter(([, b]) => b.relief).map(([k, b]) => [k, b.relief]));

// ---------------------------------------------------------------- the search box
//
// Fixed before any hole exists (plan 1.3): half-size R = sqrt(route * 32) *
// spread * 1.3, the footprint radius the old path's routing.js used, with 30%
// slack (PLACED). The route is the plan's yards in metres (routing.js summed
// each built hole's `routeLength`, its centre line; the plan's yards are the
// back tee's playing line, near enough before any hole exists). (routing.js's
// `routeHoles` went at step 11, 9 December 2026.) Its aspect is
// a seeded draw (`:land-box`) between 1 and 1.4, area kept; Seaside's long
// side runs along the coast (z), every other landscape's way is a second draw.
export const BOX_SLACK = 1.3; // PLACED
export function searchBoxOf(bio, s) {
 const plan = planCourse(s), route = plan.yards * YARD;
 const R = Math.sqrt(route * 32) * (bio.spread || 1) * BOX_SLACK;
 const r = rng(s.seed + ':land-box'), aspect = 1 + .4 * r(), longZ = bio.edgeCoast ? true : r() < .5;
 const a = Math.sqrt(aspect), Rx = longZ ? R / a : R * a, Rz = longZ ? R * a : R / a;
 // Desert Mountain's ranges stand past a line through the origin (landforms.js
 // `rangeShareOf`, `side`): the box's centre is moved away from the big
 // mountain by `away` of its half-size so the open side holds the play. PLACED.
 let cx = 0, cz = 0;
 const away = bio.landform?.range?.side ? .25 : 0;
 if (away) { const m = massifHeading(s.seed); cx = -Math.cos(m) * R * away; cz = -Math.sin(m) * R * away; }
 return {x0: cx - Rx, z0: cz - Rz, x1: cx + Rx, z1: cz + Rz, cx, cz, Rx, Rz, R};
}

// ---------------------------------------------------------------- samplers
// A grid of (N+1)^2 heights across [-T, T]^2, read bilinearly, mirrored past
// its edge (as landforms.js `carvedField` folds its tile) so it meets itself
// without a seam.
function gridSampler(h, N, T) {
 const W = N + 1, dx = 2 * T / N, span = 4 * T;
 const fold = v => { const p = ((v + T) % span + span) % span; return (p < 2 * T ? p : span - p) - T; };
 return (x, z) => {
  const fx = Math.min(N - 1e-6, (fold(x) + T) / dx), fz = Math.min(N - 1e-6, (fold(z) + T) / dx);
  const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j, k = j * W + i;
  return (h[k] * (1 - tx) + h[k + 1] * tx) * (1 - tz) + (h[k + W] * (1 - tx) + h[k + W + 1] * tx) * tz;
 };
}
// Three passes of a box blur `r` cells wide each way (a near-Gaussian), on a
// W x H grid, edges clamped. Returns a new array.
export function boxBlur3(src, W, H, r) {
 let a = Float32Array.from(src), b = new Float32Array(a.length);
 if (r < 1) return a;
 const n = 2 * r + 1;
 for (let pass = 0; pass < 3; pass++) {
  for (let j = 0; j < H; j++) {
   const row = j * W;
   for (let i = 0; i < W; i++) {
    let t = 0;
    for (let d = -r; d <= r; d++) t += a[row + clamp(i + d, 0, W - 1)];
    b[row + i] = t / n;
   }
  }
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) {
   let t = 0;
   for (let d = -r; d <= r; d++) t += b[clamp(j + d, 0, H - 1) * W + i];
   a[j * W + i] = t / n;
  }
 }
 return a;
}
// The q-th share of a typed array's values (a sorted copy; deterministic).
function quantile(arr, q) {
 const c = Float32Array.from(arr).sort();
 return c[clamp(Math.round(q * (c.length - 1)), 0, c.length - 1)];
}

// PRIORITY FLOOD (Barnes, Lehman and Mulla 2014) with a fall: every closed
// hollow of `h` (W x H) filled from the cells `out` marks, each filled cell
// `fall` metres above the one that reached it (diagonals 1.414 times), so a
// filled floor slopes gently to its spill point. Heap ties broken by index.
export const DRAIN_FALL = .002; // 0.2% toward the spill. PLACED
export function floodFill(h, W, H, out, fall) {
 const n = W * H, f = Float64Array.from(h), done = new Uint8Array(n), seen = new Uint8Array(n);
 let cap = n + 16, hk = new Int32Array(cap), hv = new Float64Array(cap), size = 0;
 const less = (va, ka, vb, kb) => va < vb || (va === vb && ka < kb);
 const push = (k, v) => {
  if (size === cap) { cap *= 2; const a = new Int32Array(cap), b = new Float64Array(cap); a.set(hk); b.set(hv); hk = a; hv = b; }
  let i = size++;
  while (i > 0) { const p = (i - 1) >> 1; if (!less(v, k, hv[p], hk[p])) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; }
  hk[i] = k; hv[i] = v;
 };
 const pop = () => {
  const top = hk[0], k = hk[--size], v = hv[size];
  let i = 0;
  for (;;) {
   let m = 2 * i + 1;
   if (m >= size) break;
   if (m + 1 < size && less(hv[m + 1], hk[m + 1], hv[m], hk[m])) m++;
   if (!less(hv[m], hk[m], v, k)) break;
   hk[i] = hk[m]; hv[i] = hv[m]; i = m;
  }
  hk[i] = k; hv[i] = v;
  return top;
 };
 for (let k = 0; k < n; k++) if (out[k]) { seen[k] = 1; push(k, f[k]); }
 while (size) {
  const k = pop();
  if (done[k]) continue;
  done[k] = 1;
  const i = k % W, j = (k - i) / W;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
   if (!a && !b) continue;
   const u = i + a, v = j + b;
   if (u < 0 || v < 0 || u >= W || v >= H) continue;
   const q = v * W + u;
   if (seen[q]) continue;
   seen[q] = 1;
   f[q] = Math.max(h[q], f[k] + fall * (a && b ? 1.414 : 1));
   push(q, f[q]);
  }
 }
 return f;
}

// ---------------------------------------------------------------- the valleys
//
// `carve` (landforms.js) run coarse over a tile that holds the search box and
// its margin, in the feature layer's own coordinates (stretched along
// `along`). Outlets are the tile's border and broad lowland patches (`low` of
// the ground, a noise of `spacing`); the stream-power heights are then
// high-passed at about the valley spacing, so the regional rise toward the
// headwaters goes and the valleys and ridges remain, scaled between their
// 5th and 95th percentiles to 0..1; the low `floor` share is flattened into
// broad floors (real fairways are 23-59 m wide), and `terrace` puts shelves
// on the sides. Returns a sampler in feature coordinates giving -.5..+.5.
function valleyLayer(V, S, seed, T0) {
 const dx = V.cell, N = 2 * Math.ceil(T0 / dx), T = N * dx / 2, W = N + 1;
 const so = saltOf(seed, 'land-valley-outlet'), su = saltOf(seed, 'land-valley-uplift');
 const edge = T - dx * .5;
 // Trunk lines: a sinuous contour of a noise `spacing * trunk` across (the
 // way landforms.js draws its washes and eskers), so the valleys carved up
 // from them join into a network rather than draining into pits.
 const trunk = (x, z) => V.line > 0 && Math.abs(fbm(x / (V.spacing * (V.trunk ?? 2)), z / (V.spacing * (V.trunk ?? 2)), so + 5, 2) - .5) < V.line;
 const outlet = (x, z) => (Math.abs(x) >= edge || Math.abs(z) >= edge || trunk(x, z) || fbm(x / V.spacing, z / V.spacing, so, 2) < V.low) ? 0 : 1;
 const uplift = (x, z) => .6 + .8 * fbm(x / (2 * V.spacing), z / (2 * V.spacing), su, 2);
 const o = {grid: N, tile: T, wander: V.wander, slope: 1, concavity: V.concavity ?? .5, blur: V.blur ?? 2,
  peakFrom: Infinity, peak: 1, capAt: -1, capScale: 1000, cap: 0};
 const {h} = carvedValleys(o, seed + ':land-valleys', outlet, uplift);
 const v = new Float32Array(h.length);
 if (V.mode === 'hp') {
  // High-pass: the carving less its own blur at about half the spacing.
  const lo = boxBlur3(h, W, W, Math.max(1, Math.round(V.spacing * .25 / dx)));
  for (let k = 0; k < v.length; k++) v[k] = h[k] - lo[k];
 } else {
  // Saturated: height over the outlets, eased toward a plateau at `h0`
  // times its median, so the valleys are deepest where they drain and the
  // divides between them broad, not knife ridges.
  const H0 = Math.max(1e-6, quantile(h, .5) * (V.h0 ?? 1));
  for (let k = 0; k < v.length; k++) v[k] = 1 - Math.exp(-h[k] / H0);
 }
 const p5 = quantile(v, .05), p95 = quantile(v, .95), span = Math.max(1e-6, p95 - p5);
 const g = new Float32Array(v.length);
 for (let k = 0; k < v.length; k++) {
  const t = clamp((v[k] - p5) / span, 0, 1), t1 = smooth(V.floor, 1, t);
  const t2 = S ? t1 + (terrace(t1, S.steps, S.riser).h - t1) * S.mix : t1;
  g[k] = t2 - .5;
 }
 return gridSampler(g, N, T);
}

// ---------------------------------------------------------------- the model
// `opts.relief`: a relief record in place of the landscape's (tools/land-map.mjs
// tunes with it); otherwise `bio.relief`, none for a landscape without one. A
// land-first landscape (`bio.landFirst`) must have one.
export function landModel(bio, settings = {}, opts = {}) {
 // course.js:1350, mirrored: the settings normalised.
 const s = {...DEFAULT_COURSE, ...settings, courseYards: settings.courseYards ?? (settings.holes === 18 ? 6480 : 3240)};
 s.holes = s.holes === 18 ? 18 : s.holes === 1 ? 1 : 9;
 const seed = s.seed, rel = opts.relief ?? bio.relief ?? null;
 if (bio.landFirst && !rel) throw new Error(`land-shape.js: the landscape '${s.biome}' is land-first but its biomes.js entry has no \`relief\` record`);
 const severity = s.elevation / 100, E = s.elevation / 35, L = (s.landform ?? 70) / 70;
 // How the feature layer answers `elevation` past its default: half as fast
 // again past 35, so 100 gives about twice the default's depth. PLACED.
 const featureScale = E <= 1 ? E : 1 + (E - 1) * .5;
 const box = searchBoxOf(bio, s);
 const coastal = !!bio.coastal;

 // course.js:1385, mirrored: the roll's phase.
 const phase = rng(seed + ':land')() * 100;
 // course.js:1509, :1521-1522, mirrored (base roll, base height, the tilt),
 // with the tilt faded out below elevation 35 (min(1, E); PLACED).
 // A record may scale the base roll too (`roll`, Seaside: a links lies low
 // by the sea, its relief the dunes'). PLACED where set.
 const baseRoll = (bio.baseRoll ?? 1) * (rel?.roll ?? 1);
 const tilt = bio.tilt && !coastal ? (() => {
  const a = massifHeading(seed), ux = Math.cos(a), uz = Math.sin(a), T = bio.tilt.height * Math.min(1, .4 + severity) * Math.min(1, E);
  return (x, z) => T * Math.tanh((x * ux + z * uz) / bio.tilt.over);
 })() : () => 0;
 const base = (x, z) => tilt(x, z) + Math.max(coastal ? 1.8 : -100, (coastal ? 3.5 : rel?.baseHeight ?? bio.baseHeight ?? 12) + severity * baseRoll * ((coastal ? 15 : 22) + (coastal ? 12 : 22) * Math.sin(x / 145 + phase) * Math.cos(z / 190) + (coastal ? 6 : 12) * Math.sin(z / 94 + x / 180)));
 // course.js:1562-1563, mirrored: the hills, their fixed part (`hills.base`)
 // faded in by min(1, E) and both parts at today's `relief` of .7 (the
 // landform default), so they no longer ride on `landform`. PLACED.
 const rollingAt = (x, z) => .45 + .28 * Math.sin(x / 96 + phase) * Math.cos(z / 113) + .2 * Math.sin(x / 49 - z / 71);
 // A record may scale its landscape's hills (`hills`, Seaside: the generic
 // roll would bury the dune ridges). PLACED where set.
 const hillsAmp = .7 * (bio.hills.base * Math.min(1, E) + severity * bio.hills.severity) * (rel?.hills ?? 1);
 const hills = (x, z) => hillsAmp * rollingAt(x, z);

 // The landscape's recipe (course.js:1393, landforms.js `landformOf`), its
 // pattern turned by `rel.turn` when the record asks.
 let recipe = landformOf(s.range ? {} : bio, seed);
 if (rel?.turn) {
  const c = Math.cos(rel.turn), sn = Math.sin(rel.turn);
  const F = f => f && ((x, z, ...r) => f(x * c + z * sn, -x * sn + z * c, ...r));
  recipe = {...recipe, lift: F(recipe.lift), longLift: F(recipe.longLift), raw: F(recipe.raw), treeKeep: F(recipe.treeKeep), rocky: F(recipe.rocky)};
 }
 const lift = L > 0 ? (x, z) => L * recipe.lift(x, z) : () => 0;

 // The feature layer's own coordinates: `along` the stretched axis.
 let ax = 0, az = 1;
 if (rel?.valley?.along === 'tilt' && bio.tilt) { const m = massifHeading(seed); ax = Math.cos(m); az = Math.sin(m); }
 const k = rel?.valley?.stretch || 1;
 const toFeature = (x, z) => [(x * ax + z * az) / k, x * az - z * ax];
 const rx = Math.abs(box.cx) + box.Rx, rz = Math.abs(box.cz) + box.Rz, reach = Math.sqrt(rx * rx + rz * rz) + 500; // sqrt, not hypot: the same in every engine (hole-finder.js)

 // The valleys (with their shelves).
 let valleys = () => 0;
 if (rel?.valley && featureScale > 0) {
  const g = valleyLayer(rel.valley, rel.shelves, seed, reach), D = rel.valley.depth * featureScale;
  valleys = (x, z) => { const [u, v] = toFeature(x, z); return D * g(u, v); };
 }
 // The hollows: a scatter of round hollows, in the same coordinates.
 let hollows = () => 0;
 if (rel?.hollows && featureScale > 0) {
  const near = scatter(rel.hollows, seed, 'land-hollow');
  hollows = (x, z) => { const [u, v] = toFeature(x, z), {d, m} = near(u, v); return m ? -featureScale * m.size * Math.pow(Math.max(0, 1 - d * d), 1.5) : 0; };
 }
 // Desert Mountain's washes (landforms.js `knobs` `washOf`, the same stream
 // 'knob-wash', so they lie on the recipe's own shallow washes), wider and
 // deeper. Mirrors landforms.js:608-613 with the record's own numbers.
 let washes = () => 0;
 if (rel?.wash && featureScale > 0) {
  const w = rel.wash, sw = saltOf(seed, 'knob-wash');
  washes = (x, z) => {
   const wx = fbm(x / 400, z / 400, sw + 3, 2) - .5, wz = fbm(x / 400 + 9, z / 400 - 4, sw + 4, 2) - .5;
   const n = fbm(x / w.scale + wx * 1.4, z / w.scale + wz * 1.4, sw, 2);
   return -featureScale * w.depth * (1 - smooth(w.width * .5, w.width, Math.abs(n - .5)));
  };
 }
 // The layer the drain pass sees (valleys and washes) and, after it, the
 // hollows: a kettle is meant to hold water.
 const layer = (x, z) => valleys(x, z) + washes(x, z);
 const features = (x, z) => layer(x, z) + hollows(x, z);

 // THE BAKE GRID: 10 m over the search box and a 450 m margin. PLACED: 10 m,
 // 450 m, and the 100 m over which a baked term eases out at the grid's edge.
 const BAKE = 10, MARGIN = 450, EASE = 100;
 const bx0 = box.x0 - MARGIN, bz0 = box.z0 - MARGIN, bw = Math.ceil((box.x1 - box.x0 + 2 * MARGIN) / BAKE) + 1, bh = Math.ceil((box.z1 - box.z0 + 2 * MARGIN) / BAKE) + 1;
 const ex = (bw - 1) * BAKE, ez = (bh - 1) * BAKE;
 const insideOf = (x, z) => Math.min(x - bx0, bx0 + ex - x, z - bz0, bz0 + ez - z);
 const bilerp = (arr, x, z) => {
  const fx = (x - bx0) / BAKE, fz = (z - bz0) / BAKE;
  const i = clamp(Math.floor(fx), 0, bw - 2), j = clamp(Math.floor(fz), 0, bh - 2), tx = fx - i, tz = fz - j, q = j * bw + i;
  return (arr[q] * (1 - tx) + arr[q + 1] * tx) * (1 - tz) + (arr[q + bw] * (1 - tx) + arr[q + bw + 1] * tx) * tz;
 };

 // THE RECIPE'S LOW-PASSED SHARE: its lift on the bake grid, three box blurs
 // one cell each way (a near-Gaussian of about 14 m: wavelengths under about
 // 60-75 m go to `micro`). Past the grid it eases to the whole lift over its
 // last 100 m, so macro + micro is the whole land everywhere and nothing steps.
 let liftMacro = lift, low = null;
 if (L > 0) {
  const raw = new Float32Array(bw * bh);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) raw[j * bw + i] = lift(bx0 + i * BAKE, bz0 + j * BAKE);
  low = boxBlur3(raw, bw, bh, 1);
  liftMacro = (x, z) => {
   const inside = insideOf(x, z);
   if (inside <= 0) return lift(x, z);
   const lo = bilerp(low, x, z);
   if (inside >= EASE) return lo;
   const w = smooth1(inside / EASE);
   return lo * w + lift(x, z) * (1 - w);
  };
 }

 // WHERE NO HOLE MAY GO: Desert Mountain's ranges (landforms.js `rangeShareOf`),
 // rock from `rel.rock[0]` of a range's share to all of it by `rel.rock[1]`;
 // on the Lowcountry (generator 117) the same field is its marsh, so `rock`
 // is closed ground to the land reader there, not rock; on the Badlands
 // (generator 125) it is their formations (landforms.js `formationShareOf`),
 // on Mountain (generator 128) its crag walls (`cragWallOf`).
 const share = rangeShareOf(bio.landform, seed);
 const rock = share ? (x, z) => smooth(rel?.rock?.[0] ?? .04, rel?.rock?.[1] ?? .2, share(x, z)) : () => 0;

 // THE COAST (course.js:1368 and :1700, mirrored): on an `edgeCoast`
 // landscape the sea is on the box's +x side, its line 90 m inside the box's
 // edge with today's 30 m wave over 150 m. The land falls to the sea over
 // `rel.shore` metres (course.js: 90; Seaside 160, a gentle fall from the
 // last dune line, PLACED). `apply` lays it on a height as course.js:1700
 // does, less `foreshore` (the beach's lift, course.js:1272), which the
 // wiring keeps where it is. `coastSeek` (the routed coast following the
 // holes) is not mirrored: the line is fixed and the holes are drawn to it;
 // `cliffCoast` is, in its own branch first (generator 126).
 let coast = null;
 // A CLIFF COAST (`cliffCoast`, the California Coast; generator 126, the owner, 8 December 2026: "A:
 // Yes: a fixed cliff line, holes drawn to it"). The same fixed line and wave as below, with the old
 // path's cliff laid on it (course.js `land`, *Sandstone cliffs*, mirrored): its foot wandering in
 // coves at two scales and fluted (`cove`, `flute`, the same salt 'cliff'), the ground dropping across
 // `width` either side of the foot line to deep water (`-max(9, 2 * waterMax)`) with the ribs below,
 // and no beach. `top(z)`, the cliff's top edge, is the foot line less `width`; the hole finder
 // reads `at` and `shore` only (its keep-off line `at + shore / 2 - 25`, hole-finder.js), so `at` is
 // the top less the record's `setback` and `shore` the drop's 2 * `width`: every corridor disc
 // stays `25 - width + setback` metres short of the top (24 m at setback 10). `share` is exactly 0
 // short of the top, so `apply` is the height itself there. The finder's own W_SHORE pulls holes
 // to run along it, as on Seaside Links. `coastIn`: metres the line stands inside the box's +x
 // edge (90, the generic coast's, unless the record sets it; the California Coast's 200 puts more
 // of the holes within the finder's reach of it). Every number the routed cliff's, but `setback`
 // and `coastIn` (PLACED).
 if (bio.edgeCoast && !coastal && bio.cliffCoast) {
  const o = bio.cliffCoast, line = box.x1 - (rel?.coastIn ?? 90), depth = s.waterMax, setback = rel?.setback ?? 10, cs = saltOf(seed, 'cliff');
  const foot = z => line + Math.sin(z / 150) * 30 + o.cove * (fbm(z / 150, 3.3, cs, 3) - .5) * 2 + o.cove * .4 * (fbm(z / 55, 5.9, cs + 3, 2) - .5) * 2 + o.flute * (fbm(z / 13, 7.1, cs + 1, 2) - .5) * 2;
  const top = z => foot(z) - o.width;
  const shareAt = (x, z) => { const c = clamp((x - top(z)) / (2 * o.width), 0, 1); return c * c * (3 - 2 * c); };
  const floor = -Math.max(9, 2 * depth);
  const apply = (y, x, z) => {
   const k = shareAt(x, z);
   if (k <= 0) return y;
   const rib = o.ribs ? o.ribs * Math.pow(fbm(z / 22, x / 50, cs + 2, 2), 2.5) * Math.exp(-Math.max(0, x - foot(z) - o.width) / 40) : 0;
   return y * (1 - k) + (floor + rib) * k;
  };
  coast = {line, depth, shore: 2 * o.width, at: z => top(z) - setback, top, share: shareAt, apply, cliff: true};
 } else if (bio.edgeCoast && !coastal) {
  const line = box.x1 - 90, depth = s.waterMax, shore = rel?.shore ?? 90;
  const at = z => line + Math.sin(z / 150) * 30;
  const shareAt = (x, z) => smooth1((x - at(z)) / shore);
  coast = {line, depth, shore, at, share: shareAt, apply: (y, x, z) => { const c = shareAt(x, z); return y * (1 - c) - depth * c; }};
 }

 // THE DRAIN PASS: the land before its hollows (base, hills, valleys,
 // washes and the recipe's low-passed lift) on the bake grid, its closed
 // hollows filled by a priority flood from the grid's edge and the sea, with
 // a fall of DRAIN_FALL toward each one's spill point -- so a valley floor
 // the roll or the recipe dammed becomes a broad floor that drains along
 // itself and out, not a pond. What it adds is `drain`, eased out over the
 // grid's last 100 m. Only on land with relief (flat land stays flat).
 // (Without it Classic Parkland was 19% closed hollow and Seaside 23%.)
 let drain = () => 0;
 if (featureScale > 0 || L > 0) {
  const G = new Float32Array(bw * bh), out = new Uint8Array(bw * bh);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
   const x = bx0 + i * BAKE, z = bz0 + j * BAKE, q = j * bw + i;
   G[q] = base(x, z) + hills(x, z) + layer(x, z) + (low ? low[q] : 0);
   if (!i || !j || i === bw - 1 || j === bh - 1 || (coast && coast.share(x, z) > .5)) out[q] = 1;
  }
  const F = floodFill(G, bw, bh, out, DRAIN_FALL * BAKE), D0 = new Float32Array(bw * bh);
  for (let q = 0; q < D0.length; q++) D0[q] = F[q] - G[q];
  // Softened one cell each way, so a filled floor's edge meets the slope
  // without a ragged line (round 1 of the follow-up), and never below the
  // fill itself (the blur alone dug a rim of new pits: 1% to 3-5% closed).
  const D = boxBlur3(D0, bw, bh, 1);
  for (let q = 0; q < D.length; q++) if (D[q] < D0[q]) D[q] = D0[q];
  drain = (x, z) => {
   const inside = insideOf(x, z);
   if (inside <= 0) return 0;
   const d = bilerp(D, x, z);
   return inside >= EASE ? d : d * smooth1(inside / EASE);
  };
 }

 // A BENCH ALONG THE CLIFF TOP (`rel.bench` [in, out] metres, a cliff coast only; generator 129, the
 // owner, 8 December 2026: "A: Yes: holes closer to the edge and no trees between a coast hole and
 // the cliff"). Within `in` metres of the cliff's top the land's relief -- hills, valleys, washes, the
 // drain's fill, hollows and the recipe's lift -- is taken away down to the base roll, easing back in
 // by `out`: a broad, gently rolling bench along the top, the ground the hole finder's own scoring
 // likes for a landing area and a green, so its W_SHORE-drawn holes come to lie on it. Laid in
 // `rest` and on the lift alike, so macro + micro = full still holds. PLACED; none without `bench`.
 const benchK = coast?.cliff && rel?.bench ? (() => {
  const [bin, bout] = rel.bench;
  return (x, z) => { const d = coast.top(z) - x; return d >= bout ? 1 : d <= bin ? 0 : smooth(bin, bout, d); };
 })() : null;
 const rest = benchK
  ? (x, z) => { const k = benchK(x, z); return base(x, z) + k * (hills(x, z) + layer(x, z) + drain(x, z) + hollows(x, z)); }
  : (x, z) => base(x, z) + hills(x, z) + layer(x, z) + drain(x, z) + hollows(x, z);
 // A RECIPE THAT SETS GROUND TO A HEIGHT (`level`: the Lowcountry's marsh at
 // the tide line and its creeks below the sea, landforms.js `lowland` with
 // `tide`; generator 117). On the old path course.js laid it last, faded from
 // play; here it is laid on the whole land before any hole, its mask the marsh
 // field itself (the finder keeps the holes off that field: landforms.js
 // `rangeShareOf`), after the drain pass, so the creeks below the sea are not
 // flooded up. THE IDENTITY KEPT: the level blends toward a fixed height, so
 // laid on `macro` and `full` separately the difference would not be the
 // lift's small share; so `full = level(rest + lift)`, `macro = level(rest +
 // liftMacro)` and `micro = full - macro`, and macro + micro = full holds
 // everywhere, marsh included (the level is affine in its height: `micro` is
 // the rumple scaled down where the marsh flattens it). Its fade is the
 // landform setting's, capped at 1 (`Landscape character` 70 and up: all of
 // it; 0: none, so elevation 0 with landform 0 stays flat land). PLACED. The
 // recipe handed on (`parts.recipe`, course.js `land`'s landform) has no
 // `level`: the model took it, and course.js throws on a land-first recipe
 // that still has one. Only a recipe with a `level`: every other landscape's
 // land is unchanged to the bit.
 const level = recipe.level || null, fadeL = Math.min(1, L);
 if (level && rel?.turn) throw new Error(`land-shape.js: the landscape '${s.biome}' turns its recipe and sets a level; the level (and rangeShareOf) is not turned`);
 const macro = level ? (x, z) => level(x, z, rest(x, z) + liftMacro(x, z), fadeL) : benchK ? (x, z) => rest(x, z) + benchK(x, z) * liftMacro(x, z) : (x, z) => rest(x, z) + liftMacro(x, z);
 const micro = level ? (x, z) => { const r = rest(x, z); return level(x, z, r + lift(x, z), fadeL) - level(x, z, r + liftMacro(x, z), fadeL); } : benchK ? (x, z) => benchK(x, z) * (lift(x, z) - liftMacro(x, z)) : (x, z) => lift(x, z) - liftMacro(x, z);
 const full = level ? (x, z) => level(x, z, rest(x, z) + lift(x, z), fadeL) : benchK ? (x, z) => rest(x, z) + benchK(x, z) * lift(x, z) : (x, z) => rest(x, z) + lift(x, z);
 const height = coast ? (x, z) => coast.apply(macro(x, z), x, z) : macro;
 // A RECIPE THAT SINKS (`sinks`: the Badlands, landforms.js `badlands`; generator 125). On the old
 // path course.js lowered its formations into the prairie near a corridor (`lift(x, z, fade)`,
 // course.js `land`). Here there is no corridor before the holes: `lift` is asked with no fade, so
 // the formations stand at full height everywhere, and the hole finder keeps the holes off them
 // (landforms.js `rangeShareOf`, the formations' share, read as `rock` above) and runs most along
 // their feet. The model has taken the sinking's place, so the recipe handed on has no `sinks`, as
 // it has no `level` (course.js throws on a land-first recipe that still has either).
 const handed = level || recipe.sinks ? (({level: _taken, sinks: _sunk, ...kept}) => kept)(recipe) : recipe;

 return {macro, micro, full, height, rock, coast, tilt, searchBox: box, relief: rel, settings: s, featureScale,
  parts: {base, hills, valleys, hollows, washes, features, drain, lift, liftMacro, recipe: handed}};
}

// ---------------------------------------------------------------- moved
//
// The model with everything moved by a course's `shift` (course.js:1396-1397
// moves the landform's functions so: a point x in the new frame reads the old
// one at x + shift). The box and the coast line move the other way.
export function moved(model, shift) {
 if (!shift || (!shift.x && !shift.z)) return model;
 const ox = shift.x || 0, oz = shift.z || 0;
 const F = f => f && ((x, z, ...r) => f(x + ox, z + oz, ...r));
 const b = model.searchBox;
 const parts = {};
 for (const name of ['base', 'hills', 'valleys', 'hollows', 'washes', 'features', 'drain', 'lift', 'liftMacro']) parts[name] = F(model.parts[name]);
 const rc = model.parts.recipe;
 // A recipe that reads the finished ground round a point (`needsHeight` with a height sampler as
 // its fifth argument: the Badlands' `raw` measures how the ground bends over 12 m) is handed a
 // sampler in the course's frame, and asks it at points in its own (moved) frame: so the sampler is
 // moved back the other way. Only the Badlands' `raw` reads that argument (generator 125); every
 // other recipe ignores it, so nothing else moves. (The old path, course.js's routed shift, hands
 // the sampler on unmoved; left as it is, so a routed course does not move.)
 const rawOf = f => f && ((x, z, y, slope, height, ...r) => f(x + ox, z + oz, y, slope, typeof height === 'function' ? (a, b) => height(a - ox, b - oz) : height, ...r));
 parts.recipe = {...rc, lift: F(rc.lift), longLift: F(rc.longLift), raw: rc.needsHeight ? rawOf(rc.raw) : F(rc.raw), treeKeep: F(rc.treeKeep), rocky: F(rc.rocky)};
 let coast = null;
 if (model.coast) {
  const c = model.coast;
  coast = {line: c.line - ox, depth: c.depth, shore: c.shore, at: z => c.at(z + oz) - ox, share: F(c.share), apply: (y, x, z) => c.apply(y, x + ox, z + oz)};
  // A cliff coast (generator 126) carries its top edge and its flag (course.js lays it with no beach).
  if (c.cliff) { coast.cliff = true; coast.top = z => c.top(z + oz) - ox; }
 }
 return {...model, macro: F(model.macro), micro: F(model.micro), full: F(model.full), height: F(model.height), rock: F(model.rock), tilt: F(model.tilt), coast,
  searchBox: {...b, x0: b.x0 - ox, x1: b.x1 - ox, z0: b.z0 - oz, z1: b.z1 - oz, cx: b.cx - ox, cz: b.cz - oz}, parts};
}
