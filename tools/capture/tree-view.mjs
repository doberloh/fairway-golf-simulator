// TREES NEAR THE PLAY CAMERA (Fairway 1.0, 30 November 2026; the owner: "Trees
// off camera are also disappearing with their shadows (like if a tree is
// behind me). I'm thinking trees should become semi transparent when we are
// close, dont obstruct the camera view at all, and dont remove their shadows,
// and we need to make it clear if the tree is in between the ball and the aim
// point"). Three spots on hole 1, each found from the course's own trees, the
// ball put there through the capture build's `__play` hook and the play camera
// photographed as a round shows it:
//
//   node tools/capture/tree-view.mjs <label> <biome> [--tier high] [--build <index.html>] [--seed overhaul]
//
// In bench/shots/overhaul/<label>/<biome>/:
//   a-between.jpg  a tree 12 m behind the ball, between it and the play camera
//                  (the camera stands about 23 m back): is it see-through, and
//                  is its shadow on the ground?
//   b-behind.jpg   a tree about 7 m behind the play camera, its shadow running
//                  toward the pin so it falls into the picture:
//                  the old ring round the camera cleared it, shadow and all
//   c-aim.jpg      a tree 45 m out on the aim line, between the ball and the
//                  aim point; the first tree the club's flight meets
//                  (src/flight-trees.js, worked out here, in Node) is marked
//                  with a magenta ring where the flight meets it -- a MOCK of
//                  a marker phase T2 may draw, not the game's
//   meta.json      the spots, the camera, what the cull drew see-through and
//                  hid, and the flight's verdict
// Needs a capture build (tools/capture/build-hooked.mjs). Goes through the GPU
// gate as a picture job and is logged.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch, openGame, save, HIDE_HUD, hourFor} from './capture.mjs';
import {gpuGate, logRun, readCard} from '../gpu-gate.mjs';
import {treeInFlight, flightOnHole} from '../../src/flight-trees.js';
import {previewFlight, shapedLaunch} from '../../src/swing-meter.js';
import {bagClubs, stockBag} from '../../src/clubs.js';

