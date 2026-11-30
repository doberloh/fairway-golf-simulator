// THE GROUND YOU STAND ON (Fairway 1.0, piece 1, slice 1; the plan is
// docs/studies/fairway-1-0/PIECE-1-PLAN.md, local). The near ring of grass
// round the camera (vegetation.js addNearbyGrass), rebuilt as a carpet: broad
// cartoon blades in patches that interlock, each rooted in the paint's own
// colour as the ground draws it at that spot, so the gaps between them read
// as grass. A landscape says what grows on each ground type in its `carpet`
// record (biomes.js); one without keeps the old ring exactly.
//
// Pure: no DOM, no three.js. vegetation.js and renderer.js wire it in; the
// numbers live here once, and the shader's clearance and thinning are
// written from them (CLEAR_GLSL, thinGlsl), so the JS the tests check and
// the GLSL the card runs agree.
//
// Drawn only: nothing here is in the world. No lie, bounce, surface query or
// generated ground reads it, and its placement is its own hash, not a stream
// the generator draws from.
//
// THE SECOND LOOK (29 November 2026, from the first pictures): six-blade
// clumps at 5.6 a square metre read as separate stars on bare paint, and
// their colour did not follow the paint's (PROJECT_HANDOFF *THE CARPET'S ROOT
// IS THE PAINT'S COLOUR*). Now a patch an instance on a jittered grid, wider
// than the grid, thinned with distance on the card, and coloured per patch.

// THE KINDS. `blades` an instance; `height` in metres [shortest, tallest],
// `nominal` the height the shape below is drawn at (an instance's footprint
// scales with its height over this, so a short patch is a small one);
// `radius` metres from the patch's centre a blade's root may stand; `lean`
// degrees from upright [least, most], every direction; `half` the blade's
// half-width at its base in metres; `rise` the shortest blade as a share of
// the patch's height. `tip` how the tip is coloured: 'own' the root's own
// hue made lighter and yellower by `tipRatio` (red, green, blue), 'accent'
// toward the landscape's long-grass accent by `tipShare`. Every number
// PLACED, to be judged in pictures.
export const KINDS = {
 lawn: {blades: 14, height: [.10, .18], nominal: .14, radius: .3, lean: [20, 45], half: .055, rise: .7,
  tip: 'own', tipRatio: [1.17, 1.12, .98]},
 fescue: {blades: 12, height: [.45, .8], nominal: .62, radius: .2, lean: [6, 28], half: .022, rise: .65,
  tip: 'accent', tipShare: .5},
};
// FESCUE'S TIP, HALF WAY (step 2 stage A, p2a-r5): at 85% to the accent the
// carpet read gold from the play camera, 9 m up, against the paint past its
// fade, and its edge could be pointed to. The paint past the carpet is the
// ground's, which this stage may not change; so the grass comes nearer it.
// THE LONG GRASS'S COLONIES ON A CARPET (step 2, stage A; COLONY below): the
// carpet grown long, not a kind any ground grows, so in no biome's `carpet`
// record. Its height comes from the colony's family (addLongGrass), so it has
// no `height`; drawn at a metre. More blades over a wider, looser footprint
// than the carpet's patch, the shortest a third of the tallest and shorter
// still toward the rim (`taper`: a blade rooted at the rim keeps 1 - taper of
// its height), so a patch has no edge to read as a bush. Each tip goes less
// far to the accent than the carpet's own, because a tall blade shows the eye
// more of its upper half: `colony` stands on fescue ground, the fescue's
// narrow blade, its tip 30% of the way (at the fescue's then 85% the second
// pictures, p2a-r2, Seaside, showed the colonies as a band oranger than the
// carpet round them, a colour of their own; at 60%, p2a-r4, and 45%, p2a-r5,
// still a gold band from the play camera -- on native ground, whose own paint
// is warmer). `colonyLawn` on lawn ground: broader, as the lawn's
// blades are, its tip 40% of the way (at 85% the first pictures, p2a-r1,
// Parkland, showed tan strands on a green lawn, another grass rather than the
// lawn grown long), and fuller -- at 20 blades over 0.45 m a colony on a lawn
// was a few stray hairs (p2a-r2): 36 over 0.6 m. PLACED: every number.
KINDS.colony = {blades: 20, nominal: 1, radius: .45, lean: [8, 34], half: .03, rise: .35, taper: .55,
 tip: 'accent', tipShare: .3};
KINDS.colonyLawn = {...KINDS.colony, blades: 36, radius: .6, half: .045, tipShare: .4};
// THE GRID. Patches stand one to a cell of `spacing` metres, jittered
// anywhere in the cell, so there are no rows and no holes the size of two
// cells; a patch's footprint (radius above, 0.3 m) is wider than half the
// spacing, so neighbours interlock. PLACED.
export const SPACING = .45;
// Each patch's value varied by up to this share either way: the paint's own
// patches already vary it, and more than a little picks a patch out. PLACED.
export const CLUMP_VALUE = .03;
// The old ring, for the budget's comparison (vegetation.js, today's path):
// 24 m tiles, two each way, 21 triangles a tuft, and on tall ground four in
// ten candidates a long-grass clump. `clumpTriangles` is the Links' measured
// 15.7 M triangles over 77,000 clumps (RESEARCH.md, *The overhaul's frame
// rate, first pass*).
export const TODAY = {tile: 24, range: 2, tuftTriangles: 21, clumpShare: .4, clumpTriangles: 204, heathShare: .3};

