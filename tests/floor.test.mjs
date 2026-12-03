import test from 'node:test';
import assert from 'node:assert/strict';
import {FAR_NATIVE, nativePlan, nativeHash} from '../src/floor.js';
import {NATIVE_LOOK, STAND, HEAD_DIM, standKind, rampShown, rampAt, colonyKindFor, nativeStreak, nativeUnder, underRatio} from '../src/floor.js';
import {shareGrows, laneAt, laneHeightAt, varyKind} from '../src/floor.js';
import {FAMILIES, FAMILY_TIP, HEAD_TRIANGLES, HEAD_UP, PACK, STRAW, colonyKind, kindTriangles, leadFamily, colonyFoot, familyColour, packColony, unpackColony, colonyTip, COLONY_COLOUR_GLSL, strawShare, strawKeep} from '../src/floor.js';
import {KINDS, NONE, SPACING, THIN, TODAY, COLONY, LONG_GRASS_TODAY, carpetOf, floorOf, floorTier, ringTiles, gridSide, tileCandidates, tileRandom, carpetCell, carpetBlades, bladeHeight, thinAt, thinGlsl, roughPaint, patchNoise, CLEAR, CLEAR_GLSL, heathShare, patchBudget, ringToday, tipRatio, colonyHeight, colonyBudget, DECOR, decorFade, decorRange, wildSoft, blendedPatch, tipGroups, TIP_MERGE, paintMoved, REPAINT, patchShader} from '../src/floor.js';
import {BIOMES} from '../src/biomes.js';
import {TIERS, QUALITY, PHONE} from '../src/graphics.js';
import {allows} from '../src/grounds.js';

// THE GROUND YOU STAND ON, slice 1 (floor.js): the carpet on Seaside Links
// and Classic Parkland, and the old ring of tufts everywhere else. How it
// LOOKS needs a graphics card; this holds its arithmetic. Step 2, stage B:
// eight more landscapes carpeted. The last five (30 November 2026): Prairie,
// Badlands, Desert Mountain, Desert Resort and Redwood Coast, so every
// landscape has a carpet and none keeps the old ring (NONE is named by none).
const STAGE_B = ['seaside', 'parkland', 'northwoods', 'southpines', 'pacnw', 'mountains', 'hiresort', 'flpalms', 'lowgulf', 'calcoast'];
const LAST_FIVE = ['prairie', 'badlands', 'dmountain', 'dresort', 'redwood'];
const CARPETED = [...STAGE_B, ...LAST_FIVE];
// The landscapes whose rough is not a mown lawn, and what it is.
// (Desert Mountain's rough was `scrub` for one round: a lawn since the owner's
// "desert courses do have green rough.", 30 November 2026.)
const ROUGH_NOT_LAWN = {seaside: 'fescue', badlands: 'grama'};
const ALL_TIERS = [...QUALITY, PHONE];

test('every landscape has a carpet, a kind on rough and native, and none keeps the old ring', () => {
 assert.deepEqual(Object.keys(BIOMES).sort(), [...CARPETED].sort(), 'a landscape this file does not know');
 for (const [key, b] of Object.entries(BIOMES)) {
  const c = carpetOf(b);
  assert.ok(c, `${key} has a carpet`);
  assert.ok(Object.values(b.carpet).every(v => v !== NONE), `${key}: NONE is named by no landscape since the last five`);
  // Every ground the rough's grass may grow on has a kind, or the scatter's
  // blades sink near the camera over bare paint.
  for (const s of ['rough', 'native']) assert.ok(allows(s, 'grass') && floorOf(b, s), `${key} grows something on ${s}`);
  assert.equal(floorOf(b, 'heather'), null, 'heather keeps its cushions');
  assert.equal(floorOf(b, 'fairway'), null);
  assert.equal(floorOf(b, 'rough').kind, ROUGH_NOT_LAWN[key] ?? 'lawn', `${key}: its rough`);
 }
 // A record of nothing but NONE still resolves to the old ring (no landscape's).
 assert.equal(carpetOf({carpet: {rough: NONE, native: NONE}}), null);
});

// STAGE B: a ground's entry may carry the landscape's own height for its kind;
// nothing else of the kind moves, and `colonyShapes` is not a ground.
test('a landscape\'s own height rides on its kind, and only the height', () => {
 const b = {carpet: {rough: 'lawn', native: {kind: 'fescue', height: [.25, .45]}, colonyShapes: 2}};
 const c = carpetOf(b), f = floorOf(b, 'native');
 assert.deepEqual(Object.keys(c.kinds).sort(), ['native', 'rough'], 'the shapes are not a ground');
 assert.deepEqual(f.height, [.25, .45]);
 for (const k of ['blades', 'nominal', 'radius', 'lean', 'half', 'rise', 'tip', 'tipShare']) assert.deepEqual(f[k], KINDS.fescue[k], k);
 assert.deepEqual(KINDS.fescue.height, [.45, .8], 'the kind itself untouched');
 for (const u of [0, .5, 1]) { const h = bladeHeight(f, 1, u); assert.ok(h >= .25 - 1e-12 && h <= .45 + 1e-12, `${h}`); }
 assert.equal(bladeHeight(f, 0, .5), bladeHeight(floorOf(b, 'rough'), 1, .5), 'lawn\'s height at a tee\'s edge');
 assert.equal(carpetOf({carpet: {rough: NONE, native: NONE}}), null);
 // A colony's shapes: the landscape's, else COLONY.variants; never a ground.
 assert.equal(c.shapes, 2);
 assert.equal(carpetOf({carpet: {rough: 'lawn'}}).shapes, COLONY.variants);
 const one = carpetOf({carpet: {rough: 'lawn', native: 'fescue', colonyShapes: 1}});
 assert.equal(one.shapes, 1);
 assert.deepEqual(Object.keys(one.kinds).sort(), ['native', 'rough']);
 assert.equal(colonyBudget({count: 10, families: [['grasssedge', 1, .5]]}, {grass: 1}, one).after.draws, 1, 'a mesh a shape a family');
 assert.equal(colonyBudget({count: 10, families: [['grasssedge', 1, .5], ['grassfescue', 1, .8]]}, {grass: 1}, c).after.draws, 2 * c.shapes, 'two families in two shapes');
 // Every landscape's native carpet tops out no taller than the tallest clump
 // its shortest long-grass family grows at a colony's middle: a colony stands
 // out of the carpet round it, not under it.
 for (const key of CARPETED) {
  const nat = floorOf(BIOMES[key], 'native'), lg = BIOMES[key].longGrass;
  // Redwood has no long grass (the last five): its native ground is its lawn.
  if (!lg) { assert.equal(key, 'redwood'); assert.equal(nat.kind, 'lawn'); continue; }
  assert.ok(nat.height[1] <= Math.min(...lg.families.map(([, , h]) => h)) * 1.25 + 1e-9, `${key}: native to ${nat.height[1]} m`);
  // STAGE C: the native ground grows the landscape's leading family's stand,
  // still a fescue kind to everything that asks the kind. Since the native
  // look (the build round), a lawn-rough landscape's is that family's STAND
  // kind (standKind: its head, ramp and look); Seaside, whose rough is
  // fescue, keeps the family's own carpet shape.
  const lawnRough = floorOf(BIOMES[key], 'rough').kind === 'lawn';
  assert.equal(nat.key, lawnRough ? standKind(leadFamily(lg)) : leadFamily(lg), `${key}: its native carpet is ${nat.key}, its leading family ${leadFamily(lg)}`);
  assert.equal(KINDS[nat.key].family, leadFamily(lg));
  assert.equal(nat.kind, 'fescue');
  assert.equal(nat.blades, KINDS[nat.key].blades);
  assert.ok(!('accent' in BIOMES[key].carpet), `${key}: stage B's accent override is gone`);
 }
 assert.equal(leadFamily(BIOMES.pacnw.longGrass), 'grasssedge');
 assert.equal(leadFamily(BIOMES.parkland.longGrass), 'grasstallfescue');
 assert.equal(leadFamily(null), null);
 // A family named on a ground that is not fescue, or no family at all, is the kind's own.
 assert.equal(carpetOf({carpet: {rough: {kind: 'lawn', family: 'grasssedge'}}}).kinds.rough.key, 'lawn');
 assert.equal(carpetOf({carpet: {native: {kind: 'fescue', family: 'nosuch'}}}).kinds.native.key, 'fescue');
 // Its own height, else the family's.
 assert.deepEqual(carpetOf({carpet: {native: {kind: 'fescue', family: 'grassalpine'}}}).kinds.native.height, FAMILIES.grassalpine.carpet.height);
});

test('every tier\'s ring covers its whole fade from anywhere in the camera\'s tile', () => {
 for (const q of ALL_TIERS) {
  const t = floorTier(TIERS[q]);
  assert.ok(TIERS[q].floor, `${q} names its carpet`);
  assert.ok(t.fade[0] < t.fade[1], q);
  // The nearest ground the ring leaves out, the camera at its own tile's edge.
  assert.ok(t.fade[1] <= t.range * t.tile, `${q}: fade ends at ${t.fade[1]} m, ring reaches ${t.range * t.tile} m`);
 }
});

