// THE 1.0 INTERFACE AT 4K (18 October 2026, for the 1.0 website): every screen
// a visitor should see, with the interface in the picture. The page is
// 1920x1080 at density 2, so the interface is laid out as on a 1080p screen
// and drawn at 3840x2160 -- text and leaning panels as sharp as the course.
//   <out>/screens/<name>.png (4K master) / -3840.jpg / .jpg (2560) / -thumb.jpg (960)
// under $MEDIA_OUT (default bench/shots/media). Not committed; the owner
// picks for the site. Every screen is checked to be drawn on Ultra at full
// resolution in the page before it is saved (assertUltra, since 18 December
// 2026; it had no check before).
//
// THE COURSES the round screens show are media-set.mjs SCREEN_COURSES, each a
// different landscape (since 18 December 2026; until then one desert course,
// seed MESA, stood in every round picture).
//
// Needs the capture build first: node tools/capture/build-hooked.mjs
//   node tools/capture/screens.mjs [name...]   (no names: all)
// Each screen opens the game afresh (about 15 s on the graphics card). Run a
// handful at a time (docs/CAPTURE.md, *GPU batches*).
import {launch, openGame, save, saveStill, assertUltra, hourFor, gpuGate, HIDE_HUD, hideBallAndAim} from './capture.mjs';
import {landscape, SCREEN_COURSES} from './media-set.mjs';

const OUT = `${process.env.MEDIA_OUT || 'bench/shots/media'}/screens`;
const wait = (p, ms) => p.waitForTimeout(ms);
const click = (p, id) => p.evaluate(i => { const e = document.getElementById(i); if (!e) throw Error('no #' + i); e.click(); }, id);
const step = (p, label) => p.evaluate(l => { const b = [...document.querySelectorAll('#drawer .sx-steps .sx-step')].find(x => x.getAttribute('aria-label') === l || x.textContent.trim().toUpperCase().endsWith(l.toUpperCase())); if (!b) throw Error('no step ' + l); b.click(); }, label);
const pressText = (p, text) => p.getByRole('button', {name: text, exact: true}).filter({visible: true}).first().click({timeout: 15000});
// A course in play, at a time of day, the arrival over. `screen` names its
// course in SCREEN_COURSES (a landscape of media-set.mjs and a hole, 0-based).
async function round(p, screen, {when = 'afternoon', hour = null, group = GROUP, settle = 9000} = {}) {
 const c = SCREEN_COURSES[screen];
 if (!c) throw Error(`no course for the screen "${screen}" in media-set.mjs SCREEN_COURSES`);
 const l = landscape(c.land), hole = c.hole ?? l.hole, seed = c.seed ?? l.seed;
 await p.evaluate(([c, g]) => window.lab.course(c, g), [{biome: l.biome, holes: 9, seed}, group]);
 await p.waitForFunction(() => document.getElementById('generating')?.hidden !== false, null, {timeout: 120000});
 if (hole) await p.evaluate(h => window.lab.hole(h), hole);
 await p.evaluate(at => { const v = window.__view; v.daylight.hour = at; v.daylight.rate = 0; }, hour ?? hourFor(l.biome, c.when ?? when));
 await wait(p, settle);
 return {l, hole, seed};
}
// The forecast card (weather at a round's start) put away as a tap does.
const forecastAway = p => p.evaluate(() => { const f = document.getElementById('forecastCard'); if (f && !f.hidden) { f.click(); return true; } return false; });

