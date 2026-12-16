// A HOLE'S INTRODUCTION IN PICTURES (Fairway 1.0, piece 5, part 3: the card
// and the sweep from tee to green, then the settle into the address view).
// For one named build of the game, on one seeded course, with the
// introduction ON (every other capture turns it off: capture.mjs openGame).
//
//   node tools/capture/intro.mjs                       dist/index.html, Redwood, seed overhaul, Ultra
//   ... --build <index.html>   another build (lab.intro and lab.introState needed)
//   ... --name after           the build's name in every file (default: its folder)
//   ... --out <dir>            default bench/shots/p5-part3/
//   ... --biome redwood --seed overhaul --tier ultra
//   ... --holes 1,4            the holes (1-based; `--hole 4` the same); default hole 1, the first
//                              par 3 and the sharpest dogleg of the nine (see
//                              PICKING THE HOLES), said in the log and the JSON
//   ... --clips                a clip of the whole introduction (hole 1 and the
//                              dogleg), from its start to 1.5 s after the address
//                              view is reached: 1280x720 WebM, 30 fps, the page
//                              as shown (record.mjs recordPage)
//   ... --phone                the at-0.5 still again on a phone held upright
//                              (375x812) and sideways (812x375), touch, density 2
//   ... --skip-check           only this: a round started, a key pressed 1 s into
//                              the introduction, a still 0.5 s later, and the
//                              time from the key to the card gone printed
//
// For each hole: FIVE STILLS with the interface as a player sees it, the sweep
// frozen through lab.intro({at}) at 0, 0.25, 0.5, 0.75 and 1 (1 is the
// sweep's last picture, the green and the flag), each once the card has faded
// in; then lab.intro(null) lets it run on into the address view, and a sixth
// still is taken 1.5 s after it ends. A contact strip of the six. A JSON
// beside them: per hole its length, par and the sweep's seconds, and for each
// still the eye and the look (world metres, lab.introState()), the eye's
// height over the ground under it, the distance from the eye to the pin
// (along the ground and straight), and any tree whose trunk and crown the eye
// is inside (the generator's own trees, a cylinder of the tree's radius from
// its foot to its top), so a tree through the camera is found by reading too.
//
// The course is found here, in Node, from the generator the build was made
// from, and checked in the page (the pin where the generator put it), so the
// ground and trees read here are the build's.
//
// THE CLOCK. The stills are frozen, so time does not matter to them. A clip is
// recorded on the stepped clock (record.mjs virtualClock, installed on every
// page and idle until a clip starts), so the sweep plays at exactly its own
// pace however long each frame takes. The card's fade is a CSS animation,
// which runs on the real clock: during a clip each frame puts the card's
// animations at the stepped clock's time (`cardOnClock`), so its fade in and
// out are in step with the sweep.
//
// Pictures at screen size (1600x900, density 1). One browser; the strips are
// joined by contact-sheet.mjs after it has closed. Through the gate
// (tools/gpu-gate.mjs, one job beside a game) and logged.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {launch} from './capture.mjs';
import {virtualClock, recordPage, checkVideos} from './record.mjs';
import {gpuGate, logRun, readCard} from '../gpu-gate.mjs';
import {generateWorld} from '../../src/course.js';
import {DEFAULT_COURSE} from '../../src/settings-schema.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const flag = (name, fallback) => { const i = argv.indexOf('--' + name); return i >= 0 ? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true) : fallback; };
const BUILD_FILE = path.resolve(ROOT, String(flag('build', path.join('dist', 'index.html'))));
if (!fs.existsSync(BUILD_FILE)) throw Error(`No build at ${BUILD_FILE}`);
const NAME = String(flag('name', path.basename(path.dirname(BUILD_FILE)))).replace(/[^A-Za-z0-9._-]+/g, '-');
const OUT = path.resolve(ROOT, String(flag('out', path.join('bench', 'shots', 'p5-part3'))));
const BIOME = String(flag('biome', 'redwood')), SEED = String(flag('seed', 'overhaul')), TIER = String(flag('tier', 'ultra')), HOLES = 9;
const CLIPS = !!flag('clips', false), PHONE = !!flag('phone', false), SKIP_CHECK = !!flag('skip-check', false);
const W = 1600, H = 900;
const AT = [0, .25, .5, .75, 1];
// After the introduction ends, before the address still (and the clip's tail).
const AFTER = 1.5;
const r2 = v => +v.toFixed(2);

