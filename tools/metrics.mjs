import {greenApproaches, GREEN} from '../src/course.js';
import {landingZones} from '../src/markings.js';
import {unbridgedWater, pathShape, partsOf} from '../src/paths.js';
import {roadOnPlay, roadOnHouse} from '../src/roads.js';
import {GROUND_PLANTS} from '../src/species.js';
import {seatGap, FLOAT_TOLERANCE} from '../src/tree-seat.js';
import {allows, isNatural} from '../src/grounds.js';
import {surroundTrees} from '../src/surround.js';
import {drawnGround} from '../src/landscape-edge.js';
import {pondCrossing} from '../tests/measure/water-keep-out.mjs';
// What a generated course is measured on.
//
// EVERY METRIC IMPORTS ITS GEOMETRY FROM `src`. It never reimplements it.
//
// This is the whole discipline of the file. Four separate measurements in this
// project's history have lied, and every one of them lied because it computed
// the thing it was checking rather than calling it:
//
//   - pond clearance scaled a normalised oval distance by the MINOR axis, which
//     understates the real distance badly along the major one, and reported
//     eight breaches that had never happened
//   - the sightline ray was drawn straight through world space while the
//     generator drew it along the centreline; on a dogleg those are different
//     lines over different ground
//   - three beach measurements in a row disagreed with each other before a
//     mown-centreline metric settled it
//   - a lake-on-pond check consulted only the lakes placed in that pass
//
// A number that is wrong is worse than no number, because it is acted on. So
// `fairwayWidth`, `ovalRadius`, `sightline` and the rest come from the module
// under test, and a metric's job is only to sample and count.
import {ovalRadius, fairwayWidth, sightline, localSurface, teePad, teeBox,
 launchCorridors, blocksLaunch, teeFans, inTeeFan, blocksView,
 TEE_PAD, TEE_APRON, TEE_APRON_SCALE, TEE_ROUND, TEE_EYE, TEE_LIFT_CAP, collarOf, insideOval, landingCore, layoutCourse, padDistance} from '../src/course.js';
import {greenRadius, greenPoint, outsideLandingCore} from '../src/course.js';
import {greenBend, greenArea, hazardBend} from '../src/outline.js';
import {greenBendFloor} from '../src/green-form.js';
import {challenge} from '../src/challenges.js';
import {chooseHole, spotsFor, holeAdapter} from '../src/challenge-spots.js';
import {TEE_KINDS} from '../src/tee-complex.js';
import {landingView, landingZone, zoneSlope, greenSiteSlope, slopeAt} from '../src/landing-view.js';

const DEG = 180 / Math.PI;
// The plane y = c + a x + b z that fits points [x, z, y] best (least squares; Cramer's rule on the
// normal equations). For a tee collar's fall (generator 140).
function planeFit(pts) {
 let n = 0, sx = 0, sz = 0, sy = 0, sxx = 0, szz = 0, sxz = 0, sxy = 0, szy = 0;
 for (const [x, z, y] of pts) { n++; sx += x; sz += z; sy += y; sxx += x * x; szz += z * z; sxz += x * z; sxy += x * y; szy += z * y; }
 const det3 = (m) => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
 const M = [n, sx, sz, sx, sxx, sxz, sz, sxz, szz], v = [sy, sxy, szy], D = det3(M);
 if (Math.abs(D) < 1e-9) return {c: sy / Math.max(1, n), a: 0, b: 0};
 const col = (i) => M.map((e, j) => (j % 3 === i ? v[Math.floor(j / 3)] : e));
 return {c: det3(col(0)) / D, a: det3(col(1)) / D, b: det3(col(2)) / D};
}

// Surface normal of the finished terrain, as the shader would see it.
const normalAt = (w, x, z, e = 1.5) => {
 const gx = (w.height(x + e, z) - w.height(x - e, z)) / (2 * e);
 const gz = (w.height(x, z + e) - w.height(x, z - e)) / (2 * e);
 const l = Math.hypot(gx, gz, 1);
 return {x: -gx / l, y: 1 / l, z: -gz / l, slope: Math.hypot(gx, gz)};
};

// A body's real boundary in world coordinates, not an approximation of it.
const boundary = (h, p, n = 64) => Array.from({length: n}, (_, i) => {
 const e = ovalRadius(p, i * Math.PI * 2 / n);
 return h.toWorld({x: p.x + e.x, z: p.z + e.z});
});

