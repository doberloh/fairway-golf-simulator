// TREE CROWNS THAT GLOW AT A LOW SUN (piece 2 of the 1.0 work, step B2).
//
// Step 1: the coordinate the crown shader will read (daylight.js glowCoord),
// on a round crown seen with the sun dead behind it. Nothing in the game
// reads it yet.
//
// Step 2, R1, BUILT AND SWITCHED OFF: with it on, a painted crown's program
// is compiled without the shadow-receiving code (textures.js
// CROWN_SHADOW_CODE false, the head rimLit puts on both stages); the game
// keeps it true, the build before, until the floodlight freeze it brought
// is understood. The shader text is built as three builds it -- includes,
// the light counts as numbers, the loops unrolled, its own defines before the
// body -- and then run through a small preprocessor, because the names that
// go are still in the text, inside #ifdef blocks the card's compiler skips.
// The same preprocessor must find them in the build before, or it proves
// nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {CSMShader} from 'three/examples/jsm/csm/CSMShader.js';
import {glowCoord, crownGlow, CROWN_GLOW, GLOW_EDGE} from '../src/daylight.js';
import {rimLit, windMaterial, CROWN_SHADOW_CODE, CROWN_NO_SHADOW_HEAD} from '../src/textures.js';
import {applyCloudShadows, cloudShadowUniforms} from '../src/cloud-shadows.js';
import {applyMistTo, mistUniforms} from '../src/mist.js';
import {generateWorld} from '../src/course.js';
import {addVegetation} from '../src/vegetation.js';
import {cullInstances} from '../src/instance-cull.js';
import {tierOf, PHONE, QUALITY} from '../src/graphics.js';
import {switchedOff} from './switched-off.mjs';

// ---- Step 1: the coordinate ----

// A round crown seen with the sun dead behind it, at `r` (0 the middle of the
// disc, 1 its outline): N.V = sqrt(1 - r^2), the light opposite the eye.
const onSphere = r => { const nv = Math.sqrt(Math.max(0, 1 - r * r)), edge = 1 - nv; return {edge, base: (-nv) * .5 + .5, behind: 1}; };
const TEXEL = 1 / 8;   // one step of the eight-step ramp (textures.js RAMP)

test('the glow pulls the outer crown up the ramp, never past its ceiling', () => {
 assert.equal(GLOW_EDGE, 1);
 for (const [name, ceil] of Object.entries(CROWN_GLOW)) {
  for (let i = 0; i <= 200; i++) {
   const r = i / 200, {edge, base, behind} = onSphere(r);
   // At glow 0, or with the sun behind the eye, nothing moves.
   assert.equal(glowCoord(base, 0, behind, edge, ceil), base, `${name}: moves at glow 0`);
   assert.equal(glowCoord(base, 1, 0, edge, ceil), base, `${name}: moves with the sun behind the eye`);
   for (const glow of [.25, .5, 1]) {
    const c = glowCoord(base, glow, behind, edge, ceil);
    assert.ok(c >= base - 1e-12, `${name}: below today's coordinate at r ${r}`);
    assert.ok(c <= Math.max(base, ceil) + 1e-12, `${name}: past its ceiling at r ${r}`);
   }
  }
  // The middle of the disc does not move; the outline reaches the ceiling.
  assert.equal(glowCoord(onSphere(0).base, 1, 1, onSphere(0).edge, ceil), onSphere(0).base);
  if (ceil > .5) assert.ok(Math.abs(glowCoord(.5, 1, 1, 1, ceil) - ceil) < 1e-12);
 }
 // The plan's worked rows at medium (ceiling .7, p 1, glow 1).
 for (const [r, want] of [[.5, .15], [.866, .48], [1, .7]]) {
  const {edge, base, behind} = onSphere(r);
  assert.ok(Math.abs(glowCoord(base, 1, behind, edge, CROWN_GLOW.medium) - want) < .01, `r ${r}`);
 }
 // A floor (the first draft) would have left almost all of it alone: kept
 // here as the reason it is a pull.
 const floor = (base, ceil, edge) => Math.max(base, ceil * edge * edge);
 assert.ok(floor(onSphere(.866).base, CROWN_GLOW.medium, onSphere(.866).edge) - onSphere(.866).base < TEXEL);
});

