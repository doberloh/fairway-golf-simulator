// THE SHOT'S MOMENTS IN PICTURES (Fairway 1.0, piece 5: part 1 sand and
// water, part 2 turf, marks and the cup). For one named build of the game, on
// one seeded course with a greenside bunker and a pond in play on the same
// hole. The run is in parts (`--only`, default hook,real,conditions):
//
//   hook        STRIPS BY THE HOOK, part 1: the sand blast and a landing in
//               sand (in the real bunker) and the splash (on the real pond),
//               each from two views, CLOSE (8 m off toward the tee, 2.5 m up,
//               looking at it) and FAR (see below), frames at 0.05, 0.15, 0.3,
//               0.5, 0.8, 1.2 and 2.0 s after the moment fires, one strip each.
//   far         the FAR strips of part 1 alone (the sand blast and the splash).
//   real        TWO REAL SHOTS, played as a player plays them: the ball dropped
//               in the bunker with Sim drop and struck with the sand wedge on
//               the swing pad, and a tee shot aimed on the map at the pond.
//               Each a strip from the game's own shot camera: from the strike
//               for the bunker, around the landing for the pond. This is what
//               proves the wiring; the hook strips only show the look.
//   conditions  the splash and the blast CLOSE strips again at floodlit night
//               (22:00, floodlights on) and at dawn, in the morning mist (the
//               game has no fog weather: its mist is daylight.js `mistAmount`,
//               thickest at first light, capture.mjs `hourFor(biome, 'dawn')`).
//   turf        part 2 by the hook: `turf-land` (a landing puff the colour of
//               the ground) on the hole's fairway, rough and green, and its
//               pine straw or hardpan where it has any, CLOSE and FAR; and
//               `divot` on the fairway, CLOSE and FAR, frames to 3 s (the turf
//               lies 1.5 s, then goes). Each moment's summary (`pelt`,
//               `surface`) goes in the run's JSON.
//   turf-real   part 2's real shots from the game's own camera: a 7 iron from
//               the fairway (the strike, 0 to 2 s), a wedge landing on the green
//               and a wedge landing on the fairway (around the landing).
//   marks       The marks that stay (built in part 2b): a `pitch-mark` strip on
//               the green with a frame 5 s after it is made, a close view of a
//               ball lying on and beside the mark, a frame of the mark's place
//               after the group goes to the next tee (`lab.hole`), the counts
//               from `lab.marks()` at each; and a `cup-drop` strip at the pin
//               (the stick shaking: a frame every 0.05 s for 1 s, from 3 m).
//   cup         THE CUP TODAY: holed putts from about 1.5 m and 6 m (flagstick
//               out, as the game does for a putt) and a chip from just off the
//               green with the flagstick in, from the game's own camera with
//               the interface shown, frames every 0.05 s from the strike kept,
//               a strip from 0.4 s before the ball is in to 1.6 s after (every
//               0.1 s), then frames to 12.5 s after and a timeline of what
//               takes over (the hole-out banner, the whole-shot view, the card,
//               the next tee). Each putt is set up straight uphill (the ball
//               put where the ground round the pin is lowest) and retried with
//               the aim pad until it drops. A fresh page for each. The
//               chip is kept at the first try that meets the stick (a
//               'flagstick' contact, or 'cup' with the stick in): read on a
//               capture build only (build-hooked.mjs), where it is struck
//               with exact launch numbers (`--chip-by pad` for the pad);
//               see THE CHIP MEETS THE STICK below.
//               `--cups` picks the cup's shots (default putt-1.5m,putt-6m,
//               chip-stick-in); part 2d added `putt-5m` (5 m, green 0.75 m
//               round the ball, the game's lie checked to be green) and
//               `putt-5m-miss` (the same spot, one try, 5 taps right and 6
//               further: a putt that misses and runs past); part 2d's fix
//               added `putt-5m-long` (the same, `--long-reach` taps further,
//               default 9: a putt that passes the cup and ends well beyond,
//               for the look that follows a ball rolling away). On a capture
//               build each putt prints THE PUTT CAMERA TABLE (every 0.1 s:
//               ball to cup, camera to ball, the camera's target to ball,
//               camera over the ground) and keeps the kept try's launch and
//               taps in the JSON (`replay`).
//   --putts-from <json>   the putts struck again exactly (part 2d's before
//               beside after): each putt named in that run's JSON is one try
//               with its taps and launch through `__takeShot` (a capture
//               build; the before build is one made with SWAP).
//   --clips     each real shot again, recorded as a 5 s clip (1280x720 WebM,
//               30 fps, the page as shown, record.mjs `recordPage`); in
//               `cup`, the chip that met the stick (a capture build), and
//               a holed `putt-5m` struck again with its launch (6 s from
//               the strike).
//
// THE FAR VIEW (15 December 2026: the old one stood 120 m straight back
// toward the tee, which on a dogleg is in the trees with no sight of the
// bunker). It stands ON THE HOLE'S LINE OF PLAY (its centre line, `center`),
// back toward the tee, 3 m up, as far as 120 m from the spot and stepped
// nearer, 5 m at a time down to 20 m, until the straight line from the eye to
// 0.5 m over the spot clears the ground (sampled every 0.5 m) and every tree,
// rock and building of the course (a tree a cylinder of its radius and
// height). No clear stand is an error naming the spot. The distance used is
// in the strip's name (`far95m`) and the run's JSON. The splash's far spot is
// one where the pond's fountain stands 10 degrees or more off the line of
// sight (the close view keeps its own spot).
//
//   node tools/capture/moments.mjs --build bench/ab/5-before/index.html
//   node tools/capture/moments.mjs --build dist/index.html [--clips]
//   ... --name after          the build's name in every file (default: its folder)
//   ... --out <dir>           default bench/shots/p5-part1/<name>/ (give one for part 2)
//   ... --biome redwood --seed overhaul --hole 1   the course (the default;
//                             the hole is found when not given)
//   ... --tier ultra          the graphics tier (default ultra)
//   ... --only hook,real,conditions,far,turf,turf-real,marks,cup   parts of the run
//
// A BUILD WITHOUT THE MOMENTS (no `lab.moment`, the game before part 1) is
// said so and the run carries on: the same views at the same times with
// nothing fired, and the same real shots, are the "before" of part 1. A KIND
// THE BUILD DOES NOT HAVE (part 2's kinds on an older build: `lab.moment(kind)`
// answers null, or no `lab.moment` at all) is one printed line and skipped;
// so is `lab.marks` missing. A part 1 kind answering null is an error.
//
// WHY NOT capture.mjs `openGame`: it needs a capture build (`window.__view`,
// tools/capture/build-hooked.mjs), and this must run on dist/ and on frozen
// copies, which have only `window.lab`. So the game is driven as a player
// drives it (Sim drop, the club, a click on the map, the aim pad, the swing
// pad) and looked at through `lab` (state, camera, the hour). Time is the
// stepped clock of record.mjs (`virtualClock`), so a frame "0.05 s after" is
// exactly that however long a screenshot takes; it starts the moment a shot is
// in flight. The page's timers (`setTimeout`: the hole-out banner, the card,
// the next tee) are stepped with it here (`virtualTimers`), so the cup's
// timeline is the game's; CSS animations still run on the real clock, so a
// banner's fade can look further on in a frame than it would be.
//
// Pictures are at screen size (1600x900, density 1). One browser; the strips
// are joined by contact-sheet.mjs after the game's browser has closed. Goes
// through the gate (tools/gpu-gate.mjs, one job beside a game) and is logged.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {launch, HIDE_HUD, hourFor} from './capture.mjs';
import {virtualClock, recordPage, checkVideos} from './record.mjs';
import {gpuGate, logRun, readCard} from '../gpu-gate.mjs';
import {generateWorld} from '../../src/course.js';
import {DEFAULT_COURSE} from '../../src/settings-schema.js';
import {CLUBS} from '../../src/clubs.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const flag = (name, fallback) => { const i = argv.indexOf('--' + name); return i >= 0 ? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true) : fallback; };
const BUILD = flag('build', null);
if (!BUILD || BUILD === true) throw Error('usage: node tools/capture/moments.mjs --build <path to index.html> [--name <name>] [--out <dir>] [--clips] [--only <parts>]');
const BUILD_FILE = path.resolve(ROOT, BUILD);
if (!fs.existsSync(BUILD_FILE)) throw Error(`No build at ${BUILD_FILE}`);
const NAME = String(flag('name', path.basename(path.dirname(BUILD_FILE)))).replace(/[^A-Za-z0-9._-]+/g, '-');
const OUT = path.resolve(ROOT, flag('out', path.join('bench', 'shots', 'p5-part1', NAME)));
const BIOME = flag('biome', 'redwood'), SEED = flag('seed', 'overhaul'), HOLES = 9;
const HOLE_ARG = flag('hole', null), TIER = flag('tier', 'ultra'), CLIPS = !!flag('clips', false);
const PARTS = ['hook', 'far', 'real', 'conditions', 'turf', 'turf-real', 'marks', 'cup'];
const ONLY = String(flag('only', 'hook,real,conditions')).split(',');
for (const p of ONLY) if (!PARTS.includes(p)) throw Error(`--only ${p}: the parts are ${PARTS.join(', ')}`);
const W = 1600, H = 900, FPS = 60, YARD = .9144;
// After the moment fires (the brief's seven).
const TIMES = [.05, .15, .3, .5, .8, 1.2, 2];
// The divot's timeline: the turf lies 1.5 s, then goes.
const DIVOT_TIMES = [.05, .15, .3, .5, .8, 1.2, 1.6, 2, 2.5, 3];
// Part 1's kinds: a null from the hook for one of these is an error. Any
// other kind may be missing from the build, and is then skipped.
const PART1 = new Set(['sand-blast', 'sand-land', 'splash', 'plop']);
// The far view's search: from FAR_MAX metres, FAR_STEP nearer each time.
const FAR_MAX = 120, FAR_MIN = 20, FAR_STEP = 5, FAR_UP = 3, FAR_LIFT = .5;
// The game's hold on a holed ball before the shot ends (presentation.js
// HOLED_HOLD_SECONDS): the ball is in this long before `inFlight` goes.
const HOLED_HOLD = 1.2;

// --------------------------------------------------- the course and its spots
//
// Found here, in Node, from the generator the build was made from, then
// checked in the page (the pin where the generator put it, and Sim drop's
// own reading of the ground at each spot), so a build whose course differs
// stops rather than taking pictures of the wrong ground. In the hole's own
// frame (tee at 0, 0; along is z), which is the frame lab.moment takes.
// The bunker: a greenside one, the nearest the pin whose middle and four
// points 1.5 m round it are sand. The pond: one whose middle and four
// points 3 m round it are water, 60 m or more from the tee and short of the
// green (one in play on the way). The first hole with both, unless named.
const ringIs = (h, x, z, r, s) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => h.surface(x + a, z + b) === s);
const WORLD = generateWorld({...DEFAULT_COURSE, season: 'summer', seed: SEED, biome: BIOME, holes: HOLES});
function findSpots() {
 const world = WORLD, all = ringIs;
 const tried = [];
 for (const [i, h] of world.holes.entries()) {
  if (HOLE_ARG != null && i !== Number(HOLE_ARG) - 1) continue;
  const bunker = h.bunkers.filter(b => b.greenSide && all(h, b.x, b.z, 1.5, 'sand')).sort((a, b) => Math.hypot(a.x - h.pin.x, a.z - h.pin.z) - Math.hypot(b.x - h.pin.x, b.z - h.pin.z))[0];
  const pond = h.ponds.filter(p => all(h, p.x, p.z, 3, 'water') && p.z >= 60 && p.z < h.length - 25).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0];
  tried.push(`hole ${i + 1}: ${bunker ? 'bunker' : 'no greenside bunker'}, ${pond ? 'pond' : 'no pond in play'}`);
  if (!bunker || !pond) continue;
  // Not the pond's middle: a pond may hold a fountain there (redwood's
  // does), which would stand in every splash picture. Part of the way
  // toward the tee instead (still water 3 m round), else the middle.
  let wx = pond.x, wz = pond.z;
  for (const share of [.5, .4, .3, .2]) {
   const l = Math.hypot(h.tee.x - pond.x, h.tee.z - pond.z) || 1, r = Math.min(pond.rx, pond.rz) * share;
   const x = pond.x + (h.tee.x - pond.x) / l * r, z = pond.z + (h.tee.z - pond.z) / l * r;
   if (all(h, x, z, 3, 'water')) { wx = x; wz = z; break; }
  }
  // The pond's fountain, if it has one (waterworks.js puts it at the middle).
  const fountain = world.waterworks.filter(m => m.kind === 'fountain').map(m => h.toLocal({x: m.x, z: m.z})).sort((a, b) => Math.hypot(a.x - pond.x, a.z - pond.z) - Math.hypot(b.x - pond.x, b.z - pond.z))[0];
  return {hole: i, h, pond, fountain: fountain && Math.hypot(fountain.x - pond.x, fountain.z - pond.z) < Math.max(pond.rx, pond.rz) ? fountain : null,
   surface: (x, z) => h.surface(x, z), pin: {x: h.pin.x, z: h.pin.z}, tee: {x: h.tee.x, z: h.tee.z}, length: h.length, par: h.par,
   sand: {x: +b2(bunker.x), z: +b2(bunker.z), kind: bunker.kind, toPin: Math.hypot(bunker.x - h.pin.x, bunker.z - h.pin.z)},
   // `depth`: the ground under the water is the pond's bed, so a camera
   // aimed over "the ground" there looks under the surface.
   water: {x: +b2(wx), z: +b2(wz), place: pond.place, depth: pond.depth ?? 0, fromTee: Math.hypot(wx - h.tee.x, wz - h.tee.z)}};
 }
 throw Error(`${BIOME} ${SEED}: no hole with both a greenside bunker and a pond in play (${tried.join('; ')})`);
}
function b2(v) { return v.toFixed(2); }

