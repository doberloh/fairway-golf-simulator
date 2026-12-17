import * as T from 'three';
import {biomeOf} from './biomes.js';
import {strikeMoment,contactMoment,particleAt,ringAt,seenSize,pointSizeFor,shadeColour,ringInnerAt,peltAt,bitColour,waterTint,MOMENTS} from './shot-moments.js';
import {groundTints} from './ground.js';
import {turfPalette} from './textures.js';
// THE SHOT'S MOMENTS' POOL (piece 5, parts 1 and 2a; shot-moments.js decides
// what is thrown). Allocated once per course, never grown: three dot bursts
// (grains, drops or turf bits), two dust bursts, six rings, two pelts; when
// every one is busy the oldest is taken. Nothing alive, nothing shown and no
// per-frame work.
export const MOMENT_POOL={dots:3,dust:2,rings:6,dotSlots:150,dustSlots:16};
// World sizes of a dot, before the far-camera rule (shot-moments seenSize).
// PLACED, as every moment number is (RESEARCH, *The shot's moments*).
export const DOT_METRES={sand:.085,water:.09,dust:.42,turf:.11};
// THE PELTS (part 2a): two flying pieces of turf, the oldest reused.
export const PELT_POOL=2;
const BALL_R=.02135;
// ONE PROGRAM FOR EVERY ROUND DOT: a PointsMaterial with per-dot alpha (a
// four-component colour), round by discarding outside the circle. The same
// function and cache key on every instance, so grains, drops and dust share
// it; its stand-in (renderer.js THE STAND-INS) builds and draws it behind the
// loading screen.
const roundDot=s=>{s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(length(gl_PointCoord-vec2(.5))>.5)discard;');};
const roundDotKey=()=>'fairway-round-dot-1';
function dotMaterial(color){const m=new T.PointsMaterial({color,size:.1,vertexColors:true,transparent:true,depthWrite:false});m.onBeforeCompile=roundDot;m.customProgramCacheKey=roundDotKey;return m;}
function dotGeometry(slots){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(slots*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(new Float32Array(slots*4).fill(1),4).setUsage(T.DynamicDrawUsage));g.setDrawRange(0,0);return g;}
// The strike ring's own material, so the moments' rings are its program too.
const ringMaterial=color=>new T.MeshBasicMaterial({color,transparent:true,opacity:0,side:T.DoubleSide,forceSinglePass:true,depthWrite:false});
export function aimTarget(origin,degrees,distance){const a=degrees*Math.PI/180;return{x:origin.x+Math.sin(a)*distance,z:origin.z+Math.cos(a)*distance};}
export function windDrift(settings){const speed=Math.max(0,Math.min(25,settings.wind||0)),a=(settings.windDirection||0)*Math.PI/180;return {x:Math.sin(a)*speed*.44704,z:Math.cos(a)*speed*.44704,count:speed===0?0:Math.min(76,Math.round(8+speed*2.7))};}
export function localWind(settings,rotation){const w=windDrift(settings),c=Math.cos(rotation),s=Math.sin(rotation);return [w.x*c-w.z*s,0,w.x*s+w.z*c];}
export function createShotEffects(view){
 const rng=()=>Math.random(),group=new T.Group(),wind=windDrift(view.world.settings),bio=biomeOf(view.world.settings.biome),dust=bio.dust,color=bio.spray;
 const positions=new Float32Array(76*3),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));g.setDrawRange(0,wind.count);const mat=new T.PointsMaterial({color,size:dust?.065:.1,transparent:true,opacity:.6,depthWrite:false});
 // A TAIL, WHICH MEANS THE SPRITE HAS TO KNOW WHICH WAY IT IS TRAVELLING.
 // `gl_PointCoord` is screen space and axis-aligned, so the shape cannot work
 // it out for itself. The wind is one vector for the whole scene, though, so
 // projecting it onto the camera's right and up axes once a frame gives every
 // particle the screen direction it needs from a single uniform.
 //
 // The tail is SHAPE, not an alpha gradient. These sprites are a few pixels
 // across; a gradient over that is invisible, and a second shader injection
 // point to multiply the alpha is a hook into three's fragment chain that
 // this does not need.
 const tail={value:new T.Vector2(0,1)};
 mat.onBeforeCompile=s=>{s.uniforms.uTail=tail;s.fragmentShader='uniform vec2 uTail;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
 vec2 q=gl_PointCoord-vec2(.5);q.y=-q.y;
 float along=dot(q,uTail),across=dot(q,vec2(-uTail.y,uTail.x));
 if(along>.19||along<-.45)discard;
 // Semicircular head ahead of centre, tapering to a point behind it.
 float halfW=along>0.?sqrt(max(0.,.0361-along*along)):.19*pow(1.+along/.45,1.2);
 if(abs(across)>halfW)discard;`);};const debris=new T.Points(g,mat);debris.frustumCulled=false;group.add(debris);
 // Each mote gets its own wobble, or the whole cloud breathes in unison and
 // reads as one object being shaken rather than a lot of light things in
 // moving air. The rates are deliberately unrelated so the pattern does not
 // visibly repeat.
 const seeds=Array.from({length:76},()=>({x:(rng()-.5)*42,y:(rng()-.5)*22,z:(rng()-.5)*42,phase:rng()*6.28,
  sway:.35+rng()*.95,swayRate:.55+rng()*1.5,swayPhase:rng()*6.28,
  bob:.18+rng()*.5,bobRate:.9+rng()*2.1,
  // A little spread in how fast each one is carried: identical speeds look
  // like one texture being scrolled past the camera.
  drag:.72+rng()*.42}));let initialized=false;
 const burstGeo=new T.BufferGeometry();burstGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(48*3),3));const burstMat=new T.PointsMaterial({color:'#b2c26d',size:.09,transparent:true,depthWrite:false}),burst=new T.Points(burstGeo,burstMat);burst.visible=false;burst.frustumCulled=false;group.add(burst);
 const ring=new T.Mesh(new T.RingGeometry(.8,1,48),new T.MeshBasicMaterial({color:'#fff2b7',transparent:true,opacity:0,side:T.DoubleSide,forceSinglePass:true,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.visible=false;group.add(ring);let particles=[],age=2,origin=null,putt=false;
 // THE MOMENTS' POOL, built here once. `tier` is read when a moment fires.
 const bio2=view.world.bio,sandColour=new T.Color(bio2.sand),waterColour=new T.Color(bio2.water||'#4f8fb0');
 // Every dot's colour is its own vertex colour (the material stays white), so
 // sand grains carry their shades (shot-moments shadeColour) and a pool entry
 // a splash reuses after sand is written all one colour again at its start.
 const shade=k=>{const c=shadeColour(sandColour,k);return new T.Color(c.r,c.g,c.b);};
 const colours={sand:sandColour,shades:{dark:shade('dark'),sand:shade('sand'),light:shade('light')},dust:shade('dust'),water:new T.Color('#f6fbff').lerp(waterColour,.12),ring:new T.Color('#ffffff').lerp(waterColour,.18)};
 // PART 2a: each ground's own colour, as the ground is drawn -- the four
 // grasses and the green from turfPalette (the rough toward its tint), the
 // wild grounds from groundTints (ground.js), the tee as the fairway. Made
 // when a moment first asks for it, then kept.
 // `straw`: the pale tint a landing puff's bits are mixed toward (part 2c).
 const fullBio={...biomeOf(view.world.settings.biome),...bio2},tints=new Map(),soil=new T.Color(MOMENTS.soil),straw=new T.Color(MOMENTS.turfLand.straw);
 let turfs=null,wild=null;
 function tintOf(k){
  if(!tints.has(k)){let c;
   if(k==='sand')c=sandColour;
   else if(k==='fairway'||k==='tee'||k==='fringe'||k==='semi'||k==='rough'||k==='green'){turfs??=turfPalette(fullBio);c=new T.Color(turfs[k==='tee'?'fairway':k]);}
   else{wild??=groundTints(fullBio);c=wild[k]?new T.Color(wild[k]):sandColour;}
   tints.set(k,c);}
  return tints.get(k);
 }
 const asColour=c=>new T.Color(c.r,c.g,c.b);
 // The water's drops and rings have no light on them, so the hour is put into
 // their colour as they are thrown (shot-moments waterTint); a moment lasts
 // under four seconds, so it is not followed after that.
 const nightWater=new T.Color(MOMENTS.waterNight),dimmed=c=>asColour(c).multiply(asColour(waterTint(view.solar?.dayness,nightWater)));
 // A plan's colour for each particle: drops one colour; sand and waste in the
 // sand's three shades of their own tint; turf by bit (shot-moments bitColour).
 function colourFor(plan){
  if(plan.material==='water')return dimmed(colours.water);
  const base=tintOf(plan.tint||'sand');
  if(plan.material==='turf')return p=>asColour(bitColour(base,soil,p,plan.deep,straw));
  if(base===sandColour)return p=>colours.shades[p.shade]||colours.sand;
  return p=>asColour(shadeColour(base,p.shade));
 }
 // Dust: sand's own; sandy waste's the same mix of its tint; loose ground's
 // barely lightened (MOMENTS.looseLand.dustMix), so it is the ground's colour.
 const looseDust={...MOMENTS.shades,dust:MOMENTS.looseLand.dustMix};
 const dustColour=plan=>plan.tint&&plan.tint!=='sand'?asColour(shadeColour(tintOf(plan.tint),'dust',plan.tint==='waste'?MOMENTS.shades:looseDust)):colours.dust;
 const dotPool=(n,slots)=>Array.from({length:n},()=>{const pts=new T.Points(dotGeometry(slots),dotMaterial('#ffffff'));pts.visible=false;pts.frustumCulled=false;pts.renderOrder=2;group.add(pts);return {pts,parts:null,origin:{x:0,y:0,z:0},base:.05,age:0,life:0,alive:false};});
 const dots=dotPool(MOMENT_POOL.dots,MOMENT_POOL.dotSlots),dusts=dotPool(MOMENT_POOL.dust,MOMENT_POOL.dustSlots),allDots=[...dots,...dusts];
 const ringGeo=new T.RingGeometry(.86,1,64);
 // RINGS THIN AS THEY GROW: each pooled ring has its own one-band geometry,
 // the mesh scaled to the ring's radius, and its inner row of vertices (the
 // first RING_SEGS+1, RingGeometry's layout) moved in or out so the band
 // stays shot-moments ringBandAt metres wide -- rewritten only while alive.
 const RING_SEGS=64;
 const setInner=(geo,inner)=>{const p=geo.attributes.position;for(let i=0;i<=RING_SEGS;i++){const a=i/RING_SEGS*Math.PI*2;p.setXY(i,Math.cos(a)*inner,Math.sin(a)*inner);}p.needsUpdate=true;};
 const rings=Array.from({length:MOMENT_POOL.rings},()=>{const geo=new T.RingGeometry(.5,1,RING_SEGS,1);geo.attributes.position.setUsage(T.DynamicDrawUsage);const mesh=new T.Mesh(geo,ringMaterial(colours.ring));mesh.name='moment ring';mesh.rotation.x=-Math.PI/2;mesh.visible=false;mesh.renderOrder=2;group.add(mesh);return {mesh,ring:null,age:0,alive:false};});
 // THE STAND-INS (renderer.js): one hidden dot far below the ground with the
 // pool's attributes and program, and one ring, shown only through the
 // warm-ups so their programs are built and first drawn behind the loading
 // screen. Separate from the pool, because every warm-up hides its stand-ins
 // again after, which would hide a live moment.
 {const g=dotGeometry(1);g.attributes.position.array[1]=-1e4;g.attributes.color.array[3]=0;g.setDrawRange(0,1);const s=new T.Points(g,dotMaterial('#ffffff'));s.visible=false;s.frustumCulled=false;s.name='moment dot stand-in';group.add(s);
  const r=new T.Mesh(ringGeo,ringMaterial(colours.ring));r.rotation.x=-Math.PI/2;r.position.y=-1e4;r.visible=false;r.frustumCulled=false;r.name='moment ring stand-in';group.add(r);
  view.standIns?.push(s,r);}
 // THE PELTS: a thin box each (top face grass, the rest soil, by vertex
 // colour), all three -- two pelts and a stand-in -- on ONE lit material, the
 // props' toon program (renderer surfaceMaterial) with vertex colours, opaque
 // (it shrinks away rather than fading, so no second, transparent program),
 // casting no shadow and taking the ground's. The stand-in, far below the
 // ground, has it built and first drawn behind the loading screen.
 const P=MOMENTS.pelt,peltMat=view.surfaceMaterial?.('#ffffff',{vertexColors:true})??new T.MeshToonMaterial({color:'#ffffff',vertexColors:true});
 const peltGeometry=()=>{const g=new T.BoxGeometry(P.w,P.h,P.len);g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));return g;};
 const peltMesh=name=>{const m=new T.Mesh(peltGeometry(),peltMat);m.name=name;m.visible=false;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;m.rotation.order='YXZ';group.add(m);return m;};
 const pelts=Array.from({length:PELT_POOL},()=>({mesh:peltMesh('moment pelt'),pelt:null,from:null,to:null,yaw:0,age:0,alive:false}));
 {const s=peltMesh('moment pelt stand-in');s.position.y=-1e4;view.standIns?.push(s);}
 // BoxGeometry's faces, four vertices each: +x, -x, +y (the grass), -y, +z, -z.
 const paintPelt=(geo,top)=>{const c=geo.attributes.color;for(let i=0;i<c.count;i++){const k=i>=8&&i<12?top:soil;c.setXYZ(i,k.r,k.g,k.b);}c.needsUpdate=true;};
 let live=0;
 const oldest=list=>list.find(o=>!o.alive)||list.reduce((a,b)=>b.age>a.age?b:a);
 // `colour`: one T.Color for all, or a function of the particle (the shades).
 const startDots=(list,parts,origin,base,colour,px=MOMENTS.seenPx)=>{if(!parts.length)return;const o=oldest(list);if(!o.alive)live++;o.alive=true;o.parts=parts;o.origin=origin;o.base=base;o.px=px;o.age=0;o.life=parts.reduce((t,p)=>Math.max(t,p.life),0);
  const col=o.pts.geometry.attributes.color,n=Math.min(parts.length,col.count);
  for(let i=0;i<n;i++){const c=typeof colour==='function'?colour(parts[i]):colour;col.setXYZ(i,c.r,c.g,c.b);}col.needsUpdate=true;
  o.pts.geometry.setDrawRange(0,n);o.pts.visible=true;};
 const startRing=(ring,origin)=>{const o=oldest(rings);if(!o.alive)live++;o.alive=true;o.ring=ring;o.age=0;o.mesh.position.set(origin.x,origin.y,origin.z);o.mesh.scale.setScalar(ring.from);o.mesh.material.color.copy(dimmed(colours.ring));o.mesh.material.opacity=0;o.mesh.visible=false;};
 // A PELT's flight, from the strike `local` (the hole's frame) along the aim
 // `aim` degrees: its landing spot found in the hole's frame (aimTarget) so
 // the course's height there is the right one, then both ends in the world.
 function startPelt(pelt,local,aim,tint){
  const h=view.course,o=oldest(pelts);if(!o.alive)live++;
  const end=aimTarget(local,aim+pelt.side,pelt.dist),a=h.toWorld(local),b=h.toWorld(end);
  o.alive=true;o.pelt=pelt;o.age=0;o.from={x:a.x,y:h.height(local.x,local.z),z:a.z};o.to={x:b.x,y:h.height(end.x,end.z),z:b.z};
  o.yaw=(aim+pelt.side+pelt.twist)*Math.PI/180+h.rotation;
  paintPelt(o.mesh.geometry,tintOf(tint));o.mesh.scale.setScalar(1);placePelt(o);o.mesh.visible=true;
 }
 function placePelt(o){
  const q=peltAt(o.pelt,o.age);if(!q)return false;
  const p=o.pelt,f=o.from,t=o.to,u=q.along,x=f.x+(t.x-f.x)*u,z=f.z+(t.z-f.z)*u,cam=view.camera;
  // Far from the camera it grows (shot-moments peltSeenPx, peltSeenCap).
  const d=Math.hypot(x-cam.position.x,f.y-cam.position.y,z-cam.position.z),fov=cam.fov||50,height=view.renderer?.domElement?.height||1080;
  const s=q.scale*seenSize(p.len,d,fov,height,MOMENTS.peltSeenPx,MOMENTS.peltSeenCap)/p.len;
  // Never into the ground while it turns: its half length when on edge.
  const lift=(p.h/2+(p.len-p.h)/2*Math.abs(Math.sin(q.roll)))*s+.004;
  o.mesh.position.set(x,f.y+(t.y-f.y)*u+q.arc+lift,z);
  o.mesh.rotation.set(q.roll,o.yaw,0);o.mesh.scale.setScalar(Math.max(1e-3,s));
  return true;
 }
 // A moment, started at a world place: what it threw, for the lab. `at`: the
 // strike's place in the hole's frame and its aim, for a pelt. A plan's own
 // `dot` and `seenPx` (a landing puff, part 2c) win over the material's.
 function fire(plan,origin,at=null){
  if(!plan)return null;
  const water=plan.material==='water',turf=plan.material==='turf';
  startDots(dots,plan.grains,origin,plan.dot??(water?DOT_METRES.water:turf?DOT_METRES.turf:DOT_METRES.sand),colourFor(plan),plan.seenPx??(turf?MOMENTS.turfSeenPx:MOMENTS.seenPx));
  startDots(dusts,plan.dust,origin,plan.dustDot??DOT_METRES.dust,dustColour(plan));
  // Rings lie on the surface: a little above the water's drawn level, drawn
  // after it (renderOrder 2, as the fountains' rings).
  for(const r of plan.rings)startRing(r,{x:origin.x,y:origin.y+.03,z:origin.z});
  if(plan.pelt&&at)startPelt(plan.pelt,at.local,at.aim,plan.tint);
  return {kind:plan.kind,grains:plan.grains.length,dust:plan.dust.length,rings:plan.rings.length,life:plan.life,pelt:!!(plan.pelt&&at),surface:plan.surface??plan.material};
 }
 const windNow=()=>({x:wind.x,z:wind.z});
 // The lighter tiers by `lightTier` (ARCHITECTURE, THE PHONE TIER), the name otherwise.
 const tier=()=>view.lightTier?.()?'low':view.qualityName||'high';
 // A CONTACT of the flight ({what, speed, x, y, z}, the hole's own frame).
 // Sand: from the ground under it. Water: from the water's drawn surface
 // (renderer.js waterSurfaceAt), since the contact's own y is the pond's bed
 // plus the ball's radius; failing that, that y less the radius.
 // Turf: the hole's pin handed in, so the cup's own contacts throw nothing.
 function contact(c,rng=Math.random){
  const plan=contactMoment(c,{tier:tier(),rng,wind:windNow(),pin:view.course?.pin??null});if(!plan)return null;
  const h=view.course,w=h.toWorld(c);let y;
  if(plan.material==='water'){y=view.waterSurfaceAt?.(w.x,w.z);if(!Number.isFinite(y))y=(c.y??h.height(c.x,c.z))-BALL_R;}
  else y=h.height(c.x,c.z)+.02;
  return fire(plan,{x:w.x,y,z:w.z});
 }
 // Everything alive put away: a new hole.
 function clear(){for(const o of allDots){o.alive=false;o.pts.visible=false;o.pts.geometry.setDrawRange(0,0);}for(const o of [...rings,...pelts]){o.alive=false;o.mesh.visible=false;}live=0;}
 const scratch=new T.Vector3();
 function updateMoments(dt){
  const cam=view.camera,fov=cam.fov||50,height=view.renderer?.domElement?.height||1080;
  for(const o of allDots){if(!o.alive)continue;o.age+=dt;
   if(o.age>=o.life){o.alive=false;live--;o.pts.visible=false;o.pts.geometry.setDrawRange(0,0);continue;}
   const g=o.pts.geometry,p=g.attributes.position,col=g.attributes.color,n=Math.min(o.parts.length,col.count);
   for(let i=0;i<n;i++){const q=particleAt(o.parts[i],o.age);p.setXYZ(i,o.origin.x+q.x,o.origin.y+q.y,o.origin.z+q.z);col.setW(i,q.alpha);}
   p.needsUpdate=col.needsUpdate=true;
   const d=scratch.set(o.origin.x,o.origin.y,o.origin.z).distanceTo(cam.position);
   o.pts.material.size=pointSizeFor(seenSize(o.base,d,fov,height,o.px),fov);
   // Shown again each frame: a warm-up's stand-ins step must not hide it.
   o.pts.visible=true;}
  for(const o of rings){if(!o.alive)continue;o.age+=dt;const r=ringAt(o.ring,o.age);
   if(!r){if(o.age>=o.ring.delay+o.ring.life){o.alive=false;live--;o.mesh.visible=false;}continue;}
   o.mesh.scale.setScalar(r.radius);setInner(o.mesh.geometry,ringInnerAt(r.radius));o.mesh.material.opacity=r.opacity;o.mesh.visible=true;}
  for(const o of pelts){if(!o.alive)continue;o.age+=dt;
   if(!placePelt(o)){o.alive=false;live--;o.mesh.visible=false;continue;}
   o.mesh.visible=true;}
 }
 // `club`: the club's kind (clubs.js) and `code`, for the divot (shot-moments
 // ironOrWedge); none keeps the specks.
 function hit(local,aim,lie,speed,puttStroke=false,club=null,code=''){const h=view.course,w=h.toWorld(local),a=(aim*Math.PI/180)+h.rotation;origin={x:w.x,y:h.height(local.x,local.z)+.04,z:w.z};putt=lie==='green';age=0;
  // A FULL SHOT FROM SAND OR WASTE: the sand blast; A FULL IRON OR WEDGE FROM
  // TURF: the divot, torn grass, or bits and dust (shot-moments strikeMoment).
  // Each replaces the strike's specks; the strike's ring stays.
  const blast=fire(strikeMoment({lie,speed,putt:putt||puttStroke,heading:a,wind:windNow(),club,code},{tier:tier()}),{x:w.x,y:origin.y-.02,z:w.z},{local,aim});
  const count=blast?0:putt?6:lie==='sand'?48:28;burstGeo.setDrawRange(0,count);burstMat.color.set(putt?'#fff4c5':lie==='sand'?view.world.bio.sand:lie==='rough'? '#839752':'#b1bc67');burstMat.size=putt?.025:lie==='sand'?.07:.09;particles=Array.from({length:count},()=>{const heading=a+(rng()-.5)*1.5,velocity=(putt?.15:1.4)+rng()*Math.min(4,speed*.08);return{vx:Math.sin(heading)*velocity,vz:Math.cos(heading)*velocity,vy:putt?.15:rng()*2.5+.8};});ring.position.set(origin.x,origin.y+.02,origin.z);ring.visible=true;burst.visible=count>0;return blast;}
 // Scratch vectors, kept out of the frame loop rather than rebuilt sixty
 // times a second for the life of a round.
 const camRight=new T.Vector3(),camUp=new T.Vector3(),camBack=new T.Vector3(),windDir=new T.Vector3();
 function update(dt,time){const camera=view.camera.position,a=g.attributes.position;
  // Where the wind points ON SCREEN: the world drift resolved onto the
  // camera's own right and up axes. Left alone when there is no wind, so the
  // last good direction stays rather than collapsing to zero and discarding
  // every fragment.
  view.camera.matrixWorld.extractBasis(camRight,camUp,camBack);
  windDir.set(wind.x,0,wind.z);
  // Square to the wind, in world space, for the sway each mote adds below.
  const wlen=Math.hypot(wind.x,wind.z)||1,perpX=-wind.z/wlen,perpZ=wind.x/wlen;
  if(windDir.lengthSq()>1e-9){
   const sx=windDir.dot(camRight),sy=windDir.dot(camUp),len=Math.hypot(sx,sy);
   if(len>1e-6)tail.value.set(sx/len,sy/len);
  }for(let i=0;i<wind.count;i++){const seed=seeds[i];let x=initialized?a.getX(i):camera.x+seed.x,y=initialized?a.getY(i):camera.y+seed.y,z=initialized?a.getZ(i):camera.z+seed.z;const swing=Math.sin(time*seed.swayRate+seed.swayPhase)*seed.sway;
   // CARRIED, NOT FIRED. The sway is a sideways VELOCITY that swings through
   // zero, so integrating it gives a bounded weave across the wind rather than
   // a mote that wanders off downwind of itself.
   x+=(wind.x*seed.drag+perpX*swing)*dt;
   z+=(wind.z*seed.drag+perpZ*swing)*dt;
   y+=(Math.sin(time*1.4+seed.phase)*.1+Math.sin(time*seed.bobRate+seed.phase*1.7)*seed.bob)*dt;for(const axis of ['x','y','z']){const half=axis==='y'?11:21;let v=axis==='x'?x:axis==='y'?y:z;v=camera[axis]+(((v-camera[axis]+half)%(half*2)+half*2)%(half*2))-half;if(axis==='x')x=v;else if(axis==='y')y=v;else z=v;}a.setXYZ(i,x,y,z);}initialized=true;a.needsUpdate=true;
  if(age<1){age+=dt;const p=burstGeo.attributes.position;particles.forEach((v,i)=>p.setXYZ(i,origin.x+v.vx*age,origin.y+Math.max(0,v.vy*age-4.9*age*age),origin.z+v.vz*age));p.needsUpdate=true;burstMat.opacity=Math.max(0,1-age/(putt?.3:.8));ring.scale.setScalar((putt?.12:.3)+age*(putt?.6:3));ring.material.opacity=Math.max(0,.5-age*1.6);if(age>.85)burst.visible=ring.visible=false;}
  // The moments: nothing at all while none is alive.
  if(live>0)updateMoments(dt);
 }
 return {group,update,hit,contact,clear,alive:()=>live,pool:()=>({...MOMENT_POOL,pelts:PELT_POOL})};
}
