import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {applyCloudShadows, cloudShadowUniforms, cloudShadowSwitch, setBankShade} from '../src/cloud-shadows.js';
import {BANK_GROUND_GLSL, BANK_GROUND, BANK_EDGE, BANK_GROUND_EDGE, bakeSky, bankShadeAt, bankCoverAt, bankCut, SKY_BANK_GLSL, SKY_BANK_UNIFORMS} from '../src/sky-clouds.js';
import {BIOMES} from '../src/biomes.js';

// SHADOWS FROM THE BANKS, STEPS 2 AND 3 (3 December 2026): the dome pinned to
// the course by `bankOffset`, and the banks' shade on the ground behind
// `view.bankShade`. The arithmetic is step 1's (tests/sky-clouds.test.mjs);
// these hold the shaders and the renderer's wiring to it, as text (the
// renderer needs a browser).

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
const patched = (sw, kind = 'toon') => {
 const m = new T.MeshToonMaterial({color: '#ffffff'});
 applyCloudShadows(m, cloudShadowUniforms(new T.Texture()), sw);
 const shader = {vertexShader: T.ShaderLib[kind].vertexShader, fragmentShader: T.ShaderLib[kind].fragmentShader, uniforms: {}};
 m.onBeforeCompile(shader, null);
 return {m, shader};
};
const count = (s, what) => s.split(what).length - 1;
const DISC_APPLY = 'if(any(greaterThan(reflectedLight.directDiffuse,vec3(0.))))reflectedLight.directDiffuse*=cloudShadowAt(vCloudWorld);';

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

test('by default the ground keeps today\'s discs and makes no bank read', () => {
 const {shader} = patched(cloudShadowSwitch(false));
 const f = preprocess(shader.fragmentShader, {NUM_SPOT_LIGHT_SHADOWS: 0});
 assert.ok(f.includes(DISC_APPLY));
 assert.ok(f.includes('uniform vec4 cloudDiscs[16];') && f.includes('float t=(disc.y-world.y)/max(cloudSun.y,.08);'));
 assert.ok(!f.includes('skyBanks') && !f.includes('bankGroundCut') && !f.includes('texture2D('));
});

test('switched on, one read of the bank texture, outside the direct-light branch, only without spot-light shadow maps', () => {
 const {shader} = patched(cloudShadowSwitch(true));
 for (const spots of [0, 1, 3]) {
  const f = preprocess(shader.fragmentShader, {BANK_SHADE: '', NUM_SPOT_LIGHT_SHADOWS: spots});
  assert.ok(!f.includes('cloudDiscs') && !f.includes(DISC_APPLY), `${spots}: the discs are left in`);
  // The shade applied with no branch around it.
  assert.ok(f.split('\n').some(l => l.trim() === 'reflectedLight.directDiffuse*=cloudShadowAt(vCloudWorld);'));
  assert.ok(!/if\s*\(\s*any\(greaterThan\(reflectedLight\.directDiffuse/.test(f));
  if (spots === 0) {
   assert.equal(count(f, 'uniform sampler2D skyBanks;'), 1);
   assert.equal(count(f, 'texture2D('), 1, 'one read');
   assert.ok(f.includes(BANK_GROUND_GLSL));
   assert.ok(f.includes('return 1.-bankGroundCut(world.xz)*cloudDepth*bankNow;'), 'today\'s depth times the strength');
   // Declared before main, called after the lights.
   assert.ok(f.indexOf('float cloudShadowAt(') < f.indexOf('void main()'));
   assert.ok(f.indexOf('reflectedLight.directDiffuse*=cloudShadowAt') < f.indexOf('#include <lights_fragment_end>'));
  } else {
   // A floodlit program with casters takes no unit for the banks.
   assert.ok(!f.includes('skyBanks') && !f.includes('texture2D('), `${spots} spot shadows: the bank texture is still declared`);
   assert.ok(f.includes('float cloudShadowAt(vec3 world){return 1.;}'));
  }
 }
 // The vertex shader is the same either way: the world point only.
 const v0 = preprocess(patched(cloudShadowSwitch(false)).shader.vertexShader, {}), v1 = preprocess(shader.vertexShader, {BANK_SHADE: ''});
 assert.equal(v0, v1);
});

test('the switch flips every patched material through a define, and a material patched later takes the form it holds', () => {
 const sw = cloudShadowSwitch(false), u = cloudShadowUniforms(new T.Texture());
 for (const k of ['skyBanks', 'bankShift', 'bankNow']) assert.ok(u[k], k);
 const a = new T.MeshToonMaterial(), b = new T.MeshLambertMaterial(), c = new T.MeshStandardMaterial();
 for (const m of [a, b, c]) applyCloudShadows(m, u, sw);
 assert.ok([a, b, c].every(m => !('BANK_SHADE' in (m.defines || {}))));
 const before = [a, b, c].map(m => m.version);
 assert.equal(setBankShade(sw, true), true);
 assert.ok([a, b, c].every((m, i) => 'BANK_SHADE' in m.defines && m.version > before[i]), 'a material was not flipped or not marked for a recompile');
 assert.equal(setBankShade(sw, true), false, 'no change, no recompile');
 // Patched after the flip: in the bank form at once. Patched twice: once.
 const d = new T.MeshPhongMaterial();
 applyCloudShadows(d, u, sw); applyCloudShadows(d, u, sw);
 assert.ok('BANK_SHADE' in d.defines); assert.equal(sw.materials.size, 4);
 // Back to the discs: the define gone, other defines kept.
 setBankShade(sw, false);
 assert.ok([a, b, c, d].every(m => !('BANK_SHADE' in m.defines)));
 assert.ok('TOON' in a.defines && 'STANDARD' in c.defines);
 // A cloud is never shaded, in either form.
 const cloud = new T.MeshToonMaterial(); cloud.userData.cloudMesh = true;
 applyCloudShadows(cloud, u, sw); assert.ok(!sw.materials.has(cloud));
 // No switch (a test, a tool): today's behaviour.
 const e = new T.MeshToonMaterial(); applyCloudShadows(e, u); assert.ok(e.userData.cloudShadowed);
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
 // The discs are packed only while they are the shade.
 assert.ok(src.includes('if(this.cloudUniforms&&!this.cloudSwitch?.bank)this.packClouds();'));
 // The dome's uniform and the water probes' own offset.
 assert.ok(/bankOffset:\{value:/.test(src) && !/bankWind:\{value:/.test(src));
 assert.ok(/const o=domeOffset\(cam\.position\.x,cam\.position\.z,this\.skyDrift,this\.elapsed\)/.test(src));
 // The switches, off by default; the bank form only with the dome's texture.
 assert.ok(src.includes('get bankShade(){return !!this.bankShadeOn;}') && src.includes('get cloudMeshes(){return this.cloudMeshesOn!==false;}'));
 assert.ok(src.includes('cloudShadowUniforms(this.skyBanks??null)') && src.includes('cloudShadowSwitch(!!this.bankShadeOn&&!!this.skyBanks)'));
 assert.ok(src.includes('applyCloudShadows(m,this.cloudUniforms,this.cloudSwitch)'));
});
