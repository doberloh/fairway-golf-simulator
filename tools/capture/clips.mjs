// THE WEBSITE'S CLIPS, recorded from the real game at 4K (rewritten 18
// December 2026 for the 0.9.29 retake: "All media for the website needs to be
// taken on ultra at 4k quality", "videos, gifs, screenshots for features", "I
// dont want the same seed for each biome. Lets show varied landscapes").
//
// RECORDED FRAME BY FRAME AT 4K, 60 FPS (record.mjs): the game's clock is
// stepped a sixtieth of a second at a time, so every frame is drawn in full on
// Ultra at 3840x2160 however long it takes, and encoded three times:
//   video/master/<name>.mp4  3840x2160 H.264, 80 Mbit/s -- the master, for editing
//   video/<name>-4k.webm     3840x2160 VP9 (record.mjs WEB4K) -- the website's 4K copy
//   video/<name>.webm        1920x1080 VP9, 8 Mbit/s -- the website's 1080p copy
//   video/<name>-4k.jpg      its poster, 3840 wide; video/<name>.jpg, 1920 wide
//   video/<name>.json        what was recorded, and each file read back (mux.mjs
//                            probe: size, frame rate, frames, from the file itself)
// under $MEDIA_OUT (default bench/shots/media), not committed. Each file is
// opened in a <video> afterwards and must play.
//
//   node tools/capture/clips.mjs <name...>        record those clips
//   node tools/capture/clips.mjs <name> --preview a quick look: 1280x720 at 30 fps,
//                                                 one WebM under video/preview/
//     ... <name> --seed <word> --hole <n> --when <time> --preview  a feature clip
//                                                 tried elsewhere (<name>-<seed>-h<n>-<time>)
//   node tools/capture/clips.mjs --list           the clips
//   node tools/capture/clips.mjs --probe <file...>  read files back (no browser)
//   node tools/capture/clips.mjs --bitrates [name] the 4K web copy at 16, 24 and
//                                                 32 Mbit/s beside the master, 4 s
//                                                 (a sample over Redwood Coast's pond
//                                                 when no clip is named), then
//   node tools/capture/clips.mjs --compare        PSNR and side-by-side crops of them
//   node tools/capture/clips.mjs --landscapes [name...]  part B: one 9 s flight
//                                                 for each landscape of media-set.mjs
//     ... --landscapes <name> --when <time> --hole <n> --preview  a flight tried in
//                                                 another light or on another hole
//
// Needs the capture build first (node tools/capture/build-hooked.mjs). One
// clip a command: record.mjs holds the graphics card lock for the whole run,
// and a 4K clip is several minutes (docs/CAPTURE.md, *GPU batches*).
//
// THE KINDS OF CLIP:
// - `keys`: a camera flight through keyed lab.camera poses (the old way).
// - `play`: A REAL SHOT through the game's own hooks, the game's own cameras
//   doing the work. The lie is found in Node from the generator (a greenside
//   bunker, a pond in play, fairway 120-155 m out, green 5 m from the pin),
//   the ball is put there (`__play`), the club is chosen in the bag, the aim is
//   clicked on the corner map, and the shot is struck as a launch monitor
//   strikes it (`__takeShot`). The launch is FOUND FIRST on Low pages of the
//   same course and the recording page's size, no wind, EACH TRY THE FIRST
//   STROKE ON A FRESH PAGE: struck, the result read at once
//   (`__lastShot().result` exists at the strike), then struck again on a new
//   page with the speed and line corrected (secant steps), until the shot does
//   what the clip is for (out of the bunker onto the green; into the water;
//   onto the green with an iron; a holed putt). The 4K page then strikes
//   exactly that launch, and stops if its result ends more than 0.2 m from
//   the search's, is struck with another club, or no longer does what the
//   clip is for.
// - `intro`: a hole's introduction, the whole page (the card is interface),
//   from the moment it starts to the camera settled behind the ball.
// - `flyover`: the Flyover from the Tools tab, then the flight back to the ball.
// - `shot`: a launch struck from the tee at frame 54 (the tee shot, and with
//   `ui` the round-screen drive, whole page).
//
// THE PAGE'S TIMERS AND ANIMATIONS FOLLOW THE STEPPED CLOCK here (as
// moments.mjs `virtualTimers` and intro.mjs `cardOnClock` do): at 4K a frame
// takes a real second or more, so a card, a banner or the next tee timed by
// setTimeout or a CSS animation would otherwise come many frames early.
import fs from 'node:fs';
import path from 'node:path';
import {launch, openGame, assertUltra, save, HIDE_HUD, hourFor, gpuGate} from './capture.mjs';
import {recordCanvas, recordPage, checkVideos, MASTER, WEB, WEB4K} from './record.mjs';
import {probe} from './mux.mjs';
import {generateWorld} from '../../src/course.js';
import {DEFAULT_COURSE} from '../../src/settings-schema.js';

const OUT = `${process.env.MEDIA_OUT || 'bench/shots/media'}/video`;
const argv = process.argv.slice(2);
const has = f => argv.includes('--' + f);
const PREVIEW = has('preview');

