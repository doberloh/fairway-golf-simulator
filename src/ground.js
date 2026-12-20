import {ownerAtlasSize,ownerRows,strawChannel,builtMowOwners} from './owner-atlas.js';
import {BANK_COLORS} from './streams.js';
import {toonRamp} from './textures.js';
import * as T from 'three';
import {fairwayWidth,teePad,TEE_PAD,TEE_APRON,TEE_APRON_SCALE,TEE_ROUND,TEE_COLLAR,BEACH_RISE,BEACH_FADE,GREEN_RAMP,BAND_ROUND} from './course.js';
import {CUP_RADIUS} from './physics.js';
import {biomeOf} from './biomes.js';
import {nativeStreak} from './floor.js';
import {occlusionAtlas} from './occlusion.js';
import {BLOWOUT_NEAR,BLOWOUT_RAMP,BLOWOUT_WATER} from './blowouts.js';
import {WILD_WATER} from './landforms.js';
import {CARRY_GLSL,carryPair} from './carry-ground.js';
import {OUTLINE_GLSL,HAZARD_SHAPE,POND_SHORE} from './outline.js';
import {TURF_DETAIL} from './turf-detail.js';
import {FIELD_RANGE} from './surface-field.js';
import {BUILT_FIELD,BUILT_CHANNELS,builtFieldAt,builtGroundAt} from './built-world.js';
import {GROUNDS,GROUND_TINT} from './grounds.js';
import {MOW_STYLES} from './settings-schema.js';
import {courseEdge} from './surround.js';
import {edgeUniform,EDGE_WOODS} from './edge-woods.js';
import {GREENS_LIT_PARS,GREENS_LIT_WEIGHT,thinGroundShadow} from './greens-lit.js';
import {FAR_SHADOW_EASE,farShadowsIn,farShadowKey,farShadowPars,farLightsText,farShadowFrame} from './far-shadows.js';

// PIECE 2, STEP B3 AND ITS SAVINGS (docs/studies/fairway-1-0/p2-greens-lit/
// PLAN.md, local). Each is one module constant, fixed for the build, so each
// can be measured and switched off alone; a GLSL define flipped at run time
// would recompile the ground (the 2.5 s trap, THE CUE SWITCHES below). With a
// constant at its "before" value, the text it governs is the build before's,
// to the character (tests/greens-lit.test.mjs).
//
// GREENS_LIT_CODE (true since 4 December 2026; false is the build before):
// greens stay readable in evening shade (greens-lit.js, design A). On, the
// ground's program carries the `greenShadeLift` uniform, the putting weight
// at the end of the turf, and its own copy of three's lights chunk with the
// directional shadow's strength scaled on the putting surface. Switched on
// at Medium at the owner's word (the work page, 4 December 2026: "Medium";
// "Yes: level is enough for the greens light"): it measured level, not faster.
export const GREENS_LIT_CODE=true;
// FAR_FLOOR_SKIP (true; false is the build before), the saving P1: past the
// property line the painted forest's floor is worked out only where it is
// painted. Where its weight `mask` is 0 -- every far pixel on a landscape that
// paints none (`farPaint` 0, the desert's), open country, cliffs, the sea,
// above the treeline -- the floor was worked out and then mixed in at weight
// 0; and the cluster search runs only where its weight `mSharp` is above 0
// (a pixel under about 15 m of ground). PICTURE-IDENTICAL BY CONSTRUCTION:
// mix(a,b,0.) is a, nothing skipped writes anything read later, and the one
// derivative moves only within the same branch (still inside `outside>0.`,
// before the new ones), so it is taken over the same pixels as before.
export const FAR_FLOOR_SKIP=true;
// SUN_TERMS_ON_CPU (false, the build before), the saving P2: three terms that
// read uniforms only -- the raking light's bearing from the sun, the green's
// rake and the sheen's cap -- worked out once on the processor
// (groundSunTerms) instead of on every pixel. NOT EXACT: JavaScript works
// them in double and the card in single precision with its own normalise and
// smoothstep, so a value can differ in its last bits, which can move an
// 8-bit colour by one step on a rounding edge. So it is off by default; the
// session measures it and decides.
export const SUN_TERMS_ON_CPU=false;
const smooth01=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
// The same arithmetic as the GLSL each replaces (the raking light's bearing,
// the green's rake and the sheen's cap below), for the uniforms.
export function groundSunTerms(sunDir,greenLift){
 const ol=Math.hypot(.6,.5),ox=-.6/ol,oz=-.5/ol,fx=sunDir.x,fz=sunDir.z;
 const ax=fx+1e-5,az=fz+1e-5,al=Math.hypot(ax,az),t=smooth01(.05,.25,Math.hypot(fx,fz));
 const bx=ox+(ax/al-ox)*t,bz=oz+(az/al-oz)*t,bl=Math.hypot(bx,bz);
 return {bearing:[bx/bl,bz/bl],rake:.35+.65*smooth01(.15,.55,sunDir.y),span:.1+.08*smooth01(2.3,3.9,greenLift)};
}
// Written wherever `sunDir` or `greenLift` is (renderer.js updateDaylight,
// setGroundCues); does nothing on a program without the uniforms.
export function syncGroundSunTerms(u){
 if(!u?.sunBearing)return;
 const s=groundSunTerms(u.sunDir.value,u.greenLift.value);
 u.sunBearing.value.set(s.bearing[0],s.bearing[1]);u.greenRake.value=s.rake;u.sheenSpan.value=s.span;
}

// The turf detail atlas (tools/turf-detail.mjs) as a texture: tiling, mip-
// mapped and sharp at a glancing angle. Data, not colour, so no sRGB step.
// Image is a browser API; under Node (the tests build scenes too) a flat grey
// texel stands in, which multiplies everything by exactly 1.
function turfDetailTexture(view) {
 let t;
 if (typeof Image === 'undefined') {
  t = new T.DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1);
 } else {
  const image = new Image();
  t = new T.Texture(image);
  image.onload = () => { t.needsUpdate = true; };
  image.src = TURF_DETAIL;
  t.anisotropy = 8;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
 }
 t.wrapS = t.wrapT = T.RepeatWrapping;
 t.colorSpace = T.NoColorSpace;
 t.needsUpdate = typeof Image === 'undefined';
 view.resources.push(t);
 return t;
}

// THE OVERHAUL'S GROUND TYPES, as the shader knows them (grounds.js,
// landforms.js). A number per type, because a uniform cannot hold a name;
// `groundPaint` in the shader below draws each.
export const GROUND_CODE = {rock: 1, coral: 2, scree: 3, hardpan: 4, waste: 5, pinestraw: 6, litter: 7, heather: 8, native: 9};
// THE THIRD GROUND SLOT (30 November 2026; docs/studies/fairway-1-0/
// NATIVE-ON-THREE.md section 8) rides in the surface field's GREEN byte since
// the carpet's performance pass (1 December 2026): it was a program of its
// own (`WILD_C`, its field bound as a built course's `builtC`), and a ground
// program is the dearest compile in the game (2.5 to 2.9 s on the owner's
// card): Mountain's course load went from 10.6 to 19.3 s on Low against
// 0.9.24, which shared the menu's program. The surface field (surface-field.js)
// uses only its red byte, and `field` is sampled on every generated program,
// so every generated landscape is ONE ground text again, and `wildFieldC` (1
// where the landform names `c`) chooses the sample (groundMaterial below).
// The colours each type paints with, before its pattern: from the biome's own
// palette where it has one (its rock, its sand, its rough), otherwise these.
// A biome can override any of them (`groundTints` in biomes.js). PLACED.
// The defaults are grounds.js GROUND_TINT (seasons.js moves them in spring).
// Exported for the carpet's painter (vegetation.js carpetPainter: the roots on
// hardpan and waste, the last five, 30 November 2026).
export function groundTints(bio) {
 const c = v => new T.Color(v), t = {...GROUND_TINT, ...(bio.groundTints || {})};
 return {
  rock: c(t.rock ?? bio.rock), coral: c(t.coral), scree: c(t.scree ?? bio.rock).lerp(c('#ffffff'), t.scree ? 0 : .14),
  hardpan: c(t.hardpan ?? bio.rough).lerp(c('#efd9a8'), t.hardpan ? 0 : .22), waste: c(t.waste ?? bio.sand),
  pinestraw: c(t.pinestraw), litter: c(t.litter), heather: c(t.heather), native: c(t.native),
 };
}
// The uniforms for one course: which type each channel holds, where its gate
// starts and how far it ramps (landforms.js wildGate), and the colours.
const c3 = c => new T.Color(c ?? '#ffffff');
function wildUniforms(w, hasWild, hasFallen) {
 // The gates the world's wild ground reads (course.js `wildGates`, carry-ground.js carryGates; since
 // generator 124 an open record's soft kinds open at any distance), else the landform's own.
 const r = w.landform || {kinds: {}, gates: {}}, kinds = r.kinds || {}, gates = w.wildGates || r.gates || {};
 const code = k => GROUND_CODE[k] || 0, gate = g => new T.Vector2(g?.near ?? 0, g?.ramp ?? 1);
 const tints = groundTints({...biomeOf(w.settings.biome), ...(w.bio || {})}); // w.bio: the round's season (seasons.js)
 return {
  wildOn: {value: hasWild ? 1 : 0}, fallenOn: {value: hasFallen ? 1 : 0},
  // The third place holds the floor or the third slot `c` (30 November 2026):
  // a record names one or the other (landforms.js landformOf), as both are
  // painted in this one layer. The far ring's `ringFloor` below reads the
  // floor alone, so it is never painted with the third slot.
  wildKinds: {value: new T.Vector4(code(kinds.a), code(kinds.b), code(kinds.c ?? kinds.floor), code(w.bio.fallen?.kind))},
  // The far ring's ground (the far-landscape goal): the landscape's floor
  // carried past the course's ground, and its rock on the ring's steep faces.
  ringFloor: {value: hasWild ? code(kinds.floor) : 0}, ringFace: {value: code(biomeOf(w.settings.biome).ringFace)},
  // Where the ring's faces turn to rock, as the ground's up-ness: a mesa
  // landscape's butte sides from gentler (round 7 of the far land: at .74 the
  // buttes, their sides 25-40 degrees on the coarse rows, stood as sand cones).
  // A carved far country: the course's own threshold (the ring keeps the rock
  // going past the property line), narrower in the shader so its grass stays grass.
  ringFaceFrom: {value: biomeOf(w.settings.biome).ringCarve ? .9 : biomeOf(w.settings.biome).ringMesas ? .86 : .74},
  ...farFaceUniforms(biomeOf(w.settings.biome)),
  wildGateA: {value: gate(gates.a)}, wildGateB: {value: gate(gates.b)}, wildGateF: {value: gate(gates.c ?? gates.floor)},
  // Which of the three places the carry opens (carry-ground.js; course.js `carryKinds`), and its
  // across fade (`carrySide`); all 0 where there is no carry, as the table's z0 and z1 are.
  carryKinds: {value: new T.Vector3(...[kinds.a, kinds.b, kinds.c ?? kinds.floor].map(k => k && w.carryKinds?.has(k) ? 1 : 0))},
  carrySide: {value: new T.Vector2(...(w.carrySide ?? [0, 1]))},
  // A desert's nose (generator 113; course.js `carryBonus`, `carryLawn`): x 1 where the table's two
  // numbers are a nose's tip and base, y the floor gate's middle the lawn's half-width adds.
  carryNose: {value: new T.Vector2(w.carryBonus ? 1 : 0, w.carryLawn ?? 0)},
  // Up to two rock-tee outcrops (course.js, *Tees up on the rock*): centre and long axis, then
  // half-length, half-width and whether it is there.
  ...Object.fromEntries([0, 1].flatMap(i => { const p = w.perches?.[i]; return [['perch' + i + 'A', {value: p ? new T.Vector4(p.cx, p.cz, p.ux, p.uz) : new T.Vector4()}], ['perch' + i + 'B', {value: new T.Vector4(p?.L ?? 1, p?.r ?? 1, p ? 1 : 0, 0)}]]; })),
  ...Object.fromEntries(Object.entries(tints).map(([k, v]) => ['gt_' + k, {value: v}])),
  // The landscape's spring bloom (seasons.js bloomIn, on the round's copy of
  // the record): 0 out of bloom, and the drift below costs one comparison.
  bloomOn: {value: w.bio?.bloom?.amount ?? 0}, bloomA: {value: c3(w.bio?.bloom?.colours[0])}, bloomB: {value: c3(w.bio?.bloom?.colours[1])},
  ...strataUniforms(biomeOf(w.settings.biome).strata),
  // Where this course's ground is, for what is painted by height: a built
  // course stands at its real height (built-world.js skyBaseOf).
  heightBase: {value: w.skyBase ?? 0},
 };
}
// A FAR FACE'S OWN LOOK (the surroundings rework, 13 November 2026; biomes.js
// farFace): how far the rock's tone drifts from place to place (contrast),
// soft beds of tone by height (beds), a green to grow over it and how much of
// it (Hawaii's pali), and the height its snow starts at (Mountain). The
// shader's cragFace reads them. (Until round 11 it also shaped the cells a
// face was broken into -- wide, tall, crack; the cells are gone, cragFace
// says why.)
export const FAR_FACE = {contrast: .2, beds: 0, green: null, greenShare: 0, snow: null};
function farFaceUniforms(bio) {
 const o = {...FAR_FACE, ...(bio.farFace || {})}, g = new T.Color(o.green ?? '#000000');
 return {cragShape: {value: new T.Vector4(o.contrast, o.beds, 0, 0)}, cragGreen: {value: new T.Vector4(g.r, g.g, g.b, o.green ? o.greenShare : 0)}, farSnow: {value: o.snow ?? 1e5}};
}
// BANDED STRATA (the Badlands, 3 November 2026; biomes.js `strata`): a
// landscape whose rock is layered clay paints its rock faces -- and its
// steep hardpan banks and the far ring's faces, which take the rock's
// painting -- in level beds `spacing` metres thick, each bed one of the
// landscape's colours by a hash of its number: the rock's own tone most
// often, then `colors` [pink, grey, red, white] at their `shares`. PLACED
// from the study's pictures.
function strataUniforms(st) {
 const c = (st?.colors || []).map(v => new T.Color(v)), sh = st?.shares || [.3, .18, .08, .05];
 while (c.length < 4) c.push(new T.Color('#ffffff'));
 return {strataOn: {value: st ? 1 : 0}, strataSpacing: {value: st?.spacing || 2}, strataShares: {value: new T.Vector4(...sh)},
  st_a: {value: c[0]}, st_b: {value: c[1]}, st_c: {value: c[2]}, st_d: {value: c[3]}};
}

// LOCAL RELIEF: how high a point stands above the ground AROUND it.
//
// The cue that lets you read undulation at midday, when a two metre roll casts
// no shadow at all and the turf goes back to looking like a painted plane.
// Positive on a crown, negative in a hollow, and unlike a raking light it does
// not care which way a slope faces -- a roll running across your line reads as
// strongly as one running down it.
//
// THE RADIUS IS THE WHOLE THING. The textbook answer is curvature, the discrete
// Laplacian, and measured on a real hole it moves 0.3% of the ground: a bunker
// lip is hundreds of times more curved than a fairway roll, so any scale that
// fits the lip erases the roll. Height minus a LOCAL AVERAGE has a radius to
// tune instead, and 15 m is the size of the thing a golfer is trying to see --
// it marks 70% of the ground where the Laplacian marked almost none.
export const RELIEF_RADIUS=15;

// Separable box blur with a running sum, so the cost is the grid size and not
// the grid size times the radius.
function blurAxis(src,dst,n1,n2,s1,s2,r){
 for(let b=0;b<n2;b++){
  const base=b*s2;let sum=0,count=0;
  for(let k=0;k<=r&&k<n1;k++){sum+=src[base+k*s1];count++;}
  for(let a=0;a<n1;a++){
   dst[base+a*s1]=sum/count;
   const add=a+r+1,drop=a-r;
   if(add<n1){sum+=src[base+add*s1];count++;}
   if(drop>=0){sum-=src[base+drop*s1];count--;}
  }
 }
}

// The field, normalised to roughly [-1,1] by its own 90th percentile so one
// gorge cannot flatten a whole course. Sampled bilinearly by the vertices,
// which on a refined grid sit between the cells this was built from.
export function localReliefField(g,metres=RELIEF_RADIUS){
 const w=g.nx+1,h=g.nz+1,n=w*h;
 const tmp=new Float32Array(n),avg=new Float32Array(n),out=new Float32Array(n);
 blurAxis(g.values,tmp,w,h,1,w,Math.max(1,Math.round(metres/g.dx)));
 blurAxis(tmp,avg,h,w,w,1,Math.max(1,Math.round(metres/g.dz)));
 for(let k=0;k<n;k++)out[k]=g.values[k]-avg[k];
 // A percentile rather than the maximum: the maximum is one cliff.
 const sample=[];for(let k=0;k<n;k+=Math.max(1,n>>14|0))sample.push(Math.abs(out[k]));
 sample.sort((a,b)=>a-b);
 const scale=sample[Math.floor(sample.length*.9)]||1;
 for(let k=0;k<n;k++)out[k]=Math.max(-1,Math.min(1,out[k]/scale));
 return {field:out,w,h,scale};
}

// Attaches it to whatever geometry is handed over, regular or refined, by
// sampling at each vertex's own x/z.
function attachRelief(geometry,g){
 const {field,w,h}=localReliefField(g);
 const pos=geometry.getAttribute('position'),relief=new Float32Array(pos.count);
 for(let v=0;v<pos.count;v++){
  const fx=(pos.getX(v)+g.halfX)/g.dx,fz=(pos.getZ(v)+g.halfZ)/g.dz;
  const i=Math.max(0,Math.min(w-2,Math.floor(fx))),j=Math.max(0,Math.min(h-2,Math.floor(fz)));
  const tx=Math.max(0,Math.min(1,fx-i)),tz=Math.max(0,Math.min(1,fz-j));
  const a=field[j*w+i],b=field[j*w+i+1],c=field[(j+1)*w+i],d=field[(j+1)*w+i+1];
  relief[v]=(a*(1-tx)+b*tx)*(1-tz)+(c*(1-tx)+d*tx)*tz;
 }
 geometry.setAttribute('localRelief',new T.BufferAttribute(relief,1));
 return geometry;
}

