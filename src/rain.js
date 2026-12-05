import * as T from 'three';
import {RAIN_POOL, BOX, NEAR, FAR, EDGE, WIDTH_PX, streakCount, streakLength, streakAlpha, streaksShown, rainSlant, rainWindow, rainShift} from './rain-look.js';

// THE STREAKS OF A SHOWER (piece 2 of the 1.0 work, step C2, 4 December 2026).
// Every number comes from rain-look.js (pure, tested); this file only draws.
//
// ONE PROGRAM, ONE DRAW, BUILT ONLY FOR A ROUND THAT CAN RAIN. `makeRain` is
// never called on a steady round (renderer.js `prepareRain`, behind the loading
// screen when `rainAhead`), so a round with no rain has no rain geometry,
// material, program or attribute. Nothing imports this file yet.
//
// A FIELD FIXED IN THE WORLD, SEEN THROUGH A WINDOW. Each streak is a seed
// spread over a box that repeats through the world and falls with time; it is
// drawn only inside a box round the view (rain-look.js rainWindow), wrapping
// from one face to the opposite one, where its fade is 0. The camera can turn,
// fly or jump and the rain stays put in the world: no seam, no pop
// (rain-look.js wrapStreak and streakFade are this shader's twins, and the
// tests hold them to it).
//
// A STREAK is one quad: its two ends projected, widened across the line on
// screen by WIDTH_PX (as Line2 widens a line), soft at its sides and tapered
// at both ends. No texture. Unlit: its colour is the fog's grey, lifted under
// lit floodlights (rain-look.js rainColour), so it is dark at night with the
// lamps off and never blooms.
//
// KEPT OUT of the god rays' sun mask (`noSunMask`), the shadow maps (no
// `castShadow`), the instance cull (`noCull`); the pond probes hide it
// (renderer.js probeCapture). Drawn after the water (renderOrder 6).

const VERTEX = `
attribute vec4 seed;
uniform vec3 rainCentre,rainShift,rainBox,rainFall,rainEye;
uniform vec2 rainNear,rainFar,rainScreen;
uniform float rainLength,rainWidth,rainEdge;
varying float vSide,vAlong,vFade;
void main(){
 // The streak's place: the seed over the box, moved by the fall, wrapped into
 // the window (rain-look.js wrapStreak).
 vec3 lo=rainCentre-.5*rainBox;
 vec3 p=lo+mod(seed.xyz*rainBox+rainShift-lo,rainBox);
 // Its fade (rain-look.js streakFade): out at every face, in near the eye, out
 // far from it.
 vec3 face=.5*rainBox-abs(p-rainCentre);
 float r=distance(p,rainEye);
 float fade=smoothstep(0.,rainEdge,face.x)*smoothstep(0.,rainEdge,face.y)*smoothstep(0.,rainEdge,face.z)
  *smoothstep(rainNear.x,rainNear.y,r)*(1.-smoothstep(rainFar.x,rainFar.y,r));
 // Its two ends: the drop, and its trail up the way it fell.
 float len=rainLength*(.75+.5*seed.w);
 vec4 a=projectionMatrix*viewMatrix*vec4(p,1.),b=projectionMatrix*viewMatrix*vec4(p-rainFall*len,1.);
 vSide=position.x;vAlong=position.y;vFade=fade*(.7+.6*fract(seed.w*7.31));
 // Faded out, or an end at or behind the eye: nothing drawn.
 if(fade<=0.||a.w<.1||b.w<.1){gl_Position=vec4(2.,2.,2.,1.);vFade=0.;return;}
 vec2 d=(b.xy/b.w-a.xy/a.w)*rainScreen;float l=length(d);
 d=l>1e-4?d/l:vec2(0.,1.);
 // Half its width (plus a pixel of soft side) in clip units: a pixel is
 // 2/rainScreen of the screen's span.
 vec2 n=vec2(-d.y,d.x)*(rainWidth+1.)/rainScreen;
 vec4 c=mix(a,b,position.y);
 c.xy+=n*position.x*c.w;
 gl_Position=c;
}`;