// THE SHOT'S MOMENTS AS FEATURE STILLS (piece 5; 18 December 2026): a ball
// splashing into water, a bunker shot's fan of sand, an iron's divot, fired
// through lab.moment on the stepped clock (record.mjs virtualClock, so the
// picture is exactly `seconds` after the firing however long a 4K frame
// takes), the interface hidden. The spot is found in the page from the hole
// the round is on (the hole's own frame, tee at 0, 0, which lab.moment takes),
// as moments.mjs finds its spots in Node: water 3 m all round, the nearest to
// the pin; the greenside bunker with sand 1.5 m round its middle nearest the
// pin; fairway 2.5 m all round on the line of play about 70 m short of the
// pin. The camera stands on dry ground looking at the spot.
// `back` and `side` metres from the spot (toward the tee, then across),
// `up` the eye over the ground there, `lift` the aim over the spot.
// MOMENT_PROBE=0.1,0.2,0.4 (seconds) takes small pictures at those times
// instead of the 4K still, under <out>/screens/probe/, to choose `seconds`
// (the first time listed shows nothing moved: the clock hand-off below).
const MOMENTS = {
 splash: {seconds: .35, speed: 30, back: 4.5, side: 1.5, up: 1.4, lift: .6},
 'sand-blast': {seconds: .35, back: 5, side: 2, up: 1.3, lift: .5},
 divot: {seconds: .2, speed: 40, back: 1.8, side: .8, up: .5, lift: .1},
};
// (Chosen from a probe at 0.08 to 0.9 s, 18 December 2026: the splash's
// column stands and its rings spread by 0.3-0.4 s; the sand's fan is
// widest about 0.4 s; the divot's turf is in the air 0.15-0.25 s and small,
// so its camera is 1.8 m away at half a metre.)
const PROBE = process.env.MOMENT_PROBE ? process.env.MOMENT_PROBE.split(',').map(Number) : null;
async function momentStill(p, kind) {
 const m = MOMENTS[kind];
 const {hole} = await round(p, 'moments', {group: {...GROUP, players: GROUP.players.slice(0, 1)}});
 const spot = await p.evaluate(([kind, m]) => {
  const h = window.__view.course, pin = h.pin, tee = h.tee;
  const ring = (x, z, r, s) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => h.surface(x + a, z + b) === s);
  const toward = (a, b, d) => { const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; return {x: a.x + dx / l * d, z: a.z + dz / l * d}; };
  let at = null;
  if (kind === 'splash') {
   let best = Infinity;
   for (let z = -20; z <= h.length + 60; z += 2) for (let x = -90; x <= 90; x += 2) if (ring(x, z, 3, 'water')) { const d = Math.hypot(x - pin.x, z - pin.z); if (d < best) { best = d; at = {x, z}; } }
  } else if (kind === 'sand-blast') {
   const b = h.bunkers.filter(b => b.greenSide && ring(b.x, b.z, 1.5, 'sand')).sort((a, b) => Math.hypot(a.x - pin.x, a.z - pin.z) - Math.hypot(b.x - pin.x, b.z - pin.z))[0];
   if (b) at = {x: b.x, z: b.z};
  } else {
   for (const back of [70, 60, 80, 50, 90, 40, 100]) { const z = pin.z - back; if (z < 10) continue; const x = h.center(z); if (ring(x, z, 2.5, 'fairway')) { at = {x, z}; break; } }
  }
  if (!at) return null;
  // The camera: back from the spot toward the tee (so the green is beyond
  // the moment) and a little to the side, close. Over a pond the ground
  // under the camera is the pond's bed, so heights there are lifted by the
  // pond's depth (as moments.mjs does).
  const back = m.back, from0 = toward(at, tee, back);
  const sx = (tee.z - at.z) / (Math.hypot(tee.x - at.x, tee.z - at.z) || 1), sz = -(tee.x - at.x) / (Math.hypot(tee.x - at.x, tee.z - at.z) || 1);
  const from = {x: from0.x + sx * m.side, z: from0.z + sz * m.side};
  const pond = h.ponds.find(q => Math.hypot(q.x - at.x, q.z - at.z) < Math.max(q.rx, q.rz) + 3);
  const wet = q => h.surface(q.x, q.z) === 'water' ? (pond?.depth ?? 0) : 0;
  return {at, from, wetFrom: wet(from), wetAt: wet(at), aim: Math.atan2(pin.x - at.x, pin.z - at.z) * 180 / Math.PI};
 }, [kind, m]);
 if (!spot) throw Error(`no spot for ${kind} on this hole`);
 const up = m.up + spot.wetFrom, lift = m.lift + spot.wetAt;
 await p.evaluate(([hole, from, to, up, lift]) => {
  const lab = window.lab;
  const a = lab.camera({hole, across: to.x, along: to.z, height: lift}), b = lab.camera({hole, across: from.x, along: from.z, height: up});
  const yaw = Math.atan2(a.x - b.x, a.z - b.z) * 180 / Math.PI, pitch = Math.atan2(a.y - b.y, Math.hypot(a.x - b.x, a.z - b.z)) * 180 / Math.PI;
  lab.camera({x: b.x, z: b.z, height: up, yaw, pitch});
 }, [hole, spot.from, spot.at, up, lift]);
 await p.addStyleTag({content: HIDE_HUD + '#swingPad{display:none!important}'});
 await hideBallAndAim(p);
 await wait(p, 2500);
 await p.evaluate(() => window.__vclock.start());
 p.stopClockAfter = true;
 const advance = s => p.evaluate(n => { for (let i = 0; i < n; i++) window.__vclock.advance(1000 / 60); }, Math.round(s * 60));
 const fire = async () => {
  const fired = await p.evaluate(([k, o]) => window.lab.moment(k, o), [kind, {x: spot.at.x, z: spot.at.z, aim: spot.aim, ...(m.speed ? {speed: m.speed} : {})}]);
  if (!fired) throw Error(`lab.moment('${kind}') fired nothing`);
  return fired;
 };
 if (PROBE) {
  for (const t of PROBE) {
   const fired = await fire();
   await advance(t);
   console.log('  probe ' + await save(p, [{file: `${OUT}/probe/${kind}-${t.toFixed(2)}s.jpg`, width: 1280, quality: .85}]));
   await advance((fired.life ?? 2.5) + .5 - t);
  }
  p.probed = true;
  return;
 }
 // FIRED TWICE: the game's frame callback asked for before __vclock.start()
 // is still with the browser's real requestAnimationFrame (record.mjs
 // virtualClock queues only what is asked for once the clock is on), so
 // the first synchronous run of advance() steps an empty queue and nothing
 // moves; the first 4K stills of 18 December 2026 showed the 0.35 s splash
 // and fan as they are at the instant of firing. One is fired and "run out"
 // first (a no-op that lets the real frame through), then the pictured one.
 const first = await fire();
 await advance((first.life ?? 2.5) + .5);
 await fire();
 await advance(m.seconds);
}
const SHOT = {speed: 67, vla: 11.5, hla: .5, spin: 2700, spinAxis: -2};
// The capture golfers (capture.mjs openGame), so the golfer chips name people
// rather than the lab's placeholder 'Bench'.
const GROUP = {players: [{name: 'Alex', profile: 'pfair', team: 'A', hand: 'RH'}, {name: 'Sam', profile: 'psam', team: 'A', hand: 'RH'}, {name: 'Jordan', profile: 'pjo', team: 'B', hand: 'LH'}], mode: 'stroke', tee: 'blue'};
// Range shots as a launch monitor sends them: a wedge, irons, a driver.
const RANGE = [{speed: 45, vla: 26, hla: -1, spin: 8200, spinAxis: 2}, {speed: 52, vla: 19, hla: 1.5, spin: 6400, spinAxis: -3}, {speed: 54, vla: 18, hla: -.5, spin: 6100, spinAxis: 4},
 {speed: 60, vla: 14, hla: 2, spin: 4800, spinAxis: -5}, {speed: 67, vla: 11.5, hla: .5, spin: 2700, spinAxis: -2}, {speed: 69, vla: 12, hla: -2, spin: 2500, spinAxis: 6}];