test('tiles come nearest first, (2r+1) squared of them, each once', () => {
 for (const r of [1, 2, 3]) {
  const tiles = ringTiles(5, -3, r);
  assert.equal(tiles.length, (2 * r + 1) ** 2);
  assert.equal(new Set(tiles.map(t => t.key)).size, tiles.length);
  assert.deepEqual([tiles[0].tx, tiles[0].tz], [5, -3], 'the camera\'s own tile first');
  for (let i = 1; i < tiles.length; i++) assert.ok(tiles[i].reach >= tiles[i - 1].reach && (tiles[i].reach > tiles[i - 1].reach || tiles[i].d >= tiles[i - 1].d));
 }
});

test('a tile draws 1,600 candidates or fewer on every tier, both landscapes', () => {
 for (const key of CARPETED) for (const q of ALL_TIERS) {
  const n = tileCandidates(carpetOf(BIOMES[key]), floorTier(TIERS[q]));
  assert.ok(Number.isInteger(n) && n > 0 && n <= 1600, `${key} ${q}: ${n}`);
 }
});

// THE JITTERED GRID'S FORM OF THE PREFIX RULE: every tier draws the same
// cells in the same order with the same numbers; a lower density grows a
// subset of what a higher one grows, where it stood.
test('a lower density grows a subset of the same patches where they stood: a tier change never moves one', () => {
 const carpet = carpetOf(BIOMES.parkland);
 const cells = (q, tx, tz) => { const t = floorTier(TIERS[q]), rnd = tileRandom('FAIRWAY', tx, tz), n = tileCandidates(carpet, t); return Array.from({length: n}, (_, i) => carpetCell(rnd, tx, tz, t, i)); };
 for (const [tx, tz] of [[0, 0], [-3, 7]]) {
  const most = cells('ultra', tx, tz), place = c => [c.x, c.z, c.u, c.turn, c.roll, c.value, c.keep];
  for (const q of ALL_TIERS) {
   const s = cells(q, tx, tz), t = floorTier(TIERS[q]);
   assert.deepEqual(s.map(place), most.map(place), q);
   for (let i = 0; i < s.length; i++) assert.ok(!s[i].grow || most[i].grow, `${q}: cell ${i} grows only where every denser tier grows it`);
   const grown = s.filter(c => c.grow).length / s.length;
   assert.ok(Math.abs(grown - Math.min(1, t.density)) < .05, `${q} grows ${grown.toFixed(3)} of its cells`);
   for (const p of s) assert.ok(p.x >= tx * t.tile && p.x < (tx + 1) * t.tile && p.z >= tz * t.tile && p.z < (tz + 1) * t.tile);
  }
  // A cell a patch, each in its own cell: no two closer than nothing, no
  // cell empty, so there are no rows and no holes two cells wide.
  const t = floorTier(TIERS.medium), n = gridSide(t), size = t.tile / n;
  most.forEach((c, i) => { const cx = i % n, cz = (i - cx) / n; assert.ok(Math.floor((c.x - tx * t.tile) / size) === cx && Math.floor((c.z - tz * t.tile) / size) === cz, `cell ${i}`); });
  assert.ok(KINDS.lawn.radius > SPACING / 2, 'a lawn patch is wider than its cell');
 }
 // Its own hash: another tile, another course, another draw.
 const t = floorTier(TIERS.medium);
 assert.notDeepEqual(carpetCell(tileRandom('FAIRWAY', 0, 0), 0, 0, t, 0).u, carpetCell(tileRandom('FAIRWAY', 1, 0), 1, 0, t, 0).u);
 assert.notEqual(tileRandom('A', 0, 0)(), tileRandom('B', 0, 0)());
});

test('the near field keeps every patch, thinning to its share by the fade, never popping', () => {
 for (const q of ALL_TIERS) {
  const f0 = floorTier(TIERS[q]).fade[0];
  for (let h = 0; h < 1; h += .013) {
   assert.ok(thinAt(0, f0, h) > 1 - 1e-9, `${q}: every patch at the feet`);
   let last = 2;
   for (let d = 0; d <= f0 + 5; d += .25) { const s = thinAt(d, f0, h); assert.ok(s <= last + 1e-12 && s >= 0 && s <= 1); last = s; }
  }
  // About `far` of them drawn past the fade's start.
  let kept = 0; const N = 2000;
  for (let i = 0; i < N; i++) kept += thinAt(f0 + 1, f0, (i + .5) / N);
  assert.ok(Math.abs(kept / N - THIN.far) < .06, `${q}: ${(kept / N).toFixed(3)} drawn past ${f0} m`);
 }
 // The shader is written from the same numbers.
 for (const n of [THIN.band, 1 - THIN.far, THIN.near, 20]) assert.ok(thinGlsl(20, 'd', 'h').includes(n.toFixed(3)), `${n} in the shader`);
});

test('the paint at a spot is the tint on flat open ground with no patches, and follows the ground\'s own cues', () => {
 const c = [.2, .3, .08], flat = {x: 10, z: 20, relief: 0, nx: 0, ny: 1, nz: 0, sunX: -.6, sunZ: -.5, occ: 0}, off = {relief: 0, slope: 0, patches: 0, shade: 0};
 roughPaint(c, flat, off).forEach((v, i) => assert.ok(Math.abs(v - c[i]) < 1e-12));
 const on = {relief: 1, slope: 1, patches: .6, shade: .6};
 const lum = v => .3 * v[0] + .59 * v[1] + .11 * v[2];
 assert.ok(lum(roughPaint(c, {...flat, relief: 1}, on)) > lum(roughPaint(c, {...flat, relief: -1}, on)), 'a crown lighter than a hollow');
 assert.ok(lum(roughPaint(c, {...flat, occ: 1}, on)) < lum(roughPaint(c, flat, on)) * .5, 'darker under trees');
 const n = Math.hypot(.25, 1), toSun = roughPaint(c, {...flat, nx: -.15 / n, ny: 1 / n, nz: -.125 / n}, on), away = roughPaint(c, {...flat, nx: .15 / n, ny: 1 / n, nz: .125 / n}, on);
 assert.ok(lum(toSun) > lum(away), 'ground turned to the sun lighter');
 const steep = roughPaint(c, {...flat, nx: .3, ny: .95, nz: 0}, {...off, slope: 1});
 assert.ok(steep[2] / steep[1] < c[2] / c[1], 'a steep slope drier: less blue');
 for (const x of [0, 13.7, -250]) { const p = patchNoise(x / 30, x / 7); assert.ok(p >= 0 && p <= 1); }
});

// THE HAND COPY CANNOT DRIFT SILENTLY (floor.js roughPaint mirrors ground.js's
// rough path). Every number in floor.js PAINT is looked for in ground.js's
// shader text, in the expression it comes from. A number changed on one side
// only fails here. What it does not catch: a new term added to the rough's
// path, terms reordered, a changed formula around the same numbers, or a
// Graphics-panel default -- those still need roughPaint read beside ground.js.
test('roughPaint\'s numbers are the ground shader\'s own, in the expressions they come from', async () => {
 const {PAINT} = await import('../src/floor.js');
 const fs = await import('node:fs');
 const src = fs.readFileSync(new URL('../src/ground.js', import.meta.url), 'utf8');
 // A number as GLSL may write it: .3, 0.30, 1., 30.0, -4.1.
 const n = v => { const s = Math.abs(v).toString(), [i, d = ''] = s.split('.'); return (v < 0 ? '-' : '') + (i === '0' ? '0?' : i) + '\\.' + d + '0*'; };
 const P = PAINT, q = P.patch, v3 = a => `vec3\\(${a.map(n).join(',')}\\)`, v2 = a => `vec2\\(${a.map(n).join(',')}\\)`;
 const want = {
  'baked relief': `\\(kind==4\\.\\?\\.07:${n(P.relief)}\\)\\*cueRelief`,
  'raking light': `clamp\\(1\\.\\+relief\\*${n(P.rake.gain)},${n(P.rake.lo)},${n(P.rake.hi)}\\)`,
  'its old bearing': `oldBearing=normalize\\(${v2(P.rake.old)}\\)`,
  'its ease': `smoothstep\\(${n(P.rake.ease[0])},${n(P.rake.ease[1])},length\\(fromSun\\)\\)`,
  'slope drying': `smoothstep\\(kind==0\\.\\?${n(P.dry.from)}:\\.025,kind==0\\.\\?${n(P.dry.to)}:`,
  'how green': `max\\(lum,1e-3\\)\\*${n(P.dry.green)}`,
  'parched': `parched=${v3(P.dry.parched)}`,
  'patch scale': `kind==5\\.\\?9\\.:${n(q.scale)};`,
  'patch amp': `kind==5\\.\\?\\.11:${n(q.amp)};`,
  'patch noise': `patchNoise\\(wp/s\\+${v2(q.o1)}\\),n2=patchNoise\\(wp/s\\*${n(q.k2)}\\+${v2(q.o2)}\\),n3=patchNoise\\(wp/\\(s\\*${n(q.k3)}\\)\\+${v2(q.o3)}\\)`,
  'patch mix': `n1\\*${n(q.mix[0])}\\+n2\\*${n(q.mix[1])}`,
  'patch drying': `dryAmt=kind==0\\.\\?${n(q.dryAmt)}:`,
  'its tint': `dryTurf\\(turf,${v3(q.dryTint)},smoothstep\\(${n(q.dryRamp[0])},${n(q.dryRamp[1])},n3\\)`,
  'lusher': `turf\\*${v3(q.lush)},smoothstep\\(${n(q.lushRamp[0])},${n(q.lushRamp[1])},1\\.-n3\\)\\*dryAmt\\*${n(q.lushShare)}\\*cuePatches`,
  'shade': `1\\.-occ\\*${v3(P.shade)}`,
 };
 for (const [what, re] of Object.entries(want)) assert.match(src, new RegExp(re), `${what}: ground.js no longer says what floor.js PAINT says`);
});

