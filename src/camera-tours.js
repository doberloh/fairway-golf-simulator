import * as T from 'three';
// `fairwayMiddle` and `teeAim` live in course.js now: the tee PADS are squared
// to the same aim the markers are, and course.js cannot import this file --
// this file imports course.js. Re-exported so every existing caller is
// unaffected and there is still one definition of where a tee points.
import {fairwayWidth, fairwayMiddle, teeAim, fairwayAim} from './course.js';
import {introTimes} from './hole-intro.js';
// `fairwayAim` moved to course.js as well, for the same reason the two above
// did: the LAUNCH CORRIDOR has to point where the shot actually goes, and
// course.js cannot import this file -- this file imports course.js.
export {fairwayMiddle, teeAim, fairwayAim};
// A TREE IN THE WAY OF THE BALL (UI/UX pass, 21 October 2026): near the camera,
// on the line from it to what it looks at, and tall enough to cross that line.
// The tee camera stood behind a trunk (a Midwest first tee) or among firs (the
// Challenge Course's third), and the player could not see the shot. Drawing
// only: the tree is still there for the ball. PLACED: within 30 m of the
// camera, the crown's radius plus a metre either side of the line.
// The near cone is the picture's own width: a 16:9 frame at the play camera's
// 53 degrees is about 85 degrees across, tan(42) = 0.9.
export const VIEW_CLEAR_REACH=30,VIEW_CONE=.9,VIEW_BIG=.2;
export function treeBlocksView(camera,target,t){
 const dx=target.x-camera.x,dz=target.z-camera.z,len2=dx*dx+dz*dz;if(len2<1)return false;
 const u=((t.x-camera.x)*dx+(t.z-camera.z)*dz)/len2;if(u<=0||u>=1)return false;
 const along=u*Math.sqrt(len2);if(along>VIEW_CLEAR_REACH)return false;
 const px=camera.x+dx*u,pz=camera.z+dz*u,off=Math.hypot(t.x-px,t.z-pz);
  // A crown that would fill a fifth of the picture or more counts across the
 // whole frame, not only on the line (VIEW_BIG: crown width over distance).
 const big=t.r*1.5/Math.max(1,along)>VIEW_BIG;
 const width=t.r*1.2+1+(big?along*VIEW_CONE:0);
 if(off>width)return false;
 const lineY=camera.y+(target.y-camera.y)*u;
 return t.y+t.h*1.1>lineY&&t.y<lineY+2;
}
// ANYTHING ELSE IN THE WAY (UI/UX pass V2, the owner: "extend to rocks and
// other things that could get in between the tee and camera"): a boulder, a
// log or stump, a house, a pumpkin or headstone is put to the same test as a
// tree, as the shape it reads -- its middle, its base, half its width as the
// radius and its height. Pure.
export const viewBlocker=(x,y,z,width,height)=>({x,y,z,r:Math.max(.2,width/2),h:Math.max(.2,height)});
// FREE FLIGHT KEEPS WHAT THE PLAY VIEW CLEARED until it has moved (the owner,
// UI/UX pass V3: "keep the trees hidden till moving"). Free flight starts where
// the play camera stood, and a tree it had just hidden filled the first frame.
// `held` is where free flight began; once the camera is HOLD_UNTIL_MOVED metres
// from there, everything shows again. PLACED: two metres, about a second of slow flight. Pure.
export const HOLD_UNTIL_MOVED=2;
export const keepsCleared=(held,camera)=>!!held&&Math.hypot(camera.x-held.x,camera.y-held.y,camera.z-held.z)<HOLD_UNTIL_MOVED;
export function cameraInsideTree(camera,t){const radius=t.r*1.9+1.5;return Math.hypot(camera.x-t.x,camera.z-t.z)<radius&&camera.y>t.y-.5&&camera.y<t.y+t.h*1.18+2;}
// ONLY WHAT IS IN THE PICTURE IS CLEARED (Fairway 1.0, 30 November 2026; the
// owner: "Trees off camera are also disappearing with their shadows (like if
// a tree is behind me)"). The two tests above clear by a fixed cone (VIEW_CONE,
// a 16:9 picture's width) and, for the camera's own tree, by a ring round it
// that knows no direction -- so a tree behind the camera, or beside it outside
// a narrow picture (a phone held upright is about 26 degrees across), was
// cleared too, and its shadow with it. These take the picture's real width
// and leave such a tree alone: solid, its shadow whole. Pure; vegetation.js
// clearCameraTrees calls them (Fairway 1.0, phase T2). The old two stay, with
// their numbers, until it does.
// The tangent of the picture's half-width, from three's vertical fov in
// degrees and its aspect.
export const viewHalfTan=(fov,aspect)=>Math.tan(fov*Math.PI/360)*aspect;
// The camera inside the crown itself. PLACED: the crown's radius times 1.1
// and half a metre, in the band from the foot to just over the top (the old
// test's band).
export const CROWN_INSIDE=Object.freeze({scale:1.1,pad:.5});
export function cameraInCrown(camera,t){return Math.hypot(camera.x-t.x,camera.z-t.z)<t.r*CROWN_INSIDE.scale+CROWN_INSIDE.pad&&camera.y>t.y-.5&&camera.y<t.y+t.h*1.18+2;}
// Can any of the crown be in the picture? In front of the camera (along the
// flat line to what it looks at) and no further to the side than the
// picture's half-width at that distance, counting the crown's width. A crown
// straddling the camera's own plane counts while its front edge is ahead.
// SIDEWAYS A CROWN IS WIDER THAN ITS RECORD (seen 30 November 2026, Northern
// Woods, the play camera inside a pine: a white pine 8 m to its side, its
// centre 1.4 m ahead, stayed solid and filled a third of the picture -- its
// drawn crown reaches past `r*1.2+1`). PLACED: `r*1.5+1.5` across; the
// forward edge keeps `r*1.2+1`, so a tree behind the camera is still left
// alone.
export const CROWN_ACROSS=Object.freeze({scale:1.5,pad:1.5});
export function crownInPicture(camera,look,t,halfTan){
 const fx=look.x-camera.x,fz=look.z-camera.z,fl=Math.hypot(fx,fz);if(fl<1e-6)return true;
 const ux=fx/fl,uz=fz/fl,dx=t.x-camera.x,dz=t.z-camera.z,along=dx*ux+dz*uz,across=Math.abs(dx*uz-dz*ux);
 if(along+t.r*1.2+1<=0)return false;
 return across-(t.r*CROWN_ACROSS.scale+CROWN_ACROSS.pad)<=Math.max(0,along)*halfTan;
}
// The line test with the picture's own width in place of VIEW_CONE, and only
// for a crown that can be in the picture.
export function treeBlocksPicture(camera,target,look,t,halfTan){
 if(!crownInPicture(camera,look,t,halfTan))return false;
 const dx=target.x-camera.x,dz=target.z-camera.z,len2=dx*dx+dz*dz;if(len2<1)return false;
 const u=((t.x-camera.x)*dx+(t.z-camera.z)*dz)/len2;if(u<=0||u>=1)return false;
 const along=u*Math.sqrt(len2);if(along>VIEW_CLEAR_REACH)return false;
 const px=camera.x+dx*u,pz=camera.z+dz*u,off=Math.hypot(t.x-px,t.z-pz);
 const big=t.r*1.5/Math.max(1,along)>VIEW_BIG;
 const width=t.r*1.2+1+(big?along*halfTan:0);
 if(off>width)return false;
 const lineY=camera.y+(target.y-camera.y)*u;
 return t.y+t.h*1.1>lineY&&t.y<lineY+2;
}
// How a tree is cleared for this camera: 'inside' (the camera stands in its
// crown, or within the old ring with the crown in the picture), 'line' (on
// the line to the ball or to what is looked at; play views only, `onLine`),
// or null -- left alone. vegetation.js turns 'inside' and 'line' into the
// see-through levels (instance-cull.js SEE_LEVEL).
export function viewClearing(camera,look,ball,t,halfTan,onLine=true){
 if(cameraInCrown(camera,t))return 'inside';
 if(cameraInsideTree(camera,t)&&crownInPicture(camera,look,t,halfTan))return 'inside';
 if(!onLine)return null;
 if(ball&&treeBlocksPicture(camera,ball,look,t,halfTan))return 'line';
 if(treeBlocksPicture(camera,look,look,t,halfTan))return 'line';
 return null;
}
// The hole flyover's circle.
//
// A wide slow circle of the whole hole, framed off the hole's own length as
// the main menu's camera framed its showcase hole until piece 5, part 4. It
// replaced a run up the fairway followed by a tight orbit of the green --
// which showed the hole a piece at a time and never once showed its shape in
// the landscape around it. Since part 4 the Flyover opens with the hole's
// sweep and spirals out into this circle (makeFlyover below), and the menu
// makes a slow pass along its hole instead (makeMenuPass); MENU_ORBIT_RATE
// is the old menu circle's rate, kept because the Flyover's is defined from
// it and the frame measurement still puts a camera on that circle.
//
// `start` is the angle the circle begins at (0, world +z from the hole's
// middle, unless given): the Flyover starts it where its spiral joins.
export const MENU_ORBIT_RATE = .075;
export const FLYOVER_RATE = MENU_ORBIT_RATE * 1.5;
// How far above whatever it is passing over the camera stays. A tree on this
// generator reaches 29 m, so this has to clear a canopy and not just the dirt --
// a flyover that skims through treetops reads as a bug even when the ground is
// technically below it.
const CLEARANCE = 34;
const RING = 96;

