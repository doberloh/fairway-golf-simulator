import * as T from 'three';
import {MAX_CLOUDS} from './clouds.js';
import {INSTANCED_WORLD_POINT} from './world-point.js';

// The shadow a cloud casts on the course.
//
// Patched into every lit material, so no extra render pass: the cost is one
// projection plus MAX_CLOUDS distance tests per fragment, all against the same
// projected point.
//
// It reads the positions of the actual cloud meshes rather than a noise field.
// That is the whole point of the rewrite -- the shadow provably belongs to a
// cloud you can see overhead, it follows the terrain for free, and a test can
// put a cloud at a known place and check the ground went dark in the right one.
//
// Chunk ownership is three deep. CSM holds <lights_fragment_begin> and
// <lights_pars_begin>; ground.js holds <common>, <color_fragment> and
// <begin_vertex>; this holds <lights_fragment_end> and, after mist.js,
// <fog_vertex>. Check that list before adding a fourth patch.

// Where the world position is written: <fog_vertex>, which nothing replaces
// (applyCloudShadows says why not <project_vertex>).
export const CLOUD_HOOK = '#include <fog_vertex>';

export const cloudShadowUniforms = () => ({
 // xyz is the cloud's centre, w its radius.
 cloudDiscs: {value: Array.from({length: MAX_CLOUDS}, () => new T.Vector4(0, 1e6, 0, 1))},
 // One opacity per cloud, shared with the mesh so a cloud and the shadow it
 // throws fade together. Without it a wrapping cloud still drags a hard-edged
 // shadow across the course even though the cloud itself has gone soft.
 cloudFade: {value: new Float32Array(MAX_CLOUDS).fill(1)},
 // How many of the slots above hold a cloud whose shadow can be seen
 // (packCloudShadows); the shader stops there.
 cloudCount: {value: MAX_CLOUDS},
 cloudSun: {value: new T.Vector3(0, 1, 0)},
 // How much of the direct sun a cloud takes directly beneath it.
 cloudDepth: {value: .45},
 // Fraction of the radius over which the edge softens. A hard core with a quick
 // rim is what makes the shadow read as drawn rather than as haze.
 cloudEdge: {value: .15},
});

const SHADOW_GLSL = `
uniform vec4 cloudDiscs[${MAX_CLOUDS}];
uniform float cloudFade[${MAX_CLOUDS}];
uniform int cloudCount;
uniform vec3 cloudSun;
uniform float cloudDepth,cloudEdge;
float cloudShadowAt(vec3 world){
 float shade=0.;
 for(int i=0;i<${MAX_CLOUDS};i++){
  if(i>=cloudCount)break;
  vec4 disc=cloudDiscs[i];
  // Where the ray from here toward the sun reaches this cloud's altitude. This
  // is what puts the shadow where the sun would actually throw it, offset from
  // the cloud rather than directly underneath.
  float t=(disc.y-world.y)/max(cloudSun.y,.08);
  if(t<=0.)continue;
  vec2 hit=world.xz+cloudSun.xz*t;
  float d=length(hit-disc.xz)/max(disc.w,1.);
  shade=max(shade,(1.-smoothstep(1.-cloudEdge,1.,d))*cloudFade[i]);
 }
 return 1.-shade*cloudDepth;
}
`;

