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
// Since generator 113 a desert record (`side: 'gates'`) reads a nose instead
// of a share (`carryBonus`, below; the owner's correction of 6 December 2026),
// through the same four readers and the same two numbers a hole.
//
// Every number here is PLACED, for the owner to judge on pictures (RESEARCH,
// *Piece 6: the ground between the tees and the fairway*).

// How far past the front of the forward-most pad a SHARE carry starts (`z0`;
// every record but a desert's, whose nose is below); the lawn among and just
// ahead of the pads stays turf there. PLACED.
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
// so no stripe of lawn runs down either side of the desert. PLACED. (A desert
// reads its nose since generator 113, not this fade; its `side` is still
// computed and handed to the shader, unread there.)
export const CARRY_SIDE = 6;
// How often rough reaches back from the fairway on a landscape that has it:
// not at all (the carry kind to the fairway, the cap aside), part of the way
// (the carry keeps CARRY_PART of the strip), or all the way (no carry). PLACED.
export const CARRY_REACH = {none: .2, part: .4, full: .4};
export const CARRY_PART = [.3, .7];

// THE DESERT'S NOSE (generator 113). The owner, 6 December 2026, 11:44 pm, of generator 111's
// desert strip (desert from 4 m past the forward pad, the rough cut straight across at the turf,
// every tee box on one shared lawn): "The desert ground change is not right. There should just be
// no rough at all around the tees and then the rough should be smooth around the start of the
// fairway." On a record whose floor fills the strip (`side: 'gates'`: Desert Mountain, Desert
// Resort when switched) the carry is not a share but a DISTANCE BONUS in metres, added to `d`
// before each of the record's kinds reads its own gate (`carryBonus`): behind the nose's tip it
// grows until every gate is fully open (the tee block, behind, beside, among and ahead of the
// pads, is the landscape's own desert); between the tip and its base the lawn's edge sits on a
// quarter ellipse, `W * sqrt(1 - t*t)` from the centre line, where `W` is the lawn's own
// half-width today (the corridor's `h.width + semiRough`, as `d` measures it, plus the middle of
// the floor's gate); past the base the bonus is 0 and every gate is exactly today's. The bonus
// rises from 0 with no slope at the base, so no kind meets a corner there. Every number PLACED.
//
// How far ahead of the turf's start (`h.mowStart`; a no-fairway par 3's green collar) the rough's
// nose begins on the centre line. PLACED.
export const CARRY_NOSE_LEAD = 10;
// The least desert between the front of the forward-most pad and the nose's tip: on a hole whose
// turf starts close to the tees the tip moves forward to here, so no rough comes within it of a
// pad (the owner: "no rough at all around the tees"). PLACED.
export const CARRY_TEE_CLEAR = 15;
// How long the nose takes to widen to the lawn's full width: the lawn's own half-width at the
// turf's start, so the nose is close to a half circle, held between these. PLACED.
export const CARRY_NOSE_LEN = [15, 40];
// Behind the tip the bonus grows this many metres a metre, to at most CARRY_NOSE_OPEN past the
// lawn's half-width -- far past the widest gate's full opening (Desert Mountain's waste, 16 m),
// so the record's patches come in over a few metres behind the tip, never at a line. PLACED.
export const CARRY_NOSE_BACK = 2;
export const CARRY_NOSE_OPEN = 40;

const smooth = t => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };

// The record's kinds as a set, and the across fade's start and end in metres
// of `nearest().d` (negative inside the corridor). `recipe` is the landscape's
// landform (landforms.js landformOf): a 'gates' side starts where the widest
// gate of the kinds it opens is fully open. A 'gates' record also has a `nose`:
// `lawn`, where today's lawn edge sits in `d` (the middle of the floor kind's
// gate, or of the narrowest of its kinds' gates when the floor is not one).
export function carryRule(rec, recipe) {
 if (!rec) return null;
 const kinds = new Set(rec.kinds || []);
 let from = -CARRY_SIDE, nose = null;
 if (rec.side === 'gates') {
  from = 0;
  let lawn = Infinity;
  for (const [ch, k] of Object.entries(recipe?.kinds || {})) {
   const g = recipe.gates?.[ch];
   if (kinds.has(k) && g) { from = Math.max(from, g.near + g.ramp); lawn = Math.min(lawn, g.near + g.ramp / 2); }
  }
  const f = recipe?.kinds?.floor, gf = recipe?.gates?.floor;
  if (f && kinds.has(f) && gf) lawn = gf.near + gf.ramp / 2;
  nose = {lawn: Number.isFinite(lawn) ? lawn : 0};
 }
 return {kinds, fill: rec.fill || null, side: [from, from + CARRY_SIDE], nose};
}

