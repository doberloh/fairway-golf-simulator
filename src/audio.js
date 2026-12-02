// WHEN THE GAME MAKES A SOUND. src/sound.js says what every sound is; this
// file decides when each one plays, how loud, and from where.
//
// The owner's rules (13 October 2026):
//  - With a launch monitor, NO club sounds: the golfer hears the real strike,
//    and a game strike arriving after the monitor's delay would sound like an
//    echo. Every other sound plays in both modes.
//  - No crowd, no ball-rolling sound.
//  - Water is heard only near water, and each kind sounds like itself: a pond
//    or lake, a river, a creek (sound.js, WATER_FOR); the sea keeps its surf.
//  - Never more than one bird at a time (sound.js keeps that).
//  - The Swing Meter (14 October 2026) has its own sounds: a voice that
//    follows the marker and one sound for each moment of a swing. They are
//    Swing Meter only, so they never play with a launch monitor either.
//
// A browser only lets a page make sound after the player has clicked, tapped
// or pressed a key, so nothing is created until then (`unlock`); before it,
// every call here is a quiet no-op. The context is suspended while the page is
// hidden, so a game left in a background tab costs nothing.
import {createSoundLab,createAmbience,strike,impact,scoreSting,SCENES,STRIKES,meterVoice,meterEvent,xpSound,XP_FINAL,chipSting,CHIP_FINAL} from './sound.js';
import {playChip,CHIP_MOMENTS,CHIP_INTERFACE,CHIP_LEVELS} from './chiptune.js';
// THE 1.0 INTERFACE'S SOUNDS (17 October 2026). The owner picked family C of
// the prog-metal chiptune in the mockups -- "a half-time groove with an
// echoing lead", clean tone -- for hole in one, eagle, birdie, par, bogey,
// level up, round complete and XP counting, and the clean interface set for
// menus, and said: "you can also wire all the new sounds i agreed on." That is
// their sign-off for exactly these (chiptune.js CHIP_SIGNED_OFF).
const FAMILY_C_SCORES=new Set(['ace','eagle','birdie','par','bogey']);
const CHIP_GAIN=CHIP_LEVELS.moment,UI_GAIN=CHIP_LEVELS.ui;
import {crownShape,crownDepth} from './leaves.js';
import {GROUNDS} from './grounds.js';
import {regionOf} from './regions.js';

const KEY='fairway-sound-v1';
// Volumes are percentages. `on` is the one switch for everything.
export const DEFAULT_SOUND={on:true,master:80,effects:100,ambience:70};
export function loadSound(){
 try{const p=JSON.parse(localStorage.getItem(KEY)||'{}');return {...DEFAULT_SOUND,...(p&&typeof p==='object'?p:{})};}
 catch{return {...DEFAULT_SOUND};}
}
export function saveSound(p){try{localStorage.setItem(KEY,JSON.stringify(p));}catch{}return p;}

// Which strike plays for a club kind (clubs.js CLUB_KINDS) and how hard it was
// swung. A wedge or short iron swung softly is a chip.
export function strikeFor(kind,headMph){
 const k=String(kind||'');
 if(k==='putter')return 'putter';
 if(k==='driver')return 'driver';
 if(k.startsWith('wood')||k.startsWith('hybrid'))return 'wood';
 return headMph<55?'chip':'iron';
}
// Head speed from ball speed: the ball leaves faster than the head by the
// smash factor. PLACED from typical figures (driver about 1.48, irons about
// 1.33, wedges about 1.2, a putter about 1.6); only loudness and brightness
// follow it.
export function headSpeedMph(kind,ballMs){
 const k=String(kind||''),smash=k==='putter'?1.6:k==='driver'?1.48:k.startsWith('wood')?1.45:k.startsWith('hybrid')?1.4:k.startsWith('iron')?1.33:1.2;
 return ballMs/0.44704/smash;
}
// What each contact sounds like. Rocks and a floodlight mast share the hard
// sounds that exist; any surface name sound.js does not
// know is rough.
// The overhaul's ground types (grounds.js `sound`) borrow these signed-off
// sounds: rock and scree the hard one, hardpan a tee's, pine straw and heather
// the rough's, waste sand a bunker's. No new sound was made for them.
const CONTACT={green:'green',fringe:'fringe',fairway:'fairway',tee:'tee',semi:'semi',rough:'rough',sand:'sand',water:'water',
 trunk:'trunk',rock:'rock',pole:'rock',flagstick:'flagstick',house:'house',canopy:'canopy',cup:'cup',
 ...Object.fromEntries(Object.entries(GROUNDS).map(([k,g])=>[k,g.sound]))};
