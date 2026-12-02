import {darkenBy} from './species.js';
import {cameraInsideTree,treeBlocksView,viewBlocker,keepsCleared,VIEW_CLEAR_REACH,VIEW_CONE,viewClearing,viewHalfTan} from './camera-tours.js';
import {SEE_LEVEL} from './instance-cull.js';
import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {FAR_SHAPES} from './far-woods.js';
import {surroundTrees} from './surround.js';
import {addFarTrees} from './far-trees.js';
import {random} from './course.js';
import {FAMILY_OF,familyModels,modelRadius,modelExtents,instanceModels,modelParts,bareParts} from './mesh-assets.js';
import {onShoreBank} from './streams.js';
import {EVERGREEN,GROUND_PLANTS,SPREAD_SIZED} from './species.js';
import {plantPose} from './tree-seat.js';
import {allows} from './grounds.js';
import {wildAt,wildGate} from './landforms.js';
import {launchCorridors,blocksLaunch,BEACH_RISE,teePad,TEE_APRON,TEE_APRON_SCALE,TEE_ROUND} from './course.js';
import {windMaterial,toonRamp,rimLit,turfGrade} from './textures.js';
import {biomeOf} from './biomes.js';
import {regionOf} from './regions.js';
import {SEASON_TINTS} from './season-tints.js';
import {bareInWinter,bloomIn,UNDER_SNOW,dullInWinter,curedInWinter,SNOW_GRASS_HEIGHT,RICH,roughGreen} from './seasons.js';
import {PALMS} from './built-world.js';
import {KINDS,COLONY,CLUMP_VALUE,colonyHeight,tipRatio,carpetOf,floorOf,floorTier,ringTiles,tileCandidates,tileRandom,carpetCell,carpetBlades,bladeHeight,patchScale,roughPaint,thinGlsl,heathShare,focusTarget,focusStep,CLEAR,CLEAR_GLSL,decorFade,decorRange,wildSoft,blendedPatch,tipGroups,paintMoved,patchShader,colonyKind,colonyFoot,kindTriangles,familyColour,PACK,packColony,COLONY_COLOUR_GLSL,STRAW,strawShare,strawKeep,nativePlan,nativeHash,farKind,FAR_NATIVE,bladeRampOf,colonyKindFor,RAMP_VERTEX_DECL,rampVertex,RAMP_FRAGMENT_DECL,RAMP_FRAGMENT,headShowGlsl,driftAt,NATIVE_LOOK,standSeen,nativeUnder,underRatio,THIN,shareGrows,nativeFarShare,bladeSpread,patchColour,groundTone,easeRange,easeValues,EASE_GLSL,EASE_GLSL_DECL,THIN_HASH_GLSL,THIN_SORT,CARPET_ONE_TAP,oneTapShadow,thinHash,thinHashAt,tileNear,tileShown} from './floor.js';
import {localReliefField,groundTints} from './ground.js';
import {CARPET_HAZE_AT_VERTEX} from './world-point.js';
import {GROUND_TINT} from './grounds.js';
// The regions with wildflowers in the rough. By region: the list was of
// landscape keys until 2 November 2026, and the keys' rename (Midwest to
// Heartland, Mountain to Rockies, Desert to Sonoran) left only the Links with
// any (found 3 November, phase 6). Texas joins with its bluebonnets.
const FLOWER_REGIONS=new Set(['midwest','mountain','links','desert','texas']);
// A number from a place, the same every time and with no draw from a stream,
// so a season's flowers never move the grass round them.
const spotHash=(x,z)=>Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1;
// A carpet colony patch's value, varied as the carpet's patches are: from its
// place as the instance buffer stores it (32-bit), so a repaint from the
// buffer finds the same number the build did.
const colonyValue=(x,z)=>1+(spotHash(Math.fround(x)*1.7,Math.fround(z)*.9)*2-1)*CLUMP_VALUE;
// Of the rough's blades, the share with a flower at a full spring bloom
// (seasons.js bloomIn), against .16 the year round in FLOWER_REGIONS; and of
// the long grass's colonies, the share whose heads are the bloom's. PLACED.
const BLOOM_FLOWERS=.24,BLOOM_HEADS=.7;
// A house drive keeps the rough's grass off it (homes.js; the cartoon overhaul's paths, round 5).
import {onDrive} from './homes.js';

// EVERYTHING THE VIEW CLEARS BESIDES TREES (UI/UX pass V2): a batch is one
// instanced mesh with, for each instance, the object it belongs to as
// `viewBlocker` reads it -- the same object for every part of one house, so
// a house goes whole. clearCameraTrees tests each object once. Exported for
// homes.js.
// A tree's own tint. HSL here is in linear colour, where the dark greens sit at a
// lightness of about 0.05, so a flat -0.05 took them to black (the Redwood Coast's
// lone black trees, 5 November 2026): how far down one goes is held to a share of
// its own lightness. The draws from rng are the same, in the same order.
const varyColour=(c,h,s,l)=>c.offsetHSL(h,s,darkenBy(c.getHSL({}).l,l));