test('the ring centres on the ball in play, else the camera, and slides between', async () => {
 const {focusTarget, focusStep, FOCUS} = await import('../src/floor.js');
 const cam = {x: 0, z: 0}, ball = {x: 20, z: 10}, at = t => ({x: t.x, z: t.z});
 assert.deepEqual(at(focusTarget(cam, ball, {shown: true})), {x: 20, z: 10});
 assert.deepEqual(at(focusTarget(cam, ball, {shown: false})), cam, 'no ball shown');
 assert.deepEqual(at(focusTarget(cam, ball, {shown: true, tracking: true})), cam, 'following it in flight');
 assert.deepEqual(at(focusTarget(cam, {x: 200, z: 0}, {shown: true})), cam, 'too far from the camera');
 // The review: never for free flight, the overview or the menu's camera.
 assert.deepEqual(at(focusTarget(cam, ball, {shown: true, play: false})), cam, 'a free camera keeps its own ring');
 // Hysteresis: joins inside 40 m, leaves only past FOCUS.leave.
 assert.ok(FOCUS.leave > CLEAR.lane.reach);
 const mid = {x: (CLEAR.lane.reach + FOCUS.leave) / 2, z: 0};
 assert.equal(focusTarget(cam, mid, {shown: true, onBall: false}).onBall, false, 'not joined between the lines');
 assert.equal(focusTarget(cam, mid, {shown: true, onBall: true}).onBall, true, 'not left between the lines');
 assert.equal(focusTarget(cam, {x: FOCUS.leave + 1, z: 0}, {shown: true, onBall: true}).onBall, false, 'left past the far line');
 // A camera wandering about the 40 m line does not swap the ring frame by frame.
 let on = false, swaps = 0;
 for (let i = 0; i < 200; i++) { const t = focusTarget(cam, {x: CLEAR.lane.reach + Math.sin(i * .7) * 3, z: 0}, {shown: true, onBall: on}); if (t.onBall !== on) swaps++; on = t.onBall; }
 assert.ok(swaps <= 1, `${swaps} swaps`);
 let f = {x: 0, z: 0};
 for (let i = 0; i < 60; i++) { const next = focusStep(f, ball); assert.ok(Math.hypot(next.x - ball.x, next.z - ball.z) <= Math.hypot(f.x - ball.x, f.z - ball.z) + 1e-9); f = next; }
 assert.ok(Math.hypot(f.x - 20, f.z - 10) < .1, 'arrives');
 assert.deepEqual(focusStep({x: 0, z: 0}, {x: FOCUS.snap + 5, z: 0}), {x: FOCUS.snap + 5, z: 0}, 'a new hole jumps');
});

test('a patch is seeded, its kind\'s blades, no taller than one, rooted on the ground', () => {
 for (const kind of Object.keys(KINDS)) {
  const a = carpetBlades(kind, 'FAIRWAY:carpet'), b = carpetBlades(kind, 'FAIRWAY:carpet'), c = carpetBlades(kind, 'OTHER:carpet'), B = KINDS[kind].blades;
  assert.deepEqual(a, b, 'the same seed, the same patch');
  assert.notDeepEqual(a.position, c.position);
  assert.equal(a.position.length, kindTriangles(KINDS[kind]) * 9, 'one triangle a blade, and its heads\'');
  assert.equal(a.shade.length, kindTriangles(KINDS[kind]) * 3);
  assert.equal(kindTriangles(KINDS[kind]) >= B, true);
  // Every root inside the footprint.
  for (let v = 0; v < a.shade.length; v++) if (a.shade[v] === 0) assert.ok(Math.hypot(a.position[v * 3], a.position[v * 3 + 2]) <= KINDS[kind].radius * 1.15 + KINDS[kind].half * 1.2 + 1e-9);
  for (let v = 0; v < a.shade.length; v++) {
   const y = a.position[v * 3 + 1];
   assert.ok(y >= 0 && y <= 1, `${kind} vertex ${v} at ${y}`);
   // Root at the paint's colour, tip at the tip's.
   assert.equal(a.shade[v], y > 0 ? 1 : 0);
  }
 }
 // Heights: lawn short everywhere; fescue as lawn at a tee's edge, its own clear of it.
 const lawn = floorOf(BIOMES.parkland, 'rough'), fescue = floorOf(BIOMES.seaside, 'rough');
 for (const u of [0, .5, 1]) {
  assert.equal(bladeHeight(lawn, 0, u), bladeHeight(lawn, 1, u));
  assert.equal(bladeHeight(fescue, 0, u), bladeHeight(lawn, 1, u));
  assert.ok(bladeHeight(fescue, 1, u) >= KINDS.fescue.height[0] && bladeHeight(fescue, 1, u) <= KINDS.fescue.height[1]);
  assert.ok(bladeHeight(fescue, .5, u) <= bladeHeight(fescue, 1, u));
 }
});

// NOTHING IS CLEARED, BARED OR SHRUNK WHOLE, ANYWHERE (p8, the owner, 30
// November 2026: "i still, see the cleared grass around the ball and aim line.
// Dont lose that fix."). No whole-shrink numbers for the ball or the aim, no
// such function, nothing in the shader; past the ball (the aim's side) and off
// the eye's line nothing is even lowered; only heights lower, between the eye
// and the ball, inside the sight-line cap.
test('no grass is cleared for the ball, the aim or the camera: only heights lower, between the eye and the ball', async () => {
 const F = await import('../src/floor.js');
 assert.deepEqual(Object.keys(CLEAR), ['lane'], 'a clearing came back into CLEAR');
 assert.equal(F.clearAt, undefined); assert.equal(F.carpetClearAt, undefined);
 assert.ok(!/aim|floorClearAt/i.test(CLEAR_GLSL), 'the shader clears again');
 const eye = 9, ball = {x: 0, y: 0, z: 0, lane: 1}, cam = {x: -23, y: eye, z: 0};
 // Round the ball and all along the aim's side, every patch at full height.
 for (let a = 0; a < 6.28; a += .2) for (let r = .05; r < 30; r += .37) {
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (x >= CLEAR.lane.past + .01 || Math.abs(z) >= CLEAR.lane.to + .01) assert.equal(laneHeightAt(x, z, 1, cam, ball), 1, `lowered at ${x.toFixed(2)}, ${z.toFixed(2)}`);
 }
 // On the aim's side of the ball, along any heading, nothing at all.
 for (let d = CLEAR.lane.past + .01; d < 40; d += .5) assert.equal(laneHeightAt(d, 0, 1, cam, ball), 1, `lowered ${d} m past the ball`);
 // The shader is written from the same numbers.
 for (const n of [CLEAR.lane.from, CLEAR.lane.to, CLEAR.lane.past]) assert.ok(CLEAR_GLSL.includes(n.toFixed(3)), `${n} in the shader`);
});

// Today's side: tufts at 1,600 a 24 m tile; on the Links' tall rough four in
// ten a long-grass clump of about 204 triangles (RESEARCH.md: 15.7 M over
// 77,000) and two model parts; Parkland's native ground grows the same
// clumps, so a tile there draws its parts too. One part is the fewest a model
// can have, so `parts: 1` is the comparison least kind to the carpet.
// Stage B's eight: 1,600 tufts a tile, short rough (`tallGrass` false), the
// long-grass clump's parts on native ground -- as Parkland.
test('the carpet comes in under the old ring on every tier, every stage B landscape', () => {
 const today = {seaside: {tufts: 1600, tall: true, parts: 1}};
 for (const key of STAGE_B) for (const q of ALL_TIERS) {
  const was = today[key] ?? {tufts: 1600, tall: false, parts: 1};
  assert.equal(BIOMES[key].scatter.tallGrass, was.tall, `${key}: tall grass as counted`);
  const carpet = carpetOf(BIOMES[key]), t = floorTier(TIERS[q]), now = patchBudget(carpet, t), old = ringToday(was, TIERS[q].nearGrass ?? 1);
  assert.ok(now.triangles < old.triangles, `${key} ${q}: ${now.triangles} triangles against ${old.triangles}`);
  // Southern Pines' wiregrass (the last five) is a third mesh on a tile that
  // holds waste: one draw a tile over the old ring's bound, said here rather
  // than hidden (counted at its waste, 38 draws against 0.9.24's 24; RESEARCH).
  const extra = key === 'southpines' ? now.tiles : 0;
  assert.ok(now.draws <= old.draws + extra, `${key} ${q}: ${now.draws} draws against ${old.draws}`);
  assert.equal(BIOMES[key].scatter.tufts, 1600);
 }
 // Medium on Parkland: well under the tufts' 840 thousand.
 const m = patchBudget(carpetOf(BIOMES.parkland), floorTier(TIERS.medium));
 assert.ok(m.triangles < .6 * 840000, `${m.triangles}`);
 assert.equal(ringToday({tufts: 1600, tall: false, parts: 1}).triangles, 840000);
});