// ------------------------------------------------------------ the clips
// A clip's light is a time of day (`when`, a sun height: capture.mjs hourFor)
// unless it names an `hour`. Each feature clip names its own landscape, seed
// and hole (since 19 December 2026 seven landscapes between them; before, the
// four real shots were all on Redwood Coast, seed overhaul, hole 1, kept as
// RED for the bitrate sample).
const ONE = {players: [{name: 'Alex', profile: 'pfair', team: 'A', hand: 'RH'}], mode: 'stroke', tee: 'blue'};
const GROUP = {players: [{name: 'Alex', profile: 'pfair', team: 'A', hand: 'RH'}, {name: 'Sam', profile: 'psam', team: 'A', hand: 'RH'}, {name: 'Jordan', profile: 'pjo', team: 'B', hand: 'LH'}], mode: 'stroke', tee: 'blue'};
const RED = {biome: 'redwood', seed: 'overhaul', hole: 0};
export const CLIPS = [
 // ---- what the game gained in 1.0 (piece 5: the shot's moments, the hole's
 // introduction, the Flyover)
 // RETAKEN 19 DECEMBER 2026 on other landscapes and times of day (the owner:
 // "Retake the feature clips on other landscapes", "get some varied time of
 // day in there too"): seven of the nine sat on Redwood Coast and Desert
 // Mountain. No introduction or Flyover flies a hole a landscape flight
 // (part B) already flies.
 // California Coast's BLUFF hole 5 (media-set.mjs's runner-up: the clifftop
 // and the Pacific), free since the Flyover moved; a light wind, as a round has.
 {name: 'hole-introduction', biome: 'calcoast', seed: 'BLUFF', hole: 4, when: 'afternoon', wind: 6, intro: true, ui: true},
 // BISON hole 8, a long par 4 past the barn; the landscape flight is hole 7.
 {name: 'hole-flyover', biome: 'prairie', seed: 'BISON', hole: 7, when: 'golden', flyover: true},
 {name: 'bunker-shot', biome: 'flpalms', seed: 'HIBISCUS', hole: 1, when: 'noon', seconds: 6, cam: {distance: 5, height: 1.9}, play: {spot: 'bunker', club: 'sand', launch: {speed: 17.5, vla: 38, spin: 7000, spinAxis: 0}}},
 // EGRET, not media-set.mjs's MARSH: MARSH's only ponds in play are on holes
 // 5 and 6, both struck from rough, the pond 60 m and more off the hole's
 // line; hole 5 was previewed and worked (from tall grass, the water far
 // off), but EGRET hole 5's is from fairway beside a green and bunker.
 {name: 'water-splash', biome: 'lowgulf', seed: 'EGRET', hole: 4, when: 'afternoon', seconds: 7, cam: {distance: 7, height: 2.6}, play: {spot: 'pond', share: .25, approach: 60, club: 'wedge', launch: {speed: 30, vla: 30, spin: 9000, spinAxis: 0}}},
 // Morning at 8.4, the sun 32 degrees up (afternoon's height on the morning
 // side): at `morning` (18 degrees, 7.3) the woods' mist greyed the hole and
 // the ball sat in a tree's shadow (hole 3 first; hole 5 at 7.3 previewed too).
 {name: 'iron-divot', biome: 'northwoods', seed: 'BIRCH', hole: 4, hour: 8.4, seconds: 8, cam: {distance: 4, height: 1.4, offset: -1.6}, play: {spot: 'iron', club: 'iron7', launch: {speed: 48, vla: 18, spin: 6500, spinAxis: 0}}},
 // The game's putt camera eases in as the ball nears the cup (camera.js
 // puttChasePose); 1.2 s after the drop the hole's summary flight begins, so
 // the clip ends before it. Afternoon, not golden hour (asked for): at golden
 // hour the ball wore its glow (a green blob over the cup) and the putt looked
 // into a hazy low sun, the green dark olive. The ball runs round the lip
 // and drops at about 5.1 s; 6 s leaves 0.9 s of the cup (5.4, Redwood
 // Coast's length, ended 0.3 s after the drop).
 {name: 'putt-drops', biome: 'seaside', seed: 'MARRAM', hole: 3, when: 'afternoon', seconds: 6, play: {spot: 'putt', club: 'putter', launch: {speed: 3.37, vla: 0, spin: 0, spinAxis: 0}}},
 // ---- the three feature clips of the 0.9.8 site, retaken on current code
 // 8.5 s: at 7 s (the old length) the ball had only just landed.
 {name: 'desert-mountain-tee-shot', biome: 'dmountain', seed: 'FAIRWAY', hole: 1, hour: 10.5, seconds: 8.5,
  shot: {speed: 67, vla: 11.5, hla: .5, spin: 2700, spinAxis: -2}},
 // The old keys (an arc round hole 2's green at 100-110 m) now look through
 // a tree at the green for most of the clip: the hole's own sweep instead,
 // tee to green under the lights (part B's flight, below).
 {name: 'night-floodlit', biome: 'parkland', seed: 'FAIRWAY', hole: 1, hour: 21.5, flood: true, seconds: 12, sweep: true},
 // A drive with the round screen on -- the meter, the golfer chips, the shot
 // flying and the shot card coming up over its apex. The whole page is
 // recorded (the interface is not on the canvas). It must not end before the
 // shot card is up (docs/CAPTURE.md, *Picking and checking*).
 // Hawaiian Resort hole 1 at 8 mph (the shot card up from about 12 s; the
 // drive ends in the semi-rough right of the fairway): the screen reads TEE
 // BOX there. Hole 8 was previewed and its tee read ROUGH, the ball speed cut
 // (seen on holes reached with lab.hole; not looked into); hole 2 has a cook
 // pine 7 m from the tee.
 {name: 'round-screen-drive', biome: 'hiresort', seed: 'LAGOON', hole: 0, when: 'noon', wind: 8, seconds: 15, ui: true, group: true,
  shot: {speed: 67, vla: 11.5, hla: .5, spin: 2700, spinAxis: -2}},
];

