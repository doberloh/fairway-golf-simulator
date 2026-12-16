// YOU HAVE TO BE ABLE TO SEE THE BALL TO AIM A PUTT.
//
// In a simulator bay the eye is at eye height with the ball a metre in front, so
// the ball is about sixty degrees below the view axis -- far outside a frame that
// is nineteen degrees to the top edge. For a full shot that is right: the ball is
// below your eyeline in the room too, and you are looking at where it is going.
// For a putt it is useless. You are aiming at a hole a few metres away and the
// ball has to be on screen to aim from.
//
// So on the green the camera backs off until the ball is inside the frame. Not a
// different rig -- the same eye height, the same line, the same field of view --
// just far enough back that the geometry works:
//
//   distance = height / tan(halfFov * BALL_FRAME)
//
// BALL_FRAME is how much of the half-angle the ball is allowed to use. At 0.85 it
// sits just inside the bottom edge with margin for the axis's own slight downward
// tilt, and -- deliberately -- it is a NO-OP for the broadcast rig, which at nine
// metres up and twenty-three back already has the ball at 81% of its half-angle.
// A camera that is already showing the ball is not moved.
export const BALL_FRAME=.85;
export function framedForBall(rig){
 const half=(rig.fov??53)*Math.PI/360*BALL_FRAME;
 const need=rig.height/Math.tan(half);
 return need>rig.distance?{...rig,distance:need}:rig;
}

// THE PUTT, AIMED (the owner, 15 October 2026: "the camera is too far up; we
// need to be back behind the ball more to see the green"). The play camera is
// the broadcast rig -- 9 m up, 23 m back, pushed further back to keep the ball
// in frame -- which on a green looks down on it from a tower. Off the bay's
// own measurements (`sim`, which is the room and is left alone), an aimed putt
// stands PUTT_RIG behind the ball, looking along the line at the green just
// past the cup, so the ball sits low in the picture and the green fills it.
// PLACED: 6.5 m back, 2.2 m up, the look 2.5 m past the cup (6-30 m ahead).
// The putt's follow (puttChasePose) eases in from there to `nearDistance`
// back and `nearHeight` up as the ball nears the cup (part 2d, PLACED: 2.6 m
// and 1.2 m; the eye is never under `clear` over the ground beneath it, so on
// a level green 1.2 m is as low as it goes). `easeIn` false is the camera as
// it was before, the stop at PUTT_STOP and the frozen eye included.
export const PUTT_RIG={distance:6.5,height:2.2,beyond:2.5,near:6,far:30,clear:1.2,easeIn:true,nearDistance:2.6,nearHeight:1.2};
export function puttAimPose(hole,p,aim){
 const a=aim*Math.PI/180,dx=Math.sin(a),dz=Math.cos(a),y=hole.height(p.x,p.z);
 const toPin=hole.pin?Math.hypot(hole.pin.x-p.x,hole.pin.z-p.z):PUTT_RIG.near;
 const ahead=Math.min(PUTT_RIG.far,Math.max(PUTT_RIG.near,toPin+PUTT_RIG.beyond));
 const e={x:p.x-dx*PUTT_RIG.distance,z:p.z-dz*PUTT_RIG.distance};
 // Never under the ground behind the ball: an upslope off the back of a green.
 const eyeY=Math.max(y+PUTT_RIG.height,hole.height(e.x,e.z)+PUTT_RIG.clear);
 const t={x:p.x+dx*ahead,z:p.z+dz*ahead};
 return {eye:hole.toWorld({...e,y:eyeY}),target:hole.toWorld({...t,y:hole.height(t.x,t.z)})};
}

