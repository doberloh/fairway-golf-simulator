import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {world} from './worlds.mjs';
import {addVegetation} from '../src/vegetation.js';
import {TIERS, PHONE} from '../src/graphics.js';
import {THIN, THIN_SORT, THIN_HASH_GLSL, thinHash, thinAt, tileShown, tileNear, floorTier, tileRandom, carpetCell, easeValues, easeGlsl, EASE_GLSL, KINDS, floorOf, blendedPatch} from '../src/floor.js';
import {BIOMES} from '../src/biomes.js';
import {CARPET_ONE_TAP, ONE_TAP, oneTapShadow, LANE_EARLY_OUT, CLEAR_GLSL} from '../src/floor.js';
import {POINT_LIGHT_SKIP, skipDarkPointLights, applyPointLightSkip} from '../src/light-skip.js';
import {CSMShader} from 'three/addons/csm/CSMShader.js';
import {switchedOff} from './switched-off.mjs';

// THE CARPET'S PERFORMANCE PASS (1 December 2026; docs/studies/fairway-1-0/
// PERF-PLAN.md items 1, 2, 3, 5 and 6). What each change promises: the ring
// draws only patches the thinning can show, never one it would; the carpet's
// keep is worked out before the wind; the plain and the eased carpet are one
// program; a lawn landscape's scatter skips nothing it drew; a tile's meshes
// hold exactly the patches that grew.

const toon = () => ({vertexShader: T.ShaderLib.toon.vertexShader, fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}});
const compiled = m => { const s = toon(); m.onBeforeCompile(s, null); return s; };
const build = (settings, quality = TIERS.high) => {
 const w = world(settings);
 const ball = {visible: true, position: new T.Vector3()}, camera = {position: new T.Vector3()};
 const view = {world: w, style: 'cartoon', group: new T.Group(), treeInstances: [], quality, resources: [], lazyMaterials: [], standIns: [], camera, ball, config: {mode: 'play'}};
 addVegetation(view);
 return {w, view, ball, camera};
};
const onGround = (w, kind = 'rough') => {
 for (let z = -w.halfZ * .6; z < w.halfZ * .6; z += 7) for (let x = -w.halfX * .6; x < w.halfX * .6; x += 7) if (w.surface(x, z) === kind && w.surface(x - 23, z) !== 'water') return {x, z};
 throw new Error(`no ${kind}`);
};
const named = (view, name) => { let g = null; view.group.traverse(o => { if (o.name === name) g = o; }); return g; };
const carpetMeshes = view => { const out = []; named(view, 'Living rough').traverse(o => { if (o.isInstancedMesh && o.userData.thin) out.push(o); }); return out; };
// The tile a ring mesh belongs to: a record holding it (FLAT_TILES), else its group.
const tileOf = (view, m) => { const tiles = named(view, 'Living rough').userData.tiles; if (tiles) for (const t of tiles.values()) if (t.meshes.includes(m)) return t; return m.parent; };

// THE HASH, JAVASCRIPT AGAINST THE GLSL: the GLSL text run step by step as
// uint arithmetic (a 32-bit multiply wraps, a shift is logical), so the two
// are tied by the text itself, not by a copy of its constants.
const runGlsl = (x, z) => {
 const f = new Float32Array(1), u = new Uint32Array(f.buffer);
 f[0] = x; const ux = u[0]; f[0] = z; const uy = u[0];
 const body = THIN_HASH_GLSL.slice(THIN_HASH_GLSL.indexOf('{') + 1, THIN_HASH_GLSL.lastIndexOf('}')).split(';').filter(Boolean);
 let h = 0;
 const val = s => { s = s.trim(); if (s === 'h') return h; if (s === 'u.x') return ux; if (s === 'u.y') return uy; const m = s.match(/^0x([0-9a-f]+)u$/); if (m) return parseInt(m[1], 16) >>> 0; const n = s.match(/^(\d+)u$/); if (n) return Number(n[1]); throw new Error('token ' + s); };
 const expr = s => {
  s = s.trim();
  let m = s.match(/^\((.+)\^(.+)\)\*(.+)$/); if (m) return Math.imul(val(m[1]) ^ val(m[2]), val(m[3])) >>> 0;
  m = s.match(/^(.+)>>(.+)$/); if (m) return val(m[1]) >>> val(m[2]);
  return val(s);
 };
 for (const st of body) {
  if (st.startsWith('uvec2')) continue;
  let m;
  if ((m = st.match(/^uint h=(.+)$/))) h = expr(m[1]);
  else if ((m = st.match(/^h\^=(.+)$/))) h = (h ^ expr(m[1])) >>> 0;
  else if ((m = st.match(/^h=(.+)$/))) h = expr(m[1]);
  else if ((m = st.match(/^h\*=(.+)$/))) h = Math.imul(h, val(m[1])) >>> 0;
  else if ((m = st.match(/^return float\(h>>8u\)\*\(1\.\/16777216\.\)$/))) return (h >>> 8) / 16777216;
  else throw new Error('statement ' + st);
 }
 throw new Error('no return');
};

