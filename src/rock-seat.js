// HOW A BOULDER SITS ON ITS GROUND -- one answer for the picture and the ball
// (9 December 2026). A stone's record (course.js `rocks`, built-world.js
// `rockFrom`) holds its centre, the ground's height there (`y`), its scale and
// half-extents (`sx`, `sy`, `sz`), its crown (`top`) and its `reach`. The
// drawn stone has a flat base. Since the cartoon overhaul it is seated on the
// slope: tilted toward the ground's own fall, at most 22 degrees, and sunk by
// the rise across its half-width, so its downhill edge goes into the ground
// rather than hanging over it (vegetation.js, *SEATED ON THE SLOPE*).
//
// The ball's collider was a cylinder standing on `y`, the ground at the
// stone's CENTRE. On level ground that is the stone. On a hillside the drawn
// stone reaches below it, and a ball beside the downhill half was below the
// cylinder's floor and rolled through a stone it could see: on Mountain's
// crags, land first since generator 128, the drawn stone reached 10 to 12 m
// below `y` (tests/obstacle-collision, RESEARCH, *A boulder's collider stood
// on its centre's ground*). So the collider's floor is the drawn stone's
// lowest edge, from the same numbers the picture uses.
//
// Pure: no DOM, no three.js. `height(x, z)` is the world's ground.

export const SEAT_REACH = 1.5;                         // metres either side the ground's fall is read over
export const SEAT_TILT_MAX = Math.tan(22 * Math.PI / 180);   // the drawn stone tilts no further

// The ground's fall under a stone: {gx, gz} rise over run each way, `slope`
// the steepness capped at the drawn tilt, `dir` the uphill bearing (atan2(gz,
// gx)), `across` the larger half-extent.
export function rockSeat(r, height) {
 const e = SEAT_REACH;
 const gx = (height(r.x + e, r.z) - height(r.x - e, r.z)) / (2 * e), gz = (height(r.x, r.z + e) - height(r.x, r.z - e)) / (2 * e);
 const slope = Math.min(Math.hypot(gx, gz), SEAT_TILT_MAX), dir = Math.atan2(gz, gx), across = Math.max(r.sx, r.sz);
 return {gx, gz, slope, dir, across};
}

// The height the drawn stone's base is set at, at its centre.
export function rockBase(r, seat) { return r.y + r.scale * .25 - r.sy - seat.across * seat.slope; }

// The drawn stone's lowest edge: its tilted base, `across` out on the downhill
// side. Never above the ground at the centre.
export function rockLow(r, height) {
 const seat = rockSeat(r, height);
 return Math.min(r.y, rockBase(r, seat) - seat.across * seat.slope);
}