// ------------------------------------------------------------ the course
const WORLD = generateWorld({...DEFAULT_COURSE, season: 'summer', seed: SEED, biome: BIOME, holes: HOLES});
// PICKING THE HOLES. Hole 1; the first par 3; and the sharpest dogleg of the
// nine: the hole whose centre line (`center(z)`, the line the sweep flies)
// bends most, read as the largest angle, over every corner point from 20% to
// 80% of the way, between the line from the tee to the corner and the line
// from the corner to the green. Par 4s and 5s only, not a hole already picked.
function bendOf(h) {
 const L = h.length, p = z => ({x: h.center(Math.max(0, Math.min(L, z))), z});
 const a = p(0), b = p(L);
 let best = 0, at = null;
 for (let z = L * .2; z <= L * .8; z += L / 60) {
  const c = p(z), u = Math.atan2(c.x - a.x, c.z - a.z), v = Math.atan2(b.x - c.x, b.z - c.z);
  const d = Math.abs(((v - u) * 180 / Math.PI + 540) % 360 - 180);
  if (d > best) { best = d; at = z; }
 }
 return {degrees: +best.toFixed(1), corner: at == null ? null : Math.round(at)};
}
const picked = [];
const HOLES_ARG = flag('holes', flag('hole', null));
if (HOLES_ARG && HOLES_ARG !== true) for (const n of String(HOLES_ARG).split(',')) {
 const i = Number(n) - 1;
 if (!WORLD.holes[i]) throw Error(`--holes ${n}: the course has holes 1 to ${WORLD.holes.length}`);
 picked.push({hole: i, why: 'asked for (--holes)'});
} else {
 picked.push({hole: 0, why: 'hole 1 (the round\'s first)'});
 const p3 = WORLD.holes.findIndex(h => h.par === 3);
 if (p3 >= 0 && p3 !== 0) picked.push({hole: p3, why: `the first par 3 (${Math.round(WORLD.holes[p3].length)} m)`});
 else if (p3 < 0) console.log('  no par 3 on this course');
 const bends = WORLD.holes.map((h, i) => ({i, par: h.par, ...bendOf(h)})).filter(b => b.par >= 4 && !picked.some(p => p.hole === b.i)).sort((a, b) => b.degrees - a.degrees);
 if (bends[0]) picked.push({hole: bends[0].i, dogleg: true, why: `the sharpest dogleg: its centre line turns ${bends[0].degrees} degrees at ${bends[0].corner} m (next: ${bends.slice(1, 3).map(b => `hole ${b.i + 1} ${b.degrees}`).join(', ')}; hole 1 turns ${bendOf(WORLD.holes[0]).degrees})`});
}
// The clips: hole 1 and the dogleg (or, with --holes, the first and last asked).
const clipHoles = new Set(HOLES_ARG && HOLES_ARG !== true ? [picked[0].hole, picked.at(-1).hole] : [0, ...picked.filter(p => p.dogleg).map(p => p.hole)]);

const treeAt = eye => WORLD.trees.filter(t => Math.hypot(t.x - eye.x, t.z - eye.z) < t.r && eye.y >= t.y && eye.y <= t.y + t.h).map(t => `${t.kind} ${t.h.toFixed(0)} m`);
// What a still's eye and look say, from the generator's ground and trees.
function reading(hole, s) {
 const h = WORLD.holes[hole], pin = h.worldPin, ground = WORLD.height(s.eye.x, s.eye.z), pinY = WORLD.height(pin.x, pin.z);
 return {eye: s.eye, look: s.look, t: r2(s.t), overGround: r2(s.eye.y - ground), overWater: WORLD.waterLevel != null && ground < WORLD.waterLevel ? r2(s.eye.y - WORLD.waterLevel) : null,
  toPinGround: r2(Math.hypot(pin.x - s.eye.x, pin.z - s.eye.z)), toPin: r2(Math.hypot(pin.x - s.eye.x, pinY - s.eye.y, pin.z - s.eye.z)), inTree: treeAt(s.eye)};
}

