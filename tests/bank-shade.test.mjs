import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import * as cloudShadows from '../src/cloud-shadows.js';
import {BANK_GROUND_GLSL, BANK_GROUND, BANK_EDGE, BANK_GROUND_EDGE, bakeSky, bankShadeAt, bankCoverAt, bankCut, SKY_BANK_GLSL, SKY_BANK_UNIFORMS} from '../src/sky-clouds.js';
import {BIOMES} from '../src/biomes.js';
import {TIERS} from '../src/graphics.js';

const {applyCloudShadows, cloudShadowUniforms} = cloudShadows;

// SHADOWS FROM THE BANKS, STEPS 2, 3 AND 5 (3 and 4 December 2026): the dome
// pinned to the course by `bankOffset`, and the banks' shade on the ground,
// since step 5 the game's only cloud shadow (the 3D clouds and their discs
// removed at the owner's word). The arithmetic is step 1's
// (tests/sky-clouds.test.mjs); these hold the shaders and the renderer's
// wiring to it, as text (the renderer needs a browser).

// A small GLSL preprocessor, enough for the patched toon template before
// three resolves its includes: #define, #ifdef, #ifndef, #if with names,
// numbers and ==, #else, #endif. `defs` stands in for three's own (the light
// counts are substituted as numbers before compiling, WebGLProgram
// replaceLightNums, so they appear here as names).
const preprocess = (src, defs) => {
 defs = {...defs};
 const out = [], stack = [];
 const live = () => stack.every(s => s.on);
 const value = expr => Function(`return (${expr.replace(/defined\s*\(\s*(\w+)\s*\)/g, (_, n) => (n in defs ? '1' : '0')).replace(/[A-Za-z_]\w*/g, n => (n in defs ? Number(defs[n] || 0) : 0))});`)();
 for (const line of src.split('\n')) {
  const d = line.trim().match(/^#\s*(\w+)\s*(.*)$/);
  if (!d || d[1] === 'include') { if (live()) out.push(line); continue; }
  const [, word, rest] = d;
  if (word === 'ifdef') stack.push({on: rest.trim() in defs, done: false});
  else if (word === 'ifndef') stack.push({on: !(rest.trim() in defs), done: false});
  else if (word === 'if') stack.push({on: !!value(rest), done: false});
  else if (word === 'else') { const s = stack.at(-1); s.on = !s.on && !s.done; s.done = true; }
  else if (word === 'endif') stack.pop();
  else if (word === 'define') { if (live()) { const [n, v = ''] = rest.trim().split(/\s+/); defs[n] = v; } }
  else if (live()) out.push(line);
 }
 assert.equal(stack.length, 0, 'an #if is never closed');
 return out.join('\n');
};
const patched = (kind = 'toon') => {
 const m = new T.MeshToonMaterial({color: '#ffffff'});
 applyCloudShadows(m, cloudShadowUniforms(new T.Texture()));
 const shader = {vertexShader: T.ShaderLib[kind].vertexShader, fragmentShader: T.ShaderLib[kind].fragmentShader, uniforms: {}};
 m.onBeforeCompile(shader, null);
 return {m, shader};
};
const count = (s, what) => s.split(what).length - 1;
const APPLY = 'reflectedLight.directDiffuse*=cloudShadowAt(vCloudWorld);';

test('the ground\'s read is the twin\'s: the same scale, the same cut, one read of R', () => {
 const nums = BANK_GROUND_GLSL.match(/smoothstep\(([\d.]+),([\d.]+),texture2D\(skyBanks,xz\*([\d.e-]+)\+bankShift\)\.r\)/);
 assert.ok(nums, BANK_GROUND_GLSL);
 const [lo, hi, g] = nums.slice(1).map(Number);
 assert.equal(lo, BANK_EDGE - BANK_GROUND_EDGE); assert.equal(hi, BANK_EDGE + BANK_GROUND_EDGE); assert.equal(g, BANK_GROUND);
 assert.equal(lo, .488); assert.equal(hi, .512);
 assert.equal(count(BANK_GROUND_GLSL, 'texture2D('), 1);
 // No derivative: the cut is a constant band in R (sky-clouds.js BANK_GROUND_EDGE).
 assert.ok(!/fwidth|dFd/.test(BANK_GROUND_GLSL));
 // The GLSL read, done in JS with the numbers taken from its own text, is
 // bankShadeAt at every point.
 const bake = bakeSky('FAIRWAY', BIOMES.parkland.cloudBanks), shift = [.4137, .0921];
 const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
 for (let k = 0; k < 500; k++) {
  const x = (k * 7919 % 9000) - 4500 + k * .37, z = (k * 104729 % 9000) - 4500 - k * .21;
  const glsl = smooth(lo, hi, bankCoverAt(bake, x * g + shift[0], z * g + shift[1]));
  assert.ok(Math.abs(glsl - bankShadeAt(bake, x, z, shift)) < 1e-12);
 }
 assert.equal(bankCut(BANK_EDGE), .5);
 // Float literals only (GLSL ES does not convert ints).
 assert.ok(!/[^\w.]\d+[^\w.\d]/.test(BANK_GROUND_GLSL.replace(/vec[234]|sampler2D|texture2D/g, '')), 'an integer literal');
});

test('the dome reads the course-pinned offset and no clock (step 2)', () => {
 assert.ok(SKY_BANK_GLSL.includes('vec2 uv=q*bankScale+bankOffset;'));
 assert.ok(!/\bbankWind\b|\bskyTime\b/.test(SKY_BANK_GLSL + SKY_BANK_UNIFORMS));
 assert.ok(/uniform vec2 bankOffset,/.test(SKY_BANK_UNIFORMS));
});

test('one form only: no define, no switch, no discs (step 5)', () => {
 // The 3D clouds' disc shadows and the switch between the two forms are gone.
 for (const gone of ['cloudShadowSwitch', 'setBankShade', 'packCloudShadows', 'allCloudShadows']) assert.ok(!(gone in cloudShadows), gone);
 const u = cloudShadowUniforms(new T.Texture());
 assert.deepEqual(Object.keys(u).sort(), ['bankNow', 'bankShift', 'cloudDepth', 'skyBanks']);
 const {m, shader} = patched();
 assert.ok(!('BANK_SHADE' in (m.defines || {})), 'a material still carries the old define');
 for (const gone of ['BANK_SHADE', 'cloudDiscs', 'cloudFade', 'cloudCount', 'cloudSun', 'cloudEdge']) assert.ok(!shader.fragmentShader.includes(gone) && !shader.vertexShader.includes(gone), gone);
 const src = fs.readFileSync(new URL('../src/cloud-shadows.js', import.meta.url), 'utf8');
 assert.ok(!/#ifdef BANK_SHADE|defines\.BANK_SHADE/.test(src));
 assert.ok(!fs.existsSync(new URL('../src/clouds.js', import.meta.url)), 'the 3D clouds\' module is back');
});

test('one read of the bank texture, outside any branch, only without spot-light shadow maps', () => {
 const {shader} = patched();
 for (const spots of [0, 1, 3]) {
  const f = preprocess(shader.fragmentShader, {NUM_SPOT_LIGHT_SHADOWS: spots});
  // The shade applied with no branch around it.
  assert.equal(f.split('\n').filter(l => l.trim() === APPLY).length, 1);
  assert.ok(!/if\s*\(\s*any\(greaterThan\(reflectedLight\.directDiffuse/.test(f));
  if (spots === 0) {
   assert.equal(count(f, 'uniform sampler2D skyBanks;'), 1);
   assert.equal(count(f, 'texture2D('), 1, 'one read');
   assert.ok(f.includes(BANK_GROUND_GLSL));
   assert.ok(f.includes('return 1.-bankGroundCut(world.xz)*cloudDepth*bankNow;'), 'the tier\'s depth times the strength');
   // Declared before main, called after the lights.
   assert.ok(f.indexOf('float cloudShadowAt(') < f.indexOf('void main()'));
   assert.ok(f.indexOf(APPLY) < f.indexOf('#include <lights_fragment_end>'));
  } else {
   // A floodlit program with casters takes no unit for the banks.
   assert.ok(!f.includes('skyBanks') && !f.includes('texture2D('), `${spots} spot shadows: the bank texture is still declared`);
   assert.ok(f.includes('float cloudShadowAt(vec3 world){return 1.;}'));
  }
 }
 // The vertex shader carries the world point only, no read.
 const v = preprocess(shader.vertexShader, {});
 assert.ok(v.includes('vCloudWorld=') && !v.includes('skyBanks') && !v.includes('cloudShadowAt'));
});

test('a material is patched once, and a patch reaches the toon, Lambert, Phong and standard templates', () => {
 const u = cloudShadowUniforms(new T.Texture());
 for (const [M, kind] of [[T.MeshToonMaterial, 'toon'], [T.MeshLambertMaterial, 'lambert'], [T.MeshPhongMaterial, 'phong'], [T.MeshStandardMaterial, 'physical']]) {
  const m = new M();
  applyCloudShadows(m, u); const once = m.onBeforeCompile; applyCloudShadows(m, u);
  assert.equal(m.onBeforeCompile, once, `${kind}: patched twice`);
  assert.ok(m.userData.cloudShadowed);
  const shader = {vertexShader: T.ShaderLib[kind].vertexShader, fragmentShader: T.ShaderLib[kind].fragmentShader, uniforms: {}};
  m.onBeforeCompile(shader, null);
  assert.equal(count(shader.fragmentShader, APPLY), 1, kind);
  assert.equal(shader.uniforms.skyBanks, u.skyBanks, `${kind}: the dome's texture is not shared`);
 }
});

// The wiring in renderer.js, read as text.
test('the renderer writes the dome\'s offset, the ground\'s shift and the strength from one frame\'s camera and clock', () => {
 const src = fs.readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');
 const at = src.indexOf(' updateBankShade(){'), body = src.slice(at, src.indexOf('\n }', at));
 assert.ok(at > 0);
 assert.ok(body.includes('bankShadeFrame(this.camera.position.x,this.camera.position.z,solar,this.skyDrift,this.elapsed,'));
 assert.ok(body.includes('u.bankOffset.value.set(f.offset[0],f.offset[1])') && body.includes('c.bankShift.value.set(f.shift[0],f.shift[1])'));
 // Never under the lamps.
 assert.ok(body.includes('c.bankNow.value=this.floodlit?0:f.now'));
 // Step 4: the shafts' strength from the drawn sun's cover, only where shafts
 // are drawn, nothing after sunset, reset each frame (a dome-less view keeps 1).
 assert.ok(body.includes('this.shaftScale=1;this.shaftCover=0;'));
 assert.ok(body.includes('if(this.godRays){') && body.includes('up=!this.timed||!this.solar||this.solar.sunUp'));
 assert.ok(body.includes('this.shaftScale=shaftStrength(this.shaftCover=sunCover(img,this.sunDir,f.offset))'));
 const rays = fs.readFileSync(new URL('../src/godrays.js', import.meta.url), 'utf8');
 assert.ok(rays.includes('strength * view.quality.godRays * (view.shaftScale ?? 1)'));
 // The shafts are drawn after the bank's frame is worked out.
 assert.ok(src.indexOf('this.updateBankShade();') < src.indexOf('this.godRays?.render('));
 // In the frame: after the clock and the camera have moved, before the draw.
 const frame = src.indexOf('this.updateBankShade();');
 assert.ok(frame > src.indexOf('this.elapsed+=dt;') && frame > src.indexOf('this.camera.position.lerp(this.targetPos,t)'));
 assert.ok(frame < src.indexOf('this.renderer.render(this.scene,this.camera);this.frameWork.mainMs'));
 // The dome's uniform and the water probes' own offset.
 assert.ok(/bankOffset:\{value:/.test(src) && !/bankWind:\{value:/.test(src));
 assert.ok(/const o=domeOffset\(cam\.position\.x,cam\.position\.z,this\.skyDrift,this\.elapsed\)/.test(src));
 // The shade built only where the tier has it and there is a dome; the depth
 // the tier's, set once (rough-ball.mjs zeroes it for a capture and restores it).
 assert.ok(src.includes('if(this.quality.clouds&&!blue&&this.skyBanks){') && src.includes('this.cloudUniforms=cloudShadowUniforms(this.skyBanks);'));
 assert.equal(count(src, 'cloudDepth.value='), 1);
 assert.ok(src.includes('applyCloudShadows(m,this.cloudUniforms)'));
 // Nothing of the 3D clouds, their packing or the switches is left.
 for (const gone of ['makeClouds', 'applyCloudFade', 'packClouds', 'allCloudShadows', 'cloudSwitch', 'cloudMeshes', 'bankShadeOn', 'cloudSun', 'this.clouds', "from './clouds.js'"]) assert.ok(!src.includes(gone), gone);
});

test('only High and Ultra have cloud shade; the lower tiers build none', () => {
 // `quality.clouds` is the depth; 0 builds no uniforms, so no term, no
 // uniform and no sampler reach the lit materials (renderer.js build).
 for (const [tier, q] of Object.entries(TIERS)) {
  if (tier === 'high' || tier === 'ultra') assert.equal(q.clouds, .55, tier);
  else assert.equal(q.clouds, 0, tier);
 }
});
