// THE OVERHAUL'S FIXED VIEWS: the same pictures of every landscape, taken from
// any build, so a before and an after line up (the cartoon overhaul, 25
// October 2026; docs/CARTOON_OVERHAUL.md).
//
//   node tools/capture/overhaul.mjs <label> [biome ...] [--build <index.html>] [--views a,b]
//
// <label> names the set: `main` for the baseline taken from main's build, `r1`,
// `r2` ... for each round. Pictures land in bench/shots/overhaul/<label>/<biome>/
// (git-ignored) with a meta.json of the page's errors and the card's readings.
// The default build is the capture build of the working tree
// (`node tools/capture/build-hooked.mjs`); `--build bench/shots/overhaul/main-build/index.html`
// is main's, kept from the start of the goal.
//
// THE SAME COURSE, NOT THE SAME GROUND. Every landscape plays seed `overhaul`,
// nine holes. Once generation changes, that seed makes different land -- which
// is the point of the overhaul -- so a pair of pictures is the same hole and
// the same camera rule (behind its green, above its tee), not the same pixels.
//
// GPU. One landscape is about 25 seconds of the card. A run takes at most
// three landscapes; run several runs with a minute between (the goal's crash
// precautions). Every run goes through tools/gpu-gate.mjs and is logged.
import fs from 'node:fs';
import path from 'node:path';
import {launch, openGame, save, HIDE_HUD, hourFor, hideBallAndAim} from './capture.mjs';
import {gpuGate, logRun, readCard} from '../gpu-gate.mjs';
import {BIOMES} from '../../src/biomes.js';

