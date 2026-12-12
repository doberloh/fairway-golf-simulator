// FINDING THE HOLES ON THE LAND (piece 6, part 1, step 5; the build plan is
// docs/studies/fairway-1-0/PIECE-6-PART-1-PLAN.md, local, sections 1.3-1.6
// and step 5). The land is made first (land-shape.js) and read (land-read.js);
// this module finds where each planned hole lies on it: its tee, the bearing
// of its chord and its shape (up to two corners, course-plan.js
// `shapedCenter`), so that the line's ARC is the planned yards exactly.
//
// WIRED since generator 106 (step 6): course.js `layoutCourse` calls
// `layoutHoles` on a land-first landscape (biomes.js `landFirst`), on the main
// thread and again in every ground worker (each re-runs it from the settings,
// so it must be byte for byte the same; tests/parallel-ground.test.mjs).
// Its result has the form generateWorld takes in place of routing.js's: `placed[i]`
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
// the read grids, then checked cheapest first (THE TEE CHECKS, below) until a
// few clean ones are found; the beam keeps the best states by running cost.
// The fallback ladder, one rung a hole, recorded in `found[i].forced`:
//   1 the walk widened to 200 m and the tee sites to 12;
//   2 the climb cap relaxed 1.5 times;
//   3 random placements of the plan's own template line (routing.js:134-149),
//     only the collision, sea, rock and box tests, then the tee checks;
//   4 (the whole course) the search box grown by 25% and the search rerun once;
//   5 a hole pushed to the side (routing.js:187).
//
// Deterministic and bounded: fixed loop counts, typed arrays, every draw from
// course-plan.js `rng` on streams of its own (`seed + ':find:...'`), ties
// broken by order of generation. The same settings give the same holes to the
// byte, in any worker, and in any browser engine (SAME HOLES IN EVERY ENGINE,
// below). EVERY WEIGHT AND LIMIT HERE IS PLACED unless it names routing.js,
// where it is that file's own number. (Every `routing.js:NN` here is the old
// path's `routeHoles` as it stood at 7d065c3c, generator 129; step 11 of
// piece 6, 9 December 2026, removed it, and routing.js now holds only
// `placeHole` and the range's `placeRange`. The numbers are kept here.)
import {rng, planCourse, shapedCenter, SHAPE_TURN_MAX} from './course-plan.js';
import {sampleGrid, crossSlopeAt, readLand, READ_CELL} from './land-read.js';
import {landModel} from './land-shape.js';
import {rangeShareOf} from './landforms.js';
import {landingView, landingZone} from './landing-view.js';
import {landingZones} from './markings.js';
// course.js imports this module too; TEE_EYE is read only inside functions,
// after both modules have loaded (as landing-view.js reads it).
import {TEE_EYE} from './course.js';
import {parseDrawing, holeShare} from './layout-drawing.js';

