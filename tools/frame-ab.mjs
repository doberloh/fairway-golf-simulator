#!/usr/bin/env node
// Two builds of the game, the same frames, measured alternately on the card.
//
//   node tools/frame-ab.mjs --goal <name> --cap 40 --a bench/ab/base.html --b dist/index.html
//   node tools/frame-ab.mjs --goal <name> --a bench/ab/base.html            one build alone
//   ... --tier ultra --biome redwood --rounds 2 --frames 150 --spots tee1,tee5,tee9
//   ... --season autumn         the course in that season: spring, summer (the default) or autumn
//   ... --device iphone-13      that device's screen and processor, its graphics scaled
//   ... --shots                 a screenshot per spot, compared A against B
//   ... --homes 45              the course with fairway homes at that density (its streets)
//   ... --round '<json>'        the round's rules (lab.course's group), e.g. the par 3 tees on
//   ... --scene                 after each spot, what the scene holds by group
//                               (lab.scene: triangles built, instances held in view)
//   ... --built <x.fairway>     a BUILT course from its file instead of a seeded one
//                               (the frame-rate goal, 9 November 2026: large built
//                               courses, Dinosaur Mountain first); `load ms` is then
//                               the wait from the file handed in to the course drawn
//   ... --spots fly1,fly5,flyhigh  free flight: 40 m over the middle of a hole, and
//                               250 m over the course (Low's trees follow the camera)
//   ... --hour 18.5             the course at that hour, the clock frozen there,
//   ... --hour golden           or at a time of day the capture views use
//                               (dawn, morning, noon, afternoon, golden, dusk,
//                               night: tools/capture/capture.mjs hourFor, a sun
//                               HEIGHT for --biome); without it the round's own
//                               clock, which starts at 12:00 and runs in real time
//   ... --moment splash         the shot's moment on screen while the frames are
//                               timed (piece 5, part 1): sand-blast, sand-land or
//                               splash, fired through lab.moment about 15 m in
//                               front of the camera, again every 1.2 s; tee and
//                               play spots only. A build with no lab.moment is
//                               measured with nothing fired, and its line says so.
//                               Part 2: turf-land and divot too (a build whose hook
//                               answers null for them is timed with nothing fired)
//   ... --marks 40              lab.layMarks(40) once before timing at each spot
//                               (pitch marks on the greens); a build without it
//                               is timed with none laid, and says so
//   ... --intro 0.5             the HOLE'S INTRODUCTION on screen (piece 5, part
//                               3): at each tee spot the page is put in the
//                               introduction of that hole frozen at that share of
//                               its sweep (lab.intro({at}), the card showing) and
//                               timed there; tee spots only. A build with no
//                               lab.intro is timed at the SAME eye and look, read
//                               first from the build that has it (see INTRO below)
//                               and set with lab.camera. The label ends `-intro<at>`.
//   ... --spots menu --menu-a circle:0 --menu-b at:0.5
//                               THE MENU'S CAMERA (piece 5, part 4): on a build with
//                               lab.menuPass the menu spots (menu, lobby, courses,
//                               studio) are timed with the menu's pass frozen, at
//                               0.5 of its length unless the arm's spec says
//                               otherwise: at:<0 to 1> (the pass) or
//                               circle:<degrees> (the OLD turning circle, on the
//                               same build). The same build as A and B compares the
//                               circle against the pass. A spec for a build without
//                               the hook is an error; without a spec such a build is
//                               timed on its own moving camera, as before. The label
//                               ends `-menuA-<spec>-menuB-<spec>` for the specs given.
//                               `--menu-biome redwood` grows the menu's hole on that
//                               landscape and --seed first (lab.menuBackdrop).
//                               `--spots menu` alone times only the main menu (no
//                               course is loaded, so the software-renderer check,
//                               which runs after a load, is not made).
//   ... --spots showsweep       THE HOLE FLYOVER (piece 5, part 4) held still on
//                               hole 1 half way along its sweep (lab.flyover);
//                               the sweep is all of it since 17 December 2026
//                               (showjoin, showcircle and showlate, the places
//                               after it until then, are gone)
//
// THE INTRODUCTION IS LEFT ON here, unlike the other tools that start a
// round (16 December 2026). Every ordinary spot sets its camera after the
// course is out, and that ends any introduction under way: a tee, flight or
// native spot by lab.camera (the free camera, `camFlight` dropped), a play or
// overview spot by lab.view, which flies the camera afresh; main.js stepIntro
// then takes the card down in the next frame, before the settling frames. So
// no ordinary spot times the sweep. Left on, a play spot's flight starts from
// the sweep's first picture, which is the establishing pose the old arrival
// started from (camera-tours.js holeEstablishingPose): the same flight as
// before part 3. Seeded off, it would start from wherever the last spot left
// the camera. (The turn flash, held back while an introduction plays, comes
// up when lab.camera or lab.view ends it, and is waited out before the spot
// is timed: quietSpot, below.)
//
// WHY NOT tools/profile.mjs. The profiler measures ONE build against a saved
// baseline from another day, and on this card that comparison is mostly noise:
// one build read Ultra 6.4 ms in one round and 10.7 ms in the next (RESEARCH.md,
// *Final profile before the merge*), and tee 1, the only spot it measures,
// looks across the whole course (the cull's worst case). So this one:
//   - runs the two builds ALTERNATELY (A B B A ...), each in a fresh browser, so
//     the card's clocks and anything else on the machine fall on both alike;
//   - measures several tees from ONE course load, because a load is most of the
//     cost of a case and the frames themselves are cheap;
//   - reports draws and triangles too, which are exact and need no repeats;
//   - with --shots, the share of pixels that changed between A and B beside the
//     same share between two runs of one build, which is the noise floor.
// Every run waits at tools/gpu-gate.mjs for a quiet card (a game would skew
// the timings) and is logged to bench/ab/gpu-runs.jsonl.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {gpuGate, logRun, readCard} from './gpu-gate.mjs';
import {DEVICES, gpuScale, cpuThrottle} from './devices.mjs';
import {diffPng} from './png-diff.mjs';
import {nativeSpot} from './capture/native-spot.mjs';
import {execFile} from 'node:child_process';
import {MENU_PASS_AT, parseMenuPose, menuPoseText, hasMenuPass, holdMenuPass, menuFadeShown, menuFadeClear, menuBackdrop} from './menu-pass-hold.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1'), '..');
const argv = process.argv.slice(2);
const flag = (name, fallback) => {
 const i = argv.indexOf('--' + name);
 return i >= 0 ? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true) : fallback;
};
const A = flag('a', 'bench/ab/base.html'), B = flag('b', null);
const DEVICE = DEVICES[flag('device', 'desktop')];
if (!DEVICE) throw Error(`No device ${flag('device')}; one of ${Object.keys(DEVICES).join(', ')}`);
const TIER = flag('tier', DEVICE.tier);
const BIOME = flag('biome', 'redwood'), HOLES = Number(flag('holes', 9)), SEED = flag('seed', 'PROFILE'), SEASON = flag('season', 'summer');
if (!['spring', 'summer', 'autumn'].includes(SEASON)) throw Error(`--season is spring, summer or autumn (winter went at schema 50), not ${SEASON}`);
const ROUNDS = Number(flag('rounds', 2)), FRAMES = Number(flag('frames', 150)), SETTLE = Number(flag('settle', 40));
const HOMES = flag('homes', null), SHOTS = !!flag('shots', false);
// --intro <at>: the share of the sweep (0 to 1) the tee spots are timed at.
const INTRO_ARG = flag('intro', null);
if (INTRO_ARG === true || (INTRO_ARG != null && !(Number(INTRO_ARG) >= 0 && Number(INTRO_ARG) <= 1))) throw Error('--intro needs a share of the sweep from 0 to 1, e.g. --intro 0.5');
const INTRO = INTRO_ARG == null ? null : Number(INTRO_ARG);
// --menu-a / --menu-b <spec> (piece 5, part 4): the menu's camera per arm,
// at:<fraction> or circle:<degrees> (see MENU below).
const MENU_SPEC = {A: parseMenuPose(flag('menu-a', null), '--menu-a'), B: parseMenuPose(flag('menu-b', null), '--menu-b')};
const MENU_TAG = ['A', 'B'].filter(k => MENU_SPEC[k]).map(k => `-menu${k}-${menuPoseText(MENU_SPEC[k])}`).join('');
const LABEL = (l => (MENU_TAG && !l.includes(MENU_TAG) ? l + MENU_TAG : l))((l => INTRO == null || l.includes(`intro${INTRO}`) ? l : `${l}-intro${INTRO}`)(String(flag('label', new Date().toISOString().replace(/[:.]/g, '-')))));
const MENU_BIOME = flag('menu-biome', null);
const PREFS = JSON.parse(flag('prefs', '{}'));
// `--round '{"players":[...],"mode":"stroke","tee":"blue","shortTees":true}'`: the round's own
// rules, handed to lab.course as its group (the par 3 tees' markers are drawn only for a round
// set up with them on). A build from before a rule existed ignores it. None: the lab's own group.
const ROUND_RULES = JSON.parse(flag('round', 'null'));
// A built course's file, served beside the page and fetched by it: a 99 MB
// course as a JSON array of numbers through page.evaluate (the profiler's way)
// would be gigabytes of text.
const BUILT = flag('built', null);
const SCENE = !!flag('scene', false);
// THE HOUR (Fairway 1.0, piece 2, step 0: light work is measured at golden
// hour too). A decimal hour, or a time of day by name, which is a sun height
// and so a different clock in each landscape (capture.mjs hourFor, the same
// hours the capture views take; a --built course reads it for --biome).
// capture.mjs is loaded only for a name: it reads src/, and a run without
// --hour, or with a number, should not depend on the working tree.
const HOUR_ARG = flag('hour', null);
const HOUR = await (async () => {
 if (HOUR_ARG == null) return null;
 if (HOUR_ARG === true) throw Error('--hour needs a value: a decimal hour (18.5) or a time of day (dawn, morning, noon, afternoon, golden, sunset, dusk, twilight, late-twilight, night)');
 const n = Number(HOUR_ARG);
 if (Number.isFinite(n)) { if (n < 0 || n >= 24) throw Error(`--hour ${HOUR_ARG}: an hour from 0 to under 24`); return n; }
 return (await import('./capture/capture.mjs')).hourFor(BIOME, String(HOUR_ARG));
})();