// THE LAST FIVE (30 November 2026): a ring wholly of each one's rough, against
// 0.9.24's ring at the landscape's OWN tufts a tile (the deserts' 150, a tenth
// of the others'; Redwood's none) plus the course-wide blades the carpet frees
// there (a lawn, or a kind with a share of its own, draws none: three
// triangles each, `scatter.grass x quality.grass` at most). Over it, pinned
// with their numbers so they cannot grow unnoticed: Desert Resort's full lawn
// on every tier and Redwood's on Low and Medium (the coordinator's A, waiting
// on the owner's frame measurement); biomes.js THINNER's version of each comes
// in under on every tier. The real builds' counts, three spots a landscape,
// are RESEARCH.md's *The carpet on the last five*.
test('the last five against 0.9.24\'s own ring and the blades they free, every tier, the full lawns pinned', async () => {
 const {THINNER} = await import('../src/biomes.js');
 const FULL = {phone: 81648, low: 340200, medium: 453600, high: 453600, ultra: 453600};
 const OVER = {dresort: FULL, dmountain: FULL, redwood: {low: 340200, medium: 453600}};
 const old = (key, q) => { const b = BIOMES[key], r = floorOf(b, 'rough'), frees = r.kind === 'lawn' || r.share != null;
  return ringToday({tufts: b.scatter.tufts, tall: false, parts: 1}, TIERS[q].nearGrass ?? 1).triangles + (frees ? Math.round(b.scatter.grass * TIERS[q].grass) * 3 : 0); };
 for (const key of LAST_FIVE) for (const q of ALL_TIERS) {
  const now = patchBudget(carpetOf(BIOMES[key]), floorTier(TIERS[q]), 'rough'), was = old(key, q), pin = OVER[key]?.[q];
  if (pin) assert.equal(now.triangles, pin, `${key} ${q}: the full lawn's ${now.triangles} triangles moved from the pinned ${pin}`);
  else assert.ok(now.triangles < was, `${key} ${q}: ${now.triangles} triangles against 0.9.24's ${was}`);
  if (THINNER[key]) {
   const thin = carpetOf({carpet: {...BIOMES[key].carpet, rough: {kind: 'lawn', share: THINNER[key].share}}}), t = patchBudget(thin, floorTier(TIERS[q]), 'rough');
   assert.ok(t.triangles < was, `${key} ${q}: the thinner fallback's ${t.triangles} against ${was}`);
  }
 }
 // The switches are off: the full lawns are drawn (A) until the owner measures.
 assert.equal(THINNER.dresort.on, false); assert.equal(THINNER.redwood.on, false); assert.equal(THINNER.dmountain.on, false);
 assert.equal(floorOf(BIOMES.dresort, 'rough').share, undefined);
});

// THE LAST FIVE'S NEW PIECES: the desert's scrub kind, a record's share and
// vary, and the paint on hardpan and waste read from the ground shader's text.
test('the scrub is seven fine blades of the bunch grass\'s look, sparse by its record, one mesh on rough and hardpan', () => {
 const k = KINDS.scrub;
 assert.equal(kindTriangles(k), 7); assert.equal(k.head, undefined);
 assert.ok(k.half <= .022 && k.height[1] <= .45, 'fine and knee high at most');
 assert.ok(k.tipColour.every(v => v >= 0 && v <= 1));
 assert.equal(k.tip, 'colour'); assert.equal(k.oneMesh, true);
 // Its tip the fixed grey-green the whole way from the paint (round 3).
 tipRatio(k, [.4, .3, .2]).forEach((r, i) => assert.ok(Math.abs(r * [.4, .3, .2][i] - k.tipColour[i]) < 1e-12));
 const dm = BIOMES.dmountain;
 // Only on the hardpan since the owner's green rough (the rough is a lawn).
 assert.equal(floorOf(dm, 'hardpan').share, .06); assert.equal(floorOf(dm, 'hardpan').key, 'scrub');
 assert.equal(floorOf(dm, 'rough').key, 'lawn');
 // A record's `vary` is the family's carpet shape with the stands' variance and nothing else.
 const g = floorOf(BIOMES.badlands, 'rough');
 // Badlands' rough (round 2): grama's shape with the lawn's levers at the stop drawn.
 assert.equal(g.key, 'grama'); assert.deepEqual(g.height, [.15, .3]); assert.equal(g.tip, 'own');
 for (const f of ['blades', 'lean', 'splay', 'droop', 'radius']) assert.deepEqual(g[f], FAMILIES.grassgrama.carpet[f] ?? FAMILIES.grassgrama[f], f);
 for (const f of ['rootDark', 'spread', 'mottle', 'warm']) assert.deepEqual(g[f], KINDS.lawn[f], f);
 assert.equal(kindTriangles(g), 14, 'no more than the lawn');
 // A family entry's `vary`: the family's carpet shape with the stands' variance and nothing else.
 const v = KINDS[varyKind('grassgrama')];
 for (const f of ['blades', 'half', 'lean', 'splay', 'droop', 'mix', 'radius']) assert.deepEqual(v[f], KINDS.grassgrama[f], f);
 assert.ok(v.spread > 0 && v.mottle > 0 && !v.ramp && !v.head && v.tipShare > KINDS.grassgrama.tipShare);
 const sp = floorOf(BIOMES.southpines, 'waste');
 assert.equal(sp.key, 'grassbunch:vary'); assert.equal(sp.share, .25); assert.deepEqual(sp.height, [.3, .5]);
 assert.equal(allows('waste', 'grass'), false, 'the waste still grows nothing for the generator');
 // Seaside's plain family kind is untouched.
 assert.equal(KINDS.grassfescue.spread, undefined);
});
test('the paint on hardpan and waste is the ground shader\'s own pattern', async () => {
 const {GROUND_TONE, groundTone} = await import('../src/floor.js');
 const src = (await import('node:fs')).readFileSync(new URL('../src/ground.js', import.meta.url), 'utf8');
 const h = GROUND_TONE.hardpan, s = GROUND_TONE.waste, n = v => String(v).replace(/^0/, '');
 assert.ok(src.includes(`gt_hardpan*(${n(h.base)}+${n(h.amp)}*patchNoise(q/${h.scale}.))`), 'the hardpan\'s tone');
 assert.ok(src.includes(`sin((q.x*${n(s.kx)}+q.y*${n(s.kz)})*${s.freq}+patchNoise(q/${s.scale}.)*${s.warp}.);return gt_waste*(${n(s.base)}+${n(s.amp)}*r)`), 'the waste\'s ripple');
 for (const [x, z] of [[0, 0], [13.2, -7.7], [-140, 52]]) {
  const t = groundTone('hardpan', x, z), r = groundTone('waste', x, z);
  assert.ok(t >= h.base && t <= h.base + h.amp); assert.ok(r >= s.base - s.amp && r <= s.base + s.amp);
  assert.equal(groundTone('rough', x, z), 1);
 }
});

// THE REVIEW'S FINDING A: the cushions, the ferns and the far heath's domes
// fade on one range from the ring's centre, reaching as far as 0.9.24's 48 m
// or the carpet's own edge, whichever is further, and the ring carrying them
// reaches it -- over no more ground than the old ring of 24 m tiles covered,
// so no more cushions or ferns are built than were.
test('the heath and the forest floor fade where 0.9.24\'s did, on a ring that reaches them and no bigger than the old one', () => {
 assert.deepEqual(DECOR.fade, [28, 48], '0.9.24\'s cushions and ferns, and the far heath\'s grow-in');
 const oldSide = (2 * TODAY.range + 1) * TODAY.tile;
 for (const q of ALL_TIERS) {
  const t = floorTier(TIERS[q]), [d0, d1] = decorFade(t);
  assert.ok(d1 >= 48 && d1 >= t.fade[1], `${q}: the heath ends at ${d1} m`);
  assert.ok(d0 >= t.fade[0] && d0 < d1, `${q}: starts at ${d0} m`);
  // From anywhere in the centre's tile the ring holds the whole fade.
  assert.ok(decorRange(t) * t.tile >= d1, `${q}: ring reaches ${decorRange(t) * t.tile} m of ${d1}`);
  assert.ok(decorRange(t) >= t.range, `${q}: the carpet's own tiles inside it`);
  const side = (2 * decorRange(t) + 1) * t.tile;
  assert.ok(side <= oldSide, `${q}: ${side} m a side against the old ring's ${oldSide}`);
  // Cushions: the old ring's count a square metre, over no more ground.
  const carpet = carpetOf(BIOMES.seaside), ng = TIERS[q].nearGrass ?? 1;
  const before = TODAY.heathShare * 1600 * ng * (2 * TODAY.range + 1) ** 2;
  const after = heathShare(carpet, t, 1600, ng) * tileCandidates(carpet, t) * (2 * decorRange(t) + 1) ** 2;
  assert.ok(after <= before + 1e-6, `${q}: ${after.toFixed(0)} cushion candidates in the ring against ${before}`);
 }
});

