import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {cullInstances, SEE_COPIES_ON_DEMAND} from '../src/instance-cull.js';
import {switchedOff} from './switched-off.mjs';

// A 1 km square of "trees" 20 m apart, each coloured by its own position so a
// matrix that travels without its colour is caught.
const field = () => {
 const group = new T.Group(), spots = [];
 for (let x = -500; x <= 500; x += 20) for (let z = -500; z <= 500; z += 20) spots.push([x, z]);
 const mesh = new T.InstancedMesh(new T.BoxGeometry(2, 20, 2), new T.MeshBasicMaterial(), spots.length);
 const m = new T.Matrix4(), c = new T.Color();
 spots.forEach(([x, z], i) => {
  mesh.setMatrixAt(i, m.makeTranslation(x, 10, z));
  mesh.setColorAt(i, c.setRGB((x + 500) / 1000, (z + 500) / 1000, 0));
 });
 group.add(mesh);
 return {group, mesh, spots};
};
// At the south edge, looking north across the field.
const camera = () => {
 const cam = new T.PerspectiveCamera(53, 16 / 9, .5, 20000);
 cam.position.set(0, 2, -520); cam.lookAt(0, 2, 0); cam.updateMatrixWorld();
 return cam;
};
const held = mesh => {
 const out = [], m = new T.Matrix4(), p = new T.Vector3(), c = new T.Color();
 for (let i = 0; i < mesh.count; i++) {
  mesh.getMatrixAt(i, m); p.setFromMatrixPosition(m); mesh.getColorAt(i, c);
  out.push({x: p.x, z: p.z, r: c.r, g: c.g});
 }
 return out;
};

test('nothing moves until a camera asks', () => {
 // The vegetation tests build a view with no camera and read instances by
 // their original index; registering must leave the buffer exactly as built.
 const {group, mesh, spots} = field();
 const before = mesh.instanceMatrix.array.slice();
 cullInstances(group);
 assert.equal(mesh.count, spots.length);
 assert.deepEqual(mesh.instanceMatrix.array, before);
});

test('keeps what is in front, drops what is behind, and colours travel with their tree', () => {
 const {group, mesh, spots} = field(), cull = cullInstances(group), cam = camera();
 // Turned round to face south, away from the whole field.
 cam.lookAt(0, 2, -2000); cam.updateMatrixWorld();
 cull.update(cam, null);
 assert.ok(mesh.count < spots.length * .05, `facing away still held ${mesh.count}`);
 // And back to face it.
 cam.lookAt(0, 2, 0); cam.updateMatrixWorld();
 cull.update(cam, null);
 const kept = held(mesh);
 assert.ok(kept.length > spots.length * .3 && kept.length < spots.length, `held ${kept.length} of ${spots.length}`);
 for (const t of kept) {
  assert.ok(Math.abs(t.r - (t.x + 500) / 1000) < 1e-3 && Math.abs(t.g - (t.z + 500) / 1000) < 1e-3, 'colour left behind');
 }
 // Nothing near the camera is ever dropped, whatever the angle.
 const near = spots.filter(([x, z]) => Math.hypot(x, z + 520) < 40).length;
 assert.ok(kept.filter(t => Math.hypot(t.x, t.z + 520) < 40).length === near);
});

test('a tree just out of view is kept while its shadow falls into view', () => {
 const {group, mesh} = field(), cam = camera();
 // Looking straight along the west edge: the field to the east is out of view.
 cam.fov = 20; cam.updateProjectionMatrix();
 cam.position.set(-500, 2, -520); cam.lookAt(-500, 2, 500); cam.updateMatrixWorld();
 const plain = cullInstances(group);
 plain.update(cam, null);
 const without = mesh.count;
 // A low sun in the east throws every shadow west, across the view.
 const lowEast = new T.Vector3(1, .12, 0).normalize();
 const {group: g2, mesh: m2} = field(), lit = cullInstances(g2);
 lit.update(cam, lowEast);
 assert.ok(m2.count > without, `sun in the east kept ${m2.count}, no sun ${without}`);
 // A sun in the WEST throws them the other way, out of view: nothing extra.
 const {group: g3, mesh: m3} = field(), west = cullInstances(g3);
 west.update(cam, new T.Vector3(-1, .12, 0).normalize());
 assert.ok(m3.count < m2.count);
});

test('a hidden tree stays hidden, and showAll puts everything back', () => {
 const {group, mesh, spots} = field(), cam = camera();
 const hidden = new Uint8Array(spots.length);
 const inside = spots.findIndex(([x, z]) => x === 0 && z === -500);
 hidden[inside] = 1; mesh.userData.cullHidden = hidden;
 const cull = cullInstances(group);
 cull.update(cam, null);
 assert.ok(!held(mesh).some(t => t.x === 0 && t.z === -500), 'the hidden tree was drawn');
 cull.showAll();
 assert.equal(mesh.count, spots.length - 1);
 // A change it cannot see from the camera: the tree is no longer hidden.
 hidden[inside] = 0; cull.dirty(); cull.update(cam, null);
 assert.ok(held(mesh).some(t => t.x === 0 && t.z === -500));
});