const argv = process.argv.slice(2);
const opt = (name, d) => { const i = argv.indexOf(name); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const build = opt('--build', undefined), only = opt('--views', null)?.split(','), seed = opt('--seed', 'overhaul');
const utilMax = Math.min(60, Number(opt('--util', 30)));
// `--goal surroundings --rest 0 --look 5`: whose run this is in the log, the
// minutes rested since that goal's last run and the seconds the card is
// watched first (the surroundings rework, whose terms let runs follow one
// another: AGENTS.md). The defaults are the cartoon overhaul's.
// `--built <x.fairway>`: a BUILT course from its file (the Course Builder's)
// in place of the seeded one, for the views that need no hole of their own;
// name the landscape it wears as the one biome, for the hour of each view.
const builtFile = opt('--built', null);
const goalName = opt('--goal', 'cartoon-overhaul'), restMin = Number(opt('--rest', 1)), lookSeconds = Number(opt('--look', 30));
// `--tier high`: another graphics tier than Ultra (the shadows' round 3 checked High).
const tier = opt('--tier', 'ultra');
// `--cues '{"greenDefinition":70}'`: the ground-reading settings to draw with
// (renderer.js setGroundCues; the ground-readability rounds), applied after
// the course is built.
const cues = JSON.parse(opt('--cues', 'null'));
// `--eval 'view => ...'`: run against the renderer once the course is built --
// for a diagnostic picture (the far-landscape goal: the water made a pure
// mirror, to see what its reflection probe holds). Never for a round's look.
const evalAfter = opt('--eval', null);
// `--course '{"rivers":1,"creeks":2}'`: more course settings, merged into the course
// asked for (the waves' round 5: seed `overhaul` has no running water). The
// course is then not the fixed views' course; label such a run apart.
const courseExtra = JSON.parse(opt('--course', '{}'));
// `--homes`: the same course with fairway homes on (the game's default is
// off, so no fixed view shows a house), and two views of the first ones --
// the houses' rounds (tools/blender/cartoon_houses.py). Kept apart from the
// fixed views, whose course must stay comparable with main's baseline.
const homes = argv.includes('--homes');
if (homes) argv.splice(argv.indexOf('--homes'), 1);
// `--houses 1,4`: which houses (by their order in world.homes) the two views look at.
const houseList = (opt('--houses', '0,3')).split(',').map(Number);
const HOUSE_VIEWS = houseList.map((k, i) => ({name: `house-${i + 1}`, hole: 0, when: 'afternoon', caption: `Fairway home ${k + 1}`,
 cam: `w => { const h = w.homes?.[${k}] ?? w.homes?.[0]; if (!h) return {x: 0, z: 0, height: 200, pitch: -40};
  const a = h.rotation + .5, x = h.x + Math.sin(a) * 38, z = h.z + Math.cos(a) * 38;
  return {x, z, yaw: Math.atan2(h.x - x, h.z - z) * 180 / Math.PI, height: 9, pitch: -9}; }`}));
const [label, ...named] = argv;
if (!label) throw Error('usage: node tools/capture/overhaul.mjs <label> [biome ...] [--build file] [--views a,b]');
const biomes = named.length ? named : Object.keys(BIOMES);
if (biomes.length > 3) throw Error(`${biomes.length} landscapes in one run; at most three (the goal's GPU precautions). Run it in pieces.`);
for (const b of biomes) if (!BIOMES[b]) throw Error(`unknown landscape "${b}"`);

// Each view: a name, a caption, a time of day and a camera. A camera is a
// lab.camera pose, or the source of a function of the world run in the page.
export const VIEWS = [
 {name: 'h1-tee', hole: 0, when: 'noon', caption: 'Hole 1 from the back tee, eye height', cam: {hole: 0, along: 0, height: 1.8, look: 'pin', pitch: -2.5}},
 {name: 'h1-behind', hole: 0, when: 'noon', caption: 'Hole 1 from behind its green', cam: {hole: 0, fromPin: 80, around: 170, height: 30, pitch: -17}},
 {name: 'h1-golden', hole: 0, when: 'golden', caption: 'Hole 1 from behind its green, golden hour', cam: {hole: 0, fromPin: 80, around: 170, height: 30, pitch: -17}},
 {name: 'h2-side', hole: 1, when: 'afternoon', caption: 'Hole 2 from the side, afternoon', cam: {hole: 1, fromPin: 95, around: 130, height: 34, pitch: -18}},
 {name: 'h2-green', hole: 1, when: 'noon', caption: 'Hole 2, the green close to', cam: {hole: 1, fromPin: 24, around: 25, height: 2.4, pitch: -7}},
 // The same green from 45 degrees further round: does its tone swim as the
 // camera moves (the ground-readability rounds; why the sheen was capped)?
 {name: 'h2-green-b', hole: 1, when: 'noon', caption: 'Hole 2, the green close to, 45 degrees round', cam: {hole: 1, fromPin: 24, around: 70, height: 2.4, pitch: -7}},
 // A bunker close to (the sand's rounds): the sand nearest the second pin,
 // from 9 m off at eye height.
 {name: 'h2-bunker', hole: 1, when: 'afternoon', caption: 'Hole 2, a greenside bunker close to', cam: `w => { const g = w.holes[1].worldPin; let best = null;
  for (let r = 4; r < 80 && !best; r += 2) for (let a = 0; a < 6.28; a += .15) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; if (w.surface(x, z) === 'sand') { best = {x, z}; break; } }
  if (!best) return {x: g.x, z: g.z - 30, yaw: 0, height: 4, pitch: -10};
  const d = Math.hypot(best.x - g.x, best.z - g.z) || 1, cx = best.x - (g.x - best.x) / d * 9, cz = best.z - (g.z - best.z) / d * 9;
  return {x: cx, z: cz, yaw: Math.atan2(best.x - cx, best.z - cz) * 180 / Math.PI, height: 1.8, pitch: -14}; }`},
 // A pond from its bank at noon (the water's rounds): the water nearest the
 // first green, from 12 m back on dry ground, looking across it.
 {name: 'h1-pond', hole: 0, when: 'noon', caption: 'Hole 1, a pond from its bank', cam: `w => { const g = w.holes[0].worldPin; let best = null;
  for (let r = 10; r < 600 && !best; r += 6) for (let a = 0; a < 6.28; a += .1) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; if (w.surface(x, z) === 'water') { best = {x, z, a}; break; } }
  if (!best) return {x: g.x, z: g.z - 30, yaw: 0, height: 4, pitch: -10};
  const cx = best.x - Math.cos(best.a) * 12, cz = best.z - Math.sin(best.a) * 12;
  return {x: cx, z: cz, yaw: Math.atan2(best.x - cx, best.z - cz) * 180 / Math.PI, height: 2.2, pitch: -8}; }`},
 // A cliff close to (the rock's rounds): the steepest ground near the first
 // green, from 40 m off and a little below its top.
 {name: 'h1-cliff', hole: 0, when: 'afternoon', caption: 'Hole 1, the nearest cliff', cam: `w => { const g = w.holes[0].worldPin; let best = null, steep = 0;
  for (let r = 30; r < 220; r += 8) for (let a = 0; a < 6.28; a += .15) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r;
   const s = Math.abs(w.height(x + 2, z) - w.height(x - 2, z)) + Math.abs(w.height(x, z + 2) - w.height(x, z - 2)); if (s > steep) { steep = s; best = {x, z, a}; } }
  const cx = best.x - Math.cos(best.a) * 40, cz = best.z - Math.sin(best.a) * 40, h = w.height(best.x, best.z) - w.height(cx, cz);
  return {x: cx, z: cz, yaw: Math.atan2(best.x - cx, best.z - cz) * 180 / Math.PI, height: Math.max(2, h * .6), pitch: 0}; }`},
 // The flag from 4 m (the course props' rounds).
 {name: 'h2-flag', hole: 1, when: 'afternoon', caption: 'Hole 2, the flag from 4 m', cam: {hole: 1, fromPin: 4, around: 40, height: 1.8, pitch: 1}},
 // The same flag from the other side: whichever way the wind sets it, one of
 // the two sees the cloth's back (the flag's round 3, the number printed both ways).
 {name: 'h2-flag-back', hole: 1, when: 'afternoon', caption: 'Hole 2, the flag from 4 m, the other side', cam: {hole: 1, fromPin: 4, around: 220, height: 1.8, pitch: 1}},
 // A putt read from behind the ball (the ground-readability rounds).
 {name: 'h2-putt', hole: 1, when: 'noon', caption: 'Hole 2, a putt read from 9 m', cam: {hole: 1, fromPin: 9, around: 25, height: 1.6, pitch: -9}},
 // Standing in the rough (Fairway 1.0, piece 1, the ground you stand on): the
 // nearest spot to the first green with rough for 8 m all round, at eye
 // height looking at the pin, and the same spot looking down at the feet.
 ...[['rough-eye', -8, 'Standing in the rough near hole 1, eye height'], ['rough-feet', -34, 'The same spot, looking down at the ground']].map(([name, pitch, caption]) => ({name, hole: 0, when: 'afternoon', caption,
  cam: `w => { const g = w.holes[0].worldPin; let best = null;
  for (let r = 60; r < 260 && !best; r += 10) for (let a = 0; a < 6.28; a += .2) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; let ok = w.surface(x, z) === 'rough';
   for (let k = 0; k < 8 && ok; k++) ok = w.surface(x + Math.cos(k * .785) * 8, z + Math.sin(k * .785) * 8) === 'rough';
   if (ok) { best = {x, z}; break; } }
  if (!best) best = {x: g.x, z: g.z - 60};
  return {x: best.x, z: best.z, yaw: Math.atan2(g.x - best.x, g.z - best.z) * 180 / Math.PI, height: 1.7, pitch: ${pitch}}; }`})),
 // A long-grass colony close to (piece 1, step 2: the colonies grown from the
 // carpet): the colony of four clumps or more nearest the first green
 // (vegetation.js `longGrassSpots`, on the view), from 6 m off on its far
 // side at eye height, looking across it toward the green. Native ground
 // nearest the green where the landscape has no colonies.
 {name: 'colony-eye', hole: 0, when: 'afternoon', caption: 'A long-grass colony near hole 1, eye height, from 6 m', cam: `w => { const g = w.holes[0].worldPin; let best = null, d = Infinity;
  for (const s of window.__view.longGrassSpots || []) { const e = Math.hypot(s.x - g.x, s.z - g.z); if (e > 30 && e < d) { d = e; best = s; } }
  for (let r = 30; r < 300 && !best; r += 6) for (let a = 0; a < 6.28; a += .15) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; if (w.surface(x, z) === 'native') { best = {x, z}; break; } }
  if (!best) best = {x: g.x, z: g.z - 60};
  const e = Math.hypot(best.x - g.x, best.z - g.z) || 1, cx = best.x + (best.x - g.x) / e * 6, cz = best.z + (best.z - g.z) / e * 6;
  return {x: cx, z: cz, yaw: Math.atan2(best.x - cx, best.z - cz) * 180 / Math.PI, height: 1.7, pitch: -9}; }`},
 {name: 'h3-edge', hole: 2, when: 'morning', caption: 'Hole 3, the edge of the rough, morning', cam: {hole: 2, along: 140, across: 34, height: 2.2, look: 'pin', pitch: -3}},
 {name: 'h3-between', hole: 2, when: 'noon', caption: 'Hole 3, the land beside it', cam: {hole: 2, fromPin: 160, around: 95, height: 55, pitch: -18}},
 // The lighting rounds' hours (phase 5): the same side view of hole 2 at first
 // light, in the dusk after sunset, and at night by the moon and under the
 // floodlights.
 {name: 'h2-dawn', hole: 1, when: 'dawn', caption: 'Hole 2 from the side, dawn', cam: {hole: 1, fromPin: 95, around: 130, height: 34, pitch: -18}},
 {name: 'h2-dusk', hole: 1, when: 'dusk', caption: 'Hole 2 from the side, dusk', cam: {hole: 1, fromPin: 95, around: 130, height: 34, pitch: -18}},
 {name: 'h2-night', hole: 1, when: 'night', caption: 'Hole 2 from the side, night', cam: {hole: 1, fromPin: 95, around: 130, height: 34, pitch: -18}},
 {name: 'h2-flood', hole: 1, when: 'night', flood: true, caption: 'Hole 2 from the side, night, floodlit', cam: {hole: 1, fromPin: 95, around: 130, height: 34, pitch: -18}},
 // SKY AND LIGHT AT GOLF (Fairway 1.0, piece 2, step 0): the light views
 // above look out at the far growth or down from 30 m; these stand where a
 // golfer does. Hole 2's first, beside the h2- views, then hole 1's, beside
 // h1-teekit, so a full run changes hole no more often than before.
 // `green-low-*`: hole 2's green (the h2- views' hole) from 25 m short of its
 // centre on the line back to the tee, 1.7 m up, looking at the centre
 // (lab.camera `fromGreen`: the green's middle, not the cup, so builds whose
 // cups differ still line up). Noon, golden hour and dusk.
 ...[['noon', 'noon'], ['golden', 'golden hour'], ['dusk', 'dusk']].map(([when, said]) => ({name: `green-low-${when}`, hole: 1, when, caption: `Hole 2's green from 25 m, eye height, ${said}`, cam: {hole: 1, fromGreen: 25, around: 0, height: 1.7, pitch: -4}})),
 // `tee-sun-*`: hole 1's back tee (h1-tee's spot) at eye height, turned to
 // face the sun's bearing (lab.camera `look: 'sun'`). At golden hour
 // `pitch: 'sun'` puts the low sun in the top of the frame with the land
 // below; at noon that would be a picture of sky, so the noon one keeps
 // h1-tee's level look along the same bearing. The sun's bearing is the frame
 // before's, so the loop below sets the hour and lets two frames pass before
 // the camera is placed.
 {name: 'tee-sun-golden', hole: 0, when: 'golden', caption: 'Hole 1\'s back tee, eye height, facing the sun, golden hour', cam: {hole: 0, along: 0, height: 1.7, look: 'sun', pitch: 'sun'}},
 // THE EVENING STRIP (piece 2, the dusk trial, 3 December 2026): the same
 // four views from golden hour through sunset and twilight to night, so a
 // change to the light after sunset is judged as a run of hours. `strip-sky`
 // stands on hole 1's back tee looking up the hole with the dome well in
 // frame; `strip-sea` is sea-near's spot looking out level (high above where
 // there is no sea).
 // Taken only when named in --views (`optIn`), so a full run is no longer.
 ...['golden', 'sunset', 'dusk', 'twilight', 'late-twilight', 'night'].flatMap(when => [
  {name: `strip-green-${when}`, optIn: true, hole: 1, when, caption: `Hole 2's green from 25 m, eye height, ${when}`, cam: {hole: 1, fromGreen: 25, around: 0, height: 1.7, pitch: -4}},
  {name: `strip-h2-${when}`, optIn: true, hole: 1, when, caption: `Hole 2 from the side, ${when}`, cam: {hole: 1, fromPin: 95, around: 130, height: 34, pitch: -18}},
  {name: `strip-sky-${when}`, optIn: true, hole: 0, when, caption: `Hole 1's back tee, eye height, looking up the hole with the sky, ${when}`, cam: {hole: 0, along: 0, height: 1.8, look: 'pin', pitch: 5}},
  {name: `strip-sea-${when}`, optIn: true, hole: 0, when, caption: `The sea from the beach, ${when}`, cam: `w => { const g = w.holes[0].worldPin, lv = w.waterLevel ?? 0; let best = null;
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, ux = Math.sin(a), uz = Math.cos(a);
   for (let r = 20; r < 2500; r += 4) { const x = g.x + ux * r, z = g.z + uz * r; if (Math.abs(x) > w.halfX + 60 || Math.abs(z) > w.halfZ + 60) break;
    if (w.surface(x, z) === 'water' && w.height(x, z) <= lv + .05) { if (!best || r < best.r) best = {r, x, z, ux, uz}; break; } } }
  if (!best) return {x: 0, z: 0, height: 200, pitch: -40};
  const cx = best.x - best.ux * 30, cz = best.z - best.uz * 30;
  return {x: cx, z: cz, yaw: Math.atan2(best.ux, best.uz) * 180 / Math.PI, height: 4, pitch: -3}; }`},
 ]),
 {name: 'tee-sun-noon', hole: 0, when: 'noon', caption: 'Hole 1\'s back tee, eye height, facing the sun\'s bearing, noon', cam: {hole: 0, along: 0, height: 1.7, look: 'sun', pitch: -2.5}},
 // The course furniture (tools/blender/cartoon_course.py): from behind the back
 // tee and off to its left, toward the sign, bench and washer on its right.
 {name: 'h1-teekit', hole: 0, when: 'afternoon', caption: 'Hole 1, the back tee\'s markers, sign and bench', cam: `w => { const h = w.holes[0], t = h.tees.blue || Object.values(h.tees)[0], p = h.pin;
  const L = Math.hypot(p.x - t.x, p.z - t.z) || 1, ux = (p.x - t.x) / L, uz = (p.z - t.z) / L;
  const c = h.toWorld({x: t.x - ux * 6 + uz * 3, z: t.z - uz * 6 - ux * 3}), s = h.toWorld({x: t.x - uz * 6 + ux * 2, z: t.z + ux * 6 + uz * 2});
  return {x: c.x, z: c.z, yaw: Math.atan2(s.x - c.x, s.z - c.z) * 180 / Math.PI, height: 1.6, pitch: -9}; }`},
 // The same furniture close to (its rounds past the first): the sign, washer
 // and bench from 3.6 m, and the back tee's markers from 5 m behind them.
 {name: 'h1-sign-near', hole: 0, when: 'afternoon', caption: 'Hole 1, the sign, washer and bench close to', cam: `w => { const h = w.holes[0], t = h.tees.blue || Object.values(h.tees)[0], p = h.pin;
  const L = Math.hypot(p.x - t.x, p.z - t.z) || 1, ux = (p.x - t.x) / L, uz = (p.z - t.z) / L;
  const c = h.toWorld({x: t.x + ux - uz * 2.5, z: t.z + uz + ux * 2.5}), s = h.toWorld({x: t.x - uz * 6 + ux * 2, z: t.z + ux * 6 + uz * 2});
  return {x: c.x, z: c.z, yaw: Math.atan2(s.x - c.x, s.z - c.z) * 180 / Math.PI, height: 1.5, pitch: -4}; }`},
 {name: 'h1-markers', hole: 0, when: 'afternoon', caption: 'Hole 1, the back tee markers close to', cam: `w => { const h = w.holes[0], t = h.tees.blue || Object.values(h.tees)[0], p = h.pin;
  const L = Math.hypot(p.x - t.x, p.z - t.z) || 1, ux = (p.x - t.x) / L, uz = (p.z - t.z) / L;
  const c = h.toWorld({x: t.x - ux * 6, z: t.z - uz * 6}), s = h.toWorld({x: t.x + ux * 2, z: t.z + uz * 2});
  return {x: c.x, z: c.z, yaw: Math.atan2(s.x - c.x, s.z - c.z) * 180 / Math.PI, height: 1.3, pitch: -12}; }`},
 // Heather close to (the overhaul's heather rounds): the heather nearest the
 // first green, from 14 m off at eye height; behind the green where there is none.
 {name: 'h1-heath', hole: 0, when: 'afternoon', caption: 'Heather close to', cam: `w => { const g = w.holes[0].worldPin; let best = null;
  for (let r = 20; r < 400 && !best; r += 12) for (let a = 0; a < 6.28; a += .2) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; if (w.surface(x, z) === 'heather') { best = {x, z}; break; } }
  if (!best) return {x: g.x, z: g.z - 60, yaw: 0, height: 20, pitch: -15};
  const d = Math.hypot(best.x - g.x, best.z - g.z) || 1, cx = best.x + (g.x - best.x) / d * 14, cz = best.z + (g.z - best.z) / d * 14;
  return {x: cx, z: cz, yaw: Math.atan2(best.x - cx, best.z - cz) * 180 / Math.PI, height: 1.8, pitch: -12}; }`},
 // ARCHITECT COURSES' VIEWS (architect-courses, phase 2): the markings close
 // to -- the first 150-yard post and the first rake, from 4 m at eye height.
 {name: 'arch-post', hole: 0, when: 'afternoon', caption: 'An Architect course\'s 150-yard post close to', cam: `w => { const m = (w.markers || []).find(k => k.kind === 'post150') || {x: 0, z: 0};
  return {x: m.x - 3.2, z: m.z - 2.4, yaw: Math.atan2(3.2, 2.4) * 180 / Math.PI, height: 1.4, pitch: -10}; }`},
 {name: 'arch-rake', hole: 0, when: 'afternoon', caption: 'An Architect course\'s rake beside a bunker', cam: `w => { const m = (w.markers || []).find(k => k.kind === 'rake') || {x: 0, z: 0};
  const px = Math.cos(m.rot), pz = -Math.sin(m.rot);
  return {x: m.x + px * 3.5, z: m.z + pz * 3.5, yaw: Math.atan2(-px, -pz) * 180 / Math.PI, height: 1.6, pitch: -22}; }`},
 // PHASE 3'S GROUND (the surface field, 30-31 October 2026): the green turned
 // most to its approach, from above; the mower's line where rough meets native
 // grass; the step of the mowing heights at the first fairway's edge, from the
 // first cut; and a bunker drawn from the surface field (needs one: pass
 // `--course` with one that overflows a hole by itself, e.g. Sandhills HZ-2).
 {name: 'arch-turned', hole: 0, when: 'afternoon', caption: 'The green turned most to its approach, from above', cam: `w => { const h = w.holes.reduce((a, b) => Math.abs(b.greenTurn || 0) > Math.abs(a.greenTurn || 0) ? b : a), g = h.worldGreen;
  return {x: g.x, z: g.z - 2, yaw: 0, height: 60, pitch: -86}; }`},
 {name: 'arch-native', hole: 0, when: 'afternoon', caption: 'The mower\'s line where rough meets native grass', cam: `w => { let best = null;
  for (const h of w.holes) { const g = h.worldPin; for (let r = 25; r < 220 && !best; r += 6) for (let a = 0; a < 6.28 && !best; a += .15) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; if (w.surface(x, z) === 'native' && w.surface(x - Math.cos(a) * 1.5, z - Math.sin(a) * 1.5) === 'rough') best = {x, z, a}; } if (best) break; }
  if (!best) return {x: 0, z: 0, yaw: 0, height: 20, pitch: -15};
  const cx = best.x - Math.cos(best.a) * 7, cz = best.z - Math.sin(best.a) * 7;
  return {x: cx, z: cz, yaw: Math.atan2(best.x - cx, best.z - cz) * 180 / Math.PI, height: 1.7, pitch: -14}; }`},
 {name: 'arch-bands', hole: 0, when: 'afternoon', caption: 'The mowing heights stepping down at a fairway\'s edge', cam: `w => { const h = w.holes[0], z = h.length * .55, c = h.center(z), e = h.toWorld({x: c + h.leftWidth(z), z: z + 6}), o = h.toWorld({x: c + h.leftWidth(z) + 8, z: z - 4});
  return {x: o.x, z: o.z, yaw: Math.atan2(e.x - o.x, e.z - o.z) * 180 / Math.PI, height: 1.7, pitch: -18}; }`},
 {name: 'arch-field', hole: 0, when: 'afternoon', caption: 'A bunker drawn from the surface field', cam: `w => { for (const h of w.holes) { const b = h.bunkers.find(k => k.field); if (b) { const c = h.toWorld({x: b.x, z: b.z}); return {x: c.x, z: c.z - 15, yaw: 0, height: 12, pitch: -36}; } }
  return {x: 0, z: 0, yaw: 0, height: 20, pitch: -15}; }`},
 // THE OWNER'S SECOND REVIEW (31 October 2026): the clubhouse and its path
 // from above; the path at the second green's pull-off from above; the path
 // where the ground under it rises most above a straight line between its
 // corners (where the old strip went through the hill); and the seam where
 // two shared fairways meet, from the side.
 {name: 'rev-club-above', hole: 0, when: 'noon', caption: 'The clubhouse and its path, from above', cam: `w => { const b = (w.buildings || []).find(k => k.kind === 'clubhouse') || {x: 0, z: 0};
  return {x: b.x, z: b.z - 30, yaw: 0, height: 55, pitch: -62}; }`},
 {name: 'rev-pulloff', hole: 1, when: 'noon', caption: 'The paths by the second green, from above', cam: `w => { const g = w.holes[1].worldPin; let best = null;
  for (const p of w.paths || []) for (const q of [p.points[0], p.points[p.points.length - 1]]) { const d = Math.hypot(q.x - g.x, q.z - g.z); if (!best || d < best.d) best = {d, q}; }
  const c = best ? {x: (best.q.x + g.x) / 2, z: (best.q.z + g.z) / 2} : g;
  return {x: c.x, z: c.z - 25, yaw: 0, height: 70, pitch: -70}; }`},
 {name: 'rev-dune-path', hole: 0, when: 'afternoon', caption: 'The path over the most relief', cam: `w => { let best = null;
  for (const p of w.paths || []) for (let k = 1; k < p.points.length; k++) { const a = p.points[k - 1], b = p.points[k], ya = w.height(a.x, a.z), yb = w.height(b.x, b.z), n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 2);
   for (let t = 1; t < n; t++) { const u = t / n, x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, off = w.height(x, z) - (ya + (yb - ya) * u); if (!best || off > best.off) best = {off, x, z, dx: b.x - a.x, dz: b.z - a.z}; } }
  if (!best) return {x: 0, z: 0, yaw: 0, height: 30, pitch: -20};
  const l = Math.hypot(best.dx, best.dz) || 1, nx = -best.dz / l, nz = best.dx / l, x = best.x + nx * 22 - best.dx / l * 18, z = best.z + nz * 22 - best.dz / l * 18;
  return {x, z, yaw: Math.atan2(best.x - x, best.z - z) * 180 / Math.PI, height: 6, pitch: -12}; }`},
 {name: 'rev-seam', hole: 0, when: 'afternoon', caption: 'Where two shared fairways meet, from the side', cam: `w => { let best = null;
  for (const h of w.holes) for (let z = 40; z < h.length - 20; z += 6) for (const side of [-1, 1]) { const half = side < 0 ? h.leftWidth(z) : h.rightWidth(z);
   for (let o = half - 6; o < half + 40; o += 2) { const p = h.toWorld({x: h.center(z) + side * o, z}); if (w.surface(p.x, p.z) !== 'fairway') continue; const n = w.nearest(p.x, p.z); if (n?.h && n.h !== h) { best = {p, h, z}; break; } } if (best) break; }
  if (!best) return {x: 0, z: 0, yaw: 0, height: 60, pitch: -40};
  const a = best.h.toWorld({x: best.h.center(best.z - 70), z: best.z - 70});
  return {x: a.x, z: a.z, yaw: Math.atan2(best.p.x - a.x, best.p.z - a.z) * 180 / Math.PI, height: 22, pitch: -16}; }`},
 // The sharpest bend left in the played ground (fairway, semi, fringe,
 // green), away from sand, water and paths, from 40 m off and 12 m up: where
 // Links ST-1's seam was (course.js land, *NO SEAM*).
 {name: 'rev-crease', hole: 0, when: 'afternoon', caption: 'The sharpest bend left in the played ground', cam: `w => { let best = null; const P = new Set(['fairway', 'semi', 'fringe', 'green']);
  for (const h of w.holes) for (let z = 0; z < h.length; z += 4) { const half = Math.max(h.leftWidth(z), h.rightWidth(z)) + 24;
   for (let o = -half; o <= half; o += 4) { const p = h.toWorld({x: h.center(z) + o, z}); if (!P.has(w.surface(p.x, p.z))) continue;
    let wet = false; for (let a = 0; a < 8 && !wet; a++) for (const r of [2, 4, 6]) { const k = w.surface(p.x + Math.cos(a * .785) * r, p.z + Math.sin(a * .785) * r); if (k === 'sand' || k === 'water' || k === 'path') wet = true; } if (wet) continue;
    const y = w.height(p.x, p.z); let c = 0; for (const [ax, az] of [[1, 0], [0, 1], [.707, .707], [.707, -.707]]) c = Math.max(c, Math.abs(w.height(p.x + ax * 2, p.z + az * 2) + w.height(p.x - ax * 2, p.z - az * 2) - 2 * y) / 4);
    if (!best || c > best.c) best = {c, p, h, z}; } }
  if (!best) return {x: 0, z: 0, yaw: 0, height: 40, pitch: -30};
  const a = best.h.toWorld({x: best.h.center(Math.max(0, best.z - 40)) + 25, z: Math.max(0, best.z - 40)});
  return {x: a.x, z: a.z, yaw: Math.atan2(best.p.x - a.x, best.p.z - a.z) * 180 / Math.PI, height: 12, pitch: -14}; }`},
 // The clubhouse: from 42 m in front of it, a little off-centre, at 7 m; and
 // from the first tee, where a player first sees it.
 {name: 'arch-club', hole: 0, when: 'afternoon', caption: 'An Architect course\'s clubhouse', cam: `w => { const b = (w.buildings || [])[0] || {x: 0, z: 0, rotation: 0, depth: 10};
  const s = Math.sin(b.rotation), c = Math.cos(b.rotation), x = b.x - s * 34 + c * 10, z = b.z - c * 34 - s * 10;
  return {x, z, yaw: Math.atan2(b.x - x, b.z - z) * 180 / Math.PI, height: 7, pitch: -6}; }`},
 {name: 'arch-club-tee', hole: 0, when: 'afternoon', caption: 'The clubhouse from the first tee', cam: `w => { const b = (w.buildings || [])[0] || {x: 0, z: 0}, h = w.holes[0], t = h.toWorld(h.tees.blue || h.tee);
  return {x: t.x, z: t.z, yaw: Math.atan2(b.x - t.x, b.z - t.z) * 180 / Math.PI, height: 1.8, pitch: -1}; }`},
 // PHASE 5'S VIEWS (architect-courses): a pond's dressed edge from the bank
 // behind it, a fountain from across its pond, a bridge from beside its creek.
 {name: 'arch-edge', hole: 0, when: 'afternoon', caption: 'A dressed pond edge on an Architect course', cam: `w => { const m = (w.waterworks || []).find(k => k.kind !== 'fountain') || {x: 0, z: 0};
  const ponds = w.holes.flatMap(h => h.ponds.map(p => h.toWorld(p))), c = ponds.sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z))[0] || {x: m.x + 1, z: m.z};
  const dx = m.x - c.x, dz = m.z - c.z, l = Math.hypot(dx, dz) || 1, x = m.x + dx / l * 9 + dz / l * 5, z = m.z + dz / l * 9 - dx / l * 5;
  return {x, z, yaw: Math.atan2(m.x - x, m.z - z) * 180 / Math.PI, height: 2.4, pitch: -12}; }`},
 {name: 'arch-fountain', hole: 0, when: 'afternoon', caption: 'A fountain on an Architect course', cam: `w => { const m = (w.waterworks || []).find(k => k.kind === 'fountain') || {x: 0, z: 0};
  const x = m.x + 26, z = m.z + 10;
  return {x, z, yaw: Math.atan2(m.x - x, m.z - z) * 180 / Math.PI, height: 3, pitch: -2}; }`},
 {name: 'arch-fountain-near', hole: 0, when: 'afternoon', caption: 'A fountain close to, the water in motion', cam: `w => { const m = (w.waterworks || []).find(k => k.kind === 'fountain') || {x: 0, z: 0};
  const x = m.x + 11, z = m.z + 4;
  return {x, z, yaw: Math.atan2(m.x - x, m.z - z) * 180 / Math.PI, height: 2.2, pitch: 6}; }`},
 // The hand tools (the owner's review): hole 2 from above and behind its
 // drive zone, looking on to the green.
 {name: 'h2-above', hole: 1, when: 'afternoon', caption: 'Hole 2 (or window.__hole) from above, down the hole', cam: `w => { const h = w.holes[window.__hole ?? 1], z0 = h.length * .3, z1 = h.length * .85, a = h.toWorld({x: h.center(z0), z: z0}), b = h.toWorld({x: h.center(z1), z: z1});
  return {x: a.x, z: a.z, yaw: Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI, height: 60, pitch: -32}; }`},
 // A point on hole 2 (window.__look = {at, off, from, side, up}: metres from
 // the tee, right of the line; the camera `from` m short of it, `side` m
 // across, `up` m high).
 {name: 'h2-look', hole: 1, when: 'afternoon', caption: 'A point on hole 2', cam: `w => { const L = window.__look || {}, h = w.holes[1], at = L.at ?? 200, off = L.off ?? 0, from = L.from ?? 40, side = L.side ?? 0;
  const zc = Math.max(0, Math.min(h.length, at)), t = h.toWorld({x: h.center(zc) + off, z: at}), zb = Math.max(0, Math.min(h.length, at - from)), c = h.toWorld({x: h.center(zb) + off + side, z: at - from});
  return {x: c.x, z: c.z, yaw: Math.atan2(t.x - c.x, t.z - c.z) * 180 / Math.PI, height: L.up ?? 3, pitch: L.pitch ?? -4}; }`},
 {name: 'arch-bridge', hole: 0, when: 'afternoon', caption: 'A cart-path bridge over a creek', cam: `w => { const b = (w.bridges || [])[0] || {x: 0, z: 0, angle: 0};
  const ca = Math.sin(b.angle), cb = Math.cos(b.angle), x = b.x + cb * 13 + ca * 4, z = b.z - ca * 13 + cb * 4;
  return {x, z, yaw: Math.atan2(b.x - x, b.z - z) * 180 / Math.PI, height: 2.6, pitch: -8}; }`},
 // PHASE 6'S VIEWS (architect-courses): the land's story -- a building, a
 // wall, a template landform from down its hole, a landmark from its green.
 {name: 'arch-story', hole: 0, when: 'afternoon', caption: 'A piece of the land story', cam: `w => { const b = (w.buildings || []).find(k => k.story && k.kind !== 'lighthouse' && k.kind !== 'church') || (w.buildings || [])[0] || {x: 0, z: 0, rotation: 0, depth: 10};
  const s = Math.sin(b.rotation), c = Math.cos(b.rotation), d = b.depth / 2 + 30, x = b.x - s * d + c * 12, z = b.z - c * d - s * 12;
  return {x, z, yaw: Math.atan2(b.x - x, b.z - z) * 180 / Math.PI, height: 4, pitch: -4}; }`},
 {name: 'arch-wall', hole: 0, when: 'afternoon', caption: 'A field wall', cam: `w => { const l = (w.walls || []).slice().sort((p, q) => Math.hypot(q.bx - q.ax, q.bz - q.az) - Math.hypot(p.bx - p.ax, p.bz - p.az))[0] || {ax: 0, az: 0, bx: 1, bz: 1};
  const mx = (l.ax + l.bx) / 2, mz = (l.az + l.bz) / 2, dx = l.bx - l.ax, dz = l.bz - l.az, n = Math.hypot(dx, dz) || 1, x = mx + dz / n * 9 - dx / n * 6, z = mz - dx / n * 9 - dz / n * 6;
  return {x, z, yaw: Math.atan2(mx - x, mz - z) * 180 / Math.PI, height: 2, pitch: -6}; }`},
 // The same wall from 22 m up a little (the mountain pack's split-rail
 // fence, 2 November 2026: at 9 m the camera stood inside a hillside), from
 // the higher side, looking down at it. Its height is 5 m unless an --eval
 // sets globalThis.WALLH (60 looks down on a whole run).
 {name: 'wall-far', hole: 0, when: 'afternoon', caption: 'A field wall from further off', cam: `w => { const l = (w.walls || []).slice().sort((p, q) => Math.hypot(q.bx - q.ax, q.bz - q.az) - Math.hypot(p.bx - p.ax, p.bz - p.az))[0] || {ax: 0, az: 0, bx: 1, bz: 1};
  const mx = (l.ax + l.bx) / 2, mz = (l.az + l.bz) / 2, dx = l.bx - l.ax, dz = l.bz - l.az, n = Math.hypot(dx, dz) || 1, side = w.height(mx + dz / n * 22, mz - dx / n * 22) > w.height(mx - dz / n * 22, mz + dx / n * 22) ? 1 : -1, x = mx + side * dz / n * 22 - dx / n * 8, z = mz - side * dx / n * 22 - dz / n * 8;
  return {x, z, yaw: Math.atan2(mx - x, mz - z) * 180 / Math.PI, height: +(globalThis.WALLH ?? 5), pitch: Math.atan2(w.height(mx, mz) + 1 - w.height(x, z) - (globalThis.WALLH ?? 5), Math.hypot(mx - x, mz - z)) * 180 / Math.PI}; }`},
 // The roads (phase 4): from above the lot's far side, looking over the
 // lot at the clubhouse, the drive and the road beyond.
 {name: 'roads-lot', hole: 0, when: 'afternoon', caption: 'The parking lot, the drive and the road', cam: `w => { const L = w.lot || {x: 0, z: 0}, c = (w.buildings || []).find(b => b.kind === 'clubhouse') || {x: L.x + 1, z: L.z};
  const dx = L.x - c.x, dz = L.z - c.z, n = Math.hypot(dx, dz) || 1, x = L.x + dx / n * 55, z = L.z + dz / n * 55;
  return {x, z, yaw: Math.atan2(c.x - x, c.z - z) * 180 / Math.PI, height: 32, pitch: -24}; }`},
 {name: 'arch-template', hole: 0, when: 'afternoon', caption: 'A hole shaped by the land', cam: `w => { const h = w.holes.find(k => k.design && ['dell', 'alps', 'barranca'].includes(k.design.template)) || w.holes[0], e = h.design?.earthworks?.[0] || {z: h.length * .6};
  const z0 = Math.max(0, e.z - 70), a = h.toWorld({x: h.center(z0), z: z0}), b = h.toWorld({x: h.center(Math.min(h.length, e.z + 40)), z: Math.min(h.length, e.z + 40)});
  return {x: a.x, z: a.z, yaw: Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI, height: 2.2, pitch: -2}; }`},
 // A named template's hole: from 70 m short of its landform, or from the
 // back tee (a par three, a Cape), looking toward the green.
 {name: 'arch-tpl-dell', hole: 0, when: 'afternoon', caption: 'The Dell', cam: `w => { const h = w.holes.find(k => k.design?.template === 'dell') || w.holes[0], e = h.design?.earthworks?.[0];
  const z0 = e ? Math.max(0, e.z - 70) : Math.max(0, h.length - 150), z1 = h.length, a = h.toWorld({x: h.center(z0), z: z0}), b = h.toWorld({x: h.center(z1), z: z1});
  return {x: a.x, z: a.z, yaw: Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI, height: 2.2, pitch: -2}; }`},
 {name: 'arch-tpl-alps', hole: 0, when: 'afternoon', caption: 'The Alps', cam: `w => { const h = w.holes.find(k => k.design?.template === 'alps') || w.holes[0], e = h.design?.earthworks?.[0];
  const z0 = e ? Math.max(0, e.z - 70) : Math.max(0, h.length - 150), z1 = h.length, a = h.toWorld({x: h.center(z0), z: z0}), b = h.toWorld({x: h.center(z1), z: z1});
  return {x: a.x, z: a.z, yaw: Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI, height: 2.2, pitch: -2}; }`},
 {name: 'arch-tpl-alps-side', hole: 0, when: 'afternoon', caption: 'The Alps from above and to the side', cam: `w => { const h = w.holes.find(k => k.design?.template === 'alps') || w.holes[0], e = h.design?.earthworks?.[0];
  const z = e ? e.z : h.length - 60, a = h.toWorld({x: h.center(z - 40) + 55, z: z - 40}), b = h.toWorld({x: h.center(z + 15), z: z + 15});
  return {x: a.x, z: a.z, yaw: Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI, height: 22, pitch: -16}; }`},
 {name: 'arch-tpl-barranca', hole: 0, when: 'afternoon', caption: 'The Barranca', cam: `w => { const h = w.holes.find(k => k.design?.template === 'barranca') || w.holes[0], e = h.design?.earthworks?.[0];
  const z0 = e ? Math.max(0, e.z - 45) : Math.max(0, h.length - 150), z1 = e ? e.z + 10 : h.length, a = h.toWorld({x: h.center(z0) + 14, z: z0}), b = h.toWorld({x: h.center(z1), z: z1});
  return {x: a.x, z: a.z, yaw: Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI, height: 14, pitch: -16}; }`},
 {name: 'arch-tpl-redan', hole: 0, when: 'afternoon', caption: 'The Redan', cam: `w => { const h = w.holes.find(k => k.design?.template === 'redan') || w.holes[0], e = h.design?.earthworks?.[0];
  const z0 = e ? Math.max(0, e.z - 70) : Math.max(0, h.length - 150), z1 = h.length, a = h.toWorld({x: h.center(z0), z: z0}), b = h.toWorld({x: h.center(z1), z: z1});
  return {x: a.x, z: a.z, yaw: Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI, height: 2.2, pitch: -2}; }`},
 {name: 'arch-tpl-cape', hole: 0, when: 'afternoon', caption: 'The Cape', cam: `w => { const h = w.holes.find(k => k.design?.template === 'cape') || w.holes[0], e = h.design?.earthworks?.[0];
  const z0 = e ? Math.max(0, e.z - 70) : 0, z1 = h.length, a = h.toWorld({x: h.center(z0), z: z0}), b = h.toWorld({x: h.center(z1), z: z1});
  return {x: a.x, z: a.z, yaw: Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI, height: 9, pitch: -5}; }`},
 {name: 'arch-tpl-pit', hole: 0, when: 'afternoon', caption: 'The Pit', cam: `w => { const h = w.holes.find(k => k.design?.template === 'pit') || w.holes[0], e = h.design?.earthworks?.[0];
  const z0 = e ? Math.max(0, e.z - 70) : Math.max(0, h.length - 70), z1 = h.length, a = h.toWorld({x: h.center(z0), z: z0}), b = h.toWorld({x: h.center(z1), z: z1});
  return {x: a.x, z: a.z, yaw: Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI, height: 2.2, pitch: -2}; }`},
 {name: 'arch-circle', hole: 0, when: 'afternoon', caption: 'A stone circle and lanterns', cam: `w => { const p = (w.storyProps || []).filter(k => k.kind === 'stone'), c = p.length ? {x: p.reduce((s, k) => s + k.x, 0) / p.length, z: p.reduce((s, k) => s + k.z, 0) / p.length} : {x: 0, z: 0};
  const x = c.x + 16, z = c.z + 10;
  return {x, z, yaw: Math.atan2(c.x - x, c.z - z) * 180 / Math.PI, height: 2.4, pitch: -6}; }`},
 // Phase 6's life and history: the first grazers or water birds from 22 m,
 // the walkers on their path, a felled avenue's stumps.
 {name: 'arch-life', hole: 0, when: 'afternoon', caption: 'Animals on the course', cam: `w => { const a = (w.life || []).find(k => k.x !== undefined && k.r === undefined) || {x: 0, z: 0};
  const x = a.x + 7, z = a.z + 6;
  return {x, z, yaw: Math.atan2(a.x - x, a.z - z) * 180 / Math.PI, height: 3, pitch: -14}; }`},
 // The walkers and the mower move: the camera is put beside where the figure
  // is at the moment of the picture (the renderer's own formula, addLife).
 {name: 'arch-walkers', hole: 0, when: 'afternoon', caption: 'Golfers walking the path', cam: `w => { const v = window.__view, t = v.elapsed || 0, k = Number(window.__walker || 0), a = (w.life || []).filter(q => q.kind === 'walker')[k];
  if (!a || !a.line) return {x: 0, z: 0, yaw: 0, height: 3, pitch: -8};
  const run = [0]; for (let i = 1; i < a.line.length; i++) run.push(run[i - 1] + Math.hypot(a.line[i].x - a.line[i - 1].x, a.line[i].z - a.line[i - 1].z));
  const len = run[run.length - 1] || 1, s = (((t + a.phase) * a.speed - a.lag) % (2 * len) + 2 * len) % (2 * len), d = a.loop ? s % len : (s < len ? s : 2 * len - s);
  let i = 1; while (i < run.length - 1 && run[i] < d) i++;
  const p0 = a.line[i - 1], p1 = a.line[i], u = (d - run[i - 1]) / ((run[i] - run[i - 1]) || 1), px = p0.x + (p1.x - p0.x) * u, pz = p0.z + (p1.z - p0.z) * u, dx = p1.x - p0.x, dz = p1.z - p0.z, n = Math.hypot(dx, dz) || 1;
  const ahead = 3.5, cx = px + dx / n * ahead, cz = pz + dz / n * ahead, x = cx + dz / n * 6.5, z = cz - dx / n * 6.5;
  return {x, z, yaw: Math.atan2(px - x, pz - z) * 180 / Math.PI, height: 1.9, pitch: -6}; }`},
 {name: 'arch-stumps', hole: 0, when: 'afternoon', caption: 'A felled avenue', cam: `w => { const s = (w.storyProps || []).find(k => k.kind === 'stump') || {x: 0, z: 0};
  const x = s.x + 10, z = s.z + 8;
  return {x, z, yaw: Math.atan2(s.x - x, s.z - z) * 180 / Math.PI, height: 2.2, pitch: -10}; }`},
 // One view an animal kind: standing ones from 9 m, fliers from below their
 // circle, the mower from beside its run.
 {name: 'arch-life-goose', hole: 0, when: 'afternoon', caption: 'Life: goose', cam: `w => { const a = (w.life || []).find(k => k.kind === 'goose') || {x: 0, z: 0};
  const cx = a.x ?? (a.ax + a.bx) / 2, cz = a.z ?? (a.az + a.bz) / 2, x = cx + 4, z = cz + 3;
  return {x, z, yaw: Math.atan2(cx - x, cz - z) * 180 / Math.PI, height: 2.4, pitch: -10}; }`},
 {name: 'arch-life-heron', hole: 0, when: 'afternoon', caption: 'Life: heron', cam: `w => { const a = (w.life || []).find(k => k.kind === 'heron') || {x: 0, z: 0};
  const cx = a.x ?? (a.ax + a.bx) / 2, cz = a.z ?? (a.az + a.bz) / 2, x = cx + 7, z = cz + 6;
  return {x, z, yaw: Math.atan2(cx - x, cz - z) * 180 / Math.PI, height: 2.4, pitch: -10}; }`},
 {name: 'arch-life-roadrunner', hole: 0, when: 'afternoon', caption: 'Life: roadrunner', cam: `w => { const a = (w.life || []).find(k => k.kind === 'roadrunner') || {x: 0, z: 0};
  const cx = a.x ?? (a.ax + a.bx) / 2, cz = a.z ?? (a.az + a.bz) / 2, x = cx + 7, z = cz + 6;
  return {x, z, yaw: Math.atan2(cx - x, cz - z) * 180 / Math.PI, height: 2.4, pitch: -10}; }`},
 {name: 'arch-life-mower', hole: 0, when: 'afternoon', caption: 'Life: mower', cam: `w => { const v = window.__view, t = v.elapsed || 0, a = (w.life || []).find(k => k.kind === 'mower');
  if (!a) return {x: 0, z: 0, yaw: 0, height: 3, pitch: -8};
  const len = Math.hypot(a.bx - a.ax, a.bz - a.az) || 1, s = (((t + a.phase) * a.speed - a.lag) % (2 * len) + 2 * len) % (2 * len), u = (s < len ? s : 2 * len - s) / len;
  const dx = (a.bx - a.ax) / len, dz = (a.bz - a.az) / len, px = a.ax + (a.bx - a.ax) * u - dz * a.side, pz = a.az + (a.bz - a.az) * u + dx * a.side;
  const turn = Number(window.__around || 50) * Math.PI / 180, x = px + Math.cos(turn) * 7.5, z = pz + Math.sin(turn) * 7.5;
  return {x, z, yaw: Math.atan2(px - x, pz - z) * 180 / Math.PI, height: 2.6, pitch: -12}; }`},
 {name: 'arch-life-sheep', hole: 0, when: 'afternoon', caption: 'Life: sheep', cam: `w => { const a = (w.life || []).find(k => k.kind === 'sheep') || {x: 0, z: 0};
  const cx = a.x ?? (a.ax + a.bx) / 2, cz = a.z ?? (a.az + a.bz) / 2, x = cx + 7, z = cz + 6;
  return {x, z, yaw: Math.atan2(cx - x, cz - z) * 180 / Math.PI, height: 2.4, pitch: -10}; }`},
 {name: 'arch-life-elk', hole: 0, when: 'afternoon', caption: 'Life: elk', cam: `w => { const a = (w.life || []).find(k => k.kind === 'elk') || {x: 0, z: 0};
  const cx = a.x ?? (a.ax + a.bx) / 2, cz = a.z ?? (a.az + a.bz) / 2, x = cx + 7, z = cz + 6;
  return {x, z, yaw: Math.atan2(cx - x, cz - z) * 180 / Math.PI, height: 2.4, pitch: -10}; }`},
 {name: 'arch-life-gull', hole: 0, when: 'afternoon', caption: 'Life: gull', cam: `w => { const a = (w.life || []).find(k => k.kind === 'gull') || {x: 0, z: 0, r: 30, up: 30};
  const x = a.x + a.r + 12, z = a.z;
  return {x, z, yaw: -90, height: a.up - 6, pitch: 12}; }`},
 {name: 'arch-life-raven', hole: 0, when: 'afternoon', caption: 'Life: raven', cam: `w => { const a = (w.life || []).find(k => k.kind === 'raven') || {x: 0, z: 0, r: 30, up: 30};
  const x = a.x + a.r + 12, z = a.z;
  return {x, z, yaw: -90, height: a.up - 6, pitch: 12}; }`},
 {name: 'arch-landmark-near', hole: 0, when: 'afternoon', caption: 'A landmark close to', cam: `w => { const b = (w.buildings || []).find(k => ['lighthouse', 'pierlight', 'church'].includes(k.kind)) || {x: 0, z: 0};
  const x = b.x + 45, z = b.z + 30;
  return {x, z, yaw: Math.atan2(b.x - x, b.z - z) * 180 / Math.PI, height: 3, pitch: 8}; }`},
 {name: 'arch-landmark', hole: 0, when: 'afternoon', caption: 'A landmark on the line of a hole', cam: `w => { const b = (w.buildings || []).find(k => ['lighthouse', 'pierlight', 'church'].includes(k.kind)) || {x: 0, z: 0, hole: 0}, h = w.holes[b.hole ?? 0] || w.holes[0];
  const g = h.toWorld({x: h.center(h.length - 120), z: Math.max(0, h.length - 120)});
  return {x: g.x, z: g.z, yaw: Math.atan2(b.x - g.x, b.z - g.z) * 180 / Math.PI, height: 2, pitch: 1}; }`},
 // THE POLISH GOAL'S VIEWS (26 October 2026).
 // The far scenery from the course's edge: the band between the course's own
 // ground and the far woods or hills, looking out from 25 m up.
 {name: 'far-band', hole: 0, when: 'afternoon', caption: 'Looking out from the course\'s edge', cam: `w => ({x: w.halfX * .82, z: w.halfZ * .1, yaw: 90, height: 25, pitch: -3})`},
 {name: 'far-band-b', hole: 0, when: 'afternoon', caption: 'Looking out from the course\'s other edge', cam: `w => ({x: -w.halfX * .1, z: -w.halfZ * .82, yaw: 180, height: 25, pitch: -3})`},
 // THE FAR GROWTH BESIDE THE COURSE'S OWN, THROUGH THE DAY (the surroundings
 // rework, round 11; the owner, 13 November 2026: "double check the colors of
 // the external landscape growth on all biomes at different times of the day
 // and ensure they are lit the same way as everything else"). One camera at
 // the course's edge (far-band-b's: the first try looked east, which on a
 // coast is the sea), its own trees in front and the far ones behind, at six
 // hours: light-dawn, -morning, -noon, -golden, -dusk, -night.
 ...['dawn', 'morning', 'noon', 'golden', 'dusk', 'night'].map(when => ({name: `light-${when}`, hole: 0, when, caption: `Looking out from the course's edge, ${when}`, cam: `w => ({x: -w.halfX * .1, z: -w.halfZ * .82, yaw: 180, height: 25, pitch: -3})`})),
 // The back tee from above (the tee boxes' mowing), and a links tee's
 // surround from behind and low (the fade into the tall grass).
 {name: 'tee-top', hole: 0, when: 'noon', caption: 'Hole 1, the back tee from above', cam: `w => { const h = w.holes[0], t = h.tees.blue || Object.values(h.tees)[0], p = h.pin;
  const L = Math.hypot(p.x - t.x, p.z - t.z) || 1, ux = (p.x - t.x) / L, uz = (p.z - t.z) / L, c = h.toWorld({x: t.x - ux * 9, z: t.z - uz * 9}), s = h.toWorld({x: t.x + ux * 3, z: t.z + uz * 3});
  return {x: c.x, z: c.z, yaw: Math.atan2(s.x - c.x, s.z - c.z) * 180 / Math.PI, height: 16, pitch: -52}; }`},
 // The Links shared fairways from the tee, as a player sees them (the
 // far-landscape goal: "judged from the tee in the game too"): the first and
 // second holes that share their fairway, from the back tee at eye height,
 // looking 200 m down the hole. Hole 1's tee where no hole shares.
 ...[0, 1].map(k => ({name: `share-tee${k ? '-b' : ''}`, hole: 0, when: 'afternoon', caption: `The ${k ? 'second' : 'first'} shared fairway from its tee`, cam: `w => { const hs = w.holes.filter(h => h.sharedFairway), h = hs[${k}] ?? hs[0] ?? w.holes[0], t = h.tees.blue || Object.values(h.tees)[0];
  const c = h.toWorld({x: t.x, z: t.z - 3}), s = h.toWorld({x: h.center(Math.min(h.length, t.z + 200)), z: Math.min(h.length, t.z + 200)});
  return {x: c.x, z: c.z, yaw: Math.atan2(s.x - c.x, s.z - c.z) * 180 / Math.PI, height: 1.8, pitch: -2}; }`})),
 // The first shared fairway from above and behind, 70 m up, looking down its
 // middle (round 9 of the shared fairways: a seam in the mowing bands where
 // two holes' fairways meet shows from here). Hole 1's fairway where none shares.
 {name: 'share-top', hole: 0, when: 'noon', caption: 'The first shared fairway from above', cam: `w => { const h = w.holes.find(h => h.sharedFairway) ?? w.holes[0], m = ((h.mowStart ?? 22) + h.length) / 2;
  const c = h.toWorld({x: h.center(m - 70), z: m - 70}), s = h.toWorld({x: h.center(m), z: m});
  return {x: c.x, z: c.z, yaw: Math.atan2(s.x - c.x, s.z - c.z) * 180 / Math.PI, height: 70, pitch: -42}; }`},
 // A river or creek close to (the far-landscape goal's waves, rounds 5-8):
 // the stream segment nearest the first green whose viewpoint -- 4 m beyond
 // its bank, 4 m up, looking a little downstream -- has no crown within 6 m
 // (twice a camera stood inside Mountain's crowns). From high above where
 // there is none.
 {name: 'stream-near', hole: 0, when: 'noon', caption: 'The nearest river or creek, close to', cam: `w => { const g = w.holes[0].worldPin, segs = (w.streams?.segments || []).slice();
  segs.sort((p, q) => Math.hypot((p.a.x + p.b.x) / 2 - g.x, (p.a.z + p.b.z) / 2 - g.z) - Math.hypot((q.a.x + q.b.x) / 2 - g.x, (q.a.z + q.b.z) / 2 - g.z));
  const trees = w.trees || [];
  for (const s of segs) {
   const dx = s.b.x - s.a.x, dz = s.b.z - s.a.z, L = Math.hypot(dx, dz) || 1, mx = (s.a.x + s.b.x) / 2, mz = (s.a.z + s.b.z) / 2, off = (s.a.width || 4) * .5 + 4;
   const cx = mx - dz / L * off - dx / L * 5, cz = mz + dx / L * off - dz / L * 5;
   if (trees.some(t => Math.hypot(t.x - cx, t.z - cz) < (t.r || 4) + 6)) continue;
   return {x: cx, z: cz, yaw: Math.atan2(mx + dx / L * 6 - cx, mz + dz / L * 6 - cz) * 180 / Math.PI, height: 4, pitch: -30};
  }
  return {x: 0, z: 0, height: 200, pitch: -40}; }`},
 // A creek from above in the open (the owner's screenshot of its "arrows"):
 // the first stretch with no tree within 12 m, from 10 m up, looking down it.
 {name: 'stream-above', hole: 0, when: 'noon', caption: 'A creek from above, in the open', cam: `w => { const trees = w.trees || [];
  // window.__seg: skip that many open stretches (to find one in particular).
  let skip = Number(window.__seg || 0);
  for (const s of (w.streams?.segments || [])) {
   const dx = s.b.x - s.a.x, dz = s.b.z - s.a.z, L = Math.hypot(dx, dz) || 1, mx = (s.a.x + s.b.x) / 2, mz = (s.a.z + s.b.z) / 2;
   if (trees.some(t => Math.hypot(t.x - mx, t.z - mz) < (t.r || 4) + 12)) continue;
   if (skip-- > 0) continue;
   const up = Number(window.__up || 10), back = up * .9;
   return {x: mx - dx / L * back - dz / L * 4, z: mz - dz / L * back + dx / L * 4, yaw: Math.atan2(dx, dz) * 180 / Math.PI, height: up, pitch: -40};
  }
  return {x: 0, z: 0, height: 200, pitch: -40}; }`},
 // A pond from a tee (the trees-in-water item: "from the bank and a tee"):
 // the first hole with a pond 60-260 m down it, from its back tee at eye
 // height, looking at the pond. Hole 1's tee view where no hole has one.
 {name: 'tee-pond', hole: 0, when: 'noon', caption: 'A pond from the tee', cam: `w => { for (const h of w.holes) { const t = h.tees.blue || Object.values(h.tees)[0];
   const p = (h.ponds || []).find(p => p.z - t.z > 60 && p.z - t.z < 260);
   if (!p) continue;
   const c = h.toWorld({x: t.x, z: t.z}), q = h.toWorld(p);
   return {x: c.x, z: c.z, yaw: Math.atan2(q.x - c.x, q.z - c.z) * 180 / Math.PI, height: 1.8, pitch: -3}; }
  const h = w.holes[0], t = h.tees.blue || Object.values(h.tees)[0], c = h.toWorld(t), s = h.toWorld({x: h.center(150), z: 150});
  return {x: c.x, z: c.z, yaw: Math.atan2(s.x - c.x, s.z - c.z) * 180 / Math.PI, height: 1.8, pitch: -3}; }`},
 // A driving range's target green close to (the diamond greens: "every biome
 // plus the range greens"). Run with --course '{"range":true}': the first
 // shown target 60 yd or more out, from its own size plus 6 m short of it on
 // the line from the mats, 1.7 m up, looking at its pin.
 {name: 'range-green', hole: 0, when: 'noon', caption: 'A range target green close to', cam: `w => { const h = w.holes[0], gs = (h.greens || []).filter(g => !g.hidden), g = gs.find(g => g.yards >= 60) ?? gs[0];
  if (!g) return {x: 0, z: 0, height: 200, pitch: -40};
  const c = g.green, L = Math.hypot(c.x, c.z) || 1, back = (g.greenSize ?? 17) + 6, cam = h.toWorld({x: c.x - c.x / L * back, z: c.z - c.z / L * back}), pin = h.toWorld(g.pin ?? c);
  return {x: cam.x, z: cam.z, yaw: Math.atan2(pin.x - cam.x, pin.z - cam.z) * 180 / Math.PI, height: 1.7, pitch: -6}; }`},
 // The surf (the far-landscape goal's waves, round 7): from the first green,
 // out in sixteen directions to the first sea (water at the sea's level), up to
 // 2.5 km and just past the map's edge (Lakeshore's lake lies 1.5 km east); the
 // camera 14 m back up the beach, 3 m up, looking out at the swash. From high
 // above where there is no sea.
 {name: 'sea-near', hole: 0, when: 'afternoon', caption: 'The surf, from the beach', cam: `w => { const g = w.holes[0].worldPin, lv = w.waterLevel ?? 0; let best = null;
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, ux = Math.sin(a), uz = Math.cos(a);
   for (let r = 20; r < 2500; r += 4) { const x = g.x + ux * r, z = g.z + uz * r; if (Math.abs(x) > w.halfX + 60 || Math.abs(z) > w.halfZ + 60) break;
    if (w.surface(x, z) === 'water' && w.height(x, z) <= lv + .05) { if (!best || r < best.r) best = {r, x, z, ux, uz}; break; } } }
  if (!best) return {x: 0, z: 0, height: 200, pitch: -40};
  const cx = best.x - best.ux * 14, cz = best.z - best.uz * 14;
  return {x: cx, z: cz, yaw: Math.atan2(best.ux, best.uz) * 180 / Math.PI, height: 3, pitch: -12}; }`},
 {name: 'tee-surround', hole: 0, when: 'afternoon', caption: 'Hole 1, the back tee\'s surround from behind and to the side', cam: `w => { const h = w.holes[0], t = h.tees.blue || Object.values(h.tees)[0], p = h.pin;
  const L = Math.hypot(p.x - t.x, p.z - t.z) || 1, ux = (p.x - t.x) / L, uz = (p.z - t.z) / L, c = h.toWorld({x: t.x - ux * 14 + uz * 9, z: t.z - uz * 14 - ux * 9}), s = h.toWorld({x: t.x, z: t.z});
  return {x: c.x, z: c.z, yaw: Math.atan2(s.x - c.x, s.z - c.z) * 180 / Math.PI, height: 2.4, pitch: -8}; }`},
 // A pond from above (the water's depth colour): the nearest water to the
 // first green, from 45 m up.
 {name: 'pond-top', hole: 0, when: 'noon', caption: 'Hole 1, a pond from above', cam: `w => { const g = w.holes[0].worldPin; let best = null;
  for (let r = 10; r < 600 && !best; r += 6) for (let a = 0; a < 6.28; a += .1) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; if (w.surface(x, z) === 'water') { best = {x, z, a}; break; } }
  if (!best) return {x: g.x, z: g.z - 30, yaw: 0, height: 40, pitch: -50};
  const cx = best.x - Math.cos(best.a) * 30, cz = best.z - Math.sin(best.a) * 30;
  return {x: cx, z: cz, yaw: Math.atan2(best.x - cx, best.z - cz) * 180 / Math.PI, height: 45, pitch: -48}; }`},
 // A shoreline close to (the far-landscape goal's waves): the first water
 // found from the first green, seen from 7 m back on its bank and 2.5 m up,
 // looking along the edge.
 {name: 'shore-near', hole: 0, when: 'afternoon', caption: 'Hole 1, a shoreline close to', cam: `w => { const g = w.holes[0].worldPin; let best = null;
  for (let r = 10; r < 900 && !best; r += 4) for (let a = 0; a < 6.28; a += .08) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; if (w.surface(x, z) === 'water') { best = {x, z, a}; break; } }
  if (!best) return {x: g.x, z: g.z - 30, yaw: 0, height: 3, pitch: -10};
  const cx = best.x - Math.cos(best.a) * 7, cz = best.z - Math.sin(best.a) * 7, side = best.a + .9;
  return {x: cx, z: cz, yaw: Math.atan2(Math.cos(side), Math.sin(side)) * 180 / Math.PI, height: 2.5, pitch: -14}; }`},
 // The nearest boulder to the first green, close to (Desert's stacks).
 {name: 'rock-near', hole: 0, when: 'afternoon', caption: 'The boulder nearest the first green, close to', cam: `w => { const g = w.holes[0].worldPin; let best = null, bd = 1e9;
  for (const r of w.rocks || []) { const d = Math.hypot(r.x - g.x, r.z - g.z); if (d < bd && (r.scale || 1) > 1.2) { bd = d; best = r; } }
  if (!best) return {x: g.x, z: g.z - 30, yaw: 0, height: 4, pitch: -10};
  const s = Math.max(2, best.reach || best.scale || 2), cx = best.x - s * 3.2, cz = best.z - s * 2.2;
  return {x: cx, z: cz, yaw: Math.atan2(best.x - cx, best.z - cz) * 180 / Math.PI, height: Math.max(1.6, s * .9), pitch: -6}; }`},
 // The nearest big crag from 160 m off and 30 m up (the polish goal's
 // Mountain rounds): h1-cliff's 40 m can end up inside a crag's spur.
 {name: 'crag-face', hole: 0, when: 'afternoon', caption: 'Hole 1, the nearest crag from 160 m', cam: `w => { const g = w.holes[0].worldPin; let best = null, top = -1e9;
  for (let r = 60; r < 400; r += 10) for (let a = 0; a < 6.28; a += .12) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r, y = w.height(x, z); if (y > top) { top = y; best = {x, z, a}; } }
  const cx = best.x - Math.cos(best.a) * 160, cz = best.z - Math.sin(best.a) * 160;
  return {x: cx, z: cz, yaw: Math.atan2(best.x - cx, best.z - cz) * 180 / Math.PI, height: 30, pitch: 4}; }`},
 // THE FAR-LANDSCAPE GOAL'S VIEWS (26 October 2026). far-band and far-band-b
 // stand inside the course and mostly look into its own trees; these stand
 // just past the property line (40 m), above the canopy, looking out -- one
 // on the inland side, one on the west -- and one high over the course's
 // edge, where the land recedes to the horizon.
 // The surroundings rework: standing 6 m inside the property line at eye
 // height, looking straight out -- the nearest trees past the line as a
 // golfer whose ball is by the boundary sees them.
 {name: 'edge-eye', hole: 0, when: 'afternoon', caption: 'At the property line, eye height, looking out (west)', cam: `w => ({x: -(w.halfX - 6), z: w.halfZ * .15, yaw: 270, height: 1.8, pitch: 2})`},
 {name: 'edge-eye-b', hole: 0, when: 'afternoon', caption: 'At the property line, eye height, looking out (north)', cam: `w => ({x: w.halfX * .2, z: -(w.halfZ - 6), yaw: 180, height: 1.8, pitch: 2})`},
 {name: 'far-out', hole: 0, when: 'afternoon', caption: 'Past the property line, 45 m up, looking out (south)', cam: `w => ({x: -w.halfX * .2, z: -(w.halfZ + 40), yaw: 180, height: 45, pitch: -4})`},
 {name: 'far-side', hole: 0, when: 'afternoon', caption: 'Past the property line, 45 m up, looking out (west)', cam: `w => ({x: -(w.halfX + 40), z: w.halfZ * .2, yaw: 270, height: 45, pitch: -4})`},
 {name: 'far-high', hole: 0, when: 'afternoon', caption: 'High over the course\'s edge, the land receding', cam: `w => ({x: -w.halfX * .3, z: -w.halfZ * .6, yaw: 200, height: 160, pitch: -9})`},
 // THE COURSE'S WOODS PAST ITS LINE (edge-woods.js, 15 November 2026): the
 // owner saw the course's woods stop dead at the line from high outside it.
 // One view from there, looking back across the line, and one from just
 // inside it, looking out.
 {name: 'line-back', hole: 0, when: 'afternoon', caption: 'High past the property line, looking back across it', cam: `w => ({x: w.halfX + 260, z: w.halfZ * .1, yaw: 270, height: 140, pitch: -18})`},
 {name: 'line-across', hole: 0, when: 'afternoon', caption: '75 m up just inside the property line, looking out across it', cam: `w => ({x: w.halfX - 90, z: -w.halfZ * .2, yaw: 90, height: 75, pitch: -14})`},
 {name: 'overview', hole: 0, when: 'noon', caption: 'The whole course, noon', cam: `w => ({x: -w.halfX * .2, z: -w.halfZ * 1.05, yaw: 15, height: 240, pitch: -26})`},
 {name: 'overview-golden', hole: 0, when: 'golden', caption: 'The whole course, golden hour', cam: `w => ({x: -w.halfX * .2, z: -w.halfZ * 1.05, yaw: 15, height: 240, pitch: -26})`},
 // PIECE 6, PART 1 (land first): the land's before and after. Opt-in, so a
 // full run is no longer. `tee-N` stands on hole N's back tee at eye height,
 // looking at the pin -- from the tee itself, not the hole's origin as
 // `h1-tee` does, since tees are sited off the centre line. Holes past the
 // course's own count are skipped (the seeded course is nine holes; pass
 // `--course '{"holes":18}'` for the back nine). `land-air` is the whole
 // property from 400 m above the ground, from the -z side looking along +z
 // and down at 60 degrees, aimed at about the middle of the property (not
 // yet seen: it may not hold a large property whole).
 ...Array.from({length: 18}, (_, i) => ({name: `tee-${i + 1}`, optIn: true, hole: i, when: 'noon', caption: `Hole ${i + 1} from its back tee, eye height`,
  cam: `w => { const h = w.holes[${i}], t = Object.values(h.tees)[0], p = h.toWorld(t), g = h.worldPin;
   return {x: p.x, z: p.z, yaw: Math.atan2(g.x - p.x, g.z - p.z) * 180 / Math.PI, height: 1.8, pitch: -2.5}; }`})),
 {name: 'land-air', optIn: true, hole: 0, when: 'noon', caption: 'The middle of the property from 400 m, looking down at 60 degrees', cam: `w => ({x: 0, z: -400 / Math.tan(Math.PI / 3), yaw: 0, height: 400, pitch: -60})`},
 // `land-air` holds only the middle of a nine-hole property (seen 6 December
 // 2026). `land-top` is the whole of it from straight above, as high as the
 // property is wide (PLACED: 2.2 times its larger half-size).
 {name: 'land-top', optIn: true, hole: 0, when: 'noon', caption: 'The whole property from straight above', cam: `w => ({x: 0, z: 0, yaw: 0, height: 2.2 * Math.max(w.halfX, w.halfZ), pitch: -89})`},
];
const views = homes ? HOUSE_VIEWS : only ? VIEWS.filter(v => only.includes(v.name)) : VIEWS.filter(v => !v.optIn);

const OUT = path.join('bench', 'shots', 'overhaul', label);
// `--util 50`: a higher load limit for the gate, when the owner says the card's
// load is theirs and harmless (26 October 2026: a remote-desktop session read
// 27-38% with nothing else running). Never past 60; the temperature limit stays.
// A picture is a job that only needs to run, not a measurement: by the
// owner's permanent rule it may start beside a game when it is the one job
// (`whileGaming: 'alone'`; the gate refused it until 29 November 2026, an
// hour's wait and then nothing, so no view could be taken while the owner
// played).
const card = gpuGate({goal: goalName, cap: Infinity, restMin, utilMax, tempMax: 80, lookSeconds, whileGaming: 'alone'});
const started = new Date().toISOString(), results = {};
const b = await launch();
try {
 for (const biome of biomes) {
  const dir = path.join(OUT, biome), errors = [];
  fs.mkdirSync(dir, {recursive: true});
  const p = await openGame(b, {width: 1600, height: 900, density: 1, game: build && path.resolve(build), quality: tier});
  p.on('pageerror', e => errors.push(`page error: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error') errors.push(`console.error: ${m.text().slice(0, 300)}`); });
  const t0 = Date.now();
  if (builtFile) await p.evaluate(async ([b64, c]) => { const t = atob(b64), bytes = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) bytes[i] = t.charCodeAt(i);
   // The file goes into the game's store, which answers with its hash; the course is then asked for by it.
   return window.lab.course({...c, built: await window.lab.built(bytes)}); }, [fs.readFileSync(builtFile).toString('base64'), {biome, holes: 18, seed}]);
  else await p.evaluate(c => window.lab.course(c), {biome, holes: 9, seed, ...(homes ? {homes: true} : {}), ...courseExtra});
  if (cues) await p.evaluate(c => window.__view.setGroundCues(c), cues);
  if (evalAfter) console.log(biome, 'eval:', JSON.stringify(await p.evaluate(code => (0, eval)(code)(window.__view), evalAfter)));
  const built = Date.now() - t0;
  await p.addStyleTag({content: HIDE_HUD});
  let hole = 0;
  const holeCount = await p.evaluate(() => window.__view.world?.holes?.length ?? Infinity);
  for (const v of views) {
   // A `tee-N` view of a hole this course does not have.
   if (v.hole >= holeCount) { console.log(`${biome}: ${v.name} skipped, the course has ${holeCount} holes`); continue; }
   if (v.hole !== hole) { await p.evaluate(h => window.lab.hole(h), v.hole); hole = v.hole; await p.waitForTimeout(4000); await p.addStyleTag({content: HIDE_HUD}); }
   // The hour first, then two frames (the renderer turns view.sunDir to the
   // new hour in its frame, updateDaylight), then the camera: a `look: 'sun'`
   // pose read the sun of the view before when the two went in together.
   await p.evaluate(([at, flood]) => { const view = window.__view; view.daylight.hour = at; view.daylight.rate = 0; view.setFloodlights?.(flood); }, [hourFor(biome, v.when), !!v.flood]);
   await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
   await p.evaluate(cam => { window.lab.camera(typeof cam === 'string' ? (0, eval)(cam)(window.__view.world) : cam); }, v.cam);
   await hideBallAndAim(p);
   // Near-field grass is built one tile a frame; give it time to fill.
   await p.waitForTimeout(1600);
   await save(p, [{file: path.join(dir, `${v.name}.jpg`), width: 1600, quality: .88}]);
  }
  await p.context().close();
  results[biome] = {built, errors};
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({label, biome, seed, build: build || 'working tree', built, errors, at: new Date().toISOString(),
   views: views.map(v => ({name: v.name, caption: v.caption, when: v.when, hour: +hourFor(biome, v.when).toFixed(3)}))}, null, 1));
  console.log(`${biome}: ${views.length} views, course built in ${(built / 1000).toFixed(1)} s, ${errors.length} error(s)`);
 }
} finally {
 await b.close();
 const after = readCard();
 logRun({goal: goalName, what: `overhaul captures ${label}: ${biomes.join(', ')}`, started, before: card, after, result: Object.fromEntries(Object.entries(results).map(([k, r]) => [k, r.errors.length ? `${r.errors.length} errors` : 'ok']))});
}