// Where the camera stands. A tee, 4 m behind it at eye height, looking at the
// pin: what a player sees most. Tees 1, 5 and 9 of seed PROFILE span the cull's
// worst case (tee 1 sees the whole course) to its usual one.
const SPOTS = {
 tee1: {camera: {hole: 0, along: -4, height: 1.8, look: 'pin'}},
 tee5: {camera: {hole: 4, along: -4, height: 1.8, look: 'pin'}},
 tee9: {camera: {hole: 8, along: -4, height: 1.8, look: 'pin'}},
 // EVERY TEE OF THE FRONT NINE (Fairway 1.0, piece 6, 7 December 2026): when
 // the two builds lay out different holes for one seed (land first does), one
 // tee is a different view on each side and three tees say little. All nine,
 // and their mean, compare the courses.
 tee2: {camera: {hole: 1, along: -4, height: 1.8, look: 'pin'}},
 tee3: {camera: {hole: 2, along: -4, height: 1.8, look: 'pin'}},
 tee4: {camera: {hole: 3, along: -4, height: 1.8, look: 'pin'}},
 tee6: {camera: {hole: 5, along: -4, height: 1.8, look: 'pin'}},
 tee7: {camera: {hole: 6, along: -4, height: 1.8, look: 'pin'}},
 tee8: {camera: {hole: 7, along: -4, height: 1.8, look: 'pin'}},
 // BESIDE A POND (pond-sharp-points, 19 December 2026): the ground shader's
 // measure of the land round a pond runs only within 48 m of one, which no tee
 // shows. Classic Parkland, seed FAIRWAY, hole 8: 2.5 m up on the pond's bank,
 // looking down across the water (`pond8`), and from that hole's tee (tee8).
 // Use with --biome parkland --seed FAIRWAY; on another course it is some
 // other ground.
 pond8: {hole: 7, camera: {x: 193.64, z: -305.92, height: 2.5, yaw: 84.4, pitch: -24.45}},
 sun: {camera: {hole: 0, along: 60, height: 3, look: 'sun', pitch: 'sun'}},
 overview: {view: 'overview'},
 // FREE FLIGHT (the owner, 9 November 2026: "when in fly cam we need to have a
 // solution for that as well"): the camera off the hole, where Low's trees
 // follow the camera rather than the hole. 40 m over a hole's middle, and
 // 250 m up behind the first tee looking over the course.
 fly1: {camera: {hole: 0, along: 150, height: 40, look: 'pin'}},
 fly5: {camera: {hole: 4, along: 150, height: 40, look: 'pin'}},
 fly9: {camera: {hole: 8, along: 150, height: 40, look: 'pin'}},
 flyhigh: {camera: {hole: 0, along: -150, height: 250, look: 'pin'}},
 // THE HOLE FLYOVER on hole 1 (piece 5, part 4), held still by lab.flyover
 // half way along its sweep, which is the whole Flyover since 17 December
 // 2026 (the climb away from the green and the circle after it, measured by
 // showjoin, showcircle and showlate until then, are gone). Needs a build
 // with lab.flyover; on a build from before, the same second of the sweep.
 showsweep: {camera: {hole: 0, along: -4, height: 1.8, look: 'pin'}, flyover: 'sweep'},
 // THE PLAY CAMERA, behind the ball on the tee: what a round actually draws,
 // HUD and all. The free camera above redraws the map every frame, which play
 // does every 60-80 ms, so the two cost differently on the processor.
 play1: {hole: 0, view: 'player'},
 play5: {hole: 4, view: 'player'},
 play9: {hole: 8, view: 'player'},
 // ON NATIVE GROUND (Fairway 1.0, piece 1, 30 November 2026): the tees show
 // little native ground, so what a landscape's native stand and its painted
 // ground cost never reached a tee's figure. The free camera at eye height on
 // the rough-ball capture's native spot (tools/capture/native-spot.mjs:
 // inside the property, nearest a hole's centre line, a fairway in sight),
 // looking at that fairway. In its first measurements (the tussock
 // checkpoint, 93bbcaa5) it was the nearest native ground to hole 1's pin at
 // any bearing, which on the Pacific Northwest lay outside the property:
 // those figures are another spot's. Needs both builds to be
 // capture builds (tools/capture/build-hooked.mjs: the search reads the
 // world through `__view`); a landscape with no such spot is an error.
 native: {ground: 'native'},
 // THE MENUS (the 1.0 polish, 27 October 2026: no cost anywhere, the menus
 // included). Measured before any course is loaded, over the menu's own
 // backdrop: the main menu, and the sheets that drew the tiny turning models
 // (Play's game step, Saved courses) and the studio's setup. `menu` is the
 // main menu button pressed, or null for the main menu itself.
 menu: {menu: null},
 lobby: {menu: 'menuPlay'},
 courses: {menu: 'menuCourses'},
 studio: {menu: 'menuStudio'},
};
const spotNames = String(flag('spots', 'tee1,tee5,tee9')).split(',');
// `tee2~2`, `tee2~3`: the same spot timed again in the same load, under its own name (for watching
// one load over minutes: does it change between its fast and slow modes without a reload?).
for (const s of spotNames) if (!SPOTS[s] && SPOTS[s.split('~')[0]]) SPOTS[s] = SPOTS[s.split('~')[0]];
for (const s of spotNames) if (!SPOTS[s]) throw Error(`No spot ${s}; one of ${Object.keys(SPOTS).join(', ')}`);
// The menus are measured before any course is out, over a backdrop that
// borrows its own hour: --hour cannot reach them.
if (HOUR != null && spotNames.some(n => 'menu' in SPOTS[n])) throw Error('--hour applies to a course; the menu spots (menu, lobby, courses, studio) show the backdrop at its own hour');
// THE MENU'S CAMERA (piece 5, part 4). The menu's camera used to turn on a
// steady circle; it now makes a slow pass along the hole and loops through a
// fade to dark (#menuFade), so a menu spot timed "now" would be timed wherever
// the pass happened to be, or in the fade. On a build with lab.menuPass every
// menu spot is timed with the pass FROZEN (tools/menu-pass-hold.mjs): at
// MENU_PASS_AT (0.5) of its length, or at the arm's --menu-a / --menu-b spec
// -- `at:<0 to 1>` on the pass, or `circle:<degrees>` on the OLD circle, which
// the hook keeps for exactly this, so one build can be given as A and B and
// read both ways. The pose is set once before the menu spots and the state
// read back (`eye`, `look`) before each spot is timed; the eye must not move
// over the timed frames, and no spot is timed while #menuFade shows at all.
// A build without the hook: a spec for it is an error; without one it is
// timed on its own moving camera, as every build was before (results say so).
if ((MENU_SPEC.A || MENU_SPEC.B) && !spotNames.some(n => 'menu' in SPOTS[n])) throw Error('--menu-a / --menu-b set the menu\'s camera: give a menu spot too (--spots menu, or lobby, courses, studio)');
if (MENU_SPEC.B && !B) throw Error('--menu-b with no --b build');

