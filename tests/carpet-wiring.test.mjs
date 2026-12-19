import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {world} from './worlds.mjs';
import {addVegetation, farBladeReach, FAR_BLADE_REACH, teeFade, carryFade} from '../src/vegetation.js';
import {TIERS} from '../src/graphics.js';
import {floorTier, decorFade, decorRange, KINDS, tipRatio, FAMILIES, PACK, carpetOf, colonyKind, colonyBudget, familyColour, unpackColony} from '../src/floor.js';
import {standKind, colonyKindFor, nativeUnder, underRatio, floorOf, THIN} from '../src/floor.js';
import {NATIVE_CAP, OWNER_TINTED, paintDrift, bladeHeight} from '../src/floor.js';
import {PHONE} from '../src/graphics.js';
import {BIOMES} from '../src/biomes.js';

// THE CARPET AS VEGETATION.JS WIRES IT (the review, 30 November 2026). The
// floor tests hold floor.js's arithmetic; nothing held that vegetation.js
// used it -- a shader text replaced that was not there drew the grass
// without the change, silently. These build real courses' vegetation in Node,
// grow the ring round a ball, compile every material's shader text as three
// would hand it over, and look for what floor.js says should be there. Every
// carpet patch goes through floor.js patchShader, which throws on a miss.

const toon = () => ({vertexShader: T.ShaderLib.toon.vertexShader, fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}});
const build = (settings, quality = TIERS.high, extra = {}) => {
 const w = world(settings);
 const ball = {visible: true, position: new T.Vector3()}, camera = {position: new T.Vector3()};
 const view = {world: w, style: 'cartoon', group: new T.Group(), treeInstances: [], quality, resources: [], lazyMaterials: [], standIns: [], camera, ball, config: {mode: 'play'}, ...extra};
 addVegetation(view);
 return {w, view, ball, camera};
};
// The ball on rough, the camera 23 m behind it, as the play camera stands.
const onRough = (w, kind = 'rough') => {
 for (let z = -w.halfZ * .6; z < w.halfZ * .6; z += 7) for (let x = -w.halfX * .6; x < w.halfX * .6; x += 7) if (w.surface(x, z) === kind && w.surface(x - 23, z) !== 'water') return {x, z};
 throw new Error(`no ${kind}`);
};
const grow = (view, frames = 80) => { for (let i = 0; i < frames; i++) view.updateGrass(); };
const materialsOf = root => { const out = new Set(); root.traverse(o => { if (o.material) out.add(o.material); }); return [...out]; };
const named = (view, name) => { let g = null; view.group.traverse(o => { if (o.name === name) g = o; }); return g; };
const compiled = m => { const s = toon(); m.onBeforeCompile(s, null); return s.vertexShader; };
// The ring's live tiles: records (vegetation.js FLAT_TILES), or its tile groups as before.
const ringTilesOf = view => { const r = named(view, 'Living rough'); return r.userData.tiles ? [...r.userData.tiles.values()] : r.children; };

const SEASIDE = {seed: 'DUNE-7', holes: 9, biome: 'seaside'}, PARKLAND = {seed: 'CARPET-W', holes: 9, biome: 'parkland'};

test('every material the carpet patches compiles, with floor.js\'s own text in it', () => {
 for (const settings of [SEASIDE, PARKLAND]) {
  const {w, view, ball, camera} = build(settings), at = onRough(w);
  ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
  grow(view);
  const rough = named(view, 'Living rough'), long = named(view, 'Long grass');
  const ring = materialsOf(rough).concat(view.lazyMaterials), shaders = [...new Set(ring)].map(compiled);
  assert.ok(shaders.some(s => s.includes('carpetFar=distance(carpetAt.xz,floorFocus)')), `${settings.biome}: the carpet's fade`);
  // The lane lowers each blade toward its root, never a patch whole (floor.js laneHeightAt).
  assert.ok(shaders.some(s => s.includes('-carpetBlade)*floorLaneHeight(carpetAt,cameraPosition,floorClear,length(instanceMatrix[1].xyz))') && s.includes('attribute vec3 bladeRoot;')), `${settings.biome}: the lane's height`);
  const colony = materialsOf(long).map(compiled);
  assert.ok(colony.length && colony.every(s => s.includes('floorLaneHeight(bladeAt,cameraPosition,floorClear,length(instanceMatrix[1].xyz))')), `${settings.biome}: the colonies' lane`);
  // NOTHING CLEARED FOR THE BALL OR THE AIM (p8, the owner): no carpet or
  // colony shader reads an aim or shrinks a patch whole for the ball.
  assert.ok([...shaders, ...colony].every(s => !s.includes('floorAim') && !s.includes('floorClearAt')), `${settings.biome}: a shader still clears for the ball or the aim`);
  // The course-wide blades give way to the carpet from its centre. Only
  // where the rough itself is fescue (Seaside): a lawn landscape draws none,
  // and since the native look no native stand past the carpet either.
  const t = floorTier(TIERS.high), blades = materialsOf(view.group).map(compiled).filter(s => s.includes('sinkRoot'));
  if (settings.biome !== 'seaside') {
   assert.equal(blades.length, 0, `${settings.biome}: far blades on a lawn landscape`);
   assert.ok(Math.hypot(view.floorFocus.value.x - at.x, view.floorFocus.value.y - at.z) < 1, `${settings.biome}: the ring is not on the ball`);
   continue;
  }
  assert.ok(blades.length && blades.every(s => s.includes(`smoothstep(${t.fade[0].toFixed(1)},${t.fade[1].toFixed(1)},distance(sinkRoot.xz,floorFocus))`)), `${settings.biome}: the far blades' sink`);
  // And end at their reach (the PERF-SEASIDE study): sunk over its last 40%
  // from the camera, and culled past it, so nothing stops at a line. The
  // scatter blades carry it in sinkWithin's own line; the native stand, which
  // gives way to the carpet the same way, through sinkBeyond at the long
  // grass's reach.
  const reach = farBladeReach(TIERS.high), stand = TIERS.high.longGrassReach;
  const ownSink = `*(1.-smoothstep(${(reach * .6).toFixed(1)},${reach.toFixed(1)},distance(sinkRoot.xz,cameraPosition.xz)))`, standSink = `float sink=1.-smoothstep(${(stand * .6).toFixed(1)},${stand.toFixed(1)},distance(mvPosition.xz,cameraPosition.xz))`;
  assert.ok(blades.every(s => s.includes(ownSink) || s.includes(standSink)), `${settings.biome}: the far blades' reach`);
  assert.equal(stand, reach, 'High: the native stand and the far blades end at one distance, as the mesh check below assumes');
  const far = []; view.group.traverse(o => { if (o.isInstancedMesh && o.material?.customProgramCacheKey?.().includes('sinkwithin')) far.push(o); });
  assert.ok(far.length && far.every(o => o.userData.cullReach === reach), `${settings.biome}: a far blade mesh the cull does not stop at the reach`);
  // The ring centred on the ball (a play camera 23 m off).
  assert.ok(Math.hypot(view.floorFocus.value.x - at.x, view.floorFocus.value.y - at.z) < 1, `${settings.biome}: the ring is not on the ball`);
 }
});