export function makeHoleTour(h, world = h.world, {start = 0} = {}) {
 const mid = {x: h.center(h.length * .5), z: h.length * .5};
 const centre = h.toWorld(mid), ground = h.height(mid.x, mid.z);
 const radius = Math.max(150, h.length * .85), lift = Math.max(55, h.length * .3);
 const at = a => ({x: centre.x + Math.sin(a) * radius, z: centre.z + Math.cos(a) * radius});
 // A hole cut into a hillside puts ground higher than the camera on one side of
 // the circle, so the orbit has to be lifted over it. Taking the clamp per frame
 // works but puts a corner in the path wherever the terrain crosses it, so the
 // whole ring is measured once and then smoothed: the camera rises to meet a
 // ridge before it arrives and settles again after it, which is what a
 // helicopter would do anyway.
 const terrain = world?.height ? (x, z) => world.height(x, z) : () => ground;
 // Each sample covers an arc, not a point: at this radius the steps are about
 // ten metres apart, and on steep ground the ridge between two samples is higher
 // than either of them. Measuring across the span is what keeps the clearance
 // honest -- sampling only the points let it fall to 19 m on mountain terrain.
 // Each sample covers ground, not a point. At this radius the steps are about
 // ten metres apart, so the ridge between two of them can be higher than either;
 // and a tree whose trunk stands a few metres off the flight line still puts its
 // canopy over it. Sampling along the arc AND a little to each side of it is what
 // keeps the clearance honest -- points alone let it fall to 19 m on mountains.
 const step = Math.PI * 2 / RING;
 // AND THE TREES THEMSELVES, asked rather than assumed (canopyTop): the
 // cartoon overhaul's stands grow taller than the 29 m CLEARANCE was set
 // for, and the test that flies a full forest came within 3.9 m of a crown.
 // Only the trees near the ring are asked -- a stand puts 16,000 on a course.
 const near = (world?.trees || []).filter(t => Math.abs(Math.hypot(t.x - centre.x, t.z - centre.z) - radius) < 60);
 let ring = Array.from({length: RING}, (_, i) => {
  let high = -Infinity, crowns = -Infinity;
  for (const along of [-.5, -.25, 0, .25, .5])
   for (const out of [-10, 0, 10]) {
    const a = (i + along) * step;
    const p = {x: centre.x + Math.sin(a) * (radius + out), z: centre.z + Math.cos(a) * (radius + out)};
    high = Math.max(high, terrain(p.x, p.z));
    if (near.length) crowns = Math.max(crowns, canopyTop(near, p.x, p.z));
   }
  return Math.max(ground + lift, high + CLEARANCE, crowns + 8);
 });
 for (let pass = 0; pass < 6; pass++)
  ring = ring.map((v, i) => {
   const before = ring[(i - 1 + RING) % RING], after = ring[(i + 1) % RING];
   // Smooth, but never below what the ground under this point demands.
   return Math.max(v, (before + v * 2 + after) / 4);
  });
 const heightAt = a => {
  const t = (a / (Math.PI * 2) % 1 + 1) % 1 * RING;
  const i = Math.floor(t), f = t - i;
  return ring[i % RING] * (1 - f) + ring[(i + 1) % RING] * f;
 };
 const duration = Math.PI * 2 / FLYOVER_RATE;
 function pose(seconds) {
  const a = start + FLYOVER_RATE * Math.min(seconds, duration), p = at(a);
  return {
   eye: new T.Vector3(p.x, heightAt(a), p.z),
   target: new T.Vector3(centre.x, ground + 8, centre.z),
   done: seconds >= duration,
  };
 }
 // `eyeAt(a)`: the circle's eye at angle `a`, whatever the time (the
 // Flyover's spiral blends toward it).
 const eyeAt = a => {const p = at(a); return {x: p.x, y: heightAt(a), z: p.z};};
 return {pose, duration, travel: 0, radius, centre, ground, start, eyeAt, look: {x: centre.x, y: ground + 8, z: centre.z}};
}