test('the thinning hash: the GLSL text and the JavaScript give the same number, spread evenly', () => {
 const buckets = new Array(10).fill(0);
 for (let i = 0; i < 20000; i++) {
  const x = (i * 37.13 % 3000) - 1500 + i * 1e-3, z = (i * 91.7 % 2400) - 1200;
  const a = thinHash(x, z), b = runGlsl(x, z);
  assert.equal(a, b, `${x}, ${z}`);
  buckets[Math.floor(a * 10)]++;
 }
 for (const n of buckets) assert.ok(Math.abs(n / 2000 - 1) < .06, `uneven: ${buckets}`);
});

test('a tile draws every patch the shader could show, and stops where it must', () => {
 for (const q of ['high', 'low', PHONE]) {
  const ft = floorTier(TIERS[q]);
  for (let trial = 0; trial < 40; trial++) {
   const tx = (trial % 7) - 3, tz = Math.floor(trial / 7) - 3, rnd = tileRandom('thin-test', tx, tz), n = 36 * 36, hs = [];
   for (let i = 0; i < n; i++) { const s = carpetCell(rnd, tx, tz, ft, i), f = new Float32Array([s.x, s.z]); hs.push({x: f[0], z: f[1], h: thinHash(f[0], f[1])}); }
   hs.sort((a, b) => a.h - b.h);
   const sorted = Float32Array.from(hs, p => p.h);
   for (const [fx, fz] of [[1.3, 2.7], [8, 8], [15.9, .1], [-20, 40]]) {
    const near = tileNear(fx, fz, tx * 16, tz * 16, (tx + 1) * 16, (tz + 1) * 16), count = tileShown(sorted, near, ft.fade), heads = tileShown(sorted, near, ft.fade, true);
    hs.forEach((p, i) => {
     const d = Math.hypot(p.x - fx, p.z - fz), shown = d < ft.fade[1] && thinAt(d, ft.fade[0], p.h) > 0;
     if (THIN_SORT && shown) assert.ok(i < count, `${q} tile ${tx},${tz} focus ${fx},${fz}: patch ${i} shown at ${d.toFixed(2)} m but past the count ${count}`);
     if (d < ft.fade[1]) assert.ok(i < heads, 'a tile with heads is cut only past the fade');
    });
    if (near > ft.fade[1] + .01) assert.equal(count, 0, 'a tile past the fade draws nothing');
   }
  }
 }
});

test('the built ring: each tile\'s patches in hash order, exactly as many as grew, drawn to the bound', () => {
 for (const [biome, q] of [['parkland', TIERS.high], ['parkland', TIERS[PHONE]], ['dmountain', TIERS.low], ['southpines', TIERS.high], ['hiresort', TIERS.high]]) {
  const {w, view, ball, camera} = build({seed: 'CARPET-W', holes: 9, biome}, q), at = onGround(w);
  ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
  for (let i = 0; i < 80; i++) view.updateGrass();
  const ft = floorTier(q), f = view.floorFocus.value, meshes = carpetMeshes(view);
  assert.ok(meshes.length > 0, biome);
  let cut = 0;
  for (const m of meshes) {
   const hs = m.userData.thin, a = m.instanceMatrix.array, n = hs.length;
   assert.equal(a.length, n * 16, `${biome}: a mesh of exactly the patches that grew`);
   assert.equal(m.instanceColor.array.length, n * 3);
   for (let i = 0; i < n; i++) {
    assert.equal(hs[i], thinHash(a[i * 16 + 12], a[i * 16 + 14]), 'the hash of the position the card reads');
    if (THIN_SORT && i) assert.ok(hs[i] >= hs[i - 1], `${biome}: in hash order`);
   }
   const {tx, tz} = tileOf(view, m).userData, near = tileNear(f.x, f.y, tx * 16, tz * 16, (tx + 1) * 16, (tz + 1) * 16);
   assert.equal(m.count, tileShown(hs, near, ft.fade, m.userData.heads));
   assert.equal(m.visible, m.count > 0);
   cut += n - m.count;
  }
  assert.ok(cut > 0, `${biome}: nothing cut`);
 }
});