// A landscape's carpet, resolved: for each ground type the kind that grows
// there. Null where the landscape has no `carpet` record: the old ring.
//
// STEP 2, STAGE B (30 November 2026): the other landscapes' records. A
// ground's entry is a kind's name, or {kind, height} where the landscape's
// own tall grass stands at its own height [shortest, tallest] in metres (the
// Pacific Northwest's sedge is not Seaside's knee-high fescue). Only the
// height is the landscape's: a blade's shape, count and lean stay the kind's,
// so a landscape adds no geometry and no draw. `NONE` on a ground grows
// nothing there; a record of nothing but NONE resolves to null, the old ring
// (Redwood: its ring has no tufts at all, so any carpet would cost more than
// today). The record's `accent` (not a ground) is the colour the carpet's
// and the colonies' tips go toward in place of the long grass's own, where
// that one is another season's or another grass's (vegetation.js
// carpetPainter; through grassLook, so the season still moves it). Its
// `colonyShapes` is how many shapes a colony patch kind is drawn in
// (COLONY.variants when absent): a mesh each, so a landscape whose long grass
// was one or two cheap models (the Pacific Northwest's sedge, two models of
// one part, two draws) keeps its colonies to the draws it had.
export const NONE = 'none';
const NOT_GROUNDS = new Set(['accent', 'colonyShapes']);
const resolved = new WeakMap();
export function carpetOf(biome) {
 if (!biome?.carpet) return null;
 if (resolved.has(biome)) return resolved.get(biome);
 const kinds = {};
 for (const [surface, entry] of Object.entries(biome.carpet)) {
  if (NOT_GROUNDS.has(surface)) continue;
  const name = typeof entry === 'string' ? entry : entry?.kind;
  if (KINDS[name]) kinds[surface] = {kind: name, ...KINDS[name], ...(entry?.height ? {height: entry.height} : {})};
 }
 const list = Object.values(kinds);
 const out = list.length ? {kinds, names: [...new Set(list.map(k => k.kind))], blades: Math.max(...list.map(k => k.blades)), shapes: biome.carpet.colonyShapes ?? COLONY.variants} : null;
 resolved.set(biome, out);
 return out;
}
// The kind on one ground type, or null (nothing grows there, or no carpet).
export const floorOf = (biome, surface) => carpetOf(biome)?.kinds[surface] ?? null;

// A tier's ring (graphics.js `floor`): tile size, tiles each way, the fade
// [starts, ends] in metres from the camera, and the share of the grid's
// patches grown. Defaults are Medium's.
export const FLOOR_TIER = {tile: 16, range: 2, fade: [20, 32], density: 1};
export const floorTier = quality => ({...FLOOR_TIER, ...(quality?.floor || {})});

// Tile keys round the camera's tile, nearest first: by ring, then by
// distance, so the ground under the camera fills in before the ring's edge.
export function ringTiles(cx, cz, range) {
 const out = [];
 for (let tz = cz - range; tz <= cz + range; tz++) for (let tx = cx - range; tx <= cx + range; tx++)
  out.push({tx, tz, key: tx + ',' + tz, reach: Math.max(Math.abs(tx - cx), Math.abs(tz - cz)), d: (tx - cx) ** 2 + (tz - cz) ** 2});
 return out.sort((a, b) => a.reach - b.reach || a.d - b.d);
}

// Cells a side, and the candidates a tile draws (every cell, whatever the
// tier: the tier's density decides which grow, below).
export const gridSide = tier => Math.round(tier.tile / SPACING);
export const tileCandidates = (floor, tier) => gridSide(tier) ** 2;