// Below this, a contact is too soft to hear and is skipped (m/s).
const QUIET=.8;

// A BALL THROUGH A CROWN RUSTLES: each tree whose crown the flight passes
// through, once, at the moment it enters. The crown is the leaves' own shape
// (leaves.js `crownShape`, since 1 December 2026; it was the middle of the
// tree to its top), so a punch under the branches is silent. When the leaves
// touched the ball (physics.js's own contacts marked `leaf`, passed as
// `contacts`), those are its sounds, and that crown adds no rustle of its own.
export function canopyContacts(points,allTrees,toWorld,contacts=[]){
 const out=[],seen=new Set();
 // Only trees near the flight at all: a box round it, as wide as a big crown.
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;for(const q of points){const w=toWorld(q);x0=Math.min(x0,w.x);x1=Math.max(x1,w.x);z0=Math.min(z0,w.z);z1=Math.max(z1,w.z);}
 const shapes=allTrees.filter(t=>t.x>x0-40&&t.x<x1+40&&t.z>z0-40&&t.z<z1+40).map(crownShape).filter(Boolean);
 const struck=contacts.filter(c=>c.leaf).map(c=>({...toWorld(c),y:c.y}));
 for(let j=0;j<shapes.length;j++)if(struck.some(c=>crownDepth(shapes[j],c.x,c.y,c.z)!=null))seen.add(j);
 for(let i=0;i<points.length;i+=2){
  const q=points[i],w=toWorld(q);
  for(let j=0;j<shapes.length;j++){
   if(seen.has(j))continue;const s=shapes[j];
   if(Math.abs(w.x-s.x)>s.r||Math.abs(w.z-s.z)>s.r)continue;
   if(crownDepth(s,w.x,q.y,w.z)!=null){seen.add(j);out.push({t:q.t,what:'canopy',speed:q.v||20,x:q.x,y:q.y,z:q.z});}
  }
 }
 return out;
}

