// THE SHOT'S MOMENTS IN PICTURES (Fairway 1.0, piece 5, part 1: sand and
// water). For one named build of the game, on one seeded course with a
// greenside bunker and a pond in play on the same hole:
//
//   1. STRIPS BY THE HOOK: the sand blast and a landing in sand (in the real
//      bunker) and the splash (on the real pond), each from two views, CLOSE
//      (8 m off toward the tee, 2.5 m up, looking at it) and PLAY (120 m back
//      toward the tee, 3 m up, looking at it: the brief's stand-in for the
//      game's own camera on a 120 m shot), frames at 0.05, 0.15, 0.3, 0.5,
//      0.8, 1.2 and 2.0 s after the moment fires, joined into one strip.
//   2. TWO REAL SHOTS, played as a player plays them: the ball dropped in the
//      bunker with Sim drop and struck with the sand wedge on the swing pad,
//      and a tee shot aimed on the map at the pond and struck the same way.
//      Each a strip from the game's own shot camera: from the strike for the
//      bunker, around the landing for the pond. This is what proves the
//      wiring; the hook strips only show the look.
//   3. TWO CONDITIONS: the splash and the blast CLOSE strips again at
//      floodlit night (22:00, floodlights on) and at dawn, in the morning mist
//      (the game has no fog weather: its mist is daylight.js `mistAmount`,
//      thickest at first light, capture.mjs `hourFor(biome, 'dawn')`).
//   4. --clips: each real shot again, recorded as a 5 s clip (1280x720 WebM,
//      30 fps, the page as shown, record.mjs `recordPage`).
//
//   node tools/capture/moments.mjs --build bench/ab/5-before/index.html
//   node tools/capture/moments.mjs --build dist/index.html [--clips]
//   ... --name after          the build's name in every file (default: its folder)
//   ... --out <dir>           default bench/shots/p5-part1/<name>/
//   ... --biome redwood --seed overhaul --hole 1   the course (the default;
//                             the hole is found when not given)
//   ... --tier ultra          the graphics tier (default ultra)
//   ... --only hook,real,conditions   a part of the run
//
// A BUILD WITHOUT THE MOMENTS (no `lab.moment`, today's game) is said so and
// the run carries on: the same views at the same times with nothing fired,
// and the same real shots, are the "before".
//
// WHY NOT capture.mjs `openGame`: it needs a capture build (`window.__view`,
// tools/capture/build-hooked.mjs), and this must run on dist/ and on frozen
// copies, which have only `window.lab`. So the game is driven as a player
// drives it (Sim drop, the club, a click on the map, the swing pad) and
// looked at through `lab` (state, camera, the hour). Time is the stepped clock
// of record.mjs (`virtualClock`), so a frame "0.05 s after" is exactly that
// however long a screenshot takes; it starts the moment a shot is in flight.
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
if (!BUILD || BUILD === true) throw Error('usage: node tools/capture/moments.mjs --build <path to index.html> [--name <name>] [--out <dir>] [--clips]');
const BUILD_FILE = path.resolve(ROOT, BUILD);
if (!fs.existsSync(BUILD_FILE)) throw Error(`No build at ${BUILD_FILE}`);
const NAME = String(flag('name', path.basename(path.dirname(BUILD_FILE)))).replace(/[^A-Za-z0-9._-]+/g, '-');
const OUT = path.resolve(ROOT, flag('out', path.join('bench', 'shots', 'p5-part1', NAME)));
const BIOME = flag('biome', 'redwood'), SEED = flag('seed', 'overhaul'), HOLES = 9;
const HOLE_ARG = flag('hole', null), TIER = flag('tier', 'ultra'), CLIPS = !!flag('clips', false);
const ONLY = String(flag('only', 'hook,real,conditions')).split(',');
const W = 1600, H = 900, FPS = 60, YARD = .9144;
// After the moment fires (the brief's seven).
const TIMES = [.05, .15, .3, .5, .8, 1.2, 2];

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
function findSpots() {
 const world = generateWorld({...DEFAULT_COURSE, season: 'summer', seed: SEED, biome: BIOME, holes: HOLES});
 const all = (h, x, z, r, s) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => h.surface(x + a, z + b) === s);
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
  return {hole: i, surface: (x, z) => h.surface(x, z), pin: {x: h.pin.x, z: h.pin.z}, tee: {x: h.tee.x, z: h.tee.z}, length: h.length, par: h.par,
   sand: {x: +b2(bunker.x), z: +b2(bunker.z), kind: bunker.kind, toPin: Math.hypot(bunker.x - h.pin.x, bunker.z - h.pin.z)},
   // `depth`: the ground under the water is the pond's bed, so a camera
   // aimed over "the ground" there looks under the surface.
   water: {x: +b2(wx), z: +b2(wz), place: pond.place, depth: pond.depth ?? 0, fromTee: Math.hypot(wx - h.tee.x, wz - h.tee.z)}};
 }
 throw Error(`${BIOME} ${SEED}: no hole with both a greenside bunker and a pond in play (${tried.join('; ')})`);
}
function b2(v) { return v.toFixed(2); }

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
// `metres` from `at` toward the tee (the hole's frame).
const backFrom = (at, tee, metres) => { const dx = tee.x - at.x, dz = tee.z - at.z, l = Math.hypot(dx, dz) || 1; return {x: at.x + dx / l * metres, z: at.z + dz / l * metres}; };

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