// THE FAR VIEW'S LINE OF SIGHT. Everything that could stand in it, once, in
// the hole's frame: every tree of the course (a cylinder of its radius from
// its foot to its top), the rocks and the buildings.
let OCCLUDERS = null;
function occluders(h) {
 if (OCCLUDERS) return OCCLUDERS;
 const loc = o => h.toLocal({x: o.x, z: o.z});
 OCCLUDERS = [
  ...WORLD.trees.map(t => ({...loc(t), r: t.r, y0: t.y, y1: t.y + t.h, what: `a ${t.kind} (${t.h.toFixed(0)} m)`})),
  ...(WORLD.rocks ?? []).map(r => ({...loc(r), r: r.reach ?? r.scale ?? 1, y0: r.y - 1, y1: Math.max(r.top ?? 0, r.y + (r.sy ?? r.scale ?? 1)), what: 'a rock'})),
  ...(WORLD.buildings ?? []).map(b => ({...loc(b), r: Math.hypot(b.width ?? 10, b.depth ?? 10) / 2, y0: (b.y ?? b.base ?? 0) - 1, y1: (b.y ?? b.base ?? 0) + (b.height ?? 10), what: `the ${b.kind ?? 'building'}`})),
 ];
 return OCCLUDERS;
}
// The water's surface over a pond's bed (the hole's ground there is the bed).
const wetAt = (sp, p) => sp.h.surface(p.x, p.z) === 'water' ? sp.water.depth : 0;
// Whether the straight line from `from` (eye `up` m over its ground) to `lift`
// m over `to` is clear: null when it is, else what stands in it.
function blocked(sp, from, to, up, lift) {
 const h = sp.h, ey = h.height(from.x, from.z) + wetAt(sp, from) + up, ty = h.height(to.x, to.z) + wetAt(sp, to) + lift;
 const L = Math.hypot(to.x - from.x, to.z - from.z), n = Math.ceil(L / .5);
 // The last metre is the spot's own ground (a bunker's lip, the bank).
 for (let i = 1; i < n; i++) {
  const s = i / n; if (L * (1 - s) < 1) break;
  const x = from.x + (to.x - from.x) * s, z = from.z + (to.z - from.z) * s, y = ey + (ty - ey) * s;
  if (h.height(x, z) + wetAt(sp, {x, z}) > y - .1) return `the ground ${(L * s).toFixed(0)} m out`;
 }
 const dx = (to.x - from.x) / L, dz = (to.z - from.z) / L;
 for (const o of occluders(h)) {
  const along = (o.x - from.x) * dx + (o.z - from.z) * dz;
  if (along < 0 || along > L - 1) continue;
  if (Math.abs((o.x - from.x) * dz - (o.z - from.z) * dx) > o.r) continue;
  const y = ey + (ty - ey) * along / L;
  if (y >= o.y0 && y <= o.y1) return `${o.what} ${along.toFixed(0)} m out`;
 }
 return null;
}
// The far stand for a spot: on the hole's centre line, back toward the tee,
// FAR_MAX m from the spot and nearer until the line of sight is clear. null
// (with `why`) when no stand down to FAR_MIN m is clear.
function farStand(sp, at, lift = FAR_LIFT) {
 const h = sp.h, why = [];
 for (let d = FAR_MAX; d >= FAR_MIN; d -= FAR_STEP) {
  let from = null;
  for (let a = Math.min(at.z, h.length); a >= -10; a -= .5) {
   const p = {x: h.center(Math.max(0, a)), z: a};
   if (Math.hypot(p.x - at.x, p.z - at.z) >= d) { from = p; break; }
  }
  if (!from) { why.push(`${d} m: the line of play reaches the tee first`); continue; }
  if (h.surface(from.x, from.z) === 'water') { why.push(`${d} m: the stand is in water`); continue; }
  const b = blocked(sp, from, at, FAR_UP, lift);
  if (!b) return {from: {x: +b2(from.x), z: +b2(from.z)}, metres: d, up: FAR_UP, lift};
  why.push(`${d} m: ${b}`);
 }
 return {none: true, why};
}
function farOrThrow(sp, at, what) {
 const f = farStand(sp, at);
 if (f.none) throw Error(`no far view of the ${what} at across ${at.x} along ${at.z}: no stand on the line of play from ${FAR_MAX} m down to ${FAR_MIN} m sees it (${f.why.slice(0, 4).join('; ')}${f.why.length > 4 ? '; ...' : ''})`);
 return f;
}
// The splash's far spot: water 3 m round, the far view clear, and the
// fountain 10 degrees or more off the line of sight; the nearest such to the
// close view's spot.
function farSplash(sp) {
 const p = sp.pond, cands = [];
 for (let x = p.x - p.rx; x <= p.x + p.rx; x += 3) for (let z = p.z - p.rz; z <= p.z + p.rz; z += 3) if (ringIs(sp.h, x, z, 3, 'water')) cands.push({x, z});
 cands.sort((a, b) => Math.hypot(a.x - sp.water.x, a.z - sp.water.z) - Math.hypot(b.x - sp.water.x, b.z - sp.water.z));
 for (const c of cands) {
  const f = farStand(sp, c);
  if (f.none) continue;
  let off = null;
  if (sp.fountain) {
   const a1 = Math.atan2(c.x - f.from.x, c.z - f.from.z), a2 = Math.atan2(sp.fountain.x - f.from.x, sp.fountain.z - f.from.z);
   off = Math.abs(((a2 - a1) * 180 / Math.PI + 540) % 360 - 180);
   if (off < 10) continue;
  }
  return {at: {x: +b2(c.x), z: +b2(c.z), place: sp.water.place, depth: sp.water.depth}, far: f, fountainOff: off};
 }
 throw Error(`no far splash: no spot in the pond with water 3 m round, a clear far view and the fountain 10 degrees off the line of sight (${cands.length} tried)`);
}

// PART 2's SPOTS on the same hole: the ground for `turf-land` and `divot`
// (each with ground of its kind 2.5 m round and a clear far view), and the
// lies for the real shots.
function findTurf(sp) {
 const h = sp.h, L = h.length, out = {}, missing = [];
 const take = (name, kind, cands, r = 2.5, far = true) => {
  for (const c of cands) {
   if (!ringIs(h, c.x, c.z, r, kind)) continue;
   const f = far ? farStand(sp, c) : null;
   if (f?.none) continue;
   out[name] = {x: +b2(c.x), z: +b2(c.z), kind, ...(f ? {far: f} : {})};
   return true;
  }
  missing.push(name); return false;
 };
 const line = (z0, z1, step = 5) => { const a = []; for (let z = z0; z <= z1; z += step) a.push({x: h.center(z), z}); return a; };
 take('fairway', 'fairway', line(L * .55, L * .8).sort((a, b) => Math.abs(a.z - L * .65) - Math.abs(b.z - L * .65)));
 {
  const a = [];
  for (let z = L * .4; z <= L * .8; z += 10) for (let d = 6; d <= 45; d += 2) for (const s of [1, -1]) a.push({x: h.center(z) + s * d, z, d});
  take('rough', 'rough', a.sort((p, q) => p.d - q.d));
 }
 {
  const a = [], toTee = Math.atan2(sp.tee.x - sp.pin.x, sp.tee.z - sp.pin.z);
  for (const r of [4, 3, 5]) for (let k = 0; k < 24; k++) { const t = toTee + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 12; a.push({x: sp.pin.x + Math.sin(t) * r, z: sp.pin.z + Math.cos(t) * r}); }
  take('green', 'green', a, 1.2);
 }
 for (const kind of ['pinestraw', 'hardpan']) {
  const a = [];
  for (let x = -80; x <= 80; x += 3) for (let z = 40; z <= L - 20; z += 3) a.push({x, z, d: Math.abs(x - h.center(z))});
  if (!take(kind, kind, a.sort((p, q) => p.d - q.d).slice(0, 4000), 2)) missing.pop();
 }
 // The real shots' lies, on the centre line's fairway.
 const fairLine = line(h.fairwayStart ?? 60, L - 20, 2).filter(p => ringIs(h, p.x, p.z, 2, 'fairway'));
 const toPin = p => Math.hypot(p.x - sp.pin.x, p.z - sp.pin.z);
 const nearest = (want, lo, hi) => fairLine.filter(p => toPin(p) >= lo && toPin(p) <= hi).sort((a, b) => Math.abs(toPin(a) - want) - Math.abs(toPin(b) - want))[0];
 const iron = nearest(140, 120, 155), wedge = nearest(85, 75, 95);
 if (iron) out.iron = {x: +b2(iron.x), z: +b2(iron.z), toPin: +toPin(iron).toFixed(1)}; else missing.push('iron (fairway 120-155 m from the pin)');
 if (wedge) out.wedgeGreen = {x: +b2(wedge.x), z: +b2(wedge.z), toPin: +toPin(wedge).toFixed(1)}; else missing.push('wedge to the green (fairway 75-95 m from the pin)');
 for (const from of fairLine) {
  const to = fairLine.find(p => p.z > from.z && Math.abs(Math.hypot(p.x - from.x, p.z - from.z) - 85) < 3 && ringIs(h, p.x, p.z, 5, 'fairway') && toPin(p) > 40);
  if (to) { out.wedgeFrom = {x: +b2(from.x), z: +b2(from.z)}; out.wedgeTo = {x: +b2(to.x), z: +b2(to.z), metres: +Math.hypot(to.x - from.x, to.z - from.z).toFixed(1)}; break; }
 }
 if (!out.wedgeFrom) missing.push('wedge to the fairway (two fairway points 85 m apart)');
 return {spots: out, missing};
}

// THE CUP'S SPOTS: a putt from `r` m put where the green round the pin is
// lowest (so the putt is straight uphill and breaks least), the whole line
// green; and a chip from just off the green on the fall line (the lie fringe,
// semi or rough, so the stick stays in).
function findCup(sp) {
 const h = sp.h, P = sp.pin, out = {};
 const lineIs = (a, b, kind, step = .25) => { const L = Math.hypot(b.x - a.x, b.z - a.z); for (let s = 0; s <= L; s += step) if (h.surface(a.x + (b.x - a.x) * s / L, a.z + (b.z - a.z) * s / L) !== kind) return false; return true; };
 for (const [name, r] of [['putt1', 1.5], ['putt6', 6]]) {
  const a = [];
  for (let k = 0; k < 72; k++) { const t = k * Math.PI / 36, p = {x: P.x + Math.sin(t) * r, z: P.z + Math.cos(t) * r}; if (lineIs(P, p, 'green')) a.push({...p, y: h.height(p.x, p.z), bearing: k * 5}); }
  a.sort((p, q) => p.y - q.y);
  if (a[0]) out[name] = {x: +b2(a[0].x), z: +b2(a[0].z), metres: r, rise: +(h.height(P.x, P.z) - a[0].y).toFixed(3)};
 }
 // THE 5 M PUTT TRULY ON THE GREEN (part 2d). The 6 m spot above, its line
 // all green, was taken where the green is lowest, which is at its edge: the
 // ball was read as on the fringe there (part 2's run, as the session read
 // it, 15 December 2026), and a putt from the fringe gets the approach camera, not the
 // putt's. So this one also wants green 0.75 m round the ball every way
 // (`ringIs`), the lowest of those; the run checks the game's own lie too.
 {
  const r = 5, a = [];
  for (let k = 0; k < 72; k++) { const t = k * Math.PI / 36, p = {x: P.x + Math.sin(t) * r, z: P.z + Math.cos(t) * r}; if (lineIs(P, p, 'green') && ringIs(h, p.x, p.z, .75, 'green')) a.push({...p, y: h.height(p.x, p.z)}); }
  a.sort((p, q) => p.y - q.y);
  if (a[0]) out.putt5 = {x: +b2(a[0].x), z: +b2(a[0].z), metres: r, rise: +(h.height(P.x, P.z) - a[0].y).toFixed(3)};
 }
 // The chip: the bearings by how low the ground is 4 m out, the first whose
 // line leaves the green onto fringe, semi or rough within 25 m (and no sand
 // or water between); the ball 1.5 m past the green's edge.
 const bearings = [];
 for (let k = 0; k < 72; k++) { const t = k * Math.PI / 36; bearings.push({t, y: h.height(P.x + Math.sin(t) * 4, P.z + Math.cos(t) * 4)}); }
 for (const {t} of bearings.sort((a, b) => a.y - b.y)) {
  let edge = null;
  for (let s = 1; s <= 25; s += .25) { const k = h.surface(P.x + Math.sin(t) * s, P.z + Math.cos(t) * s); if (k !== 'green') { edge = s; break; } }
  if (edge == null) continue;
  const s = edge + 1.5, p = {x: P.x + Math.sin(t) * s, z: P.z + Math.cos(t) * s}, lie = h.surface(p.x, p.z);
  if (!['fringe', 'semi', 'rough'].includes(lie)) continue;
  let clean = true; for (let u = edge; u <= s; u += .25) if (['sand', 'water'].includes(h.surface(P.x + Math.sin(t) * u, P.z + Math.cos(t) * u))) clean = false;
  if (!clean) continue;
  out.chip = {x: +b2(p.x), z: +b2(p.z), metres: +s.toFixed(1), lie, greenEdge: +edge.toFixed(1)};
  break;
 }
 return out;
}

// ------------------------------------------------------------ the page side
//
// The hour as a player sets it, through the Time popover, frozen: copied from
// tools/frame-ab.mjs `setHour` (that file runs on import, so it cannot be
// imported), which says why this is the one way in every build.
const setHour = (page, hour) => page.evaluate(h => {
 const btn = document.getElementById('clockButton'), pop = document.getElementById('clockPop');
 if (!btn || !pop) return {error: 'no Time button or popover on this page'};
 if (pop.hidden) btn.click();
 const slider = document.getElementById('timeHour');
 if (pop.hidden || !slider) return {error: 'the Time popover did not open'};
 slider.value = String(h);
 slider.dispatchEvent(new Event('input', {bubbles: true}));
 const frozen = pop.querySelector('.time-chip[data-rate="0"]');
 if (!frozen) return {error: 'no Frozen chip in the Time popover'};
 frozen.click();
 const set = Number(slider.value);
 if (!pop.hidden) btn.click();
 return {set, label: document.getElementById('clockLabel')?.textContent ?? null, closed: pop.hidden};
}, hour);
async function hourTo(page, hour, what) {
 const c = await setHour(page, hour);
 if (c.error) throw Error(`the hour (${what}): ${c.error}`);
 if (!(Math.abs(c.set - hour) <= .006)) throw Error(`the hour (${what}): asked ${hour}, the slider took ${c.set}`);
 return c.label;
}

// THE PAGE'S TIMERS ON THE STEPPED CLOCK. While `__vclock` is on, a
// setTimeout waits in virtual time and runs in the `advance` that reaches it
// (after that step's frame callbacks, earliest first); on `stop` what is left
// goes back to the real clock with the time it still had to wait. So the
// hole-out banner, the card and the next tee come when the game says,
// however long the screenshots took. An init script, after `virtualClock`.
function virtualTimers() {
 const vc = window.__vclock; if (!vc) return;
 const realSet = window.setTimeout.bind(window), realClear = window.clearTimeout.bind(window);
 const due = new Map(), moved = new Map(); let next = 5e6;
 window.setTimeout = (fn, ms, ...a) => { if (!vc.on || typeof fn !== 'function') return realSet(fn, ms, ...a); const id = next++; due.set(id, {at: vc.now + Math.max(0, Number(ms) || 0), fn, a}); return id; };
 window.clearTimeout = id => { if (due.delete(id)) return; if (moved.has(id)) { realClear(moved.get(id)); moved.delete(id); return; } realClear(id); };
 const advance = vc.advance, stop = vc.stop;
 vc.advance = ms => {
  advance(ms);
  for (let guard = 0; guard < 1000; guard++) {
   let pick = null; for (const e of due) if (e[1].at <= vc.now && (!pick || e[1].at < pick[1].at)) pick = e;
   if (!pick) break;
   due.delete(pick[0]);
   try { pick[1].fn(...pick[1].a); } catch (e) { console.error('timer: ' + (e && e.message)); }
  }
 };
 vc.stop = () => { const now = vc.now; stop(); for (const [id, t] of [...due]) { due.delete(id); moved.set(id, realSet(t.fn, Math.max(0, t.at - now), ...t.a)); } };
}