// TURNING ROUND THE AIM POINT OR THE GREEN (owner, 20 October 2026). Those two
// views look at a point from a set offset (renderer.js setCamera); a drag turns
// that offset round the point, tips it up or down, and the wheel moves it in or
// out. The turn is kept as three numbers on top of the view's own offset, so the
// aim point view still faces down the line from the ball as the aim moves, and
// it goes back to nothing when the view changes. PLACED: between 5 and 85
// degrees above the ground, from a third as far to two and a half times as far.
export const ORBIT={minElevation:5,maxElevation:85,minZoom:.35,maxZoom:2.5};
const elevationOf=o=>Math.atan2(o.y,Math.hypot(o.x,o.z));
export function stepOrbit(orbit,offset,{yaw=0,pitch=0,zoom=1}={}){
 const el=elevationOf(offset),lo=ORBIT.minElevation*Math.PI/180,hi=ORBIT.maxElevation*Math.PI/180;
 return {
  yaw:(orbit?.yaw||0)+yaw,
  pitch:Math.min(hi-el,Math.max(lo-el,(orbit?.pitch||0)+pitch)),
  zoom:Math.min(ORBIT.maxZoom,Math.max(ORBIT.minZoom,(orbit?.zoom||1)*zoom)),
 };
}
export function orbitEye(look,offset,orbit){
 const r=Math.hypot(offset.x,offset.y,offset.z)*(orbit?.zoom||1);
 const el=elevationOf(offset)+(orbit?.pitch||0),bearing=Math.atan2(offset.x,offset.z)+(orbit?.yaw||0);
 return {x:look.x+Math.sin(bearing)*Math.cos(el)*r,y:look.y+Math.sin(el)*r,z:look.z+Math.cos(bearing)*Math.cos(el)*r};
}

// A HOLE'S OWN BEARING IN THE WORLD (9 December 2026). Every hole is drawn in
// its own frame, z from the tee at 0 to the green at `length`, and `toWorld`
// turns that frame into the world's. Before piece 6 every generated hole lay
// along world +z (routing's rotation 0), so cameras written as a fixed compass
// direction -- the hole-out overview from world -z, the green view from world
// +x+z -- happened to stand behind the tee or beyond the green. A land-first
// hole lies at whatever bearing the land gave it, and the overview put the cup
// near or off the screen's edge on a third of Endless holes (4% before; smoke's
// `look`, "the flourish drew 0 pixels", TODO.md). So a camera that means "down
// the hole" asks the hole. The bearing is of the frame's z axis, not tee to
// green, so a hole along world +z reads exactly 0 and frames as it always did.
// Radians, measured like the rest of this file: atan2(x, z).
export function holeBearing(h){
 const a=h.toWorld({x:0,z:0}),b=h.toWorld({x:0,z:100});
 return Math.atan2(b.x-a.x,b.z-a.z);
}
// An offset written in the hole's frame (x across, z down the hole), turned
// into the world's: a hole along world +z leaves it exactly as written.
// The green view's offset from the pin, in the hole's frame: 28 m to the
// right, 21 up and 34 beyond the green, looking back at it (renderer.js
// setCamera, mode 'green').
export const GREEN_VIEW_OFFSET=Object.freeze({x:28,y:21,z:34});
export function holeOffset(h,o){
 const r=holeBearing(h),c=Math.cos(r),s=Math.sin(r);
 return r===0?{...o}:{...o,x:o.x*c+o.z*s,z:-o.x*s+o.z*c};
}
// THE HOLE, SEEN WHOLE, after the hole-out (main.js `startHoleSummary`): a
// slow high orbit round the middle of the hole that starts behind the tee,
// looking down the hole, and turns SUMMARY_TURN radians a second. PLACED (the
// numbers it always had): 115 m out or 62% of the hole, 62 m up or 34%.
export const SUMMARY_TURN=.055;
export function summaryOrbitStart(h){return holeBearing(h)+Math.PI;}
export function summaryOrbitPose(h,seconds){
 const mid={x:h.center(h.length*.5),z:h.length*.5};
 const c=h.toWorld(mid),ground=h.height(mid.x,mid.z);
 const angle=summaryOrbitStart(h)+seconds*SUMMARY_TURN,radius=Math.max(115,h.length*.62);
 return {eye:{x:c.x+Math.sin(angle)*radius,y:ground+Math.max(62,h.length*.34),z:c.z+Math.cos(angle)*radius},look:{x:c.x,y:ground+4,z:c.z},angle};
}

