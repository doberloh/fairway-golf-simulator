import * as T from 'three';
import {random} from './course.js';
import {biomeOf} from './biomes.js';
import {regionOf} from './regions.js';
import {CROWN_GLOW_CEIL,CROWN_GLOW_BEHIND_POW,CROWN_GLOW_EDGE_POW,CROWN_GLOW_GAIN} from './daylight.js';
// Locally generated, tileable albedo + relief. Different turf cuts have their
// own blade scale and coverage; exposed land changes with the biome.
// The scene's one toon ramp.
//
// A MeshToonMaterial with no gradientMap does NOT shade from dark to light. Look
// at three's gradientmap_pars_fragment: the fallback is
// mix(vec3(0.7), vec3(1.0), ...) -- a hard floor of 0.7, so a surface facing
// directly away from the sun still takes seventy percent of its light. The
// ground has always supplied this ramp, whose darkest step is 90/255, and so
// bottomed out at 0.35. Anything without the ramp therefore could not get darker
// than roughly twice the ground beneath it.
//
// That went unnoticed while the sun was fixed high and bright. A low sun is what
// exposed it: the ground went to dusk and the grass stayed at noon.
//
// THE RAMP IS COLOURED (the cartoon overhaul's lighting, round 1). Painted
// films shade toward a cool colour, not toward grey: the side of a crown
// turned from the sun goes blue-violet, the way skylight fills it. three reads
// only the ramp's red channel, so the chunk is taught to read all three, and
// each landscape's `light.shade` (biomes.js) leans the two dark steps toward
// its own hue at unchanged brightness. A grey ramp draws exactly as before.
T.ShaderChunk.gradientmap_pars_fragment=T.ShaderChunk.gradientmap_pars_fragment.replace('vec3( texture2D( gradientMap, coord ).r )','texture2D( gradientMap, coord ).rgb');
// THE GRADE (the cartoon overhaul's lighting, round 1). ACES, the filmic curve
// the game has always used, greys strong colour as it compresses it -- the
// copper of an autumn crown came out tan. The renderer now asks for three's
// custom tone mapping, which is ACES and then the colour given back a little
// (`GRADE`, PLACED by eye). In the one chunk every material and the bloom's
// composite include, so it costs no pass of its own.
export const GRADE=1.12;
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
 `vec3 CustomToneMapping( vec3 color ) { color = ACESFilmicToneMapping( color ); float grey = dot( color, vec3( .2126, .7152, .0722 ) ); return max( mix( vec3( grey ), color, ${GRADE.toFixed(3)} ), 0. ); }`);
// THE TURF AS THE LANDSCAPE PAINTS IT (24 November 2026). The owner: "our
// grasses are almost too neon and too light colored on all of our biomes ...
// It tends to also get washed out on the projector screens". From the first
// commit the ground took each landscape's turf colours lifted before drawing
// them -- semi-rough 13% brighter, fairway, fringe and green 5 to 15 points
// more saturated and 4 to 8 lighter (three's offsetHSL, which works in linear
// colour, so the push was bigger than it reads) -- and the grade above, added
// later, puts colour back on top of that. Both together turned a lawn green
// toward lime, and lifted the turf into the top of the tone curve, where its
// slopes, stripes and shade are squeezed together. The landscapes' colours are
// now drawn as written (every landscape already paints its green lighter than
// its fringe, and its fringe lighter than its fairway).
//
// Round 2: that alone left the ROUGH -- most of any picture, and never lifted,
// only tinted toward a pale yellow -- the brightest, limiest thing on the
// screen. Every turf colour, rough and its tint included, is now taken down
// (`turfGrade`): less saturated and darker, in proportion to how GREEN it is,
// so desert straw and links fescue hardly move. The 3D grass tufts take the
// same (vegetation.js), or they would stand out pale on darker ground. TURF_SAT
// and TURF_VALUE PLACED by eye on before-and-after pictures (RESEARCH, *The
// turf as the landscape paints it*).
export const TURF_SAT=.8,TURF_VALUE=.84;
export function turfGrade(color){
 const c=new T.Color(color),l=.2126*c.r+.7152*c.g+.0722*c.b;
 // How green, as the ground shader's slope tint judges it (linear colour).
 const w=Math.max(0,Math.min(1,(c.g-Math.max(c.r,c.b))/Math.max(l,1e-4)*2.5));
 const s=1-(1-TURF_SAT)*w,v=1-(1-TURF_VALUE)*w;
 return new T.Color(Math.max(0,(l+(c.r-l)*s)*v),Math.max(0,(l+(c.g-l)*s)*v),Math.max(0,(l+(c.b-l)*s)*v));
}
export function turfPalette(bio){
 return {rough:turfGrade(new T.Color(bio.rough).lerp(new T.Color(bio.roughTint??'#b6bc65'),.23)),semi:turfGrade(bio.semi),fairway:turfGrade(bio.fairway),fringe:turfGrade(bio.fringe),green:turfGrade(bio.green),sand:'#ffebbd'};
}
// Round 2: eight steps where there were four, falling faster through the lit
// half. With four, a slope turned 30 degrees from a noon sun drew 8% darker
// than the flat beside it and the desert's dunes had no shape at all; now it
// is about 15%. The darkest step keeps a floor (a course you cannot read is a
// bug, not a mood).
const RAMP=[70,84,100,122,150,184,218,250],LEAN=[.9,.85,.7,.5,.3,.15,.05,0];
export function rampSteps(shade){
 const c=shade?new T.Color(shade):null,l=c?.2126*c.r+.7152*c.g+.0722*c.b:1,data=new Uint8Array(RAMP.length*4);
 RAMP.forEach((g,i)=>{for(let k=0;k<3;k++){const hue=c?[c.r,c.g,c.b][k]/l:1;data[i*4+k]=Math.round(Math.min(255,g*(1+(hue-1)*LEAN[i])));}data[i*4+3]=255;});
 return data;
}
export function toonRamp(view){
 const t=new T.DataTexture(rampSteps(view?.world?.bio?.light?.shade),RAMP.length,1);
 t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
 view?.resources?.push(t);
 return t;
}