// The far blades' reach is the long grass's, but nothing thins within about
// 100 m on any tier: the sink starts at 60% of it.
test('the far blades reach the long grass\'s reach, and never start sinking inside 100 m', () => {
 for (const [name, q] of Object.entries(TIERS)) {
  const r = farBladeReach(q);
  assert.ok(r >= (q.longGrassReach ?? 0) && r >= FAR_BLADE_REACH, `${name}: ${r}`);
  assert.ok(r * .6 >= 100, `${name}: sinks from ${r * .6} m`);
 }
});

// FINDING A: on Seaside's heath the cushions and the far domes fade on one
// range from one centre, and the tiles carrying the cushions reach it.
test('Seaside\'s cushions and its far heath fade on one range from the ring\'s centre', () => {
 const {w, view, ball, camera} = build(SEASIDE), at = onRough(w);
 ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
 grow(view, 120);
 const [d0, d1] = decorFade(floorTier(TIERS.high)), want = `smoothstep(${d0.toFixed(1)},${d1.toFixed(1)},distance(instanceMatrix[3].xz,floorFocus))`;
 const heath = named(view, 'Far heath');
 assert.ok(heath, 'Seaside grows a far heath');
 assert.ok(compiled(heath.material).includes(want), 'the domes grow in on another range or from another centre');
 const cushions = view.lazyMaterials.map(compiled).filter(s => s.includes('grassFade'));
 assert.ok(cushions.length && cushions.every(s => s.includes(want.replace('smoothstep', '1.-smoothstep'))), 'the cushions fade on another range or from another centre');
 // The ring of tiles is decorRange each way round the focus, so cushions stand out to the fade's end.
 const ft = floorTier(TIERS.high), r = decorRange(ft), cx = Math.floor(view.floorFocus.value.x / ft.tile), cz = Math.floor(view.floorFocus.value.y / ft.tile);
 let far = 0;
 ringTilesOf(view).forEach(tile => { if (tile.userData.tx !== undefined && Math.max(Math.abs(tile.userData.tx - cx), Math.abs(tile.userData.tz - cz)) === r) far++; });
 assert.ok(far > 0, `no tiles at the ring's outer row (${r} each way)`);
});