// THE CARPET'S OWN HASH. A tile's draw comes from the course's seed and the
// tile's key through this, never from a stream the generator draws from, so
// nothing here can move generated ground. FNV-1a into a 32-bit state, then
// mulberry32.
export function tileRandom(seed, tx, tz) {
 const s = `${seed}:carpet:${tx},${tz}`;
 let h = 2166136261;
 for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
 let a = h >>> 0;
 return () => {
  a = (a + 0x6D2B79F5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
 };
}
// Cell `i` of a tile's grid, in order: always seven draws, whatever becomes
// of it, so a cell's numbers are the same on every tier. `grow` is whether
// the tier's density keeps it: a lower density keeps a subset of the same
// patches where they stood (the jittered grid's form of the first plan's
// prefix rule), so a tier change adds or removes patches and never moves one.
export function carpetCell(rnd, tx, tz, tier, i) {
 const n = gridSide(tier), cx = i % n, cz = (i - cx) / n;
 const x = (tx + (cx + rnd()) / n) * tier.tile, z = (tz + (cz + rnd()) / n) * tier.tile;
 const keep = rnd();
 return {x, z, u: rnd(), turn: rnd() * Math.PI * 2, roll: rnd(), value: 1 + (rnd() * 2 - 1) * CLUMP_VALUE, keep, grow: keep < tier.density};
}

// A patch of the kind's blades, one triangle each, unit height: roots spread
// over the footprint (in metres, at the kind's nominal height), each blade
// leaning its own way, so a patch has no centre to read as a clump. `position`
// is three vertices a blade (two base corners, then the tip); `shade` how far
// toward the tip's colour each vertex is: 0 at the root, 1 at the tip; `root`
// each vertex's blade root (the middle of its base), for a shader that
// shrinks a blade toward its own root rather than the patch's centre (the
// colonies' clearance, vegetation.js). Seeded: the same seed gives the same
// patch. A kind's `taper` shortens its rim's blades from the draws it already
// has, so the kinds without one are what they were.
export function carpetBlades(kind, seed) {
 const k = KINDS[kind] || KINDS.lawn, rnd = tileRandom(seed, kind, 0), position = [], shade = [], root = [];
 const rad = Math.PI / 180;
 for (let i = 0; i < k.blades; i++) {
  // Roots: a sunflower spiral over the disc, jittered, so they fill it evenly.
  const r = k.radius * Math.sqrt((i + .5) / k.blades) * (.85 + .3 * rnd()), ra = i * 2.39996 + (rnd() - .5) * .8;
  const bx = Math.cos(ra) * r, bz = Math.sin(ra) * r;
  // Lean: any direction, the angle from upright in the kind's range.
  const a = rnd() * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
  const h = (k.rise + (1 - k.rise) * rnd()) * (1 - (k.taper || 0) * Math.min(1, r / k.radius) ** 2), tilt = (k.lean[0] + (k.lean[1] - k.lean[0]) * rnd()) * rad;
  const reach = Math.tan(tilt) * k.nominal * h, half = k.half * (.8 + .4 * rnd());
  // The base edge across the lean, so a blade lying over shows its face from above.
  const px = -sa * half, pz = ca * half;
  position.push(bx - px, 0, bz - pz, bx + px, 0, bz + pz, bx + ca * reach, h, bz + sa * reach);
  shade.push(0, 0, 1);
  root.push(bx, 0, bz, bx, 0, bz, bx, 0, bz);
 }
 return {position, shade, root};
}
// The tip's colour over the root's, a ratio a channel, baked into the
// geometry's vertex colour (vegetation.js): `own` the kind's own, `accent`
// toward the landscape's long-grass accent from the paint's mean. `mean` and
// `accent` linear [r, g, b].
export function tipRatio(k, mean, accent) {
 if (k.tip !== 'accent') return k.tipRatio;
 return mean.map((m, i) => (m + (accent[i] - m) * k.tipShare) / Math.max(m, 1e-4));
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// A patch's height in metres from its draw `u` (0..1) and the tee and carry
// fade (vegetation.js teeFade, carryFade; 0 at a tee's mown edge, 1 clear of
// it). Lawn is short everywhere. Fescue at the edge is lawn's height and
// grows to its own over the fade, so the golfer at a tee sees past it (the
// old ring's reason, lakeshore-r3, -r4).
export function bladeHeight(floor, fade, u) {
 const lawn = KINDS.lawn.height, lh = lawn[0] + (lawn[1] - lawn[0]) * u;
 if (floor.kind === 'lawn') return lh;
 const own = floor.height[0] + (floor.height[1] - floor.height[0]) * u, f = Math.min(1, Math.max(0, fade));
 return lh * (1 - f) + own * f;
}
// The patch's footprint scale for a height: its shape is drawn at the kind's
// nominal height, and a shorter patch is a smaller one. PLACED: .6 to 1.3.
export const patchScale = (floor, h) => Math.min(1.3, Math.max(.6, h / floor.nominal));

// THINNING WITH DISTANCE, ON THE CARD. Every patch within `near` metres,
// falling to `far` of them by the fade's start, so the ground at the
// player's feet is thick and the ring's outer part cheap to shade. A patch
// goes by a hash of where it stands against this curve, shrinking over a
// narrow band rather than popping. The triangles are still sent (the budget
// counts them); what is saved is their pixels. PLACED.
export const THIN = {near: 8, far: .4, band: .08};
export const thinKeep = (d, fadeStart) => 1 - (1 - THIN.far) * smooth(Math.min(THIN.near, fadeStart * .6), fadeStart, d);
// The share of a patch drawn at distance `d` for its hash `h` (0..1).
export const thinAt = (d, fadeStart, h) => smooth(0, THIN.band, thinKeep(d, fadeStart) * (1 + THIN.band) - h);
export const thinGlsl = (fadeStart, d, h) => {
 const g = n => n.toFixed(3), near = Math.min(THIN.near, fadeStart * .6);
 return `smoothstep(0.,${g(THIN.band)},(1.-${g(1 - THIN.far)}*smoothstep(${g(near)},${g(fadeStart)},${d}))*${g(1 + THIN.band)}-${h})`;
};

// THE PAINT AT A SPOT, as the ground shader paints the rough before light
// (ground.js, the rough's path through the colour fragment, kind 0): the
// baked relief, the raking light from the sun's side, the slope's drying,
// the patches and their drying, and the shade under trees, each with its
// Graphics-panel strength. Not the detail atlas's strokes, which average to
// one, nor the far ring's or the bloom's. `c` linear [r, g, b]; `at` is
// {x, z, relief (-1..1), nx, ny, nz (the ground's normal), sunX, sunZ (the
// sun's direction), occ (0..1)}; `cues` {relief, slope, patches, shade}.
// Mirrors GLSL; float32 against float64 moves the noise by a hair.
const hashGround = (x, y) => {
 const fr = v => v - Math.floor(v);
 let q0 = fr(x * .1031), q1 = fr(y * .1031), q2 = fr(x * .1031);
 const d = q0 * (q1 + 33.33) + q1 * (q2 + 33.33) + q2 * (q0 + 33.33);
 q0 += d; q1 += d; q2 += d;
 return fr((q0 + q1) * q2);
};
export function patchNoise(x, y) {
 const i = Math.floor(x), j = Math.floor(y);
 let fx = x - i, fy = y - j;
 fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
 const a = hashGround(i, j), b = hashGround(i + 1, j), c = hashGround(i, j + 1), d = hashGround(i + 1, j + 1);
 return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
}
// Written in scalars, into the array it is given (G, 30 November 2026): the
// first version made a dozen small arrays a call, and a Seaside course on
// High asks it about three quarters of a million times as it loads.
function dryTurf(c, tint, a) {
 if (!(a > 0)) return c;
 const r = c[0], gg = c[1], b = c[2];
 let dr = r * tint[0], dg = gg * tint[1], db = b * tint[2];
 const l = (.3 * r + .59 * gg + .11 * b) * 1.04, k = l / Math.max(.3 * dr + .59 * dg + .11 * db, 1e-4);
 dr *= k; dg *= k; db *= k;
 const c0 = Math.max(r, gg, b) - Math.min(r, gg, b), c1 = Math.max(dr, dg, db) - Math.min(dr, dg, db), s = Math.min(1, c0 / Math.max(c1, 1e-4));
 dr = Math.max(0, l + (dr - l) * s); dg = Math.max(0, l + (dg - l) * s); db = Math.max(0, l + (db - l) * s);
 c[0] = r + (dr - r) * a; c[1] = gg + (dg - gg) * a; c[2] = b + (db - b) * a;
 return c;
}
// Its numbers, every one ground.js's own for the rough (kind 0), kept here
// once so tests/floor.test.mjs can find each in ground.js's shader text: a
// number changed there and not here fails the test.
export const PAINT = {
 relief: .15,                                        // LOCAL RELIEF, BAKED: the rough's gain
 rake: {gain: 2.6, lo: .88, hi: 1.12, old: [-.6, -.5], ease: [.05, .25]}, // DIRECTIONAL RELIEF
 dry: {from: .07, to: .30, parched: [1.22, 1, .45], green: 2.5},          // SLOPE DRIES OUT
 patch: {scale: 30, amp: .18, mix: [.62, .38], o1: [17.3, -4.1], o2: [-8.2, 21.7], k2: 2.7, o3: [3.3, 9.9], k3: 3.1,
  dryAmt: .5, dryTint: [1.1, 1.02, .76], dryRamp: [.55, .85], lush: [.9, 1.04, .94], lushRamp: [.58, .88], lushShare: .8}, // PATCHES
 shade: [.95, .9, .78],                              // SOFT OCCLUSION
};
export function roughPaint(c, at, cues, out = [0, 0, 0]) {
 const P = PAINT, t = out;
 // The baked relief (ground.js, LOCAL RELIEF, BAKED).
 const lift = 1 + Math.max(-1, Math.min(1, at.relief)) * P.relief * cues.relief;
 t[0] = c[0] * lift; t[1] = c[1] * lift; t[2] = c[2] * lift;
 // The raking light from the sun's side (DIRECTIONAL RELIEF).
 let ny = at.ny; const nx = at.ny < 0 ? -at.nx : at.nx, nz = at.ny < 0 ? -at.nz : at.nz; ny = Math.abs(ny);
 const ox = P.rake.old[0], oz = P.rake.old[1], ol = Math.hypot(ox, oz), sl = Math.hypot(at.sunX, at.sunZ) + 1e-9, e = smooth(P.rake.ease[0], P.rake.ease[1], sl);
 let bx = ox / ol + (at.sunX / sl - ox / ol) * e, bz = oz / ol + (at.sunZ / sl - oz / ol) * e;
 const bl = Math.hypot(bx, bz) || 1; bx /= bl; bz /= bl;
 const rake = 1 + (Math.min(P.rake.hi, Math.max(P.rake.lo, 1 + (nx * bx + nz * bz) * P.rake.gain)) - 1) * cues.relief;
 t[0] *= rake; t[1] *= rake; t[2] *= rake;
 // The slope's drying, as far as the turf is green (SLOPE DRIES OUT).
 const slope = Math.hypot(nx, nz) / Math.max(ny, 1e-3), dry = smooth(P.dry.from, P.dry.to, slope);
 const lum = .3 * t[0] + .59 * t[1] + .11 * t[2], green = Math.min(1, Math.max(0, (t[1] - Math.max(t[0], t[2])) / Math.max(lum, 1e-3) * P.dry.green));
 dryTurf(t, P.dry.parched, dry * green * cues.slope);
 // The rough's patches (PATCHES, the rough's row).
 const q = P.patch, s = q.scale, n1 = patchNoise(at.x / s + q.o1[0], at.z / s + q.o1[1]), n2 = patchNoise(at.x / s * q.k2 + q.o2[0], at.z / s * q.k2 + q.o2[1]), n3 = patchNoise(at.x / (s * q.k3) + q.o3[0], at.z / (s * q.k3) + q.o3[1]);
 const tone = 1 + ((n1 * q.mix[0] + n2 * q.mix[1]) - .5) * 2 * q.amp * cues.patches;
 t[0] *= tone; t[1] *= tone; t[2] *= tone;
 dryTurf(t, q.dryTint, smooth(q.dryRamp[0], q.dryRamp[1], n3) * q.dryAmt * cues.patches);
 const lush = smooth(q.lushRamp[0], q.lushRamp[1], 1 - n3) * q.dryAmt * q.lushShare * cues.patches;
 for (let i = 0; i < 3; i++) t[i] += (t[i] * q.lush[i] - t[i]) * lush;
 // The shade under trees, rocks and houses (SOFT OCCLUSION).
 const occ = at.occ * cues.shade;
 for (let i = 0; i < 3; i++) t[i] *= 1 - occ * P.shade[i];
 return t;
}

// THE CLEARANCE: grass parts round the ball and shortens where it would hide
// the shot. All PLACED. `ball` round the ball, measured in three dimensions
// so a ball in the air parts nothing (below). `lane` between the camera and
// the ball: to 20% within .6 m of that line, full by 1.6 m -- not nothing, so
// it does not read as a furrow. `aim`
// along the aim line's first 30 m (easing out over the last 5): 35% within
// .35 m, full by .9 m. The lane only while the camera stands within `reach`
// metres of the ball (vegetation.js sets the switch): the play camera, not a
// view from across the hole drawing a strip through the grass at its feet.
//
// THE BALL'S PATCH, SECOND LOOK (the first ball pictures, 30 November 2026):
// nothing within 1.2 m read on Seaside's fescue as a mown disc round the ball.
// Now nothing only under the ball (`clear`, gone within .12 m, back by .3 m),
// and round it a trampled patch at `keep` of the height out to `from`, whole
// by `to` (the second ball pictures: .3 to 1.4 m still read as a disc); and
// the lane to the camera kept at 20%, not 35%, so the play camera sees over
// the knee-high fescue in front of the ball. The lane is the play camera's
// only: not a free camera's (vegetation.js).
export const CLEAR = {
 ball: {clear: [.12, .3], keep: .45, from: .35, to: 1},
 lane: {from: .6, to: 1.6, keep: .2, reach: 40},
 aim: {from: .35, to: .9, keep: .35, length: 30, end: 5, behind: .5},
};
// WHERE THE RING STANDS (the first ball pictures): the play camera stands
// about 23 m behind the ball and 9 m up, so a ring round the camera faded out
// (20-32 m) just where the ball lay, and the player looked at bare paint round
// it. The ring -- its tiles, its fade, its thinning -- is centred on the ball
// while the ball is shown and the camera stands within the lane's reach of it
// and is not following it in flight; otherwise on the camera. The centre
// moves toward its target by `follow` of the way a frame, so the switch at a
// shot is a slide, not a jump; past `snap` metres (a new hole) it jumps. PLACED.
//
// ONLY FOR A PLAY CAMERA, AND NOT FLICKERING AT THE LINE (the review, 30
// November 2026). A free-flight camera within 40 m of the ball drew the ring
// at the ball and left bare paint at its own feet; and a camera standing about
// 40 m off swapped the ring between itself and the ball frame by frame. Now
// `play` must be true (vegetation.js: not free flight, not the overview, not
// the menu's circling camera), and once on the ball the ring stays there until
// the camera is `leave` metres off (PLACED: 48, against the 40 m it joins at).
// `state.onBall` carries the choice from frame to frame.
export const FOCUS = {follow: .12, snap: 60, leave: 48};
export function focusTarget(cam, ball, {shown, tracking, play = true, onBall = false} = {}) {
 const d = Math.hypot(cam.x - ball.x, cam.z - ball.z), on = !!shown && !tracking && play && d < (onBall ? FOCUS.leave : CLEAR.lane.reach);
 return on ? {x: ball.x, z: ball.z, onBall: true} : {x: cam.x, z: cam.z, onBall: false};
}
export function focusStep(focus, target) {
 const d = Math.hypot(target.x - focus.x, target.z - focus.z);
 if (d > FOCUS.snap || d < 1e-3) return {x: target.x, z: target.z};
 return {x: focus.x + (target.x - focus.x) * FOCUS.follow, z: focus.z + (target.z - focus.z) * FOCUS.follow};
}
// 0..1, the share of its height a patch rooted at (x, y, z) keeps. `ball` is
// {x, y, z, lane}: lane 0 turns the camera's lane off (no ball shown, or the
// camera following a ball in flight). `aim` is a unit {x, z}, or {0, 0} for none.
export function clearAt(x, y, z, cam, ball, aim) {
 const C = CLEAR;
 const db = Math.hypot(x - ball.x, y - ball.y, z - ball.z);
 const fb = smooth(C.ball.clear[0], C.ball.clear[1], db) * (C.ball.keep + (1 - C.ball.keep) * smooth(C.ball.from, C.ball.to, db));
 let fl = 1;
 if (ball.lane > 0) {
  const vx = ball.x - cam.x, vz = ball.z - cam.z, t = Math.min(1, Math.max(0, ((x - cam.x) * vx + (z - cam.z) * vz) / Math.max(vx * vx + vz * vz, 1e-4)));
  fl = C.lane.keep + (1 - C.lane.keep) * smooth(C.lane.from, C.lane.to, Math.hypot(x - cam.x - vx * t, z - cam.z - vz * t));
 }
 const dx = x - ball.x, dz = z - ball.z, s = dx * aim.x + dz * aim.z, on = aim.x * aim.x + aim.z * aim.z;
 const inside = smooth(-C.aim.behind, 0, s) * (1 - smooth(C.aim.length - C.aim.end, C.aim.length, s)) * on;
 const fa = 1 + (C.aim.keep + (1 - C.aim.keep) * smooth(C.aim.from, C.aim.to, Math.hypot(dx - aim.x * s, dz - aim.z * s)) - 1) * inside;
 return Math.min(fb, fl, fa);
}
// The same, as GLSL for the carpet's vertex shader: `floorClear` is the
// ball's xyz and the lane switch, `floorAim` the aim's unit xz (renderer.js).
const g = n => n.toFixed(3);
export const CLEAR_GLSL = `float floorClearAt(vec3 p,vec3 cam,vec4 ball,vec2 aim){
 float db=distance(p,ball.xyz),fb=smoothstep(${g(CLEAR.ball.clear[0])},${g(CLEAR.ball.clear[1])},db)*(${g(CLEAR.ball.keep)}+${g(1 - CLEAR.ball.keep)}*smoothstep(${g(CLEAR.ball.from)},${g(CLEAR.ball.to)},db));
 vec2 v=ball.xz-cam.xz;float t=clamp(dot(p.xz-cam.xz,v)/max(dot(v,v),1e-4),0.,1.);
 float fl=mix(1.,${g(CLEAR.lane.keep)}+${g(1 - CLEAR.lane.keep)}*smoothstep(${g(CLEAR.lane.from)},${g(CLEAR.lane.to)},length(p.xz-cam.xz-v*t)),step(.5,ball.w));
 vec2 d=p.xz-ball.xz;float s=dot(d,aim);
 float inside=smoothstep(${g(-CLEAR.aim.behind)},0.,s)*(1.-smoothstep(${g(CLEAR.aim.length - CLEAR.aim.end)},${g(CLEAR.aim.length)},s))*dot(aim,aim);
 float fa=mix(1.,${g(CLEAR.aim.keep)}+${g(1 - CLEAR.aim.keep)}*smoothstep(${g(CLEAR.aim.from)},${g(CLEAR.aim.to)},length(d-aim*s)),inside);
 return min(fb,min(fl,fa));
}`;

// THE HEATH AND THE FOREST FLOOR ON A CARPET LANDSCAPE (the review, 30
// November 2026). The carpet's tiles carry the heather's cushions and Ultra's
// ferns and sticks, and these took the carpet's fade (20-32 m, Phone 10-16 m)
// measured from the CAMERA while the tiles ringed the BALL; the far heath's
// domes still grew in over 28-48 m from the camera. From the play camera, 23 m
// behind the ball on Seaside, the cushions were gone 9 m past the ball and the
// domes barely begun: a band with no heath in it; and Ultra's ferns stopped at
// 32 m where 0.9.24 drew them to 48. Now the cushions, the ferns and sticks
// and the domes' grow-in all fade on one range from the ring's centre
// (floorFocus): 0.9.24's 28-48 m, or the carpet's own fade where that reaches
// further, and the ring of tiles carrying them reaches its end (`decorRange`
// tiles each way; the carpet itself still grows only `range` each way).
export const DECOR = {fade: [28, 48]};
export const decorFade = tier => [Math.max(DECOR.fade[0], tier.fade[0]), Math.max(DECOR.fade[1], tier.fade[1])];
export const decorRange = tier => Math.max(tier.range, Math.ceil(decorFade(tier)[1] / tier.tile));

// THE EDGE BETWEEN ROUGH AND NATIVE GROUND (the review; the owner's sheet
// bench/shots/overhaul/p2b-sheets/5-native-ground-play-and-side.jpg, local:
// a hard line of tall gold grass against the lawn on five landscapes). The
// ground paints native ground over the rough by its gated field through
// `wildSoft` (ground.js: smoothstep .34-.66), while the lie -- and so the
// carpet, which asked `surface` -- switches at .5. `nativeShare` is the
// paint's share at a spot (vegetation.js reads the field and the gate); the
// colour under a patch is the rough's and the native's mixed by it, and its
// height and kind follow it (`blendedPatch`), so the tall grass rises out of
// the lawn across the band the paint blends over.
export const wildSoft = f => smooth(.34, .66, f);
// A patch at a spot with native share `share`: its kind is the native's where
// `pick` (0..1, a hash of the patch) falls under the share, else the rough's,
// so the band is a dither of the two; its height the two kinds' heights at
// draw `u` mixed by the share, so it rises evenly whichever kind it is. `fr`
// and `fn` are the rough's and the native's floors (floorOf); `fade` the tee
// and carry fade, which lawn ignores (bladeHeight). Null where neither grows.
export function blendedPatch(fr, fn, share, fade, u, pick) {
 const s = Math.min(1, Math.max(0, share));
 if (!fr && !fn) return null;
 const hr = fr ? bladeHeight(fr, fade, u) : 0, hn = fn ? bladeHeight(fn, fade, u) : 0;
 const floor = !fn ? fr : !fr ? fn : pick < s ? fn : fr;
 const h = !fn ? hr : !fr ? hn : hr + (hn - hr) * s;
 return {floor, h, native: floor === fn && !!fn};
}

// THE TIP, WORKED OUT AGAINST THE GROUND IT GROWS ON (the review: Parkland's
// fescue on native ground took a tip ratio worked out against the green
// rough's mean, so a gold root went about twice as red at the tip -- orange).
// A patch's geometry carries tip over root, so it is made once for each kind
// and ground base whose ratios differ; two whose ratios agree within `merge`
// in every channel share one, and so one mesh a tile. PLACED: .04.
export const TIP_MERGE = .04;
export function tipGroups(entries) {
 // entries: [{key, kind, ratio}] -> {groups: [{kind, ratio}], of: {key: index}}
 const groups = [], of = {};
 for (const e of entries) {
  let i = groups.findIndex(g => g.kind === e.kind && g.ratio.every((v, c) => Math.abs(v - e.ratio[c]) <= TIP_MERGE));
  if (i < 0) { i = groups.length; groups.push({kind: e.kind, ratio: e.ratio}); }
  of[e.key] = i;
 }
 return {groups, of};
}

// WHEN THE PAINT HAS MOVED UNDER A BUILT TILE (the review: tiles, colonies and
// far blades keep the colour they were painted with). The Graphics panel's
// cues and the colour lab's rough change in a frame; the sun turns all day.
// The paint is read again when any cue or tint moves, or the sun's bearing
// has turned `sunTurn` degrees since (the raking light reads only its bearing:
// at 3 degrees a rough slope's tone moves under 3%). PLACED.
export const REPAINT = {sunTurn: 3};
export function paintMoved(a, b) {
 if (!a || !b) return true;
 for (const k of ['relief', 'slope', 'patches', 'shade', 'r', 'g', 'b', 'nr', 'ng', 'nb']) if (Math.abs((a[k] ?? 0) - (b[k] ?? 0)) > 1e-6) return true;
 const la = Math.hypot(a.sunX, a.sunZ), lb = Math.hypot(b.sunX, b.sunZ);
 if ((la < 1e-6) !== (lb < 1e-6)) return true;
 if (la < 1e-6) return false;
 const cos = (a.sunX * b.sunX + a.sunZ * b.sunZ) / (la * lb);
 return cos < Math.cos(REPAINT.sunTurn * Math.PI / 180);
}

// A SHADER PATCH THAT CANNOT MISS SILENTLY. Every text the carpet's
// materials replace in a three.js shader goes through this: a target that is
// not there (three renamed a chunk, another patch replaced it first) throws,
// so the program fails to build where a test or the console can see it,
// instead of drawing the grass without the change.
export function patchShader(source, target, replacement, what = 'a carpet patch') {
 if (!source.includes(target)) throw new Error(`Fairway: ${what} found no "${target}" in its shader`);
 return source.replace(target, replacement);
}

// Heather keeps its cushions inside the carpet (vegetation.js, the old ring's
// heather), at the old ring's cushions a square metre: the old share of its
// candidates, over the carpet's cells a square metre. `tufts` is the
// landscape's old tile count, `nearGrass` the tier's old share (Phone's .5).
export function heathShare(floor, tier, tufts, nearGrass = 1) {
 const old = TODAY.heathShare * tufts * nearGrass / (TODAY.tile * TODAY.tile);
 return Math.min(1, old / (tileCandidates(floor, tier) / (tier.tile * tier.tile)));
}

// WHAT THE CARPET'S OWN PATCHES COST, as an upper bound: every patch the tier
// grows, each of the landscape's largest kind. Instances are patches,
// triangles theirs (sent, whether or not the distance thinning draws them),
// draws at most one mesh a ground a tile (a tip group a ground, tipGroups).
// ONLY THE PATCHES (renamed from ringBudget, the review): the heather's
// cushions and Ultra's forest floor ride on the tiles at the old ring's counts
// a square metre over a ring no larger than the old one (decorRange; tested),
// and the course-wide blades are the scatter's, not the ring's.
export function patchBudget(floor, tier) {
 const tiles = (2 * tier.range + 1) ** 2, instances = tiles * Math.round(tileCandidates(floor, tier) * Math.min(1, tier.density));
 return {tiles, instances, triangles: instances * floor.blades, draws: tiles * Object.keys(floor.kinds).length};
}
// THE LONG GRASS ON A CARPET LANDSCAPE (step 2, stage A, 30 November 2026;
// vegetation.js addLongGrass). The colonies were Blender clump models, about
// 200 triangles each, standing beside the carpet as separate green and orange
// bushes (bench/shots/overhaul/p1-c3/parkland/ball-play.jpg, local). On a
// landscape with a carpet each clump is now one patch of the carpet's own
// blades (KINDS.colony on fescue ground, colonyLawn on lawn), rooted in the
// paint under it and tipped toward the same accent as the carpet's fescue,
// less far, tilted to the ground, in the carpet's gust wind. The
// same colonies in the same places from the same draws: only what is drawn
// at each clump changed. `variants` shapes, one draw each, picked by where a
// clump stands; `spread` the colony's radius in metres (addLongGrass's own,
// unchanged); `rim` how much shorter a clump at the colony's rim stands than
// one at its middle (by the square of its distance out), so a colony thins
// into the carpet round it rather than ending at a wall. `most` the most
// clumps a colony draws (8 to 14), for the budget's bound. `kindOn` the patch
// a clump grows as, by the carpet's kind on the ground under it. PLACED:
// variants, rim.
export const COLONY = {variants: 3, spread: 4, rim: .45, most: 14, kindOn: {lawn: 'colonyLawn', fescue: 'colony'}};
// A clump's height in metres: today's (the family's height, its draw `u`, the
// tee and carry `fade`), times the rim's shortening at `r` metres from the
// colony's middle.
export const colonyHeight = (family, u, fade, r) =>
 family * (.75 + u * .5) * (.35 + .65 * fade) * (1 - COLONY.rim * Math.min(1, r / COLONY.spread) ** 2);
// The models the colonies drew until stage A, counted from src/asset-meshes.js
// on 30 November 2026 (triangles a model, and its parts: a draw each, the
// leaf and the accent): the budget's "today". Only the families the carpet
// landscapes plant; a new carpet landscape adds its own here.
export const LONG_GRASS_TODAY = {
 grasstallfescue: {triangles: [576, 300], parts: [2, 1]},
 grassfescue: {triangles: [200, 160, 322], parts: [2, 2, 2]},
 grassmarram: {triangles: [145, 170], parts: [1, 1]},
 grassbluestem: {triangles: [180, 144], parts: [2, 2]},
 // Stage B's (30 November 2026, the same count from MESH_MODELS).
 grasssedge: {triangles: [145, 115], parts: [1, 1]},
 grassalpine: {triangles: [245, 276], parts: [2, 2]},
 grassbunch: {triangles: [255, 284], parts: [2, 2]},
 grassplume: {triangles: [245, 207], parts: [2, 2]},
};
// What the colonies send, as an upper bound (every colony its most clumps;
// the tee's thinning and the ground's refusals only lower both sides alike),
// before and after. `quality` the tier (its `grass` share scales the count),
// `carpet` the landscape's (carpetOf). Draws: before, a mesh a model a part;
// after, at most a mesh a shape a ground the carpet grows on (a patch kind
// and its tip, tipGroups: two grounds whose tips agree share one).
export function colonyBudget(longGrass, quality, carpet) {
 const colonies = Math.round(longGrass.count * (quality?.grass ?? 1)), clumps = colonies * COLONY.most;
 const kinds = [...new Set(carpet.names.map(n => COLONY.kindOn[n]).filter(Boolean))], grounds = Object.keys(carpet.kinds).length;
 const fams = longGrass.families.map(([name, weight]) => ({weight, ...LONG_GRASS_TODAY[name]}));
 const total = fams.reduce((n, f) => n + f.weight, 0);
 const per = fams.reduce((n, f) => n + f.weight * f.triangles.reduce((a, b) => a + b, 0) / f.triangles.length, 0) / total;
 return {colonies, clumps,
  before: {triangles: Math.round(clumps * per), draws: fams.reduce((n, f) => n + f.parts.reduce((a, b) => a + b, 0), 0)},
  after: {triangles: clumps * Math.max(...kinds.map(k => KINDS[k].blades)), draws: (carpet.shapes ?? COLONY.variants) * grounds}};
}
// The old ring on the same terms, for the comparison: `tufts` the landscape's
// count a 24 m tile, `tall` whether every candidate is tall (the Links' rough),
// `parts` the draws a long-grass clump's model makes, `nearGrass` the tier's
// share. A candidate on short ground is a 21-triangle tuft; on tall ground
// four in ten are a long-grass clump.
export function ringToday({tufts, tall, parts}, nearGrass = 1) {
 const tiles = (2 * TODAY.range + 1) ** 2, count = Math.round(tufts * nearGrass);
 const per = tall ? TODAY.clumpShare * TODAY.clumpTriangles : TODAY.tuftTriangles;
 return {tiles, instances: tiles * count, triangles: Math.round(tiles * count * per), draws: tiles * (1 + parts)};
}