// ------------------------------------------------------------ spots, in Node
// In the hole's own frame (tee at 0, 0; along is z), the frame __play and
// lab.state() use.
const worlds = new Map();
// `wind` (mph, the course's own direction): only the clips with no searched
// shot have it (the introduction, the round-screen drive); a searched shot
// stays at 0 so it repeats. The generator's world is the same either way.
const courseOf = s => ({biome: s.biome, holes: 9, seed: s.seed, wind: s.wind ?? 0, ...(s.season ? {season: s.season} : {})});
const worldOf = s => { const c = {...courseOf(s), wind: 0}, k = JSON.stringify(c); if (!worlds.has(k)) worlds.set(k, generateWorld({...DEFAULT_COURSE, season: 'summer', ...c})); return worlds.get(k); };
const ringIs = (h, x, z, r, s) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => h.surface(x + a, z + b) === s);
const r2 = v => +v.toFixed(2);
function spotFor(s) {
 const h = worldOf(s).holes[s.hole], pin = {x: h.pin.x, z: h.pin.z}, toPin = p => Math.hypot(p.x - pin.x, p.z - pin.z);
 const kind = s.play.spot;
 if (kind === 'bunker') {
  // The greenside bunker nearest the pin with sand 1.5 m round its middle
  // (moments.mjs findSpots).
  const b = h.bunkers.filter(b => b.greenSide && ringIs(h, b.x, b.z, 1.5, 'sand')).sort((a, b) => toPin(a) - toPin(b))[0];
  if (!b) throw Error(`${s.name}: no greenside bunker with sand 1.5 m round on hole ${s.hole + 1}`);
  return {from: {x: r2(b.x), z: r2(b.z)}, aimAt: pin, lie: 'sand', want: 'out of the sand onto the green, near the pin'};
 }
 if (kind === 'pond') {
  // A pond in play (water 3 m round, 60 m or more out, short of the green),
  // the spot moved from its middle toward the tee (a fountain may stand in
  // the middle), struck from the tee.
  const p = h.ponds.filter(p => ringIs(h, p.x, p.z, 3, 'water') && p.z >= 60 && p.z < h.length - 25).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0];
  if (!p) throw Error(`${s.name}: no pond in play on hole ${s.hole + 1}`);
  // `share`: how far toward the tee, as a share of the pond's smaller radius
  // (the bank is at 1; 0.5 lands near it, 0.25 in open water).
  let at = {x: p.x, z: p.z};
  for (const share of s.play.share ? [s.play.share, .2, .15] : [.5, .4, .3, .2]) {
   const l = Math.hypot(h.tee.x - p.x, h.tee.z - p.z) || 1, r = Math.min(p.rx, p.rz) * share;
   const q = {x: p.x + (h.tee.x - p.x) / l * r, z: p.z + (h.tee.z - p.z) / l * r};
   if (ringIs(h, q.x, q.z, 3, 'water')) { at = q; break; }
  }
  // `approach`: struck from that many metres short of the spot on the line
  // from the tee, from short grass (fairway, else semi or rough 2 m round),
  // so the follow camera sees the landing from near (from the tee it was
  // 60 m off behind trees; the TV camera looked at the treetops).
  if (s.play.approach) {
   // ...and no tree's crown within 3 m of the straight line to the water (a
   // pitch from 60 m went through a crown on the way, 18 December 2026).
   const trees = worldOf(s).trees.map(t => ({...h.toLocal({x: t.x, z: t.z}), r: t.r}));
   const clear = q => { const L = Math.hypot(at.x - q.x, at.z - q.z), dx = (at.x - q.x) / L, dz = (at.z - q.z) / L;
    return trees.every(t => { const a = (t.x - q.x) * dx + (t.z - q.z) * dz; if (a < -3 || a > L + 3) return true; return Math.abs((t.x - q.x) * dz - (t.z - q.z) * dx) > t.r + 3; }); };
   const L = Math.hypot(at.x - h.tee.x, at.z - h.tee.z), base = Math.atan2(h.tee.x - at.x, h.tee.z - at.z);
   for (const kind of ['fairway', 'semi', 'rough']) for (let d = s.play.approach; d <= s.play.approach + 25; d += 1) for (const turn of [0, 5, -5, 10, -10, 15, -15, 20, -20]) {
    const t = base + turn * Math.PI / 180, q = {x: at.x + Math.sin(t) * d, z: at.z + Math.cos(t) * d};
    if (ringIs(h, q.x, q.z, 2, kind) && clear(q)) return {from: {x: r2(q.x), z: r2(q.z)}, aimAt: {x: r2(at.x), z: r2(at.z)}, lie: kind, want: 'into the pond'};
   }
   throw Error(`${s.name}: no short grass with a clear line ${s.play.approach}-${s.play.approach + 25} m short of the pond`);
  }
  return {from: null, aimAt: {x: r2(at.x), z: r2(at.z)}, lie: 'tee', want: 'into the pond'};
 }
 if (kind === 'iron') {
  const line = []; for (let z = h.fairwayStart ?? 60; z <= h.length - 20; z += 2) { const p = {x: h.center(z), z}; if (ringIs(h, p.x, p.z, 2, 'fairway')) line.push(p); }
  const p = line.filter(p => toPin(p) >= 120 && toPin(p) <= 155).sort((a, b) => Math.abs(toPin(a) - 140) - Math.abs(toPin(b) - 140))[0];
  if (!p) throw Error(`${s.name}: no fairway 120-155 m from the pin on hole ${s.hole + 1}`);
  return {from: {x: r2(p.x), z: r2(p.z)}, aimAt: pin, lie: 'fairway', want: 'onto the green'};
 }
 if (kind === 'putt') {
  // 5 m from the pin, green all the way and 0.75 m round the ball (else the
  // game reads fringe and the approach camera films it: moments.mjs findCup),
  // where the green is lowest, so the putt is uphill.
  const lineIs = (a, b) => { const L = Math.hypot(b.x - a.x, b.z - a.z); for (let t = 0; t <= L; t += .25) if (h.surface(a.x + (b.x - a.x) * t / L, a.z + (b.z - a.z) * t / L) !== 'green') return false; return true; };
  const a = [];
  for (let k = 0; k < 72; k++) { const t = k * Math.PI / 36, p = {x: pin.x + Math.sin(t) * 5, z: pin.z + Math.cos(t) * 5}; if (lineIs(pin, p) && ringIs(h, p.x, p.z, .75, 'green')) a.push({...p, y: h.height(p.x, p.z)}); }
  a.sort((p, q) => p.y - q.y);
  if (!a[0]) throw Error(`${s.name}: no putt 5 m out with green round it on hole ${s.hole + 1}`);
  return {from: {x: r2(a[0].x), z: r2(a[0].z)}, aimAt: pin, lie: 'green', want: 'holed'};
 }
 throw Error(`unknown spot ${kind}`);
}
// Whether a struck result is what the clip is for.
const PASSES = {
 bunker: (r, sp) => r.onGreen && r.toTarget < 3,
 pond: (r, sp) => r.hazard === 'Water' && r.toTarget < 6,
 iron: (r, sp) => r.onGreen && r.toTarget < 12,
 putt: r => r.holed,
};