export function groundGeometry(g){
 if(g.positions){const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(g.positions,3));geometry.setIndex(new T.BufferAttribute(g.indices,1));geometry.computeVertexNormals();return attachRelief(geometry,g);}
 const positions=new Float32Array(g.values.length*3),indices=new Uint32Array(g.nx*g.nz*6);let k=0;
 for(let j=0;j<=g.nz;j++)for(let i=0;i<=g.nx;i++){const n=j*(g.nx+1)+i;positions.set([-g.halfX+i*g.dx,g.values[n],-g.halfZ+j*g.dz],n*3);if(i<g.nx&&j<g.nz){const a=n,b=a+1,c=a+g.nx+1,d=c+1;indices.set([a,c,b,b,c,d],k);k+=6;}}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setIndex(new T.BufferAttribute(indices,1));geometry.computeVertexNormals();return attachRelief(geometry,g);
}
// THE PER-HOLE TABLE. One row a hole, one RGBA float texel a column, fetched by
// texel (since Architect phase 3 it is rows of the one table texture,
// packTables below) -- four tables that used to be four textures: the route
// (where the hole is and how it is mown, 3 texels), the tees (two texels each
// for three tees), the cup (the green's centre and shape, then the pin) and up
// to twelve hazards (two texels each). Packed because a texture is a sampler
// in every fragment the ground draws, and WebGL guarantees sixteen: the ground
// used fifteen on High, so a floodlight could not cast a shadow without the
// program failing to link and the ground vanishing. Built by the renderer
// (makeHazardAtlas, which writes the cups and hazards) before the ground,
// which writes the route and the tees.
// THE RANGE'S OTHER GREENS (16 October 2026) ride after the hazards: three
// texels each -- centre and size, outline, cup -- for up to RANGE_GREENS of
// them, counted in the third channel of the pin texel (cups + 1). Every course
// hole writes zero there and the shader's loop ends before its first read. See
// range.js greenTexels. The pin texel's fourth channel is an Architect
// green's turn (course.js greenDistance), zero everywhere else.
export const RANGE_GREENS = 8;
// THE SHAPES BLOCK (piece 6, part 4, step 2) rides after the range's greens:
// one texel a hazard slot (12; surface-field.js HAZARD_SLOTS) and one for the
// green, for the outline's later fields (outline.js; the plan's section 3.1:
// a hazard's turn, bend, w4, w5, the green's bend, w4 and bay). Written zero
// by makeHazardAtlas (its table starts zeroed) and read by nothing yet, so
// nothing drawn changes.
export const HOLE_ATLAS = {route: 0, tees: 3, cups: 9, hazards: 11, greens: 35, shapes: 35 + 3 * RANGE_GREENS, width: 35 + 3 * RANGE_GREENS + 12 + 1};
// The painted forest on the far hills (biomes.js `farForest`; the shader says
// how it is drawn). Off where a biome has none.
// OPEN COUNTRY AMONG THE WOODS (the owner, 13 November 2026: "I dont think we
// always need 'full forest' on the outside. We could generate patches with
// no trees"). A second, broader noise (900 m) opens meadows in the far
// forest wherever it falls under this: about a quarter of the wooded country
// at .36, PLACED. A landscape may say its own (`farForest.open`); scrub has
// its clumps and takes none. surround.js plants by the same number.
export const FAR_OPEN=.36;
export function farForestUniforms(bio,reach=5000,cover){
 const f=bio.farForest,c=f?.colors??['#000000','#000000','#000000'];
 return {farOn:{value:f?1:0},farReach:{value:reach},farOpen:{value:f?.scrub?0:f?.open??FAR_OPEN},farPaint:{value:f?.paint??1},farCover:{value:(c=>c<=0?-1:c)(cover??f?.cover??0)},farLine:{value:bio.farLine??f?.line??1e5},farSize:{value:f?.size??11},farSea:{value:bio.sea?1:0},
  farC0:{value:new T.Color(c[0])},farC1:{value:new T.Color(c[1])},farC2:{value:new T.Color(c[2])},
  // A fourth colour where the record names one (Autumn's evergreens); else
  // the first, in shade.
  farC3:{value:c[3]?new T.Color(c[3]):new T.Color(c[0]).multiplyScalar(.75)}};
}
// ONE TEXTURE FOR EVERY TABLE (phase 3 of the Architect courses; the owner,
// 30 October 2026: "extend the limit on the surface fields, and leave room
// for more"). The ground shader may sample sixteen textures, and was at its
// budget (tests/flood-shadows.test.mjs) with four of them float tables: the
// route curves, the per-hole table, the pond banks and the stream segments.
// They are one texture now, 1024 floats wide, each table in its own rows:
//
//   rows 0..N-1      the route curves and the semi-rough widths, a hole a row
//   rows N..2N-1     the per-hole table (HOLE_ATLAS), a hole a row
//   rows 2N..4N-1    the pond banks: 512 texels a pond, two ponds a row
//   rows 4N..        the stream segments, two texels each
//
// Each table was already laid out in rows that divide 1024, so it is copied
// in one block and every texel keeps its neighbours. Filtered linearly, as
// the curves and banks were; the hole table and the streams are read at
// texel centres, where linear filtering returns the texel itself, so what
// they were read nearest gives the same numbers. Three samplers freed: the
// surface field takes one, and two are left for more.
// THE MOWING STYLES (the owner, 26 November 2026; settings-schema.js
// MOW_STYLES): the fairway's, the green's and an approach's as the shader's
// codes, 0 stripes, 1 checkerboard, 2 diamonds. A setting the course lacks is
// how every course was mown before: fairway stripes, green and approach diamonds.
export function mowStyleOf(s={}){
 const at=(v,d)=>{const i=MOW_STYLES.indexOf(v);return i<0?d:i;};
 return new T.Vector3(at(s.mowFairway,0),at(s.mowGreen,2),at(s.mowApproach,2));
}
export const TABLE_WIDTH=1024;
export function packTables({curves,holes,banks,streams,rows:N,streamCount}){
 const HW=HOLE_ATLAS.width,rows=4*N+Math.ceil(streamCount*2/TABLE_WIDTH),data=new Float32Array(TABLE_WIDTH*rows*4);
 data.set(curves.subarray(0,N*TABLE_WIDTH*4),0);
 for(let r=0;r<N;r++)data.set(holes.subarray(r*HW*4,(r+1)*HW*4),(N+r)*TABLE_WIDTH*4);
 data.set(banks.subarray(0,N*2*TABLE_WIDTH*4),2*N*TABLE_WIDTH*4);
 data.set(streams.subarray(0,streamCount*8),4*N*TABLE_WIDTH*4);
 return {data,rows};
}
export function groundMaterial(view,palette){
 const w=view.world,N=w.holes.length,span=Math.max(...w.holes.map(h=>h.length))+80,extent=new T.Vector2(w.groundGrid.halfX,w.groundGrid.halfZ);
 // WHICH HOLE OWNS EACH PATCH OF GROUND, AND HOW FINELY THAT IS RECORDED.
 //
 // This was a flat 512 square, sampled NEAREST, over a course that is not square
 // -- 1475 by 2180 m on an island. So the texels were 2.88 m across and 4.26 m
 // along, and every boundary between two holes came out as a staircase with the
 // steps half again as long as they were wide. Measured against true ownership,
 // 0.35% of samples got the wrong hole: the band within one texel of a boundary.
 //
 // It is equally coarse in every biome. It is only CONSPICUOUS on an island,
 // where the ground between holes is water, so two holes' turf abuts at a
 // handful of land bridges instead of everywhere, and each one is framed
 // against the sea.
 //
 // Sized from the course now, so texels are square and OWNER_TEXEL across
 // whichever way a boundary runs. The cap is what stops an unusually large
 // course asking for a texture nobody budgeted for; past it the atlas gets
 // coarser rather than the memory unbounded.
 // (Size and questions are in owner-atlas.js, shared with the workers.)
 const {Sx,Sz}=ownerAtlasSize(extent.x,extent.y);
 const texture=(data,x,y,linear=false)=>{const t=new T.DataTexture(data,x,y,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=linear?T.LinearFilter:T.NearestFilter;t.needsUpdate=true;view.resources.push(t);return t;};
 const owners=new Float32Array(Sx*Sz*4),holeData=view.holeAtlas.image.data,HW=HOLE_ATLAS.width,curves=new Float32Array(N*1024*4);
 // The expensive channels arrive precomputed when the generation workers
 // built them (gen-pool.js); otherwise they are asked here, the same way.
 const pre=w.ownerAtlas;
 if(pre&&pre.Sx===Sx&&pre.Sz===Sz)owners.set(pre.data);
 else owners.set(ownerRows({lakeOwner:w.lakeOwner,nearest:w.nearest,streamAt:(x,z)=>w.streams.at(x,z)},extent.x,extent.y,Sx,Sz,0,Sz));
 strawChannel(owners,w.groundCover,extent.x,extent.y,Sx,Sz);
 // A built course's fairways, greens and tees, one hole a piece, so a traced
 // fairway is mown in one direction (owner-atlas.js builtMowOwners: why).
 if(w.built&&w.builtField){
  const f=w.builtField,fr=w.settings.fringe??2,C=k=>BUILT_CHANNELS.indexOf(k),cg=C('green'),ct=C('tee'),cf=C('fairway');
  const cgd=C('ground'),paintedAt=(x,z,k)=>builtFieldAt(f,x,z,cgd)<=0&&builtGroundAt(f,x,z)===k;
  // A painted approach is fairway here too: one piece with the fairway it
  // joins, mown (where its bands still show) in the same direction.
  const kindAt=(x,z)=>Math.abs(x)>=f.ex||Math.abs(z)>=f.ez?0:builtFieldAt(f,x,z,cg)<=fr||paintedAt(x,z,'fringe')?2:builtFieldAt(f,x,z,ct)<=0?3:builtFieldAt(f,x,z,cf)<=0||builtFieldAt(f,x,z,C('approach'))<=0?1:0;
  const anchors=w.holes.flatMap(h=>[{hole:h.hole,...h.worldPin,kind:2},...Object.values(h.tees).map(t=>({hole:h.hole,...h.toWorld(t),kind:3}))]);
  builtMowOwners(owners,Sx,Sz,extent.x,extent.y,kindAt,anchors);
 }
 for(const h of w.holes){holeData.set([h.worldTee.x,h.worldTee.z,Math.cos(h.rotation),Math.sin(h.rotation),h.length,h.phase,w.settings.fringe,w.settings.semiRough,h.mowStart??h.fairwayStart,h.greenWave2,h.greenWave3,h.greenWave5],(h.hole*HW+HOLE_ATLAS.route)*4);// Two texels a tee: where and how big, then which way it faces. The fourth
  // slot of the first was already the pad's half-length; the direction needed
  // somewhere of its own.
  Object.values(h.tees).forEach((t,i)=>{const p=teePad(t);
   // A complex's pad (generator 138) writes its own centre, half-width and corner into the second
   // texel's spare channels; an old pad writes 0 there and the shader reads TEE_PAD.x and TEE_ROUND.
   holeData.set(p?[p.x,p.z,1,p.rz,p.ux,p.uz,p.own?p.hx:0,p.own?p.r:0]:[0,0,0,0,0,0,0,0],(h.hole*HW+HOLE_ATLAS.tees)*4+i*8);});for(let j=0;j<512;j++){const z=j/511*span-32;curves.set([h.center(z),fairwayWidth(h,z,0,-1),fairwayWidth(h,z,0,1),h.width(z)],(h.hole*1024+j)*4);curves.set([fairwayWidth(h,z,w.settings.semiRough,-1),fairwayWidth(h,z,w.settings.semiRough,1),...carryPair(h.carry)],(h.hole*1024+512+j)*4);}}
 // THE CARRY'S TWO NUMBERS (carry-ground.js; generator 111) ride in the semi-rough half's spare
 // z and w, the same in every texel of the row, so the linear filter returns them exactly and the
 // shader's carryOpen is the closed form course.js reads (outerAt is fetched for every pixel
 // anyway). 0 and 0 on a hole with none: carryOpen returns 0. On a desert (generator 113) they
 // are the nose's tip and base (`carryPair`), read by carryBonus, the uniform `carryNose` saying which.
 // At generator 123 an 'open' carry handed the shader a pair far past any hole, so the nose's closed
 // form gave the full bonus on every row: every gate open the whole hole long. Since generator 124
 // (the hard ground kept back) every nose hands its own tip and base, which the hard kinds read as at
 // 122, and the soft kinds' gate uniforms are open at any distance (`wildGates`, wildUniforms above).
 const streamCount=Math.max(1,w.streams.segments.length),streamData=new Float32Array(streamCount*8);for(const q of w.streams.segments)streamData.set([q.a.x,q.a.z,q.b.x,q.b.z,q.a.width,q.b.width,q.stream+1,q.bank],q.id*8);
 const tables=packTables({curves,holes:holeData,banks:view.bankAtlas.image.data,streams:streamData,rows:N,streamCount});
 const tableTex=new T.DataTexture(tables.data,TABLE_WIDTH,tables.rows,T.RGBAFormat,T.FloatType);tableTex.minFilter=tableTex.magFilter=T.LinearFilter;tableTex.needsUpdate=true;view.resources.push(tableTex);tables.texture=tableTex;
 // The range rewrites its hole's row as greens slide (renderer.js refreshRangeGreens).
 view.syncHoleTable=hole=>{tables.data.set(holeData.subarray(hole*HW*4,(hole+1)*HW*4),(N+hole)*TABLE_WIDTH*4);tableTex.needsUpdate=true;};
 const steps=toonRamp(view);const m=new T.MeshToonMaterial({color:'#ffffff',gradientMap:steps}),colors=Object.fromEntries(Object.entries(palette).map(([k,v])=>['tint_'+k,{value:new T.Color(v)}]));
 // THE CUE SWITCHES, AS UNIFORMS. Held outside onBeforeCompile and handed to
 // the shader by reference, so flipping one is a float write rather than a new
 // program -- a define would recompile every lit material in the scene, which is
 // the same 2.5 second trap the floodlights fell into.
 // GREEN READABILITY, THREE CANDIDATE CUES, LIVE-TUNABLE.
 //
 // A green is the flattest thing on the course by design -- that is what makes
 // it puttable -- and every shading cue here is proportional to slope, so the
 // one surface a player most needs to read is the one with least to read from.
 // Measured: at the default green contour setting a green's shading spans .129
 // of brightness against the .240 ordinary terrain gets.
 //
 //   greenLift    exaggerates the shading NORMAL only, never the geometry. The
 //                ball still rolls on the real surface. This is the cartographic
 //                answer to low-relief ground, where 2x to 5x vertical
 //                exaggeration is standard practice.
 //   greenBend    how far the mow bands bend to follow the surface, so they
 //                trace its shape the way contour lines do.
 //   greenBandSoft band contrast. Softening them RAISES how well the shape
 //                reads, because a strong regular pattern is the first thing
 //                the eye locks onto -- measured, .262 to .309.
 //
 // TWO OTHER CUES WERE BUILT HERE AND REMOVED; do not rebuild them without
 // reading why. Slope-magnitude shading, to catch ground tilted across the
 // light bearing where the dot product is blind, was rejected by its own
 // measurement: that case occurs on 0% of real greens. View-dependent bands,
 // which is what a mow stripe genuinely is in life, measured no better than
 // bending the bands and cost a per-fragment view vector. Both are written up
 // with their numbers in RESEARCH.md.
 const cues={cueRelief:{value:1},cueSlope:{value:1},cueContours:{value:0},cueStripes:{value:1},cuePatches:{value:.6},cueShade:{value:.6},cueSheen:{value:1},
  greenLift:{value:0},greenBend:{value:1},greenBandSoft:{value:1},
  sunDir:{value:new T.Vector3(-.6,.7,-.5).normalize()}};
 // P2's uniforms (SUN_TERMS_ON_CPU), set from the cues they replace.
 if(SUN_TERMS_ON_CPU){Object.assign(cues,{sunBearing:{value:new T.Vector2()},greenRake:{value:1},sheenSpan:{value:.1}});syncGroundSunTerms(cues);}
 m.userData.cues=cues;
 // B3's strength now (GREENS_LIT_CODE): renderer.js updateDaylight writes
 // greens-lit.js greenLift from the clock; the Phone's baked ground shares it.
 if(GREENS_LIT_CODE)m.userData.greensLit={value:0};
 // B4's ease (far-shadows.js FAR_SHADOW_EASE): start, end, keep, reach,
 // written each frame by renderer.js render; valid edges from the start and
 // `off` until then, so no smoothstep ever runs on equal edges.
 if(FAR_SHADOW_EASE)m.userData.farShadow={value:new T.Vector4(...farShadowFrame({pick:'off'}))};
 // The turf colours as uniforms, for the green colour lab to change on the
 // next frame (renderer.js setTurfTint; ui-colour-lab.js).
 m.userData.tints=colors;
 // For the Phone tier's painting (ground-bake.js; renderer.js
 // paintGroundSquare): the player's camera the painter is told it is looked at
 // from, and the rough's colour, which the pictures are cleared to so their
 // edges fade into rough rather than black.
 m.userData.bake={eye:{value:new T.Vector3()},rough:colors.tint_rough.value};
 // NATIVE GROUND UNDER A STAND (the native-look build round; floor.js
 // nativeUnder, NATIVE_LOOK.cover): `under` the ratio a channel native
 // ground is painted toward its stand's family at every distance (the
 // landscape's carpet record), and `tint` the further ratio toward the colour
 // the stand's blades show from above, taken as the carpet thins -- from
 // where its thinning starts to its fade's end, measured from where the
 // carpet is centred, by the share of the stand the thinning has taken -- so
 // the far ground and the near stand average alike and no tier needs a far
 // stand. `fade` [thinning starts, fade starts, fade ends, the thinning's
 // floor] (floor.js THIN, the tier's fade). vegetation.js sets them all (the
 // focus is the carpet's own `floorFocus`); untouched, both ratios are 1.
 // (p7's painted tussocks -- two uniforms, and floor.js's tussock hash and
 // search in every ground program -- were taken out in p8 with the tussocks.)
 m.userData.nativeFar={under:{value:new T.Vector3(1,1,1)},tint:{value:new T.Vector3(1,1,1)},fade:{value:new T.Vector4(1e6,1.5e6,2e6,1)},focus:{value:new T.Vector2()}};
 // THE COVER TEXTURE: soft occlusion under trees and round boulders in red
 // (U1; occlusion.js, which says why it is not a texture of its own) and the
 // straw in green, linearly filtered. Bytes, not floats: a quarter of the
 // memory the float copy of the ownership atlas it replaced took.
 const occ=occlusionAtlas(w,extent.x,extent.y,Sx,Sz),coverBytes=new Uint8Array(Sx*Sz*4);
 // Kept for the forest floor (U6, vegetation.js), which grows where the canopy
 // is: the trees' and rocks' share alone, never the houses' (occlusion.js).
 // `all`: the whole bake, houses too -- the red channel below, which the
 // carpet's paint copy reads (vegetation.js carpetPainter), so a blade by a
 // house is as shaded as the ground under it.
 view.groundOcclusion={occ:occ.plants||occ,all:occ,Sx,Sz,ex:extent.x,ez:extent.y};
 for(let k=0;k<Sx*Sz;k++){coverBytes[k*4]=Math.round(occ[k]*255);coverBytes[k*4+1]=Math.round(owners[k*4+1]*255);}
 // Green: fallen needles or leaves (course.js `fallenField`), the bytes the
 // lie reads -- strawChannel above computes the same 0/1 at the same centres,
 // and the baked field is copied over it so the two cannot drift.
 const fallen=w.fallenField&&w.fallenField.Sx===Sx&&w.fallenField.Sz===Sz?w.fallenField.g:null;
 if(fallen)for(let k=0;k<Sx*Sz;k++)coverBytes[k*4+1]=fallen[k];
 // Blue: Lakeshore Dunes' blowout field, the very bytes course.js plays
 // (blowouts.js), on the same grid -- it was baked from this atlas's size.
 const blow=w.blowouts&&w.blowouts.Sx===Sx&&w.blowouts.Sz===Sz?w.blowouts.data:null;
 if(blow)for(let k=0;k<Sx*Sz;k++)coverBytes[k*4+2]=blow[k];
 // THE OVERHAUL'S GROUND TYPES (landforms.js): channel a in alpha, b in blue
 // where the blowouts do not hold it (a biome with blowouts states no b).
 const wild=w.wild&&w.wild.Sx===Sx&&w.wild.Sz===Sz?w.wild:null;
 if(wild)for(let k=0;k<Sx*Sz;k++){coverBytes[k*4+3]=wild.a[k];if(!blow)coverBytes[k*4+2]=wild.b[k];}
 const coverTex=new T.DataTexture(coverBytes,Sx,Sz,T.RGBAFormat,T.UnsignedByteType);
 coverTex.minFilter=coverTex.magFilter=T.LinearFilter;coverTex.needsUpdate=true;view.resources.push(coverTex);
 const detailTex=turfDetailTexture(view);
 // The surface field (surface-field.js), or one empty texel where there is
 // none -- every Classic course -- which fieldOn keeps the shader from reading.
 const sandField=w.surfaceField&&w.surfaceField.Sx===Sx&&w.surfaceField.Sz===Sz?w.surfaceField:null;
 // A BUILT course (built-world.js) binds its own two field textures in the
 // field's place and one more (builtB), at its own finer grid; every other
 // course binds one empty texel there, which BUILT_COURSE keeps the shader
 // from reading. (The ground had two samplers free for exactly this:
 // PROJECT_HANDOFF *ONE TEXTURE FOR EVERY TABLE*.)
 const built=w.builtField||null;
 // THE THIRD GROUND SLOT (`wild.c`, Mountain's meadow) in its green byte, a
 // copy (the surface field's own bytes are the lie's): above, at the top.
 // Or the floor's own byte in the same place (`wild.f`, generator 133: course.js ROCK_RAG, the
 // deserts' ragged lawn edge; a record names c or a floor, never both, landforms.js landformOf):
 // the shader's third layer already multiplies its gate by this byte when `wildFieldC` is on, so
 // the program's text is unchanged and a desert's wild fragments take that one fetch.
 const wildC=!built&&!!(wild?.c||wild?.f);
 let fieldBytes=built?built.a:sandField?sandField.data:null;
 if(wildC){const c=wild.c||wild.f,f=new Uint8Array(Sx*Sz*4);if(fieldBytes)f.set(fieldBytes);for(let k=0;k<Sx*Sz;k++)f[k*4+1]=c[k];fieldBytes=f;}
 const fieldWide=built||sandField||wildC;
 const fieldTex=new T.DataTexture(fieldBytes??new Uint8Array(4),built?built.Sx:fieldWide?Sx:1,built?built.Sz:fieldWide?Sz:1,T.RGBAFormat,T.UnsignedByteType);
 fieldTex.minFilter=fieldTex.magFilter=T.LinearFilter;fieldTex.needsUpdate=true;view.resources.push(fieldTex);
 const builtBTex=new T.DataTexture(built?built.b:new Uint8Array(4),built?built.Sx:1,built?built.Sz:1,T.RGBAFormat,T.UnsignedByteType);
 builtBTex.minFilter=builtBTex.magFilter=T.LinearFilter;builtBTex.needsUpdate=true;view.resources.push(builtBTex);
 // The approach's own distance, one byte a texel (a single texel, outside,
 // when none is painted: about 4 MB less on a big course with none).
 // (Mountain's third ground slot rode here from 30 November to 1 December
 // 2026, on a program of its own: now the surface field's green, above.)
 const cBytes=built?.c??null;
 const builtCTex=new T.DataTexture(cBytes??new Uint8Array(1),cBytes?built.Sx:1,cBytes?built.Sz:1,T.RedFormat,T.UnsignedByteType);
 builtCTex.unpackAlignment=1;builtCTex.minFilter=builtCTex.magFilter=T.LinearFilter;builtCTex.needsUpdate=true;view.resources.push(builtCTex);
 // A built course's branch is in a built course's program only: the one more
 // call of groundPaint it holds (see groundPaint IS CALLED TWICE) cost every
 // generated course a second on every program.
 if(built)m.defines={...m.defines,BUILT_COURSE:1};
 // THE PHONE TIER'S GROUND (graphics.js `phoneGround`; the owner, 15 November
 // 2026: phones only): savings that change no pixel, fixed when the material
 // is made, so no other tier's program is touched (tests/phone-tier.test.mjs).
 if(view.quality?.phoneGround)m.defines={...m.defines,GROUND_HAZARD_REACH:1};
 // The ownership atlas's texture made once, not in onBeforeCompile: a program
 // built again (a define changed by Measure this device) made another copy of
 // it each time -- 16 bytes a texel, tens of megabytes on a phone.
 const ownersTex=texture(owners,Sx,Sz);
 m.onBeforeCompile=shader=>{
 // The record with the round's season laid over it (renderer.js build).
 const bio={...biomeOf(w.settings.biome),...(w.bio||{})};
  Object.assign(shader.uniforms,colors,cues,{bakeEye:m.userData.bake.eye,bankTint:{value:new T.Color(bio.bank)},streamCount:{value:streamCount},owners:{value:ownersTex},cover:{value:coverTex},detail:{value:detailTex},tables:{value:tables.texture},tableRows:{value:tables.rows},curveSpan:{value:span},extent:{value:extent},rows:{value:N},rock:{value:new T.Color(w.bio.rock)},// NAMED, NOT NUMBERED. This was an index into a four-element array, so a
   // biome not in the list landed on -1 and took whichever branch that turned
   // out to be -- silently, and only visible by looking at the ground.
   speckleRock:{value:bio.speckleRock?1:0},altitudeRock:{value:bio.altitudeRock?1:0},litterAmount:{value:bio.litter?1:0},litterVary:{value:bio.litterVary??1},nativeStreak:{value:nativeStreak(biomeOf(w.settings.biome))},nativeUnder:m.userData.nativeFar.under,nativeFarTint:m.userData.nativeFar.tint,nativeFarFade:m.userData.nativeFar.fade,nativeFarFocus:m.userData.nativeFar.focus,seaBeach:{value:bio.sea?1:0},seaAt:{value:bio.sea?w.waterLevel??0:0},beachOwn:{value:bio.beachTint?1:0},beachTint:{value:new T.Color(bio.beachTint||"#000000")},blowoutOn:{value:blow?1:0},
   // The overhaul's ground types: which type each channel holds (GROUND_CODE),
   // the gate each starts at, and the colours they paint with.
   ...wildUniforms(w,!!wild,!!fallen),field:{value:fieldTex},fieldOn:{value:sandField&&!built?1:0},wildFieldC:{value:wildC?1:0},builtB:{value:builtBTex},builtC:{value:builtCTex},mowStyle:{value:mowStyleOf(w.settings)},builtFringe:{value:w.settings.fringe??2},gt_path:{value:new T.Color(w.bio.mapTurf?.path??GROUNDS.path.map)},gt_road:{value:new T.Color(GROUNDS.road.map)},...farForestUniforms(bio,view.quality?.surround?.reach??5000,w.surround?.cover),farProp:{value:new T.Vector2(w.halfX,w.halfZ)},
   // How wooded the course is along each side of its line (edge-woods.js): the
   // floor past the line carries the course's woods out as surround.js plants them.
   farEdge:{value:edgeUniform(courseEdge(w)).map(v=>new T.Vector4(...v))}});
 if(GREENS_LIT_CODE)shader.uniforms.greenShadeLift=m.userData.greensLit;
 // B4 (far-shadows.js): only in a program with cascades (USE_CSM, set by
 // CSM's setupMaterial before the first compile); none on Phone, Low, Medium.
 const farShadows=farShadowsIn(m.defines);
 if(farShadows&&FAR_SHADOW_EASE)shader.uniforms.sunFarEase=m.userData.farShadow;
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 groundPoint;varying vec3 groundNormal;\nattribute float localRelief;varying float vRelief;attribute float farShade;varying float vFarShade;').replace('#include <begin_vertex>','#include <begin_vertex>\ngroundPoint=position;groundNormal=normal;vRelief=localRelief;vFarShade=farShade;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 varying float vRelief;varying float vFarShade;uniform vec4 cragShape,cragGreen;uniform float farSnow;uniform float cueRelief,cueSlope,cueContours,cueStripes,cuePatches,cueShade,cueSheen,greenLift,greenBend,greenBandSoft;
 uniform vec3 sunDir;${SUN_TERMS_ON_CPU?'uniform vec2 sunBearing;uniform float greenRake,sheenSpan;':''}${GREENS_LIT_CODE?'\n'+GREENS_LIT_PARS:''}
#ifdef GROUND_BAKE
 uniform vec3 bakeEye;
#endif
 uniform float farOn,farPaint,farCover,farLine,farSize,farSea,farReach,farOpen;uniform vec3 farC0,farC1,farC2,farC3;uniform vec2 farProp;uniform vec4 farEdge[8];
 // The same rounded box course.js uses, so paint and lie cannot disagree
// about where a tee is.
float teeBox(vec2 d,vec2 h,float r){vec2 q=abs(d)-h+r;return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-r;}
// SOFT TURF EDGES (the owner, 26 November 2026: "Give me the same blend lines
// that we have with the approach between all turf types (and a special case
// for sand to all turf as well.)"): how far into a surface a point is, from 0
// outside to 1 inside, over 15 cm across its edge (d, metres, negative
// inside) -- or a pixel and a half where that is less, so a far edge never
// shimmers. A colour only: what is played, and how it is mown, still changes
// at the edge itself.
//
// A DERIVATIVE TAKEN ACROSS A SEAM (the owner's iPhone, 1 December 2026: dashes
// along the hole boundaries, rings round the bunkers, on the Phone tier). Every
// distance here is a hole's own, so on a pixel quad that straddles two holes'
// ground (the owner atlas, below) fwidth(d) is the jump between two holes'
// distances -- tens of metres -- and the edge was half-painted there: a pixel
// on screen, a dash a texel wide in the Phone tier's painted pictures. On such
// a quad (edgeSeam, set once in main where every pixel runs) the width is the
// pixel's own footprint (edgeFoot: about fwidth(d) for a distance of slope 1,
// 1.2 texels straight down where the old value ran 1 to 1.41). Everywhere else
// it is fwidth(d) exactly as before: a fixed bound would bite on true edges,
// whose distances run up to 17 times steeper at a long thin bunker's tips
// (docs/studies/fairway-1-0/bands-gradient.mjs). edgeInFoot takes the
// footprint alone, for a distance worked out where not every pixel of the quad
// runs (the Phone tier's bunker skip, GROUND_HAZARD_REACH).
float edgeFoot=1.,edgeSeam=0.;
float edgeIn(float d){float a=max(.075,(edgeSeam>0.?edgeFoot:fwidth(d))*.75);return 1.-smoothstep(-a,a,d);}
float edgeInFoot(float d){float a=max(.075,edgeFoot*.75);return 1.-smoothstep(-a,a,d);}
varying vec3 groundPoint;varying vec3 groundNormal;uniform sampler2D owners,cover,tables,detail,field,builtB;uniform float tableRows,fieldOn,rows,builtFringe,wildFieldC;uniform vec3 gt_path,gt_road,mowStyle;
// A built course's approach, its own distance (built-field.js, the field's c):
// the last of the two freed samplers, declared on a built course's program only.
#ifdef BUILT_COURSE
uniform sampler2D builtC;
#endif
// THE ROUTE CURVES AND THE SEMI-ROUGH EDGES SHARE ONE TEXTURE (the cartoon
// overhaul): curves in texels 0-511 of a hole's row, the semi-rough's two
// widths in 512-1023. They were two textures of the same grid, and the
// second used two channels; packed, they free the texture unit the turf
// detail atlas takes, so the ground still fits in 16 with one spare
// (tests/flood-shadows.test.mjs). The index is clamped to its own half, or
// the linear filter would blend the last curve texel into the first edge.
// (curveAt and outerAt follow the curveSpan uniform below.)
// A texel of the per-hole table (HOLE_ATLAS): column, then the hole's row.
// Fetched, not filtered (GLSL ES 3.00, which three compiles to): the table
// texture is linear for the curves and banks, and a filtered read of every
// table texel cost Classic 5-10% of its ground on Low (tools/frame-ab.mjs,
// 31 October 2026). The row passed is the hole's texel centre, hole + .5.
vec4 holeTexel(float col,float row){return texelFetch(tables,ivec2(int(col),int(rows)+int(row)),0);}uniform vec2 extent;uniform float streamCount;uniform float curveSpan;uniform float speckleRock,altitudeRock,litterAmount,seaBeach,seaAt,blowoutOn,beachOwn;uniform vec3 beachTint;
vec4 curveAt(float z,float row){return texture2D(tables,vec2((clamp((z+32.)/curveSpan*511.,0.,511.)+.5)/1024.,row/tableRows));}
vec4 outerAt(float z,float row){return texture2D(tables,vec2((clamp((z+32.)/curveSpan*511.,0.,511.)+512.5)/1024.,row/tableRows));}
 uniform vec3 bankTint;
 uniform vec3 tint_rough,tint_semi,tint_fairway,tint_fringe,tint_green,tint_sand,rock;
 // The overhaul's ground types (GROUND_CODE above; landforms.js).
 uniform float wildOn,fallenOn,ringFloor,ringFace,ringFaceFrom;uniform vec4 wildKinds;uniform vec2 wildGateA,wildGateB,wildGateF,carrySide,carryNose;uniform vec3 carryKinds;uniform vec4 perch0A,perch0B,perch1A,perch1B;
 uniform float heightBase;uniform float litterVary;uniform float nativeStreak;uniform vec3 nativeUnder,nativeFarTint;uniform vec4 nativeFarFade;uniform vec2 nativeFarFocus;uniform vec3 gt_rock,gt_coral,gt_scree,gt_hardpan,gt_waste,gt_pinestraw,gt_litter,gt_heather,gt_native;
 uniform float bloomOn;uniform vec3 bloomA,bloomB;
 uniform float strataOn,strataSpacing;uniform vec4 strataShares;uniform vec3 st_a,st_b,st_c,st_d;
 /* Hash without Sine, (c)2014 David Hoskins, MIT: THIRD_PARTY_NOTICES.txt */float hashGround(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 // THE FOREST'S PATCHES, HASHED IN WHOLE NUMBERS (the surroundings rework):
 // surround.js plants the trees by this same number, and a hash through
 // sin() is not the same number on the card as in the page once the cell is
 // a few away from the middle -- the first round's trees stood beside the
 // floor painted for them. Integer arithmetic is the same everywhere.
 float coverHash(vec2 c){ivec2 q=ivec2(c);uint h=uint(q.x)*374761393u+uint(q.y)*668265263u;h=(h^(h>>13u))*1274126177u;h^=h>>16u;return float(h&65535u)/65536.;}
 // THE COURSE'S WOODS PAST ITS LINE (edge-woods.js, written out the same):
 // the course's share wooded at the nearest point of its line, and how far the
 // country's own pattern has taken over, along a wandering edge.
 float edgeAlong(int s,float t){float u=clamp(t*${EDGE_WOODS.segs}.-.5,0.,${EDGE_WOODS.segs - 1}.);int i=int(floor(u)),j=min(${EDGE_WOODS.segs - 1},i+1);return mix(farEdge[s*2+(i>>2)][i&3],farEdge[s*2+(j>>2)][j&3],u-float(i));}
 float edgeShare(vec2 p){vec2 q=abs(p)-farProp;float sx=edgeAlong(p.x>0.?0:1,clamp((p.y+farProp.y)/(2.*farProp.y),0.,1.)),sz=edgeAlong(p.y>0.?2:3,clamp((p.x+farProp.x)/(2.*farProp.x),0.,1.));return mix(sz,sx,smoothstep(-30.,30.,q.x-q.y));}
 float edgeFade(vec2 p,float d){vec2 c=floor(p/${EDGE_WOODS.cell}.),f=fract(p/${EDGE_WOODS.cell}.);f=f*f*(3.-2.*f);float a=coverHash(c+vec2(17.,5.)),b=coverHash(c+vec2(18.,5.)),e=coverHash(c+vec2(17.,6.)),g=coverHash(c+vec2(18.,6.));float n=mix(mix(a,b,f.x),mix(e,g,f.x),f.y);return smoothstep(0.,1.,(d-${(EDGE_WOODS.band * .15).toFixed(2)}+${EDGE_WOODS.ragged * 2}.*(n-.5))/${EDGE_WOODS.band}.);}
 float patchNoise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hashGround(i),hashGround(i+vec2(1.,0.)),f.x),mix(hashGround(i+vec2(0.,1.)),hashGround(i+vec2(1.,1.)),f.x),f.y);}
 // TURF DRYING, TURNED NOT COLOURED (25 November 2026). Drying multiplies the
 // turf by a tint that takes blue out and adds a little red -- the hue turns
 // from green toward straw. On its own that multiply also ADDED colour: a
 // fairway went from 25 to 41 saturation, the lime the darker turf had just
 // taken out (textures.js turfGrade), and it darkened. So the dried colour is
 // put back to the turf's own brightness, then held to no more colour than
 // the turf had (chroma, the largest channel less the smallest): only the hue
 // moves. a is how far, 0..1.
 vec3 dryTurf(vec3 c,vec3 tint,float a){
  const vec3 W=vec3(.3,.59,.11);
  vec3 d=c*tint;float l=dot(c,W)*1.04;d*=l/max(dot(d,W),1e-4);
  float c0=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),c1=max(d.r,max(d.g,d.b))-min(d.r,min(d.g,d.b));
  d=l+(d-l)*min(1.,c0/max(c1,1e-4));
  return mix(c,max(d,0.),a);
 }
 // DRIER OR LUSHER IN THE TURF'S OWN HUE (26 November 2026; the owner, of the
 // slope shading on the one-hue turf: "Its way too pronounced in these color
 // changes. It would need to follow the same colors as the new grass colors
 // right?"). On the mown turf a slope or a patch changes only how light and
 // how grey the grass is, never its hue (turf-ladder.js): a > 0 drier,
 // lighter and greyer; a < 0 lusher, darker and a touch richer. The rough
 // keeps dryTurf's turn toward straw. Amounts PLACED.
 vec3 inHue(vec3 c,float a){
  float l=dot(c,vec3(.3,.59,.11));
  return a>=0.?mix(c,mix(vec3(l),c,.78)*1.08,a):mix(c,mix(vec3(l),c,1.15)*.93,-a);
 }
 // The bed a height lies in (strataUniforms): level, a little warped so a
 // bed is not ruled, its colour by a hash of its number.
 // How many beds a pixel crosses, set before groundPaint is called.
 float bedFine=0.;
 vec3 strataColour(float y,vec2 q,vec3 base){
  float ys=y/strataSpacing+.18*patchNoise(q/41.),k=floor(ys),h=hashGround(vec2(k,17.3));
  vec4 e=vec4(strataShares.x,strataShares.x+strataShares.y,strataShares.x+strataShares.y+strataShares.z,strataShares.x+strataShares.y+strataShares.z+strataShares.w);
  vec3 c=h<e.x?st_a:h<e.y?st_b:h<e.z?st_c:h<e.w?st_d:base;
  // A light lip at the top of each bed, a shadow under it: the bed weathering back.
  float fy=fract(ys);
  c*=1.+.07*smoothstep(.9,.98,fy)-.09*smoothstep(0.,.05,fy)*(1.-smoothstep(.05,.12,fy));
  // Beds under a pixel settle to their average, so a far face does not shimmer.
  return mix(c,st_a*strataShares.x+st_b*strataShares.y+st_c*strataShares.z+st_d*strataShares.w+base*(1.-e.w),smoothstep(.3,.8,bedFine));
 }
 // THE OVERHAUL'S GROUND TYPES, PAINTED (GROUND_CODE in this file): a colour
 // and a flat cartoon pattern in world metres for each. q is the world
 // position, y the height, n the surface normal, rough the colour beneath.
 vec3 groundPaint(float code,vec2 q,float y,vec3 n,vec3 rough){
  float steep=1.-smoothstep(.55,.9,n.y);
  if(code<1.5){
   // Rock: broad irregular planes and a few wandering strata across the
   // faces, the tops greening toward the rough round them. Round 2: the
   // first had 3.4 m square facets and a stratum every 2.2 m, which tiled
   // like brickwork; these are warped, three times larger, half as often.
   vec2 w=q/9.+vec2(patchNoise(q/23.),patchNoise(q/19.+7.))*1.4;
   // Round 5 (the cliffs): the planes' hard cell edges read as paving slabs on
   // a face (Mountain, PNW); now mostly a soft tone between neighbouring
   // planes, with only a hint of the step left.
   float facet=mix(hashGround(floor(w)),patchNoise(w),.7),soft=patchNoise(q/5.);
   vec3 c=(strataOn>.5?strataColour(y,q,gt_rock):gt_rock)*(.84+.18*facet+.08*soft);
   // Strata as broad alternating bands of tone, not lines (round 3: thin
   // lines every few metres read as contour lines drawn on the cliff).
   float ys=y/6.5+.7*patchNoise(q/17.),fy=fract(ys),strata=smoothstep(.35,.65,abs(fy-.5)*2.);
   // Round 5: and a ledge to each stratum on a steep face -- a light lip at its
   // top, a shadow under it -- as the desert's cut banks have (round 4).
   float ledge=.1*smoothstep(.92,.98,fy)-.12*smoothstep(0.,.04,fy)*(1.-smoothstep(.04,.12,fy));
   // THE POLISH GOAL'S CRAGS, round 3: strata every 6.5 m drew ten horizontal
   // stripes up a 70 m crag -- sandstone's habit, not granite's. A crag
   // breaks along VERTICAL joints: here dark cracks every 5-6 m along the
   // face (the coordinate along the slope's contour, warped), each with a lit
   // edge, strongest on the steepest rock; the strata kept at under half.
   vec2 tang=normalize(vec2(-n.z,n.x)+vec2(1e-4,0.));
   float along=dot(q,tang)/5.5+.8*patchNoise(q/13.),fj=fract(along);
   float joint=-.2*(1.-smoothstep(0.,.07,fj))+.08*smoothstep(.9,.99,fj);
   c*=mix(1.,1.+joint,steep*steep);
   // Banded clay: rills down the face, thin and dark, in patches (photo 8).
   if(strataOn>.5){float rill=abs(fract(dot(q,tang)/3.1+2.6*patchNoise(q/7.))-.5)*2.;c*=1.-.26*steep*smoothstep(.84,1.,rill)*smoothstep(.48,.72,patchNoise(q/4.3+11.));}
   c*=mix(1.,(.88+.12*strata)*(1.+ledge),steep*.45);
   c=mix(c,rough,(1.-steep)*.3);
   return c*(1.-.12*steep);
  }
  if(code<2.5){float pit=step(.8,hashGround(floor(q/.55)));return gt_coral*(.9+.12*hashGround(floor(q/2.1)))*(1.-.28*pit);}
  if(code<3.5){
   // Scree: a litter of stones, darker and browner than the rock it fell
   // from (round 2: lightened, it read as white gravel ribbons).
   float s=hashGround(floor(q/.42));
   return mix(gt_scree,rough,.22)*(.8+.28*s)*(.94+.1*patchNoise(q/6.));
  }
  if(code<4.5){
   // Hardpan: baked earth, cracked into plates that show only faintly
   // (round 2: a strong regular crack net read as a wireframe).
   vec2 g=q/2.4+vec2(patchNoise(q/9.),patchNoise(q/11.+3.))*1.2;vec2 f=abs(fract(g)-.5);
   float crack=smoothstep(.46,.5,max(f.x,f.y));
   vec3 pan=gt_hardpan*(.93+.1*patchNoise(q/7.))*(1.-.06*crack*(1.-steep));
   // Round 4 (the cliffs): on a steep bank the desert floor is a cut face, and
   // its plates stretched up it read as crazy paving. There it shows the
   // layers instead -- bands of the landscape's rock in the floor's colour, a
   // light lip at the top of each and a shadow under it, as a mesa's side does.
   float ys=y/2.4+.6*patchNoise(q/11.),fy=fract(ys),band=smoothstep(.35,.65,abs(fy-.5)*2.);
   vec3 face=(strataOn>.5?strataColour(y,q,gt_rock):mix(gt_hardpan,gt_rock,.55)*(.86+.14*band))*(1.+.12*smoothstep(.9,.97,fy)-.14*smoothstep(.0,.06,fy)*(1.-smoothstep(.06,.14,fy)));
   return mix(pan,face,steep);
  }
  if(code<5.5){float r=sin((q.x*.8+q.y*.35)*2.4+patchNoise(q/5.)*4.);return gt_waste*(.95+.05*r);}
  if(code<6.5){
   // Pine straw, half the rough's own colour so it reads as the floor under
   // the trees rather than a dirt ring round each (round 2).
   float needle=step(.9,fract(q.x*5.3+q.y*3.1+sin(q.y*1.7)));
   return mix(gt_pinestraw,rough,.4)*(.88+.14*patchNoise(q/2.3))*(1.+needle*.12);
  }
  if(code<7.5){
   // Leaves: copper, red and gold, in drifts.
   float h=hashGround(floor(q/.38));
   vec3 c=gt_litter*mix(vec3(1.),h<.33?vec3(1.):h<.66?vec3(1.12,.78,.62):vec3(1.18,1.08,.6),litterVary);
   return c*(.84+.2*patchNoise(q/3.1));
  }
  if(code<8.5){
   // Heather: muted, a third the rough's own colour, in soft clumps (round 3:
   // saturated purple in 1.6 m blocks read as a pixelated decal).
   // Round 4: round 3's flat mauve read as mud from above. A heath is a mat
   // of dark woody cushions, olive-brown with the light on their tops, and
   // flecked with bloom -- purple where the heather is (its tint's blue over
   // its green), none on a dead moor.
   // Round 5: round 4's olive-brown still averaged to dirt from afar, the
   // flecks too fine to count; the mat now carries the heather's own hue at
   // two-thirds, the cushions' light and shade make the texture, and the
   // bloom is denser.
   float clump=patchNoise(q/2.6)*.65+patchNoise(q/.8)*.35,cushion=smoothstep(.25,.85,clump);
   float blooms=clamp((gt_heather.b-gt_heather.g)*6.,0.,1.);
   // Round 6: still a burnt patch at .55; a heath in bloom is its colour, so
   // the hue at three-quarters where it blooms, and a dead moor stays dark.
   vec3 mat=mix(vec3(.1,.11,.05),mix(gt_heather,rough,.15),.5+.28*blooms)*(.66+.56*cushion);
   float bloom=step(.7,hashGround(floor(q/.3)))*cushion*blooms;
   return mix(mat,gt_heather*1.35,bloom*.8);
  }
  // Native grass: streaky tussocks. nativeStreak is their strength about the
  // same mean (.3, .82 to 1.12, everywhere but under a lawn-rough landscape's
  // native stand: floor.js nativeStreak, the native-look experiment -- the
  // 0.28 x 1.1 m cells read as a woven checker from the play camera between
  // the stand's blades).
  float streak=hashGround(floor(vec2(q.x/.28,q.y/1.1)));
  // Under a stand, toward its family; and as the carpet thins, toward what
  // its blades show (nativeFar above).
  float farD=distance(q,nativeFarFocus),farKeep=(1.-(1.-nativeFarFade.w)*smoothstep(nativeFarFade.x,nativeFarFade.y,farD))*(1.-smoothstep(nativeFarFade.y,nativeFarFade.z,farD));
  vec3 farTint=nativeUnder*mix(nativeFarTint,vec3(1.),farKeep);
  return gt_native*farTint*(.97+nativeStreak*(streak-.5))*(.9+.15*patchNoise(q/4.));
 }
 // The colour's soft edge either side of the 0.5 the lie switches at (round
 // 2: .42-.58 left hard-edged blobs of heather on the links).
 float wildSoft(float f){return smoothstep(.34,.66,f);}
 // A rock tee's outcrop opens the wild gates on its flanks (course.js perchOpen, the same numbers).
 float perchOpen1(vec2 p,vec4 a,vec4 b){if(b.z<.5)return 0.;vec2 d=p-a.xy;float u=abs(dot(d,a.zw))/b.x,v=(d.y*a.z-d.x*a.w)/b.y,dd=sqrt(pow(u,1.4)+v*v);return 1.-smoothstep(.9,1.05,dd);}
 float perchOpen(vec2 p){return max(perchOpen1(p,perch0A,perch0B),perchOpen1(p,perch1A,perch1B));}
 // The ground between a land-first hole's tees and its fairway opens the gates of its record's
 // kinds (carry-ground.js carryOpen, written the same; course.js surface asks it).
 ${CARRY_GLSL}
 // A green's and a hazard's outline (outline.js OUTLINE_GLSL, held to the CPU
 // by tests/outline.test.mjs).
 ${OUTLINE_GLSL}
 // (An Architect course's native grass took a mower's crisp edge here until the
 // designer was removed, 2 November 2026; every ground type keeps the soft
 // edge above.)
 float wildEdge(float code,float f){return wildSoft(f);}
 // A FAR ROCK FACE, AT ANY DISTANCE (the surroundings rework, 13 November
 // 2026). The rock above is laid from overhead in metres: on a cliff it
 // stretched into smears (so a steep far face was given 85% of one flat
 // tone), and past a few hundred metres its 5 to 9 m marks are under a pixel
 // (so the rest went flat too). A mountain over the course was a plain grey
 // sheet beside the course's own crags.
 // WHAT IT IS NOW (round 11): no pattern of its own. The rock's tone drifts
 // softly from place to place (a noise at 230 m and 61 m, and one at 13 m
 // only where the face is near enough to show it), a cliff is a little
 // darker than a ledge, and a landscape may lay soft beds by height
 // (limestone) or grow a green over all but the steepest of it (Hawaii's
 // pali) -- lighter where the ground lies back, as grass is. What tells a
 // mountainside is its shape and what grows by steepness, which the owner
 // liked; the paint only keeps it from being one flat sheet.
 // WHAT IT WAS, AND WHY IT WENT. Round 1 drew joints and ledges as evenly
 // spaced lines: a net over the mountain, zebra stripes on Hawaii. Rounds 2
 // to 5 broke the face into irregular cells, each its own tone, a dark crack
 // where two met, sized by the distance to the camera. The owner, 13
 // November 2026, of Hawaii and Desert Mountain: "the hexagonal texture ...
 // looks like actively bad", "that texture looks terrible". Cells of one
 // size are a pattern however irregular each is, and a pattern over a whole
 // mountain is what the eye sees first. They also cost up to eighteen hashes
 // a pixel; this is twelve at most and eight far off. PLACED: every number.
 vec3 cragFace(vec3 n,float grain){
  vec3 P=groundPoint;
  // (Leaning with height, so a wall is not one tone from top to bottom.)
  vec2 q=P.xz+P.y*vec2(.37,-.29);
  float fine=grain<.98?mix(patchNoise(q/13.+5.1),.5,grain):.5;
  float m=.5*patchNoise(q/230.)+.32*patchNoise(q/61.+17.3)+.18*fine;
  float tone=(1.+cragShape.x*(m-.5)*2.)*mix(.86,1.05,smoothstep(.1,.62,n.y));
  // Beds: tone drifting with height, about 42 m a bed, a little tilted (limestone).
  if(cragShape.y>0.){float ys=(P.y+P.x*.11+P.z*.07)/42.+.6*patchNoise(P.xz/260.);tone*=1.+cragShape.y*(patchNoise(vec2(ys,3.1))-.5);}
  vec3 c=gt_rock*.92*tone;
  // Growth over the face (Hawaii): all but the steepest of it, its edge
  // wandering, lighter where the ground lies back.
  if(cragGreen.a>0.){float g=cragGreen.a*smoothstep(.1,.46,n.y+(m-.5)*.3);c=mix(c,cragGreen.rgb*(.84+.3*smoothstep(.3,.8,n.y))*(.5+.5*tone),g);}
  return c;
 }
 // WORKED OUT ONCE A PIXEL, BEFORE THE LAYERS ARE PAINTED (round 11). The
 // card's compiler writes a function out in full wherever it is called, and
 // paintLayer is called twice a pixel; called from inside it, the far face
 // was in the shader twice though only the upper layer is ever a far face.
 // The shader's size is paid for when a course loads.
 vec3 cragPaint;
 // One layer of painted ground over c: layer i of the wild ground's four, or
 // the far ring's floor (0) and face (1), which also settle to a flat colour
 // where their pattern is under a pixel (ringGrain, -1 off the ring).
 vec3 paintLayer(vec3 c,vec3 turf,int i,float code,float share,float ringGrain,float beds,vec2 wp,vec3 gn){
  bool ring=ringGrain>=0.,faceLayer=ring&&i==1;
  // Banded clay keeps its beds on a far face, four times as thick, as a far
  // wall's show in the photographs; it is its faces' whole look.
  float bedScale=faceLayer&&strataOn>.5?.25:1.;bedFine=beds*bedScale;
  vec3 under=ring?c:turf;
  // A far rock face has marks of its own (cragFace); banded clay keeps its beds.
  if(faceLayer&&code<1.5&&strataOn<.5)return mix(c,mix(cragPaint,under,smoothstep(.62,.9,gn.y)*.3),share);
  vec3 paint=groundPaint(code,wp,groundPoint.y*bedScale,gn,under);
  if(ring){
   // A ground type's average colour, for where its pattern is under a pixel.
   // Round 5: the steeper the face the plainer: a pattern laid from above
   // stretches into vertical smears on a cliff (Mountain's pale streaks).
   vec3 tint=code<1.5?gt_rock*.78:code<4.5&&code>3.5?gt_hardpan*.97:under;
   if(faceLayer&&code>3.5)tint*=mix(vec3(1.),gt_rock/max(gt_hardpan,vec3(.01)),.55)*.9;
   paint=mix(paint,tint,faceLayer?(strataOn>.5?ringGrain*.2:max(ringGrain*.5,(1.-smoothstep(.25,.55,gn.y))*.85)):ringGrain*.7);
  }
  return mix(c,paint,share);
 }
 // Distance to one channel station, with its width, channel index and valley
 // shoulder. Returned as xyzw so the shore bands can size themselves from the
 // same numbers the CPU carve and contact queries use.
 vec4 channelInfo(vec2 p,float sid){
  int st=int(sid)*2,sr=st/1024,sc=st-sr*1024;ivec2 sv=ivec2(sc,int(rows)*4+sr);
  vec4 seg=texelFetch(tables,sv,0);
  vec4 meta=texelFetch(tables,sv+ivec2(1,0),0);
  vec2 ab=seg.zw-seg.xy;
  float t=clamp(dot(p-seg.xy,ab)/max(dot(ab,ab),1e-4),0.,1.);
  float w=mix(meta.x,meta.y,t);
  return vec4(distance(p,seg.xy+ab*t)-w*.5,w,meta.z,meta.w);
 }
 // Polynomial smooth min/max. Hard min/max of two distance fields creases where
 // the arguments cross, which is what put a straight wedge in the bank exactly
 // where a corridor's side meets its end.
 // WHAT nearest IN course.js MEASURES: how far outside a hole's own corridor
 // this point lies, with the greenside allowance ramped in past the green.
 //
 // cv.w is h.width -- max(leftWidth,rightWidth), the RAW corridor half width.
 // NOT cv.y/cv.z, which are fairwayWidth and carry the end caps and the green
 // blend; measuring against those would answer a different question from the one
 // the atlas was built with, and the resolve would fight the data it is fixing.
 float holeDistance(float hole,vec2 wp){
  float r=floor(hole+.5)+.5;
  vec4 tr=holeTexel(0.,r),nfo=holeTexel(1.,r);
  vec2 d=wp-tr.xy;
  vec2 q=vec2(d.x*tr.z-d.y*tr.w,d.x*tr.w+d.y*tr.z);
  float len=nfo.x,zz=clamp(q.y,0.,len);
  vec4 cv=curveAt(zz,r);
  float corridor=cv.w+nfo.w,greenEnd=25.+nfo.z+nfo.w;
  // smooth in course.js is smoothstep with the same clamp.
  float ramp=smoothstep(len,len+${GREEN_RAMP.toFixed(1)},q.y);
  return length(vec2(q.x-cv.x,q.y-zz))-(corridor+max(0.,greenEnd-corridor)*ramp);
 }
 /* Polynomial smooth minimum: Inigo Quilez (iquilezles.org/articles/smin), as published in glsl-smooth-min, (c)2014 stackgl contributors, MIT: THIRD_PARTY_NOTICES.txt */float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
 float smax(float a,float b,float k){return -smin(-a,-b,k);}
 // Band stops for a shoreline, in metres out from the water edge. The whole
 // profile shrinks by one factor on mown turf, so it keeps its shape instead of
 // re-proportioning as it narrows, and the taper runs over a distance
 // proportional to the body: a river starts narrowing its bank roughly 70 m
 // before it reaches a fairway rather than snapping narrow at the edge.
 vec3 shoreBands(float scale,float mownEdge,float cap){
  // A CUT EDGE, NOT A BEACH. These were metres wide -- a wet margin over three
  // metres and damp earth past nine -- which is the painted half of the saucer
  // the terrain used to be. The ground drops over WATER_LIP now, so the soil is
  // a lip at the waterline and turf runs down the bank to meet it, exactly the
  // way sand sits in a bunker with turf over its rim.
  float mown=1.-smoothstep(-(8.+scale),25.+scale*4.,mownEdge);
  float k=mix(1.,.32,mown);
  float wet=(.35+scale*.05)*k,damp=wet+(.7+scale*.09)*k;
  return vec3(wet,damp,min(damp+max(.4,(.8+scale*.1)*k),max(damp+.4,cap)));
 }
 // One shoreline for every water body, still or flowing: a saturated margin,
 // damp earth, then a fade into whatever ground surrounds it.
 vec3 shoreTint(vec3 base,float edge,float scale,vec3 b){
  if(edge>=b.z)return base;
  vec3 soil=bankTint*vec3(.82,.70,.54),wetSoil=soil*.62;
  vec3 shore=mix(soil,base,smoothstep(b.y,b.z,edge));
  shore=mix(wetSoil,shore,smoothstep(0.,b.x,edge));
  if(edge<0.){float deep=clamp(-edge/max(scale*.55,.6),0.,1.);shore=mix(wetSoil,soil*.4,deep*deep*(3.-2.*deep));}
  return shore;
 }
 `).replace('#include <color_fragment>',`#include <color_fragment>