const YARD = .9144;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// SAME HOLES IN EVERY ENGINE (tools/layout-engines.mjs). +, -, *, / and
// Math.sqrt are correctly rounded in every engine; Math.sin, cos, atan2, exp,
// pow and HYPOT are not, and may differ in the last bit between V8 and
// JavaScriptCore (6 December 2026: Math.hypot(-219.97..., -127.00...) is 254
// in V8 and 254.00000000000003 in WebKit, so the crest loop's `d < span - 4`
// read one more point in WebKit and Seaside's FAIRWAY and S1 were laid
// differently from holes 9 and 8). So: no Math.hypot here (`len`, a square
// root); every position, length and angle that came through a transcendental
// function is quantised where it is made (`qL`, `qA`), so what follows is
// the same arithmetic on the same numbers in every engine; and every choice
// on a cost is made on the cost rounded to Q, ties kept in their order of
// generation (Array.prototype.sort is stable). A last-bit difference can then
// change a choice only if it straddles a rounding step: about one value in
// ten million. PLACED: Q (1e-4 for costs), QL (1e-6 m for lengths and
// heights), QA (1e-9 rad for angles).
const Q = 1e4, q = v => Math.round(v * Q) / Q;
const QL = 1e6, qL = v => Math.round(v * QL) / QL;
const QA = 1e9, qA = v => Math.round(v * QA) / QA;
const len = (x, z) => Math.sqrt(x * x + z * z);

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
 // THE TEE CHECKS (6 December 2026, after the attribution on built ground and
 // the ablation of the first bundle). Candidates are checked cheapest first,
 // on EVERY tee set (the back tee at 0, the middle and forward tees at
 // holeLine's mean places) and the read grid (`macro`), until CLEAN_WANT
 // clean ones are found or VIEW_MAX were checked. Refused, cheapest test
 // first: a tee more than DROP_CAP above its landing (a par 3's: above its
 // green base); a par 3's green base more than P3_CLIMB above a tee (its
 // putting surface cannot be seen from below); then, the sight line: a tee
 // set that sees none of its landing zone, past the `blindTees` quota. The
 // sight line must clear `macro` by SIGHT_CLEAR, the rumple `macro` leaves
 // out, without reading `full` (on `full`, 98% of Seaside's lines were
 // refused for the rumple alone). If no candidate checked is clean, the
 // unclean ones are kept, priced W_BLIND plus W_EXCESS a metre over their
 // rule, so the least excess wins, before any fallback rung (a hole found
 // properly beats a template hole), and the hole records why
 // (`found[i].unclean`: 'drop', 'climb' or 'blind'; `found[i].excess`, metres).
 // Tried and not kept (the ablation, 6 December 2026): judging on `full`
 // baked at 4 m, refusing a landing over 12% on `macro`, rung 1 widened to
 // 320 m and 20 sites, and the weights W_TEE 120 / W_DOWN 10 / W_HIGH 25;
 // each raised the holes laid by fallback or sent Desert Mountain's seeds to
 // rung 4.
 VIEW_MAX: 150, CLEAN_WANT: 4, // PLACED
 DROP_CAP: 7, // metres, on the read grid; the built ground stands 1.2 m (median) to 4.8 m (p75) higher (the attribution), so 10 m built is about 7 here. PLACED
 P3_CLIMB: 1, // metres a par 3's green base may stand above its tee. PLACED
 // Metres the sight line must clear `macro` by: no landscape's relief record
 // carries one figure for its rumple (`micro` is the rest of its lift), so
 // PLACED. landingView raises the ground by it and the eye is passed in, so
 // the clearance is SIGHT_CLEAR at the tee falling to none at the ball (the
 // landing end is planed by its patch).
 SIGHT_CLEAR: .75,
 TEMPLATE_VIEW: 300, // rung 3: fitting placements checked, cheapest first, for a clean one. PLACED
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
 W_BLIND: 400, // a blind tee shot past the `blindTees` quota; the flat price of an unclean hole kept when nothing clean was found. PLACED
 // A metre an unclean hole kept breaks its rule by (over DROP_CAP, the worst
 // tee set deciding, or over P3_CLIMB): at a flat price only, the search took
 // the cheapest walk whether its tee stood 8 m or 22 m over its landing (6
 // December 2026). PLACED
 W_EXCESS: 60,
 W_CREST: 60, // a metre of ground above the tee's sightline to its landing. PLACED
 W_CROSS: 2000, CROSS_OK: .03, // the landing's cross-slope past 3%, per unit. PLACED
 W_DRAIN: 150, // a run of three or more discs along a main flow line, with rivers or creeks. PLACED
 DRAIN_Q: .995, // a main flow line: the top half-percent of the box's flow. PLACED
 W_HOME: .45, W_NEAR: .05, // the last three holes of each nine pulled to the first tee; the rest to the box's middle (routing.js:150). routing.js
 W_DOG: 120, // a bent hole more or fewer than `doglegs` asks, so far. PLACED
 W_SHORE: 300, SHORE_NEAR: 150, // a links hole running along the coast within 150 m of it. PLACED
 HUG_SHARE: .85, HUG_WEIGHT: 900, HUG_REACH: 22, // Desert Mountain's ranges (routing.js:45). routing.js
 MOUNT_CLEAR: .02, // a range share that is rock to a hole (routing.js:39). routing.js
 // A links pair (`routeParallel`), as course.js `shareFairways` would join it:
 // each hole's shareable stretch at least .75 beside the other (the join asks
 // .66 of `cover`), within .8 of the join's gap, headings within .93 (the join
 // asks .9). A full pair earns `routeParallel.weight` (doubled for a back-nine
 // hole beside its front-nine partner, routing.js:101), a part pair up to .3
 // of it, so the search is led toward one. PLACED: .75, .8, .93, .3.
 PAIR_COVER: .75, PAIR_GAP: .7, PAIR_COS: .93, PAIR_SOME: .3,
 // (PAIR_GAP .5 was under the nearest a beside tee may stand, 93 m between
 // the lines at the default widths: no pair could count.)
 SIDE_STEPS: 1, // lateral offsets a beside tee is offered, 6 m apart, from the nearest the discs allow (below). PLACED
 // The first hole is not sought as a partner: it plays out alone. PLACED.
 // With it (0) the shared-fairways test also passes, but seed S3 shares only
 // its holes 1 and 2, exactly the test's floor. (That test's "leaves a lone
 // hole alone" case took seed S1's first hole and threw if it was shared;
 // since 6 December 2026 it takes a hole the world left unshared.)
 PAIR_FROM: 1,
 W_AREA: 1 / 1800, // the finished course's bounding box, square metres (routing.js:192). routing.js
 // THE LAYOUT DRAWING (piece 6, part 6, step 2; `drawTargets`, below). A metre
 // of a drawn hole's midpoint from its share's midpoint costs W_DRAW, and a
 // metre of its tee from the share's start and of its green from the share's
 // end DRAW_ENDS of that (a continuous line: the line is an order-and-area
 // guide, a share about 110 m on an 18 against a hole about 330 m, so the ends
 // cannot be met and are a light pull on direction); a per-hole line's ends
 // DRAW_ENDS_H (its line is drawn hole-sized). A hole whose midpoint ends more
 // than DRAW_STRAY of the box's half-size from its share's is named as
 // strayed (the mean miss over tools/draw-follow.mjs's set is about .43 of
 // it, so .75 names the outliers). With a drawing the W_HOME/W_NEAR pull is
 // off on every drawn hole: the drawing decides whether the nines come home.
 // PLACED, all four. W_DRAW and DRAW_ENDS swept with tools/draw-follow.mjs
 // (11 December 2026, 64 cases): 1.5/.25 on the 9-hole subset gave .41 of
 // the undrawn miss; 1.5/.6 on the whole set .47, 2.5/.6 .44, 4/.6 .43 with
 // more fallback holes; 2.5/.6 kept (docs/RESEARCH.md, *The layout drawing*).
 W_DRAW: 2.5, DRAW_ENDS: .6, DRAW_ENDS_H: 1, DRAW_STRAY: .75,
 // A LINE PER HOLE (part 6, step 4; mode 'h' only, a continuous line never
 // reads these). Each drawn hole's tee search is centred on its own line's
 // start: tee sites within DRAW_TEE_R of it, still within the walk from the
 // last green; a start further than the walk allows widens that hole's walk
 // up to DRAW_WALK_CAP (times `spread`), and one further still is searched
 // the ordinary way (the cost term stays on). The line's heading (start to
 // end) prices the hole's chord, W_HEAD for (1 - the cosine between them),
 // and the nearest of the hole's shapes to the line's bend (how far its
 // middle sits off its chord, a share of the chord, signed) earns W_SHAPE
 // off. The drawn line is scaled about its start to the planned hole's
 // length, so a stroke sets place, direction and bend, never length. A drawn
 // bend under DRAW_BENT of the chord is "straight" to tools/draw-follow.mjs.
 // PLACED, all five (docs/RESEARCH.md, *The layout drawing*).
 // Tuned once with tools/draw-follow.mjs --mode h (11 December 2026, 64
 // cases): W_HEAD 400 / W_SHAPE 150 gave a heading error of 46 degrees and 52%
 // of bent holes bent the drawn way; 1200/300 41 degrees and 58%, the misses
 // level (middle .47 of the half-box against 1.02 undrawn), more holes by a
 // fallback rung (243 against 190); 1200/300 kept.
 DRAW_TEE_R: 60, DRAW_WALK_CAP: 400, W_HEAD: 1200, W_SHAPE: 300, DRAW_BENT: .08,
};