// The free camera at `from` looking at `to` (both in the hole's frame),
// `up` metres over the ground at `from`, aimed `lift` metres over the ground
// at `to`: lab.camera's hole form gives both points in the world, its world
// form then turns the camera along them.
const lookAt = (page, hole, from, to, up, lift) => page.evaluate(([hole, from, to, up, lift]) => {
 const lab = window.lab;
 const a = lab.camera({hole, across: to.x, along: to.z, height: lift}), b = lab.camera({hole, across: from.x, along: from.z, height: up});
 const yaw = Math.atan2(a.x - b.x, a.z - b.z) * 180 / Math.PI, pitch = Math.atan2(a.y - b.y, Math.hypot(a.x - b.x, a.z - b.z)) * 180 / Math.PI;
 return lab.camera({x: b.x, z: b.z, height: up, yaw, pitch});
}, [hole, from, to, up, lift]);
// `metres` from `at` toward `toward` (the hole's frame).
const backFrom = (at, toward, metres) => { const dx = toward.x - at.x, dz = toward.z - at.z, l = Math.hypot(dx, dz) || 1; return {x: at.x + dx / l * metres, z: at.z + dz / l * metres}; };

// Sim drop, the player's own tool (Tools & settings), as a READING of the
// ground: the drop bar's summary names the surface under the candidate ball
// ("sand · 21.0 yd to hole · no penalty"). `place` confirms the drop; else
// it is cancelled and the ball stays where it was.
const simDrop = (page, to, place) => page.evaluate(([to, place, YARD]) => {
 const b = document.getElementById('simDrop');
 if (!b) return {error: 'no Sim drop on this page'};
 if (b.disabled) return {error: 'Sim drop is not available now (a ball in the air, relief to take, or the hole over)'};
 b.click();
 if (document.getElementById('dropBar')?.hidden !== false) return {error: 'the drop bar did not open'};
 const o = window.lab.state().ballAt, X = document.getElementById('dropX'), Z = document.getElementById('dropZ');
 X.value = ((to.x - o.x) / YARD).toFixed(2); X.dispatchEvent(new Event('input', {bubbles: true}));
 Z.value = ((to.z - o.z) / YARD).toFixed(2); Z.dispatchEvent(new Event('input', {bubbles: true}));
 const summary = document.getElementById('dropSummary')?.textContent ?? '';
 document.getElementById(place ? 'confirmDrop' : 'cancelDrop').click();
 return {summary, surface: summary.split(' · ')[0].trim(), placed: place ? document.getElementById('dropBar').hidden : false};
}, [to, place, YARD]);

// Relief waiting (a ball in the water): taken where the game offers it.
const takeRelief = page => page.evaluate(() => { const bar = document.getElementById('reliefBar'); if (bar?.hidden !== false) return false; document.getElementById('reliefTake').click(); return true; });

// The club, as the bag's list sets it.
const club = (page, value) => page.evaluate(v => { const s = document.getElementById('club'); if (![...s.options].some(o => o.value === v)) return null; s.value = v; s.dispatchEvent(new Event('change', {bubbles: true})); return s.value; }, value);

// Aim at a point by clicking the map there, as a player with a mouse does
// (main.js `$('map').onclick`: the thumbnail aims straight from a click). The
// pixel is mapPosition (course-map.js) turned round, from the transform the
// map was last drawn with; the click is the map's own handler, so it lands
// wherever the map is on screen.
const aimOnMap = (page, at) => page.evaluate(at => {
 const c = document.getElementById('map'), m = c?.mapTransform, r = c?.getBoundingClientRect();
 if (!m || !r?.width) return {error: 'no map on screen to aim with'};
 if (m.full) return {error: 'the big map is open, which does not aim'};
 const px = m.w / 2 + (m.cx - at.x) * m.scale, py = m.h / 2 + (m.cz - at.z) * m.scale;
 c.dispatchEvent(new MouseEvent('click', {bubbles: true, clientX: r.left + px * r.width / c.width, clientY: r.top + py * r.height / c.height}));
 return {ok: true};
}, at);

// The aim pad, as a thumb uses it: the flag (aim at the pin, at its
// distance), then `side` taps left or right (half a degree each) and `reach`
// taps further or shorter (a foot each inside 20 yards). A tap is the
// button's own click handler (main.js `holdToRepeat`: a click with no
// pointer is one step).
const aimPad = (page, side, reach) => page.evaluate(([side, reach]) => {
 const b = id => document.getElementById(id);
 if (!b('padPin')) return {error: 'no aim pad on this page'};
 b('padPin').click();
 for (let i = 0; i < Math.abs(side); i++) b(side > 0 ? 'padRight' : 'padLeft').click();
 for (let i = 0; i < Math.abs(reach); i++) b(reach > 0 ? 'padFar' : 'padNear').click();
 return {ok: true, target: +document.getElementById('swingMeter')?.dataset.target || null};
}, [side, reach]);

// THE STROKE on the swing pad: a pull of `share` and a straight push up
// through the line. A short copy of tools/smoke.mjs `strokeOnPad` (that file
// runs its journeys on import): the Swing button, the pad's own start point
// and full pull, steady moves so the game's sample times make the tempo.
async function stroke(page, share, {chip = false} = {}) {
 const shown = () => page.evaluate(() => document.getElementById('swingPad')?.hidden === false);
 if (!await shown()) await page.click('#shotButton', {timeout: 5000});
 for (let i = 0; i < 30 && !await shown(); i++) await page.waitForTimeout(100);
 if (!await shown()) throw Error('the Swing button did not open the swing pad');
 const target = await page.evaluate(() => +document.getElementById('swingMeter')?.dataset.target || null);
 const pullShare = share ?? target ?? .6;
 const g = await page.evaluate(() => { const a = document.getElementById('swingArea'), r = a.getBoundingClientRect(); return {x: r.left + +a.dataset.x0, y: r.top + +a.dataset.y0, full: +a.dataset.full}; });
 const pull = Math.max(12, pullShare * g.full), over = Math.max(8, .12 * g.full), x = g.x, y = g.y + 6;
 await page.mouse.move(x, y); await page.mouse.down();
 for (let i = 1; i <= 10; i++) { await page.mouse.move(x, y + (g.y + pull - y) * i / 10); await page.waitForTimeout(25); }
 await page.waitForTimeout(200);
 // THE PUSH NEVER READS AS A REST (15 December 2026). The game reads a rest
 // at the top as three samples within 3 px over 80 ms (swing-stroke.js
 // `readStroke`, STROKE.stillPx and pause): a push in steps of 1.5 px or less
 // (a pull under about 0.08, a 7 m chip) on a busy page took that long over
 // two steps, the push was read from just under the strike line, its share
 // came out under STROKE.minShare and the game drew no stroke ("the stroke
 // did not start a shot" on the sixth chip, pull 0.077; LIKELY, read from the
 // code, not seen). So a push whose steps would be under 1.75 px goes in
 // steps of 3.5 px or more, over the same time. Longer pushes (the putts, the
 // full shots) are as before. A CHIP (`chip`) takes the wide steps whenever
 // the old ones would be 3 px or less: between 1.75 and 3 px the hold at the
 // top was read as a rest on one count of steps and not the other, so the
 // game read the pull asked or one step less (tries 4 and 5 on 15 December,
 // 0.097 and 0.086, went the same 1.56 m long), and a search on the pull
 // could not converge.
 const from = g.y + pull, to = g.y - over, steps0 = Math.max(10, Math.round(10 * (pull + over) / Math.max(1, pull))), step0 = (pull + over) / steps0;
 const steps = step0 < 1.75 || (chip && step0 <= 3) ? Math.max(4, Math.floor((pull + over) / 3.5)) : steps0, wait = Math.round(22 * steps0 / steps);
 for (let i = 1; i <= steps; i++) { await page.mouse.move(x, from - (from - to) * i / steps); await page.waitForTimeout(wait); }
 await page.mouse.up();
 return {share: +pullShare.toFixed(3), target};
}

// The stepped clock starts the frame a shot is seen in flight (`in-flight`
// on #world, set by the game's frame loop: so "0 s" is the strike plus at
// most one frame). Installed before the stroke.
const watchStrike = page => page.evaluate(() => {
 window.__strike = null;
 const w = document.getElementById('world');
 const mo = new MutationObserver(() => { if (w.classList.contains('in-flight') && window.__strike == null) { window.__vclock.start(); window.__strike = window.__vclock.now; mo.disconnect(); } });
 mo.observe(w, {attributes: true, attributeFilter: ['class']});
});
async function waitStrike(page) {
 for (let i = 0; i < 80; i++) { if (await page.evaluate(() => window.__strike != null)) return true; await page.waitForTimeout(100); }
 return false;
}
// The interface hidden (capture.mjs HIDE_HUD) or shown again: tagged, so the
// real shots can bring back the map and the swing pad they are played with.
// `pad` hides only the swing pad (it lingers a second after the stroke and
// sits outside #world), for pictures with the interface on.
const hud = (page, on, pad = false) => page.evaluate(([on, css]) => {
 for (const s of document.querySelectorAll('style[data-moments-hud]')) s.remove();
 if (!on) { const s = document.createElement('style'); s.dataset.momentsHud = '1'; s.textContent = css; document.head.append(s); }
}, [on && !pad, pad ? '#swingPad{display:none!important}' : HIDE_HUD + '#swingPad{display:none!important}']);
const advance = (page, seconds) => page.evaluate(n => { for (let i = 0; i < n; i++) window.__vclock.advance(1000 / 60); }, Math.round(seconds * FPS));
const shoot = page => page.screenshot({type: 'jpeg', quality: 88});
// A step that must not wait for ever: an error naming it after `s` seconds.
const within = (p, what, s = 30) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error(`${what}: no answer in ${s} s (the page is stuck)`)), s * 1000))]);
// What the page shows a player besides the 3D view, and where the ball is, a
// frame at a time (the cup's timeline): `inFlight` and the hole over, the
// camera's mode, the hole-out banner, an open sheet (the card), the next-hole
// bar, and the ball's contact shadow (`liftCm` goes negative as the ball
// drops below the green).
// An init script (`window.__cupSnap`), so a loop inside one evaluate can read
// it every frame.
function cupSnap() {
 window.__cupSnap = () => {
  const s = window.lab.state(), ho = document.getElementById('holeOut'), dr = document.getElementById('drawer'), nb = document.getElementById('nextHoleBar');
  return {flying: s.inFlight, done: !!s.holeComplete, hole: s.turn?.hole ?? null, mode: window.lab.view(),
   banner: ho && !ho.hidden ? (ho.classList.contains('leaving') ? '(leaving) ' : '') + ho.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) : null,
   sheet: dr && !dr.hidden ? (document.getElementById('drawerTitle')?.textContent || 'a sheet').trim().slice(0, 40) : null,
   next: nb ? !nb.hidden : null, lift: s.ballShadow?.liftCm ?? null, shadow: s.ballShadow?.visible ?? null, ballY: s.tracer?.ballY ?? null,
   // The flagstick's shake (renderer `stickShaking`), on a capture build only
   // (`window.__view`, tools/capture/build-hooked.mjs); null on dist/.
   shake: (k => k ? {age: +k.age.toFixed(3), amp: k.plan?.amp ?? null, hz: k.plan?.hz ?? null, life: k.plan?.life ?? null, round: k.plan?.round ?? null} : null)(window.__view?.stickShaking),
   // THE STICK ON SCREEN (part 2c's sway table), a capture build only: the
   // shaking stick's foot, its drawn top and where the top would be upright,
   // in screen pixels; `cam` the camera's place, so a camera still moving can
   // be told from the stick swaying. The stick is the last one seen shaking.
   stickPx: (() => {
    const v = window.__view, k = v?.stickShaking; if (k) window.__snapStick = k.stick;
    const a = window.__snapStick, pole = a?.userData?.pole, cam = v?.camera, el = v?.renderer?.domElement;
    if (!pole || !cam || !el) return null;
    const V = pole.position.constructor, b = a.userData.base;
    pole.updateWorldMatrix(true, false); pole.geometry.computeBoundingBox();
    const bb = pole.geometry.boundingBox, h = bb.max.y - bb.min.y, w = el.clientWidth, ht = el.clientHeight;
    const px = p => { const q = p.clone().project(cam); return {x: +((q.x + 1) / 2 * w).toFixed(2), y: +((1 - q.y) / 2 * ht).toFixed(2)}; };
    const tw = new V(0, bb.max.y, 0).applyMatrix4(pole.matrixWorld), len = Math.hypot(tw.x - b.x, tw.y - b.y, tw.z - b.z) || h;
    const top = px(tw), foot = px(new V(b.x, b.y, b.z)), upright = px(new V(b.x, b.y + len, b.z));
    return {foot, top, upright, cam: {x: +cam.position.x.toFixed(3), y: +cam.position.y.toFixed(3), z: +cam.position.z.toFixed(3)}};
   })(),
   // THE PUTT CAMERA (part 2d's table), a capture build only: the ball's
   // distance to the cup, the camera's to the ball (3D, and the target the
   // camera is easing toward, `aimBall`), the camera's height over the ground
   // under it, and its place.
   putt: (() => {
    const v = window.__view, b = v?.ball?.position, c = v?.camera?.position, tp = v?.targetPos, h = v?.course;
    if (!b || !c || !tp || !h?.pin || !v.world?.height) return null;
    const cup = h.toWorld({x: h.pin.x, z: h.pin.z, y: 0}), r3 = n => +n.toFixed(3);
    return {toCup: r3(Math.hypot(b.x - cup.x, b.z - cup.z)), camBall: r3(Math.hypot(c.x - b.x, c.y - b.y, c.z - b.z)), aimBall: r3(Math.hypot(tp.x - b.x, tp.y - b.y, tp.z - b.z)),
     camUp: r3(c.y - v.world.height(c.x, c.z)), cam: {x: r3(c.x), y: r3(c.y), z: r3(c.z)}};
   })(),
   // How many moments are playing (lab.moments, part 1 on; the shake is
   // not one of them).
   alive: window.lab.moments?.()?.alive ?? null};
 };
}
const snap = page => page.evaluate(() => window.__cupSnap());