// ------------------------------------------------------------ the page
const gate = gpuGate({goal: flag('goal', 'fairway-1-0-piece5'), whileGaming: 'alone', lookSeconds: 5});
const started = new Date().toISOString();
const browser = await launch();
const errors = [];
// THE CARD ON THE STEPPED CLOCK (see the top): after each step every
// animation on #holeIntro is held at the stepped clock's time since it began.
function cardOnClock() {
 const vc = window.__vclock; if (!vc) return;
 const began = new WeakMap(), advance = vc.advance;
 vc.advance = ms => {
  advance(ms);
  for (const a of document.getAnimations()) {
   if (a.effect?.target?.id !== 'holeIntro') continue;
   if (!began.has(a)) began.set(a, vc.now - ms);
   a.pause(); a.currentTime = Math.min(vc.now - began.get(a), a.effect.getComputedTiming().endTime);
  }
 };
}
// A page with the round on hole 1, the introduction ON (nothing seeded).
async function openPage(ctx = {viewport: {width: W, height: H}, deviceScaleFactor: 1}) {
 const page = await (await browser.newContext(ctx)).newPage();
 page.on('pageerror', e => errors.push(String(e.message).split('\n')[0]));
 page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
 page.on('dialog', d => { console.log(`  a dialog: "${d.message().slice(0, 100)}" (dismissed)`); d.dismiss().catch(() => {}); });
 await page.addInitScript(virtualClock);
 await page.addInitScript(cardOnClock);
 await page.addInitScript(q => {
  localStorage.setItem('fairway-graphics-v1', JSON.stringify({quality: q, autoResolution: false, frameCap: 0, textSize: 100}));
  localStorage.setItem('fairway-coach-v1', '1');
  localStorage.removeItem('fairway-round-v1');
  if (!localStorage.getItem('fairway-profiles-v1')) localStorage.setItem('fairway-profiles-v1', JSON.stringify({version: 3, main: 'pfair', profiles: [{id: 'pfair', name: 'Alex', created: Date.now(), xp: 9400, counters: {}, bests: {}, rounds: []}]}));
  // THE KEY'S MOMENT for --skip-check, on the window before the game's own
  // listener (an init script runs first), which swallows the key.
  addEventListener('keydown', () => { window.__keyAt ??= performance.now(); }, true);
 }, TIER);
 await page.goto(pathToFileURL(BUILD_FILE).href);
 await page.waitForFunction(() => window.lab && window.lab.course && !document.getElementById('mainMenu').hidden && !document.getElementById('splash'), null, {timeout: 120000});
 if (!await page.evaluate(() => typeof window.lab.intro === 'function' && typeof window.lab.introState === 'function')) throw Error('this build has no lab.intro (a build from before piece 5, part 3)');
 await page.evaluate(o => window.lab.course(o), {biome: BIOME, holes: HOLES, seed: SEED, season: 'summer'});
 await page.waitForFunction(() => document.getElementById('generating')?.hidden !== false, null, {timeout: 120000});
 const st = await page.evaluate(() => { const s = window.lab.state(); return {pin: s.pinAt, hole: s.turn?.hole}; });
 const pin = WORLD.holes[0].pin;
 if (st.hole !== 0 || Math.hypot(st.pin.x - pin.x, st.pin.z - pin.z) > 1) throw Error(`this build's course is not the generator's: hole ${st.hole + 1}, pin ${JSON.stringify(st.pin)}, expected ${JSON.stringify(pin)}`);
 return page;
}
const state = page => page.evaluate(() => window.lab.introState());
// The forecast card holds the sweep at its first picture: put away as a tap does.
const forecastAway = page => page.evaluate(() => { const f = document.getElementById('forecastCard'); if (f && !f.hidden) { f.click(); return true; } return false; });
async function until(page, test, what, seconds = 30) {
 const end = Date.now() + seconds * 1000;
 for (;;) { const s = await state(page); if (test(s)) return s; if (Date.now() > end) throw Error(`${what}: not in ${seconds} s (${JSON.stringify(s)})`); await forecastAway(page); await page.waitForTimeout(100); }
}
// The card settled: its animations finished (or none), so it is fully in --
// or, past hole-intro.js `cardShare` of the sweep, fully gone (it leaves
// before the green fills the picture).
const cardIn = page => page.waitForFunction(() => { const el = document.getElementById('holeIntro'); return el && !el.hidden && el.getAnimations().every(a => a.playState === 'finished') && ['0', '1'].includes(getComputedStyle(el).opacity); }, null, {timeout: 10000});
// The sweep frozen at `at`, the card fully in, two frames drawn there.
async function frozenAt(page, at) {
 await page.evaluate(a => window.lab.intro({at: a}), at);
 const s0 = await until(page, s => s.state === 'playing' && s.card && s.seconds > 0, `the introduction at ${at}`);
 await until(page, s => Math.abs(s.t - Math.min(at * s0.seconds, s0.seconds - 1e-3)) < .02, `the sweep at ${at}`);
 await cardIn(page);
 await page.waitForTimeout(500);
 return state(page);
}
// To a hole (0-based), with its introduction under way or ended.
async function toHole(page, hole) {
 const now = await page.evaluate(() => window.lab.state().turn?.hole);
 if (now !== hole) {
  await page.evaluate(n => window.lab.hole(n), hole);
  const pin = WORLD.holes[hole].pin, st = await page.evaluate(() => window.lab.state().pinAt);
  if (Math.hypot(st.x - pin.x, st.z - pin.z) > 1) throw Error(`hole ${hole + 1}: the pin is at ${JSON.stringify(st)}, the generator's at ${JSON.stringify(pin)}`);
 }
 await forecastAway(page);
}
const shoot = page => page.screenshot({type: 'jpeg', quality: 90});

