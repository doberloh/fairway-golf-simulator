// GREENS STAY READABLE IN EVENING SHADE (piece 2 of the 1.0 work, step B3;
// src/greens-lit.js) AND ITS SAVINGS (ground.js FAR_FLOOR_SKIP, P1;
// SUN_TERMS_ON_CPU, P2; ground-bake.js BAKE_DECODE_ONCE, P3).
//
// The arithmetic first (the curve, the strengths, the reach, the shadow
// term), then the program text: each switch at its "before" value must give
// the build before's text, and at its other value exactly the planned
// additions and nothing else. The ground program is built in Node as three
// hands it over (tests/native-slots.test.mjs's way); the switches flipped
// through tests/switched-off.mjs. The text of the commit before (4edf5a87)
// is compared to the byte by docs/studies/fairway-1-0/p2-greens-lit/
// before-text.mjs (local; it needs git).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {CSMShader} from 'three/examples/jsm/csm/CSMShader.js';
import {GREEN_FROM, GREEN_FULL, GREEN_HOLD, GREEN_END, greenLight, GREEN_LIGHT, GREEN_LIGHT_PICK, greenStrength, greenLift,
 GREEN_FADE, putShare, groundKeep, shadowTerm, sunLetBack, GREENS_LIT_PARS, GREENS_LIT_WEIGHT, SHADOW_TOKEN, thinGroundShadow} from '../src/greens-lit.js';
import {solarState, peakElevation, legacyElevation} from '../src/daylight.js';
import {skipDarkPointLights} from '../src/light-skip.js';
import {biomeOf} from '../src/biomes.js';
import {BIOME_KEYS} from '../src/settings-schema.js';
import {generateWorld} from '../src/course.js';
import * as G from '../src/ground.js';
import {bakeFragment, BAKE, BAKE_DECODE_ONCE, blendGap} from '../src/ground-bake.js';
import {switchedOff} from './switched-off.mjs';

const near = (a, b, eps = 1e-12) => Math.abs(a - b) <= eps;

// ---- The curve ----

test('the low-sun curve: nothing from 20 degrees up or below the horizon, whole from 8 to 2, never a step', () => {
 assert.deepEqual([GREEN_FROM, GREEN_FULL, GREEN_HOLD, GREEN_END], [20, 8, 2, 0]);
 for (let e = 20; e <= 90; e += .25) assert.equal(greenLight(e), 0, `lifts at ${e} degrees`);
 for (let e = 0; e >= -40; e -= .25) assert.equal(greenLight(e), 0, `lifts at ${e} degrees`);
 for (let e = 2; e <= 8; e += .125) assert.ok(near(greenLight(e), 1), `not whole at ${e}`);
 let was = 0;
 for (let e = 20; e >= 8; e -= .05) { const g = greenLight(e); assert.ok(g >= was - 1e-12, `falls at ${e.toFixed(2)}`); was = g; }
 // No step anywhere: neighbouring hundredths of a degree never differ by more
 // than the curve's steepest slope allows (smoothstep's 1.5 / width).
 for (let e = -5; e <= 25; e += .01) assert.ok(Math.abs(greenLight(e + .01) - greenLight(e)) <= .01 * 1.5 / 2 + 1e-6, `a step at ${e.toFixed(2)}`);
 assert.equal(greenLight(NaN), 0);
});