// THE REVIEW'S FINDING D: across the band where the ground's paint blends
// rough into native (ground.js wildSoft, .34-.66 of the field), the patches
// rise out of the lawn rather than standing at the lie's .5 as a wall.
test('across the rough\'s edge with native ground the grass rises with the paint, not at a line', () => {
 assert.equal(wildSoft(.34), 0); assert.equal(wildSoft(.66), 1); assert.ok(Math.abs(wildSoft(.5) - .5) < 1e-12);
 const fr = floorOf(BIOMES.parkland, 'rough'), fn = floorOf(BIOMES.parkland, 'native');
 // Every share from rough to native: the mean height over many patches rises
 // smoothly, with no step bigger than the share's own step allows.
 let last = null;
 for (let s = 0; s <= 1.0001; s += .02) {
  let h = 0, natives = 0; const N = 400;
  for (let i = 0; i < N; i++) { const p = blendedPatch(fr, fn, s, 1, (i * .618) % 1, (i + .5) / N); h += p.h / N; natives += p.native ? 1 / N : 0; }
  assert.ok(Math.abs(natives - Math.min(1, s)) < .01, `share ${s.toFixed(2)}: ${natives} native patches`);
  if (last !== null) assert.ok(h >= last - 1e-9 && h - last < .02, `share ${s.toFixed(2)}: ${h.toFixed(3)} after ${last.toFixed(3)}`);
  last = h;
 }
 // At either end, the ground's own kind at its own height.
 const u = .3, rough = blendedPatch(fr, fn, 0, 1, u, .5), native = blendedPatch(fr, fn, 1, 1, u, .5);
 assert.equal(rough.floor.kind, 'lawn'); assert.equal(rough.h, bladeHeight(fr, 1, u));
 assert.equal(native.floor.kind, 'fescue'); assert.equal(native.h, bladeHeight(fn, 1, u));
 // A tee's mown edge still holds the native grass down to the lawn's height.
 assert.equal(blendedPatch(fr, fn, 1, 0, u, .5).h, bladeHeight(fr, 1, u));
 assert.equal(blendedPatch(null, null, .5, 1, u, .5), null);
});

// THE REVIEW'S FINDING E: a tip worked out against the ground it grows on.
test('a tip is worked out against its own ground, and two grounds share a mesh only where their tips agree', () => {
 const green = [.11, .25, .06], gold = [.43, .35, .1], accent = [.35, .2, .05];
 const onGold = tipRatio(KINDS.fescue, gold, accent);
 // Halfway from the gold root toward the accent: no channel past the accent.
 gold.forEach((g, i) => { const tip = g * onGold[i]; assert.ok(Math.abs(tip - (g + (accent[i] - g) * KINDS.fescue.tipShare)) < 1e-12); });
 // The green rough's ratio on the gold root went about twice as red.
 assert.ok(tipRatio(KINDS.fescue, green, accent)[0] > 1.5 && onGold[0] < 1, 'the old orange tip');
 const {groups, of} = tipGroups([{key: 'rough', kind: 'fescue', ratio: tipRatio(KINDS.fescue, green, accent)}, {key: 'native', kind: 'fescue', ratio: onGold}]);
 assert.equal(groups.length, 2); assert.notEqual(of.rough, of.native);
 const same = tipGroups([{key: 'rough', kind: 'fescue', ratio: [1, 1, 1]}, {key: 'native', kind: 'fescue', ratio: [1 + TIP_MERGE / 2, 1, 1]}]);
 assert.equal(same.groups.length, 1, 'agreeing tips share one mesh');
 assert.equal(tipGroups([{key: 'rough', kind: 'lawn', ratio: [1, 1, 1]}, {key: 'native', kind: 'fescue', ratio: [1, 1, 1]}]).groups.length, 2, 'never across kinds');
});

// THE REVIEW'S FINDING C: when the paint has moved enough to paint again.
test('the paint is read again when a cue or the rough moves, or the sun turns past its step', () => {
 const a = {relief: 1, slope: 1, patches: .6, shade: .6, r: .1, g: .2, b: .05, nr: .4, ng: .3, nb: .1, sunX: -.6, sunZ: -.5};
 assert.equal(paintMoved(a, {...a}), false);
 assert.equal(paintMoved(null, a), true);
 for (const k of ['relief', 'slope', 'patches', 'shade', 'r', 'g', 'b']) assert.equal(paintMoved(a, {...a, [k]: a[k] + .01}), true, k);
 const turn = deg => { const t = Math.atan2(a.sunZ, a.sunX) + deg * Math.PI / 180, l = Math.hypot(a.sunX, a.sunZ); return {...a, sunX: Math.cos(t) * l, sunZ: Math.sin(t) * l}; };
 assert.equal(paintMoved(a, turn(REPAINT.sunTurn * .5)), false, 'a small turn of the sun');
 assert.equal(paintMoved(a, turn(REPAINT.sunTurn * 1.5)), true, 'past the step');
 assert.equal(paintMoved(a, {...a, sunX: .6 * .5, sunZ: .5 * .5}), true, 'the other side of the sky');
});

// The colonies' "before" is the models' own count, read from the shipped
// meshes (src/asset-meshes.js through mesh-assets.js), not a number this file
// agrees with itself about.
test('the long grass\'s old models are counted from the meshes themselves', async () => {
 const {familyModels, modelParts} = await import('../src/mesh-assets.js');
 for (const [family, rec] of Object.entries(LONG_GRASS_TODAY)) {
  const models = familyModels(family);
  assert.equal(models.length, rec.triangles.length, `${family}: ${models.length} models`);
  models.forEach((name, i) => {
   const parts = modelParts(name), tris = parts.reduce((s, p) => s + (p.geometry.index ? p.geometry.index.count : p.geometry.attributes.position.count) / 3, 0);
   assert.equal(tris, rec.triangles[i], `${name}: ${tris} triangles`);
   assert.equal(parts.length, rec.parts[i], `${name}: ${parts.length} parts`);
  });
 }
});

test('a shader patch that finds nothing to replace says so', () => {
 assert.equal(patchShader('a b c', 'b', 'x'), 'a x c');
 assert.throws(() => patchShader('a b c', 'q', 'x', 'the test'), /the test found no "q"/);
});

