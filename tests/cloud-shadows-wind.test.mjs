import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {applyCloudShadows, cloudShadowUniforms, CLOUD_HOOK} from '../src/cloud-shadows.js';
import {windMaterial} from '../src/textures.js';
import {INSTANCED_WORLD_POINT, WORLD_POINT_ONCE, CARPET_HAZE_AT_VERTEX} from '../src/world-point.js';
import {applyMistTo, mistUniforms} from '../src/mist.js';

// A CLOUD'S SHADOW ON WIND-MOVED MATERIALS (cloud-shadows.js, 30 November
// 2026). The cloud patch wrote its world position after <project_vertex>,
// which windMaterial replaces outright: on every tree, tuft, long grass,
// blade, flower and fern the position was never written, and the shadow was
// read at one unset point for all of them. These build the shader text as
// three would and look for the write.

const view = {foliageTime: {value: 0}, breeze: {value: 1}, windVec: {value: new T.Vector2(0, 1)}, sway: {value: 1}};
// three's own include step, enough to see which lines are code: a line that
// starts (after spaces) with #include is replaced by its chunk.
const resolve = s => s.replace(/^[ \t]*#include +<([\w\d./]+)>/gm, (_, n) => resolve(T.ShaderChunk[n]));
const compiled = material => {
 const shader = {vertexShader: T.ShaderLib.toon.vertexShader, fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}};
 material.onBeforeCompile(shader, null);
 return shader;
};
// The instanced write is world-point.js's (since 1 December 2026 two
// matrix-vector products, `WORLD_POINT_ONCE`).
const writes = src => src.includes(`vCloudWorld=${INSTANCED_WORLD_POINT};`);

test('every wind-moved material writes the position its cloud shadow is read at', () => {
 const kinds = {
  tree: m => windMaterial(m, view, 1, false, true, true, false, true),
  tuft: m => windMaterial(m, view, .2, true),
  'rooted tree': m => windMaterial(m, view, 1, false, true, true, true),
  flower: m => windMaterial(m, view, .16),
  plain: m => m,
 };
 for (const [what, wrap] of Object.entries(kinds)) {
  const m = wrap(new T.MeshToonMaterial({color: '#ffffff'}));
  applyCloudShadows(m, cloudShadowUniforms());
  const s = compiled(m), v = resolve(s.vertexShader);
  assert.ok(writes(v), `${what}: vCloudWorld is never written`);
  // Written after the projection, in code: the hook is a real include.
  assert.ok(v.indexOf('vCloudWorld=') > v.indexOf('gl_Position'), `${what}: written before the projection`);
  assert.ok(resolve(s.fragmentShader).includes('cloudShadowAt(vCloudWorld)'), `${what}: the shadow is not read`);
  assert.ok(s.uniforms.skyBanks && s.uniforms.bankShift, `${what}: no cloud uniforms`);
 }
 assert.equal(CLOUD_HOOK, '#include <fog_vertex>');
 assert.ok(T.ShaderLib.toon.vertexShader.includes(CLOUD_HOOK), 'three\'s toon shader has no <fog_vertex>');
});

// THE WORLD POINT ONCE (world-point.js, 1 December 2026): the haze's and the
// clouds' instanced world point as two matrix-vector products, not a 4x4 by
// 4x4 product; and the same point either way (checked in floats here).
test('the haze and the clouds write an instanced world point with no matrix-matrix product', () => {
 assert.ok(WORLD_POINT_ONCE);
 assert.equal(INSTANCED_WORLD_POINT, '(modelMatrix*(instanceMatrix*vec4(transformed,1.))).xyz');
 const m = windMaterial(new T.MeshToonMaterial({color: '#ffffff'}), view, .3, true);
 applyMistTo(m, mistUniforms()); applyCloudShadows(m, cloudShadowUniforms());
 const v = compiled(m).vertexShader;
 assert.ok(v.includes(`vMistWorld=${INSTANCED_WORLD_POINT};`) && v.includes(`vCloudWorld=${INSTANCED_WORLD_POINT};`));
 assert.ok(!/modelMatrix\*instanceMatrix\*/.test(v), 'a matrix-matrix product left in');
 // The point is the same, to float rounding: model x (instance x p) against (model x instance) x p.
 const model = new T.Matrix4().makeRotationY(.3).setPosition(5, -2, 7), inst = new T.Matrix4().compose(new T.Vector3(812.3, 41.2, -655.9), new T.Quaternion().setFromEuler(new T.Euler(.1, 1.2, .05)), new T.Vector3(.9, 1.3, 1.1)), p = new T.Vector3(.2, .7, -.1);
 const a = p.clone().applyMatrix4(inst).applyMatrix4(model), b = p.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(model, inst));
 assert.ok(a.distanceTo(b) < 1e-9);
});