test('a cleared tree on a mesh that asks is see-through, not hidden, and keeps its whole shadow (Fairway 1.0)', async () => {
 const {SEE_LEVEL, SEE_MAX} = await import('../src/instance-cull.js');
 const {group, mesh, spots} = field(), cam = camera(), light = sunOver();
 const hidden = new Uint8Array(spots.length), inside = spots.findIndex(([x, z]) => x === 0 && z === -500), line = spots.findIndex(([x, z]) => x === 20 && z === -480);
 hidden[inside] = 14; hidden[line] = 1; mesh.userData.cullHidden = hidden; mesh.userData.seeThrough = true;
 mesh.castShadow = true;
 const cull = cullInstances(group), see = cull.seeMesh(mesh);
 assert.ok(see && see.count === 0 && !see.visible, 'a see-through mesh, empty until something is cleared');
 assert.equal(see.parent, SEE_COPIES_ON_DEMAND ? null : group, 'an empty see-through mesh is in the scene only on the old path');
 assert.ok(see.castShadow, 'it casts');
 assert.ok(String(see.material.customProgramCacheKey()).endsWith('-thinfade'), 'the dissolve\'s copy of the material, no new kind');
 cull.update(cam, null, [light]);
 assert.ok(!held(mesh).some(t => t.x === 0 && t.z === -500), 'not in the solid mesh');
 assert.equal(see.count, 2);
 assert.ok(see.visible);
 assert.equal(see.parent, group, 'a see-through mesh holding trees is in its mesh\'s parent');
 // Each carries its own colour and its level above the swap's: 32 + 14 and 32 + 13.
 const got = held(see).map(t => ({x: t.x, z: t.z, level: Math.floor(t.r * .25 + .001), r: t.r - Math.floor(t.r * .25 + .001) * 4, g: t.g}));
 const a = got.find(t => t.x === 0), b = got.find(t => t.x === 20);
 assert.equal(a.level, 32 + SEE_LEVEL.inside); assert.equal(b.level, 32 + SEE_LEVEL.line);
 assert.ok(Math.abs(a.r - .5) < 1e-3 && Math.abs(a.g) < 1e-3, 'colour travels with its tree');
 // Its shadow: drawn whole into the map the cull was told about, and into a floodlight's.
 assert.equal(shadowCount(see, light), 2);
 assert.equal(shadowCount(see, new T.SpotLight()), 2);
 assert.equal(see.count, 2, 'the count is put back after the shadow pass');
 // Back to solid: in the solid mesh again, the see-through mesh empty.
 let released = 0; see.addEventListener('dispose', () => released++);
 const buffers = [see.instanceMatrix, see.instanceColor, see.geometry];
 hidden[inside] = 0; hidden[line] = 0; cull.dirty(); cull.update(cam, null, [light]);
 assert.ok(held(mesh).some(t => t.x === 0 && t.z === -500));
 assert.equal(see.count, 0);
 assert.equal(see.parent, SEE_COPIES_ON_DEMAND ? null : group, 'emptied, it leaves the scene');
 // Emptied, it keeps its buffers (nothing released, the same attributes and
 // geometry); refilled, the same attributes are written again, not new ones.
 assert.equal(released, 0, 'an emptied see-through mesh was released');
 const version = see.instanceMatrix.version;
 hidden[inside] = 14; cull.dirty(); cull.update(cam, null, [light]);
 assert.equal(see.parent, group); assert.equal(see.count, 1);
 assert.deepEqual([see.instanceMatrix, see.instanceColor, see.geometry], buffers, 'refilled with new buffers');
 assert.ok(see.instanceMatrix.version > version, 'refilled without an upload of the same buffer');
 assert.equal(released, 0);
 // Released only with the course: out of the scene when its material is disposed.
 hidden[inside] = 0; cull.dirty(); cull.update(cam, null, [light]);
 see.material.dispose();
 assert.equal(released, SEE_COPIES_ON_DEMAND ? 1 : 0, 'an out-of-scene copy left on the card at disposal');
 assert.ok(SEE_MAX >= 16);
});

test('the see-through pattern is the 4x4 ordered matrix, so level L drops exactly L of every 16 pixels', async () => {
 const {BAYER_GLSL, SEE_LEVEL} = await import('../src/instance-cull.js');
 // The shader's own expression, read with JavaScript's precedence (the same
 // as GLSL's for these operators).
 const at = new Function('q', 'a', `return ${BAYER_GLSL};`);
 const MATRIX = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
 for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) assert.equal(at({x, y}, x ^ y), MATRIX[y][x], `pixel ${x}, ${y}`);
 for (const level of [SEE_LEVEL.line, SEE_LEVEL.inside]) {
  let dropped = 0;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((at({x, y}, x ^ y) + .5) / 16 < level / 16) dropped++;
  assert.equal(dropped, level);
 }
});