test('the share of a crown that rises by a ramp step, at each strength', () => {
 // Area-weighted over the disc: r = sqrt(u) for u even in (0, 1).
 const N = 20000, shares = {};
 for (const [name, ceil] of Object.entries(CROWN_GLOW)) {
  let rises = 0, outer = 0, outerRises = 0;
  for (let i = 0; i < N; i++) {
   const r = Math.sqrt((i + .5) / N), {edge, base, behind} = onSphere(r);
   const up = glowCoord(base, 1, behind, edge, ceil) - base >= TEXEL;
   if (up) rises++;
   if (r >= .5) { outer++; if (up) outerRises++; }
  }
  shares[name] = {disc: rises / N, outerHalf: outerRises / outer};
 }
 console.log('# share of the disc (and of its outer half, r >= .5) rising by one ramp step, glow 1, sun dead behind:');
 for (const [name, s] of Object.entries(shares)) console.log(`#  ${name}: ${(s.disc * 100).toFixed(1)}% (${(s.outerHalf * 100).toFixed(1)}%)`);
 assert.equal(shares.off.disc, 0);
 assert.ok(shares.mild.disc < shares.medium.disc && shares.medium.disc < shares.strong.disc);
 // Most of the outer half at medium: the reason it is a pull, not a floor.
 assert.ok(shares.medium.outerHalf > .5, `medium lifts only ${(shares.medium.outerHalf * 100).toFixed(1)}% of the outer half`);
 // And the curve it rides is whole at a low sun.
 assert.equal(crownGlow(4), 1);
});

// ---- Step 2: R1 ----

const view = {foliageTime: {value: 0}, breeze: {value: 1}, windVec: {value: new T.Vector2(0, 1)}, sway: {value: 1}};
const resolve = s => s.replace(/^[ \t]*#include +<([\w\d./]+)>/gm, (_, n) => resolve(T.ShaderChunk[n]));
const compiled = material => {
 const shader = {vertexShader: T.ShaderLib.toon.vertexShader, fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}};
 material.onBeforeCompile(shader, null);
 return shader;
};
// A painted crown's material as vegetation.js materialFor builds it, with the
// renderer's haze and (High, Ultra) cloud shade on top.
const crown = (lib = {rimLit, windMaterial}, clouds = false) => {
 const base = new T.MeshToonMaterial({color: '#ffffff', vertexColors: true, gradientMap: new T.DataTexture(new Uint8Array(32), 8, 1)});
 const m = lib.rimLit(lib.windMaterial(base, view, 1, false, true, true, false, true));
 applyMistTo(m, mistUniforms());
 if (clouds) applyCloudShadows(m, cloudShadowUniforms());
 return m;
};

// three's own steps (WebGLProgram.js, 0.186): the light counts written in as
// numbers, then the loops unrolled.
const lightNums = (s, L) => {
 const coords = L.spotShadows + L.spotMaps - L.spotShadowsWithMaps;
 return s.replace(/NUM_SUN_LIGHTS/g, 0).replace(/NUM_DIR_LIGHTS/g, L.dir).replace(/NUM_SPOT_LIGHTS/g, L.spot)
  .replace(/NUM_SPOT_LIGHT_MAPS/g, L.spotMaps).replace(/NUM_SPOT_LIGHT_COORDS/g, coords).replace(/NUM_RECT_AREA_LIGHTS/g, 0)
  .replace(/NUM_POINT_LIGHTS/g, L.point).replace(/NUM_HEMI_LIGHTS/g, 1).replace(/NUM_SUN_LIGHT_SHADOWS/g, 0)
  .replace(/NUM_DIR_LIGHT_SHADOWS/g, L.dirShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, L.spotShadowsWithMaps)
  .replace(/NUM_SPOT_LIGHT_SHADOWS/g, L.spotShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g, 0)
  .replace(/NUM_CLIPPING_PLANES/g, 0).replace(/UNION_CLIPPING_PLANES/g, 0);
};
const unroll = s => s.replace(/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g,
 (_, a, b, body) => { let out = ''; for (let i = +a; i < +b; i++) out += body.replace(/\[\s*i\s*\]/g, '[ ' + i + ' ]').replace(/UNROLLED_LOOP_INDEX/g, i); return out; });

