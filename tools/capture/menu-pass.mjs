// THE MENU'S PASS AND THE FLYOVER'S OPENING IN PICTURES (Fairway 1.0, piece 5,
// part 4: the main menu's camera makes a slow pass along its hole and loops
// through a fade; the Flyover opens with the sweep from tee to green -- and
// since 17 December 2026 is the sweep alone, then back to the ball). For one
// named build of the game.
//
//   node tools/capture/menu-pass.mjs                   dist/index.html, both parts, Ultra
//   ... --help                 this, and nothing else run
//   ... --build <index.html>   another build (lab.menuPass and lab.flyover needed)
//   ... --name after           the build's name in every file (default: its folder)
//   ... --out <dir>            default bench/shots/p5-part4/
//   ... --only menu|flyover    one part
//   ... --tier ultra           the graphics tier (the saved `quality`)
//   ... --clips                the clips below (1280x720 WebM, 30 fps, the page as
//                              shown, on the stepped clock: record.mjs recordPage)
//   ... --phone                the menu at 0.5 again on a phone held upright
//                              (375x812) and sideways (812x375), touch, density 2
//   ... --random <n>           the start of the page's seeded random numbers (see
//                              THE MENU'S HOLE); default frame-ab's, so usually
//                              the hole frame-ab measures the menu over
//   Flyover only:
//   ... --biome redwood --seed overhaul --holes 1,4   the course and its holes
//                              (1-based; `--hole 4` the same; default hole 1)
//
// THE MENU. With the main menu up, as a player sees it: the pass frozen
// (lab.menuPass({at})) at 0, 0.25, 0.5, 0.75 and 1 of its length, then one
// still on the OLD turning circle at 0 degrees (lab.menuPass({circle: 0})),
// the "before"; a strip of the six. With --clips: (1) the loop, from 6 s before
// the pass ends, through its fade out, the dark hold and the fade in, to 8 s
// into the next pass -- the start found by watching lab.menuPassState().t in
// the page, frame by frame, never by a blind wait; (2) the pass's first 12 s,
// let run from 0.
//
// THE MENU'S HOLE. It is the first hole of a fresh Endless run, its seed drawn
// from Math.random (main.js loadMenuBackdrop -> endless.js newRunSeed). On a
// build with lab.menuBackdrop this tool grows it on --biome/--seed, and the
// state names both. On one without, it does NOT pick: it seeds the page's
// Math.random (a tool-side device, frame-ab's since the 1.0 polish, not a game
// hook), which makes the hole the same on every run, and then READS which it
// was: from the capture build's `__view.world` (tools/capture/build-hooked.mjs)
// where there is one, else from the map's `data-course-seed` (drawn only once
// the map has been, which the menu may not do), the landscape worked out in
// Node from the run's seed (endless.js endlessHole) and checked against the
// page's pin. Unknown is written as `unknown`, in the JSON and the file names.
//
// THE FLYOVER. In a round on --biome/--seed, for each hole: frozen
// (lab.flyover({at}), at seconds) 0.5 s into the sweep, at a quarter, half and
// three quarters of it, and at its last frame; a strip of the five. With
// --clips: the sweep and 4 s after it (the flight back to the ball), started
// the way a player starts it (T for Tools & settings, its Hole flyover) and
// left to run. (Until 17 December 2026 the Flyover went on into a spiral out
// and a circle, and this took stills 2 to 22 s after the sweep and 10 s into
// the circle, and a 40 s clip.)
//
// Each part writes, per still, the state the game gave (lab.menuPassState /
// lab.flyoverState), the eye's height over the ground and any tree it is
// inside (from the generator, as tools/capture/intro.mjs does), into one JSON
// with the landscape, seed, hole, tier and build. Pictures at 1600x900,
// density 1. One browser; the strips are joined after it has closed. Through
// the gate (tools/gpu-gate.mjs, one job beside a game) and logged.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL, fileURLToPath} from 'node:url';