// ------------------------------------------------------------ the page side
// The page's timers and CSS animations on the stepped clock (see the top).
// Run in the page once the game is up; wraps __vclock.advance and stop.
function clockEverything() {
 const vc = window.__vclock; if (!vc || vc.__everything) return; vc.__everything = true;
 const realSet = window.setTimeout.bind(window), realClear = window.clearTimeout.bind(window);
 // record.mjs waits on the encoders with this one: nothing steps the clock then.
 window.__realSetTimeout = realSet;
 const due = new Map(), moved = new Map(); let next = 5e6;
 window.setTimeout = (fn, ms, ...a) => { if (!vc.on || typeof fn !== 'function') return realSet(fn, ms, ...a); const id = next++; due.set(id, {at: vc.now + Math.max(0, Number(ms) || 0), fn, a}); return id; };
 window.clearTimeout = id => { if (due.delete(id)) return; if (moved.has(id)) { realClear(moved.get(id)); moved.delete(id); return; } realClear(id); };
 const advance = vc.advance, stop = vc.stop, held = new Map();
 vc.advance = ms => {
  advance(ms);
  for (let guard = 0; guard < 1000; guard++) {
   let pick = null; for (const e of due) if (e[1].at <= vc.now && (!pick || e[1].at < pick[1].at)) pick = e;
   if (!pick) break;
   due.delete(pick[0]);
   try { pick[1].fn(...pick[1].a); } catch (e) { console.error('timer: ' + (e && e.message)); }
  }
  // Every animation and transition held at the stepped clock's time since it
  // was first seen (one already running keeps the progress it had).
  for (const a of document.getAnimations()) {
   if (!held.has(a)) held.set(a, vc.now - ms - (Number(a.currentTime) || 0));
   a.pause();
   const end = a.effect?.getComputedTiming?.().endTime;
   a.currentTime = Math.max(0, Math.min(vc.now - held.get(a), Number.isFinite(end) ? end : Infinity));
  }
 };
 vc.stop = () => { const now = vc.now; stop(); for (const [id, t] of [...due]) { due.delete(id); moved.set(id, realSet(t.fn, Math.max(0, t.at - now), ...t.a)); } for (const a of held.keys()) { try { a.play(); } catch {} } held.clear(); };
}
const setClub = (page, v) => page.evaluate(v => { const s = document.getElementById('club'); if (![...s.options].some(o => o.value === v)) return null; s.value = v; s.dispatchEvent(new Event('change', {bubbles: true})); return s.value; }, v);
const forecastAway = page => page.evaluate(() => { const f = document.getElementById('forecastCard'); if (f && !f.hidden) { f.click(); return true; } return false; });
const aimOf = (from, to) => Math.atan2(to.x - from.x, to.z - from.z) * 180 / Math.PI;
// The course on, the hole reached, checked against the generator's pin.
async function startCourse(page, s, group) {
 await page.evaluate(([c, g]) => window.lab.course(c, g), [courseOf(s), group]);
 await page.waitForFunction(() => document.getElementById('generating')?.hidden !== false, null, {timeout: 120000});
 if (s.hole) await page.evaluate(n => window.lab.hole(n), s.hole);
 await page.waitForFunction(() => document.getElementById('generating')?.hidden !== false && window.lab.state().pinAt, null, {timeout: 120000});
 const pin = worldOf(s).holes[s.hole].pin, st = await page.evaluate(() => window.lab.state());
 if (st.turn?.hole !== s.hole && st.turn) throw Error(`${s.name}: on hole ${st.turn?.hole + 1}, not ${s.hole + 1}`);
 if (Math.hypot(st.pinAt.x - pin.x, st.pinAt.z - pin.z) > 1) throw Error(`${s.name}: the pin is at ${JSON.stringify(st.pinAt)}, the generator's at ${JSON.stringify({x: pin.x, z: pin.z})} (not the generator's course: rebuild the capture build?)`);
 // STEADY AIR: with weather on, each stroke's wind and the turf come from the
 // stroke's key (hole, seat, stroke number), so the search page's third try
 // and the 4K page's first stroke flew the same launch 6 m apart (seen 18
 // December 2026). 'steady' takes the key away, as a round that never had one.
 const weather = await page.evaluate(() => window.lab.weather?.('steady'));
 const w = await page.evaluate(() => window.lab.wind?.());
 return {wind: w?.wind ?? null, weather};
}
// Put the ball at `from` (null: where it is) aimed at `to`, the club in hand.
async function address(page, sp, club) {
 const at = sp.from ?? await page.evaluate(() => window.lab.state().ballAt);
 await page.evaluate(([b, a]) => window.__play(b, a), [at, aimOf(at, sp.aimAt)]);
 // The club AFTER the ball is put down: __play sets the turn up, and that
 // picks the club for the lie and distance (a 9 iron asked for from the tee
 // was struck as the driver, 18 December 2026).
 if (!await setClub(page, club)) throw Error(`no ${club} in the bag`);
 // And the club change put the aim back on the hole's line (followClub), so
 // the aim is set again as a player sets it, by a click on the corner map at
 // the target (main.js setAimPoint: exact to the map's pixel; the launch's
 // hla makes up the rest). The map must be on screen: before the interface
 // is hidden (moments.mjs aimOnMap).
 await page.waitForFunction(() => { const c = document.getElementById('map'); return c?.mapTransform && c.getBoundingClientRect().width > 0; }, null, {timeout: 15000}).catch(() => {});
 const clicked = await page.evaluate(at => {
  const c = document.getElementById('map'), m = c?.mapTransform, r = c?.getBoundingClientRect();
  if (!m || !r?.width) return {error: 'no map on screen to aim with'};
  if (m.full) return {error: 'the big map is open, which does not aim'};
  const px = m.w / 2 + (m.cx - at.x) * m.scale, py = m.h / 2 + (m.cz - at.z) * m.scale;
  c.dispatchEvent(new MouseEvent('click', {bubbles: true, clientX: r.left + px * r.width / c.width, clientY: r.top + py * r.height / c.height}));
  return {ok: true};
 }, sp.aimAt);
 if (clicked.error) throw Error(`aiming at ${JSON.stringify(sp.aimAt)}: ${clicked.error}`);
 return at;
}
// Strike and read the result at once (it is worked out at the strike).
const strike = (page, l, target, aim) => page.evaluate(([l, T, aim]) => {
 const ok = window.__takeShot(l); if (!ok) return {taken: false};
 // Along and to the side of the line to the target (`aim`). The game's own
 // aim (lastShot.aim) may differ: a club chosen in the bag puts the aim back
 // to the hole's (main.js followClub), and the launch's hla makes up the rest.
 const s = window.__lastShot(), r = s.result, e = r.end, a = Number.isFinite(s.aim) ? s.aim : aim, u = {x: Math.sin(aim * Math.PI / 180), z: Math.cos(aim * Math.PI / 180)};
 const dx = e.x - T.x, dz = e.z - T.z;
 return {taken: true, end: {x: +e.x.toFixed(2), z: +e.z.toFixed(2)}, along: dx * u.x + dz * u.z, side: dx * u.z - dz * u.x, toTarget: Math.hypot(dx, dz), holed: !!r.holed, onGreen: !!r.onGreen, hazard: r.hazard || null,
  carry: +(r.carry || 0).toFixed(1), speedFlown: s.shot.speed, club: s.club, aim: +a.toFixed(3), contacts: (r.contacts || []).map(c => c.what ?? c.kind ?? c.type).slice(0, 6)};
}, [l, target, aim]);

// THE LAUNCH, FOUND (see `play` at the top).
// EACH TRY ON A FRESH PAGE (18 December 2026): struck again on one page, the
// same launch from the same spot ended 6 m from where the first stroke on a
// fresh hole put it (the 4K page's), with the weather off and no wind: what
// earlier tries leave on the hole (marks, the stroke count) moves the next.
// So every try is the first stroke on a freshly started course, as the 4K
// page's is. A Low page loads in a few seconds.
async function findLaunch(b, s, sp, size) {
 let l = {...s.play.launch, hla: 0}, tries = [], prev = null;
 for (let k = 0; k < 12; k++) {
  // The SAME page size and density as the recording page: the aim is a
  // click on the corner map, and the map's size and pixels set where the
  // click lands (a search on a 1280x720 page aimed 0.7 m off the 4K page's
  // at 140 m, 18 December 2026). At 640x360 the map is not shown at all.
  const p = await openGame(b, {...size, quality: 'low'});
  let r, from, aim;
  try {
   const air = await startCourse(p, s, ONE);
   if (air.wind) throw Error(`${s.name}: the lab course has wind ${air.wind}, asked for none`);
   if (!k) console.log(`  air: wind ${air.wind}, weather ${JSON.stringify(air.weather)}`);
   await forecastAway(p);
   from = await address(p, sp, s.play.club); aim = aimOf(from, sp.aimAt);
   await p.waitForFunction(() => window.lab.state().canSwing, null, {timeout: 20000}).catch(() => {});
   r = await strike(p, l, sp.aimAt, aim);
  } finally { await p.context().close(); }
  if (!r.taken) throw Error(`${s.name}: the game would not take the shot (try ${k + 1})`);
  tries.push({launch: {...l}, ...r});
  console.log(`  try ${k + 1}: speed ${l.speed.toFixed(2)} hla ${l.hla.toFixed(2)} -> ${r.along.toFixed(2)} m ${r.along > 0 ? 'past' : 'short'}, ${r.side.toFixed(2)} m to the side${r.holed ? ', HOLED' : ''}${r.onGreen ? ', on the green' : ''}${r.hazard ? ', ' + r.hazard : ''}${r.contacts.length ? ` (${r.contacts.join(', ')})` : ''}`);
  if (PASSES[s.play.spot](r, sp)) return {launch: l, result: r, from, aim, tries};
  {
   // Secant steps on speed (along) and on the line (side); the first step a guess.
   const next = {...l};
   if (!prev || Math.abs(r.along - prev.r.along) < 1e-3 || l.speed === prev.l.speed) next.speed = l.speed * (1 - Math.max(-.25, Math.min(.25, r.along / Math.max(3, Math.hypot(sp.aimAt.x - from.x, sp.aimAt.z - from.z)))));
   else next.speed = l.speed - r.along * (l.speed - prev.l.speed) / (r.along - prev.r.along);
   // hla turns the ball toward -x of the line: one degree moves it about
   // the distance x pi/180 the other way.
   if (!prev || Math.abs(r.side - prev.r.side) < 1e-3 || l.hla === prev.l.hla) next.hla = l.hla + (Math.abs(r.side) > .02 ? r.side / (Math.max(2, Math.hypot(r.end.x - from.x, r.end.z - from.z)) * Math.PI / 180) : 0);
   else next.hla = l.hla - r.side * (l.hla - prev.l.hla) / (r.side - prev.r.side);
   next.speed = Math.max(.5, Math.min(90, next.speed)); next.hla = Math.max(-8, Math.min(8, next.hla));
   next.speed = +next.speed.toFixed(3); next.hla = +next.hla.toFixed(3);
   prev = {l, r}; l = next;
  }
 }
 throw Error(`${s.name}: no launch found in 12 tries (${sp.want})`);
}