// A small GLSL preprocessor: #define, #undef, #if, #ifdef, #ifndef, #elif,
// #else, #endif. An #if naming anything that is not a defined value throws
// (as the card's compiler would), so a condition it cannot read fails loudly.
const evalIf = (expr, defs) => {
 let e = expr.replace(/defined\s*\(\s*(\w+)\s*\)|defined\s+(\w+)/g, (_, a, b) => defs.has(a ?? b) ? ' 1 ' : ' 0 ');
 for (let k = 0; /[A-Za-z_]/.test(e); k++) {
  if (k > 20) throw new Error(`#if does not settle: ${expr}`);
  e = e.replace(/\b[A-Za-z_]\w*\b/g, id => {
   const v = defs.get(id);
   if (v == null || v === '') throw new Error(`#if names ${id}, which is not a defined value: ${expr}`);
   return `(${v})`;
  });
 }
 if (!/^[\d\s().&|!<>=+\-*/]*$/.test(e)) throw new Error(`#if not understood: ${expr}`);
 return !!Function(`return (${e});`)();
};
const preprocess = src => {
 const text = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '').replace(/\\\n/g, ' ');
 const defs = new Map(), out = [], stack = [];
 const on = () => stack.every(s => s.on);
 for (const line of text.split('\n')) {
  const m = line.match(/^\s*#\s*(\w+)\s*(.*)$/);
  if (!m) { if (on()) out.push(line); continue; }
  const [, d, rest] = m;
  if (d === 'if' || d === 'ifdef' || d === 'ifndef') {
   const parent = on(), id = rest.trim();
   const v = parent && (d === 'if' ? evalIf(rest, defs) : d === 'ifdef' ? defs.has(id) : !defs.has(id));
   stack.push({on: v, taken: v, parent});
  } else if (d === 'elif') {
   const s = stack.at(-1);
   s.on = !s.taken && s.parent && evalIf(rest, defs); s.taken ||= s.on;
  } else if (d === 'else') {
   const s = stack.at(-1); s.on = s.parent && !s.taken; s.taken = true;
  } else if (d === 'endif') {
   if (!stack.pop()) throw new Error('#endif with no #if');
  } else if (on()) {
   if (d === 'define') { const dm = rest.match(/^(\w+)(\([^)]*\))?\s*(.*)$/); defs.set(dm[1], dm[2] ? null : dm[3].trim()); }
   else if (d === 'undef') defs.delete(rest.trim());
   out.push(line);
  }
 }
 if (stack.length) throw new Error('an #if is never closed');
 return out.join('\n');
};

// The lights of each case. By day: the sun (with one map; CSM's three cascade
// lights and the sun at nothing on High and Ultra), the hemisphere and the
// ball's point light. Under floodlights: eight spot lights, four casting
// (floodlights.js: the first lamps cast), no projected pictures.
const CASES = {
 day: {dir: 1, dirShadows: 1, spot: 0, spotShadows: 0, spotMaps: 0, spotShadowsWithMaps: 0, point: 1, csm: false},
 cascades: {dir: 4, dirShadows: 3, spot: 0, spotShadows: 0, spotMaps: 0, spotShadowsWithMaps: 0, point: 1, csm: true},
 'lamps, by one map': {dir: 1, dirShadows: 1, spot: 8, spotShadows: 4, spotMaps: 0, spotShadowsWithMaps: 0, point: 1, csm: false},
 'lamps, with cascades': {dir: 4, dirShadows: 3, spot: 8, spotShadows: 4, spotMaps: 0, spotShadowsWithMaps: 0, point: 1, csm: true},
};
// The program's two stages as the card's compiler sees them after its
// preprocessor: three's own defines first (the ones these chunks read), then
// the body.
const program = (material, L) => {
 const held = {f: T.ShaderChunk.lights_fragment_begin, p: T.ShaderChunk.lights_pars_begin};
 // CSM puts its chunks in three's place globally once it is built (High and Ultra).
 if (L.csm) { T.ShaderChunk.lights_fragment_begin = CSMShader.lights_fragment_begin; T.ShaderChunk.lights_pars_begin = CSMShader.lights_pars_begin; }
 try {
  const s = compiled(material);
  const defs = ['USE_INSTANCING', 'USE_INSTANCING_COLOR', 'USE_COLOR', 'HAS_NORMAL', 'USE_GRADIENTMAP', 'USE_SHADOWMAP', 'SHADOWMAP_TYPE_PCF', 'TOON']
   .map(d => `#define ${d}`).concat(L.csm ? ['#define USE_CSM 1', '#define CSM_CASCADES 3'] : []).join('\n') + '\n';
  const stage = body => preprocess(defs + unroll(lightNums(resolve(body), L)));
  return {vertex: stage(s.vertexShader), fragment: stage(s.fragmentShader), raw: s};
 } finally { T.ShaderChunk.lights_fragment_begin = held.f; T.ShaderChunk.lights_pars_begin = held.p; }
};

