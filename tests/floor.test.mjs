import test from 'node:test';
import assert from 'node:assert/strict';
import {KINDS, SPACING, THIN, TODAY, carpetOf, floorOf, floorTier, ringTiles, gridSide, tileCandidates, tileRandom, carpetCell, carpetBlades, bladeHeight, thinAt, thinGlsl, roughPaint, patchNoise, clearAt, CLEAR, CLEAR_GLSL, heathShare, ringBudget, ringToday} from '../src/floor.js';
import {BIOMES} from '../src/biomes.js';
import {TIERS, QUALITY, PHONE} from '../src/graphics.js';
import {allows} from '../src/grounds.js';

// THE GROUND YOU STAND ON, slice 1 (floor.js): the carpet on Seaside Links
// and Classic Parkland, and the old ring of tufts everywhere else. How it
// LOOKS needs a graphics card; this holds its arithmetic.
const CARPETED = ['seaside', 'parkland'];
const ALL_TIERS = [...QUALITY, PHONE];

test('every landscape resolves to a carpet or an explicit null, and only the two have one', () => {
 for (const [key, b] of Object.entries(BIOMES)) {
  assert.ok('carpet' in b, `${key} says what its carpet is`);
  const c = carpetOf(b);
  if (CARPETED.includes(key)) {
   assert.ok(c, `${key} has a carpet`);
   // Every ground the rough's grass may grow on has a kind, or the scatter's
   // blades sink near the camera over bare paint.
   for (const s of ['rough', 'native']) assert.ok(allows(s, 'grass') && floorOf(b, s), `${key} grows something on ${s}`);
   assert.equal(floorOf(b, 'heather'), null, 'heather keeps its cushions');
   assert.equal(floorOf(b, 'fairway'), null);
  } else assert.equal(c, null, `${key} keeps the old ring`);
 }
 assert.equal(floorOf(BIOMES.parkland, 'rough').kind, 'lawn');
 assert.equal(floorOf(BIOMES.seaside, 'rough').kind, 'fescue');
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
 const cam = {x: 0, z: 0}, ball = {x: 20, z: 10};
 assert.deepEqual(focusTarget(cam, ball, true, false), {x: 20, z: 10});
 assert.deepEqual(focusTarget(cam, ball, false, false), cam, 'no ball shown');
 assert.deepEqual(focusTarget(cam, ball, true, true), cam, 'following it in flight');
 assert.deepEqual(focusTarget(cam, {x: 200, z: 0}, true, false), cam, 'too far from the camera');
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
  assert.equal(a.position.length, B * 9, 'one triangle a blade');
  assert.equal(a.shade.length, B * 3);
  // Every root inside the footprint.
  for (let v = 0; v < B * 3; v++) if (a.shade[v] === 0) assert.ok(Math.hypot(a.position[v * 3], a.position[v * 3 + 2]) <= KINDS[kind].radius * 1.15 + KINDS[kind].half * 1.2 + 1e-9);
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

test('the clearance is nothing at the ball, whole past its ramps, and never falls going away', () => {
 const ball = {x: 10, y: 5, z: 20, lane: 1}, cam = {x: 10, z: 12}, aim = {x: 1, z: 0};
 assert.equal(clearAt(10, 5, 20, cam, ball, aim), 0);
 // Away from the ball on the side away from the camera, square to the aim.
 let last = -1;
 for (let d = 0; d <= 4; d += .05) {
  const f = clearAt(10, 5, 20 + d, cam, ball, aim);
  assert.ok(f >= last - 1e-12, `${f} after ${last} at ${d} m`);
  last = f;
 }
 assert.ok(last > 1 - 1e-9, `${last} past the ramps`);
 // A ball in the air, the camera following it, parts nothing under it.
 assert.ok(clearAt(10, 5, 20, cam, {...ball, y: 9, lane: 0}, {x: 0, z: 0}) > 1 - 1e-9);
 // The lane and the aim shorten, never to nothing.
 const lane = clearAt(10, 5, 15, cam, ball, {x: 0, z: 0}), along = clearAt(25, 5, 20, cam, ball, aim);
 assert.ok(Math.abs(lane - CLEAR.lane.keep) < 1e-9, `the lane keeps ${lane}`);
 assert.ok(Math.abs(along - CLEAR.aim.keep) < 1e-9, `the aim keeps ${along}`);
 assert.ok(clearAt(10, 5, 15, cam, {...ball, lane: 0}, {x: 0, z: 0}) > 1 - 1e-9, 'no lane while the camera follows the ball');
 assert.ok(clearAt(10 + CLEAR.aim.length + 1, 5, 20, cam, ball, aim) > 1 - 1e-9, 'past the aim\'s first metres');
 // The shader is written from the same numbers.
 for (const n of [CLEAR.ball.from, CLEAR.ball.to, CLEAR.lane.from, CLEAR.lane.to, CLEAR.aim.from, CLEAR.aim.to, CLEAR.aim.length]) assert.ok(CLEAR_GLSL.includes(n.toFixed(3)), `${n} in the shader`);
});

// Today's side: tufts at 1,600 a 24 m tile; on the Links' tall rough four in
// ten a long-grass clump of about 204 triangles (RESEARCH.md: 15.7 M over
// 77,000) and two model parts; Parkland's native ground grows the same
// clumps, so a tile there draws its parts too. One part is the fewest a model
// can have, so `parts: 1` is the comparison least kind to the carpet.
test('the carpet comes in under the old ring on every tier, both landscapes', () => {
 const today = {seaside: {tufts: 1600, tall: true, parts: 1}, parkland: {tufts: 1600, tall: false, parts: 1}};
 for (const key of CARPETED) for (const q of ALL_TIERS) {
  const carpet = carpetOf(BIOMES[key]), t = floorTier(TIERS[q]), now = ringBudget(carpet, t), old = ringToday(today[key], TIERS[q].nearGrass ?? 1);
  assert.ok(now.triangles < old.triangles, `${key} ${q}: ${now.triangles} triangles against ${old.triangles}`);
  assert.ok(now.draws <= old.draws, `${key} ${q}: ${now.draws} draws against ${old.draws}`);
  assert.equal(BIOMES[key].scatter.tufts, 1600);
 }
 // Medium on Parkland: well under the tufts' 840 thousand.
 const m = ringBudget(carpetOf(BIOMES.parkland), floorTier(TIERS.medium));
 assert.ok(m.triangles < .6 * 840000, `${m.triangles}`);
 assert.equal(ringToday(today.parkland).triangles, 840000);
 // Heather's cushions a square metre as before, on every tier.
 for (const q of ALL_TIERS) {
  const carpet = carpetOf(BIOMES.seaside), t = floorTier(TIERS[q]), ng = TIERS[q].nearGrass ?? 1;
  const before = TODAY.heathShare * 1600 * ng / 576, after = heathShare(carpet, t, 1600, ng) * tileCandidates(carpet, t) / (t.tile * t.tile);
  assert.ok(Math.abs(before - after) < 1e-9, `${q}: ${after} cushions a square metre against ${before}`);
 }
});
