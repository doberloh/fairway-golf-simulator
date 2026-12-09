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
// Since generator 121 a FILL record's strip is a seeded OUTLINE, not a straight-sided strip with
// square ends (the owner, 7 December 2026, of Southern Pines: "A: Soften it: uneven edges and
// rounded ends, like natural sandy waste"): `carryOutline` and `outlineValue`, below. The shape
// lives in the BYTES the fill bake writes (course.js: the outline's value, kept where the field's
// own is higher), which all four readers already read.
// And since generator 121 every land-first record but the deserts' reads a NOSE too (`side:
// 'tees'`; the owner, the same day: "We should just let whatever land type that is trying to grow
// there to grow around the tee boxes"): behind its tip every one of the landscape's own kinds
// grows where its field puts it, as if no corridor were there, so the corridor no longer bites the
// rough's native grass, cordgrass, sand or rock round the tees; toward the fairway the open ground
// closes on the nose's quarter ellipse. The same four readers, the same two numbers a hole, the
// same `carryNose` uniform: no shader text changed.
// Generator 123 opened every gate the whole hole long on an 'open' record; generator 124 keeps the
// hard ground (rock, coral rock) back from the fairways and greens and opens the rest by their gates
// (`HARD_GROUND`, `carryGates`, below): the gate uniforms and the route table's pair change, the
// shader's text does not.
//
// Every number here is PLACED, for the owner to judge on pictures (RESEARCH,
// *Piece 6: the ground between the tees and the fairway*).

import {GROUNDS, GROUND_KINDS, isNatural} from './grounds.js';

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

// THE FILL RECORD'S OUTLINE (generator 121). Every number PLACED.
// How far across the bake fades the outline, metres either side of its edge (the field is 1 at
// e - RAMP, 0 at e + RAMP, 0.5 on the edge): about a texel of the ground atlas each way, so the
// bilinear read draws a smooth contour, not a stair.
export const OUTLINE_RAMP = 2;
// The most a side may reach from the centre line: the corridor's half-width less the bake's ramp
// and a metre, so the outline's value is 0 a metre inside the corridor's edge, where the bake stops
// (`room` in course.js); the strip about as wide as the straight one was, whose lie turned 3 m
// inside the edge (the session's ruling, 7 December 2026: "softer, not narrower").
export const CARRY_FILL_ROOM = OUTLINE_RAMP + 1;
// The shortest outline, metres from its back tip to its front tip: under it, no strip.
export const OUTLINE_MIN = 12;
// The least median room for a strip at all: a narrower one would be a ribbon.
export const OUTLINE_MIN_ROOM = 6;
// The strip's width as a share of its median room, drawn per hole.
export const OUTLINE_WIDTH = [.75, .95];
// Each end's rounding radius as a share of min(width, half the length), drawn per side and end.
export const OUTLINE_ROUND = [.7, 1];
// The edges' wander: two waves per side, their wavelengths in metres, their weights, and the
// amplitude (a share of the width, capped in metres).
export const OUTLINE_WAVES = {long: [28, 48], short: [14, 22], weights: [.6, .4], share: .2, max: 3.5};
// The narrowest a side may pinch, as a share of the width (times the end's rounding).
export const OUTLINE_FLOOR = .35;
// How softly the wander meets the room's limit, metres (a smooth minimum).
export const OUTLINE_SOFT = 2;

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

// THE HARD GROUND (generator 124). The owner, the work page, 8 December 2026, of the natural ground
// right up to the mown grass: "B: Right, and bare rock should stay back from the fairways (a ball on
// rock bounces hard)". Which kinds are "bare rock" is not decided by name: it is every NATURAL ground
// the ball's own surface table (grounds.js GROUNDS, read by bounce.js and turf.js) plays as HARD --
// `turf.hard`, a bounce with no tilt and its full restitution at any speed: rock (e0 .62, eHi .55)
// and coral rock (.55, .50). Scree (.30, .15), hardpan (.55, .22: coral's at a crawl, two-fifths of
// rock's at speed, and not flagged hard) and waste sand (.14, .04) are not; the cart path and the road are hard but laid by people,
// never a landscape's own ground. PLACED (the reading of "bare rock"; tests/band-open.test.mjs ties
// it to the table).
export const HARD_GROUND = new Set(GROUND_KINDS.filter(k => GROUNDS[k].turf?.hard && isNatural(k)));