// THE SHOT'S MOMENT, ON SCREEN WHILE IT IS TIMED (Fairway 1.0, piece 5, part 1:
// the sand blast, a ball landing in sand, the splash). The moment is fired
// through the game's own test hook, `lab.moment(kind, {x, z})` in the hole's
// local frame, about 15 m in front of the camera on the line to the pin, once
// before the settling frames and then every 1.2 s by a timer in the page (a
// timer in Node could not fire inside the one evaluate that waits out the
// frames), so every timed frame holds one. A tee spot first goes to its own
// hole (`lab.hole`), because the hook's frame is the hole in play; a play spot
// is there already. Only tee and play spots: a flight, overview, native or
// menu spot has no hole-local "in front" to fire at. A build without the hook
// is measured with nothing fired, and its line in the report says so; a build
// WITH the hook whose every firing came back null stops the run (a figure
// measured with nothing on screen, labelled as the moment, is the worst this
// could give). Without --moment nothing below runs.
// PART 2 (turf): `turf-land` (a landing puff the colour of the ground there)
// and `divot` (aimed at the pin), fired the same way. 15 m in front of a tee
// is often not fairway: the ground each firing found (the summary's
// `surface`) is in the report. A build whose hook answers null for every
// firing of one of these does not have the kind yet: it is timed with
// nothing fired and its line says so (a part 1 kind answering null is still
// an error).
const MOMENT_KINDS = ['sand-blast', 'sand-land', 'splash', 'turf-land', 'divot'];
const LATER_KINDS = new Set(['turf-land', 'divot']);
const MOMENT = flag('moment', null);
if (spotNames.some(n => SPOTS[n].flyover) && ['moment', 'intro'].some(f => flag(f, null) != null)) throw Error('the Flyover spots are timed on their own: no --moment, no --intro');
if (MOMENT === true) throw Error(`--moment needs a kind: ${MOMENT_KINDS.join(', ')}`);
if (MOMENT != null && !MOMENT_KINDS.includes(MOMENT)) throw Error(`--moment ${MOMENT}: one of ${MOMENT_KINDS.join(', ')}`);
if (MOMENT != null) {
 const bad = spotNames.filter(n => { const s = SPOTS[n]; return !(s.view === 'player' && s.hole !== undefined) && !(s.camera && s.camera.hole !== undefined && s.camera.along === -4); });
 if (bad.length) throw Error(`--moment: tee and play spots only (the moment is fired in front of the camera on its hole), not ${bad.join(', ')}`);
}
// Where the moment is fired, worked out in the page once the spot's camera is
// placed: from the tee camera (across 0, along -4 on its hole) or, for a play
// spot, from the ball, `ahead` metres toward the pin, in the hole's frame.
const momentStart = (page, kind, cam) => page.evaluate(([kind, cam]) => {
 const lab = window.lab, st = lab.state(), from = cam || st.ballAt, pin = st.pinAt;
 const has = typeof lab.moment === 'function';
 const dx = pin.x - from.x, dz = pin.z - from.z, l = Math.hypot(dx, dz) || 1, ahead = cam ? 15 : 12;
 const at = {x: from.x + dx / l * ahead, z: from.z + dz / l * ahead};
 const f = window.__momentFire = {kind, has, at: {x: +at.x.toFixed(1), z: +at.z.toFixed(1)}, fired: 0, drawn: 0, error: null, surfaces: []};
 // A divot is aimed where the shot goes: at the pin from there.
 const opts = {x: at.x, z: at.z, ...(kind === 'divot' ? {aim: Math.atan2(pin.x - at.x, pin.z - at.z) * 180 / Math.PI} : {})};
 const fire = () => { if (!has) return; f.fired++; try { const r = lab.moment(kind, opts); if (r) { f.drawn++; if (r.surface && !f.surfaces.includes(r.surface)) f.surfaces.push(r.surface); } } catch (e) { f.error = String(e.message).split('\n')[0]; } };
 fire();
 window.__momentTimer = setInterval(fire, 1200);
 return {has, at: f.at};
}, [kind, cam]);
const momentStop = page => page.evaluate(() => { clearInterval(window.__momentTimer); const f = window.__momentFire; window.__momentFire = null; return f && {has: f.has, at: f.at, fired: f.fired, drawn: f.drawn, error: f.error, surfaces: f.surfaces}; });

// --marks N (piece 5, part 2: pitch marks left on the greens): before the
// frames at each spot, `lab.layMarks(N)` once, so the marks' cost is in the
// timing; `lab.marks()` (the counts) read after. A build without layMarks is
// timed with none laid, and the report says so.
const MARKS = flag('marks', null);
if (MARKS === true || (MARKS != null && !(Number(MARKS) >= 0))) throw Error('--marks needs a number of marks to lay, e.g. --marks 40');
const marksLay = (page, n) => page.evaluate(n => {
 const lab = window.lab;
 if (typeof lab.layMarks !== 'function') return {has: false};
 let laid = null, error = null;
 try { laid = lab.layMarks(n); } catch (e) { error = String(e.message).split('\n')[0]; }
 return {has: true, asked: n, laid, error, counts: typeof lab.marks === 'function' ? lab.marks() : null};
}, Number(n));

// --intro <at> (piece 5, part 3: hole introductions). At a tee spot the page
// goes to that hole (lab.hole) and the introduction is started and frozen at
// `at` of its sweep (lab.intro({at}): the card up, the camera on the sweep);
// the frames are timed once it is playing and the card has faded in. A build
// with no lab.intro (the "before") cannot show the sweep, so its camera is put
// at the SAME picture: the eye and the look are read first, in a short page
// run of the build that has lab.intro (B, else A; `introPoses`, from
// `lab.introState()`'s `eye` and `look`), and set with the free camera's world
// form, lab.camera({x, z, height, yaw, pitch}) -- the same call the tee spots
// use. lab.camera's height is over the ground there and it returns the y it
// used to 0.1 m, so the ground is read with one call at height 0 and the eye
// set with a second: the eye lands within 5 cm of the sweep's. The free camera
// and the sweep share the camera, its field of view, its near plane (set from
// the height) and the lighter far trees of a moving view (main.js flyingView:
// the free camera and the sweep both have them); the card is the "after"'s
// alone. A build WITH lab.intro whose frozen eye is more than 5 cm from the one
// read first stops the run (the sweep is not where it was).
const INTRO_TEE = s => s.camera && s.camera.hole !== undefined && s.camera.along === -4;
if (INTRO != null) {
 const bad = spotNames.filter(n => !INTRO_TEE(SPOTS[n]));
 if (bad.length) throw Error(`--intro: tee spots only (the introduction is the hole's), not ${bad.join(', ')}`);
 if (MOMENT != null) throw Error('--intro and --moment together: one thing on screen at a time');
 // ON A PHONE-SHAPED SCREEN the sweep's picture is lifted (phone-view.js
 // phoneLift: a play camera mode, the image slid up) and the free camera's is
 // not (liftsView), so the two builds would not draw the same picture. The
 // Phone tier is measured on the desktop screen: --tier phone, no --device.
 const [vw, vh] = DEVICE.viewport;
 if ((vh <= 500 && vw > vh) || (vw <= 560 && vh > 500)) throw Error(`--intro on a phone-shaped screen (${vw}x${vh}, --device ${flag('device')}): the sweep's picture is lifted there and the free camera's is not, so the builds would differ. Use --tier phone without --device`);
}
// The forecast card holds the sweep at its first picture (main.js introClear):
// put away as a tap does, if it is up.
const dismissForecast = page => page.evaluate(() => { const f = document.getElementById('forecastCard'); if (f && !f.hidden) { f.click(); return true; } return false; });
// The introduction started on the hole in play and frozen at `at`; resolves
// with lab.introState() once it is playing with its card up and the card's
// fade (0.6 s, round-hud.css hole-intro-in) is over. null: no lab.intro.
async function introAt(page, at) {
 if (!await page.evaluate(() => typeof window.lab.intro === 'function' && typeof window.lab.introState === 'function')) return null;
 await dismissForecast(page);
 await page.evaluate(a => window.lab.intro({at: a}), at);
 const until = Date.now() + 30000;
 for (;;) {
  const s = await page.evaluate(() => window.lab.introState());
  if (s.state === 'playing' && s.card && s.eye) break;
  if (Date.now() > until) throw Error(`--intro: the introduction did not start playing with its card in 30 s (${JSON.stringify(s)})`);
  await dismissForecast(page);
  await page.waitForTimeout(100);
 }
 await page.waitForTimeout(800);
 await frames(page, 2);
 const s = await page.evaluate(() => window.lab.introState());
 if (!s.eye || !s.look) throw Error('--intro: lab.introState() has no eye and look (a part 3 build from before they were added)');
 return s;
}
// The free camera at a world eye looking at a world point (see above).
async function placeAt(page, eye, look) {
 const dx = look.x - eye.x, dy = look.y - eye.y, dz = look.z - eye.z;
 const yaw = Math.atan2(dx, dz) * 180 / Math.PI, pitch = Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI;
 const ground = await page.evaluate(o => window.lab.camera(o), {x: eye.x, z: eye.z, height: 0, yaw, pitch});
 const height = eye.y - ground.y;
 const pose = await page.evaluate(o => window.lab.camera(o), {x: eye.x, z: eye.z, height, yaw, pitch});
 return {...pose, height: +height.toFixed(2)};
}