// ---------------------------------------------------------------- the layout drawing
// Each hole's target from the drawing (layout-drawing.js), in the world, on
// the box as it is searched (`read.box`: after its growth for rock and sea,
// and again at rung 4, so the drawing stretches with the box). One entry a
// hole: {start, mid, end} in metres, or null for a hole the drawing leaves
// free (a per-hole drawing's empty slot); null for no drawing at all.
// A continuous line's shares are weighted by the plan's yards. A per-hole
// line ('h') is priced through the same term, its ends weighted DRAW_ENDS_H,
// and its first hole's tee search centred on its start; an undrawn hole keeps
// the W_HOME/W_NEAR pull. A per-hole line (part 6, step 4) is first scaled
// about its start to the planned hole's length (yards; the drawing sets
// place, direction and bend, not length), and its entry also carries `head`,
// the unit heading start to end, and `bend`, its middle's signed offset from
// its chord as a share of the chord (positive: the hole frame's +x side, the
// sign `shapedCenter`'s offsets have; `bendOf`). Every drawn hole's tee search
// is centred on its own start (`teeSites`).
// Where a rung drops the steer: rungs 1-3 keep it (rung 3 prices its template
// placements by it), rung 4 keeps it on the grown box, rung 5 (`aside`)
// ignores it; every hole's miss is recorded whatever laid it.
// THE ORIENTATION (part 6, step 3): the drawing screen is the plot the way up
// the round's own course map shows it (course-map.js `mapPoint`: world +x to
// the screen's LEFT, +z UP; the true view from above, turned 180 degrees).
// So the drawing's left edge (x = 0) is the box's x1 and its right edge x0,
// and its top (y = 0) is z1: a line drawn toward the top of the screen makes
// holes toward the top of the course map. A sea side (+x) is the screen's
// left edge, and the screen says so. (course-picture.js's unturned picture
// is this mirrored in x; step 2 mapped x the picture's way.) Tested in
// tests/layout-draw-ui.test.mjs through `mapPoint` itself. Points are k/63
// exactly; the box's edges come through sqrt only; the result is quantised
// (`qL`) anyway.
export function drawTargets(drawing, plan, box) {
 const d = typeof drawing === 'string' ? parseDrawing(drawing) : drawing;
 if (!d || !plan?.holes?.length) return null;
 const n = plan.holes.length, w = plan.holes.map(h => h.yards), W = box.x1 - box.x0, D = box.z1 - box.z0;
 const toW = p => ({x: qL(box.x1 - p.x * W), z: qL(box.z1 - p.y * D)});
 const out = [];
 for (let i = 0; i < n; i++) {
  const sh = holeShare(d, i, n, w);
  if (!sh) { out.push(null); continue; }
  if (d.mode !== 'h') { out.push({start: toW(sh.start), mid: toW(sh.mid), end: toW(sh.end), mode: d.mode}); continue; }
  // A line per hole: in the world, scaled about its start to the planned length.
  const pw = sh.line.map(toW), s0 = pw[0];
  let Lw = 0; for (let k = 1; k < pw.length; k++) Lw += len(pw[k].x - pw[k - 1].x, pw[k].z - pw[k - 1].z);
  const kS = Lw > 0 ? plan.holes[i].yards * YARD / Lw : 1;
  const ps = pw.map(p => ({x: qL(s0.x + (p.x - s0.x) * kS), z: qL(s0.z + (p.z - s0.z) * kS)}));
  const end = ps[ps.length - 1], mid = alongW(ps, .5), cx = end.x - s0.x, cz = end.z - s0.z, cl = len(cx, cz) || 1;
  out.push({start: s0, mid, end, mode: 'h', head: {x: qL(cx / cl), z: qL(cz / cl)}, bend: bendOf(s0, mid, end)});
 }
 return out.some(Boolean) ? out : null;
}
// The point a share t of the way along a world polyline by length (quantised).
function alongW(ps, t) {
 let total = 0; for (let k = 1; k < ps.length; k++) total += len(ps[k].x - ps[k - 1].x, ps[k].z - ps[k - 1].z);
 const want = t * total; let run = 0;
 for (let k = 1; k < ps.length; k++) {
  const l = len(ps[k].x - ps[k - 1].x, ps[k].z - ps[k - 1].z);
  if (l > 0 && run + l >= want) { const f = (want - run) / l; return {x: qL(ps[k - 1].x + (ps[k].x - ps[k - 1].x) * f), z: qL(ps[k - 1].z + (ps[k].z - ps[k - 1].z) * f)}; }
  run += l;
 }
 return {x: ps[ps.length - 1].x, z: ps[ps.length - 1].z};
}
// How far `mid` sits off the chord from `a` to `b`, as a share of the chord,
// signed: positive on the side a hole frame's +x lies when the hole runs from
// a to b (findHoles' `world` is a rotation, so a shape's `center(L/2) / L` is
// the same number for the same bend). 0 for a chord of no length.
export function bendOf(a, mid, b) {
 const ux = b.x - a.x, uz = b.z - a.z, l2 = ux * ux + uz * uz;
 if (!(l2 > 0)) return 0;
 const ox = mid.x - (a.x + b.x) / 2, oz = mid.z - (a.z + b.z) / 2;
 return qL((uz * ox - ux * oz) / l2);
}
// How a laid course (layoutHoles' result, drawn or not) lies against a
// drawing: each hole's midpoint (as the finder measures it), its miss from
// its target's midpoint in metres (null for a hole the drawing leaves free),
// and the box's half-size, the mean of its two half-sides. For
// tools/draw-follow.mjs, which so measures a course laid without the drawing
// the same way as one laid with it.
export function followOf(out, drawing) {
 const box = out.read.box, targets = drawTargets(drawing, out.plan, box), half = (box.x1 - box.x0 + box.z1 - box.z0) / 4;
 const mids = out.placed.map((p, i) => {
  const line = out.lines[i], c = Math.cos(p.rot), sn = Math.sin(p.rot), z = line.L / 2, x = line.center(z);
  return {x: qL(p.origin.x + x * c + z * sn), z: qL(p.origin.z - x * sn + z * c)};
 });
 const miss = mids.map((m, i) => targets?.[i] ? len(m.x - targets[i].mid.x, m.z - targets[i].mid.z) : null);
 return {box, half, targets, mids, miss};
}
// What a line placed at tee T costs against its target (metres, then W_DRAW).
function drawCost(dt, T, mid, green) {
 const ends = dt.mode === 'h' ? FIND.DRAW_ENDS_H : FIND.DRAW_ENDS;
 return FIND.W_DRAW * (len(mid.x - dt.mid.x, mid.z - dt.mid.z) + ends * (len(T.x - dt.start.x, T.z - dt.start.z) + len(green.x - dt.end.x, green.z - dt.end.z)));
}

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
 // shapedCenter walks the line with sin and cos: its chord and centre line
 // are quantised (`qL`) so every engine builds the same line.
 const A = planned.yards * YARD, unit = shapedCenter(1, shape.corners), L = qL(A / unit.unitArc);
 const raw = shapedCenter(L, shape.corners), line = {...raw, arc: qL(raw.arc), center: z => qL(raw.center(z))};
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
  toWorld: p => ({x: qL(origin.x + p.x * c + p.z * sn), z: qL(origin.z - p.x * sn + p.z * c)})}; // quantised: cos and sin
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
   const v = q.r + gap - len(x0 + i * cell - q.x, z0 + j * cell - q.z), k = j * nx + i;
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
 // The drawing's targets, one a hole (null: no drawing, nothing priced).
 const draw = ctx.draw ? drawTargets(ctx.draw, plan, box) : null;
 // Rock: the ranges' own share (routing.js:39), baked on the read grid.
 const share = rangeShareOf(bio.landform, s.seed);
 const shareGrid = share ? new Float32Array(N) : null;
 if (share) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) shareGrid[j * nx + i] = qL(share(x0 + i * cell, z0 + j * cell)); // quantised: the ranges' noise
 const shareAt = (x, z) => sampleGrid(read, shareGrid, x, z);
 // The sea: the coast's line, the sea from half its fall, kept SHORE metres off.
 const coast = model.coast, seaLimit = coast ? z => qL(coast.at(z) + coast.shore * .5 - FIND.SHORE) : null; // quantised: the coast's wander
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
 // HOW MUCH OF A'S FAIRWAY RUNS BESIDE O'S, as course.js `shareFairways`
 // decides a pair (its `sharedFairways` record: from 10 m past the mown
 // start to 25 m short of the green on A, 5 m past and 20 m short on O, with
 // `stretch`; O's fairway within `gap` of A's edge; the two lines' headings
 // within `cos` there). Read on the finder's own lines with their mean
 // half-width, a little stricter than the join (PAIR_GAP of the gap, PAIR_COS
 // for the heading), so a pair it counts is one the join takes. 0..1.
 const sf = bio.sharedFairways || {};
 const shareCover = (a, o) => {
  const La = a.line.L, Lo = o.line.L, za0 = 32, za1 = La - 25, zo0 = 27, zo1 = Lo - 20;
  if (za1 - za0 < 50) return 0;
  const ca = Math.cos(a.rot), sa = Math.sin(a.rot), co = Math.cos(o.rot), so = Math.sin(o.rot);
  const reach = a.line.half + FIND.PAIR_GAP * (sf.gap ?? 55) + o.line.half;
  let ok = 0, cnt = 0;
  for (let z = za0; z <= za1; z += 8) {
   cnt++;
   // Quantised (cos and sin of both bearings): the point in O's frame and the
   // headings' cosine.
   const x = a.line.center(z), px = a.origin.x + x * ca + z * sa, pz = a.origin.z - x * sa + z * ca;
   const ux = px - o.origin.x, uz = pz - o.origin.z, qx = qL(ux * co - uz * so), qz = qL(ux * so + uz * co);
   if (qz < zo0 || qz > zo1 || Math.abs(qx - o.line.center(qz)) > reach) continue;
   const da = (a.line.center(z + 3) - a.line.center(z - 3)) / 6, dob = (o.line.center(qz + 3) - o.line.center(qz - 3)) / 6;
   const ax = da * ca + sa, az = -da * sa + ca, ox = dob * co + so, oz = -dob * so + co;
   if (qL(Math.abs(ax * ox + az * oz) / (len(ax, az) * len(ox, oz))) < FIND.PAIR_COS) continue;
   ok++;
  }
  return cnt ? ok / cnt : 0;
 };
 const blindQuota = Math.floor((s.blindTees ?? 0) / 100 * n);
 const dogShare = (s.doglegs ?? 65) / 100;
 const lines = plan.holes.map(p => shapesFor(p.par, s).map(sh => lineFor(p, sh, s, bio)));
 // A line per hole: the hole's shape nearest its drawn bend (a shape's own
 // bend, its middle's offset over its chord, as `bendOf` reads the drawing;
 // a tie goes to the earlier shape, so a straight line asks for the straight
 // one); -1 where nothing is drawn or the drawing is continuous.
 const drawShape = draw ? plan.holes.map((p, i) => {
  const dt = draw[i];
  if (!dt || dt.mode !== 'h') return -1;
  let best = 0, bd = Infinity;
  lines[i].forEach((l, k) => { const d = Math.abs(qL(l.center(l.L / 2) / l.L) - dt.bend); if (d < bd) { bd = d; best = k; } });
  return best;
 }) : null;
 const H = read.height, hAt = (x, z) => sampleGrid(read, H, x, z);
 // THE TEE CHECK of one candidate, cheapest first (above, FIND): every tee
 // set's height against its landing (a par 3's against its green base, as
 // `found` measures it), two reads a set; and only then, if those pass, each
 // set's sight line to its landing zone. `why`: '' clean, else the first
 // reason ('drop', 'climb', 'blind').
 const TEE_NAMES = ['blue', 'white', 'red'];
 const hClear = (x, z) => hAt(x, z) + FIND.SIGHT_CLEAR;
 const viewCheck = (i, c) => {
  const par = plan.holes[i].par, L = c.line.L, cl = c.line.center, sp = par === 3 ? [0, 22, 44] : [0, .09 * L, .18 * L];
  const ph = pseudoHole({L, center: cl, rot: c.b, origin: c.T, par, half: c.line.half}, s, bio);
  ph.tees = {blue: {x: 0, z: 0}, white: {x: cl(sp[1]), z: sp[1]}, red: {x: cl(sp[2]), z: sp[2]}};
  const gb = par === 3 ? qL(basesOf(c.T, c.b, c.line).greenBase) : 0;
  let drop = -Infinity, climb = -Infinity;
  for (const name of TEE_NAMES) {
   const tw = ph.toWorld(ph.tees[name]);
   if (par === 3) { const ty = qL(model.macro(tw.x, tw.z)); drop = Math.max(drop, ty - gb); climb = Math.max(climb, gb - ty); }
   else { const aw = ph.toWorld(landingZone(ph, name).at); drop = Math.max(drop, qL(hAt(tw.x, tw.z) - hAt(aw.x, aw.z))); }
  }
  if (drop > FIND.DROP_CAP) return {blind: 0, drop, climb, why: 'drop'};
  if (climb > FIND.P3_CLIMB) return {blind: 0, drop, climb, why: 'climb'};
  let blind = 0;
  for (const name of TEE_NAMES) {
   const tw = ph.toWorld(ph.tees[name]), v = landingView(ph, name, hAt(tw.x, tw.z) + TEE_EYE, hClear);
   if (v && v.visible === 0) blind++;
  }
  return {blind, drop, climb, why: blind ? 'blind' : ''};
 };
 // Clean: no reason, or only a blind shot while the `blindTees` quota has room.
 const clean = (v, st) => !v.why || (v.why === 'blind' && st.blind < blindQuota);
 // How far an unclean candidate breaks its rule, in metres: over DROP_CAP
 // (the worst tee set decides), or over P3_CLIMB; a blind line 0.
 const excessOf = v => v.why === 'drop' ? v.drop - FIND.DROP_CAP : v.why === 'climb' ? v.climb - FIND.P3_CLIMB : 0;
 // An unclean candidate's price when nothing clean was found: W_BLIND flat,
 // and W_EXCESS a metre over its rule (a blind line: the flat part only;
 // landing-view gives no depth of hiding without more sampling).
 const uncleanPrice = c => FIND.W_BLIND + FIND.W_EXCESS * c.excess;
 // The tee's and the green's base on the land model (plan 1.2): the tee's
 // ground, and the median of 8 points 12 m out round the green's centre and
 // the centre itself. PLACED: the 9 points.
 const basesOf = (T, rot, line) => {
  const c = Math.cos(rot), sn = Math.sin(rot), at = (x, z) => ({x: qL(T.x + x * c + z * sn), z: qL(T.z - x * sn + z * c)});
  const gv = [];
  for (let k = 0; k < 9; k++) { const a = k * Math.PI / 4, r = k ? 12 : 0, p = at(qL(r * Math.sin(a)), qL(line.L + r * Math.cos(a))); gv.push(model.macro(p.x, p.z)); }
  gv.sort((p, o) => p - o);
  return {teeBase: model.macro(T.x, T.z), greenBase: gv[4]};
 };
 const nineEnd = i => n >= 18 ? (i < 9 ? 8 : 17) : n - 1;

 // A line placed at tee T on bearing b, in the world: quantised (cos, sin).
 const world = (line, T, b) => {
  const c = Math.cos(b), sn = Math.sin(b);
  return line.pts.map(p => ({x: qL(T.x + p.x * c + p.z * sn), z: qL(T.z - p.x * sn + p.z * c), r: p.r}));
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
   const a = pts[q - 1], c = pts[q + 1], dx = c.x - a.x, dz = c.z - a.z, l = len(dx, dz) || 1, ux = dz / l, uz = -dx / l, p = pts[q], o = p.r + FIND.HUG_REACH;
   m++; if (shareAt(p.x + ux * o, p.z + uz * o) > .35 || shareAt(p.x - ux * o, p.z - uz * o) > .35) k++;
  }
  return m ? k / m : 0;
 };

 // The cheap score of one placed line: its cost before the tee check.
 const scoreLine = (i, line, T, b, pts, st, climbCap) => {
  const planned = plan.holes[i], c = Math.cos(b), sn = Math.sin(b);
  const at = (x, z) => ({x: qL(T.x + x * c + z * sn), z: qL(T.z - x * sn + z * c)}); // quantised: cos, sin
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
   cost += FIND.W_CROSS * Math.max(0, crossSlopeAt(read, lp.x, lp.z, qA(Math.atan2(wx, wz))) - FIND.CROSS_OK);
   // The crest: ground above the straight sightline from the eye to the ball.
   // The loop's bound is on a quantised span: on a straight line the span is
   // the good drive's whole metres exactly, and Math.hypot's last bit decided
   // whether a point 4 m short of the landing was read (the WebKit split).
   const eye = hT + 1.6, yL = hAt(lp.x, lp.z) + .15, span = qL(len(lp.x - T.x, lp.z - T.z));
   for (let d = 10; d < span - 4; d += 10) { const u = d / span, y = hAt(T.x + (lp.x - T.x) * u, T.z + (lp.z - T.z) * u), over = y - (eye + (yL - eye) * u); if (over > crest) crest = over; }
   cost += FIND.W_CREST * crest;
  } else {
   cost -= FIND.W_LAND * .5; // a par 3 has no landing area: the middle of the range. PLACED
  }
  // Course terms: the walk, the pull home or to the middle, the dogleg share.
  const walk = st.last ? len(T.x - st.last.x, T.z - st.last.z) : 0;
  cost += FIND.W_WALK * walk;
  const end = pts[pts.length - 1];
  // A drawn hole is pulled to its share of the drawing instead (FIND.W_DRAW).
  const dt = draw ? draw[i] : null;
  if (dt) {
   cost += drawCost(dt, T, at(line.center(line.L / 2), line.L / 2), end);
   // A line per hole also prices its heading and asks for its bend's shape.
   if (dt.mode === 'h') {
    const hx = end.x - T.x, hz = end.z - T.z, hl = len(hx, hz) || 1;
    cost += FIND.W_HEAD * (1 - (hx * dt.head.x + hz * dt.head.z) / hl);
    if (line === lines[i][drawShape[i]]) cost -= FIND.W_SHAPE;
   }
  } else cost += i >= nineEnd(i) - 2 && st.first ? FIND.W_HOME * len(end.x - st.first.x, end.z - st.first.z) : FIND.W_NEAR * len(end.x - cx, end.z - cz);
  if (planned.par !== 3) {
   const c0 = st.long, b0 = st.bent, c1 = c0 + 1, b1 = b0 + (line.bent ? 1 : 0);
   cost += FIND.W_DOG * (Math.abs(b1 - dogShare * c1) - Math.abs(b0 - dogShare * c0));
  }
  // A links: beside an earlier hole, close and parallel enough for course.js
  // `shareFairways` to join their fairways (routing.js:157-165's pull, but
  // measured as that function measures a pair), and along the coast.
  let pair = null;
  if (pull && st.holes.length && planned.par !== 3) {
   const partner = i >= Math.ceil(n / 2) ? n - 1 - i : -1, me = {origin: T, rot: b, line};
   let best = 0, bestJ = -1;
   for (let j = 0; j < st.holes.length; j++) {
    const o = st.holes[j];
    if (plan.holes[j].par === 3 || j < FIND.PAIR_FROM) continue;
    const c1 = shareCover(me, o);
    if (c1 <= 0) continue;
    const v = Math.min(c1, shareCover(o, me));
    if (v > best) { best = v; bestJ = j; }
   }
   if (best > 0) {
    pair = {with: bestJ, cover: Math.round(best * 100) / 100};
    const k = bestJ === partner ? 2 : 1;
    cost -= best >= FIND.PAIR_COVER ? pull.weight * k : FIND.PAIR_SOME * pull.weight * k * best / FIND.PAIR_COVER;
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
  return {cost, walk, crest, hT, pair};
 };

 // Tee sites for a state: the best `K` read cells by tee score within the
 // walk, SITE_GAP apart, off the laid holes; ties by index.
 // A drawn first hole's search is centred on the drawing's start (its
 // target's tee), and on the box's centre again if no site lies there (the
 // start in the sea, on rock or in a corner). From rung 1 the box's centre's
 // sites are offered beside the start's (part 6, step 4: a start on Desert
 // Mountain's rock found sites just off it where no line fitted, so the
 // first hole fell to rung 3's template and the whole course was displaced).
 // A line per hole: every drawn hole's search is centred on its own start
 // (FIND.DRAW_TEE_R, DRAW_WALK_CAP), the walk's own sites added from rung 1.
 const merge = (a, b) => { const out = [...a]; for (const p of b) if (!out.some(o => len(o.x - p.x, o.z - p.z) < FIND.SITE_GAP)) out.push(p); return out; };
 const teeSites = (i, st, K, walkMax, rung) => {
  const dt = draw ? draw[i] : null;
  if (dt && !st.last) {
   const got = teeSitesAt(st, K, walkMax, dt.start);
   if (!got.length) return teeSitesAt(st, K, walkMax, null);
   return rung >= 1 ? merge(got, teeSitesAt(st, K, walkMax, null)) : got;
  }
  if (!dt || dt.mode !== 'h') return teeSitesAt(st, K, walkMax, null);
  const d0 = len(dt.start.x - st.last.x, dt.start.z - st.last.z), allowed = walkMax * spread;
  const cap = d0 <= allowed + FIND.DRAW_TEE_R ? allowed : FIND.DRAW_WALK_CAP * spread;
  const got = d0 <= cap + FIND.DRAW_TEE_R ? drawnSites(st, K, dt.start, cap) : [];
  if (!got.length) return teeSitesAt(st, K, walkMax, null);
  return rung >= 1 ? merge(got, teeSitesAt(st, K, walkMax, null)) : got;
 };
 // Tee sites within DRAW_TEE_R of a drawn start, the walk from the last green
 // between WALK[0] and `cap`, off the laid holes; best tee score first.
 const drawnSites = (st, K, c0, cap) => {
  const r = FIND.DRAW_TEE_R;
  const i0 = Math.max(0, Math.floor((c0.x - r - x0) / cell)), i1 = Math.min(nx - 1, Math.ceil((c0.x + r - x0) / cell));
  const j0 = Math.max(0, Math.floor((c0.z - r - z0) / cell)), j1 = Math.min(nz - 1, Math.ceil((c0.z + r - z0) / cell));
  const cand = [];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
   const x = x0 + i * cell, z = z0 + j * cell, k = j * nx + i, w = len(x - st.last.x, z - st.last.z);
   if (len(x - c0.x, z - c0.z) > r || w > cap || w < FIND.WALK[0] || x < box.x0 || x > box.x1 || z < box.z0 || z > box.z1) continue;
   if (st.M[k] + slack > -FIND.TEE_R) continue;
   cand.push(k);
  }
  cand.sort((a, b) => (read.teeSite[b] - read.teeSite[a]) || (a - b));
  const out = [];
  for (const k of cand) {
   const x = x0 + (k % nx) * cell, z = z0 + Math.floor(k / nx) * cell;
   if (out.some(p => len(p.x - x, p.z - z) < FIND.SITE_GAP)) continue;
   out.push({x, z});
   if (out.length >= K) break;
  }
  return out;
 };
 const teeSitesAt = (st, K, walkMax, centre) => {
  const c0 = st.last ?? centre ?? {x: cx, z: cz}, rMax = st.last ? walkMax * spread : FIND.FIRST_REACH * R, rMin = st.last ? FIND.WALK[0] : 0;
  const i0 = Math.max(0, Math.floor((c0.x - rMax - x0) / cell)), i1 = Math.min(nx - 1, Math.ceil((c0.x + rMax - x0) / cell));
  const j0 = Math.max(0, Math.floor((c0.z - rMax - z0) / cell)), j1 = Math.min(nz - 1, Math.ceil((c0.z + rMax - z0) / cell));
  const cand = [];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
   const x = x0 + i * cell, z = z0 + j * cell, d = len(x - c0.x, z - c0.z), k = j * nx + i;
   if (d > rMax || d < rMin || x < box.x0 || x > box.x1 || z < box.z0 || z > box.z1) continue;
   if (st.M[k] + slack > -FIND.TEE_R) continue;
   cand.push(k);
  }
  cand.sort((a, b) => (read.teeSite[b] - read.teeSite[a]) || (a - b));
  const out = [];
  for (const k of cand) {
   const x = x0 + (k % nx) * cell, z = z0 + Math.floor(k / nx) * cell;
   if (out.some(p => len(p.x - x, p.z - z) < FIND.SITE_GAP)) continue;
   out.push({x, z});
   if (out.length >= K) break;
  }
  return out;
 };
 // A links is also offered tees beside its earlier holes (routing.js:74-106):
 // on the line beside each, level with the last green, either way along it.
 const besideTees = (i, st) => {
  if (!pull || !st.last || plan.holes[i].par === 3) return [];
  // Room beside hole j for 80% of the shorter of the two from the point level
  // with the last green (routing.js:88); a hole running back is also offered
  // its tee `shifts` metres further back (routing.js:85); the lateral offset
  // stepped out from the nearest the discs allow by SIDE_STEPS of 6 m, so a
  // pair need not touch. PLACED: the steps.
  const out = [], partner = i >= Math.ceil(n / 2) ? n - 1 - i : -1, rThis = Math.max(...lines[i][0].pts.map(p => p.r)), myLen = lines[i][0].L;
  for (let j = FIND.PAIR_FROM; j < st.holes.length; j++) {
   if (plan.holes[j].par === 3) continue;
   // Quantised (sin and cos of its bearing): how far along hole j the last
   // green stands, and every tee set out from it.
   const o = st.holes[j], fx = Math.sin(o.rot), fz = Math.cos(o.rot), t0 = qL((st.last.x - o.origin.x) * fx + (st.last.z - o.origin.z) * fz), oL = o.line.L;
   // The nearest the collision test allows: its half-cell slack twice (the
   // point's own cell and the field's), or every straight beside tee collided.
   const L0 = rThis + Math.max(...o.points.map(p => p.r)) + gap + 2 * slack + 2;
   for (const [dir, shift] of [[1, 0], [-1, 0], ...(pull.shifts ?? []).map(d => [-1, d])]) {
    const t = t0 - dir * shift;
    if ((dir > 0 ? oL - t : t) < Math.min(myLen, oL) * .8) continue;
    for (const side of [-1, 1]) for (let s6 = 0; s6 < FIND.SIDE_STEPS; s6++) {
     const L = L0 + 6 * s6, T = {x: qL(o.origin.x + fx * t + side * L * fz), z: qL(o.origin.z + fz * t - side * L * fx)};
     if (len(T.x - st.last.x, T.z - st.last.z) > pull.walk * (j === partner ? 1.6 : 1) * spread) continue;
     out.push({T, b: o.rot + (dir > 0 ? 0 : Math.PI)});
    }
   }
   // A BENT HOLE IS FOLLOWED, NOT ITS CHORD. Beside the chord, a dogleg's
   // bend runs into the new line (most links holes are bent: the first try
   // found 0 pairs on seed S1). So two more, running back from level with its
   // green: the same line turned round (its corners mirrored, `at` to 1 - at
   // and the turn's sign flipped), its chord set out far enough that the
   // steepest leg keeps the discs' distance; and a straight line along its
   // last leg, set out square to that leg.
   if (o.line.bent && t0 >= Math.min(myLen, oL) * .8) {
    const used = [];
    let m = 0; for (let z = 0; z <= oL; z += 8) m = Math.max(m, Math.abs((o.line.center(z + 1) - o.line.center(z - 1)) / 2));
    const mirror = lineFor(plan.holes[i], {corners: o.line.shape.corners.map(c => ({at: 1 - c.at, turn: -c.turn}))}, s, bio);
    for (const side of [-1, 1]) {
     const L = L0 * Math.sqrt(1 + m * m), T = {x: qL(o.origin.x + fx * t0 + side * L * fz), z: qL(o.origin.z + fz * t0 - side * L * fx)};
     if (len(T.x - st.last.x, T.z - st.last.z) <= pull.walk * (j === partner ? 1.6 : 1) * spread) used.push({T, b: o.rot + Math.PI, only: [mirror]});
    }
    // The last leg: its heading 30 m short of the green, in the world. Its
    // bearing comes from atan2: quantised (`qA`).
    const zl = oL - 30, d = (o.line.center(zl + 3) - o.line.center(zl - 3)) / 6, hx = d * fz + fx, hz = -d * fx + fz, hl = len(hx, hz), ux = hx / hl, uz = hz / hl;
    const g = o.green;
    for (const side of [-1, 1]) {
     const T = {x: qL(g.x + side * L0 * uz), z: qL(g.z - side * L0 * ux)};
     if (len(T.x - st.last.x, T.z - st.last.z) <= pull.walk * (j === partner ? 1.6 : 1) * spread) used.push({T, b: qA(Math.atan2(-ux, -uz))});
    }
    out.push(...used);
   }
  }
  return out;
 };

 // Children of one state for hole i at a rung: the best KEEP, tee-checked.
 const expand = (i, st, rung) => {
  const K = rung >= 1 ? FIND.K_WIDE : st.last ? FIND.K : FIND.K_FIRST, walkMax = rung >= 1 ? FIND.WALK_WIDE : FIND.WALK[1];
  const climbCap = FIND.CLIMB * (rung >= 2 ? FIND.CLIMB_RELAX : 1);
  const pairs = [];
  for (const T of teeSites(i, st, K, walkMax, rung)) for (let b = 0; b < FIND.B; b++) pairs.push({T, b: b * 2 * Math.PI / FIND.B});
  const nSites = pairs.length;
  for (const p of besideTees(i, st)) pairs.push(p);
  const cands = [];
  for (let pi = 0; pi < pairs.length; pi++) for (const line of pairs[pi].only ?? lines[i]) {
   const {T, b} = pairs[pi], pts = world(line, T, b), beside = pi >= nSites;
   diag.tried++; if (beside) diag.beside.tried++;
   const why = misfit(pts, st.M);
   if (why) { diag.why[why] = (diag.why[why] || 0) + 1; if (beside) diag.beside[why] = (diag.beside[why] || 0) + 1; continue; }
   diag.fit++;
   const sc = scoreLine(i, line, T, b, pts, st, climbCap);
   if (sc) { cands.push({line, T, b, pts, ...sc}); if (beside) { diag.beside.fit++; if (sc.pair?.cover >= FIND.PAIR_COVER) diag.beside.paired++; } }
  }
  diag.scored += cands.length;
  cands.sort((a, b) => q(a.cost) - q(b.cost));
  // Checked cheapest first until CLEAN_WANT clean ones, or VIEW_MAX checked.
  const top = [], unclean = [];
  let checked = 0;
  for (const c of cands) {
   if (top.length >= FIND.CLEAN_WANT || checked >= FIND.VIEW_MAX) break;
   checked++;
   const v = viewCheck(i, c);
   c.blind = v.blind > 0;
   if (!clean(v, st)) {
    diag.refused++; diag.refusedBy[v.why]++;
    c.unclean = v.why; c.excess = excessOf(v); unclean.push(c);
    continue;
   }
   c.unclean = null;
   top.push(c);
  }
  diag.checked += checked;
  // None clean: the unclean ones that break their rule least, before any
  // fallback rung (uncleanPrice: so the smallest excess wins, not the
  // cheapest walk).
  if (!top.length && unclean.length) {
   diag.uncleanKept++;
   for (const c of unclean) c.cost += uncleanPrice(c);
   unclean.sort((a, b) => q(a.cost) - q(b.cost));
   top.push(...unclean.slice(0, FIND.CLEAN_WANT));
  }
  for (const c of top) {
   // Room for the next tee round this green: open ground on rings 60, 120 and
   // 180 m out, off the laid holes, this one, the sea and the box's edge.
   if (i < n - 1) {
    const g = c.pts[c.pts.length - 1];
    let free = 0;
    for (const rr of [60, 120, 180]) for (let a = 0; a < 16; a++) {
     const x = qL(g.x + rr * Math.sin(a * Math.PI / 8)), z = qL(g.z + rr * Math.cos(a * Math.PI / 8)); // quantised: sin, cos
     if (x < box.x0 || x > box.x1 || z < box.z0 || z > box.z1 || (seaLimit && x > seaLimit(z))) continue;
     if (shareGrid && shareAt(x, z) > FIND.MOUNT_CLEAR) continue;
     const k = Math.round((z - z0) / cell) * nx + Math.round((x - x0) / cell);
     if (st.M[k] + slack > -FIND.ROOM_R) continue;
     let mine = false; for (const p of c.pts) if (len(p.x - x, p.z - z) < p.r + gap + FIND.ROOM_R) { mine = true; break; }
     if (!mine) free++;
    }
    c.cost += FIND.W_ROOM * (1 - free / 48);
   }
  }
  top.sort((a, b) => q(a.cost) - q(b.cost));
  return top.slice(0, FIND.KEEP);
 };
 // Rung 3: random tries of the plan's template line (routing.js:134-149).
 const template = (i, st, k) => {
  const planned = plan.holes[i], T0 = Math.min(SHAPE_TURN_MAX, (s.doglegAngle ?? 45) * Math.PI / 180);
  const line = lineFor(planned, {corners: planned.turnSign && planned.par !== 3 ? [{at: clamp((s.doglegPosition ?? 55) / 100, .2, .86), turn: planned.turnSign * T0 * .86}] : []}, s, bio);
  const r = rng(s.seed + ':find:template:' + i + ':' + k);
  const fitsAll = [];
  // As many tries again with the tee anywhere in the box, the walk scored as
  // any walk. PLACED.
  for (let t = 0; t < 2 * FIND.TEMPLATE_TRIES; t++) {
   const a = r() * Math.PI * 2, rot = r() * Math.PI * 2, d = r();
   let T, walk;
   if (t < FIND.TEMPLATE_TRIES) {
    walk = st.last ? (58 + d * 55 + t * 2) * spread : d * FIND.FIRST_REACH * R; // routing.js:139 (58 + 55), widening as it tries. PLACED: the 2 m a try
    const c0 = st.last ?? {x: cx, z: cz}; T = {x: qL(c0.x + Math.sin(a) * walk), z: qL(c0.z + Math.cos(a) * walk)}; // quantised: sin, cos
   } else {
    T = {x: box.x0 + (box.x1 - box.x0) * d, z: box.z0 + (box.z1 - box.z0) * (a / (Math.PI * 2))};
    walk = st.last ? len(T.x - st.last.x, T.z - st.last.z) : 0;
   }
   const pts = world(line, T, rot);
   if (!fits(pts, st.M)) continue;
   // A drawn hole's template placements are priced against its share too (rung 3 keeps the steer).
   const end = pts[pts.length - 1], dt = draw ? draw[i] : null;
   const cost = FIND.W_WALK * (st.last ? walk : 0) + (dt ? drawCost(dt, T, pts[Math.floor(pts.length / 2)], end) : FIND.W_NEAR * len(end.x - cx, end.z - cz));
   fitsAll.push({line, T, b: rot, pts, cost, walk: st.last ? walk : 0, crest: 0, hT: hAt(T.x, T.z), blind: false, order: fitsAll.length});
  }
  if (!fitsAll.length) return [];
  // The fits checked as the search checks a line, cheapest first: the first
  // clean one, else the one cheapest with its unclean price (the least
  // excess), flagged with what its check found.
  fitsAll.sort((a, b) => q(a.cost) - q(b.cost) || a.order - b.order);
  let pick = null;
  for (let k2 = 0; k2 < Math.min(FIND.TEMPLATE_VIEW, fitsAll.length); k2++) {
   const c = fitsAll[k2], v = viewCheck(i, c);
   c.blind = v.blind > 0;
   if (clean(v, st)) { c.unclean = null; return [c]; }
   c.unclean = v.why; c.excess = excessOf(v);
   if (!pick || q(c.cost + uncleanPrice(c)) < q(pick.cost + uncleanPrice(pick))) pick = c; // ties: the first
  }
  return [pick];
 };
 // Rung 5: pushed to the side of everything laid (routing.js:187).
 const aside = (i, st) => {
  const line = lineFor(plan.holes[i], {corners: []}, s, bio), all = st.holes.flatMap(h => h.points);
  const maxX = all.length ? Math.max(...all.map(p => p.x + p.r)) : cx, rMax = Math.max(...line.pts.map(p => p.r));
  const T = {x: maxX + rMax + gap + 25, z: (st.last ?? {z: cz}).z - line.L / 2};
  const c = {line, T, b: 0, pts: world(line, T, 0), cost: 1e6, walk: 350, crest: 0, hT: hAt(T.x, T.z), blind: false};
  // One placement, no choice: checked so its flags say what it is.
  const v = viewCheck(i, c);
  c.blind = v.blind > 0; c.unclean = clean(v, st) ? null : v.why; c.excess = c.unclean ? excessOf(v) : 0;
  return c;
 };
 const child = (st, i, c, rungs) => {
  const M = Float32Array.from(st.M);
  layDiscs(M, read, c.pts, gap);
  const green = c.pts[c.pts.length - 1];
  const hole = {origin: c.T, rot: c.b, points: c.pts, green: {x: green.x, z: green.z}, pin: {x: green.x, z: green.z}, walk: c.walk, line: c.line, rungs: [...(opts.forcedAll ?? []), ...rungs], blind: c.blind, unclean: c.unclean ?? null, excess: c.unclean ? c.excess : 0, crest: c.crest, pair: c.pair ?? null};
  const long = plan.holes[i].par !== 3;
  return {cost: st.cost + c.cost, M, holes: [...st.holes, hole], last: hole.green, first: st.first ?? c.T,
   bent: st.bent + (long && c.line.bent ? 1 : 0), long: st.long + (long ? 1 : 0), blind: st.blind + (c.blind ? 1 : 0)};
 };

 // Diagnostics: candidate lines tried, fitting, scored (under the climb cap),
 // checked and refused by the tee checks.
 const diag = {tried: 0, fit: 0, scored: 0, checked: 0, refused: 0, refusedBy: {drop: 0, climb: 0, blind: 0}, uncleanKept: 0, why: {}, beside: {tried: 0, fit: 0, paired: 0}};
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
  kids.sort((a, b) => q(a.st.cost + a.c.cost) - q(b.st.cost + b.c.cost) || a.order - b.order);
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
 for (const st of beam) { const f = finish(st); if (!best || q(f.cost) < q(best.cost)) best = {st, ...f}; } // ties: the first
 const placed = best.st.holes;
 const found = placed.map((h, i) => {
  const c = Math.cos(h.rot), sn = Math.sin(h.rot), at = (x, z) => ({x: qL(h.origin.x + x * c + z * sn), z: qL(h.origin.z - x * sn + z * c)});
  const {teeBase, greenBase} = basesOf(h.origin, h.rot, h.line);
  // Landing patches where each tee set's drive comes down, as the bench and
  // landing-view.js read them, each carrying its tee set (`tee`): the back
  // tee's good drive (blue), the middle tee's average drive from where it
  // stands (white), the forward tee's average drive from its own place
  // (red); and a par 5's second (tee null). The middle and forward tees at
  // holeLine's mean places (course-plan.js: a long hole's at .09 and .18 of
  // its length, give or take 1.6%); course.js sites each pad within a few
  // metres of there and reads `tee` to face each patch to its tee. Plan 1.2;
  // the patch's own size is course.js's, which joins patches that overlap.
  // Until 6 December 2026 both were measured from the back tee, so the
  // forward tees' zones lay 30-70 m past their patches.
  const patches = [];
  if (plan.holes[i].par !== 3) {
   const L = h.line.L, cl = h.line.center, s1 = .09 * L, s2 = .18 * L;
   const zones = landingZones({center: cl, length: L, tees: {blue: {x: 0, z: 0}, white: {x: cl(s1), z: s1}}});
   const red = landingZones({center: cl, length: L, tees: {red: {x: cl(s2), z: s2}}});
   const zs = [[zones.good, 'blue'], [zones.average, 'white'], [red.average, 'red']];
   if (plan.holes[i].par === 5) zs.push([Math.min(L - 110, zones.good + 200), null]);
   for (const [z, tee] of zs) { const x = cl(z), w = at(x, z); patches.push({x, z, world: w, tee}); }
  }
  // A drawn hole: how far its midpoint ended from its share's, metres (to 0.1).
  const dt = draw ? draw[i] : null, mid = dt ? at(h.line.center(h.line.L / 2), h.line.L / 2) : null;
  const miss = dt ? {drawMiss: Math.round(len(mid.x - dt.mid.x, mid.z - dt.mid.z) * 10) / 10} : {};
  return {shape: h.line.shape, teeBase, greenBase, patches, forced: h.rungs,
   tee: h.origin, bearing: h.rot, chord: h.line.L, arc: h.line.arc, yards: plan.holes[i].yards, par: plan.holes[i].par, blind: h.blind, unclean: h.unclean, excess: h.excess, crest: h.crest, pair: h.pair, ...miss};
 });
 // The course's summary of a drawing followed (absent with no drawing): the
 // mean and worst miss of its drawn holes, and the holes (numbered from 1)
 // that strayed past DRAW_STRAY of the box's half-size (`limit`, metres),
 // for the screen to name.
 let drawn = {};
 if (draw) {
  const ms = found.map((f, i) => f.drawMiss === undefined ? null : {hole: i + 1, m: f.drawMiss}).filter(Boolean);
  const worst = ms.reduce((a, b) => b.m > a.m ? b : a, ms[0]), limit = Math.round(FIND.DRAW_STRAY * (box.x1 - box.x0 + box.z1 - box.z0) / 4);
  drawn = {drawFollow: {mode: draw.find(Boolean).mode, holes: ms.length, mean: Math.round(ms.reduce((a, b) => a + b.m, 0) / ms.length * 10) / 10, worst: worst.m, worstHole: worst.hole, limit, strayed: ms.filter(x => x.m > limit).map(x => x.hole)}};
 }
 return {failedAt: -1, diag, cost: best.cost, bounds: best.bounds, placed: placed.map(h => ({origin: h.origin, rot: h.rot, points: h.points, green: h.green, pin: h.pin, walk: h.walk})), found, lines: placed.map(h => h.line), ...drawn};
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
// The search box's share that must be open ground (below). PLACED. .85 until
// 6 December 2026; then Desert Mountain's S5 and FAIRWAY (18 holes) ran out of
// room at their 17th and 18th holes (the last of a nine, pulled home, boxed
// in by the edge and the laid holes: misfits mostly `hole` and `box`) and
// fell to rung 4, the whole search run again in a box 25% wider. Swept over
// S1-S5 and FAIRWAY on Desert Mountain and Seaside at 9 and 18 holes: .9 and
// .95 gave no rung 4 (.95 the fewest holes placed by fallback, 6 and 6 on
// Desert Mountain in that sweep; 10 of 108 at 18 holes with the finder as it
// was frozen later that day), 1.0 sent Desert Mountain S1 at 9 holes to rung 4. A rule,
// not a landscape's number: it grows only a box with rock or sea in it.
// Desert Mountain's property averaged 221 ha at 18 holes before, 204 after.
// Still a knife edge (1.0 failed where .95 did not): rung 4 stays.
export const OPEN_SHARE = .95;
export function layoutHoles(bio, settings, {cell = READ_CELL, model: given = null} = {}) {
 const model = given ?? landModel(bio, settings), s = model.settings, plan = planCourse(s);
 // THE BOX SIZED FOR ITS LAND: the search box is sized for the course's
 // footprint (land-shape.js), but on Desert Mountain a quarter to a third of
 // it is rock, and four seeds in six ran out of room. Where under OPEN_SHARE
 // of it is open (off the rock, short of the sea, on a 20 m lattice), it is
 // grown about its middle until that much open ground would fit. Still fixed
 // before any hole; not a fallback rung. PLACED: OPEN_SHARE, the 20 m lattice.
 const sb = model.searchBox, share = rangeShareOf(bio.landform, s.seed);
 let open = 0, all = 0;
 for (let z = sb.z0; z <= sb.z1; z += 20) for (let x = sb.x0; x <= sb.x1; x += 20) {
  all++;
  if (share && qL(share(x, z)) > FIND.MOUNT_CLEAR) continue; // quantised: noise
  if (model.coast && x > qL(model.coast.at(z) + model.coast.shore * .5 - FIND.SHORE)) continue;
  open++;
 }
 const g0 = open / all < OPEN_SHARE ? Math.sqrt(OPEN_SHARE * all / Math.max(1, open)) : 1;
 const grow = (b, k) => { const gx = (b.x1 - b.x0) * (k - 1) / 2, gz = (b.z1 - b.z0) * (k - 1) / 2; return {x0: b.x0 - gx, z0: b.z0 - gz, x1: b.x1 + gx, z1: b.z1 + gz}; };
 const box0 = g0 > 1 ? grow(sb, g0) : {x0: sb.x0, z0: sb.z0, x1: sb.x1, z1: sb.z1};
 // The layout drawing (`layoutDrawing`, layout-drawing.js), parsed once; a
 // setting that does not parse is no drawing. findHoles maps it onto the box
 // it searches, so at rung 4 it stretches with the grown box.
 const drawing = parseDrawing(s.layoutDrawing ?? settings.layoutDrawing), steer = drawing ? {draw: drawing} : {};
 let read = readLand(model, box0, cell);
 let out = findHoles({plan, model, read, s, bio, ...steer});
 const first = {failedAt: out.failedAt, diag: out.diag};
 if (out.failedAt >= 0) {
  read = readLand(model, grow(box0, BOX_GROW), cell);
  out = findHoles({plan, model, read, s, bio, ...steer}, {forcedAll: [4], pushAside: true});
 }
 // With `pushAside` every hole is laid (rung 5 always gives one), so the
 // second search cannot fail; said, not assumed.
 if (out.failedAt >= 0 || !out.bounds) throw new Error(`hole-finder: no layout for ${s.biome} ${s.seed} even with the box grown and holes pushed aside (hole ${out.failedAt + 1})`);
 const {minX, maxX, minZ, maxZ} = out.bounds;
 let x0 = minX - 125, x1 = maxX + 125, z0 = minZ - 125, z1 = maxZ + 125; // routing.js:197
 if (model.coast) x1 = Math.max(x1, model.coast.line + COAST_BAND);
 const shift = {x: (x0 + x1) / 2, z: (z0 + z1) / 2};
 return {...out, first, boxGrowth: g0, model, read, plan, shift, halfX: (x1 - x0) / 2, halfZ: (z1 - z0) / 2, footprint: null};
}