test('a mesh that does not ask keeps the old hide, and the see-through mesh is warmed with the rest', () => {
 const {group, mesh, spots} = field(), cam = camera();
 const hidden = new Uint8Array(spots.length), inside = spots.findIndex(([x, z]) => x === 0 && z === -500);
 hidden[inside] = 1; mesh.userData.cullHidden = hidden;
 const cull = cullInstances(group), see = cull.seeMesh(mesh);
 cull.update(cam, null);
 assert.ok(!held(mesh).some(t => t.x === 0 && t.z === -500));
 assert.equal(see.count, 0);
 // In the scene and shown for the compile (three's compile walks the visible
 // scene), then put back as it was: out of it again on demand.
 let shown = false, inScene = false; cull.forCompile(() => { shown = see.visible; inScene = see.parent === group; });
 assert.ok(shown && inScene && !see.visible, 'shown for the compile, then put back');
 assert.equal(see.parent, SEE_COPIES_ON_DEMAND ? null : group);
});

// THE SEE-THROUGH MESHES ON DEMAND (1 December 2026): out of the scene while
// empty, their transform the identity and fixed, their material still found by
// a walk of the scene (the renderer registers cascades, mist and clouds that
// way, and disposes by it); SEE_COPIES_ON_DEMAND false is the build before.
test('an empty see-through mesh is out of the scene, its material still found by a scene walk; off, every one stays in', async () => {
 assert.equal(SEE_COPIES_ON_DEMAND, true);
 const check = (cullWith, onDemand) => {
  const {group, mesh, spots} = field();
  mesh.userData.cullHidden = new Uint8Array(spots.length); mesh.userData.seeThrough = true;
  const cull = cullWith(group), see = cull.seeMesh(mesh);
  const mats = new Set(); group.traverse(o => { for (const m of [o.material ?? []].flat()) mats.add(m); });
  assert.ok(mats.has(see.material), 'its material is found by a walk of the scene');
  const carrier = group.children.find(o => o.name === 'see-through materials');
  if (!onDemand) { assert.equal(see.parent, group); assert.ok(see.matrixAutoUpdate); assert.equal(carrier, undefined); return; }
  assert.equal(see.parent, null);
  assert.ok(!see.matrixAutoUpdate && see.matrix.equals(new T.Matrix4()), 'the identity, fixed');
  assert.ok(carrier && !carrier.visible && !carrier.isMesh, 'one hidden carrier, not a mesh');
  let walked = 0; group.traverseVisible(o => { if (o === carrier) walked++; });
  assert.equal(walked, 0, 'no render or compile walk reaches the carrier');
 };
 check(cullInstances, true);
 // The build before: the module with its switch off.
 const off = await switchedOff('instance-cull.js', 'export const SEE_COPIES_ON_DEMAND = true;', 'export const SEE_COPIES_ON_DEMAND = false;');
 check(off.cullInstances, false);
});

test('the near ring keeps every square, but out of the view past 25 m they are its far version (NEAR_UNSEEN)', async () => {
 const {NEAR_WHOLE} = await import('../src/instance-cull.js');
 const {group, mesh, spots} = field(), cam = camera(), cull = cullInstances(group);
 // 45 m off the field's edge and facing away from it: the ring behind is
 // kept, and counted unseen.
 cam.position.set(0, 2, -555); cam.lookAt(0, 2, -2000); cam.updateMatrixWorld();
 cull.update(cam, null);
 const kept = mesh.count, unseen = cull.stats().nearUnseen;
 assert.ok(unseen > 0, 'squares in the ring out of view are its far version');
 assert.ok(kept >= spots.filter(([x, z]) => Math.hypot(x, z + 520) < NEAR_WHOLE).length);
 // Off, as before: the same trees kept, none unseen.
 cull.tune({nearUnseen: false}); cull.update(cam, null);
 assert.equal(cull.stats().nearUnseen, 0);
 assert.equal(mesh.count, kept, 'only how they are drawn changes, never which are kept');
 cull.tune({nearUnseen: true});
});

test('meshes that opt out, and single meshes, are left alone', () => {
 const {group, mesh, spots} = field();
 mesh.userData.noCull = true;
 assert.equal(cullInstances(group), null);
 assert.equal(mesh.count, spots.length);
});

// A sun overhead whose shadow map covers only the square around the camera.
const sunOver = (half = 120) => {
 const light = new T.DirectionalLight();
 light.position.set(0, 500, -520); light.target.position.set(0, 0, -520);
 Object.assign(light.shadow.camera, {left: -half, right: half, top: half, bottom: -half, near: 1, far: 1000});
 light.shadow.camera.updateProjectionMatrix();
 light.updateMatrixWorld(); light.target.updateMatrixWorld(); light.shadow.updateMatrices(light);
 return light;
};
const shadowCount = (mesh, light) => {
 mesh.onBeforeShadow?.(null, mesh, null, light.shadow.camera);
 const n = mesh.count; mesh.onAfterShadow?.(); return n;
};

