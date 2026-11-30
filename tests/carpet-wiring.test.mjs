import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {world} from './worlds.mjs';
import {addVegetation, farBladeReach, FAR_BLADE_REACH} from '../src/vegetation.js';
import {TIERS} from '../src/graphics.js';
import {floorTier, decorFade, decorRange, KINDS, tipRatio, FAMILIES, PACK, carpetOf, colonyKind, colonyBudget, familyColour, unpackColony} from '../src/floor.js';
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

const SEASIDE = {seed: 'DUNE-7', holes: 9, biome: 'seaside'}, PARKLAND = {seed: 'CARPET-W', holes: 9, biome: 'parkland'};

test('every material the carpet patches compiles, with floor.js\'s own text in it', () => {
 for (const settings of [SEASIDE, PARKLAND]) {
  const {w, view, ball, camera} = build(settings), at = onRough(w);
  ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
  grow(view);
  const rough = named(view, 'Living rough'), long = named(view, 'Long grass');
  const ring = materialsOf(rough).concat(view.lazyMaterials), shaders = [...new Set(ring)].map(compiled);
  assert.ok(shaders.some(s => s.includes('floorClearAt(carpetAt,cameraPosition,floorClear,floorAim)') && s.includes('carpetFar=distance(carpetAt.xz,floorFocus)')), `${settings.biome}: the carpet's clearance and fade`);
  const colony = materialsOf(long).map(compiled);
  assert.ok(colony.length && colony.every(s => s.includes('floorClearAt(bladeAt,cameraPosition,floorClear,floorAim)')), `${settings.biome}: the colonies' clearance`);
  // The course-wide blades give way to the carpet from its centre.
  const t = floorTier(TIERS.high), blades = materialsOf(view.group).map(compiled).filter(s => s.includes('sinkRoot'));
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
 named(view, 'Living rough').children.forEach(tile => { if (tile.userData.tx !== undefined && Math.max(Math.abs(tile.userData.tx - cx), Math.abs(tile.userData.tz - cz)) === r) far++; });
 assert.ok(far > 0, `no tiles at the ring's outer row (${r} each way)`);
});

// A landscape with no carpet draws its near ring as 0.9.24 did: the camera's
// 28-48 m. (Every landscape with heather has a carpet now; the Prairie's
// tufts and long-grass clumps are the old ring's.)
test('a landscape with no carpet keeps the old ring\'s text exactly', () => {
 const {view} = build({seed: 'DUNE-7', holes: 9, biome: 'prairie'});
 const near = view.lazyMaterials.map(compiled);
 assert.ok(near.length && near.every(s => s.includes('float grassFade=1.-smoothstep(28.,48.,distance(mvPosition.xz,cameraPosition.xz));')), 'the old ring\'s fade moved');
 assert.ok(near.every(s => !s.includes('floorFocus')));
 const heath = named(view, 'Far heath');
 if (heath) assert.ok(/heathStand=smoothstep\(28\.0,48\.0,heathD\)/.test(compiled(heath.material)));
 assert.equal(view.carpetPainter, null);
});

// FINDING E: Parkland's native ground grows its leading family's stand (tall
// fescue, since stage C); its tips are worked out against the native's base,
// not the green rough's, each blade at its own point on the family's run.
test('Parkland\'s native stand is tipped against the native ground', () => {
 const {view} = build(PARKLAND);
 const p = view.carpetPainter, stand = p.tipped.filter(t => t.kind === 'grasstallfescue');
 assert.ok(stand.length && stand.every(t => t.ground === 'native'), 'a native geometry tipped against the rough');
 assert.equal(KINDS.grasstallfescue.tip, 'family');
 for (const {geo} of stand) {
  const c = geo.attributes.color, {shade, mix} = geo.userData;
  if (!mix) continue; // the far blades' geometry: one ratio, the run's middle
  let tips = 0;
  for (let v = 0; v < shade.length; v++) if (shade[v] === 1) {
   const r = p.tipFor('grasstallfescue', 'native', mix[v]);
   assert.ok(Math.abs(c.getX(v) - r[0]) < 1e-6 && Math.abs(c.getY(v) - r[1]) < 1e-6 && Math.abs(c.getZ(v) - r[2]) < 1e-6, 'the geometry carries another ratio');
   tips++;
  }
  assert.ok(tips > 0);
 }
 // Not the green rough's ratio, which ran a gold root about twice as red.
 const ratio = p.tipFor('grasstallfescue', 'native'), rough = p.tipFor('grasstallfescue', 'rough');
 assert.ok(rough[0] - ratio[0] > .2, `rough ${rough[0].toFixed(2)} against native ${ratio[0].toFixed(2)}`);
 const a = p.accent;
 assert.ok(a.r > 0 && tipRatio(KINDS.fescue, [1, 1, 1], [a.r, a.g, a.b]).length === 3);
});

// STAGE C: every carpeted landscape's colonies are its own families, each
// family a mesh a shape in its own look -- not one straw patch for all.
test('each landscape\'s colonies grow in their own families\' looks', () => {
 const LAND = ['seaside', 'parkland', 'northwoods', 'southpines', 'pacnw', 'mountains', 'hiresort', 'flpalms', 'lowgulf', 'calcoast'];
 for (const biome of LAND) {
  const {view} = build({seed: 'CARPET-W', holes: 9, biome}), bio = BIOMES[biome], lg = bio.longGrass;
  const meshes = named(view, 'Long grass').children.filter(m => m.isInstancedMesh), carpet = carpetOf(bio);
  const families = new Set(meshes.map(m => m.geometry.userData.kind));
  for (const kind of families) assert.ok(lg.families.some(([f]) => colonyKind(f) === kind), `${biome}: ${kind} is not one of its families`);
  assert.ok(meshes.length <= carpet.shapes * lg.families.length, `${biome}: ${meshes.length} meshes`);
  assert.ok(meshes.length <= colonyBudget(lg, TIERS.high, carpet).before.draws, `${biome}: more draws than the models'`);
  const looks = view.carpetPainter.looks;
  for (const m of meshes) {
   const {kind, mix, head} = m.geometry.userData, family = KINDS[kind].family, look = looks.get(family), c = m.geometry.attributes.color;
   for (let v = 0; v < mix.length; v += 7) {
    const want = head[v] ? look.accent : familyColour(look, mix[v]);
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

// STAGE C, the coordinator's sprouts: native ground past the carpet is the
// family's stand, spending no more than 0.9.24's course-wide blade count, and
// no single scatter blade stands on it.
test('native ground past the carpet is its family\'s stand, within the old blade count', () => {
 for (const biome of ['hiresort', 'pacnw']) {
  const {view} = build({seed: 'CARPET-W', holes: 9, biome}), bio = BIOMES[biome];
  const stand = named(view, 'Native stand'), count = Math.round(bio.scatter.grass * TIERS.high.grass);
  assert.ok(stand && stand.count > 0, `${biome}: no native stand`);
  assert.equal(stand.geometry.userData.mix?.length > 0, true, 'the family\'s own colouring');
  assert.equal(stand.userData.cullReach, TIERS.high.longGrassReach, 'culled where the colonies are');
  assert.ok(view.groundBlades.drawn + view.groundBlades.natives <= count, `${biome}: ${view.groundBlades.drawn + view.groundBlades.natives} against ${count}`);
  assert.equal(view.groundBlades.drawn, 0, `${biome}: single blades on native ground`);
  const s = compiled(stand.material);
  assert.ok(s.includes('sinkRoot') && s.includes('float sink='), 'sunk inside the carpet and past the reach');
 }
});

// FINDING C: the paint moves (a Graphics cue) and the ring, the colonies and
// the far blades are painted again.
test('when a ground cue moves, the tiles are rebuilt and the colonies and far blades repainted', () => {
 const cues = {cueRelief: {value: 1}, cueSlope: {value: 1}, cuePatches: {value: .6}, cueShade: {value: .6}, sunDir: {value: new T.Vector3(-.6, .7, -.5).normalize()}};
 // The painter reads the terrain material's cues, as the renderer's does.
 const {w, view, ball, camera} = build(PARKLAND, TIERS.high, {terrain: {material: {userData: {cues}}}}), at = onRough(w);
 ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
 grow(view);
 const ring = () => named(view, 'Living rough').children.filter(t => t.userData.version !== undefined && t.userData.grow);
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
 assert.ok(blades.length && blades.every((m, i) => snap(m).some((v, k) => v !== before.blades[i][k])), 'the far blades kept the old paint');
 // The sun turned past the step paints again; a small turn does not.
 const sun = cues.sunDir.value, turn = deg => { const t = Math.atan2(sun.z, sun.x) + deg * Math.PI / 180, l = Math.hypot(sun.x, sun.z); sun.set(Math.cos(t) * l, sun.y, Math.sin(t) * l); };
 turn(1); grow(view, 3); assert.equal(view.carpetPainter.version, v0 + 1, 'a 1 degree turn repainted');
 turn(5); grow(view, 3); assert.equal(view.carpetPainter.version, v0 + 2, 'a 6 degree turn did not');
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