const smooth = t => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };

// The record's kinds as a set, and the across fade's start and end in metres
// of `nearest().d` (negative inside the corridor). `recipe` is the landscape's
// landform (landforms.js landformOf): a 'gates' side starts where the widest
// gate of the kinds it opens is fully open. A 'gates' record also has a `nose`:
// `lawn`, where today's lawn edge sits in `d` (the middle of the floor kind's
// gate, or of the narrowest of its kinds' gates when the floor is not one).
export function carryRule(rec, recipe, kept = false) {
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
 // THE TEES OPEN (`side: 'tees'`, generator 121; the owner, 7 December 2026: "We should just let
 // whatever land type that is trying to grow there to grow around the tee boxes"). A nose like the
 // deserts', but over EVERY kind of the landscape's own ground (its landform's channels and floor,
 // the record's kinds among them), and its `lawn` the widest of their gates' full openings (near +
 // ramp): so behind the tip every gate is fully open from the corridor's centre line out -- each
 // kind grows wherever its own field puts it, as if no corridor were there -- and the open ground
 // closes toward the fairway on the nose's quarter ellipse, each kind at its own gate.
 // ALONG THE HOLE TOO (`side: 'open'`, generator 123; the owner, the work page, 7 December 2026,
 // 4:50 pm: "C: Tees right; take that band away, wild ground right up to the mown grass (harder to
 // play)"; and the night of 7 to 8 December: "for all BIOMES we let the natural land come up
 // against the semi rough and green if it wants to"; "we should not interrupt it at default
 // settings"): a 'tees' nose opened the whole hole long (`openCarry`, below), so every kind of the
 // landscape's own ground grows right up to the mown grass wherever its field puts it. `kept` (the generation setting `roughBorder`, course.js) reads an 'open'
 // record as 'tees': along the holes, the world as at generator 122.
 if (rec.side === 'tees' || rec.side === 'open') {
  let lawn = 0;
  for (const [ch, k] of Object.entries(recipe?.kinds || {})) {
   kinds.add(k);
   const g = recipe.gates?.[ch];
   if (g) lawn = Math.max(lawn, g.near + g.ramp);
  }
  // BARE ROCK STAYS BACK (generator 124; the owner, the work page, 8 December 2026: "B: Right, and
  // bare rock should stay back from the fairways (a ball on rock bounces hard)"): along the hole the
  // HARD kinds (HARD_GROUND, below) keep their gates and read the nose, as at generator 122; the
  // rest open. Round the tees every kind still opens (the nose). A landscape whose every kind is
  // hard (Redwood Coast: rock only) is not opened at all: along its holes, the world as at 122.
  // BUT NOT STANDING ROCK (`rec.standing`, generator 127; the owner, 8 December 2026, of the
  // Badlands land first: "The rough is going WAY too far up onto the rock formations. We need to
  // prevent that from happening while keeping the fairways able to be close to the rocks"). Where a
  // landscape's rock is formations standing at full height that the hole finder already keeps the
  // holes off (landforms.js rangeShareOf), the gate that held it back 30 m and more from a corridor
  // painted the formation's own face as rough wherever a hole ran along its foot. On such a record
  // the hard kinds open like the rest: the formation is rock down to its foot, and to the mown
  // grass where a fairway touches it.
  const whole = rec.side === 'open' && !kept && kinds.size > 0;
  const hard = new Set(whole && !rec.standing ? [...kinds].filter(k => HARD_GROUND.has(k)) : []);
  const open = whole && hard.size < kinds.size;
  return {kinds, fill: rec.fill || null, side: [0, CARRY_SIDE], nose: {lawn}, open, hard: open ? hard : new Set()};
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
 const len = Math.min(CARRY_NOSE_LEN[1], Math.max(CARRY_NOSE_LEN[0], lawnHalf));
 // A 'tees' record (generator 121): a nose on EVERY hole, the tee zone open behind its tip. The
 // tip is where the old strip ended (its reach drawn from `draw` as before, the same draws in the
 // same order, and its cap), never closer than CARRY_TEE_CLEAR past the forward pad and never
 // within CARRY_NOSE_LEAD of the turf; with rough all the way back ('full'), or no room between
 // the tees and the turf, the tip is CARRY_TEE_CLEAR past the pad: the tees' own ground only. A
 // FILL record's outline runs from `zA` (where the straight strip's lie turned) to the tip, when
 // that is at least OUTLINE_MIN long.
 if (rec.side === 'tees' || rec.side === 'open') {
  const start = front + CARRY_LEAD + CARRY_RAMP / 2;
  let end = start, reach = 'none';
  if (mow > front) {
   end = mow;
   if (rec.reach) {
    const k = draw(), r = rec.reach;
    reach = k < r.none ? 'none' : k < r.none + r.part ? 'part' : 'full';
    if (reach === 'full') end = start;
    if (reach === 'part') { const u = draw(); end = start + (CARRY_PART[0] + (CARRY_PART[1] - CARRY_PART[0]) * u) * (mow - start); }
   }
   if (rec.cap != null) end = Math.min(end, front + rec.cap);
  }
  const tip = Math.max(front + CARRY_TEE_CLEAR, Math.min(end, mow - CARRY_NOSE_LEAD));
  const out = {tip, base: tip + len, nose: true, front, reach};
  if (rec.fill && tip - start >= OUTLINE_MIN) Object.assign(out, {zA: start, zB: tip, shaped: true});
  return out;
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
 return {z0, z1: end + CARRY_RAMP / 2, reach, front};
}

// THE OUTLINE (generator 121), drawn per hole from its own stream (course.js:
// random(seed+':carry-shape:'+hole)), so no other draw moves. `c` a shaped carry (holeCarry);
// `room(z)` the most a side may reach at local z (course.js: the corridor's half-width less
// CARRY_FILL_ROOM). Null when the strip has too little room. Data only: the room is passed again
// when the outline is read.
export function carryOutline(c, draw, room) {
 if (!c?.shaped) return null;
 const {zA, zB} = c, len = zB - zA;
 const rooms = [];
 for (let z = zA; z <= zB; z += 2) rooms.push(room(z));
 rooms.sort((a, b) => a - b);
 const med = rooms[Math.floor(rooms.length / 2)];
 if (!(med >= OUTLINE_MIN_ROOM)) return null;
 const span = (r, u) => r[0] + (r[1] - r[0]) * u;
 const W = span(OUTLINE_WIDTH, draw()) * med, R = Math.min(W, len / 2), A = Math.min(OUTLINE_WAVES.max, OUTLINE_WAVES.share * W);
 const side = () => ({rb: R * span(OUTLINE_ROUND, draw()), rf: R * span(OUTLINE_ROUND, draw()),
  l1: span(OUTLINE_WAVES.long, draw()), l2: span(OUTLINE_WAVES.short, draw()), p1: draw() * 2 * Math.PI, p2: draw() * 2 * Math.PI});
 const left = side(), right = side();
 return {zA, zB, W, A, sides: [left, right]};
}

const quarter = t => t >= 1 ? 1 : t <= 0 ? 0 : Math.sqrt(1 - (1 - t) * (1 - t));
// The rounding at z for one side: a quarter ellipse at each end, 1 between.
export function outlineCap(o, s, z) {
 if (z <= o.zA || z >= o.zB) return 0;
 return Math.min(quarter((z - o.zA) / s.rb), quarter((o.zB - z) / s.rf));
}
// A smooth minimum of a and b over k metres (the polynomial one).
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
// One side's edge at local z, metres from the centre line (side 0 left, 1 right): the width times
// the rounding, plus the two waves times the rounding (so a tip stays round), held between
// OUTLINE_FLOOR of the rounded width and the room (softly). Past either tip it goes negative, the
// distance beyond the tip, so the field falls away past a tip as it does past a side.
export function outlineEdge(o, side, z, room) {
 if (z <= o.zA) return z - o.zA;
 if (z >= o.zB) return o.zB - z;
 const s = o.sides[side], cap = outlineCap(o, s, z), [w1, w2] = OUTLINE_WAVES.weights;
 const raw = cap * (o.W + o.A * (w1 * Math.sin(2 * Math.PI * z / s.l1 + s.p1) + w2 * Math.sin(2 * Math.PI * z / s.l2 + s.p2)));
 const hi = Math.max(0, room(z)), lo = Math.min(OUTLINE_FLOOR * o.W * cap, hi);
 return Math.max(lo, smin(raw, hi, OUTLINE_SOFT));
}
// The field's value 0..1 at local (x', z), x' the offset from the centre line (negative left): 1
// inside the outline, 0.5 on its edge, 0 by OUTLINE_RAMP outside. The two sides' edges are blended
// across the centre line over OUTLINE_RAMP each way, so nothing steps there.
export function outlineValue(o, z, x, room) {
 if (!o) return 0;
 const eL = outlineEdge(o, 0, z, room), eR = outlineEdge(o, 1, z, room);
 const e = eL + (eR - eL) * smooth((x + OUTLINE_RAMP) / (2 * OUTLINE_RAMP));
 return 1 - smooth((Math.abs(x) - e + OUTLINE_RAMP) / (2 * OUTLINE_RAMP));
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
// THE BONUS FROM ONE (tip, base): the closed form both the nose and the shader use.
const noseBonus = (tip, base, z, w) => {
 if (!(base > tip) || z >= base) return 0;
 const t = (base - z) / (base - tip);
 return t <= 1 ? w * (1 - Math.sqrt(Math.max(0, 1 - t * t))) : w + Math.min(CARRY_NOSE_BACK * (tip - z), CARRY_NOSE_OPEN);
};
// THE WHOLE HOLE OPEN (`c.open`, generator 123; the owner, the night of 7 to 8 December 2026: "we
// should not interrupt it at default settings"): every gate fully open from the corridor's centre
// line out, the whole hole long -- in front of the tees, beside the fairway, round and behind the
// green. The natural ground then stops only at the mown surfaces, water and its own field.
// At generator 123 this was a bonus: the carry handed the shader, and played, a pair far past any
// hole, so the closed form above gave `w + CARRY_NOSE_OPEN` on every row and every gate opened.
// SINCE GENERATOR 124 (the hard ground kept back, HARD_GROUND above) two kinds on one hole read two
// different things, so the opening is carried by the GATES instead (`carryGates`): every kind but the
// hard ones gets a gate open at any distance (OPEN_GATE), and every hole keeps its 121 nose, its tip
// and base, which the hard kinds read as at 122 (and every kind round the tees, as before). A gate
// open everywhere is what 123's bonus gave wherever the wild ground is asked (no point of the ten
// landscapes' ground moved: the fingerprint); the shader's program is unchanged -- its gate uniforms
// and the route table's pair hold other numbers. `c.open` stays on the hole: the long grass reads it
// (vegetation.js). (Built first as rows reopening past the nose's base over 40 m; withdrawn the same
// night as 123: it kept the band beside every fairway's first 40 to 80 m and round late par 3 greens.)
export const OPEN_FAR = 1e5;
// A gate open at any distance: `d` is never below minus the corridor's half-width (tens of metres),
// so 1 km inside it is always past the ramp; kept to 1 km, not OPEN_FAR, so a mediump float holds it.
export const OPEN_GATE = {near: -1000, ramp: 1};
export const openCarry = c => c?.nose ? {...c, open: true} : c;
// The gates the wild ground reads on a landscape (course.js `surface`, the ground shader's
// wildGate uniforms, the carpet: world.wildGates): the landform's own, but on an open record every
// channel whose kind is not hard opens at any distance. `rule` from carryRule; null or a closed
// record: the landform's gates themselves.
export function carryGates(recipe, rule) {
 const gates = recipe?.gates || {};
 if (!rule?.open) return gates;
 return Object.fromEntries(Object.entries(gates).map(([ch, g]) => [ch, rule.hard.has(recipe.kinds?.[ch]) ? g : OPEN_GATE]));
}
export function carryBonus(c, z, w) {
 if (!c?.nose) return 0;
 return noseBonus(c.tip, c.base, z, w);
}
// The two numbers a hole's row of the route table carries (ground.js): z0 and z1 for a share,
// the tip and the base for a nose (an open one's too, since generator 124), 0 and 0 for none.
export const carryPair = c => !c ? [0, 0] : c.nose ? [c.tip, c.base] : [c.z0, c.z1];