export function applyCloudShadows(material, uniforms) {
 // TWO FLAGS, BECAUSE THERE ARE TWO QUESTIONS.
 //
 // `cloudMesh` means the material IS a cloud, and must not be shaded by one.
 // `cloudShadowed` means this material has already been patched. Both used to
 // be `userData.clouds`, set here on EVERY material it patched and in clouds.js
 // on the one cloud material -- so any later code asking "is this a cloud?" got
 // yes from thirty-four materials. That is exactly what happened: a per-cloud
 // opacity patch keyed on it, every lit material in the scene took a fade
 // attribute its geometry does not have, read zero, and the whole course went
 // invisible at the one graphics tier that turns clouds on.
 if (!material || material.userData.cloudShadowed || material.userData.cloudMesh) return;
 const previous = material.onBeforeCompile;
 material.onBeforeCompile = function (shader, renderer) {
  // CSM assigns onBeforeCompile rather than wrapping it, so whatever was here
  // first has to be called explicitly or it is lost.
  previous?.call(this, shader, renderer);
  // A shader with no <begin_vertex> has no `transformed` to place (a sprite);
  // one with no <fog_vertex> has nowhere to hook. Neither is lit ground.
  if (!shader.vertexShader.includes('#include <begin_vertex>') || !shader.vertexShader.includes(CLOUD_HOOK)) return;
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = shader.vertexShader
   .replace('#include <common>', '#include <common>\nvarying vec3 vCloudWorld;')
   // AT <fog_vertex>, NOT <project_vertex> (30 November 2026). windMaterial
   // (textures.js) replaces <project_vertex> outright, so on every wind-moved
   // material -- trees, tufts, long grass, scatter blades, flowers, ferns,
   // the far heath's domes, which write their own projection -- this
   // replace found nothing, vCloudWorld was never written, and every one of
   // them took the cloud's shadow at one unset position: all the foliage on
   // the course dimming at once, and none of it under the shadow that lay on
   // the ground beside it (High and Ultra, which draw clouds). <fog_vertex>
   // comes after the projection in every lit material and nothing here
   // replaces it (mist.js hooks it the same way). With instanceMatrix applied,
   // or every instance but the first reports the wrong position.
   .replace(CLOUD_HOOK, `${CLOUD_HOOK}
   #ifdef USE_INSTANCING
    vCloudWorld=${INSTANCED_WORLD_POINT};
   #else
    vCloudWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   #endif`);
  // AT THE VERTEX, where the material asks (world-point.js
  // CARPET_HAZE_AT_VERTEX, the carpet): the cloud's shade worked out at each
  // corner and only applied in the fragment, where sun arrives as before.
  if (this.userData.hazeAtVertex) {
   shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>' + SHADOW_GLSL + '\nvarying float vCloudShade;')
    .replace(`vCloudWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   #endif`, `vCloudWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   #endif
   vCloudShade=cloudShadowAt(vCloudWorld);`);
   shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vCloudShade;')
    .replace('#include <lights_fragment_end>', 'if(any(greaterThan(reflectedLight.directDiffuse,vec3(0.))))reflectedLight.directDiffuse*=vCloudShade;\n#include <lights_fragment_end>');
   return;
  }
  shader.fragmentShader = shader.fragmentShader
   .replace('#include <common>', '#include <common>\nvarying vec3 vCloudWorld;' + SHADOW_GLSL)
   // After the lights have accumulated, where "how much sun reaches here" is a
   // single number. Ambient is left alone: a cloud blocks the sun, not the sky.
   // Only where some sun arrives (the frame-rate goal, 23 October 2026): in a
   // shadow already -- a tree's, a hill's -- direct light is zero and a cloud
   // can take nothing from it, so the disc tests are skipped there. Large
   // shaded stretches of forest floor skip them together; the picture is the
   // same.
   .replace('#include <lights_fragment_end>',
    'if(any(greaterThan(reflectedLight.directDiffuse,vec3(0.))))reflectedLight.directDiffuse*=cloudShadowAt(vCloudWorld);\n#include <lights_fragment_end>');
 };
 material.userData.cloudShadowed = true;
 material.needsUpdate = true;
}

// ONLY THE CLOUDS WHOSE SHADOW CAN BE SEEN (the frame-rate goal, 23 October
// 2026). Every lit pixel tested all MAX_CLOUDS clouds, and that loop was about
// 15% of an Ultra frame on Redwood (RESEARCH.md, *Frame time on Ultra*). A
// pixel's shade is the darkest of the clouds' shadows on it, so a cloud whose
// shadow cannot fall anywhere in view changes no pixel: each frame the clouds
// that can are copied to the front of the shader's arrays and `cloudCount`
// says how many. The picture is the same, exactly.
//
// WHERE A SHADOW CAN FALL. A receiver at height y is shaded by a cloud when the
// ray toward the sun reaches the cloud's altitude within its radius: the
// shadow there is the cloud's disc moved by -sun.xz * (cloud.y - y) / sun.y
// (cloudShadowAt, with the same .08 floor under sun.y). Over every height a
// receiver can have, `low` to `high` (and never above the cloud), that disc
// sweeps a slanted cylinder; its box is tested against the view `frustum`. A
// faded-out cloud throws nothing and is left out too.
//
// Anything that draws the scene from somewhere other than the camera (the
// water's probes) must put every cloud back first: `allCloudShadows`.
const shadowBox = new T.Box3();
export function packCloudShadows(uniforms, discs, fades, sun, frustum, low, high) {
 const out = uniforms.cloudDiscs.value, fadeOut = uniforms.cloudFade.value, sy = Math.max(sun.y, .08);
 let n = 0;
 for (let i = 0; i < discs.length; i++) {
  const d = discs[i], fade = fades[i], top = Math.min(high, d.y), r = Math.max(d.w, 1);
  if (!(fade > 0) || top <= low) continue;
  const ax = d.x - sun.x * (d.y - low) / sy, az = d.z - sun.z * (d.y - low) / sy;
  const bx = d.x - sun.x * (d.y - top) / sy, bz = d.z - sun.z * (d.y - top) / sy;
  shadowBox.min.set(Math.min(ax, bx) - r, low, Math.min(az, bz) - r);
  shadowBox.max.set(Math.max(ax, bx) + r, top, Math.max(az, bz) + r);
  if (!frustum.intersectsBox(shadowBox)) continue;
  out[n].copy(d); fadeOut[n] = fade; n++;
 }
 uniforms.cloudCount.value = n;
 return n;
}
export function allCloudShadows(uniforms, discs, fades) {
 for (let i = 0; i < discs.length; i++) { uniforms.cloudDiscs.value[i].copy(discs[i]); uniforms.cloudFade.value[i] = fades[i]; }
 uniforms.cloudCount.value = discs.length;
}