// THE HOUR IS SET AS A PLAYER SETS IT, through the Time popover (main.js
// buildClockPop: the hour slider and the Frozen chip), because that is the one
// way in every build has: the capture tools' `__view.daylight` exists only in a
// capture build (tools/capture/build-hooked.mjs), not in dist/ or a frozen
// release such as bench/ab/2-before, and no saved preference can do it (a round
// starts at 12:00 whatever the saved hour: daylight.js roundHour). Opened,
// set, frozen and closed again, so no popover is on the page while frames are
// timed. Any step that fails stops the run: a noon run under a golden label is
// the worst result this could give.
const setHour = (page, hour) => page.evaluate(h => {
 const btn = document.getElementById('clockButton'), pop = document.getElementById('clockPop');
 if (!btn || !pop) return {error: 'no Time button or popover on this page'};
 if (pop.hidden) btn.click();
 const slider = document.getElementById('timeHour');
 if (pop.hidden || !slider) return {error: 'the Time popover did not open (no course out yet, or the page has changed)'};
 slider.value = String(h);
 slider.dispatchEvent(new Event('input', {bubbles: true}));
 const frozen = pop.querySelector('.time-chip[data-rate="0"]');
 if (!frozen) return {error: 'no Frozen chip in the Time popover'};
 frozen.click();
 const set = Number(slider.value);
 if (!pop.hidden) btn.click();
 return {set, label: document.getElementById('clockLabel')?.textContent ?? null, closed: pop.hidden};
}, hour);

// --paced (1 December 2026): the page runs at the display's 60 frames a second
// (the browser's own pacing: the two switches that lift it are left off), so
// neither the processor nor the card waits on the other and a frame's main-
// thread work can be compared between two builds. Uncapped, the frame is set
// by whichever side is slower and a build that asks less of the card can flip
// into the processor-held mode (RESEARCH, *A load runs in one of two modes*),
// so the whole-frame and script columns compare modes, not work. With it the
// report adds, per spot, the main thread's script and task time a frame
// (CDP's ScriptDuration and TaskDuration over the timed frames) beside the
// probe's CPU median. Absent, nothing changes. (`--cap` is the gate's.)
const PACED = !!flag('paced', false);
const GPU_ARGS = ['--use-angle=default', '--enable-gpu', '--ignore-gpu-blocklist',
 ...(PACED ? [] : ['--disable-gpu-vsync', '--disable-frame-rate-limit']), '--disable-background-timer-throttling',
 '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
 // `--chrome "<switch> <switch>"`: extra browser switches for BOTH builds, written WITHOUT their two
 // dashes (the option reader takes a word starting with two dashes as the next option), for asking
 // what puts a load into its slow mode (the same build as A and B, many rounds, one switch at a time).
 ...String(flag('chrome', '') || '').split(' ').filter(Boolean).map(s => '--' + s)];
const PROBE = fs.readFileSync(path.join(ROOT, 'tools', 'profile-probe.js'), 'utf8');
const OUT = path.join(ROOT, 'bench', 'ab');

const builtBytes = BUILT ? fs.readFileSync(path.resolve(ROOT, BUILT)) : null;
function serve(file) {
 const html = fs.readFileSync(path.resolve(ROOT, file));
 return new Promise(resolve => {
  const server = createServer((req, res) => {
   if (builtBytes && req.url === '/built.fairway') { res.writeHead(200, {'Content-Type': 'application/zip'}); res.end(builtBytes); return; }
   res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); res.end(html);
  });
  server.listen(0, '127.0.0.1', () => resolve({server, port: server.address().port}));
 });
}

const frames = (page, n) => page.evaluate(n => new Promise(done => {
 let i = 0; const step = () => (++i < n ? requestAnimationFrame(step) : done()); requestAnimationFrame(step);
}), n);

// AN ORDINARY SPOT IS TIMED WITH NOTHING ON TOP (16 December 2026). Its
// camera ends the hole's introduction (see THE INTRODUCTION IS LEFT ON,
// above), and that end brings up the turn flash (main.js afterIntro ->
// flashTurn, #turnFlash, 1.9 s) -- on a build with introductions only, so it
// could be on screen while one build's frames were timed and not the other's.
// Waited out here: the introduction idle (lab.introState, where the build has
// it) and the flash gone (absent, hidden, or faded to nothing with no
// animation running), at most QUIET_CAP_MS. A build with neither (no
// lab.introState, no flash showing) waits not at all and draws no extra
// frame: as before. A flash showing on an older build is waited out too, so
// both arms are timed without it. Returns null when nothing was waited for,
// else {ms, from, capped} (capped: the wait ran out, the spot timed anyway).
const QUIET_CAP_MS = 5000;
async function quietSpot(page) {
 const t0 = Date.now();
 // The introduction is ended in the frame after the camera is set
 // (stepIntro), and only then does the flash come up: two frames first.
 if (await page.evaluate(() => typeof window.lab?.introState === 'function')) await frames(page, 2);
 const look = () => page.evaluate(() => {
  const intro = typeof window.lab?.introState === 'function' ? window.lab.introState().state : 'idle';
  const f = document.getElementById('turnFlash');
  const flash = !!f && !f.hidden && f.checkVisibility() && !(getComputedStyle(f).opacity === '0' && f.getAnimations().every(a => a.playState !== 'running'));
  return {intro, flash};
 });
 const from = await look();
 let now = from;
 if (now.intro === 'idle' && !now.flash) return null;
 while (Date.now() - t0 < QUIET_CAP_MS) {
  await page.waitForTimeout(100);
  now = await look();
  if (now.intro === 'idle' && !now.flash) break;
 }
 return {ms: Date.now() - t0, from, capped: now.intro !== 'idle' || now.flash};
}

// THE CARD'S CLOCK WHILE THE FRAMES ARE TIMED (13 November 2026). This card
// picks its clock from how hard it is pushed: over these runs it sat at 800 to
// 1,350 MHz of 3,105, and a build that asked less of it got a slower card and
// read no faster (Prairie on Ultra: 40% fewer triangles, 25% more card time).
// So each spot's reading carries the clock, watts and busy share the card
// showed while it was timed (nvidia-smi, every 300 ms, off the page's thread),
// and the summary gives card time AT FULL CLOCK beside the raw figure: ms x
// clock / the card's top clock. A rough correction (work is not exactly
// proportional to the core clock), good for telling "the card slowed down"
// from "the frame got heavier". Null where nvidia-smi is not there.
function cardDuring() {
 const rows = []; let on = true, busy = false;
 const read = () => { if (!on || busy) return; busy = true;
  execFile('nvidia-smi', ['--query-gpu=clocks.gr,clocks.max.gr,power.draw,utilization.gpu', '--format=csv,noheader,nounits'], {timeout: 4000}, (e, out) => {
   busy = false; if (e) return; const v = String(out).trim().split(/[\r\n]+/)[0].split(',').map(Number); if (v.every(Number.isFinite)) rows.push(v);
  }); };
 read(); const timer = setInterval(read, 300);
 return {stop: () => { on = false; clearInterval(timer); if (!rows.length) return null;
  const mean = i => rows.reduce((t, r) => t + r[i], 0) / rows.length;
  return {clock: mean(0), clockMax: rows[0][1], watts: mean(2), busy: mean(3), n: rows.length}; }};
}