#ifdef GROUND_BAKE
 // PAINTED FROM STRAIGHT OVERHEAD (ground-bake.js), but the mowing's light
 // and dark look at where the PLAYER's camera is (the bands swap as you look
 // back along them): painted from over the picture's centre they came out as
 // a pattern round it. So the painter is told the player's camera
 // (renderer.js sets bakeEye before each paint) wherever it asks for one.
#define cameraPosition bakeEye
#endif
 vec2 wp=groundPoint.xz;vec2 ownerUv=(wp/extent+1.)*.5;vec4 owner=texture2D(owners,ownerUv);
 // PAST THE COURSE'S GROUND (the frame-rate pass, 13 November 2026). Every
 // pixel of the far ring ran the whole of what follows for the hole whose
 // texel lies nearest the edge -- its three tees, its hazards one by one, up
 // to 24 table reads and a shoreline each -- to learn that none of them is
 // within 150 m. The far ground was a tenth of a wide frame on Mountain. The
 // two loops stop at once out there; nothing they find could reach it.
 bool offCourse=abs(wp.x)>=extent.x||abs(wp.y)>=extent.y;
 // OWNERSHIP, RESOLVED WHERE IT MATTERS.
 //
 // The atlas is a grid of hole indices sampled NEAREST, so a boundary between
 // two holes is a staircase of whole texels -- 1.75 m now, 2.88 by 4.26 m before
 // it was sized from the course. Resolution only ever halves that; it cannot
 // remove it, because the boundary is a curve and the atlas is a grid.
 //
 // A fragment away from a boundary has nothing to resolve, and that is nearly
 // all of them, so fwidth gates the work: it is non-zero only on a quad the
 // boundary actually crosses, which is exactly where the steps can be seen.
 // Inside the gate the four neighbouring texels give the candidates, and the
 // true owner is whichever this fragment is really nearest to.
 if(fwidth(owner.r)>.0001){
  vec2 texel=1./vec2(textureSize(owners,0));
  vec4 na=texture2D(owners,ownerUv+vec2(texel.x,0.)),nb=texture2D(owners,ownerUv-vec2(texel.x,0.));
  vec4 nc=texture2D(owners,ownerUv+vec2(0.,texel.y)),nd=texture2D(owners,ownerUv-vec2(0.,texel.y));
  // A lake owns its ground outright, overriding nearest-hole. No analytic
  // resolve can know that, so if any candidate came from a lake, leave the
  // atlas alone rather than handing the ground back to the nearest hole.
  if(owner.a+na.a+nb.a+nc.a+nd.a<.5){
   float best=holeDistance(owner.r,wp),bestHole=owner.r;
   for(int i=0;i<4;i++){
    float cand=i==0?na.r:i==1?nb.r:i==2?nc.r:nd.r;
    float dd=holeDistance(cand,wp);
    if(dd<best){best=dd;bestHole=cand;}
   }
   owner.r=bestHole;
  }
 }
 float row=floor(owner.r+.5)+.5;
 // The quad straddles two holes' ground, and the pixel's footprint in metres:
 // both here, before any branch, where every pixel of the quad runs (edgeIn).
 edgeSeam=fwidth(row);edgeFoot=(fwidth(wp.x)+fwidth(wp.y))*.6;
 vec4 tr=holeTexel(0.,row),info=holeTexel(1.,row);vec2 d=wp-tr.xy;vec2 p=vec2(d.x*tr.z-d.y*tr.w,d.x*tr.w+d.y*tr.z);
 vec4 curve=curveAt(p.y,row);vec4 cupInfo=holeTexel(9.,row);vec2 cup=cupInfo.xy;vec2 pin=holeTexel(10.,row).xy;vec4 outline=holeTexel(2.,row);
 // A green turned to its approach (course.js greenDistance, the same branch):
 // the turn rides in the pin texel's fourth channel, zero on Classic, whose
 // greens skip it and draw exactly as before.
 // The arithmetic is outline.js's (OUTLINE_GLSL greenDistG, the CPU's
 // greenOutlineDistance).
 // A green with a kind (piece 6, part 4, step 3b; renderer.js writes -1 in the pin texel's third
 // channel for one): measured in metres all round, with its fourth wave, bay and bend from its
 // texel at the end of the shapes block (OUTLINE_GLSL greenFormDistG, the CPU's greenFormDistance).
 // Every other green (the range's, a built hole's) takes the old call, untouched.
 float greenD=holeTexel(10.,row).z<0.?greenFormDistG(p-cup,holeTexel(10.,row).w,cupInfo.z,cupInfo.w,info.y,outline.yzw,holeTexel(${HOLE_ATLAS.shapes+12}.,row)):greenDistG(p-cup,holeTexel(10.,row).w,cupInfo.z,cupInfo.w,info.y,outline.yzw);
 // The range's other greens (HOLE_ATLAS.greens): nearest edge wins, the same
 // rule as greenDistance on the CPU, and the nearest cup is the one cut.
 vec2 cupAt=pin;float extraGreens=holeTexel(10.,row).z;
 for(int gi=0;gi<${RANGE_GREENS};gi++){if(float(gi)>=extraGreens)break;float c0=${HOLE_ATLAS.greens}.+float(gi)*3.;vec4 ga=holeTexel(c0,row),gb=holeTexel(c0+1.,row);vec2 gc=holeTexel(c0+2.,row).xy;greenD=min(greenD,greenDistG(p-ga.xy,0.,ga.z,ga.w,gb.w,gb.xyz));if(distance(p,gc)<distance(p,cupAt))cupAt=gc;}
 float width=p.x<curve.x?curve.y:curve.z;float fw=abs(p.x-curve.x)-width;float margin=info.w;
 float mowStart=holeTexel(2.,row).x;float start=mowStart-margin,end=info.x+8.+margin;
 vec4 outerRow=outerAt(p.y,row);vec2 outerCurve=outerRow.xy,carryZ=outerRow.zw;float outerWidth=p.x<curve.x?outerCurve.x:outerCurve.y;
 float kind=0.;vec3 turf=tint_rough;float stripeFade=1.;float wildTop=0.;
 if(altitudeRock>.5){turf=mix(turf,rock,smoothstep(50.,160.,groundPoint.y-heightBase)*.65);turf=mix(turf,vec3(.84,.9,.94),smoothstep(550.,750.,groundPoint.y-heightBase));}
 if(speckleRock>.5)turf=mix(turf,rock,.18+.1*sin(wp.x*.015)*sin(wp.y*.02));
 // Pine straw used to be painted here, over the rough, as a look only. Since
 // the cartoon overhaul it is a played ground (pinestraw or leaves), painted
 // with the other ground types below from the same bytes the lie reads.
 // The rough colour, after biome and litter shading, before any playing surface
 // overwrites it. Channels rebuild a softened classification starting here.
 // THE SPRING BLOOM IN THE ROUGH (seasons.js BLOOM): drifts of flecks, painted,
 // so a landscape in flower shows from the tee and from the air, where the
 // flowers proper (0.3 m, and gone past two-fifths of the tier's long-grass
 // reach) do not, at no geometry at all. Here, before any surface overwrites
 // the rough, so it can never reach a fairway, a green or a tee. A round fleck
 // anywhere in a 0.27 m cell, a third of the cells empty, most of them the
 // first colour; past a cell on screen they settle to their average rather
 // than shimmer. Drift sizes and shares PLACED, from the pictures: half-metre
 // squares over four fifths of the rough (the first try) read as a carpet of
 // pixels and turned a white bloom's rough to gravel, and 0.42 m dots read as
 // polka dots from a tee.
 if(bloomOn>0.){
  float bloomField=patchNoise(wp/31.+vec2(3.7,1.3))*.72+patchNoise(wp/9.)*.28;
  float bloomDrift=smoothstep(.64-.14*bloomOn,.82-.14*bloomOn,bloomField);
  if(bloomDrift>0.){
   vec2 bloomQ=wp/.27,bloomCell=floor(bloomQ);
   float bloomX=hashGround(bloomCell),bloomY=hashGround(bloomCell+7.3);
   float bloomDot=(1.-smoothstep(.2,.3,length(fract(bloomQ)-vec2(bloomX,bloomY)*.5-.25)))*step(.34,fract(bloomY*17.));
   float bloomFine=clamp((fwidth(wp.x)+fwidth(wp.y))*2.,0.,1.);
   vec3 bloomColour=mix(mix(bloomA,bloomB,step(.72,fract(bloomX*13.))),mix(bloomA,bloomB,.28),bloomFine);
   turf=mix(turf,bloomColour,bloomDrift*mix(bloomDot,.2,bloomFine)*.92);
  }
 }
 vec3 roughTint=turf;
 // Each layer over the one below, eased in across its edge (edgeIn); the
 // kind as before, at the edge itself. The semi-rough's and the fairway's
 // edges as signed distances: inside every bound, the furthest out of them.
 float semiD=min(max(max(start-p.y,p.y-end),abs(p.x-curve.x)-outerWidth),greenD-(info.z+info.w));
 float fwD=max(max(mowStart-p.y,p.y-(info.x+8.)),fw);
 turf=mix(turf,tint_semi,edgeIn(semiD));if(semiD<0.)kind=1.;
 turf=mix(turf,tint_fairway,edgeIn(fwD));if(fwD<0.)kind=2.;
 turf=mix(turf,tint_fringe,edgeIn(greenD-info.z));if(greenD<info.z)kind=3.;
 turf=mix(turf,tint_green,edgeIn(greenD));if(greenD<=0.)kind=4.;

 // The pad and its mown collar, sized from TEE_PAD/TEE_APRON in course.js so
 // this paints exactly what localSurface classifies. The collar only claims
 // ground that is still rough, so a fairway or green beside a tee keeps it.
 float teeGround=0.;
 // A tee complex's own mown ground, pad and collar (generator 140): its slope is not tinted dry
 // (below, SLOPE DRIES OUT), so the short bank between two tiers stays the tee's green. An old pad
 // (the range, a built course's tees) is left as it was.
 float teeOwn=0.;
 // The pad a fragment lies on, for its mowing (the polish goal): its signed
 // edge distance (negative inside) and the point in the pad's own frame.
 float teePadD=1e3,teeBuilt=0.,teeRR=${(TEE_ROUND*TEE_APRON_SCALE).toFixed(3)};vec2 teeF=vec2(0.),teeAxis=vec2(0.,1.),teeHalf=vec2(1.);
 // A painted fringe's signed edge distance (negative inside), for its lap;
 // how far into a painted approach a point is (0 to 1, over 15 cm), for its
 // narrower bands.
 float fringeLap=1e3,approachFade=0.;
 // THE TEE'S OWN TURF (the far-landscape goal; TODO: "the tee pad reads as
 // one flat, very saturated green"). It wore the semi-rough's colour; a tee is
 // mown nearly as close as a fairway and kept like a green's surround, so its
 // turf is theirs -- half fairway, half fringe -- a little less saturated.
 // Round 1. Paint only: the lie is 'tee' whatever the colour.
 // Round 2: half fringe read minty against the fairway beside it -- now
 // two thirds fairway, a third fringe, a touch darker, full saturation.
 // Round 3: Desert's read deep and rich against its sand -- 10% toward grey.
 vec3 teeTurf=mix(tint_fairway,tint_fringe,.33)*.96;teeTurf=mix(vec3(dot(teeTurf,vec3(.299,.587,.114))),teeTurf,.9);
 for(int ti=0;ti<3;ti++){if(offCourse)break;vec4 tee=holeTexel(3.+float(ti)*2.,row);
  vec4 teeDir=holeTexel(4.+float(ti)*2.,row);
  // Into the pad's own frame: across the line of play, then along it.
  vec2 td=p-tee.xy,tf=vec2(td.x*teeDir.y-td.y*teeDir.x,td.x*teeDir.x+td.y*teeDir.y);
  // A tee complex's pad (generator 138) carries its half-width and corner in the direction
  // texel's spare channels; 0 there (the range, a built course's tees) is the old pad's.
  // (The old pad's numbers stay the literals they were, so it paints to the bit as before.)
  bool padOwn=teeDir.z>0.;
  float padHX=padOwn?teeDir.z:${TEE_PAD.x.toFixed(2)},padR=padOwn?teeDir.w:${TEE_ROUND.toFixed(2)};
  // A complex's collar is TEE_COLLAR m all round its pad since generator 140 (course.js collarOf).
  float apronHX=padOwn?padHX+${TEE_COLLAR.toFixed(2)}:${TEE_APRON.x.toFixed(2)},apronR=padOwn?padR+${TEE_COLLAR.toFixed(2)}:${(TEE_ROUND*TEE_APRON_SCALE).toFixed(3)};
  float apronHZ=padOwn?tee.w+${TEE_COLLAR.toFixed(2)}:tee.w*${TEE_APRON_SCALE.toFixed(4)};
  float apronD=tee.z>.5?teeBox(tf,vec2(apronHX,apronHZ),apronR):1e3;
  // (Eased in over the rough as every turf edge is, edgeIn; 26 November 2026.)
  if(padOwn&&apronD<0.&&kind<1.5)teeOwn=1.;
  if(kind<.5){turf=mix(turf,teeTurf,edgeIn(apronD));if(apronD<0.){kind=1.;teeGround=1.;}}
  float padD=tee.z>.5?teeBox(tf,vec2(padHX,tee.w),padR):1e3;
  turf=mix(turf,teeTurf,edgeIn(padD));if(padD<0.){kind=1.;teeGround=1.;}
  // The mowing reads the whole mown tee -- the pad and its collar, one colour
  // and one mown shape on screen (round 2: striping the pad alone stopped the
  // bands partway in and drew the lap as a frame inside the green).
  if(teeGround>.5&&kind==1.&&apronD<teePadD){teePadD=apronD;teeF=tf;teeAxis=teeDir.xy;teeHalf=vec2(apronHX,apronHZ);teeRR=apronR;}}
 // THE BEACH, AND IT CLAIMS ROUGH ONLY -- AFTER THE TEES, NOT BEFORE.
 //
 // Ordering is the whole of it. Run before the tee block, the beach turned low
 // rough to sand, and the apron -- which only claims ground that is STILL rough
 // -- then refused to paint, so every low-lying tee on a coastal course lost its
 // mown collar. The lie kept it, because localSurface settles the apron before
 // the beach rule is ever consulted, so the two disagreed.
 //
 // Letting it take mown turf as well seemed right -- a fairway running to the
 // sea ought to have sand between -- and in practice turned 19.4% of the island
 // corridor into beach across 24 of 27 holes, because the foreshore lowers a lot
 // of coastal ground below the sand line. A hole is mown where it is mown; the
 // beach starts where the maintained turf stops.
 //
 // Replaces an island-only sand TINT that never changed the kind, so the shore
 // looked sandy and played as rough.
 //
 // The kind flips at BEACH_RISE while the colour keeps fading for BEACH_FADE
 // above it. Flipping on the colour's midpoint instead would put the lie and
 // the paint half a fade apart, which is the split this file keeps falling into.
 // Its colour is the bunkers' sand unless the landscape names its own
 // (biomes.js beachTint: the Lowcountry's creek banks are pluff mud).
 if(seaBeach>.5&&kind<.5){
  turf=mix(turf,beachOwn>.5?beachTint:tint_sand,1.-smoothstep(${BEACH_RISE.toFixed(2)},${(BEACH_RISE+BEACH_FADE).toFixed(2)},groundPoint.y-seaAt));
  if(groundPoint.y-seaAt<${BEACH_RISE.toFixed(2)})kind=5.;
 }
 // How near water this fragment is, for the blowouts below: the hole's ponds
 // and lakes (the hazard loop) and its creek (the channel block).
 float waterNear=1e4,streamNear=1e4;
 // Signed distances to the mown boundary and to the fairway. mownEdge is exact
 // and drives the softened classification; mownTaper rounds the corner where a
 // corridor's side meets its end and drives the bank's width taper.
 float alongCut=max(start-p.y,p.y-end),lateralCut=abs(p.x-curve.x)-outerWidth,greenRing=greenD-info.z-info.w;
 float mownEdge=min(max(lateralCut,alongCut),greenRing);
 float mownTaper=smin(smax(lateralCut,alongCut,12.),greenRing,12.);
 float fairD=max(fw,max(mowStart-p.y,p.y-(info.x+8.)));
 for(int i=0;i<12;i++){if(offCourse)break;vec4 hz=holeTexel(11.+float(i)*2.,row);vec4 meta=holeTexel(12.+float(i)*2.,row);if(hz==vec4(0.)&&meta==vec4(0.))break;/* the hazards are written from slot 0 on (renderer.js makeHazardAtlas): the first empty slot ends them -- 24 table reads a pixel saved on a hole with none (the frame-rate goal) */
#ifdef GROUND_HAZARD_REACH
 // A BUNKER OR COLLECTION AREA TOO FAR OFF TO TOUCH THIS PIXEL (the Phone
 // tier, 15 November 2026: the painter was the slow state's largest piece on
 // an iPhone). Its edge lies within R = max(z, w) * (1 + |meta.z| + |meta.w|)
 // of its centre, and hd below is then at least D - R for a pixel D away; a
 // bunker paints only to 0.35 m outside, a collection area only inside. So
 // past R + 1 m nothing it does can reach the pixel, and its trigonometry is
 // skipped. Water (meta.y > .5) follows its banks and is never skipped.
 // tests/phone-tier.test.mjs holds the bound. Exact: not a pixel changes.
 // A SHAPED BUNKER (piece 6, part 4, step 4; meta.y .25, renderer.js): its
 // fourth wave and its bend's sag are capped (outline.js HAZARD_SHAPE), so its
 // bound adds their caps and is still read from these two texels alone.
 if(meta.y<=.5&&hz.z>0.&&length(p-hz.xy)>max(hz.z,hz.w)*(1.+abs(meta.z)+abs(meta.w)+(meta.y>.1?${(HAZARD_SHAPE.w4max+HAZARD_SHAPE.sagmax).toFixed(2)}:0.))+1.)continue;
#endif
#ifdef GROUND_NO_HAZARDS
 continue;
#endif
 // A shaped bunker (step 4) reads its shapes texel, the slot's own in the
 // shapes block, under an if: a plain slot reads nothing more and takes the
 // old arithmetic, operation for operation.
 if(hz.z>0.&&meta.y>.1&&meta.y<.5){vec4 sh=holeTexel(${HOLE_ATLAS.shapes}.+float(i),row);vec2 u=hazardFrameG(p-hz.xy,hz.z,abs(meta.z)+abs(meta.w)+abs(sh.w),sh),q=u/hz.zw;float hd=hazardDistG(q,hazardEdge4G(q,meta.x,meta.z,meta.w,sh.w),length(u));
#ifdef GROUND_HAZARD_REACH
 turf=mix(turf,tint_sand,max(edgeInFoot(hd),.2*edgeInFoot(hd-.35)));if(hd<0.)kind=5.;
#else
 turf=mix(turf,tint_sand,max(edgeIn(hd),.2*edgeIn(hd-.35)));if(hd<0.)kind=5.;
#endif
 }
 else if(hz.z>0.){vec2 q=(p-hz.xy)/hz.zw;float bu=0.,bv=0.;vec2 bank=vec2(0.,1.);if(meta.y>.5){float bj=floor(owner.r+.5)*4.+meta.y-1.,br=floor(bj*.5);bu=(bj-br*2.)*.5;bv=(rows*2.+br+.5)/tableRows;bank=texture2D(tables,vec2(bu+(clamp(q.y*.5+.5,0.,1.)*511.+.5)/1024.,bv)).xy;q.x=(p.x-bank.x)/bank.y;}float edge=1.;if(meta.y<=.5)edge=hazardEdgeG(q,meta.x,meta.z,meta.w);float hd=hazardDistG(q,edge,length(p-hz.xy));
 // THE LAND ROUND A POND (generator 151; outline.js pondShore): outside the water, a
 // pond whose slot carries its k (meta.z; 0 keeps the old measure) is measured from
 // its shore along its own angle, POND_SHORE.steps steps of pondStepG from the old
 // answer, each reading the pond's row (x, radius, and their slopes) at z0 + rz sin a;
 // only where the old measure is under POND_SHORE.gate (past it no band reaches).
 // THE ROW READ IS textureLod(..., 0.), AND MUST STAY SO: a texture2D (implicit
 // gradients) in this loop made ANGLE on Direct3D mark this branch and the whole
 // if(hz.z>0.) round it [flatten], so every ground pixel ran all four steps for
 // every hazard slot, bunkers too (+10 to +31% card time from tees with no pond
 // near; RESEARCH.md, *The land round a pond, and narrow ponds*, the cost). Same answer: the table
 // has no mipmaps.
 if(meta.y>.5&&meta.z>0.&&hd>0.&&hd<${POND_SHORE.gate.toFixed(1)}){float sa=atan((p.y-hz.y)/(hz.w+meta.z*hd),(p.x-bank.x)/(bank.y+hd)),sm=hd;for(int sk=0;sk<${POND_SHORE.steps};sk++){vec4 rw=textureLod(tables,vec2(bu+(clamp(sin(sa)*.5+.5,0.,1.)*511.+.5)/1024.,bv),0.);vec2 st=pondStepG(vec2(p.x,p.y-hz.y),hz.w,meta.z,sa,sm,rw.x,rw.y,rw.z,rw.w);sa=st.x;sm=st.y;}hd=sm;}
 // Ponds and lakes take the same shoreline as a channel instead of a sand bed
 // and sand collar. Their band is capped tighter than a channel's because the
 // owner atlas stops carrying this hole's hazards a short way outside them.
 // A FAIRWAY IS NOT MOWN TO A WATERLINE. The corridor is cut from the hole's
 // own geometry and knows nothing about a pond sitting in it, so the mown band
 // ran straight to the shore and, across a crossing, straight under the water
 // and out the other side. The semi-rough comes round the shore instead and the
 // fairway stops behind it. The margin uniform is the hole's own semi-rough
 // width, the same number course.js uses, so the painted edge and the lie the
 // ball gets agree -- what goes wrong every time these two are set apart.
 // A COLLECTION AREA (architect-courses, phase 3; renderer.js writes it with
 // meta.y -1): mown at fairway height over the semi-rough and rough only, the
 // rule course.js localSurface plays by.
 if(meta.y<-.5){if(hd<0.&&kind<1.5){turf=tint_fairway;kind=2.;}}
 else if(meta.y>.5){waterNear=min(waterNear,hd);float ps=min(min(hz.z,hz.w),10.);vec3 pb=shoreBands(ps,mownTaper,16.);
  // OUTSIDE the shore band, not under it. Measured from the water edge the band
  // was mostly hidden beneath the wet and damp soil painted over it, so only
  // whatever was left of it showed -- which reads as the semi-rough butting
  // against the water itself. pb.z is where the soil finishes fading, so this
  // puts the whole of the hole's semi-rough width where it can be seen.
  if(kind==2.&&hd>0.&&smax(fairD,pb.z+margin-hd,${BAND_ROUND.toFixed(1)})>=0.){turf=tint_semi;kind=1.;}
  turf=shoreTint(turf,hd,ps,pb);if(hd<pb.y)kind=6.;}
 // SAND, THE SPECIAL CASE (the owner, 26 November 2026): eased in over 15 cm
 // as every turf edge is, and the sandy lip 0.35 m out kept, its own outer
 // edge eased the same way.
 // On the Phone tier the skip above leaves hd unset on a neighbour that
 // skipped, so its fwidth is undefined (Apple's chip took a stale value: a
 // dashed sand ring at the skip's radius): the pixel's footprint instead.
#ifdef GROUND_HAZARD_REACH
 else{turf=mix(turf,tint_sand,max(edgeInFoot(hd),.2*edgeInFoot(hd-.35)));if(hd<0.)kind=5.;}}}