// A RIM OF SKY ROUND A CROWN (the cartoon overhaul's lighting, round 1).
// Where a surface turns away from the eye it catches the sky behind it -- the
// bright edge that separates a painted tree from the trees behind it (Barla's
// cell shading; the stylised-foliage tutorials, RESEARCH *The overhaul's
// lighting*). The sky's own colour, so it follows the clock to dusk and night
// with no constants of its own, and the sun's colour on top where the sun
// stands behind the crown. Times the surface's colour, so a red maple's rim is
// red. Chained after any other `onBeforeCompile` (windMaterial).
//
// A PAINTED CROWN'S PROGRAM WITHOUT ITS SHADOW-RECEIVING CODE, BUILT AND
// SWITCHED OFF (piece 2 of the 1.0 work, step B2's saving, R1; RESEARCH.md
// *Step B2: crowns that glow at a low sun*; see CROWN_SHADOW_CODE below for
// why it is off). What it does when on: every mesh drawn with this material -- the painted leaf parts
// vegetation.js addModelSpecies builds, and instance-cull.js's far, tiny,
// fade, see-through and shadow-twin copies of them -- has `receiveShadow`
// false (vegetation.js, A PAINTED CROWN DOES NOT RECEIVE THE SHADOW MAP). But
// three makes that a uniform, not part of the program, so the program was
// still built with USE_SHADOWMAP: a world position, a shadow normal and one
// shadow coordinate per map (three on High and Ultra) on every crown vertex,
// handed on as varyings, and on High and Ultra CSM's cascade selection on
// every crown pixel, all to multiply by a shadow that is never read. The head
// below takes USE_SHADOWMAP away again in both stages (three puts its own
// defines before the body, and works the light counts in as plain numbers, so
// the counts are untouched). With no shadow map named, CSM's chunk takes its
// own one-light branch, the same light for a pixel that receives none.
// Under floodlights a spot light's coordinate is worked out outside
// USE_SHADOWMAP and stays, as three needs it for a spot's projected picture.
// THE TRAP, when on: a mesh on this material can never receive a shadow,
// whatever its flag says. The casting is untouched (three's own depth material).
// CROWN_SHADOW_CODE true is the build before, to the byte, and IT IS TRUE:
// R1 is built and SWITCHED OFF (3 December 2026). With it off (false), the
// smoke journey `floodlit-night` (Ultra, lights switched on early in a
// round) froze 0.7 to 4.4 s in 6 of 16 runs beside the owner's game, the
// build before in 0 of 14; no program is created or linked at the switch in
// either build, and the cause was not found (RESEARCH.md *Step B2*, R1).
// Open work under the piece 2 entry in TODO.md. Not measured either way.
export const CROWN_SHADOW_CODE=true;
export const CROWN_NO_SHADOW_HEAD='#ifdef USE_SHADOWMAP\n#undef USE_SHADOWMAP\n#endif\n';
// THE CROWN GLOW, ON IN THE GAME on every tier (piece 2, step B2; the
// owner's pick of 5 December 2026 from pictures: "B: Bolder 1, brighter
// leaves"). Every painted crown's direct light is three's toon light with
// the glow: at a low sun (`crownGlow`, daylight.js solarState, written by the
// renderer into the view's one uniform every frame: one program whatever the
// hour), where the crown stands between the eye and the sun, its ramp
// coordinate is pulled toward CROWN_GLOW_CEIL by the weight glow x behind^2 x
// edge and the sun's term on the leaf is times (1 + 1.5 x weight)
// (daylight.js crownGlowAt, the same numbers). It passes the crown's sunlit
// side on purpose (daylight.js says why). Only the sun's light (`isSun`),
// never a lamp; the term is times `directLight.color`, so the sun's
// zero-strength twin on High and Ultra adds nothing. One ramp read, no branch.
// Passed over: mild, medium, strong, bold2 (light through the leaves), bold3
// (a golden edge). A capture can take it out (renderer.js `setCrownGlowPick`
// with 'off', `view.crownGlowOff`): the crown's text and program key are then
// the build before the glow's to the character (tests/crown-glow-trial.test.mjs
// pins them); nothing in the game does. No view (no uniform to drive): no glow.
// R1 (CROWN_SHADOW_CODE) is untouched and stays off.
export const CROWN_GLOW_ANCHOR='#include <lights_toon_pars_fragment>';
const timesGlsl=(x,n)=>Array(n).fill(x).join('*');
export const CROWN_GLOW_GLSL=`
uniform float crownGlow;
#if defined( USE_GRADIENTMAP ) && NUM_DIR_LIGHTS>0
void RE_Direct_Crown(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in ToonMaterial material,inout ReflectedLight reflectedLight){
 float base=dot(geometryNormal,directLight.direction)*.5+.5;
 float isSun=step(.9999,dot(directLight.direction,directionalLights[0].direction));
 float behind=max(dot(-geometryViewDir,directLight.direction),0.);
 float edge=1.-max(dot(geometryNormal,geometryViewDir),0.);
 float w=crownGlow*isSun*${timesGlsl('behind',CROWN_GLOW_BEHIND_POW)}*${timesGlsl('edge',CROWN_GLOW_EDGE_POW)};
 float coord=mix(base,max(base,${CROWN_GLOW_CEIL.toFixed(3)}),w);
 vec3 irradiance=vec3(texture2D(gradientMap,vec2(coord,0.)).r)*directLight.color;
 reflectedLight.directDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor)*(1.+${CROWN_GLOW_GAIN.toFixed(3)}*w);
}
#undef RE_Direct
#define RE_Direct RE_Direct_Crown
#endif`;
export function rimLit(material,strength=.35,view=null){
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey;
 const glows=()=>!!view&&view.crownGlowOff!==true;
 material.userData.crownRim=true;
 material.customProgramCacheKey=()=>key.call(material)+'-rim'+strength+(glows()?'-glow':'');
 material.onBeforeCompile=shader=>{compile?.(shader);
  if(glows()){
   if(!shader.fragmentShader.includes(CROWN_GLOW_ANCHOR))throw Error('rimLit: the crown glow\'s anchor is missing');
   shader.uniforms.crownGlow=view.crownGlowU??={value:0};
   shader.fragmentShader=shader.fragmentShader.replace(CROWN_GLOW_ANCHOR,CROWN_GLOW_ANCHOR+CROWN_GLOW_GLSL);
  }
  if(!CROWN_SHADOW_CODE){shader.vertexShader=CROWN_NO_SHADOW_HEAD+shader.vertexShader;shader.fragmentShader=CROWN_NO_SHADOW_HEAD+shader.fragmentShader;}
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 #if NUM_HEMI_LIGHTS>0
 {vec3 toEye=normalize(vViewPosition);float edge=1.-clamp(dot(normal,toEye),0.,1.);edge*=edge;edge*=edge;
  vec3 rim=hemisphereLights[0].skyColor;
  #if NUM_DIR_LIGHTS>0
  float behind=clamp(dot(-toEye,directionalLights[0].direction),0.,1.);rim+=directionalLights[0].color*behind*behind*.9;
  #endif
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*rim*edge*${strength.toFixed(3)};}
 #endif`);};
 return material;
}

export function surfaceTextures(biome,kind){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d'),rng=random((regionOf(biome)??biome)+':'+kind);
 const sand=['sand','shore','lip'].includes(kind)||kind==='land'&&biomeOf(biome).sandLand,rough=['land','rough'].includes(kind),short=['green','fringe','tee'].includes(kind);
 const region=regionOf(biome)??biome,density={pnw:1.4,florida:1.2,links:.8,mountain:.95,desert:.85,northeast:1,midwest:1.15}[region]||1;const bladeScale={pnw:1.15,florida:1.45,links:1.8,mountain:.8,desert:.8,northeast:1,midwest:1.1}[region]||1;
 const base=sand?194:rough?156:182;ctx.fillStyle=`rgb(${base},${base},${base})`;ctx.fillRect(0,0,512,512);
 const dots=sand?25000:10000*density;for(let i=0;i<dots;i++){
  const x=rng()*512,y=rng()*512,v=base-50+rng()*100;ctx.strokeStyle=`rgba(${v},${v},${v},.7)`;ctx.fillStyle=ctx.strokeStyle;
  if(sand){const r=.3+rng()*1.3;ctx.fillRect(x,y,r,r);}else{const len=(short?1.5:rough?5:3)+rng()*(short?3:rough?15:7);ctx.lineWidth=short?.65:rough?1.4*bladeScale:1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len*.35,y-len*(rough?bladeScale:1));ctx.stroke();}
 }
 if(rough&&biomeOf(biome).leafLitter)for(let i=0;i<180;i++){ctx.fillStyle=['#a07841','#b59152','#977343'][i%3];ctx.beginPath();ctx.ellipse(rng()*512,rng()*512,2+rng()*2,1+rng()*2,rng()*6,0,7);ctx.fill();}
 if(sand)for(let j=0;j<55;j++){ctx.strokeStyle='rgba(100,89,65,.07)';ctx.lineWidth=1;ctx.beginPath();for(let x=0;x<=512;x+=8){const y=(j*10+Math.sin(x/512*Math.PI*2)*3)%512;x?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;const repeat=short?1:rough?.17:.35;map.repeat.set(repeat,repeat);map.anisotropy=16;
 const bump=map.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;return {map,bump};
}
// PLANTS LEAN THE WAY THE WIND IS ACTUALLY BLOWING.
//
// This used to displace along a hard-coded diagonal -- x plus z times 0.45 --
// while the course carried a real `windDirection`, the HUD drew an arrow for it,
// and both the ball's drift and the clouds already agreed on which way that was.
// So the ball faded right, the clouds crossed right, and the grass leaned
// somewhere else. `windVec` is that same bearing, and it is the only direction
// in here now.
// `crown`: an imported tree or plant, modelled at unit height and scaled up by
// its instance, which bends as one body (below). The top of a 60 m redwood
// moves about a tenth of a metre on a still day and up to about 1.3 m at the peak of a gust
// in 15 mph; a fern's tips a centimetre or two. The procedural shapes and the
// grass keep a simpler lean-and-bob lever. `sway` scales all of it: the
// Graphics panel's "Wind in the trees and grass".
//
// `leaf`: with `crown`, whether this part rustles as well as bends.
//
// `rooted`: with `crown`, a procedural tree built from many instances -- a
// trunk, branches and leaf pieces each placed on their own -- whose tree it
// belongs to comes from a per-instance `treeRoot` (root x, y, z and the tree's
// height) rather than from the instance itself. Without it every leaf piece
// would bend about its own middle and part company with its branch.
//
// A TREE MOVES AS ONE BODY. Measured trees behave as damped oscillators in
// their first mode: the whole stem bends one way, curving more toward the top,
// at a natural frequency set by its girth over its height squared -- about 0.4
// swings a second for a 15 m tree, 0.2-0.5 for conifers, slower as they get
// taller (Moore and Maguire 2004; RESEARCH.md, *How a tree moves in the wind*).
// Leaves only add a small, fast rustle on top. So for an imported tree (`crown`)
// every part -- bark, limbs, foliage -- takes ONE displacement, a function of
// its height up the tree alone: the cantilever shape h^2 (3 - h) / 2, applied
// along the wind with a little crosswind, then pulled back to its original
// distance from the base so the stem CURVES rather than shears (the "main
// bending" of Crysis, GPU Gems 3 ch. 16). The first build moved the leaves
// separately from the trunk and shivered them fast, which the owner saw
// straight away as a crown sliding about on its trunk.
//
// The bend grows with the square of height, so at a ball's height up a trunk
// it is millimetres: the trunk the physics collides with and the one drawn
// still agree wherever a ball can be.
//
// GUSTS ARRIVE AS FRONTS. Gusts are carried downwind at about the mean wind
// speed (Taylor's frozen turbulence; the "honami" waves that roll across a
// wheat field), so a crosswind gust reaches the trees on the upwind side of a
// fairway first and the far side seconds later. The gust field here is noise
// stretched ACROSS the wind (about 160 m) and short ALONG it (about 45 m), so
// it reads as bands, dragged downwind at the course's own wind speed. Every
// swaying thing samples it at its root, grass and trees alike, so a front bends
// the rough and then the trees as it passes. Earlier versions were one sine
// wave at 50 m/s (everything in step) and then round patches (no front).
// `flexed`: a painted model (tools/blender/cartoon.py) whose vertices say how
// freely each moves (`flex`, 0 rooted to 1 a leaf tip). The rustle on top of
// the bend follows it, so a crown's outer lobes flutter and its core holds
// still, instead of every leaf vertex shivering alike.
//
// THE GRASS KEEPS ALL OF THE ABOVE; EVERYTHING ELSE THAT MOVES IS A BODY
// (piece 2, 5 December 2026). The owner, of the trees and everything else
// that is not grass: "It kinda looks like you are on an acid trip. Not that
// the wind is moving the trees." What did it, read from the code
// (docs/studies/fairway-1-0/p2-sway/DESIGN.md, local): the leaf rustle was one
// 1.9 m plane wave rolling through every crown on the course in a fixed
// direction whatever the wind, up to 16 cm on a tree and a bush alike, so
// lobes swelled and squashed and whole stands rippled as one sheet; it ran at
// No wind (breeze never falls below .55); small plants were four times as
// free, the round flowers slid whole and the ferns sheared; and each tree
// rocked on one pure sine you could count.
// `body` (an options object, the ninth argument: {body: true, unit}) is what
// trees, shrubs, palms, flowers, heath and ferns take now:
// - The foot is still and the plant leans as one body along the wind, the
//   cantilever bend from its root as before, curved back to its length.
// - The lean is a share of the plant's height by the wind's LEVEL: with
//   w = mph / 16, 0.85% x w^1.5 of the height (Light 0.1%, Medium 0.42%,
//   Strong 0.85%), times (1 + 1.2 gust) and a sway of a third of it; at its
//   peak at Strong 2.2% of the height on the trunk, 2.6% at an outer spray.
//   NOTHING moves at No wind.
// - Only the gust field's big bands (the grass's own 45 m by 160 m octave,
//   carried downwind at the wind's speed, the small octave replaced by its
//   mean): a front bends the rough and then the trees, and a crown no longer
//   twitches to the 2-second ripples.
// - Its own sway at 3 H^-0.75 a second as before, but two sines a golden
//   ratio apart that calm between gusts: no loop to count.
// - Limbs and sprays more toward their tips: a vertex's weight is how far
//   out from the trunk's axis it is (2 x distance / height, to 1), on every
//   model -- not `flex`, which means height in one pack and outwardness in
//   another. Under a gust they lean further and dip a little.
// - Foliage (`leaf`) flutters at most 2.6 cm at Strong, along the wind, on
//   a 6 m wave carried downwind: each lobe moves as one piece.
// `unit`: the model's own height in its units when it is not 1 (a fern frond
// is .26), so the bend is measured on the plant's real height.
// A `strength` of 0 (the fallen sticks) is drawn still: no gust work at all.
// PLACED: every number in this block.
// THE BODY'S OWN SWAY (5 December 2026; the owner, having played it: "The
// trees are not moving enough IMO."). The lean above was a few millimetres to
// a few centimetres of back and forth, under a pixel at 60 m. On top of it,
// unchanged, the whole body now swings back and forth at its own period (the
// same two sines), by height x strength x K x sqrt(level), K .015, at half of
// that between gusts and all of it in one, with a crosswind part of .4: on a
// 15 m broadleaf 11 to 22 cm peak to peak at Light, 18 to 36 at Medium, 22 to
// 45 at Strong. Its three numbers are one uniform, `bodySway` (view-wind.js
// BODY_SWAY, bodySwayOf, written by the renderer each frame from the round's
// wind, sqrt included), so a "more" or "less" is a value, not a new program.
// x is 0 at No wind: nothing moves. Without a view's uniform it is still.
const NO_BODY_SWAY = {value: new T.Vector3(0, .5, .2)};
export function windMaterial(material,view,strength=1,ground=false,crown=false,leaf=true,rooted=false,flexed=false,{body=false,unit=1}={}){
 if(strength===0||body){
  const still=strength===0,S=strength.toFixed(3),U=(+unit).toFixed(3);
  material.onBeforeCompile=shader=>{
   if(!still){
    shader.uniforms.foliageTime=view.foliageTime;shader.uniforms.breeze=view.breeze;
    shader.uniforms.windVec=view.windVec;shader.uniforms.sway=view.sway??{value:1};
    shader.uniforms.bodySway=view.bodySway??NO_BODY_SWAY;
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
uniform float foliageTime; uniform float breeze; uniform vec2 windVec; uniform float sway; uniform vec3 bodySway;${rooted?'\nattribute vec4 treeRoot;':''}
/* Hash without Sine, (c)2014 David Hoskins, MIT: THIRD_PARTY_NOTICES.txt */float gustHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float gustNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gustHash(i),gustHash(i+vec2(1.,0.)),f.x),mix(gustHash(i+vec2(0.,1.)),gustHash(i+vec2(1.,1.)),f.x),f.y);}`);
   }
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.0);
  #ifdef USE_INSTANCING
   mvPosition=instanceMatrix*mvPosition;${still?'':`
   // The wind's level, 0 at No wind to 1 at Strong (breeze is .55 + .07 a mph).
   float windW=clamp((breeze-.55)*.8929,0.,1.),windA=windW*sqrt(windW);
   vec3 root=${rooted?'treeRoot.xyz':'instanceMatrix[3].xyz'};float H=${rooted?'treeRoot.w':'length(instanceMatrix[1].xyz)'}*${U};
   float L=H*sway*${S}*.0085*windA;
   if(L>0.){
    vec2 across=vec2(-windVec.y,windVec.x);
    float carry=max(1.5,(breeze-.55)/.07*.447);
    float gust=smoothstep(.35,.8,gustNoise(vec2((dot(root.xz,windVec)-carry*foliageTime)/45.,dot(root.xz,across)/160.))*.75+.125);
    float phase=fract(root.x*.618+root.z*.382)*6.2832;
    vec3 rel=mvPosition.xyz-root;float len=length(rel);
    float up=clamp(rel.y/H,0.,1.2),shape=up*up*(3.-up)*.5;
    float swing=clamp(3.*inversesqrt(H*sqrt(H)),.12,1.2)*6.2832*foliageTime;
    float s1=sin(swing+phase),s2=sin(1.618*swing+2.4*phase),calm=.3+.7*gust;
    float limb=clamp(2.*length(rel.xz)/H,0.,1.);limb*=limb;
    float bend=L*(1.+1.2*gust+.35*calm*(.62*s1+.38*s2))*(1.+.2*limb);
    rel.xz+=(windVec*bend+across*(L*.25*calm*(s1-s2)))*shape;
    float bodyA=H*sway*${S}*bodySway.x*(bodySway.y+(1.-bodySway.y)*gust);rel.xz+=(windVec*((.62*s1+.38*s2)*(1.+.2*limb))+across*(bodySway.z*(s1-s2)))*(bodyA*shape);
    rel.y-=.2*L*gust*limb;
    if(len>1e-4)rel=normalize(rel)*len;
    mvPosition.xyz=root+rel;${leaf?`
    mvPosition.xyz+=vec3(windVec.x,.25,windVec.y)*(sin(1.05*(dot(mvPosition.xz,windVec)-carry*foliageTime)+phase)*min(.03*H*${S},.026*windA)*(.4+.6*gust)*limb*sway);`:''}
   }`}
  #endif
  mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
  };
  material.customProgramCacheKey=()=>still?'breeze-still':`breeze-body-v2-${strength}-${unit}-${leaf}-${rooted}`;
  return material;
 }
 material.onBeforeCompile=shader=>{
  shader.uniforms.foliageTime=view.foliageTime;shader.uniforms.breeze=view.breeze;
  shader.uniforms.windVec=view.windVec;shader.uniforms.sway=view.sway??{value:1};
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
uniform float foliageTime; uniform float breeze; uniform vec2 windVec; uniform float sway;${rooted?'\nattribute vec4 treeRoot;':''}${flexed?'\nattribute float flex;':''}
/* Hash without Sine, (c)2014 David Hoskins, MIT: THIRD_PARTY_NOTICES.txt */float gustHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float gustNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gustHash(i),gustHash(i+vec2(1.,0.)),f.x),mix(gustHash(i+vec2(0.,1.)),gustHash(i+vec2(1.,1.)),f.x),f.y);}`);
  // Displaced in world units AFTER instancing.
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.0);
  #ifdef USE_INSTANCING
   mvPosition=instanceMatrix*mvPosition;
   // The gust at this plant's root: a front stretched across the wind, carried
   // downwind at the wind's own speed (breeze is .55 + 0.07 per mph; at least
   // 1.5 m/s so a still day still breathes).
   vec2 base=${rooted?'treeRoot.xz':'instanceMatrix[3].xz'},across=vec2(-windVec.y,windVec.x);
   float carry=max(1.5,(breeze-.55)/.07*.447);
   float downwind=dot(base,windVec)-carry*foliageTime,crossing=dot(base,across);
   float gust=smoothstep(.35,.8,gustNoise(vec2(downwind/45.,crossing/160.))*.75+gustNoise(vec2(downwind/17.,crossing/60.)+vec2(5.3,1.7))*.25);
   float phase=gustHash(floor(base*2.))*6.2832;
   ${crown?`// One bend for the whole tree (see above). H is the tree's height: the
   // models are unit height, scaled up by the instance.
   vec3 root=${rooted?'treeRoot.xyz':'instanceMatrix[3].xyz'};float H=${rooted?'treeRoot.w':'length(instanceMatrix[1].xyz)'};
   vec3 rel=mvPosition.xyz-root;float len=length(rel);
   float up=clamp(rel.y/H,0.,1.2),shape=up*up*(3.-up)*.5;
   // Its own natural sway, 3 H^-0.75 swings a second: 0.4 at 15 m, 0.23 at
   // 30 m, 0.14 at 60 m, 1 at 5 m.
   float swing=clamp(3.*pow(H,-.75),.12,1.2)*6.2832;
   float k=H*breeze*sway*${strength.toFixed(3)};
   // Leans downwind with the gust and sways about that lean; a smaller
   // crosswind sway a quarter-turn behind, so the top traces an ellipse.
   float bend=k*(.004+.010*gust+(.002+.004*gust)*sin(foliageTime*swing+phase));
   float side=k*(.001+.002*gust)*sin(foliageTime*swing*.93+phase+1.57);
   rel.xz+=(windVec*bend+across*side)*shape;
   // Back to its old distance from the root: the stem curves, it does not shear.
   if(len>1e-4)rel=normalize(rel)*len;
   mvPosition.xyz=root+rel;
   ${leaf?`// Leaves rustle on top: centimetres, fast, varying smoothly through the
   // crown so it shimmers without coming loose from the branches.
   float rustle=sin(foliageTime*7.3+dot(mvPosition.xyz,vec3(1.9,1.3,2.3)))*.04*(.4+gust)*breeze*sway*${flexed?'(.25+1.5*flex)':'up'};
   mvPosition.xyz+=vec3(across.x,.4,across.y)*rustle;`:''}`
   :`float beat=foliageTime*${ground?'2.4':'1.8'}+phase;
   float push=.25+.95*gust+(.12+.3*gust)*sin(beat);
   // How much this vertex is free to move. Ground cover bends by its REAL
   // height above its root: in the model's own units a 7 cm tuft and a metre of
   // prairie were the same, and the short rough was pushed flat.
   float lever=sway*${strength.toFixed(3)}*${ground?'max(mvPosition.y-instanceMatrix[3].y,0.)':'(0.8+position.y*.15)'};
   // Downwind, plus a lighter crosswind wag on its own beat.
   mvPosition.xz+=windVec*(push*breeze*lever)
                 +across*(sin(beat*1.7+phase)*(.1+.2*gust)*breeze*lever);`}
  #endif
  mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
 };material.customProgramCacheKey=()=>`breeze-wind-v3-${strength}-${ground}-${crown}-${leaf}-${rooted}-${flexed}`;return material;
}