// THE LAST FIVE (30 November 2026): every landscape has a carpet, so the old
// ring (vegetation.js tuftTile, 0.9.24's tufts in 24 m tiles fading 28-48 m
// from the camera) is reached by none -- not by a built course either, which
// draws its landscape's. Its code was removed on 2 December 2026; a biome
// without a record grows no near ring. Until the last five, this test built Prairie and held the old ring's text; now it holds
// that each of the last five builds, grows and compiles the carpet on High,
// Low and Phone, round a ball on its rough and on the ground the change adds.
const LAST_FIVE = {prairie: 'native', badlands: 'rough', dmountain: 'hardpan', dresort: 'rough', redwood: 'rough', southpines: 'waste'};
test('every landscape grows a carpet: the last five and Southern Pines\' waste compile on High, Low and Phone', () => {
 for (const b of Object.keys(BIOMES)) assert.ok(carpetOf(BIOMES[b]), `${b}: the old ring`);
 for (const [biome, ground] of Object.entries(LAST_FIVE)) for (const q of ['high', 'low', PHONE]) {
  const {w, view, ball, camera} = build({seed: 'overhaul', holes: 9, biome}, TIERS[q]);
  const at = (() => { try { return onRough(w, ground); } catch { return onRough(w); } })();
  ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
  grow(view);
  assert.ok(view.carpetPainter, `${biome} ${q}: no carpet`);
  const rough = named(view, 'Living rough'), shaders = [...new Set(materialsOf(rough).concat(view.lazyMaterials))].map(compiled);
  assert.ok(shaders.some(s => s.includes('carpetFar=distance(carpetAt.xz,floorFocus)')), `${biome} ${q}: the carpet's fade`);
  assert.ok(shaders.every(s => !s.includes('float grassFade=1.-smoothstep(28.,48.,distance(mvPosition.xz,cameraPosition.xz));')), `${biome} ${q}: the old ring's fade`);
  let patches = 0; for (const t of ringTilesOf(view)) if (t.userData?.grow) for (const o of t.meshes ?? t.children) if (o.isInstancedMesh) patches += o.count;
  assert.ok(patches > 0, `${biome} ${q}: nothing grew round the ball`);
 }
 // Desert Mountain's scrub (on its hardpan only since its green rough) is one mesh a tile (floor.js `oneMesh`).
 const {view} = build({seed: 'overhaul', holes: 9, biome: 'dmountain'});
 assert.equal(view.carpetPainter.tipped.filter(t => t.kind === 'scrub').length, 1, 'scrub drawn in more than one mesh a tile');
 assert.equal(floorOf(BIOMES.dmountain, 'rough').kind, 'lawn', 'Desert Mountain\'s rough is green lawn (the owner)');
});
// Southern Pines' waste grows its wiregrass in the waste's own paint, and the aim line rides on it.
test('Southern Pines\' wiregrass grows on its waste, rooted in the sand\'s paint, its own mesh', () => {
 const {w, view, ball, camera} = build({seed: 'overhaul', holes: 9, biome: 'southpines'}), at = onRough(w, 'waste');
 ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
 grow(view);
 const p = view.carpetPainter, wire = p.tipped.filter(t => t.ground === 'waste');
 assert.equal(wire.length, 1); assert.equal(wire[0].kind, 'grassbunch:vary');
 let n = 0, light = 0; named(view, 'Living rough').traverse(o => { if (o.isInstancedMesh && o.geometry === wire[0].geo) for (let i = 0; i < o.count; i++) { n++; const c = o.instanceColor.array; light += (c[i * 3] + c[i * 3 + 1] + c[i * 3 + 2]) / 3; } });
 assert.ok(n > 0, 'no wiregrass round the ball');
 // Rooted in the sand's pale paint, not the green rough's (#6d8a46 is about .15 linear).
 assert.ok(light / n > .35, `the wiregrass's roots average ${(light / n).toFixed(3)}`);
 assert.ok(view.grassTopAt(at.x, at.z) > .2, 'the aim line lies under the wiregrass');
 assert.ok(p.looks.has('grassbunch'), 'the bunch grass has no look of its own here');
});
// Badlands' grama rough keeps Seaside's far blades, ended at their reach.
test('Badlands\' grama rough keeps the course-wide blades, ended at the far-blade reach', () => {
 const {view} = build({seed: 'overhaul', holes: 9, biome: 'badlands'});
 const far = []; view.group.traverse(o => { if (o.isInstancedMesh && o.material?.customProgramCacheKey?.().includes('sinkwithin')) far.push(o); });
 assert.ok(far.length && far.every(o => o.userData.cullReach === farBladeReach(TIERS.high)), 'blades drawn to the fog');
 assert.ok(view.groundBlades.drawn > 0);
});

// FINDING E: Parkland's native ground grows its leading family's stand (tall
// fescue, since stage C); its tips are worked out against the native's base,
// not the green rough's, each blade at its own point on the family's run.
test('Parkland\'s native stand is tipped against the native ground', () => {
 const {view} = build(PARKLAND);
 // Its family's STAND kind since the native look (floor.js standKind).
 const SK = standKind('grasstallfescue'), p = view.carpetPainter, stand = p.tipped.filter(t => t.kind === SK);
 assert.ok(stand.length && stand.every(t => t.ground === 'native'), 'a native geometry tipped against the rough');
 assert.equal(KINDS[SK].tip, 'family');
 for (const {geo} of stand) {
  const c = geo.attributes.color, {shade, mix, dim} = geo.userData;
  if (!mix) continue; // the far blades' geometry: one ratio, the run's middle
  let tips = 0;
  for (let v = 0; v < shade.length; v++) if (shade[v] === 1) {
   // A head's vertices are shaded toward its base (`dim`) and take its own colour (mix 2).
   const r = p.tipFor(SK, 'native', mix[v]), d = (dim ? dim[v] : 1) * (geo.userData.spread ? geo.userData.spread[v] : 1);
   assert.ok(Math.abs(c.getX(v) - r[0] * d) < 1e-6 && Math.abs(c.getY(v) - r[1] * d) < 1e-6 && Math.abs(c.getZ(v) - r[2] * d) < 1e-6, 'the geometry carries another ratio');
   tips++;
  }
  assert.ok(tips > 0);
 }
 // Not the green rough's ratio, which ran a gold root about twice as red.
 const ratio = p.tipFor(SK, 'native'), rough = p.tipFor(SK, 'rough');
 assert.ok(rough[0] - ratio[0] > .2, `rough ${rough[0].toFixed(2)} against native ${ratio[0].toFixed(2)}`);
 const a = p.accent;
 assert.ok(a.r > 0 && tipRatio(KINDS.fescue, [1, 1, 1], [a.r, a.g, a.b]).length === 3);
});