export function addViewBlockers(view,mesh,matrices,owners){
 if(!mesh||!owners?.length)return;
 const hidden=new Uint8Array(matrices.length);mesh.userData.cullHidden=hidden;
 (view.viewBlockers||=[]).push({mesh,matrices,owners,hidden});
}
const UP=new T.Vector3(0,1,0);
function barkTexture(kind){const c=document.createElement('canvas');c.width=128;c.height=256;const ctx=c.getContext('2d'),rng=random('bark-'+kind);ctx.fillStyle='#b7b3a5';ctx.fillRect(0,0,128,256);for(let i=0;i<220;i++){const v=80+rng()*95;ctx.fillStyle=`rgb(${v},${v},${v})`;const x=rng()*128,y=rng()*256;ctx.fillRect(x,y,kind==='palm'||kind==='hala'?16+rng()*60:1+rng()*3,kind==='palm'||kind==='hala'?1+rng()*2:5+rng()*40);}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,5);return t;}
function texture(kind){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),rng=random('foliage-'+kind);ctx.clearRect(0,0,256,256);
 if(kind==='pine'){
  // Layered sprays of short needles form a branch, with gaps between twigs.
  ctx.strokeStyle='#6c7066';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(128,248);ctx.lineTo(128,16);ctx.stroke();
  for(let i=0;i<34;i++){const y=24+i*6.1,span=(y/240)*102*(.78+rng()*.22);for(const side of [-1,1]){
   const ex=128+side*span,ey=y-22;ctx.strokeStyle='#858c7b';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(128,y+12);ctx.lineTo(ex,ey);ctx.stroke();
   for(let j=0;j<24;j++){const f=j/24,x=128+(ex-128)*f,yy=y+12+(ey-y-12)*f;for(const dir of [-1,1]){const v=145+rng()*70;ctx.strokeStyle=`rgb(${v},${v},${v})`;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+side*(5+rng()*9),yy+dir*(4+rng()*8));ctx.stroke();}}
  }}
 }else{
  for(let i=0;i<200;i++){const a=rng()*Math.PI*2,r=Math.sqrt(rng())*108,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;ctx.save();ctx.translate(x,y);ctx.rotate(rng()*6.28);const v=140+Math.floor(rng()*115);ctx.fillStyle=`rgb(${v},${v},${v})`;ctx.beginPath();ctx.ellipse(0,0,5+rng()*9,3+rng()*5,0,0,7);ctx.fill();ctx.restore();}
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
// Imported CC0 geometry stands in wherever the packs cover a species. Shape now
// comes from a real model, but everything that makes a stand look like a place
// rather than a stamp -- which model, its height and girth, its lean, its tint --
// is still drawn per tree, the same way the procedural shapes do it.
// Ground cover sized by its SPREAD rather than its height: species.js
// SPREAD_SIZED, shared with the seating (tree-seat.js).

// NO LEVEL OF DETAIL, BECAUSE IT WAS MEASURED UNNECESSARY.
//
// This drew each species twice and swapped by camera distance, on the
// reasoning that 25 million vertices could not be affordable against the 3.7
// million the course used to cost. That reasoning was arithmetic, not a
// benchmark.
//
// The first benchmark was not one either. It timed the render call and read
// 8.6 ms with the swap on, 9.1 ms with every tree at full detail -- which
// looked like a real if small cost, and was in fact the 120 Hz vsync interval
// (8.33 ms) in both cases. The renderer was waiting for the display, not for
// the geometry, so the measurement could only ever return the refresh rate.
// THAT IS THE SIXTH METRIC IN THIS PROJECT TO ANSWER A DIFFERENT QUESTION
// THAN THE ONE ASKED; before trusting a number here, check that it can move.
//
// Measured properly -- frame pacing over 240 frames against the scene's own
// vertex count -- a grown redwood course draws 33.6 M vertices and 98 M
// triangles per frame and still holds the 120 Hz cap. Instanced vertices are
// close to free on this path. The swap bought nothing measurable and cost the
// one thing that showed: at any moment nearly every visible tree was the
// thinned twin, so the forest looked dead, and the boundary popped.
//
// The generator still bakes `_Far` twins (tools/grow.mjs, LOD.far) and they
// are simply not ingested. If this ever needs to come back for weaker
// hardware, the models are one PICK entry away -- but measure on that
// hardware, with a metric that is allowed to say "free".
// ROUGH GRASS (the owner, after U8: "not a huge fan of the 5 2D tufts in a
// circle"). A clump of blades from one root, each tapering from a base to a
// point in two segments and curving outward as it rises, at uneven angles and
// heights so no two neighbours in the clump match and nothing reads as a ring.
// The shape is seeded per course, then rotated and sized per instance.
// Three triangles a blade; seven blades is 21 a clump against the old 5.
function grassClump(blades,seed){
 const rng=random(seed),pos=[],shade=[];
 for(let i=0;i<blades;i++){
  const a=i*2.399+(rng()-.5)*1.3,ca=Math.cos(a),sa=Math.sin(a),r0=rng()*.05,bx=ca*r0,bz=sa*r0;
  const h=.55+rng()*.45,lean=.06+rng()*.2,w=.03+rng()*.02,px=-sa,pz=ca;
  // A point up the blade at t (0 root, 1 tip): rises, and curves outward with t squared.
  const at=t=>[bx+ca*lean*h*t*t,h*t,bz+sa*lean*h*t*t];
  const b=at(0),m=at(.55),t=at(1),mw=w*.65;
  const L=[b[0]-px*w,b[1],b[2]-pz*w],R=[b[0]+px*w,b[1],b[2]+pz*w],ML=[m[0]-px*mw,m[1],m[2]-pz*mw],MR=[m[0]+px*mw,m[1],m[2]+pz*mw];
  pos.push(...L,...R,...MR,...L,...MR,...ML,...ML,...MR,...t);
  shade.push(.62,.62,.86,.62,.86,.86,.86,.86,1.12);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 groundShaded(g,shade);
 return g;
}
// Lit like the ground it grows from: every normal straight up, so a blade takes
// the same light and shade as the turf under it rather than going dark
// whenever it faces away from the sun -- a thin toon-shaded triangle facing
// the wrong way is what made the old tufts read as scratches. And darker at the
// root than the tip, through vertex colour (times the instance's own colour),
// which is most of what makes a clump read as grass.
function groundShaded(geometry,shade){
 const n=geometry.attributes.position.count,normals=new Float32Array(n*3),colors=new Float32Array(n*3);
 for(let i=0;i<n;i++){normals[i*3+1]=1;const s=shade[i]??1;colors[i*3]=colors[i*3+1]=colors[i*3+2]=s;}
 geometry.setAttribute('normal',new T.BufferAttribute(normals,3));geometry.setAttribute('color',new T.BufferAttribute(colors,3));
}
// DoubleSide flips the normal of a back face, which would turn half of every
// clump's blades to face the ground. These keep the normal they were given.
// SNOW ON THE TOPS (the seasons, winter where the region's winter is snow:
// view.snowTops, renderer.js): every face turned up -- a crown's top, a
// limb's upper side -- fades toward snow white, by how far it faces the sky
// (world normal y from .45 to .8, 85% at most; PLACED). Looks only. `flat`
// is where a wall's rounded stones and thin rails take it: from .15 to .5
// (PLACED; seen 4 November 2026: at the trees' numbers a fieldstone wall in
// the snow stayed bare, its stones too round to hold any).
export function snowTopped(material,flat=false){
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey,range=flat?'.15,.5':'.45,.8';
 material.customProgramCacheKey=()=>key.call(material)+(flat?'-snowtop-flat':'-snowtop');
 material.onBeforeCompile=shader=>{compile(shader);shader.fragmentShader=shader.fragmentShader.replace('#include <lights_toon_fragment>','{vec3 snowN=normalize((vec4(normal,0.)*viewMatrix).xyz);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.95,.97),smoothstep('+range+',snowN.y)*.85);}\n#include <lights_toon_fragment>');};
 return material;
}
function groundLit(material){
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey;
 material.customProgramCacheKey=()=>key.call(material)+'-groundlit';
 material.onBeforeCompile=shader=>{compile(shader);shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');};
 return material;
}
// Stiffer in a wind than a broadleaf: needled boughs on a heavy leader.
const CONIFERS=new Set(['redwood','youngredwood','dougfir','hemlock','redcedar','pine','spruce','cedar']);
// Rigid: a cactus is a column of water in a skin, and an agave's leaves are
// stiff blades. Neither moves in any wind a round of golf is played in.
const STILL=new Set(['dtsaguaro','cactus','agave','cholla']);
// The trees built as they grow (tools/blender/grown.py): their foliage is thin too.
const THIN_LEAVES=new Set(['palm','halatree','brackenfern','ocotillo','redwood','youngredwood','dougfir','hemlock','tanoak','baylaurel','madrone','bigleafmaple']);
// Kept green through leaf fall; and the hue a broadleaf turns (HSL hue; the
// rest turn orange, .055).
const FALL_HUE={maple:0,aspen:.11,paperbirch:.12,americanbeech:.09};
// THE SEASONS (the US landscapes goal, step 9; seasons.js). The round's
// season is the view's (renderer.js sets it). Leaves turn in autumn
// everywhere and only then: New England wore its autumn as its summer too,
// until the owner asked for a real one (4 November 2026). Kept in leaf through winter
// beside the evergreens: the cacti and the desert's green-barked trees, and
// the Pacific's evergreen broadleaves.
const WINTER_LEAFY=new Set([...EVERGREEN,...STILL,'madrone','tanoak','baylaurel','ocotillo','ironwood','palo']);
// An aspen's "eyes" and a birch's bands are the accent role but on the trunk,
// so they stay on a bare tree (a flower or a berry does not).
const TRUNK_ACCENT=new Set(['aspen','paperbirch']);
const seasonOfView=view=>view.season||'summer';
const autumnLeaves=view=>seasonOfView(view)==='autumn';
const bare=(view,kind)=>seasonOfView(view)==='winter'&&bareInWinter(kind,{evergreen:WINTER_LEAFY,palms:PALMS,ground:GROUND_PLANTS});
function addModelSpecies(view,kind,trees){
 const {world,group}=view,rng=random(world.seed+':models:'+kind);
 const models=familyModels(FAMILY_OF[kind]);
 if(!models.length)return false;
 // Under the snow in a snowy winter (seasons.js UNDER_SNOW).
 if(view.snowTops&&UNDER_SNOW.has(kind))return true;
 const shades={norpine:'#4a6e38',nobirch:'#6e9a44',bdash:'#557e38',bdjuniper:'#5a7068',prcotton:'#6a9440',prhack:'#5e8a3e',prcedar:'#3e5a36',mtponderosa:'#4f6e3a',mtlodge:'#4e6b3a',mtspruce:'#3f5e52',mtaspen:'#7aa04a',slshore:'#5e8458',cccypress:'#2f4a36',ccmpine:'#3a5a3c',cctorrey:'#4a6248',ccliveoak:'#5e8250',cceuc:'#5a7462',nwfir:'#2f5040',nwcedar:'#46603c',nwhemlock:'#34503e',nwmaple:'#4f7238',nwalder:'#4a6a3a',drafghan:'#3f6438',draleppo:'#4c7044',drwillow:'#6a8a48',drolive:'#7a8a6a',drdate:'#5c7a50',drfan:'#4f7a44',dtsaguaro:'#6e8c60',dtpaloverde:'#7f9a50',dtmesquite:'#5a7440',hicookpine:'#3c6440',hiironwood:'#54704a',himonkeypod:'#4a7a3c',flcoconut:'#4c7a3e',flroyal:'#4f7d42',lowliveoak:'#3f5c34',lowcypress:'#5c7a44',lowsabal:'#4f7042',southloblolly:'#3f6a38',southlongleaf:'#4f7a3e',southwhitepine:'#41694a',southdogwood:'#5f8a48',whiteoak:'#487039',pinoak:'#466f3a',parkmaple:'#527a3c',parkpoplar:'#5c8240',parkelm:'#557a3a',norwayspruce:'#30573c',afghanpine:'#3f6438',africansumac:'#6e9050',pampasgrass:'#6a8a50',rmjuniper:'#56706a',greenash:'#4f7a3a',chokecherry:'#4a7038',leadplant:'#8f9c80',redpine:'#557a3a',jackpine:'#647a3e',tamarack:'#6e9a4a',blackspruce:'#3c583a',sitkaspruce:'#587656',shorepine:'#4a6a36',fireweed:'#557a3c',devilsclub:'#4f7e36',cottongrass:'#6e8a4a',monkeypod:'#5a843c',casuarina:'#5a7650',cookpine:'#3d663e',ohia:'#56764a',plumeria:'#5a853a',tiplant:'#8a2e4a',heliconia:'#4f8a3e',rosebay:'#3e6234',mountainlaurelshrub:'#3e6234',flameazalea:'#557e38',chestnutoak:'#4f7436',shortleafpine:'#5c7638',sassafras:'#5a8a3c',copperbeech:'#5a3036',pitchpine:'#647e40',scruboak:'#4f7036',bayberry:'#5a7a3e',beachrose:'#4e7a36',hydrangea:'#4a7a3a',westernjuniper:'#64805a',utahjuniper:'#6c8256',pinyonpine:'#58763f',rabbitbrush:'#8a9a6a',blackbrush:'#6a6e62',cliffrose:'#7a8a5a',russianolive:'#9fb09a',balsamroot:'#a8b498',globemallow:'#9aa88a',cheatgrass:'#c8b07a',soapweedyucca:'#7a8a5a',easternredcedar:'#436a36',buffalograss:'#8a9a6a',wildsunflower:'#5a7a3a',montereycypress:'#3a5a32',montereypine:'#3a5e34',coastliveoak:'#40613a',eucalyptus:'#7a9480',sycamore:'#5f8a3e',torreypine:'#66864f',iceplant:'#6a9a4a',coastalsage:'#a09a80',chaparral:'#5a6e4a',valleyoak:'#5c7e3c',blueoak:'#8a9e86',buckeye:'#a8925a',grapevine:'#5a7e34',californiapoppy:'#8a9a7a',olivetree:'#84967a',jacaranda:'#8a7ac8',peppertree:'#749448',ponderosa:'#5b7e38',sugarpine:'#4f744d',incensecedar:'#4d7a3a',redfir:'#557564',noblefir:'#4d7a72',westernlarch:'#6a9a48',manzanita:'#6f826a',gambeloak:'#4f7a34',mountainmahogany:'#4a5e3e',bitterbrush:'#7a8a5a',mulesear:'#8a9662',beargrass:'#6a8a4e',ashejuniper:'#4b6a40',postoak:'#4c6e34',pecan:'#4f7a36',cedarelm:'#4f7436',osageorange:'#4f7a36',mountainlaurel:'#3f6a34',redbud:'#557e38',bluebonnet:'#5a7a40',joshuatree:'#77884a',mojaveyucca:'#6a8040',fanpalm:'#5a843a',datepalm:'#738f62',aleppopine:'#6f8f4c',oleander:'#4f7436',tamarisk:'#8fa070',smoketree:'#a8acaa',soaptreeyucca:'#8a9a5a',sotol:'#8a9a7a',lechuguilla:'#8a9a5a',desertwillow:'#7a9a52',emoryoak:'#4f6a38',alligatorjuniper:'#678572',beavertail:'#8a8aa0',longleafpine:'#6a8a42',loblollypine:'#5a7e38',slashpine:'#5f823a',cabbagepalm:'#527a3a',sawpalmetto:'#66864a',longleafgrass:'#647e40',wiregrass:'#7a8a52',liveoak:'#3e6034',liveoakmoss:'#3e6034',turkeyoak:'#5c7e3a',blackjackoak:'#466a32',baldcypress:'#5e8a42',cypressknees:'#5e8a42',watertupelo:'#4f7a36',floweringdogwood:'#557e3a',azalea:'#4f7436',magnolia:'#355a30',tulippoplar:'#4f7e36',crapemyrtle:'#4f7a38',kudzu:'#4f8a36',sweetgum:'#4f7e36',yaupon:'#4c7036',spartina:'#5a8a3e',sawgrass:'#6e7e4c',muhlygrass:'#6a8a4a',waxmyrtle:'#56763c',citrustree:'#3a6430',royalpalm:'#5a873c',travelerspalm:'#58873c',seagrape:'#58873c',mangrove:'#3d6632',gumbolimbo:'#4f7a36',banyan:'#47763a',bougainvillea:'#4f7a36',hibiscus:'#3f6a34',ironwood:'#7d9070',americanelm:'#4f7a36',shagbark:'#4f7a36',buroak:'#4f7436',prairieforbs:'#6a8a42',paperbirch:'#5f8a3e',whitepine:'#58825a',balsamfir:'#3e6438',americanbeech:'#557e38',jojoba:'#768668',sandcherry:'#5a7a3e',lodgepole:'#4e7234',bluespruce:'#6f8f96',willowthicket:'#6a8a52',columbine:'#7a9a5a',lupine:'#7a9a5a',madrone:'#3a6a36',garryoak:'#4f7436',bigleafmaple:'#4f7e36',pacificdogwood:'#557e3a',baylaurel:'#4f7036',vinemaple:'#5a8a3c',oregongrape:'#3f6234',scotchbroom:'#4f7436',pacificrhododendron:'#3f6234',douglasiris:'#5a7a42',cedar:'#35694a',pine:'#4a7041',spruce:'#2c5349',aspen:'#91ac58',maple:'#658d36',alder:'#64833d',oak:'#487039',palm:'#5f8f4a',cactus:'#6f8f5e',shrub:'#5d7a43',gorse:'#7f8d3f',heather:'#8a7596',naupaka:'#428546',fern:'#4a7b4a',bramble:'#4f4636',cottonwood:'#5f8f38',blackoak:'#3e6a2f',sugarmaple:'#557f33',dunegrass:'#6f9a45',juniper:'#3d6550',commonjuniper:'#3f6a55',palo:'#9aa64e',mesquite:'#6c804b',cholla:'#6f8f5e',ocotillo:'#6f7a45',agave:'#7caa9b',creosote:'#6e8c3a',brittlebush:'#8a9c72',sagebrush:'#86987a',bracken:'#5d8a3a',huckleberry:'#6a9058',hala:'#678f3d',redwood:'#2f4f32',youngredwood:'#35583a',fir:'#355a3a',hemlock:'#4a6b3e',redcedar:'#3f6a40',tanoak:'#4f6b38',seedling:'#4a7041',swordfern:'#3f6e33',salal:'#3e5f30',sorrel:'#5f8a3e'};
 // Bark is one brown unless a species says otherwise.
 const barks={norpine:'#b0603a',nobirch:'#ece8e0',bdash:'#8a8478',bdjuniper:'#7a5040',prcotton:'#8a8070',prhack:'#8a8478',prcedar:'#7a4a34',mtponderosa:'#b0683c',mtlodge:'#8a6c4e',mtspruce:'#6e5a4e',mtaspen:'#e8e4d8',slshore:'#4e463e',cccypress:'#6a6058',ccmpine:'#4e443c',cctorrey:'#5e544a',ccliveoak:'#4a4642',cceuc:'#b0a690',nwfir:'#5e5048',nwcedar:'#6e5040',nwhemlock:'#5e4c42',nwmaple:'#6a645a',nwalder:'#8a8a80',drafghan:'#6a5c50',draleppo:'#7a6a5c',drwillow:'#6a6054',drolive:'#7a7268',drdate:'#8a7860',drfan:'#84786a',dtsaguaro:'#6e8c60',dtpaloverde:'#8aa060',dtmesquite:'#5e5046',hicookpine:'#7a6a5c',hiironwood:'#75695e',himonkeypod:'#6e6256',flcoconut:'#8a7c68',flroyal:'#9a948a',lowliveoak:'#7d7468',lowcypress:'#84766a',lowsabal:'#837a6c',southloblolly:'#8a7566',southlongleaf:'#88725f',southwhitepine:'#6f665e',southdogwood:'#6f655c',whiteoak:'#84807a',pinoak:'#7d756c',parkmaple:'#7e766d',parkpoplar:'#7f7b72',parkelm:'#756d64',norwayspruce:'#6f5a4e',afghanpine:'#6a5c50',africansumac:'#4a3c34',pampasgrass:'#8a8a60',rmjuniper:'#7a5040',greenash:'#8a8478',chokecherry:'#6a5650',leadplant:'#7a7a62',redpine:'#b0603a',jackpine:'#4e4640',tamarack:'#7a5a4e',blackspruce:'#5a5248',sitkaspruce:'#7a7468',shorepine:'#3e3a34',fireweed:'#557a3c',devilsclub:'#8a7a4a',cottongrass:'#6e8a4a',monkeypod:'#4a4038',casuarina:'#6a5a4e',cookpine:'#7a6e66',ohia:'#7a7670',plumeria:'#8a8680',tiplant:'#6e6050',heliconia:'#e8c440',rosebay:'#5a4a3e',mountainlaurelshrub:'#5e5048',flameazalea:'#6a5a4c',chestnutoak:'#4a423a',shortleafpine:'#7a4e36',sassafras:'#7a5a44',copperbeech:'#8a8a86',pitchpine:'#3e3530',scruboak:'#5a4e44',bayberry:'#6a5e52',beachrose:'#6a4a3a',hydrangea:'#6a5a48',westernjuniper:'#7a4e3a',utahjuniper:'#8a8378',pinyonpine:'#6a5e52',rabbitbrush:'#8a8a6a',blackbrush:'#6a6660',cliffrose:'#8a8072',russianolive:'#4e3e32',balsamroot:'#a07830',globemallow:'#8a8a70',cheatgrass:'#a09070',soapweedyucca:'#9a8a62',easternredcedar:'#7a4a34',wildsunflower:'#5a3a1e',montereycypress:'#8a7e70',montereypine:'#4e443c',coastliveoak:'#6a6660',eucalyptus:'#d8d2c2',sycamore:'#e2dccc',torreypine:'#7a5040',iceplant:'#b04a3a',coastalsage:'#9a8a6a',chaparral:'#7a3a2a',valleyoak:'#6e6a62',blueoak:'#a09a8e',buckeye:'#aaa69c',grapevine:'#6a5a4a',californiapoppy:'#7a9a8a',olivetree:'#7a766c',jacaranda:'#6a645c',peppertree:'#8a7058',ponderosa:'#b8683a',sugarpine:'#6e4c44',incensecedar:'#9a5636',redfir:'#6e3a2c',noblefir:'#6e6a66',westernlarch:'#8e5234',manzanita:'#8e2e22',gambeloak:'#6a6660',mountainmahogany:'#6e6862',bitterbrush:'#6a5e50',mulesear:'#9a6a1e',beargrass:'#6a8a4e',ashejuniper:'#7a5e4a',postoak:'#5e564c',pecan:'#6e665c',cedarelm:'#6a6460',osageorange:'#7a5a3a',mountainlaurel:'#5a5650',redbud:'#3e3a36',bluebonnet:'#f2f0ea',joshuatree:'#8a7a62',mojaveyucca:'#8a7a60',fanpalm:'#8a8478',datepalm:'#7a6450',aleppopine:'#7a7068',oleander:'#6a5a48',tamarisk:'#7a4a38',smoketree:'#9a9c98',soaptreeyucca:'#8a7c62',sotol:'#a89a70',lechuguilla:'#8a7a50',desertwillow:'#6a5644',emoryoak:'#2e2a28',alligatorjuniper:'#8a8580',beavertail:'#8a8aa0',longleafpine:'#8a5a3c',loblollypine:'#6e5a4a',slashpine:'#7e5038',cabbagepalm:'#8e8a80',sawpalmetto:'#7a6248',liveoak:'#4a4038',liveoakmoss:'#4a4038',turkeyoak:'#4e463e',blackjackoak:'#2e2a26',baldcypress:'#8a6248',cypressknees:'#8a6a52',watertupelo:'#7a746a',floweringdogwood:'#5a524c',azalea:'#5a4a3a',magnolia:'#7a756c',tulippoplar:'#6e6a62',crapemyrtle:'#b39a7e',kudzu:'#5a4a36',sweetgum:'#5a5048',yaupon:'#8a8780',waxmyrtle:'#8a8a80',citrustree:'#6a6a5a',royalpalm:'#b8b4aa',travelerspalm:'#8a8478',seagrape:'#7a6a58',mangrove:'#7a5a48',gumbolimbo:'#b0644a',banyan:'#8a847a',bougainvillea:'#6a5a40',hibiscus:'#6a5a40',ironwood:'#7a746a',americanelm:'#6a665e',shagbark:'#7a746a',buroak:'#5e5850',prairieforbs:'#3a2a20',paperbirch:'#ece8e0',whitepine:'#4a4440',balsamfir:'#6a6660',americanbeech:'#a8a8a0',sandcherry:'#5a4038',lodgepole:'#8a6a4a',bluespruce:'#6a625a',willowthicket:'#8a5a3a',columbine:'#f4f2ea',madrone:'#a8452a',garryoak:'#6f6a60',bigleafmaple:'#6a6656',pacificdogwood:'#8a8478',baylaurel:'#6c6a58',vinemaple:'#7a7448',scotchbroom:'#4f7436',pacificrhododendron:'#6a5040',aspen:'#d5d2b5',cottonwood:'#8b847a',blackoak:'#4e4640',sugarmaple:'#6e655b',palo:'#8fa553',mesquite:'#4d3d31',cholla:'#5a5040',ocotillo:'#7a6e5c',creosote:'#5a4a3a',bracken:'#6b5a3a',sagebrush:'#6a5d4e',huckleberry:'#5a4636',palm:'#93876a',hala:'#8a7b66',redwood:'#6d4e42',youngredwood:'#6a4b3f',fir:'#5d4636',hemlock:'#5a4a3e',redcedar:'#735040',tanoak:'#6e6256',sorrel:'#6f8a4e'};
 // The ACCENT is the leaf colour unless a species says otherwise. Dune grass
 // does: its blade tips are a second part, straw over green, which is what
 // American beachgrass looks like by midsummer.
 // The cartoon aspen's accent is the dark "eyes" on its pale trunk.
 // The cartoon shrubs' flowers and berries (tools/blender/cartoon_shrubs.py).
 // Muhly grass's plumes pink in summer too (the owner, 9 November 2026: "a big yellow puff"): the
 // grass is planted for them, and Florida Palms never leaves summer. PLACED by eye from the picture.
 // The Pacific pack (the US landscapes goal) in summer, until the seasons
 // are drawn: the broom and rhododendron still in their June flower, Oregon
 // grape's blue berries; the madrone's berries and the dogwood's and iris's
 // spring flowers in leaf colour (PLACED: the seasons step paints them by date).
 const accents={pampasgrass:'#e8dcc0',chokecherry:'#5a1a2a',leadplant:'#6a3a8a',jackpine:'#8a806a',fireweed:'#c8288a',devilsclub:'#c8281e',cottongrass:'#f2f0ea',monkeypod:'#d88aa8',ohia:'#d8302a',plumeria:'#f6f0dc',heliconia:'#d8302e',rosebay:'#c88ab8',mountainlaurelshrub:'#3e6234',flameazalea:'#e0782e',bayberry:'#a4a8a4',beachrose:'#d2508a',hydrangea:'#6a8ad0',rabbitbrush:'#9aa66a',blackbrush:'#6a6e62',cliffrose:'#d8d0c4',russianolive:'#b8bca8',balsamroot:'#e8c030',globemallow:'#e0782e',cheatgrass:'#d0b880',soapweedyucca:'#efe8c8',buffalograss:'#7a5a6a',wildsunflower:'#f0c020',eucalyptus:'#b8a07a',sycamore:'#b8a888',iceplant:'#c82a8a',chaparral:'#5a6e4a',buckeye:'#c8b88a',grapevine:'#4a3456',californiapoppy:'#f08a1e',jacaranda:'#9a8ad8',peppertree:'#d06a7a',sugarpine:'#a07e50',noblefir:'#7e7650',manzanita:'#6f826a',mountainmahogany:'#dcdad0',bitterbrush:'#7a8a5a',mulesear:'#e0b830',beargrass:'#f2efe4',osageorange:'#a8b84a',mountainlaurel:'#3f6a34',redbud:'#557e38',bluebonnet:'#3a5ac8',joshuatree:'#8a9a52',mojaveyucca:'#a89a6a',fanpalm:'#a8885a',datepalm:'#d8862e',oleander:'#e080a8',tamarisk:'#d890b0',smoketree:'#7a6aa8',soaptreeyucca:'#f2eedc',sotol:'#e8dcaa',lechuguilla:'#d89a3a',desertwillow:'#d890c8',beavertail:'#c82a7a',longleafpine:'#7a5a3a',loblollypine:'#7a5a3a',slashpine:'#7a5a3a',cabbagepalm:'#e6dcb4',sawpalmetto:'#4a5a3a',longleafgrass:'#c8c8b0',wiregrass:'#a8a070',liveoakmoss:'#78826e',floweringdogwood:'#6a8a42',azalea:'#5a8040',magnolia:'#f4f0e2',crapemyrtle:'#d0508a',kudzu:'#7a4a8a',yaupon:'#6e8a3e',spartina:'#a89a5a',sawgrass:'#8a4a2a',muhlygrass:'#d08cb0',waxmyrtle:'#56763c',citrustree:'#e8962a',royalpalm:'#7cae4c',seagrape:'#b0738a',bougainvillea:'#a03a72',hibiscus:'#d03a3a',ironwood:'#7d9070',prairieforbs:'#b05aa8',paperbirch:'#2a2a2a',sandcherry:'#3a1a2a',columbine:'#8aa8e0',lupine:'#6a5ac8',scotchbroom:'#e8c830',pacificrhododendron:'#d27aa8',oregongrape:'#4a5a8a',madrone:'#3a6a36',pacificdogwood:'#557e3a',douglasiris:'#5a7a42',dunegrass:'#c9b67c',aspen:'#3b3430',gorse:'#e8c33a',heather:'#a86aa8',naupaka:'#efece0',palo:'#ead35a',cactus:'#efe6c4',cholla:'#e3cf86',ocotillo:'#d8452c',agave:'#3a2e2a',creosote:'#e8c840',brittlebush:'#f0d040',palm:'#7a5a32',hala:'#d68a3a',snag:'#cbc2b2'};
 // Its own colours in the round's season (season-tints.js, the pack's specs);
 // summer is the tables above, exactly as before.
 const season=seasonOfView(view),own=season!=='summer'?SEASON_TINTS[kind]?.[season]:null;
 if(own?.accent)accents[kind]=own.accent;
 // A ground plant with no winter of its own in a snowy one (seasons.js).
 const dull=view.snowTops&&!own&&GROUND_PLANTS.has(kind)&&!EVERGREEN.has(kind);
 if(dull)delete accents[kind];
 const leafBase=new T.Color(dull?dullInWinter(shades[kind]||'#5b7f44'):own?.leaf||shades[kind]||'#5b7f44'),barkBase=new T.Color(own?.bark||barks[kind]||'#6b5942');
 // THE BRANCHES OF A BARE TREE (twigs.js; mesh-assets.js bareParts), one set a
 // model. A shrub's twig is thicker for its height than a tree's (PLACED: as
 // thick as an 18 m tree's up to four times). Fine wood is darker than a trunk
 // and no paler than a dark grey-brown, whatever the bark: a white birch's
 // twigs are nearly black against the sky.
 const leafless=bare(view,kind),meanHeight=trees.reduce((s,t)=>s+t.h,0)/Math.max(1,trees.length),barkLight=barkBase.getHSL({}).l;
 const twig=leafless?{width:Math.round(Math.min(4,Math.max(1,18/meanHeight))*2)/2,shade:Math.round(Math.min(.85,.3/barkLight)*20)/20,tip:Math.round(Math.min(.65,.2/barkLight)*20)/20,keep:TRUNK_ACCENT.has(kind)?['accent']:[]}:null;
 const turns=autumnLeaves(view)&&!EVERGREEN.has(kind)&&!own;
 // A species whose stone role is a flower (the prairie forbs' gold), not rock.
 const stones={prairieforbs:'#e0b030',grapevine:'#9a9a96',beachrose:'#c8402a'};
 const stone=new T.Color(stones[kind]||world.bio.rock||'#8a8577'),dirt=new T.Color(world.bio.rough||'#7e8a5a');
 const dummy=new T.Object3D();dummy.rotation.order='YXZ';
 const UP_AXIS=new T.Vector3(0,1,0),coverNormal=new T.Vector3(),coverTilt=new T.Quaternion();
 const coverFade=teeFade(world);
 const entries=[];
 for(const t of trees){
  // Which model this tree is, decided once and stably per tree.
  const model=models[Math.floor(rng()*models.length)];
  // Height and girth are the tree's own; the model is unit height, and its
  // native radius is divided out so t.r still means what it always meant.
  // Scale by height and keep the model's own proportions. Forcing the width to
  // t.r made a saguaro as wide as it was tall: t.r is a foliage radius, and the
  // procedural cactus never used it either -- it drew a fixed narrow column.
  // Nothing downstream depends on the visual width, because trunkRadius() in
  // physics derives collision from height, not from t.r.
  const lift=.88+rng()*.26,girth=.86+rng()*.28;
  // GROUND COVER IS SIZED BY ITS SPREAD, NOT ITS HEIGHT. A sword fern is a low
  // clump about a metre and a half across, and `Fern_1`'s fronds reach nearly
  // twice its height sideways -- so scaling it to t.h the way a tree is scaled
  // gave a ten-metre bush. t.r is the spread these were given; use it, and let
  // the height follow the model's own proportions.
  // The bush family still sizes by height. It probably should not either, but
  // six biomes draw from it and that is a change to look at on its own.
  const spread=SPREAD_SIZED.has(FAMILY_OF[kind])?t.r/modelRadius(model)*lift:0;
  // Ground cover shortens toward a tee's mown edge (teeFade; the polish
  // goal's tee surrounds, round 4): the planted marram and dune grass stood
  // full height at the edge after the scattered grass had faded.
  const nearTee=coverFade&&(GROUND_PLANTS.has(kind)||SPREAD_SIZED.has(FAMILY_OF[kind]))?.35+.65*coverFade(t.x,t.z):1;
  const sy=(spread||t.h*lift)*nearTee,sxz=(spread||t.h*lift*girth)*nearTee;
  // Seated: drawn down by the drop under its foot, so no trunk hangs over a
  // slope, and ground cover laid along the slope first (tree-seat.js). The
  // generator's y, and every collider, stay put.
  const pose=plantPose(t,world.height);
  dummy.position.set(t.x,t.y-pose.depth,t.z);
  dummy.rotation.set((rng()-.5)*.10,rng()*6.28,(rng()-.5)*.10);
  if(pose.gx||pose.gz){coverTilt.setFromUnitVectors(UP_AXIS,coverNormal.set(-pose.gx,1,-pose.gz).normalize());dummy.quaternion.premultiply(coverTilt);}
  dummy.scale.set(sxz,sy,sxz);
  dummy.updateMatrix();
  const leaf=leafBase.clone();
  // Leaf fall turns the broadleaves, never an evergreen (the New England pack:
  // its white pines and firs came out orange when only `spruce` was spared),
  // each in its own hue: maple red, birch and aspen yellow, beech bronze.
  if(turns)leaf.setHSL((FALL_HUE[kind]??.055)+t.shade*.035,.62+t.shade*.18,.35+t.shade*.12);
  else varyColour(leaf,(rng()-.5)*.045,(rng()-.5)*.12,(rng()-.5)*.10);
  entries.push({model,owner:t,matrix:dummy.matrix.clone(),parts:twig?bareParts(model,twig):null,
   color:{leaf,bark:varyColour(barkBase.clone(),0,(rng()-.5)*.10,(rng()-.5)*.10),stone,dirt,accent:accents[kind]?new T.Color(accents[kind]).offsetHSL(0,(rng()-.5)*.08,(rng()-.5)*.08):leaf}});
 }
 // White materials: the instance colour carries the whole tint, so one material
 // per role serves every biome.
 const materials=new Map();
 // The whole plant bends in the wind, more at the top than the bottom (U2 in
 // TODO, and the owner's follow-up): bark and leaves take the same bend so the
 // crown stays on its trunk, the leaves flutter on top. Stones and soil at the
 // foot stay put. The bend grows with the square of height, so where a ball
 // can reach a trunk it has moved a few millimetres at most, and the trunk
 // physics collides with still agrees with the one drawn. A cactus does not
 // move at all.
 const sway=STILL.has(kind)?0:CONIFERS.has(kind)?.7:1;
 // A PAINTED MODEL (the cartoon overhaul, tools/blender/cartoon.py) carries
 // its own shading -- a dark core, light tips -- as vertex colour, and its
 // foliage normals are bent toward the crown's centre, so it is lit through
 // the scene's one soft ramp like the ground it stands on. The pack models
 // keep the material they always had (no ramp: three's flat 0.7 floor) until
 // each is replaced.
 // THIN LEAVES ARE SEEN FROM BOTH SIDES (the cartoon overhaul): a palm frond,
 // a hala's strap leaves, a bracken frond and an ocotillo's leaves are single
 // faces, not closed lobes, and with back faces culled the palms' crowns read
 // thin from below and the hala's tufts all but vanished (island-r3 in the
 // game). Only these: a closed crown drawn two-sided would shade its hidden
 // inside for nothing.
 const thin=THIN_LEAVES.has(FAMILY_OF[kind]);
 const materialFor=(role,variant,painted)=>{
  const key=role+(painted?'|painted':'');
  if(!materials.has(key)){
   const base=painted?new T.MeshToonMaterial({color:'#ffffff',vertexColors:true,gradientMap:toonRamp(view),side:thin&&role==='leaf'?T.DoubleSide:T.FrontSide}):new T.MeshToonMaterial({color:'#ffffff'});
   const swayed=sway&&['leaf','bark','accent'].includes(role)?windMaterial(base,view,sway,false,true,role!=='bark',false,painted):base;
   // A painted crown catches a rim of sky at its edges (textures.js rimLit).
   const lit=painted&&role==='leaf'?rimLit(swayed):swayed;
   materials.set(key,view.snowTops?snowTopped(lit):lit);
  }
  return materials.get(key);
 };
 // ONE OF EACH MODEL, FOR ITS PICTURE (far-trees.js; the surroundings rework):
 // the first tree drawn from each model, with the parts and colours it was
 // given -- this round's season, bare in winter -- is what the far trees of
 // its species are pictures of.
 if(view.specimens){const seen=new Set();for(const e of entries){if(seen.has(e.model))continue;seen.add(e.model);
  view.specimens.push({kind,model:e.model,parts:e.parts??modelParts(e.model),color:e.color,thin,spread:SPREAD_SIZED.has(FAMILY_OF[kind])?modelRadius(e.model):0});}}
 instanceModels(group,entries,materialFor,({mesh,matrices,owners})=>{
  // A BUSH'S SHADOW IS NEAR WORK (the frame-rate pass): knee- to head-high
  // plants by the thousand went into every shadow map, where a texel is half
  // a metre and more past the first. Only the nearest map takes them now
  // (instance-cull.js `shadowNear`).
  if(GROUND_PLANTS.has(kind))mesh.userData.shadowNear=true;
  // A PAINTED CROWN DOES NOT RECEIVE THE SHADOW MAP (the cartoon overhaul).
  // Its paint and its normals, bent toward the crown's centre, already shade
  // it as one body; sampled against the shadow map as well, those bent
  // normals put the shadow lookup on the wrong side of its own lobes and the
  // crown comes up speckled with acne (seen on the first in-game round). It
  // still casts its shadow on the ground and everything else.
  if(mesh.geometry.attributes.flex&&mesh.userData.role==='leaf')mesh.receiveShadow=false;
  const hidden=new Uint8Array(matrices.length);mesh.userData.cullHidden=hidden;
  // A TREE IS SEE-THROUGH WHERE THE CAMERA CLEARS IT, its shadow kept
  // (instance-cull.js SEE_LEVEL); rocks, logs and houses are hidden as before.
  mesh.userData.seeThrough=true;view.treeInstances.push({mesh,matrices,owners,hidden});
 });
 return true;
}
// The drawn cylinder with a borrowed crown balanced on top is GONE. It
// existed because no pack contained a bare-boled giant; tools/grow.mjs now
// produces whole redwoods -- fluted trunk, buttressed foot, branch structure
// and plume in one model -- so there is nothing left to fake.

function addSpecies(view,kind,trees){
 // Imported geometry where the packs have a counterpart, procedural everywhere
 // else -- the desert species have none, and a wrong silhouette is worse than a
 // simple one.
 if(FAMILY_OF[kind]&&addModelSpecies(view,kind,trees))return;

 const {world,style,group}=view,rng=random(world.seed+':details:'+kind),real=style==='realistic',toon=style==='cartoon',blue=style==='blueprint',flat=style==='lowpoly';
 const dummy=new T.Object3D(),color=new T.Color();dummy.rotation.order='YXZ';
 const mat=(c,opts={})=>{const{flatShading,...toonOpts}=opts;return new (toon?T.MeshToonMaterial:T.MeshStandardMaterial)({color:c,...(toon?{}:{roughness:.92}),...(toon?toonOpts:opts)});};
 const materials={bark:mat(blue?'#9dc9c4':kind==='aspen'?'#d5d2b5':kind==='palo'?'#698149':['palm','hala'].includes(kind)?'#93876a':'#6b5942'),leaf:mat('#ffffff',{side:T.DoubleSide,flatShading:flat})};
 if(real)materials.bark.map=barkTexture(kind);
 // The whole tree bends as one, the same way the imported ones do: trunk,
 // branches and leaves all bend about the tree's own root (`treeRoot`, filled
 // in `instance` below), so a leaf piece never parts from its branch.
 if(!STILL.has(kind)){const s=['pine','spruce','cedar'].includes(kind)?.7:1;windMaterial(materials.bark,view,s,false,true,false,true);windMaterial(materials.leaf,view,s,false,true,true,true);}
 let trunkMatrices=[],branchMatrices=[],leafMatrices=[],leafColors=[],trunkOwners=[],branchOwners=[],leafOwners=[],currentTree;
 const branch=(a,b,r1,r2=r1)=>{dummy.position.copy(a).add(b).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(UP,b.clone().sub(a).normalize());dummy.scale.set(r1,a.distanceTo(b),r2);dummy.updateMatrix();branchMatrices.push(dummy.matrix.clone());branchOwners.push(currentTree);};
 const leaf=(x,y,z,sx,sy,sz,rotation,tint)=>{dummy.position.set(x,y,z);dummy.rotation.set(...rotation);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();leafMatrices.push(dummy.matrix.clone());leafColors.push(tint.clone());leafOwners.push(currentTree);};
 for(const t of trees){currentTree=t;
  const shades={cedar:'#35694a',pine:'#4a7041',spruce:'#2c5349',aspen:'#91ac58',maple:'#658d36',alder:'#64833d',oak:'#487039',palo:'#8d9a47',mesquite:'#6c804b',ocotillo:'#7c8050',agave:'#7caa9b',naupaka:'#428546',hala:'#678f3d',gorse:'#718347',heather:'#79627c'};const tint=new T.Color(blue?'#a3d6cf':shades[kind]||world.bio.tree).multiplyScalar(.8+t.shade*.4);
  if(autumnLeaves(view)&&kind!=='spruce')tint.setHSL((kind==='maple'?.0:kind==='aspen'?.11:.055)+t.shade*.035,.62+t.shade*.18,.35+t.shade*.12);
  // Every tree used to stand perfectly upright on a trunk of identical
  // proportion, which is half of why a stand reads as one asset repeated.
  const leanX=(rng()-.5)*.085,leanZ=(rng()-.5)*.085,girth=.021+rng()*.013;
  const trunkHeight=real&&(['pine','spruce','cedar'].includes(kind))?.80:.92;dummy.position.set(t.x,t.y+t.h*trunkHeight/2,t.z);dummy.rotation.set(leanX,t.shade*6.28,leanZ);dummy.scale.set(t.h*girth,t.h*trunkHeight,t.h*girth);dummy.updateMatrix();if(!['fern','gorse','heather','agave','ocotillo','naupaka','shrub'].includes(kind)){trunkMatrices.push(dummy.matrix.clone());trunkOwners.push(t);}
  if(['pine','spruce','cedar'].includes(kind)){
   if(real){
    // Individual branch clusters give conifers a broken, needled silhouette.
    for(let layer=0;layer<9;layer++){const f=layer/9,y=t.y+t.h*(.23+f*.7),radius=t.r*(1-f)*1.05+.25;
     for(let j=0;j<6;j++){const a=j*Math.PI/3+layer*2.399+t.shade*5,len=radius*(.8+rng()*.25),bx=t.x+Math.cos(a)*len,bz=t.z+Math.sin(a)*len;
      if(layer<6)branch(new T.Vector3(t.x,y+.3,t.z),new T.Vector3(bx,y-.35,bz),.028);
      for(const tilt of kind==='cedar'?[-.45,.12]:[-1.12,-.48])leaf(t.x+Math.cos(a)*len*.55,y,bz-Math.sin(a)*len*.45,len*1.35,len*1.6,1,[tilt,-a-Math.PI/2,0],tint.clone().multiplyScalar(.98+rng()*.3));
     }
    }
   }else{
    // One formula for every conifer gave every pine the same five tiers, the
    // same taper and the same canopy: a stand of them read as one cone stamped
    // repeatedly. Tier count, taper, where the canopy starts, how far it runs
    // and how deep each tier sits are now drawn per tree, and the canopy
    // follows the trunk's lean so the two stay attached.
    const tiers=toon?4+Math.floor(rng()*4):3,taper=.62+rng()*.30,
     base=.26+rng()*.15,span=.46+rng()*.24,depth=(.36+rng()*.20)*t.h,twist=rng()*6.28;
    for(let j=0;j<tiers;j++){
     const f=tiers>1?j/tiers:0,y=t.h*(base+f*span),wobble=.90+rng()*.20,
      w=Math.max(.25,t.r*(1-f*taper)*wobble);
     leaf(t.x+leanZ*y,t.y+y,t.z-leanX*y,w,depth,w,[0,twist+j*.8,0],tint.clone().multiplyScalar(.94+rng()*.12));
    }
   }
  }else if(['palm','hala'].includes(kind)){
   if(kind==='hala')for(let j=0;j<5;j++){const a=j*6.28/5;branch(new T.Vector3(t.x+Math.cos(a)*t.r*.5,t.y,t.z+Math.sin(a)*t.r*.5),new T.Vector3(t.x,t.y+t.h*.4,t.z),.14);}
   // Arching central ribs with paired individual leaflets, not disc canopies.
   const crown=t.y+t.h*.93;
   for(let j=0;j<12;j++){const a=j*6.28/12+t.shade*4,len=t.r*(j<8?1.8:1.25),points=[];for(let k=0;k<=16;k++){const f=k/16;points.push(new T.Vector3(t.x+Math.cos(a)*len*f,crown+Math.sin(f*Math.PI)*len*.32-f*f*len*(j<8?.65:.15),t.z+Math.sin(a)*len*f));}
    for(let k=0;k<16;k++)branch(points[k],points[k+1],.045);
    for(let k=1;k<16;k++){const f=k/16,p=points[k],span=Math.sin(f*Math.PI)*len*.32+.15;for(const side of [-1,1])leaf(p.x+Math.cos(a+side*1.15)*span*.4,p.y-.1,p.z+Math.sin(a+side*1.15)*span*.4,span,.08,.42,[side*.3,-a-side*1.15,-.48],tint.clone().multiplyScalar(.8+rng()*.4));}
   }
  }else if(kind==='ocotillo'){
   for(let j=0;j<11;j++){const a=j*2.399,len=t.h*(.65+rng()*.35),p=new T.Vector3(t.x+Math.cos(a)*len*.35,t.y+len,t.z+Math.sin(a)*len*.35);branch(new T.Vector3(t.x,t.y,t.z),p,.035);leaf(p.x,p.y,p.z,.09,.22,.09,[0,0,0],new T.Color(blue?'#9cf2d4':'#d9673e'));}
  }else if(kind==='agave'||kind==='fern'){
   for(let j=0;j<16;j++){const a=j*2.399,f=j/16,r=t.r*(.45+f*.7);leaf(t.x+Math.cos(a)*r*.35,t.y+t.h*(.3+.3*(1-f)),t.z+Math.sin(a)*r*.35,kind==='agave'?r*.25:r*.8,r*1.6,1,[-1.1+f*.7,-a,0],tint);}
  }else if(kind==='cactus'){
   leaf(t.x,t.y+t.h*.48,t.z,.8,t.h*.5,.8,[0,0,0],tint);
   for(let j=0;j<2;j++){const side=j?1:-1,y=t.y+t.h*(.4+j*.15),x=t.x+side*1.4;branch(new T.Vector3(t.x,y,t.z),new T.Vector3(x,y+.2,t.z),.33);leaf(x,y+t.h*.15,t.z,.38,t.h*.17,.38,[0,0,0],tint);}
  }else{
   // The tier expands the cartoon canopy rather than switching art direction:
   // more clusters of the same shapes, never a different look.
   const detail=view.quality?.foliage??1;
   const count=Math.max(3,Math.round((real?(kind==='aspen'?26:42):toon?14:6)*detail));
   // Blob placement was already random, but every canopy shared one envelope:
   // same radius, same height, same blob size. These vary the envelope itself.
   const blobScale=.78+rng()*.44,spread=.82+rng()*.40,lift=.92+rng()*.20;
   for(let j=0;j<count;j++){const a=j*2.399,r=Math.sqrt(rng())*t.r*spread,x=t.x+Math.cos(a)*r,z=t.z+Math.sin(a)*r,y=t.y+t.h*lift*(['shrub','gorse','heather','naupaka'].includes(kind)?.32:kind==='aspen'?.5:.62)+Math.sqrt(Math.max(0,1-r*r/(t.r*t.r)))*t.h*(kind==='aspen'?.36:.22)+(rng()-.5)*t.h*.15;
    const size=t.r*(real?.8:.68)*blobScale;leaf(x,y,z,size*1.5,size,real?1:size,[real?(rng()-.5)*1.2:0,rng()*6.28,real?(rng()-.5)*.8:0],tint.clone().multiplyScalar(.75+rng()*.5));
    if(j<10&&!['shrub','gorse','heather','naupaka'].includes(kind))branch(new T.Vector3(t.x,t.y+t.h*.5,t.z),new T.Vector3(x,y,z),.14);
   }
  }
 }
 const instance=(geo,material,matrices,colors,cast=true)=>{if(!matrices.length){geo.dispose();return;}const mesh=new T.InstancedMesh(geo,material,matrices.length);matrices.forEach((m,i)=>{mesh.setMatrixAt(i,m);if(colors)mesh.setColorAt(i,colors[i]);});const owners=matrices===trunkMatrices?trunkOwners:matrices===branchMatrices?branchOwners:leafOwners;if(material===materials.bark||material===materials.leaf){const root=new Float32Array(owners.length*4);owners.forEach((t,i)=>root.set([t.x,t.y,t.z,t.h],i*4));geo.setAttribute('treeRoot',new T.InstancedBufferAttribute(root,4));}const hidden=new Uint8Array(matrices.length);mesh.userData.cullHidden=hidden;mesh.userData.seeThrough=true;view.treeInstances.push({mesh,matrices,owners,hidden});mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.castShadow=cast;mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);return mesh;};
 const trunkGeo=new T.CylinderGeometry(.62,1,1,real?12:Math.max(5,Math.round(6*(view.quality?.foliage??1))),['palm','hala'].includes(kind)?12:1);if(['palm','hala'].includes(kind)){const p=trunkGeo.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+Math.sin((p.getY(i)+.5)*Math.PI)*1.8);trunkGeo.computeVertexNormals();}instance(trunkGeo,materials.bark,trunkMatrices);
 instance(new T.CylinderGeometry(.65,1,1,5),kind==='cactus'?mat(world.bio.tree):materials.bark,branchMatrices,null,real);
 let leafGeo;
 if(kind==='agave'){leafGeo=finishBlade();}
 else if(kind==='ocotillo'){leafGeo=new T.IcosahedronGeometry(1,1);}
 else if(['palm','hala'].includes(kind)){leafGeo=new T.BufferGeometry();leafGeo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,0,.08,.8,1,0,0,0,.08,-.8],3));leafGeo.setIndex([0,1,2,0,2,3]);leafGeo.computeVertexNormals();}
 else if(kind==='cactus'){leafGeo=new T.CapsuleGeometry(1,1,6,real?48:8);if(real){const p=leafGeo.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),r=1+.075*Math.cos(a*12);p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r);}leafGeo.computeVertexNormals();}}
 else if(real){leafGeo=new T.PlaneGeometry(1,1);materials.leaf.map=texture(['pine','spruce','cedar','fern'].includes(kind)?'pine':'oak');materials.leaf.alphaTest=.38;materials.leaf.alphaToCoverage=false;}
 else if(['pine','spruce','cedar'].includes(kind))leafGeo=new T.ConeGeometry(1,1,toon?16:5);
 else leafGeo=new T.IcosahedronGeometry(1,toon?2:0);
 instance(leafGeo,materials.leaf,leafMatrices,leafColors);
 }