// ------------------------------------------------------------ the camera path
// THE PATH (fixed 19 October 2026 -- every flyover until then shook). The
// keyed poses are placed through lab.camera, but the pose is read back from
// the camera itself, never from what lab.camera RETURNS: that is rounded to
// 0.1 m and 0.1 degree for reading, and a path built from rounded poses turns
// in a stop-start rhythm (docs/CAPTURE.md *Traps*). Then every channel is
// smoothed, the height kept clear of the ground by pushing the curve up and
// smoothing again rather than by a hard floor, and the frames are interpolated
// with a Catmull-Rom curve, so speed never jumps from one sample to the next.
const keyedPath = (p, s) => p.evaluate(([s]) => {
 const N = 240, lerp = (a, b, t) => a + (b - a) * t, poses = [], v = window.__view;
 const at = t => { const k = s.keys, f = t * (k.length - 1), i = Math.min(k.length - 2, Math.floor(f)), u = f - i, o = {};
  for (const key of new Set([...Object.keys(k[i]), ...Object.keys(k[i + 1])])) o[key] = typeof k[i][key] === 'number' ? lerp(k[i][key], k[i + 1][key], u) : k[i][key];
  return o; };
 for (let i = 0; i <= N; i++) {
  window.lab.camera(at(i / N));
  poses.push({x: v.targetPos.x, y: v.targetPos.y, z: v.targetPos.z, yaw: v.freeYaw, pitch: v.freePitch});
 }
 for (let i = 1; i <= N; i++) { while (poses[i].yaw - poses[i - 1].yaw > Math.PI) poses[i].yaw -= 2 * Math.PI; while (poses[i].yaw - poses[i - 1].yaw < -Math.PI) poses[i].yaw += 2 * Math.PI; }
 const smooth = (key, r) => { const a = poses.map(q => q[key]);
  for (let i = 0; i <= N; i++) { let sum = 0, n = 0; for (let j = Math.max(0, i - r); j <= Math.min(N, i + r); j++) { sum += a[j]; n++; } poses[i][key] = sum / n; } };
 const floor = poses.map(q => q.y - 3);
 for (let pass = 0; pass < 3; pass++) smooth('y', 20);
 for (let pass = 0; pass < 4; pass++) { for (let i = 0; i <= N; i++) poses[i].y = Math.max(poses[i].y, floor[i]); smooth('y', 10); }
 for (const key of ['x', 'z', 'yaw', 'pitch']) for (let pass = 0; pass < 2; pass++) smooth(key, 6);
 window.__path = poses;
 const cr = (p0, p1, p2, p3, u) => .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
 window.__poseAt = t => {
  const e = t * t * (3 - 2 * t) * .3 + t * .7, f = e * N, i = Math.min(N - 1, Math.floor(f)), u = f - i;
  const P = j => poses[Math.max(0, Math.min(N, j))], C = k => cr(P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k], u);
  v.placeCamera({x: C('x'), y: C('y'), z: C('z')}, C('yaw'), C('pitch'));
 };
 window.__poseAt(0);
}, [s]);