// STEP 2, STAGE A: the long grass's colonies on a carpet landscape are the
// carpet's own blades grown long (floor.js COLONY; vegetation.js addLongGrass).
// STAGE C (30 November 2026): a colony's clump is its own family's colony
// shape (floor.js FAMILIES, colonyKind), its heads included; stage A's one
// straw patch for every family (KINDS.colony, colonyLawn) is gone.
test('a colony\'s patch is its family\'s: 12 to 40 triangles, shorter toward its rim, its heads on stems at the top', () => {
 const NINE = ['grassfescue', 'grassbluestem', 'grassmarram', 'grassbunch', 'grassalpine', 'grassplume', 'grasssedge', 'grasswheat', 'grassgrama'];
 for (const f of [...NINE, 'grasstallfescue']) assert.ok(FAMILIES[f] && KINDS[f] && KINDS[colonyKind(f)], `${f} has a look`);
 // Every family a carpeted landscape plants has a colony shape.
 for (const key of CARPETED) for (const [f] of BIOMES[key].longGrass?.families ?? []) assert.ok(KINDS[colonyKind(f)], `${key}: ${f}`);
 assert.equal(KINDS.colony, undefined); assert.equal(KINDS.colonyLawn, undefined);
 for (const f of Object.keys(FAMILIES)) {
  const k = KINDS[colonyKind(f)], tris = kindTriangles(k);
  assert.ok(tris >= 12 && tris <= 40, `${f}: ${tris} triangles`);
  assert.ok(k.mix[0] >= 0 && k.mix[0] <= k.mix[1] && k.mix[1] <= 1, `${f}: its leaf-to-accent run`);
  for (const b of Object.values(BIOMES)) assert.ok(!Object.values(b.carpet || {}).includes(colonyKind(f)), `no ground grows ${f}'s colony`);
  // Taller at the middle than at the rim, over many seeds: no wall at its edge.
  let inner = 0, ni = 0, outer = 0, no = 0, heads = 0;
  for (let s = 0; s < 40; s++) {
   const {position, root, shade, mix, head} = carpetBlades(colonyKind(f), 'S' + s), stems = k.head?.stems ?? 0;
   for (let i = stems; i < k.blades; i++) {
    // The leaves only (the middle's stems stand to their heads).
    const base = bladeVertex(k, i), r = Math.hypot(root[base * 3], root[base * 3 + 2]), y = position[(base + 2) * 3 + 1];
    if (r < .55 * k.radius) { inner += y; ni++; } else if (r > .8 * k.radius) { outer += y; no++; }
   }
   // Every blade vertex's root is its blade's base; a head's is its stem's.
   for (let v = 0; v < shade.length; v++) {
    if (head[v]) { heads++; assert.equal(shade[v], 1, 'a head is its colour throughout'); continue; }
    const b = Math.floor(v / 3) * 9; assert.ok(Math.abs(root[v * 3] - (position[b] + position[b + 3]) / 2) < 1e-12);
    // A leaf within its family's run, a stem (a seed stalk) half way on from its most to the accent.
    const isStem = v < bladeVertex(k, k.head?.stems ?? 0), want = isStem ? [(k.mix[1] + 1) / 2, (k.mix[1] + 1) / 2] : k.mix;
    assert.ok(mix[v] >= want[0] - 1e-12 && mix[v] <= want[1] + 1e-12, `${f}: vertex ${v} at ${mix[v]}`);
   }
  }
  if (k.taper) assert.ok(inner / ni > outer / no, `${f}: middle ${(inner / ni).toFixed(2)} against rim ${(outer / no).toFixed(2)}`);
  assert.equal(heads, 40 * 3 * (k.head ? k.head.stems * HEAD_TRIANGLES[k.head.shape] : 0), `${f}: its heads`);
 }
 // Sedge has none; bluestem's turkey foot is three fingers.
 assert.equal(FAMILIES.grasssedge.head, null);
 assert.equal(kindTriangles(KINDS[colonyKind('grassbluestem')]), KINDS[colonyKind('grassbluestem')].blades + 4 * 3);
 // A head stands above its stem and the leaves, within the patch's height; a
 // stem is the tallest thing under it.
 for (const f of ['grassbluestem', 'grassplume', 'grassmarram', 'grassalpine']) {
  const k = KINDS[colonyKind(f)], {position, head} = carpetBlades(colonyKind(f), 'H');
  const ys = (pick) => position.filter((_, i) => i % 3 === 1 && pick(Math.floor(i / 3)));
  const top = Math.max(...ys(v => head[v])), leaf = Math.max(...ys(v => !head[v] && Math.floor(v / 3) >= k.head.stems));
  assert.ok(top <= 1 + 1e-9 && top > leaf, `${f}: heads to ${top.toFixed(2)}, leaves to ${leaf.toFixed(2)}`);
  assert.ok(HEAD_UP[k.head.shape] >= 0);
 }
 // The kinds without a family are as they were: a lawn patch's tallest blade
 // still a whole unit high, its tips the root's own.
 assert.ok(Math.max(...carpetBlades('lawn', 'FAIRWAY:carpet').position.filter((_, i) => i % 3 === 1)) > .9);
 const mean = [.1, .2, .05], accent = [.6, .45, .2];
 assert.deepEqual(tipRatio(KINDS.lawn, mean, accent), KINDS.lawn.tipRatio);
});
// Blade i's first vertex in a family's patch: stems carry their heads' vertices after them.
function bladeVertex(k, i) {
 const stems = k.head?.stems ?? 0, per = k.head ? HEAD_TRIANGLES[k.head.shape] * 3 : 0;
 return i < stems ? i * (3 + per) : stems * (3 + per) + (i - stems) * 3;
}

// A family's stand splays, droops and is coloured its own way; the carpet
// kinds without them are untouched.
test('a family\'s blades splay out, droop and run from leaf to accent, taller ones further', () => {
 // A fountain leans out from its middle; an even stand any way.
 const outward = f => { let s = 0, n = 0; for (let k = 0; k < 20; k++) { const {position} = carpetBlades(f, 'O' + k), K = KINDS[f]; for (let i = 0; i < K.blades; i++) { const b = i * 9, rx = (position[b] + position[b + 3]) / 2, rz = (position[b + 2] + position[b + 5]) / 2, dx = position[b + 6] - rx, dz = position[b + 8] - rz, r = Math.hypot(rx, rz), d = Math.hypot(dx, dz); if (r > 1e-3 && d > 1e-3) { s += (rx * dx + rz * dz) / (r * d); n++; } } } return s / n; };
 assert.ok(outward('grasssedge') > .5, `sedge leans out ${outward('grasssedge').toFixed(2)}`);
 assert.ok(Math.abs(outward('fescue')) < .2, `fescue any way ${outward('fescue').toFixed(2)}`);
 // A drooping blade's tip lies lower than its blade's height would stand.
 const sedge = carpetBlades('grasssedge', 'D'), stiff = carpetBlades('grasswheat', 'D');
 const meanTip = p => { let s = 0, n = 0; for (let i = 7; i < p.position.length; i += 9) { s += p.position[i]; n++; } return s / n; };
 assert.ok(meanTip(sedge) < meanTip(stiff), 'sedge arches over, wheat stands');
 // Taller blades go further toward the accent.
 let hi = 0, nh = 0, lo = 0, nl = 0;
 for (let s = 0; s < 30; s++) { const p = carpetBlades('grassfescue', 'M' + s); for (let i = 0; i < KINDS.grassfescue.blades; i++) { const y = p.position[i * 9 + 7], t = p.mix[i * 3]; if (y > .75) { hi += t; nh++; } else if (y < .55) { lo += t; nl++; } } }
 assert.ok(hi / nh > lo / nl, `tall ${(hi / nh).toFixed(2)} against short ${(lo / nl).toFixed(2)}`);
 // The family's tip: its leaf at 0, its accent at 1, half way from the paint.
 const look = {leaf: [.1, .3, .05], accent: [.6, .4, .1]}, m = [.4, .35, .1];
 assert.deepEqual(familyColour(look, 0), look.leaf); assert.deepEqual(familyColour(look, 1), look.accent);
 const r = tipRatio(KINDS.grasssedge, m, look, 1);
 m.forEach((v, i) => assert.ok(Math.abs(v * r[i] - (v + (look.accent[i] - v) * FAMILY_TIP)) < 1e-12));
 const mid = tipRatio(KINDS.grasssedge, m, look), t = (KINDS.grasssedge.mix[0] + KINDS.grasssedge.mix[1]) / 2;
 assert.deepEqual(mid, tipRatio(KINDS.grasssedge, m, look, t), 'the middle of its run when no blade is named');
 // A family's stand carries no heads (the carpet ends at its fade; the far
 // blades past it have none).
 for (const f of Object.keys(FAMILIES)) { assert.equal(KINDS[f].head, undefined); assert.equal(kindTriangles(KINDS[f]), KINDS[f].blades); assert.ok(KINDS[f].blades <= KINDS.lawn.blades, `${f}: no more blades than the lawn the budget counts`); }
});

// THE SHORT FAMILIES: a clump keeps a footprint it can be seen by.
test('a short clump is no narrower than a clump COLONY.seen tall, and none wider than 1.3 of its shape', () => {
 const alpine = KINDS[colonyKind('grassalpine')], bluestem = KINDS[colonyKind('grassbluestem')];
 assert.equal(colonyFoot(alpine, .1), COLONY.seen / alpine.nominal);
 assert.equal(colonyFoot(alpine, .2), colonyFoot(alpine, .1), 'no smaller below the floor');
 assert.ok(colonyFoot(alpine, .1) * alpine.radius * 2 >= .3, 'Mountain\'s alpine clump at least 0.3 m of roots across');
 assert.equal(colonyFoot(bluestem, 1.2), 1);
 assert.equal(colonyFoot(bluestem, 5), 1.3);
 let last = 0; for (let h = 0; h < 3; h += .05) { const q = colonyFoot(bluestem, h); assert.ok(q >= last - 1e-12); last = q; }
});