// Shared camera math; a lateral offset translates both eye and target equally.
export function playerCameraPose(hole,p,aim,config){
 const a=aim*Math.PI/180,dx=Math.sin(a),dz=Math.cos(a),rx=Math.cos(a),rz=-Math.sin(a),y=hole.height(p.x,p.z);
 const eye=hole.toWorld({x:p.x-dx*config.distance+rx*config.offset,y:y+config.height,z:p.z-dz*config.distance+rz*config.offset});
 const target=hole.toWorld({x:p.x+dx*90+rx*config.offset,y:y-1,z:p.z+dz*90+rz*config.offset});
 return {eye,target};
}

// Closing on the hole, the camera comes in with the ball. A putt is already
// near; a long approach trickling up to the flag earns the same look, because a
// ball dropping from 24 m back and 11 m up is a white speck vanishing.
//
// Nearness to the pin is not enough on its own. A shot flying over the green at
// height passes directly above the hole, and on distance alone that would haul
// the camera to the turf while the ball is still thirty metres up. So height
// above the ground gates it too, and both have to be small.
const APPROACH_FAR=15, APPROACH_NEAR=1.2, GROUND_REACH=2.6;
// Putts are followed from the side rather than from directly behind. Down the
// line you are looking along the roll and the break is edge on -- the one thing
// a putt is about is the hardest thing to see. A quarter turn round the ball
// puts the roll across the screen and the ball goes into the cup in front of
// you instead of away from you. Flip the sign to watch from the other side.
const PUTT_VIEW=45*Math.PI/180;
// Full shots are followed from off the shoulder too, not from dead behind.
//
// Directly behind the ball is the worst seat in the house: the ball is a dot on
// its own trail, and every shot looks identical because there is no across-frame
// motion to read. A quarter turn is right for a putt, where the whole question is
// the break; a full shot needs less, because the hole has to stay in frame and
// the pin sits almost straight down the flight line. 25 degrees against a half
// field of view near 32 leaves the pin inside the frame rather than hard on its
// edge, and the look-ahead below carries it further in.
const FLIGHT_VIEW=25*Math.PI/180;
// How far past the ball the camera looks, as a fraction of how far back it sits.
// Looking straight at the ball puts the pin the full FLIGHT_VIEW off-axis; biasing
// the view this far toward the hole rotates the axis by roughly half of that, so
// the ball and the hole end up about equally off centre instead of the hole
// hanging on the edge. Capped at half the remaining distance so it can never look
// past the hole itself.
const LOOK_AHEAD=.8, LOOK_CAP=.5;
// Where the camera sits at its widest and where the long approach brings it, over
// the WHOLE shot rather than only the last few metres. The second, much tighter
// move is CLOSE_DISTANCE below and is gated on height as well.
const TRACK_FAR=150, TRACK_NEAR=18;
const TRACK_WIDE_DISTANCE=24, TRACK_TIGHT_DISTANCE=13;
const TRACK_WIDE_HEIGHT=11, TRACK_TIGHT_HEIGHT=6.5;
const CLOSE_DISTANCE=1.45, CLOSE_HEIGHT=.6;
// Below this the bearing to the hole is meaningless -- at the cup it is undefined
// and one step either side of it swings a full half turn -- so it hands back to
// the shot's own aim, blended in over the metres above it rather than snapped.
const BEARING_FLOOR=1.5, BEARING_BLEND=9;
const clamp01=v=>v<0?0:v>1?1:v;
// Smoothstep, so the move in and back out has no corner in it.
const ease=v=>v*v*(3-2*v);
// Shortest way round, so a bearing blend never takes the long way through a wrap.
const wrap=d=>{while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};

export function approachCloseness(hole,p){
 if(!hole?.pin)return 0;
 const flat=Math.hypot(p.x-hole.pin.x,p.z-hole.pin.z);
 const lift=p.y-hole.height(p.x,p.z);
 const near=1-clamp01((flat-APPROACH_NEAR)/(APPROACH_FAR-APPROACH_NEAR));
 const low=1-clamp01((lift-.12)/GROUND_REACH);
 return ease(near*low);
}