// ------------------------------------------------------------ one clip
function outputsFor(name) {
 if (PREVIEW) return {outputs: [{kind: 'webm', codec: 'vp09.00.40.08', width: 1280, height: 720, bitrate: 6e6}], files: [`${OUT}/preview/${name}.webm`]};
 return {outputs: [MASTER, WEB4K, WEB], files: [`${OUT}/master/${name}.mp4`, `${OUT}/${name}-4k.webm`, `${OUT}/${name}.webm`]};
}
async function recordClip(b, s) {
 const t0 = Date.now(), rec = {name: s.name, biome: s.biome, seed: s.seed, hole: s.hole + 1, built: fs.statSync('bench/shots/dist-exp/index.html').mtime.toISOString(), preview: PREVIEW, started: new Date().toISOString()};
 const fps = PREVIEW ? 30 : 60;
 let found = null, sp = null;
 if (s.play) {
  sp = spotFor(s);
  rec.spot = sp;
  console.log(`${s.name}: ${s.biome} ${s.seed} hole ${s.hole + 1}, ${s.play.spot} at ${JSON.stringify(sp.from ?? 'the tee')}, aimed at ${JSON.stringify(sp.aimAt)}: finding the launch (${sp.want})`);
  found = await findLaunch(b, s, sp, PREVIEW ? {width: 1280, height: 720, density: 1} : {width: 1920, height: 1080, density: 2});
  rec.found = {launch: found.launch, result: found.result, tries: found.tries.length};
  console.log(`  found: ${JSON.stringify(found.launch)} after ${found.tries.length} tries`);
 }
 console.log(`${s.name}: card ${gpuGate()}% before`);
 const p = await openGame(b, PREVIEW ? {width: 1280, height: 720, density: 1, virtualClock: true, holeIntro: !!s.intro} : {width: 1920, height: 1080, density: 2, virtualClock: true, holeIntro: !!s.intro});
 try {
  await p.evaluate(clockEverything);
  await startCourse(p, s, s.group ? GROUP : ONE);
  if (s.intro) {
   // The first introduction (the round's start) runs out on the real clock;
   // the recorded one is started fresh below, its card coming in.
   for (let i = 0; i < 300; i++) { await forecastAway(p); const st = await p.evaluate(() => window.lab.introState()); if (st.state === 'idle' && i > 5) break; await p.waitForTimeout(100); }
  } else await p.waitForTimeout(s.play ? 2000 : 9000);
  await forecastAway(p);
  await p.evaluate(([s]) => {
   const v = window.__view; v.daylight.hour = s.at; v.daylight.rate = 0;
   if (s.flood) v.setFloodlights(true);
   // The green's slope grid is a putting aid drawn on the course: off for
   // the clips without the interface (it showed on the Flyover's green).
   if (!s.ui) { Object.assign(v.config, {greenGrid: false, greenFlow: false, greenHeat: false}); v.setGreenReading?.(); }
   // A camera flight hides the ball as well: at dusk the glow ball is a bright dot on the tee.
   if (!s.ui && !s.intro) for (const o of [v.aimLine, v.aimRing, v.ballRing, v.aimPath, ...(s.shot || s.play || s.flyover ? [] : [v.ball, v.ballHalo])]) if (o) o.visible = false;
  }, [{...s, at: s.hour ?? hourFor(s.biome, s.when)}]);
  if (s.keys) await keyedPath(p, s);
  let from = null;
  if (s.play) {
   // The player camera as a player may set it (Camera settings: height and
   // distance behind the ball; the default is the broadcast rig, 9 m up and
   // 23 m back, where a bunker's fan of sand is a speck), and the green's
   // slope grid off (it is a putting aid, not the moment).
   await p.evaluate(([cam]) => { const v = window.__view; Object.assign(v.config, cam || {}, {greenGrid: false, greenFlow: false, greenHeat: false}); v.setGreenReading?.(); }, [s.cam]);
   from = await address(p, sp, s.play.club);
   await p.evaluate(() => window.lab.view('player'));
   // Again after the view is chosen, and the ball put down again so the
   // camera is placed with it.
   await p.evaluate(([cam]) => Object.assign(window.__view.config, cam || {}), [s.cam]);
   await address(p, sp, s.play.club);
   rec.camera = await p.evaluate(() => { const c = window.__view.config; return {mode: c.mode, distance: c.distance, height: c.height, offset: c.offset, fov: c.fov, shotCamera: c.shotCamera}; });
   await p.waitForTimeout(3500);
   await p.evaluate(() => { const v = window.__view; for (const o of [v.aimLine, v.aimRing, v.ballRing, v.aimPath]) if (o) o.visible = false; });
  }
  // The interface hidden only now: a real shot is aimed on the corner map.
  if (!s.ui) await p.addStyleTag({content: HIDE_HUD + '#swingPad{display:none!important}'});
  let sweepS = 0;
  if (s.sweep) {
   // The game's sweep of the hole, held at its start (see part B below).
   const st = await p.evaluate(() => window.lab.flyover({at: 0}));
   if (!st?.on || !(st.sweepSeconds > 0)) throw Error(`${s.name}: the Flyover would not start (${JSON.stringify(st)})`);
   sweepS = st.sweepSeconds; rec.sweep = st;
  }
  await p.waitForTimeout(s.flood ? 4000 : 1500);
  if (!PREVIEW) await assertUltra(p, 2);
  if (!PREVIEW && !s.intro) await save(p, [{file: `${OUT}/${s.name}-4k.jpg`, width: 3840, quality: .9}, {file: `${OUT}/${s.name}.jpg`, width: 1920, quality: .88}]);
  const {outputs, files} = outputsFor(s.name);
  // When the moment is struck, and how long the clip runs.
  const pre = s.play ? .6 : .9, shotAt = Math.round(pre * fps);
  let seconds = s.seconds, struck = null, introInfo = null, flyInfo = null;
  if (s.intro) {
   // A fresh introduction on this hole: its card comes in on the stepped clock.
   introInfo = await p.evaluate(() => { window.__vclock.start(); window.lab.intro({at: 0}); return window.lab.intro(null); });
   if (introInfo.state === 'idle' || !introInfo.seconds) throw Error(`${s.name}: the introduction did not start (${JSON.stringify(introInfo)})`);
   seconds = s.seconds ?? Math.ceil((introInfo.seconds + 1 + 1.5) * 10) / 10;
   rec.intro = introInfo;
  }
  if (s.flyover) {
   await p.evaluate(() => document.activeElement?.blur?.());
   await p.keyboard.press('t');
   await p.waitForFunction(() => document.getElementById('toolsTray')?.hidden === false, null, {timeout: 5000}).catch(() => { throw Error('T did not open Tools & settings'); });
   flyInfo = await p.evaluate(() => { const row = document.getElementById('holeFlyover'); if (!row) return null; window.__vclock.start(); row.click(); return window.lab.flyoverState(); });
   if (!flyInfo?.on) throw Error(`${s.name}: the Tools tab's Hole flyover did not start (${JSON.stringify(flyInfo)})`);
   // The sweep, then about 2 s back to the ball and half a second at rest
   // (4 s, menu-pass.mjs's, left 3 s of the address view on a short hole).
   seconds = s.seconds ?? Math.ceil((flyInfo.duration + 2.6) * 10) / 10;
   rec.flyover = flyInfo;
  }
  const step = async i => {
   if (s.keys) await p.evaluate(t => window.__poseAt(t), i / (Math.round(seconds * fps) - 1));
   if (s.sweep) { const t = i / (Math.round(seconds * fps) - 1), e = t * t * (3 - 2 * t) * .3 + t * .7; await p.evaluate(a => window.lab.flyover({at: a}), sweepS * e); }
   if (s.shot && i === Math.round(54 * fps / 60)) {
    // Struck, and what it did kept in the clip's record (the wind it flew in,
    // where it ended), so "in play" is read, not guessed from frames.
    struck = await p.evaluate(shot => { const ok = window.__takeShot(shot), l = ok && window.__lastShot(), r = l?.result, w = window.lab.wind?.();
     return {taken: !!ok, club: l?.club, carry: r ? +(r.carry || 0).toFixed(1) : null, end: r?.end ? {x: +r.end.x.toFixed(2), z: +r.end.z.toFixed(2)} : null, hazard: r?.hazard || null, onGreen: !!r?.onGreen, lie: r?.lie ?? r?.surface ?? null, flownWind: l?.flownWind ?? null, wind: w ? {shown: w.shown, course: w.course} : null}; }, s.shot);
    if (!struck.taken) throw Error(`${s.name}: the game would not take the tee shot`);
   }
   if (s.play && i === shotAt) {
    struck = await strike(p, found.launch, sp.aimAt, aimOf(from, sp.aimAt));
    if (!struck.taken) throw Error(`${s.name}: the game would not take the shot on the 4K page`);
    if (struck.club !== found.result.club) throw Error(`${s.name}: struck with the ${struck.club} on the 4K page, the ${found.result.club} in the search`);
    // And it must still do what the clip is for (a putt 7 cm from the cup
    // passed the 0.2 m test and was not holed, 18 December 2026).
    if (!PASSES[s.play.spot](struck, sp)) throw Error(`${s.name}: the 4K page's shot did not do what the clip is for (${sp.want}): ${JSON.stringify(struck)}`);
    if (Math.hypot(struck.end.x - found.result.end.x, struck.end.z - found.result.end.z) > .2) throw Error(`${s.name}: the 4K page's shot ended at ${JSON.stringify(struck.end)}, the search's at ${JSON.stringify(found.result.end)}: not the same shot`);
   }
  };
  const out = await (s.ui ? recordPage : recordCanvas)(p, {seconds, fps, outputs, files, step, stopClock: !(s.play?.spot === 'putt')});
  rec.seconds = seconds; rec.struck = struck;
  if (s.flyover) rec.flyoverEnd = await p.evaluate(() => window.lab.flyoverState()).catch(() => null);
  if (s.intro) rec.introEnd = await p.evaluate(() => window.lab.introState()).catch(() => null);
  rec.errors = p.errors.slice(0, 5);
  // The introduction's poster: a frame of the master a third into the sweep,
  // the card up (before it starts there is nothing to picture).
  if (s.intro && !PREVIEW) rec.poster = await posterFrom(b, files[0], introInfo.seconds / 3, s.name);
  const checked = await checkVideos(b, files);
  rec.files = files.map((f, i) => ({file: path.relative(OUT, f).replace(/\\/g, '/'), ...probe(fs.readFileSync(f)), plays: checked[i]}));
  rec.minutes = +((Date.now() - t0) / 60000).toFixed(1);
  console.log(`  ${out.map(o => `${o.file.split('/').slice(-2).join('/')} ${o.frames} frames ${o.mb.toFixed(1)} MB`).join('; ')}`);
  console.log(`  plays: ${checked.join('; ')} -- ${rec.minutes} min${p.errors.length ? ' errors: ' + p.errors.slice(0, 2).join(' | ') : ''}`);
  if (struck) console.log(`  the shot: ${JSON.stringify(struck)}`);
  fs.mkdirSync(PREVIEW ? `${OUT}/preview` : OUT, {recursive: true});
  fs.writeFileSync(`${PREVIEW ? `${OUT}/preview` : OUT}/${s.name}.json`, JSON.stringify(rec, null, 1));
  return rec;
 } finally { await Promise.race([p.context().close().catch(() => {}), new Promise(r => setTimeout(r, 20000))]); }
}