export function addVegetation(view){
 view.treeInstances=[];view.viewBlockers=[];let lastHidden=new Map(),lastMode='',held=null,last=new T.Vector3(Infinity,Infinity,Infinity),lastLook=new T.Vector3(Infinity,Infinity,Infinity);const zero=new T.Matrix4().makeScale(0,0,0);
 // An instance is drawn unless the camera is standing inside that tree.
 // The trees by 32 m square, and how far one can reach the camera: its crown
 // (cameraInsideTree) or, off the line to what the camera looks at, VIEW_CLEAR_REACH
 // along and a crown and a cone across (treeBlocksView). Built the first time.
 let grid=null,reach=0;const SQUARE=32;
 const nearCamera=c=>{
  if(!grid){grid=new Map();let r=0;for(const t of view.world.trees){r=Math.max(r,t.r||0);const k=Math.floor(t.x/SQUARE)+','+Math.floor(t.z/SQUARE);let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(t);}
   reach=VIEW_CLEAR_REACH*(1+VIEW_CONE)+r*1.9+4;}
  const out=[],i0=Math.floor((c.x-reach)/SQUARE),i1=Math.floor((c.x+reach)/SQUARE),j0=Math.floor((c.z-reach)/SQUARE),j1=Math.floor((c.z+reach)/SQUARE);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const l=grid.get(i+','+j);if(l)for(const t of l)out.push(t);}
  return out;
 };
 // Each owner's instances, across every batch, rebuilt when a batch is added
 // (the houses' view blockers come after the trees).
 let places=null,placesFor=0,fresh=false;
 const placesOf=()=>{
  const batches=[...view.treeInstances,...view.viewBlockers];
  if(places&&placesFor===batches.length)return places;
  places=new Map();placesFor=batches.length;fresh=true;
  for(const batch of batches)batch.owners.forEach((o,i)=>{let l=places.get(o);if(!l)places.set(o,l=[]);l.push([batch,i]);});
  return places;
 };
 view.clearCameraTrees=()=>{
  // The vegetation tests build a view with no camera -- they only ever look
  // at the geometry -- so this has to be safe to call without one.
  if(!view.camera)return;
  // The point looked at counts too: a turned aim brings other trees into the way.
  const look=view.look??view.camera.position,mode=view.config?.mode;
  const moved=last.distanceToSquared(view.camera.position)+(lastLook.distanceToSquared(look));
  if(moved<.04)return;
  // Into free flight from a play view: what was cleared stays cleared, from
  // where the camera stood, until it moves (camera-tours.js keepsCleared).
  if(mode==='free'&&lastMode&&lastMode!=='free'&&lastMode!=='overview'&&!view.orbiting)held={x:last.x,y:last.y,z:last.z,owners:lastHidden};
  if(mode!=='free')held=null;
  lastMode=mode;
  last.copy(view.camera.position);lastLook.copy(look);
  // Trees between the play camera and what it looks at go too -- not in free
  // flight or the overview, where trees are the view -- and so does anything
  // else in the way (`viewBlockers`). The main menu's circling camera clears
  // them too (`view.orbiting`, main.js): it sat inside a fir that filled the
  // frame (audit 2).
  // ONLY WHAT CAN BE IN THE PICTURE, AND HOW (Fairway 1.0, 30 November 2026;
  // the owner: "Trees off camera are also disappearing with their shadows"):
  // camera-tours.js `viewClearing`, by the picture's own width, says 'inside'
  // (the camera in the crown) or 'line' (on the line to the ball or to what is
  // looked at); a tree behind the camera or outside the picture is left alone.
  // The answer is a level for the cull (instance-cull.js SEE_LEVEL): a tree
  // is drawn see-through at it, its shadow whole; 1 is the default, the line's.
  const clearView=(mode&&mode!=='free'&&mode!=='overview')||!!view.orbiting;
  const halfTan=viewHalfTan(view.camera.fov,view.camera.aspect),ball=view.ball?.visible?view.ball.position:null;
  const level=t=>{const how=viewClearing(view.camera.position,look,ball,t,halfTan,clearView);return how==='inside'?SEE_LEVEL.inside:how?1:0;};
  // ONLY THE TREES THAT COULD BE IN THE WAY (the frame-rate goal, 9 November
  // 2026): a tree blocks the camera only standing within its crown's reach of
  // it, or within VIEW_CLEAR_REACH of it and a crown and a cone off the line
  // (camera-tours.js) -- so the trees in squares that far round the camera,
  // never every tree on the course: 45,000 a frame on Dinosaur Mountain, a
  // millisecond and a half of every moving frame. The same trees come out.
  // Each cleared owner and its level.
  const hidden=new Map();for(const t of nearCamera(view.camera.position)){const l=level(t);if(l)hidden.set(t,l);}
  const others=new Set();for(const b of view.viewBlockers)for(const o of b.owners)others.add(o);
  for(const o of others){const l=level(o);if(l)hidden.set(o,l);}
  if(keepsCleared(held,view.camera.position)){for(const [o,l] of held.owners)if(!hidden.has(o))hidden.set(o,l);}else held=null;
  // Only the trees whose state changed are touched: each owner's instances
  // are found through `placesOf`, not by walking every instance of every mesh
  // (105,000 on Dinosaur Mountain, every moving frame). A changed level (the
  // line to the camera's own crown) is a change too.
  const flip=new Set();for(const [o,l] of hidden)if(lastHidden.get(o)!==l)flip.add(o);for(const o of lastHidden.keys())if(!hidden.has(o))flip.add(o);
  lastHidden=hidden;
  const places=placesOf();
  // A batch added since (a new mesh starts with nothing hidden): every hidden
  // owner is set again, so none of it shows inside the camera.
  if(fresh){fresh=false;for(const o of hidden.keys())flip.add(o);}
  if(!flip.size)return;
  const touched=new Set();
  for(const o of flip)for(const [batch,i] of places.get(o)??[]){
   const hide=hidden.get(o)??0;
   if(hide===batch.hidden[i])continue;
   // A culled mesh no longer holds instance i at index i -- the cull packs
   // what is in view to the front -- so there it is the flag that hides the
   // tree, and the cull that rewrites the buffer.
   if(!view.cull?.has(batch.mesh))batch.mesh.setMatrixAt(i,hide?zero:batch.matrices[i]);
   batch.hidden[i]=hide;touched.add(batch);
  }
  for(const batch of touched){if(view.cull?.has(batch.mesh))view.cull.dirty();else batch.mesh.instanceMatrix.needsUpdate=true;}
 };
 // A STAND'S UNDERSTORY (course.js, `under`) is shrubs and ferns a ball
 // passes through, so a tier may draw a share of it without two players
 // meeting different courses (graphics.js `understory`): picked by a hash of
 // where each stands, so the same ones every time.
 const underShare=view.quality?.understory??1,keepUnder=t=>!t.under||(Math.abs(Math.sin(t.x*12.9898+t.z*78.233)*43758.5453)%1)<underShare;
 // THE SURROUNDINGS' TREES (surround.js; the surroundings rework): past the
 // property line the landscape's stand carries on -- near, as tree records
 // drawn here with the course's own models (never in world.trees: nothing a
 // ball meets); beyond, as sites drawn as pictures of those models
 // (far-trees.js), which replaced the far woods' clusters, domes and cones.
 // (What each part of this cost the wait is kept on the view, `surroundMs`,
 // for tools/capture to read: placing, the real trees' share, the pictures.)
 const clock=()=>typeof performance==='undefined'?0:performance.now(),t0=clock();
 const around=view.quality?.surround===false?{near:[],far:[]}:surroundTrees(view.world,{...view.quality?.surround,detail:view.quality?.farGround});
 view.specimens=[];view.surroundMs={place:Math.round(clock()-t0),near:around.near.length,far:around.far.length};
 const drawn=view.world.trees.filter(keepUnder).concat(around.near);
 for(const kind of new Set(drawn.map(t=>t.kind)))addSpecies(view,kind,drawn.filter(t=>t.kind===kind));

 addDeadfall(view);
 addDriftwood(view);
 // The view outlives a course: the carpet's paint (carpetPainter) is this course's.
 view.carpetPainter=null;
 addLongGrass(view);
 addFarHeath(view);
 {const t1=clock();addFarTrees(view,around.far);view.surroundMs.pictures=Math.round(clock()-t1);}
 addGroundCover(view);
 addNearbyGrass(view);
}
// THE FOREST FLOOR IS WHAT A GROVE LEAVES BEHIND.
//
// Under a redwood the interesting thing at eye level is not the trees -- their
// trunks are bare for twenty metres -- it is the deadfall: a toppled trunk
// going soft, the stump of something that came down a century ago, boulders
// furred over with moss. Without it the floor is mown rough with columns
// standing in it.
//
// Placement is mostly ANCHORED TO TREES rather than uniform, because timber
// falls where timber grows. A scatter spread evenly over the whole map reads as
// litter dropped on a lawn; the same count clustered around trunks reads as a
// wood that has been there a while.
//
// These are decoration and nothing collides with them -- a ball rolls through a
// fallen log. Worth knowing before anyone makes them bigger.
//
// What it is made of is the biome's `floor`: the grove's logs, stumps and mossy
// boulders.
function addDeadfall(view) {
 const {world} = view, {deadfall: count, floor: mix} = biomeOf(world.settings.biome);
 if (!count) return;
 // Its own group, the way the living rough has one: a named handle in the
 // scene is the difference between checking this from the console and
 // guessing at it.
 const group = new T.Group(); group.name = 'Deadfall'; view.group.add(group);
 const rng = random(world.seed + ':deadfall'), dummy = new T.Object3D();
 dummy.rotation.order = 'YXZ';
 // Real trees only. A fern is not something a log falls out of.
 const anchors = world.trees.filter(t => !GROUND_PLANTS.has(t.kind));
 const launch = launchCorridors(world.holes, world.height);

 const damp = new T.Color('#5a4433'), cut = new T.Color('#9a8156');
 const moss = new T.Color('#4f6b3c'), stone = new T.Color(world.bio.rock || '#8a8577');
 const dirt = new T.Color(world.bio.rough || '#7e8a5a');
 const entries = [];
 for (let i = 0; i < count * 4 && entries.length < count; i++) {
  let x, z;
  if (anchors.length && rng() < .72) {
   const t = anchors[Math.floor(rng() * anchors.length)], a = rng() * 6.28;
   const r = t.r * 1.1 + rng() * 7;
   x = t.x + Math.cos(a) * r; z = t.z + Math.sin(a) * r;
  } else {
   x = (rng() - .5) * world.halfX * 2; z = (rng() - .5) * world.halfZ * 2;
  }
  if (!allows(world.surface(x, z), 'trees') || world.nearest(x, z).d < 8) continue;
  // Deadfall is knee height, so this only ever bites close to a tee -- which
  // is the one place a log in the shot path is worth removing.
  if (blocksLaunch(launch, x, z, world.height(x, z), world.height(x, z) + 1.6)) continue;
  if (onShoreBank(world, x, z)) continue;

  let r = rng(), family = mix[mix.length - 1][0];
  for (const [k, f] of mix) { r -= f; if (r <= 0) { family = k; break; } }
  const models = familyModels(family);
  if (!models.length) continue;
  const model = models[Math.floor(rng() * models.length)];

  // Every model is normalised to unit height, so one number sizes it. For a
  // log lying down that height is its THICKNESS and the length follows from
  // the model's own proportions -- which is why a log is scaled so much
  // smaller than a stump and still ends up the longer object.
  const size = family === 'log' ? .5 + rng() * .55
             : family === 'stump' ? .7 + rng() * 1.0
             : .5 + rng() * 1.25;
  // Settled into the ground rather than resting on top of it.
  dummy.position.set(x, world.height(x, z) - size * .1, z);
  dummy.rotation.set((rng() - .5) * .16, rng() * 6.28, (rng() - .5) * .16);
  dummy.scale.set(size * (.9 + rng() * .3), size, size * (.9 + rng() * .3));
  dummy.updateMatrix();
  const green = moss.clone().offsetHSL((rng() - .5) * .04, (rng() - .5) * .12, (rng() - .5) * .12);
  const wood = damp.clone().offsetHSL((rng() - .5) * .03, (rng() - .5) * .10, (rng() - .5) * .14);
  // `accent` is the cut face on a log and the moss on a boulder, so it follows
  // the family rather than being one colour for everything.
  const accent = family === 'mossrock' ? green : cut.clone().offsetHSL(0, 0, (rng() - .5) * .12);
  // As the view clears it: a log lies about three times as long as it is thick.
  const owner = viewBlocker(x, world.height(x, z), z, size * (family === 'log' ? 3 : 1.2), size);
  entries.push({model, owner, matrix: dummy.matrix.clone(),
   color: {bark: wood, leaf: green, stone: stone.clone().multiplyScalar(.8 + rng() * .35), dirt, accent}});
 }
 const materials = new Map();
 // Painted since the cartoon overhaul (tools/blender/cartoon_deadfall.py).
 const materialFor = (role, variant, painted) => {
  const key = role + (painted ? '|p' : '');
  if (!materials.has(key)) materials.set(key, new T.MeshToonMaterial({color: '#ffffff', vertexColors: !!painted, gradientMap: painted ? toonRamp(view) : null}));
  return materials.get(key);
 };
 instanceModels(group, entries, materialFor, ({mesh, matrices, owners}) => addViewBlockers(view, mesh, matrices, owners));
}

// DRIFTWOOD ON THE BEACH (Lakeshore Dunes): bleached logs the lake has thrown
// up, built in Blender (tools/blender/lakeshore.py, Blender_Driftwood_*).
// Decoration like the forest floor -- the course never hears of it and
// nothing collides with it -- so it is placed here, from its own random
// stream, and moves no generated ground. Only on the beach band: open sand
// between the waterline and the height where the beach stops (BEACH_RISE),
// where a lake actually leaves its wood. Sizes are PLACED: 0.25-0.5 m thick,
// three to five metres long by the models' own proportions.
// LONG GRASS BETWEEN THE HOLES (the cartoon overhaul; the owner's addendum:
// "a large library of brush, bushes, LONG grass ... for each biome", and on a
// links "the long grass ... for the areas between holes"). Clumps built in
// Blender (tools/blender/cartoon_grass.py) -- fescue and marram on a links,
// big bluestem on the prairie, alpine tussocks, desert bunchgrass, forest
// sedge, a dead moor tussock, island plume grass -- planted in colonies of a
// few clumps, in drifts, on wild ground at least `near` metres outside the
// corridors. A biome's `longGrass` record names the families (with each one's
// height), how many colonies, and its two colours. Decoration like the
// driftwood: the course never hears of it, nothing collides with it, it is
// placed from its own stream, so it moves no generated ground. The graphics
// tier's grass share scales the count. It bends from its root as a tree
// does (windMaterial `crown`), four times as freely for its size. It casts no shadow -- a hundred
// thousand blades in every shadow map is cost for nothing a player sees.
// PLACED: every number in the records. On a landscape with a carpet the
// clumps are not these models but the carpet's own blades (colonyMaterial and
// addLongGrass below; floor.js COLONY).
// Shrinks an instance toward its root between 60% of `reach` and `reach`
// metres from the camera. Chained after the material's other patches.
function sinkBeyond(material,reach){
 if(!reach)return material;
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey;
 material.customProgramCacheKey=()=>key.call(material)+'-sink'+reach;
 material.onBeforeCompile=shader=>{compile(shader);shader.vertexShader=shader.vertexShader.replace('mvPosition=modelViewMatrix*mvPosition;',`float sink=1.-smoothstep(${(reach*.6).toFixed(1)},${reach.toFixed(1)},distance(mvPosition.xz,cameraPosition.xz));mvPosition.y=instanceMatrix[3].y+(mvPosition.y-instanceMatrix[3].y)*sink;mvPosition=modelViewMatrix*mvPosition;`);};
 return material;
}
// The other way round: nothing within `from` metres of the carpet's centre
// (the ball in play, else the camera: floor.js FOCUS; `focus` is its
// uniform), whole again by `to`. The course-wide blades inside the carpet,
// where the records say the blades near the player are the cost (RESEARCH.md,
// the ground-cover ablation: fading the far ones saved nothing). Shrunk whole
// toward the root, so a blade the wind pushes downwind does not lie as a
// streak. Chained after the material's other patches.
//
// `beyond` (metres, 0 for none): AND shrunk whole toward the root between 60%
// of it and it from the camera, as sinkBeyond does the colonies, so the cull
// can drop the squares past it (instance-cull.js `cullReach`) with nothing
// stopping at a line. FAR_BLADE_REACH says why.
function sinkWithin(material,from,to,focus,beyond=0){
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey,range=`${from.toFixed(1)},${to.toFixed(1)}`;
 const far=beyond?`*(1.-smoothstep(${(beyond*.6).toFixed(1)},${beyond.toFixed(1)},distance(sinkRoot.xz,cameraPosition.xz)))`:'';
 material.customProgramCacheKey=()=>key.call(material)+'-sinkwithin'+range+(beyond?'-beyond'+beyond:'');
 material.onBeforeCompile=shader=>{compile(shader);shader.uniforms.floorFocus=focus;
  shader.vertexShader=patchShader(patchShader(shader.vertexShader,'#include <common>','#include <common>\nuniform vec2 floorFocus;','the far blades'),'mvPosition=modelViewMatrix*mvPosition;',`vec3 sinkRoot=instanceMatrix[3].xyz;mvPosition.xyz=sinkRoot+(mvPosition.xyz-sinkRoot)*smoothstep(${range},distance(sinkRoot.xz,floorFocus))${far};mvPosition=modelViewMatrix*mvPosition;`,'the far blades');};
 return material;
}
// HOW FAR THE CARPET LANDSCAPES' COURSE-WIDE BLADES ARE DRAWN (the PERF-
// SEASIDE study, 30 November 2026). 0.9.24 drew them to the fog: from
// Seaside's first tee about 150,000 of the 200,000 held in view stood past
// 260 m, a pixel or two each, and hiding them all took the frame from 3.6 to
// 2.2 ms of card time and 3.4 to 2.4 ms of processor time on Ultra -- the
// whole of the carpet build's gap to 0.9.24 there. Width made no difference
// (half as wide: +0 to 3%), so not their pixels; why the same count cost
// 0.2 ms on 0.9.24 and up to 1.4 ms here is not known (one page load to the
// next it varied from 0.3 to 1.4 ms). Drawing fewer of them removed it all
// the same. They now end where the long grass's colonies end, at the tier's
// `longGrassReach`, sunk over its last 40%; but never nearer than
// FAR_BLADE_REACH, so on Phone, Low and Medium (90 to 130 m) nothing thins
// within about 100 m of the camera. PLACED: 190 m.
export const FAR_BLADE_REACH = 190;
export const farBladeReach = quality => Math.max(quality?.longGrassReach ?? 0, FAR_BLADE_REACH);
// THE FADE FROM A TEE INTO THE TALL GRASS (the polish goal; the owner: "a
// better fade into taller grass from the tee boxes on the links course").
// The tiled grass went from short to tall at a hard 10 m from the tee's
// point -- a wall, and not even round the mown shape -- and the long-grass
// colonies ignored tees altogether. Now both ask how far a spot is from the
// nearest mown tee's EDGE (its pad and collar, the shape ground.js paints)
// and fade: nothing tall within `TEE_FADE.clear`, then rising in height and
// in how much of it grows over `TEE_FADE.span`. Decoration only: the ground
// and its lie are as they were. PLACED.
export const TEE_FADE = {clear: 1.2, span: 5.8};
// THE CARRY (round 8 of the far-landscape goal's shared fairways, judged from
// the tee): 0 inside a hole's corridor between its tee and the start of its
// fairway, rising to 1 over `CARRY_EDGE` m outside it. Tall grass there hid
// the fairway the golfer is aiming at. Each hole's carry boxed in the world
// first, so most points cost a few comparisons. Decoration only. PLACED.
export const CARRY_EDGE = 8;
export function carryFade(world) {
 const holes = world.holes.filter(h => !h.range).map(h => {
  const z1 = h.mowStart ?? h.fairwayStart ?? 22, corners = [];
  for (const z of [-30, z1 / 2, z1]) for (const s of [-1, 1]) corners.push(h.toWorld({x: h.center(Math.max(0, z)) + s * (h.width(Math.max(0, z)) + CARRY_EDGE + 4), z}));
  const xs = corners.map(p => p.x), zs = corners.map(p => p.z);
  return {h, z1, minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs)};
 });
 return (x, z) => {
  let f = 1;
  for (const c of holes) {
   if (x < c.minX || x > c.maxX || z < c.minZ || z > c.maxZ) continue;
   const p = c.h.toLocal({x, z});
   if (p.z > c.z1 || p.z < -30) continue;
   const zz = Math.max(0, p.z), out = Math.abs(p.x - c.h.center(zz)) - c.h.width(zz);
   f = Math.min(f, Math.max(0, Math.min(1, out / CARRY_EDGE)));
  }
  return f;
 };
}
export function teeFade(world) {
 const tees = [];
 for (const h of world.holes) for (const t of Object.values(h.tees || {})) {
  const p = teePad(t);
  if (!p) continue;
  tees.push({h, x: t.x, z: p.z, ux: p.ux, uz: p.uz, hz: p.rz * TEE_APRON_SCALE, w: h.toWorld({x: t.x, z: p.z})});
 }
 const hx = TEE_APRON.x, r = TEE_ROUND * TEE_APRON_SCALE, reach = TEE_FADE.clear + TEE_FADE.span;
 return (x, z) => {
  let d = Infinity;
  for (const t of tees) {
   if ((t.w.x - x) ** 2 + (t.w.z - z) ** 2 > (reach + 12) ** 2) continue;
   const l = t.h.toLocal({x, z}), dx = l.x - t.x, dz = l.z - t.z;
   const qa = Math.abs(dx * t.uz - dz * t.ux) - hx + r, qb = Math.abs(dx * t.ux + dz * t.uz) - t.hz + r;
   d = Math.min(d, Math.hypot(Math.max(qa, 0), Math.max(qb, 0)) + Math.min(Math.max(qa, qb), 0) - r);
  }
  if (d === Infinity) return 1;
  const f = Math.min(1, Math.max(0, (d - TEE_FADE.clear) / TEE_FADE.span));
  return f * f * (3 - 2 * f);
 };
}
// THE WATER MIRROR'S TWIN SHAPES (far-woods.js FAR_SHAPES). These were the far
// woods' shapes until the surroundings rework (12 November 2026) replaced the
// far woods with the course's own trees (surround.js, far-trees.js). What
// remains is the low-poly twins the water mirror (water-mirror.js) draws for
// trees reflected in still water, each at unit radius with a flat base at its
// origin.
// Round 2 of the polish goal: a single cone read as a plain spike beside the
// cartoon spruces, and a single lump as a ball: a spruce is two stacked tiers,
// a broadleaf three lumps clustered. Round 6 (frame rate): 20-face lumps.
export function farWoodGeometry(kind){
 // A lump's underside is cut flat (it was squashed into a shallow bowl, whose
 // rim stood off flat ground by a tenth of a grove's width).
 const lump=(x,y,z,s)=>{let g=new T.IcosahedronGeometry(1,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const yy=p.getY(i),k=1+.12*Math.sin(p.getX(i)*5.1+p.getZ(i)*3.7);p.setXYZ(i,p.getX(i)*k*s+x,(yy<-.3?-.3:yy*k)*s+y,p.getZ(i)*k*s+z);}g=mergeVertices(g);return g;};
 let geo;
 if(kind==='spruce'){const a=new T.ConeGeometry(1,.6,7,1).translate(0,-.2,0),b=new T.ConeGeometry(.7,.55,7,1).translate(0,.22,0);geo=mergeGeometries([a,b]);a.dispose();b.dispose();}
 // The three lumps cut on one floor, so each rests on the ground (their own
 // cuts sat 3 cm of a unit apart, the higher two hanging).
 else if(kind==='cluster'||kind==='scrub'){const parts=[lump(0,0,0,1),lump(.55,-.12,.2,.7),lump(-.45,-.1,-.35,.65)];geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());
  const p=geo.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<-.295)p.setY(i,-.295);}
 else if(kind==='cone')geo=new T.ConeGeometry(1,1,6,1);
 // A `dead` far forest's trunks (round 3 of the far landscape, for Haunted
 // Hollow, since removed; kept for bare winter woods): three bare
 // spikes leaning a little apart, each with two broken limbs, on one floor.
 else if(kind==='snags'){const parts=[];for(const [x,z,h,lean] of [[0,0,1,.04],[.42,.2,.78,-.08],[-.3,-.36,.66,.07]]){
   const t=new T.ConeGeometry(.07,h,5,1).translate(0,h/2,0).rotateZ(lean).translate(x,0,z);parts.push(t);
   for(const [y,a] of [[.55,.9],[.72,-1.1]]){const l=new T.ConeGeometry(.025,.3*h,4,1).translate(0,.15*h,0).rotateZ(a).translate(x+Math.sin(-lean)*y*h,y*h,z);parts.push(l);}}
  geo=mergeGeometries(parts);parts.forEach(p=>p.dispose());}
 else geo=lump(0,0,0,1);
 geo.computeBoundingBox();geo.translate(0,-geo.boundingBox.min.y,0);
 const [w,h]=FAR_SHAPES[kind].scale;geo.scale(w,h,w);geo.computeVertexNormals();geo.computeBoundingBox();
 return geo;
}
// A LONG GRASS'S OWN COLOURS (seen 3 November 2026): a family with a season
// table (season-tints.js, the prairie pack's LOOK) wears its own -- tall
// fescue light green the year round, little bluestem blue-green and copper in
// autumn -- which never reached the game: every family took the landscape's
// one leaf and accent, so the transition zone's fescue was autumn orange in
// July and no prairie turned. The older families have no table and keep the
// landscape's. `bloomHeads`: a field in flower, the landscape's accent stays.
// The table's colours straight read as teal clumps under candy-pink heads on
// the game's warm rough (the first picture), so each is drawn part of the way
// to the landscape's. PLACED by eye: GRASS_OWN of the family's own.
const GRASS_OWN=.55;
// `green`: how far this landscape's rough is green in this season (seasons.js
// GREEN): the long grass goes with it, at half that, or a green rough stood
// full of straw tussocks.
export const grassLook=(rec,family,season,green=0)=>{const own=SEASON_TINTS[family]?.[season],mix=(a,b)=>new T.Color(b).lerp(new T.Color(a),GRASS_OWN),rich=new T.Color(RICH);
 const leaf=own?.leaf?mix(own.leaf,rec.leaf):new T.Color(rec.leaf);
 const accent=own?.accent&&!rec.bloomHeads?mix(own.accent,rec.accent):new T.Color(rec.accent);
 return {leaf:leaf.lerp(rich,green*.5),accent:rec.bloomHeads?accent:accent.lerp(rich,green*.5)};};