// The broad half of "the closer to the hole, the closer the camera". Distance to
// the pin only -- no height gate, because this one is a gentle tightening of the
// frame rather than the drop to turf level that `approachCloseness` drives, and
// gating it on height would leave a shot that never gets low filmed from as far
// away at the green as it was off the tee.
export function trackCloseness(hole,p){
 if(!hole?.pin)return 0;
 const flat=Math.hypot(p.x-hole.pin.x,p.z-hole.pin.z);
 return ease(1-clamp01((flat-TRACK_NEAR)/(TRACK_FAR-TRACK_NEAR)));
}

// Which way the camera trails from: along the line to the HOLE, not along the
// line the ball was struck on. Those differ on anything that curves, and it is
// the hole that has to stay in frame.
export function followBearing(hole,p,aim){
 const shot=aim*Math.PI/180+(hole?.rotation??0);
 if(!hole?.pin)return shot;
 const dx=hole.pin.x-p.x,dz=hole.pin.z-p.z,flat=Math.hypot(dx,dz);
 if(flat<=BEARING_FLOOR)return shot;
 const toPin=Math.atan2(dx,dz)+hole.rotation;
 return shot+wrap(toPin-shot)*ease(clamp01((flat-BEARING_FLOOR)/(BEARING_BLEND-BEARING_FLOOR)));
}

export function flightCameraPose(hole,p,aim,putting=false){
 const ball=hole.toWorld(p);
 // A putt keeps trailing its own aim: the line it was struck on is the thing
 // being judged, and the cup is a metre away in any case.
 const base=putting?aim*Math.PI/180+hole.rotation:followBearing(hole,p,aim);
 const a=base+(putting?PUTT_VIEW:FLIGHT_VIEW);
 const close=approachCloseness(hole,p),track=putting?0:trackCloseness(hole,p);
 const wide=putting?2.4:TRACK_WIDE_DISTANCE+(TRACK_TIGHT_DISTANCE-TRACK_WIDE_DISTANCE)*track;
 const tall=putting?1.5:TRACK_WIDE_HEIGHT+(TRACK_TIGHT_HEIGHT-TRACK_WIDE_HEIGHT)*track;
 const distance=wide*(1-close)+CLOSE_DISTANCE*close;
 const height=tall*(1-close)+CLOSE_HEIGHT*close;
 const eye={x:ball.x-Math.sin(a)*distance,y:p.y+height,z:ball.z-Math.cos(a)*distance};
 // Look a little past the ball toward the hole, so both are in frame. A putt is
 // framed on the ball itself, which is what makes the break readable.
 if(putting)return {eye,target:{x:ball.x,y:p.y,z:ball.z}};
 // A hole with no pin has nothing to lead toward, and dereferencing one that is
 // not there threw -- the bearing and both closeness functions already guarded
 // for it and this did not. With no pin the lead is zero and the camera frames
 // the ball, which is the only sensible thing to look at.
 const toPin=hole?.pin?Math.hypot(hole.pin.x-p.x,hole.pin.z-p.z):0;
 const lead=Math.min(distance*LOOK_AHEAD,toPin*LOOK_CAP);
 return {eye,target:{x:ball.x+Math.sin(base)*lead,y:p.y,z:ball.z+Math.cos(base)*lead}};
}