// STAGE C: every carpeted landscape's colonies are its own families, each
// family a mesh a shape in its own look -- not one straw patch for all.
test('each landscape\'s colonies grow in their own families\' looks', () => {
 // (Redwood has no long grass: no colonies.)
 const LAND = ['seaside', 'parkland', 'northwoods', 'southpines', 'pacnw', 'mountains', 'hiresort', 'flpalms', 'lowgulf', 'calcoast', 'prairie', 'badlands', 'dmountain', 'dresort'];
 // Desert Mountain is held on seed CARPET-W3 since generator 147 (piece 6, part 4, steps 5 and 6:
 // ponds in low ground, thinned). CARPET-W had one pond and 226 clumps at generator 146; at 147 it
 // has no pond and no colony (its ground is hardpan, rock and waste, which grow no grass, and lawn,
 // mostly inside the 20 m `near` band of a hole). The seven seeds counted at 148 (CARPET-W2, -W3,
 // overhaul, FAIRWAY, 2, x and CARPET-W) grew colonies exactly where they had a pond; CARPET-W3 has
 // two ponds and 383 clumps. Counted, not proven, that a pond is what makes the room. The check
 // itself is unchanged; the seed is the session's to overrule.
 for (const biome of LAND) {
  const {view} = build({seed: biome === 'dmountain' ? 'CARPET-W3' : 'CARPET-W', holes: 9, biome}), bio = BIOMES[biome], lg = bio.longGrass;
  const meshes = named(view, 'Long grass').children.filter(m => m.isInstancedMesh), carpet = carpetOf(bio);
  const families = new Set(meshes.map(m => m.geometry.userData.kind));
  // Its families' kinds for this tier and landscape (floor.js colonyKindFor:
  // Seaside's stage C's, a stand landscape's the full clump on High).
  for (const kind of families) assert.ok(lg.families.some(([f]) => colonyKindFor(f, TIERS.high, carpet) === kind), `${biome}: ${kind} is not one of its families`);
  assert.ok(meshes.length <= carpet.shapes * lg.families.length, `${biome}: ${meshes.length} meshes`);
  assert.ok(meshes.length <= colonyBudget(lg, TIERS.high, carpet).before.draws, `${biome}: more draws than the models'`);
  const looks = view.carpetPainter.looks;
  for (const m of meshes) {
   const {kind, mix, head} = m.geometry.userData, k = KINDS[kind], family = k.family, look = looks.get(family), c = m.geometry.attributes.color;
   // A stand landscape's clump (the native look): its head's own colour
   // shaded toward the base, its body darker and richer than the leaf.
   const dim = m.geometry.userData.dim;
   const lum = x => .3 * x[0] + .59 * x[1] + .11 * x[2];
   // The landscape's own colony tone over the kind's body, heads included (Northern Woods, p8).
   const tone = carpet.colonyTone, body = k.body && tone ? {gain: k.body.gain * tone.gain, sat: k.body.sat * tone.sat, head: tone.gain} : k.body;
   for (let v = 0; v < mix.length; v += 7) {
    let want = head[v] ? (k.headColour ?? look.accent) : familyColour(look, mix[v]);
    if (body && !head[v]) { const l = lum(want); want = want.map(x => Math.max(0, (l + (x - l) * body.sat) * body.gain)); }
    if (body && head[v]) want = want.map(x => x * dim[v] * (body.head ?? 1));
    assert.ok(Math.abs(c.getX(v) - want[0]) < 1e-5 && Math.abs(c.getY(v) - want[1]) < 1e-5 && Math.abs(c.getZ(v) - want[2]) < 1e-5, `${biome} ${kind}: vertex ${v} is not its family's colour`);
   }
   // Its heads are its family's: none where the family has none.
   assert.equal(head.some(Boolean), !!FAMILIES[family].head, `${biome} ${kind}: heads`);
   // Each instance carries a paint under PACK.step and its codes.
   const col = m.instanceColor.array;
   for (let k = 0; k < Math.min(m.count, 200); k++) { const u = unpackColony([col[k * 3], col[k * 3 + 1], col[k * 3 + 2]]); assert.ok(u.bloom <= PACK.bloom && u.share >= 0 && u.share <= 1 && u.paint.every(v => v >= 0 && v < PACK.step)); }
   // The shader reads its colours.
   const s = compiled(m.material);
   assert.ok(s.includes('colonyTipAt') && s.includes('bladeRoot.x,0.,bladeRoot.z'), `${biome}: the colonies' colour`);
   // Written as three declares it (r186: a vec4 whatever the vertex colours;
   // a vec3 written to it failed to compile on the card, p3c-r1).
   assert.ok(/varying vec4 vColor/.test(T.ShaderChunk.color_pars_vertex) && s.includes('vColor=vec4('), 'the colour written as three declares it');
  }
  // Two families on a landscape, two looks (or the same look only where the
  // landscape's colours say so: grassLook gives families without a table its colours).
  assert.ok(families.size >= Math.min(1, lg.families.length));
 }
});

