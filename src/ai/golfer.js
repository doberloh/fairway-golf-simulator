// A COMPUTER GOLFER (the fairway-tour goal, 17 November 2026; SPEC.md,
// section 1, local). Pure: no DOM, no three.js.
//
// It stands where the ball lies, decides what to play -- which club, at what,
// going for it or laying up -- and returns the launch it struck. The game (or
// a test) flies that launch through the real ball model, so every ball a
// computer golfer hits on screen is a real ball (PROJECT_HANDOFF *The
// simulator never invents ball data*).
//
// THE BRAIN plans with expected strokes: for each shot it could play it looks
// at where its own misses would finish (a fixed spread of points around the
// target, sized by its skill) and what each finish is worth (strokes.js),
// counting water and out of bounds; it plays the cheapest. Bold golfers
// weigh trouble less (aggression). A putt is read by rolling it first: the
// golfer finds the line and pace that hole it, then plays the share of the
// break its skill reads.
//
// THE HANDS take the intended swing through the game's own swing functions
// (swing-meter.js: the club's launch for the distance asked), then draw the
// miss from the golfer's spreads (skill.js): start line, distance, the putt's
// pace and line, and now and then a proper mishit.
//
// EVERY DRAW IS SEEDED by the golfer's seed and the shot's key (the round,
// the hole, the stroke), so a reload or a mulligan replays the same shots
// (SPEC 2, *Undo and mulligans do not reroll them*).
import {simulateShot, outOfBounds} from '../physics.js';
import {leavesFor} from '../leaves.js';
import {turfConfig} from '../turf.js';
import {bagClubs, stockBag} from '../clubs.js';
import {swingLaunchSteps, targetShareSteps, swingZoom, fullCarry, shapedLaunch, shortGame, puttSpeedFor, lieFactor, DEFAULT_SHAPE} from '../swing-meter.js';
import {fairwayAim} from '../course.js';
import {localWind} from '../shot-visuals.js';
import {seeded} from '../challenges.js';
import {skillFor} from './skill.js';
import {strokesFor, lieClass} from './strokes.js';

const YARD = .9144, DEG = Math.PI / 180;
// A ball on a green this far or more from the hole's cup is on another hole's
// green, and played as fairway (the builder's test round: Worthington's
// practice green; PLACED 45 m).
export const OWN_GREEN = 45;
export const lieAt = (h, x, z) => { const s = h.surface(x, z); return s === 'green' && Math.hypot(x - h.pin.x, z - h.pin.z) >= OWN_GREEN ? 'fairway' : s; };

// The golfer's bag: the stock clubs with every carry scaled to its drive.
export function golferBag(skill) {
 const k = skill.driveCarry / 250;
 return stockBag(Object.fromEntries(stockBag().filter(c => c.kind !== 'putter').map(c => [c.kind, Math.round(c.carry * k)])));
}

// A normal draw from two uniforms (Box-Muller), clamped at 3.5 sigma so one
// freak number cannot send a putt off the green.
const normal = rnd => { const u = Math.max(1e-9, rnd()), v = rnd(); return Math.max(-3.5, Math.min(3.5, Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v))); };
// The median distance of a two-dimensional normal miss with spreads s and
// r*s is about 1.1774 s sqrt((1 + r^2) / 2): turns a median "fraction left"
// into the spread across the line.
const acrossFromFRL = (frl, ratio) => frl / (1.1774 * Math.sqrt((1 + ratio * ratio) / 2));
// The fixed points a plan is judged on: the centre, one and two spreads each
// way along and across, and the four diagonals at one; weights from the
// normal curve. Fixed, so a plan never uses the shot's random numbers.
const SAMPLES = (() => {
 const pts = [[0, 0]];
 for (const a of [-2, -1, 1, 2]) { pts.push([a, 0], [0, a]); }
 for (const a of [-1, 1]) for (const b of [-1, 1]) pts.push([a, b]);
 const w = pts.map(([a, b]) => Math.exp(-(a * a + b * b) / 2)), sum = w.reduce((s, x) => s + x, 0);
 return pts.map(([a, b], i) => ({a, b, w: w[i] / sum}));
})();