// --------------------------------------------------------------- the run
const spots = findSpots();
const HOLE = spots.hole, base = `${BIOME}-${SEED}-h${HOLE + 1}`;
console.log(`${BIOME} · seed ${SEED} · hole ${HOLE + 1} (par ${spots.par}, ${Math.round(spots.length)} m)`);
console.log(`  bunker: greenside ${spots.sand.kind}, at across ${spots.sand.x} along ${spots.sand.z} (hole's frame), ${spots.sand.toPin.toFixed(0)} m from the pin`);
console.log(`  pond: ${spots.water.place ?? ''} at across ${spots.water.x} along ${spots.water.z}, ${spots.water.fromTee.toFixed(0)} m from the tee${spots.fountain ? `; its fountain at across ${b2(spots.fountain.x)} along ${b2(spots.fountain.z)}` : ', no fountain'}`);
console.log(`  build: ${path.relative(ROOT, BUILD_FILE)} as "${NAME}" · ${TIER} · ${W}x${H} · out ${path.relative(ROOT, OUT)} · parts ${ONLY.join(',')}`);
// The far views, worked out before any browser opens (a spot with none stops here).
const FAR = {};
if (ONLY.includes('hook') || ONLY.includes('far')) {
 FAR.sand = farOrThrow(spots, spots.sand, 'bunker');
 const s = farSplash(spots);
 FAR.water = s.far; spots.waterFar = s.at;
 console.log(`  far view of the bunker: ${FAR.sand.metres} m back on the line of play, at across ${FAR.sand.from.x} along ${FAR.sand.from.z}`);
 console.log(`  far splash at across ${s.at.x} along ${s.at.z}: ${FAR.water.metres} m back, at across ${FAR.water.from.x} along ${FAR.water.from.z}; ${s.fountainOff == null ? 'no fountain in this pond' : `the fountain ${s.fountainOff.toFixed(0)} degrees off the line of sight`}`);
}
const TURF = (ONLY.includes('turf') || ONLY.includes('turf-real') || ONLY.includes('marks')) ? findTurf(spots) : null;
if (TURF) {
 for (const [k, v] of Object.entries(TURF.spots)) console.log(`  part 2 spot ${k}: across ${v.x} along ${v.z}${v.far ? `, far view ${v.far.metres} m back` : ''}${v.toPin ? `, ${v.toPin} m from the pin` : ''}${v.metres ? `, ${v.metres} m` : ''}`);
 if (TURF.missing.length) console.log(`  part 2 spots NOT found on this hole: ${TURF.missing.join('; ')}`);
 for (const need of ['fairway', 'rough', 'green']) if (ONLY.includes('turf') && !TURF.spots[need]) throw Error(`no ${need} spot with ${need} 2.5 m round and a clear far view on hole ${HOLE + 1}`);
}
const CUP = ONLY.includes('cup') ? findCup(spots) : null;
if (CUP) for (const [k, v] of Object.entries(CUP)) console.log(`  cup spot ${k}: across ${v.x} along ${v.z}, ${v.metres} m from the pin${v.rise != null ? `, the pin ${(v.rise * 100).toFixed(1)} cm higher` : ''}${v.lie ? `, ${v.lie} (the green's edge ${v.greenEdge} m out)` : ''}`);

const written = [];   // {file, what, note, ...}
const strips = [];    // {name, dir, cols}
const saveFrames = (name, frames, cols) => {
 const dir = path.join(OUT, 'frames', name);
 fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
 // Numbered in time order: contact-sheet.mjs lays them out by name, and
 // "land-0.30s" sorts after "land+2.00s".
 frames.forEach((f, i) => fs.writeFileSync(path.join(dir, `${name}-${String(i + 1).padStart(2, '0')}-${f.label}.jpg`), f.buf));
 strips.push({name, dir, cols: cols ?? frames.length});
 return dir;
};
const skipped = [];
const skip = line => { skipped.push(line); console.log(`  SKIPPED: ${line}`); };

const gate = gpuGate({goal: flag('goal', 'fairway-1-0-piece5'), whileGaming: 'alone', lookSeconds: 5});
const started = new Date().toISOString();
const browser = await launch();
let result = 'ok', hasMoment = false;
// A page with the course on, hole HOLE, the arrival over, the afternoon hour
// frozen; checked to be the generator's course. `check` reads the spots too.
async function openPage(check) {
 const page = await (await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 1})).newPage();
 page.errors = [];
 page.on('pageerror', e => page.errors.push(String(e.message).split('\n')[0]));
 page.on('console', m => m.type() === 'error' && page.errors.push(m.text().slice(0, 160)));
 // A dialog would hold every later call: said, and dismissed.
 page.on('dialog', d => { console.log(`  a dialog: "${d.message().slice(0, 100)}" (dismissed)`); d.dismiss().catch(() => {}); });
 await page.addInitScript(virtualClock);
 await page.addInitScript(virtualTimers);
 await page.addInitScript(cupSnap);
 await page.addInitScript(q => {
  localStorage.setItem('fairway-graphics-v1', JSON.stringify({quality: q, autoResolution: false, frameCap: 0, textSize: 100}));
  localStorage.setItem('fairway-coach-v1', '1');
  localStorage.removeItem('fairway-round-v1');
  // No hole introduction (piece 5, part 3): the 4 s wait below is for the
  // old arrival; the sweep would be in the first pictures and its skip
  // would take the first click. Merged into the camera settings.
  try { const c = JSON.parse(localStorage.getItem('fairway-camera-v1') || '{}') || {}; if (c.holeIntro !== false) localStorage.setItem('fairway-camera-v1', JSON.stringify({...c, holeIntro: false})); } catch {}
  if (!localStorage.getItem('fairway-profiles-v1')) localStorage.setItem('fairway-profiles-v1', JSON.stringify({version: 3, main: 'pfair', profiles: [{id: 'pfair', name: 'Alex', created: Date.now(), xp: 9400, counters: {}, bests: {}, rounds: []}]}));
 }, TIER);
 await page.goto(pathToFileURL(BUILD_FILE).href);
 await page.waitForFunction(() => window.lab && window.lab.course && !document.getElementById('mainMenu').hidden && !document.getElementById('splash'), null, {timeout: 120000});
 await page.evaluate(o => window.lab.course(o), {biome: BIOME, holes: HOLES, seed: SEED, season: 'summer'});
 await page.waitForFunction(() => document.getElementById('generating')?.hidden !== false, null, {timeout: 120000});
 if (HOLE) await page.evaluate(n => window.lab.hole(n), HOLE);
 await page.waitForTimeout(4000);   // the arrival's camera flight
 // THE SAME COURSE, checked: the pin where the generator put it, and the
 // ground at the spots as the game itself reads it.
 const st = await page.evaluate(() => { const s = window.lab.state(); return {pin: s.pinAt, ball: s.ballAt, hole: s.turn?.hole}; });
 if (st.hole !== HOLE || Math.hypot(st.pin.x - spots.pin.x, st.pin.z - spots.pin.z) > 1) throw Error(`this build's course is not the generator's: hole ${st.hole + 1}, pin ${JSON.stringify(st.pin)}, expected hole ${HOLE + 1} at ${JSON.stringify(spots.pin)} (generation changed since the build?)`);
 if (check) {
  for (const [what, at, want] of [['bunker', spots.sand, 'sand'], ['pond', spots.water, 'water'], ...(spots.waterFar ? [['far splash', spots.waterFar, 'water']] : [])]) {
   const r = await simDrop(page, at, false);
   if (r.error || r.surface !== want) throw Error(`the ${what} spot reads "${r.error ?? r.summary}" in the game, not ${want}`);
   console.log(`  checked in the game: ${what} spot is ${r.surface} ("${r.summary}")`);
  }
  if (TURF) for (const [k, v] of Object.entries(TURF.spots)) {
   if (!v.kind) continue;
   const r = await simDrop(page, v, false);
   if (r.error || r.surface !== v.kind) {
    if (['fairway', 'rough', 'green'].includes(k)) throw Error(`the ${k} spot reads "${r.error ?? r.summary}" in the game, not ${v.kind}`);
    skip(`the ${k} spot reads "${r.error ?? r.summary}" in the game, not ${v.kind}: not used`); delete TURF.spots[k];
   } else console.log(`  checked in the game: ${k} spot is ${r.surface}`);
  }
 }
 const clock = await hourTo(page, hourFor(BIOME, 'afternoon'), 'afternoon');
 return {page, clock};
}