test('the carpet\'s keep is worked out before the wind, and a blade it keeps none of leaves the picture', () => {
 const {w, view, ball, camera} = build({seed: 'CARPET-W', holes: 9, biome: 'parkland'}), at = onGround(w);
 ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
 for (let i = 0; i < 40; i++) view.updateGrass();
 const mats = [...new Set(carpetMeshes(view).map(m => m.material))];
 for (const m of mats) {
  const v = compiled(m).vertexShader, out = v.indexOf('if(carpetKeep<=0.){gl_Position=vec4(0.,0.,2.,1.);return;}'), wind = v.indexOf('float gust=');
  assert.ok(out > 0 && wind > out, 'the early out before the gusts');
  assert.ok(v.indexOf('float carpetKeep=') < out && v.indexOf('vec3 carpetBlade=') > wind, 'the keep first, the blade after the wind');
 }
});

test('the plain and the eased carpet are one program, with the eased numbers as before', () => {
 for (const biome of ['parkland', 'hiresort', 'dmountain', 'southpines']) {
  const {view} = build({seed: 'CARPET-W', holes: 9, biome}, TIERS.low);
  const mats = view.lazyMaterials.filter(m => String(m.customProgramCacheKey?.() ?? '').includes('-carpet-'));
  const keys = new Set(mats.map(m => m.customProgramCacheKey())), texts = new Set(mats.map(m => { const s = compiled(m); return s.vertexShader + s.fragmentShader; }));
  assert.equal(keys.size, 1, `${biome}: ${keys.size} carpet programs`);
  assert.equal(texts.size, 1, `${biome}: one program text`);
  assert.ok([...texts][0].includes(EASE_GLSL));
 }
 // The uniforms carry the numbers the text carried (easeGlsl, rounded alike).
 const lawn = KINDS.lawn, range = [9.6, 24], v = easeValues(lawn, range), text = easeGlsl(lawn, range);
 assert.ok(text.includes(`smoothstep(${v.ease[0].toFixed(3)},${v.ease[1].toFixed(3)},carpetFar)`) && text.includes(`vec3(${v.mottle.map(n => n.toFixed(3)).join(',')})`), text);
 assert.deepEqual(easeValues(null, range).ease, [0, 0, 0], 'the plain material: off');
});

test('a lawn landscape\'s scatter blades: every one the old test drew is still drawn (none)', () => {
 // The old per-blade test (vegetation.js addGroundCover) at spots on every
 // landscape with a lawn rough, against the new whole-landscape skip.
 for (const [biome, bio] of Object.entries(BIOMES)) {
  const fr = floorOf(bio, 'rough'), fn = floorOf(bio, 'native');
  if (fr?.kind !== 'lawn') continue;
  const {w, view} = build({seed: 'CARPET-W', holes: 9, biome}, TIERS.low);
  const p = view.carpetPainter, nativeFar = !!fn && fn.key !== fn.kind && !!p.nativeField;
  if (!(nativeFar || !fn || fn.kind === 'lawn' || fn.share != null)) continue;
  assert.equal(view.groundBlades.drawn, 0, `${biome}: scatter blades drawn on a lawn landscape`);
  for (let i = 0; i < 3000; i++) {
   const x = ((i * 0.6180339) % 1 - .5) * w.halfX * 1.9, z = ((i * 0.4142135) % 1 - .5) * w.halfZ * 1.9, s = w.surface(x, z), share = p.shareAt(x, z, s);
   const b = nativeFar && share > 0 ? null : blendedPatch(fr, fn, share, 1, (i * .37) % 1, (i * .73) % 1);
   assert.ok(!b || b.floor.kind === 'lawn' || b.floor.share != null, `${biome}: a blade the old loop drew at ${x}, ${z}`);
  }
 }
});

// THE CARD'S SECOND ROUND (1 December 2026): what a drawn blade costs.