const runInfo = {build: path.relative(ROOT, BUILD_FILE), name: NAME, biome: BIOME, seed: SEED, tier: TIER, size: [W, H], picked, holes: [], phone: [], skipCheck: null};
const written = [], strips = [];
let result = 'ok', failure = null;
fs.mkdirSync(OUT, {recursive: true});
const base = h => `${BIOME}-${SEED}-h${h + 1}`;
try {
 if (SKIP_CHECK) {
  // ---------------------------------------------------- the skip, measured
  const page = await openPage();
  await until(page, s => s.state === 'playing' && s.card, 'the introduction to start');
  const at = await until(page, s => s.t >= 1, 'the sweep 1 s in', 20);
  await page.evaluate(() => {
   window.__keyAt = null; window.__cardGone = null; window.__frameAfter = null;
   const el = document.getElementById('holeIntro');
   new MutationObserver(() => { if (el.hidden && window.__cardGone == null) { window.__cardGone = performance.now(); requestAnimationFrame(() => { window.__frameAfter = performance.now(); }); } }).observe(el, {attributes: true, attributeFilter: ['hidden']});
  });
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => ({key: window.__keyAt, gone: window.__cardGone, frame: window.__frameAfter, map: document.getElementById('world').classList.contains('aim-view'), ...window.lab.introState()}));
  const file = `${base(0)}-skip-0.5s-after-key-${NAME}.jpg`;
  fs.writeFileSync(path.join(OUT, file), await shoot(page));
  const res = {keyAtSweep: r2(at.t), keyToCardGoneMs: m.gone != null && m.key != null ? +(m.gone - m.key).toFixed(1) : null, keyToNextFrameMs: m.frame != null && m.key != null ? +(m.frame - m.key).toFixed(1) : null,
   after: {state: m.state, card: m.card, fromBall: m.fromBall == null ? null : r2(m.fromBall), bigMapOpened: m.map}};
  runInfo.skipCheck = res; written.push({file, what: 'the address view 0.5 s after a key (M) pressed 1 s into hole 1\'s introduction', note: JSON.stringify(res)});
  console.log(`  SKIP: the key ${res.keyAtSweep} s into the sweep; card gone ${res.keyToCardGoneMs} ms after it, the next frame drawn ${res.keyToNextFrameMs} ms after it; 0.5 s later the introduction is ${m.state}, card ${m.card ? 'UP' : 'gone'}, the camera ${res.after.fromBall} m from the ball, the big map ${m.map ? 'OPENED (the key was acted on)' : 'not opened'}`);
  await page.context().close();
 } else {
  for (const p of picked) { const h = WORLD.holes[p.hole]; console.log(`  hole ${p.hole + 1} (par ${h.par}, ${Math.round(h.length)} m): ${p.why}`); }
  const page = await openPage();
  await until(page, s => s.state === 'playing', 'hole 1\'s introduction to start');
  for (const p of picked) {
   await toHole(page, p.hole);
   const h = WORLD.holes[p.hole], rec = {hole: p.hole + 1, par: h.par, length: r2(h.length), why: p.why, stills: []};
   const frames = [];
   for (const at of AT) {
    const s = await frozenAt(page, at);
    rec.seconds = r2(s.seconds);
    frames.push({label: `at${at.toFixed(2)}`, buf: await shoot(page)});
    rec.stills.push({at, ...reading(p.hole, s), card: s.card});
   }
   await page.evaluate(() => window.lab.intro(null));
   await until(page, s => s.state === 'idle', `hole ${p.hole + 1}'s introduction to end`, 20);
   await page.waitForTimeout(AFTER * 1000);
   const sa = await state(page);
   frames.push({label: 'address', buf: await shoot(page)});
   rec.stills.push({at: 'address', ...reading(p.hole, {...sa, t: 0}), card: sa.card, fromBall: sa.fromBall == null ? null : r2(sa.fromBall)});
   const name = `${base(p.hole)}-intro-${NAME}`, dir = path.join(OUT, 'frames', name);
   fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
   frames.forEach((f, i) => fs.writeFileSync(path.join(dir, `${name}-${i + 1}-${f.label}.jpg`), f.buf));
   strips.push({name, dir, cols: 3});
   written.push({file: `${name}-strip.jpg`, what: `hole ${p.hole + 1}: the sweep at ${AT.join(', ')}, then the address view ${AFTER} s after it ends (frames under frames/${name}/)`});
   for (const s of rec.stills) console.log(`    ${String(s.at).padEnd(8)} eye ${s.eye.x.toFixed(1)},${s.eye.y.toFixed(1)},${s.eye.z.toFixed(1)}  ${s.overGround.toFixed(1)} m over the ground  ${s.toPinGround.toFixed(0)} m to the pin${s.inTree.length ? `  INSIDE ${s.inTree.join(', ')}` : ''}${s.card ? '' : '  (no card)'}`);
   // The clip: the introduction again from its start, on the stepped clock.
   if (CLIPS && clipHoles.has(p.hole)) {
    // The stepped clock first, in the same task, so not a frame of the sweep
    // passes on the real clock while the encoders are set up.
    await page.evaluate(() => { window.__vclock.start(); window.lab.intro({at: 0}); window.lab.intro(null); });
    const s = await state(page);
    const seconds = Math.ceil((s.seconds + 1 + AFTER) * 10) / 10;
    const file = path.join(OUT, `${base(p.hole)}-intro-clip-${NAME}.webm`);
    await recordPage(page, {seconds, fps: 30, outputs: [{kind: 'webm', codec: 'vp09.00.40.08', width: 1280, height: 720, bitrate: 6e6}], files: [file]});
    const end = await state(page);
    written.push({file: path.basename(file), what: `clip of hole ${p.hole + 1}'s introduction, ${seconds} s from its start (the sweep ${s.seconds.toFixed(2)} s, the settle 1 s, then ${AFTER} s of the address view)`, note: `at the clip's end the introduction is ${end.state}${end.card ? ', the card UP' : ''}`});
    rec.clip = path.basename(file);
    await until(page, s => s.state === 'idle', 'the clip\'s introduction to end', 20);
   }
   runInfo.holes.push(rec);
  }
  if (CLIPS) console.log('  ' + (await checkVideos(browser, written.filter(w => w.file.endsWith('.webm')).map(w => path.join(OUT, w.file)))).join('\n  '));
  await page.context().close();
  // ---------------------------------------------------- the phone
  if (PHONE) for (const [way, vw, vh] of [['upright', 375, 812], ['sideways', 812, 375]]) {
   const pp = await openPage({viewport: {width: vw, height: vh}, deviceScaleFactor: 2, isMobile: true, hasTouch: true});
   await until(pp, s => s.state === 'playing', 'hole 1\'s introduction to start (phone)');
   for (const p of picked) {
    await toHole(pp, p.hole);
    const s = await frozenAt(pp, .5);
    const file = `${base(p.hole)}-intro-at0.50-phone-${way}-${NAME}.jpg`;
    fs.writeFileSync(path.join(OUT, file), await shoot(pp));
    const fit = await pp.evaluate(() => { const r = document.getElementById('holeIntro').getBoundingClientRect(); return {left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom), inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight}; });
    runInfo.phone.push({hole: p.hole + 1, way, size: [vw, vh], card: fit, ...reading(p.hole, s)});
    written.push({file, what: `hole ${p.hole + 1} at 0.5 of the sweep, a phone held ${way} (${vw}x${vh}, density 2)`, note: `the card ${fit.inside ? 'inside' : 'NOT inside'} the screen at ${fit.left},${fit.top} to ${fit.right},${fit.bottom}`});
   }
   await pp.context().close();
  }
 }
} catch (e) { result = String(e.message).split('\n')[0]; failure = e; } finally {
 await browser.close();
 logRun({goal: flag('goal', 'fairway-1-0-piece5'), tool: 'capture/intro', run: gate.run, what: `intro ${NAME} ${BIOME} ${SEED}${SKIP_CHECK ? ' skip-check' : ` holes ${picked.map(p => p.hole + 1).join(',')}`}${CLIPS ? ' clips' : ''}${PHONE ? ' phone' : ''}`, build: path.relative(ROOT, BUILD_FILE), started, before: {util: gate.util, temp: gate.temp}, after: readCard(), result});
}
// The strips, after the game's browser has closed (one browser at a time).
for (const s of strips) {
 const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'capture', 'contact-sheet.mjs'), s.dir, String(s.cols), path.join(OUT, `${s.name}-strip.jpg`)], {cwd: ROOT, encoding: 'utf8'});
 if (r.status !== 0) console.log(`  contact-sheet for ${s.name} FAILED: ${r.stderr || r.stdout}`);
}
runInfo.errors = [...new Set(errors)];
runInfo.stoppedBy = failure ? result : null;
const jsonFile = path.join(OUT, `intro-${NAME}-${BIOME}-${SEED}${SKIP_CHECK ? '-skip' : ''}.json`);
runInfo.written = written;
fs.writeFileSync(jsonFile, JSON.stringify(runInfo, null, 1));
console.log(`\n${path.relative(ROOT, OUT)} · ${path.basename(jsonFile)}`);
for (const w of written) console.log(`  ${w.file.padEnd(64)} ${w.what}${w.note ? `\n  ${''.padEnd(64)} ${w.note}` : ''}`);
if (runInfo.errors.length) console.log(`  page errors: ${runInfo.errors.slice(0, 5).join(' | ')}`);
if (failure) { console.log(`\nTHE RUN STOPPED EARLY: ${failure.stack || failure.message}`); process.exitCode = 1; }