test('every landscape: nothing at noon or at night, no step through sunrise and sunset, dawn as dusk', () => {
 let lowest = Infinity, lowestKey = null;
 for (const key of BIOME_KEYS) {
  const sun = biomeOf(key).sun;
  assert.ok(peakElevation(sun) >= GREEN_FROM, `${key}: its noon is under ${GREEN_FROM} degrees`);
  assert.equal(greenLift(peakElevation(sun)), 0, `${key}: lifts at noon`);
  const atDefault = greenLight(legacyElevation(sun));
  if (legacyElevation(sun) < lowest) { lowest = legacyElevation(sun); lowestKey = key; }
  assert.ok(atDefault < .01, `${key}: ${atDefault} at its default hour`);
  // Through a whole day, with the key light's own swap to the moon at the
  // horizon: the lift is 0 whenever the moon is the key, and moves smoothly.
  let prev = null, rising = [], setting = [];
  for (let h = 0; h <= 24.0001; h += .002) {
   const s = solarState(h, sun), lift = s.sunUp ? greenLift(s.elevation) : 0;
   if (!s.sunUp) assert.equal(greenLift(s.elevation), 0, `${key}: the moon lifts a green at ${h.toFixed(3)}`);
   if (prev !== null) assert.ok(Math.abs(lift - prev) < .01, `${key}: a step at ${h.toFixed(3)} h`);
   prev = lift;
   (h < 12.75 ? rising : setting).push([s.elevation, lift]);
  }
  // Dawn takes the light dusk takes at the same height (one rule for the sun).
  for (const [e, lift] of rising) assert.ok(near(lift, greenLift(e)));
  for (const [e, lift] of setting) assert.ok(near(lift, greenLift(e)));
 }
 console.log(`# the lowest default-hour sun: ${lowestKey} at ${lowest.toFixed(2)} degrees, curve ${greenLight(lowest).toFixed(5)}`);
});

// ---- The strengths ----

test('three named strengths and off, medium the default; the uniform is the curve times the strength', () => {
 assert.deepEqual({...GREEN_LIGHT}, {off: 0, mild: .25, medium: .4, strong: .55});
 assert.equal(GREEN_LIGHT_PICK, 'medium');
 assert.ok(Object.isFrozen(GREEN_LIGHT));
 assert.equal(greenStrength(undefined), .4);
 assert.equal(greenStrength('no such strength'), .4);
 for (const [k, v] of Object.entries(GREEN_LIGHT)) {
  assert.equal(greenStrength(k), v);
  for (let e = -10; e <= 30; e += .5) assert.ok(near(greenLift(e, k), greenLight(e) * v));
 }
 assert.equal(greenLift(5), .4, 'medium at golden hour, by default');
});

// ---- The reach ----

test('the reach: the whole green, a 1.5 m fade past its edge on any ground, nothing on sand or water', () => {
 assert.equal(GREEN_FADE, 1.5);
 for (const kind of [0, 1, 2, 3, 4]) {
  for (let d = -20; d <= 0; d += .25) assert.equal(putShare(d, kind), 1, `kind ${kind} at ${d}`);
  for (let d = 1.5; d <= 20; d += .25) assert.equal(putShare(d, kind), 0, `kind ${kind} at ${d}`);
 }
 for (const kind of [5, 6]) for (let d = -5; d <= 5; d += .25) assert.equal(putShare(d, kind), 0);
 // No step at the green's edge whatever is beside it: a collarless green
 // (a builder file, builtFringe 0) goes from green (4) straight to fairway
 // (2) or rough (0) at greenD 0, and the share is 1 on both sides.
 for (const beside of [0, 1, 2, 3]) {
  assert.equal(putShare(-1e-6, 4), putShare(1e-6, beside) + (1 - putShare(1e-6, beside)), 'no gap');
  assert.ok(1 - putShare(1e-6, beside) < 1e-9, `a step from the green onto kind ${beside}`);
 }
 // Smooth through the fade.
 for (let d = 0; d < 1.5; d += .001) assert.ok(Math.abs(putShare(d + .001, 2) - putShare(d, 2)) < .002);
});

// ---- The shadow term ----