const argv = process.argv.slice(2);
if (argv.includes('--help') || argv.includes('-h')) {
 const me = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
 console.log(me.slice(0, me.findIndex(l => !l.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
 process.exit(0);
}
const {launch} = await import('./capture.mjs');
const {virtualClock, recordPage, checkVideos} = await import('./record.mjs');
const {gpuGate, logRun, readCard} = await import('../gpu-gate.mjs');
const {generateWorld} = await import('../../src/course.js');
const {DEFAULT_COURSE} = await import('../../src/settings-schema.js');
const {endlessHole, endlessSettings} = await import('../../src/endless.js');
const {holdMenuPass, menuBackdrop, releaseMenuPass, hasMenuPass, menuFadeShown, seededRandom, RANDOM_START} = await import('../menu-pass-hold.mjs');
// The pass's dark hold, from the table the build is made from (camera-tours.js
// MENU_PASS, PLACED 0.4 s), for the loop clip's length.
const HOLD = await import('../../src/camera-tours.js').then(m => m.MENU_PASS?.hold ?? .4, () => .4);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const flag = (name, fallback) => { const i = argv.indexOf('--' + name); return i >= 0 ? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true) : fallback; };
const BUILD_FILE = path.resolve(ROOT, String(flag('build', path.join('dist', 'index.html'))));
if (!fs.existsSync(BUILD_FILE)) throw Error(`No build at ${BUILD_FILE}`);
const NAME = String(flag('name', path.basename(path.dirname(BUILD_FILE)))).replace(/[^A-Za-z0-9._-]+/g, '-');
const OUT = path.resolve(ROOT, String(flag('out', path.join('bench', 'shots', 'p5-part4'))));
const BIOME = String(flag('biome', 'redwood')), SEED = String(flag('seed', 'overhaul')), TIER = String(flag('tier', 'ultra')), HOLES = 9;
const CLIPS = !!flag('clips', false), PHONE = !!flag('phone', false);
const ONLY = flag('only', null);
if (ONLY != null && !['menu', 'flyover'].includes(ONLY)) throw Error('--only menu or --only flyover');
const RANDOM = flag('random', null) == null ? RANDOM_START : Number(flag('random'));
if (!Number.isFinite(RANDOM)) throw Error('--random needs a whole number');
const W = 1600, H = 900;
const AT = [0, .25, .5, .75, 1];
// The Flyover's stills between its first half second and its end: shares of
// the sweep (the whole Flyover since 17 December 2026; until then stills
// were also taken 2 to 22 s after the sweep and 10 s into the circle).
const SHARES = [.25, .5, .75];
// The clip runs this many seconds past the sweep's end: the flight back to
// the ball, which the Flyover's end starts by itself.
const CLIP_AFTER = 4;
// The loop clip: before the pass ends, and into the next.
const LOOP_BEFORE = 6, LOOP_AFTER = 8, FIRST = 12;
const r2 = v => +v.toFixed(2);

// ------------------------------------------------------------ the flyover's course
const WORLD = ONLY === 'menu' ? null : generateWorld({...DEFAULT_COURSE, season: 'summer', seed: SEED, biome: BIOME, holes: HOLES});
const holes = [];
const HOLES_ARG = flag('holes', flag('hole', null));
if (WORLD) {
 if (HOLES_ARG && HOLES_ARG !== true) for (const n of String(HOLES_ARG).split(',')) {
  const i = Number(n) - 1;
  if (!WORLD.holes[i]) throw Error(`--holes ${n}: the course has holes 1 to ${WORLD.holes.length}`);
  holes.push(i);
 } else holes.push(0);
}
const treeAt = (w, eye) => w.trees.filter(t => Math.hypot(t.x - eye.x, t.z - eye.z) < t.r && eye.y >= t.y && eye.y <= t.y + t.h).map(t => `${t.kind} ${t.h.toFixed(0)} m`);
// What a still's eye says, from the generator's ground and trees (null: no world).
function reading(w, hole, s) {
 if (!w || !s?.eye) return {};
 const h = w.holes[hole], pin = h.worldPin, ground = w.height(s.eye.x, s.eye.z), pinY = w.height(pin.x, pin.z);
 return {overGround: r2(s.eye.y - ground), overWater: w.waterLevel != null && ground < w.waterLevel ? r2(s.eye.y - w.waterLevel) : null,
  toPinGround: r2(Math.hypot(pin.x - s.eye.x, pin.z - s.eye.z)), toPin: r2(Math.hypot(pin.x - s.eye.x, pinY - s.eye.y, pin.z - s.eye.z)), inTree: treeAt(w, s.eye)};
}

// ------------------------------------------------------------ the page
const gate = gpuGate({goal: flag('goal', 'fairway-1-0-piece5'), whileGaming: 'alone', lookSeconds: 5});
const started = new Date().toISOString();
const browser = await launch();
const errors = [];
// THE FADE ON THE STEPPED CLOCK: should #menuFade (or anything in it) run a
// CSS animation or transition, it would run on the real clock while a clip's
// frames are stepped; each step puts them at the stepped clock's time, as
// intro.mjs does for the hole's card. Nothing to do where the fade is a style
// the game sets each frame.
function fadeOnClock() {
 const vc = window.__vclock; if (!vc) return;
 const began = new WeakMap(), advance = vc.advance;
 vc.advance = ms => {
  advance(ms);
  for (const a of document.getAnimations()) {
   const el = a.effect?.target; if (!el || !(el.id === 'menuFade' || el.closest?.('#menuFade'))) continue;
   if (!began.has(a)) began.set(a, vc.now - ms);
   a.pause(); a.currentTime = Math.min(vc.now - began.get(a), a.effect.getComputedTiming().endTime);
  }
 };
}
async function openPage(ctx = {viewport: {width: W, height: H}, deviceScaleFactor: 1}) {
 const page = await (await browser.newContext(ctx)).newPage();
 page.on('pageerror', e => errors.push(String(e.message).split('\n')[0]));
 page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
 page.on('dialog', d => { console.log(`  a dialog: "${d.message().slice(0, 100)}" (dismissed)`); d.dismiss().catch(() => {}); });
 await page.addInitScript(seededRandom, RANDOM);
 await page.addInitScript(virtualClock);
 await page.addInitScript(fadeOnClock);
 await page.addInitScript(q => {
  localStorage.setItem('fairway-graphics-v1', JSON.stringify({quality: q, autoResolution: false, frameCap: 0, textSize: 100}));
  localStorage.setItem('fairway-coach-v1', '1');
  localStorage.removeItem('fairway-round-v1');
  // No hole introduction: the Flyover is started on a hole already arrived at.
  try { const c = JSON.parse(localStorage.getItem('fairway-camera-v1') || '{}') || {}; if (c.holeIntro !== false) localStorage.setItem('fairway-camera-v1', JSON.stringify({...c, holeIntro: false})); } catch {}
  if (!localStorage.getItem('fairway-profiles-v1')) localStorage.setItem('fairway-profiles-v1', JSON.stringify({version: 3, main: 'pfair', profiles: [{id: 'pfair', name: 'Alex', created: Date.now(), xp: 9400, counters: {}, bests: {}, rounds: []}]}));
 }, TIER);
 await page.goto(pathToFileURL(BUILD_FILE).href);
 await page.waitForFunction(() => window.lab && window.lab.course && !document.getElementById('mainMenu').hidden && !document.getElementById('splash') && document.getElementById('generating')?.hidden !== false, null, {timeout: 120000});
 return page;
}
const shoot = page => page.screenshot({type: 'jpeg', quality: 90});
const frames = (page, n) => page.evaluate(n => new Promise(done => { let i = 0; const step = () => (++i < n ? requestAnimationFrame(step) : done()); requestAnimationFrame(step); }), n);
const forecastAway = page => page.evaluate(() => { const f = document.getElementById('forecastCard'); if (f && !f.hidden) { f.click(); return true; } return false; });

// WHICH HOLE THE MENU SHOWS (see THE MENU'S HOLE above).
const menuWorlds = new Map();
async function menuHole(page) {
 const asked = await menuBackdrop(page, {biome: BIOME, seed: SEED});
 const seen = asked?.seed && asked?.biome ? {from: 'lab.menuBackdrop', courseSeed: `${asked.seed}-1`, biome: asked.biome} : await page.evaluate(() => {
  const w = window.__view?.world;
  if (w?.settings) return {from: 'capture build (__view.world)', courseSeed: String(w.seed ?? w.settings.seed ?? ''), biome: w.settings.biome ?? null};
  const s = document.getElementById('map')?.dataset.courseSeed;
  return s ? {from: 'the map (#map data-course-seed)', courseSeed: s, biome: null} : {from: null, courseSeed: null, biome: null};
 });
 const pin = await page.evaluate(() => window.lab.state().pinAt);
 const out = {from: seen.from, courseSeed: seen.courseSeed, runSeed: null, landscape: seen.biome ?? 'unknown', pin, checked: null, randomStart: RANDOM};
 // An Endless hole's seed is `<run>-<n>`; the menu's is hole 1 of its run.
 const m = seen.courseSeed && seen.courseSeed.match(/^(.*)-1$/);
 if (m) {
  out.runSeed = m[1];
  const hs = endlessHole(m[1], 0);
  if (!seen.biome) out.landscape = hs.biome;
  try {
   if (!menuWorlds.has(m[1])) menuWorlds.set(m[1], generateWorld({...endlessSettings(hs), season: 'summer'}));
   const w = menuWorlds.get(m[1]), p = w.holes[0].pin;
   out.checked = pin ? (Math.hypot(pin.x - p.x, pin.z - p.z) <= 1 ? 'the pin is where Node grows it' : `the pin is ${Math.hypot(pin.x - p.x, pin.z - p.z).toFixed(1)} m from where Node grows it: the landscape read is NOT confirmed`) : 'no pin to check';
   out.world = w;
  } catch (e) { out.checked = `Node could not grow it: ${String(e.message).split('\n')[0]}`; }
 }
 return out;
}
const slim = s => s && Object.fromEntries(Object.entries(s).filter(([k]) => k !== 'world'));

const runInfo = {build: path.relative(ROOT, BUILD_FILE), name: NAME, tier: TIER, size: [W, H], randomStart: RANDOM, menu: null, flyover: null};
const written = [], strips = [];
let result = 'ok', failure = null;
fs.mkdirSync(OUT, {recursive: true});
try {
 // ======================================================== THE MENU
 if (ONLY !== 'flyover') {
  const page = await openPage();
  if (!await hasMenuPass(page)) throw Error('this build has no lab.menuPass and lab.menuPassState (a build from before piece 5, part 4)');
  const where = await menuHole(page);
  const W0 = where.world;
  const base = `menu-${where.landscape}-${String(where.runSeed ?? 'unknown').split(/[^A-Za-z0-9_-]/)[0]}`;
  const rec = runInfo.menu = {hole: slim(where), stills: [], phone: [], clips: []};
  console.log(`  the menu's hole: ${where.landscape}, run ${where.runSeed ?? '?'} (read from ${where.from ?? 'nowhere: no capture build and no map drawn'}${where.checked ? `; ${where.checked}` : ''})`);
  const frameList = [];
  for (const at of AT) {
   const s = await holdMenuPass(page, {at});
   await page.waitForTimeout(300);
   frameList.push({label: `at${at.toFixed(2)}`, buf: await shoot(page)});
   rec.stills.push({at, state: s, ...reading(W0, 0, s)});
  }
  {
   const s = await holdMenuPass(page, {circle: 0});
   await page.waitForTimeout(300);
   frameList.push({label: 'old-circle0', buf: await shoot(page)});
   rec.stills.push({circle: 0, state: s, ...reading(W0, 0, s)});
  }
  const name = `${base}-pass-${NAME}`, dir = path.join(OUT, 'frames', name);
  fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
  frameList.forEach((f, i) => fs.writeFileSync(path.join(dir, `${name}-${i + 1}-${f.label}.jpg`), f.buf));
  strips.push({name, dir, cols: 3});
  written.push({file: `${name}-strip.jpg`, what: `the menu's pass frozen at ${AT.join(', ')} of its length, then the old circle at 0 degrees (frames under frames/${name}/)`, note: rec.stills.flatMap(s => s.state?.notes ?? []).join('; ') || undefined});
  for (const s of rec.stills) console.log(`    ${String(s.at ?? `circle ${s.circle}`).padEnd(9)} t ${s.state?.t != null ? Number(s.state.t).toFixed(2) : '?'} of ${s.state?.duration != null ? Number(s.state.duration).toFixed(2) : '?'}  eye ${['x', 'y', 'z'].map(k => s.state.eye[k].toFixed(1)).join(',')}${s.overGround != null ? `  ${s.overGround.toFixed(1)} m over the ground` : ''}${s.inTree?.length ? `  INSIDE ${s.inTree.join(', ')}` : ''}${s.state?.notes?.length ? `  NOTE ${s.state.notes.join('; ')}` : ''}`);
  if (CLIPS) {
   // (1) THE LOOP: held just before the start point, let run, and the stepped
   // clock started in the page on the first frame at or past it.
   const D = Number((await holdMenuPass(page, {at: .5})).duration);
   if (!(D > LOOP_BEFORE + 1)) throw Error(`the pass's duration reads ${D}: cannot start a clip ${LOOP_BEFORE} s before its end`);
   const from = D - LOOP_BEFORE;
   await holdMenuPass(page, {at: Math.max(0, (from - .5) / D)});
   await releaseMenuPass(page);
   const s0 = await page.evaluate(([from, capMs]) => new Promise((done, fail) => {
    const until = performance.now() + capMs;
    const tick = () => {
     const s = window.lab.menuPassState();
     if (s.t >= from && s.t < from + 1) { window.__vclock.start(); done(s); return; }
     if (performance.now() > until) { fail(Error(`the pass's t never came to ${from.toFixed(2)} (last ${s.t})`)); return; }
     requestAnimationFrame(tick);
    };
    tick();
   }), [from, (D + 15) * 1000]);
   const seconds = r2(LOOP_BEFORE + HOLD + LOOP_AFTER);
   const file = path.join(OUT, `${base}-loop-clip-${NAME}.webm`);
   await recordPage(page, {seconds, fps: 30, outputs: [{kind: 'webm', codec: 'vp09.00.40.08', width: 1280, height: 720, bitrate: 6e6}], files: [file]});
   const s1 = await page.evaluate(() => window.lab.menuPassState());
   rec.clips.push({file: path.basename(file), seconds, startState: s0, endState: s1});
   written.push({file: path.basename(file), what: `clip of the menu's loop, ${seconds} s: from ${LOOP_BEFORE} s before the pass ends (t ${Number(s0.t).toFixed(2)} of ${D.toFixed(2)}), the fade out, ${HOLD} s dark, the fade in, ${LOOP_AFTER} s into the next pass`, note: `at the clip's end t is ${Number(s1.t).toFixed(2)}`});
   // (2) THE FIRST SECONDS: held at 0, then let run with the stepped clock
   // started in the same task.
   await holdMenuPass(page, {at: 0});
   const f0 = await page.evaluate(() => { window.__vclock.start(); window.lab.menuPass(null); return window.lab.menuPassState(); });
   const file2 = path.join(OUT, `${base}-first-clip-${NAME}.webm`);
   await recordPage(page, {seconds: FIRST, fps: 30, outputs: [{kind: 'webm', codec: 'vp09.00.40.08', width: 1280, height: 720, bitrate: 6e6}], files: [file2]});
   const f1 = await page.evaluate(() => window.lab.menuPassState());
   rec.clips.push({file: path.basename(file2), seconds: FIRST, startState: f0, endState: f1});
   written.push({file: path.basename(file2), what: `clip of the menu's pass, its first ${FIRST} s, let run from 0`, note: `t ${Number(f0.t).toFixed(2)} at the start, ${Number(f1.t).toFixed(2)} at the end`});
  }
  await page.context().close();
  if (PHONE) for (const [way, vw, vh] of [['upright', 375, 812], ['sideways', 812, 375]]) {
   const pp = await openPage({viewport: {width: vw, height: vh}, deviceScaleFactor: 2, isMobile: true, hasTouch: true});
   const here = await menuHole(pp);
   const s = await holdMenuPass(pp, {at: .5});
   await pp.waitForTimeout(300);
   const file = `${base}-pass-at0.50-phone-${way}-${NAME}.jpg`;
   fs.writeFileSync(path.join(OUT, file), await shoot(pp));
   const same = here.runSeed === where.runSeed;
   rec.phone.push({way, size: [vw, vh], hole: slim(here), state: s, ...reading(here.world, 0, s)});
   written.push({file, what: `the menu's pass at 0.5, a phone held ${way} (${vw}x${vh}, density 2)`, note: same ? undefined : `a different hole from the desktop's (${here.landscape}, run ${here.runSeed ?? '?'})`});
   await pp.context().close();
  }
 }
 // ======================================================== THE FLYOVER
 if (ONLY !== 'menu') {
  const page = await openPage();
  if (!await page.evaluate(() => typeof window.lab.flyover === 'function' && typeof window.lab.flyoverState === 'function')) throw Error('this build has no lab.flyover and lab.flyoverState (a build from before piece 5, part 4)');
  await page.evaluate(o => window.lab.course(o), {biome: BIOME, holes: HOLES, seed: SEED, season: 'summer'});
  await page.waitForFunction(() => document.getElementById('generating')?.hidden !== false, null, {timeout: 120000});
  runInfo.flyover = {biome: BIOME, seed: SEED, holes: []};
  const fstate = () => page.evaluate(() => window.lab.flyoverState());
  // The Flyover frozen at `at` seconds: the state at that time, on, and the
  // eye at rest over three frames.
  const frozenAt = async at => {
   await page.evaluate(a => window.lab.flyover({at: a}), at);
   const end = Date.now() + 20000;
   for (;;) {
    const a = await fstate(); await frames(page, 3); const b = await fstate();
    if (b.on && b.eye && a.eye && Math.abs(b.t - at) <= .05 && Math.hypot(a.eye.x - b.eye.x, a.eye.y - b.eye.y, a.eye.z - b.eye.z) <= .01) break;
    if (Date.now() > end) throw Error(`the Flyover would not hold at ${at} s (${JSON.stringify(b)})`);
    await forecastAway(page); await page.waitForTimeout(100);
   }
   await page.waitForTimeout(400);
   return fstate();
  };
  for (const hole of holes) {
   const now = await page.evaluate(() => window.lab.state().turn?.hole);
   if (now !== hole) { await page.evaluate(() => window.lab.flyover(null)); await page.evaluate(n => window.lab.hole(n), hole); }
   const pinNow = await page.evaluate(() => window.lab.state().pinAt), pin = WORLD.holes[hole].pin;
   if (Math.hypot(pinNow.x - pin.x, pinNow.z - pin.z) > 1) throw Error(`hole ${hole + 1}: the pin is at ${JSON.stringify(pinNow)}, the generator's at ${JSON.stringify(pin)} (not the generator's course)`);
   await forecastAway(page);
   const h = WORLD.holes[hole];
   const first = await frozenAt(.5);
   const S = Number(first.sweepSeconds);
   const rec = {hole: hole + 1, par: h.par, length: r2(h.length), sweepSeconds: r2(S), duration: r2(Number(first.duration)), stills: []};
   const plan = [['sweep-0.5s', .5], ...SHARES.map(f => [`sweep-${f}`, r2(S * f)]), ['sweep-end', Math.max(0, S - 1 / 60)]];
   const frameList = [];
   for (const [label, at] of plan) {
    const s = label === 'sweep-0.5s' ? first : await frozenAt(at);
    frameList.push({label, buf: await shoot(page)});
    rec.stills.push({label, at: r2(at), state: s, ...reading(WORLD, hole, s)});
   }
   await page.evaluate(() => window.lab.flyover(null));
   const name = `${BIOME}-${SEED}-h${hole + 1}-flyover-${NAME}`, dir = path.join(OUT, 'frames', name);
   fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
   frameList.forEach((f, i) => fs.writeFileSync(path.join(dir, `${name}-${i + 1}-${f.label}.jpg`), f.buf));
   strips.push({name, dir, cols: plan.length});
   written.push({file: `${name}-strip.jpg`, what: `hole ${hole + 1}'s Flyover: ${plan.map(p => p[0]).join(', ')} (frames under frames/${name}/)`});
   console.log(`  hole ${hole + 1} (par ${h.par}, ${Math.round(h.length)} m): sweep ${S.toFixed(2)} s, all ${Number(first.duration).toFixed(1)} s`);
   for (const s of rec.stills) console.log(`    ${s.label.padEnd(18)} ${String(s.state.phase).padEnd(7)} t ${Number(s.state.t).toFixed(2)}  eye ${['x', 'y', 'z'].map(k => s.state.eye[k].toFixed(1)).join(',')}  ${s.overGround.toFixed(1)} m over the ground  ${s.toPinGround.toFixed(0)} m to the pin${s.inTree.length ? `  INSIDE ${s.inTree.join(', ')}` : ''}`);
   // The clip: started as a player starts it, the Tools tab's Hole flyover,
   // the stepped clock started in the same task as the press.
   if (CLIPS) {
    await page.waitForFunction(() => !window.lab.flyoverState().on && window.lab.state().canSwing, null, {timeout: 30000});
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press('t');
    await page.waitForFunction(() => document.getElementById('toolsTray')?.hidden === false, null, {timeout: 5000}).catch(() => { throw Error('T did not open Tools & settings on its Tools tab'); });
    const c0 = await page.evaluate(() => { const row = document.getElementById('holeFlyover'); if (!row) return null; window.__vclock.start(); row.click(); return window.lab.flyoverState(); });
    if (!c0) throw Error('no Hole flyover on the Tools tab');
    if (!c0.on) throw Error(`the Tools tab's Hole flyover did not start it (${JSON.stringify(c0)})`);
    const file = path.join(OUT, `${BIOME}-${SEED}-h${hole + 1}-flyover-clip-${NAME}.webm`);
    const seconds = Math.ceil(S + CLIP_AFTER);
    await recordPage(page, {seconds, fps: 30, outputs: [{kind: 'webm', codec: 'vp09.00.40.08', width: 1280, height: 720, bitrate: 6e6}], files: [file]});
    const c1 = await fstate();
    rec.clip = {file: path.basename(file), seconds, startState: c0, endState: c1};
    written.push({file: path.basename(file), what: `clip of hole ${hole + 1}'s Flyover, ${seconds} s: the sweep and the flight back to the ball after it, started from the Tools tab's Hole flyover`, note: `at the clip's end: ${c1.on ? `still on, the ${c1.phase} at t ${Number(c1.t).toFixed(2)}` : 'ended by itself'}`});
    if (c1.on) await page.evaluate(() => window.lab.flyover(null));
   }
   runInfo.flyover.holes.push(rec);
  }
  await page.context().close();
 }
 if (CLIPS) console.log('  ' + (await checkVideos(browser, written.filter(w => w.file.endsWith('.webm')).map(w => path.join(OUT, w.file)))).join('\n  '));
} catch (e) { result = String(e.message).split('\n')[0]; failure = e; } finally {
 await browser.close();
 logRun({goal: flag('goal', 'fairway-1-0-piece5'), tool: 'capture/menu-pass', run: gate.run, what: `menu-pass ${NAME}${ONLY ? ` only ${ONLY}` : ''}${ONLY === 'menu' ? '' : ` ${BIOME} ${SEED} holes ${holes.map(h => h + 1).join(',')}`}${CLIPS ? ' clips' : ''}${PHONE ? ' phone' : ''}`, build: path.relative(ROOT, BUILD_FILE), started, before: {util: gate.util, temp: gate.temp}, after: readCard(), result});
}
// The strips, after the game's browser has closed (one browser at a time).
for (const s of strips) {
 const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'capture', 'contact-sheet.mjs'), s.dir, String(s.cols), path.join(OUT, `${s.name}-strip.jpg`)], {cwd: ROOT, encoding: 'utf8'});
 if (r.status !== 0) console.log(`  contact-sheet for ${s.name} FAILED: ${r.stderr || r.stdout}`);
}
runInfo.errors = [...new Set(errors)];
runInfo.stoppedBy = failure ? result : null;
runInfo.written = written;
const jsonFile = path.join(OUT, `menu-pass-${NAME}${ONLY ? `-${ONLY}` : ''}.json`);
fs.writeFileSync(jsonFile, JSON.stringify(runInfo, null, 1));
console.log(`\n${path.relative(ROOT, OUT)} · ${path.basename(jsonFile)}`);
for (const w of written) console.log(`  ${w.file.padEnd(64)} ${w.what}${w.note ? `\n  ${''.padEnd(64)} ${w.note}` : ''}`);
if (runInfo.errors.length) console.log(`  page errors: ${runInfo.errors.slice(0, 5).join(' | ')}`);
if (failure) { console.log(`\nTHE RUN STOPPED EARLY: ${failure.stack || failure.message}`); process.exitCode = 1; }