// EACH LONG-GRASS FAMILY'S LOOK ON THIS VIEW: grassLook in the season, with
// the spring native's extra green, cured in a snowy winter where the family
// has no winter of its own -- what the clump models were painted (addLongGrass)
// and, since stage C, the carpet's family stands and colonies (floor.js
// FAMILIES). A Map of family to {leaf, accent} (THREE colours).
function familyLooks(view){
 const w=view.world,rec=biomeOf(w.settings.biome).longGrass,season=seasonOfView(view),out=new Map();
 if(!rec)return out;
 // And a family a carpet record names on a ground of its own (the last five:
 // Southern Pines' wiregrass, the bunch grass, on its waste), in the
 // landscape's colours as grassLook gives any family.
 const named=Object.values(carpetOf(biomeOf(w.settings.biome))?.kinds??{}).map(k=>KINDS[k.key]?.family).filter(f=>f&&!rec.families.some(([g])=>g===f));
 for(const [family] of [...rec.families,...[...new Set(named)].map(f=>[f])]){
  const cured=view.snowTops&&!SEASON_TINTS[family]?.winter,look=grassLook(rec,family,season,Math.min(1,roughGreen(w.settings.biome,season)+(season==='spring'?w.bio.springNative??0:0)));
  if(cured){look.leaf=new T.Color(curedInWinter(`#${look.leaf.getHexString(T.SRGBColorSpace)}`));look.accent=new T.Color(curedInWinter(`#${look.accent.getHexString(T.SRGBColorSpace)}`));}
  out.set(family,look);
 }
 return out;
}
// NO CLUMP A FAN (seen 3 November 2026): a model is scaled by its height, and
// Blender_TallFescue_2's arching blades barely rise (radius 3.3 times its
// height): at 0.9 m tall it lay six metres across. Squeezed in to this many
// times its height. PLACED: just past Bunch_1, the widest that read right.
const GRASS_WIDEST=1.6;
// THE PAINT UNDER A BLADE, for the carpet (addNearbyGrass) and the long
// grass on a carpet landscape (addLongGrass) alike: `paintAt` the rough's or
// native's paint at a spot as the ground paints it before light (floor.js
// roughPaint; PROJECT_HANDOFF *THE CARPET'S ROOT IS THE PAINT'S COLOUR*),
// `mean` the rough's starting tint, `accent` the carpet fescue's tip colour
// (the first long-grass family's). Built once a course (addVegetation clears
// it): the relief field is a pass over the whole ground grid.
//
// THE REVIEW'S FIXES (30 November 2026). `shareAt` the native ground's share
// of the paint at a spot, which blends over the band the ground's paint
// blends across (floor.js wildSoft), so `paintAt` mixes the rough's base and
// the native's by it rather than switching at the lie's line. The shade is
// the cover texture's own (`groundOcclusion.all`, houses too: a blade by a
// house was up to 40% lighter than the ground under it). `tipFor` a kind's tip
// ratio against the base of the ground it grows on (floor.js tipGroups).
// `reads()` what the paint was last read from, and `moved()` whether that has
// since changed enough to paint again (floor.js paintMoved; addNearbyGrass
// repaints the tiles, `repaints` the colonies and far blades).
// Not copied: the spring bloom's flecks (ground.js THE SPRING BLOOM IN THE
// ROUGH) -- flowers painted on the ground between the blades; a blade tinted
// toward a flower's colour would be pastel grass, not a flower.
function carpetPainter(view){
 if(view.carpetPainter)return view.carpetPainter;
 const w=view.world,bio=biomeOf(w.settings.biome),terrainMat=view.terrain?.material,tint=terrainMat?.userData?.bake?.rough??turfGrade(w.bio.rough),cueOf=terrainMat?.userData?.cues;
 const gt={...GROUND_TINT,...(({...bio,...(w.bio||{})}).groundTints||{})};
 // Native grass is painted its own tint in tussock streaks that average
 // about 0.95 of it (ground.js groundPaint).
 const native=new T.Color(gt.native).multiplyScalar(.946);
 const relief=w.groundGrid?localReliefField(w.groundGrid):null,occBake=view.groundOcclusion,occ=occBake&&{...occBake,occ:occBake.all??occBake.occ};
 // The native ground's channel of the wild field (landforms.js), and its gate.
 const lf=w.landform,wild=w.wild,ch=lf&&wild?['a','b','c'].find(k=>lf.kinds?.[k]==='native'&&wild[k]):null,gate=ch?lf.gates?.[ch]:null;
 // THE GATE'S DISTANCE, FROM A COARSE GRID (G, 30 November 2026): the
 // distance to the nearest hole's corridor, asked per blade, was 2
 // microseconds a call -- 1.4 s of Seaside's load on High, whose native
 // ground is most of its rough. Asked instead at the corners of `DGRID`-metre
 // cells as they are first needed, and read between them bilinearly. Measured
 // against the exact share over 200,000 spots of rough and native ground on
 // Seaside, Parkland and Hawaii (RESEARCH.md, *The ground you stand on*): the
 // mean error a few ten-thousandths of the share, one spot in 2,000 off by
 // more than .05 (where two corridors' nearest distances meet), the colour
 // moved 0.055 at most (linear). Seaside's load 0.4 s rather than 1.6 s on
 // the owner's PC. PLACED: 4 m.
 // (Built wherever there is a field, not only a native channel: the last
 // five's third grounds read it too, groundShareAt. Filled lazily, so a
 // landscape that asks nothing pays nothing.)
 const DGRID=4,gx=wild?Math.ceil(2*wild.ex/DGRID)+2:0,gz=wild?Math.ceil(2*wild.ez/DGRID)+2:0,dgrid=wild?new Float32Array(gx*gz).fill(NaN):null;
 const dCorner=(i,j)=>{const k=j*gx+i;let d=dgrid[k];if(d!==d){d=dgrid[k]=w.nearest(i*DGRID-wild.ex,j*DGRID-wild.ez).d;}return d;};
 const dAt=(x,z)=>{const fx=(x+wild.ex)/DGRID,fz=(z+wild.ez)/DGRID,i=Math.max(0,Math.min(gx-2,Math.floor(fx))),j=Math.max(0,Math.min(gz-2,Math.floor(fz))),tx=fx-i,tz=fz-j;
  return (dCorner(i,j)*(1-tx)+dCorner(i+1,j)*tx)*(1-tz)+(dCorner(i,j+1)*(1-tx)+dCorner(i+1,j+1)*tx)*tz;};
 const shareAt=(x,z,surface,exact=false)=>{
  if(surface!=='rough'&&surface!=='native')return 0;
  const lie=surface==='native'?1:0;
  if(!ch||Math.abs(x)>=wild.ex||Math.abs(z)>=wild.ez)return lie;
  const v=wildAt(wild,ch,x,z);
  if(v<=.34)return lie;
  const raw=v*wildGate(exact?w.nearest(x,z).d:dAt(x,z),gate);
  // Rough although its field says native: held rough by water, as the
  // ground's paint is (WILD_WATER), so painted rough -- asked exactly, as the
  // grid's distance can carry a spot just inside the line over it. Native
  // ground is at least half native, whatever the grid says.
  if(!lie&&raw>=.5){if(exact)return 0;const e=v*wildGate(w.nearest(x,z).d,gate);return e>=.5?0:wildSoft(e);}
  return lie?Math.max(.5,wildSoft(raw)):wildSoft(raw);
 };
 // A third ground's share of the paint at a spot (the last five), as the
 // ground shader blends it over the rough: its channel's field (none for the
 // `floor` slot, whose share is its gate alone) times its gate on the
 // distance to the nearest hole, through wildSoft. Held to at least .5 on the
 // ground itself and under .5 off it, as `shareAt` holds native. A built
 // course has no field: its lie.
 const chOf=g=>lf?['a','b','c','floor'].find(k=>lf.kinds?.[k]===g&&(k==='floor'||wild?.[k])):null;
 const groundShareAt=(x,z,ground,surface)=>{
  const lie=surface===ground?1:0,c=chOf(ground);
  if(!c||!wild||Math.abs(x)>=wild.ex||Math.abs(z)>=wild.ez||(surface!=='rough'&&surface!==ground))return lie;
  const gate3=lf.gates?.[c],v=c==='floor'?1:wildAt(wild,c,x,z);
  if(v<=.34&&c!=='floor')return lie;
  const s=wildSoft(v*wildGate(dAt(x,z),gate3));
  return lie?Math.max(.5,s):Math.min(.49,s);
 };
 const field=(x,z)=>{
  if(!relief)return 0;const g=w.groundGrid,fx=(x+g.halfX)/g.dx,fz=(z+g.halfZ)/g.dz;
  const i=Math.max(0,Math.min(relief.w-2,Math.floor(fx))),j=Math.max(0,Math.min(relief.h-2,Math.floor(fz))),tx=Math.max(0,Math.min(1,fx-i)),tz=Math.max(0,Math.min(1,fz-j)),f=relief.field,W=relief.w;
  return (f[j*W+i]*(1-tx)+f[j*W+i+1]*tx)*(1-tz)+(f[(j+1)*W+i]*(1-tx)+f[(j+1)*W+i+1]*tx)*tz;
 };
 const shadeAt=(x,z)=>{
  if(!occ)return 0;const fx=(x/occ.ex+1)*.5*occ.Sx-.5,fz=(z/occ.ez+1)*.5*occ.Sz-.5,i=Math.floor(fx),j=Math.floor(fz),tx=fx-i,tz=fz-j;
  const o=(a,b)=>a<0||b<0||a>=occ.Sx||b>=occ.Sz?0:occ.occ[b*occ.Sx+a];
  return (o(i,j)*(1-tx)+o(i+1,j)*tx)*(1-tz)+(o(i,j+1)*(1-tx)+o(i+1,j+1)*tx)*tz;
 };
 const cue=(k,d)=>cueOf?.[k]?.value??d;
 // What the paint reads that can change after a course is built: the
 // Graphics panel's cues, the colour lab's rough, the sun's bearing.
 const reads=()=>{const sun=cue('sunDir',null);return {relief:cue('cueRelief',1),slope:cue('cueSlope',1),patches:cue('cuePatches',.6),shade:cue('cueShade',.6),r:tint.r,g:tint.g,b:tint.b,nr:native.r,ng:native.g,nb:native.b,sunX:sun?.x??-.6,sunZ:sun?.z??-.5};};
 let now=reads();
 const base=[0,0,0],out3=[0,0,0],spot={x:0,z:0,relief:0,nx:0,ny:1,nz:0,sunX:0,sunZ:0,occ:0};
 // THE THIRD GROUNDS (the last five, 30 November 2026): hardpan and waste,
 // whose paint is the ground shader's tint for them (ground.js groundTints, in
 // the round's season) times their pattern's tone at the spot (floor.js
 // groundTone), run through the rough's path as the shader runs it. `ground3`
 // names one, `share3` its share of the paint there (groundShareAt).
 const tints3=groundTints({...bio,...(w.bio||{})}),third={hardpan:tints3.hardpan,waste:tints3.waste};
 // `share` the native ground's share there (shareAt), 0 rough to 1 native.
 const paintAt=(x,z,n,share,out,ground3=null,share3=0)=>{
  const s=share||0;
  base[0]=tint.r+(native.r-tint.r)*s;base[1]=tint.g+(native.g-tint.g)*s;base[2]=tint.b+(native.b-tint.b)*s;
  if(ground3&&share3>0){const c=third[ground3],t=groundTone(ground3,x,z);base[0]+=(c.r*t-base[0])*share3;base[1]+=(c.g*t-base[1])*share3;base[2]+=(c.b*t-base[2])*share3;}
  spot.x=x;spot.z=z;spot.relief=field(x,z);spot.nx=n.x;spot.ny=n.y;spot.nz=n.z;spot.sunX=now.sunX;spot.sunZ=now.sunZ;spot.occ=shadeAt(x,z);
  const c=roughPaint(base,spot,now,out3);
  return out.setRGB(c[0],c[1],c[2]);
 };
 // The `accent` kinds' tip (Seaside's rough fescue): the leading long-grass
 // family's accent in the season. (Stage B's record `accent`, which replaced
 // it on four landscapes, went with stage C.)
 const lg=bio.longGrass,season=seasonOfView(view),look=lg?grassLook(lg,lg.families[0][0],season,roughGreen(w.settings.biome,season)):null;
 const accent=look?.accent??new T.Color('#d8c27a');
 // The families' looks (familyLooks), as linear [r, g, b], for a family's
 // stand (floor.js tipRatio, `tip: 'family'`).
 const looks=new Map([...familyLooks(view)].map(([f,l])=>[f,{leaf:[l.leaf.r,l.leaf.g,l.leaf.b],accent:[l.accent.r,l.accent.g,l.accent.b]}]));
 // A kind's tip ratio on a ground: against that ground's own base colour; a
 // family's at `t` along its leaf-to-accent run (the middle when not given).
 const tipFor=(kind,ground,t)=>{const m=ground==='native'?native:third[ground]??tint,k=KINDS[kind];return tipRatio(k,[m.r,m.g,m.b],k.tip==='family'?looks.get(k.family)??{leaf:[accent.r,accent.g,accent.b],accent:[accent.r,accent.g,accent.b]}:[accent.r,accent.g,accent.b],t);};
 // Every geometry made with a tip, to be rewritten when the rough's tint moves.
 const tipped=[];
 // The two grounds' base colours, for the colonies' shader (floor.js
 // COLONY_COLOUR_GLSL: what the paint did to the base there); kept in step
 // with the colour lab's rough on a repaint.
 const bases={value:[new T.Vector3(),new T.Vector3()]},syncBases=()=>{bases.value[0].set(tint.r,tint.g,tint.b);bases.value[1].set(native.r,native.g,native.b);};
 syncBases();
 // The native channel's raw field at a spot, or -1 off it: a cheap first look
 // before `shareAt` (addGroundCover's native patches; shareAt is 0 below .34).
 const nativeField=ch?(x,z)=>Math.abs(x)<wild.ex&&Math.abs(z)<wild.ez?wildAt(wild,ch,x,z):-1:null;
 // NATIVE GROUND UNDER A STAND (floor.js nativeUnder, underRatio; ground.js
 // nativeFar): the native base this painter paints roots with goes the
 // landscape's `under` share toward its stand's family's leaf, as the ground
 // shader's does at every distance (the same ratio, set on its uniform here),
 // so roots still match. And as the carpet thins, from where its thinning
 // starts to its fade's end and from its own centre (the same Vector2 as
 // `floorFocus`), the ground goes NATIVE_LOOK.cover of the way further to
 // what the stand's blades show from above (floor.js standSeen), so near and
 // far average alike and no tier needs a far stand. A built course has no
 // field and a landscape without a stand no record: both ratios stay 1.
 // THE PAINT IS THE LANDSCAPE'S (p7; floor.js NATIVE_CAP): `under` and the
 // far tint are each landscape's record's, held under the cap by
 // tests/carpet-wiring.test.mjs, but for the owner's green (floor.js
 // OWNER_TINTED, p8).
 const fnF=floorOf(bio,'native'),fnK=fnF?.key?.endsWith(':stand')?KINDS[fnF.key]:null,nf=terrainMat?.userData?.nativeFar;
 const nativePalette=[native.r,native.g,native.b];
 if(fnK&&looks.has(fnK.family)){
  const look=looks.get(fnK.family),u=underRatio(nativePalette,look.leaf,nativeUnder(bio));
  native.setRGB(native.r*u[0],native.g*u[1],native.b*u[2]);syncBases();now=reads();
  const r=standSeen(fnK,[native.r,native.g,native.b],look,nativeFarShare(bio));
  if(nf){
   view.floorFocus??={value:new T.Vector2()};nf.focus.value=view.floorFocus.value;nf.under.value.set(u[0],u[1],u[2]);
   const ft=floorTier(view.quality);
   nf.tint.value.set(r[0],r[1],r[2]);nf.fade.value.set(Math.min(THIN.near,ft.fade[0]*.6),ft.fade[0],ft.fade[1],THIN.far);
  }
 }
 const painter={paintAt,shareAt,groundShareAt,tipFor,accent,looks,tipped,bases,nativeField,nativePalette,version:0,repaints:[],
  // True, and the reading taken again, when the paint has moved (floor.js paintMoved).
  refresh(){const next=reads();if(!paintMoved(now,next))return false;now=next;painter.version++;syncBases();for(const t of tipped)writeTip(t.geo,(v=>tipFor(t.kind,t.ground,v)));return true;}};
 return view.carpetPainter=painter;
}
// A geometry's vertex colours: the tip's colour over the root's (floor.js
// tipRatio). `tip` a ratio, or (a family's stand) a function of each vertex's
// leaf-to-accent share (`userData.mix`) giving its ratio.
function writeTip(geo,tip){
 const shade=geo.userData.shade,mix=geo.userData.mix,c=geo.attributes.color,fixed=typeof tip==='function'&&!mix?tip():tip;
 // The root over the paint: 1 but where the native look darkens it (floor.js NATIVE_LOOK.rootDark).
 // A head's shade toward its base (floor.js carpetBlades `dim`), on a stand's.
 // And each blade's own brightness (floor.js bladeSpread, THE ROUGH'S CONTRAST),
 // here so a repaint keeps it; bladeRamp's root carries it too (bladeRampOf).
 const D=geo.userData.rootDark??1,dim=geo.userData.dim,spread=geo.userData.spread;
 let last=NaN,ratio=fixed;
 for(let i=0;i<shade.length;i++){
  if(typeof fixed==='function'&&mix[i]!==last){last=mix[i];ratio=fixed(last);}
  const s=(dim?dim[i]:1)*(spread?spread[i]:1);
  c.setXYZ(i,(D+(ratio[0]-D)*shade[i])*s,(D+(ratio[1]-D)*shade[i])*s,(D+(ratio[2]-D)*shade[i])*s);
 }
 c.needsUpdate=true;
}
// A kind's patch as a geometry (floor.js carpetBlades): every normal up (the
// instance stands it square to the ground, so the ground's light falls on it),
// the tip's colour over the root's in the vertex colour, the kind's ratio
// against the base of `ground`, the ground it grows on (the review: a gold
// native root took the green rough's ratio and went orange at the tip).
// (The colonies, which shrink each blade toward its own root, have their own
// geometry since stage C: colonyGeometry below.) A family's stand (floor.js FAMILIES) tips each blade its own way along the
// family's leaf-to-accent run (`userData.mix`).
function bladeGeometry(name,seed,painter,ground){
 const blades=carpetBlades(name,seed),{position,shade,mix,hide,dim,root}=blades,n=shade.length,normals=new Float32Array(n*3),spread=bladeSpread(KINDS[name],blades);
 for(let i=0;i<n;i++)normals[i*3+1]=1;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(position,3));geo.setAttribute('normal',new T.BufferAttribute(normals,3));geo.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));
 // Each vertex's blade root (floor.js carpetBlades `root`): the lane to the
 // camera lowers each blade toward its own root, the patch's footprint whole (p7).
 geo.setAttribute('bladeRoot',new T.Float32BufferAttribute(root,3));
 // The ramp, the heads' share and the root's darkening (floor.js bladeRampOf):
 // on every carpet geometry, the lawn's too (its ramp 1: drawn as before).
 geo.setAttribute('bladeRamp',new T.BufferAttribute(bladeRampOf(KINDS[name],shade,hide,spread),4));
 geo.userData.shade=shade;geo.userData.rootDark=KINDS[name]?.rootDark??1;if(KINDS[name]?.tip==='family')geo.userData.mix=mix;if(spread)geo.userData.spread=spread;
 if((KINDS[name]?.ramp??1)>1&&KINDS[name]?.head)geo.userData.dim=dim;
 writeTip(geo,t=>painter.tipFor(name,ground,t));painter.tipped.push({geo,kind:name,ground});
 return geo;
}
// THE RAMP AND THE HEADS' SHARE ON A BLADE MATERIAL (floor.js NATIVE_LOOK,
// bladeRampOf, RAMP_FRAGMENT): every geometry it draws carries `bladeRamp`.
// `root` the GLSL for the paint at the root (the instance colour, or the
// colonies' unpacked paint, which they set in their own colour code: null).
// `show` a GLSL float, 1 where this patch shows its heads (headShowGlsl), or
// null: a stem and its head are shrunk to the patch's root where it is 0.
function rampMaterial(material,root='instanceColor',show=null,tag=''){
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey;
 material.customProgramCacheKey=()=>key.call(material)+'-ramp'+tag;
 material.onBeforeCompile=shader=>{compile(shader);
  let v=patchShader(shader.vertexShader,'#include <common>','#include <common>\n'+RAMP_VERTEX_DECL,'the ramp');
  if(root)v=patchShader(v,'#include <color_vertex>',`#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n${rampVertex(root)}\n#else\n${rampVertex('vec3(1.)')}\n#endif`,'the ramp');
  if(show)v=patchShader(v,'mvPosition=modelViewMatrix*mvPosition;',`{vec3 headAt=instanceMatrix[3].xyz;mvPosition.xyz=headAt+(mvPosition.xyz-headAt)*mix(1.,${show},bladeRamp.z);}mvPosition=modelViewMatrix*mvPosition;`,'the heads');
  shader.vertexShader=v;
  shader.fragmentShader=patchShader(patchShader(shader.fragmentShader,'#include <common>','#include <common>\n'+RAMP_FRAGMENT_DECL,'the ramp'),'#include <color_fragment>',RAMP_FRAGMENT,'the ramp');};
 return material;
}
// The native look's drift (floor.js NATIVE_LOOK), and whether a ground's
// floor is a lawn-rough landscape's native stand (floor.js standKind), the
// only ground it moves.
const DRIFT=NATIVE_LOOK.drift,isStand=f=>!!f?.key?.endsWith(':stand');
// A family's colony patch as a geometry (floor.js colonyKind, carpetBlades):
// every normal up, each vertex's colour the family's own -- its blade's tip
// along the leaf-to-accent run, a head's the accent -- for the colonies'
// shader to run from the paint at the root (floor.js COLONY_COLOUR_GLSL);
// `bladeRoot` each vertex's blade root, its y 1 on a head (the bloom's).
// `tone` the landscape's own {gain, sat} over the kind's body, heads included
// (floor.js carpetOf `colonyTone`: Northern Woods' copper-brown, p8).
function colonyGeometry(kind,seed,look,tone=null){
 const {position,shade,root,mix,head,dim}=carpetBlades(kind,seed),n=shade.length,normals=new Float32Array(n*3),colour=new Float32Array(n*3);
 const L=[look.leaf.r,look.leaf.g,look.leaf.b],A=[look.accent.r,look.accent.g,look.accent.b],k=KINDS[kind];
 // A stand landscape's colony (floor.js COLONY_LOOK, COLONY_BODY): its own
 // head colour, shaded toward the head's base, and a body darker and richer
 // than the leaf. Stage C's kind (Seaside) has none of these.
 const H=k.headColour??A,body=k.body&&tone?{...k.body,gain:k.body.gain*tone.gain,sat:k.body.sat*tone.sat,head:tone.gain}:k.body,lum=c=>.3*c[0]+.59*c[1]+.11*c[2];
 for(let i=0;i<n;i++){
  normals[i*3+1]=1;
  let c=head[i]?H:familyColour({leaf:L,accent:A},mix[i]);
  if(body&&!head[i]){const l=lum(c);c=c.map(v=>Math.max(0,(l+(v-l)*body.sat)*body.gain));}
  if(body&&head[i])c=c.map(v=>v*dim[i]*(body.head??1));
  colour[i*3]=c[0];colour[i*3+1]=c[1];colour[i*3+2]=c[2];
  root[i*3+1]=head[i];
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(position,3));geo.setAttribute('normal',new T.BufferAttribute(normals,3));geo.setAttribute('color',new T.BufferAttribute(colour,3));
 geo.setAttribute('bladeRoot',new T.Float32BufferAttribute(root,3));
 // The ramp (floor.js bladeRampOf; the colony kind's `ramp`, NATIVE_LOOK.colonyRamp).
 geo.setAttribute('bladeRamp',new T.BufferAttribute(bladeRampOf(KINDS[kind],shade,null),4));
 geo.userData={kind,mix,head,dim};
 return geo;
}
// The tip groups of a landscape's patch kinds on its grounds (floor.js
// tipGroups): `kindOf(ground)` the kind a ground grows (the carpet's, or a
// colony's patch). Returns {groups: [{kind, ground}], of: {ground: index}}.
function tipGroupsOf(painter,grounds,kindOf){
 // A kind that asks for one mesh on every ground (floor.js KINDS.scrub
 // `oneMesh`: Desert Mountain's rough and hardpan) takes the first ground's
 // ratio on all of them, so they share a geometry and a draw a tile; its
 // roots are still each ground's own paint.
 const first=new Map();
 const entries=grounds.map(g=>{const k=kindOf(g),own=k&&KINDS[k]?.oneMesh?(first.get(k)??(first.set(k,g),g)):g;return {key:g,kind:k,ratio:k?painter.tipFor(k,own):null};}).filter(e=>e.kind);
 const {groups,of}=tipGroups(entries);
 return {groups:groups.map((gr,i)=>({kind:gr.kind,ground:entries.find(e=>of[e.key]===i).key})),of};
}
// THE COLONIES ON A CARPET LANDSCAPE (floor.js COLONY; step 2, stage A): one
// patch of the carpet's blades a clump, in place of the clump models. The
// carpet's material (toon, instance colours, lit as the ground, the gust's
// waves at the carpet's .3), with today's sink at the tier's reach and the
// carpet's clearance round the ball and its lane -- each blade shrunk toward
// its OWN root, so a blade the wind pushed does not lie as a streak; in the
// lane only as low as the eye's line to the ball needs (floor.js laneCap, p8;
// it was each blade to 20%, and the aim's line shrank them too: gone, p8). None of the carpet's fade or thinning round the ball:
// the colonies stand course-wide, and nothing may start or stop at a radius
// from the player (the owner, PIECE-1-PLAN).
// STAGE C: each clump's colour is worked out here (floor.js
// COLONY_COLOUR_GLSL, in place of three's `color_vertex`): its family's own
// in the geometry, the paint at its root, its bloom and variation carried in
// the instance colour. `bases` the painter's two ground bases, `bloom` the
// landscape's bloom colours this season (up to PACK.bloom).
function colonyMaterial(view,reach,bases,bloom){
 view.floorClear??={value:new T.Vector4(1e6,0,1e6,0)};
 // The ramp (floor.js NATIVE_LOOK.colonyRamp): its root the unpacked paint,
 // set in the colonies' colour code.
 const m=rampMaterial(groundLit(windMaterial(new T.MeshToonMaterial({color:'#ffffff',side:T.DoubleSide,vertexColors:true,gradientMap:toonRamp(view)}),view,.3,true)),null,null,'-colony');
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey,sink=reach?`(1.-smoothstep(${(reach*.6).toFixed(1)},${reach.toFixed(1)},distance(colonyAt.xz,cameraPosition.xz)))`:'1.';
 const blooms={value:Array.from({length:PACK.bloom},(_,i)=>{const c=new T.Color(bloom?.[Math.min(i,bloom.length-1)]??'#ffffff');return new T.Vector3(c.r,c.g,c.b);})};
 m.customProgramCacheKey=()=>key.call(m)+'-colony-c'+reach;
 m.onBeforeCompile=shader=>{compile(shader);shader.uniforms.floorClear=view.floorClear;shader.uniforms.colonyBase=bases;shader.uniforms.colonyBloom=blooms;
  shader.vertexShader=patchShader(patchShader(patchShader(shader.vertexShader,'#include <common>',`#include <common>\nattribute vec3 bladeRoot;uniform vec4 floorClear;uniform vec3 colonyBase[2];uniform vec3 colonyBloom[${PACK.bloom}];\n`+CLEAR_GLSL,'the colonies'),
   '#include <color_vertex>',COLONY_COLOUR_GLSL,'the colonies\' colour'),
   'mvPosition=modelViewMatrix*mvPosition;',`vec3 colonyAt=instanceMatrix[3].xyz,bladeAt=(instanceMatrix*vec4(bladeRoot.x,0.,bladeRoot.z,1.)).xyz;mvPosition.xyz=bladeAt+(mvPosition.xyz-bladeAt)*(${sink}*floorLaneHeight(bladeAt,cameraPosition,floorClear,length(instanceMatrix[1].xyz)));mvPosition=modelViewMatrix*mvPosition;`,'the colonies');};
 return m;
}
function addLongGrass(view){
 const {world}=view,rec=biomeOf(world.settings.biome).longGrass,offDrive=onDrive(world.homes);
 view.longGrassSpots=[];view.longGrassDrawn=null;
 if(!rec)return;
 // On a carpet landscape the clumps are patches of one-triangle blades (COLONY
 // above), each its own family's colony shape (stage C: floor.js colonyKind).
 // A shape's matrices, colours and codes, a family's shapes (`cells`).
 const carpetBio=carpetOf(biomeOf(world.settings.biome))?biomeOf(world.settings.biome):null;
 const colony=carpetBio?{painter:carpetPainter(view),cells:{},normal:new T.Vector3(),tilt:new T.Quaternion(),colour:new T.Color(),packed:[0,0,0]}:null;
 const colonyCount=()=>Object.values(colony.cells).reduce((s,shapes)=>s+shapes.reduce((n,c)=>n+c.matrices.length,0),0);
 const byTee=teeFade(world),carry=carryFade(world);
 const group=new T.Group();group.name='Long grass';view.group.add(group);
 const rng=random(world.seed+':longgrass'),dummy=new T.Object3D();dummy.rotation.order='YXZ';
 // Each family's look (familyLooks: the season, spring's extra green, the
 // winter's curing), as the models were painted.
 const looks=familyLooks(view);
 const kinds=rec.families.map(([family,weight,height])=>({family,models:familyModels(family),weight,height:height*(view.snowTops?SNOW_GRASS_HEIGHT:1),look:looks.get(family)})).filter(k=>k.models.length);
 if(!kinds.length)return;
 const total=kinds.reduce((n,k)=>n+k.weight,0),pickKind=()=>{let r=rng()*total;for(const k of kinds){r-=k.weight;if(r<=0)return k;}return kinds[kinds.length-1];};
 const entries=[];
 // The landscape's bloom in the heads, colony by colony, so it lies in drifts
 // and reads from far off (no new mesh: the same tufts, painted).
 const bloom=bloomIn(biomeOf(world.settings.biome).key,seasonOfView(view));
 const colonies=Math.round(rec.count*(view.quality?.grass??1)),spots=view.longGrassSpots;
 for(let tries=0,made=0;made<colonies&&tries<colonies*6;tries++){
  const cx=(rng()-.5)*world.halfX*2,cz=(rng()-.5)*world.halfZ*2;
  // Drifts: a broad wave the colonies gather in, so the long grass lies in
  // swathes with open ground between, as it does in life.
  const drift=.5+.5*Math.sin(cx/53+Math.sin(cz/71)*1.7)*Math.cos(cz/47-Math.sin(cx/89));
  if(rng()>drift*drift)continue;
  if(world.nearest(cx,cz).d<rec.near)continue;
  const kind=pickKind(),n=8+Math.floor(rng()*7);
  const head=bloom&&spotHash(cx,cz)<bloom.amount*BLOOM_HEADS?new T.Color(bloom.colours[Math.floor(spotHash(cz,cx)*bloom.colours.length)]):kind.look.accent;
  // The same choice for a carpet colony's heads, as a number its shader reads
  // (floor.js PACK): 0 the family's accent, else 1 + the bloom colour's index.
  const bloomCode=bloom&&spotHash(cx,cz)<bloom.amount*BLOOM_HEADS?1+Math.min(PACK.bloom-1,Math.floor(spotHash(cz,cx)*bloom.colours.length)):0;
  // Where a colony of four clumps or more stands, for a capture's camera
  // (tools/capture/overhaul.mjs `colony-eye`); on the view, not the world.
  const planted=entries.length+(colony?colonyCount():0);
  for(let k=0;k<n;k++){
   const a=rng()*6.28,r=Math.sqrt(rng())*COLONY.spread,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,at=world.surface(x,z);
   if(!allows(at,'grass')||offDrive(x,z)||onShoreBank(world,x,z,false))continue;
   // By a tee: thinner and shorter toward its mown edge, none at it.
   // And out of a tee's carry (carryFade).
   const fade=Math.min(byTee(x,z),carry(x,z));if(fade<1&&rng()>Math.pow(fade,.7))continue;
   const model=kind.models[Math.floor(rng()*kind.models.length)],u=rng(),h=kind.height*(.75+u*.5)*(.35+.65*fade);
   dummy.position.set(x,world.height(x,z),z);
   dummy.rotation.set((rng()-.5)*.08,rng()*6.28,(rng()-.5)*.08);
   const squeeze=Math.min(1,GRASS_WIDEST/modelRadius(model));
   dummy.scale.set(h*(.9+rng()*.3)*squeeze,h,h*(.9+rng()*.3)*squeeze);
   dummy.updateMatrix();
   // The clump's own tint: drawn here on both paths (the models' leaf and
   // head varied; the carpet's colonies keep the leaf's lightness draw as
   // their variation, floor.js PACK).
   const th=rng(),ts=rng(),tl=rng(),tint=kind.look.leaf.clone().offsetHSL((th-.5)*.03,(ts-.5)*.1,(tl-.5)*.08);
   const accent=head.clone().offsetHSL(0,(rng()-.5)*.08,(rng()-.5)*.08);
   // Every draw above is made on either path, so the colonies and their
   // clumps stand where they stood. The carpet's patch keeps the model's turn
   // and its two widths (over the squeeze, which was the model's own), stands
   // square to the ground (its normal from the heights .4 m either side, as
   // the carpet's), is mirrored and shaped by a hash of where it stands, and
   // takes the paint at its root, varied as the carpet's patches are. Its
   // shape is its family's (floor.js colonyKind), no narrower than a clump
   // COLONY.seen tall (colonyFoot: the short families were not found).
   if(colony){
    // Not shrunk away from pine straw as the carpet is: tried in the tuning
    // round, it dropped 16% of Lowcountry's clumps (they stood on straw as the
    // models did), and the colonies keep 0.9.24's places and counts.
    const c=colony,patch=KINDS[colonyKindFor(kind.family,view.quality,carpetOf(carpetBio))],hc=colonyHeight(kind.height,u,fade,r),q=colonyFoot(patch,hc),y=world.height(x,z);
    c.normal.set(world.height(x-.4,z)-world.height(x+.4,z),.8,world.height(x,z-.4)-world.height(x,z+.4)).normalize();
    dummy.quaternion.setFromAxisAngle(UP,dummy.rotation.y).premultiply(c.tilt.setFromUnitVectors(UP,c.normal));
    dummy.position.set(x,y,z);
    dummy.scale.set(q*dummy.scale.x/(h*squeeze)*(spotHash(z,x)<.5?-1:1),hc,q*dummy.scale.z/(h*squeeze));
    dummy.updateMatrix();
    // The landscape's shape count (floor.js carpetOf `shapes`, COLONY.variants unless its record says).
    const nShapes=carpetOf(carpetBio).shapes,shapes=c.cells[kind.family]??=Array.from({length:nShapes},()=>({matrices:[],colours:[],shares:[],codes:[]}));
    const cell=shapes[Math.min(nShapes-1,Math.floor(spotHash(x+.37,z-.61)*nShapes))];
    // The paint at its root, the rough's and the native's mixed as the
    // ground's paint mixes them there (carpetPainter shareAt), carrying the
    // clump's heads and variation (floor.js packColony); kept for a repaint.
    const share=c.painter.shareAt(x,z,at);
    cell.matrices.push(dummy.matrix.clone());cell.shares.push(share);cell.codes.push(bloomCode,tl);
    c.painter.paintAt(x,z,c.normal,share,c.colour).multiplyScalar(colonyValue(x,z));
    const p=packColony([c.colour.r,c.colour.g,c.colour.b],bloomCode,share,tl,c.packed);
    cell.colours.push(new T.Color(p[0],p[1],p[2]));
    // A SATELLITE CLUMP (floor.js NATIVE_LOOK.satellite; the full kind, from
    // Medium up): beside a share of clumps, by hashes of where the clump
    // stands -- no draw from the stream, so nothing else moves -- a second,
    // a little shorter, 0.45-0.85 m off, where the ground allows long grass.
    if(patch.satellite&&spotHash(x*1.7+3.1,z*1.3-2.2)<patch.satellite){
     const sa=spotHash(z+9.1,x-4.4)*6.28,sr=.45+.4*spotHash(x-7.7,z+1.9),sx=x+Math.cos(sa)*sr,sz=z+Math.sin(sa)*sr,sat=world.surface(sx,sz);
     if(allows(sat,'grass')&&!offDrive(sx,sz)&&!onShoreBank(world,sx,sz,false)&&Math.min(byTee(sx,sz),carry(sx,sz))>=fade){
      const ss=c.painter.shareAt(sx,sz,sat);
      dummy.position.set(sx,world.height(sx,sz),sz);dummy.rotateY(sa);dummy.scale.multiplyScalar(.85);dummy.updateMatrix();
      cell.matrices.push(dummy.matrix.clone());cell.shares.push(ss);cell.codes.push(bloomCode,tl);
      c.painter.paintAt(sx,sz,c.normal,ss,c.colour).multiplyScalar(colonyValue(sx,sz));
      const ps=packColony([c.colour.r,c.colour.g,c.colour.b],bloomCode,ss,tl,c.packed);
      cell.colours.push(new T.Color(ps[0],ps[1],ps[2]));
     }
    }
    continue;
   }
   entries.push({model,owner:null,matrix:dummy.matrix.clone(),color:{leaf:tint,accent}});
  }
  if(entries.length+(colony?colonyCount():0)-planted>=4)spots.push({x:cx,z:cz});
  made++;
 }
 const reach=view.quality?.longGrassReach??0;
 if(colony){
  // A mesh a shape, culled and sunk at the tier's reach as the models were
  // (below), casting no shadow. Counted for a capture's --eval and the report.
  const mat=colonyMaterial(view,reach,colony.painter.bases,bloom?.colours);let clumps=0,draws=0,triangles=0;
  for(const [family,shapes] of Object.entries(colony.cells))shapes.forEach(({matrices,colours,shares,codes},i)=>{
   if(!matrices.length)return;
   const patch=colonyKindFor(family,view.quality,carpetOf(carpetBio)),geo=colonyGeometry(patch,world.seed+':colony:'+family+':'+i,looks.get(family),carpetOf(carpetBio)?.colonyTone);view.resources?.push(geo);triangles+=matrices.length*kindTriangles(KINDS[patch]);
   const mesh=new T.InstancedMesh(geo,mat,matrices.length);
   matrices.forEach((m,k)=>{mesh.setMatrixAt(k,m);mesh.setColorAt(k,colours[k]);});
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   mesh.castShadow=false;mesh.receiveShadow=true;if(reach)mesh.userData.cullReach=reach;
   mesh.computeBoundingSphere();group.add(mesh);clumps+=matrices.length;draws++;
   // Painted again when the ground's paint moves (addNearbyGrass): the normal
   // is the matrix's up column, the value its place's hash, the heads and
   // variation carried as built.
   const share=Uint8Array.from(shares,s=>Math.round(s*255)),code=Float32Array.from(codes),n=new T.Vector3(),c=new T.Color(),p=[0,0,0];
   colony.painter.repaints.push({mesh,paint:(k,m,o,out)=>{const x=m[o+12],z=m[o+14],s=share[k]/255;n.set(m[o+4],m[o+5],m[o+6]).normalize();colony.painter.paintAt(x,z,n,s,c).multiplyScalar(colonyValue(x,z));p[0]=c.r;p[1]=c.g;p[2]=c.b;packColony(p,code[k*2],s,code[k*2+1],out);}});
  });
  view.longGrassDrawn={clumps,draws,triangles};
  return;
 }
 const materials=new Map();
 const materialFor=(role,variant,painted)=>{
  const key=role+(painted?'|p':'');
  if(!materials.has(key))materials.set(key,sinkBeyond(groundLit(windMaterial(new T.MeshToonMaterial({color:'#ffffff',side:T.DoubleSide,vertexColors:!!painted,gradientMap:toonRamp(view)}),view,4,false,true,true,false,!!painted)),reach));
  return materials.get(key);
 };
 // DRAWN ONLY SO FAR (the frame-rate pass): a clump is a few pixels at two
 // hundred metres, and Links drew 77,000 of them -- 15.7 M triangles -- to
 // the horizon. Past the tier's reach the cull drops whole squares
 // (instance-cull.js `cullReach`); over the last 40% before it each clump
 // sinks into the ground, so nothing pops where the squares stop.
 const meshes=instanceModels(group,entries,materialFor,({mesh})=>{mesh.castShadow=false;if(reach)mesh.userData.cullReach=reach;});
 view.longGrassDrawn={clumps:entries.length,draws:meshes.length,triangles:meshes.reduce((n,m)=>n+m.count*(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3,0)};
}

// THE HEATHER'S COLOURS: a cushion's leaf and its bloom, purple where the
// landscape's heather blooms, grey-brown on a dead moor. The near cushions
// (addNearbyGrass) and the far heath (addFarHeath) both paint with them, so
// one turns into the other without a change of colour.
const heathColours=()=>({leaf:'#5a5a3c',accent:'#a86aa8'});
// A BUILT course (built-world.js) has no landform: its heather is its own
// outlines, whatever the landscape (and so the lie the cushions stand on).
const hasHeath=w=>!!(w.holes.length&&(w.built?w.builtOutlines?.heather?.length:Object.values(biomeOf(w.settings.biome).landform?.kinds||{}).includes('heather')));
// THE HEATH PAST THE NEAR TILES (the owner, 31 October 2026, Links: "the
// purple bushes fade out completely leaving just weird looking purple
// ground"). The heather's cushions are near-field decoration, shrinking away
// between 28 and 48 m with the grass tiles, and nothing stood on heather past
// them -- the long grass grows only where grass may, and heather allows none
// -- so beyond 48 m a heath was flat purple paint, which the overhaul had
// already found cannot give it volume (history/CARTOON_OVERHAUL.md, *Heather*, round
// 6). Here each cushion far off is a low dome in the cushion's own colours,
// as a far wood is a dome for its trees: growing in where the near cushions
// shrink away, and sinking out at the tier's long-grass reach, where the
// squares stop (instance-cull.js `cullReach`). Decoration only, from its own
// stream: nothing collides with it and no ground moves. A dome is 40
// triangles against the cushion model's 2,400. Placed one a `spacing` square,
// jittered, wherever the ground is heather. PLACED: the spacing, sizes, bloom
// share and cross-fade.
const FAR_HEATH={spacing:2.6,most:30000,near:[28,48]};
export function addFarHeath(view){
 const {world}=view,reach=view.quality?.longGrassReach??0;
 if(!hasHeath(world)||reach<=FAR_HEATH.near[1])return;
 const rng=random(world.seed+':farheath'),dummy=new T.Object3D(),c=new T.Color();
 const {leaf,accent}=heathColours(world.settings.biome),leafC=new T.Color(leaf),accentC=new T.Color(accent);
 // Heather is only ever where its channel of the baked field reads half or
 // more (landforms.js wildGround), and that read is a few array lookups; the
 // whole surface question, about 3 microseconds, is asked only there.
 const channel=world.built?null:Object.keys(world.landform.kinds).find(k=>world.landform.kinds[k]==='heather');
 const field=world.built?()=>true:(x,z)=>Math.abs(x)<world.wild.ex&&Math.abs(z)<world.wild.ez&&wildAt(world.wild,channel,x,z)>=.5;
 // Thinner on a tier with less grass, as the long grass is; and on a course
 // with more heath than `most` domes would cover at `spacing` (Haunted
 // Hollow's moor, a fifth of the property: 67,000 domes added a third of a
 // second to Medium's wait), spaced out to that many -- the heath counted
 // every six steps. (Counted from the field alone it read two to three times
 // the heath, the field running on into the corridors' gates, and thinned
 // Links' too.)
 let step=FAR_HEATH.spacing/Math.sqrt(Math.min(1,view.quality?.grass??1)),seen=0;
 for(let x=-world.halfX;x<world.halfX;x+=step*6)for(let z=-world.halfZ;z<world.halfZ;z+=step*6)if(field(x,z)&&world.surface(x,z)==='heather')seen+=36;
 if(seen>FAR_HEATH.most)step*=Math.sqrt(seen/FAR_HEATH.most);
 const matrices=[],colors=[];
 for(let x0=-world.halfX;x0<world.halfX;x0+=step)for(let z0=-world.halfZ;z0<world.halfZ;z0+=step){
  const x=x0+rng()*step,z=z0+rng()*step,h=.3+rng()*.25,bloom=rng(),turn=rng(),shade=rng();
  if(!field(x,z)||world.surface(x,z)!=='heather')continue;
  dummy.position.set(x,world.height(x,z)-h*.12,z);dummy.rotation.set(0,turn*6.28,0);dummy.scale.set(h*1.7,h,h*1.7);dummy.updateMatrix();
  matrices.push(dummy.matrix.clone());
  colors.push(c.copy(leafC).lerp(accentC,.25+bloom*.5).offsetHSL(0,0,(shade-.5)*.08).clone());
 }
 if(!matrices.length)return;
 // A dome: the top of a sphere, eight segments round and two down.
 const geo=new T.SphereGeometry(1,8,3,0,Math.PI*2,0,Math.PI*.5);
 const mat=new T.MeshToonMaterial({color:'#ffffff',gradientMap:toonRamp(view)});
 // On a carpet landscape the domes grow in where the near cushions fade, on
 // their range from their centre (floor.js DECOR; addNearbyGrass): the ring's
 // centre, the ball in play, not the camera.
 const carpetFt=carpetOf(biomeOf(world.settings.biome))?floorTier(view.quality):null;
 const [r0,r1]=carpetFt?decorFade(carpetFt):FAR_HEATH.near,compile=mat.onBeforeCompile,key=mat.customProgramCacheKey;
 if(carpetFt)view.floorFocus??={value:new T.Vector2()};
 const growFrom=carpetFt?'distance(instanceMatrix[3].xz,floorFocus)':'heathD';
 mat.customProgramCacheKey=()=>key.call(mat)+'-farheath'+reach+(carpetFt?'-focus':'');
 // Its own projection, written out: no wind here (windMaterial is what writes
 // the line sinkBeyond and fadeOut patch, so patching that line on a plain
 // material would change nothing, silently).
 mat.onBeforeCompile=shader=>{compile(shader);if(carpetFt){shader.uniforms.floorFocus=view.floorFocus;shader.vertexShader=patchShader(shader.vertexShader,'#include <common>','#include <common>\nuniform vec2 floorFocus;','the far heath');}shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.0);
  #ifdef USE_INSTANCING
   mvPosition=instanceMatrix*mvPosition;
   float heathD=distance(mvPosition.xz,cameraPosition.xz),heathStand=smoothstep(${r0.toFixed(1)},${r1.toFixed(1)},${growFrom})*(1.-smoothstep(${(reach*.6).toFixed(1)},${reach.toFixed(1)},heathD));
   mvPosition.y=instanceMatrix[3].y+(mvPosition.y-instanceMatrix[3].y)*heathStand;
  #endif
  mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);};
 const mesh=new T.InstancedMesh(geo,mat,matrices.length);
 matrices.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,colors[i]);});
 mesh.name='Far heath';mesh.castShadow=false;mesh.receiveShadow=true;mesh.userData.cullReach=reach;mesh.computeBoundingSphere();
 view.group.add(mesh);view.resources?.push(geo);
}