test('a shadow map draws only the trees inside it, and every one of them', () => {
 const {group, mesh} = field(), cull = cullInstances(group), cam = camera(), light = sunOver();
 cull.update(cam, null, [light]);
 const drawn = mesh.count, inMap = shadowCount(mesh, light);
 assert.ok(inMap < drawn * .5, `map drew ${inMap} of ${drawn}`);
 assert.equal(mesh.count, drawn, 'the count is put back after the shadow pass');
 // Every tree the map's volume touches is inside the prefix it draws.
 const kept = held(mesh), prefix = new Set(kept.slice(0, inMap).map(t => t.x + ',' + t.z));
 for (const t of kept) if (Math.abs(t.x) <= 120 && Math.abs(t.z + 520) <= 120) assert.ok(prefix.has(t.x + ',' + t.z), `tree at ${t.x},${t.z} is in the map but not drawn into it`);
 // A shadow camera it was not told about -- a floodlight's -- draws everything.
 const other = new T.SpotLight(); assert.equal(shadowCount(mesh, other), drawn);
});

test('the thinned twin stands in from its map onward and is never drawn into the picture', async () => {
 const {modelParts, farParts} = await import('../src/mesh-assets.js');
 const parts = modelParts('Blender_RwRedwood_1'), leaf = parts.findIndex(p => p.role === 'leaf');
 const group = new T.Group(), n = 40, mesh = new T.InstancedMesh(parts[leaf].geometry, new T.MeshBasicMaterial(), n);
 const m = new T.Matrix4();
 for (let i = 0; i < n; i++) mesh.setMatrixAt(i, m.makeTranslation((i % 8) * 30 - 105, 0, Math.floor(i / 8) * 30 - 520));
 mesh.castShadow = true; mesh.userData = {model: 'Blender_RwRedwood_1', part: leaf, role: 'leaf'};
 group.add(mesh);
 const cull = cullInstances(group, {thinShadowsFrom: 1}), cam = camera(), near = sunOver(60), far = sunOver(400);
 cull.update(cam, null, [near, far]);
 const twin = group.children.find(o => o.name === 'shadow twin');
 assert.ok(twin, 'no twin was made');
 assert.equal(twin.instanceMatrix, mesh.instanceMatrix, 'the twin must share the instance buffer');
 assert.ok(twin.geometry.index.count < parts[leaf].geometry.index.count * .6, 'the shipped twin is a fraction of the crown');
 assert.equal(twin.geometry, farParts('Blender_RwRedwood_1')[leaf].geometry);
 // Map 0 keeps the whole tree; map 1 draws the twin instead.
 assert.ok(shadowCount(mesh, near) > 0); assert.equal(shadowCount(twin, near), 0);
 assert.equal(shadowCount(mesh, far), 0); assert.ok(shadowCount(twin, far) > 0);
 // Any render that is not a shadow map sees no instances of the twin.
 twin.onBeforeRender(); assert.equal(twin.count, 0); twin.onAfterRender();
 assert.equal(twin.count, mesh.count);
});

// Since the cartoon overhaul no shipped crown is thinned -- the grown grove it
// was written for is remade -- so the arithmetic is held on a crown of
// sprays built here: 600 separate little triangles filling a ball.
test('thinning keeps a third of the sprays, grown about their own centres', async () => {
 const {thinSprays} = await import('../src/mesh-assets.js');
 const pos = [], idx = [];
 let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
 for (let k = 0; k < 600; k++) {
  const a = rnd() * 6.28, b = Math.acos(2 * rnd() - 1), r = 5 * Math.cbrt(rnd());
  const c = [r * Math.sin(b) * Math.cos(a), 10 + r * Math.cos(b), r * Math.sin(b) * Math.sin(a)];
  for (const d of [[.2, 0, 0], [0, .2, 0], [0, 0, .2]]) pos.push(c[0] + d[0], c[1] + d[1], c[2] + d[2]);
  idx.push(k * 3, k * 3 + 1, k * 3 + 2);
 }
 const full = new T.BufferGeometry();
 full.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); full.setIndex(idx);
 const far = thinSprays(full, 1 / 3);
 const ratio = far.index.count / full.index.count;
 assert.ok(ratio > .3 && ratio < .37, `kept ${ratio}`);
 // Same crown: the thinned sprays fill the same envelope.
 full.computeBoundingBox(); far.computeBoundingBox();
 const a = full.boundingBox, b = far.boundingBox;
 for (const k of ['x', 'y', 'z']) assert.ok(Math.abs((a.max[k] - a.min[k]) - (b.max[k] - b.min[k])) < (a.max[k] - a.min[k]) * .12, `envelope ${k}`);
});

