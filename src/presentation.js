import {MOMENTS} from './shot-moments.js';
export const REPLAY_HOLD_SECONDS=3;
// The camera stays on the ball after it stops, before the game resets to the
// next address. Without it the view cut away the instant the ball settled, which
// is the one moment you actually want to look at -- where it finished.
export const SHOT_HOLD_SECONDS=3;
// Longer when the camera flies up to show the whole shot after it stops
// (tv-camera.js, *THE REVIEW*): the flight there takes up to 2.6 s, and the
// shot then wants a moment on screen. Placed, 10 October 2026.
export const REVIEW_HOLD_SECONDS=4.5;
export const HOLE_REVEAL_MS=3000;
// A HOLED BALL HAS NO LIE TO LOOK AT. The three-second hold is for seeing where
// a ball finished; once it has dropped the camera sat on an empty cup for all
// of it, and the owner took the still picture for the game freezing before the
// XP came up (14 October 2026). Long enough for the clunk in the cup and a
// beat, then the hole-out banner. PLACED.
export const HOLED_HOLD_SECONDS=1.2;
export function replayFinished(shotTime,duration,hold){return shotTime>=duration&&hold>=REPLAY_HOLD_SECONDS;}
export function shotSettled(shotTime,duration,hold,need=SHOT_HOLD_SECONDS){return shotTime>=duration&&hold>=need;}
export function shotDistance(origin,p){return Math.hypot(p.x-origin.x,p.z-origin.z);}
// THE CAMERA STAYS FOR THE SPLASH (piece 5, part 1). A ball that ends in water
// at splash speed ended the flight the instant it touched, and the whole-shot
// view flew up at once: the splash was seen for about 0.3 s. For this long,
// in real seconds, the whole-shot view and the end-of-shot hold wait (the
// shot card still shows at once). Only when the flight's LAST contact is
// water at the splash's own speed (shot-moments.js), never for a putt. PLACED.
export const SPLASH_HOLD_SECONDS=1.4;
export function momentHold(result){
 if(!result||result.puttStroke)return 0;
 let last=null;for(const c of result.contacts||[])if(!last||c.t>=last.t)last=c;
 return last?.what==='water'&&(last.speed||0)>=MOMENTS.splash.minSpeed?SPLASH_HOLD_SECONDS:0;
}