// THE HAZE AND THE CLOUD'S SHADE AT THE VERTEX (world-point.js
// CARPET_HAZE_AT_VERTEX, off; a material asks with `userData.hazeAtVertex`):
// worked out in the vertex shader, only applied in the fragment.
test('a material that asks takes the haze and the cloud\'s shade at its vertices', () => {
 assert.equal(CARPET_HAZE_AT_VERTEX, false, 'item 3 is off until measured');
 const m = windMaterial(new T.MeshToonMaterial({color: '#ffffff'}), view, .3, true);
 m.userData.hazeAtVertex = true;
 applyMistTo(m, mistUniforms()); applyCloudShadows(m, cloudShadowUniforms());
 const s = compiled(m);
 assert.ok(s.vertexShader.includes('vMistC=applyMist(vec3(0.));vMistK=applyMist(vec3(1.)).r-vMistC.r;'), 'the haze at the vertex');
 assert.ok(s.vertexShader.includes('vCloudShade=cloudShadowAt(vCloudWorld);'), 'the shade at the vertex');
 // Declared before used: the world point before the haze's functions, those before main.
 const vs = s.vertexShader;
 assert.ok(vs.indexOf('varying vec3 vMistWorld;') < vs.indexOf('vec3 applyMist(') && vs.indexOf('vec3 applyMist(') < vs.indexOf('void main()'));
 assert.ok(vs.indexOf('float cloudShadowAt(') < vs.indexOf('void main()'));
 assert.equal(vs.split('varying vec3 vMistWorld;').length - 1, 1, 'the world point declared once');
 assert.ok(s.fragmentShader.includes('gl_FragColor.rgb=gl_FragColor.rgb*vMistK+vMistC;') && s.fragmentShader.includes('reflectedLight.directDiffuse*=vCloudShade;'));
 assert.ok(!s.fragmentShader.includes('applyMist(gl_FragColor') && !s.fragmentShader.includes('cloudShadowAt(vCloudWorld)'), 'still worked out per pixel');
 // The haze is affine in the colour: K x c + C equals it on any colour.
 const mist = (c, m, s, mc, air) => c.map((v, i) => (v * (1 - m) + mc[i] * m) * (1 - s) + air[i] * s);
 const C = mist([0, 0, 0], .3, .2, [.8, .84, .88], [.7, .75, .9]), K = mist([1, 1, 1], .3, .2, [.8, .84, .88], [.7, .75, .9])[0] - C[0];
 const c = [.21, .55, .13], direct = mist(c, .3, .2, [.8, .84, .88], [.7, .75, .9]);
 c.forEach((v, i) => assert.ok(Math.abs(v * K + C[i] - direct[i]) < 1e-12));
});

test('a shader with nowhere to hook is left alone rather than half patched', () => {
 const m = new T.MeshToonMaterial();
 applyCloudShadows(m, cloudShadowUniforms());
 const shader = {vertexShader: 'void main(){}', fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}};
 m.onBeforeCompile(shader, null);
 assert.ok(!shader.fragmentShader.includes('vCloudWorld'), 'the fragment reads a position the vertex never writes');
});