#else
 else{turf=mix(turf,tint_sand,max(edgeIn(hd),.2*edgeIn(hd-.35)));if(hd<0.)kind=5.;}}}
#endif
 // THE SURFACE FIELD'S SAND (surface-field.js): a hole's bunkers
 // past the twelve slots, painted as a slot bunker is -- sand inside, a
 // sandy lip 0.35 m out -- over the rough, semi-rough and fairway, which is
 // where course.js surface reads the same bytes as sand. A tee's ground is
 // left alone: a field bunker was Architect's hand or a lobe, both kept 10 m
 // from a tee (its hand-tools.js clearOfPlay, removed 2 November 2026), and
 // whatever adds one again must keep it off the tees, or the lie meets it.
 if(fieldOn>.5&&kind<2.5&&teeGround<.5&&abs(wp.x)<extent.x&&abs(wp.y)<extent.y){
  float fd=(.5-texture2D(field,(wp/extent+1.)*.5).r)*${(2*FIELD_RANGE).toFixed(1)};
  turf=mix(turf,tint_sand,max(edgeIn(fd),.2*edgeIn(fd-.35)));if(fd<=0.)kind=5.;
 }
 // A BUILT COURSE (built-world.js; the course builder, docs/COURSE_BUILDER.md):
 // every surface from its baked field -- the same bytes, read the same way, in
 // the same order as the lie (built-world.js builtSurface): water, sand, the
 // green and its fringe, a tee, a cart path, fairway, semi-rough, a ground
 // type, rough. It replaces whatever the hole table painted above, which for
 // a built hole is only its skeleton (no shapes are stored in its row). The
 // ground type is a code, never blended, and painted by groundPaint, as
 // the generator's ground types are; a cart path is code 10.
 #ifdef BUILT_COURSE
 if(abs(wp.x)<extent.x&&abs(wp.y)<extent.y){
  vec2 bu=(wp/extent+1.)*.5;vec4 ba=texture2D(field,bu),bb=texture2D(builtB,bu);
  float bR=${(2*BUILT_FIELD.range).toFixed(1)};
  float dSand=(.5-ba.r)*bR,dGreen=(.5-ba.g)*bR,dFair=(.5-ba.b)*bR,dTee=(.5-ba.a)*bR,dWater=(.5-bb.r)*bR,dSemi=(.5-bb.g)*bR,dGround=(.5-bb.a)*bR;
  // THE GREEN'S EDGE IS THE BUILT GREEN'S (the owner, 8 November 2026: "the green
  // mowing does not fully fill the whole green surface"). Everything below that
  // reads greenD -- the collar's lap (and, until 26 November 2026, the green's
  // clean-up lap round its edge) -- measured
  // it from the hole row's own green, which on a built hole is only a skeleton:
  // between that green and the course's traced one, the lap's plain tone took a
  // wide band of the green where the diamonds should be.
  greenD=dGreen;
  // The type with the most weight among the four texels round the point
  // (built-world.js builtGroundAt, in the same order: paint and lie agree).
  ivec2 bsz=textureSize(builtB,0),b0=ivec2(floor(bu*vec2(bsz)-.5));vec2 bf=fract(bu*vec2(bsz)-.5);
  float bc[4],bw[4]=float[4]((1.-bf.x)*(1.-bf.y),bf.x*(1.-bf.y),(1.-bf.x)*bf.y,bf.x*bf.y);
  for(int q=0;q<4;q++)bc[q]=floor(texelFetch(builtB,clamp(b0+ivec2(q&1,q>>1),ivec2(0),bsz-ivec2(1)),0).b*255.+.5);
  float gcode=0.,gbest=0.;
  for(int q=0;q<4;q++){if(bc[q]<.5)continue;float gs=0.;for(int r=0;r<4;r++)if(abs(bc[r]-bc[q])<.5)gs+=bw[r];if(gs>gbest){gbest=gs;gcode=bc[q];}}
  turf=roughTint;kind=0.;teeGround=0.;teePadD=1e3;
  bedFine=fwidth(groundPoint.y)/max(strataSpacing,.001);
  if(dGround<=0.&&gcode>.5&&gcode<9.5){turf=groundPaint(gcode,wp,groundPoint.y,normalize(groundNormal),roughTint);wildTop=gcode;}
  // Every turf layer eased in across its edge (edgeIn; 26 November 2026),
  // the kind changing at the edge itself.
  turf=mix(turf,tint_semi,edgeIn(dSemi));if(dSemi<=0.){kind=1.;wildTop=0.;}
  turf=mix(turf,tint_fairway,edgeIn(dFair));if(dFair<=0.){kind=2.;wildTop=0.;}
  // A PAINTED APPROACH (the owner, 26 November 2026: "Approach should blend
  // into the layers around it nicely so its not a hard line between ... the
  // blend needs to be over like 6 inches not multiple yards ... the approach
  // should get stripes half the size of the fairway"). Its own distance (the
  // third texture: as a code beside the fringe's it drew their meeting as a
  // staircase). Fairway turf, diamond-mown as a green (in the mowing
  // below), over the fairway and under a cart path. Its colour comes in over
  // 15 cm across its edge, or a pixel and a half where that is less, so the
  // edge never shimmers; the lie switches at the edge itself (built-world.js
  // builtSurface: fairway).
  float dAppr=(.5-texture2D(builtC,bu).r)*bR,aw=edgeIn(dAppr);
  turf=mix(turf,tint_fairway,aw);
  if(aw>.5){kind=2.;wildTop=0.;}
  approachFade=aw;
  if(dGround<=0.&&gcode>9.5&&gcode<11.5){turf=gcode>10.5?gt_road:gt_path;kind=1.;wildTop=0.;}
  // A BUILT TEE IS MOWN TOO (the owner, 8 November 2026: "tee boxes have no mow
  // lines in builder"). Its edge is the built tee's own (dTee); its bands run
  // with the hole's line of play (the hole frame, p), and its clean-up lap
  // follows its outline (teeBuilt, in the mowing below). It had teePadD left
  // at 1e3 above, so no tee on a built course was ever mown.
  turf=mix(turf,teeTurf,edgeIn(dTee));
  if(dTee<=0.){kind=1.;teeGround=1.;wildTop=0.;teePadD=dTee;teeF=p;teeAxis=vec2(0.,1.);teeBuilt=1.;}
  // A PAINTED FRINGE (code 12; the owner, 24 November 2026: only where it is
  // painted). builtFringe is 0 on a course from the builder, so this is its
  // only collar; a file from before keeps its 2 m one.
  // The fringe's edge: the collar's (builtFringe out from the green) or a
  // painted one's (code 12, its distance in the ground layer).
  float dFringe=min(dGreen-builtFringe,gcode>11.5&&gcode<12.5?dGround:1e3);
  turf=mix(turf,tint_fringe,edgeIn(dFringe));
  if(dFringe<=0.){kind=3.;wildTop=0.;approachFade=0.;}
  if(dGround<=0.&&gcode>11.5&&gcode<12.5)fringeLap=dGround;
  turf=mix(turf,tint_green,edgeIn(dGreen));if(dGreen<=0.)kind=4.;
  // Sand, the special case: eased in as the turf is, and its sandy lip 0.35 m
  // out over the rough, semi-rough and fairway, eased at its outer edge.
  float sandIn=edgeIn(dSand);
  turf=mix(turf,tint_sand,max(sandIn,kind<2.5?.2*edgeIn(dSand-.35):0.));
  if(dSand<=0.){kind=5.;wildTop=0.;}
  if(kind>2.5)teePadD=1e3;
  // A pond's or lake's shore, as a generated pond's: a cut edge, the soil a
  // lip at the waterline, the mown turf brought down to it.
  waterNear=min(waterNear,dWater);
  vec3 bpb=shoreBands(6.,dFair<=0.?-10.:30.,16.);
  if(dWater<bpb.z){turf=shoreTint(turf,dWater,6.,bpb);if(dWater<bpb.y){kind=6.;wildTop=0.;}}
 }
 #endif
 if(owner.b>.5){
  float sid=owner.b-1.;vec4 ch=channelInfo(wp,sid);
  // One segment is stored per owner texel, so a fragment beside a station join
  // can land on the wrong one. Test both neighbours of the same channel and keep
  // the nearest; that removes the stepped seams the single lookup produced.
  for(int k=0;k<2;k++){
   float other=sid+(k==0?-1.:1.);
   if(other<0.||other>streamCount-1.)continue;
   vec4 q=channelInfo(wp,other);
   if(abs(q.z-ch.z)<.5&&q.x<ch.x)ch=q;
  }
  // The band fades out well inside the valley shoulder, so the owner atlas
  // never clips a visible edge.
  float edge=ch.x,chw=max(ch.y,.6);
  // As far as the channel's own valley reaches, which is how far course.js's
  // streams.at sees it: a creek counts within BLOWOUT_WATER or its valley,
  // whichever is shorter, in both places.
  if(edge<min(${BLOWOUT_WATER.toFixed(1)},ch.w))streamNear=edge;
  vec3 b=shoreBands(chw,mownTaper,max(ch.w,8.)*.8);
  // Same rule as a pond: the semi-rough comes round to the bank and the mown
  // corridor stops behind it, rather than the fairway running into the channel.
  if(kind==2.&&edge>0.&&smax(fairD,b.z+margin-edge,${BAND_ROUND.toFixed(1)})>=0.){turf=tint_semi;kind=1.;}
  // Creeks and rivers are the one exception to the crisp turf boundary rule: a
  // hard fairway edge running through a soft bank reads as a drawn line. Rebuild
  // the classification with blended boundaries and fade it in toward the water,
  // so the rest of the course keeps its crisp edges. This is colour only —
  // surface queries, contact and scoring still switch at the true boundary.
  // Never over a tee. The rebuild below is corridor geometry only and would
  // repaint a tee beside a creek as whatever the corridor says it is.
  float soften=(1.-smoothstep(0.,b.z,edge))*(1.-teeGround);
  if(soften>.002){
   vec3 soft=roughTint;
   soft=mix(soft,tint_semi,1.-smoothstep(-2.5,2.5,mownEdge));
   // Pushed out by the collar so the softened rebuild agrees with the hard
   // classification above; without this the blend paints fairway back over the
   // band it just made semi.
   soft=mix(soft,tint_fairway,1.-smoothstep(-2.5,2.5,smax(fairD,b.z+margin-edge,${BAND_ROUND.toFixed(1)})));
   soft=mix(soft,tint_fringe,1.-smoothstep(-2.5,2.5,greenD-info.z));
   soft=mix(soft,tint_green,1.-smoothstep(-2.5,2.5,greenD));
   turf=mix(turf,soft,soften);
   // Mowing stripes ending on a crisp line would reinstate the edge the blend
   // just removed, so they fade out over the same distance.
   stripeFade=1.-soften;
  }
  turf=shoreTint(turf,edge,chw,b);
  if(edge<b.y)kind=6.;
 }
 // BLOWOUTS (Lakeshore Dunes): open sand torn into the dune rough. LAST of the
 // classification, so only ground still rough here can take it -- the beach,
 // bunkers, ponds and every shore and creek band have already claimed theirs.
 // course.js asks the same questions: rough, clear of water by BLOWOUT_WATER,
 // then the field. The field is the cover texture's blue channel, the very
 // bytes the lie reads, gated by the distance outside the corridor exactly as
 // blowoutGate does it, sand at 0.5. The colour fades over a short band; the
 // kind flips at 0.5 only. Inside the atlas only: the distant landscape rings
 // wear this material too, and past the atlas's edge a clamped texture
 // stretches its last texels outward into long white streaks.
 if(blowoutOn>.5&&kind<.5&&waterNear>=${BLOWOUT_WATER.toFixed(1)}&&streamNear>=${BLOWOUT_WATER.toFixed(1)}&&abs(wp.x)<extent.x&&abs(wp.y)<extent.y){
  float blowField=texture2D(cover,(wp/extent+1.)*.5).b*smoothstep(${BLOWOUT_NEAR.toFixed(1)},${(BLOWOUT_NEAR+BLOWOUT_RAMP).toFixed(1)},holeDistance(owner.r,wp));
  turf=mix(turf,tint_sand,smoothstep(.44,.56,blowField));
  if(blowField>=.5)kind=5.;
 }
 // THE OVERHAUL'S GROUND TYPES (landforms.js): last of the classification, as
 // the blowouts are and for the same reasons. course.js surface() asks the
 // same questions in the same order -- rough, clear of water by WILD_WATER,
 // then channel a, channel b, the floor, and fallen needles or leaves, each at
 // 0.5 of its gated field -- so they are painted bottom-up here, the highest
 // priority last. The colour fades across 0.42-0.58; the lie switches at 0.5.
 // kind stays the rough's for everything after this.
 // groundPaint IS CALLED TWICE AND NO MORE (the performance pass, 4 November
 // 2026). It was called from six places here and a seventh on a built course,
 // and the compiler a browser uses on Windows copies the whole painter in at
 // every call: 6.9 s of a ground program's 7.8 s, three programs, most of the
 // wait before the menu. A loop round one call did not help (5.5 s, the same
 // whether its count was a constant or not), so a fragment's layers (the wild
 // ground's four, or the far ring's floor and face, never both) are listed
 // first and only the top two are painted. Three layers meeting is the edge of
 // an edge of a patch; the lowest shows the rough there, on a few pixels. A new
 // call here costs a second on every first start.
 vec4 paintCode=vec4(0.),paintShare=vec4(0.);float ringGrain=-1.;
 if((wildOn>.5||fallenOn>.5)&&kind<.5&&waterNear>=${WILD_WATER.toFixed(1)}&&streamNear>=${WILD_WATER.toFixed(1)}&&abs(wp.x)<extent.x&&abs(wp.y)<extent.y){
  vec4 cv=texture2D(cover,(wp/extent+1.)*.5);
  // A desert's nose (generator 113): the carry is metres added to hd for the record's kinds
  // (carryBonus, course.js carryBonusAt), the lawn's half-width the corridor's plus the floor
  // gate's middle; elsewhere the share as before, cb 0.
  float hd=holeDistance(owner.r,wp),po=perchOpen(wp),co=carryNose.x>.5?0.:carryOpen(p.y,hd,carryZ,carrySide),cb=carryNose.x>.5?carryBonus(p.y,carryZ,curve.w+info.w+carryNose.y):0.;
  float ff=fallenOn>.5&&wildKinds.w>.5?cv.g:0.;
  float fz=wildOn>.5&&wildKinds.z>.5?(wildFieldC>.5?texture2D(field,(wp/extent+1.)*.5).g:1.)*max(smoothstep(wildGateF.x,wildGateF.x+wildGateF.y,hd+cb*carryKinds.z),max(po,co*carryKinds.z)):0.;
  float fy=wildOn>.5&&wildKinds.y>.5?cv.b*max(smoothstep(wildGateB.x,wildGateB.x+wildGateB.y,hd+cb*carryKinds.y),max(po,co*carryKinds.y)):0.;
  float fx=wildOn>.5&&wildKinds.x>.5?cv.a*max(smoothstep(wildGateA.x,wildGateA.x+wildGateA.y,hd+cb*carryKinds.x),max(po,co*carryKinds.x)):0.;
  paintCode=vec4(wildKinds.w,wildKinds.z,wildKinds.y,wildKinds.x);
  // The field's cells are metres wide, so at .5 a patch's outline showed them as corners. The
  // paint reads an average of five samples broken by noise; the lie below keeps ff itself.
  float fp=ff;
  if(fallenOn>.5&&wildKinds.w>.5){
   vec2 fuv=(wp/extent+1.)*.5,fo=1.5/extent;
   fp=(cv.g+texture2D(cover,fuv+fo).g+texture2D(cover,fuv-fo).g+texture2D(cover,fuv+vec2(fo.x,-fo.y)).g+texture2D(cover,fuv+vec2(-fo.x,fo.y)).g)*.2;
   fp+=(patchNoise(wp/3.)-.5)*.34*step(.01,fp);
  }
  paintShare=vec4(fp>0.?wildEdge(wildKinds.w,fp):0.,fz>0.?wildEdge(wildKinds.z,fz):0.,fy>0.?wildEdge(wildKinds.y,fy):0.,fx>0.?wildEdge(wildKinds.x,fx):0.);
  // Which ground the lie says this is, for the detail atlas below.
  wildTop=fx>=.5?wildKinds.x:fy>=.5?wildKinds.y:fz>=.5?wildKinds.z:ff>=.5?wildKinds.w:0.;
 }
 // THE FAR RING'S OWN GROUND (the far-landscape goal, round 2). The ground
 // types stopped at the course's ground, so the ring was plain rough: Desert's
 // hardpan floor ended in a straight line at the ground's edge (the owner:
 // "Desert has sort of a clear line where it transitions"), and every far
 // cliff was rough stretched up a face -- Mountain's pale streaks. Past the
 // edge the landscape's floor carries on, and its rock (Desert's layered banks)
 // takes the steep faces. Patterns smaller than a pixel settle to their
 // average colour, as the far forest's crowns do, so nothing shimmers.
 if(kind<.5&&(abs(wp.x)>=extent.x||abs(wp.y)>=extent.y)){
  ringGrain=smoothstep(.3,2.5,length(fwidth(wp)));
  // Round 5: from a gentler steepness (the ring's facets are coarse, so a
  // mesa's cliff lies at 40-50 degrees on them; at .62-.8 its sides stayed sand).
  float face=ringFace>.5?1.-smoothstep(ringFaceFrom,ringFaceFrom+(strataOn>.5?.07:.16),normalize(groundNormal).y):0.;
  paintCode=vec4(ringFloor,ringFace,0.,0.);paintShare=vec4(ringFloor>.5?1.:0.,face,0.,0.);
 }