const FRAGMENT = `
uniform vec3 rainColor;uniform float rainAlpha;
varying float vSide,vAlong,vFade;
void main(){
 float taper=smoothstep(0.,.35,vAlong)*(1.-smoothstep(.65,1.,vAlong));
 float alpha=rainAlpha*vFade*(1.-vSide*vSide)*taper;
 if(alpha<.003)discard;
 gl_FragColor=vec4(rainColor,alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

// A small seeded stream, so every copy of the game draws the same rain.
function stream(seed) {
 let s = seed >>> 0 || 1;
 return () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// The streaks. `seed`: a whole number (the course's, hashed by the caller).
export function makeRain({seed = 1} = {}) {
 const geometry = new T.InstancedBufferGeometry();
 // One quad: x across (-1..1), y along (0 the drop, 1 the end of its trail).
 geometry.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3));
 geometry.setIndex([0, 1, 2, 2, 1, 3]);
 const r = stream(seed), seeds = new Float32Array(RAIN_POOL * 4);
 for (let i = 0; i < seeds.length; i++) seeds[i] = r();
 geometry.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 4));
 geometry.instanceCount = 0;
 const uniforms = {
  rainCentre: {value: new T.Vector3()}, rainShift: {value: new T.Vector3()}, rainBox: {value: new T.Vector3(...BOX)},
  rainFall: {value: new T.Vector3(0, -1, 0)}, rainEye: {value: new T.Vector3()},
  rainNear: {value: new T.Vector2(...NEAR)}, rainFar: {value: new T.Vector2(...FAR)}, rainScreen: {value: new T.Vector2(1, 1)},
  rainLength: {value: .7}, rainWidth: {value: WIDTH_PX}, rainEdge: {value: EDGE},
  rainColor: {value: new T.Color(0, 0, 0)}, rainAlpha: {value: 0},
 };
 // Both sides: the quad is widened across the line on screen, so which way it
 // winds depends on which way the streak runs there (front-face culling drew
 // none of them, 4 December 2026).
 const material = new T.ShaderMaterial({uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, depthTest: true, fog: false, lights: false, side: T.DoubleSide});
 material.customProgramCacheKey = () => 'fairway-rain-v1';
 const mesh = new T.Mesh(geometry, material);
 mesh.name = 'Rain';
 mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; mesh.renderOrder = 6; mesh.visible = false;
 mesh.userData.noSunMask = true; mesh.userData.noCull = true;
 const centre = {x: 0, y: 0, z: 0}, shift = {x: 0, y: 0, z: 0};

 // Each frame while it rains (renderer.js weatherRain). `state`:
 //  rain 0..1 (the eased, effective rain), tier, pick, mode (the camera's),
 //  eye and forward ({x, y, z}), time (seconds, the view's own clock), wind
 //  (mph) and windDirection (degrees), colour ({r, g, b}, rain-look.js
 //  rainColour), width and height (the drawing buffer's pixels), pixelRatio.
 function update(state) {
  const count = streaksShown(state.mode) ? streakCount(state.tier, state.rain, state.pick) : 0;
  geometry.instanceCount = count;
  mesh.visible = count > 0;
  if (!count) return;
  const slant = rainSlant(state.wind, state.windDirection);
  rainWindow(state.eye, state.forward, centre);
  rainShift(state.time, slant, shift);
  uniforms.rainCentre.value.set(centre.x, centre.y, centre.z);
  uniforms.rainShift.value.set(shift.x, shift.y, shift.z);
  uniforms.rainEye.value.set(state.eye.x, state.eye.y, state.eye.z);
  uniforms.rainFall.value.set(slant.x, slant.y, slant.z);
  uniforms.rainLength.value = streakLength(state.tier, state.pick);
  uniforms.rainAlpha.value = streakAlpha(state.rain, state.pick);
  uniforms.rainWidth.value = WIDTH_PX * (state.pixelRatio || 1);
  uniforms.rainScreen.value.set(Math.max(1, state.width || 1), Math.max(1, state.height || 1));
  uniforms.rainColor.value.setRGB(state.colour.r, state.colour.g, state.colour.b);
 }

 // Behind the loading screen (renderer.js ready, as a stand-in): one streak,
 // fully transparent, so the compile and the first frame build and first draw
 // the program. `on` false puts it back to nothing drawn.
 function warm(on) {
  geometry.instanceCount = on ? 1 : 0;
  uniforms.rainAlpha.value = 0;
  mesh.visible = !!on;
 }

 function dispose() { geometry.dispose(); material.dispose(); }

 return {mesh, update, warm, dispose};
}
