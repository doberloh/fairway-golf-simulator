import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {applyCloudShadows, cloudShadowUniforms, CLOUD_HOOK} from '../src/cloud-shadows.js';
import {windMaterial} from '../src/textures.js';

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
const writes = src => /vCloudWorld=\(modelMatrix\*instanceMatrix\*vec4\(transformed,1\.\)\)\.xyz;/.test(src);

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
  assert.ok(s.uniforms.cloudDiscs, `${what}: no cloud uniforms`);
 }
 assert.equal(CLOUD_HOOK, '#include <fog_vertex>');
 assert.ok(T.ShaderLib.toon.vertexShader.includes(CLOUD_HOOK), 'three\'s toon shader has no <fog_vertex>');
});

test('a shader with nowhere to hook is left alone rather than half patched', () => {
 const m = new T.MeshToonMaterial();
 applyCloudShadows(m, cloudShadowUniforms());
 const shader = {vertexShader: 'void main(){}', fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}};
 m.onBeforeCompile(shader, null);
 assert.ok(!shader.fragmentShader.includes('vCloudWorld'), 'the fragment reads a position the vertex never writes');
});
