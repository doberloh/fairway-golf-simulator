import * as T from 'three';
import {INSTANCED_WORLD_POINT} from './world-point.js';
import {BANK_GROUND_GLSL, BANK_SOFT_HALF, BANK_SOFT_BLUR, bankSoftBand} from './sky-clouds.js';

// The shade the painted cloud banks cast on the course (High and Ultra).
//
// Patched into every lit material, so no extra render pass: one read of the
// dome's own bank texture per pixel (sky-clouds.js BANK_GROUND_GLSL, the GLSL
// twin of bankShadeAt), at the ground point's own place. The banks are pinned
// to the course (renderer.js updateBankShade writes the dome's `bankOffset` and
// the ground's `bankShift` from one frame's camera and clock), so the shade
// lies where the dome, seen from the ground toward the key light, shows a
// bank. Since 4 December 2026 (step 6, the owner: "roughly the same shape with
// smoothing and very soft edges") it is soft: the read is of the texture's A,
// the bank's hard footprint blurred (sky-clouds.js bakeBankShade), at level
// `bankBlur`, cut by a wide band `bankSoft`; its half-way line sits on the
// drawn outline, the edge fades over about 140 m (the default, option B).
// tests/sky-clouds.test.mjs holds that arithmetic; tests/bank-shade.test.mjs
// holds this text to it.
//
// THE ONLY FORM SINCE 4 DECEMBER 2026 (bank shadows step 5, the owner: "Yes:
// take the 3D clouds out and use these shadows"). Before it, sixteen 3D cloud
// meshes each threw a round disc of shade, tested per pixel against every
// cloud whose shadow could fall in view; meshes, discs and their packing are
// gone. RESEARCH.md, *Shadows from the painted banks*, steps 1 to 5.
//
// Chunk ownership is three deep. CSM holds <lights_fragment_begin> and
// <lights_pars_begin>; ground.js holds <common>, <color_fragment> and
// <begin_vertex>; this holds <lights_fragment_end> and, after mist.js,
// <fog_vertex>. Check that list before adding a fourth patch.

// Where the world position is written: <fog_vertex>, which nothing replaces
// (applyCloudShadows says why not <project_vertex>).
export const CLOUD_HOOK = '#include <fog_vertex>';

// `banks`: the dome's bank texture (renderer.js addSky). The renderer builds
// these only where there is a dome and the tier has cloud shade (High, Ultra:
// `quality.clouds`); Phone, Low and Medium get none, so no term, no uniform
// and no sampler reach their lit materials.
export const cloudShadowUniforms = (banks = null) => ({
 // How much of the direct light a bank takes directly beneath it: the tier's
 // `quality.clouds` (.55), set once at build (tools/capture/rough-ball.mjs
 // zeroes it for a capture and restores it, so it is never written per frame).
 cloudDepth: {value: .45},
 // The dome's own texture, the ground's `bankShift` (sky-clouds.js
 // groundShift) and the strength now (bankShadeNow, 0 while the floodlights
 // are lit), the last two written each frame by renderer.js updateBankShade.
 skyBanks: {value: banks},
 bankShift: {value: new T.Vector2()},
 bankNow: {value: 0},
 // The soft shade's two numbers (sky-clouds.js BANK_SOFT_HALF, BANK_SOFT_BLUR,
 // PLACED): the band about the blurred cover's .5, as [lo, hi], and the mip
 // level it is read at. Set here once and never written per frame; a capture
 // may write them to show the owner the options (BANK_SOFT_OPTIONS) from one
 // build.
 bankSoft: {value: new T.Vector2(...bankSoftBand(BANK_SOFT_HALF))},
 bankBlur: {value: BANK_SOFT_BLUR},
});

// The banks' shade: one read of the dome's own texture (its A, at an explicit
// level), times the tier's depth and the strength. Still one sampler: the
// same `skyBanks` the crisp cut read, so the ground program's count is as
// before (11 of 16 by day).
//
// NOT IN A PROGRAM WITH SPOT-LIGHT SHADOW MAPS. graphics.js keeps the floodlit
// ground with its casters one texture unit spare (13 of 16 samplers counted
// on High, 3 December 2026), and a program that fails to link draws nothing;
// lamps are hidden by day, so by day the count is 0 and the term is there.
// The strength is also 0 on the processor whenever the floodlights are lit,
// with or without casters, so lamp light is never dimmed by a cloud. With the
// lamps off at night the key light is the moon, and the banks shade it.
const SHADOW_GLSL = `
#if NUM_SPOT_LIGHT_SHADOWS==0
uniform sampler2D skyBanks;
uniform vec2 bankShift,bankSoft;
uniform float bankNow,cloudDepth,bankBlur;
${BANK_GROUND_GLSL}
float cloudShadowAt(vec3 world){return 1.-bankGroundShade(world.xz)*cloudDepth*bankNow;}
#else
float cloudShadowAt(vec3 world){return 1.;}
#endif
`;

// Where the shade is applied, after the lights have accumulated, with no
// branch at all: where direct light is zero the product is zero either way.
// (Until step 6 the read had to sit outside any branch, its mip level chosen
// from derivatives; the soft shade's explicit level needs none, but the line
// stays branch-free.) tools/variants/ultra-air.mjs strips this exact line.
const APPLY_GLSL = 'reflectedLight.directDiffuse*=cloudShadowAt(vCloudWorld);\n';

export function applyCloudShadows(material, uniforms) {
 // `cloudShadowed` means this material has already been patched. (Until the
 // 3D clouds went, a second flag, `cloudMesh`, marked the one cloud material,
 // which was never shaded; both had once been one flag, `userData.clouds`, and
 // a patch keyed on it turned the whole course invisible: RESEARCH.md.)
 if (!material || material.userData.cloudShadowed) return;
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
   // the ground beside it. <fog_vertex> comes after the projection in every
   // lit material and nothing here replaces it (mist.js hooks it the same
   // way). With instanceMatrix applied, or every instance but the first
   // reports the wrong position.
   .replace(CLOUD_HOOK, `${CLOUD_HOOK}
   #ifdef USE_INSTANCING
    vCloudWorld=${INSTANCED_WORLD_POINT};
   #else
    vCloudWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   #endif`);
  // AT THE VERTEX, where the material asks (world-point.js
  // CARPET_HAZE_AT_VERTEX, off, so unused in the game): the shade worked out at
  // each corner and only applied in the fragment. The bank read is then a
  // vertex-shader texture read (textureLod at `bankBlur`, as in the fragment).
  if (this.userData.hazeAtVertex) {
   shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>' + SHADOW_GLSL + '\nvarying float vCloudShade;')
    .replace(`vCloudWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   #endif`, `vCloudWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   #endif
   vCloudShade=cloudShadowAt(vCloudWorld);`);
   shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vCloudShade;')
    .replace('#include <lights_fragment_end>', 'reflectedLight.directDiffuse*=vCloudShade;\n#include <lights_fragment_end>');
   return;
  }
  shader.fragmentShader = shader.fragmentShader
   .replace('#include <common>', '#include <common>\nvarying vec3 vCloudWorld;' + SHADOW_GLSL)
   // After the lights have accumulated, where "how much sun reaches here" is a
   // single number. Ambient is left alone: a cloud blocks the sun, not the sky.
   .replace('#include <lights_fragment_end>', APPLY_GLSL + '#include <lights_fragment_end>');
 };
 material.userData.cloudShadowed = true;
 material.needsUpdate = true;
}