#ifdef GROUND_NO_LAYERS
 // (Measure this device's what-if: the ground types' and the far ring's
 // painting skipped -- what groundPaint's two calls cost.)
 paintShare=vec4(0.);
#endif
 if(dot(paintShare,vec4(1.))>0.){
  vec3 gn=normalize(groundNormal);float beds=fwidth(groundPoint.y)/max(strataSpacing,.001);
  int top=paintShare.w>0.?3:paintShare.z>0.?2:paintShare.y>0.?1:0;
  int low=top>2&&paintShare.z>0.?2:top>1&&paintShare.y>0.?1:top>0&&paintShare.x>0.?0:-1;
  vec3 c=turf;
  if(ringGrain>=0.&&top==1&&paintCode.y<1.5&&strataOn<.5)cragPaint=cragFace(gn,ringGrain);
  if(low>=0&&paintShare[top]<1.)c=paintLayer(c,turf,low,paintCode[low],paintShare[low],ringGrain,beds,wp,gn);
  turf=paintLayer(c,turf,top,paintCode[top],paintShare[top],ringGrain,beds,wp,gn);
 }
 // LOCAL RELIEF, BAKED. Crowns lift and hollows darken at a fifteen metre radius
 // -- the size of the thing a golfer is trying to read. It replaces a
 // screen-space crease term built from the rate of change of the normal, which
 // was the same idea done badly: swamped by bunker lips and green edges, and a
 // function of how close the camera was, so one roll shaded differently from the
 // tee and from underfoot.
 //
 // On the green as well as off it. Unlike the crease term this is smooth at the
 // scale of a whole roll rather than noisy at the scale of a triangle, so it
 // adds shape to a putting surface instead of grain -- at half strength, because
 // the green already carries a much stronger raking light of its own.
 if(kind!=6.){turf*=1.+clamp(vRelief,-1.,1.)*(kind==4.?.07:.15)*cueRelief;}
 // COARSE CONTOURS: a topographic line every metre of height, across the whole
 // course. Deliberately artificial and off by default -- this is a map drawn on
 // the grass, not a lighting effect -- but it is the most legible thing here by
 // a distance, because it turns a slope into a spacing you can count.
 //
 // Drawn from the distance to the nearest band edge, measured in BANDS rather
 // than metres, so the line keeps its weight on a gentle slope and on a steep
 // one alike. fwidth() gives the band width in pixels, which is what makes the
 // lines fade out instead of aliasing into noise where the ground is steep or
 // far away -- the same anti-aliasing the mowing stripes use.
 if(cueContours>.001&&kind!=6.){
  // A line every metre -- and every 5 cm on a green and its fringe (the
  // ground-readability rounds, 26 October 2026): a green falls less than a
  // metre end to end, so at a metre it showed one line or none (10 cm, the
  // first try, gave lines 3 m apart on a 3% green; 5 cm gives 1.7 m).
  float band=groundPoint.y/(kind>=3.&&kind<=4.?.05:1.);
  float w=max(fwidth(band),1e-4);
  float edge=abs(fract(band)-.5)*2.;
  // A line in the middle of the transition, softened by exactly one pixel.
  float line=1.-smoothstep(1.-w*3.,1.,edge);
  // Past the point where bands are a pixel apart there is nothing to draw but
  // moire, so it fades out rather than stacking up.
  line*=1.-smoothstep(.25,.7,w);
  turf*=1.-line*(kind>=3.&&kind<=4.?.3:.22)*cueContours;
 }
 // The CUP, not the green's centre. cupInfo.xy above is the GREEN and drives
 // the boundary; using it here punched the hole through the middle of every
 // green instead of at the pin.
