// TREE CROWNS THAT GLOW AT A LOW SUN (piece 2 of the 1.0 work, step B2).
//
// Step 1: the glow's numbers as the crown shader works them (daylight.js
// crownGlowAt, the owner's pick of 5 December 2026, "B: Bolder 1, brighter
// leaves"; on in the game), on a round crown seen with the sun dead behind it.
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
import {crownGlowAt, crownGlow, CROWN_GLOW_CEIL, CROWN_GLOW_BEHIND_POW, CROWN_GLOW_EDGE_POW, CROWN_GLOW_GAIN} from '../src/daylight.js';
import {rimLit, windMaterial, CROWN_SHADOW_CODE, CROWN_NO_SHADOW_HEAD, CROWN_GLOW_GLSL} from '../src/textures.js';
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

// The sun's term on the leaf, as a number: the ramp read at `coord` (textures.js
// RAMP, 70 to 250 of 255; any ramp that rises does) times the gain.
const ramp = c => (70 + 180 * Math.min(1, Math.max(0, c))) / 255;
const lit = g => ramp(g.coord) * g.gain;

test('the glow (Bolder 1): nothing at glow 0 or with the sun behind the eye, never below the unglowed light, the middle darker than the outside', () => {
 // The owner's pick, "B: Bolder 1, brighter leaves" (5 December 2026).
 assert.deepEqual([CROWN_GLOW_CEIL, CROWN_GLOW_BEHIND_POW, CROWN_GLOW_EDGE_POW, CROWN_GLOW_GAIN], [1, 2, 1, 1.5]);
 for (let i = 0; i <= 200; i++) {
  const r = i / 200, {edge, base, behind} = onSphere(r);
  // At glow 0, or with the sun behind the eye, nothing moves.
  for (const g of [crownGlowAt(base, 0, behind, edge), crownGlowAt(base, 1, 0, edge)]) assert.deepEqual([g.w, g.coord, g.gain], [0, base, 1], `moves at r ${r}`);
  for (const glow of [.25, .5, 1]) {
   const g = crownGlowAt(base, glow, behind, edge);
   assert.ok(g.w >= 0 && g.w <= glow + 1e-12, `a runaway weight at r ${r}`);
   assert.ok(g.coord >= base - 1e-12 && g.coord <= Math.max(base, CROWN_GLOW_CEIL) + 1e-12, `the coordinate out of range at r ${r}`);
   assert.ok(g.gain >= 1, `the gain below 1 at r ${r}`);
   assert.ok(lit(g) >= ramp(base) - 1e-12, `below the unglowed light at r ${r}`);
  }
 }
 // The middle of the disc does not move, and the glow grows outward: the
 // crown's middle stays darker than its outer part.
 const mid = crownGlowAt(onSphere(0).base, 1, 1, onSphere(0).edge);
 assert.deepEqual([mid.w, mid.coord, mid.gain], [0, onSphere(0).base, 1]);
 let was = -1;
 for (let i = 0; i <= 100; i++) { const s = onSphere(i / 100), g = crownGlowAt(s.base, 1, 1, s.edge); assert.ok(g.w >= was - 1e-12, `the weight falls outward at r ${i / 100}`); was = g.w; }
 for (const r of [.5, .7, .9, 1]) { const s = onSphere(r); assert.ok(lit(crownGlowAt(s.base, 1, 1, s.edge)) > lit(mid), `the middle not darker than r ${r}`); }
 // Worked rows (glow 1, sun dead behind): coordinate and gain.
 for (const [r, coord, gain] of [[.5, .192, 1.201], [.866, .625, 1.75], [1, 1, 2.5]]) {
  const s = onSphere(r), g = crownGlowAt(s.base, 1, s.behind, s.edge);
  assert.ok(Math.abs(g.coord - coord) < .005 && Math.abs(g.gain - gain) < .005, `r ${r}: ${g.coord}, ${g.gain}`);
 }
 // A floor (the first draft) would have left almost all of it alone: kept
 // here as the reason it is a pull.
 const floor = (base, ceil, edge) => Math.max(base, ceil * edge * edge);
 assert.ok(floor(onSphere(.866).base, CROWN_GLOW_CEIL, onSphere(.866).edge) - onSphere(.866).base < TEXEL);
 // The curve it rides is whole at a low sun.
 assert.equal(crownGlow(4), 1);
});

test('a lamp adds nothing: the shader\'s weight is times isSun', () => {
 const wExpr = CROWN_GLOW_GLSL.match(/float w=([^;]+);/)[1];
 const w = Function('crownGlow', 'isSun', 'behind', 'edge', `return ${wExpr};`);
 for (const [behind, edge] of [[1, 1], [.8, .5], [.3, .9]]) {
  assert.equal(w(1, 0, behind, edge), 0, 'a lamp (isSun 0) weighs');
  assert.ok(Math.abs(w(1, 1, behind, edge) - crownGlowAt(.5, 1, behind, edge).w) < 1e-12);
 }
 // And the added term is times the light's own colour (the toon light's
 // irradiance), so the sun's zero-strength twin adds nothing either.
 assert.ok(CROWN_GLOW_GLSL.includes('vec3 irradiance=vec3(texture2D(gradientMap,vec2(coord,0.)).r)*directLight.color;'));
 assert.ok(CROWN_GLOW_GLSL.includes('reflectedLight.directDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor)*(1.+'));
});

test('the share of a crown that rises by a ramp step', () => {
 // Area-weighted over the disc: r = sqrt(u) for u even in (0, 1).
 const N = 20000;
 let rises = 0, outer = 0, outerRises = 0;
 for (let i = 0; i < N; i++) {
  const r = Math.sqrt((i + .5) / N), {edge, base, behind} = onSphere(r);
  const up = crownGlowAt(base, 1, behind, edge).coord - base >= TEXEL;
  if (up) rises++;
  if (r >= .5) { outer++; if (up) outerRises++; }
 }
 console.log(`# share of the disc (and of its outer half, r >= .5) rising by one ramp step, glow 1, sun dead behind: ${(rises / N * 100).toFixed(1)}% (${(outerRises / outer * 100).toFixed(1)}%)`);
 // Most of the outer half: the reason it is a pull, not a floor.
 assert.ok(outerRises / outer > .5, `lifts only ${(outerRises / outer * 100).toFixed(1)}% of the outer half`);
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
   for (const c of copies.slice(0, 3)) {
    const f = compiled(c.material).fragmentShader;
    assert.ok(f.includes('hemisphereLights[0].skyColor'), `${biome} ${tier}: ${c.name} lost rimLit's patch`);
    // And the glow, on in the game: a dissolving crown glows as the crown does.
    assert.ok(f.includes('void RE_Direct_Crown('), `${biome} ${tier}: ${c.name} lost the crown glow`);
   }
   copiesSeen += copies.length;
  }
 }
 assert.ok(copiesSeen > 0, 'no fade or see-through copy of a crown was checked');
});