// THE NATIVE LOOK (30 November 2026): native ground past the carpet carries
// its stand's colour in the ground's own paint (ground.js nativeFar), so no
// far stand is built on any tier -- stage C's cost Hawaii Low 5.1% of its
// frame and 1.5 to 2 s of a course's wait -- and no single scatter blade
// stands on native ground either: 0.9.24's course-wide count of
// `scatter.grass x quality.grass` is not spent at all there.
test('native ground past the carpet grows no far stand on any tier, and no blades', () => {
 for (const biome of ['hiresort', 'flpalms']) for (const q of ['high', 'low', PHONE]) {
  const {view} = build({seed: 'CARPET-W', holes: 9, biome}, TIERS[q]), bio = BIOMES[biome];
  assert.equal(named(view, 'Native stand'), null, `${biome} ${q}: a far stand`);
  const count = Math.round(bio.scatter.grass * TIERS[q].grass);
  assert.ok(view.groundBlades.drawn + view.groundBlades.natives <= count, `${biome} ${q}: more blades than 0.9.24's scatter`);
  assert.equal(view.groundBlades.drawn, 0, `${biome} ${q}: single blades on native ground`);
  assert.equal(view.groundBlades.natives, 0, `${biome} ${q}: native patches past the carpet`);
 }
});

// THE GROUND UNDER A STAND (the native look's build round): the ratio the
// ground shader paints native ground with is the one the carpet painter
// roots its blades in, both from floor.js underRatio and the landscape's
// record; and the distance tint follows the carpet's own thinning and fade.
test('the ground under a stand and the roots on it take the same under-tint, and the far tint follows the carpet\'s thinning', async () => {
 const fs = await import('node:fs');
 const text = fs.readFileSync(new URL('../src/ground.js', import.meta.url), 'utf8');
 assert.ok(text.includes('vec3 farTint=nativeUnder*mix(nativeFarTint,vec3(1.),farKeep);') && text.includes('return gt_native*farTint*'), 'the ground shader paints native ground with the under-tint and the far tint');
 assert.ok(text.includes('farKeep=(1.-(1.-nativeFarFade.w)*smoothstep(nativeFarFade.x,nativeFarFade.y,farD))*(1.-smoothstep(nativeFarFade.y,nativeFarFade.z,farD))'), 'the far tint is the carpet\'s thinning and fade, floor.js THIN');
 // (p8: the tussocks' paint is gone from every ground program.)
 assert.ok(!text.includes('nativeTussock') && !text.includes('TUSSOCK_GLSL'), 'the ground shader still paints tussocks');
 for (const biome of ['pacnw', 'seaside']) {
  const nativeFar = {under: {value: new T.Vector3(1, 1, 1)}, tint: {value: new T.Vector3(1, 1, 1)}, fade: {value: new T.Vector4()}, focus: {value: new T.Vector2()}};
  const {view} = build({seed: 'CARPET-W', holes: 9, biome}, TIERS.high, {terrain: {material: {userData: {nativeFar}}}});
  const p = view.carpetPainter, bio = BIOMES[biome], u = nativeUnder(bio);
  if (!u) { assert.deepEqual(nativeFar.under.value.toArray(), [1, 1, 1], `${biome}: no under-tint`); assert.deepEqual(nativeFar.tint.value.toArray(), [1, 1, 1]); continue; }
  const k = KINDS[floorOf(bio, 'native').key], look = p.looks.get(k.family);
  // The painter's native base is the paint's, times the shader's own ratio,
  // and that ratio is floor.js underRatio's from that paint and the leaf.
  const base = p.bases.value[1].toArray(), shader = nativeFar.under.value.toArray(), paint = base.map((b, i) => b / shader[i]);
  underRatio(paint, look.leaf, u).forEach((v, i) => assert.ok(Math.abs(shader[i] - v) < 1e-6, `${biome}: the shader's ratio is not the roots'`));
  assert.ok(shader.some(v => Math.abs(v - 1) > .01), `${biome}: no under-tint at ${u}`);
  const t = floorTier(TIERS.high);
  assert.deepEqual(nativeFar.fade.value.toArray(), [Math.min(THIN.near, t.fade[0] * .6), t.fade[0], t.fade[1], THIN.far]);
  assert.equal(nativeFar.focus.value, view.floorFocus.value, 'centred where the carpet is');
 }
});

// THE PAINT IS THE LANDSCAPE'S AND THE MAP'S (p7, the coordinator; floor.js
// NATIVE_CAP). On every landscape whose native ground grows a stand, the
// native paint as the ground draws it far from the camera -- the palette's
// native colour, times the under-tint, times the far tint, from the uniforms
// vegetation.js sets -- stays nearer the palette's native colour than the
// rough's, and moves no more than the cap of the way from the palette colour
// to the stand's leaf -- except where the owner chose green over that rule
// (floor.js OWNER_TINTED, p8, 30 November 2026): there the test records his
// choice instead, the under-tint he was shown, so it cannot drift unnoticed.
const STAND_LANDS = ['parkland', 'northwoods', 'southpines', 'pacnw', 'mountains', 'hiresort', 'flpalms', 'lowgulf', 'calcoast', 'prairie', 'dresort', 'dmountain'];
const drifts = {};
test('the owner\'s green stays at the tint he chose, on exactly the landscapes he chose it for', () => {
 assert.deepEqual(Object.keys(OWNER_TINTED).sort(), ['calcoast', 'flpalms', 'hiresort']);
 for (const [biome, under] of Object.entries(OWNER_TINTED)) {
  assert.equal(nativeUnder(BIOMES[biome]), under, `${biome}: the under-tint moved from the owner's ${under}`);
  assert.equal(floorOf(BIOMES[biome], 'native').far, .55, `${biome}: the far tint moved from the build round's .55`);
 }
});
test('native ground keeps its own colour far off: nearer its palette than the rough\'s, and under the cap toward the leaf', () => {
 const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
 for (const biome of STAND_LANDS.filter(b => !(b in OWNER_TINTED))) {
  const nativeFar = {under: {value: new T.Vector3(1, 1, 1)}, tint: {value: new T.Vector3(1, 1, 1)}, fade: {value: new T.Vector4()}, focus: {value: new T.Vector2()}};
  const {view} = build({seed: 'CARPET-W', holes: 9, biome}, TIERS.low, {terrain: {material: {userData: {nativeFar}}}});
  const bio = BIOMES[biome], k = KINDS[floorOf(bio, 'native').key], p = view.carpetPainter;
  assert.ok(floorOf(bio, 'native').key.endsWith(':stand'), `${biome}: a stand`);
  const leaf = p.looks.get(k.family).leaf, pal = p.nativePalette, rough = p.bases.value[0].toArray();
  const u = nativeFar.under.value.toArray(), far = nativeFar.tint.value.toArray();
  const drawn = pal.map((c, i) => c * u[i] * far[i]), drift = paintDrift(pal, drawn, leaf);
  drifts[biome] = drift;
  assert.ok(drift <= NATIVE_CAP + 1e-9, `${biome}: the far native paint moves ${drift.toFixed(3)} of the way to the leaf (cap ${NATIVE_CAP})`);
  assert.ok(d3(drawn, pal) < d3(drawn, rough), `${biome}: the far native paint is nearer the rough's colour than its own`);
 }
 // The numbers, for the report (RESEARCH.md).
 console.log('far native drift toward the leaf:', Object.entries(drifts).map(([b, d]) => `${b} ${d.toFixed(3)}`).join(', '));
});