// A FLIGHT BETWEEN TWO CAMERA POSES.
//
// `setCamera` has always eased toward its target, but it snapped whenever the
// move was longer than sixty metres -- and every move worth watching is longer
// than sixty metres. Tee to green view, the menu's orbit to the tee, a flyover
// back to the ball: all of them cut. This builds the path those moves should
// take instead, and the renderer flies it.
//
// It is the flyover's arithmetic, shortened: sample the ground under the route,
// lift over what is there, smooth the result so the rise has no corner in it.
// How far above whatever it passes over the camera holds. The flyover uses 34
// because it never descends; a transition flight ends ON a player camera a metre
// and a half off the turf, so it clears what is actually in the way -- the
// ground, and the canopy standing on it -- rather than holding an altitude.
const GROUND_MARGIN = 4.5;
// The arc, as a fraction of how far the flight travels. This is the part that
// reads as flying rather than sliding: nothing demands it, and without it a move
// across open ground is a straight line at walking height.
const ARC_SHARE = .07, ARC_CAP = 42;
// Cruise. Long moves are capped by FLIGHT_MAX rather than run at this speed, so
// crossing a whole course takes a beat longer per metre than crossing a green.
const FLIGHT_SPEED = 135;
export const FLIGHT_MIN = .55, FLIGHT_MAX = 2.6;
// Below this a flight is not worth taking: it is an aim nudge or a step behind
// the ball, and the renderer's own damping already reads as movement.
export const FLIGHT_FLOOR = 22;
const SAMPLES = 40;

// How high the trees stand at a point, or -Infinity where there are none.
//
// Same reach `cameraInsideTree` uses, so "the camera is in a tree" and "the
// camera cleared the trees" cannot disagree about where a tree ends.
//
// DO NOT ASSUME A CANOPY HEIGHT. A comment in this file said trees reach 29 m
// and the arrival pose was built on it; redwoods top out at 111 m, and the test
// that walks real holes put the camera 40 m inside one. Ask the trees.
export function canopyTop(trees, x, z) {
 let top = -Infinity;
 for (const t of trees)
  if (Math.hypot(x - t.x, z - t.z) < t.r * 1.9 + 4) top = Math.max(top, t.y + t.h * 1.18);
 return top;
}