function addDriftwood(view){
 const {world}=view,per=biomeOf(world.settings.biome).driftwood;
 if(!per||!world.bio.sea)return;
 const models=familyModels('driftwood');
 if(!models.length)return;
 const group=new T.Group();group.name='Driftwood';view.group.add(group);
 const rng=random(world.seed+':driftwood'),dummy=new T.Object3D();dummy.rotation.order='YXZ';
 const count=per*world.holes.length,entries=[];
 const bleached=new T.Color('#b9b2a4'),dirt=new T.Color(world.bio.sand||'#e0d6b4');
 // The beach is a thin band -- about 1.4% of the ground within 320 m of the
 // coast on BEACON -- so for a sea along one edge, which is on the +x side
 // (course.js `land`), the tries stay within reach of it rather than spending
 // most of themselves inland. (A count of the drawn logs reads low: the
 // instance cull keeps only those in view.)
 // The coast's line (course.js coastAt): the window spans its nearest and farthest.
 const lo=(world.coastMin??world.halfX-90)+90,hi=(world.coastMax??world.halfX-90)+90;
 const x0=world.bio.edgeCoast?lo-320:-world.halfX,x1=world.bio.edgeCoast?hi+120:world.halfX;
 for(let i=0;i<count*400&&entries.length<count;i++){
  const x=x0+rng()*(x1-x0),z=(rng()-.5)*world.halfZ*2,y=world.height(x,z);
  if(y<.08||y>BEACH_RISE||world.surface(x,z)!=='sand')continue;
  const model=models[Math.floor(rng()*models.length)],size=.25+rng()*.25;
  dummy.position.set(x,y-size*.15,z);
  dummy.rotation.set((rng()-.5)*.08,rng()*6.28,(rng()-.5)*.08);
  dummy.scale.set(size,size,size);
  dummy.updateMatrix();
  const wood=bleached.clone().offsetHSL((rng()-.5)*.02,(rng()-.5)*.08,(rng()-.5)*.12);
  entries.push({model,owner:viewBlocker(x,y,z,size*4,size),matrix:dummy.matrix.clone(),
   color:{bark:wood,leaf:wood,stone:wood,dirt,accent:wood}});
 }
 // Painted since the cartoon overhaul (tools/blender/cartoon_lakeshore.py).
 const material=new T.MeshToonMaterial({color:'#ffffff',vertexColors:true,gradientMap:toonRamp(view)});
 instanceModels(group,entries,()=>material,({mesh,matrices,owners})=>addViewBlockers(view,mesh,matrices,owners));
}