// Each metric returns named series (distributions, summarised by the harness)
// and named counts (summed). An `invariant` is a count that must stay at zero;
// the harness reports those separately because they are rules, not readings.
export const METRICS = {

 surrounds: {
  describe: 'planting density around tees and greens, against the course average -- NEEDS `--set trees=65`',
  run(w) {
   // WHY THIS IS A METRIC AND NOT A SCRIPT. It gets asked every time planting
   // or corridor width moves, across eight biomes and a width slider, and each
   // answer costs a course. `greenApproaches` comes from `src` rather than
   // being recomputed here, because four measurements in this project have
   // lied and every one recomputed what it was checking.
   //
   // ONE READING PER COURSE, POOLED OVER EVERY TEE. A first version measured
   // each tee's own 20 m circle and was useless: a circle that small holds a
   // handful of trees, so every reading was either zero or a spike and the
   // median came out at zero on a course that was planted perfectly well.
   //
   // Density is per hectare of ROUGH, not of ground. Mown turf can never hold a
   // tree, so counting it in the denominator understates how planted the rest
   // is and makes a surround look emptier than it is.
   const series = {teeSurround: [], greenBack: [], greenApproach: []};
   const counts = {holes: 0, tees: 0, greens: 0};
   // The OPEN SCATTER only: an uncleared stand (src/stands.js, the cartoon
   // overhaul) stands well back from every tee and green by design, and
   // counted in the average it made every tee look clear-cut beside it --
   // 35 courses broke this rule on the day stands arrived, with the tee
   // surrounds unchanged.
   const trunked = w.trees.filter(t => !GROUND_PLANTS.has(t.kind) && !t.stand);
   // THE STANDARD FIXTURES BUILD COURSES WITH `trees: 0`, because every other
   // metric measures terrain and routing, where planting is irrelevant and
   // costs time. So this one reports NOTHING rather than a shelf of zeros that
   // reads as a clear-cut -- the first version did exactly that and tripped its
   // own invariant on courses that simply had no trees.
   //   node tools/bench.mjs surrounds --set trees=65
   if (trunked.filter(t => !t.feature).length < 50) return {series: {}, counts: {}, invariants: {}};
   // Deterministic: the same course must give the same reading twice.
   let seed = 20260923;
   const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

   let n = 0, rough = 0;
   for (let i = 0; i < 20000; i++) {
    const x = (rnd() - .5) * w.halfX * 2, z = (rnd() - .5) * w.halfZ * 2;
    n++; if (allows(w.surface(x, z), 'trees')) rough++;
   }
   const roughHa = (w.halfX * 2) * (w.halfZ * 2) * (rough / n) / 1e4;
   const average = roughHa > 0 ? trunked.length / roughHa : 0;

   // Pooled density in a ring round a set of centres, as a multiple of average.
   const pooled = (centres, radius, pick) => {
    if (!centres.length || !average) return null;
    let roughHits = 0, samples = 0;
    for (const c of centres) for (let i = 0; i < 400; i++) {
     const a = rnd() * 6.283, r = Math.sqrt(rnd()) * radius;
     samples++;
     if (allows(w.surface(c.x + Math.cos(a) * r, c.z + Math.sin(a) * r), 'trees')) roughHits++;
    }
    const area = centres.length * Math.PI * radius * radius / 1e4 * (roughHits / samples);
    if (!area) return null;
    // Deduped: two tees of one complex share ground, and a tree between them is
    // one tree, not two.
    const seen = new Set();
    for (let i = 0; i < trunked.length; i++) {
     const t = trunked[i];
     for (const c of centres) {
      const d = Math.hypot(t.x - c.x, t.z - c.z);
      if (d < radius && (!pick || pick(t, c, d))) { seen.add(i); break; }
     }
    }
    return (seen.size / area) / average;
   };

   const tees = [];
   for (const h of w.holes) {
    counts.holes++;
    for (const tee of Object.values(h.tees || {})) { counts.tees++; tees.push(h.toWorld(tee)); }
   }
   const teeVal = pooled(tees, 20);
   if (teeVal !== null) series.teeSurround.push(teeVal);

   // Greens, split by the side the shot comes in from: the approach is meant to
   // stay open at every setting of `greenTrees`, the back and flanks are not.
   const guards = greenApproaches(w.holes);
   counts.greens = guards.length;
   const facing = (t, g) => {
    const lx = t.x - g.x, lz = t.z - g.z, d = Math.hypot(lx, lz);
    return d > 1e-6 && (lx * g.dx + lz * g.dz) / d >= Math.cos(GREEN.arc);
   };
   const back = pooled(guards, 45, (t, g) => !facing(t, g));
   const front = pooled(guards, 45, facing);
   if (back !== null) series.greenBack.push(back);
   if (front !== null) series.greenApproach.push(front);

   // A tee surround at a quarter of the course average is the clear-cut this
   // work removed; it must not come back at any fairway width.
   const invariants = {teeSurroundClearCut: teeVal !== null && teeVal < .25 ? 1 : 0};
   return {series, counts, invariants};
  },
 },

 corridors: {
  describe: 'how plainly the holes\' corridors show in the woods, the ground and the first cut -- NEEDS `--set trees=65`',
  run(w) {
   // PIECE 6, PART 2: THE VISIBLE HOLE CORRIDORS GO (the owner, 6 December 2026: "you can still
   // see 'hole corridors' on our courses ... That needs to go away entirely"). The session's own
   // gauge, built before any generation change so each step is read against today
   // (docs/studies/fairway-1-0/part-2-plan.md, section 3). Not an approved gate: the corridor score
   // went with part 0.
   //
   // `d` IS THE WORLD'S OWN: `w.nearest(x, z).d`, how far a point lies outside the nearest hole's
   // corridor envelope (course.js `corridorDistance`), the distance the planting and the ground
   // gates are keyed to. Nothing here recomputes it.
   //
   // WHAT IS A TREE HERE. Every entry of `w.trees` inside the property that is not a shrub or a
   // ground plant (species.js GROUND_PLANTS, as `surrounds` reads it), not a stand's understorey
   // (`under`) and not a placed feature tree (`feature`: one specimen set in play on purpose).
   // Shrubs are left out although Seaside's stands are mostly gorse and the deserts' mostly
   // creosote: counted, they dilute the near band with scattered gorse, heather and brush and the
   // step reads lower than the wall a player sees (seed FAIRWAY, generator 130: Desert Mountain
   // 3.1 with them, 5.2 without; Seaside 11.5 and 23). The trees alone still show every stand.
   const series = {woodsStep: [], woodsFar: [], woodsNear: [], tallStep: [], tallFar: [], tallNear: [], standByD: [], groundStep: [], groundStepAt: [], semiSpread: []};
   const inside = (x, z) => Math.abs(x) <= w.halfX && Math.abs(z) <= w.halfZ;
   const trunked = w.trees.filter(t => !GROUND_PLANTS.has(t.kind) && inside(t.x, t.z));
   // Reports nothing without `--set trees=...`: the standard fixtures build with `trees: 0`, which
   // still plants the stands but no open scatter, so the near band reads empty and every course a
   // clean wall. Read from the setting, not from the scatter's count as `surrounds` does, because
   // at the default 65 the Badlands and Prairie have only about 20 scattered trees a 9-hole course
   // and would drop out. The same floor of 50 trees as `surrounds` besides.
   if (!(w.settings?.trees > 0) || trunked.filter(t => !t.feature).length < 50) return {series: {}, counts: {}, invariants: {}};
   const measured = trunked.filter(t => !t.under && !t.feature);
   // `trees` and `standTrees` hold the total for a later step that moves trees (the outline: "The
   // same number of trees as today, moved"); feature trees are in `trees`. `plants` is every entry
   // of `w.trees` inside the property, shrubs and understorey too, so a step that moves shrubs
   // shows as well (they are about half the instances on Pacific Northwest, two thirds on Seaside).
   // NOTE: a Redwood ring's extra stems (course.js `clumpRound`) carry `stand: true` whether the
   // redwood they ring is a stand tree or a scattered one, so they count as stand trees here.
   const counts = {trees: trunked.length, standTrees: trunked.filter(t => t.stand).length,
    plants: w.trees.filter(t => inside(t.x, t.z)).length, woodsStepSkipped: 0, standByDSkipped: 0};
   const dOf = measured.map(t => w.nearest(t.x, t.z).d);

   // ONE GRID PASS, 7 m (PLACED: fine enough for 4 m bins of `d` along some kilometres of corridor
   // edge, coarse enough to stay well under a second a course). Each cell is asked `nearest` first
   // and `surface` only if its `d` matters.
   //   woods area: cells where a tree may stand (grounds.js `allows(surface, 'trees')`, as
   //     `surrounds` reads it): water, sand, every mown surface, bare rock, scree, waste sand,
   //     paths and roads are not area. Outside the property is never sampled.
   //   ground bins: unmown natural ground (grounds.js `isNatural`: plain rough or any natural
   //     ground kind, not paths or roads), in 4 m bins of `d` from 0 to 60 m; each bin's share
   //     that is NOT plain rough.
   const CELL = 7, BIN = 4, BINS = 15, MIN_CELLS = 40;
   const NEAR = [10, 40], FAR = [50, 100];
   let nearArea = 0, farArea = 0;
   const binAll = new Array(BINS).fill(0), binWild = new Array(BINS).fill(0);
   for (let x = -w.halfX + CELL / 2; x < w.halfX; x += CELL) for (let z = -w.halfZ + CELL / 2; z < w.halfZ; z += CELL) {
    const d = w.nearest(x, z).d;
    if (!(d >= 0 && d < FAR[1])) continue;
    const s = w.surface(x, z);
    if (allows(s, 'trees')) {
     if (d >= NEAR[0] && d < NEAR[1]) nearArea++;
     else if (d >= FAR[0]) farArea++;
    }
    if (d < BIN * BINS && isNatural(s)) {
     const b = Math.floor(d / BIN);
     binAll[b]++; if (s !== 'rough') binWild[b]++;
    }
   }
   const HA = CELL * CELL / 1e4;
   let nearN = 0, farN = 0;
   for (const d of dOf) { if (d >= NEAR[0] && d < NEAR[1]) nearN++; else if (d >= FAR[0] && d < FAR[1]) farN++; }
   // Trees a hectare of ground that can hold one. A tree standing on ground the grid did not call
   // plantable (a cell's centre on rock beside it) still counts: the grid only sizes the band.
   const near = nearArea * HA >= 1 ? nearN / (nearArea * HA) : null, far = farArea * HA >= 1 ? farN / (farArea * HA) : null;
   if (near !== null) series.woodsNear.push(near);
   if (far !== null) series.woodsFar.push(far);
   // The ratio only where the near band holds enough trees to divide by (PLACED: 5); otherwise it
   // is counted as skipped and the two densities are the reading (Prairie: one or two trees there).
   if (near !== null && far !== null && nearN >= 5) series.woodsStep.push(far / near);
   else counts.woodsStepSkipped++;
   // THE SAME TWO BANDS WITH EVERYTHING THAT STANDS A METRE HIGH COUNTED (`t.h >= 1`, PLACED),
   // shrubs and understorey too. On Seaside Links and the two deserts the wall a player sees is
   // gorse and creosote, which `woodsStep` leaves out: there this is the reading, and the trunked
   // one is not. Over the same area (ground a tree may stand on), so the two can be set side by
   // side; a shrub standing on ground no tree may still counts, as a tree does above.
   {
    let nearT = 0, farT = 0;
    for (const t of w.trees) {
     if (t.feature || !(t.h >= 1) || !inside(t.x, t.z)) continue;
     const d = w.nearest(t.x, t.z).d;
     if (d >= NEAR[0] && d < NEAR[1]) nearT++; else if (d >= FAR[0] && d < FAR[1]) farT++;
    }
    if (nearArea * HA >= 1) series.tallNear.push(nearT / (nearArea * HA));
    if (farArea * HA >= 1) series.tallFar.push(farT / (farArea * HA));
    if (nearArea * HA >= 1 && farArea * HA >= 1 && nearT >= 5) series.tallStep.push((farT / farArea) / (nearT / nearArea));
   }

   // HOW WELL `d` ALONE SAYS "STAND" (src/stands.js, `t.stand`) AGAINST "OPEN SCATTER": the area
   // under the ROC curve, by rank sum with tied ranks averaged. 0.5: `d` says nothing; 1: every
   // stand tree stands farther out than every scattered one, a clean wall. Not folded: under 0.5
   // means stands stand nearer than the scatter. Skipped below 20 of either (PLACED).
   {
    const idx = measured.map((t, i) => i).sort((a, b) => dOf[a] - dOf[b]);
    let nStand = 0, nOpen = 0, rankStand = 0;
    for (let i = 0; i < idx.length;) {
     let j = i; while (j + 1 < idx.length && dOf[idx[j + 1]] === dOf[idx[i]]) j++;
     const rank = (i + j) / 2 + 1;
     for (let k = i; k <= j; k++) if (measured[idx[k]].stand) { nStand++; rankStand += rank; } else nOpen++;
     i = j + 1;
    }
    if (nStand >= 20 && nOpen >= 20) series.standByD.push((rankStand - nStand * (nStand + 1) / 2) / (nStand * nOpen));
    else counts.standByDSkipped++;
   }

   // THE LARGEST STEP IN THE GROUND between neighbouring 4 m bins of `d`, in percentage points of
   // the unmown ground that is not plain rough, and the `d` of the boundary it happens at. Both
   // bins need 40 cells (PLACED). A landscape with no wild ground near play reads about 0.
   {
    let step = -1, at = 0;
    for (let b = 0; b + 1 < BINS; b++) {
     if (binAll[b] < MIN_CELLS || binAll[b + 1] < MIN_CELLS) continue;
     const jump = Math.abs(binWild[b + 1] / binAll[b + 1] - binWild[b] / binAll[b]) * 100;
     if (jump > step) { step = jump; at = (b + 1) * BIN; }
    }
    if (step >= 0) { series.groundStep.push(step); series.groundStepAt.push(at); }
   }

   // HOW EVEN THE FIRST CUT IS: its width on each side of each hole, every 5 m, read as `localSurface`
   // reads it (`fairwayWidth` with the semi-rough's margin, less `fairwayWidth` without), and the
   // coefficient of variation over the course. Only from 12 m past the mowing's start to 12 m short
   // of the hole's end: there `fairwayWidth` rounds both widths' ends off over different lengths
   // (its `cap`), and the difference is not the cut. A par 3 with no fairway (`par3Mow` 'none') has
   // no cut. 0 today by construction, except where the Lowcountry's marsh cuts the semi short.
   {
    const widths = [];
    for (const h of w.holes) {
     if (h.par3Mow === 'none') continue;
     const semi = (h.settings ?? w.settings).semiRough, z0 = (h.mowStart ?? h.fairwayStart ?? 22) + 12, z1 = h.length - 12;
     for (let z = z0; z <= z1; z += 5) for (const side of [-1, 1]) {
      const cut = fairwayWidth(h, z, semi, side) - fairwayWidth(h, z, 0, side);
      if (fairwayWidth(h, z, semi, side) > 0) widths.push(cut);
     }
    }
    if (widths.length) {
     const mean = widths.reduce((a, b) => a + b, 0) / widths.length;
     const sd = Math.sqrt(widths.reduce((a, b) => a + (b - mean) ** 2, 0) / widths.length);
     if (mean > 0) series.semiSpread.push(sd / mean);
    }
   }
   // A series with no reading is left out, not printed as a row of NaN.
   for (const k of Object.keys(series)) if (!series[k].length) delete series[k];
   return {series, counts, invariants: {}};
  },
 },


 tees: {
  describe: 'tee complex levelling, pad flatness and the ground around a pad',
  run(w) {
   const series = {step: [], padSpread: [], collarRelief: [], normalJump: [], groundSlope: [],
    siteSpread: [], slid: [], lift: [], lateral: [], pairAcross: []};
   const counts = {holes: 0, tees: 0, sited: 0, needsWork: 0, raised: 0, pairs: 0, pairsInLine: 0, teeSteppedUpTheHill: 0};
   // What the generator decided, read back rather than inferred: how uneven
   // each chosen site was before anything was built, how far it had to move to
   // be found, and how much it was then raised.
   for (const t of w.teeSites || []) {
    series.siteSpread.push(t.spread); series.slid.push(t.slid); series.lift.push(t.lift);
    if (t.slid > 1) counts.sited++;
    if (t.spread > 1.5) counts.needsWork++;
    if (t.lift > .05) counts.raised++;
   }
   const invariants = {teeBelowTheOneInFront: 0, padOnGroundItMayNotUse: 0, markerOffItsPad: 0, teeCollarTilted: 0};
   // IS A TEE DIRECTLY IN FRONT OF ANOTHER ONE? Measured as the sideways gap
   // between each pair on a hole, against the width of the mown collar: two
   // pads whose collars overlap sideways are in line, and the one behind looks
   // over the one in front. Counted for every pair rather than only for
   // consecutive ones -- blue can be in line with red without white being in
   // line with either.
   const inLine = 2 * TEE_APRON.x;
   for (const h of w.holes) {
    counts.holes++;
    {
     const ts = Object.values(h.tees);
     for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      const across = Math.abs(ts[i].x - ts[j].x);
      series.pairAcross.push(across);
      counts.pairs++;
      if (across < inLine) counts.pairsInLine++;
     }
    }
    // Object key order is back tee first.
    const ys = Object.values(h.tees).map(t => {const q = h.toWorld(t); return w.height(q.x, q.z);});
    // ON A LAND-FIRST HOLE (`h.teeBase`, set by the hole finder) a tee below the one in front is
    // COUNTED, not broken (piece 6, part 1, step 7; 6 December 2026): there the order rule raises a
    // tee at most 1 m above its own site (course.js TEE_ORDER_RAISE; since generator 140 a complex's
    // pads have no order rule at all, benched each on its own ground), because holding a back tee
    // above forward tees that stand up a climb lifted it as much as 20 m over its ground. The
    // tees step up the hill instead. The owner's decision (the work page, 6 December 2026, asked
    // "On a hole that climbs, may the back tee stand lower than the forward tees?": "A: Yes. The
    // tees step up the hill, as on real climbing holes").
    for (let i = 0; i < ys.length - 1; i++) {
     series.step.push(ys[i] - ys[i + 1]);
     if (ys[i] < ys[i + 1] - 1e-6) { if (h.teeBase === undefined) invariants.teeBelowTheOneInFront++; else counts.teeSteppedUpTheHill++; }
    }
    // Free to move, but not on to a green, into water, into sand, or on to
    // another hole. Checked round the collar, because half a pad on a green is
    // as wrong as all of it.
    const pads = Object.values(h.tees).map(t => ({t, p: teePad(t)})).filter(e => e.p);
    // (Each pad by its own centre, size and facing, `teePad`; a tee complex's since generator 138,
    // up to 60 m long, its collar's outline read every 4 m or closer.)
    // (Its collar, `collarOf`: TEE_COLLAR m round a complex's pad since generator 140.)
    const ring = (p, n) => Array.from({length: n}, (_, i) => {
     const a = i * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a), {hx, rz: hz} = collarOf(p);
     const m = Math.min(Math.abs(c) > 1e-6 ? hx / Math.abs(c) : 1e9, Math.abs(s) > 1e-6 ? hz / Math.abs(s) : 1e9);
     return {x: p.x + c * m * p.uz + s * m * p.ux, z: p.z - c * m * p.ux + s * m * p.uz};
    });
    const oval = (p, kx, kz, n) => Array.from({length: n}, (_, i) => {
     const a = i * 2 * Math.PI / n, ac = Math.cos(a) * p.hx * kx, al = Math.sin(a) * p.rz * kz;
     return h.toWorld({x: p.x + ac * p.uz + al * p.ux, z: p.z - ac * p.ux + al * p.uz});
    });
    for (const {p} of pads) {
     // Round the collar's outline, corners included.
     const ck = collarOf(p), n = Math.max(12, 4 * Math.ceil((ck.hx + ck.rz) / 4));
     for (const {x: lx, z: lz} of ring(p, n)) {
      const surf = localSurface(h, lx, lz);
      if (surf === 'green' || surf === 'fringe' || surf === 'water' || surf === 'sand')
       invariants.padOnGroundItMayNotUse++;
     }
    }
    for (const t of Object.values(h.tees)) {
     counts.tees++;
     series.lateral.push(Math.abs(t.x - h.center(t.z)));
     // Every marker must stand on some pad, its own or a neighbour's, in the pad's own frame and by
     // its own half-width (generator 138: the markers stand on a complex's centre line).
     if (!pads.some(({p}) => padDistance(p, t.x, t.z) < 0))
      invariants.markerOffItsPad++;
     const own = teePad(t) ?? (t.on ? teePad(h.tees[t.on]) : null) ?? {x: t.x, z: t.z, hx: TEE_PAD.x, rz: TEE_PAD.z, ux: 0, uz: 1};
     const pad = oval(own, .85, .85, 16).map(q => w.height(q.x, q.z));
     // A complex's collar (generator 140) is TEE_COLLAR m round its pad (`collarOf`); a tier's is
     // read only as far as its flat top reaches toward the other tier (its pad's edge plus 0.5 m),
     // the rest being the bank between them.
     const ck = collarOf(own), kx = ck.hx / own.hx * .95, kz = ck.rz / own.rz * .95;
     const tp = t.pad ?? (t.on ? h.tees[t.on]?.pad : null);
     const mate = tp?.tier ? Object.values(h.tees).map(m => m.pad).find(m => m && m !== tp && m.tier) : null;
     let collarPts = oval(own, kx, kz, 16);
     if (mate) {
      const sg = ((mate.x - own.x) * own.ux + (mate.z - own.z) * own.uz) >= 0 ? 1 : -1, lim = own.rz + .5;
      collarPts = Array.from({length: 16}, (_, i) => {
       const a = i * 2 * Math.PI / 16, ac = Math.cos(a) * own.hx * kx;
       let al = Math.sin(a) * own.rz * kz; if (al * sg > lim) al = sg * lim;
       return h.toWorld({x: own.x + ac * own.uz + al * own.ux, z: own.z - ac * own.ux + al * own.uz});
      });
     }
     const collar = collarPts.map(q => w.height(q.x, q.z));
     series.padSpread.push(Math.max(...pad) - Math.min(...pad));
     series.collarRelief.push(Math.max(...collar) - Math.min(...collar));
     // A mown collar stands flat round its pad (the country, generator 85). A complex's pad falls
     // 1% the way the land falls since generator 140 (course.js TEE_FALL; a 60 m runway 0.6 m end to
     // end), so its collar is read from the plane that fits it (least squares): what stands off that
     // plane by more than 0.5 m, or a plane steeper than 1.5% (PLACED), is tilted. An old pad as before.
     if (own.own) {
      const pts = collarPts.map((q, i) => { const l = h.toLocal(q); return [l.x - own.x, l.z - own.z, collar[i]]; });
      const fit = planeFit(pts), res = pts.map(([x, z, y]) => y - (fit.c + fit.a * x + fit.b * z));
      if (Math.max(...res) - Math.min(...res) > .5 || Math.sqrt(fit.a * fit.a + fit.b * fit.b) > .015) invariants.teeCollarTilted++;
     } else if (Math.max(...collar) - Math.min(...collar) > .5) invariants.teeCollarTilted++;
     // The crease a square plateau leaves under an oval of paint.
     let jump = 0, slope = 0;
     for (const scale of [1.05, 1.3, 1.8, 2.4]) {
      let prev = null;
      const pts = oval(own, scale, scale, 120);
      for (let i = 0; i <= 120; i++) {
       const q = pts[i % 120];
       const n = normalAt(w, q.x, q.z);
       slope = Math.max(slope, n.slope);
       if (prev) jump = Math.max(jump, Math.acos(Math.min(1, n.x * prev.x + n.y * prev.y + n.z * prev.z)) * DEG);
       prev = n;
      }
     }
     series.normalJump.push(jump);
     series.groundSlope.push(Math.atan(slope) * DEG);
    }
   }
   return {series, counts, invariants};
  },
 },

 // WHAT IS ACTUALLY STANDING IN A TEE SHOT, counted on the finished world.
 //
 // The generator refuses to PLACE anything in a launch corridor, so this looks
 // like a metric that can only ever read zero. It is not, and that is the
 // point: it calls the same `blocksLaunch` against the world that was built,
 // which is the only thing that can catch a rule applied to one kind of body
 // and not another. Rocks were tested as a dimensionless POINT against a
 // ceiling that was not their height, and never consulted the tee fan at all,
 // so the generator's own answer was "nothing is in the way" while boulders
 // stood in the shot. Reported as blocked tee boxes in desert and mountain --
 // the two biomes with the most rocks, at twice the scale of anywhere else.
 //
 // Rocks are counted on the standard fixtures because `scatter.rocks` does not
 // depend on the trees setting. Trees need `--set trees=65`.
 teeclear: {
  describe: 'trees, rocks, bushes and houses standing in a tee shot or in the view from the tees',
  run(w) {
   const launch = launchCorridors(w.holes, (x, z) => w.height(x, z));
   const fans = teeFans(w.holes);
   const counts = {rocks: 0, trees: 0, rocksChecked: 0, treesChecked: 0};
   // An invariant, not a reading: the generator's own placement rules say none
   // of this can happen, so any of it is a rule applied unevenly.
   const invariants = {rockInATeeShot: 0, rockInTheTeeView: 0,
    treeInATeeShot: 0, treeInTheTeeView: 0};
   for (const r of w.rocks || []) {
    // A FEATURE is placed in the fairway on purpose -- the lone cypress, the
    // boulder you play around -- and it obeys its own standoff rule rather than
    // this one. Counting it here would report the setting working as a fault,
    // which is how a metric starts lying about the thing it exists to watch.
    if (r.feature) continue;
    counts.rocksChecked++;
    // The stone's own crown and its own width, which is what a ball meets --
    // never `scale`, which is neither.
    if (blocksLaunch(launch, r.x, r.z, r.y, r.top, r.reach)) {counts.rocks++; invariants.rockInATeeShot++;}
    else if (inTeeFan(fans, r.x, r.z, r.reach)) invariants.rockInTheTeeView++;
   }
   // BUSHES AND HOUSES IN THE VIEW (12 October 2026). Neither can be hit by a
   // tee shot -- a bush is under the ball, a house is off the line -- but both
   // stood in what the golfer sees. `blocksView` is the generator's own test:
   // the top above the line from the eye to the target, inside a tee's forward
   // view. A house is judged by its built height and half its footprint's
   // diagonal, the generator by the tallest a house can be, so the generator
   // is the stricter of the two and this must read zero.
   counts.bushesChecked = 0; counts.housesChecked = 0;
   invariants.bushInTheTeeView = 0; invariants.houseInTheTeeView = 0;
   for (const t of w.trees || []) {
    if (!GROUND_PLANTS.has(t.kind)) continue;
    counts.bushesChecked++;
    if (blocksView(launch, t.x, t.z, t.y + t.h, t.r)) invariants.bushInTheTeeView++;
   }
   for (const h of w.homes || []) {
    counts.housesChecked++;
    if (blocksView(launch, h.x, h.z, h.y + h.height, Math.hypot(h.width, h.depth) / 2)) invariants.houseInTheTeeView++;
   }
   for (const t of w.trees || []) {
    // Ground cover has no trunk and cannot block anything; a feature tree is
    // placed in the fairway ON PURPOSE and gets only the near stretch, which
    // `blocksLaunch` already knows about through its own standoff.
    if (GROUND_PLANTS.has(t.kind) || t.feature) continue;
    counts.treesChecked++;
    const girth = Math.min(t.h * .027, 3.6);
    if (blocksLaunch(launch, t.x, t.z, t.y, t.y + t.h, girth)) {counts.trees++; invariants.treeInATeeShot++;}
    else if (inTeeFan(fans, t.x, t.z, girth)) invariants.treeInTheTeeView++;
   }
   return {series: {}, counts, invariants};
  },
 },

 blind: {
  describe: 'how much ground stands between a tee and its landing area',
  run(w) {
   const series = {blue: [], white: [], red: [], blockedAt: [], nearOver: []};
   const counts = {blockedOver1m: 0, blockedOver3m: 0, shots: 0,
    blockedInside30m: 0, blocked30to80m: 0, blockedBeyond80m: 0,
    nearOver15cm: 0, nearOver50cm: 0};
   for (const h of w.holes) for (const [name, t] of Object.entries(h.tees)) {
    const q = h.toWorld(t);
    // The same call the generator makes, against the finished terrain.
    const {over} = sightline(h, t, w.height(q.x, q.z) + TEE_EYE, (x, z) => w.height(x, z));
    if (series[name]) series[name].push(over);
    counts.shots++;
    if (over > 1) counts.blockedOver1m++;
    if (over > 3) counts.blockedOver3m++;
    // WHERE THE BLOCKING GROUND IS, which decides whether this is the tee's own
    // platform or the country beyond it. Shortening a pad cannot help with a
    // rise 90 m out, and the first attempt at this work assumed it could.
    //
    // The walk mirrors `sightline` exactly rather than re-deriving it: same
    // start, same step, same corridor gate, same eye and target heights. It
    // only records the distance at which the worst obstruction sits.
    {
     const reach = h.par === 3 ? h.length - t.z : Math.min(h.length - t.z - 30, 250 * .9144);
     if (reach >= 60) {
      const aimZ = t.z + reach, aim = {x: h.center(aimZ), z: aimZ};
      const aw = h.toWorld(aim);
      const target = w.height(aw.x, aw.z), eyeY = w.height(q.x, q.z) + TEE_EYE;
      const span = Math.hypot(aim.x - t.x, aim.z - t.z) || 1;
      const wide = (h.settings?.semiRough ?? 6) + 45;
      // THE WALK STARTS AT 2 m, NOT AT 12. The generator's own `sightline`
      // begins at 12 m because that is past its own pad -- which means nothing
      // in the generator has ever looked at the ground immediately in front of
      // a tee, and that is precisely where a shoulder ramping UP to higher
      // natural ground would sit. A metric that inherits the blind spot of the
      // thing it is checking cannot report on it.
      let worst = 0, at = 0, near = 0;
      for (let d = 2; d < span * .8; d += 2) {
       const u = d / span, lx = t.x + (aim.x - t.x) * u, lz = t.z + (aim.z - t.z) * u;
       const centre = h.center(lz), half = fairwayWidth(h, lz, 0, Math.sign(lx - centre) || 1);
       if (half && Math.abs(lx - centre) > half + wide) continue;
       const p = h.toWorld({x: lx, z: lz});
       const o = w.height(p.x, p.z) - (eyeY + (target - eyeY) * u);
       if (o > worst) {worst = o; at = d;}
       if (d <= 40 && o > near) near = o;
      }
      // Every shot contributes its worst NEAR obstruction, so the distribution
      // says how much ground sits in front of a tee across the whole course --
      // not only on the shots already counted as blind.
      series.nearOver.push(near);
      if (near > .15) counts.nearOver15cm++;
      if (near > .5) counts.nearOver50cm++;
      if (over > 1) {
       series.blockedAt.push(at);
       if (at < 30) counts.blockedInside30m++;
       else if (at < 80) counts.blocked30to80m++;
       else counts.blockedBeyond80m++;
      }
     }
    }
   }
   return {series, counts, invariants: {}};
  },
 },

 // HOW A TEE SITS ON ITS LAND (piece 6, part 1, step 1). Two counts the owner
 // asked for -- how far each tee stands above where its drive comes down, and
 // how many tee shots are BLIND (none of the landing zone seen from the tee)
 // -- and the slopes the hole finder will be judged by. Readings only: no
 // invariant yet. Every bit of geometry is src/landing-view.js's, the same
 // functions the finder will call.
 land: {
  describe: 'tee height above its landing area, blind tee shots, landing and green-site slopes, how much each hole climbs',
  run(w) {
   const series = {'teeAboveLanding.blue': [], 'teeAboveLanding.white': [], 'teeAboveLanding.red': [],
    landingVisible: [], landingSlope: [], greenSiteSlope: [], holeClimb: []};
   const counts = {shots: 0, blindTeeShots: 0, teeAbove10m: 0,
    landingPointsOnSand: 0, landingPointsOnWater: 0, landingPointsOther: 0, landingZonesNoneMown: 0, landingSteepAtHazard: 0, landingTooSteep: 0};
   const height = (x, z) => w.height(x, z);
   // ONE INVARIANT AND ONE COUNT THAT IS MEANT TO BECOME ONE (piece 6, part 1, step 7; plan
   // section 6). `landingTooSteep` was planned as an invariant and is a COUNT for now (6 December
   // 2026): with the smoothed strip gone it reads 22 on the `land` tier at 18 holes, and a bench
   // that exits on it cannot be used for anything else. It goes back among the invariants when it
   // reaches zero (TODO.md, *Fairway 1.0*, piece 6).
   // `landingTooSteep`: a landing zone (`zoneSlope`, below: its steepest finished slope over the
   // mown points) steeper than 15% (PLACED; research Q4 puts 10% where a ball rolls off). COUNTED
   // ONLY ON LAND-FIRST HOLES (`h.teeBase`, set by the hole finder) until step 10: the old path's
   // courses already read 12 to 29% on fairway at pond shelves (below), on ground part 1 does not
   // touch, and would make it non-zero from the start.
   // `holesOverlap`: a point of a hole's centre line, every 8 m from where its turf starts to its
   // green, that is another hole's fairway, green, fringe or tee by that hole's own `localSurface`.
   // Two holes a links pairs on one shared fairway (`sharedFairway` on both) may meet fairway on
   // fairway (tests/land-first.test.mjs does the same). Every landscape.
   const invariants = {holesOverlap: 0};
   const PLAY = new Set(['fairway', 'green', 'fringe', 'tee']);
   for (const h of w.holes) for (let z = h.mowStart ?? h.fairwayStart ?? 0; z <= h.length; z += 8) {
    const q = h.toWorld({x: h.center(z), z});
    for (const o of w.holes) {
     if (o === h) continue;
     const l = o.toLocal(q), k = localSurface(o, l.x, l.z);
     if (k === 'fairway' && h.sharedFairway && o.sharedFairway) continue;
     if (PLAY.has(k)) invariants.holesOverlap++;
    }
   }
   // RESCOPED (6 December 2026): a zone over 15% at a hazard -- the steepest
   // kept point with one of the hole's ponds within 40 m or a bunker within 3 m
   // (course.js `insideOval`, the hole's own frame) -- is counted as
   // `landingSteepAtHazard`: ponds and bunkers are a later part of piece 6.
   // `landingTooSteep` is the rest. PLACED: 40 m, 3 m.
   const steep = (h, s, zone, keep) => {
    if (h.teeBase === undefined || !(s > .15)) return;
    let worst = null, ws = -1;
    for (const p of zone.points) { const q = h.toWorld(p); if (!keep(q)) continue; const v = slopeAt(height, q.x, q.z); if (v > ws) { ws = v; worst = p; } }
    const hazard = worst && ((h.ponds || []).some(o => insideOval(worst.x, worst.z, o, 40)) || (h.bunkers || []).some(b => insideOval(worst.x, worst.z, b, 3)));
    if (hazard) counts.landingSteepAtHazard++; else counts.landingTooSteep++;
   };
   // THE LAND BEFORE THE GREEN WAS SHAPED: `world.land` (course.js `land`), the
   // field `shapedNoTees` starts from before its ponds and greens are blended
   // in. On the current generator it already carries the corridor's levelling
   // (`floorAt`), so it is the land the green was SET on rather than untouched
   // country; the finished ground stands in only if a world lacks it.
   const site = typeof w.land === 'function' ? (x, z) => w.land(x, z) : height;
   for (const h of w.holes) {
    for (const name of Object.keys(h.tees)) {
     const v = landingView(h, name, undefined, height);
     if (!v) continue;
     counts.shots++;
     const above = v.teeY - v.landY;
     series[`teeAboveLanding.${name}`]?.push(above);
     // PLACED: 10 m, a reading only (no source gives a typical drop from an
     // elevated tee; RESEARCH, *Piece 6: land first*).
     if (above > 10) counts.teeAbove10m++;
     series.landingVisible.push(v.share);
     if (v.visible === 0) counts.blindTeeShots++;
     // THE LANDING SLOPE IS READ ON MOWN GROUND ONLY (6 December 2026). The
     // first readings put 38% at the 95th percentile on the `land` tier; of
     // the zone points steeper than 12%, 30 were in sand, 25 in water, 33 on
     // semi-rough at a pond's bank and 3 on a par 3's green, the rest
     // fairway. A drive is meant to land on fairway (on a par 3 the green),
     // so only those points count; every point left out is counted by its
     // surface, never dropped silently. A par 3's zone is its green whichever
     // tee plays it, so it is counted once a hole, below.
     //
     // WHAT IS LEFT ABOVE 12% ON FAIRWAY (the same day, `land` tier, 129
     // points): 11 within 1.5 m of a bunker (the slope's 1.5 m step reaches
     // into its bowl), 72 within 3 to 6 m of semi-rough, mostly at ponds, and
     // 58 with nothing but fairway within 6 m -- 47 of those on Gorse Bluff.
     // At those 58 the finished ground is 12 to 29% steep where `world.land`
     // is 2 to 5%, and 0.3 to 6.9 m below it; each is 83 to 129 m from a pond's
     // centre, 75 m or more from any green. So something after `land` -- most
     // likely the pond shelves (`shapedNoTees`) -- cuts into the fairway.
     // Reported, not filtered away (RESEARCH, *Piece 6: land first*).
     if (h.par !== 3) {
      const s = zoneSlope(h, v.zone, height, q => {
       const sf = w.surface(q.x, q.z);
       if (sf === 'fairway') return true;
       const k = sf === 'sand' ? 'landingPointsOnSand' : sf === 'water' ? 'landingPointsOnWater' : 'landingPointsOther';
       counts[k]++;
       return false;
      });
      if (s >= 0) { series.landingSlope.push(s * 100); steep(h, s, v.zone, q => w.surface(q.x, q.z) === 'fairway'); } else counts.landingZonesNoneMown++;
     }
    }
    if (h.par === 3) {
     const zone = landingZone(h, Object.keys(h.tees)[0]);
     if (zone) {
      const s = zoneSlope(h, zone, height, q => {
       const sf = w.surface(q.x, q.z);
       if (sf === 'green') return true;
       counts.landingPointsOther++;
       return false;
      });
      if (s >= 0) { series.landingSlope.push(s * 100); steep(h, s, zone, q => w.surface(q.x, q.z) === 'green'); } else counts.landingZonesNoneMown++;
     }
    }
    series.greenSiteSlope.push(greenSiteSlope(h, site) * 100);
    // The rise from the back tee to the green's centre, finished ground.
    const back = Object.values(h.tees)[0];
    if (back) {
     const t = h.toWorld(back), g = h.toWorld(h.green ?? h.pin);
     series.holeClimb.push(w.height(g.x, g.z) - w.height(t.x, t.z));
    }
   }
   // A LANDING THAT TIPS INTO WATER (6 December 2026, generator 108). `landingTipsToWater`: fairway
   // points on a 3 m lattice inside a landing patch's core (course.js `landingCore`, the ellipse
   // `shapedNoTees` lays its plane over; each point counted once per course) whose ground falls more
   // than 15% over 2 m (`slopeAt`, 1 m each way) with water within 20 m straight down that fall;
   // `holesTippingToWater`: the holes with any. Land-first holes only (`h.patches`). A COUNT, not an
   // invariant yet. PLACED: 3 m, 15%, 2 m, 20 m (the trace that found it: TODO.md, RESEARCH.md
   // *A pond kept clear of the landing*).
   {
    const seen = new Set(), tipped = new Set();
    counts.landingTipsToWater = 0;
    for (const h of w.holes) for (const p of h.patches || []) {
     const t = landingCore(h, p), R = Math.max(t.A, t.B);
     for (let a = -R; a <= R; a += 3) for (let b = -R; b <= R; b += 3) {
      if ((a / t.A) ** 2 + (b / t.B) ** 2 > 1) continue;
      const x = t.x + a * t.ux + b * t.vx, z = t.z + a * t.uz + b * t.vz, key = `${Math.round(x / 3)},${Math.round(z / 3)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (w.surface(x, z) !== 'fairway') continue;
      const g = slopeAt(height, x, z, 1);
      if (!(g > .15)) continue;
      const gx = (height(x + 1, z) - height(x - 1, z)) / 2, gz = (height(x, z + 1) - height(x, z - 1)) / 2;
      for (let d = 2; d <= 20; d += 2) if (w.surface(x - gx / g * d, z - gz / g * d) === 'water') { counts.landingTipsToWater++; tipped.add(h); break; }
     }
    }
    counts.holesTippingToWater = tipped.size;
   }
   return {series, counts, invariants};
  },
 },

 // THE TEES BEFORE PART 3 (piece 6, part 3, step 1; 9 December 2026). Readings only, no invariant:
 // the figures the tee rework is judged against (docs/studies/fairway-1-0/part-3-plan.md, step 1).
 // A group of its own rather than more lines in `tees` and `land`, so those groups' figures cannot
 // move, and because the cause split re-runs the hole finder (below). Every piece of geometry is
 // src's: `teePad`, `teeBox`, `teeFrame`-style axes from the pad's own `ux, uz`, `sightline`,
 // `landingView`, `w.teeSites`, `w.land`, `w.nearby`, `layoutCourse`.
 //
 // - `area.pads`, `area.collars`: m2 of teeing ground a hole, the union of its pads (`teeBox` < 0
 //   on a 0.5 m lattice), and with their mown collars.
 // - `proud`: how far each pad stands above the ground its site gave it, `level - site` from
 //   `w.teeSites` (the generator's own record: the order raise, the sight lift and the merge; on a
 //   complex's pad since generator 140 the sight lift, its 1% fall and a tier pair's shared level).
 //   `proudLand`: the pad's finished level above the median of `w.land` round its collar (the
 //   natural ground; `w.land` carries the rock-tee perches, so a rock tee reads near zero here).
 // - `bank`: the steepest finished slope, degrees, on rays out from the collar's edge to 33 m (the
 //   widest shoulder, 9 + 24), counted only where the finished ground stands more than 0.25 m off
 //   `w.land` (PLACED) and has been moved toward the pad's level, and is not bare rock, in one
 //   unbroken run out from the collar's edge, so a hillside the pad sits on, a bunker, a pond's,
 //   creek's or marsh's cut or a crag is not read as its bank. Near the forward tee the fairway's own
 //   shaping (a landing patch, the carry) can still enter; read as an upper bound.
 // - `aboveLanding.<set>`, `high` (over 10 m), `blindLV`: the `land` group's own `landingView` call
 //   and thresholds, so `high` and `blindLV` equal `land.teeAbove10m` and `land.blindTeeShots`.
 // - `blindSL`: `sightline` from the finished tee over the finished ground blocked by more than 1 m
 //   (the `blind` group's `blockedOver1m`); `blindBoth`, `blindLVonly`, `blindSLonly`: the gap.
 // - CAUSES, first match wins, for `high` and `blindLV` alike: `rock` (`h.rockTee`); `unclean`
 //   (the finder kept the hole unclean for that very reason: 'drop' for a high tee, 'blind' for a
 //   blind one; `layoutCourse(...).found[i].unclean`); `fallback` (rung 3, the template line, or
 //   5, pushed aside); `lifted` (the pad's sight lift over 5 cm); `rest`. `relaxed` counts, beside
 //   the split and not in it, high or blind tees on a hole that took rung 1, 2 or 4 (rung 4 is
 //   course-wide). `OtherUnclean`: high or blind tees put in `lifted` or `rest` on a hole the
 //   finder kept unclean for another reason (its check stops at 'drop' or 'climb' before it looks
 //   for a blind shot). `LiftAtCap`: those in `lifted` whose pad is at the lift cap (course.js TEE_LIFT_CAP, 1.2 m since generator 140). The
 //   finder is consulted on land-first holes only (`h.teeBase`); elsewhere `unclean` is null.
 //   `blindTees` is 0 by default, so no hole is blind by setting on these fixtures.
 // - `ownGround400`: a footprint probe, NOT a candidate refusal rate (the refusals are inside the
 //   siting loop, course.js, and cannot be counted from here; step 2). For each hole, every pad's
 //   collar outline scaled by sqrt(400 / today's pads' area) about its own centre, 24 points round
 //   it: pads whose scaled collar reaches another hole's ground (`w.nearby`). `ownGroundToday`:
 //   the same with today's collar (siting refuses that, so it reads 0 unless a pad fell back).
 //
 // Set TEE_BY_BIOME=1 in the environment for every count and series again under `<biome>.`, for a
 // table a landscape a row (worker threads inherit the environment).
 teeparts: {
  describe: 'piece 6 part 3 before figures: tee area, how proud and steep, high and blind tees by cause',
  run(w) {
   const series = {'area.pads': [], 'area.collars': [], proud: [], proudLand: [], bank: [],
    'aboveLanding.blue': [], 'aboveLanding.white': [], 'aboveLanding.red': [], slOver: []};
   const C = ['rock', 'unclean', 'fallback', 'lifted', 'rest'];
   const counts = {holes: 0, tees: 0, pads: 0, holesRock: 0, holesUnclean: 0, holesFallback: 0, holesRelaxed: 0,
    // (Generator 140: tier pairs, those whose back tier did not stand where its forward tier put it,
    // and the steps between tiers, `tierStep`, forward minus back, signed by the hole's rise.)
    tierPairs: 0, tierApart: 0,
    padsLifted: 0, proudOver1m: 0, proudOver2m: 0, bankOver18deg: 0, bankOver27deg: 0,
    high: 0, blindLV: 0, blindSL: 0, blindBoth: 0, blindLVonly: 0, blindSLonly: 0, highRelaxed: 0, blindRelaxed: 0,
    highOtherUnclean: 0, blindOtherUnclean: 0, highLiftAtCap: 0, blindLiftAtCap: 0,
    ownGround400: 0, ownGroundToday: 0,
    // Since generator 138: the siting's candidates tried and refused for another hole's ground
    // (course.js counts them, `teeSites`), pads made smaller for want of a site, and holes by kind.
    siteTried: 0, siteRefusedOtherHole: 0, padsShrunk: 0};
   for (const c of C) { counts[`high.${c}`] = 0; counts[`blind.${c}`] = 0; }
   for (const k of TEE_KINDS) counts[`kind.${k}`] = 0;
   const height = (x, z) => w.height(x, z);
   const land = typeof w.land === 'function' ? (x, z) => w.land(x, z) : height;
   // The join to `w.teeSites`: course.js builds them hole by hole, tee by tee, padded tees only.
   const sites = w.teeSites || [];
   let si = 0;
   const padsOf = new Map();
   for (const h of w.holes) {
    const list = [];
    for (const [name, t] of Object.entries(h.tees)) {
     const p = teePad(t);
     if (!p) continue;
     const s = sites[si++];
     const q = h.toWorld({x: p.x, z: p.z});
     if (!s || s.hole !== h.hole || Math.hypot(s.x - q.x, s.z - q.z) > .05)
      throw new Error(`teeparts: teeSites do not line up with hole ${h.hole} ${name}`);
     list.push({name, t, p, s});
    }
    padsOf.set(h, list);
   }
   // The finder's record (`found[i].unclean` is not kept on the world): the finder run again on the
   // same settings, checked hole by hole against the world. Doubles the finder's share of a course.
   let found = null;
   const finder = () => {
    if (found) return found;
    const laid = layoutCourse(w.settings);
    if (laid.found.length !== w.holes.length) throw new Error('teeparts: layoutCourse found a different number of holes');
    laid.found.forEach((f, i) => {
     const h = w.holes[i];
     if (f.teeBase !== h.teeBase || JSON.stringify(f.forced) !== JSON.stringify(h.forced))
      throw new Error(`teeparts: layoutCourse does not match the world at hole ${i}`);
    });
    return (found = laid.found);
   };
   // A point on a pad's frame: `across` and `along` the pad, as course.js's siting rim turns them.
   const at = (h, p, cx, a, b) => h.toWorld({x: cx + a * p.uz + b * p.ux, z: p.z - a * p.ux + b * p.uz});
   const rimK = (c, n, rx, rz) => Math.min(Math.abs(c) > 1e-6 ? rx / Math.abs(c) : 1e9, Math.abs(n) > 1e-6 ? rz / Math.abs(n) : 1e9);
   w.holes.forEach((h, hi) => {
    if (!h.tees) return;
    counts.holes++;
    const pads = padsOf.get(h);
    const rungs = h.forced || [];
    if (h.rockTee) counts.holesRock++;
    const fallback = rungs.includes(3) || rungs.includes(5), relaxed = rungs.some(r => r === 1 || r === 2 || r === 4);
    if (fallback) counts.holesFallback++;
    if (relaxed) counts.holesRelaxed++;
    // Area, a 0.5 m lattice over the box round every collar.
    if (pads.length) {
     let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
     // (Each pad by its own centre and size, `teePad`: a tee complex's since generator 138.)
     for (const {p} of pads) { const ck = collarOf(p), R = Math.hypot(ck.hx, ck.rz) + 1; x0 = Math.min(x0, p.x - R); x1 = Math.max(x1, p.x + R); z0 = Math.min(z0, p.z - R); z1 = Math.max(z1, p.z + R); }
     let nPad = 0, nCol = 0;
     for (let x = x0; x <= x1; x += .5) for (let z = z0; z <= z1; z += .5) {
      let inPad = false, inCol = false;
      for (const {t, p} of pads) {
       if (padDistance(p, x, z) < 0) inPad = true;
       if (padDistance(p, x, z, true) < 0) inCol = true;
      }
      if (inPad) nPad++;
      if (inCol) nCol++;
     }
     series['area.pads'].push(nPad * .25); series['area.collars'].push(nCol * .25);
     // The 400 m2 probe: each collar scaled by the same factor about its own centre.
     const k400 = Math.sqrt(400 / Math.max(1, nPad * .25));
     for (const {t, p} of pads) {
      for (const [k, key] of [[1, 'ownGroundToday'], [k400, 'ownGround400']]) {
       let hit = false;
       for (let i = 0; i < 24 && !hit; i++) {
        const a = i * Math.PI / 12, c = Math.cos(a), n = Math.sin(a);
        const ck = collarOf(p), rx = ck.hx * k, rz = ck.rz * k, r = rimK(c, n, rx, rz);
        const q = at(h, p, p.x, c * r, n * r);
        if (w.nearby(q.x, q.z) !== h) hit = true;
       }
       if (hit) counts[key]++;
      }
     }
    }
    // Each pad: proud, bank, lift.
    const liftOf = new Map();
    if (h.teeKind) counts[`kind.${h.teeKind}`]++;
    for (const {t, p, s} of pads) {
     counts.pads++;
     counts.siteTried += s.tried ?? 0; counts.siteRefusedOtherHole += s.refused ?? 0;
     if ((s.shrunk ?? 1) < 1) counts.padsShrunk++;
     liftOf.set(t, s.lift);
     if (s.lift > .05) counts.padsLifted++;
     const proud = s.level - s.site;
     series.proud.push(proud);
     if (proud > 1) counts.proudOver1m++;
     if (proud > 2) counts.proudOver2m++;
     const ring = [];
     let bank = 0;
     for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12, c = Math.cos(a), n = Math.sin(a);
      const ck = collarOf(p), rx = ck.hx, rz = ck.rz, r = rimK(c, n, rx, rz);
      const e = at(h, p, p.x, c * r, n * r);
      ring.push(land(e.x, e.z));
      for (let d = .5; d <= 33; d += 1) {
       const q = at(h, p, p.x, c * (r + d), n * (r + d));
       // The tee's own earthwork only: ground moved more than 0.25 m off the land, and moved
       // TOWARD the pad's level (a bunker or a pond's cut moves it away and is not counted), in
       // one run out from the collar's edge: the walk stops at the first point that is not, so a
       // creek's or a marsh's cut further out, also moved toward a low pad's level, is not read
       // (the Lowcountry read 50 banks over 26.6 degrees of 135 pads before this).
       const y = height(q.x, q.z), y0 = land(q.x, q.z);
       if (Math.abs(y - y0) <= .25 || Math.sign(y - y0) !== Math.sign(s.level - y0) || Math.abs(s.level - y) >= Math.abs(s.level - y0)) break;
       // Nor bare rock: a crag's face cut near a tee (Mountain S2's 9th, 32 m out, 78 degrees)
       // is not the tee's bank.
       const sf = w.surface(q.x, q.z);
       if (sf === 'rock' || sf === 'coral') break;
       bank = Math.max(bank, normalAt(w, q.x, q.z, .75).slope);
      }
     }
     ring.sort((m, o) => m - o);
     series.proudLand.push(s.level - ring[ring.length >> 1]);
     const deg = Math.atan(bank) * DEG;
     series.bank.push(deg);
     // PLACED: 1 in 3 (18.4 degrees) the usual steepest mown bank, 1 in 2 (26.6) a steep one.
     if (deg > 18.4) counts.bankOver18deg++;
     if (deg > 26.6) counts.bankOver27deg++;
    }
    {
     const tl = pads.filter(e => e.s.tier);
     if (tl.length === 2) {
      const back = tl.find(e => !e.s.step) ?? tl[0], front = tl.find(e => e !== back);
      counts.tierPairs++;
      if (!back.s.rigid) counts.tierApart++;
      (series.tierStep ??= []).push((front.s.level - back.s.level) * ((h.teeRise ?? 0) < 0 ? -1 : 1));
     }
    }
    for (const [name, t] of Object.entries(h.tees)) {
     counts.tees++;
     const q = h.toWorld(t);
     const sl = sightline(h, t, height(q.x, q.z) + TEE_EYE, height).over;
     series.slOver.push(sl);
     const v = landingView(h, name, undefined, height);
     const lvBlind = !!v && v.visible === 0, slBlind = sl > 1;
     if (slBlind) counts.blindSL++;
     if (lvBlind && slBlind) counts.blindBoth++;
     else if (lvBlind) counts.blindLVonly++;
     else if (slBlind) counts.blindSLonly++;
     if (!v) continue;
     const above = v.teeY - v.landY;
     series[`aboveLanding.${name}`]?.push(above);
     const high = above > 10;
     if (high) counts.high++;
     if (lvBlind) counts.blindLV++;
     if (!high && !lvBlind) continue;
     const why = h.teeBase === undefined ? null : finder()[hi].unclean;
     const own = pads.find(e => e.t === t) ?? pads[0];
     const lift = own ? liftOf.get(own.t) : 0, lifted = lift > .05;
     const cause = want => h.rockTee ? 'rock' : why === want ? 'unclean' : fallback ? 'fallback' : lifted ? 'lifted' : 'rest';
     // The finder's check answers 'drop' or 'climb' before it looks for a blind shot, so a blind
     // tee on a hole kept unclean for another reason lands in `lifted` or `rest`: counted beside.
     const tally = (kind, want) => {
      const k = cause(want);
      counts[`${kind}.${k}`]++;
      if (relaxed) counts[`${kind}Relaxed`]++;
      if ((k === 'lifted' || k === 'rest') && why && why !== want) counts[`${kind}OtherUnclean`]++;
      if (k === 'lifted' && lift >= TEE_LIFT_CAP - 1e-6) counts[`${kind}LiftAtCap`]++;
     };
     if (high) tally('high', 'drop');
     if (lvBlind) tally('blind', 'blind');
    }
    // A hole the finder kept unclean at all, for any reason (land-first holes only).
    if (h.teeBase !== undefined && finder()[hi].unclean) counts.holesUnclean++;
   });
   for (const k of Object.keys(series)) if (!series[k].length) delete series[k];
   if (process.env.TEE_BY_BIOME) {
    const b = w.settings?.biome ?? 'unknown';
    for (const k of Object.keys(counts)) counts[`${b}.${k}`] = counts[k];
    for (const k of Object.keys(series)) series[`${b}.${k}`] = series[k];
   }
   return {series, counts, invariants: {}};
  },
 },

 channels: {
  describe: 'where rivers and creeks run, how far, and what they keep clear of',
  run(w) {
   const series = {length: [], turning: [], greenClearance: [], pondGap: []};
   const counts = {requested: 0, placed: 0, endEdge: 0, endSink: 0, endSea: 0,
    endTrimmed: 0, endConfluence: 0, endStall: 0};
   const invariants = {stationInsideAFairway: 0, stationOnAGreen: 0, waterInsideAnotherBody: 0};
   counts.requested += w.streams.requested;
   for (const st of w.streams.streams) {
    counts.placed++;
    const key = 'end' + st.end[0].toUpperCase() + st.end.slice(1);
    if (key in counts) counts[key]++;
    let run = 0, turn = 0;
    for (let i = 1; i < st.points.length; i++) {
     const a = st.points[i - 1], b = st.points[i];
     run += Math.hypot(b.x - a.x, b.z - a.z);
     if (i > 1) {
      const p = st.points[i - 2];
      const t = Math.atan2((a.x - p.x) * (b.z - a.z) - (a.z - p.z) * (b.x - a.x),
       (a.x - p.x) * (b.x - a.x) + (a.z - p.z) * (b.z - a.z));
      turn += Math.abs(t);
     }
    }
    series.length.push(run);
    series.turning.push(turn / (Math.PI * 2));
    for (const p of st.points) for (const h of w.holes) {
     const q = h.toLocal(p);
     if (q.z < 0 || q.z > h.length) continue;
     const off = q.x - h.center(q.z), half = fairwayWidth(h, q.z, 0, Math.sign(off) || 1);
     if (half && Math.abs(off) < half + p.width * .5) invariants.stationInsideAFairway++;
    }
   }
   for (const h of w.holes) {
    const g = h.worldGreen ?? h.worldPin, radius = h.greenSize * Math.max(1, h.greenAspect);
    let near = Infinity;
    for (const st of w.streams.streams) for (const p of st.points)
     near = Math.min(near, Math.hypot(p.x - g.x, p.z - g.z) - p.width * .5 - radius);
    if (Number.isFinite(near)) {
     series.greenClearance.push(near);
     if (near < 0) invariants.stationOnAGreen++;
    }
    for (const p of h.ponds) {
     // A channel's own terminal pond is the one body it is supposed to reach.
     if (p.sink) continue;
     const edge = boundary(h, p, 48);
     let gap = Infinity;
     for (const st of w.streams.streams) for (const q of st.points) for (const v of edge)
      gap = Math.min(gap, Math.hypot(q.x - v.x, q.z - v.z) - q.width * .5);
     if (Number.isFinite(gap)) {
      series.pondGap.push(gap);
      if (gap < 0) invariants.waterInsideAnotherBody++;
     }
    }
   }
   return {series, counts, invariants};
  },
 },

 ponds: {
  describe: 'how far a pond reaches into play, and whether bodies overlap',
  run(w) {
   const series = {bite: []};
   const counts = {bodies: 0, bitingIn: 0, terminal: 0};
   const invariants = {pondCrossesAFairway: 0, overlappingBodies: 0};
   const all = [];
   for (const h of w.holes) for (const p of h.ponds) {
    counts.bodies++;
    if (p.sink) counts.terminal++;
    all.push({h, p});
    // The test's own measure (tests/measure/water-keep-out.mjs `pondCrossing`), imported, not
    // repeated: this loop used to judge a pond's far side against its centre at each rim point's
    // z, which on a bent line reads a pond's own side as the far one (parkland/S2 at 18 holes, 6
    // December 2026: a pond 5.9 m clear of its fairway counted as crossing it, by 0.1 m of centre
    // line). The test was corrected for exactly that at step 6 and this copy was not.
    const {reach, far} = pondCrossing(h, p);
    if (reach > 0) {counts.bitingIn++; series.bite.push(reach);}
    if (far) invariants.pondCrossesAFairway++;
   }
   // Boundary against boundary, both ways, because one oval can sit inside
   // another without either's sampled rim landing in the other.
   const hits = (a, b) => boundary(a.h, a.p, 32).some(q => {
    const l = b.h.toLocal(q);
    return Math.hypot(l.x - b.p.x, l.z - b.p.z) < 1e-9 ||
     ovalContains(b.p, l.x, l.z);
   });
   for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++)
    if (hits(all[i], all[j]) || hits(all[j], all[i])) invariants.overlappingBodies++;
   return {series, counts, invariants};
  },
 },

 // THE GROUND SHADER PAINTS ONLY THE OWNING HOLE'S HAZARDS. Which hole owns a
 // patch of ground is the owner atlas's own rule (owner-atlas.js): a large
 // lake's hole within 7 m of the lake, else `w.nearest` -- and a bunker reaching onto ground another hole owns is dug out there
 // (the excavation is every hole's, everywhere) but painted as that hole's
 // rough. Seen on the website's desert clip: a white sliver with a staircase
 // edge where the sand should have been, the rest of the bowl grassed over.
 // The ring is the excavation's own reach (1.15 of the outline, course.js).
 bunkers: {
  describe: 'whether every bunker sits wholly on ground its own hole owns',
  run(w) {
   const counts = {bunkers: 0};
   const invariants = {bunkerOnAnotherHolesGround: 0};
   for (const h of w.holes) for (const b of h.bunkers) {
    counts.bunkers++;
    const off = Array.from({length: 48}, (_, i) => {
     const e = ovalRadius(b, i * Math.PI / 24);
     return h.toWorld({x: b.x + e.x * 1.15, z: b.z + e.z * 1.15});
    }).some(q => (w.lakeOwner(q.x, q.z, 7) || w.nearest(q.x, q.z).h) !== h);
    if (off) invariants.bunkerOnAnotherHolesGround++;
   }
   return {series: {}, counts, invariants};
  },
 },
};

// THE SHAPES BEFORE PART 4 (piece 6, part 4, step 1; 10 December 2026). Readings only, no
// invariant: what generated greens, bunkers and ponds are TODAY, so the part's later steps are
// judged against it (docs/studies/fairway-1-0/part-4-plan.md, section 4, step 1). Every outline is
// src's own: `greenPoint` at `greenRadius` for a green, `ovalRadius` for a bunker or a body of
// water (banks and all); areas are the shoelace sum over those points (256 a green or a body of
// water, 128 a bunker), so this file computes no outline of its own.
//
// - greens: `greenArea` (m2); `greenDepthOverWidth`, the outline's extent along the approach over
//   its extent across it; `greenLongAxisOffApproach`, degrees (0 = the long axis down the line of
//   play, 90 = across it), the long axis being the widest of 180 one-degree directions; since
//   step 3a the same split by the axis each green should lie on: `greenDeepLongAxisOff` (a deep
//   green's, `greenAspect` under 1, long axis off the approach) and `greenWideShortAxisOff` (the
//   rest: the short axis off it, 90 less the long axis's); `greensTurned`, holes with a `greenTurn`. The approach comes from the centre line
//   APPROACH_BACK m short of the green's centre (a par 3, or a hole too short: the back tee).
//   PLACED: 60 m.
// - bunkers: `bunkersPerHole`, `bunkersPerCourse`, `bunkerArea`, `sandPerHole` (m2), `bunkerDepth`
//   (`b.depth`, what course.js digs). `removedAfterLayout`: bunkers `layoutCourse` laid that the
//   finished world does not have (by their place on the hole), which is the two drops course.js
//   makes after the layout -- off another hole's ground (the 1.15 ring) and washed out by a channel
//   -- TOGETHER: src records neither, and telling them apart would mean copying the two tests here.
//   `addedAfterLayout`: the other way (a links seam's pot bunkers, if laid after).
// - `hazardsMax`: bunkers + bodies of water on the course's worst hole (the hole table has 12 hazard
//   slots, ground.js); `holesOver12Hazards` counts the holes past it.
// - ponds (every body on a hole: `pond` placed by the hole, `sink` at a channel's end, `lake`
//   large): `pondArea`, `waterPerHole` (m2); `pondToLanding`, metres from the body's outline to the
//   nearest landing core of its hole (`landingCore`, `outsideLandingCore`; 0 when it reaches in),
//   and `pondsWithin40mOfLanding`; `pondCarryTeeToGreen`, a body the straight line from the back
//   tee to the green's centre crosses (`insideOval` every 2 m); `pondCrossesApproach`, one the
//   approach -- the centre line at the last landing patch (a par 3: the back tee) straight to the
//   green's centre -- crosses, and `pondLateralToApproach`, one that does not but whose outline
//   comes within LATERAL m of it. PLACED: 40 m (the plan's), 25 m.
// - `landingSteepAtPond`, `landingSteepAtBunker`, `landingSteepElsewhere`: the `land` group's
//   `landingSteepAtHazard` and `landingTooSteep`, by the same reading (its own calls and
//   thresholds), with the hazard split: a pond within 40 m first, then a bunker within 3 m. The
//   first two sum to `land.landingSteepAtHazard`.
// - `groundM2`, `pondM2`, `waterSurfaceM2`: the course's ground rectangle (2 halfX x 2 halfZ), its
//   bodies' water, and water by `w.surface` on 20000 seeded points of it (creeks, rivers and any
//   sea inside the rectangle too), for the share of the property under water.
// - `<biome>.holes`, `.greenM2`, `.bunkers`, `.sandM2`, `.ponds`, `.waterM2` and the series
//   `<biome>.hazardsMax`: the same, a landscape at a time, so one run gives the per-landscape table.
// Green and bunker KINDS: before step 3a there was one of each. Since step 3a (generator 144) the
// green's kind (`h.greenKind`) is counted as `kind.<name>`, and its tightest bend
// (`greenBendOutward`, `greenBendInward`, `greenBendTightest`, metres, from outline.js greenBend;
// `greenBendOverRadius`, the same over the green's mean radius sqrt(area/pi); `greensAtBendFloor`
// counts the greens the fit eased to green-form.js's `greenBendFloor`). Bunker kinds are step 4's.
const APPROACH_BACK = 60, LATERAL = 25;
const polyArea = pts => {
 let a = 0;
 for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p.x * q.z - q.x * p.z; }
 return Math.abs(a) / 2;
};
const ring = (o, n) => Array.from({length: n}, (_, i) => { const e = ovalRadius(o, i * Math.PI * 2 / n); return {x: o.x + e.x, z: o.z + e.z}; });
const segDist = (p, a, b) => {
 const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / l2));
 return Math.hypot(p.x - a.x - t * dx, p.z - a.z - t * dz);
};
const crossesBody = (a, b, o) => {
 const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 2));
 for (let i = 0; i <= n; i++) { const f = i / n; if (insideOval(a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f, o)) return true; }
 return false;
};
METRICS.shapes = {
 describe: 'greens, bunkers and ponds as generated today: sizes, counts, where the water lies (part 4\'s before figures)',
 run(w, settings = w.settings || {}) {
  const biome = settings.biome || 'unknown';
  const series = {greenArea: [], greenDepthOverWidth: [], greenLongAxisOffApproach: [], greenDeepLongAxisOff: [], greenWideShortAxisOff: [], greenBendOutward: [], greenBendInward: [], greenBendTightest: [], greenBendOverRadius: [],
   bunkersPerHole: [], bunkersPerCourse: [], bunkerArea: [], sandPerHole: [], bunkerDepth: [],
   hazardsMax: [], pondArea: [], waterPerHole: [], pondsPerHole: [], pondToLanding: [], [`${biome}.hazardsMax`]: []};
  const counts = {holes: 0, greenM2: 0, greensTurned: 0, greensAtBendFloor: 0, bunkers: 0, greensideBunkers: 0, fairwayBunkers: 0, sandM2: 0,
   removedAfterLayout: 0, addedAfterLayout: 0, holesOver12Hazards: 0,
   ponds: 0, 'ponds.pond': 0, 'ponds.sink': 0, 'ponds.lake': 0, pondM2: 0, pondsNoLanding: 0, pondsWithin40mOfLanding: 0,
   pondCarryTeeToGreen: 0, pondCrossesApproach: 0, pondLateralToApproach: 0,
   landingSteepAtPond: 0, landingSteepAtBunker: 0, landingSteepElsewhere: 0,
   groundM2: 0, waterSurfaceM2: 0};
  const by = {holes: 0, greenM2: 0, bunkers: 0, sandM2: 0, ponds: 0, waterM2: 0};
  const height = (x, z) => w.height(x, z);
  // What the layout laid, before the world's drops (see above).
  let laid = null;
  try { laid = layoutCourse(w.settings); } catch { laid = null; }
  const key = b => `${b.x.toFixed(3)},${b.z.toFixed(3)}`;
  let worst = 0;
  w.holes.forEach((h, i) => {
   counts.holes++; by.holes++;
   // Greens.
   const g = h.green ?? h.pin;
   const gpts = Array.from({length: 256}, (_, k) => { const a = k * Math.PI * 2 / 256; return greenPoint(h, a, greenRadius(h, a)); });
   const garea = polyArea(gpts);
   series.greenArea.push(garea); counts.greenM2 += garea; by.greenM2 += garea;
   if (h.greenTurn) counts.greensTurned++;
   // Since step 3a (generator 144): the green's kind, and its tightest bend (outline.js greenBend,
   // the edge's own derivatives), outward and inward, metres.
   counts[`kind.${h.greenKind ?? 'none'}`] = (counts[`kind.${h.greenKind ?? 'none'}`] ?? 0) + 1;
   { const bend = greenBend(h); series.greenBendOutward.push(bend.outward); if (Number.isFinite(bend.inward)) series.greenBendInward.push(bend.inward); series.greenBendTightest.push(bend.tightest); const R = Math.sqrt(greenArea(h) / Math.PI); series.greenBendOverRadius.push(bend.tightest / R); if (bend.tightest <= greenBendFloor(greenArea(h), settings.greenScale ?? 100) * 1.005) counts.greensAtBendFloor++; }
   const back = Object.values(h.tees || {})[0] || h.tee;
   const zA = (g.z ?? h.length) - APPROACH_BACK;
   const from = h.par === 3 || !(zA > 0) ? back : {x: h.center(zA), z: zA};
   if (from) {
    let ux = g.x - from.x, uz = g.z - from.z; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
    const extent = (cx, cz) => { let lo = Infinity, hi = -Infinity; for (const p of gpts) { const d = (p.x - g.x) * cx + (p.z - g.z) * cz; lo = Math.min(lo, d); hi = Math.max(hi, d); } return hi - lo; };
    series.greenDepthOverWidth.push(extent(ux, uz) / extent(-uz, ux));
    let best = -1, bestA = 0;
    for (let d = 0; d < 180; d++) { const a = d * Math.PI / 180, e = extent(Math.cos(a), Math.sin(a)); if (e > best) { best = e; bestA = a; } }
    const off = Math.abs(Math.acos(Math.min(1, Math.abs(Math.cos(bestA) * ux + Math.sin(bestA) * uz)))) * DEG;
    series.greenLongAxisOffApproach.push(off);
    // Since step 3a: a deep green (aspect under 1) should lie down the line, a wide one across it,
    // so each is read on the axis it should lie on: the deep green's long axis off the approach,
    // the wide green's short axis off it (90 less the long axis's).
    if (h.greenAspect != null && h.greenAspect < 1) series.greenDeepLongAxisOff.push(off);
    else series.greenWideShortAxisOff.push(90 - off);
   }
   // Bunkers.
   let sand = 0;
   for (const b of h.bunkers) {
    const a = polyArea(ring(b, 128));
    series.bunkerArea.push(a); sand += a;
    if (b.depth != null) series.bunkerDepth.push(b.depth);
    if (b.greenSide) counts.greensideBunkers++; else counts.fairwayBunkers++;
    // Since step 4 (generator 146): the bunker's kind, a landscape at a time too, and its tightest bend.
    const bk = `bkind.${b.kind ?? 'none'}`; counts[bk] = (counts[bk] ?? 0) + 1; by[bk] = (by[bk] ?? 0) + 1;
    series.bunkerBendTightest ??= []; series.bunkerBendTightest.push(hazardBend(b).tightest);
   }
   counts.bunkers += h.bunkers.length; by.bunkers += h.bunkers.length;
   series.bunkersPerHole.push(h.bunkers.length); series.sandPerHole.push(sand);
   counts.sandM2 += sand; by.sandM2 += sand;
   if (laid?.holes?.[i]) {
    const now = new Set(h.bunkers.map(key)), was = new Set(laid.holes[i].bunkers.map(key));
    for (const k of was) if (!now.has(k)) counts.removedAfterLayout++;
    for (const k of now) if (!was.has(k)) counts.addedAfterLayout++;
   }
   const hz = h.bunkers.length + h.ponds.length;
   worst = Math.max(worst, hz);
   if (hz > 12) counts.holesOver12Hazards++;
   // Ponds.
   const cores = (h.patches || []).map(p => landingCore(h, p));
   const lastPatch = (h.patches || []).length ? [...h.patches].sort((a, b) => b.z - a.z)[0] : null;
   const appFrom = h.par === 3 || !lastPatch ? back : {x: h.center(lastPatch.z), z: lastPatch.z};
   let water = 0;
   for (const p of h.ponds) {
    counts.ponds++; by.ponds++;
    counts[`ponds.${p.large ? 'lake' : p.sink ? 'sink' : 'pond'}`]++;
    // Since step 8 (generator 149): a hole's pond of the large kind lying along its fairway
    // (`place` 'lateral', course.js POND_LARGE), and the area of that kind.
    if (p.place === 'lateral') counts.pondsLargeKind = (counts.pondsLargeKind ?? 0) + 1;
    const pts = ring(p, 256), a = polyArea(pts);
    if (p.place === 'lateral') { series.pondLargeKindArea ??= []; series.pondLargeKindArea.push(a); }
    series.pondArea.push(a); water += a;
    if (cores.length) {
     let near = Infinity;
     for (const q of pts) { const v = h.toWorld(q); for (const t of cores) near = Math.min(near, outsideLandingCore(t, v.x, v.z)); }
     series.pondToLanding.push(near);
     if (near <= 40) { counts.pondsWithin40mOfLanding++; by.pondsInPlay = (by.pondsInPlay ?? 0) + 1; }
    } else counts.pondsNoLanding++;
    if (back && crossesBody(back, g, p)) counts.pondCarryTeeToGreen++;
    if (appFrom) {
     if (crossesBody(appFrom, g, p)) counts.pondCrossesApproach++;
     else if (pts.some(q => segDist(q, appFrom, g) <= LATERAL)) counts.pondLateralToApproach++;
    }
    // IN LOW GROUND, AND LYING ALONG THE FALL (piece 6, part 4, step 6; generator 147). Read on the
    // land model's own height (the layout's, before any shelf is cut), never a copy: a hole's pond
    // (not a lake or a sink) is in low ground when its centre stands 0.25 m (PLACED) or more below
    // the mean of 16 points 20 and 40 m round it; it lies along the fall when its long half-axis
    // (rz along the hole, rx across) points the way the land falls more steeply over 10 m.
    const H = laid?.model?.height;
    if (H && !p.large && !p.sink && p.place !== 'lateral') {
     counts.pondsSited = (counts.pondsSited ?? 0) + 1;
     const at = (x, z) => { const v = h.toWorld({x, z}); return H(v.x, v.z); };
     let m = 0; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? 40 : 20; m += at(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r) / 16; }
     if (at(p.x, p.z) <= m - .25) counts.pondsInLowGround = (counts.pondsInLowGround ?? 0) + 1;
     const gx = Math.abs(at(p.x + 10, p.z) - at(p.x - 10, p.z)), gz = Math.abs(at(p.x, p.z + 10) - at(p.x, p.z - 10));
     if ((p.rz >= p.rx) === (gz >= gx)) counts.pondsAlongFall = (counts.pondsAlongFall ?? 0) + 1;
    }
   }
   series.waterPerHole.push(water); series.pondsPerHole.push(h.ponds.length);
   counts.pondM2 += water; by.waterM2 += water;
   // The land group's steep landing, its hazard split.
   if (h.teeBase !== undefined) {
    const steep = (s, zone, keep) => {
     if (!(s > .15)) return;
     let wp = null, ws = -1;
     for (const p of zone.points) { const q = h.toWorld(p); if (!keep(q)) continue; const v = slopeAt(height, q.x, q.z); if (v > ws) { ws = v; wp = p; } }
     if (wp && h.ponds.some(o => insideOval(wp.x, wp.z, o, 40))) counts.landingSteepAtPond++;
     else if (wp && h.bunkers.some(b => insideOval(wp.x, wp.z, b, 3))) counts.landingSteepAtBunker++;
     else counts.landingSteepElsewhere++;
    };
    const mown = q => w.surface(q.x, q.z) === 'fairway', putting = q => w.surface(q.x, q.z) === 'green';
    if (h.par !== 3) for (const name of Object.keys(h.tees)) {
     const v = landingView(h, name, undefined, height);
     if (!v) continue;
     const s = zoneSlope(h, v.zone, height, mown);
     if (s >= 0) steep(s, v.zone, mown);
    } else {
     const zone = landingZone(h, Object.keys(h.tees)[0]);
     if (zone) { const s = zoneSlope(h, zone, height, putting); if (s >= 0) steep(s, zone, putting); }
    }
   }
  });
  series.bunkersPerCourse.push(counts.bunkers);
  series.hazardsMax.push(worst); series[`${biome}.hazardsMax`].push(worst);
  // The share of the ground under water.
  const area = (w.halfX * 2) * (w.halfZ * 2);
  let seed = 20261210, wet = 0;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 20000; i++) if (w.surface((rnd() - .5) * w.halfX * 2, (rnd() - .5) * w.halfZ * 2) === 'water') wet++;
  counts.groundM2 = Math.round(area); counts.waterSurfaceM2 = Math.round(area * wet / 20000);
  for (const k of ['greenM2', 'sandM2', 'pondM2']) counts[k] = Math.round(counts[k]);
  for (const [k, v] of Object.entries(by)) counts[`${biome}.${k}`] = Math.round(v);
  return {series, counts, invariants: {}};
 },
};

// *OVER THE WATER* HOSTS (piece 6, part 4, step 1): whether the course can host the challenge,
// by the game's own choice (challenge-spots.js `chooseHole`, `spotsFor`, as
// tests/challenge-spots.test.mjs picks it). Run on the `challenge` tier: CHALLENGE-1 to -40 on
// the Challenge Course's own settings.
METRICS.overwater = {
 describe: 'whether the course hosts the Over the water challenge (run on --tier challenge)',
 run(w, settings = w.settings || {}) {
  const def = challenge('water'), adapters = w.holes.map(h => holeAdapter(h));
  const holes = w.holes.map(h => ({par: h.par, length: h.routeLength}));
  const host = chooseHole(def, holes, i => spotsFor(def, adapters[i], `${settings.seed}:${i}:${def.id}`));
  return {series: {}, counts: {courses: 1, hosts: host ? 1 : 0, [`host.${settings.seed}`]: host ? 1 : 0}, invariants: {}};
 },
};

// Inside a body's own oval, by the same profile everything else reads.
function ovalContains(p, x, z) {
 const dz = z - p.z;
 if (Math.abs(dz) > p.rz) return false;
 let best = Infinity;
 for (let i = 0; i < 24; i++) {
  const e = ovalRadius(p, i * Math.PI / 12);
  best = Math.min(best, Math.hypot(x - (p.x + e.x), z - (p.z + e.z)));
 }
 // A point is inside when it is nearer the centre than the rim in its own
 // direction; the sampled rim gives that without needing the profile inverted.
 const a = Math.atan2(dz, x - p.x), e = ovalRadius(p, a);
 return Math.hypot(x - p.x, dz) < Math.hypot(e.x, e.z) && best > 0;
}

// TREES SEATED IN THE GROUND (the polish goal; src/tree-seat.js). Every plant
// is drawn down by its seat; this asks, independently of the seat's own sum,
// whether any part of its footprint still stands above the ground drawn under
// it -- on a ring at the footprint's radius and on one at half of it, sixteen
// points each, so a hump the seat's eight samples missed is caught too. It
// also catches a plant whose `y` no longer matches the ground (a landform
// changed after planting). Run with trees on: `--set trees=65`.
METRICS.seated = {
 describe: 'plants whose drawn foot stands above the ground anywhere under it -- NEEDS `--set trees=65`',
 run(w) {
  const counts = {plantsChecked: 0}, invariants = {floatingPlant: 0}, series = {seatDepth: [], gap: []};
  for (const t of w.trees || []) {
   counts.plantsChecked++;
   // The foot is a plane through the seated base with the pose's slope; the
   // lean can lift an edge by r x SEAT_LEAN. Checked on its own points, not
   // the seat's: rings at 85% and 50% of the footprint, twelve each, turned
   // off the seat's sixteen (tree-seat.js `seatGap`, which course.js asks too).
   const {worst, depth} = seatGap(t, w.height);
   series.seatDepth.push(depth);
   series.gap.push(worst);
   if (worst > FLOAT_TOLERANCE) invariants.floatingPlant++;
  }
  return {series, counts, invariants};
 },
};

// THE TREES PAST THE PROPERTY LINE (the surroundings rework, 12 November 2026;
// src/surround.js, which replaced the far woods and their `farSeated`). Every
// near tree and far site `surroundTrees` returns, at its default options:
// none inside the property line (the course's own stands are there), none
// whose ground is water -- a pond, lake or creek inside the course's ground,
// or below the sea's level on a landscape with a sea -- and each standing on
// the ground drawn under it: a near tree on the course's own ground
// (`w.height`), a far site on the landscape's triangles (`drawnGround`), to
// 5 cm. Runs on every course; no setting.
METRICS.surround = {
 describe: 'trees past the property line: inside the property, in water, or off the drawn ground',
 run(w) {
  const {near, far} = surroundTrees(w), at = drawnGround(w);
  const counts = {surroundNear: near.length, surroundFar: far.length}, invariants = {surroundInside: 0, surroundWet: 0, surroundOffGround: 0};
  const gx = w.groundGrid.halfX, gz = w.groundGrid.halfZ, sea = !!w.bio?.sea, level = w.waterLevel ?? 0;
  const check = (s, ground) => {
   if (Math.abs(s.x) <= w.halfX && Math.abs(s.z) <= w.halfZ) invariants.surroundInside++;
   if ((Math.abs(s.x) < gx && Math.abs(s.z) < gz && w.surface(s.x, s.z) === 'water') || (sea && s.y < level)) invariants.surroundWet++;
   if (!(Math.abs(s.y - ground(s.x, s.z)) <= .05)) invariants.surroundOffGround++;
  };
  for (const t of near) check(t, w.height);
  for (const s of far) check(s, at);
  return {series: {}, counts, invariants};
 },
};

// THE ARCHITECT'S MEASURES (architect-courses), kept on the generator after the
// designer was removed (2 November 2026):
//   - fairway bunkers within 30 m (along the hole) of where a good or an
//     average drive comes down (markings.js `landingZones`, which Architect
//     placed them with);
//   - the walk from each green to the next hole's back tee, in metres;
//   - nines that return: the 9th green (and the 18th) within 200 m of the 1st
//     tee, PLACED as "in sight of the clubhouse".
// (The variety of concepts and templates, and the invariant that every
// hazard had a reason, were Architect's and went with it.)
METRICS.design = {
 describe: 'bunkers where drives land, green-to-tee walks and returning nines',
 run(w) {
  const counts = {fairwayBunkers: 0, nearLanding: 0, nines: 0, returning: 0};
  const series = {walk: []};
  for (const h of w.holes) {
   const zones = landingZones(h);
   for (const b of h.bunkers) if (!b.greenSide) {
    counts.fairwayBunkers++;
    if (Math.min(Math.abs(b.z - zones.good), Math.abs(b.z - zones.average)) <= 30) counts.nearLanding++;
   }
  }
  for (let i = 0; i + 1 < w.holes.length; i++) {
   const g = w.holes[i].worldGreen, t = w.holes[i + 1].toWorld(w.holes[i + 1].tees.blue || w.holes[i + 1].tee);
   series.walk.push(Math.hypot(g.x - t.x, g.z - t.z));
  }
  const first = w.holes[0], home = first.toWorld(first.tees.blue || first.tee);
  for (const last of [8, 17]) if (w.holes[last]) {
   counts.nines++;
   const g = w.holes[last].worldGreen;
   if (Math.hypot(g.x - home.x, g.z - home.z) <= 200) counts.returning++;
  }
  return {series, counts, invariants: {}};
 },
};

// EVERY PATH OVER WATER IS A BRIDGE (the owner, 2 November 2026; paths.js
// `findBridges`): a cart path's point, every 2 m, on water and on no bridge.
METRICS.paths = {
 describe: 'cart paths: their length, their bridges, and no path over water off a bridge',
 run(w) {
  // Dead ends and sharp corners (the owner, 2 November 2026: none; paths.js
  // `pathShape`): counted, not yet held at zero (TODO).
  const shape = pathShape(w.paths || [], w.buildings || []);
  const counts = {pieces: (w.paths || []).length, bridges: (w.bridges || []).length, pathDeadEnd: shape.looseEnds.length, pathSharp: shape.sharp.length};
  const invariants = {pathOverWater: unbridgedWater(w.paths, w.bridges, (x, z) => w.surface(x, z) === 'water').length, pathInParts: w.paths.length ? partsOf(w.paths).length - 1 : 0};
  return {series: {}, counts, invariants};
 },
};

// NO ROAD CROSSES A FAIRWAY, EVER (the owner's answer 8; roads.js): every
// point of a road, every 3 m across its width, and of the lot on a 4 m grid,
// on nothing played. The geometry is roads.js's own `roadOnPlay`.
METRICS.roads = {
 describe: 'roads and the parking lot: how many, and none on play',
 run(w) {
  const roads = w.roads || [], streets = roads.filter(r => r.kind === 'street'), lanes = roads.filter(r => r.kind === 'lane'), drives = (w.homes || []).filter(h => h.garage);
  // The ends judged against every road they may join; the corners, the streets' own.
  const ends = new Set(streets.flatMap(r => [r.points[0], r.points[r.points.length - 1]]));
  const looseEnds = pathShape(roads.filter(r => r.kind !== 'lane'), w.buildings || []).looseEnds.filter(p => ends.has(p));
  // A street that leaves another's far end heading back along it: a blunt point
  // no dead-end test sees, the two being joined.
  let streetFold = 0;
  for (const a of streets) for (const b of streets) {
   if (a === b) continue;
   const p = a.points, E = p[p.length - 1], D = p[Math.max(0, p.length - 3)], S = b.points[0], N = b.points[Math.min(b.points.length - 1, 2)];
   if (Math.hypot(E.x - S.x, E.z - S.z) < 3 && (E.x - D.x) * (N.x - S.x) + (E.z - D.z) * (N.z - S.z) < 0) streetFold++;
  }
  const counts = {roads: roads.length, lots: w.lot ? 1 : 0, publicRoads: roads.filter(r => r.kind === 'boundary').length, streets: streets.length, lanes: lanes.length, streetSharp: pathShape(streets, []).sharp.length, streetDeadEnd: looseEnds.length, streetFold};
  return {series: {}, counts, invariants: {
   roadOnPlay: roadOnPlay(w, (x, z) => w.surface(x, z)).length,
   // No road over water but on a bridge (paths.js's own test), no drive that
   // ends in the rough, no road on a house (the streets, generator 84).
   roadOverWater: unbridgedWater(roads, w.bridges, (x, z) => w.surface(x, z) === 'water').length,
   driveToNowhere: drives.filter(h => !h.lane).length,
   roadOnHouse: roadOnHouse(w).length,
  }};
 },
};

export const METRIC_NAMES = Object.keys(METRICS);