export function createGameAudio(){
 let ctx=null,lab=null,amb=null,ambGain=null,prefs=loadSound(),scene=null,sceneState={},voice=null,uiAt=-1;
 const ok=()=>!!ctx&&prefs.on;
 function applyVolumes(){
  if(!ctx)return;const now=ctx.currentTime,v=x=>Math.max(0,x)/100;
  lab.master.gain.setTargetAtTime(prefs.on?.9*v(prefs.master):0,now,.05);
  lab.fx.gain.setTargetAtTime(v(prefs.effects),now,.05);
  ambGain.gain.setTargetAtTime(v(prefs.ambience),now,.2);
 }
 function unlock(){
  if(!ctx){
   const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;
   try{ctx=new AC({latencyHint:'interactive'});}catch{return;}
   lab=createSoundLab(ctx);
   ambGain=ctx.createGain();ambGain.connect(lab.master);
   amb=createAmbience(lab,{to:ambGain});
   applyVolumes();
   if(scene)startScene();
  }
  if(ctx.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{});
 }
 function startScene(){
  if(!amb||!scene||!SCENES[scene])return;
  amb.start(scene);amb.set(sceneState);
 }
 // Any input unlocks; captured, so it runs before a click starts a round.
 for(const type of ['pointerdown','keydown','touchend'])addEventListener(type,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else ctx.resume().catch(()=>{});});

 return {
  get prefs(){return {...prefs};},
  setPrefs(next){prefs=saveSound({...prefs,...next});applyVolumes();},
  // The course's mood: biome, wind (mph), temperature (C), night, and the
  // distance from the ball to the nearest water (m). Cheap to call often:
  // only a change of biome restarts anything.
  setScene({biome,wind,tempC,night,waterDist,waterKind=null,waterPan=0}){
   sceneState={wind,tempC,night,waterDist,waterKind,waterPan};
   const next=SCENES[biome]?biome:SCENES[regionOf(biome)]?regionOf(biome):'midwest';
   if(next!==scene){scene=next;if(amb)startScene();return;}
   if(amb)amb.set(sceneState);
  },
  stopScene(){scene=null;if(amb)amb.stop();},
  // A club strike. `monitor` true means a launch monitor shot: silent.
  strike({kind,ballMs,monitor}){
   if(!ok()||monitor)return;
   const mph=headSpeedMph(kind,ballMs),id=strikeFor(kind,mph),[lo,hi]=STRIKES[id].speed;
   // THE WHOOSH COMES FIRST. The ball is away the instant the key goes down,
   // so there is no time for the lab's 0.45 s swing. Starting it that much in
   // the past did not work: Web Audio moves a late sound to NOW whole rather
   // than skipping its start, so the whoosh played after the crack and the
   // swing sounded backwards (the owner, 13 October 2026). Now the whoosh rises
   // over the last tenth of a second and the crack lands 0.1 s after the ball
   // leaves -- about what sound takes to cross 34 m -- with the follow-through
   // after it. PLACED.
   strike(lab,id,{speed:Math.min(hi,Math.max(lo,mph)),lead:.1});
  },
  // One contact from simulateShot (or canopyContacts) heard from `dist`
  // metres, `pan` -1..1 across the screen.
  contact(c,{dist=12,pan=0}={}){
   if(!ok())return;const what=CONTACT[c.what]||'rough';
   if(what!=='cup'&&!(c.speed>=QUIET))return;
   impact(lab,what,{speed:c.speed??2,dist,pan});
  },
  // A hole finished: the sting for that score. The five the owner picked play
  // family C; albatross, double bogey and worse have no family C tune, so they
  // keep the signed-off 14 October jingle (sound.js CHIP_FINAL). PLACED.
  score(strokes,par){
   if(!ok())return;const name=scoreSting(strokes,par);
   if(FAMILY_C_SCORES.has(name)){playChip(ctx,lab.fx,CHIP_MOMENTS[name],{tone:'clean',gain:CHIP_GAIN});return;}
   const chip=CHIP_FINAL[name];chipSting(lab,name,{take:chip[0],knobs:chip[1]});
  },
  // A family C moment that is not a score: 'level' (a new level), 'round'
  // (round complete) or 'xp' (XP counting up).
  moment(id){if(ok()&&CHIP_MOMENTS[id])playChip(ctx,lab.fx,CHIP_MOMENTS[id],{tone:'clean',gain:CHIP_GAIN});},
  // An interface sound: 'move', 'select', 'back', 'toggle', 'locked' or
  // 'ready'. A held arrow repeats moves faster than a chug rings, so a sound
  // within 45 ms of the last is skipped rather than stacked. PLACED.
  ui(id){
   if(!ok()||!CHIP_INTERFACE[id])return;const now=ctx.currentTime;
   if(now-uiAt<.045)return;uiAt=now;playChip(ctx,lab.fx,CHIP_INTERFACE[id],{tone:'clean',gain:UI_GAIN});
  },
  // THE SWING METER. The voice starts with the first tap, follows the marker
  // (`meterMove`, every frame, position in bar lengths) and stops with the
  // swing; `meterSound` plays one moment: 'power', 'overswing', 'perfect',
  // 'zone', 'miss' or 'duff'. All signed off (sound.js METER_FINAL).
  meterStart(){this.meterStop();if(!ok())return;voice=meterVoice(lab);voice.start();},
  meterMove(p,stage){voice?.set(p,stage);},
  meterStop(){voice?.stop();voice=null;},
  meterSound(id){if(ok())meterEvent(lab,id);},
  // THE XP POPUP's sounds: 'gain', 'fill', 'levelUp'. Silent until the owner
  // has signed each off (sound.js XP_FINAL); the report has the takes.
  xpSound(id){if(ok()&&XP_FINAL[id])xpSound(lab,id);},
 };
}

// What kind of water is at a point (round 8), because each kind has its own
// sound: a river or a creek (the stream there says which), the sea (on a
// coast, ground below sea level that is not a lake), or else a pond or a lake.
export function waterKindAt(world,x,z){
 const st=world.streams?.at?.(x,z);
 if(st&&st.edge<=0)return st.kind==='river'?'river':'creek';
 if(world.bio?.sea&&Number.isFinite(world.waterLevel)&&world.height?.(x,z)<world.waterLevel&&!world.lakeOwner?.(x,z))return 'sea';
 return 'pond';
}
// The nearest water to (x, z): how far, where, and what kind, from the
// world's own surface query on rings of points at growing radii, so the first
// ring that touches water gives the answer to within its spacing. Beyond
// 300 m the ambience hears no water at all, so the search stops there.
const RINGS=[8,16,30,50,80,120,170,230,300];
export function nearestWater(world,x,z){
 if(world.surface(x,z)==='water')return {dist:0,x,z,kind:waterKindAt(world,x,z)};
 for(const r of RINGS){const n=Math.max(12,Math.round(r/6));
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,qx=x+Math.sin(a)*r,qz=z+Math.cos(a)*r;
   if(world.surface(qx,qz)==='water')return {dist:r,x:qx,z:qz,kind:waterKindAt(world,qx,qz)};}}
 return {dist:1000,x,z,kind:null};
}