// THE STROKE on the swing pad: a pull of `share` and a straight push up
// through the line. A short copy of tools/smoke.mjs `strokeOnPad` (that file
// runs its journeys on import): the Swing button, the pad's own start point
// and full pull, steady moves so the game's sample times make the tempo.
async function stroke(page, share) {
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
 const from = g.y + pull, to = g.y - over, steps = Math.max(10, Math.round(10 * (pull + over) / Math.max(1, pull)));
 for (let i = 1; i <= steps; i++) { await page.mouse.move(x, from - (from - to) * i / steps); await page.waitForTimeout(22); }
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
const hud = (page, on) => page.evaluate(([on, css]) => {
 for (const s of document.querySelectorAll('style[data-moments-hud]')) s.remove();
 if (!on) { const s = document.createElement('style'); s.dataset.momentsHud = '1'; s.textContent = css; document.head.append(s); }
  // The swing pad lingers a second after the stroke and sits outside #world.
}, [on, HIDE_HUD + '#swingPad{display:none!important}']);
const advance = (page, seconds) => page.evaluate(n => { for (let i = 0; i < n; i++) window.__vclock.advance(1000 / 60); }, Math.round(seconds * FPS));
const shoot = page => page.screenshot({type: 'jpeg', quality: 88});

// --------------------------------------------------------------- the run
const spots = findSpots();
const HOLE = spots.hole, base = `${BIOME}-${SEED}-h${HOLE + 1}`;
console.log(`${BIOME} · seed ${SEED} · hole ${HOLE + 1} (par ${spots.par}, ${Math.round(spots.length)} m)`);
console.log(`  bunker: greenside ${spots.sand.kind}, at across ${spots.sand.x} along ${spots.sand.z} (hole's frame), ${spots.sand.toPin.toFixed(0)} m from the pin`);
console.log(`  pond: ${spots.water.place ?? ''} at across ${spots.water.x} along ${spots.water.z}, ${spots.water.fromTee.toFixed(0)} m from the tee`);
console.log(`  build: ${path.relative(ROOT, BUILD_FILE)} as "${NAME}" · ${TIER} · ${W}x${H} · out ${path.relative(ROOT, OUT)}`);

const written = [];   // {file, what, note}
const strips = [];    // {name, dir, cols}
const saveFrames = (name, frames) => {
 const dir = path.join(OUT, 'frames', name);
 fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
 // Numbered in time order: contact-sheet.mjs lays them out by name, and
 // "land-0.30s" sorts after "land+2.00s".
 frames.forEach((f, i) => fs.writeFileSync(path.join(dir, `${name}-${i + 1}-${f.label}.jpg`), f.buf));
 strips.push({name, dir, cols: frames.length});
 return dir;
};

const gate = gpuGate({goal: flag('goal', 'fairway-1-0-piece5'), whileGaming: 'alone', lookSeconds: 5});
const started = new Date().toISOString();
const browser = await launch();
let result = 'ok', hasMoment = false;
try {
 const page = await (await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 1})).newPage();
 page.errors = [];
 page.on('pageerror', e => page.errors.push(String(e.message).split('\n')[0]));
 page.on('console', m => m.type() === 'error' && page.errors.push(m.text().slice(0, 160)));
 await page.addInitScript(virtualClock);
 await page.addInitScript(q => {
  localStorage.setItem('fairway-graphics-v1', JSON.stringify({quality: q, autoResolution: false, frameCap: 0, textSize: 100}));
  localStorage.setItem('fairway-coach-v1', '1');
  localStorage.removeItem('fairway-round-v1');
  if (!localStorage.getItem('fairway-profiles-v1')) localStorage.setItem('fairway-profiles-v1', JSON.stringify({version: 3, main: 'pfair', profiles: [{id: 'pfair', name: 'Alex', created: Date.now(), xp: 9400, counters: {}, bests: {}, rounds: []}]}));
 }, TIER);
 await page.goto(pathToFileURL(BUILD_FILE).href);
 await page.waitForFunction(() => window.lab && window.lab.course && !document.getElementById('mainMenu').hidden && !document.getElementById('splash'), null, {timeout: 120000});
 await page.evaluate(o => window.lab.course(o), {biome: BIOME, holes: HOLES, seed: SEED, season: 'summer'});
 await page.waitForFunction(() => document.getElementById('generating')?.hidden !== false, null, {timeout: 120000});
 if (HOLE) await page.evaluate(n => window.lab.hole(n), HOLE);
 await page.waitForTimeout(4000);   // the arrival's camera flight
 // THE SAME COURSE, checked: the pin where the generator put it, and the
 // ground at both spots as the game itself reads it.
 const st = await page.evaluate(() => { const s = window.lab.state(); return {pin: s.pinAt, ball: s.ballAt, hole: s.turn?.hole}; });
 if (st.hole !== HOLE || Math.hypot(st.pin.x - spots.pin.x, st.pin.z - spots.pin.z) > 1) throw Error(`this build's course is not the generator's: hole ${st.hole + 1}, pin ${JSON.stringify(st.pin)}, expected hole ${HOLE + 1} at ${JSON.stringify(spots.pin)} (generation changed since the build?)`);
 for (const [what, at, want] of [['bunker', spots.sand, 'sand'], ['pond', spots.water, 'water']]) {
  const r = await simDrop(page, at, false);
  if (r.error || r.surface !== want) throw Error(`the ${what} spot reads "${r.error ?? r.summary}" in the game, not ${want}`);
  console.log(`  checked in the game: ${what} spot is ${r.surface} ("${r.summary}")`);
 }
 hasMoment = await page.evaluate(() => typeof window.lab.moment === 'function' && typeof window.lab.moments === 'function');
 console.log(hasMoment ? '  this build has lab.moment' : '  this build has no lab.moment: the hook strips are the same views and times with NOTHING fired (the "before")');
 const AFTERNOON = hourFor(BIOME, 'afternoon');
 const clock = await hourTo(page, AFTERNOON, 'afternoon');
 const toPin = at => Math.atan2(spots.pin.x - at.x, spots.pin.z - at.z) * 180 / Math.PI;

 // A strip by the hook: the camera placed, a moment to settle, the clock
 // stepped from the firing, a frame at each time. On a build with the hook,
 // the clock is then run on past the moment's life and it must have ended:
 // the effect follows the stepped clock, so the times are true.
 const hookStrip = async (kind, view, at, from, up, lift, note) => {
  // Over the pond the ground is its bed: heights there are lifted by its depth.
  const wet = p => spots.surface(p.x, p.z) === 'water' ? spots.water.depth : 0;
  await lookAt(page, HOLE, from, at, up + wet(from), lift + wet(at));
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__vclock.start());
  const fired = hasMoment ? await page.evaluate(([k, o]) => window.lab.moment(k, o), [kind, {x: at.x, z: at.z, ...(kind === 'sand-blast' ? {aim: toPin(at)} : {})}]) : null;
  if (hasMoment && !fired) throw Error(`lab.moment('${kind}') at ${JSON.stringify(at)} fired nothing`);
  const frames = []; let t = 0;
  for (const want of TIMES) { await advance(page, want - t); t = Math.round(want * FPS) / FPS; frames.push({label: `t${want.toFixed(2)}s`, buf: await shoot(page)}); }
  let ended = null;
  if (fired) { const left = (fired.life ?? 2.5) + .3 - t; if (left > 0) await advance(page, left); ended = await page.evaluate(() => window.lab.moments().alive); }
  await page.evaluate(() => window.__vclock.stop());
  const name = `${base}-${view}-${kind}-${NAME}`;
  saveFrames(name, frames);
  written.push({file: `${name}-strip.jpg`, what: `${kind}, ${view}${note ? ', ' + note : ''}`, note: fired ? `fired ${JSON.stringify(fired)}; alive after its life: ${ended}${ended ? ' (NOT ENDED: the moment may not follow the stepped clock)' : ''}` : 'nothing fired (no lab.moment)'});
 };

 await hud(page, false);
 if (ONLY.includes('hook')) {
  for (const [kind, at] of [['sand-blast', spots.sand], ['sand-land', spots.sand], ['splash', spots.water]]) {
   await hookStrip(kind, 'close', at, backFrom(at, spots.tee, 8), 2.5, .4, `afternoon ${clock}`);
   await hookStrip(kind, 'play', at, backFrom(at, spots.tee, 120), 3, .5, `afternoon ${clock}`);
  }
 }
 if (ONLY.includes('conditions')) {
  const night = await hourTo(page, 22, 'night');
  const lit = await page.evaluate(() => window.lab.floodlights ? window.lab.floodlights(true) : null);
  if (lit !== true) throw Error(`the floodlights would not come on (lab.floodlights answered ${lit})`);
  await page.waitForTimeout(1500);
  for (const [kind, at] of [['splash', spots.water], ['sand-blast', spots.sand]]) await hookStrip(kind, 'close-night', at, backFrom(at, spots.tee, 8), 2.5, .4, `floodlit night ${night}`);
  await page.evaluate(() => window.lab.floodlights(false));
  const dawn = await hourTo(page, hourFor(BIOME, 'dawn'), 'dawn');
  await page.waitForTimeout(1500);
  for (const [kind, at] of [['splash', spots.water], ['sand-blast', spots.sand]]) await hookStrip(kind, 'close-dawn-mist', at, backFrom(at, spots.tee, 8), 2.5, .4, `dawn mist ${dawn}`);
  await hourTo(page, AFTERNOON, 'afternoon');
 }

 // ------------------------------------------------------ the real shots
 // Each from the game's own camera (the player view), the HUD hidden once
 // the ball is struck. `setUp` puts the ball and the club and the aim;
 // `frames` decides which stepped frames make the strip.
 const real = async (label, setUp, pick, clip) => {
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
 const STRIKE_TIMES = [0, ...TIMES];
 const LAND_TIMES = [-.3, -.1, ...TIMES];
 if (ONLY.includes('real')) {
  // From the bunker: frames from the strike.
  const b = await real('bunker shot', bunkerSetUp, async () => {
   const frames = []; let t = 0;
   for (const want of STRIKE_TIMES) { if (want > t) await advance(page, want - t); t = Math.round(want * FPS) / FPS; frames.push({t: want, label: `t${want.toFixed(2)}s`, buf: await shoot(page)}); }
   return {frames};
  });
  const bName = `${base}-shot-camera-bunker-shot-${NAME}`;
  saveFrames(bName, b.frames);
  written.push({file: `${bName}-strip.jpg`, what: 'real shot from the bunker (sand wedge, swing pad), from the strike', note: `lie "${b.lie.lie}", pull ${b.how.share}; ball ended at ${JSON.stringify(b.after.ball)}${b.after.relief ? `, relief: ${b.after.relief}` : ''}`});

  // Into the pond: every 0.05 s from the strike, the ball's height read
  // each step; the landing is the step the fall stops short (the ball met
  // the water), else the end of the flight.
  let p = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
   p = await real('pond shot', pondSetUp, async () => {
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
   });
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
   console.log('  ' + (await checkVideos(browser, written.filter(w => w.file.endsWith('.webm')).map(w => path.join(OUT, w.file)))).join('\n  '));
  }
 }
 if (page.errors.length) console.log(`  page errors: ${[...new Set(page.errors)].slice(0, 5).join(' | ')}`);
 await page.context().close();
} catch (e) { result = String(e.message).split('\n')[0]; throw e; } finally {
 await browser.close();
 logRun({goal: flag('goal', 'fairway-1-0-piece5'), tool: 'capture/moments', run: gate.run, what: `moments ${NAME} ${base}${CLIPS ? ' clips' : ''}`, build: path.relative(ROOT, BUILD_FILE), started, before: {util: gate.util, temp: gate.temp}, after: readCard(), result});
}

// The strips, joined after the game's browser is closed (one browser at a time).
for (const s of strips) {
 const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'capture', 'contact-sheet.mjs'), s.dir, String(s.cols), path.join(OUT, `${s.name}-strip.jpg`)], {cwd: ROOT, encoding: 'utf8'});
 if (r.status !== 0) throw Error(`contact-sheet for ${s.name}: ${r.stderr || r.stdout}`);
}
console.log(`\n${hasMoment ? 'with' : 'WITHOUT'} lab.moment · ${path.relative(ROOT, OUT)}`);
console.log(`  ${'file'.padEnd(72)} what`);
for (const w of written) console.log(`  ${w.file.padEnd(72)} ${w.what}${w.note ? `\n  ${''.padEnd(72)} ${w.note}` : ''}`);
console.log(`  (the frames of each strip: ${path.relative(ROOT, path.join(OUT, 'frames'))}/<strip name>/)`);