// A colony's colours ride in its instance colour (instance-cull.js keeps
// only the matrix and the colour in step).
test('a colony\'s heads, root share and variation ride in its colour and come back out, and the shader reads the same numbers', () => {
 for (const [paint, bloom, share, vary] of [[[.1, .2, .05], 0, 0, 0], [[1.9, 1.5, .02], 3, 1, 1], [[.43, .35, .1], 2, .37, .6], [[0, 0, 0], 1, .5, .5]]) {
  const packed = packColony(paint, bloom, share, vary), u = unpackColony(packed);
  u.paint.forEach((v, i) => assert.ok(Math.abs(v - paint[i]) < 1e-9, `paint ${i}`));
  assert.equal(u.bloom, bloom);
  assert.ok(Math.abs(u.share - share) <= .5 / PACK.share + 1e-12);
  assert.ok(Math.abs(u.vary - vary) <= .5 / PACK.vary + 1e-12);
  // Float32, as the instance buffer holds it.
  const f32 = Array.from(Float32Array.from(packed)), v32 = unpackColony(f32);
  assert.equal(v32.bloom, bloom); v32.paint.forEach((v, i) => assert.ok(Math.abs(v - paint[i]) < 1e-4));
 }
 assert.equal(unpackColony(packColony([.1, .1, .1], 9, 2, -1)).bloom, PACK.bloom, 'held to the bloom colours there are');
 // The tip: the family's colour, done to as the paint did to the ground's
 // base; a clump in shade is shaded at the tip too.
 const target = [.5, .4, .1], base = [.2, .3, .1];
 assert.deepEqual(colonyTip(target, base, base, .5), target);
 colonyTip(target, base.map(v => v * .5), base, .5).forEach((v, i) => assert.ok(Math.abs(v - target[i] * .5) < 1e-12));
 assert.ok(colonyTip(target, base, base, 1)[0] > target[0] && colonyTip(target, base, base, 0)[0] < target[0]);
 for (const n of [PACK.step, PACK.share, PACK.vary, PACK.bloom]) assert.ok(COLONY_COLOUR_GLSL.includes(n.toFixed(1)), `${n} in the shader`);
 assert.ok(COLONY_COLOUR_GLSL.includes((2 * PACK.tint).toFixed(3)) && COLONY_COLOUR_GLSL.includes((1 / PACK.step).toFixed(3)));
 assert.ok(COLONY_COLOUR_GLSL.includes('#include <color_vertex>'), 'anything else keeps three\'s own');
});

// NATIVE GROUND PAST THE CARPET: the lawn's freed blade count, spread evenly.
test('the native stand past the carpet spends the count evenly, covers its ground and never more than the cap', () => {
 assert.equal(nativePlan(0, 100), null); assert.equal(nativePlan(100, 0), null);
 for (const [budget, area] of [[220000, 466673], [220000, 179774], [220000, 20865], [38500, 466673]]) {
  const p = nativePlan(budget, area);
  assert.ok(p.density <= FAR_NATIVE.cap + 1e-12 && p.density * area <= budget + 1e-6, `${budget} over ${area}`);
  assert.ok(Math.abs(p.spacing - 1 / Math.sqrt(p.density)) < 1e-12);
  assert.ok(p.scale >= 1 && p.scale <= FAR_NATIVE.widest);
  // Covered where the scale allows it: footprints' area over the ground's.
  const cover = p.density * (p.scale * FAR_NATIVE.patch) ** 2;
  assert.ok(cover >= FAR_NATIVE.cover - 1e-9 || p.scale === FAR_NATIVE.widest, `cover ${cover.toFixed(2)}`);
 }
 // The hash: the same every time, spread over [0, 1), different by salt.
 let sum = 0; const seen = new Set();
 for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) { const h = nativeHash(i, j, 7); assert.ok(h >= 0 && h < 1); sum += h; seen.add(Math.floor(h * 10)); }
 assert.ok(Math.abs(sum / 1e4 - .5) < .02 && seen.size === 10);
 assert.equal(nativeHash(3, 4, 5), nativeHash(3, 4, 5)); assert.notEqual(nativeHash(3, 4, 5), nativeHash(3, 4, 6));
});

// PINE STRAW'S EDGE: the carpet stops short of the straw the ground paints.
test('the straw\'s painted share follows the ground\'s five samples and blend, and the carpet gives way to it', () => {
 assert.equal(strawShare(() => 0, 3, 4), 0, 'no straw, no share');
 assert.equal(strawShare(() => 1, 3, 4), 1, 'all straw');
 // An edge along x = 0, straw for x < 0: the share falls going out, reaching
 // nothing by the paint's reach and its noise.
 const edge = (x) => x < 0 ? 1 : 0;
 let last = 1;
 for (let x = -6; x <= 6; x += .25) { const s = strawShare((px) => edge(px), x, 7.3); assert.ok(s >= 0 && s <= 1); if (x > 0) last = Math.min(last, s); }
 assert.equal(strawShare((px) => edge(px), STRAW.reach + .5, 7.3), 0, 'out of the paint\'s reach');
 assert.ok(strawShare((px) => edge(px), -.5, 7.3) > .3, 'inside the lie, painted straw');
 assert.equal(strawKeep(0), 1); assert.equal(strawKeep(STRAW.from), 1); assert.equal(strawKeep(STRAW.to), 0);
 for (let s = 0; s < 1; s += .05) assert.ok(strawKeep(s + .05) <= strawKeep(s) + 1e-12);
});

test('a colony\'s clump is today\'s height at its middle, never taller further out, and the rim the shortest', () => {
 for (const [fam, u, fade] of [[.8, 0, 1], [1, 1, 1], [1.1, .5, .3]]) {
  assert.equal(colonyHeight(fam, u, fade, 0), fam * (.75 + u * .5) * (.35 + .65 * fade), 'today\'s at the middle');
  let last = Infinity;
  for (let r = 0; r <= COLONY.spread; r += .1) { const h = colonyHeight(fam, u, fade, r); assert.ok(h <= last + 1e-12 && h > 0); last = h; }
  assert.ok(Math.abs(colonyHeight(fam, u, fade, COLONY.spread) - colonyHeight(fam, u, fade, 0) * (1 - COLONY.rim)) < 1e-9);
 }
});

test('the colonies send fewer triangles in fewer draws than the clump models did, every tier, every carpeted landscape', () => {
 for (const key of CARPETED) {
  const lg = BIOMES[key].longGrass;
  if (!lg) continue; // Redwood: no long grass
  for (const [f] of lg.families) assert.ok(LONG_GRASS_TODAY[f], `${key}: ${f} counted in LONG_GRASS_TODAY`);
  for (const q of ALL_TIERS) {
   const b = colonyBudget(lg, TIERS[q], carpetOf(BIOMES[key]));
   assert.ok(b.after.triangles < b.before.triangles, `${key} ${q}: ${b.after.triangles} against ${b.before.triangles}`);
   assert.ok(b.after.draws <= b.before.draws, `${key} ${q}: ${b.after.draws} draws against ${b.before.draws}`);
   assert.equal(b.colonies, Math.round(lg.count * (TIERS[q].grass ?? 1)), 'the same colonies');
  }
 }
 // The Links' clumps averaged about 204 triangles (RESEARCH.md, 15.7 M over 77,000).
 const s = colonyBudget(BIOMES.seaside.longGrass, {grass: 1}, carpetOf(BIOMES.seaside));
 assert.ok(Math.abs(s.before.triangles / s.clumps - 204) < 3, `${s.before.triangles / s.clumps}`);
});