const runInfo = {build: path.relative(ROOT, BUILD_FILE), name: NAME, biome: BIOME, seed: SEED, hole: HOLE + 1, tier: TIER, parts: ONLY, spots: {sand: spots.sand, water: spots.water, waterFar: spots.waterFar ?? null, fountain: spots.fountain}, far: FAR, turf: TURF, cup: CUP, moments: [], cupRuns: []};
// The run's JSON, written again after each cup shot and at the end, so a run
// that stops keeps what it had (strips are joined at the end, every time).
const missed = [];
let failure = null;
const jsonFile = path.join(OUT, `moments-${NAME}-${ONLY.join('+')}.json`);
const writeJson = () => { fs.mkdirSync(OUT, {recursive: true}); fs.writeFileSync(jsonFile, JSON.stringify({...runInfo, hasMoment, skipped, missed, stoppedBy: failure ? String(failure.message).split('\n')[0] : null, written: written.map(({file, what, note}) => ({file, what, note}))}, null, 1)); };
// A chip try's frames every 0.1 s, kept without a strip (a build with no
// contacts, where a stick hit can only be looked for).
const saveTry = (name, frames) => {
 const dir = path.join(OUT, 'frames', name);
 fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
 frames.forEach((f, i) => { if (i % 2 === 1) fs.writeFileSync(path.join(dir, `t${f.t.toFixed(2).padStart(5, '0')}s.jpg`), f.buf); });
};
// WHY A STROKE STARTED NO SHOT, as the page shows it: whether the game could
// swing, the camera's mode, the strokes, the swing in progress and the last
// stroke the game read, which bars and sheets are open, and what lies under
// the pad's press point (a toast or a sheet over it takes the press).
const whyNoShot = page => page.evaluate(() => {
 const s = window.lab.state(), a = document.getElementById('swingArea'), r = a?.getBoundingClientRect();
 const px = r?.width ? r.left + +a.dataset.x0 : null, py = r?.width ? r.top + +a.dataset.y0 + 6 : null;
 const under = px != null ? document.elementFromPoint(px, py) : null;
 const open = id => { const e = document.getElementById(id); return e ? !e.hidden : null; };
 const ls = s.lastStroke;
 return {canSwing: s.canSwing, inFlight: s.inFlight, holeComplete: s.holeComplete, mode: window.lab.view(), strokes: s.turn?.strokes ?? null, swing: s.swing,
  lastStroke: ls ? {share: ls.share, tempo: ls.tempo, line: ls.line, ms: ls.ms, idealMs: ls.idealMs, samples: typeof ls.samples === 'number' ? ls.samples : ls.samples?.length ?? null} : null,
  pad: open('swingPad'), dropBar: open('dropBar'), reliefBar: open('reliefBar'), versionNotice: open('versionNotice'), drawer: open('drawer'),
  underPress: under ? `${under.tagName}${under.id ? '#' + under.id : ''}${typeof under.className === 'string' && under.className ? '.' + under.className.trim().split(/\s+/).join('.') : ''}`.slice(0, 80) : null};
});
try {
 const {page, clock} = await openPage(true);
 hasMoment = await page.evaluate(() => typeof window.lab.moment === 'function' && typeof window.lab.moments === 'function');
 console.log(hasMoment ? '  this build has lab.moment' : '  this build has no lab.moment: part 1\'s hook strips are the same views and times with NOTHING fired (the "before"); later kinds are skipped');
 const AFTERNOON = hourFor(BIOME, 'afternoon');
 const toPin = at => Math.atan2(spots.pin.x - at.x, spots.pin.z - at.z) * 180 / Math.PI;
 const SPEED = {'turf-land': 20, divot: 40, 'pitch-mark': 20, 'cup-drop': 1.5};

 // A strip by the hook: the camera placed, a moment to settle, the clock
 // stepped from the firing, a frame at each time. On a build with the hook,
 // the clock is then run on past the moment's life and it must have ended:
 // the effect follows the stepped clock, so the times are true. A kind the
 // build lacks (not part 1's) is one line and no strip; returns the summary.
 const hookStrip = async ({kind, view, at, from, up, lift, note, times = TIMES, opts = {}}) => {
  if (!hasMoment && !PART1.has(kind)) { skip(`${kind}${note?.spot ? ' on ' + note.spot : ''}, ${view}: this build has no lab.moment`); return null; }
  // Over the pond the ground is its bed: heights there are lifted by its depth.
  const wet = p => spots.surface(p.x, p.z) === 'water' ? spots.water.depth : 0;
  await lookAt(page, HOLE, from, at, up + wet(from), lift + wet(at));
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__vclock.start());
  const fireWith = {x: at.x, z: at.z, ...(kind === 'sand-blast' || kind === 'divot' ? {aim: toPin(at)} : {}), ...(SPEED[kind] != null ? {speed: SPEED[kind]} : {}), ...opts};
  const fired = hasMoment ? await page.evaluate(([k, o]) => window.lab.moment(k, o), [kind, fireWith]) : null;
  if (hasMoment && !fired) {
   await page.evaluate(() => window.__vclock.stop());
   if (PART1.has(kind)) throw Error(`lab.moment('${kind}') at ${JSON.stringify(at)} fired nothing`);
   skip(`${kind}${note?.spot ? ' on ' + note.spot : ''}, ${view}: lab.moment('${kind}') answers null on this build (not built yet)`); return null;
  }
  const frames = []; let t = 0;
  for (const want of times) { await advance(page, want - t); t = Math.round(want * FPS) / FPS; frames.push({label: `t${want.toFixed(2)}s`, buf: await shoot(page)}); }
  let ended = null;
  if (fired) { const left = (fired.life ?? 2.5) + .3 - t; if (left > 0) await advance(page, left); ended = await page.evaluate(() => window.lab.moments().alive); }
  await page.evaluate(() => window.__vclock.stop());
  const name = `${base}-${view}-${kind}${note?.spot ? '-' + note.spot : ''}-${NAME}`;
  saveFrames(name, frames);
  const entry = {file: `${name}-strip.jpg`, kind, view, at, from, what: `${kind}${note?.spot ? ' on ' + note.spot : ''}, ${view}${note?.when ? ', ' + note.when : ''}`, fired, note: fired ? `fired ${JSON.stringify(fired)}; alive after its life: ${ended}${ended ? ' (NOT ENDED: the moment may not follow the stepped clock, or it is meant to stay)' : ''}` : 'nothing fired (no lab.moment)'};
  written.push(entry); runInfo.moments.push(entry);
  return fired;
 };
 const close = (kind, at, when, extra = {}) => hookStrip({kind, view: 'close', at, from: backFrom(at, spots.tee, 8), up: 2.5, lift: .4, note: {when, ...extra.note}, ...extra});
 const far = (kind, at, f, when, extra = {}) => hookStrip({kind, view: `far${f.metres}m`, at, from: f.from, up: f.up, lift: f.lift, note: {when, ...extra.note}, ...extra});

 await hud(page, false);
 if (ONLY.includes('hook')) {
  for (const [kind, at] of [['sand-blast', spots.sand], ['sand-land', spots.sand], ['splash', spots.water]]) await close(kind, at, `afternoon ${clock}`);
 }
 if (ONLY.includes('hook') || ONLY.includes('far')) {
  await far('sand-blast', spots.sand, FAR.sand, `afternoon ${clock}`);
  if (ONLY.includes('hook')) await far('sand-land', spots.sand, FAR.sand, `afternoon ${clock}`);
  await far('splash', spots.waterFar, FAR.water, `afternoon ${clock}`);
 }
 if (ONLY.includes('conditions')) {
  const night = await hourTo(page, 22, 'night');
  const lit = await page.evaluate(() => window.lab.floodlights ? window.lab.floodlights(true) : null);
  if (lit !== true) throw Error(`the floodlights would not come on (lab.floodlights answered ${lit})`);
  await page.waitForTimeout(1500);
  for (const [kind, at] of [['splash', spots.water], ['sand-blast', spots.sand]]) await hookStrip({kind, view: 'close-night', at, from: backFrom(at, spots.tee, 8), up: 2.5, lift: .4, note: {when: `floodlit night ${night}`}});
  await page.evaluate(() => window.lab.floodlights(false));
  const dawn = await hourTo(page, hourFor(BIOME, 'dawn'), 'dawn');
  await page.waitForTimeout(1500);
  for (const [kind, at] of [['splash', spots.water], ['sand-blast', spots.sand]]) await hookStrip({kind, view: 'close-dawn-mist', at, from: backFrom(at, spots.tee, 8), up: 2.5, lift: .4, note: {when: `dawn mist ${dawn}`}});
  await hourTo(page, AFTERNOON, 'afternoon');
 }
 // PART 2 BY THE HOOK: the landing puff on each ground, the divot.
 if (ONLY.includes('turf')) {
  for (const k of ['fairway', 'rough', 'green', 'pinestraw', 'hardpan']) {
   const s = TURF.spots[k]; if (!s) continue;
   await close('turf-land', s, `afternoon ${clock}`, {note: {spot: k}});
   await far('turf-land', s, s.far, `afternoon ${clock}`, {note: {spot: k}});
  }
  const s = TURF.spots.fairway;
  await close('divot', s, `afternoon ${clock}`, {note: {spot: 'fairway'}, times: DIVOT_TIMES});
  await far('divot', s, s.far, `afternoon ${clock}`, {note: {spot: 'fairway'}, times: DIVOT_TIMES});
 }
 // The pitch mark and its life (part 2b), and the cup's own moment.
 if (ONLY.includes('marks')) {
  const g = TURF.spots.green;
  const hasMarks = await page.evaluate(() => typeof window.lab.marks === 'function');
  const marks = () => hasMarks ? page.evaluate(() => window.lab.marks()) : null;
  const before = await marks();
  const m = g ? await close('pitch-mark', g, `afternoon ${clock}`, {note: {spot: 'green'}, times: [...TIMES, 5]}) : (skip('pitch-mark: no green spot'), null);
  if (!hasMarks) skip('lab.marks: this build has none (no counts)');
  if (m) {
   const made = await marks();
   // A ball on the mark and one beside it (Sim drop, then a close look).
   const frames = [];
   console.log(`  pitch mark made; lab.marks() ${JSON.stringify(made)}; a ball on it and beside it`);
   for (const [label, dx] of [['on', 0], ['beside', .12]]) {
    const d = await simDrop(page, {x: g.x + dx, z: g.z}, true);
    console.log(`  ball ${label} the mark: ${d.error ?? d.summary}`);
    if (d.error || !d.placed) { skip(`ball ${label} the mark: ${d.error ?? d.summary}`); continue; }
    await within(lookAt(page, HOLE, backFrom(g, spots.tee, 2), {x: g.x, z: g.z}, .9, .02), `the camera on the ball ${label} the mark`);
    await page.waitForTimeout(1200);
    frames.push({label: `ball-${label}-mark`, buf: await within(shoot(page), `the picture of the ball ${label} the mark`)});
   }
   if (frames.length) { const name = `${base}-near-ball-and-pitch-mark-${NAME}`; saveFrames(name, frames); written.push({file: `${name}-strip.jpg`, what: 'a ball lying on, then beside, the pitch mark (Sim drop), 2 m off', note: `lab.marks() before ${JSON.stringify(before)}, after making it ${JSON.stringify(made)}`}); }
   // The group to the next tee (lab.hole, the lab's way there), then the
   // mark's place looked at again from where the close strip stood.
   if (spots.length && WORLD.holes[HOLE + 1]) {
    await page.evaluate(n => window.lab.hole(n), HOLE + 1);
    await page.waitForTimeout(4000);
    await lookAt(page, HOLE, backFrom(g, spots.tee, 8), g, 2.5, .4);
    await page.waitForTimeout(1500);
    const name = `${base}-close-pitch-mark-after-next-tee-${NAME}`;
    saveFrames(name, [{label: 'next-tee', buf: await shoot(page)}]);
    written.push({file: `${name}-strip.jpg`, what: `the pitch mark's place after the group went to hole ${HOLE + 2}'s tee (lab.hole)`, note: `lab.marks() there: ${JSON.stringify(await marks())}`});
    await page.evaluate(n => window.lab.hole(n), HOLE);
    await page.waitForTimeout(4000);
    await hourTo(page, AFTERNOON, 'afternoon');
   }
  }
  // The cup's own moment, from 3 m off and 1.2 m up.
  // The stick shakes (part 2a): a frame every 0.05 s for its first second,
  // aimed at the stick's middle so its top and cloth are in, the ball taken
  // as coming from the side (lab.moment `from`) so it tips first across the
  // picture rather than straight away from the camera.
  {
   const dx = spots.tee.x - spots.pin.x, dz = spots.tee.z - spots.pin.z, l = Math.hypot(dx, dz) || 1;
   const side = {x: spots.pin.x + dz / l * 5, z: spots.pin.z - dx / l * 5};
   const steps = Array.from({length: 20}, (_, i) => +((i + 1) * .05).toFixed(2));
   await hookStrip({kind: 'cup-drop', view: 'near', at: spots.pin, from: backFrom(spots.pin, spots.tee, 3), up: 1.2, lift: 1, times: steps, opts: {from: side}, note: {spot: 'pin', when: `afternoon ${clock}`}});
  }
 }

 // ------------------------------------------------------ the real shots
 // Each from the game's own camera (the player view), the HUD hidden once
 // the ball is struck. `setUp` puts the ball and the club and the aim;
 // `frames` decides which stepped frames make the strip.
 const real = async (label, setUp, pick) => {
  await takeRelief(page);
  await hud(page, true);
  await page.evaluate(() => window.lab.view('player'));
  const lie = await setUp();
  await page.waitForTimeout(1200);
  await watchStrike(page);
  const how = await stroke(page, lie.share);
  if (!await waitStrike(page)) throw Error(`${label}: the stroke did not start a shot (the game refused it)`);
  await hud(page, false);
  const out = await pick(lie);
  await page.evaluate(() => window.__vclock.stop());
  // Let the game finish the shot in real time (relief, the next turn).
  for (let i = 0; i < 100 && await page.evaluate(() => window.lab.state().inFlight); i++) await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({relief: document.getElementById('reliefBar')?.hidden === false ? document.getElementById('reliefTitle')?.textContent : null, ball: window.lab.state().ballAt}));
  return {...out, lie, how, after};
 };
 // A strip of the frames nearest each wanted time (seconds from the strike).
 const nearest = (frames, times) => times.map(w => frames.reduce((b, f) => Math.abs(f.t - w) < Math.abs(b.t - w) ? f : b));
 const STRIKE_TIMES = [0, ...TIMES];
 const LAND_TIMES = [-.3, -.1, ...TIMES];
 const strikeFrames = async () => {
  const frames = []; let t = 0;
  for (const want of STRIKE_TIMES) { if (want > t) await advance(page, want - t); t = Math.round(want * FPS) / FPS; frames.push({t: want, label: `t${want.toFixed(2)}s`, buf: await shoot(page)}); }
  return {frames};
 };
 // Around the landing: every 0.05 s from the strike, the ball's height read
 // each step; the landing is the step the fall stops short (the ball met the
 // ground or the water), else the end of the flight.
 const landingFrames = async () => {
  const frames = [], ys = []; let t = 0, ended = null, land = null;
  for (let i = 0; t < 15; i++) {
   await advance(page, .05); t = Math.round((i + 1) * .05 * FPS) / FPS;
   const s = await page.evaluate(() => { const s = window.lab.state(); return {y: s.tracer?.ballY ?? null, flying: s.inFlight}; });
   frames.push({t, buf: await shoot(page)}); ys.push(s.y);
   if (ended == null && !s.flying) ended = t;
   const n = ys.length;
   if (land == null && n > 3 && ys[n - 1] != null && ys[n - 2] != null && ys[n - 3] != null) {
    const before = ys[n - 3] - ys[n - 2], now = ys[n - 2] - ys[n - 1], apexed = Math.max(...ys.filter(v => v != null)) > ys[n - 1] + 1;
    if (apexed && before > .05 && now < before * .3) land = frames[n - 2].t;
   }
   if ((land ?? ended) != null && t > (land ?? ended) + 2.1) break;
  }
  const at = land ?? ended ?? t;
  return {frames: nearest(frames, LAND_TIMES.map(d => at + d)).map((f, i) => ({...f, label: `land${LAND_TIMES[i] >= 0 ? '+' : ''}${LAND_TIMES[i].toFixed(2)}s`})), landAt: at, by: land != null ? 'the fall stopping' : 'the end of the flight'};
 };
 const restOn = r => spots.surface(r.after.ball.x, r.after.ball.z);

 const bunkerSetUp = async () => {
  const d = await simDrop(page, spots.sand, true);
  if (d.error || d.surface !== 'sand' || !d.placed) throw Error(`the drop into the bunker: ${d.error ?? `"${d.summary}"`}`);
  if (!await club(page, 'sand')) throw Error('no sand wedge in the bag');
  await page.waitForTimeout(300);
  // The turn's own aim (the pin, this close), struck to the meter's blue stop.
  return {lie: d.summary, club: 'sand', share: null};
 };
 // A tee shot short of the pond is struck again harder: the next pull is the
 // last one scaled by how far short it finished (a pull to the meter's blue
 // stop came up 25-30% short on this hole, seen 15 December 2026).
 let pondShare = null;
 const pondSetUp = async () => {
  const d = await simDrop(page, spots.tee, true);
  if (d.error || !d.placed) throw Error(`the drop back on the tee: ${d.error ?? `"${d.summary}"`}`);
  // The shortest club in the bag that carries past the pond's middle.
  const dist = Math.hypot(spots.water.x - spots.tee.x, spots.water.z - spots.tee.z);
  const bag = await page.evaluate(() => [...document.getElementById('club').options].map(o => o.value));
  const pickClub = bag.filter(k => CLUBS[k] && k !== 'putter').sort((a, b) => CLUBS[a].carry - CLUBS[b].carry).find(k => CLUBS[k].carry * YARD >= dist * 1.15) ?? 'driver';
  await club(page, pickClub);
  await page.waitForTimeout(300);
  const a = await aimOnMap(page, spots.water);
  if (a.error) throw Error(`aiming at the pond: ${a.error}`);
  await page.waitForTimeout(300);
  return {lie: d.summary, club: pickClub, metres: +dist.toFixed(1), share: pondShare};
 };
 // Part 2's lies: a drop, the club, and the aim (the pin by the aim pad's
 // flag, or a point by the map); `share` is scaled after a miss.
 const lieSetUp = (at, clubKey, aimAt, shareRef) => async () => {
  const d = await simDrop(page, at, true);
  if (d.error || !d.placed) throw Error(`the drop at ${JSON.stringify(at)}: ${d.error ?? `"${d.summary}"`}`);
  if (!await club(page, clubKey)) throw Error(`no ${clubKey} in the bag`);
  await page.waitForTimeout(300);
  if (aimAt === 'pin') { const a = await aimPad(page, 0, 0); if (a.error) throw Error(a.error); }
  else if (aimAt) { const a = await aimOnMap(page, aimAt); if (a.error) throw Error(`aiming: ${a.error}`); }
  await page.waitForTimeout(300);
  const to = aimAt === 'pin' ? spots.pin : aimAt;
  return {lie: d.summary, at, club: clubKey, metres: to ? +Math.hypot(to.x - at.x, to.z - at.z).toFixed(1) : null, share: shareRef.share};
 };
 // Up to three tries until `ok(result)`; a miss scales the pull by how far
 // the ball went against how far it was meant to.
 const tries = async (label, setUp, pick, ok, ref) => {
  let r = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
   r = await real(label, setUp, pick);
   if (ok(r)) return {...r, ok: true, attempt};
   const went = Math.hypot(r.after.ball.x - r.lie.at.x, r.after.ball.z - r.lie.at.z);
   if (ref && went > 1 && r.lie.metres) ref.share = Math.min(1, r.how.share * Math.min(1.4, Math.max(.7, r.lie.metres / went)));
   console.log(`  ${label} ${attempt}: not as wanted (ball at ${JSON.stringify(r.after.ball)} on ${restOn(r)}${r.after.relief ? `, ${r.after.relief}` : ''})${attempt < 3 ? '; again' : ''}`);
  }
  return {...r, ok: false};
 };

 if (ONLY.includes('real')) {
  // From the bunker: frames from the strike.
  const b = await real('bunker shot', bunkerSetUp, strikeFrames);
  const bName = `${base}-shot-camera-bunker-shot-${NAME}`;
  saveFrames(bName, b.frames);
  written.push({file: `${bName}-strip.jpg`, what: 'real shot from the bunker (sand wedge, swing pad), from the strike', note: `lie "${b.lie.lie}", pull ${b.how.share}; ball ended at ${JSON.stringify(b.after.ball)}${b.after.relief ? `, relief: ${b.after.relief}` : ''}`});

  // Into the pond: around the landing.
  let p = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
   p = await real('pond shot', pondSetUp, landingFrames);
   if (/water/i.test(p.after.relief ?? '')) break;
   const went = Math.hypot(p.after.ball.x - spots.tee.x, p.after.ball.z - spots.tee.z);
   if (went > 1) pondShare = Math.min(1, p.how.share * Math.min(1.4, Math.max(.7, p.lie.metres / went)));
   console.log(`  pond shot ${attempt}: MISSED the water (ball at ${JSON.stringify(p.after.ball)}${p.after.relief ? `, ${p.after.relief}` : ''})${attempt < 3 ? '; again' : ''}`);
  }
  const wet = /water/i.test(p.after.relief ?? '');
  const pName = `${base}-shot-camera-pond-shot-${NAME}${wet ? '' : '-MISSED'}`;
  saveFrames(pName, p.frames);
  written.push({file: `${pName}-strip.jpg`, what: `real tee shot into the pond (${p.lie.club}, aimed on the map, swing pad), around the landing`, note: `${wet ? 'in the water' : 'MISSED the water'}; landing ${p.landAt.toFixed(2)} s after the strike (by ${p.by}); pull ${p.how.share} of ${p.lie.metres} m`});

  // --clips: each real shot again, as a clip (record.mjs recordPage, one
  // 1280x720 WebM output at 30 fps: no 4K master). The pond's clip starts
  // 3 s before the landing the strip found.
  if (CLIPS) {
   const OUTPUT = {kind: 'webm', codec: 'vp09.00.40.08', width: 1280, height: 720, bitrate: 6e6};
   for (const [what, setUp, lead] of [['bunker-shot', bunkerSetUp, 0], ['pond-shot', pondSetUp, Math.max(0, p.landAt - 3)]]) {
    const file = path.join(OUT, `${base}-shot-camera-${what}-${NAME}.webm`);
    await real(what, setUp, async () => { if (lead) await advance(page, lead); await recordPage(page, {seconds: 5, fps: 30, outputs: [OUTPUT], files: [file]}); await page.evaluate(() => window.__vclock.start()); return {}; });
    written.push({file: path.basename(file), what: `clip of the ${what.replace('-', ' ')}, 5 s${lead ? ` from ${lead.toFixed(1)} s after the strike` : ' from the strike'}`, note: ''});
   }
  }
 }
 // PART 2's REAL SHOTS: a 7 iron's strike, a wedge onto the green, a wedge
 // onto the fairway. On a build before part 2 these are the "before".
 if (ONLY.includes('turf-real')) {
  const T = TURF.spots, clipsToMake = [];
  if (T.iron) {
   const ref = {share: null}, setUp = lieSetUp(T.iron, 'iron7', 'pin', ref);
   const r = await real('7 iron', setUp, strikeFrames);
   const name = `${base}-shot-camera-iron7-strike-${NAME}`;
   saveFrames(name, r.frames);
   written.push({file: `${name}-strip.jpg`, what: '7 iron from the fairway (swing pad, aimed at the pin), from the strike', note: `lie "${r.lie.lie}", ${T.iron.toPin} m to the pin, pull ${r.how.share}; ball ended at ${JSON.stringify(r.after.ball)} on ${restOn(r)}`});
   clipsToMake.push(['iron7-strike', setUp, () => 0]);
  } else skip('7 iron: no fairway lie 120-155 m from the pin');
  if (T.wedgeGreen) {
   const ref = {share: null}, setUp = lieSetUp(T.wedgeGreen, 'wedge', 'pin', ref);
   const r = await tries('wedge to the green', setUp, landingFrames, r => ['green', 'fringe'].includes(restOn(r)), ref);
   const name = `${base}-shot-camera-wedge-green-landing-${NAME}${r.ok ? '' : '-MISSED'}`;
   saveFrames(name, r.frames);
   written.push({file: `${name}-strip.jpg`, what: 'wedge landing on the green (swing pad, aimed at the pin), around the landing', note: `${r.ok ? 'finished on ' + restOn(r) : 'MISSED the green: finished on ' + restOn(r)}; landing ${r.landAt.toFixed(2)} s after the strike (by ${r.by}); pull ${r.how.share}, ${T.wedgeGreen.toPin} m`});
   clipsToMake.push(['wedge-green', setUp, () => Math.max(0, r.landAt - 3)]);
  } else skip('wedge to the green: no fairway lie 75-95 m from the pin');
  if (T.wedgeFrom) {
   const ref = {share: null}, setUp = lieSetUp(T.wedgeFrom, 'wedge', T.wedgeTo, ref);
   const r = await tries('wedge to the fairway', setUp, landingFrames, r => ['fairway', 'semi'].includes(restOn(r)), ref);
   const name = `${base}-shot-camera-wedge-fairway-landing-${NAME}${r.ok ? '' : '-MISSED'}`;
   saveFrames(name, r.frames);
   written.push({file: `${name}-strip.jpg`, what: 'wedge landing on the fairway (swing pad, aimed on the map), around the landing', note: `${r.ok ? 'finished on ' + restOn(r) : 'MISSED the fairway: finished on ' + restOn(r)}; landing ${r.landAt.toFixed(2)} s after the strike (by ${r.by}); pull ${r.how.share}, ${T.wedgeTo.metres} m`});
   clipsToMake.push(['wedge-fairway', setUp, () => Math.max(0, r.landAt - 3)]);
  } else skip('wedge to the fairway: no two fairway points 85 m apart');
  if (CLIPS) {
   const OUTPUT = {kind: 'webm', codec: 'vp09.00.40.08', width: 1280, height: 720, bitrate: 6e6};
   for (const [what, setUp, leadOf] of clipsToMake) {
    const file = path.join(OUT, `${base}-shot-camera-${what}-${NAME}.webm`), lead = leadOf();
    await real(what, setUp, async () => { if (lead) await advance(page, lead); await recordPage(page, {seconds: 5, fps: 30, outputs: [OUTPUT], files: [file]}); await page.evaluate(() => window.__vclock.start()); return {}; });
    written.push({file: path.basename(file), what: `clip of the ${what}, 5 s${lead ? ` from ${lead.toFixed(1)} s after the strike` : ' from the strike'}`, note: ''});
   }
  }
 }
 if (CLIPS && written.some(w => w.file.endsWith('.webm'))) console.log('  ' + (await checkVideos(browser, written.filter(w => w.file.endsWith('.webm')).map(w => path.join(OUT, w.file)))).join('\n  '));
 if (page.errors.length) console.log(`  page errors: ${[...new Set(page.errors)].slice(0, 5).join(' | ')}`);
 await page.context().close();

 // ------------------------------------------------------ THE CUP TODAY
 // A fresh page for each (a holed ball starts the card and the next tee).
 // Each try: the ball dropped at the spot (Sim drop), the club, the aim pad
 // (the flag, then taps), the stroke to the meter's target; every 0.05 s
 // from the strike a frame and a reading kept until the shot is over. Not
 // in: the ball's resting place against the line sets the next try's taps.
 // In: the drop is HOLED_HOLD before the shot ends (the game holds a holed
 // ball that long); then the clock runs on, a frame at set times and a
 // reading every frame, to 12.5 s after the drop.
 //
 // THE CHIP MEETS THE STICK (15 December 2026). The chip is wanted for the
 // flagstick's shake, so it need not hole out: the first try whose flight has
 // a 'flagstick' contact, or a 'cup' contact with the stick in, is kept (its
 // own strip, `-chip-struck-stick-`, `-chip-holed-stick-in-` or
 // `-chip-lipped-stick-in-`, and an `-every` folder at 0.05 s from 0.3 s
 // before the contact to 2.5 s after, the contact's frame marked; first
 // 1.5 s), THE SWAY TABLE printed and in the JSON (part 2c: the stick's top
 // less its foot on screen, frame by frame, beside the camera's own share
 // and movement, reversals marked), and with --clips a clip of the same
 // chip struck again from the game's own camera. The
 // contacts and the shake are read only on a CAPTURE BUILD
 // (tools/capture/build-hooked.mjs: `__lastShot().result.contacts`,
 // `__view.stickShaking`); dist/ and frozen copies show neither, and there
 // only a holed chip counts and each chip try's frames are saved every 0.1 s
 // (`-chip-try<N>`) to look through. On a capture build the chip is struck
 // with exact launch numbers (`__takeShot`, the launch monitor's door, a
 // straight line to the pin from the aim pad's flag, `hla` bisected between
 // the last miss left and right, ball speed between the last short and the
 // last long); elsewhere, or with `--chip-by pad`, on the swing pad (the pull
 // bisected the same way, the aim in half-degree taps). At most 10 tries.
 // A stroke that starts no shot is a try lost: what the page showed is
 // printed, the page opened afresh and the search goes on (twice at most).
 // Each cup shot's failure is its own: noted, and the run goes on.
 if (ONLY.includes('cup')) {
  const AFTER = [2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 8, 10, 12.5];
  const CUPS = String(flag('cups', 'putt-1.5m,putt-6m,chip-stick-in')).split(',');
  // The chip by launch numbers (PLACED): a low running chip, its speed the
  // first guess for 6 to 8 m and bisected from there.
  const CHIP = {speed: 5, vla: 24, spin: 3500, slow: 1.5, fast: 25};
  const CHIP_BY = String(flag('chip-by', 'auto'));
  // How long after a stick contact the frames go on (the shake's life).
  const STICK_AFTER = 2.5;
  // --putts-from: the putts of an earlier run, struck again exactly.
  const PUTTS_FROM = flag('putts-from', null);
  const FROM = PUTTS_FROM && PUTTS_FROM !== true ? new Map((JSON.parse(fs.readFileSync(PUTTS_FROM, 'utf8')).cupRuns || []).filter(r => r.replay).map(r => [r.name, r.replay])) : null;
  if (PUTTS_FROM && !FROM) throw Error('--putts-from needs the JSON of an earlier run');
  for (const v of [{name: 'putt-1.5m', at: CUP.putt1, club: 'putter', reach: 1}, {name: 'putt-6m', at: CUP.putt6, club: 'putter', reach: 2}, {name: 'putt-5m', at: CUP.putt5, club: 'putter', reach: 1}, {name: 'putt-5m-miss', at: CUP.putt5, club: 'putter', reach: 6, side: 5, miss: true}, {name: 'putt-5m-long', at: CUP.putt5, club: 'putter', reach: Number(flag('long-reach', 9)), side: 5, miss: true}, {name: 'chip-stick-in', at: CUP.chip, club: 'wedge', reach: 0}].filter(v => CUPS.includes(v.name))) {
   if (!v.at) { skip(`cup ${v.name}: no spot found round the pin`); continue; }
   const runRec = {name: v.name, spot: v.at, club: v.club, tries: [], noShot: []};
   let cp = null;
   try {
   cp = (await openPage(false)).page;
   const hooks = await cp.evaluate(() => ({lastShot: typeof window.__lastShot === 'function', takeShot: typeof window.__takeShot === 'function', view: !!window.__view}));
   const again = v.club === 'putter' && FROM ? FROM.get(v.name) : null;
   if (v.club === 'putter' && FROM && !again) throw Error(`--putts-from has no launch for ${v.name}`);
   if (again && !hooks.takeShot) throw Error('--putts-from needs a capture build (__takeShot)');
   const chip = v.club !== 'putter', monitor = (chip && hooks.takeShot && hooks.lastShot && CHIP_BY !== 'pad') || !!again;
   runRec.hooks = hooks; runRec.by = again ? `launch numbers again (__takeShot, from ${PUTTS_FROM})` : monitor ? 'launch numbers (__takeShot)' : 'swing pad';
   if (chip) console.log(`  cup ${v.name}: struck by ${runRec.by}; ${hooks.lastShot ? 'the flight\'s contacts read from __lastShot' : 'NO contacts on this build (not a capture build): only a holed chip counts'}${hooks.view ? ', the shake from __view' : ''}`);
   let side = again ? again.side : v.side ?? 0, reach = again ? again.reach : v.reach, share = null, best = null, holed = null, stick = null, lost = 0;
   const L = Math.hypot(spots.pin.x - v.at.x, spots.pin.z - v.at.z), ux = (spots.pin.x - v.at.x) / L, uz = (spots.pin.z - v.at.z) / L;
   // The chip's search: pace (speed, or the pad's pull) between the last
   // short (`lo`) and the last long (`hi`); the line (hla, or taps) between
   // the last miss to +x (`plus`, the player's left) and to -x (`minus`).
   const S = {pace: monitor ? CHIP.speed : null, line: 0, lo: null, hi: null, plus: null, minus: null};
   const MAX = again || v.miss ? 1 : v.club === 'putter' ? 8 : 10;
   for (let attempt = 1; attempt <= MAX && !holed && !stick; attempt++) {
    await cp.evaluate(() => window.lab.view('player'));
    await hud(cp, true);
    const d = await simDrop(cp, v.at, true);
    if (d.error || !d.placed) throw Error(`cup ${v.name}: the drop: ${d.error ?? d.summary}`);
    // A putt is a putt only from the green (main.js `puttStroke`): the game's own lie.
    if (v.club === 'putter' && d.surface !== 'green') throw Error(`cup ${v.name}: the ball's lie is ${d.surface} (${d.summary}), not the green`);
    runRec.lie = d.surface;
    if (!await club(cp, v.club)) throw Error(`cup ${v.name}: no ${v.club}`);
    await cp.waitForTimeout(400);
    const aimed = await aimPad(cp, monitor && !again ? 0 : side, monitor && !again ? 0 : reach);
    if (aimed.error) throw Error(`cup ${v.name}: ${aimed.error}`);
    // The player camera again, and time for it to come to the dropped ball:
    // the first try on a page was struck from wherever the arrival left the
    // camera (a 1.5 m putt seen from far back, 15 December 2026).
    await cp.evaluate(() => window.lab.view('player'));
    await cp.waitForTimeout(3000);
    const ready = monitor || await cp.evaluate(() => window.lab.state().canSwing);
    await watchStrike(cp);
    let how = null;
    if (again) how = {launch: again.launch, taken: await cp.evaluate(dd => !!window.__takeShot(dd), again.launch), share: null};
    else if (monitor) {
     const launch = {speed: +S.pace.toFixed(2), vla: CHIP.vla, hla: +S.line.toFixed(2), spin: CHIP.spin, spinAxis: 0};
     how = {launch, taken: await cp.evaluate(dd => !!window.__takeShot(dd), launch), share: null};
    } else if (ready) how = await stroke(cp, share, {chip});
    if (!ready || !await waitStrike(cp)) {
     const why = await whyNoShot(cp);
     runRec.noShot.push({attempt, asked: how?.launch ?? how?.share ?? null, ...why});
     console.log(`  cup ${v.name} try ${attempt}: NO SHOT STARTED (${!ready ? 'the game could not swing before the stroke' : monitor ? `__takeShot answered ${how.taken}` : 'the stroke was not taken'}): ${JSON.stringify(why)}`);
     if (++lost > 2) throw Error(`cup ${v.name}: three strokes started no shot`);
     await cp.evaluate(() => window.__vclock.stop()).catch(() => {});
     await cp.context().close(); cp = null;
     cp = (await openPage(false)).page;
     console.log(`  cup ${v.name}: the page opened afresh; the search goes on`);
     continue;
    }
    if (!monitor) how.read = await cp.evaluate(() => window.lab.state().lastStroke?.share ?? null);
    // The flight's contacts, known from the strike (the flight is worked out
    // whole when the ball is struck): a capture build only.
    const shot = hooks.lastShot ? await cp.evaluate(() => {
     const s = window.__lastShot?.(), r3 = n => Number.isFinite(n) ? +n.toFixed(3) : null;
     return s ? {contacts: (s.result?.contacts || []).map(c => ({t: r3(c.t), what: c.what, speed: r3(c.speed), x: r3(c.x), y: r3(c.y), z: r3(c.z)})), pinOut: !!s.pinOut, holed: !!s.result?.holed,
      launch: {speed: r3(s.shot?.speed), vla: r3(s.shot?.vla), hla: r3(s.shot?.hla), spin: r3(s.shot?.spin), aim: r3(s.shot?.aim)}, origin: s.shot?.origin ?? null,
      // The whole shot as flown (on the grid already), less where it was
      // struck from and its lie: what `--putts-from` strikes again.
      flown: s.shot ? Object.fromEntries(Object.entries(s.shot).filter(([k]) => !['origin', 'lie'].includes(k))) : null} : null;
    }) : null;
    const meets = shot ? shot.contacts.find(c => c.what === 'flagstick' || (c.what === 'cup' && !shot.pinOut)) : null;
    await hud(cp, true, true);
    const frames = [], log = []; let t = 0, end = null;
    // On past the end of the shot to the shake's whole life (2.5 s) after a
    // stick contact (first 1.5 s: part 2c's sway table wants the swings after
    // the chip's camera arrives, about 0.8 s after the contact).
    const until = meets && Number.isFinite(meets.t) ? meets.t + STICK_AFTER + .05 : 0;
    for (let i = 0; t < 30; i++) {
     await advance(cp, .05); t = Math.round((i + 1) * .05 * FPS) / FPS;
     const s = await snap(cp);
     frames.push({t, buf: await shoot(cp)}); log.push({t, ...s});
     if (end == null && !s.flying) end = t;
     if (end != null && (!s.done || t >= end + .45) && t >= until) break;
    }
    const st = log.at(-1);
    runRec.tries.push({attempt, how, end, holed: !!st.done, contacts: shot?.contacts ?? null, pinOut: shot?.pinOut ?? null, launch: shot?.launch ?? null});
    if (meets) {
     stick = {attempt, contact: meets, shot, frames, log, how, end, holed: !!st.done};
     console.log(`  cup ${v.name} try ${attempt}: the ball met the stick (${meets.what} at ${meets.t} s, ${meets.speed} m/s)${st.done ? ', and is in' : ''}`);
    }
    // No contacts on this build: each chip try's frames kept every 0.1 s.
    if (chip && !hooks.lastShot) saveTry(`${base}-cup-${v.name}-try${attempt}-${NAME}`, frames);
    if (st.done) {
     // The drop: the first frame the ball sits below the green (its contact
     // shadow 1 cm or more above it, `liftCm` under -1), seen in the 1.5 m
     // putt 0.2 s before the hold began; else the hold's start.
     const below = log.find(e => e.flying && e.lift != null && e.lift < -1);
     const drop = below ? below.t : end - HOLED_HOLD;
     // On past the strip: a reading every frame, a frame at each AFTER time.
     const later = [];
     for (const a of AFTER) {
      const steps = Math.round((drop + a - t) * FPS);
      if (steps > 0) {
       const got = await cp.evaluate(([n, t0]) => { const out = []; let last = null; for (let i = 1; i <= n; i++) { window.__vclock.advance(1000 / 60); const s = window.__cupSnap(); const k = JSON.stringify({...s, shake: s.shake ? 1 : 0, alive: null, stickPx: null, putt: null}); if (k !== last) { out.push({t: t0 + i / 60, ...s}); last = k; } } return out; }, [steps, t]).catch(() => null);
       if (got) log.push(...got); else { await advance(cp, steps / FPS); log.push({t: t + steps / FPS, ...await snap(cp)}); }
       t += steps / FPS;
      }
      later.push({t, label: `drop+${a.toFixed(1)}s`, buf: await shoot(cp)});
     }
     holed = {attempt, drop, by: below ? 'the ball below the green' : `the hold's start (${HOLED_HOLD} s before the shot ended)`, end, frames, later, log, how, aimed, side, reach, flown: shot?.flown ?? null};
    } else {
     const ball = await cp.evaluate(() => window.lab.state().ballAt);
     const along = (ball.x - v.at.x) * ux + (ball.z - v.at.z) * uz, across = (ball.x - v.at.x) * uz - (ball.z - v.at.z) * ux, miss = Math.hypot(ball.x - spots.pin.x, ball.z - spots.pin.z);
     const struck = monitor ? `speed ${how.launch.speed} m/s, hla ${how.launch.hla}` : `taps side ${side} reach ${reach}, pull ${how.share} (the game read ${how.read})`;
     // `across` is +x, the player's LEFT (the log's words kept as before).
     console.log(`  cup ${v.name} try ${attempt}: not in, ${miss.toFixed(2)} m from the pin (${(along - L).toFixed(2)} m ${along > L ? 'long' : 'short'}, ${Math.abs(across).toFixed(2)} m ${across > 0 ? 'right' : 'left'}); ${struck}`);
     Object.assign(runRec.tries.at(-1), {miss: +miss.toFixed(2), longBy: +(along - L).toFixed(2), across: +across.toFixed(2)});
     if (!best || miss < best.miss) best = {attempt, miss, frames, log, how, side, reach, end, flown: shot?.flown ?? null};
     const longBy = along - L;
     if (v.club === 'putter') {
      // The aim: the ball's bearing off the line, in half-degree taps. A
      // tap RIGHT on the pad moves the ball toward the hole frame's -x
      // (`across` here is +x), seen 15 December 2026: a ball 0.20 m to -x
      // went 0.43 m after four taps right. So a ball to +x takes taps right.
      const off = Math.atan2(across, Math.max(.3, along)) * 180 / Math.PI;
      side += Math.max(-6, Math.min(6, Math.round(off / .5)));
      // A putt's reach: a foot a tap, as far as it was short, plus one.
      if (longBy < 0) reach += Math.max(1, Math.round(-longBy / .3048) + 1);
      else if (longBy > .6) reach -= Math.max(1, Math.round((longBy - .3) / .3048));
     } else {
      // THE CHIP'S SEARCH (15 December 2026: the old one scaled the pull
      // from each try alone and swung its taps by six at a time, -4 to -10
      // and back). Pace: from 0.3 to 2 m past the pin is right (the ball
      // reaches the stick still rolling) and kept; short sets `lo`, long
      // sets `hi`, and once both are known the next is halfway. The line
      // the same way between the last miss to +x and to -x (0.02 m off is
      // on line). The pad's pull is the one asked for (the one the game
      // read is logged beside it).
      const pace = monitor ? S.pace : how.share, line = monitor ? S.line : side;
      if (longBy < .3) S.lo = S.lo == null ? pace : Math.max(S.lo, pace);
      else if (longBy > 2) S.hi = S.hi == null ? pace : Math.min(S.hi, pace);
      const ratio = (L + .8) / Math.max(.5, along);
      const nextPace = longBy >= .3 && longBy <= 2 ? pace
       : S.lo != null && S.hi != null ? (S.lo + S.hi) / 2
       : pace * (longBy < .3 ? Math.min(1.6, Math.max(1.15, Math.pow(ratio, .6))) : Math.max(.6, Math.min(.87, Math.pow(ratio, .6))));
      // A line bracket found at another pace may sit to one side of the
      // true line at the new one: both are dropped when the pace changes.
      if (nextPace !== pace) { S.plus = null; S.minus = null; }
      if (across > .02) S.plus = line; else if (across < -.02) S.minus = line;
      // A ball to +x wants more hla (right of the aim line), or taps right.
      const off = Math.atan2(across, Math.max(.3, along)) * 180 / Math.PI;
      let nextLine = Math.abs(across) <= .02 ? line : S.plus != null && S.minus != null ? (S.plus + S.minus) / 2 : line + (monitor ? off : Math.max(-6, Math.min(6, Math.round(off / .5))));
      if (monitor) { S.pace = Math.max(CHIP.slow, Math.min(CHIP.fast, nextPace)); S.line = Math.max(-10, Math.min(10, nextLine)); }
      else { share = Math.max(.05, Math.min(1, nextPace)); side = Math.round(nextLine); }
     }
     await cp.evaluate(() => window.__vclock.stop());
     for (let i = 0; i < 50 && await cp.evaluate(() => window.lab.state().inFlight); i++) await cp.waitForTimeout(200);
     await takeRelief(cp);
    }
   }
   await cp.evaluate(() => window.__vclock.stop()).catch(() => {});
   if (stick) {
    // THE BALL MET THE STICK: a strip 0.3 s before the contact to 1.5 s
    // after (every 0.1 s), and every frame of that stretch (0.05 s), the
    // contact's own frame marked. Frame times are from the frame the shot is
    // seen in flight, contact times from the strike: at most a frame apart.
    const c = stick.contact, kind = c.what === 'flagstick' ? 'struck-stick' : stick.holed ? 'holed-stick-in' : 'lipped-stick-in';
    const name = `${base}-cup-chip-${kind}-${NAME}`;
    const want = []; for (let w = -.3; w <= STICK_AFTER + .0001; w += .1) want.push(+w.toFixed(2));
    saveFrames(name, want.map(w => ({...nearest(stick.frames, [c.t + w])[0], label: `contact${w >= 0 ? '+' : ''}${w.toFixed(1)}s`})), 7);
    const all = path.join(OUT, 'frames', `${name}-every`); fs.rmSync(all, {recursive: true, force: true}); fs.mkdirSync(all, {recursive: true});
    for (const f of stick.frames) if (f.t >= c.t - .326 && f.t <= c.t + STICK_AFTER + .026) fs.writeFileSync(path.join(all, `t${f.t.toFixed(2).padStart(5, '0')}s${Math.abs(f.t - c.t) < .026 ? '-CONTACT' : ''}.jpg`), f.buf);
    // The shake as the page had it, frame by frame round the contact (null
    // throughout on a build without `__view`).
    const shakeLog = stick.log.filter(e => e.t >= c.t - .1 && e.t <= c.t + STICK_AFTER + .05).map(e => ({t: +(e.t - c.t).toFixed(2), shake: e.shake ?? null, alive: e.alive ?? null, stickPx: e.stickPx ?? null}));
    const shaking = shakeLog.filter(e => e.shake);
    // THE SWAY TABLE (part 2c): every 0.05 s from the contact, the stick's
    // drawn top less its foot on screen (`dx`, `dy` px), the same for the top
    // stood upright (`ux`, `uy`: the camera's own share), the lean across the
    // screen (`lean` = dx - ux), how far the camera moved since the last row
    // (`camMove` m), and a REVERSAL where the lean's change turns the other
    // way. A steady drift of dx one way with ux beside it is the camera.
    const sway = []; let prevRow = null;
    for (const e of shakeLog) {
     const s = e.stickPx; if (!s || e.t < 0) continue;
     const row = {t: e.t, dx: +(s.top.x - s.foot.x).toFixed(2), dy: +(s.top.y - s.foot.y).toFixed(2), ux: +(s.upright.x - s.foot.x).toFixed(2), uy: +(s.upright.y - s.foot.y).toFixed(2), shaking: !!e.shake, cam: s.cam};
     row.lean = +(row.dx - row.ux).toFixed(2);
     row.camMove = prevRow ? +Math.hypot(s.cam.x - prevRow.cam.x, s.cam.y - prevRow.cam.y, s.cam.z - prevRow.cam.z).toFixed(3) : null;
     row.step = prevRow ? +(row.lean - prevRow.lean).toFixed(2) : null;
     row.dxStep = prevRow ? +(row.dx - prevRow.dx).toFixed(2) : null;
     const turned = (a, b) => !!(a != null && b != null && Math.sign(a) && Math.sign(b) && Math.sign(a) !== Math.sign(b));
     // `reversal`: the raw dx (top less foot, the camera's share in it)
     // turning; `leanReversal`: the lean with the camera's share taken out.
     row.reversal = turned(prevRow?.dxStep, row.dxStep);
     row.leanReversal = turned(prevRow?.step, row.step);
     sway.push(row); prevRow = row;
    }
    // THE CAMERA HAS ARRIVED after the last row it moved 6 cm or more
    // (PLACED: a chip's camera, still behind the ball for the first 0.3 s,
    // moves 4 m a row on its way to the stick); reversals are counted from
    // there while the stick shakes.
    const lastMove = sway.reduce((k, r, i) => r.camMove != null && r.camMove >= .06 ? i : k, -1);
    const settled = sway.slice(lastMove + 1).filter(r => r.shaking);
    const revs = settled.filter(r => r.reversal).map(r => r.t), gaps = revs.slice(1).map((t, i) => +(t - revs[i]).toFixed(2));
    const leanRevs = sway.filter(r => r.shaking && r.leanReversal).map(r => r.t), leanGaps = leanRevs.slice(1).map((t, i) => +(t - leanRevs[i]).toFixed(2));
    if (sway.length) {
     console.log(`  THE SWAY TABLE (chip, try ${stick.attempt}; px, top less foot; the camera arrived at ${settled[0]?.t ?? '-'} s after the contact):`);
     console.log(`    ${'t'.padStart(5)} ${'dx'.padStart(8)} ${'dxStep'.padStart(7)} ${'dy'.padStart(8)} ${'ux'.padStart(8)} ${'lean'.padStart(7)} ${'camMove'.padStart(8)}  shaking`);
     for (const r of sway) console.log(`    ${r.t.toFixed(2).padStart(5)} ${r.dx.toFixed(2).padStart(8)} ${(r.dxStep ?? 0).toFixed(2).padStart(7)} ${r.dy.toFixed(2).padStart(8)} ${r.ux.toFixed(2).padStart(8)} ${r.lean.toFixed(2).padStart(7)} ${(r.camMove ?? 0).toFixed(3).padStart(8)}  ${r.shaking ? 'yes' : '-'}${r.reversal ? '  DX REVERSES' : ''}${r.leanReversal ? '  lean reverses' : ''}`);
     console.log(`    dx reversals once the camera arrived: ${revs.join(', ') || 'none'}; gaps ${gaps.join(', ') || '-'} s`);
     console.log(`    lean reversals (the camera's share taken out), the whole shake: ${leanRevs.join(', ') || 'none'}; gaps ${leanGaps.join(', ') || '-'} s`);
    }
    runRec.stick = {attempt: stick.attempt, contact: c, holed: stick.holed, pinOut: stick.shot.pinOut, launch: stick.shot.launch, how: stick.how,
     shakeSeen: hooks.view ? shaking.length > 0 : null, shakeFirst: shaking[0] ?? null, shakeLast: shaking.at(-1) ?? null, shakeLog, sway, swayArrived: settled[0]?.t ?? null, swayReversals: revs, swayGaps: gaps, leanReversals: leanRevs, leanGaps};
    written.push({file: `${name}-strip.jpg`, what: `chip: the ball ${kind === 'struck-stick' ? 'struck the flagstick' : kind === 'holed-stick-in' ? 'dropped in with the stick in' : 'went over the cup with the stick in'} on try ${stick.attempt}; 0.3 s before the contact to ${STICK_AFTER} s after (every 0.1 s)`,
     note: `contact '${c.what}' ${c.t} s after the strike at ${c.speed} m/s; ${runRec.by}${stick.how?.launch ? ` (${JSON.stringify(stick.how.launch)})` : ''}; the shake ${hooks.view ? (shaking.length ? `seen in the page from ${shaking[0].t} s to ${shaking.at(-1).t} s (amp ${shaking[0].shake.amp}, ${shaking[0].shake.hz} Hz, life ${shaking[0].shake.life} s)` : 'NOT seen in the page') : 'not readable on this build'}; every frame under frames/${name}-every/`});
    console.log(`  cup ${v.name}: the stick met on try ${stick.attempt} (${kind}); ${written.at(-1).note}`);
    // --clips (part 2c): the same chip struck again with the same launch
    // numbers on a fresh page, recorded from the game's own camera with the
    // interface shown: 5 s (1280x720 WebM, 30 fps) from 1 s before the
    // contact. Whether the replay met the stick again is read and said.
    if (CLIPS && monitor && stick.how?.launch) {
     try {
      await cp.evaluate(() => window.__vclock.stop()).catch(() => {});
      await cp.context().close(); cp = null;
      cp = (await openPage(false)).page;
      await cp.evaluate(() => window.lab.view('player'));
      await hud(cp, true);
      const d = await simDrop(cp, v.at, true);
      if (d.error || !d.placed) throw Error(`the drop: ${d.error ?? d.summary}`);
      if (!await club(cp, v.club)) throw Error(`no ${v.club}`);
      await cp.waitForTimeout(400);
      const aimed = await aimPad(cp, 0, 0);
      if (aimed.error) throw Error(aimed.error);
      await cp.evaluate(() => window.lab.view('player'));
      await cp.waitForTimeout(3000);
      await watchStrike(cp);
      const taken = await cp.evaluate(dd => !!window.__takeShot(dd), stick.how.launch);
      if (!taken || !await waitStrike(cp)) throw Error(`the chip started no shot (__takeShot answered ${taken})`);
      const again = await cp.evaluate(() => { const s = window.__lastShot?.(); const c = (s?.result?.contacts || []).find(c => c.what === 'flagstick' || (c.what === 'cup' && !s.pinOut)); return c ? {t: +c.t.toFixed(3), what: c.what, speed: +c.speed.toFixed(3)} : null; });
      await hud(cp, true, true);
      const lead = Math.max(0, (again?.t ?? c.t) - 1);
      if (lead) await advance(cp, lead);
      const file = path.join(OUT, `${base}-cup-chip-stick-clip-${NAME}.webm`);
      await recordPage(cp, {seconds: 5, fps: 30, outputs: [{kind: 'webm', codec: 'vp09.00.40.08', width: 1280, height: 720, bitrate: 6e6}], files: [file]});
      written.push({file: path.basename(file), what: `clip of the chip that met the stick, from the game's own camera, 5 s from ${lead.toFixed(1)} s after the strike`, note: again ? `the replay met the stick again ('${again.what}' at ${again.t} s, ${again.speed} m/s)` : 'the replay did NOT meet the stick (no flagstick or pin-in cup contact)'});
      runRec.stick.clip = {file: path.basename(file), again};
      console.log(`  cup ${v.name}: ${written.at(-1).what}; ${written.at(-1).note}`);
      console.log('  ' + (await checkVideos(browser, [file])).join('\n  '));
     } catch (e) { missed.push(`cup ${v.name}: the clip: ${String(e.message).split('\n')[0]}`); console.log(`  cup ${v.name}: the clip FAILED: ${e.message}`); }
    }
   }
   if (holed) {
    // The strip: 0.4 s before the drop to 1.6 s after, every 0.1 s.
    const want = []; for (let d = -.4; d <= 1.6001; d += .1) want.push(+d.toFixed(2));
    const pick = want.map(w => ({...nearest(holed.frames, [holed.drop + w])[0], label: `drop${w >= 0 ? '+' : ''}${w.toFixed(1)}s`}));
    const name = `${base}-cup-${v.name}-${NAME}`;
    saveFrames(name, pick, 7);
    saveFrames(`${name}-after`, holed.later, 6);
    // Every frame of the shot, too (the strip is a choice from them).
    const all = path.join(OUT, 'frames', `${name}-every`); fs.rmSync(all, {recursive: true, force: true}); fs.mkdirSync(all, {recursive: true});
    holed.frames.forEach(f => fs.writeFileSync(path.join(all, `t${f.t.toFixed(2).padStart(5, '0')}s${Math.abs(f.t - holed.drop) < .026 ? '-DROP' : ''}.jpg`), f.buf));
    const changes = []; let prev = null;
    for (const e of holed.log) { const k = JSON.stringify({...e, t: 0, lift: e.lift != null ? Math.round(e.lift) : null, ballY: null, shake: e.shake ? 1 : 0, alive: null, stickPx: null, putt: null}); if (k !== prev) { changes.push({...e, t: +(e.t - holed.drop).toFixed(2)}); prev = k; } }
    Object.assign(runRec, {holed: true, attempt: holed.attempt, dropAfterStrike: +holed.drop.toFixed(2), taps: {side: holed.side, reach: holed.reach}, pull: holed.how.share, launch: holed.how.launch ?? null, timeline: changes});
    written.push({file: `${name}-strip.jpg`, what: `${v.name}: holed on try ${holed.attempt}, frames 0.4 s before the drop to 1.6 s after (every 0.1 s)`, note: `the drop ${holed.drop.toFixed(2)} s after the strike (by ${holed.by}; the shot ended at ${holed.end.toFixed(2)} s); ${holed.how.launch ? `launch ${JSON.stringify(holed.how.launch)}` : `pull ${holed.how.share}, aim taps side ${holed.side} reach ${holed.reach}`}; every frame under frames/${name}-every/`});
    written.push({file: `${name}-after-strip.jpg`, what: `${v.name}: what follows, at ${AFTER.join(', ')} s after the drop`, note: ''});
    console.log(`  cup ${v.name}: HOLED on try ${holed.attempt}; timeline from the drop (s):`);
    for (const c of changes) console.log(`    ${String(c.t).padStart(6)}  ${c.flying ? 'in flight' : 'shot over'}${c.done ? ', hole over' : ''} · camera ${c.mode} · banner ${c.banner ?? '-'} · sheet ${c.sheet ?? '-'} · next-hole bar ${c.next ? 'shown' : '-'} · hole ${c.hole + 1}${c.lift != null ? ` · shadow ${c.shadow ? 'on' : 'off'} lift ${Math.round(c.lift)} cm` : ''}${hooks.view ? ` · stick ${c.shake ? 'shaking' : 'still'}` : ''}`);
   } else if (best && !stick) {
    const name = `${base}-cup-${v.name}-NOT-HOLED-${NAME}`;
    const pick = best.frames.filter((f, i) => i % 2 === 1).map(f => ({...f, label: f.label ?? `t${f.t.toFixed(1)}s`}));
    saveFrames(name, pick, 10);
    Object.assign(runRec, {holed: false, nearest: {attempt: best.attempt, miss: +best.miss.toFixed(2), pull: best.how?.share ?? null, launch: best.how?.launch ?? null, taps: {side: best.side, reach: best.reach}}});
    written.push({file: `${name}-strip.jpg`, what: `${v.name}: NOT holed${chip && hooks.lastShot ? ' and the stick not met' : ''} in ${MAX} tries; the nearest (try ${best.attempt}, ${best.miss.toFixed(2)} m from the pin), every 0.1 s from the strike`, note: hooks.lastShot ? 'no try had a flagstick contact or a cup contact with the stick in (read from the flight)' : 'look for the ball meeting the stick in these frames: this build shows no contacts'});
   }
   // THE PUTT CAMERA (part 2d): the kept putt's launch and taps for
   // `--putts-from`, and on a capture build THE PUTT CAMERA TABLE, every
   // 0.1 s from the strike while the shot is in flight: the ball to the
   // cup, the camera to the ball, the camera's target to the ball (where it
   // is easing to), the camera over the ground under it; a step over 0.5 m
   // in the camera's distance, and any rise of it, marked.
   const kept = v.club === 'putter' ? holed || best : null;
   if (kept) {
    runRec.replay = kept.flown ? {side: kept.side, reach: kept.reach, launch: kept.flown} : null;
    // While the shot is in flight: from the frame it is over the hole-out's
    // own camera flies off (part 2d's first run: 100 m up within a second).
    const rows = kept.log.filter(e => e.putt && e.flying && Math.abs(e.t * 10 - Math.round(e.t * 10)) < 1e-4)
     .map(e => ({t: +e.t.toFixed(1), ...e.putt, flying: e.flying, done: e.done}));
    if (rows.length) {
     const dropAt = holed ? +holed.drop.toFixed(2) : null;
     console.log(`  THE PUTT CAMERA TABLE (${v.name}, ${NAME}; m; the drop at ${dropAt ?? '-'} s, the shot over at ${kept.end ?? '-'} s):`);
     console.log(`    ${'t'.padStart(5)} ${'toCup'.padStart(7)} ${'camBall'.padStart(8)} ${'aimBall'.padStart(8)} ${'camUp'.padStart(6)}`);
     let prev = null;
     for (const r of rows) {
      const d = prev ? r.camBall - prev.camBall : 0;
      r.step = +d.toFixed(3);
      console.log(`    ${r.t.toFixed(1).padStart(5)} ${r.toCup.toFixed(2).padStart(7)} ${r.camBall.toFixed(2).padStart(8)} ${r.aimBall.toFixed(2).padStart(8)} ${r.camUp.toFixed(2).padStart(6)}${Math.abs(d) > .5 ? '  STEP OVER 0.5 m' : ''}${d > .005 ? '  rises' : ''}${dropAt != null && Math.abs(r.t - dropAt) < .051 ? '  DROP' : ''}`);
      prev = r;
     }
     runRec.puttTable = rows;
    }
    // --clips: putt (a), struck again with its launch on a fresh page and
    // recorded from the game's own camera with the interface shown, from
    // the strike to 2.5 s after the drop.
    if (CLIPS && holed && v.name === 'putt-5m' && hooks.takeShot && holed.flown) {
     // Each step said and timed out (part 2d's first run stood still here
     // for ten minutes with nothing printed).
     const stage = (what, p, s = 120) => { console.log(`  cup ${v.name} clip: ${what}`); return within(p, `the clip: ${what}`, s); };
     try {
      // The old page may not answer (part 2d: the clock's stop never came
      // back after the holed putt's frames to 12.5 s): it is closed anyway.
      await within(cp.evaluate(() => window.__vclock.stop()), 'the clock stop', 10).catch(() => console.log(`  cup ${v.name} clip: the old page did not answer; closing it`));
      await stage('closing the page', cp.context().close(), 60); cp = null;
      cp = (await stage('a fresh page', openPage(false), 300)).page;
      await cp.evaluate(() => window.lab.view('player'));
      await hud(cp, true);
      const d = await stage('the drop', simDrop(cp, v.at, true));
      if (d.error || !d.placed || d.surface !== 'green') throw Error(`the drop: ${d.error ?? d.summary}`);
      if (!await club(cp, v.club)) throw Error(`no ${v.club}`);
      await cp.waitForTimeout(400);
      const aimed = await aimPad(cp, holed.side, holed.reach);
      if (aimed.error) throw Error(aimed.error);
      await cp.evaluate(() => window.lab.view('player'));
      await cp.waitForTimeout(3000);
      await watchStrike(cp);
      const taken = await stage('the strike', cp.evaluate(dd => !!window.__takeShot(dd), holed.flown));
      if (!taken || !await waitStrike(cp)) throw Error(`the putt started no shot (__takeShot answered ${taken})`);
      const inAgain = await cp.evaluate(() => !!window.__lastShot?.()?.result?.holed);
      await hud(cp, true, true);
      const seconds = Math.min(10, Math.ceil(holed.drop + 2.5));
      const file = path.join(OUT, `${base}-cup-${v.name}-clip-${NAME}.webm`);
      await stage(`recording ${seconds} s`, recordPage(cp, {seconds, fps: 30, outputs: [{kind: 'webm', codec: 'vp09.00.40.08', width: 1280, height: 720, bitrate: 6e6}], files: [file]}), 600);
      written.push({file: path.basename(file), what: `clip of ${v.name}, from the game's own camera, ${seconds} s from the strike`, note: inAgain ? 'the replay holed again' : 'the replay did NOT hole'});
      runRec.clip = {file: path.basename(file), holed: inAgain};
      console.log(`  cup ${v.name}: ${written.at(-1).what}; ${written.at(-1).note}`);
      console.log('  ' + (await checkVideos(browser, [file])).join('\n  '));
     } catch (e) { missed.push(`cup ${v.name}: the clip: ${String(e.message).split('\n')[0]}`); console.log(`  cup ${v.name}: the clip FAILED: ${e.message}`); }
    }
   }
   // What was wanted and not found: a printed note now, a failing exit at the end.
   // On a capture build a chip that holed without meeting the stick (a
   // gentle drop has only the game's 'made' cup sound, which never shakes
   // it) is still a miss: the stick is what is wanted.
   if (v.miss) { if (holed) missed.push(`cup ${v.name}: the putt meant to miss dropped`); }
   else if (chip && hooks.lastShot ? !stick : !holed) missed.push(`cup ${v.name}: ${chip ? (hooks.lastShot ? `no try met the stick${holed ? ` (try ${holed.attempt} holed without touching it, which ends the search)` : ''}` : 'no try holed (this build shows no contacts: a stick hit cannot be read)') : 'not holed'} in ${MAX} tries`);
   if (cp.errors.length) console.log(`  page errors (cup ${v.name}): ${[...new Set(cp.errors)].slice(0, 5).join(' | ')}`);
   } catch (e) {
    // One cup shot's failure is its own: noted, and the run goes on.
    runRec.error = String(e.message).split('\n')[0];
    missed.push(`cup ${v.name}: FAILED: ${runRec.error}`);
    console.log(`  cup ${v.name}: FAILED: ${runRec.error}`);
   }
   runInfo.cupRuns.push(runRec);
   writeJson();
   if (cp) await cp.context().close().catch(() => {});
  }
 }
} catch (e) { result = String(e.message).split('\n')[0]; failure = e; } finally {
 await browser.close();
 logRun({goal: flag('goal', 'fairway-1-0-piece5'), tool: 'capture/moments', run: gate.run, what: `moments ${NAME} ${base} ${ONLY.join(',')}${CLIPS ? ' clips' : ''}`, build: path.relative(ROOT, BUILD_FILE), started, before: {util: gate.util, temp: gate.temp}, after: readCard(), result});
}