// A poster taken from a recorded master (gifs.mjs decodeFrames), 3840 and
// 1920 wide, as JPEGs encoded by the browser.
async function posterFrom(b, master, at, name) {
 const {decodeFrames} = await import('./gifs.mjs');
 const info = probe(fs.readFileSync(master)), i = Math.round(at * info.fps), page = await b.newPage(), out = [];
 for (const [w, file, q] of [[3840, `${OUT}/${name}-4k.jpg`, .9], [1920, `${OUT}/${name}.jpg`, .88]]) {
  let got = null;
  await decodeFrames(b, master, {want: [i], width: w, onFrame: (_, rgba, fw, fh) => { got = {rgba, fw, fh}; }});
  const jpg = await page.evaluate(async ([b64, w, h, q]) => { const d = Uint8ClampedArray.from(atob(b64), c => c.charCodeAt(0)); const c = new OffscreenCanvas(w, h); c.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0); const blob = await c.convertToBlob({type: 'image/jpeg', quality: q}); const u8 = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000)); return btoa(s); }, [got.rgba.toString('base64'), got.fw, got.fh, q]);
  fs.writeFileSync(file, Buffer.from(jpg, 'base64')); out.push(path.basename(file));
 }
 await page.close();
 return {frame: i, files: out};
}

// ------------------------------------------------------------ the bitrate test
// One clip's canvas recorded once into the master and the 4K web copy at
// three bitrates (16, 24, 32 Mbit/s), to pick the web copy's (gifs.mjs
// decodeFrames compares frames afterwards).
async function bitrateTest(b, s) {
 const p = await openGame(b, {width: 1920, height: 1080, density: 2, virtualClock: true});
 try {
  await p.evaluate(clockEverything);
  await startCourse(p, s, ONE);
  await p.waitForTimeout(6000);
  await p.addStyleTag({content: HIDE_HUD});
  await p.evaluate(([s]) => { const v = window.__view; v.daylight.hour = s.at; v.daylight.rate = 0; for (const o of [v.aimLine, v.aimRing, v.ballRing, v.ball, v.ballHalo, v.aimPath]) if (o) o.visible = false; }, [{...s, at: s.hour ?? hourFor(s.biome, s.when)}]);
  await keyedPath(p, s);
  await p.waitForTimeout(2000);
  await assertUltra(p, 2);
  const rates = [16, 24, 32], dir = `${OUT}/bitrate-test`;
  const outputs = [MASTER, ...rates.map(r => ({...WEB4K, bitrate: r * 1e6}))], files = [`${dir}/${s.name}-master.mp4`, ...rates.map(r => `${dir}/${s.name}-${r}mbit.webm`)];
  const seconds = 4, n = seconds * 60;
  await recordCanvas(p, {seconds, fps: 60, outputs, files, step: async i => p.evaluate(t => window.__poseAt(t), i / (n - 1))});
  for (const f of files) console.log(`  ${path.basename(f)} ${JSON.stringify(probe(fs.readFileSync(f)))}`);
 } finally { await p.context().close(); }
}

// How close each 4K web copy is to the master: PSNR (dB, over all three
// channels) on a few frames, and 960x540 crops at full size side by side for
// the eye (bitrate-test/compare-<frame>.jpg: the master, then 16, 24, 32).
// Decoding is on the processor (gifs.mjs decodeFrames).
async function compareBitrates(b, dir, name = 'bitrate-sample') {
 const {decodeFrames} = await import('./gifs.mjs');
 const master = `${dir}/${name}-master.mp4`, webs = fs.readdirSync(dir).filter(f => f.startsWith(name) && f.endsWith('mbit.webm')).sort((a, c) => parseInt(a.split('-').at(-1)) - parseInt(c.split('-').at(-1)));
 const frames = [40, 120, 200], crop = [1440, 1300, 960, 540];
 const get = async (file, cropTo) => { const m = new Map(); await decodeFrames(b, file, {want: frames, width: cropTo ? cropTo[2] : 3840, crop: cropTo, onFrame: (i, rgba, w, h) => { m.set(i, {rgba, w, h}); }}); return m; };
 const ref = await get(master), refCrop = await get(master, crop);
 const psnr = (a, c) => { let se = 0, n = 0; for (let k = 0; k < a.length; k += 4) for (let ch = 0; ch < 3; ch++) { const d = a[k + ch] - c[k + ch]; se += d * d; n++; } return 10 * Math.log10(255 * 255 / (se / n)); };
 const page = await b.newPage(), rows = [];
 const crops = [refCrop];
 for (const w of webs) {
  const got = await get(`${dir}/${w}`), info = probe(fs.readFileSync(`${dir}/${w}`));
  rows.push({file: w, mbitPerSecond: info.mbitPerSecond, mbPerSecond: +(info.mb / info.seconds).toFixed(2), psnr: frames.map(i => +psnr(ref.get(i).rgba, got.get(i).rgba).toFixed(2))});
  crops.push(await get(`${dir}/${w}`, crop));
 }
 for (const i of frames) {
  const parts = crops.map(m => m.get(i).rgba.toString('base64'));
  const jpg = await page.evaluate(async ([parts, w, h]) => { const c = new OffscreenCanvas(w * 2, h * 2), g = c.getContext('2d'); parts.forEach((b64, k) => { const d = Uint8ClampedArray.from(atob(b64), ch => ch.charCodeAt(0)); g.putImageData(new ImageData(d, w, h), (k % 2) * w, Math.floor(k / 2) * h); }); const blob = await c.convertToBlob({type: 'image/jpeg', quality: .95}); const u8 = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000)); return btoa(s); }, [parts, crop[2], crop[3]]);
  fs.writeFileSync(`${dir}/compare-${i}.jpg`, Buffer.from(jpg, 'base64'));
 }
 await page.close();
 for (const r of rows) console.log(`  ${r.file}: ${r.mbitPerSecond} Mbit/s (${r.mbPerSecond} MB a second), PSNR against the master ${r.psnr.join(' / ')} dB at frames ${frames.join(', ')}`);
 fs.writeFileSync(`${dir}/compare.json`, JSON.stringify({frames, crop, rows}, null, 1));
}