const SHADOW_VERTEX = ['vDirectionalShadowCoord', 'directionalShadowMatrix', 'shadowNormalBias'];
const SHADOW_FRAGMENT = ['getShadow(', 'directionalShadowMap', 'vDirectionalShadowCoord', 'spotShadowMap'];

// R1 IS BUILT AND SWITCHED OFF (3 December 2026: the floodlit-night smoke
// journey froze with it on; RESEARCH *Step B2*). The game's textures.js is
// the build before (`CROWN_SHADOW_CODE` true); the form with R1 on is a copy
// with the switch turned (switched-off.mjs), and both forms are proved here.
test('with R1 on, a painted crown\'s program carries no shadow-receiving code, by day and under the lamps; the game keeps it off', async () => {
 assert.equal(CROWN_SHADOW_CODE, true, 'R1 is switched off in the game until the floodlight freeze is understood');
 const r1 = await switchedOff('textures.js', 'export const CROWN_SHADOW_CODE=true;', 'export const CROWN_SHADOW_CODE=false;');
 const before = {rimLit, windMaterial};
 for (const [what, L] of Object.entries(CASES)) {
  const now = program(crown(r1, L.csm), L), then = program(crown(before, L.csm), L);
  // The preprocessor finds them in the build before: it can see what goes.
  for (const n of SHADOW_VERTEX) assert.ok(then.vertex.includes(n), `${what}: the build before has no ${n} in its vertex stage`);
  for (const n of ['getShadow(', 'directionalShadowMap', 'vDirectionalShadowCoord']) assert.ok(then.fragment.includes(n), `${what}: the build before has no ${n}`);
  if (L.spotShadows) assert.ok(then.fragment.includes('spotShadowMap'), `${what}: the build before has no lamp shadow`);
  for (const n of SHADOW_VERTEX) assert.ok(!now.vertex.includes(n), `${what}: ${n} is still in the vertex stage`);
  for (const n of SHADOW_FRAGMENT) assert.ok(!now.fragment.includes(n), `${what}: ${n} is still in the fragment stage`);
  assert.ok(!/\buniform\s+bool\s+receiveShadow\b[\s\S]*receiveShadow\s*\)/.test(now.fragment), `${what}: receiveShadow still read`);
  if (!L.spot) {
   // By day the world position and the shadow normal go too.
   assert.ok(!/\bvec4\s+worldPosition\b/.test(now.vertex) && !now.vertex.includes('shadowWorldNormal'), `${what}: the shadow's world position is still worked out`);
   assert.ok(/\bvec4\s+worldPosition\b/.test(then.vertex), `${what}: the build before worked no world position out`);
  } else {
   // Under the lamps a spot light's coordinate is outside USE_SHADOWMAP in
   // three (it also carries a spot's projected picture): it stays, and with
   // it the world position. Only the normal's bias and the lookups go.
   assert.ok(now.vertex.includes('vSpotLightCoord[ 0 ] = spotLightMatrix[ 0 ] * shadowWorldPosition'), `${what}: the lamps' coordinate is gone`);
  }
  if (L.csm) {
   // CSM's cascade selection is gone; its one-light branch draws the sun.
   assert.ok(then.fragment.includes('linearDepth >= CSM_cascades[0].x'), `${what}: the build before has no cascade selection`);
   assert.ok(!now.fragment.includes('linearDepth >= CSM_cascades'), `${what}: the cascade selection is still there`);
   assert.ok(now.fragment.includes('getDirectionalLightInfo( directionalLights[0], directLight );'), `${what}: CSM's one-light branch is not taken`);
  }
  // Everything else is the same text: the head is the whole change.
  assert.equal(now.raw.vertexShader, CROWN_NO_SHADOW_HEAD + then.raw.vertexShader, `${what}: the vertex text differs by more than the head`);
  assert.equal(now.raw.fragmentShader, CROWN_NO_SHADOW_HEAD + then.raw.fragmentShader, `${what}: the fragment text differs by more than the head`);
  // The world points the haze and the clouds read are their own (world-point.js), still written.
  assert.ok(now.vertex.includes('vMistWorld=') && (!L.csm || now.vertex.includes('vCloudWorld=')), `${what}: the haze's or the clouds' world point is gone`);
  assert.ok(!then.raw.vertexShader.includes(CROWN_NO_SHADOW_HEAD) && !then.raw.fragmentShader.includes(CROWN_NO_SHADOW_HEAD), `${what}: the build before carries the head`);
 }
 // A material with no rim keeps its shadow code (the ground, bark, everything else).
 const bark = windMaterial(new T.MeshToonMaterial({color: '#ffffff', vertexColors: true}), view, 1, false, true, false, false, true);
 const p = program(bark, CASES.day);
 assert.ok(p.vertex.includes('vDirectionalShadowCoord') && p.fragment.includes('getShadow('), 'the bark lost its shadow');
 // The program's key is the same either way (it already holds the rim apart).
 assert.equal(crown(r1).customProgramCacheKey(), crown(before).customProgramCacheKey());
 // And the game's crown carries no head.
 const game = compiled(crown());
 assert.ok(!game.vertexShader.includes(CROWN_NO_SHADOW_HEAD) && !game.fragmentShader.includes(CROWN_NO_SHADOW_HEAD), 'the game\'s crown carries R1\'s head');
});