// THE DESCENT ONTO A NEW HOLE goes slower and straight through the trees (10
// October 2026, the owner's call). It ran at cruise speed, capped at 2.6 s, and
// arced up over every canopy on the way -- quick and fussy where the owner's
// word was "slow it down". Now it takes 3.5 to 5.5 s, and a tree in its way is
// passed through rather than climbed over: the one the camera is inside is
// hidden (vegetation.js, clearCameraTrees), as it always was for any camera.
// The ground is still cleared. All three numbers are placed.
// (Since piece 5, part 3 no new hole uses `arrival`: hole introductions, the
// sweep below, replaced the descent. The option and its test are kept.)
const ARRIVE_SPEED = 40, ARRIVE_MIN = 3.5, ARRIVE_MAX = 5.5;
// `throughTrees`: fly straight through the canopy rather than over it -- the
// shot review going out and the flight back to the next shot (the owner, 15
// October 2026: "just clip the camera through the trees"). The ground is
// still cleared.
export function makeCameraFlight(from, to, world, {hold = 0, arrival = false, throughTrees = false} = {}) {
 const dx = to.eye.x - from.eye.x, dy = to.eye.y - from.eye.y, dz = to.eye.z - from.eye.z;
 const span = Math.hypot(dx, dy, dz);
 // `hold` sits on the opening pose before the move starts, for an arrival that
 // shows you the hole first. It is part of the duration, so a caller that waits
 // for `done` waits for the whole thing rather than only the travel.
 const travel = arrival ? Math.min(ARRIVE_MAX, Math.max(ARRIVE_MIN, span / ARRIVE_SPEED))
  : Math.min(FLIGHT_MAX, Math.max(FLIGHT_MIN, span / FLIGHT_SPEED));
 const duration = hold + travel;
 const terrain = world?.height ? (x, z) => world.height(x, z) : () => 0;
 const at = t => ({x: from.eye.x + dx * t, z: from.eye.z + dz * t});
 // THE CANOPY IS THE OBSTACLE, NOT THE DIRT. Trees on this generator reach 29 m,
 // so a flight that clears only the ground flies through them. The whole tree
 // list is scanned once, down to the ones standing near this route -- one pass
 // over the array per flight, against forty samples that would each otherwise
 // have to ask the same question.
 const lo = {x: Math.min(from.eye.x, to.eye.x), z: Math.min(from.eye.z, to.eye.z)};
 const hi = {x: Math.max(from.eye.x, to.eye.x), z: Math.max(from.eye.z, to.eye.z)};
 const PAD = 26;
 const near = (world?.trees || []).filter(t =>
  t.x > lo.x - PAD && t.x < hi.x + PAD && t.z > lo.z - PAD && t.z < hi.z + PAD);
 const canopy = arrival || throughTrees ? () => -Infinity : (x, z) => canopyTop(near, x, z);
 // The obstacle floor tapers to nothing at both ends. Without that, a flight
 // leaving a player camera -- which sits just off the turf by design -- would be
 // told it is metres too low and start by rocketing upward.
 let prof = Array.from({length: SAMPLES + 1}, (_, i) => {
  const t = i / SAMPLES, p = at(t), straight = from.eye.y + dy * t;
  const w = Math.min(1, Math.min(t, 1 - t) / .18);
  let high = -Infinity;
  for (const o of [-8, 0, 8]) high = Math.max(high, terrain(p.x + o, p.z), terrain(p.x, p.z + o));
  high = Math.max(high, canopy(p.x, p.z));
  // sin gives an arc that is already zero at both ends and steepest in the
  // middle, so it needs no taper of its own.
  const arc = Math.min(ARC_CAP, span * ARC_SHARE) * Math.sin(Math.PI * t);
  return Math.max(straight + arc, (high + GROUND_MARGIN) * w + straight * (1 - w));
 });
 // Clamping per sample clears the ground and still looks wrong: the path kinks
 // wherever the terrain crosses it. Smoothed, the camera rises to meet a ridge
 // before it arrives and settles after it, which is what a helicopter does.
 for (let pass = 0; pass < 4; pass++)
  prof = prof.map((v, i) => i === 0 || i === SAMPLES ? v : Math.max(v, (prof[i - 1] + v * 2 + prof[i + 1]) / 4));
 const heightAt = t => {
  const f = Math.max(0, Math.min(1, t)) * SAMPLES, i = Math.floor(f), g = f - i;
  return i >= SAMPLES ? prof[SAMPLES] : prof[i] * (1 - g) + prof[i + 1] * g;
 };
 // Smoothstep: the move starts and stops at rest, which is what makes it read as
 // a camera being flown rather than a cut with a slide on the end.
 const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
 const mix = (a, b, t) => a + (b - a) * t;
 function pose(seconds) {
  const t = ease(Math.max(0, seconds - hold) / travel), p = at(t);
  return {
   eye: new T.Vector3(p.x, heightAt(t), p.z),
   look: new T.Vector3(mix(from.look.x, to.look.x, t), mix(from.look.y, to.look.y, t), mix(from.look.z, to.look.z, t)),
   done: seconds >= duration,
  };
 }
 return {pose, duration, travel, hold, span};
}

// THE ARRIVAL AT A NEW HOLE.
//
// Where the camera stands to show you the hole you are about to play: behind and
// above the tee, looking down the length of it. Height comes off the hole's own
// length for the same reason the flyover's does -- a 130 yard par three framed
// from where a 600 yard par five is shows a lot of countryside and no hole.
//
// The lift is a floor, not the answer: what is GROWING behind the tee decides
// the rest, because a redwood is taller than any fixed number here would be.
const ARRIVE_BACK = 62, ARRIVE_LIFT = .26, ARRIVE_MIN_LIFT = 46;
// Held above whatever is standing at the pose, on top of the lift above ground.
const ARRIVE_CANOPY_CLEAR = 14;
// (The arrival held here 2.6 s, ARRIVE_HOLD, then came down; since piece 5,
// part 3 this pose is where a hole's sweep starts, makeHoleSweep below.)