// THE FINE STAND AGAIN, AND THE AIM LINE ON TOP OF IT (p8, the owner: "I
// prefer the thinner blade grasses"; "The line of cleared grasses ... Please
// make sure that does not happen"). Florida's and Hawaii's native ground grows
// the build round's continuous stand on the carpet's one material; nothing
// clears a line for the aim, so the aim line rides on the grass: the view's
// grassTopAt gives the carpet's tallest top where it crosses rough or native
// ground, 0 on a lawn and elsewhere.
test('Florida\'s and Hawaii\'s stands are fine and continuous again, and the aim line knows how tall the grass is', () => {
 for (const biome of ['flpalms', 'hiresort']) {
  const {w, view, ball, camera} = build({seed: 'CARPET-W', holes: 9, biome}), at = onRough(w, 'native');
  ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
  grow(view);
  const fn = floorOf(BIOMES[biome], 'native'), k = KINDS[fn.key];
  assert.equal(k.share, undefined, `${biome}: a cover of its own`);
  const keys = new Set(); named(view, 'Living rough').traverse(o => { if (o.isInstancedMesh && o.material?.customProgramCacheKey) keys.add(o.material.customProgramCacheKey()); });
  assert.ok([...keys].every(s => !s.includes('tussock')), `${biome}: a second carpet material`);
  // On native ground the top is the stand's tallest there; on a fairway nothing.
  // SHORT AT A TEE AND IN ITS CARRY, as grassTopAt says (vegetation.js teeFade, carryFade): a
  // native point inside either fade is held to the faded height, not to the clear stand's. Since
  // generator 118 this seed's Hawaiian Resort puts native ground in hole 7's carry (the carry fade
  // 0 there, its top 0.18 m by design; the first two points the scan meets), which the clear-stand
  // check had never met.
  const nearTee = teeFade(w), inCarry = carryFade(w);
  let natives = 0, fairway = null;
  for (let z = -w.halfZ * .6; z < w.halfZ * .6 && (natives < 20 || !fairway); z += 5) for (let x = -w.halfX * .6; x < w.halfX * .6; x += 5) {
   const s = w.surface(x, z);
   if (s === 'native' && natives < 20 && view.carpetPainter.shareAt(x, z, s) > .99) {
    const top = view.grassTopAt(x, z), t = nearTee(x, z), fade = t > 0 ? Math.min(t, inCarry(x, z)) : t;
    if (fade < 1) { assert.ok(top <= bladeHeight(fn, fade, 1) + 1e-9, `${biome}: the grass top ${top} in a tee's or carry's fade (${fade})`); continue; }
    assert.ok(top > .3 && top <= bladeHeight(fn, 1, 1) + 1e-9, `${biome}: the grass top ${top} on native ground`); natives++;
   }
   if (s === 'fairway' && !fairway) { fairway = {x, z}; assert.equal(view.grassTopAt(x, z), 0, `${biome}: grass on a fairway`); }
  }
  assert.ok(natives > 0 && fairway, `${biome}: no ground checked`);
 }
 // (Until the last five a landscape with no carpet, Prairie, had no grass top;
 // every landscape has one now, and Prairie's bluestem lifts the line.)
 const {w, view} = build({seed: 'overhaul', holes: 9, biome: 'prairie'}), at = onRough(w, 'native');
 assert.ok(view.grassTopAt(at.x, at.z) > .3, 'Prairie\'s native stand under the aim line');
});