// `bag`: a bag to play with instead of the stock bag scaled to the golfer's
// drive (the caddie plans with the person's own clubs).
// A plan in steps (a generator), run to its end at once: its answer.
export function runSteps(it) { let r; while (!(r = it.next()).done); return r.value; }

// TROUBLE REMEMBERED (planSteps): how near counts as "here", what a club that
// found trouble from here costs, and how many penalties before the safe shot.
const TROUBLE_REACH = 30, TROUBLE_COST = 1.5, TROUBLE_GIVE_UP = 3;
// `leaves: false` flies its own full shots without leaves (tools/ai-bench.mjs
// --no-leaves, to measure what they cost); the game never passes it.
export function computerGolfer({handicap = 15, traits = {}, seed = 'golfer', settings = {}, name = '', bag: ownBag = null, leaves = true} = {}) {
 const skill = skillFor(handicap, traits), bag = ownBag || golferBag(skill), clubs = bagClubs(bag);
 const turf = turfConfig(settings.turf), wind = h => localWind(settings, h.rotation || 0);
 const list = Object.entries(clubs).filter(([id]) => id !== 'putter');
 const putter = clubs.putter;
 // THE STROKE'S WIND (piece 2, step C5e): a round with weather passes the wind
 // of the stroke being planned (`wind`, a local vector as `localWind` gives),
 // to `shotSteps` or `planSteps`, so the plan reads the wind the ball will be
 // flown in. Nothing passed (a steady round, every round today), the golfer
 // reads the course's wind as it always did. At 'normal' (the golfers'
 // difficulty) `targetShare` leaves the wind out of the plan, so it changes
 // what they play only where a flight is flown here (`fly`, a putt read).
 let strokeWind = null;
 const air = h => ({wind: strokeWind ?? wind(h), altitude: h.bio?.altitude ?? 0, temperature: h.bio?.temperature});
 // THE HOLE'S GREEN (a wet green putts a little slower, 5 December 2026): a
 // round with weather passes the hole's conditions (main.js `holeTurf`) to
 // `shotSteps` as `turf`, so the putt read, its pace and the putt's flight are
 // on the green the ball will roll on. Nothing passed (a steady round), the
 // golfer plays on its own `turf`, captured when it was made, as always.
 let strokeTurf = null;
 const turfNow = () => strokeTurf ?? turf;
 const E = (surface, metres) => strokesFor(skill.handicap, surface, metres);

 // The spread of a full shot with a club, as fractions of the distance:
 // across from the start-line angle, along from the distance error. An iron
 // keeps the approach's spread as a share of its distance at any length (a
 // pro's proximity is about the same share from 100 and 200 yd); the driver
 // has the tee shot's measured spread, the woods and hybrids part of the way
 // there, the long irons a little (PLACED: 1, .6, .25).
 const WOODINESS = {driver: 1, wood: .6, wood5: .6, wood7: .5, hybrid: .45, iron3: .25, iron4: .2};
 function fullSpread(c) {
  const ironAcross = acrossFromFRL(skill.approachFRL, skill.longWide);
  const driveAcross = Math.tan(skill.driveDir * DEG);
  const t = WOODINESS[c.kind] ?? 0;
  const across = ironAcross + t * (driveAcross - ironAcross);
  return {across, along: ironAcross * skill.longWide};
 }
 function shortSpread(sand) {
  const frl = sand ? skill.sandFRL : skill.shortFRL;
  const across = acrossFromFRL(frl, skill.shortRatio);
  return {across, along: across * skill.shortRatio};
 }

 // What a finish here is worth, in strokes from the shot just played.
 function worth(h, p, from) {
  if (outOfBounds(h, p.x, p.z)) return 2 + E(lieAt(h, from.x, from.z), Math.hypot(h.pin.x - from.x, h.pin.z - from.z));
  const s = lieAt(h, p.x, p.z), d = Math.hypot(h.pin.x - p.x, h.pin.z - p.z);
  if (s === 'water') return 2 + E('rough', d + 15);
  return 1 + E(s, d);
 }
 // A plan's expected strokes: its finishes, weighted, with trouble counted
 // more by a careful golfer and less by a bold one (aggression; PLACED, a
 // fifth either way).
 function judge(h, from, finish, spread) {
  const dx = finish.x - from.x, dz = finish.z - from.z, dist = Math.hypot(dx, dz) || 1, ux = dx / dist, uz = dz / dist;
  const care = 1.2 - .4 * skill.aggression;
  let total = 0;
  for (const {a, b, w} of SAMPLES) {
   const along = dist * (1 + b * spread.along), across = dist * a * spread.across;
   const p = {x: from.x + ux * along - uz * across, z: from.z + uz * along + ux * across};
   const v = worth(h, p, from), base = 1 + E(lieAt(h, p.x, p.z) === 'water' ? 'rough' : 'fairway', Math.hypot(h.pin.x - p.x, h.pin.z - p.z));
   total += w * (v > base + .5 ? base + (v - base) * care : v);
  }
  return total;
 }
 // The last answer kept: the plan asks it of the chosen club and target, and
 // the shot asks the same again (`shotFrom`), the costliest step of a plan
 // (18 November 2026). The same question gives the same answer, so nothing moves.
 // In steps itself (swing-meter.js `targetShareSteps`): a pause after each
 // flight of the ball or few, so no step of a plan holds more than that.
 let lastReach = null;
 function* reach(c, h, from, to, lie) {
  const key = `${c.kind}|${c.speed}|${from.x}|${from.z}|${to.x}|${to.z}|${lie}`;
  if (lastReach && lastReach.h === h && lastReach.key === key) return lastReach.t;
  const t = yield* targetShareSteps({club: c, shape: DEFAULT_SHAPE, lie, difficulty: 'normal', metres: Math.hypot(to.x - from.x, to.z - from.z),
   rise: h.height(to.x, to.z) - h.height(from.x, from.z), bearing: Math.atan2(to.x - from.x, to.z - from.z), ...air(h)});
  lastReach = {h, key, t};
  return t;
 }

 // THE PLAN for a shot off the green: {club id, target (where it should
 // finish), expected strokes}. Candidates are screened by the club's carry
 // and the climb (cheap); only the chosen one is asked of the ball model
 // whether it reaches (targetShare flies the ball), the next best if not.
 // Rules a golfer keeps (PLACED): within 60 yd only the wedges; never more
 // than a third over the distance with a long club (no half 5-irons); out of
 // sand nothing longer than a 7-iron, and from a greenside bunker the sand
 // wedge; from a lie that did not let the last shot out, a wedge back to the
 // fairway.
 //
 // IN STEPS (18 November 2026): this and the putt read are generators that
 // pause (`yield`) after each flight of the ball, the costly part, so the
 // game can spread a plan over frames (main.js `stepPlan`): no step costs
 // more than one flight, which is what a person's own swing costs. Run to
 // the end at once (`runSteps`) they are the same calls in the same order,
 // so every shot is what it was.
 // TROUBLE REMEMBERED (19 November 2026): `burned` maps a club to how many of
 // its shots from near here (TROUBLE_REACH) found water or went out of
 // bounds. Each one counts TROUBLE_COST strokes against that club, so the
 // golfer reaches for another; after TROUBLE_GIVE_UP of them from here it
 // plays the safe shot out to the fairway, as a stuck ball does. Found by the
 // cpu-group smoke journey on an Endless coast hole: a 10 handicap dropped
 // in the semi-rough 196 yd out took driver off the ground into the sea
 // twenty times running -- the old memory counted only shots from the very
 // same spot, a drop moves the ball, and the game never passed it in.
 // PLACED: 30 m, 1.5 strokes, three.
 function* planSteps(h, from, lie, {avoid = 0, stuck = 0, burned = null, wind: given} = {}) {
  if (given !== undefined) strokeWind = given;
  const pin = h.pin, toPin = Math.hypot(pin.x - from.x, pin.z - from.z), yds = toPin / YARD;
  const rise = h.height(pin.x, pin.z) - h.height(from.x, from.z), sand = lieClass(lie) === 'sand';
  const options = [];
  const burnt = id => burned?.get(id) || 0;
  const troubles = burned ? [...burned.values()].reduce((a, b) => a + b, 0) : 0;
  const consider = (id, target, spread) => {
   options.push({id, target, ev: judge(h, from, target, spread) + avoid * (lieAt(h, target.x, target.z) === 'water' ? 1 : 0) + TROUBLE_COST * burnt(id)});
  };
  const wedges = list.filter(([, c]) => shortGame(c, yds));
  if (stuck >= 1 || troubles >= TROUBLE_GIVE_UP) {
   // Out sideways to the fairway, short of the hole (a golfer who could not
   // get out takes the safe way).
   const [id] = wedges.length ? wedges[wedges.length - 1] : list[list.length - 1];
   const carry = Math.min(clubs[id].carry * YARD * .8, toPin * .7);
   return {id, target: fairwayAim(h, from, Math.max(10, carry)), ev: 0};
  }
  if (yds <= 60 && wedges.length) {
   const pick = sand ? wedges.filter(([, c]) => c.kind === 'sand' || c.kind === 'lob') : wedges;
   for (const [id] of pick.length ? pick : wedges) consider(id, {...pin}, shortSpread(sand));
  } else {
   for (const [id, c] of list) {
    if (sand && c.carry > (clubs.iron7?.carry ?? 155)) continue;
    // DRIVER FROM THE TEE ONLY (19 November 2026): off the ground it was
    // chosen from the rough at 196 yd and went 30 m into the sea, again and
    // again. Few golfers hit it off the deck; the fairway woods are for that.
    if (c.kind === 'driver' && lie !== 'tee') continue;
    const carry = c.carry * YARD, need = toPin + Math.max(0, rise) * 1.2;
    if (carry >= need * .92 && carry <= need * 1.35 + 15) {
     consider(id, {...pin}, fullSpread(c));
     if (h.green && Math.hypot(h.green.x - pin.x, h.green.z - pin.z) > 4) consider(id, {...h.green}, fullSpread(c));
    } else if (carry < need * .92 && toPin - carry > 25) {
     consider(id, fairwayAim(h, from, carry), fullSpread(c));
    }
   }
  }
  options.sort((a, b) => a.ev - b.ev);
  yield;
  for (const o of options) {
   const t = yield* reach(clubs[o.id], h, from, o.target, lie);
   yield;
   if (t && !t.out) return o;
  }
  // Nothing reaches by the ball model (uphill into wind): the longest club
  // allowed from here, down the line.
  const [id] = sand ? list.filter(([, c]) => c.carry <= (clubs.iron7?.carry ?? 155))[0] || list[list.length - 1] : list.find(([, c]) => lie === 'tee' || c.kind !== 'driver') || list[0];
  return {id, target: fairwayAim(h, from, clubs[id].carry * YARD), ev: Infinity};
 }

 // A PUTT READ: the aim and roll that hole it, found by rolling it (three
 // tries at most, each correcting line and pace from where it went).
 const plan = (h, from, lie, o) => runSteps(planSteps(h, from, lie, o));
 function* readPutt(h, from, lie) {
  const pin = h.pin, d = Math.hypot(pin.x - from.x, pin.z - from.z), straight = Math.atan2(pin.x - from.x, pin.z - from.z) / DEG;
  let aim = straight, roll = d + .43; // Pelz: 17 in past (PLACED as the aim)
  // THE TRIAL ROLLS ARE CHEAP (18 November 2026): this runs on the frame
  // loop's thread at the start of a computer golfer's turn, and three rolls
  // at the ball model's 240 steps a second took up to about 50 ms on the
  // owner's PC. Over 3 m the trials step at 120 a second (a short putt is
  // cheap and its read needs the full precision: coarser, scratch golfers
  // missed short ones); the putt struck is flown at full precision. (Stopping
  // once a trial finished within 30 cm was tried and dropped: a trial 25 cm
  // to one side left the aim uncorrected, and scratch's short putts fell
  // from half holed at 7 ft to 5.)
  const dt = d > 3 ? 1 / 120 : 1 / 240;
  for (let i = 0; i < 3; i++) {
   const speed = puttSpeedFor(putter, turfNow(), Math.max(.1, roll));
   const r = simulateShot({origin: {...from}, aim, speed, vla: 0, hla: 0, spin: 0, spinAxis: 0}, h, {...air(h), turf: turfNow(), flagsticks: {current: false}, dt});
   yield;
   if (r.holed) break;
   // The closest the ball came to the cup, and which side.
   let best = null;
   for (const q of r.points || []) { const k = Math.hypot(q.x - pin.x, q.z - pin.z); if (!best || k < best.k) best = {k, x: q.x, z: q.z}; }
   const ux = (pin.x - from.x) / d, uz = (pin.z - from.z) / d;
   const side = best ? (best.x - pin.x) * uz - (best.z - pin.z) * ux : 0;
   aim -= Math.atan2(side, d) / DEG;
   const past = (r.end.x - pin.x) * ux + (r.end.z - pin.z) * uz;
   roll = Math.max(.1, roll - (past - .43));
  }
  return {aim, roll, straight};
 }

 // ONE SHOT. `key` names the shot (round, hole, stroke) for its random
 // numbers; `pressure` is 0..1 (the last holes in contention); `avoid` is
 // how many penalties this golfer has taken from this spot already.
 // A SHOT THAT WENT NOWHERE: the last one from (almost) here, if it finished
 // within 4 m of where it started, makes the next a way out.
 let last = null, stuck = 0;
 // Shots of this golfer's that found trouble: {h, x, z, club}, newest last
 // (TROUBLE REMEMBERED, above planSteps). Only the last few dozen are kept.
 const trouble = [];
 const remember = (h, from, club, hazard) => { if (!hazard) return; trouble.push({h, x: from.x, z: from.z, club}); if (trouble.length > 40) trouble.shift(); };
 const burnedFrom = (h, from) => {
  const m = new Map();
  for (const t of trouble) if (t.h === h && Math.hypot(t.x - from.x, t.z - from.z) < TROUBLE_REACH) m.set(t.club, (m.get(t.club) || 0) + 1);
  return m;
 };
 // The putter from off the green (PLACED): from the fringe within 25 m, and
 // from the fairway within 12 m, as most golfers would.
 const putts = (lie, toPin) => lie === 'green' || lie === 'fringe' && toPin < 25 || (lie === 'fairway' || lie === 'apron') && toPin < 12;
 // `fly: false` returns the struck shot without flying it: the game flies it
 // itself (main.js takeShot), and tells the golfer where it finished with
 // `landed`, so a shot that went nowhere is still noticed.
 // `shotSteps` is the same shot in steps (see `planSteps`); `stuck` and
 // `last` move only when it finishes, so one dropped half way (the turn
 // cancelled) leaves the golfer as it was.
 function* shotSteps({hole: h, from, key = '', pressure = 0, avoid = 0, fly = true, wind: given = null, turf: green = null}) {
  strokeWind = given; strokeTurf = green;
  const rnd = seeded(`${seed}|${key}`), lie = lieAt(h, from.x, from.z);
  const nerves = 1 + .25 * (1 - skill.nerve) * Math.min(1, Math.max(0, pressure));
  // The ball is played from where the last shot finished (or from where it
  // was struck, replayed) and that shot went under 4 m. It compared the new
  // spot with where the last shot was STRUCK, so a ball creeping a metre or
  // two a time through a bunker was never stuck, and a 7-iron was hit from
  // it for ever (19 November 2026, the same coast hole).
  // Only a shot that got no nearer the hole counts (a short putt that ran
  // two metres up to the cup is not stuck), and never a putt.
  const near = p => p && Math.hypot(from.x - p.x, from.z - p.z) < 1;
  const toPin = p => Math.hypot(h.pin.x - p.x, h.pin.z - p.z);
  const wasStuck = last && last.h === h && last.end && last.club !== 'putter' && (near(last.end) || near(last.from)) && Math.hypot(last.end.x - last.from.x, last.end.z - last.from.z) < 4 && toPin(last.end) > toPin(last.from) - 2 ? stuck + 1 : 0;
  const out = yield* shotFrom(h, from, lie, rnd, nerves, avoid, fly, wasStuck, burnedFrom(h, from));
  stuck = wasStuck;
  last = {h, from: {...from}, end: out.result ? {x: out.result.end.x, z: out.result.end.z} : null, club: out.club, told: false};
  if (out.result) { remember(h, from, out.club, out.result.hazard); last.told = true; }
  return out;
 }
 const shot = o => runSteps(shotSteps(o));
 // Where a shot the game flew finished, and whether it found trouble (main.js
 // afterComputerShot): the golfer did not fly it, so this is how it learns.
 function landed(h, from, end, hazard = null) {
  if (!last || last.h !== h || Math.hypot(last.from.x - from.x, last.from.z - from.z) >= .01) return;
  last.end = {x: end.x, z: end.z};
  if (!last.told) { remember(h, from, last.club, hazard); last.told = true; }
 }
 function* shotFrom(h, from, lie, rnd, nerves, avoid, fly, stuck, burned = null) {
  if (putts(lie, Math.hypot(h.pin.x - from.x, h.pin.z - from.z)) && !stuck) {
   const read = yield* readPutt(h, from, lie);
   const aim = read.straight + (read.aim - read.straight) * skill.read + normal(rnd) * skill.puttLine * nerves;
   const roll = read.roll * Math.max(.2, 1 + normal(rnd) * skill.puttPace * nerves);
   const speed = puttSpeedFor(putter, turfNow(), Math.max(.05, roll));
   const launch = {speed, vla: 0, hla: 0, spin: 0, spinAxis: 0};
   const result = fly ? simulateShot({origin: {...from}, aim, ...launch}, h, {...air(h), turf: turfNow(), flagsticks: {current: false}}) : null;
   return {result, club: 'putter', kind: 'putter', launch, before: launch.speed, aim, target: {...h.pin}, plan: 'putt'};
  }
  const p = yield* planSteps(h, from, lie, {avoid, stuck, burned});
  const c = clubs[p.id], toPin = Math.hypot(h.pin.x - from.x, h.pin.z - from.z);
  const short = shortGame(c, toPin / YARD), sand = lieClass(lie) === 'sand';
  // The swing's carry: a full shot is asked for the target; a short shot is
  // landed short so it runs to it (the virtual golfer's chip, measured 16
  // October 2026: 3.5 yd of run from 10 to 40 yd).
  let target = p.target;
  if (short) { const k = Math.max(.4, (toPin - 3.5 * YARD) / toPin); target = {x: from.x + (p.target.x - from.x) * k, z: from.z + (p.target.z - from.z) * k}; }
  // A target on top of the ball (a lay-up short of nothing) is moved 10 m
  // toward the hole.
  if (!(Math.hypot(target.x - from.x, target.z - from.z) > 2)) { const k = Math.min(1, 10 / Math.max(1, toPin)); target = {x: from.x + (h.pin.x - from.x) * k, z: from.z + (h.pin.z - from.z) * k}; }
  const range = Math.hypot(target.x - from.x, target.z - from.z);
  const zoom = swingZoom(fullCarry(c, shapedLaunch(c, DEFAULT_SHAPE, {short})), range);
  const t = yield* reach(c, h, from, target, lie);
  yield;
  const share = t && Number.isFinite(t.share / zoom) ? Math.min(1, t.share / zoom) : 1;
  const out = yield* swingLaunchSteps({power: share, error: 0, done: true}, {club: c, shape: DEFAULT_SHAPE, short, lie, difficulty: 'normal', turf: turfNow(), zoom});
  const launch = {...out.shot};
  let aim = Math.atan2(target.x - from.x, target.z - from.z) / DEG;
  // The miss.
  const spread = short || sand && toPin < 50 * YARD ? shortSpread(sand) : fullSpread(c);
  aim += Math.atan(normal(rnd) * spread.across * nerves) / DEG;
  // A sand shot's spread along the line can pass the whole distance; the
  // worst is a ball that barely moves, never one struck backwards.
  launch.speed *= Math.max(.15, 1 + normal(rnd) * spread.along * skill.speed * nerves);
  let mishit = null;
  if (rnd() < skill.mishit * nerves) {
   const kind = rnd();
   if (kind < .35) { mishit = 'thin'; launch.speed *= .75; launch.vla *= .6; launch.spin *= .6; }
   else if (kind < .65) { mishit = 'fat'; launch.speed *= .6; }
   else if (kind < .95) { mishit = 'wide'; aim += (rnd() < .5 ? -1 : 1) * (3 + 2 * rnd()) * Math.atan(spread.across) / DEG; }
   else { mishit = 'shank'; aim += 35; launch.speed *= .5; launch.vla *= .8; }
  }
  // A natural draw or fade: a little curve, started the other way to land on
  // the line (PLACED: 3 degrees of spin axis on full shots).
  if (!short && skill.shape !== 'straight') { const s = skill.shape === 'draw' ? -3 : 3; launch.spinAxis += s; aim += s * .25; }
  for (const k of ['speed', 'vla', 'hla', 'spin', 'spinAxis']) if (!Number.isFinite(launch[k])) throw Error(`computer golfer: ${k} is ${launch[k]} (club ${c.kind}, ${toPin.toFixed(1)} m out, share ${share}, zoom ${zoom})`);
  if (!Number.isFinite(aim)) throw Error(`computer golfer: aim is ${aim} (club ${c.kind}, target ${JSON.stringify(target)})`);
  let result = null;
  if (fly) {
   // Leaves as the game's flyShot has them for a full shot (leaves.js), so a
   // rating flown here and a turn flown in the game agree.
   try { result = simulateShot({origin: {...from}, aim, ...launch}, h, {...air(h), turf: turfNow(), flagsticks: {current: true}, leaves: leaves ? leavesFor({putt: lie === 'green'}) : null}); }
   catch (e) { throw Error(`computer golfer's shot failed in the ball model: ${e.message}; from ${JSON.stringify(from)} (${lie}), aim ${aim}, launch ${JSON.stringify(launch)}, club ${c.kind}, mishit ${mishit}`); }
  }
  return {result, before: out.before * Math.max(.15, launch.speed / Math.max(1e-6, out.shot.speed)), club: p.id, kind: c.kind, launch, aim, target: p.target, plan: short ? 'short' : p.target.x === h.pin.x && p.target.z === h.pin.z ? 'pin' : 'layup', mishit};
 }

 // THE BEST RELIEF from the options relief.js offers (each {spot, penalty}):
 // the fewest strokes from there, penalty included.
 // A spot this golfer has already found trouble from counts that trouble
 // against it (TROUBLE_COST each): on the coast hole every shot from one
 // drop -- driver, wood, wedge -- ran a few metres into the sea, and stroke
 // and distance kept sending the ball back there.
 function relief(h, options) {
  let best = null;
  for (const o of options) {
   const burnt = [...burnedFrom(h, o.spot).values()].reduce((a, b) => a + b, 0);
   const v = o.penalty + E(lieAt(h, o.spot.x, o.spot.z), Math.hypot(h.pin.x - o.spot.x, h.pin.z - o.spot.z)) + TROUBLE_COST * burnt;
   if (!best || v < best.v) best = {...o, v};
  }
  return best;
 }

 return {name, handicap: skill.handicap, skill, clubs, bag, shot, shotSteps, landed, plan, planSteps, relief};
}