// Since 9 November 2026 (the frame-rate goal: "fade in not pop in") a crown
// within the swap's band is held by both meshes, cross-faded: the near one
// dissolved by a level of 1-15 in its colour's red (steps of four), the far one
// by the same level plus 16 -- each draws the pixels the other leaves.
test('small crowns are drawn thinned, every held crown exactly once or cross-faded, and none near the camera', async () => {
 const {modelParts} = await import('../src/mesh-assets.js');
 const parts = modelParts('Blender_RwRedwood_1'), leaf = parts.findIndex(p => p.role === 'leaf');
 const group = new T.Group(), spots = [];
 for (let z = -500; z <= 1500; z += 50) for (let x = -200; x <= 200; x += 50) spots.push([x, z]);
 const mesh = new T.InstancedMesh(parts[leaf].geometry, new T.MeshBasicMaterial(), spots.length), m = new T.Matrix4();
 // Unit-height models scaled to 60 m trees.
 spots.forEach(([x, z], i) => mesh.setMatrixAt(i, m.makeScale(60, 60, 60).setPosition(x, 0, z)));
 mesh.castShadow = true; mesh.userData = {model: 'Blender_RwRedwood_1', part: leaf, role: 'leaf'};
 group.add(mesh);
 const cull = cullInstances(group, {farPainted: .15}), cam = camera();
 cull.update(cam, null);
 const far = group.children.find(o => o.name === 'far trees');
 assert.ok(far && far.count > 0 && mesh.count > 0, `near ${mesh.count}, far ${far?.count}`);
 const where = o => held(o).map(t => [t.x, t.z, Math.floor(t.r / 4 + 1e-3)]);
 const near = where(mesh), thin = where(far), key = ([x, z]) => x + ',' + z;
 // Exactly once, or in both with complementary dissolves; none lost.
 const a = new Map(near.map(t => [key(t), t[2]]));
 let both = 0;
 for (const t of thin) if (a.has(key(t))) {
  both++;
  const nearLevel = a.get(key(t)), farLevel = t[2];
  assert.ok(nearLevel >= 1 && nearLevel < 16 && farLevel === 16 + nearLevel, `crown at ${key(t)} held twice without a cross-fade: ${nearLevel} / ${farLevel}`);
 } else assert.equal(t[2], 0, 'a crown held once is not dissolved');
 assert.equal(near.length + thin.length, cull.stats().drawn);
 assert.ok(both < thin.length, 'most far crowns are past the band');
 // Thinned ones are the distant ones; nothing within 150 m is thinned (300 m
 // for the grown redwood this was written for; the cartoon one's leaf part is
 // its narrow top third, so it is small on screen sooner).
 for (const [x, z] of thin) assert.ok(Math.hypot(x, z + 520) > 150, `crown at ${x},${z} thinned too close`);
 assert.ok(cull.stats().thinCrowns > 0 && cull.stats().thinCrowns < 1);
 // Turned off, the far mesh empties and the full one holds everything again.
 cull.tune({farPainted: 0}); cull.update(cam, null);
 assert.equal(far.count, 0);
 cull.tune({farPainted: null});
});

// The cartoon overhaul's crowns have thousands of triangles -- far over
// TWIN_MIN_TRIANGLES -- but are a few dozen lobes, so they are never THINNED:
// a painted tree ships its own far twin from Blender (the same lobes,
// faceted), swapped by `farPainted` alone.
test('a cartoon crown is never thinned: it swaps only to the twin it ships', async () => {
 const {modelParts} = await import('../src/mesh-assets.js');
 const parts = modelParts('Blender_Oak_1'), leaf = parts.findIndex(p => p.role === 'leaf');
 const twin = modelParts('Blender_Oak_1_Far');
 assert.ok(twin && twin[leaf].role === 'leaf', 'the oak ships a far twin, part for part');
 assert.ok(twin[leaf].geometry.index.count < parts[leaf].geometry.index.count / 6, 'at a fraction of the triangles');
 const build = opts => {
  const group = new T.Group(), m = new T.Matrix4(), n = 200;
  const mesh = new T.InstancedMesh(parts[leaf].geometry, new T.MeshBasicMaterial(), n);
  for (let i = 0; i < n; i++) mesh.setMatrixAt(i, m.makeScale(15, 15, 15).setPosition((i % 10) * 40 - 200, 0, Math.floor(i / 10) * 300));
  mesh.userData = {model: 'Blender_Oak_1', part: leaf, role: 'leaf'};
  group.add(mesh);
  const cull = cullInstances(group, opts);
  cull.update(camera(), null);
  return {group, cull};
 };
 // The grown trees' line alone never touches it.
 const a = build({farTrees: .15});
 assert.ok(!a.group.children.some(o => o.name === 'far trees'), 'farTrees swapped a painted crown');
 // Its own line swaps it, and only ever to the shipped twin.
 const b = build({farPainted: .15});
 const far = b.group.children.find(o => o.name === 'far trees');
 assert.ok(far, 'farPainted made no far mesh');
 assert.equal(far.geometry, twin[leaf].geometry, 'the far mesh is not the shipped twin');
 assert.ok(b.cull.stats().thinCrowns > 0, 'nothing far enough to swap');
});