async function measureBuild(file, tag, round, {posesOnly = false} = {}) {
 const {server, port} = await serve(file);
 const browser = await chromium.launch({headless: true, args: GPU_ARGS});
 const out = {};
 try {
  const page = await browser.newPage({viewport: {width: DEVICE.viewport[0], height: DEVICE.viewport[1]}, deviceScaleFactor: DEVICE.dpr});
  // THE SAME RANDOM NUMBERS IN BOTH BUILDS (the 1.0 polish): the menu's
  // backdrop is a random hole at a random hour, so two builds measured on the
  // menu drew different scenes (208 draws against 136 on one run, the other
  // way round on the next). A seeded Math.random makes both the same.
  await page.addInitScript(() => { let a = 0x2545f491; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
  await page.addInitScript(PROBE);
  await page.addInitScript(p => {
   try { localStorage.setItem('fairway-graphics-v1', JSON.stringify(p)); } catch {}
   try { localStorage.removeItem('fairway-round-v1'); } catch {}
   try { if (!localStorage.getItem('fairway-profiles-v1')) localStorage.setItem('fairway-profiles-v1', JSON.stringify({version: 2, main: 'pprof', profiles: [{id: 'pprof', name: 'Profiler', created: Date.now(), counters: {}, bests: {}, rounds: []}]})); } catch {}
  }, {quality: TIER, frameCap: 0, autoResolution: false, ...PREFS});
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message).split('\n')[0]));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().split('\n')[0]); });
  await page.goto(`http://127.0.0.1:${port}/`, {waitUntil: 'load'});
  await page.waitForFunction(() => window.lab && window.lab.course, null, {timeout: 60000});
  // THE WAIT AT START: from the page's first moment to the main menu shown
  // and the splash gone, on the page's own clock.
  await page.waitForFunction(() => !document.getElementById('mainMenu').hidden && !document.getElementById('splash'), null, {timeout: 120000});
  out.startMs = await page.evaluate(() => performance.now());
  // THE PAGE'S WHOLE MAIN THREAD (the 1.0 polish): the probe times the game's
  // own frame callbacks, which leaves out the styles, layout and painting the
  // interface costs -- the menus' pictures and fades among them. The browser's
  // own busy time over the same frames, per frame, counts all of it.
  const perf = await page.context().newCDPSession(page);
  await perf.send('Performance.enable');
  // Saved beside it, per frame: where that time went (styles, layout, script).
  const PARTS = {pageMs: 'TaskDuration', styleMs: 'RecalcStyleDuration', layoutMs: 'LayoutDuration', scriptMs: 'ScriptDuration'};
  const busy = async () => {
   const m = Object.fromEntries((await perf.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
   return Object.fromEntries(Object.entries(PARTS).map(([k, n]) => [k, (m[n] ?? 0) * 1000]));
  };
  // `moment`: --moment's camera point for this spot ({x, z} in the hole's
  // frame, or null for a play spot: the ball), undefined without --moment.
  const measure = async (name, moment) => {
   const marks = MARKS != null && !('menu' in (SPOTS[name] ?? {})) ? await marksLay(page, MARKS) : null;
   if (marks?.error) throw Error(`--marks ${MARKS}: lab.layMarks threw at ${name}: ${marks.error}`);
   if (moment !== undefined) await momentStart(page, MOMENT, moment);
   await frames(page, SETTLE);
   await page.evaluate(() => window.__profStart());
   const b0 = await busy();
   const card = cardDuring();
   await frames(page, FRAMES);
   const cardWas = card.stop();
   const b1 = await busy();
   const st = {...await page.evaluate(() => window.__profStop()), ...Object.fromEntries(Object.keys(PARTS).map(k => [k, (b1[k] - b0[k]) / FRAMES]))};
   let shot = null;
   if (SHOTS) {
    shot = path.join(OUT, 'shots', LABEL, `${tag}-${round}-${name}.png`);
    fs.mkdirSync(path.dirname(shot), {recursive: true});
    await page.screenshot({path: shot});
   }
   out[name] = {...st, shot, card: cardWas, gpuFull: cardWas && st.gpuMedian != null ? st.gpuMedian * cardWas.clock / cardWas.clockMax : null, ...(marks ? {marks} : {})};
   // --hour: the clock as the page showed it once the spot was timed (frozen,
   // so the same as set), and that no popover stood over the frames.
   if (HOUR != null) {
    out[name].clock = await page.evaluate(() => ({label: document.getElementById('clockLabel')?.textContent ?? null, popOpen: !document.getElementById('clockPop')?.hidden}));
    if (out[name].clock.popOpen) throw Error(`--hour: the Time popover was open while ${name} was timed`);
    if (out.clock && out[name].clock.label !== out.clock.label) throw Error(`--hour: the clock moved from ${out.clock.label} to ${out[name].clock.label} by ${name}`);
   }
   // --cpuprofile: where the page's main thread went over the same view, by
   // function, heaviest first (the frame-rate pass, 14 November 2026: one
   // load in five of a build ran its frames at twice the processor time of
   // the others, for the same draws; this is how the two are told apart).
   if (flag('cpuprofile', false)) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', {interval: 100});
    await cdp.send('Profiler.start');
    await frames(page, FRAMES);
    const {profile} = await cdp.send('Profiler.stop');
    const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n]));
    const dt = profile.timeDeltas;
    profile.samples.forEach((id, i) => { const n = byId.get(id).callFrame, key = `${n.functionName || '(anon)'} ${n.url.split('/').pop()}:${n.lineNumber}`; self.set(key, (self.get(key) || 0) + (dt[i] || 0)); });
    out[name].cpuProfile = [...self].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, us]) => [k, +(us / 1000 / FRAMES).toFixed(3)]);
    await cdp.detach();
   }
   if (SCENE) {
    const sc = await page.evaluate(() => window.lab.scene());
    out[name].scene = sc;
    const groups = Object.entries(sc.groups).sort((x, y) => y[1].triangles - x[1].triangles);
    console.log(`
    ${name}: ${Math.round(st.trisPerFrame).toLocaleString('en')} triangles drawn a frame, ${Math.round(st.callsPerFrame)} draws`);
    for (const [g, e] of groups.slice(0, 10)) console.log(`      ${g.padEnd(24)} ${Math.round(e.triangles).toLocaleString('en').padStart(14)} built  ${e.meshes} meshes  ${e.instances} instances  ${e.held} held`);
    for (const m of sc.drawn ?? sc.heaviest.slice(0, 12)) console.log(`        ${m.name.padEnd(44)} ${String(m.perInstance ?? '').padStart(6)} each  x${m.instances} (${m.held ?? '?'} held, ${(((m.held ?? 0) * (m.perInstance ?? 0)) / 1e6).toFixed(1)} M)  ${m.shadow ? 'shadow' : ''}`);
   }
   if (moment !== undefined) {
    const m = out[name].moment = await momentStop(page);
    // A later kind the build has not got: every firing null, no error.
    if (m?.has && !m.drawn && LATER_KINDS.has(MOMENT) && !m.error) { m.has = false; m.absent = true; }
    if (m?.has && !m.drawn) throw Error(`--moment ${MOMENT}: this build has lab.moment, but none of its ${m.fired} firings at ${name} drew anything${m.error ? ` (${m.error})` : ''}`);
   }
  };
  const menuSpots = spotNames.filter(n => 'menu' in SPOTS[n]);
  // The menu's camera held (THE MENU'S CAMERA, above), once, before the spots.
  if (menuSpots.length) {
   const spec = MENU_SPEC[tag];
   if (await hasMenuPass(page)) {
    const pose = spec ?? {at: MENU_PASS_AT};
    // --menu-biome: the menu's hole grown on that landscape (and --seed).
    const grown = MENU_BIOME ? await menuBackdrop(page, {biome: MENU_BIOME, seed: SEED}) : null;
    if (MENU_BIOME && grown?.biome !== MENU_BIOME) throw Error(`--menu-biome ${MENU_BIOME}: the menu shows ${grown?.biome ?? 'nothing (no lab.menuBackdrop)'}`);
    const held = await holdMenuPass(page, pose);
    out.menuPass = {by: 'lab.menuPass', biome: held.biome ?? null, seed: held.seed ?? null, pose, given: !!spec, held: {t: held.t, duration: held.duration, circle: held.circle ?? null, eye: held.eye, look: held.look, notes: held.notes}, spots: {}};
    if (held.notes.length) console.log(`\n  ${tag}: the menu's camera held, but ${held.notes.join('; ')}`);
   } else if (spec) throw Error(`--menu-${tag.toLowerCase()} ${menuPoseText(spec)}: ${path.basename(path.dirname(file))}/${path.basename(file)} has no lab.menuPass (a build from before piece 5, part 4), so its menu camera cannot be put there`);
   else out.menuPass = {by: null, pose: null, note: 'no lab.menuPass: the build\'s own moving camera, timed wherever it was'};
  }
  for (const name of menuSpots) {
   const id = SPOTS[name].menu;
   if (id) await page.evaluate(i => document.getElementById(i).click(), id);
   // Nothing of the fade on screen while a spot is timed; the held pose read
   // back here (a sheet opened over the menu must not have moved it).
   const fade = await menuFadeClear(page);
   if (fade > 0) throw Error(`${name}: #menuFade still showing (opacity ${fade}) after 5 s: not timed in the fade`);
   const before = out.menuPass?.by ? await page.evaluate(() => window.lab.menuPassState()) : null;
   await measure(name);
   if (before) {
    const after = await page.evaluate(() => window.lab.menuPassState()), fadeAfter = await menuFadeShown(page);
    const moved = before.eye && after.eye ? Math.hypot(before.eye.x - after.eye.x, before.eye.y - after.eye.y, before.eye.z - after.eye.z) : NaN;
    out.menuPass.spots[name] = {t: before.t, eye: before.eye, look: before.look, circle: before.circle ?? null, movedWhileTimed: Number.isFinite(moved) ? +moved.toFixed(3) : null, fadeAfter};
    if (!(moved <= .01)) throw Error(`${name}: the menu's camera moved ${Number.isFinite(moved) ? moved.toFixed(2) + ' m' : '(no eye read)'} while it was timed: not held`);
    if (fadeAfter > 0) throw Error(`${name}: #menuFade came up (opacity ${fadeAfter}) while it was timed`);
   }
   for (let i = 0; i < 4 && await page.evaluate(() => document.getElementById('mainMenu').hidden); i++) { await page.keyboard.press('Escape'); await frames(page, 10); }
  }
  if (spotNames.every(n => 'menu' in SPOTS[n])) { out.errors = errors; return out; }
  const loadFrom = await page.evaluate(() => performance.now());
  const built = BUILT ? await page.evaluate(async () => window.lab.built(new Uint8Array(await (await fetch('/built.fairway')).arrayBuffer()))) : null;
  await page.evaluate(([o, g]) => window.lab.course(o, g || undefined), [{biome: BIOME, holes: HOLES, seed: SEED, season: SEASON, ...(HOMES ? {homes: true, homeDensity: Number(HOMES)} : {}), ...(built ? {built} : {})}, ROUND_RULES]);
  await frames(page, 2);
  out.loadMs = await page.evaluate(t0 => performance.now() - t0, loadFrom);
  if (HOUR != null) {
   const c = await setHour(page, HOUR);
   if (c.error) throw Error(`--hour: ${c.error}`);
   if (!(Math.abs(c.set - HOUR) <= .006)) throw Error(`--hour: asked ${HOUR}, the slider took ${c.set}`);
   if (!c.closed) throw Error('--hour: the Time popover would not close');
   out.clock = c;
  }
  const renderer = await page.evaluate(() => {
   const gl = document.createElement('canvas').getContext('webgl2');
   const d = gl && gl.getExtension('WEBGL_debug_renderer_info');
   return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown';
  });
  if (/swiftshader|llvmpipe|software/i.test(renderer)) throw Error('got a software rasteriser, not the card');
  await frames(page, 60);
  const throttle = cpuThrottle(DEVICE);
  if (throttle > 1.01) {
   const cdp = await page.context().newCDPSession(page);
   await cdp.send('Emulation.setCPUThrottlingRate', {rate: throttle});
  }
  for (const name of spotNames.filter(n => !('menu' in SPOTS[n]))) {
   const s = SPOTS[name];
   // --intro: the hole, then the introduction frozen (or, in a build without
   // it, the free camera at the picture read first), instead of the spot's
   // own camera. `posesOnly`: the short run that reads those pictures.
   if (INTRO != null) {
    await page.evaluate(n => window.lab.hole(n), s.camera.hole);
    await frames(page, 30);
    const st = await introAt(page, INTRO);
    const want = poses?.[name];
    if (posesOnly) {
     if (!st) return {noIntro: true};
     out[name] = {eye: st.eye, look: st.look, t: st.t, seconds: st.seconds};
     continue;
    }
    if (st) {
     const off = Math.hypot(st.eye.x - want.eye.x, st.eye.y - want.eye.y, st.eye.z - want.eye.z);
     if (off > .05) throw Error(`--intro: ${name}'s frozen eye is ${off.toFixed(2)} m from the one read first (${JSON.stringify(st.eye)} against ${JSON.stringify(want.eye)})`);
     out.intro = {...(out.intro ?? {}), [name]: {by: 'lab.intro', at: INTRO, t: st.t, seconds: st.seconds, eye: st.eye, look: st.look, card: st.card}};
    } else {
     const pose = await placeAt(page, want.eye, want.look);
     await frames(page, 2);
     out.intro = {...(out.intro ?? {}), [name]: {by: 'lab.camera', at: INTRO, eye: want.eye, look: want.look, pose}};
    }
    await measure(name);
    continue;
   }
   if (s.hole !== undefined) await page.evaluate(n => window.lab.hole(n), s.hole);
   // --moment: the hook's frame is the hole in play, so a tee spot goes there.
   if (MOMENT != null && s.camera) await page.evaluate(n => window.lab.hole(n), s.camera.hole);
   if (s.view) await page.evaluate(v => window.lab.view(v), s.view);
   if (s.camera) await page.evaluate(o => window.lab.camera(o), s.camera);
   if (s.ground) {
    const at = await page.evaluate(([on, rule]) => {
     const w = window.__view?.world; if (!w) return {error: 'not a capture build (no __view): build both with tools/capture/build-hooked.mjs'};
     if (on === 'native') { const s = new Function('return ' + rule)()(w); if (!s.found) return {error: `no native spot on the playable part: ${s.reason}`}; return {x: s.x, z: s.z, yaw: Math.atan2(s.aim.x - s.x, s.aim.z - s.z) * 180 / Math.PI, open: s.open}; }
     const g = w.holes[0].worldPin, inside = (x, z) => Math.abs(x) <= w.halfX - 10 && Math.abs(z) <= w.halfZ - 10;
     for (let r = 60; r < 600; r += 10) for (let a = 0; a < 6.28; a += .2) {
      const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; let ok = inside(x, z) && w.surface(x, z) === on;
      for (let k = 0; k < 8 && ok; k++) ok = w.surface(x + Math.cos(k * .785) * 8, z + Math.sin(k * .785) * 8) === on;
      if (ok) return {x, z, yaw: Math.atan2(g.x - x, g.z - z) * 180 / Math.PI};
     }
     return {error: `no ${on} ground 8 m all round within 600 m of hole 1's pin, inside the property`};
    }, [s.ground, nativeSpot.toString()]);
    if (at.error) throw Error(`spot ${name}: ${at.error}`);
    const pose = await page.evaluate(o => window.lab.camera(o), {x: at.x, z: at.z, height: 1.8, yaw: at.yaw, pitch: -6});
    out.poses = {...(out.poses ?? {}), [name]: pose ?? at};
   }
   // Nothing on top of the spot while it is timed (quietSpot, above).
   const quiet = await quietSpot(page);
   if (quiet) {
    out.quiet = {...(out.quiet ?? {}), [name]: quiet};
    if (quiet.capped) console.log(`\n  ${tag} ${name}: still ${quiet.from.intro !== 'idle' ? `an introduction (${quiet.from.intro})` : 'the turn flash'} after ${QUIET_CAP_MS / 1000} s; timed anyway (results' quiet.${name}.capped)`);
   }
   // The Flyover, held still where the spot says; its eye is read again after
   // the timing, so a camera that was not held is an error and not a figure.
   if (s.flyover) {
    const st = await page.evaluate(want => {
     if (typeof window.lab.flyover !== 'function') return null;
     window.lab.hole(0);
     const f = window.lab.flyover({at: 0});
     return want === 'sweep' ? window.lab.flyover({at: f.sweepSeconds / 2}) : null;
    }, s.flyover);
    if (!st) throw Error(`${name}: no lab.flyover in ${tag}'s build`);
    if (!st.on) throw Error(`${name}: the Flyover did not start`);
    await frames(page, 30);
    const before = await page.evaluate(() => window.lab.flyoverState());
    await measure(name);
    const then = await page.evaluate(() => window.lab.flyoverState());
    const moved = then.eye && before.eye ? Math.hypot(then.eye.x - before.eye.x, then.eye.y - before.eye.y, then.eye.z - before.eye.z) : NaN;
    if (!then.on || !(moved <= .01)) throw Error(`${name}: the Flyover was not held while it was timed (on ${then.on}, moved ${moved} m)`);
    out.flyover = {...(out.flyover ?? {}), [name]: {t: before.t, duration: before.duration, phase: before.phase, eye: before.eye, look: before.look}};
    await page.evaluate(() => window.lab.flyover(null));
    continue;
   }
   await measure(name, MOMENT == null ? undefined : s.camera ? {x: s.camera.across ?? 0, z: s.camera.along} : null);
  }
  out.errors = errors;
 } finally {
  await browser.close();
  server.close();
 }
 return out;
}