const argv = process.argv.slice(2);
const opt = (name, d) => { const i = argv.indexOf(name); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const tier = opt('--tier', 'high'), build = opt('--build', undefined), seed = opt('--seed', 'overhaul');
// `--hud`: the interface kept, and only spot c, as c-hud.jpg -- the word beside
// the lie (main.js findTreeWay) and the build's own marker, no mock. `--phone`:
// as an upright phone (390 x 844, touch, the phone layout), c-hud-phone.jpg.
const flag = name => { const i = argv.indexOf(name); if (i < 0) return false; argv.splice(i, 1); return true; };
// `--sideways` with `--phone`: a phone held sideways (844 x 390), c-hud-sideways.jpg.
const hud = flag('--hud'), phone = flag('--phone'), sideways = flag('--sideways');
const phoneName = sideways ? 'sideways' : 'phone';
const [label, biome] = argv;
if (!label || !biome) throw Error('usage: node tools/capture/tree-view.mjs <label> <biome> [--tier high] [--build <index.html>] [--seed overhaul]');
const dir = path.join('bench', 'shots', 'overhaul', label, biome);
fs.mkdirSync(dir, {recursive: true});
const card = gpuGate({goal: 'fairway-1-0', cap: Infinity, restMin: 0, utilMax: 30, tempMax: 80, lookSeconds: 5, whileGaming: 'alone'});
const started = new Date().toISOString(), errors = [], out = {label, biome, tier, seed, build: build ?? 'bench/shots/dist-exp/index.html'};
const YARD = .9144;
// As capture.mjs openGame, but an upright phone: touch, mobile, twice the density.
async function openPhone(browser, game, quality) {
 const page = await (await browser.newContext({viewport: sideways ? {width: 844, height: 390} : {width: 390, height: 844}, hasTouch: true, isMobile: true, deviceScaleFactor: 2})).newPage();
 await page.addInitScript(q => localStorage.setItem('fairway-graphics-v1', JSON.stringify({quality: q, autoResolution: false, frameCap: 0, textSize: 100})), quality);
 await page.addInitScript(() => localStorage.setItem('fairway-coach-v1', '1'));
 // No hole introduction (piece 5, part 3), as openGame.
 await page.addInitScript(() => { try { const c = JSON.parse(localStorage.getItem('fairway-camera-v1') || '{}') || {}; if (c.holeIntro !== false) localStorage.setItem('fairway-camera-v1', JSON.stringify({...c, holeIntro: false})); } catch {} });
 await page.addInitScript(() => { if (!localStorage.getItem('fairway-profiles-v1')) localStorage.setItem('fairway-profiles-v1', JSON.stringify({version: 3, main: 'pfair', profiles: [{id: 'pfair', name: 'Alex', created: Date.now(), xp: 9400, counters: {}, bests: {}, rounds: []}]})); });
 await page.goto(pathToFileURL(path.resolve(game)).href);
 await page.waitForFunction(() => window.lab && window.__view && !document.getElementById('mainMenu').hidden && !document.getElementById('splash'), null, {timeout: 120000});
 return page;
}
const b = await launch();
try {
 const p = phone ? await openPhone(b, build ?? 'bench/shots/dist-exp/index.html', tier) : await openGame(b, {width: 1600, height: 900, density: 1, quality: tier, ...(build ? {game: build} : {})});
 p.on('pageerror', e => errors.push(`page error: ${e.message}`));
 p.on('console', m => { if (m.type() === 'error') errors.push(`console.error: ${m.text().slice(0, 300)}`); });
 await p.evaluate(c => window.lab.course(c), {biome, holes: 9, seed, wind: 0});
 if (!hud) await p.addStyleTag({content: HIDE_HUD});
 await p.evaluate(at => { const v = window.__view; v.daylight.hour = at; v.daylight.rate = 0; }, hourFor(biome, 'afternoon'));
 await p.waitForTimeout(1500);
 // What the camera clears and how: the cull's see-through count (none on a
 // build without it), and every instance flagged cleared.
 const state = () => p.evaluate(() => {
  const v = window.__view, c = v.camera.position, ball = v.ball.position, s = v.cull?.stats?.() ?? {};
  let cleared = 0; const levels = {}; for (const t of v.treeInstances || []) for (const h of t.hidden) if (h) { cleared++; levels[h] = (levels[h] ?? 0) + 1; }
  // What the see-through trees draw: a draw per mesh holding any, and its
  // triangles (in the picture; again in each shadow map that takes them).
  let seeDraws = 0, seeTriangles = 0;
  v.scene.traverse(o => { if (o.name === 'see-through trees' && o.visible && o.count > 0) { seeDraws++; seeTriangles += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * o.count; } });
  return {mode: v.config.mode, camera: {x: +c.x.toFixed(1), y: +c.y.toFixed(1), z: +c.z.toFixed(1)}, fromBall: +Math.hypot(c.x - ball.x, c.z - ball.z).toFixed(1),
   height: +(c.y - ball.y).toFixed(1), clearedInstances: cleared, levels, seeThrough: s.seeThrough ?? null, seeMeshes: s.seeMeshes ?? null, nearUnseen: s.nearUnseen ?? null, seeDraws, seeTriangles: Math.round(seeTriangles)};
 });
 // Finds a ball spot from a tree: `along` metres from it along `dir` (a
 // world direction, or toward the pin), on fairway or rough with no trunk
 // within 3 m, 60 m or more from the pin; the aim `toward` the pin, along
 // `dir`, or at the tree.
 const place = (rule) => p.evaluate(rule => {
  const v = window.__view, w = v.world, h = v.course, pin = h.worldPin, out = [];
  const playable = s => s === 'fairway' || s === 'rough' || s === 'semi';
  const sun = v.sunDir, sf = Math.hypot(sun.x, sun.z), shadow = {x: -sun.x / sf, z: -sun.z / sf};
  const trees = w.trees.filter(t => !t.stand && t.h >= 8 && t.h <= 26 && (t.r ?? 0) >= rule.minR && Math.hypot(t.x - pin.x, t.z - pin.z) < 700)
   .sort((a, c) => Math.hypot(a.x - pin.x, a.z - pin.z) - Math.hypot(c.x - pin.x, c.z - pin.z));
  for (const t of trees) {
   const tp = Math.hypot(pin.x - t.x, pin.z - t.z), d = rule.dir === 'sun' ? shadow : {x: (pin.x - t.x) / tp, z: (pin.z - t.z) / tp};
   // The play camera faces the pin, so a shadow that must fall into the
   // picture asks for a tree whose shadow runs toward the pin.
   if (rule.sunward && d.x * shadow.x + d.z * shadow.z < rule.sunward) continue;
   const B = {x: t.x + d.x * rule.along, z: t.z + d.z * rule.along};
   if (!playable(w.surface(B.x, B.z)) || Math.hypot(pin.x - B.x, pin.z - B.z) < 60) continue;
   if (w.trees.some(q => Math.hypot(q.x - B.x, q.z - B.z) < 3)) continue;
   // Nothing else tall between the ball and where the camera will stand
   // (for b and c: the tree in question is the only one in the way).
   if (rule.lone && w.trees.some(q => q !== t && q.h > 4 && (() => { const ux = -d.x, uz = -d.z, ax = q.x - B.x, az = q.z - B.z, al = ax * ux + az * uz; return al > -2 && al < 32 && Math.abs(ax * uz - az * ux) < (q.r ?? 2) + 2; })())) continue;
   const L = h.toLocal(B), aimAt = rule.aim === 'tree' ? h.toLocal({x: t.x, z: t.z}) : rule.aim === 'dir' ? h.toLocal({x: B.x + d.x * 50, z: B.z + d.z * 50}) : h.toLocal(pin);
   const aim = Math.atan2(aimAt.x - L.x, aimAt.z - L.z) * 180 / Math.PI;
   window.__play(L, aim);
   v.aimLine.visible = true;
   out.push({ball: B, local: L, aim: +aim.toFixed(2), tree: {x: t.x, z: t.z, y: t.y, h: t.h, r: t.r, kind: t.kind}});
   break;
  }
  return out[0] ?? null;
 }, rule);

 if (!hud) {
  // (a) A tree between the play camera and the ball.
  out.a = await place({along: 12, dir: 'pin', aim: 'pin', minR: 2.5});
  await p.waitForTimeout(4500);
  out.a && (out.a.view = await state());
  await save(p, [{file: path.join(dir, 'a-between.jpg'), width: 1600, quality: .9}]);
  // (b) A tree just behind the play camera, its shadow falling into the
  // picture: the shot aimed down the shadows, the ball 30 m on from the tree.
  out.b = await place({along: 30, dir: 'pin', aim: 'pin', minR: 3.5, lone: true, sunward: .6});
  await p.waitForTimeout(4500);
  out.b && (out.b.view = await state());
  if (out.b) out.b.behindCamera = +Math.hypot(out.b.view.camera.x - out.b.tree.x, out.b.view.camera.z - out.b.tree.z).toFixed(1);
  await save(p, [{file: path.join(dir, 'b-behind.jpg'), width: 1600, quality: .9}]);
  // (d) The play camera INSIDE a crown: the ball 23 m on from a broad tree,
  // the camera standing about where the tree does (its crown's level, 14).
  out.d = await place({along: 23, dir: 'pin', aim: 'pin', minR: 3.5});
  await p.waitForTimeout(4500);
  out.d && (out.d.view = await state());
  if (out.d) out.d.fromTree = +Math.hypot(out.d.view.camera.x - out.d.tree.x, out.d.view.camera.z - out.d.tree.z).toFixed(1);
  await save(p, [{file: path.join(dir, 'd-inside.jpg'), width: 1600, quality: .9}]);
 }
 // (c) A tree 45 m out on the aim line.
 out.c = await place({along: -45, dir: 'pin', aim: 'tree', minR: 2.5, lone: true});
 await p.waitForTimeout(3500);
 if (out.c) {
  out.c.view = await state();
  // The club and the circle as the game set them; the trees round the ball
  // in the hole's frame; the flight's verdict worked out here.
  const shot = await p.evaluate(local => {
   const v = window.__view, h = v.course, w = v.world, B = h.toWorld(local);
   const trees = w.trees.filter(t => Math.hypot(t.x - B.x, t.z - B.z) < 320).map(t => ({...t, ...h.toLocal({x: t.x, z: t.z})}));
   return {club: document.getElementById('club').value, yards: Number(document.getElementById('world').dataset.aimYards), ground: h.height(local.x, local.z), trees};
  }, out.c.local);
  const club = bagClubs(stockBag())[shot.club];
  if (club && club.code !== 'PT') {
   const points = flightOnHole(previewFlight(club, shapedLaunch(club, {}), club.speed), {origin: out.c.local, aim: out.c.aim, range: shot.yards * YARD, ground: shot.ground});
   const hit = treeInFlight(points, shot.trees);
   out.c.flight = {club: shot.club, yards: shot.yards, apex: +(Math.max(...points.map(q => q.y)) - shot.ground).toFixed(1),
    hit: hit ? {kind: hit.kind, along: +hit.along.toFixed(1), at: hit.at, tree: {x: hit.tree.x, z: hit.tree.z, h: hit.tree.h, r: hit.tree.r, kind: hit.tree.kind}, trunk: hit.trunk ? +hit.trunk.along.toFixed(1) : null} : null};
   // THE MOCK MARKER: a copy of the aim ring, magenta, where the flight meets it.
   if (hit && !hud) await p.evaluate(at => { const v = window.__view, w = v.course.toWorld(at), m = v.aimRing.clone(); m.material = m.material.clone(); m.material.color.set('#ff2bd6'); m.position.set(w.x, at.y, w.z); m.scale.setScalar(.45); v.scene.add(m); window.__mockMark = m; }, hit.at);
  } else out.c.flight = {club: shot.club, note: 'no full club'};
  await p.waitForTimeout(800);
 }
 // The game's own verdict, as the player is told it: the word on the lie's
 // line (main.js drawLie) and whether the build's marker is up.
 if (out.c) out.c.game = await p.evaluate(() => { const r = document.getElementById('lieReadout'), m = window.__view.treeWay?.object;
  return {lie: r?.textContent ?? null, treeWay: r?.dataset.treeWay ?? null, shown: r ? getComputedStyle(r).display !== 'none' : false, marker: m ? {visible: m.visible, at: m.position.toArray().map(v => +v.toFixed(1))} : null}; });
 await save(p, [{file: path.join(dir, hud ? (phone ? `c-hud-${phoneName}.jpg` : 'c-hud.jpg') : 'c-aim.jpg'), width: phone ? (sideways ? 1688 : 780) : 1600, quality: .9}]);
 await p.context().close();
 out.errors = errors; out.at = new Date().toISOString();
 fs.writeFileSync(path.join(dir, hud ? (phone ? `meta-hud-${phoneName}.json` : 'meta-hud.json') : 'meta.json'), JSON.stringify(out, null, 1));
 if (hud) console.log(`HUD: ${JSON.stringify(out.c?.game)}`);
 const line = k => out[k] ? `${k}: cleared ${out[k].view?.clearedInstances}, see-through ${out[k].view?.seeThrough}` : `${k}: no spot`;
 console.log(`${biome} (${tier}) ${label}: ${['a', 'b', 'c'].map(line).join('; ')}; b's tree ${out.b?.behindCamera ?? '-'} m from the camera; c ${JSON.stringify(out.c?.flight?.hit?.kind ?? null)}; ${errors.length} error(s)`);
} finally {
 await b.close();
 logRun({goal: 'fairway-1-0', what: `tree-view ${label}: ${biome} (${tier})`, started, before: card, after: readCard(), result: errors.length ? `${errors.length} errors` : 'ok'});
}