export const SCREENS = [
 // The menu's camera is held half way along its pass by openGame (piece 5,
 // part 4), so this picture is never taken in its fade and always at the
 // same point of the pass (the hole is still a fresh one each run).
 {name: 'main-menu', go: async p => { await wait(p, 2500); }},
 {name: 'play-course', go: async p => { await click(p, 'menuPlay'); await wait(p, 4000); }},
 {name: 'play-golfers', go: async p => { await click(p, 'menuPlay'); await wait(p, 1000); await step(p, 'Golfers'); await wait(p, 800);
  for (let i = 0; i < 2; i++) { await p.evaluate(() => document.querySelector('#drawer [data-add]')?.click()); await wait(p, 500); }
  await wait(p, 1000); }},
 {name: 'play-format', go: async p => { await click(p, 'menuPlay'); await wait(p, 1000); await step(p, 'Format'); await wait(p, 1500); }},
 {name: 'course-of-the-week', go: async p => { await click(p, 'menuWeekly'); await wait(p, 4000); }},
 {name: 'challenges', go: async p => { await click(p, 'menuChallenges'); await wait(p, 3000); }},
 {name: 'endless', go: async p => { await click(p, 'menuEndless'); await wait(p, 5000); }},
 {name: 'saved-courses', go: async p => { await click(p, 'menuCourses'); await wait(p, 3000); }},
 {name: 'profile', go: async p => { await click(p, 'menuProfile'); await wait(p, 2500); }},
 {name: 'locker', go: async p => { await click(p, 'menuProfile'); await wait(p, 1500); await p.evaluate(() => document.querySelector('[data-hub-tab="Locker"]')?.click()); await wait(p, 1500); }},
 {name: 'launch-monitor', go: async p => { await click(p, 'menuMonitor'); await wait(p, 2500); }},
 {name: 'graphics', go: async p => { await click(p, 'menuGraphics'); await wait(p, 2000); }},
 {name: 'round', go: async p => { await round(p, 'round'); }},
 {name: 'shot-card', go: async p => {
  await round(p, 'shot-card');
  await p.evaluate(s => window.__takeShot(s), SHOT);
  await p.waitForFunction(() => document.getElementById('shotCard') && !document.getElementById('shotCard').hidden, null, {timeout: 30000});
  await wait(p, 900);
 }},
 {name: 'big-map', go: async p => { await round(p, 'big-map'); await p.keyboard.press('KeyM'); await wait(p, 1500); }},
 {name: 'pause', go: async p => { await round(p, 'pause'); await p.keyboard.press('Escape'); await wait(p, 1200); }},
 {name: 'scorecard', go: async p => { await round(p, 'scorecard'); await p.keyboard.press('Escape'); await wait(p, 800); await click(p, 'scoreNav'); await wait(p, 1800); }},
 {name: 'night-round', go: async p => { await round(p, 'night-round', {hour: 21.5}); await p.evaluate(() => window.__view.setFloodlights(true)); await wait(p, 4000); }},
 // A putt being read (added for the website's greens panel): one golfer, a
 // 7-iron onto Links' 176-yard par 3, then the slope grid and the heat map on.
 // Since 13 November 2026 the slope grid and the downhill markers (readFlow;
 // the owner: "It should show the break indicators too"), and the heat map
 // off: with all three on, its colour washed the markers out.
 // Fails rather than saving if the ball misses the green.
 {name: 'putting', go: async p => {
  await round(p, 'putting', {group: {...GROUP, players: GROUP.players.slice(0, 1)}});
  // The ball put on the green, 4 m short of the pin on the line from the tee
  // (8 November 2026: a scripted tee shot misses whenever the hole changes).
  await p.evaluate(() => { const v = window.__view, pin = v.course.pin, tee = v.course.tee || v.course.worldTee; const dx = (tee?.x ?? pin.x) - pin.x, dz = (tee?.z ?? pin.z - 40) - pin.z, d = Math.hypot(dx, dz) || 1; window.__play({x: pin.x + dx / d * 4, z: pin.z + dz / d * 4}); });
  await wait(p, 4000);
  if (!await p.evaluate(() => window.lab.state().camera.onGreen)) throw Error('the ball is not on the green');
  // The buttons toggle, and since the 1.0 work the slope grid and the
  // downhill markers are on from the first round (main.js READING_DEFAULT):
  // pressed blindly, as until 18 December 2026, they turned both OFF.
  await p.evaluate(() => { for (const [id, key] of [['readSlope', 'greenGrid'], ['readFlow', 'greenFlow']]) if (!window.__view.config[key]) document.getElementById(id).click(); });
  if (!await p.evaluate(() => window.__view.config.greenGrid && window.__view.config.greenFlow)) throw Error('the slope grid and the downhill markers are not both on');
  await wait(p, 3500);
 }},
 {name: 'driving-range', go: async p => {
  await click(p, 'menuRange'); await wait(p, 1200);
  await pressText(p, 'Open the driving range').catch(async () => { await step(p, 'The range'); await wait(p, 600); await pressText(p, 'Open the driving range'); });
  await wait(p, 9000);
  // (Until 0.9.8 the range controls opened by themselves on arrival and Escape
  // put them away; they no longer do, and Escape opened the pause menu over the
  // picture, 8 November 2026.)
  for (const s of RANGE) {
   await p.waitForFunction(() => !window.lab.state().inFlight, null, {timeout: 30000});
   await p.evaluate(s => window.__takeShot(s), s); await wait(p, 2500);
   await p.waitForFunction(() => !window.lab.state().inFlight, null, {timeout: 30000}); await wait(p, 1500);
  }
  await wait(p, 1500);
 }},
 {name: 'course-studio', go: async p => { await click(p, 'menuStudio'); await wait(p, 3000); }},
 {name: 'course-studio-flight', go: async p => {
  await click(p, 'menuStudio'); await wait(p, 1500);
  await pressText(p, 'Grow this landscape').catch(() => pressText(p, 'Grow this landscapeR'));
  await p.waitForFunction(() => document.getElementById('world')?.dataset.mode === 'studio' && document.getElementById('generating')?.hidden !== false, null, {timeout: 90000});
  await wait(p, 6000);
 }},
 // THE COURSE-DRAWING SCREEN (piece 6; added 18 December 2026): Course
 // studio, Land & routing, Draw layout, an S dragged across the plot with
 // real pointer events (as smoke's draw-layout journey does).
 {name: 'draw-layout', go: async p => {
  await click(p, 'menuStudio'); await wait(p, 2000);
  await p.selectOption('#courseHoles', '9', {force: true}).catch(() => {});
  await p.locator('#drawer').getByText('Land & routing').first().click();
  await p.evaluate(() => document.getElementById('layoutDrawingDraw').scrollIntoView({block: 'center'}));
  await p.click('#layoutDrawingDraw');
  await p.waitForFunction(() => !!document.getElementById('layoutDrawSheet'), null, {timeout: 15000});
  await wait(p, 800);
  const box = await p.locator('#layoutDrawCanvas').boundingBox();
  const at = (u, v) => [box.x + u * box.width, box.y + v * box.height];
  await p.mouse.move(...at(.15, .2)); await p.mouse.down();
  for (let k = 1; k <= 60; k++) { const s = k / 60; await p.mouse.move(...at(.15 + .7 * s, .2 + .6 * s + .15 * Math.sin(s * Math.PI * 2))); }
  await p.mouse.up();
  await wait(p, 1200);
 }},
 // A HOLE'S INTRODUCTION (piece 5, part 3; added 18 December 2026): the
 // sweep held a fifth of the way along with its card fully in, the
 // interface as a player sees it. The one screen with introductions on.
 {name: 'hole-intro', open: {holeIntro: true}, go: async p => {
  await round(p, 'hole-intro', {settle: 1500});
  await p.evaluate(() => window.lab.intro({at: .2}));
  const end = Date.now() + 30000;
  for (;;) {
   await forecastAway(p);
   const s = await p.evaluate(() => window.lab.introState());
   if (s.state === 'playing' && s.card && s.seconds > 0 && Math.abs(s.t - .2 * s.seconds) < .05) break;
   if (Date.now() > end) throw Error(`the introduction would not hold (${JSON.stringify(s)})`);
   await wait(p, 150);
  }
  await p.waitForFunction(() => { const el = document.getElementById('holeIntro'); return el && !el.hidden && el.getAnimations().every(a => a.playState === 'finished') && getComputedStyle(el).opacity === '1'; }, null, {timeout: 10000});
  await wait(p, 1500);
 }},
 // THE HOLE FLYOVER (piece 5, part 4; added 18 December 2026), held 40% of
 // the way through its sweep, the interface as a player sees it.
 {name: 'flyover', go: async p => {
  await round(p, 'flyover');
  const first = await p.evaluate(() => window.lab.flyover({at: .5}));
  if (!first.on) throw Error('the Flyover did not start');
  const at = first.sweepSeconds * .4;
  await p.evaluate(a => window.lab.flyover({at: a}), at);
  await forecastAway(p);
  // The Flyover's toast ("Hole flyover · Escape or Return to ball ends it.")
  // stood at the top of the first picture: hidden.
  await p.addStyleTag({content: '#toast{display:none!important}'});
  await wait(p, 2500);
 }},
 // THE SHOT'S MOMENTS, the interface hidden (added 18 December 2026).
 {name: 'moment-splash', open: {virtualClock: true}, go: p => momentStill(p, 'splash')},
 {name: 'moment-sand', open: {virtualClock: true}, go: p => momentStill(p, 'sand-blast')},
 {name: 'moment-divot', open: {virtualClock: true}, go: p => momentStill(p, 'divot')},
];

const want = process.argv.slice(2);
const list = SCREENS.filter(s => !want.length || want.includes(s.name));
if (want.length && list.length !== want.length) throw Error(`unknown screen in: ${want.join(' ')} (known: ${SCREENS.map(s => s.name).join(' ')})`);
const b = await launch();
try {
 for (const s of list) {
  gpuGate(80, 3000);
  const p = await openGame(b, {width: 1920, height: 1080, density: 2, ...s.open});
  try {
   await s.go(p);
   if (p.probed) { await p.evaluate(() => window.__vclock.stop()).catch(() => {}); await p.context().close(); continue; }
   const u = await assertUltra(p);
   console.log(await saveStill(p, `${OUT}/${s.name}`), `(Ultra: shadow ${u.shadow}, pixel ratio ${u.ratio}, scale ${u.scale})`, p.errors.length ? p.errors.slice(0, 2) : '');
  } catch (e) { console.log(`${s.name}: FAILED ${e.message.split('\n')[0]}`); }
  if (p.stopClockAfter) await p.evaluate(() => window.__vclock.stop()).catch(() => {});
  await p.context().close();
 }
} finally { await b.close(); }