// The strips, joined after the game's browser is closed (one browser at a
// time): every strip taken, even when the run stopped early.
for (const s of strips) {
 const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'capture', 'contact-sheet.mjs'), s.dir, String(s.cols), path.join(OUT, `${s.name}-strip.jpg`)], {cwd: ROOT, encoding: 'utf8'});
 if (r.status !== 0) { missed.push(`contact-sheet for ${s.name}: ${(r.stderr || r.stdout || '').split('\n')[0]}`); console.log(`  contact-sheet for ${s.name} FAILED: ${r.stderr || r.stdout}`); }
}
writeJson();
console.log(`\n${hasMoment ? 'with' : 'WITHOUT'} lab.moment · ${path.relative(ROOT, OUT)} · ${path.basename(jsonFile)}`);
console.log(`  ${'file'.padEnd(72)} what`);
for (const w of written) console.log(`  ${w.file.padEnd(72)} ${w.what}${w.note ? `\n  ${''.padEnd(72)} ${w.note}` : ''}`);
if (skipped.length) console.log(`  skipped:\n    ${skipped.join('\n    ')}`);
console.log(`  (the frames of each strip: ${path.relative(ROOT, path.join(OUT, 'frames'))}/<strip name>/)`);
// What was looked for and not found, and a run stopped by an error: said
// last, and the exit fails, after every strip and the JSON are written.
if (missed.length) console.log(`\nNOT FOUND OR FAILED:\n  ${missed.join('\n  ')}`);
if (failure) console.log(`\nTHE RUN STOPPED EARLY: ${failure.stack || failure.message}`);
if (missed.length || failure) process.exitCode = 1;