test('a lit pixel is exactly as lit at any lift; a shadowed one gets back lift x share of the sun, never more', () => {
 for (const lift of [0, .1, .25, .4, .55, 1]) for (const share of [0, .3, 1]) {
  const keep = groundKeep(lift, share);
  for (const intensity of [0, .5, 1]) {
   assert.equal(shadowTerm(1, intensity, keep), 1, 'a lit pixel moves');
   for (const shadow of [0, .2, .7]) {
    const t = shadowTerm(shadow, intensity, keep);
    assert.ok(t >= shadowTerm(shadow, intensity) - 1e-12 && t <= 1 + 1e-12, 'darker than before, or past the sun');
    if (lift === 0 || share === 0) assert.equal(t, shadowTerm(shadow, intensity), 'moves with nothing to let back');
   }
  }
  assert.ok(near(sunLetBack(lift, share), lift * share));
 }
 // three's own term: mix(1, shadow, intensity).
 for (const s of [0, .3, 1]) for (const i of [0, .4, 1]) assert.ok(near(shadowTerm(s, i), 1 * (1 - i) + s * i));
 // The share of the sun's light let back in full cast shadow on a green, by
 // the sun's height and strength (for RESEARCH).
 const rows = [25, 20, 15, 12, 10, 8, 5, 2, 1, 0, -2].map(e => `${String(e).padStart(3)} deg: ` + Object.keys(GREEN_LIGHT).map(k => `${k} ${(sunLetBack(greenLift(e, k), 1) * 100).toFixed(1)}%`).join(', '));
 console.log('# share of the sun let back on a green in full cast shadow:\n# ' + rows.join('\n# '));
});

// ---- The GLSL ----

test('the shader weight is putShare, and the lights chunk changes only the directional shadow\'s strength', () => {
 assert.equal(GREENS_LIT_PARS, 'uniform float greenShadeLift;\nfloat groundKeep=1.;\n');
 assert.ok(GREENS_LIT_WEIGHT.includes(`kind>4.5?0.:1.-smoothstep(0.,${GREEN_FADE.toFixed(2)},greenD)`));
 assert.ok(GREENS_LIT_WEIGHT.includes('groundKeep=1.-greenShadeLift*puttShare;'));
 assert.equal(SHADOW_TOKEN, 'directionalLightShadow.shadowIntensity');
 const stock = T.ShaderChunk.lights_fragment_begin, csm = CSMShader.lights_fragment_begin;
 for (const [name, chunk, n] of [['stock', stock, 1], ['CSM', csm, 3], ['stock, dark lights skipped', skipDarkPointLights(stock), 1], ['CSM, dark lights skipped', skipDarkPointLights(csm), 3]]) {
  assert.equal(chunk.split(SHADOW_TOKEN).length - 1, n, `${name}: the line ${n} times`);
  const thin = thinGroundShadow(chunk);
  assert.equal(thin.split(SHADOW_TOKEN + '*groundKeep').length - 1, n, `${name}: every directional shadow scaled`);
  assert.equal(thin.split(SHADOW_TOKEN + '*groundKeep').join(SHADOW_TOKEN), chunk, `${name}: nothing else changed`);
  // The lamps' shadows (spot lights, the floodlights) are not touched.
  assert.equal(thin.split('spotLightShadow.shadowIntensity').length, chunk.split('spotLightShadow.shadowIntensity').length);
  assert.ok(!/spotLightShadow\.shadowIntensity\*groundKeep/.test(thin));
 }
 assert.throws(() => thinGroundShadow('no light here'), /not found/);
});

// ---- The ground program ----

const SRC = fs.readFileSync(new URL('../src/ground.js', import.meta.url), 'utf8');
function programOf(mod, w) {
 const N = w.holes.length, b = w.bio;
 const view = {world: w, holeAtlas: {image: {data: new Float32Array(N * mod.HOLE_ATLAS.width * 4)}}, bankAtlas: {image: {data: new Float32Array(512 * N * 4 * 4)}}, resources: [], quality: {}};
 const m = mod.groundMaterial(view, {rough: b.rough, semi: b.semi, fairway: b.fairway, fringe: b.fringe, green: b.green, sand: b.sand});
 const s = {vertexShader: T.ShaderLib.toon.vertexShader, fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}};
 m.onBeforeCompile(s, null);
 return {m, s};
}
// `a` replaced by `b` where it stands exactly once.
const once = (text, a, b) => { assert.equal(text.split(a).length, 2, `"${a.slice(0, 60)}" is not there exactly once`); return text.split(a).join(b); };
const worlds = {};
const world = key => worlds[key] ??= generateWorld({seed: 'GREENS-LIT', biome: key, holes: 9});
// B3 is on by default since 4 December 2026 (the owner's word on the work
// page); the build before is a switched-off copy. The other copies below are
// made from today's ground.js, so they carry B3 too: like against like.
const unlit = () => switchedOff('ground.js', 'export const GREENS_LIT_CODE=true;', 'export const GREENS_LIT_CODE=false;');
const farBefore = () => switchedOff('ground.js', 'export const FAR_FLOOR_SKIP=true;', 'export const FAR_FLOOR_SKIP=false;');
const sunOn = () => switchedOff('ground.js', 'export const SUN_TERMS_ON_CPU=false;', 'export const SUN_TERMS_ON_CPU=true;');