function finishBlade(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,0,.5,.24,0,-.4,.12],3));g.setIndex([0,1,3,1,2,3,2,0,3]);g.computeVertexNormals();return g;}
function addGroundCover(view){
 const {world,style,group}=view,real=style==='realistic',toon=style==='cartoon',blue=style==='blueprint',rng=random(world.seed+':understory'),dummy=new T.Object3D(),color=new T.Color();
 // The understory shades the way the rest of the scene does. It used to build
 // MeshStandardMaterial unconditionally, ignoring the art style that addSpecies
 // above honours -- so in cartoon style the ground, the trees and the near-field
 // grass were all toon while the rocks, the tall grass and the flowers were the
 // only PBR left in the frame. On links that meant ~89k tall blades responding
 // to a falling sun on a completely different curve from the turf under them:
 // the ground went to dusk and the grass standing in it did not.
 const ramp=toon?toonRamp(view):null;
 const mat=(c,opts={})=>{const{flatShading,...toonOpts}=opts;
  return toon?new T.MeshToonMaterial({color:c,gradientMap:ramp,...toonOpts})
             :new T.MeshStandardMaterial({color:c,roughness:1,...opts});};
 const instance=(geo,material,matrices,colors,cast=true)=>{if(!matrices.length){geo.dispose();material.dispose();return;}const mesh=new T.InstancedMesh(geo,material,matrices.length);matrices.forEach((m,i)=>{mesh.setMatrixAt(i,m);if(colors)mesh.setColorAt(i,colors[i]);});mesh.castShadow=cast;mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);return mesh;};
 // Boulders, scrub and flowering/seeded grasses are biome-specific.
 const grass=[],grassColors=[],flowers=[],flowerColors=[];
 // THE WILDFLOWERS (the cartoon overhaul; tools/blender/cartoon_flowers.py):
 // small clusters of daisies, asters and cups standing in the rough, where a
 // 20-face gem sat on a grass tip. The same draws as before decide where one
 // grows and its colour, so the grass after it is where it was; which of the
 // three, and its size, come from where it stands. The gem is the fallback.
 const flowerModels=familyModels('wildflower'),flowerEntries=[],stemTint=new T.Color('#5f8a45'),flowerEye=new T.Color('#f2c84b');
 // WHICH FLOWERS (the seasons): none in winter, none in a spring before the
 // landscape's bloom; in its bloom its own colours, at its own strength, in
 // every landscape. The year's flowers keep their draws in every season, so
 // the grass after them stands where it did.
 const season=seasonOfView(view),bloom=bloomIn(biomeOf(world.settings.biome).key,season),yearRound=FLOWER_REGIONS.has(regionOf(world.settings.biome));
 const bloomSize=bloom?1.7:1;// Bigger in bloom: PLACED, they were specks from a tee.
 const wildflower=(x,z)=>{
  let fc=null;
  if(yearRound&&rng()<.16){const c=biomeOf(world.settings.biome).scatter.flowers[rng()>.5?0:1];if(season!=='winter'&&season!=='spring')fc=new T.Color(blue?'#93d4de':c);}
  if(bloom&&spotHash(z,x)<BLOOM_FLOWERS*bloom.amount)fc=new T.Color(bloom.colours[Math.floor(spotHash(x+z,z)*bloom.colours.length)]);
  return fc;
 };
 // READ, DO NOT INVENT. Boulders are generated in course.js and live on the
 // world, because a rock the generator does not know about is a rock physics
 // cannot collide with -- which is what they were until they moved. Placing
 // them here again would put a second set of stones in different places.
 //
 // THE CARTOON BOULDERS (the cartoon overhaul; tools/blender/cartoon_rocks.py)
 // replace four squashed icosahedra that read as grey gems. A biome's stone is
 // its own geology (`rockStyle`: round granite, angular talus, layered
 // sandstone) and the generator's `shape` (0-3) picks which of four. Each is
 // fitted to the collider the generator built: its bottom at centre - sy, its
 // top at the stone's `top` (centre + sy), its half-widths sx and sz -- so a
 // ball hits the stone it sees. A model rests on its flat base, so it turns
 // about the vertical with only a slight tilt, where a round gem could be
 // tumbled any way. The upward faces are the accent: moss or lichen where the
 // biome names one (`rockMoss`), the stone otherwise. One draw per stone from
 // `rng`, as before, so the grass after it is where it was.
 {
  const bioR=biomeOf(world.settings.biome),style=bioR.rockStyle||'round',family='boulder'+style;
  const models=familyModels(family),entries=[];
  const stoneBase=new T.Color(world.bio.rock),moss=bioR.rockMoss?new T.Color(bioR.rockMoss):null,tilt=new T.Quaternion(),seat=new T.Vector3();
  for(const r of world.rocks||[]){
   const tint=rng(),model=models[r.shape%models.length];
   if(!model)continue;
   const {rx,rz}=modelExtents(model);
   // SEATED ON THE SLOPE (the cartoon overhaul's rocks, round 4). A model
   // rests on a flat base, set level at the stone's centre; on a dune or a
   // hillside its downhill edge hung in the air -- the desert's sandstone
   // slabs most of all, flat and wide. Drawn tilted toward the ground's own
   // slope (at most 22 degrees) and sunk by the rise across its half-width,
   // so its highest point stays at the collider's top (tests/vegetation-
   // variety) and the downhill edge goes into the ground rather than above it.
   // The collider is the generator's and does not move; on a slope the drawn
   // stone now leans inside it rather than matching its level base.
   const e=1.5,gx=(world.height(r.x+e,r.z)-world.height(r.x-e,r.z))/(2*e),gz=(world.height(r.x,r.z+e)-world.height(r.x,r.z-e))/(2*e);
   const slope=Math.min(Math.hypot(gx,gz),Math.tan(22*Math.PI/180)),dir=Math.atan2(gz,gx),across=Math.max(r.sx,r.sz);
   dummy.position.set(r.x,r.y+r.scale*.25-r.sy-across*slope,r.z);
   dummy.rotation.set((r.rot[0]-.5)*.12,r.rot[1],(r.rot[2]-.5)*.12);
   tilt.setFromUnitVectors(UP,seat.set(-Math.cos(dir)*slope,1,-Math.sin(dir)*slope).normalize());
   dummy.quaternion.premultiply(tilt);
   dummy.scale.set(r.sx/rx,2*r.sy,r.sz/rz);
   dummy.updateMatrix();
   const stone=stoneBase.clone().multiplyScalar(.82+tint*.4);
   entries.push({model,owner:viewBlocker(r.x,r.y,r.z,2*Math.max(r.sx,r.sz),r.scale*.25+r.sy),matrix:dummy.matrix.clone(),
    color:{stone,accent:moss?moss.clone().lerp(stone,.25):stone,bark:stone,leaf:stone,dirt:stone}});
  }
  const materials=new Map();
  instanceModels(group,entries,(role,variant,painted)=>{const key=painted?'p':'f';if(!materials.has(key))materials.set(key,new T.MeshToonMaterial({color:'#ffffff',vertexColors:!!painted,gradientMap:ramp??toonRamp(view)}));return materials.get(key);},
   ({mesh,matrices,owners})=>addViewBlockers(view,mesh,matrices,owners));
 }
 const grassCount=Math.round(biomeOf(world.settings.biome).scatter.grass*(view.quality?.grass??1));
 const offDrive=onDrive(world.homes);
 // CARPET BLADES (floor.js; the owner, 30 November 2026, of Parkland's first
 // carpet pictures: tall dark spikes in a band just past where the carpet
 // ended). On a landscape with a carpet these blades follow its kind. On
 // LAWN ground none at all, at any distance: past the carpet a lawn is paint
 // (not because a blade is under a pixel there -- from the play camera a
 // lawn blade's 11 cm base is a pixel wide only at about 107 m, its mean
 // width at about 53 m, ROUGH-CONTRAST.md -- but because a blade of the
 // paint's own colour adds nothing paint cannot show), and these near blades
 // were the measured cost (RESEARCH.md, the ground-cover ablation). On FESCUE ground
 // they take the carpet fescue's height (floor.js bladeHeight, the same tee
 // and carry fade) and the carpet fescue's own colouring: the paint at the
 // root (carpetPainter, on flat ground: the blade is not tilted) running to
 // the fescue's tip in the blade's vertex colour (floor.js tipRatio), so seen
 // from any height they average as the carpet does. (Until step 2 stage A
 // they were one flat mix of tint and accent, the carpet's average along a
 // blade: from the play camera, 9 m up, the ground past the carpet read
 // paler than the carpet and the colonies -- p2a-r4, the disc and band.) The
 // width and the variation PLACED. The rng is drawn exactly as before on
 // every ground, so not one wildflower moves.
 //
 // THE REVIEW (30 November 2026): across the band where the ground's paint
 // blends rough into native, a blade is the native's by a hash of its place
 // against the native's share there and stands at the two grounds' heights
 // mixed by it (floor.js blendedPatch), so the tall grass rises out of the
 // lawn rather than standing at the lie's line as a wall; its root is the
 // blended paint, and its tip is worked out against the base of the ground it
 // is the blade of (tipGroups: a mesh a tip group).
 const carpetBio=carpetOf(biomeOf(world.settings.biome))?biomeOf(world.settings.biome):null;
 const FAR_FESCUE={width:.6,vary:.06};
 let painter=null,bladesSkipped=0,farTips=null,farGroups=null,fr=null,fn=null;
 // NATIVE GROUND PAST THE CARPET (floor.js FAR_NATIVE, stage C): where the
 // rough is lawn and the native ground a family's stand, the native ground
 // takes the whole blade count as patches of that stand, below; none of the
 // scatter's single blades stand on it (they read as sprouts on paint).
 let nativeFar=false,lawnOnly=false;
 if(carpetBio){
  painter=carpetPainter(view);fr=floorOf(carpetBio,'rough');fn=floorOf(carpetBio,'native');
  nativeFar=fr?.kind==='lawn'&&!!fn&&fn.key!==fn.kind&&!!painter.nativeField;
  // Every scatter blade is skipped where the rough is a lawn and the native
  // ground either has its stand past the carpet (`nativeFar`: none of the
  // scatter on it), no kind, a lawn, or a cover of its own (below).
  lawnOnly=fr?.kind==='lawn'&&(nativeFar||!fn||fn.kind==='lawn'||fn.share!=null);
  farTips=tipGroupsOf(painter,['rough','native'].filter(g=>floorOf(carpetBio,g)&&floorOf(carpetBio,g).kind!=='lawn'),g=>floorOf(carpetBio,g).key);
  farGroups=farTips.groups.map(()=>({matrices:[],colours:[],shares:[],vary:[]}));
 }
 // These blades shorten toward a tee's mown edge too (teeFade; the polish
 // goal's tee surrounds). Round 3 shortened only the native ground's extra;
 // round 5 found -- by asking the running game what stood tall at the tee --
 // that on Links every blade is long (its scatter is the tall-grass kind,
 // up to 1.7 m), and these blades were the spikes at the tee's edge, not the
 // colonies or the marram. All of them now, to 30% at the edge.
 const bladeFade=teeFade(world);
 // And short in a tee's carry where blades grow long (Links; carryFade).
 const tallBlades=!!biomeOf(world.settings.biome).scatter.tallGrass,bladeCarry=tallBlades?carryFade(world):null;
 for(let i=0;i<grassCount;i++){const x=(rng()-.5)*world.halfX*1.96,z=(rng()-.5)*world.halfZ*1.96;const at=world.surface(x,z);if(!allows(at,'grass')||offDrive(x,z)||world.groundCover(x,z)==='straw'||onShoreBank(world,x,z))continue;const patch=.5+.3*Math.sin(x/17+Math.sin(z/24))+.2*Math.cos(z/11);if(rng()>patch)continue;const bf=Math.min(bladeFade(x,z),tallBlades?bladeCarry(x,z):1),hu=rng();const hOld=(biomeOf(world.settings.biome).scatter.bladeLength)*(.4+hu)*(at==='native'?1+.9*bf:1)*(.3+.7*bf);dummy.position.set(x,world.height(x,z),z);dummy.rotation.set(0,rng()*6.28,0);const cv=rng(),vv=rng();
  // Every draw above is made whatever the ground, so no flower moves (CARPET BLADES, above).
  // (On a lawn landscape every blade is skipped -- `lawnOnly` -- and was
  // until now after asking the native share, the blend and their hash: up to
  // 220,000 times on High. Not asked now; every rng() draw above is made as
  // before, so not one flower moves. The performance pass, item 5.)
  if(carpetBio&&lawnOnly)bladesSkipped++;
  else if(carpetBio){
   const share=painter.shareAt(x,z,at),p=nativeFar&&share>0?null:blendedPatch(fr,fn,share,bf,hu,spotHash(x*.73+5.1,z*1.31-2.7));
   // Not on a lawn, nor on a kind with a cover of its own (the last five:
   // Desert Mountain's scrub, whose ground is paint between its patches, so a
   // single blade past the carpet would be a sprout on paint).
   if(!p||p.floor.kind==='lawn'||p.floor.share!=null)bladesSkipped++;
   else{const g=farGroups[farTips.of[p.native?'native':'rough']??0];dummy.scale.set(FAR_FESCUE.width,p.h,FAR_FESCUE.width);dummy.updateMatrix();g.matrices.push(dummy.matrix.clone());g.shares.push(share);g.vary.push(vv);g.colours.push(painter.paintAt(x,z,UP,share,color).multiplyScalar(1+(vv*2-1)*FAR_FESCUE.vary).clone());}
  }else{dummy.scale.set(biomeOf(world.settings.biome).scatter.bladeWidth,hOld,biomeOf(world.settings.biome).scatter.bladeWidth);dummy.updateMatrix();grass.push(dummy.matrix.clone());color.copy(turfGrade(biomeOf(world.settings.biome).scatter.bladeTint||world.bio.rough)).lerp(new T.Color('#d9ce85'),cv*.3).multiplyScalar(.9+vv*.35);grassColors.push(color.clone());}
  const fc=wildflower(x,z);if(fc){if(flowerModels.length){const u=spotHash(x,z),fh=(.2+u*.14)*bloomSize;dummy.scale.set(fh,fh,fh);dummy.updateMatrix();flowerEntries.push({model:flowerModels[Math.floor(u*7)%flowerModels.length],owner:null,matrix:dummy.matrix.clone(),color:{leaf:stemTint,accent:fc,bark:flowerEye}});}else{dummy.position.y+=hOld*.8;dummy.scale.set(.1,.08,.1);dummy.updateMatrix();flowers.push(dummy.matrix.clone());flowerColors.push(fc);}}}
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute([-.16,0,0,0,1,0,.08,0,0,0,0,-.12,0,.85,0,0,0,.12,-.1,0,-.1,.3,.65,.1,.08,0,.08],3));groundShaded(blade,[.62,.95,.62,.62,.95,.62,.62,.95,.62]);
 // Where the landscape has a carpet round the camera (floor.js), these blades
 // give way to it inside its fade: sunk to nothing at its start, whole by its end.
 const carpetFade=carpetOf(biomeOf(world.settings.biome))?floorTier(view.quality).fade:null,bladeMat=groundLit(windMaterial(mat('#fff',{side:T.DoubleSide,vertexColors:true}),view,.22,true));
 if(carpetFade)view.floorFocus??={value:new T.Vector2()};
 if(painter){
  // On a carpet landscape: the paint at the root, the tip of the ground it
  // grows on at the top (CARPET BLADES, above), a mesh a tip group, each
  // painted again when the ground's paint moves (addNearbyGrass).
  const reach=farBladeReach(view.quality);
  const sunk=sinkWithin(bladeMat,carpetFade[0],carpetFade[1],view.floorFocus,reach),p=blade.attributes.position,shade=[];
  for(let i=0;i<p.count;i++)shade.push(Math.min(1,p.getY(i)));
  let drawn=0;
  farGroups.forEach((g,i)=>{
   if(!g.matrices.length)return;
   const geo=blade.clone();geo.userData.shade=shade;writeTip(geo,painter.tipFor(farTips.groups[i].kind,farTips.groups[i].ground));painter.tipped.push({geo,kind:farTips.groups[i].kind,ground:farTips.groups[i].ground});
   const mesh=instance(geo,sunk,g.matrices,g.colours,false);drawn+=g.matrices.length;mesh.userData.cullReach=reach;
   const share=Uint8Array.from(g.shares,s=>Math.round(s*255)),vary=Float32Array.from(g.vary,v=>1+(v*2-1)*FAR_FESCUE.vary),c=new T.Color();
   painter.repaints.push({mesh,paint:(k,m,o,out)=>{painter.paintAt(m[o+12],m[o+14],UP,share[k]/255,c).multiplyScalar(vary[k]);out[0]=c.r;out[1]=c.g;out[2]=c.b;}});
  });
  // NATIVE GROUND PAST THE CARPET (floor.js FAR_NATIVE, nativePlan): the
  // blade count the lawn freed, as patches of the native family's stand, in
  // the carpet's own geometry and colouring, over the native ground's share.
  // First its area (4 m samples), then the jittered grid. The first look at
  // each spot is the native field alone (`nativeField`), so the course's
  // other ground costs one lookup. A built course has no field: none.
  let natives=0;
  if(nativeFar){
   // A share of the count (floor.js NATIVE_LOOK.farStand: none past the carpet
   // on the lower tiers, where the ground's own tint carries the colour).
   const standShare=(view.quality?.grass??1)>=2?NATIVE_LOOK.farStand.high:NATIVE_LOOK.farStand.low;
   const nf=painter.nativeField,ex=world.halfX,ez=world.halfZ,carryF=carryFade(world),budget=Math.round(Math.max(0,grassCount-drawn)*standShare);
   let area=0;
   if(budget>0)for(let z=-ez+2;z<ez;z+=4)for(let x=-ex+2;x<ex;x+=4){if(nf(x,z)<=.34)continue;const s=world.surface(x,z);if(s==='rough'||s==='native')area+=16*painter.shareAt(x,z,s);}
   const plan=nativePlan(budget,area);
   if(plan){
    const S=plan.spacing,salt=Math.floor(tileRandom(world.seed,'native',0)()*1e6),m=[],cs=[],sh=[],va=[];
    for(let j=0;-ez+j*S<ez&&m.length<budget;j++)for(let i=0;-ex+i*S<ex&&m.length<budget;i++){
     const x=-ex+(i+nativeHash(i,j,salt))*S,z=-ez+(j+nativeHash(i,j,salt+1))*S;
     if(nf(x,z)<=.34)continue;
     const at=world.surface(x,z);if(at!=='rough'&&at!=='native')continue;
     if(offDrive(x,z)||world.groundCover(x,z)==='straw'||onShoreBank(world,x,z))continue;
     const share=painter.shareAt(x,z,at);if(share<FAR_NATIVE.floor||!(nativeHash(i,j,salt+2)<share))continue;
     // At the share's mix of the lawn's height and the native's, and its
     // footprint grown only as far as the share (the blend band thins,
     // shortens and narrows into the lawn: no enlarged tuft stands on it),
     // short at a tee and its carry.
     // The drift (floor.js NATIVE_LOOK.drift) in its height and in `v`, its
     // stored tone, so a repaint keeps it.
     const dr=isStand(fn)&&(DRIFT.height||DRIFT.tone)?driftAt(x,z):0;
     const fade=Math.min(bladeFade(x,z),carryF(x,z)),p=blendedPatch(fr,fn,share,fade,nativeHash(i,j,salt+3),0),q=patchScale(fn,p.h)*(1+(plan.scale-1)*share),v=(1+(nativeHash(i,j,salt+4)*2-1)*CLUMP_VALUE)*(1+DRIFT.tone*dr);
     dummy.position.set(x,world.height(x,z),z);dummy.rotation.set(0,nativeHash(i,j,salt+5)*6.28,0);dummy.scale.set(q*(nativeHash(i,j,salt+6)<.5?-1:1),p.h*(1+DRIFT.height*dr),q);dummy.updateMatrix();
     m.push(dummy.matrix.clone());sh.push(share);va.push(v);cs.push(painter.paintAt(x,z,UP,share,color).multiplyScalar(v).clone());
    }
    if(m.length){
     const reach=view.quality?.longGrassReach??0,geo=bladeGeometry(farKind(fn.key),world.seed+':native-far',painter,'native');
     // The ramp and the heads' share as on the carpet's stand (floor.js NATIVE_LOOK).
     const hs=KINDS[fn.key]?.headShare??0,nmat=sinkBeyond(sinkWithin(rampMaterial(groundLit(windMaterial(mat('#fff',{side:T.DoubleSide,vertexColors:true}),view,.3,true)),'instanceColor',hs?headShowGlsl(hs,'instanceMatrix[3]'):null,'-stand'+hs),carpetFade[0],carpetFade[1],view.floorFocus),reach);
     const mesh=instance(geo,nmat,m,cs,false);mesh.name='Native stand';if(reach)mesh.userData.cullReach=reach;natives=m.length;
     const share=Uint8Array.from(sh,s=>Math.round(s*255)),vary=Float32Array.from(va),c=new T.Color();
     painter.repaints.push({mesh,paint:(k,mm,o,out)=>{painter.paintAt(mm[o+12],mm[o+14],UP,share[k]/255,c).multiplyScalar(vary[k]);out[0]=c.r;out[1]=c.g;out[2]=c.b;}});
     view.nativeStand={patches:natives,area:Math.round(area),density:plan.density,scale:plan.scale,triangles:natives*kindTriangles(KINDS[fn.key])};
    }
   }
  }
  blade.dispose();if(!drawn)sunk.dispose();
  // Counted for a capture's --eval (the carpet's blade budget): drawn, and left off lawn.
  view.groundBlades={drawn,skipped:bladesSkipped,natives};
 }else{view.groundBlades={drawn:grass.length,skipped:bladesSkipped};instance(blade,bladeMat,grass,grassColors,false);}
 instance(new T.IcosahedronGeometry(1,0),windMaterial(mat('#fff'),view,.16),flowers,flowerColors,false);
 // Drawn only to two-fifths of the long grass's reach, sinking before it
 // stops (sinkBeyond): flowers by the thousand to the horizon were 8 M
 // triangles of a Midwest frame.
 if(flowerEntries.length){const fm=new Map(),reach=(view.quality?.longGrassReach??0)*.4;instanceModels(group,flowerEntries,(role,variant,painted)=>{const key=painted?'p':'f';if(!fm.has(key))fm.set(key,sinkBeyond(groundLit(windMaterial(new T.MeshToonMaterial({color:'#ffffff',side:T.DoubleSide,vertexColors:!!painted,gradientMap:toonRamp(view)}),view,4,false,true,true,false,!!painted)),reach));return fm.get(key);},({mesh})=>{mesh.castShadow=false;if(reach)mesh.userData.cullReach=reach;});}
}