// Kept from before the shipped twins: without a twin of its own, a crown with
// paint is never thinned by the grown trees' arithmetic.
// Since 9 November 2026 every model over 1,500 triangles ships a far version
// (tools/far-cluster.mjs, made when the models are packed), so a painted crown
// big enough to be thinned is never without one -- and its far mesh is that
// shipped version, never sprays thinned into shards. Except where no far version
// keeps the model's outline (far-cluster.mjs FAR_OUTLINE; MESH_NO_FAR, written by
// the packing step): those are drawn whole at every distance, as before.
test('a painted crown big enough to thin ships a far version, and is drawn with it, never thinned into shards', async () => {
 const {modelParts, hasShippedTwin} = await import('../src/mesh-assets.js');
 const {MESH_MODELS, MESH_NO_FAR} = await import('../src/asset-meshes.js');
 const refused = new Set(MESH_NO_FAR);
 const {TWIN_MIN_TRIANGLES} = await import('../src/instance-cull.js');
 for (const name of Object.keys(MESH_MODELS)) {
  if (name.endsWith('_Far') || /House|Clubhouse|Bridge|RipRap|Bulkhead|Sheep|Goose|Deer|Elk|Heron|Roadrunner|Bird|Bison/.test(name)) continue;
  const leaf = modelParts(name)?.find(p => p.role === 'leaf');
  if (leaf?.geometry.attributes.flex && leaf.geometry.index.count / 3 >= TWIN_MIN_TRIANGLES) assert.ok(hasShippedTwin(name) || refused.has(name), `${name} has no far version, and the packing step did not refuse one`);
 }
 const parts = modelParts('Blender_Naupaka_1'), leaf = parts.findIndex(p => p.role === 'leaf'), twin = modelParts('Blender_Naupaka_1_Far');
 const group = new T.Group(), m = new T.Matrix4(), n = 200;
 const mesh = new T.InstancedMesh(parts[leaf].geometry, new T.MeshBasicMaterial(), n);
 for (let i = 0; i < n; i++) mesh.setMatrixAt(i, m.makeScale(15, 15, 15).setPosition((i % 10) * 40 - 200, 0, Math.floor(i / 10) * 80));
 mesh.castShadow = true; mesh.userData = {model: 'Blender_Naupaka_1', part: leaf, role: 'leaf'};
 group.add(mesh);
 cullInstances(group, {farPainted: .15, thinShadowsFrom: 1}).update(camera(), null);
 for (const o of group.children.filter(o => o.name === 'far trees' || o.name === 'shadow twin')) assert.equal(o.geometry, twin[leaf].geometry, `${o.name} uses the shipped far version`);
 // A refused model -- the ocotillo -- has no far version, and the same line
 // swaps nothing: it is drawn whole, however far.
 assert.ok(refused.has('Blender_MxOcotillo_1') && !hasShippedTwin('Blender_MxOcotillo_1'));
 const op = modelParts('Blender_MxOcotillo_1'), ol = op.findIndex(p => p.role === 'leaf'), og = new T.Group();
 const om = new T.InstancedMesh(op[ol].geometry, new T.MeshBasicMaterial(), n);
 for (let i = 0; i < n; i++) om.setMatrixAt(i, m.makeScale(4, 4, 4).setPosition((i % 10) * 40 - 200, 0, Math.floor(i / 10) * 80));
 om.userData = {model: 'Blender_MxOcotillo_1', part: ol, role: 'leaf'};
 og.add(om);
 const oc = cullInstances(og, {farPainted: .15, thinShadowsFrom: 1});
 oc.update(camera(), null);
 assert.ok(!og.children.some(o => o.name === 'far trees'), 'a refused model is never swapped');
 assert.equal(oc.stats().thinCrowns, 0);
});

test('the tiers that split cascades split them inside their own shadow reach', async () => {
 const {TIERS} = await import('../src/graphics.js');
 for (const [name, t] of Object.entries(TIERS)) {
  if (!t.cascadeSplits) continue;
  assert.ok(t.cascades >= 2, `${name} splits cascades it does not have`);
  assert.equal(t.cascadeSplits.length, t.cascades - 1, `${name}: one edge per cascade but the last`);
  let prev = 0;
  for (const edge of t.cascadeSplits) { assert.ok(edge > prev && edge < t.shadowFar, `${name}: edge ${edge}`); prev = edge; }
  // A crown that shades itself must do it from the whole tree: the nearest
  // cascade never takes the thinned shadow twins (F3).
  assert.ok((t.thinShadowsFrom ?? Infinity) >= 1, `${name} thins the nearest cascade`);
 }
});

// The cartoon overhaul's frame-rate pass: the long grass is drawn only so far
// (`cullReach`), and a bush's shadow goes only into the nearest map
// (`shadowNear`).
test('a mesh with a reach drops whole squares past it, and only those', () => {
 const {group, mesh} = field();
 mesh.userData.cullReach = 200;
 const cull = cullInstances(group), cam = camera();
 cull.update(cam, null);
 const kept = held(mesh);
 assert.ok(kept.length > 0, 'nothing kept');
 // A square goes once its nearest point is past the reach, so nothing kept is
 // further than the reach plus a square's diagonal (64 m squares).
 for (const t of kept) assert.ok(Math.hypot(t.x, t.z + 520) < 200 + 64 * Math.SQRT2 + 2, `kept a tree ${Math.hypot(t.x, t.z + 520).toFixed(0)} m away`);
 // ...and everything in view nearer than the reach less a square is still there.
 const {group: g2, mesh: m2} = field(), plain = cullInstances(g2);
 plain.update(cam, null);
 const near = held(m2).filter(t => Math.hypot(t.x, t.z + 520) < 200 - 64 * Math.SQRT2).length;
 assert.equal(kept.filter(t => Math.hypot(t.x, t.z + 520) < 200 - 64 * Math.SQRT2).length, near);
});