// THE NATIVE LOOK (the experiment and its build round, 30 November 2026;
// RESEARCH.md, *The native look from the play camera*).
test('a stand shows its family\'s colour from above, its head within the lawn\'s triangles, and only where the rough is lawn', () => {
 // A one-triangle blade shows a third of its tip straight, 77% at a ramp of 4.
 assert.ok(Math.abs(rampShown(1) - 1 / 3) < 1e-12);
 assert.ok(Math.abs(rampShown(4) - .7708) < 1e-3);
 const root = [.5, .4, .2], tip = [.1, .5, .1];
 rampAt(root, tip, .25, 4).forEach((v, i) => assert.ok(Math.abs(v - tip[i]) < 1e-12, 'the tip colour by a quarter of the way up'));
 assert.deepEqual(rampAt(root, tip, 0, 4), root, 'the root the paint');
 for (const f of Object.keys(FAMILIES)) {
  const k = KINDS[standKind(f)], s = STAND[f];
  assert.ok(kindTriangles(k) <= KINDS.lawn.blades, `${f}: ${kindTriangles(k)} triangles a stand patch, over the lawn's ${KINDS.lawn.blades} the ring's budget counts`);
  assert.equal(k.family, f);
  assert.equal(k.ramp, s.ramp ?? NATIVE_LOOK.ramp);
  if (s.head) {
   assert.ok(HEAD_TRIANGLES[k.head.shape] <= 4 && HEAD_TRIANGLES[k.head.shape] >= 1, `${f}: its head ${k.head.shape}`);
   assert.ok(k.headShare > 0 && k.headShare <= 1);
   // Its head drawn, within the patch's height, with its own colour where it has one.
   const p = carpetBlades(standKind(f), 'NATIVE');
   const heads = p.head.reduce((n, h) => n + h, 0) / 3;
   assert.equal(heads, HEAD_TRIANGLES[k.head.shape] * k.head.stems, `${f}: head triangles`);
   for (let v = 0; v < p.shade.length; v++) if (p.head[v]) { assert.equal(p.mix[v], k.headColour ? 2 : 1); assert.ok(p.dim[v] >= HEAD_DIM - 1e-9 && p.dim[v] <= 1 + 1e-9); assert.ok(p.position[v * 3 + 1] <= 1 + 1e-9); }
   if (k.headColour) { const r = tipRatio(k, [.4, .4, .2], {leaf: [.1, .3, .1], accent: [.5, .3, .1]}, 2); r.forEach((v, i) => assert.ok(Math.abs(v * [.4, .4, .2][i] - k.headColour[i]) < 1e-9, 'a head takes its own colour')); }
  }
  // A stand landscape's colony on Low and Phone sends no more triangles than stage C's clump.
  const base = KINDS[colonyKind(f)], look = KINDS[colonyKind(f) + ':look'], full = KINDS[colonyKind(f) + ':full'];
  // p8: a look clump and its share of satellites, no more than stage C's clump.
  assert.ok(kindTriangles(look) * (1 + look.satellite) <= kindTriangles(base), `${f}: look ${kindTriangles(look)} and ${look.satellite} satellites over stage C's ${kindTriangles(base)}`);
  assert.equal(look.half, base.half, `${f}: the look kind's blades as fine as stage C's (p8: not broader)`);
  assert.equal(kindTriangles(full), kindTriangles(base), `${f}: the full clump broader, not more triangles`);
  assert.equal(base.ramp, undefined, `${f}: stage C's colony (Seaside's) untouched`);
 }
 // Which colony kind a tier and landscape draws.
 const park = carpetOf(BIOMES.parkland), sea = carpetOf(BIOMES.seaside);
 assert.equal(colonyKindFor('grassfescue', TIERS.low, park), 'grassfescue:colony:look');
 assert.equal(colonyKindFor('grassfescue', TIERS[PHONE], park), 'grassfescue:colony:look');
 assert.equal(colonyKindFor('grassfescue', TIERS.high, park), 'grassfescue:colony:full');
 for (const q of [...QUALITY, PHONE]) assert.equal(colonyKindFor('grassfescue', TIERS[q], sea), 'grassfescue:colony', `Seaside ${q}: unchanged`);
 // Seaside's native ground keeps stage C's carpet, its streaks and no under-tint.
 assert.equal(floorOf(BIOMES.seaside, 'native').key, 'grassfescue');
 assert.equal(nativeStreak(BIOMES.seaside), .3);
 assert.equal(nativeUnder(BIOMES.seaside), 0);
 assert.equal(nativeStreak(BIOMES.hiresort), NATIVE_LOOK.streak);
 // The under-tint: the ratio takes the paint `under` of the way to the leaf.
 const base = [.5, .4, .2], leaf = [.2, .4, .1], r = underRatio(base, leaf, .65);
 base.forEach((b, i) => assert.ok(Math.abs(b * r[i] - (b + (leaf[i] - b) * .65)) < 1e-12));
 assert.deepEqual(underRatio(base, leaf, 0), [1, 1, 1]);
 // (p7: the under-tint no longer repaints a landscape's native ground; the
 // cap on what it may do is held in tests/carpet-wiring.test.mjs.)
 // (p8: the owner chose green on Florida and Hawaii; tests/carpet-wiring.test.mjs
 // holds the tints he chose, floor.js OWNER_TINTED.)
 assert.equal(nativeUnder(BIOMES.hiresort), .65, 'Hawaii: green, the owner chose');
 assert.equal(nativeUnder(BIOMES.flpalms), .45, 'Florida: green, the owner chose');
 // The far stand is gone on every tier (the native look: the ground's tint carries the colour).
 assert.equal(NATIVE_LOOK.farStand.low, 0); assert.equal(NATIVE_LOOK.farStand.high, 0);
});

// THE COVER LEVER (STAND `share`; kept in p8 for the last four's scrub kind):
// a kind with its own cover grows that share of the grid's points, point by
// point, and a lower tier grows a subset of a higher one's. No family sets it
// since the tussocks went (p8).
test('a kind with its own share grows that share of the points, a lower tier a subset', () => {
 for (const f of Object.keys(FAMILIES)) assert.equal(KINDS[standKind(f)].share, undefined, `${f}: a cover of its own`);
 const t = floorTier(TIERS.high), scrub = {share: .3}, n = tileCandidates(null, t);
 let s = 0, all = 0;
 for (let tile = 0; tile < 3; tile++) {
  const rnd = tileRandom('SCRUB', tile, 0);
  for (let i = 0; i < n; i++) {
   const c = carpetCell(rnd, tile, 0, t, i), hi = shareGrows(scrub, c.keep, 1), lo = shareGrows(scrub, c.keep, .75);
   if (lo) assert.ok(hi, 'a lower density grows a subset');
   all++; if (hi) s++;
  }
 }
 assert.ok(Math.abs(s / all - .3) < .03, `${(s / all).toFixed(3)} of the points grow`);
 assert.equal(shareGrows({}, .99, 1), true, 'no share: every point the tier grows');
});


// THE LANE (p7, p8): in the camera's lane each blade is lowered toward its own
// root (the patch's footprint never shrinks), and nothing in it stands above
// the line from the play camera's eye to the ball's top, however tall the
// stand: the only thing done for the ball since the owner ruled out every
// clearing.
test('the lane lowers blades only under the eye\'s line to the ball, and no patch in it hides the ball', () => {
 const eye = 9, ball = {x: 0, y: 0, z: 0, lane: 1}, cam = {x: -23, y: eye, z: 0};
 // The tallest patch any carpet grows: a stand's top height with its drift, the Links' fescue.
 let H = KINDS.fescue.height[1];
 for (const key of CARPETED) for (const s of ['rough', 'native']) { const f = floorOf(BIOMES[key], s); if (f) H = Math.max(H, f.height?.[1] ?? 0); }
 H *= 1 + NATIVE_LOOK.drift.height;
 for (let x = -22.5; x < 0; x += .02) for (const o of [0, .03, .1, .3]) {
  const kept = H * laneHeightAt(x, o, H, cam, ball);
  const sight = .043 + (-x) * (eye - .043) / 23;
  // Under the line from the eye to the ball's top, for a patch on that line
  // or within a ball's width of it (one farther aside is not between them),
  // with room for a blade leaning CLEAR.lane.lean toward the ball.
  const leant = .043 + Math.max(0, -x - CLEAR.lane.lean) * (eye - .043) / 23;
  if (o <= .03) assert.ok(kept <= Math.max(sight * CLEAR.lane.sight, CLEAR.lane.height) + 1e-9 && kept <= sight + 1e-9, `a ${H.toFixed(2)} m patch ${(-x).toFixed(2)} m before the ball keeps ${kept.toFixed(3)} m over a sight line at ${sight.toFixed(3)} m`);
  if (o === 0) assert.ok(kept <= Math.max(CLEAR.lane.height, CLEAR.lane.sight * leant) + 1e-9, 'on the lane\'s line no taller than the sight line allows');
 }
 // Off the lane, as tall as it grows; no lane (the camera following the ball), nothing lowered.
 assert.equal(laneHeightAt(-10, 3, H, cam, ball), 1);
 assert.equal(laneHeightAt(-10, 0, H, cam, {...ball, lane: 0}), 1);
 assert.equal(laneAt(-10, 0, cam, {...ball, lane: 0}), 0);
 assert.ok(Math.abs(laneAt(-10, 0, cam, ball) - 1) < 1e-12);
 // The shader is written from the same numbers.
 for (const n of [CLEAR.lane.height, CLEAR.lane.sight, CLEAR.lane.lean]) assert.ok(CLEAR_GLSL.includes('float floorLaneHeight(') && CLEAR_GLSL.includes(n.toFixed(3)), `${n} in the shader`);
 // Far back along the lane a stand keeps its height: no stripe to the camera.
 assert.equal(laneHeightAt(-15, 0, 1, cam, ball), 1);
});

// FLORIDA'S PLUME (p7's colour on the build round's slim shape, p8): cream to
// near white, four triangles, no wider than 4 cm a side of its stem.
test('Florida\'s plume is slim, cream at the stem and near white at the tip, in four triangles', () => {
 {
  const p = carpetBlades(standKind('grassplume'), 'SLIM'), k = KINDS[standKind('grassplume')];
  // The head's width across its own axis, at the kind's nominal height: two lenses 4 cm across.
  const xs = []; for (let v = 0; v < p.shade.length; v++) if (p.head[v]) xs.push([p.position[v * 3], p.position[v * 3 + 2]]);
  const w = Math.max(...xs.map(a => Math.max(...xs.map(b => Math.hypot(a[0] - b[0], a[1] - b[1])))));
  assert.ok(w < .2 && k.head.shape === 'lens', `the plume spans ${w.toFixed(3)} m across`);
 }
 const k = KINDS[standKind('grassplume')];
 assert.equal(k.head.shape, 'lens'); assert.equal(HEAD_TRIANGLES.lens, 4);
 assert.ok(k.headDim > HEAD_DIM && k.headDim < 1, 'a cream base, not tan');
 const [r, g, b] = k.headColour;
 assert.ok(.3 * r + .59 * g + .11 * b > .8, 'its tip near white');
 const p = carpetBlades(standKind('grassplume'), 'PLUME');
 for (let v = 0; v < p.shade.length; v++) if (p.head[v]) assert.ok(p.dim[v] >= k.headDim - 1e-9);
 assert.ok(kindTriangles(k) <= KINDS.lawn.blades);
});