// FOLLOW THE FLIGHT, ON A LINE FIXED AT THE STRIKE (the owner, 19 November
// 2026, going back to the follow camera from the television pair: "For ball
// flight cameras i want to go back to the 'follow the flight' camera", and "I
// want the camera to stop circling around the ball while its showing a
// shot"). `flightCameraPose` trails along the line to the HOLE, which turns as
// the ball moves -- past or beside the pin it swings half way round the ball.
// These trail along ONE bearing, set when the ball is struck and never
// changed: the line from where it was struck to where it will stop (the whole
// shot is simulated at the strike), so the camera slides after the ball and
// never orbits it. A draw or a fade shows as the ball moving across the
// frame, which the old chase hid. `bearing` is in the hole's own frame, in
// radians: 0 down the hole, as `aim` is.
export function shotBearing(points){
 const a=points?.[0],b=points?.[points.length-1];
 if(!a||!b)return 0;
 const dx=b.x-a.x,dz=b.z-a.z;
 return Math.hypot(dx,dz)>.05?Math.atan2(dx,dz):0;
}
// A full shot: off the shoulder by FLIGHT_VIEW as the old chase was, as far
// back and as high as it was (closing in toward the pin, and down to turf
// level for a ball trickling up to the cup) -- only the bearing no longer
// turns.
export function chasePose(hole,p,bearing){
 const a=bearing+FLIGHT_VIEW;
 const close=approachCloseness(hole,p),track=trackCloseness(hole,p);
 const wide=TRACK_WIDE_DISTANCE+(TRACK_TIGHT_DISTANCE-TRACK_WIDE_DISTANCE)*track;
 const tall=TRACK_WIDE_HEIGHT+(TRACK_TIGHT_HEIGHT-TRACK_WIDE_HEIGHT)*track;
 const distance=wide*(1-close)+CLOSE_DISTANCE*close,height=tall*(1-close)+CLOSE_HEIGHT*close;
 const y=p.y??hole.height(p.x,p.z);
 const e={x:p.x-Math.sin(a)*distance,z:p.z-Math.cos(a)*distance};
 const toPin=hole?.pin?Math.hypot(hole.pin.x-p.x,hole.pin.z-p.z):0;
 const lead=Math.min(distance*LOOK_AHEAD,toPin*LOOK_CAP);
 const t={x:p.x+Math.sin(bearing)*lead,z:p.z+Math.cos(bearing)*lead};
 return {eye:hole.toWorld({...e,y:y+height}),target:hole.toWorld({...t,y})};
}
// A PUTT: straight behind the ball down the line it was struck on, as far back
// and as high as the putt was aimed from (PUTT_RIG), so the camera does not
// jump when the ball starts -- it glides forward with it. The look is the aim
// view's own, worked from where the ball is now: along the line, the cup's
// distance plus PUTT_RIG.beyond, between PUTT_RIG.near and .far -- so on the
// first frame eye and look are exactly where the aim view had them (no jump),
// the look then rests just past the cup while the ball runs up to it, and it
// follows a ball that breaks off the line or runs by.
//
// THE BALL SEEN TO DROP (piece 5, part 2d, 15 December 2026; the work page's
// q-p5-putt-camera, option A: "Ease the camera closer along the same line as
// the ball nears the hole, with no circling"). With PUTT_RIG.easeIn (the
// default) the camera EASES IN as the ball nears the cup: by a closeness `k`
// (puttCloseness) from 0 to 1, worked from the NEAREST the ball has been to
// the cup this putt (`ease.nearest`, kept by renderer.js and only ever
// shrinking, so a lip-out that rolls away never backs the camera off), the
// distance behind the ball goes from PUTT_RIG.distance to .nearDistance and
// the height from .height to .nearHeight, always on the aim line behind the
// ball (the heading never changes: no circling, the owner's 19 November
// words), and the look slides from the line's point past the cup to the cup
// itself, so a ball that breaks past the hole stays in the picture. Once the
// ball has been within `end` of the cup, or has passed it and is going away
// (PUTT_EASE.recede), the eye's TARGET is fixed where the
// pose then puts it (`stopped`; renderer.js keeps it as `stopAt`), and the
// camera eases on to it and rests there -- it still comes to rest near the
// hole, only closer. `k` is 0 on the first frame of every putt (the strike's
// own distance is `ease.strike`), so the start is exactly the aim view.
//
// TODAY'S CAMERA (PUTT_RIG.easeIn false, or no `ease` given): it STOPS once
// the ball is within PUTT_STOP of the cup, the eye frozen wherever the camera
// then is (renderer.js), and from there only turns to keep the ball in the
// picture. `stopAt` is the eye it stopped at, or null while it still follows.
// PLACED: PUTT_STOP 2 m; followed from the aim view's 6.5 m back and 2.2 m up.
export const PUTT_STOP=2;
// THE CLOSENESS (PLACED, part 2d): `start` is the strike's distance to the cup
// but at most PUTT_EASE.from (4 m), `end` an eighth of it; `k` runs 0 to 1 by
// a smoothstep of how far the nearest has come from `start` toward `end`. A
// putt longer than 4 m is followed exactly as before until it is inside 4 m.
// First a quarter (the brief's): a 5 m putt's camera came to rest with the
// ball 1 m out and stood 3.8 m from it as it dropped, the cup about 28 px
// across at 1600x900; an eighth rests it with the ball 0.5 m out, so the ball
// rolls half as far away from the resting camera. `recede` (5 cm): a ball
// that has begun the ease and is that much further from the cup than its
// nearest has passed the hole, and the camera rests then too.
// `lookFrom`, `lookFull`, `lookMost`, `lookAhead` (PLACED, part 2d's fix):
// once the ball is lookFrom further from the cup than its nearest, the look
// starts to follow it; by lookFull further it is lookMost of the way onto the
// ball (a smoothstep between: less than all the way, so a ball rolling close
// under the camera does not swing the look 2.4 degrees every 5 cm). The look
// stays lookAhead in front of the eye. Measured flat, 5 m putt, camera at
// rest: without it a ball 2.5 m back toward the camera or 3 m to the side
// left the picture; with it every case to 3 or 4 m is within 85% of the
// half-frame, except a ball rolled under or behind a 1.5 m putt's camera
// (more than 2.75 m back), which the look alone cannot hold (RESEARCH.md,
// the putt camera eases in).
export const PUTT_EASE={from:4,endShare:.125,recede:.05,lookFrom:.2,lookFull:2,lookMost:.85,lookAhead:.5};
const smooth01=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u);};
export function puttEaseSpan(strike){
 const start=Math.min(PUTT_EASE.from,Math.max(0,+strike||0));
 return {start,end:start*PUTT_EASE.endShare};
}
export function puttCloseness(strike,nearest){
 const {start,end}=puttEaseSpan(strike);
 if(!(start-end>1e-6))return 0;
 const u=Math.min(1,Math.max(0,(start-nearest)/(start-end)));
 return u*u*(3-2*u);
}
export function puttChasePose(hole,p,bearing,stopAt=null,ease=null){
 const dx=Math.sin(bearing),dz=Math.cos(bearing);
 const toCup=hole?.pin?Math.hypot(hole.pin.x-p.x,hole.pin.z-p.z):PUTT_RIG.near;
 const lead=Math.min(PUTT_RIG.far,Math.max(PUTT_RIG.near,toCup+PUTT_RIG.beyond));
 const t={x:p.x+dx*lead,z:p.z+dz*lead};
 if(PUTT_RIG.easeIn&&ease&&hole?.pin){
  // THE EASE-IN (above). The nearest is never more than the ball's distance now.
  const nearest=Math.min(ease.nearest??toCup,toCup),k=puttCloseness(ease.strike,nearest);
  const c=hole.pin,look={x:t.x+(c.x-t.x)*k,z:t.z+(c.z-t.z)*k};
  // A BALL THAT ROLLS AWAY (part 2d's fix): the look is pulled toward the
  // ball by how far it has gone back out from its nearest, so a lip-out that
  // trickles back toward the resting camera, or off to the side, stays in the
  // picture (PUTT_EASE.lookFrom to .lookAhead). Nothing on a putt that only ever
  // approaches; continuous in the ball's position.
  const w=PUTT_EASE.lookMost*smooth01((toCup-nearest-PUTT_EASE.lookFrom)/(PUTT_EASE.lookFull-PUTT_EASE.lookFrom));
  const back=PUTT_RIG.distance+(PUTT_RIG.nearDistance-PUTT_RIG.distance)*k,up=PUTT_RIG.height+(PUTT_RIG.nearHeight-PUTT_RIG.height)*k;
  const e={x:p.x-dx*back,z:p.z-dz*back};
  if(w>0){
   look.x+=(p.x-look.x)*w;look.z+=(p.z-look.z)*w;
   // Never looking down at the camera's own feet: the look stays at least
   // PUTT_EASE.lookAhead ahead of the eye along the aim line, so it can
   // never pass under the camera (the picture would turn over there).
   const eL=stopAt?(hole.toLocal?hole.toLocal(stopAt):stopAt):e;
   const short=PUTT_EASE.lookAhead-((look.x-eL.x)*dx+(look.z-eL.z)*dz);
   if(short>0){look.x+=dx*short;look.z+=dz*short;}
  }
  const target=hole.toWorld({...look,y:hole.height(look.x,look.z)});
  const {end}=puttEaseSpan(ease.strike);
  if(stopAt)return {eye:stopAt,target,stopped:true,k};
  const g=hole.height(p.x,p.z),eyeY=Math.max(g+up,hole.height(e.x,e.z)+PUTT_RIG.clear);
  // At rest once the ball has been within `end`, or once it has begun
  // easing in and is going away from the cup again (a putt passing wide of
  // the hole and running on, which never comes within `end`: followed from
  // behind with the look on the cup, it would turn the look back round).
  const receding=k>0&&toCup>nearest+PUTT_EASE.recede;
  return {eye:hole.toWorld({...e,y:eyeY}),target,stopped:nearest<=end||receding,k};
 }
 const target=hole.toWorld({...t,y:hole.height(t.x,t.z)});
 if(stopAt)return {eye:stopAt,target,stopped:true};
 const e={x:p.x-dx*PUTT_RIG.distance,z:p.z-dz*PUTT_RIG.distance};
 // The aim view stands on the ground under the ball, not the ball's centre.
 const g=hole.height(p.x,p.z),eyeY=Math.max(g+PUTT_RIG.height,hole.height(e.x,e.z)+PUTT_RIG.clear);
 return {eye:hole.toWorld({...e,y:eyeY}),target,stopped:toCup<=PUTT_STOP};
}