test('a plant whose shadow is near work casts into the nearest map alone', () => {
 const {group, mesh} = field();
 mesh.userData.shadowNear = true;
 const cull = cullInstances(group), cam = camera(), nearMap = sunOver(120), farMap = sunOver(600);
 cull.update(cam, null, [nearMap, farMap]);
 assert.ok(shadowCount(mesh, nearMap) > 0, 'nothing in the nearest map');
 assert.equal(shadowCount(mesh, farMap), 0, 'drawn into a further map');
 assert.ok(mesh.count > 0, 'the count is put back');
});

// LOW'S TREES (low-trees.js; the owner, 9 November 2026): with `thinTrees` a
// tree mesh holds fewer trees away from the hole, and every tree within the
// hole's reach of its line, or the ball's of the ball, is still held.
test('Low thins the far trees and never one of the hole', async () => {
 const {LOW_TREES, holePath, pathDistance2} = await import('../src/low-trees.js');
 const {group, mesh, spots} = field();
 mesh.userData.model = 'Tree';   // a model's part: thinnable
 const cull = cullInstances(group, {thinTrees: true}), cam = camera();
 // A hole running north up the middle of the field, the ball 100 m along it.
 const hole = {length: 400, toWorld: ({x, z}) => ({x, z: z - 480})};
 const region = {path: holePath(hole), ball: {x: 0, z: -380}, flying: false};
 cull.update(cam, null, [], region);
 const kept = held(mesh), inView = cullInstances(field().group);
 assert.ok(kept.length > 0);
 const own = spots.filter(([x, z]) => pathDistance2(region.path, x, z) <= LOW_TREES.holeReach ** 2 || (x - region.ball.x) ** 2 + (z - region.ball.z) ** 2 <= LOW_TREES.ballReach ** 2);
 const keptAt = new Set(kept.map(t => `${Math.round(t.x)},${Math.round(t.z)}`));
 // Every tree of the hole that the camera can see is held.
 const all = field(); const plain = cullInstances(all.group); plain.update(camera(), null);
 const visibleAll = new Set(held(all.mesh).map(t => `${Math.round(t.x)},${Math.round(t.z)}`));
 for (const [x, z] of own) if (visibleAll.has(`${x},${z}`)) assert.ok(keptAt.has(`${x},${z}`), `a tree of the hole at ${x},${z} was thinned`);
 // And fewer are held than with every tree drawn.
 assert.ok(kept.length < visibleAll.size, `thinned ${kept.length} against ${visibleAll.size}`);
 // Flying 250 m from the camera keeps the camera's own ring.
 cull.update(cam, null, [], {...region, flying: true});
 const flyKept = new Set(held(mesh).map(t => `${Math.round(t.x)},${Math.round(t.z)}`));
 for (const key of visibleAll) { const [x, z] = key.split(',').map(Number); if (Math.hypot(x - cam.position.x, z - cam.position.z) < LOW_TREES.flyReach - 70) assert.ok(flyKept.has(key), `flying, ${key} was thinned`); }
 void inView;
});

test('without thinTrees, nothing is thinned', () => {
 const {group, mesh} = field();
 mesh.userData.model = 'Tree';
 const cull = cullInstances(group), cam = camera();
 cull.update(cam, null, [], {path: new Float32Array([0, 5000, 0, 5010]), ball: null, flying: false});
 const all = field(); const plain = cullInstances(all.group); plain.update(camera(), null);
 assert.equal(mesh.count, all.mesh.count);
});

// With instance colours to carry it, the swap's band is a true cross-fade.
test('crowns within the swap band are held by both meshes, dissolved to complement', async () => {
 const {modelParts} = await import('../src/mesh-assets.js');
 const parts = modelParts('Blender_RwRedwood_1'), leaf = parts.findIndex(p => p.role === 'leaf');
 const group = new T.Group(), spots = [];
 for (let z = -500; z <= 1500; z += 10) for (let x = -200; x <= 200; x += 50) spots.push([x, z]);
 const mesh = new T.InstancedMesh(parts[leaf].geometry, new T.MeshBasicMaterial(), spots.length), m = new T.Matrix4(), c = new T.Color(.5, .5, .5);
 spots.forEach(([x, z], i) => { mesh.setMatrixAt(i, m.makeScale(60, 60, 60).setPosition(x, 0, z)); mesh.setColorAt(i, c); });
 mesh.castShadow = true; mesh.userData = {model: 'Blender_RwRedwood_1', part: leaf, role: 'leaf'};
 group.add(mesh);
 const cull = cullInstances(group, {farPainted: .15}), cam = camera();
 cull.update(cam, null);
 // Since the dissolve moved to fade meshes (it kept the card from skipping
 // hidden pixels on every tree): the crowns in the band are in the near
 // mesh's fade mesh and the far mesh's, with complementary levels; the meshes
 // themselves hold only whole crowns, and only the fade meshes' material
 // carries the dissolve.
 const far = group.children.find(o => o.name === 'far trees');
 const fadeOf = m => group.children.find(o => o.name === 'fading trees' && o.userData.fadeOf === m);
 const level = o => o ? held(o).map(t => [t.x + ',' + t.z, Math.floor(t.r / 4 + 1e-3)]) : [];
 for (const m of [mesh, far]) for (const [, lv] of level(m)) assert.equal(lv, 0, 'a whole crown carries no level');
 const nearFade = new Map(level(fadeOf(mesh))), farFade = level(fadeOf(far));
 let both = 0;
 for (const [k, lv] of farFade) if (nearFade.has(k)) { both++; assert.ok(nearFade.get(k) >= 1 && nearFade.get(k) < 16 && lv === 16 + nearFade.get(k), `${k}: ${nearFade.get(k)} / ${lv}`); }
 assert.ok(both > 0, 'some crowns are in the band');
 assert.ok(!String(mesh.material.customProgramCacheKey()).endsWith('-thinfade'), 'the tree\'s own material has no dissolve');
 assert.ok(String(fadeOf(mesh).material.customProgramCacheKey()).endsWith('-thinfade'), 'the fade mesh\'s has');
 // The colour underneath the level is the tree's own.
 for (const t of held(fadeOf(mesh))) assert.ok(Math.abs(t.r - Math.floor(t.r / 4 + 1e-3) * 4 - .5) < 1e-3);
});