// THE TRAP: a mesh drawn with a painted crown's material can never receive a
// shadow. Every one the game builds -- each painted leaf part, and the
// cull's far, tiny, middle, fade, see-through and shadow-twin copies of it,
// on every tier -- has receiveShadow false, so none loses one.
test('every mesh on a painted crown\'s material receives no shadow, on every tier', () => {
 const isRim = m => typeof m?.customProgramCacheKey === 'function' && m.customProgramCacheKey().includes('-rim');
 let copiesSeen = 0;
 for (const biome of ['parkland', 'pacnw', 'hiresort']) {
  const world = generateWorld({seed: 'CROWNS', biome, holes: 9, trees: 70});
  for (const tier of [PHONE, ...QUALITY]) {
   const q = tierOf(tier);
   const v = {world, style: 'cartoon', group: new T.Group(), treeInstances: [], quality: {foliage: 1, grass: 1}, resources: []};
   addVegetation(v);
   const cull = cullInstances(v.group, {thinShadowsFrom: q.thinShadowsFrom ?? Infinity, farTrees: q.farTrees ?? 0, farPainted: q.farPainted ?? 0, thinTrees: !!q.thinTrees,
    midShare: q.midTrees?.share ?? 0, farPaintedPx: q.midTrees?.px ?? 0, screenPx: () => 900, ...(q.cullNear != null ? {near: q.cullNear} : {}), ...(q.lowTrees ? {lowTrees: q.lowTrees} : {})});
   const meshes = [];
   v.group.traverse(o => { if (o.isMesh) meshes.push(o); });
   for (const m of [...meshes]) { const s = cull?.seeMesh(m); if (s && !meshes.includes(s)) meshes.push(s); }
   const rim = meshes.filter(m => (Array.isArray(m.material) ? m.material : [m.material]).some(isRim));
   assert.ok(rim.length > 0, `${biome} ${tier}: no painted crowns to check`);
   const receiving = rim.filter(m => m.receiveShadow);
   assert.deepEqual(receiving.map(m => `${m.name || m.userData.model} (${m.userData.role ?? ''})`), [], `${biome} ${tier}: these receive shadows on a crown's material`);
   // And the copies the cull made keep rimLit's patch (a fade copy keeps the
   // patches), so with R1 on they would carry its head too.
   const copies = rim.filter(m => m.material !== rim[0].material && /fading|see-through/.test(m.name));
   for (const c of copies.slice(0, 3)) assert.ok(compiled(c.material).fragmentShader.includes('hemisphereLights[0].skyColor'), `${biome} ${tier}: ${c.name} lost rimLit's patch`);
   copiesSeen += copies.length;
  }
 }
 assert.ok(copiesSeen > 0, 'no fade or see-through copy of a crown was checked');
});
