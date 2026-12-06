// THE CROWN GLOW, ON IN THE GAME (textures.js rimLit; piece 2 step B2, the
// owner's pick of 5 December 2026 from pictures: "B: Bolder 1, brighter
// leaves"). In the game a painted crown's shader text is the build before the
// glow's (tests/fixtures/crown-unpicked-shaders.json, taken from the tree
// before the glow: the sway as built, the rim, the haze, the cloud shade)
// plus exactly one insert, the glow, which is the 'bold1' text the owner
// picked from, to the character. Switched off through the renderer's capture
// handle (`setCrownGlowPick('off')`, `view.crownGlowOff`), which nothing in
// the game calls, the text and program key are the fixture's exactly.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import * as T from 'three';
import {rimLit, windMaterial, CROWN_GLOW_GLSL, CROWN_GLOW_ANCHOR, CROWN_SHADOW_CODE} from '../src/textures.js';
import {crownGlowAt} from '../src/daylight.js';
import {applyMistTo, mistUniforms} from '../src/mist.js';
import {applyCloudShadows, cloudShadowUniforms} from '../src/cloud-shadows.js';

const PINNED = JSON.parse(readFileSync(new URL('./fixtures/crown-unpicked-shaders.json', import.meta.url), 'utf8'));
const wind = {foliageTime: {value: 0}, breeze: {value: 1}, windVec: {value: new T.Vector2(0, 1)}, sway: {value: 1}};
const resolve = s => s.replace(/^[ \t]*#include +<([\w\d./]+)>/gm, (_, n) => resolve(T.ShaderChunk[n]));
const compiled = material => {
 const shader = {vertexShader: T.ShaderLib.toon.vertexShader, fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}};
 material.onBeforeCompile(shader, null);
 return shader;
};
const crown = (view, {clouds = false, bare = false} = {}) => {
 const base = new T.MeshToonMaterial({color: '#ffffff', vertexColors: true, gradientMap: new T.DataTexture(new Uint8Array(32), 8, 1)});
 const m = rimLit(bare ? base : windMaterial(base, wind, 1, false, true, true, false, true, {body: true}), .35, view);
 if (!bare) { applyMistTo(m, mistUniforms()); if (clouds) applyCloudShadows(m, cloudShadowUniforms()); }
 return m;
};

// The 'bold1' insert as the trial build drew it (textures.js crownGlowBoldGlsl
// with CROWN_GLOW_BOLD.bold1, before the other picks were removed), written
// out by hand: the pictures the owner picked from were drawn with this text.
const BOLD1 = '\n' + [
 'uniform float crownGlow;',
 '#if defined( USE_GRADIENTMAP ) && NUM_DIR_LIGHTS>0',
 'void RE_Direct_Crown(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in ToonMaterial material,inout ReflectedLight reflectedLight){',
 ' float base=dot(geometryNormal,directLight.direction)*.5+.5;',
 ' float isSun=step(.9999,dot(directLight.direction,directionalLights[0].direction));',
 ' float behind=max(dot(-geometryViewDir,directLight.direction),0.);',
 ' float edge=1.-max(dot(geometryNormal,geometryViewDir),0.);',
 ' float w=crownGlow*isSun*behind*behind*edge;',
 ' float coord=mix(base,max(base,1.000),w);',
 ' vec3 irradiance=vec3(texture2D(gradientMap,vec2(coord,0.)).r)*directLight.color;',
 ' reflectedLight.directDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor)*(1.+1.500*w);',
 '}',
 '#undef RE_Direct',
 '#define RE_Direct RE_Direct_Crown',
 '#endif',
].join('\n');