// ------------------------------------------------------------ the command
if (has('compare')) {
 const {chromium} = await import('playwright');
 const cb = await chromium.launch();
 try { await compareBitrates(cb, `${OUT}/bitrate-test`); } finally { await cb.close(); }
 process.exit(0);
}
if (has('list')) { for (const c of CLIPS) console.log(`${c.name.padEnd(26)} ${c.biome} ${c.seed} hole ${c.hole + 1}${c.play ? ` (${c.play.spot})` : c.intro ? ' (introduction)' : c.flyover ? ' (Flyover)' : c.sweep ? ' (the hole\'s sweep, held frame by frame)' : c.keys ? ' (camera keys)' : ' (tee shot)'}`); process.exit(0); }
if (has('probe')) { for (const f of argv.filter(a => !a.startsWith('--'))) console.log(`${f}: ${JSON.stringify(probe(fs.readFileSync(f)))}`); process.exit(0); }
// `--when <time>` and `--hole <n>` (1-based) try a landscape flight in another
// light or on another hole of its seed, for a preview before lightFor and
// flightHole are changed.
const valueOf = f => { const i = argv.indexOf('--' + f); return i >= 0 ? argv[i + 1] : undefined; };
const TRY_WHEN = valueOf('when'), TRY_HOLE = valueOf('hole'), TRY_SEED = valueOf('seed');
const names = argv.filter((a, i) => !a.startsWith('--') && !['--when', '--hole', '--seed'].includes(argv[i - 1]));
let list;
if (has('landscapes')) {
 const {LANDSCAPE_CLIPS} = await landscapeClips();
 list = LANDSCAPE_CLIPS.filter(c => !names.length || names.includes(c.name) || names.includes(c.landscape));
 if (TRY_WHEN || TRY_HOLE) list = list.map(c => {
  const t = {...c, ...(TRY_WHEN ? {when: TRY_WHEN} : {}), ...(TRY_HOLE ? {hole: +TRY_HOLE - 1} : {})};
  return {...t, name: `${t.landscape}-${t.season ? t.season + '-' : ''}${t.when}${TRY_HOLE ? `-h${TRY_HOLE}` : ''}`};
 });
 if (!list.length) throw Error('no landscape clip to record');
} else if (has('bitrates') && !names.length) {
 // The sample: low over Redwood Coast's first hole, its pond and fairway
 // grass under the trees -- what a web copy finds hardest.
 list = [{name: 'bitrate-sample', ...RED, when: 'afternoon', keys: [{fromPin: 240, around: 4, height: 18, pitch: -12}, {fromPin: 200, around: 2, height: 16, pitch: -12}, {fromPin: 160, around: 0, height: 15, pitch: -11}]}];
} else {
 list = CLIPS.filter(s => names.includes(s.name));
 if (!names.length || list.length !== names.length) throw Error(`name the clips (one a command; known: ${CLIPS.map(c => c.name).join(' ')})`);
 // `--seed <word>`, `--hole <n>` and `--when <time>` try a feature clip on
 // another seed, hole or light; the files take a name saying so
 // (<name>-<seed>-h<n>-<time>), so tries never overwrite each other or the clip.
 if (TRY_WHEN || TRY_HOLE || TRY_SEED) list = list.map(c => {
  // `--when` a number is an hour (8.4: morning with the sun 32 degrees up).
  const light = TRY_WHEN ? (Number.isFinite(+TRY_WHEN) ? {hour: +TRY_WHEN} : {when: TRY_WHEN, hour: undefined}) : {};
  const t = {...c, ...(TRY_SEED ? {seed: TRY_SEED} : {}), ...light, ...(TRY_HOLE ? {hole: +TRY_HOLE - 1} : {})};
  return {...t, name: `${c.name}-${t.seed}-h${t.hole + 1}-${t.hour ?? t.when}`};
 });
}
fs.mkdirSync(`${OUT}/master`, {recursive: true});
const b = await launch();
try {
 if (has('bitrates')) await bitrateTest(b, list[0]);
 else for (const s of list) await recordClip(b, s);
} finally { await b.close(); }

// ------------------------------------------------------------ part B
// THE LANDSCAPE FLIGHTS (the site's moving background and its clips gallery):
// one 9 s clip for each landscape media-set.mjs has picked, on that
// landscape's own seed and hole. Read at run time, so the table can change
// under it. Filled in below once the table is settled.
// THE LIGHT, varied between landscapes (morning, noon, afternoon, golden
// hour); Classic Parkland keeps its autumn at golden hour, as on the 0.9.8
// site. (A function, not a table: the command above runs before a `const`
// here exists.)
// Retaken 18 December 2026, the website must show the game at its best:
// - Desert Resort was golden hour: the low sun left the sand dark grey under
//   long shadows. Afternoon now (noon was previewed too: as bright, flatter).
// - Pacific Northwest was dawn: its mist left a murky grey, nothing to see.
//   Noon now (afternoon previewed too: the same, a little darker under the firs).
// - Lowcountry Gulf was golden hour (dark) on MARSH hole 5, whose sweep skims
//   a live oak's crown at about 3 s, filling a third of the frame. Afternoon
//   now, on hole 4 (flightHole, below): the tidal creek, live oaks and three
//   bunkers, the camera clear of every crown (all nine holes previewed).
// - Mountain was dawn at first (the mist hid the peaks), then morning (hazy,
//   the peaks faint). Noon now (afternoon previewed: the same), and on ASPEN
//   hole 4 (flightHole): hole 8's sweep looks down at the ground, the peaks
//   only a strip at the top edge; hole 4's keeps the grey peaks across the
//   top of the frame all the way, down to a pond beside the green (holes 1-6
//   previewed; hole 1's granite walls the runner-up). The far peaks stay a
//   little hazy at every time of day: the landscape's own distance haze.
function lightFor(biome) {
 return {
  parkland: {when: 'golden', season: 'autumn'}, southpines: {when: 'morning'}, lowgulf: {when: 'afternoon'}, flpalms: {when: 'afternoon'},
  hiresort: {when: 'noon'}, dmountain: {when: 'morning'}, dresort: {when: 'afternoon'}, seaside: {when: 'afternoon'}, calcoast: {when: 'noon'},
  pacnw: {when: 'noon'}, mountains: {when: 'noon'}, prairie: {when: 'golden'}, badlands: {when: 'afternoon'}, northwoods: {when: 'morning'}, redwood: {when: 'noon'},
 }[biome] || {when: 'afternoon'};
}
// A flight on another hole of the landscape's seed than media-set.mjs's
// picture (0-based; the picture's hole is kept there): only where the
// picture's hole flies badly (above). A function, as lightFor.
function flightHole(biome) { return {lowgulf: 3, mountains: 3}[biome]; }
// THE FLIGHT: the game's own sweep of the hole (the hole introduction's and
// the Flyover's path, which keeps clear of the ground and the treetops),
// held a frame at a time with lab.flyover({at}) and stretched to the clip's
// length, eased in and out. Only rows media-set.mjs has picked (`why` not
// 'TBD') are flown.
async function landscapeClips() {
 const ms = await import('./media-set.mjs');
 const rows = ms.LANDSCAPES.filter(r => r.why && r.why !== 'TBD');
 const LANDSCAPE_CLIPS = rows.map(r => ({name: `${r.name}-flight`, landscape: r.name, biome: r.biome, seed: r.seed, hole: flightHole(r.biome) ?? r.hole, seconds: 9, sweep: true,
  ...lightFor(r.biome)})).map(c => ({...c, name: `${c.landscape}-${c.season ? c.season + '-' : ''}${c.when}`}));
 return {LANDSCAPE_CLIPS, ms, unpicked: ms.LANDSCAPES.length - rows.length};
}
