// THE CROWN GLOW, A TRIAL OFF IN THE GAME (textures.js rimLit with a pick;
// piece 2 step B2, plan steps 3 and 4, 5 December 2026). Unpicked -- the game,
// which never sets a pick -- a painted crown's shader text and program key are
// the build before's to the character (tests/fixtures/crown-unpicked-shaders.json,
// taken from the tree before the change: the sway as built, the rim, the
// haze, the cloud shade). Picked by a capture, the crown's direct light is
// three's toon light with daylight.js glowCoord's pull, at the pick's ceiling.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import * as T from 'three';
import {rimLit, windMaterial, crownGlowGlsl, CROWN_GLOW_ANCHOR, CROWN_SHADOW_CODE} from '../src/textures.js';
import {CROWN_GLOW, GLOW_EDGE, glowCoord} from '../src/daylight.js';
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

test('unpicked, a crown is the build before\'s to the character', () => {
 assert.equal(Object.keys(PINNED).length, 3);
 for (const view of [undefined, null, {...wind}, {...wind, crownGlowPick: null}, {...wind, crownGlowPick: 'off'}, {...wind, crownGlowPick: 'nonsense'}]) {
  for (const [name, {opts, key, vertexShader, fragmentShader}] of Object.entries(PINNED)) {
   const m = crown(view, opts), s = compiled(m);
   // (The rim on a bare material has three's default key under it, the text of
   // onBeforeCompile itself, so its key moves with any edit; no crown in the
   // game is one: every painted leaf is windMaterial's first.)
   if (!opts.bare) assert.equal(m.customProgramCacheKey(), key, `${name}, view ${JSON.stringify(view?.crownGlowPick)}: the key`);
   assert.equal(s.vertexShader, vertexShader, `${name}: the vertex text`);
   assert.equal(s.fragmentShader, fragmentShader, `${name}: the fragment text`);
   assert.ok(!('crownGlow' in s.uniforms));
  }
 }
 // R1 untouched, still off.
 assert.equal(CROWN_SHADOW_CODE, true);
 // The game never sets a pick: only the renderer's capture handle does.
 const src = new URL('../src/', import.meta.url);
 for (const f of readdirSync(src).filter(f => f.endsWith('.js'))) {
  const text = readFileSync(new URL(f, src), 'utf8');
  if (f !== 'renderer.js' && f !== 'textures.js') assert.ok(!/crownGlowPick|setCrownGlowPick/.test(text), `${f} sets the glow`);
 }
 const renderer = readFileSync(new URL('renderer.js', src), 'utf8');
 assert.deepEqual(renderer.match(/this\.crownGlowPick=/g), ['this.crownGlowPick='], 'the pick is written only by setCrownGlowPick');
});

test('picked, the crown\'s direct light is the toon light with the pull, at the pick\'s ceiling', () => {
 for (const [pick, ceil] of Object.entries(CROWN_GLOW).filter(([, c]) => c > 0)) {
  const view = {...wind, crownGlowPick: pick}, m = crown(view), s = compiled(m);
  assert.equal(m.customProgramCacheKey(), PINNED['painted crown'].key + '-glow1-' + pick);
  // Inserted once, after the toon chunk, the vertex text untouched.
  assert.equal(s.vertexShader, PINNED['painted crown'].vertexShader);
  assert.equal(s.fragmentShader, PINNED['painted crown'].fragmentShader.replace(CROWN_GLOW_ANCHOR, CROWN_GLOW_ANCHOR + crownGlowGlsl(ceil)));
  const glsl = crownGlowGlsl(ceil);
  assert.equal((glsl.match(/texture2D\(gradientMap/g) || []).length, 1, 'one ramp read');
  assert.ok(glsl.includes(`mix(base,max(base,${ceil.toFixed(3)}),crownGlow*isSun*behind*behind*edge)`), 'glowCoord\'s pull, p 1');
  assert.equal(GLOW_EDGE, 1);
  // three's toon light comes first, then ours replaces it.
  const f = resolve(s.fragmentShader), toon = f.indexOf('#define RE_Direct\t\t\t\tRE_Direct_Toon'), ours = f.indexOf('#define RE_Direct RE_Direct_Crown');
  assert.ok(toon > 0 && ours > toon && f.indexOf('#undef RE_Direct') > toon && f.indexOf('#undef RE_Direct') < ours);
  assert.ok(f.indexOf('struct IncidentLight') < f.indexOf('void RE_Direct_Crown') && f.indexOf('directionalLights[ NUM_DIR_LIGHTS ]') < f.indexOf('void RE_Direct_Crown'), 'what it reads is declared before it');
  // One uniform, the view's, whatever the hour: no program per hour.
  assert.equal(s.uniforms.crownGlow, view.crownGlowU);
  view.crownGlowU.value = .7;
  assert.equal(compiled(crown(view)).fragmentShader, s.fragmentShader);
  // The fade copies carry the mark the renderer looks for.
  assert.equal(m.userData.crownRim, true);
  assert.equal(m.clone().userData.crownRim, true);
 }
 // The pull in numbers: the same as glowCoord.
 const mirror = (base, glow, behind, edge, ceil) => base + (Math.max(base, ceil) - base) * (glow * behind * behind * edge);
 for (const [base, glow, behind, edge] of [[.25, 1, 1, .5], [.1, .4, .8, .9], [.9, 1, 1, 1]]) for (const ceil of Object.values(CROWN_GLOW))
  assert.ok(Math.abs(mirror(base, glow, behind, edge, ceil) - glowCoord(base, glow, behind, edge, ceil)) < 1e-12);
 // The anchor is missing: it says so rather than drawing no glow.
 const bad = rimLit(new T.MeshToonMaterial(), .35, {crownGlowPick: 'medium'});
 assert.throws(() => bad.onBeforeCompile({vertexShader: '', fragmentShader: 'void main(){}', uniforms: {}}), /anchor is missing/);
});