// THE PUTT FOLLOW: the same camera, pointed at the hole.
//
// There is one camera for every shot -- that was settled when the separate putt
// rig was removed, and nothing here brings it back. The eye is exactly where
// `flightCameraPose` puts it for any other shot. What changes is the LOOK: while
// the ball is rolling on the green the target is pinned to the cup instead of
// leading the ball, so the hole sits still on screen while the putt moves toward
// it. Framed on the ball, the cup drifts around the frame during the one roll
// you are watching to see whether it drops.
//
// A hole with no pin -- the practice bench, a malformed course -- falls straight
// back to the ordinary pose rather than dereferencing something that is not
// there.
// THE BALL STAYS IN VIEW (the owner, 15 October 2026): pinned on the cup, a
// putt that ran wide or past it rolled out of the frame. The look is now
// halfway between the ball and the cup, so both stay on screen whichever way
// it goes. PLACED: halfway.
// Once the ball is past or beside the cup the camera comes in close, and
// halfway to the cup would put the ball 30-40 degrees off the look -- out of
// the picture -- so the look slides toward the ball (a quarter of the way,
// then the ball itself) until the ball is within PUTT_BALL_ANGLE of it.
export const PUTT_LOOK_SHARE=.5,PUTT_BALL_ANGLE=18;
export function followPose(hole,p,aim,aimAtCup=false){
 const pose=flightCameraPose(hole,p,aim,false);
 if(!aimAtCup||!hole?.pin)return pose;
 const cup=hole.toWorld(hole.pin),ball=hole.toWorld(p),cy=hole.height(hole.pin.x,hole.pin.z),by=p.y??cy,e=pose.eye;
 const toBall=[ball.x-e.x,by-e.y,ball.z-e.z],nb=Math.hypot(...toBall)||1;
 for(const k of [PUTT_LOOK_SHARE,.25,0]){
  const target={x:ball.x+(cup.x-ball.x)*k,y:by+(cy-by)*k,z:ball.z+(cup.z-ball.z)*k};
  const look=[target.x-e.x,target.y-e.y,target.z-e.z],nl=Math.hypot(...look)||1;
  const angle=Math.acos(Math.min(1,(look[0]*toBall[0]+look[1]*toBall[1]+look[2]*toBall[2])/nl/nb))*180/Math.PI;
  if(angle<PUTT_BALL_ANGLE||k===0)return {eye:e,target};
 }
}