export function holeEstablishingPose(h) {
 const lift = Math.max(ARRIVE_MIN_LIFT, h.length * ARRIVE_LIFT);
 // Local coordinates: z runs from the tee at 0 to the green at h.length, and
 // `center` is the middle of the corridor at that distance. Standing at a
 // negative z puts the camera behind the tee, looking up the hole.
 const back = {x: h.center(0), z: -ARRIVE_BACK};
 const aim = {x: h.center(h.length * .5), z: h.length * .5};
 const eye = h.toWorld(back), look = h.toWorld(aim);
 // A redwood behind the tee is taller than the whole lift, so the pose is the
 // higher of "well above the ground" and "clear of what is growing here".
 const over = canopyTop(h.world?.trees || [], eye.x, eye.z);
 const y = Math.max(h.height(back.x, back.z) + lift, over + ARRIVE_CANOPY_CLEAR);
 return {
  eye: new T.Vector3(eye.x, y, eye.z),
  look: new T.Vector3(look.x, h.height(aim.x, aim.z) + 8, look.z),
 };
}

// THE HOLE'S SWEEP (Fairway 1.0, piece 5, part 3: hole introductions; the pure
// rule and times are hole-intro.js). From the establishing pose above and
// behind the tee, along the hole's own line -- `center(z)`, so through a
// dogleg's corner, never across it -- descending, to a point short of the
// green looking at the pin. Clear of the ground and of the canopy the whole
// way (canopyTop: NEVER ASSUME A CANOPY HEIGHT), eased at both ends, with no
// step between frames. Part 4 opens the Flyover with this same path
// (makeFlyover) and flies the main menu's camera along it (makeMenuPass), so
// it takes only the hole and its world and returns the `{pose(t), duration}`
// shape camFlight and the Flyover's loop both drive (`look` and `target` are
// the same point). The menu's pass asks for other numbers through the options
// (`endLift`, `short`, `floor`, `ease: 'ends'` with `easeSeconds`, and
// `seconds` as a function of the path's length); their defaults are the
// introduction's, so its sweep is the same arithmetic as before part 4.
//
// Every number PLACED (RESEARCH.md, *Hole introductions*): it ends
// SWEEP_SHORT metres short of the pin, SWEEP_END_LIFT above the ground there;
// on the way it stays SWEEP_GROUND over the ground (sampled SWEEP_SIDE to each
// side) and SWEEP_CANOPY over any crown, and never climbs or drops steeper
// than SWEEP_SLOPE (rise over ground covered).
export const SWEEP_SHORT = 55, SWEEP_END_LIFT = 22, SWEEP_GROUND = 12, SWEEP_SIDE = 12, SWEEP_CANOPY = 8, SWEEP_SLOPE = .35;
const SWEEP_SAMPLES = 96;
export function makeHoleSweep(h, world = h.world, {seconds = 6, endLift = SWEEP_END_LIFT, short = SWEEP_SHORT, floor: groundClear = SWEEP_GROUND, ease: easing = 'whole', easeSeconds = 3} = {}) {
 const L = h.length, start = holeEstablishingPose(h);
 const clampZ = z => Math.max(0, Math.min(L, z));
 const pin = h.pin || {x: h.center(L), z: L};
 const z0 = -ARRIVE_BACK, z1 = Math.max(L * .4, Math.min(L, pin.z) - short);
 const terrain = world?.height ? (x, z) => world.height(x, z) : (x, z) => 0;
 // The line, sampled evenly in z and walked by its own length, so the eye
 // moves at an even pace round a bend.
 const pts = Array.from({length: SWEEP_SAMPLES + 1}, (_, i) => {
  const z = z0 + (z1 - z0) * i / SWEEP_SAMPLES;
  return h.toWorld({x: h.center(clampZ(z)), z});
 });
 const arc = [0];
 for (let i = 1; i < pts.length; i++) arc.push(arc[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
 const total = arc[arc.length - 1] || 1;
 // Only the trees near the line are asked (a stand puts thousands on a course).
 let lo = {x: Infinity, z: Infinity}, hi = {x: -Infinity, z: -Infinity};
 for (const p of pts) {lo = {x: Math.min(lo.x, p.x), z: Math.min(lo.z, p.z)}; hi = {x: Math.max(hi.x, p.x), z: Math.max(hi.z, p.z)};}
 const PAD = 60;
 const near = (world?.trees || []).filter(t => t.x > lo.x - PAD && t.x < hi.x + PAD && t.z > lo.z - PAD && t.z < hi.z + PAD);
 const endGround = terrain(pts[SWEEP_SAMPLES].x, pts[SWEEP_SAMPLES].z);
 const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
 const yStart = start.eye.y, yEnd = endGround + endLift;
 let prof = pts.map((p, i) => {
  const u = arc[i] / total;
  let ground = -Infinity, crowns = -Infinity;
  for (const o of [-SWEEP_SIDE, 0, SWEEP_SIDE])
   for (const q of [{x: p.x + o, z: p.z}, {x: p.x, z: p.z + o}]) {
    ground = Math.max(ground, terrain(q.x, q.z));
    if (near.length) crowns = Math.max(crowns, canopyTop(near, q.x, q.z));
   }
  const floor = Math.max(ground + groundClear, crowns + SWEEP_CANOPY);
  return Math.max(yStart + (yEnd - yStart) * ease(u), floor);
 });
 // No climb or drop steeper than SWEEP_SLOPE (rise over the ground covered):
 // a redwood stand by the green would otherwise lift the camera a hundred
 // metres in a few frames. Only ever raised, so the floor holds.
 for (let i = 1; i < prof.length; i++) prof[i] = Math.max(prof[i], prof[i - 1] - SWEEP_SLOPE * (arc[i] - arc[i - 1]));
 for (let i = prof.length - 2; i >= 0; i--) prof[i] = Math.max(prof[i], prof[i + 1] - SWEEP_SLOPE * (arc[i + 1] - arc[i]));
 // Smoothed but never below what the ground or a crown demands (the flyover's
 // rule): the camera rises to meet a ridge before it and settles after it.
 for (let pass = 0; pass < 16; pass++)
  prof = prof.map((v, i) => Math.max(v, (prof[Math.max(0, i - 1)] + v * 2 + prof[Math.min(prof.length - 1, i + 1)]) / 4));
 // Where along the samples the eye is at a share of the line's length. A
 // Catmull-Rom curve through the samples, not straight pieces between them:
 // a corner at every sample is a change of pace the eye sees.
 const cr = (a, b, c, d, f) => .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
 const at = s => {
  const want = Math.max(0, Math.min(1, s)) * total;
  let i = 0;
  while (i < SWEEP_SAMPLES - 1 && arc[i + 1] < want) i++;
  const f = Math.max(0, Math.min(1, (want - arc[i]) / ((arc[i + 1] - arc[i]) || 1)));
  const i0 = Math.max(0, i - 1), i3 = Math.min(SWEEP_SAMPLES, i + 2);
  return {x: cr(pts[i0].x, pts[i].x, pts[i + 1].x, pts[i3].x, f), z: cr(pts[i0].z, pts[i].z, pts[i + 1].z, pts[i3].z, f), y: cr(prof[i0], prof[i], prof[i + 1], prof[i3], f)};
 };
 // The look runs from the establishing pose's (the middle of the hole, 8 m
 // up) to the pin itself, along the line, sliding across to the pin's side
 // of it as it goes, so the flag is in the middle of the last picture.
 const midZ = L * .5, pinZ = pin.z, pinOff = pin.x - h.center(clampZ(pinZ));
 const yMid = h.height(h.center(midZ), midZ) + 8, yPin = h.height(pin.x, pin.z) + 1;
 const lookAt = u => {
  const z = midZ + (pinZ - midZ) * u, local = {x: h.center(clampZ(z)) + pinOff * u, z};
  const w = h.toWorld(local);
  return {x: w.x, y: yMid + (yPin - yMid) * u, z: w.z};
 };
 const duration = Math.max(.1, typeof seconds === 'function' ? seconds(total) : seconds);
 // How far along the line (0 to 1) the eye is at time t. 'whole' (the
 // introduction's): one smoothstep over the whole run, at rest at both ends.
 // 'ends' (the menu's pass): constant speed, eased from rest over the first
 // `easeSeconds` and to rest over the last -- the speed rising and falling
 // as a smoothstep, whose integral over a ramp is x^3 - x^4/2.
 const ramp = Math.min(Math.max(.001, easeSeconds), duration / 2), cruise = duration - ramp;
 const ramped = x => x * x * x - x * x * x * x / 2;
 const along = easing === 'ends'
  ? t => {
   const s = Math.max(0, Math.min(duration, t));
   const d = s < ramp ? ramp * ramped(s / ramp) : s <= duration - ramp ? ramp / 2 + (s - ramp) : cruise - ramp * ramped((duration - s) / ramp);
   return d / cruise;
  }
  : t => ease(Math.max(0, t) / duration);
 function pose(t) {
  const u = along(t), e = at(u), l = lookAt(u);
  const look = new T.Vector3(l.x, l.y, l.z);
  return {eye: new T.Vector3(e.x, e.y, e.z), look, target: look, done: t >= duration};
 }
 return {pose, duration, start, pin: h.toWorld(pin), length: total};
}

// THE INTRODUCTION'S WHOLE PATH: the sweep, then the settle -- a CUT to
// SETTLE_BACK metres behind and SETTLE_UP above the address view (`address`,
// resolved by the renderer's own setCamera) and an ease down into it over
// `settle` seconds. The cut is deliberate: a long flight back from the green
// to the tee would be the arrival's slow descent again. PLACED.
export const SETTLE_BACK = 8, SETTLE_UP = 4;
export function makeIntroPath(sweep, address, world, {settle = 1} = {}) {
 const a = address.eye, l = address.look;
 let bx = a.x - l.x, bz = a.z - l.z;
 const bl = Math.hypot(bx, bz) || 1; bx /= bl; bz /= bl;
 const sx = a.x + bx * SETTLE_BACK, sz = a.z + bz * SETTLE_BACK;
 const ground = world?.height ? world.height(sx, sz) : -Infinity;
 const from = {x: sx, y: Math.max(a.y + SETTLE_UP, ground + 2), z: sz};
 const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
 const sweepSeconds = sweep.duration, settleSeconds = Math.max(.05, settle), duration = sweepSeconds + settleSeconds;
 function pose(t) {
  if (t < sweepSeconds) {const q = sweep.pose(t); return {...q, done: false};}
  const u = ease((t - sweepSeconds) / settleSeconds);
  const look = new T.Vector3(l.x, l.y, l.z);
  return {eye: new T.Vector3(from.x + (a.x - from.x) * u, from.y + (a.y - from.y) * u, from.z + (a.z - from.z) * u), look, target: look, done: t >= duration};
 }
 return {pose, duration, sweepSeconds, settleSeconds, sweep, settleFrom: from};
}

// THE FLYOVER (piece 5, part 4): the hole's sweep, a join, then the circle.
//
// The sweep is the introduction's own (makeHoleSweep at introTimes' seconds
// for the hole, one rule). It ends short of the pin, low, looking at it: a
// point already on a small circle round the pin. The big circle's nearest
// point is beyond the green looking back, half a turn and a few hundred
// metres away, so the join does not fly there. It circles the green from
// where the sweep stopped, in the big circle's direction and at its rate
// (eased from rest over `spinUp` seconds), and spirals out and up into the
// big circle over `blend` seconds: at bearing theta from the pin the eye is
// the small circle's point blended toward the big circle's point at the same
// bearing (makeHoleTour's angle), and the look is the pin blended toward the
// hole's middle by the same weight -- so the eye always looks along -theta
// and the view turns no faster than the circle does. Clear of the ground and
// the crowns all the way (`ground`, `canopy`, sampled `side` metres to each
// side), raised only, the climb and the sink no faster than `climb` metres a
// second, smoothed. After `blend` the pose IS the circle's (makeHoleTour,
// started at the sweep's bearing). One full lap from that bearing, then done.
//
// Every number PLACED (RESEARCH.md, *The menu's pass and the Flyover's
// opening*, with its frame rate).
// (`spinUp` was briefed as 2 s and `climb` placed at 3: on Redwood Coast the
// green's own crowns stand 50-60 m over the sweep's end a few seconds round
// the small circle, and from rest in 2 s the camera could not rise over them
// without a jump at the seam; 4 s and 15 m a second is the nearest pair that
// clears every hole tests/flyover.test.mjs walks with no jump, the view
// turning at most about 12 degrees a second in the join.)
export const FLYOVER = Object.freeze({blend: 22, spinUp: 4, ground: 12, side: 12, canopy: 8, climb: 15, step: .1, handover: 3});
export function makeFlyover(h, world = h.world, {sweep: withSweep = true, par = h.par, seconds, table = FLYOVER} = {}) {
 if (!withSweep) {
  const circle = makeHoleTour(h, world);
  const pose = t => {const q = circle.pose(t); return {eye: q.eye, target: q.target, look: q.target, done: q.done, phase: 'circle'};};
  return {pose, duration: circle.duration, sweepSeconds: 0, joinSeconds: 0, circle};
 }
 const sweep = makeHoleSweep(h, world, {seconds: seconds ?? introTimes(h.length, par).sweep});
 const S = sweep.duration, end = sweep.pose(S), look0 = end.look;
 // The small circle: round the pin (where the sweep's last look is), at the
 // radius, bearing and height the sweep ended with.
 const cx = look0.x, cz = look0.z;
 const r0 = Math.hypot(end.eye.x - cx, end.eye.z - cz), y0 = end.eye.y;
 const theta0 = Math.atan2(end.eye.x - cx, end.eye.z - cz);
 const circle = makeHoleTour(h, world, {start: theta0});
 const {blend: B, spinUp: E} = table, rate = FLYOVER_RATE;
 const ramped = x => x * x * x - x * x * x * x / 2;
 // Seconds of the circle's own clock, s seconds after the sweep: eased from
 // rest over E seconds (the speed rising as a smoothstep), so it runs E/2
 // behind thereafter.
 const clock = s => s <= 0 ? 0 : s < E ? E * ramped(s / E) : s - E / 2;
 const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
 const terrain = world?.height ? (x, z) => world.height(x, z) : () => -Infinity;
 const base = s => {
  const theta = theta0 + rate * clock(s), w = smooth(s / B), big = circle.eyeAt(theta);
  const sx = cx + Math.sin(theta) * r0, sz = cz + Math.cos(theta) * r0;
  return {
   x: sx + (big.x - sx) * w, y: y0 + (big.y - y0) * w, z: sz + (big.z - sz) * w,
   lx: look0.x + (circle.look.x - look0.x) * w, ly: look0.y + (circle.look.y - look0.y) * w, lz: look0.z + (circle.look.z - look0.z) * w,
  };
 };
 // The join's lift over its blended height, per `step` seconds.
 const N = Math.max(2, Math.round(B / table.step)), ds = B / N;
 const samples = Array.from({length: N + 1}, (_, i) => base(i * ds));
 let lo = {x: Infinity, z: Infinity}, hi = {x: -Infinity, z: -Infinity};
 for (const p of samples) {lo = {x: Math.min(lo.x, p.x), z: Math.min(lo.z, p.z)}; hi = {x: Math.max(hi.x, p.x), z: Math.max(hi.z, p.z)};}
 const PAD = 60;
 const near = (world?.trees || []).filter(t => t.x > lo.x - PAD && t.x < hi.x + PAD && t.z > lo.z - PAD && t.z < hi.z + PAD);
 const floorAt = (x, z) => {
  let ground = -Infinity, crowns = -Infinity;
  for (const o of [-table.side, 0, table.side])
   for (const q of [{x: x + o, z}, {x, z: z + o}]) {
    ground = Math.max(ground, terrain(q.x, q.z));
    if (near.length) crowns = Math.max(crowns, canopyTop(near, q.x, q.z));
   }
  return Math.max(ground + table.ground, crowns + table.canopy);
 };
 // Over the last `handover` seconds the circle's own clearance takes over
 // (its ring is lifted over the ground and the crowns it passes, sampled its
 // own way), so the lift fades to nothing where the pose becomes the circle's.
 const handover = s => 1 - smooth((s - (B - table.handover)) / table.handover);
 const need = samples.map((p, i) => Math.max(0, floorAt(p.x, p.z) - p.y) * handover(i * ds));
 let lift = need.slice();
 const step = table.climb * ds;
 for (let i = N - 1; i >= 0; i--) lift[i] = Math.max(lift[i], lift[i + 1] - step);
 for (let i = 1; i <= N; i++) lift[i] = Math.max(lift[i], lift[i - 1] - step);
 for (let pass = 0; pass < 16; pass++)
  lift = lift.map((v, i) => i === 0 || i === N ? v : Math.max(v, (lift[i - 1] + v * 2 + lift[i + 1]) / 4));
 const seam = [lift[0], lift[N]];
 // Both seams are exact: the sweep's last pose cleared this ground by its own
 // floor, and the circle's is the circle's.
 lift[0] = 0; lift[N] = 0;
 const liftAt = s => {
  const f = Math.max(0, Math.min(N, s / ds)), i = Math.min(N - 1, Math.floor(f)), g = f - i;
  return lift[i] * (1 - g) + lift[i + 1] * g;
 };
 const duration = S + circle.duration + E / 2;
 function pose(t) {
  if (t < S) {const q = sweep.pose(t); return {eye: q.eye, target: q.look, look: q.look, done: false, phase: 'sweep'};}
  const s = t - S;
  if (s < B) {
   const b = base(s), look = new T.Vector3(b.lx, b.ly, b.lz);
   return {eye: new T.Vector3(b.x, b.y + liftAt(s), b.z), target: look, look, done: false, phase: 'join'};
  }
  const q = circle.pose(clock(s));
  return {eye: q.eye, target: q.target, look: q.target, done: t >= duration, phase: 'circle'};
 }
 return {pose, duration, sweepSeconds: S, joinSeconds: B, circle, sweep, theta0, lift: Math.max(...lift), need, seam};
}

// THE MAIN MENU'S PASS (piece 5, part 4): in place of the steady circle the
// menu turned on its showcase hole, a slow pass along the hole -- the sweep,
// higher, slower and stopping further short -- that fades to the menu's dark,
// holds there a moment, and starts again behind the tee. Constant speed in
// the middle, eased over `easeSeconds` at both ends. It clears every crown
// and the ground by its own path (makeHoleSweep's floor), so it clears no
// trees (vegetation.js); the menu draws every frame on every tier, so each
// number is one entry here for the session to retune after measuring it.
//
// Every number PLACED (RESEARCH.md, *The menu's pass and the Flyover's
// opening*, with its frame rate against the old circle): `speed` metres a second
// along the line once under way (the pass takes the line's length over it,
// plus `easeSeconds` for the two eased ends, between `minSeconds` and
// `maxSeconds`); `floor` metres over the ground at least; ends `short`
// metres short of the pin, `endLift` metres up; fades out over `fadeOut`
// seconds, holds `hold` seconds dark, fades in over `fadeIn`. `floor` and
// `endLift` were 30 and 40: raised on 17 December 2026 for frame rate.
export const MENU_PASS = Object.freeze({speed: 9, minSeconds: 32, maxSeconds: 60, easeSeconds: 3, floor: 60, endLift: 70, short: 90, fadeOut: .9, fadeIn: .9, hold: .4});
// The dark over the picture (0 to 1) at `t` seconds into the loop: dark in
// the hold and fading in from it, clear through the pass, fading out at its
// end. The loop is the pass's `duration` plus the hold.
export function menuPassFade(t, duration, table = MENU_PASS) {
 const loop = duration + table.hold, u = ((t % loop) + loop) % loop;
 const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
 if (u >= duration) return 1;
 if (u < table.fadeIn) return 1 - smooth(u / table.fadeIn);
 if (u > duration - table.fadeOut) return smooth((u - (duration - table.fadeOut)) / table.fadeOut);
 return 0;
}
export function makeMenuPass(h, world = h.world, table = MENU_PASS) {
 const sweep = makeHoleSweep(h, world, {
  seconds: length => Math.min(table.maxSeconds, Math.max(table.minSeconds, length / table.speed + table.easeSeconds)),
  endLift: table.endLift, short: table.short, floor: table.floor, ease: 'ends', easeSeconds: table.easeSeconds,
 });
 const duration = sweep.duration, loop = duration + table.hold;
 // `t`: seconds into the loop; the hold sits on the pass's last pose.
 const pose = t => sweep.pose(Math.max(0, Math.min(duration, t)));
 return {pose, duration, loop, fade: t => menuPassFade(t, duration, table), length: sweep.length, sweep};
}