// One hole's carry: `{z0, z1, reach}` in the hole's own frame, or null. `front`
// is the front of the forward-most sited pad (local z), `mow` where the turf
// starts (`h.mowStart`), `draw` the hole's own stream (course.js:
// random(seed+':carry:'+hole)), asked only on a landscape whose rough reaches
// back. The lie turns at `z0 + CARRY_RAMP/2` and at `z1 - CARRY_RAMP/2`.
// On a 'gates' record it is the nose instead, `{tip, base, nose: true}`, on
// every hole however short its strip (the tee block is desert on every hole):
// `lawnHalf` is the lawn's half-width at the turf's start (course.js:
// `h.width(mow) + semiRough + rule.nose.lawn`). Nothing is drawn from `draw`.
export function holeCarry(rec, front, mow, draw, lawnHalf = 0) {
 if (!rec || !Number.isFinite(front) || !Number.isFinite(mow)) return null;
 if (rec.side === 'gates') {
  const tip = Math.max(mow - CARRY_NOSE_LEAD, front + CARRY_TEE_CLEAR);
  const len = Math.min(CARRY_NOSE_LEN[1], Math.max(CARRY_NOSE_LEN[0], lawnHalf));
  return {tip, base: tip + len, nose: true};
 }
 if (!(mow > front)) return null;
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
 if (!c || c.nose || !(c.z1 > c.z0)) return 0;
 const along = smooth((z - c.z0) / CARRY_RAMP) * (1 - smooth((z - (c.z1 - CARRY_RAMP)) / CARRY_RAMP));
 return along * (1 - smooth((d - side[0]) / (side[1] - side[0])));
}

// The same, for the ground shader: `zz` the hole's z0 and z1 (0, 0 for none),
// `side` the uniform carrySide. GLSL's smoothstep is the clamped Hermite above.
export const CARRY_GLSL = `float carryOpen(float y,float d,vec2 zz,vec2 side){
  if(zz.y<=zz.x)return 0.;
  float along=smoothstep(zz.x,zz.x+${CARRY_RAMP.toFixed(1)},y)*(1.-smoothstep(zz.y-${CARRY_RAMP.toFixed(1)},zz.y,y));
  return along*(1.-smoothstep(side.x,side.y,d));
 }
 float carryBonus(float y,vec2 zz,float w){
  if(zz.y<=zz.x||y>=zz.y)return 0.;
  float t=(zz.y-y)/(zz.y-zz.x);
  return t<=1.?w*(1.-sqrt(max(0.,1.-t*t))):w+min(${CARRY_NOSE_BACK.toFixed(1)}*(zz.x-y),${CARRY_NOSE_OPEN.toFixed(1)});
 }`;

// THE NOSE'S BONUS: metres added to `d` before each of the record's kinds reads its gate, at
// local z `z`, for a nose carry `c` and the lawn's half-width `w` there (the corridor's
// `h.width(z) + semiRough` plus `rule.nose.lawn`; the shader's `curve.w + info.w + carryNose.y`).
// 0 for no carry, a share carry, or past the base. Written as CARRY_GLSL's carryBonus writes it.
export function carryBonus(c, z, w) {
 if (!c?.nose || !(c.base > c.tip) || z >= c.base) return 0;
 const t = (c.base - z) / (c.base - c.tip);
 return t <= 1 ? w * (1 - Math.sqrt(Math.max(0, 1 - t * t))) : w + Math.min(CARRY_NOSE_BACK * (c.tip - z), CARRY_NOSE_OPEN);
}

// The two numbers a hole's row of the route table carries (ground.js): z0 and z1 for a share,
// the tip and the base for a nose, 0 and 0 for none.
export const carryPair = c => !c ? [0, 0] : c.nose ? [c.tip, c.base] : [c.z0, c.z1];