// The colonies on Low and Phone send no more triangles than HEAD's (d3456630,
// measured 30 November 2026, seed overhaul): Parkland on a phone is the
// tightest frame measured.
test('the colonies on Low and Phone send no more triangles than before the native look', () => {
 // Southern Pines and Mountain pinned at bebdb686's (p7, counted the same way):
 // their colonies on Low were made broader, not more.
 // Southern Pines re-pinned at generator 114 (piece 6, step 10, batch (a)): it is land first now,
 // so seed overhaul is another course on other land, and the course the 88,354 was counted on no
 // longer exists; the colony code is unchanged by that step. Counted on the new course: 88,416 on
 // Low (62 more, 0.07%). (Classic Parkland's land-first course still counts under its old pin.)
 // Florida Palms and Hawaiian Resort re-pinned at generator 116 (piece 6, step 10, batches (b)
 // and (c)) the same way: land first, seed overhaul is another course, and the colony code is
 // unchanged by that step. Counted on the new courses, Low and Phone alike: Florida Palms 183,766
 // (was 227,936), Hawaiian Resort 380,674 (was 424,590) -- both fewer, so the old pins still
 // passed, but they had been counted on courses that no longer exist.
 // Florida Palms re-pinned at generator 123 (piece 6, step 10): the owner's ask of the night of 7
 // to 8 December 2026 ("for all BIOMES we let the natural land come up against the semi rough and
 // green if it wants to"; "we should not interrupt it at default settings") lays the tall grass on
 // the native ground right up to the holes, so more colonies stand there: 197,868 on Low and Phone
 // alike (was 183,766, +7.7%), and Hawaiian Resort the same way, 383,396 (was 380,674, +0.7%). The
 // colony code per colony is unchanged; what the extra costs a frame is measured by the session's
 // frame job.
 // Mountain re-pinned at generator 128 (piece 6, step 10): land first, seed overhaul is another
 // course on other land (crags at full height, the meadow and scree up to the mown grass), and the
 // colony code is unchanged by that step. Counted on the new course: 214,868 on Low (was 203,711,
 // +5.5%). What the extra costs a frame is the part's frame job.
 // Mountain and Florida Palms re-pinned at generator 133 (piece 6, part 2; 9 December 2026). The
 // colony code is unchanged; the ground under it moved. Mountain: 219,732 at generator 131 (the
 // woods set by the land, step 1: tall grass where a stand used to shade it out; +2.3% on 214,868)
 // and 221,932 at 133 (steps 3 and 4 together, not told apart: the narrower first cut and the
 // formations' edge; +3.3% in all). Florida Palms: 198,044 from generator 132 (step 3, the first
 // cut narrower in places, so the tall grass comes a little nearer; +176, 0.09%). Both were missed
 // at their own steps, whose test lists did not hold this file, and found at step 4. What the
 // extra costs a frame is the part's frame job; RESEARCH, *Ragged rock and lawn edges*.
 // Both came back down at generator 135 (the semi-rough one even width again: 132's narrower cut
 // taken out), Low and Phone alike: Florida Palms to 197,868 (its generator-123 count) and Mountain
 // to 219,732 (its generator-131 count), so the formations' edge of 133 cost it nothing here. The
 // other four read at 135: Hawaiian Resort 383,396 (its pin), Lowcountry 334,368, Classic Parkland
 // 107,038, Southern Pines 81,196 (under pins set earlier; left as they were).
 // Generator 138 (tee complexes, three times the old tees' area): Southern Pines rose to 90,208 on
 // Low and Phone alike (was pinned 88,416; +11% on its generator-135 count), past its pin, and is
 // re-pinned there: the tees moved and their surrounds with them, where its tall grass grows (not
 // traced further; the frame cost is the part's frame job). The others read under their pins:
 // Florida Palms 197,736, Hawaiian Resort 382,504, Lowcountry 336,254, Classic Parkland 107,038,
 // Mountain 215,724.
 // Generator 140 (tees set into the land: a 2.5 m collar round a complex's pad, the pads benched):
 // Florida Palms rose to 198,308 on Low (was pinned 197,868; +0.2%), re-pinned there; the cause is
 // not traced (the narrower collar is the likeliest); the colony code is unchanged; the frame cost
 // is the part's frame job.
 // Generator 144 (piece 6, part 4, step 3a: greens turned to the approach and sized by it):
 // Hawaiian Resort rose to 383,958 on Low and Phone alike (was pinned 383,396; +562, 0.15%; it
 // read 382,504 at generator 138 and passed its pin at 143, run in the frozen 143 tree), re-pinned
 // there. The colony code is unchanged; the greens, their collars and bunkers moved, and the tall
 // grass with them (not traced further). The other five read under their pins: Florida Palms
 // 197,714, Lowcountry 330,750, Classic Parkland 107,038, Southern Pines 88,772, Mountain 212,916
 // (the builder's count). What the extra costs a frame is the part's frame job.
 // Generator 147 (piece 6, part 4, steps 5 and 6: ponds in low ground, thinned): Hawaiian Resort
 // rose to 387,138 on Low (was pinned 383,958; +0.8%), re-pinned there. Traced: the frozen 146
 // tree (bench/ab/6-146-src) counts 383,578 on this course with three ponds and 115,100 m2 of
 // water; at 147 it has one pond and 95,396 m2, and the ground that was water is rough (+17,052 m2)
 // and native ground (+2,568 m2), where the tall grass grows. The colony code is unchanged.
 // Southern Pines the same way: 91,594 on Low (was pinned 90,208; the 146 tree counts 88,772, so
 // +3.2% on it), re-pinned there; three ponds and 31,316 m2 of water at 146, two and 2,392 m2 at
 // 147, the rough +20,376 m2. The other four read under their pins at 148 (the frozen tree's count
 // in brackets): Florida Palms 197,098 (197,274), Lowcountry 347,350 (332,356), Classic Parkland
 // 107,398 (107,038), Mountain 210,804 (208,916).
 // Generator 149 (piece 6, part 4, step 8: some large ponds along the fairway): Hawaiian Resort
 // rose to 391,184 on Low (was pinned 387,138; +1.0%), re-pinned there. Traced: the course's one
 // pond (hole 1) is the same size (2,772 m2 of water, the drawn size either way) but is now the
 // large kind beside the fairway, not the sited pond beside the approach, so the ground it stood
 // on at 148 is grass again, where the tall grass grows; with POND_LARGE at 0 the course is the
 // 148 course (tests/old-path-pin's pins return). The colony code is unchanged.
 // Generator 151 (pond-sharp-points: a pond's water is its rounded form, and the ground crosses its
 // level at a slope): Southern Pines rose to 91,770 on Low (was pinned 91,594; +176, +0.19%),
 // re-pinned there. The ponds' outlines moved, and with them the ground beside them where the tall
 // grass grows; the colony code is unchanged. The other five read under their pins.
 const HEAD_LOW = {flpalms: 198308, hiresort: 391184, lowgulf: 374004, parkland: 107966, southpines: 91770, mountains: 219732};
 for (const [biome, most] of Object.entries(HEAD_LOW)) for (const q of ['low', PHONE]) {
  const {view} = build({seed: 'overhaul', holes: 9, biome}, TIERS[q]);
  assert.ok(view.longGrassDrawn.triangles <= most, `${biome} ${q}: ${view.longGrassDrawn.triangles} against ${most}`);
 }
});