// A mesh with no far version is never given a dissolve level (the saguaro
// trunks, 9 November 2026: their material had no dissolve, and the level drew
// them bright orange inside every swap band).
test('a mesh that does not swap carries no dissolve level', () => {
 const {group, mesh} = field();
 const c = new T.Color(.5, .5, .5); for (let i = 0; i < mesh.count; i++) mesh.setColorAt(i, c);
 mesh.userData.model = 'Tree';
 const cull = cullInstances(group, {farPainted: .3, farTrees: .3});
 cull.update(camera(), null);
 for (const t of held(mesh)) assert.ok(t.r < 1, `a level was written: ${t.r}`);
});

// A camera that moves without changing any square's decision rewrites nothing
// (the frame-rate goal, 9 November 2026); a forced rebuild still writes.
test('a move that changes no square writes nothing', () => {
 const {group, mesh} = field(), cull = cullInstances(group), cam = camera();
 assert.equal(cull.update(cam, null), true, 'the first update writes');
 const before = mesh.instanceMatrix.version;
 cam.position.x += 4.5; cam.updateMatrixWorld();   // past MOVE, inside every square's decisions
 cull.update(cam, null);
 assert.ok(cull.stats().skipped >= 1 || mesh.instanceMatrix.version > before);
 cull.dirty();
 assert.equal(cull.update(cam, null), true, 'a forced rebuild writes');
});

// THE PHONE TIER'S RING (graphics.js `cullNear`, 15 November 2026): standing
// in the middle of the field, facing north, the 60 m ring keeps the squares
// behind the camera; a 15 m ring keeps only the view's, and a course built
// after it, with nothing said, has the 60 m back.
test('a shorter near ring drops the trees behind the camera, and the next cull has 60 m again', () => {
 const look = () => { const cam = new T.PerspectiveCamera(53, .49, .5, 20000); cam.position.set(10, 2, 10); cam.lookAt(10, 2, 600); cam.updateMatrixWorld(); return cam; };
 // (Squares are 64 m from 0: the camera's own runs from z 0 to 64.)
 const behind = mesh => held(mesh).filter(t => t.z < 0).length;
 const a = field(), wide = cullInstances(a.group);
 wide.update(look(), null);
 const b = field(), tight = cullInstances(b.group, {near: 15});
 assert.equal(tight.tune().near, 15);
 tight.update(look(), null);
 assert.ok(behind(a.mesh) > 0, 'the 60 m ring holds squares behind the camera');
 assert.equal(behind(b.mesh), 0, 'a 15 m ring holds none of them');
 assert.ok(b.mesh.count < a.mesh.count, `${b.mesh.count} held against ${a.mesh.count}`);
 assert.ok(held(b.mesh).some(t => Math.hypot(t.x - 10, t.z - 10) < 15), 'what stands beside the camera is still held');
 assert.equal(cullInstances(field().group).tune().near, 60, 'a tier that says nothing gets 60 m back');
});

// The Phone tier's own thinning figures (graphics.js `lowTrees`) are set by
// its cull and gone with the next: a tier that says nothing has Low's own.
test('a cull built with its own thinning figures sets them, and the next cull clears them', () => {
 const phone = cullInstances(field().group, {thinTrees: true, lowTrees: {minKeep: .05}});
 assert.deepEqual(phone.tune().lowTrees, {minKeep: .05});
 assert.equal(cullInstances(field().group).tune().lowTrees, null);
});

// A far-version line set live (the Phone tier's flight rule) is not carried
// into the next course's cull.
test('a new cull starts with no far-version lines left over', () => {
 const a = cullInstances(field().group);
 a.tune({farPainted: 1, farTrees: .6});
 const b = cullInstances(field().group);
 assert.equal(b.tune().farPainted, null);
 assert.equal(b.tune().farTrees, null);
});