test('the carpet takes one shadow tap, three\'s chunk otherwise whole; every other material keeps five', () => {
 assert.ok(CARPET_ONE_TAP);
 const chunk = T.ShaderChunk.shadowmap_pars_fragment, one = oneTapShadow(chunk);
 const count = (s, t) => s.split(t).length - 1;
 assert.equal(count(one, ONE_TAP), 1);
 // The 2D getShadow's five taps gone; the point lights' cube shadow (its own
 // noise-turned taps) left as it was.
 assert.equal(count(one, 'interleavedGradientNoise( gl_FragCoord.xy )'), count(chunk, 'interleavedGradientNoise( gl_FragCoord.xy )') - 1);
 assert.ok(!one.includes('vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z )'));
 assert.equal(chunk.length - one.length > 0, true);
 assert.throws(() => oneTapShadow('nothing here'));
 // In the carpet's program: the chunk inlined, one tap; the global chunk untouched.
 const {w, view, ball, camera} = build({seed: 'CARPET-W', holes: 9, biome: 'parkland'}), at = onGround(w);
 ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
 for (let i = 0; i < 30; i++) view.updateGrass();
 for (const m of new Set(carpetMeshes(view).map(m => m.material))) {
  const f = compiled(m).fragmentShader;
  assert.ok(f.includes(ONE_TAP) && !f.includes('#include <shadowmap_pars_fragment>'));
  assert.ok(m.customProgramCacheKey().endsWith('-tap1'));
 }
 assert.ok(!T.ShaderChunk.shadowmap_pars_fragment.includes(ONE_TAP), 'the shared chunk changed');
});

// three's own loop unrolling (WebGLProgram.js unrollLoops), to see the skip
// survive it: the light count put in, then the loop's body repeated.
const unroll = (s, n) => s.replace(/NUM_POINT_LIGHTS/g, String(n)).replace(/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g,
 (_, a, b, body) => { let out = ''; for (let i = +a; i < +b; i++) out += body.replace(/\[\s*i\s*\]/g, `[ ${i} ]`).replace(/UNROLLED_LOOP_INDEX/g, i); return out; });
test('a dark point light is skipped, in three\'s lights chunk and CSM\'s, with nothing else changed', () => {
 assert.ok(POINT_LIGHT_SKIP);
 for (const [what, chunk] of [['three', T.ShaderChunk.lights_fragment_begin], ['CSM', CSMShader.lights_fragment_begin]]) {
  const s = skipDarkPointLights(chunk);
  assert.equal(skipDarkPointLights(s), s, `${what}: applied twice`);
  const test = 'if ( any( greaterThan( pointLight.color, vec3( 0.0 ) ) ) ) {';
  assert.equal(s.split(test).length - 1, 1, what);
  // Only the point lights' block grew: the text before it and after it as they were.
  const at = s.indexOf('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )');
  assert.equal(s.slice(0, at), chunk.slice(0, at), `${what}: before the block`);
  const tail = '#pragma unroll_loop_end', a = s.indexOf(tail, at), b = chunk.indexOf(tail, at);
  assert.equal(s.slice(a), chunk.slice(b), `${what}: after the block`);
  // Unrolled for two point lights: two bodies, each its test and its braces matched.
  const u = unroll(s.slice(at, a + tail.length), 2);
  assert.ok(u.includes('pointLight = pointLights[ 0 ];') && u.includes('pointLight = pointLights[ 1 ];'), what);
  assert.equal(u.split(test).length - 1, 2, `${what}: a test a light`);
  assert.ok(!u.includes('#pragma unroll_loop'), `${what}: the loop did not unroll`);
  const opens = (u.match(/{/g) || []).length, closes = (u.match(/}/g) || []).length;
  assert.equal(opens, closes, `${what}: braces`);
 }
 // Idempotent on the chunk object, as renderer.js applies it at load and after each CSM.
 const chunks = {lights_fragment_begin: T.ShaderChunk.lights_fragment_begin};
 applyPointLightSkip(chunks); const once = chunks.lights_fragment_begin; applyPointLightSkip(chunks);
 assert.equal(chunks.lights_fragment_begin, once);
});

