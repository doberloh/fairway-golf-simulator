// THE GROUND BETWEEN THE TEES AND THE FAIRWAY (piece 6, part 1, step 9 of the
// 1.0 work; generator 111). The owner, 6 December 2026: "on desert biomes, in
// between the tee boxes and fairway, we dont need rough to be there. it should
// be desert. Make sure other biomes are consistent, we might not always want
// rough to fill up the whole area between tee and fairway."
//
// Each landscape's record (biomes.js `carry`) says which of its own ground
// kinds may lie in that strip, whether one of them FILLS it (baked into its
// channel of the wild field, so the lie and the paint read the same bytes, as
// landforms.js `underBake` does) or only comes where its field already puts it,
// how often rough reaches back from the fairway, and how much of it the forward
// tee may face. A land-first hole (course.js `layoutCourse`) gets `h.carry`
// once its tees are sited; every other hole, the range and a built course have
// none. Read in four places, all from `carryOpen` here: course.js `surface()`
// (through landforms.js `wildGround`), the ground shader (`CARRY_GLSL`, its two
// numbers in the route table's spare channels), and vegetation.js's carpet
// (`shareAt`, `groundShareAt`). Nothing `land`, `turfMask` or the tee siting
// reads depends on it. Pure: no DOM, no three.js. tests/carry-ground.test.mjs.
//
// Every number here is PLACED, for the owner to judge on pictures (RESEARCH,
// *Piece 6: the ground between the tees and the fairway*).

// How far past the front of the forward-most pad the carry starts (`z0`); the
// lawn among and just ahead of the pads stays turf. PLACED.
export const CARRY_LEAD = 4;
// The carry rises over this many metres after `z0` and falls over as many to
// `z1`; the lie turns at the middle of each ramp (a share of 0.5). PLACED.
export const CARRY_RAMP = 8;
// The most of a carry kind the forward tee faces, from the front of its pad:
// past it the strip is rough to the fairway (deserts have none: their floor
// plays like a fairway). PLACED.
export const CARRY_FWD_MAX = 40;
// How far across the carry fades: inside the corridor's edge for a filled or
// patchy kind (baked only inside it), outside it for a landscape whose floor
// fills the strip (`side: 'gates'`), from where its own gates are fully open,
// so no stripe of lawn runs down either side of the desert. PLACED.
export const CARRY_SIDE = 6;
// How often rough reaches back from the fairway on a landscape that has it:
// not at all (the carry kind to the fairway, the cap aside), part of the way
// (the carry keeps CARRY_PART of the strip), or all the way (no carry). PLACED.
export const CARRY_REACH = {none: .2, part: .4, full: .4};
export const CARRY_PART = [.3, .7];

const smooth = t => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };

// The record's kinds as a set, and the across fade's start and end in metres
// of `nearest().d` (negative inside the corridor). `recipe` is the landscape's
// landform (landforms.js landformOf): a 'gates' side starts where the widest
// gate of the kinds it opens is fully open.
export function carryRule(rec, recipe) {
 if (!rec) return null;
 const kinds = new Set(rec.kinds || []);
 let from = -CARRY_SIDE;
 if (rec.side === 'gates') {
  from = 0;
  for (const [ch, k] of Object.entries(recipe?.kinds || {})) {
   const g = recipe.gates?.[ch];
   if (kinds.has(k) && g) from = Math.max(from, g.near + g.ramp);
  }
 }
 return {kinds, fill: rec.fill || null, side: [from, from + CARRY_SIDE]};
}

// One hole's carry: `{z0, z1, reach}` in the hole's own frame, or null. `front`
// is the front of the forward-most sited pad (local z), `mow` where the turf
// starts (`h.mowStart`), `draw` the hole's own stream (course.js:
// random(seed+':carry:'+hole)), asked only on a landscape whose rough reaches
// back. The lie turns at `z0 + CARRY_RAMP/2` and at `z1 - CARRY_RAMP/2`.
export function holeCarry(rec, front, mow, draw) {
 if (!rec || !(mow > front)) return null;
 const z0 = front + CARRY_LEAD, start = z0 + CARRY_RAMP / 2;
 let end = mow, reach = 'none';
 if (rec.reach) {
  const k = draw(), r = rec.reach;
  reach = k < r.none ? 'none' : k < r.none + r.part ? 'part' : 'full';
  if (reach === 'full') return null;
  if (reach === 'part') { const u = draw(); end = start + (CARRY_PART[0] + (CARRY_PART[1] - CARRY_PART[0]) * u) * (mow - start); }
 }
 if (rec.cap != null) end = Math.min(end, front + rec.cap);
 if (end - start < CARRY_RAMP / 2) return null;
 return {z0, z1: end + CARRY_RAMP / 2, reach};
}

// THE ONE SHARE: how far the carry opens the wild gates at local z `z`, `d`
// metres outside the corridor (`nearest().d`; ground.js `holeDistance`), for a
// carry `c` and an across fade `side`. Written as CARRY_GLSL writes it.
export function carryOpen(c, side, z, d) {
 if (!c || !(c.z1 > c.z0)) return 0;
 const along = smooth((z - c.z0) / CARRY_RAMP) * (1 - smooth((z - (c.z1 - CARRY_RAMP)) / CARRY_RAMP));
 return along * (1 - smooth((d - side[0]) / (side[1] - side[0])));
}

// The same, for the ground shader: `zz` the hole's z0 and z1 (0, 0 for none),
// `side` the uniform carrySide. GLSL's smoothstep is the clamped Hermite above.
export const CARRY_GLSL = `float carryOpen(float y,float d,vec2 zz,vec2 side){
  if(zz.y<=zz.x)return 0.;
  float along=smoothstep(zz.x,zz.x+${CARRY_RAMP.toFixed(1)},y)*(1.-smoothstep(zz.y-${CARRY_RAMP.toFixed(1)},zz.y,y));
  return along*(1.-smoothstep(side.x,side.y,d));
 }`;