test('the switches and their defaults: B3 on at the owner\'s word (Medium), P1 on (identical by construction), P2 and P3 off (not exact)', () => {
 assert.equal(G.GREENS_LIT_CODE, true, 'the owner, 4 December 2026: "Medium"; "Yes: level is enough for the greens light"');
 assert.equal(GREEN_LIGHT_PICK, 'medium');
 assert.equal(G.FAR_FLOOR_SKIP, true);
 assert.equal(G.SUN_TERMS_ON_CPU, false);
 assert.equal(BAKE_DECODE_ONCE, false);
 assert.match(SRC, /customProgramCacheKey=\(\)=>\s*'continuous-cartoon-ground-v89'/, 'the key moved with B3\'s text in every ground program');
});

test('B3 off (the switched-off copy): no trace of it in the program, the material or its uniforms', async () => {
 const U = await unlit();
 assert.equal(U.GREENS_LIT_CODE, false);
 const {m, s} = programOf(U, world('parkland'));
 for (const word of ['groundKeep', 'greenShadeLift', 'puttShare']) {
  assert.ok(!s.fragmentShader.includes(word), `${word} in the fragment`);
  assert.ok(!s.vertexShader.includes(word), `${word} in the vertex`);
 }
 assert.ok(s.fragmentShader.includes('#include <lights_fragment_begin>'), 'the lights chunk is three\'s include, as before');
 assert.ok(s.fragmentShader.includes('gl_FragColor=vec4(sqrt(clamp(diffuseColor.rgb*.5,0.,1.)),1.);'), 'the painter writes alpha 1, as before');
 assert.equal(m.userData.greensLit, undefined);
 assert.equal(s.uniforms.greenShadeLift, undefined);
});

test('B3 on: exactly the four additions, no new sampler, the text the same at any strength', async () => {
 const U = await unlit();
 assert.equal(G.GREENS_LIT_CODE, true);
 for (const key of ['parkland', 'dresort']) {
  const off = programOf(U, world(key)), on = programOf(G, world(key));
  assert.equal(on.s.vertexShader, off.s.vertexShader, `${key}: the vertex stage moved`);
  assert.deepEqual(on.m.defines ?? {}, off.m.defines ?? {}, `${key}: a define`);
  const lights = thinGroundShadow(T.ShaderChunk.lights_fragment_begin);
  assert.ok(!on.s.fragmentShader.includes('#include <lights_fragment_begin>'), 'the include is replaced');
  let back = once(on.s.fragmentShader, lights, '#include <lights_fragment_begin>');
  back = once(back, 'uniform vec3 sunDir;\n' + GREENS_LIT_PARS, 'uniform vec3 sunDir;');
  back = once(back, ' ' + GREENS_LIT_WEIGHT + '#ifdef GROUND_BAKE', '#ifdef GROUND_BAKE');
  // The painter's alpha is ONE MINUS the weight, so the clear (alpha 1) is no weight.
  back = once(back, '*.5,0.,1.)),1.-puttShare);', '*.5,0.,1.)),1.);');
  assert.equal(back, off.s.fragmentShader, `${key}: B3 changed more than its four additions`);
  // The weight sits after every surface is settled and before the painter's
  // return, at main scope (after the built branch's #endif, not in it).
  const f = on.s.fragmentShader, at = f.indexOf('float puttShare=');
  assert.ok(at > f.lastIndexOf('diffuseColor.rgb=turf*') && at < f.indexOf('#ifdef GROUND_BAKE', at), 'the weight\'s place');
  assert.ok(f.indexOf('uniform float greenShadeLift;') < f.indexOf('void main()'), 'declared at global scope');
  const samplers = t => [...t.matchAll(/uniform\s+sampler2D\s+([^;]+);/g)].reduce((n, x) => n + x[1].split(',').length, 0);
  assert.equal(samplers(on.s.fragmentShader), samplers(off.s.fragmentShader), 'a new sampler');
  // The uniform is the material's one object, and the text does not depend on its value.
  assert.equal(on.s.uniforms.greenShadeLift, on.m.userData.greensLit);
  assert.equal(on.m.userData.greensLit.value, 0, 'starts with nothing let back');
  on.m.userData.greensLit.value = .55;
  const again = {vertexShader: T.ShaderLib.toon.vertexShader, fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}};
  on.m.onBeforeCompile(again, null);
  assert.equal(again.fragmentShader, on.s.fragmentShader, 'a program per strength');
 }
});