#ifndef GROUND_BAKE
 if(distance(p,cupAt)<${CUP_RADIUS.toFixed(6)})discard;
#endif
 // MOWING STRIPES THAT FOLLOW THE GROUND.
 //
 // These have always been here, and they were computed entirely in the PLAN --
 // a function of x and z only -- so they ran dead straight over a roll and told
 // you nothing about it. On real turf a stripe is grass bent one way or the
 // other, and the mower follows the ground, so two things happen over a rise
 // that did not happen here: the bands BEND, and their light-dark contrast
 // changes with the slope, because the angle the grass makes with your eye
 // changes with the ground it is growing on.
 //
 // Both are cheap. The bend is a height term in the stripe coordinate, which
 // costs nothing and is continuous everywhere, unlike a true arc length. The
 // contrast comes from the component of the surface normal along the mowing
 // direction -- rotated into hole-local space, because that is the space the
 // stripes are laid out in.
#ifndef GROUND_NO_MOWING
 // (GROUND_NO_MOWING: Measure this device's what-if, through to the tee's
 // divots below; the stripes, the diamonds, the laps -- what they cost.)
 if(kind==2.||kind==4.){
  // THE MOWING STYLES (the owner, 26 November 2026: "add settings for the
  // mowing style for greens, approaches, and fairways"): each surface's own,
  // mowStyle (x fairway, y green, z approach; 0 stripes, 1 checkerboard, 2
  // diamonds). A painted approach is cut at 6 m a pass, half the fairway's
  // band ("stripes half the size of the fairway"; diamonds by default:
  // "can you make the approach diamond stripes ...").
  bool appr=kind==2.&&approachFade>.5;
  float mowAs=kind==4.?mowStyle.y:appr?mowStyle.z:mowStyle.x;
  float period=kind==4.?3.2:appr?6.:12.;
  vec2 mow=normalize(vec2(.48,.88));
  float bend=kind==4.?.9:1.6;
  // THE ANTI-ALIAS FADE IS MEASURED ON THE PLAN COORDINATE, NOT THE BENT ONE.
  //
  // That fade exists to kill moire where stripes compress on screen with
  // distance: past the point where a band is a pixel wide there is nothing to
  // draw but noise, so it mixes to neutral. Measuring it on the BENT coordinate
  // fed the height term straight into it, and the height term changes fastest
  // exactly where the ground is steep or seen at a grazing angle -- so the
  // stripes faded out on slopes and in the foreground, which is precisely where
  // they were added to be useful. Reported from a screenshot, where a near
  // sloping green had no bands on it at all.
  float plan=(p.y*mow.y+p.x*mow.x)/period;
  // A FAIRWAY'S BANDS IN THE WORLD (round 9 of the far-landscape goal's
  // shared fairways). Laid from each hole's own origin, two holes sharing a
  // fairway met in a seam down its middle -- the bands offset where the holes
  // run opposite ways, turned where they run at an angle -- though a double
  // fairway is mown as one. The same bands, measured from the world's origin
  // along the hole's direction folded to one sense: for a lone hole only their
  // phase moves; holes running either way along each other mow as one.
  vec2 wm=vec2(mow.x*tr.z+mow.y*tr.w,-mow.x*tr.w+mow.y*tr.z);if(wm.x<0.)wm=-wm;
  if(kind==2.)plan=dot(wp,wm)/period;
  // BANDS THAT FOLLOW THE SURFACE READ AS CONTOUR LINES. Straight bands over a
  // rolling green say nothing about it; bands that bend with the ground trace
  // its shape the way a contour map does. Greens only -- a fairway is not
  // being read for a putt and its bands are already long enough to wander.
  float bendMul=kind==4.?greenBend:1.;
  float coord=plan+groundPoint.y*bend*bendMul/period;
  // (Measured on plan times period, which runs on smoothly where an
  // approach's half-width bands meet the fairway's: the plan itself jumps
  // there, and its fwidth drew a dashed line along the edge.)
  float aa=max(fwidth(plan*period)/period,.001);
  float stripe=smoothstep(-aa*6.283,aa*6.283,sin(coord*6.283));
  stripe=mix(stripe,.5,smoothstep(.12,.45,aa));
  // DIAMOND-MOWED GREENS (the far-landscape goal; the owner: "I want greens
  // to be diamond mowed"). A green cut twice, in two directions crossing at
  // right angles (each 45 degrees off the old line), so each spot carries both
  // passes' tones: light where both lean away, dark where both lean toward
  // you, a middle tone where they differ -- diamonds. Round 1. PLACED.
  // TWO PASSES FOR ANY SURFACE (26 November 2026): diamonds (style 2) at 45
  // degrees either side of the mow line, a checkerboard (1) along and across
  // it. A green's in the hole's frame; a fairway's and an approach's in the
  // world, from the line folded to one sense as the fairway's bands are, so
  // holes sharing a fairway mow it as one, whichever way each runs.
  vec2 dv=normalize(groundPoint.xz-cameraPosition.xz+1e-4),vh=vec2(dv.x*tr.z-dv.y*tr.w,dv.x*tr.w+dv.y*tr.z);
  if(mowAs>.5){
   bool inHole=kind==4.;
   vec2 base=inHole?mow:wm,q=inHole?p:wp,vq=inHole?vh:dv;
   vec2 m1=mowAs>1.5?normalize(vec2(base.x-base.y,base.y+base.x)):base,m2=mowAs>1.5?normalize(vec2(base.x+base.y,base.y-base.x)):vec2(-base.y,base.x);
   float p1=dot(q,m1)/period,p2=dot(q,m2)/period,hb=groundPoint.y*bend*bendMul/period;
   // (Its fades measured where the period changes smoothly, as the bands'.)
   float a1=max(fwidth(p1*period)/period,.001),a2=max(fwidth(p2*period)/period,.001);
   // Round 2: soft edges -- hard-edged, the diamonds read as tiles; grass
   // laid one way shades into grass laid the other over a hand's width.
   float s1=smoothstep(-.15-a1*6.283,.15+a1*6.283,sin((p1+hb)*6.283)),s2=smoothstep(-.15-a2*6.283,.15+a2*6.283,sin((p2+hb)*6.283));
   // Round 5: held a little further before they fade to the middle tone (from
   // 5 pixels a period, was 8): from the approach they had already gone.
   s1=mix(s1,.5,smoothstep(.2,.55,a1));s2=mix(s2,.5,smoothstep(.2,.55,a2));
   // Round 7: each pass shades with the view, as cut grass does -- laid away
   // from you light, toward you dark -- so a diamond turns from light to dark
   // as you walk round the green. A pass travels along its bands, across its
   // own normal: pass 1 along m2, pass 2 along m1; its strength is how
   // squarely that line runs with the view (in the passes' own frame).
   stripe=clamp(.5+.33*((s1*2.-1.)*dot(m2,vq)+(s2*2.-1.)*dot(m1,vq)),0.,1.);
   // A CHECKERBOARD'S SQUARES DO NOT TURN WITH THE VIEW: one pass along the
   // line and one across it, shaded as the diamonds are, left one of them
   // all but gone from down the hole -- stripes again (the first pictures,
   // 26 November 2026). Light where both passes are, dark where neither, a
   // middle tone between, from wherever you stand.
   if(mowAs<1.5)stripe=clamp(.5+.3*((s1*2.-1.)+(s2*2.-1.)),0.,1.);
  }
  vec3 gs=normalize(groundNormal);if(gs.y<0.)gs=-gs;
  vec2 gl=vec2(gs.x*tr.z-gs.z*tr.w,gs.x*tr.w+gs.z*tr.z);
  float along=dot(gl,mow);
  // Round 9 of the diamonds: on a green, measured along the VIEW rather than
  // the old single mow line -- its passes now shade with the view (round 7),
  // so it is ground falling away from the eye that should widen their
  // contrast, and the green's tilt reads through them from wherever you stand.
  // (Any surface cut in two passes, since 26 November 2026.)
  if(mowAs>.5)along=dot(gl,vh);
  // Contrast widens on ground falling away along the mow line and narrows on
  // ground rising into it, which is what makes a roll show up in the bands.
  //
  // It must never reach zero. The first version was additive and crossed zero
  // at about eleven degrees against the mow line, so a whole class of slope had
  // NO stripe contrast at all -- a second, independent way of making them
  // disappear on exactly the ground they are meant to describe. Scaling instead
  // of adding keeps the bands present and still lets the slope modulate them.
  float spread=clamp(.115*(1.+along*2.),.06,.20);
  // SOFTENING THE BANDS RAISES HOW WELL THE SHAPE READS -- measured, .262 to
  // .309 -- because a strong regular pattern is the first thing the eye locks
  // onto and it competes with the shading underneath. This line was deleted by
  // accident once, when removing a neighbouring block took the span between two
  // anchors with it, and the slider went on reporting a value nothing read.
  if(kind==4.)spread*=greenBandSoft;
  float tone=clamp(.965+(stripe*2.-1.)*spread,.72,1.24);
  // NO CLEAN-UP LAP ON THE GREEN (removed 26 November 2026; the owner: "lets
  // get rid of the cleanup mowing stripe pass on all greens"). A band 0.65 m
  // inside every green's edge took one tone of its own, shaded by the way
  // round; the green's own pattern now runs out to its edge, and the collar's
  // lap below is what marks it. The tee keeps its lap.
  turf*=mix(1.,tone,stripeFade*cueStripes);
 }
 // THE COLLAR'S LAP (round 6 of the diamond greens). A green's collar is cut
 // round it in one lap; it was one flat tone. It
 // shades as that pass does -- grass laid away from you light, toward you
 // dark, turning smoothly round the green -- gentler than the green's own,
 // and gone where the collar is under a pixel or two across.
 // A PAINTED FRINGE IS ONE LAP TOO (26 November 2026; the owner: "I want
 // fringe to act as one stripe. I dont want multiple"). Its way round is its
 // own outline (fringeLap), not the green's: a fringe away from a green had
 // a flat distance to the green past the built field's 6 m and took one
 // constant tone. (Laps 0.9 m a pass, light and dark by turns, were tried
 // the same day and read as rings.)
 float collarD=fringeLap<0.?fringeLap:greenD;
 if(kind==3.&&(fringeLap<0.||greenD<5.9)){
  vec2 cx=dFdx(groundPoint.xz),cy=dFdy(groundPoint.xz);float cdet=cx.x*cy.y-cx.y*cy.x;
  vec2 cg=abs(cdet)>1e-8?vec2(cy.y*dFdx(collarD)-cx.y*dFdy(collarD),cx.x*dFdy(collarD)-cy.x*dFdx(collarD))/cdet:vec2(0.,1.);
  float collarLean=dot(normalize(vec2(-cg.y,cg.x)+1e-5),normalize(groundPoint.xz-cameraPosition.xz+1e-4));
  float collarFar=smoothstep(.25,.6,max(fwidth(collarD),1e-4));
  // More than about 5 m inside a painted fringe the field's distance is flat
  // (it stops at 6 m) and the lap has no way round: it fades out, as a wide
  // fringe's middle is plain.
  float collarIn=fringeLap<0.?smoothstep(-5.8,-4.6,fringeLap):1.;
  turf*=mix(1.,1.+.06*collarLean,(1.-collarFar)*collarIn*stripeFade*cueStripes);
 }
 // THE TEE PAD'S MOWING (the polish goal; the owner: "tee boxes need smaller
 // mow stripes and a cleanup mow line"). A tee is cut with a walk-behind
 // mower, about 0.55 m a pass, in passes along the line of play, then once
 // round its edge. Round 1: bands 0.8 m wide (PLACED: a pass and a half,
 // against a fairway's 6 m), laid in the pad's own frame so they run with the
 // shot whatever the hole's bearing, and a clean-up lap 0.55 m wide inside
 // the mown tee's edge, the other way from the bands it crosses. Round 2: over
 // the pad and its collar together, the lap on the outer, visible edge.
 if(teePadD<0.){
  // Round 3: 0.6 m bands, softer (.075): at 0.8 m and .09 they read broad and
  // loud from the tee.
  float tc=teeF.x/1.2,taa=max(fwidth(tc),.001);
  float tstripe=smoothstep(-taa*6.283,taa*6.283,sin(tc*6.283));
  tstripe=mix(tstripe,.5,smoothstep(.12,.45,taa));
  float tlapW=max(fwidth(teePadD),1e-4);
  // Round 4 of the tee's lap: its inner edge soft over 8 cm at least, as a
  // mower's edge is -- a pixel-sharp line read as paint.
  float tlapE=max(tlapW,.08),tlap=smoothstep(-.55-tlapE,-.55+tlapE,teePadD);
  // THE FAR-LANDSCAPE GOAL (the owner: "The clean up pass on the tee box
  // should not make a checker pattern. It should just be one continuous
  // pass"). The lap took the bands' tone turned over, so it alternated light
  // and dark round the pad wherever a band met it. Round 1: one tone all the
  // way round, a mower's single lap.
  // Round 2: and that one pass shades as a pass does -- grass laid away from
  // you light, toward you dark -- turning smoothly as the mower goes round,
  // never in steps: the lap's direction of travel (along the pad's outline)
  // against the view, in the pad's own frame.
  float re=.05,rr=teeRR;
  vec2 tg=vec2(teeBox(teeF+vec2(re,0.),teeHalf,rr)-teeBox(teeF-vec2(re,0.),teeHalf,rr),teeBox(teeF+vec2(0.,re),teeHalf,rr)-teeBox(teeF-vec2(0.,re),teeHalf,rr));
  // A built tee has no box: its outline's way is the edge distance's slope over
  // the ground (as the green's lap reads it), turned into the hole's frame.
  if(teeBuilt>.5){vec2 bx=dFdx(groundPoint.xz),by=dFdy(groundPoint.xz);float bdet=bx.x*by.y-bx.y*by.x;
   vec2 bg=abs(bdet)>1e-8?vec2(by.y*dFdx(teePadD)-bx.y*dFdy(teePadD),bx.x*dFdy(teePadD)-by.x*dFdx(teePadD))/bdet:vec2(0.,1.);
   tg=vec2(bg.x*tr.z-bg.y*tr.w,bg.x*tr.w+bg.y*tr.z);}
  vec2 vw=normalize(groundPoint.xz-cameraPosition.xz+1e-4),vl=vec2(vw.x*tr.z-vw.y*tr.w,vw.x*tr.w+vw.y*tr.z),vt=vec2(vl.x*teeAxis.y-vl.y*teeAxis.x,vl.x*teeAxis.x+vl.y*teeAxis.y);
  float lapTone=-.5+.35*dot(normalize(vec2(-tg.y,tg.x)+1e-5),vt);
  // Round 5: the bands shade with the view too -- the passes run along the
  // line of play, so from the tee one band light, the next dark, and they
  // swap when you look back at it; side on they all but vanish, as cut grass
  // does (vt.y: the view along the pad's own axis).
  float tband=mix((tstripe*2.-1.)*clamp(vt.y*1.3,-1.,1.),lapTone,tlap);
  // Round 3: the lap at half again the bands' contrast (.11): at .075 it ran
  // continuous but all but vanished from the tee (capture view h1-teekit).
  turf*=mix(1.,1.+tband*mix(.075,.11,tlap),cueStripes);
  // Round 4: A TEE THAT IS USED. Players tee up between the markers and up to
  // two club lengths behind them, so that strip -- across the markers' span,
  // from just behind them to about 3 m back (they stand 1 m behind the tee's
  // point) -- carries divots, filled with the sand-and-seed mix and left
  // paler. Quarter-metre cells, about one in seven, faded at the strip's
  // edges and with distance so they never shimmer. PLACED.
  // (Not on a built tee: its markers' place is not in the shader.)
  float zone=(1.-smoothstep(2.3,2.85,abs(teeF.x)))*smoothstep(-3.4,-2.8,teeF.y)*(1.-smoothstep(-.9,-.5,teeF.y))*(1.-teeBuilt);
  // Round 5: each divot an oval, longer along the line of play the way a
  // divot is cut (about 7 x 11 cm), at its own spot in its cell -- the
  // round-4 squares were the cells themselves, and read as blocks close to.
  vec2 dcell=floor(teeF*4.),df=fract(teeF*4.);
  vec2 dc=vec2(hashGround(dcell+vec2(3.1,9.7)),hashGround(dcell+vec2(5.9,2.3)))*.44+.28;
  float dshape=1.-smoothstep(.75,1.,length((df-dc)/vec2(.28,.44)));
  float divot=step(.82,hashGround(dcell+vec2(7.3,1.1)))*dshape*zone*(1.-smoothstep(.3,.8,fwidth(teeF.x*4.)));
  turf=mix(turf,turf*vec3(1.16,1.02,.7),divot*.6);
 }