// FINDING C: the paint moves (a Graphics cue) and the ring, the colonies and
// the far blades are painted again.
test('when a ground cue moves, the tiles are rebuilt and the colonies and far blades repainted', () => {
 for (const settings of [PARKLAND, SEASIDE]) {
 const cues = {cueRelief: {value: 1}, cueSlope: {value: 1}, cuePatches: {value: .6}, cueShade: {value: .6}, sunDir: {value: new T.Vector3(-.6, .7, -.5).normalize()}};
 // The painter reads the terrain material's cues, as the renderer's does.
 const {w, view, ball, camera} = build(settings, TIERS.high, {terrain: {material: {userData: {cues}}}}), at = onRough(w);
 ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
 grow(view);
 const ring = () => ringTilesOf(view).filter(t => t.userData.version !== undefined && t.userData.grow);
 const long = named(view, 'Long grass').children.find(m => m.isInstancedMesh);
 const blades = []; view.group.traverse(o => { if (o.isInstancedMesh && o.material?.customProgramCacheKey?.().includes('sinkwithin')) blades.push(o); });
 const snap = m => Float32Array.from(m.instanceColor.array.subarray(0, 60));
 const before = {long: snap(long), blades: blades.map(snap)}, v0 = view.carpetPainter.version, built = ring().length;
 assert.ok(built > 0, 'no carpet tiles');
 // Nothing moved: nothing painted again.
 grow(view, 5);
 assert.equal(view.carpetPainter.version, v0);
 // The Graphics panel's patches and shade turned off.
 cues.cuePatches.value = 0; cues.cueShade.value = 0;
 grow(view, 400);
 assert.equal(view.carpetPainter.version, v0 + 1, 'the move was not seen');
 assert.ok(ring().length >= built && ring().every(t => t.userData.version === v0 + 1), 'a tile kept the old paint');
 assert.notDeepEqual(snap(long), before.long, 'the colonies kept the old paint');
 // Parkland's rough is lawn and its native ground grows no far stand (the
 // native look): no far blades to repaint. Seaside's rough is fescue and
 // still draws them course-wide: every one of its far blade meshes painted
 // again (p7: this check went missing when Parkland stopped drawing any).
 if (settings === PARKLAND) assert.equal(blades.length, 0, 'far blades on a lawn landscape');
 else {
  assert.ok(blades.length > 0, 'Seaside draws no far blades');
  blades.forEach((m, i) => assert.notDeepEqual(snap(m), before.blades[i], 'a far blade mesh kept the old paint'));
 }
 assert.ok(view.carpetPainter.repaints.length > 0, 'nothing repaints the colonies');
 // The sun turned past the step paints again; a small turn does not.
 const sun = cues.sunDir.value, turn = deg => { const t = Math.atan2(sun.z, sun.x) + deg * Math.PI / 180, l = Math.hypot(sun.x, sun.z); sun.set(Math.cos(t) * l, sun.y, Math.sin(t) * l); };
 turn(1); grow(view, 3); assert.equal(view.carpetPainter.version, v0 + 1, 'a 1 degree turn repainted');
 turn(5); grow(view, 3); assert.equal(view.carpetPainter.version, v0 + 2, 'a 6 degree turn did not');
 }
});

// FINDING B: a free camera keeps the ring at its own feet.
test('in free flight the ring stays with the camera, whatever the ball', () => {
 const {w, view, ball, camera} = build(PARKLAND), at = onRough(w);
 ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 30, w.height(at.x, at.z) + 9, at.z);
 view.config.mode = 'free';
 grow(view, 60);
 assert.ok(Math.hypot(view.floorFocus.value.x - camera.position.x, view.floorFocus.value.y - camera.position.z) < 1, 'the ring went to the ball');
 view.config.mode = 'play';
 grow(view, 60);
 assert.ok(Math.hypot(view.floorFocus.value.x - at.x, view.floorFocus.value.y - at.z) < 1, 'a play camera\'s ring is not on the ball');
});