test('in the game a painted crown is the build before plus the one insert, the owner\'s Bolder 1 to the character', () => {
 assert.equal(Object.keys(PINNED).length, 3);
 assert.equal(CROWN_GLOW_GLSL, BOLD1, 'the glow is not the text the owner picked from');
 for (const view of [{...wind}, {...wind, crownGlowOff: false}, {...wind, crownGlowOff: 'nonsense'}]) {
  for (const [name, {opts, key, vertexShader, fragmentShader}] of Object.entries(PINNED)) {
   assert.equal(fragmentShader.split(CROWN_GLOW_ANCHOR).length, 2, `${name}: the anchor is not there exactly once`);
   const m = crown(view, opts), s = compiled(m);
   // (The rim on a bare material has three's default key under it, the text of
   // onBeforeCompile itself, so its key moves with any edit; no crown in the
   // game is one: every painted leaf is windMaterial's first.)
   if (!opts.bare) assert.equal(m.customProgramCacheKey(), key + '-glow', `${name}: the key`);
   assert.equal(s.vertexShader, vertexShader, `${name}: the vertex text`);
   assert.equal(s.fragmentShader, fragmentShader.replace(CROWN_GLOW_ANCHOR, CROWN_GLOW_ANCHOR + CROWN_GLOW_GLSL), `${name}: the fragment text`);
   assert.equal(s.uniforms.crownGlow, view.crownGlowU, `${name}: not the view's one uniform`);
  }
 }
 const glsl = CROWN_GLOW_GLSL;
 assert.equal((glsl.match(/texture2D\(/g) || []).length, 1, 'one texture read, the ramp\'s');
 assert.ok(!/\bif\s*\(/.test(glsl), 'a branch');
 // three's toon light comes first, then ours replaces it, and what it reads is declared before it.
 const s = compiled(crown({...wind})), f = resolve(s.fragmentShader);
 const toon = f.indexOf('#define RE_Direct\t\t\t\tRE_Direct_Toon'), ours = f.indexOf('#define RE_Direct RE_Direct_Crown');
 assert.ok(toon > 0 && ours > toon && f.indexOf('#undef RE_Direct') > toon && f.indexOf('#undef RE_Direct') < ours);
 assert.ok(f.indexOf('struct IncidentLight') < f.indexOf('void RE_Direct_Crown') && f.indexOf('directionalLights[ NUM_DIR_LIGHTS ]') < f.indexOf('void RE_Direct_Crown'));
 // One uniform, the view's, whatever the hour: no program per hour.
 const view = {...wind}, first = compiled(crown(view)).fragmentShader, key = crown(view).customProgramCacheKey();
 view.crownGlowU.value = .7;
 assert.equal(compiled(crown(view)).fragmentShader, first);
 assert.equal(crown(view).customProgramCacheKey(), key);
 // The weight, the coordinate and the gain worked from the shader's own text, against daylight.js crownGlowAt.
 const wExpr = glsl.match(/float w=([^;]+);/)[1], ceil = +glsl.match(/max\(base,([\d.]+)\),w\)/)[1], gain = +glsl.match(/\*\(1\.\+([\d.]+)\*w\);/)[1];
 const js = Function('crownGlow', 'isSun', 'behind', 'edge', `return ${wExpr};`);
 for (const [base, glow, behind, edge] of [[.25, 1, 1, .5], [.1, .4, .8, .9], [.9, 1, 1, 1], [.3, .7, .95, .66], [.5, 1, 0, 1]]) {
  const want = crownGlowAt(base, glow, behind, edge), w = js(glow, 1, behind, edge);
  assert.ok(Math.abs(w - want.w) < 1e-12, 'the weight');
  assert.ok(Math.abs(base + (Math.max(base, ceil) - base) * w - want.coord) < 1e-12, 'the coordinate');
  assert.ok(Math.abs(1 + gain * w - want.gain) < 1e-12, 'the gain');
  assert.equal(js(glow, 0, behind, edge), 0, 'a lamp (isSun 0) weighs');
 }
 // The fade copies carry the mark the renderer looks for.
 const m = crown({...wind});
 assert.equal(m.userData.crownRim, true);
 assert.equal(m.clone().userData.crownRim, true);
 // The anchor is missing: it says so rather than drawing no glow.
 const bad = rimLit(new T.MeshToonMaterial(), .35, {});
 assert.throws(() => bad.onBeforeCompile({vertexShader: '', fragmentShader: 'void main(){}', uniforms: {}}), /anchor is missing/);
});

test('switched off through the capture handle, a crown is the build before the glow\'s to the character', () => {
 // `crownGlowOff` true is what renderer.js setCrownGlowPick('off') sets; no
 // view at all (nothing to drive the uniform) draws no glow either.
 for (const view of [{...wind, crownGlowOff: true}, undefined, null]) {
  for (const [name, {opts, key, vertexShader, fragmentShader}] of Object.entries(PINNED)) {
   const m = crown(view, opts), s = compiled(m);
   if (!opts.bare) {
    assert.equal(m.customProgramCacheKey(), key, `${name}, off: the key`);
    assert.notEqual(crown({...wind}, opts).customProgramCacheKey(), key, `${name}: the glow's key is the off key`);
   }
   assert.equal(s.vertexShader, vertexShader, `${name}, off: the vertex text`);
   assert.equal(s.fragmentShader, fragmentShader, `${name}, off: the fragment text`);
   assert.ok(!('crownGlow' in s.uniforms));
  }
 }
});

test('nothing in the game calls the capture handle; the renderer writes the uniform every frame; R1 is still off', () => {
 assert.equal(CROWN_SHADOW_CODE, true);
 const src = new URL('../src/', import.meta.url);
 for (const f of readdirSync(src, {recursive: true}).map(f => String(f).replace(/\\/g, '/')).filter(f => f.endsWith('.js'))) {
  const text = readFileSync(new URL(f, src), 'utf8');
  if (f !== 'renderer.js') assert.ok(!/setCrownGlowPick\s*\(/.test(text), `${f} calls the capture handle`);
  if (f !== 'renderer.js' && f !== 'textures.js') assert.ok(!/crownGlowOff/.test(text), `${f} names the glow's switch`);
 }
 assert.ok(!/crownGlowOff\s*=[^=]/.test(readFileSync(new URL('textures.js', src), 'utf8')), 'textures.js switches the glow');
 const renderer = readFileSync(new URL('renderer.js', src), 'utf8');
 assert.deepEqual(renderer.match(/setCrownGlowPick\(/g), ['setCrownGlowPick('], 'the handle is called inside the renderer');
 assert.deepEqual(renderer.match(/this\.crownGlowOff=(?!=)/g), ['this.crownGlowOff='], 'the switch is written outside setCrownGlowPick');
 assert.ok(renderer.includes("setCrownGlowPick(pick){\n  const off=pick==='off';"), 'the handle no longer takes \'off\'');
 assert.ok(renderer.includes('(this.crownGlowU??={value:0}).value=solar.crownGlow;'), 'the uniform is not written from solarState every frame');
});