test('P1 on: the far floor skipped where unpainted, and nothing but the skip changed', async () => {
 const B = await farBefore();
 assert.equal(B.FAR_FLOOR_SKIP, false);
 for (const key of ['parkland', 'dresort']) {
  const before = programOf(B, world(key)).s.fragmentShader, now = programOf(G, world(key)).s.fragmentShader;
  let back = once(now, 'if(farOn>.5&&farPaint>0.){', 'if(farOn>.5){');
  back = once(back, 'mask*=farPaint;float mFoot=length(fwidth(wp));if(mask>0.){', 'mask*=farPaint;');
  back = once(back, 'float mSharp=1.-smoothstep(.15,.6,mFoot/26.);if(mSharp>0.)for(int a=-1;', 'for(int a=-1;');
  back = once(back, '   vec3 farLeaf=', '   float mSharp=1.-smoothstep(.15,.6,length(fwidth(wp))/26.);\n   vec3 farLeaf=');
  back = once(back, 'turf=mix(turf,canopy,mask);}', 'turf=mix(turf,canopy,mask);');
  assert.equal(back, before, `${key}: P1 changed more than the skip`);
  // Nothing inside the skipped block writes anything read after it, save
  // `turf`, which it mixes at weight `mask` (0 where it is skipped).
  const start = now.indexOf('if(mask>0.){') + 'if(mask>0.){'.length, end = now.indexOf('turf=mix(turf,canopy,mask);}');
  const block = now.slice(start, end).replace(/\/\/.*$/gm, '');
  const declared = new Set();
  for (const d of block.matchAll(/\b(?:float|int|vec2|vec3|vec4|bool)\s+([^;]+);/g))
   for (const part of d[1].split(/,(?![^(]*\))/)) declared.add(part.trim().split(/[=\s[]/)[0]);
  for (const a of block.matchAll(/(?<![\w.])([A-Za-z_]\w*)\s*(?:[-+*/]?=)(?!=)/g))
   assert.ok(declared.has(a[1]), `${key}: the skipped block writes ${a[1]}, declared outside it`);
  // No derivative inside the skipped block or the search: the footprint is
  // taken before both, in the same branch the old one stood in.
  assert.ok(!/fwidth|dFdx|dFdy/.test(block), 'a derivative inside the skip');
  assert.ok(now.indexOf('float mFoot=length(fwidth(wp));') > now.indexOf('if(outside>0.){', now.indexOf('if(farOn>.5&&farPaint>0.){')), 'the footprint inside the far ground\'s own branch');
 }
 // P1a's case: the desert landscapes paint no floor at all.
 for (const key of ['dresort', 'dmountain']) assert.equal(biomeOf(key).farForest?.paint, 0, `${key}: paints a far floor`);
});

// The GLSL each P2 uniform replaces, written out in JavaScript as the card
// works it (normalize, smoothstep, mix), for the twin to be held against.
const sstep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const norm2 = (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; };
function glslTerms(sun, lift) {
 const from = [sun.x, sun.z], old = norm2(-.6, -.5), dir = norm2(from[0] + 1e-5, from[1] + 1e-5), t = sstep(.05, .25, Math.hypot(...from));
 const bearing = norm2(old[0] * (1 - t) + dir[0] * t, old[1] * (1 - t) + dir[1] * t);
 return {bearing, rake: .35 * (1 - sstep(.15, .55, sun.y)) + 1 * sstep(.15, .55, sun.y), span: .1 + .08 * sstep(2.3, 3.9, lift)};
}

test('P2 (off by default): the processor\'s terms equal the shader\'s, and on, only those lines change', async () => {
 const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
 for (let i = 0; i < 4000; i++) {
  const v = new T.Vector3(rnd() * 2 - 1, rnd() * 1.2 - .2, rnd() * 2 - 1).normalize(), lift = rnd() * 6;
  const a = G.groundSunTerms(v, lift), b = glslTerms(v, lift);
  assert.ok(near(a.bearing[0], b.bearing[0], 1e-9) && near(a.bearing[1], b.bearing[1], 1e-9), 'bearing');
  assert.ok(near(a.rake, b.rake, 1e-9) && near(a.span, b.span, 1e-9), 'rake or span');
 }
 // Straight up: the old fixed bearing.
 const up = G.groundSunTerms(new T.Vector3(0, 1, 0), 0);
 assert.ok(near(up.bearing[0], -.6 / Math.hypot(.6, .5), 1e-6) && near(up.bearing[1], -.5 / Math.hypot(.6, .5), 1e-6));
 const S = await sunOn();
 const off = programOf(G, world('parkland')), on = programOf(S, world('parkland'));
 let back = once(on.s.fragmentShader, 'uniform vec3 sunDir;uniform vec2 sunBearing;uniform float greenRake,sheenSpan;', 'uniform vec3 sunDir;');
 back = once(back, 'vec2 bearing=sunBearing;', 'vec2 fromSun=sunDir.xz,oldBearing=normalize(vec2(-.6,-.5));\n  vec2 bearing=normalize(mix(oldBearing,normalize(fromSun+vec2(1e-5)),smoothstep(.05,.25,length(fromSun))));');
 back = once(back, 'float rake=greenRake;', 'float rake=mix(.35,1.,smoothstep(.15,.55,sunDir.y));');
 back = once(back, 'float span=sheenSpan;', 'float span=.1+.08*smoothstep(2.3,3.9,greenLift);');
 assert.equal(back, off.s.fragmentShader, 'P2 changed more than its three terms');
 // The uniforms start at the values the shader would have worked out.
 const u = on.m.userData.cues, want = G.groundSunTerms(u.sunDir.value, u.greenLift.value);
 assert.ok(near(u.sunBearing.value.x, want.bearing[0]) && near(u.sunBearing.value.y, want.bearing[1]));
 assert.equal(u.greenRake.value, want.rake); assert.equal(u.sheenSpan.value, want.span);
 assert.equal(on.s.uniforms.sunBearing, u.sunBearing, 'the shader reads the material\'s object');
 // And follow a new sun.
 u.sunDir.value.set(.3, .2, -.9).normalize(); u.greenLift.value = 3; S.syncGroundSunTerms(u);
 const now = G.groundSunTerms(u.sunDir.value, 3);
 assert.ok(near(u.sunBearing.value.x, now.bearing[0]) && near(u.greenRake.value, now.rake) && near(u.sheenSpan.value, now.span));
 // Off, there is nothing to sync.
 assert.equal(off.m.userData.cues.sunBearing, undefined);
 assert.doesNotThrow(() => G.syncGroundSunTerms(off.m.userData.cues));
});

// ---- The Phone tier's baked ground ----

// bakeFragment as it stood at 4edf5a87, copied word for word.
function bakeBefore(cupRadius) {
 return `
 vec2 bwp=groundPoint.xz;
 vec3 bc=vec3(.5);
 {vec4 r=bakeRect[3];vec4 s=texture2D(bake3,vec2((bwp.x-r.x)/r.z+.5,-(bwp.y-r.y)/r.z+.5));bc=2.*s.rgb*s.rgb;}
 #define BAKE_SQUARE(T,R) {vec4 r=R;vec2 uv=vec2((bwp.x-r.x)/r.z+.5,-(bwp.y-r.y)/r.z+.5);vec4 s=texture2D(T,uv);float e=.5-max(abs(uv.x-.5),abs(uv.y-.5));float w=r.w*smoothstep(0.,${BAKE.edge.toFixed(3)},e);bc=mix(bc,2.*s.rgb*s.rgb,w);}
 BAKE_SQUARE(bake2,bakeRect[2])
 BAKE_SQUARE(bake1,bakeRect[1])
 BAKE_SQUARE(bake0,bakeRect[0])
 diffuseColor.rgb=bc;
 if(distance(bwp,bakePin)<${cupRadius.toFixed(6)})discard;
`;
}

test('the baked ground: today\'s text by default, the weight in the alpha with B3, one decode with P3', () => {
 for (const r of [.053975, .1]) {
  assert.equal(bakeFragment(r), bakeBefore(r), 'the default is the build before');
  assert.equal(bakeFragment(r, {lit: false, once: false}), bakeBefore(r));
 }
 const L = bakeFragment(.053975, {lit: true, once: false});
 assert.equal(L.split('ba=mix(ba,s.a,w);').length - 1, 1, 'the alpha mixed in the square macro');
 assert.ok(L.includes('float ba=0.;') && L.includes('ba=s.a;') && L.includes('groundKeep=1.-greenShadeLift*(1.-ba);'), 'the alpha is one minus the weight');
 assert.equal(L.replace('float ba=0.;', '').replace('ba=s.a;', '').replace('ba=mix(ba,s.a,w);', '').replace('\n groundKeep=1.-greenShadeLift*(1.-ba);', ''), bakeBefore(.053975), 'B3 changed more than the alpha');
 const O = bakeFragment(.053975, {lit: false, once: true});
 assert.ok(!O.includes('2.*s.rgb*s.rgb') && O.includes('diffuseColor.rgb=2.*bc*bc;'));
 // P3's difference from today: none where a weight is 0 or 1, and at most
 // half the squared gap between the two stored values (2 w (1-w) <= 1/2).
 for (let a = 0; a <= 1; a += .05) for (let b = 0; b <= 1; b += .05) {
  assert.ok(Math.abs(blendGap(a, b, 0)) < 1e-12 && Math.abs(blendGap(a, b, 1)) < 1e-12);
  for (let w = 0; w <= 1; w += .05) {
   assert.ok(near(blendGap(a, b, w), 2 * w * (1 - w) * (a - b) * (a - b), 1e-12));
   assert.ok(blendGap(a, b, w) <= (a - b) * (a - b) / 2 + 1e-12);
  }
 }
 // Two squares' paint of the same turf a few eighths apart in eight bits:
 // the gap is under a tenth of a step in 8-bit output.
 const step = 1 / 255, gap = blendGap(.5, .5 + 3 * step, .5);
 console.log(`# P3: same turf, stored 3 steps apart, half-blended: ${(gap / step).toFixed(4)} of an 8-bit step`);
});

// ---- The renderer's wiring (no test may load renderer.js; its text) ----

test('the renderer writes the strength from the clock, shares it with the Phone ground, and leaves the bake\'s clear as it was', () => {
 const R = fs.readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');
 assert.ok(R.includes('g.value=greenLift(solar.elevation,this.greenLightPick)'), 'the uniform from the clock and the pick');
 assert.ok(R.includes('uniforms.greenShadeLift=this.terrain.material.userData.greensLit'), 'the Phone ground shares the object');
 assert.ok(R.includes('bakeFragment(CUP_RADIUS,{lit})'));
 // Alpha 1, as before: a clear with alpha 0 is premultiplied to black by
 // three, so the pictures' edges would fade to black, not rough (seen in
 // phase 2: the course picture's RGB changed). The painter writes one minus
 // the weight instead, so alpha 1 is no weight.
 assert.ok(R.includes('r.setClearColor(fill,1)'));
 assert.ok(!R.includes('GREENS_LIT_CODE?0:1'));
 assert.ok(R.includes("'phone-baked-ground-v1'+(lit?'-lit1':'')+(BAKE_DECODE_ONCE?'-once1':'')"), 'the Phone key is the old one with both switches off');
 // syncGroundSunTerms wherever sunDir or greenLift is written.
 assert.equal(R.split('syncGroundSunTerms(u)').length - 1, 2);
});