#endif
 // UNDULATION, EVERYWHERE, AT EVERY HOUR.
 //
 // A cast shadow only reads when the sun is low. At midday a two metre roll
 // throws nothing, and the ground goes back to looking like a painted plane --
 // which is the whole problem with relying on shadows to show shape.
 //
 // Two cues that do not care where the sun is. Both come off the surface normal,
 // which the vertex shader already hands over, so neither costs a texture read.
 // WATER IS NOT TURF. It has its own shading, a reflection and a normal map of
 // its own, and a raking light laid over the top of that reads as dirt.
 if(kind!=6.){
  vec3 gn=normalize(groundNormal);if(gn.y<0.)gn=-gn;
  // DIRECTIONAL RELIEF, FROM THE SUN'S SIDE. Ground tilted toward the sun's
  // compass bearing lifts and ground tilted away darkens -- a raking light at a
  // fixed low angle, so it still reads at midday when a two metre roll casts no
  // shadow, but from the SAME SIDE the real shadows fall from. It used a fixed
  // bearing, (-.6, -.5), whatever the hour, so for much of the day it lit every
  // slope from a direction the sun was not in: a second light source arguing
  // with the cast shadows, plainest on bare dunes where no mowing pattern hides
  // it. With the sun near overhead the bearing is barely defined, so it eases
  // back to the old fixed one rather than swinging.
  ${SUN_TERMS_ON_CPU?'vec2 bearing=sunBearing;':`vec2 fromSun=sunDir.xz,oldBearing=normalize(vec2(-.6,-.5));
  vec2 bearing=normalize(mix(oldBearing,normalize(fromSun+vec2(1e-5)),smoothstep(.05,.25,length(fromSun))));`}
  float relief=dot(gn.xz,bearing);
  // A green's shading normal, tilted further from vertical than the real one.
  // Shading only: the ball rolls on the true surface. A green is graded to
  // about half a degree, so without this nothing about its shape reaches the
  // picture; tilting the normal rescales the whole range rather than clipping
  // the steep parts, which is why it beats simply raising a gain.
  vec3 gs4=kind==4.?normalize(vec3(gn.x*(1.+greenLift),gn.y,gn.z*(1.+greenLift))):gn;
  if(kind==4.){
   // The tone greens had while "slope darkening" was on: at the owner's 70 it
   // dimmed a typical green by about 8%, fairly evenly, and removing it left
   // greens visibly paler than the fringe around them had been set against. The
   // tone is kept; the blotches that came with it are not.
   turf*=.93;
   // EASED OFF AS THE SUN GOES DOWN. This raking light exists for midday, when
   // the real sun shows a green nothing. With the sun low the real light and the
   // terrain's own shadows already show every roll -- and this, on top of them,
   // with a normal tilted to 3x, lit each face of a green as a bright band and
   // left the shelves either side dark: the owner's "tiered" greens at a sharp
   // sun angle. Full strength above about 33 degrees of sun, a third of it
   // below about 9, and a narrower range than before (0.86-1.12, was 0.78-1.18).
   float rake=${SUN_TERMS_ON_CPU?'greenRake':'mix(.35,1.,smoothstep(.15,.55,sunDir.y))'};
   turf*=mix(1.,clamp(1.+dot(gs4.xz,bearing)*3.*rake,.86,1.12),cueRelief);
  }else{
   // Everything else: the same idea at a lower gain. A green is being read for
   // a putt; a fairway only has to look like ground.
   turf*=mix(1.,clamp(1.+relief*2.6,.88,1.12),cueRelief);
  }
  // GRASS SHEEN: HOW A REAL GREEN SHOWS ITS SHAPE. Mown grass looked at from a
  // low angle is lighter than grass looked down on -- you see the length of the
  // blades rather than the soil between them -- and from a player's eye a
  // green is seen at a low angle: about 10 degrees above the surface from 10 m
  // away. At that angle a tilt of one or two degrees changes how steeply you
  // look at the turf by a large FRACTION, so ground tipped away from you reads
  // lighter and ground tipped toward you darker, at any hour, with the sun
  // anywhere. It is the reason a real green shows its slopes at noon.
  //
  // Only the difference from flat ground is applied, so level turf is exactly
  // the colour it was and nothing brightens toward the horizon; what shows is
  // the SHAPE.
  //
  // STRONG ON FAIRWAYS, GENTLE ON GREENS -- both the owner's calls, from the
  // first build. On tees and fairways (gain 1, up to 28% either way) the owner
  // liked it and asked to keep it. On the green it ran at 4.5x with the
  // exaggerated shading normal and looked like a graphical bug: because it
  // depends on where you stand, whole regions of the green changed tone as the
  // camera moved. The green now takes about a quarter of that and the fringe
  // less, clamped to 10% either way: a hint of which way the green tips, not a
  // light show.
  if(cueSheen>.001&&kind>=1.&&kind<=4.){
   vec3 toEye=normalize(cameraPosition-groundPoint);
   float onTurf=1.-clamp(dot(gs4,toEye),0.,1.),onFlat=1.-clamp(toEye.y,0.,1.);
   float sheen=pow(onTurf,4.)-pow(onFlat,4.);
   bool putting=kind>=3.;
   // The putting surface's cap opens with the green definition above its
   // default (the ground-readability rounds): 10% either way at 50, about 18%
   // at 85, where a player has asked to see the green's shape plainly.
   float span=${SUN_TERMS_ON_CPU?'sheenSpan':'.1+.08*smoothstep(2.3,3.9,greenLift)'};
   turf*=clamp(1.+sheen*(kind==4.?1.2:putting?.5:1.)*cueSheen,putting?1.-span:.72,putting?1.+span:1.3);
  }
  // SLOPE DRIES OUT, AND THAT IS A COLOUR, NOT A BRIGHTNESS.
  //
  // Every other cue on this surface works in value -- the raking light, the
  // baked relief, the stripes, the sun itself -- so they all compete for the
  // same channel and a fairway ends up either washed out or muddy. Hue is free,
  // and it happens to be true: a slope sheds water and burns off first, a hollow
  // holds it and stays lush. Greenkeepers water the tops of slopes for exactly
  // this reason.
  //
  // It also reinforces the relief rather than fighting it. The hollows the baked
  // relief darkens are the ones that stay green; the crowns it lifts are the
  // ones that go dry. Two different channels saying the same thing about the
  // same ground.
  //
  // Measured as the TANGENT of the slope rather than one minus the normal's y,
  // which is nearly flat for the first fifteen degrees and says almost nothing
  // over the range a fairway actually occupies.
  if(kind!=5.){
   float slope=length(gn.xz)/max(gn.y,1e-3);
   // TUNED TO THE SLOPES A GOLF COURSE ACTUALLY HAS, which are far gentler than
   // the first guess assumed. Measured over a generated hole, as the tangent:
   //
   //   fairway  median .057 (3.3 deg)  p90 .151 (8.6)  p99 .167 (9.5)
   //   semi     median .065 (3.7)      p90 .150 (8.5)
   //   rough    median .132 (7.5)      p90 .282 (15.7) p99 .561 (29.3)
   //   green    median .011 (0.6)      -- graded flat, and stays untinted
   //
   // The first version ran from .12 to .55 and so touched 0.0% of fairway and
   // 0.1% of semi-rough: the whole effect was happening in the rough, where it
   // is least useful, and nowhere a player looks.
   //
   // MOWN GROUND AND ROUGH GET THEIR OWN RANGE. Mown ground is graded and rough
   // is not, so one curve either does nothing on a fairway or saturates the
   // rough into a single flat tone. Two curves put both in their own middle.
   //
   // THE MOWN RANGE WIDENED FOR REAL GROUND (25 November 2026): .025 to .18,
   // was .015 to .10. Measured in the game (bench/shots/grade/slope-share.mjs,
   // local): on the owner's Alpine course, built from LIDAR, the fairway's
   // median is .079 and 41% of it sat at full dryness -- one even olive from
   // tee to green, a different grass rather than a slope. PLACED.
   float dry=smoothstep(kind==0.?.07:.025,kind==0.?.30:.18,slope);
   // DRYING TAKES OUT BLUE: (1.22, 1.00, 0.45) since 25 November 2026, was
   // (1.16, 1.00, 0.50), which on green grass reads as turf burning off --
   // the hue only, through dryTurf, which adds no colour. But ONLY AS FAR AS THE TURF IS GREEN. Applied to turf
   // that is already straw -- desert scrub, links fescue, a sandy bank -- the
   // same step pushed it toward orange (desert rough at full dryness went to
   // 215, 153, 52), and the banks and dunes of those courses came out banded in
   // saturated gold, which is what looked wrong there. Grass that is already
   // dry has nowhere left to go. How green a colour is -- its green channel over
   // its red and blue, relative to its brightness -- is how much it has to lose:
   // a fairway all of it, a Pacific Northwest rough about half, links and
   // desert rough none.
   //
   // Rejected on the way: mixing toward a straw colour at the turf's own
   // brightness instead. It fixed the desert and washed a sloping fairway out
   // to a pale grey smear, and turned hillside rough khaki. Irrigated turf on a
   // bank should yellow a little, not bleach.
   float lum=dot(turf,vec3(.3,.59,.11));
   float green=clamp((turf.g-max(turf.r,turf.b))/max(lum,1e-3)*2.5,0.,1.);
   // The hue only (dryTurf, 25 November 2026): no more colour and no darker.
   const vec3 parched=vec3(1.22,1.,.45);
   // Irrigation, in effect. A green is watered to within an inch of its life and
   // a fringe most of the way; a fairway a quarter less than the rough
   // (25 November 2026, was all of it: once the drying could be seen, Alpine's
   // steep approaches went one dull olive close up; PLACED).
   // (None on a tee complex's own mown ground, generator 140: teeOwn.)
   float dryGain=kind==4.?.25:kind==3.?.5:kind==2.?.75:teeOwn>.5&&kind==1.?0.:1.;
   // The mown turf in its own hue, and at a little over half the strength
   // (26 November 2026: the turn toward straw drew an orange band round every
   // raised green on the one-hue turf); the rough as before.
   if(kind>.5&&kind<4.5)turf=inHue(turf,dry*dryGain*cueSlope*.55);
   else turf=dryTurf(turf,parched,dry*dryGain*green*cueSlope);
  }
 }
 // PATCHES (U3 in TODO). A real course is never one colour: the rough runs in
 // drifts of lighter, darker, drier and lusher grass, a fairway shows worn and
 // well-watered patches, a bunker has damp and dry sand. From world position,
 // so the patches stay put as the camera moves, sized and scaled per surface --
 // broad and plain in the rough, small and faint on a green, where anything
 // stronger would compete with the shading a player reads the break from.
 // cuePatches is the Graphics panel's "Turf colour variation", 0..1; the
 // figures below are its full strength.
 if(cuePatches>0.&&kind!=6.){
  bool mownTee=teeGround>.5&&kind==1.;
  float s=kind==4.?5.:kind==3.?8.:(kind==2.||mownTee)?13.:kind==1.?18.:kind==5.?9.:30.;
  float n1=patchNoise(wp/s+vec2(17.3,-4.1)),n2=patchNoise(wp/s*2.7+vec2(-8.2,21.7)),n3=patchNoise(wp/(s*3.1)+vec2(3.3,9.9));
  float tone=(n1*.62+n2*.38)-.5;
  float amp=kind==4.?.045:kind==3.?.08:(kind==2.||mownTee)?.13:kind==1.?.14:kind==5.?.11:.18;
  // Held back where a patch is under ~25 pixels across: smaller than that it
  // stops reading as ground and starts reading as camouflage (the overview,
  // from a kilometre up), and smaller still it shimmers.
  float keep=1.-smoothstep(.04,.14,length(fwidth(wp))/s);
  turf*=1.+tone*2.*amp*cuePatches*keep;
  if(kind<3.5){
   // Drier drifts shed blue and gain a little red, the way the slope tint's
   // parched turf does; lusher ones go a touch deeper green. Greens are left
   // their colour: tone only.
   float dryAmt=kind==0.?.5:kind==1.?.38:kind==2.?.32:kind==3.?.18:0.;
   // (Turned, not coloured, as the slope's drying: dryTurf.) On the mown
   // turf in its own hue (inHue; 26 November 2026), the rough as before.
   if(kind>.5){
    turf=inHue(turf,smoothstep(.55,.85,n3)*dryAmt*cuePatches);
    turf=inHue(turf,-smoothstep(.58,.88,1.-n3)*dryAmt*.8*cuePatches);
   }else{
   turf=dryTurf(turf,vec3(1.1,1.02,.76),smoothstep(.55,.85,n3)*dryAmt*cuePatches);
   turf=mix(turf,turf*vec3(.9,1.04,.94),smoothstep(.58,.88,1.-n3)*dryAmt*.8*cuePatches);
   }
  }
  if(kind==5.)turf=mix(turf,turf*vec3(.86,.84,.8),smoothstep(.55,.85,n3)*.8*cuePatches);
 }
 // WET SAND (the far-landscape goal's waves, round 14). Where the swash runs
 // up a beach it leaves the sand dark and wet: a band from the sea's edge to
 // about 0.45 m above it (the sea stands at 0), darker toward the water, and
 // under it. Sand only -- ground whose red is at least its green -- so grass
 // low by the shore keeps its colour. PLACED.
 if(farSea>.5){
  // Round 17: to 0.15 m and lighter (.7) -- at 0.45 m a flat beach went dark
  // from the water to the dunes (Lakeshore's lake shore, g3-r10 sea-near).
  float wetSand=(1.-smoothstep(.03,.15,groundPoint.y-seaAt))*smoothstep(-.06,0.,turf.r-turf.g);
  turf=mix(turf,turf*vec3(.74,.76,.8),wetSand*.7);
 }
 // SOFT OCCLUSION (U1 in TODO): darker at the foot of every trunk and boulder
 // and under overlapping crowns, baked in occlusion.js. Only inside the course's
 // own ground -- the landscape past the edge shares this material and has no
 // texels. A little less blue taken out than red and green, so it reads as
 // shade under leaves rather than as dirt. cueShade is the Graphics panel's
 // "Shade under trees and rocks", 0..1.
 if(cueShade>0.){
  vec2 ou=(wp/extent+1.)*.5;
  if(ou.x>0.&&ou.x<1.&&ou.y>0.&&ou.y<1.){
   float occ=texture2D(cover,ou).r*cueShade*(kind==4.?.5:1.);
   turf*=1.-occ*vec3(.95,.9,.78);
  }
 }
 // (An Architect course drew each mown band's edge as a small step -- a shadow
 // on the short side, lit tips on the tall side -- until the designer was
 // removed, 2 November 2026.)
 // THE TURF DETAIL ATLAS (the cartoon overhaul; tools/turf-detail.mjs): the
 // hand-made texture of each surface, one channel each -- R grass strokes for
 // rough and the grassy grounds, G a mown nap for fairway, fringe, tee and
 // green, B grain for sand and hardpan, A plates and cracks for rock -- read
 // at a size of its own in world metres and multiplied in around 1, so the
 // palette is untouched. The rough reads it twice at two sizes and turned, so
 // the tile does not show. Replaces a per-pixel hash ("grain") that read as
 // noise. grainFade still holds it back where a texel is too small to see.
 float grainFade=1.-smoothstep(.02,.12,length(fwidth(wp)));
 {
  bool stone=wildTop>.5&&(wildTop<3.5);
  bool gritty=kind==5.||wildTop==4.||wildTop==5.;
  bool mown=kind>1.5&&kind<4.5||(teeGround>.5&&kind==1.);
  float scale=stone?6.5:gritty?1.6:mown?(kind==4.?1.3:1.8):kind==1.?2.2:2.8;
  float amp=stone?.34:gritty?.24:mown?(kind==4.?.1:.16):kind==1.?.2:.3;
  // The cliffs, round 6: the stone channel is a cracked-plate pattern laid
  // from above, and on a face it stretched into paving slabs (Mountain, PNW).
  // Held to 30% where the rock stands steep; the strata and ledges carry it.
  // Round 7: and to 55% on gentle rock too, where its hexagonal plates read
  // as laid tiles (Mountain's slabs).
  if(stone)amp*=mix(.3,.55,smoothstep(.55,.9,normalize(groundNormal).y));
  vec4 d1=texture2D(detail,wp/scale);
  float v=stone?d1.a:gritty?d1.b:mown?d1.g:d1.r;
  if(!stone&&!gritty&&!mown){vec2 q=mat2(.8,-.6,.6,.8)*wp/(scale*2.7);v=mix(v,texture2D(detail,q).r,.4);}
  float far=1.-smoothstep(.05,.5,length(fwidth(wp))/scale);
  turf*=1.+(v-.5)*2.*amp*(.35+.65*far)*(kind==6.?0.:1.);
 }
 // BUNKER SAND (the cartoon overhaul's sand, round 1). Up close a bunker was a
 // flat cream field: the rake lines at 2.5% could not be seen, and the faces
 // read like the floor, so the dish had no depth. The rake lines now at 7%,
 // fading by their own on-screen spacing rather than by the texel so they
 // never shimmer; the steep faces a warmer, darker sand, damp where the sun
 // does not dry them, which is what shows a bunker's shape at noon.
 //
 // Round 2: the lines were one straight sine across every bunker -- corduroy,
 // not raking. A raker works in strokes: the sand is cut into patches about
 // 4 m across (a jittered cell pattern), each raked in arcs about its own
 // centre 6-14 m off, so lines curve and meet at seams. Each furrow is a
 // thin groove under a lit ridge rather than a stripe.
 if(kind==5.){
  vec2 rc=p/4.,cell=floor(rc),bc=cell;float best=9.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=cell+vec2(float(i),float(j));float d=length(c+vec2(hashGround(c),hashGround(c+17.3))-rc);if(d<best){best=d;bc=c;}}
  float ang=hashGround(bc+5.1)*6.2832;vec2 centre=(bc+.5)*4.+vec2(cos(ang),sin(ang))*(6.+hashGround(bc+9.7)*8.);
  float rp=length(p-centre)*5.4,g=fract(rp)-.5,fade=1.-smoothstep(.25,.6,fwidth(rp));
  float rake=(smoothstep(.12,.3,abs(g))-.75+.6*exp(-pow((g+.32)/.08,2.)))*fade;
  float face=1.-smoothstep(.8,.96,normalize(groundNormal).y);
  // Round 3: the arcs read, but faintly at the player's feet -- deeper by a third.
  turf*=(1.+rake*.095)*mix(vec3(1.),vec3(.9,.86,.8),face);
 }
 // THE FOREST ON THE FAR HILLS (the cartoon overhaul; biomes.js farForest).
 // Past the course's own ground the landscape rings were bare hills; the
 // stands (stands.js) end at the property line. Here, painted, not planted: a
 // canopy of crown-sized lumps, each lit from the sun's side and darker in the
 // gaps, in the landscape's own leaf colours, fading in over the first 70 m
 // past the edge where the last real stand trees hide the seam. Patchy by a
 // broad noise (cover), and on Mountain held below a treeline. Far off,
 // where a lump is under a pixel, it settles to its average colour rather
 // than shimmering. PLACED: every number (RESEARCH, *The overhaul's far forest*).
 // THE FAR GROUND IS NOT ONE FLAT TONE (the surroundings rework, 12 November
 // 2026; the owner: the surroundings are "definitively more low poly and low
 // rez"). Past the property line the ground was the rough's one colour to the
 // horizon. Three broad noises -- 610, 173 and 47 metres -- now lighten and
 // darken it by up to a fifth, fading in over the first 160 m so nothing shows
 // at the line. Colour only; before the forest's floor, which is painted over
 // it. PLACED: every number.
 {
  vec2 fq=abs(wp)-farProp;float fo=length(max(fq,0.));
  if(fo>0.){
   float tone=(patchNoise(wp/610.)-.5)*.22+(patchNoise(wp/173.+7.3)-.5)*.14+(patchNoise(wp/47.-3.1)-.5)*.07;
   turf*=1.+tone*smoothstep(0.,160.,fo);
  }
 }
 // SNOW ON THE HIGH GROUND (the surroundings rework, 13 November 2026;
 // biomes.js farFace.snow, Mountain): from that height above the course, a
 // ragged line, lower in the gullies (the ring's baked hollows) and never on
 // a wall. Past the course's own ground only. PLACED.
 if(farSnow<9e4&&(abs(wp.x)>=extent.x||abs(wp.y)>=extent.y)){
  float sy=groundPoint.y-heightBase-farSnow+(patchNoise(wp/230.)-.5)*260.-vFarShade*110.;
  float sn=smoothstep(0.,140.,sy)*smoothstep(.34,.6,normalize(groundNormal).y-.12*vFarShade);
  turf=mix(turf,vec3(.93,.95,.99),sn*.94);
 }
 if(farOn>.5${FAR_FLOOR_SKIP?'&&farPaint>0.':''}){
  // THE POLISH GOAL: from the property line, where the stands stop, fading in
  // over 40 m -- not from the ground's edge 150 m further out and over 70 m,
  // which left a bare band between the last tree and the painted woods. The
  // far woods' crowns (vegetation.js) stand in that band; this is the floor
  // between them.
  vec2 qd=abs(wp)-farProp;float outside=length(max(qd,0.));
  if(outside>0.){
   // (The edge of a wood wanders: surround.js farWarp, the same numbers.)
   vec2 ww=wp+160.*sin(wp.yx/vec2(143.,167.)+vec2(1.3,2.6)),wc=floor(ww/380.);
   float patchN=coverHash(wc);
   vec2 pf=fract(ww/380.);pf=pf*pf*(3.-2.*pf);
   float n00=patchN,n10=coverHash(wc+vec2(1.,0.));
   float n01=coverHash(wc+vec2(0.,1.)),n11=coverHash(wc+vec2(1.,1.));
   float broad=mix(mix(n00,n10,pf.x),mix(n01,n11,pf.x),pf.y);
   vec2 oq=ww/900.+31.7,oi=floor(oq),ofr=fract(oq);ofr=ofr*ofr*(3.-2.*ofr);
   float openN=mix(mix(coverHash(oi),coverHash(oi+vec2(1.,0.)),ofr.x),mix(coverHash(oi+vec2(0.,1.)),coverHash(oi+vec2(1.,1.)),ofr.x),ofr.y);
   float woods=smoothstep(farOpen-.06,farOpen+.06,openN)*smoothstep(1.-farCover-.12,1.-farCover+.12,broad);
   // (15 November 2026: near the line the course's own woods carry on, giving
   // way to the country's pattern -- edge-woods.js. Until then they stopped
   // dead at the line, the owner: "We dont blend the trees out".)
   if(outside<${(EDGE_WOODS.band * 1.6).toFixed(1)})woods=mix(edgeShare(wp),woods,edgeFade(wp,outside));
   float mask=smoothstep(0.,40.,outside)*woods*(1.-smoothstep(farLine-60.,farLine+40.,groundPoint.y-heightBase));
   // No forest on a cliff: the pattern is laid from above and stretches into
   // scales on steep ground, and real woods stop at the rock anyway.
   // Round 6 of the far landscape: on the far ring the facets are hundreds of
   // metres wide and steeper than the land they stand for, so whole faces went
   // bare at 42 degrees -- Mountain's pale vertical streaks. Past the
   // course's ground the woods hold on to 55 degrees.
   float far=step(extent.x,abs(wp.x))+step(extent.y,abs(wp.y));
   // (13 November 2026: to 52 degrees, where surround.js stops planting; to 69
   // the floor lay dark over rock no tree stood on -- Mountain.)
   mask*=far>0.?smoothstep(.54,.66,normalize(groundNormal).y):smoothstep(.5,.74,normalize(groundNormal).y);
   // Nor under the sea (the far-landscape goal; the owner: "Lakeshore Dunes
   // and Links have trees underwater?"): the canopy was painted on the sea
   // bed too, and the clear shelf showed its crowns through the water. It
   // stops at the beach, a metre above the water.
   mask*=1.-farSea*(1.-smoothstep(.3,1.2,groundPoint.y-seaAt));
   // And as strong as the landscape paints it (paint; round 5: none on
   // Desert, faint on Links -- scrub, not a canopy).
   mask*=farPaint;${FAR_FLOOR_SKIP?'float mFoot=length(fwidth(wp));if(mask>0.){':''}
   // NO CROWNS PAINTED ON THE GROUND (the surroundings rework, 12 November
   // 2026; the owner: "the 'tree' texture on some of the hills and mountains"
   // looks out of place). Until then a canopy of crown-sized lumps was drawn
   // here, each lit from the sun's side. The trees are real now (surround.js:
   // the course's models near, pictures of them beyond), and this is the
   // ground under them: the forest's floor, the leaf colours' average at about
   // half the light, mottled at the scale of a few crowns so it is not one
   // flat tone -- a gap between trees reads as shade. Past the trees' reach
   // (farReach, the tier's), where a crown is a pixel or two, it rises to the
   // canopy's own colour in groves and clusters, as it always did far off.
   // GROVES: trees of a kind stand together, so colour drifts in patches about
   // 70 m across -- which, unlike the single crowns, still reads from far off.
   vec2 gq=wp/70.,gc=floor(gq),gf=fract(gq);gf=gf*gf*(3.-2.*gf);
   float g00=fract(sin(dot(gc,vec2(41.3,289.1)))*43758.5453),g10=fract(sin(dot(gc+vec2(1.,0.),vec2(41.3,289.1)))*43758.5453);
   float g01=fract(sin(dot(gc+vec2(0.,1.),vec2(41.3,289.1)))*43758.5453),g11=fract(sin(dot(gc+vec2(1.,1.),vec2(41.3,289.1)))*43758.5453);
   float grove=mix(mix(g00,g10,gf.x),mix(g01,g11,gf.x),gf.y);
   vec3 groveLeaf=grove<.3?mix(farC0,farC1,smoothstep(.2,.3,grove)):grove<.6?mix(farC1,farC2,smoothstep(.5,.6,grove)):mix(farC2,farC3,smoothstep(.7,.85,grove));
   // Round 6: past the single crowns the forest was its groves alone -- 70 m
   // blobs of one colour, camouflage from above (Autumn's overview). A middle
   // scale between them: clusters of crowns about 26 m across, the nearest
   // of a jittered grid so their edges are organic, each one of the leaf
   // colours -- the mosaic a far wooded hillside shows -- fading to their
   // average where a cluster is under a pixel; and the groves blended half
   // toward the forest's average colour.
   vec2 m2=wp/26.,mi=floor(m2);float mBest=9.,mPick=0.;
   ${FAR_FLOOR_SKIP?'float mSharp=1.-smoothstep(.15,.6,mFoot/26.);if(mSharp>0.)':''}for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 c=mi+vec2(float(a),float(b));vec2 h=fract(sin(vec2(dot(c,vec2(91.7,47.3)),dot(c,vec2(53.1,17.9))))*43758.5453);vec2 v=c+.15+.7*h-m2;float dd=dot(v,v);if(dd<mBest){mBest=dd;mPick=h.y;}}
   vec3 avgLeaf=(farC0+farC1+farC2+farC3)*.25,mosaic=mPick<.3?farC0:mPick<.55?farC1:mPick<.8?farC2:farC3;
${FAR_FLOOR_SKIP?'':`   float mSharp=1.-smoothstep(.15,.6,length(fwidth(wp))/26.);
`}   vec3 farLeaf=mix(mix(avgLeaf,groveLeaf,.5),mix(mosaic,groveLeaf,.35),mSharp*.75)*(.84+.24*patchNoise(wp/19.));
   // (13 November 2026: a part of it the ground's own colour, more on a rock
   // face: a floor of pure leaf-shade lay on Mountain's grey slopes as dark
   // green cloth where the trees were thin.)
   vec3 floorTone=mix(avgLeaf*.52,turf*.82,.22+.48*paintShare.y)*(.86+.28*patchNoise(wp/23.));
   float beyond=smoothstep(.12,1.,clamp((outside-100.)/max(farReach-100.,1.),0.,1.));
   vec3 canopy=mix(floorTone,farLeaf*.72,beyond);
   turf=mix(turf,canopy,mask);${FAR_FLOOR_SKIP?'}':''}
  }
 }
 // The ring's baked hollows and ribs (landscape-edge.js; nothing inside the course's ground).
 diffuseColor.rgb=turf*(1.+clamp(vFarShade,-1.,1.)*.2);