// A CARPET TILE IS A RECORD, NOT A GROUP (vegetation.js FLAT_TILES; the
// processor's side, 1 December 2026). The ring holds its meshes directly,
// each fixed at the identity, and holds the same meshes, in the same order,
// with the same draw settings as the build before (FLAT_TILES false, the
// module loaded with its switch off), after the ring has re-centred.
test('the ring holds no group a tile: the same meshes, order and settings as before, each fixed at the identity', async () => {
 const {FLAT_TILES} = await import('../src/vegetation.js');
 assert.equal(FLAT_TILES, true);
 const before = await switchedOff('vegetation.js', 'export const FLAT_TILES=true;', 'export const FLAT_TILES=false;');
 assert.equal(before.FLAT_TILES, false);
 const grown = (add, settings) => {
  const w = world(settings), ball = {visible: true, position: new T.Vector3()}, camera = {position: new T.Vector3()};
  const view = {world: w, style: 'cartoon', group: new T.Group(), treeInstances: [], quality: TIERS.high, resources: [], lazyMaterials: [], standIns: [], camera, ball, config: {mode: 'play'}};
  add(view);
  const at = onGround(w);
  ball.position.set(at.x, w.height(at.x, at.z), at.z); camera.position.set(at.x - 23, w.height(at.x, at.z) + 9, at.z);
  for (let i = 0; i < 120; i++) view.updateGrass();
  // Re-centred: the ball 40 m on (tiles parked, new ones built), then back (parked ones taken back).
  ball.position.x += 40; camera.position.x += 40; for (let i = 0; i < 120; i++) view.updateGrass();
  ball.position.x -= 40; camera.position.x -= 40; for (let i = 0; i < 120; i++) view.updateGrass();
  const ring = named(view, 'Living rough'), stand = new Set(view.standIns), drawn = [];
  ring.traverse(o => { if (o.isMesh && !stand.has(o)) drawn.push(o); });
  return {view, ring, drawn, stand};
 };
 const look = m => ({geo: m.geometry.attributes.position.count, n: m.count, visible: m.visible, renderOrder: m.renderOrder, cast: m.castShadow, receive: m.receiveShadow, culled: m.frustumCulled, layers: m.layers.mask,
  userData: Object.keys(m.userData).sort().join(), material: m.material.customProgramCacheKey?.() ?? m.material.type, matrices: Array.from(m.instanceMatrix.array.subarray(0, 64)), colours: Array.from(m.instanceColor?.array.subarray(0, 12) ?? [])});
 for (const settings of [{seed: 'DUNE-7', holes: 9, biome: 'seaside'}, {seed: 'CARPET-W', holes: 9, biome: 'parkland'}]) {
  const now = grown(addVegetation, settings), then = grown(before.addVegetation, settings);
  // No group a tile: everything in the ring is a mesh straight under it.
  assert.ok(now.ring.children.every(o => o.isMesh), `${settings.biome}: something other than a mesh in the ring`);
  assert.ok(then.ring.children.some(o => o.isGroup), `${settings.biome}: the build before had tile groups`);
  // Every tile mesh fixed at the identity, at renderOrder 0, and in a live tile.
  const live = new Set([...now.ring.userData.tiles.values()].flatMap(t => t.meshes));
  for (const m of now.drawn) {
   assert.ok(!m.matrixAutoUpdate && m.matrix.equals(new T.Matrix4()), `${settings.biome}: a tile mesh not fixed at the identity`);
   assert.equal(m.renderOrder, 0);
   assert.ok(live.has(m), `${settings.biome}: a mesh in the ring that no live tile holds`);
  }
  assert.equal(live.size, now.drawn.length, `${settings.biome}: a live tile's mesh not in the ring`);
  // The same meshes in the same order, drawn alike; the tiles the same.
  assert.equal(now.drawn.length, then.drawn.length, `${settings.biome}: meshes`);
  now.drawn.forEach((m, i) => assert.deepEqual(look(m), look(then.drawn[i]), `${settings.biome}: mesh ${i}`));
  const tilesOf = v => [...v].map(t => `${t.userData.tx},${t.userData.tz},${t.userData.grow},${t.userData.version}`).sort();
  assert.deepEqual(tilesOf(now.ring.userData.tiles.values()), tilesOf(then.ring.children.filter(o => o.isGroup)));
  // Every group above a mesh is drawn in renderOrder 0, as each tile group was.
  for (const r of [now, then]) for (const m of r.drawn) for (let p = m.parent; p; p = p.parent) if (p.isGroup) assert.equal(p.renderOrder, 0);
 }
});

test('the lane returns at once when it is off', () => {
 assert.ok(LANE_EARLY_OUT);
 const body = CLEAR_GLSL.slice(CLEAR_GLSL.indexOf('float floorLaneHeight('));
 assert.ok(body.slice(body.indexOf('{') + 1).trimStart().startsWith('if(ball.w<.5)return 1.;'));
});