// THE COLONIES AND FAR BLADES PAINTED AGAIN (addNearbyGrass, when the
// ground's paint moves): this many instances a frame, about 3 ms on the
// owner's PC (G: a repaint is ~0.3 microseconds), so a slider moved on Seaside
// High repaints its ~0.7 M over about a second without a held frame. PLACED.
const REPAINT_CHUNK=12000;
// A CARPET TILE IS A RECORD, NOT A GROUP (the processor's side, 1 December
// 2026: the profile of Seaside High against 0.9.24 counted the ring's 49 tile
// groups among the objects three walks every frame). A tile's meshes go
// straight into 'Living rough', each with its transform the identity, set
// once (`matrixAutoUpdate` false: its patches' places are in its instance
// matrices, in the ring's own space, and a tile never moves -- one built
// again is new meshes); the tile is {meshes, userData, dispose}. The ring's
// group carries its live tiles as `userData.tiles` (the tests read them).
// Draw order is unchanged: a tile group had renderOrder 0, as the ring's own
// group has, so the order three sorts each mesh by is the same 0. False is
// the build before, a T.Group a tile, for measuring.
export const FLAT_TILES=true;
// Whether the ring of grass round the ball (addNearbyGrass's 'Living rough':
// the carpet, the heather's cushions, Ultra's ferns) is drawn into the god
// rays' sun mask (godrays.js). The performance pass, item 4: false.
export const RING_SUN_MASK=false;
// Instances `from` to `to` of a mesh painted by `paint(i, matrices, offset,
// out)`: through the cull, which holds the colours of what it culls
// (instance-cull.js recolour), else in the mesh's own buffer. Returns its count.
function recolourInstances(view,mesh,paint,from,to){
 if(view.cull?.recolour)return view.cull.recolour(mesh,paint,from,to);
 const n=mesh.count,m=mesh.instanceMatrix.array,col=mesh.instanceColor?.array,out=[0,0,0];
 if(!col)return n;
 for(let i=from,e=Math.min(to,n);i<e;i++){paint(i,m,i*16,out);col[i*3]=out[0];col[i*3+1]=out[1];col[i*3+2]=out[2];}
 if(to>=n)mesh.instanceColor.needsUpdate=true;
 return n;
}
// Fine grass follows the camera in cached 24 m tiles. The complete course keeps
// its taller meadow patches; only fine blades need this near-field detail.
// A landscape with a `carpet` record (floor.js) grows the carpet in these
// tiles instead, 16 m on its tier's ring. Every landscape has one since the
// last five (30 November 2026); the tufts (`tuftTile`) are kept, exactly as
// 0.9.24 drew them, for a biome without a record, which none is today.
function addNearbyGrass(view){
 const bio=biomeOf(view.world.settings.biome),carpet=carpetOf(bio),ft=carpet?floorTier(view.quality):null;
 const w=view.world,offDrive=onDrive(w.homes),tileSize=carpet?ft.tile:24,tiles=new Map(),group=new T.Group();group.name='Living rough';view.group.add(group);
 // NOT IN THE GOD RAYS' SUN MASK (the carpet's performance pass, item 4;
 // godrays.js `noSunMask`): the mask draws the scene again in one black
 // material, which carries none of the carpet's shrinking, so every patch of
 // every tile went into it at full size on every frame with the sun in shot
 // (High and Ultra). RING_SUN_MASK false leaves the ring out of it.
 if(!RING_SUN_MASK)group.userData.noSunMask=true;
 const geometry=carpet?null:grassClump(7,w.seed+':clump');
 const material=carpet?null:groundLit(windMaterial(new T.MeshToonMaterial({color:'#ffffff',side:T.DoubleSide,vertexColors:true,gradientMap:toonRamp(view)}),view,.2,true)),dummy=new T.Object3D(),color=new T.Color();let lastKey='';
 // Tiles are built on demand as the camera moves, so at cascade-registration
 // time this group holds no meshes and a scene walk cannot find this material.
 // Hand it over directly or the grass never samples a shadow map, and stays lit
 // at full strength inside shadows the ground beneath it is already in.
 if(material)view.lazyMaterials?.push(material);
 // Shrinks into the ground between 28 and 48 m out, so the edge of the ring of
 // tiles is never seen. `flat` shrinks every axis rather than only height --
 // a fallen stick has no height to lose. On a carpet landscape, over its
 // tier's fade instead (graphics.js `floor`), and the program says so.
 // THE HEATH AND THE FERNS ON A CARPET LANDSCAPE (floor.js DECOR; the
 // review): not the carpet's fade from the camera, which left a band of no
 // heath past the ball, but 0.9.24's 28-48 m (or the carpet's, if it reaches
 // further) from the ring's centre, the far heath's domes growing in on the
 // same range from the same centre (addFarHeath).
 const fadeRange=carpet?`${ft.fade[0].toFixed(1)},${ft.fade[1].toFixed(1)}`:'28.,48.';
 const decor=carpet?decorFade(ft):null,decorRangeText=decor?`${decor[0].toFixed(1)},${decor[1].toFixed(1)}`:null,fadeKey=carpet?'-focus-'+decorRangeText:'';
 if(carpet)view.floorFocus??={value:new T.Vector2()};
 const fadeOut=(material,flat=false)=>{const compile=material.onBeforeCompile,key=material.customProgramCacheKey;material.customProgramCacheKey=()=>key.call(material)+'-fade-'+flat+fadeKey;material.onBeforeCompile=carpet?shader=>{compile(shader);shader.uniforms.floorFocus=view.floorFocus;shader.vertexShader=patchShader(patchShader(shader.vertexShader,'#include <common>','#include <common>\nuniform vec2 floorFocus;','the near heath and ferns'),'mvPosition=modelViewMatrix*mvPosition;',`float grassFade=1.-smoothstep(${decorRangeText},distance(instanceMatrix[3].xz,floorFocus));${flat?'mvPosition.xyz=instanceMatrix[3].xyz+(mvPosition.xyz-instanceMatrix[3].xyz)*grassFade;':'mvPosition.y=instanceMatrix[3].y+(mvPosition.y-instanceMatrix[3].y)*grassFade;'}mvPosition=modelViewMatrix*mvPosition;`,'the near heath and ferns');}:shader=>{compile(shader);shader.vertexShader=shader.vertexShader.replace('mvPosition=modelViewMatrix*mvPosition;',`float grassFade=1.-smoothstep(${fadeRange},distance(mvPosition.xz,cameraPosition.xz));${flat?'mvPosition.xyz=instanceMatrix[3].xyz+(mvPosition.xyz-instanceMatrix[3].xyz)*grassFade;':'mvPosition.y=instanceMatrix[3].y+(mvPosition.y-instanceMatrix[3].y)*grassFade;'}mvPosition=modelViewMatrix*mvPosition;`);};return material;};
 if(material)fadeOut(material);
 // THE FOREST FLOOR (U6 in TODO): Ultra only. Low fern clumps and fallen
 // sticks, in the same tiles as the grass and from the same seeded draw, so
 // they are where they were each time the camera comes back. Decoration only:
 // none of it is in the world, so nothing here can stop a ball -- which is why
 // it is small enough (ankle height at most) that a ball visibly rolling
 // through it never looks wrong. Denser where the canopy is (the occlusion
 // bake, occlusion.js), so it gathers under the trees and thins to nothing on
 // open rough.
 // Not in a snowy winter: fronds lie under it (seasons.js UNDER_SNOW).
 const floorOn=(view.quality?.forestFloor??0)>0&&!view.snowTops&&!biomeOf(view.world.settings.biome).scatter.noFloor;
 const canopy=(x,z)=>{const o=view.groundOcclusion;if(!o)return 0;const i=Math.floor((x/o.ex+1)*.5*o.Sx),j=Math.floor((z/o.ez+1)*.5*o.Sz);return i<0||j<0||i>=o.Sx||j>=o.Sz?0:o.occ[j*o.Sx+i];};
 let frondGeo=null,stickGeo=null,frondMat=null,stickMat=null;
 if(floorOn){
  // Seven fronds arching out from a centre, each a narrow leaf bent down at the tip.
  const fv=[];for(let i=0;i<7;i++){const a=i*.898+(i%2)*.3,c=Math.cos(a),s=Math.sin(a),px=-s,pz=c,r1=.3,r2=.58,wd=.075;
   const b=[c*.03,0,s*.03],m1=[c*r1+px*wd,.26,s*r1+pz*wd],m2=[c*r1-px*wd,.26,s*r1-pz*wd],tip=[c*r2,.1+(i%3)*.03,s*r2];
   fv.push(...b,...m1,...m2,...m1,...tip,...m2);}
  frondGeo=new T.BufferGeometry();frondGeo.setAttribute('position',new T.Float32BufferAttribute(fv,3));frondGeo.computeVertexNormals();
  // A stick: a thin three-sided bar a metre long, lying along x.
  const sv=[],tri=[[0,.05],[.043,-.025],[-.043,-.025]];
  for(let k=0;k<3;k++){const [y0,z0]=tri[k],[y1,z1]=tri[(k+1)%3];sv.push(-.5,y0+.03,z0,.5,y0+.03,z0,.5,y1+.03,z1,-.5,y0+.03,z0,.5,y1+.03,z1,-.5,y1+.03,z1);}
  stickGeo=new T.BufferGeometry();stickGeo.setAttribute('position',new T.Float32BufferAttribute(sv,3));stickGeo.computeVertexNormals();
  frondMat=fadeOut(windMaterial(new T.MeshToonMaterial({color:'#ffffff',side:T.DoubleSide,gradientMap:toonRamp(view)}),view,.3,true));
  stickMat=fadeOut(windMaterial(new T.MeshToonMaterial({color:'#ffffff',side:T.DoubleSide,gradientMap:toonRamp(view)}),view,0,true),true);
  view.lazyMaterials?.push(frondMat,stickMat);
  view.resources?.push(frondGeo,stickGeo);
 }
 // STAND-INS FOR THE SHADER WARM-UP (B7 in TODO). The warm-up builds every
 // program it can find by walking the scene, and these materials are only in
 // the scene where a tile has grown something: the fronds and sticks only under
 // canopy, which the establishing pose over open ground usually has none of. So
 // the first time the camera came down among trees their programs were built on
 // the spot -- two of them at about 75 ms each, one frame of 170 ms, 2.9 s after
 // an Ultra course appeared. One hidden instance of each, the same kind of mesh
 // as a tile (instanced, with instance colours, receiving shadow), is shown only
 // while the renderer compiles (`withStandIns`).
 const standIn=(geo,mat)=>{const m=new T.InstancedMesh(geo,mat,1);dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.set(0,0,0);dummy.updateMatrix();m.setMatrixAt(0,dummy.matrix);m.setColorAt(0,color.set('#ffffff'));m.receiveShadow=true;m.frustumCulled=false;m.userData={noCull:true};m.visible=false;group.add(m);view.standIns?.push(m);};
 if(material)standIn(geometry,material);
 if(floorOn){standIn(frondGeo,frondMat);standIn(stickGeo,stickMat);}
 // Building the ring in one frame is what made the camera hitch.
 //
 // Crossing a tile boundary meant five new tiles at once: eight thousand
 // candidate blades, each costing a surface, a groundCover and a height query
 // against the world, then a matrix and a colour for the ones that survive.
 // Measured at 37 ms -- better than two dropped frames -- every 24 m the camera
 // travelled, and 127 ms for the first ring of twenty-five. It fired on camera
 // movement, which is exactly when a frame can least afford it.
 //
 // So the ring is still reconciled the moment the camera changes tile, but tiles
 // are BUILT one per frame from a queue ordered nearest-first, and a tile that
 // falls out of range is parked rather than thrown away. Walking back over
 // ground you just left is the common case and it used to rebuild all of it.
 const CACHE=32;
 const pending=[],parked=new Map();
 const keyOf=(tx,tz)=>tx+','+tz;
 // The forest floor's counts are for a 24 m tile; a carpet's smaller tile
 // takes its share by area, so the ferns a square metre stay as they were.
 const floorArea=(tileSize/24)**2,FRONDS=Math.round(400*floorArea),STICKS=Math.round(90*floorArea);
 const floorTile=(tx,tz,key)=>{
  const rng=random(w.seed+':floor:'+key),fronds=new T.InstancedMesh(frondGeo,frondMat,FRONDS),sticks=new T.InstancedMesh(stickGeo,stickMat,STICKS);
  let nf=0,ns=0;const tint=new T.Color(w.bio.tree),bark=new T.Color('#5b4631');
  for(let i=0;i<FRONDS+STICKS;i++){
   const x=(tx+rng())*tileSize,z=(tz+rng())*tileSize,roll=rng(),frond=i<FRONDS;
   if(Math.abs(x)>w.halfX||Math.abs(z)>w.halfZ||roll>canopy(x,z)*(frond?1.9:1.1))continue;
   if(!allows(w.surface(x,z),'trees')||onShoreBank(w,x,z,false))continue;
   const s=frond?.6+rng()*.9:.35+rng()*1.3;
   dummy.position.set(x,w.height(x,z),z);dummy.rotation.set(0,rng()*6.28,frond?0:(rng()-.5)*.12);dummy.scale.set(frond?s:s,frond?s*(.7+rng()*.6):1,frond?s:1);dummy.updateMatrix();
   if(frond){fronds.setMatrixAt(nf,dummy.matrix);color.copy(tint).lerp(new T.Color('#7fa24a'),.12+rng()*.38);fronds.setColorAt(nf++,color);}
   else{sticks.setMatrixAt(ns,dummy.matrix);color.copy(bark).lerp(new T.Color('#9a8a70'),rng()*.6);sticks.setColorAt(ns++,color);}
  }
  fronds.count=nf;sticks.count=ns;
  // Open rough grows none, and an empty mesh is still an object every frame walks.
  const kept=[fronds,sticks].filter(m=>m.count>0||(m.dispose(),false));
  for(const m of kept){m.userData={noCull:true};m.receiveShadow=true;m.computeBoundingSphere();}
  return kept;
 };
 // TALL GRASS NEAR THE CAMERA IS THE LANDSCAPE'S OWN LONG GRASS (the cartoon
 // overhaul). Where the near tufts were tall -- native ground, or a biome
 // that grows tall grass everywhere -- they were the short tuft stretched
 // into brown spikes. Now that ground grows clumps of the biome's first
 // long-grass family (tools/blender/cartoon_grass.py; addLongGrass above),
 // one model, a mesh per part riding on the tile like the forest floor,
 // fading out with it. Four in ten of the tall candidates become a clump,
 // since a clump is many blades. PLACED: the share and the sizes.
 // Not on a carpet landscape: its fescue is the carpet's own blades, a draw
 // a kind a tile in place of a draw a model part.
 const lg=biomeOf(w.settings.biome).longGrass,clumpModel=lg&&!carpet?familyModels(lg.families[0][0])[0]:null;
 const clumpParts=clumpModel?modelParts(clumpModel):null,clumpHeight=lg?.families[0][2]??.8;
 const clumpLook=lg?grassLook(lg,lg.families[0][0],seasonOfView(view),roughGreen(w.settings.biome,seasonOfView(view))):null;
 const clumpLeaf=clumpLook?.leaf??new T.Color('#8a9150'),clumpAccent=clumpLook?.accent??new T.Color('#d8c27a');
 let clumpMat=null;
 const nearTee=teeFade(w),inCarry=carryFade(w);
 if(clumpParts){
  clumpMat=fadeOut(groundLit(windMaterial(new T.MeshToonMaterial({color:'#ffffff',side:T.DoubleSide,vertexColors:true,gradientMap:toonRamp(view)}),view,4,false,true,true,false,true)));
  view.lazyMaterials?.push(clumpMat);
  for(const p of clumpParts)standIn(p.geometry,clumpMat);
 }
 // HEATHER HAS VOLUME NEAR THE CAMERA (the cartoon overhaul's heather, round
 // 7). Painted ground alone read as a flat patch however it was coloured
 // (rounds 4-6 of its paint); the heath round the player is low cushions of
 // the heather model (tools/blender/cartoon_shrubs.py), ankle to knee high,
 // in the same tiles and fading with them -- decoration, as the forest floor.
 // Blooming where the landscape's heather is purple, grey-brown on a dead
 // moor. PLACED: the share and the sizes.
 // Past the tiles, addFarHeath's domes take over in the same colours.
 const heathParts=hasHeath(w)?modelParts(familyModels('heatherbush')[0]??''):null;
 const heathLeaf=new T.Color(heathColours(w.settings.biome).leaf),heathAccent=new T.Color(heathColours(w.settings.biome).accent);
 if(heathParts&&!clumpMat){clumpMat=fadeOut(groundLit(windMaterial(new T.MeshToonMaterial({color:'#ffffff',side:T.DoubleSide,vertexColors:true,gradientMap:toonRamp(view)}),view,4,false,true,true,false,true)));view.lazyMaterials?.push(clumpMat);}
 if(heathParts)for(const p of heathParts)standIn(p.geometry,clumpMat);
 const partsTile=(parts,matrices,leaf,accent)=>parts.map(p=>{
  const m=new T.InstancedMesh(p.geometry,clumpMat,matrices.length);
  matrices.forEach((mx,i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,color.copy(p.role==='accent'?accent:leaf).offsetHSL(0,0,((i*.618)%1-.5)*.08));});
  m.userData={noCull:true};m.receiveShadow=true;m.castShadow=false;m.computeBoundingSphere();return m;
 });
 const clumpTile=matrices=>partsTile(clumpParts,matrices,clumpLeaf,clumpAccent);
 // THE CARPET (floor.js). One geometry a kind, one material for all of them:
 // the tuft's own (toon, instance colours, lit as the ground under it, the
 // gust's waves), no texture, plus the fade and the clearance in the vertex
 // shader -- each clump shrunk whole toward its root, so a blade the wind
 // pushed downwind does not lie as a streak at the ball or the ring's edge.
 //
 // THE CARPET'S ROOT IS THE PAINT'S COLOUR, AS THE GROUND DRAWS IT. The first
 // build gave every patch the paint's starting tint (`tint_rough`) and stood
 // it upright: in the pictures the blades were darker than the paint at noon
 // and paler in the afternoon. Both materials are the same toon material
 // under the same lights, so the difference was everything the ground does
 // to that tint before light -- the baked relief, the raking light from the
 // sun's side, the slope's drying, the patches, the shade under trees
 // (floor.js roughPaint) -- and the light itself, which falls on the
 // ground's own slope where the blade's normal pointed straight up. So each
 // patch is coloured with the paint at its own root (floor.js roughPaint,
 // from the same fields the ground reads), and stands square to the ground,
 // so its up normal turns into the ground's and the light falls on both
 // alike. The tip's colour is in the geometry's vertex colour as tip over
 // root, so vertex colour times the patch's colour runs from the paint at the
 // root to the tip with no work in the fragment shader. Read with each tile:
 // the colour lab's live changes reach tiles built after them.
 // Read with each tile, and every tile, colony and far blade painted again
 // when the paint moves (carpetPainter refresh; updateGrass below).
 let carpetMats=[],carpetHeads=[];const tipGeo=[],carpetNormal=new T.Vector3(),carpetTilt=new T.Quaternion(),pc3=[0,0,0];
 let painter=null,tips=null,edges=[];const fr=carpet?floorOf(bio,'rough'):null,fn=carpet?floorOf(bio,'native'):null;
 view.grassTopAt=null; // the aim line's lift: set below on a carpet landscape, none on another course

 if(carpet){
  // The paint and the tip's colour: carpetPainter, shared with the colonies.
  // Lawn's tip the root's own hue, lighter and a little yellower; fescue's
  // toward the long-grass accent from the base of the ground it grows on
  // (floor.js tipRatio, tipGroups): a geometry and a mesh a tile a tip group.
  painter=carpetPainter(view);
  tips=tipGroupsOf(painter,Object.keys(carpet.kinds),g=>floorOf(bio,g)?.key);
  for(const t of tips.groups){const geo=bladeGeometry(t.kind,w.seed+':carpet',painter,t.ground);tipGeo.push(geo);view.resources?.push(geo);}
  view.floorClear??={value:new T.Vector4(1e6,0,1e6,0)};view.floorFocus??={value:new T.Vector2()};
  // The gust's push a little freer than the tuft's .2: the carpet is what
  // shows the waves crossing the rough. PLACED.
  // The ramp (floor.js NATIVE_LOOK; the lawn's is 1, drawn as before), and a
  // stand's heads on a share of its patches, kept past the thinning (below).
  // (The native stand's: no other ground's kind carries heads.)
  const headShare=fn?KINDS[fn.key]?.headShare??0:0;
  // THE CONTRAST EASES OUT BEFORE THE CARPET ENDS (floor.js EASE, easeGlsl;
  // the carpet's end, 30 November 2026): the regular rough's tip groups
  // (a kind with `ease`: the lawn, the Badlands' grama) draw with a second
  // carpet material whose blades' light and dark go to the paint's with
  // distance from the ring's centre; every other group with the first. No
  // draw more (a tile already draws a mesh a tip group), and since the
  // performance pass no program more: the two share one, the ease's numbers
  // uniforms (makeCarpet below).
  const easeKind=tips.groups.map(t=>KINDS[t.kind]?.ease?KINDS[t.kind]:null),easeAt=easeRange(ft);
  // The grounds past rough and native that the paint blends over the rough
  // here and the carpet follows (the last five: hardpan, waste), from the
  // landform's own list; a built course has none (its lie decides).
  edges=['hardpan','waste'].filter(g=>Object.values(w.landform?.kinds??{}).includes(g));
  const makeCarpet=ek=>{
  const carpetMat=rampMaterial(groundLit(windMaterial(new T.MeshToonMaterial({color:'#ffffff',side:T.DoubleSide,vertexColors:true,gradientMap:toonRamp(view)}),view,.3,true)),'instanceColor',null,'-carpet');
  // The eased end's numbers as this material's own uniforms (floor.js
  // easeValues, EASE_GLSL): the plain material and the eased one are the same
  // program text, so ONE program (the carpet's performance pass, item 3).
  const compile=carpetMat.onBeforeCompile,key=carpetMat.customProgramCacheKey,ev=easeValues(ek,easeAt);
  const easeU={carpetEase:{value:new T.Vector3(...ev.ease)},carpetEaseMottle:{value:new T.Vector3(...ev.mottle)}};
  carpetMat.userData.carpetEase=easeU;
  // The haze and the clouds' shade at the blades' corners (world-point.js
  // CARPET_HAZE_AT_VERTEX, off unless measured): mist.js and cloud-shadows.js read this.
  if(CARPET_HAZE_AT_VERTEX)carpetMat.userData.hazeAtVertex=true;
  carpetMat.customProgramCacheKey=()=>key.call(carpetMat)+'-carpet-'+fadeRange+'-h'+headShare+'-lane-easeu-early'+(THIN_SORT?'-bits':'')+(CARPET_ONE_TAP?'-tap1':'')+(CARPET_HAZE_AT_VERTEX?'-hazev':'');
  carpetMat.onBeforeCompile=shader=>{compile(shader);shader.uniforms.floorClear=view.floorClear;shader.uniforms.floorFocus=view.floorFocus;Object.assign(shader.uniforms,easeU);
   shader.vertexShader=patchShader(patchShader(patchShader(shader.vertexShader,'#include <common>','#include <common>\nattribute vec3 bladeRoot;uniform vec4 floorClear;uniform vec2 floorFocus;'+EASE_GLSL_DECL+'\n'+THIN_HASH_GLSL+'\n'+CLEAR_GLSL,'the carpet'),
    // THE KEEP BEFORE THE WIND (the carpet's performance pass, item 2): the
    // fade, the thinning and a stand's heads need only the instance, so they
    // are worked out before windMaterial's gusts, and a blade they keep none
    // of leaves the picture there (all three of its corners share the
    // patch's keep and its `bladeRamp.z`): the wind's noise and the lane are
    // never computed for it. It ended at a point before, which draws nothing.
    // The thinning with distance (floor.js THIN) by a hash of where the patch
    // stands (floor.js thinHashAt: the bits of its position, THIN_SORT).
    'vec4 mvPosition=vec4(transformed,1.0);',`vec3 carpetAt=instanceMatrix[3].xyz;float carpetFar=distance(carpetAt.xz,floorFocus);${EASE_GLSL}float carpetThin=${thinGlsl(ft.fade[0],'carpetFar',thinHashAt('carpetAt'))};float carpetKeep=(1.-smoothstep(${fadeRange},carpetFar))*mix(carpetThin,${headShowGlsl(headShare,'carpetAt')},bladeRamp.z);if(carpetKeep<=0.){gl_Position=vec4(0.,0.,2.,1.);return;}vec4 mvPosition=vec4(transformed,1.0);`,'the carpet\'s keep'),
    // Whole toward the patch's root only for the fade and the thinning; then
    // each blade toward its own root in the camera's lane (floor.js
    // laneHeightAt, CLEAR.lane; p7): shortened, its footprint whole, and a
    // blade the wind pushed shortened with its push, not left lying as a
    // streak. Nothing is cleared for the ball or the aim (p8: the owner saw both).
    'mvPosition=modelViewMatrix*mvPosition;',`vec3 carpetBlade=carpetAt+((instanceMatrix*vec4(bladeRoot.x,0.,bladeRoot.z,1.)).xyz-carpetAt)*carpetKeep;mvPosition.xyz=carpetBlade+(carpetAt+(mvPosition.xyz-carpetAt)*carpetKeep-carpetBlade)*floorLaneHeight(carpetAt,cameraPosition,floorClear,length(instanceMatrix[1].xyz));mvPosition=modelViewMatrix*mvPosition;`,'the carpet');
   // ONE SHADOW TAP A BLADE (floor.js CARPET_ONE_TAP, oneTapShadow): three's
   // shadow chunk, its five-tap PCF made one tap, in this program's text only.
   if(CARPET_ONE_TAP)shader.fragmentShader=patchShader(shader.fragmentShader,'#include <shadowmap_pars_fragment>',oneTapShadow(T.ShaderChunk.shadowmap_pars_fragment),'the carpet\'s shadow tap');};
  view.lazyMaterials?.push(carpetMat);
  return carpetMat;
  };
  // One material a distinct eased kind (the lawn's and grama's numbers are the
  // stop's, so a landscape has one), and the plain one for the rest: since the
  // performance pass all of them one program, their numbers uniforms.
  const plain=easeKind.some(k=>!k)?makeCarpet(null):null,easeMats=new Map();
  carpetMats=easeKind.map(k=>{if(!k)return plain;const s=JSON.stringify(easeValues(k,easeAt));if(!easeMats.has(s))easeMats.set(s,makeCarpet(k));return easeMats.get(s);});
  carpetHeads=tips.groups.map(t=>(KINDS[t.kind]?.head?.stems??0)>0&&headShare>0);
  carpetMats.forEach((m,k)=>{if(carpetMats.indexOf(m)===k)standIn(tipGeo[k],m);});
  // THE AIM LINE RIDES ON THE GRASS (p8: the aim no longer clears a line
  // through it). The carpet's tallest top at a spot, in metres over the
  // ground: on rough and native ground the tallest patch its kinds grow there
  // (their tops at the draw's highest, mixed by the native share as the
  // patches are, short at a tee's edge and in its carry as they are), 0 on a
  // lawn or anything else. renderer.js setAim lifts a full shot's line to it.
  // The last five: any ground with a kind, and a kind with a cover of its own
  // (scrub, wiregrass) at its tallest only as far as twice its share allows,
  // so the line does not float its tallest patch's height over the paint
  // between sparse patches. PLACED.
  view.grassTopAt=(x,z)=>{
   const surface=w.surface(x,z),turf=surface==='rough'||surface==='native',own=turf?null:floorOf(bio,surface);if(!turf&&!own)return 0;
   let fade=1;if(tall){fade=nearTee(x,z);if(fade>0)fade=Math.min(fade,inCarry(x,z));}
   const top=f=>f&&f.kind!=='lawn'?bladeHeight(f,fade,1)*Math.min(1,(f.share??1)*2):0;
   if(!turf)return top(own);
   const s=painter.shareAt(x,z,surface);
   return top(fr)*(1-s)+top(fn)*s;
  };
 }
 // The ring of tiles: the carpet `ft.range` each way, and where heather's
 // cushions or the forest floor ride on the tiles, out to where they fade
 // (floor.js decorRange) -- those outer tiles carry only them.
 const RANGE=carpet?(floorOn||heathParts?decorRange(ft):ft.range):2;
 // Heather's cushions a square metre as the old ring grew them.
 const heathP=carpet?heathShare(carpet,ft,bio.scatter.tufts,view.quality?.nearGrass??1):0;
 // A tile is a group of one mesh a kind that grew, the heather and the forest
 // floor: nothing empty is kept, so no mesh without instance colours is ever
 // drawn (the B7 note below), and no draw is made for nothing.
 // `reach` the tile's ring (floor.js ringTiles): past the carpet's own range
 // a tile carries only the heath and the forest floor.
 const tall=!!carpet&&Object.values(carpet.kinds).some(k=>k.kind!=='lawn');
 // The fallen needles' field (course.js fallenField) the ground paints straw
 // from, and whether any of it lies within the paint's reach of a tile.
 const fallen=w.fallenField,fallenSample=fallen?(x,z)=>Math.abs(x)<fallen.ex&&Math.abs(z)<fallen.ez?wildAt(fallen,'g',x,z):0:null;
 const strawNear=(tx,tz)=>{
  const f=fallen,m=STRAW.reach+1,toI=x=>Math.floor((x/f.ex+1)*.5*f.Sx),toJ=z=>Math.floor((z/f.ez+1)*.5*f.Sz);
  const i0=Math.max(0,toI(tx*tileSize-m)-1),i1=Math.min(f.Sx-1,toI((tx+1)*tileSize+m)+1),j0=Math.max(0,toJ(tz*tileSize-m)-1),j1=Math.min(f.Sz-1,toJ((tz+1)*tileSize+m)+1);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(f.g[j*f.Sx+i])return true;
  return false;
 };
 let scratch=null;
 const carpetTile=(tx,tz,reach=0)=>{
  const grow=reach<=ft.range,rnd=tileRandom(w.seed,tx,tz),count=tileCandidates(carpet,ft),heaths=[];
  // A record of its meshes (FLAT_TILES), or a group as before.
  const tile=FLAT_TILES?{meshes:[]}:new T.Group(),put=FLAT_TILES?m=>{m.matrixAutoUpdate=false;m.updateMatrix();tile.meshes.push(m);}:m=>tile.add(m);
  // THE TILE'S PATCHES GATHERED FIRST, THEN WRITTEN (the carpet's performance
  // pass, items 1 and 6): a tip group's patches go into scratch arrays as they
  // grow, then into a mesh of exactly as many as grew (it was a mesh of all
  // 1,296 cells a group, its count pulled back: about 99 KB a mesh, most of it
  // empty, sent to the card whole), in the order of their thinning hash
  // (floor.js thinHash, tileShown), so the frame can draw only the front of
  // the list the thinning can show at the tile's distance (`thinTiles` below).
  scratch??=tipGeo.map(()=>({m:new Float32Array(count*16),c:new Float32Array(count*3),h:new Float32Array(count),o:new Uint32Array(count)}));
  const kept=grow?tipGeo.map(()=>0):[];
  // Pine straw's painted edge (floor.js strawShare): asked only on a tile
  // with straw within its reach, so open rough pays nothing (it asked the lie,
  // `groundCover`, a patch until stage C). A built course has no field: the lie.
  const straw=grow&&fallen&&strawNear(tx,tz);
  // A NATIVE EDGE FEATHERED (the last five, round 2; floor.js carpetOf
  // `feather`, Prairie's record). Where the native ground's lie and paint
  // step at a line -- Prairie's tees hold their carry rough inside the native
  // field, and both the lie and the paint cut there, so round 1's bluestem
  // stood as a wall against the lawn -- the stand's kind and height follow
  // the native share averaged over `feather` metres either way (a box blur of
  // the share on a 1.5 m grid over the tile and its margin: about 230 lookups
  // a tile, against the tile's 1,296 cells), so it shortens and thins into the
  // lawn over a few metres on both sides. The root keeps the paint's own
  // share. PLACED: the grid's 1.5 m.
  const featherAt=grow&&fn?.feather>0?(()=>{
   const F=fn.feather,S=1.5,ox=tx*tileSize-F,oz=tz*tileSize-F,N=Math.ceil((tileSize+2*F)/S)+1,R=Math.max(1,Math.round(F/S)),g=new Float32Array(N*N),b=new Float32Array(N*N),c=new Float32Array(N*N);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=ox+i*S,z=oz+j*S,s=w.surface(x,z);g[j*N+i]=s==='rough'||s==='native'?painter.shareAt(x,z,s):0;}
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){let t=0,n=0;for(let k=Math.max(0,i-R);k<=Math.min(N-1,i+R);k++){t+=g[j*N+k];n++;}b[j*N+i]=t/n;}
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){let t=0,n=0;for(let k=Math.max(0,j-R);k<=Math.min(N-1,j+R);k++){t+=b[k*N+i];n++;}c[j*N+i]=t/n;}
   return (x,z)=>{const fx=Math.max(0,Math.min(N-1.001,(x-ox)/S)),fz=Math.max(0,Math.min(N-1.001,(z-oz)/S)),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j;
    return (c[j*N+i]*(1-u)+c[j*N+i+1]*u)*(1-v)+(c[(j+1)*N+i]*(1-u)+c[(j+1)*N+i+1]*u)*v;};
  })():null;
  for(let i=0;i<(grow||heathParts?count:0);i++){
   const s=carpetCell(rnd,tx,tz,ft,i),x=s.x,z=s.z;
   if(Math.abs(x)>w.halfX||Math.abs(z)>w.halfZ)continue;
   // A cell the tier's density does not grow grows nothing but a heather
   // cushion (which reads every cell's `roll`): skipped before any question
   // of the world (the performance pass, item 6; it was asked at the patch's
   // last test, below, after the surface and the third grounds' shares).
   if(!s.grow&&!heathParts)continue;
   const surface=w.surface(x,z);
   if(surface==='heather'&&heathParts){
    if(s.roll<heathP){const h=.3+s.u*.25;dummy.position.set(x,w.height(x,z),z);dummy.rotation.set(0,s.turn,0);dummy.scale.set(h,h,h);dummy.updateMatrix();heaths.push(dummy.matrix.clone());}
    continue;
   }
   if(!grow||!s.grow)continue;
   // THE THIRD GROUNDS (the last five, 30 November 2026): where the paint
   // blends hardpan or waste over the rough (painter.groundShareAt), a patch
   // is that ground's by a hash of the cell against its share there, and
   // otherwise the rough's (or native's), on either side of the lie's line, so
   // the carpet thins across the band as the paint does; its root is the
   // blended paint. A ground with no kind (Desert Resort's hardpan) grows
   // nothing for its share: the lawn gives way to the pan as the paint does.
   // Landscapes with neither ground in their landform are as they were.
   const turf=surface==='rough'||surface==='native';
   let g3=null,s3=0;
   for(const g of edges){const v=painter.groundShareAt(x,z,g,surface);if(v>s3){s3=v;g3=g;}}
   if(!turf&&!g3){if(!floorOf(bio,surface))continue;g3=surface;s3=1;}
   const third=!!g3&&((s.roll*733.1)%1)<s3,f=third?floorOf(bio,g3):turf?floorOf(bio,surface):fr;
   if(!f||!s.grow||offDrive(x,z)||(!fallen&&w.groundCover(x,z)==='straw')||onShoreBank(w,x,z,false))continue;
   // Shrunk away toward the straw's painted edge, gone where the paint is
   // straw: no blade lies over it (floor.js STRAW). Not on native ground:
   // there the ground paints native over the needles (ground.js), and the
   // straw rule left 10 to 15% of the Pacific Northwest's native ground bare
   // paint under its conifers (30 November 2026; RESEARCH.md, *Native grass
   // where there was none*).
   const strawK=straw&&surface!=='native'?strawKeep(strawShare(fallenSample,x,z)):1;
   if(strawK<.05)continue;
   // Fescue short at a tee's edge and in its carry, as the old ring's tall
   // grass was (below); lawn is short everywhere (bladeHeight).
   let fade=1;
   if(tall){fade=nearTee(x,z);if(fade>0)fade=Math.min(fade,inCarry(x,z));}
   // Across the rough's edge with native ground, the native's share of the
   // paint there picks the kind and mixes the height (floor.js blendedPatch).
   const share=turf?painter.shareAt(x,z,surface):0,p=third?{floor:f,h:bladeHeight(f,fade,s.u),native:false}:blendedPatch(fr,fn,featherAt&&turf?featherAt(x,z):share,fade,s.u,(s.turn*157.3)%1);
   if(!p)continue;
   // A kind with its own cover (floor.js shareGrows, a record's `share`: the
   // last five's scrub and wiregrass, a thinner fallback): only that share of
   // the grid's points, point by point, on whichever ground.
   if(p.floor.share!=null&&!shareGrows(p.floor,s.keep,ft.density))continue;
   // The stand's drift in height and tone (floor.js NATIVE_LOOK.drift), the
   // far stand's the same at the same spot.
   const dr=p.native&&isStand(p.floor)&&(DRIFT.height||DRIFT.tone)?driftAt(x,z):0;
   const h=p.h*strawK*(1+DRIFT.height*dr),k=tips.of[third?g3:p.native?'native':'rough']??0,q=patchScale(p.floor,p.h)*strawK,y=w.height(x,z);
   // Square to the ground (above): its normal from the heights 0.4 m either side. PLACED.
   carpetNormal.set(w.height(x-.4,z)-w.height(x+.4,z),.8,w.height(x,z-.4)-w.height(x,z+.4)).normalize();
   dummy.position.set(x,y,z);dummy.quaternion.setFromAxisAngle(UP,s.turn).premultiply(carpetTilt.setFromUnitVectors(UP,carpetNormal));// One shape a kind, so no two neighbours may show it alike: turned at
   // random, mirrored for half of them and stretched a little differently
   // along each side (from bits of draws the cell already has). PLACED: up to 15%.
   const mirror=(s.keep*997)%1<.5?-1:1,sx=.85+.3*((s.u*613)%1),sz=.85+.3*((s.roll*389)%1);
   dummy.scale.set(q*sx*mirror,h,q*sz);dummy.updateMatrix();
   // The paint times the patch's own colour (floor.js patchColour): its value
   // or the lawn's and the stand's mottle, the drift's tone, and a stand's move
   // between two colours of its family (`hue`, Northern Woods copper to straw)
   // or along its family's own run (`run`). THE ROUGH'S CONTRAST.
   const pc=patchColour(p.floor,s.value,dr,p.native?painter.looks.get(p.floor.family):null,pc3);
   painter.paintAt(x,z,carpetNormal,share,color,g3,s3);color.setRGB(color.r*pc[0],color.g*pc[1],color.b*pc[2]);
   const sc=scratch[k],j=kept[k]++;dummy.matrix.toArray(sc.m,j*16);sc.c[j*3]=color.r;sc.c[j*3+1]=color.g;sc.c[j*3+2]=color.b;
   // The hash of the position the card will read (the float32 just written).
   sc.h[j]=thinHash(sc.m[j*16+12],sc.m[j*16+14]);
  }
  // Each group's patches in rising hash (THIN_SORT; the build before kept the
  // order they grew in), into a mesh of exactly as many.
  for(let k=0;k<kept.length;k++){
   const n=kept[k];if(!n)continue;
   const sc=scratch[k],ord=sc.o.subarray(0,n);for(let i=0;i<n;i++)ord[i]=i;
   if(THIN_SORT)ord.sort((a,b)=>sc.h[a]-sc.h[b]);
   const m=new T.InstancedMesh(tipGeo[k],carpetMats[k],n),ma=m.instanceMatrix.array,col=new Float32Array(n*3),hs=new Float32Array(n);
   for(let i=0;i<n;i++){const o=ord[i];ma.set(sc.m.subarray(o*16,o*16+16),i*16);col[i*3]=sc.c[o*3];col[i*3+1]=sc.c[o*3+1];col[i*3+2]=sc.c[o*3+2];hs[i]=sc.h[o];}
   m.instanceColor=new T.InstancedBufferAttribute(col,3);
   // `thin` the hashes in the mesh's order, `heads` a group the thinning may not cut.
   m.userData={noCull:true,thin:hs,heads:carpetHeads[k]};m.receiveShadow=true;m.computeBoundingSphere();put(m);
  }
  if(heaths.length)for(const m of partsTile(heathParts,heaths,heathLeaf,heathAccent))put(m);
  if(floorOn)for(const m of floorTile(tx,tz,keyOf(tx,tz)))put(m);
  // `version` the paint it was painted with, `grow` whether it carries carpet.
  tile.userData={tx,tz,grow,version:painter.version};
  if(FLAT_TILES){tile.dispose=()=>{for(const c of tile.meshes)c.dispose();};return tile;}
  tile.dispose=()=>{for(const c of tile.children)c.dispose();};
  tile.visible=tile.children.length>0;
  return tile;
 };
 const tuftTile=(tx,tz)=>{
  const key=keyOf(tx,tz),clumps=[],heaths=[];
  // Written straight into the mesh rather than cloned into arrays and copied in
  // afterwards: that was two throwaway objects per surviving blade, about 2500 a
  // tile. The mesh is allocated for every candidate and its count pulled back to
  // what survived, which is the only way round needing the total up front.
  // `nearGrass` (graphics.js; the Phone tier): a share of the candidates, the
  // first of the same seeded draw, so what is left stands where it stood.
  const rng=random(w.seed+':grass:'+key),count=Math.round(biomeOf(w.settings.biome).scatter.tufts*(view.quality?.nearGrass??1));
  const mesh=new T.InstancedMesh(geometry,material,count);
  let kept=0;
  // ROUGH ONLY. The semi-rough used to carry blades too, at 3.5 cm -- stubble
  // that cost a full instance each and read as noise on a surface whose job is
  // to be visibly BETWEEN fairway and rough. The mown-height difference is the
  // information; geometry on top of it was not adding any.
  for(let i=0;i<count;i++){const x=(tx+rng())*tileSize,z=(tz+rng())*tileSize,surface=w.surface(x,z);
   if(surface==='heather'&&heathParts){
    if(Math.abs(x)<=w.halfX&&Math.abs(z)<=w.halfZ&&rng()<.3){const h=.3+rng()*.25;dummy.position.set(x,w.height(x,z),z);dummy.rotation.set(0,rng()*6.28,0);dummy.scale.set(h,h,h);dummy.updateMatrix();heaths.push(dummy.matrix.clone());}
    continue;
   }
   if(!allows(surface,'grass')||offDrive(x,z)||w.groundCover(x,z)==='straw'||Math.abs(x)>w.halfX||Math.abs(z)>w.halfZ||onShoreBank(w,x,z,false))continue;
   // Not tall round a tee (the cartoon overhaul): a metre of grass in front of
   // the pad hid the ball from the golfer's own eye (lakeshore-r3, -r4). The
   // polish goal: not a wall at 10 m from the tee's point, but a fade from the
   // mown tee's edge (teeFade) -- tall grass thinning and shortening toward it.
   const tallHere=biomeOf(w.settings.biome).scatter.tallGrass||surface==='native';
   // Not tall in the CARRY either (round 8 of the far-landscape goal's shared
   // fairways, judged from the tee): between a tee and the start of its
   // fairway, inside the hole's corridor, waist-high grass hid the whole
   // fairway beyond -- a links' broad shared fairway read from its tee as a
   // thin strip on the horizon. The rough there stays short, so the golfer
   // sees where to aim, and grows tall again over 8 m outside the corridor.
   let fade=nearTee(x,z);
   if(tallHere&&fade>0)fade=Math.min(fade,inCarry(x,z));
   // Round 2: none at all within the clear margin (round 1 let 15% through
   // there, and those stood as spikes at the tee's edge from the ground).
   const tall=tallHere&&(fade>=1||rng()<Math.pow(fade,.7)),height=tall?(.6+rng()*.65)*(.35+.65*fade):.09+rng()*.17;
   if(tall&&clumpParts){
    if(rng()<.4){const h=clumpHeight*(.75+rng()*.5)*(.35+.65*fade);dummy.position.set(x,w.height(x,z),z);dummy.rotation.set(0,rng()*6.28,0);dummy.scale.set(h,h,h);dummy.updateMatrix();clumps.push(dummy.matrix.clone());}
    continue;
   }
   dummy.position.set(x,w.height(x,z),z);dummy.rotation.set(0,rng()*6.28,0);dummy.scale.set(tall?1:.8,height,tall?1:.8);dummy.updateMatrix();
   mesh.setMatrixAt(kept,dummy.matrix);
   color.set(tall?'#bd9e5f':w.bio.rough).lerp(new T.Color(tall?'#e8d797':'#aebd69'),rng()*.35);
   mesh.setColorAt(kept,color);
   kept++;
  }
  mesh.count=kept;
  mesh.userData={tx,tz,noCull:true};mesh.receiveShadow=true;mesh.computeBoundingSphere();
  // A tile with no rough in it (the sea, a lake, a fairway) grows nothing, and
  // never had a colour set, so its mesh carries no instance colours -- which is a
  // different shader from every other tile's. Drawn, it built that shader on the
  // spot for nothing: 96 ms, the first thing an Ultra course on Island did (B7).
  // Kept as a record of the tile, and hidden unless its forest floor grew
  // something (a hidden parent would hide that too).
  // The floor rides on the grass tile as its children, so parking, evicting
  // and disposing a tile carries it along without a second bookkeeping.
  if(clumps.length)for(const m of clumpTile(clumps))mesh.add(m);
  if(heaths.length)for(const m of partsTile(heathParts,heaths,heathLeaf,heathAccent))mesh.add(m);
  if(floorOn)for(const m of floorTile(tx,tz,key))mesh.add(m);
  if(mesh.children.length){const dispose=mesh.dispose.bind(mesh);mesh.dispose=()=>{for(const c of mesh.children)c.dispose();dispose();};}
  mesh.visible=kept>0||mesh.children.length>0;
  return mesh;
 };
 const buildTile=carpet?carpetTile:tuftTile;
 // A tile into the ring and out of it: a record's meshes one by one
 // (FLAT_TILES), a group or a tuft tile's mesh whole.
 const show=t=>{if(!t.meshes){group.add(t);return;}for(const m of t.meshes){group.add(m);m.matrixWorldNeedsUpdate=true;}};
 const unshow=t=>{if(!t.meshes){group.remove(t);return;}for(const m of t.meshes)group.remove(m);};
 if(carpet&&FLAT_TILES)group.userData.tiles=tiles;
 // Out of range, but probably not for long. Held with its buffers intact and
 // evicted oldest-first, so a bounded amount of memory buys back the rebuild.
 const park=(key,mesh)=>{
  unshow(mesh);parked.set(key,mesh);
  while(parked.size>CACHE){const oldest=parked.keys().next().value;parked.get(oldest).dispose();parked.delete(oldest);}
 };
 let focusOnBall=false,repaintQueue=[];
 const fresh=(tile,reach)=>!!tile&&(!carpet||tile.userData.version===painter.version&&tile.userData.grow===(reach<=ft.range));
 const reconcile=(cx,cz)=>{
  for(const [key,mesh] of tiles)
   if(Math.abs(mesh.userData.tx-cx)>RANGE||Math.abs(mesh.userData.tz-cz)>RANGE){tiles.delete(key);park(key,mesh);}
  // Rebuilt rather than appended: a queue from where the camera used to be is a
  // list of ground it is walking away from.
  pending.length=0;
  // A carpet tile is built again where it was painted with paint since moved,
  // or carries carpet where it now should not or the other way round; until
  // the new one is built the old one stays drawn (updateGrass).
  if(carpet){for(const t of ringTiles(cx,cz,RANGE))if(!fresh(tiles.get(t.key),t.reach))pending.push(t);return;}
  for(let tz=cz-RANGE;tz<=cz+RANGE;tz++)for(let tx=cx-RANGE;tx<=cx+RANGE;tx++){
   const key=keyOf(tx,tz);
   if(!tiles.has(key))pending.push({key,tx,tz,reach:Math.max(Math.abs(tx-cx),Math.abs(tz-cz))});
  }
  pending.sort((a,b)=>a.reach-b.reach);
 };
 // ONLY WHAT THE THINNING CAN SHOW IS DRAWN (the carpet's performance pass,
 // item 1; floor.js tileShown): each live tile's meshes draw the front of
 // their hash-ordered patches up to the bound at the tile's nearest point to
 // the ring's centre this frame, and a tile wholly past the fade's end draws
 // nothing (no draw). Every frame, after the centre has moved: a distance and
 // a binary search a mesh. Nothing is written to the card.
 const thinTiles=()=>{
  const f=view.floorFocus.value;
  for(const tile of tiles.values()){
   const {tx,tz}=tile.userData,d=tileNear(f.x,f.y,tx*tileSize,tz*tileSize,(tx+1)*tileSize,(tz+1)*tileSize);
   for(const m of tile.meshes??tile.children){const h=m.userData.thin;if(!h)continue;const n=tileShown(h,d,ft.fade,m.userData.heads);m.count=n;m.visible=n>0;}
  }
 };
 // Returns whether it did any work, so warmUp can drain the queue against a time
 // budget rather than guessing at a tile count.
 const stepGrass=()=>{
  // Where the carpet parts this frame (floor.js CLEAR): round the ball where
  // it is shown, and along the camera's lane to it unless the camera is
  // following it in flight. Not along the aim (p8).
  if(carpet){
   const b=view.ball,shown=!!b?.visible,c=view.floorClear.value,mode=view.config?.mode;
   const p=view.camera.position,lane=shown&&!view.trackingBall&&mode!=='free'&&Math.hypot(p.x-b.position.x,p.z-b.position.z)<CLEAR.lane.reach;
   if(shown)c.set(b.position.x,b.position.y,b.position.z,lane?1:0);else c.set(1e6,0,1e6,0);
   // The ring's centre: the ball in play, else the camera, sliding between
   // (floor.js FOCUS). A play camera's only: not free flight, the overview or
   // the menu's circling camera; held on the ball out to FOCUS.leave.
   const play=mode!=='free'&&mode!=='overview'&&!view.orbiting;
   const f=view.floorFocus.value,t=focusTarget(p,b?.position??p,{shown,tracking:!!view.trackingBall,play,onBall:focusOnBall}),n=focusStep({x:f.x,z:f.y},t);f.set(n.x,n.z);focusOnBall=t.onBall;
   // THE PAINT MOVED (a Graphics cue, the colour lab, the sun turned): every
   // tile is painted again as the ring is rebuilt, one a frame and each shown
   // until its successor is built; the parked tiles go; the colonies and the
   // far blades are painted again `REPAINT_CHUNK` instances a frame.
   if(painter.refresh()){
    for(const m of parked.values())m.dispose();parked.clear();lastKey='';
    repaintQueue=painter.repaints.map(r=>({...r,k:0}));
   }
   for(let budget=REPAINT_CHUNK;budget>0&&repaintQueue.length;){
    const job=repaintQueue[0],n=recolourInstances(view,job.mesh,job.paint,job.k,job.k+budget),did=Math.max(0,Math.min(budget,n-job.k));
    job.k+=did;budget-=did;if(job.k>=n)repaintQueue.shift();
    if(!did)break;
   }
  }
  const at=carpet?{x:view.floorFocus.value.x,z:view.floorFocus.value.y}:view.camera.position;
  const cx=Math.floor(at.x/tileSize),cz=Math.floor(at.z/tileSize),key=keyOf(cx,cz);
  if(key!==lastKey){lastKey=key;reconcile(cx,cz);}
  // One a frame, nearest first, so the ground under the camera fills in before
  // the edge of the ring does.
  const next=pending.shift();
  if(!next)return false;
  const held=parked.get(next.key);
  if(held&&fresh(held,next.reach)){parked.delete(next.key);tiles.set(next.key,held);show(held);return true;}
  if(held){parked.delete(next.key);held.dispose();}
  const mesh=buildTile(next.tx,next.tz,next.reach);
  // The tile it replaces (painted with paint since moved, or carrying carpet
  // it no longer should), drawn until now.
  const old=tiles.get(next.key);if(old){unshow(old);old.dispose();}
  tiles.set(next.key,mesh);show(mesh);
  // Counted for Watch this device (renderer.js `frameWork`): what a slow frame did.
  if(view.frameWork)view.frameWork.tiles++;
  return true;
 };
 view.updateGrass=carpet?()=>{const did=stepGrass();thinTiles();return did;}:stepGrass;
 // Parked tiles are out of the group, so the scene walk in disposeCourse cannot
 // find them. Without this they leak a rebuild's worth of buffers per course.
 view.resources?.push({dispose:()=>{for(const mesh of parked.values())mesh.dispose();parked.clear();}});
}