${GREENS_LIT_CODE?' '+GREENS_LIT_WEIGHT:''}#ifdef GROUND_BAKE
 // PAINTING THE PHONE'S GROUND (ground-bake.js): the turf, before light, into
 // a picture -- stored as sqrt(c / 2), read back as 2 s^2 -- and nothing after.
 gl_FragColor=vec4(sqrt(clamp(diffuseColor.rgb*.5,0.,1.)),${GREENS_LIT_CODE?'1.-puttShare':'1.'});
 return;
#endif
 `);
 // B3 (GREENS_LIT_CODE): the ground's own copy of the lights chunk, the
 // directional shadow's strength scaled on the putting surface
 // (greens-lit.js thinGroundShadow). Taken from three's ShaderChunk NOW, the
 // text the #include would resolve to a moment later: CSM's on High and
 // Ultra (swapped in when the cascades were made, before any course material
 // compiles), with light-skip.js's dark-point-light test in it. A function,
 // so no `$` in the chunk is read as a replacement pattern.
 // B4 (far-shadows.js, cascades only): the sun line made one per cascade
 // FIRST (its marker is CSM's exact line), then B3's scaling, which still
 // finds its token in every copy; and the ease and the one tap declared after
 // three's shadow chunk, whose getShadow stays exactly three's.
 if(GREENS_LIT_CODE||farShadows){let lights=T.ShaderChunk.lights_fragment_begin;if(farShadows)lights=farLightsText(lights);if(GREENS_LIT_CODE)lights=thinGroundShadow(lights);shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',()=>lights);}
 if(farShadows){const pars=farShadowPars();shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',()=>'#include <shadowmap_pars_fragment>'+pars);}
 // v89: B3's text in every ground program (GREENS_LIT_CODE on, 4 December
 // 2026); v88 was the far floor skipped where unpainted (FAR_FLOOR_SKIP, P1).
 // B4's suffix only in a program with cascades and a B4 switch on.
 };m.customProgramCacheKey=()=> 'continuous-cartoon-ground-v89'+(farShadowsIn(m.defines)?farShadowKey():'');return m;
}