const med = a => { const s = a.filter(v => v != null).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const builds = B ? [['A', A], ['B', B]] : [['A', A]];
// A B B A A B ...: each build gets the early and the late slot equally.
const order = [];
for (let r = 0; r < ROUNDS; r++) order.push(...(r % 2 ? [...builds].reverse() : builds).map(b => [...b, r]));

const goal = flag('goal', null);
// The gate's limits from the command line, as frame-variants takes them (the
// polish goal: a remote-desktop session held the card at 30-40%).
const gate = gpuGate({goal, cap: Number(flag('cap', Infinity)), utilMax: Number(flag('util', 10)), tempMax: Number(flag('temp', 60)), restMin: Number(flag('rest', 0))});
const results = {A: [], B: []};
const started = Date.now();
let failed = null;
// --intro: the pictures to time, read first from the build that has the
// introduction (B, else A), in one short page run of it.
let poses = null, posesFrom = null;
try {
 if (INTRO != null) {
  for (const [tag, file] of [...builds].reverse()) {
   process.stdout.write(`  --intro ${INTRO}: reading the sweep's eye and look from ${tag} (${path.basename(path.dirname(file))}/${path.basename(file)}) ... `);
   const r = await measureBuild(file, tag, -1, {posesOnly: true});
   if (r.noIntro) { console.log('no lab.intro in this build'); continue; }
   poses = Object.fromEntries(spotNames.map(n => [n, r[n]])); posesFrom = file;
   console.log(spotNames.map(n => `${n} eye ${['x', 'y', 'z'].map(k => r[n].eye[k].toFixed(1)).join(',')} look ${['x', 'y', 'z'].map(k => r[n].look[k].toFixed(1)).join(',')} (${r[n].t.toFixed(2)} of ${r[n].seconds.toFixed(2)} s)`).join('  '));
   break;
  }
  if (!poses) throw Error('--intro: neither build has lab.intro (the introduction): nothing to read the picture from');
 }
 for (const [tag, file, round] of order) {
  process.stdout.write(`  ${tag} round ${round + 1} (${path.basename(file)}) ... `);
  const r = await measureBuild(file, tag, round);
  results[tag].push(r);
  console.log(spotNames.map(n => `${n} ${r[n].median?.toFixed(2)}/${r[n].gpuMedian?.toFixed(2)}` + (r[n].card ? ` @${Math.round(r[n].card.clock)} MHz ${Math.round(r[n].card.watts)} W ${Math.round(r[n].card.busy)}%` : '')).join('  ') + (r.errors.length ? `  ERRORS ${r.errors.length}` : '')
   + (MOMENT != null ? (r[spotNames[0]].moment?.has ? `  ${MOMENT} fired ${spotNames.reduce((t, n) => t + r[n].moment.fired, 0)}x` : r[spotNames[0]].moment?.absent ? `  NO ${MOMENT} in this build: nothing fired` : '  NO lab.moment: nothing fired') : '')
   + (MARKS != null ? (r[spotNames[0]].marks?.has ? `  marks ${JSON.stringify(r[spotNames[0]].marks.counts ?? r[spotNames[0]].marks.laid)}` : '  NO lab.layMarks: none laid') : '')
   + (INTRO != null ? `  intro ${INTRO} by ${r.intro?.[spotNames[0]]?.by}` : '')
   + (r.menuPass ? (r.menuPass.by ? `  menu held ${menuPoseText(r.menuPass.pose)}` : '  menu NOT held (no lab.menuPass)') : ''));
 }
} catch (e) { failed = String(e.message).split('\n')[0]; console.log(`FAILED ${failed}`); }
const after = (() => { try { return readCard(); } catch { return null; } })();
logRun({goal, run: gate.run, tool: 'frame-ab', label: LABEL, tier: TIER, device: flag('device', 'desktop'), spots: spotNames, ...(PACED ? {paced: true} : {}), ...(HOUR != null ? {hour: HOUR} : {}), ...(MOMENT != null ? {moment: MOMENT} : {}), ...(MARKS != null ? {marks: Number(MARKS)} : {}), ...(INTRO != null ? {intro: INTRO} : {}), ...(MENU_SPEC.A || MENU_SPEC.B ? {menu: {A: MENU_SPEC.A && menuPoseText(MENU_SPEC.A), B: MENU_SPEC.B && menuPoseText(MENU_SPEC.B)}} : {}),
 a: A, b: B, before: {util: gate.util, temp: gate.temp}, after, seconds: Math.round((Date.now() - started) / 1000), failed});
if (failed) process.exit(1);

// ------------------------------------------------------------------ report
const scale = gpuScale(DEVICE);
console.log(`\n${TIER} · ${BUILT ? path.basename(BUILT) : BIOME + " " + SEED}${INTRO != null ? ` · intro ${INTRO}` : ''}${HOUR != null ? ` · hour ${HOUR.toFixed(2)}${Number.isFinite(Number(HOUR_ARG)) ? '' : ` (${HOUR_ARG})`}, clock ${results.A[0]?.clock?.label ?? '?'} frozen` : ''}${MOMENT != null ? ` · moment ${MOMENT} every 1.2 s` : ''}${MARKS != null ? ` · ${MARKS} marks laid at each spot` : ''} · ${DEVICE.label} · ${DEVICE.viewport.join('x')} @${DEVICE.dpr}` +
 (scale > 1.01 ? ` · CPU throttled ${cpuThrottle(DEVICE).toFixed(1)}x, GPU estimate = card ms x ${scale.toFixed(0)}` : ''));
// --moment: what each build had on screen while it was timed, on its own line.
if (MOMENT != null) for (const [tag, file] of builds) {
 const ms = results[tag].flatMap(r => spotNames.map(n => r[n].moment)).filter(Boolean);
 console.log(`  moment ${tag} (${path.basename(path.dirname(file))}/${path.basename(file)}): ` + (ms.length && ms.every(m => m.has)
  ? `${MOMENT} fired ${ms.reduce((t, m) => t + m.fired, 0)} times over the timed spots, ${ms.reduce((t, m) => t + m.drawn, 0)} drawn` + (ms.some(m => m.surfaces?.length) ? `, on ${[...new Set(ms.flatMap(m => m.surfaces ?? []))].join(', ')}` : '')
  : ms.some(m => m.has) ? 'MIXED: some loads had the moment and some did not'
  : ms.some(m => m.absent) ? `this build's lab.moment has no ${MOMENT} (every firing answered null): measured with NOTHING fired`
  : `this build has no lab.moment: measured with NOTHING fired (the ball at rest)`));
}
// --intro: how each build was put in the introduction's picture.
if (INTRO != null) {
 console.log(`  intro: the sweep frozen at ${INTRO} of its length; its eye and look read from ${path.basename(path.dirname(posesFrom))}/${path.basename(posesFrom)}`);
 for (const [tag, file] of builds) {
  const by = [...new Set(results[tag].flatMap(r => spotNames.map(n => r.intro?.[n]?.by)))];
  console.log(`  intro ${tag} (${path.basename(path.dirname(file))}/${path.basename(file)}): ` + (by.length === 1 && by[0] === 'lab.intro' ? 'the introduction itself (lab.intro), the card up'
   : by.length === 1 && by[0] === 'lab.camera' ? 'NO lab.intro: the free camera at the same eye and look (lab.camera), no card' : `MIXED: ${by.join(', ')}`));
 }
}
// The menu's camera: where each build's was while its menu spots were timed.
if (spotNames.some(n => 'menu' in SPOTS[n])) for (const [tag, file] of builds) {
 const ms = results[tag].map(r => r.menuPass).filter(Boolean);
 const by = [...new Set(ms.map(m => m.by ? menuPoseText(m.pose) : 'none'))];
 const eye = ms.find(m => m.by)?.held?.eye;
 console.log(`  menu ${tag} (${path.basename(path.dirname(file))}/${path.basename(file)}): ` + (by.length === 1 && by[0] === 'none' ? 'NO lab.menuPass: timed on the build\'s own moving camera, wherever it was'
  : by.length === 1 ? `the menu's camera held by lab.menuPass at ${by[0]}${MENU_SPEC[tag] ? '' : ' (the default)'}${eye ? `, eye ${['x', 'y', 'z'].map(k => eye[k].toFixed(1)).join(',')}` : ''}` : `MIXED: ${by.join(', ')}`)
  + ([...new Set(ms.flatMap(m => m.held?.notes ?? []))].length ? `; NOTE ${[...new Set(ms.flatMap(m => m.held?.notes ?? []))].join('; ')}` : ''));
}
// --marks: what each build had laid while it was timed.
if (MARKS != null) for (const [tag, file] of builds) {
 const ks = results[tag].flatMap(r => spotNames.map(n => r[n].marks)).filter(Boolean);
 console.log(`  marks ${tag} (${path.basename(path.dirname(file))}/${path.basename(file)}): ` + (ks.length && ks.every(k => k.has)
  ? `lab.layMarks(${MARKS}) before each spot; lab.marks() after the last: ${JSON.stringify(ks.at(-1).counts ?? ks.at(-1).laid)}`
  : ks.some(k => k.has) ? 'MIXED: some loads had lab.layMarks and some did not' : 'this build has no lab.layMarks: measured with NO marks laid'));
}
console.log('  spot      build   CPU ms   GPU ms   draws   triangles   page ms' + (scale > 1.01 ? '   est. device GPU ms' : ''));
const summary = {};
for (const name of spotNames) {
 for (const [tag] of builds) {
  const rs = results[tag].map(r => r[name]);
  const s = {cpu: med(rs.map(r => r.median)), gpu: med(rs.map(r => r.gpuMedian)), cpuP95: med(rs.map(r => r.p95)),
   draws: med(rs.map(r => r.callsPerFrame)), tris: med(rs.map(r => r.trisPerFrame)), page: med(rs.map(r => r.pageMs)),
   runs: rs.map(r => [+r.median.toFixed(2), +(r.gpuMedian ?? 0).toFixed(2)]),
   gpuFull: med(rs.map(r => r.gpuFull)), clock: med(rs.map(r => r.card?.clock)), watts: med(rs.map(r => r.card?.watts)),
   // THE BEST LOAD (14 November 2026). A load of either build runs in one of
   // two modes on this machine: the card the limit (90 to 100% busy), or
   // something on the processor's side the limit (60 to 75% busy, the same
   // draws at up to twice the frame). 0.9.14 was slow in 7 loads of 8 one
   // minute and a build of this branch in 1 of 5 the minute before, so a
   // median of two rounds compares modes, not builds. The least card time of
   // the rounds is the card-bound mode where any round reached it; `busy` is
   // the card's busy share in that round, and says whether one did.
   best: Math.min(...rs.map(r => r.gpuMedian ?? Infinity)), bestBusy: rs.reduce((b, r) => (r.gpuMedian ?? Infinity) < (b?.gpuMedian ?? Infinity) ? r : b, null)?.card?.busy ?? null};
  (summary[name] ??= {})[tag] = s;
  console.log(`  ${name.padEnd(9)} ${tag}     ${s.cpu.toFixed(2).padStart(6)}   ${(s.gpu ?? 0).toFixed(2).padStart(6)}  ${Math.round(s.draws).toString().padStart(6)}  ${(s.tris / 1e6).toFixed(1).padStart(8)} M   ${(s.page ?? 0).toFixed(2).padStart(7)}`
   + (scale > 1.01 ? `   ${((s.gpu ?? 0) * scale).toFixed(0).padStart(8)}` : '') + `   runs ${s.runs.map(r => r.join('/')).join(' ')}`);
 }
 if (B) {
  const a = summary[name].A, b = summary[name].B, pct = (x, y) => ((y - x) / x * 100).toFixed(1) + '%';
  console.log(`  ${''.padEnd(9)} B vs A  ${pct(a.cpu, b.cpu).padStart(6)}   ${pct(a.gpu, b.gpu).padStart(6)}  ${pct(a.draws, b.draws).padStart(6)}  ${pct(a.tris, b.tris).padStart(9)}   ${pct(a.page, b.page).padStart(7)}`);
  if (PACED) {
   const sm = tag => med(results[tag].map(r => r[name].scriptMs)), pm = tag => med(results[tag].map(r => r[name].pageMs)), iv = tag => med(results[tag].map(r => r[name].interval));
   console.log(`  ${''.padEnd(9)} paced at ${iv('A')?.toFixed(1)} / ${iv('B')?.toFixed(1)} ms a frame: main-thread script A ${sm('A').toFixed(2)} ms  B ${sm('B').toFixed(2)} ms  ${pct(sm('A'), sm('B'))};  task A ${pm('A').toFixed(2)}  B ${pm('B').toFixed(2)}  ${pct(pm('A'), pm('B'))};  probe CPU ${pct(a.cpu, b.cpu)}`);
  }
  if (Number.isFinite(a.best) && Number.isFinite(b.best)) console.log(`  ${''.padEnd(9)} best load: A ${a.best.toFixed(2)} ms${a.bestBusy != null ? ` (card ${Math.round(a.bestBusy)}% busy)` : ''}  B ${b.best.toFixed(2)} ms${b.bestBusy != null ? ` (${Math.round(b.bestBusy)}%)` : ''}  ${pct(a.best, b.best)}` + (a.bestBusy != null && b.bestBusy != null && Math.min(a.bestBusy, b.bestBusy) < 85 ? '  -- one build never had the card as its limit: more rounds' : ''));
  if (a.gpuFull != null && b.gpuFull != null) console.log(`  ${''.padEnd(9)} card at full clock: A ${a.gpuFull.toFixed(2)} ms (card at ${Math.round(a.clock)} MHz, ${Math.round(a.watts)} W)  B ${b.gpuFull.toFixed(2)} ms (${Math.round(b.clock)} MHz, ${Math.round(b.watts)} W)  ${pct(a.gpuFull, b.gpuFull)}`);
 }
}
{
 const starts = tag => results[tag].map(r => r.startMs).filter(Boolean);
 for (const [tag] of builds) console.log(`  start to main menu, ${tag}: median ${(med(starts(tag)) / 1000).toFixed(2)} s  (runs ${starts(tag).map(v => (v / 1000).toFixed(2)).join(' ')})`);
 const loads = tag => results[tag].map(r => r.loadMs).filter(Boolean);
 for (const [tag] of builds) if (loads(tag).length) console.log(`  course load, ${tag}: median ${(med(loads(tag)) / 1000).toFixed(2)} s  (runs ${loads(tag).map(v => (v / 1000).toFixed(2)).join(' ')})`);
 // The heavy frames a player feels as a stutter: the worst p99 and the worst
 // single frame over every spot (frame-spikes.mjs has the long view).
 for (const [tag] of builds) console.log(`  heaviest frames, ${tag}: p99 ${Math.max(...spotNames.map(n => med(results[tag].map(r => r[n].p99)) ?? 0)).toFixed(1)} ms, worst ${Math.max(...spotNames.map(n => Math.max(...results[tag].map(r => r[n].worst ?? 0)))).toFixed(1)} ms`);
}
if (B) {
 // The headline: the mean over the spots of each build's frame (the slower of
 // CPU and GPU, which is what the frame waits on).
 const frame = tag => spotNames.reduce((t, n) => t + Math.max(summary[n][tag].cpu, summary[n][tag].gpu ?? 0), 0) / spotNames.length;
 console.log(`\n  frame, mean of spots: A ${frame('A').toFixed(2)} ms  B ${frame('B').toFixed(2)} ms  (${((frame('B') - frame('A')) / frame('A') * 100).toFixed(1)}%)`);
 // The same with each spot's MEAN and its 95th percentile instead of its
 // median (profile-probe.js says why): the average cost, and the heavy frame
 // a display waits for.
 const by = (tag, cpuKey, gpuKey) => spotNames.reduce((t, n) => t + Math.max(med(results[tag].map(r => r[n][cpuKey])) ?? 0, med(results[tag].map(r => r[n][gpuKey])) ?? 0), 0) / spotNames.length;
 for (const [label, c, g] of [['mean', 'mean', 'gpuMean'], ['p95', 'p95', 'gpuP95']]) {
  const a = by('A', c, g), b = by('B', c, g);
  console.log(`  frame by ${label}: A ${a.toFixed(2)} ms  B ${b.toFixed(2)} ms  (${((b - a) / a * 100).toFixed(1)}%)`);
 }
}
if (SHOTS) {
 console.log('\n  picture: share of pixels changed (summed RGB difference over 24)');
 for (const name of spotNames) {
  const shot = (tag, r) => results[tag][r]?.[name]?.shot;
  const line = [];
  if (results.A.length > 1) line.push(`A vs A ${(diffPng(shot('A', 0), shot('A', 1)).share * 100).toFixed(2)}%`);
  if (B) {
   if (results.B.length > 1) line.push(`B vs B ${(diffPng(shot('B', 0), shot('B', 1)).share * 100).toFixed(2)}%`);
   line.push(`A vs B ${(diffPng(shot('A', 0), shot('B', 0)).share * 100).toFixed(2)}%`);
  }
  console.log(`  ${name.padEnd(9)} ${line.join('   ')}`);
 }
}
const errs = [...results.A, ...results.B].flatMap(r => r.errors);
if (errs.length) console.log(`\n  page errors: ${[...new Set(errs)].slice(0, 5).join(' | ')}`);
fs.mkdirSync(OUT, {recursive: true});
fs.writeFileSync(path.join(OUT, `${LABEL}.json`), JSON.stringify({label: LABEL, tier: TIER, device: DEVICE, biome: BIOME, seed: SEED,
 // hour: null is the round's own clock (12:00, running in real time).
 a: A, b: B, ...(PACED ? {paced: true} : {}), ...(MOMENT != null ? {moment: MOMENT} : {}), ...(MARKS != null ? {marks: Number(MARKS)} : {}), ...(INTRO != null ? {intro: INTRO, introPoses: poses, introPosesFrom: posesFrom} : {}), ...(MENU_SPEC.A || MENU_SPEC.B ? {menuSpecs: {A: MENU_SPEC.A, B: MENU_SPEC.B}} : {}), hour: HOUR, ...(HOUR != null && !Number.isFinite(Number(HOUR_ARG)) ? {hourName: String(HOUR_ARG)} : {}), summary, results}, null, 1));
console.log(`\n  ${((Date.now() - started) / 1000).toFixed(0)} s on the card; saved bench/ab/${LABEL}.json`);
