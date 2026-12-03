// THE BALL IN THE ROUGH (Fairway 1.0, piece 1: the carpet's clearance and its
// wind). overhaul.mjs hides the ball and the aim line; this puts the ball in
// the rough and shows both, through the capture build's `__play` hook.
//
//   node tools/capture/rough-ball.mjs <label> <biome> [--tier ultra] [--wind 15] [--gap 0.5]
//
// The spot is the rough-eye view's (overhaul.mjs): the nearest place to hole
// 1's pin with rough 8 m all round, 10 m or more inside the property line.
// With `--ground native` it is native-spot.mjs's instead: the native ground a
// player meets -- nearest a hole's centre line, a fairway in sight, in the open
// if any -- and the shot aimed at that fairway; none on the course, no stills.
// Three pictures in
// bench/shots/overhaul/<label>/<biome>/:
//   ball-play.jpg   the play camera as a round shows it, the aim line toward the pin
//   ball-clear.jpg  the same with the clouds' shadows off (is a dark patch a cloud?)
//   ball-colony.jpg the ball moved to the middle of the nearest long-grass colony
//                   (vegetation.js `longGrassSpots`), the play camera again
//   ball-side.jpg   from 3 m to the side at knee height, looking at the ball
//   wind-1.jpg, wind-2.jpg  the side view again, `--gap` seconds of game time
//                   apart (the view's own clock, read back and written into
//                   meta.json): do the blades move, the tips and not the roots?
// Needs the capture build first: node tools/capture/build-hooked.mjs. Goes
// through the GPU gate as a picture job (`whileGaming: 'alone'`) and is logged.
import fs from 'node:fs';
import path from 'node:path';
import {launch, openGame, save, HIDE_HUD, hourFor} from './capture.mjs';
import {gpuGate, logRun, readCard} from '../gpu-gate.mjs';
import {nativeSpot} from './native-spot.mjs';

const argv = process.argv.slice(2);
const opt = (name, d) => { const i = argv.indexOf(name); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
// `--ground native`: the ball on native ground, 8 m of it all round, where a
// player meets it (native-spot.mjs; meta.json's `spot.open` says whether a
// tree's crown is over it, `spot.found: false` and no stills when there is
// none on the course); `--ground
// edge`: the ball on rough with native ground 6 to 20 m ahead toward the pin,
// so the play camera looks across the edge between them (the review's
// finding D, 30 November 2026). Default `rough`.
// `--build <index.html>`: another capture build (stage C's before pictures
// from the kept 0.9.24 build, bench/shots/dist-1-0-before/index.html).
// `--seed`, `--hole`: another course, or the spot found from another hole's
// pin (the Pacific Northwest's spot from hole 1 on seed overhaul stands behind
// trees, p6). Defaults: seed overhaul, the first hole.
const tier = opt('--tier', 'ultra'), wind = Number(opt('--wind', 15)), gap = Number(opt('--gap', .5)), ground = opt('--ground', 'rough'), build = opt('--build', undefined);
// `--colony-at x,z`: the ball-colony still at that spot (a build with no
// `longGrassSpots`, such as 0.9.24's, beside another build's colony; p8).
const seed = opt('--seed', 'overhaul'), hole = Number(opt('--hole', 0)), colonyAt = opt('--colony-at', null)?.split(',').map(Number) ?? null;
// `--size WxH`: the picture's size (the owner, 30 November 2026: "can we at
// least take 1440p screenshots?"; 2560x1440 for pictures he will look at).
// Default 1600x900, the lightest that answers a look question beside a game.
const [W, H] = String(opt('--size', '1600x900')).split('x').map(Number);
if (!(W > 0 && H > 0)) throw Error('--size wants WxH, for example 2560x1440');
const [label, biome] = argv;
if (!label || !biome) throw Error('usage: node tools/capture/rough-ball.mjs <label> <biome> [--tier ultra] [--wind 15] [--gap 0.5] [--ground rough|native|edge]');
const dir = path.join('bench', 'shots', 'overhaul', label, biome);
fs.mkdirSync(dir, {recursive: true});
const card = gpuGate({goal: 'fairway-1-0', cap: Infinity, restMin: 0, utilMax: 30, tempMax: 80, lookSeconds: 5, whileGaming: 'alone'});
const started = new Date().toISOString(), errors = [], clock = {};
const b = await launch();
try {
 const p = await openGame(b, {width: W, height: H, density: 1, quality: tier, ...(build ? {game: build} : {})});
 p.on('pageerror', e => errors.push(`page error: ${e.message}`));
 p.on('console', m => { if (m.type() === 'error') errors.push(`console.error: ${m.text().slice(0, 300)}`); });
 await p.evaluate(c => window.lab.course(c), {biome, holes: 9, seed, wind});
 await p.addStyleTag({content: HIDE_HUD});
 // The spot, and the ball put on it in the hole's own frame; the shot set up
 // toward the pin as a round would (rough, edge), or toward the fairway the
 // native spot sees (native). Never past the property line: surface() answers
 // out to the ground grid's edge, 150 m further, where the carpet grows nothing
 // (the Pacific Northwest's native stills of 30 November 2026 stood 5 m past it).
 const spot = await p.evaluate(([at, ground, hole, ruleSource]) => {
  const v = window.__view, w = v.world, g = w.holes[Math.min(hole, w.holes.length - 1)].worldPin; v.daylight.hour = at; v.daylight.rate = 0;
  const INSET = 10, inside = (x, z) => Math.abs(x) <= w.halfX - INSET && Math.abs(z) <= w.halfZ - INSET;
  if (ground === 'native') {
   const s = new Function('return ' + ruleSource)()(w);
   if (!s.found) return {ground, found: false, reason: s.reason, pin: g};
   // The play camera stands where setUpTurn put it, facing the pin (__play
   // sets `aim` after it and updateAim moves only the line), so it is set
   // again along the aim: the fairway the spot sees.
   const L = v.course.toLocal({x: s.x, z: s.z}), A = v.course.toLocal(s.aim), aim = Math.atan2(A.x - L.x, A.z - L.z) * 180 / Math.PI;
   window.__play(L, aim); v.setCamera(L, aim, true);
   v.aimLine.visible = true;
   return {...s, aimDeg: +aim.toFixed(1), toward: s.aim, pin: g, ground};
  }
  let best = null;
  const round = ground === 'edge' ? 3 : 8;
  for (let r = 60; r < (ground === 'rough' ? 260 : 600) && !best; r += 10) for (let a = 0; a < 6.28; a += .2) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; let ok = inside(x, z) && w.surface(x, z) === 'rough';
   for (let k = 0; k < 8 && ok; k++) ok = w.surface(x + Math.cos(k * .785) * round, z + Math.sin(k * .785) * round) === 'rough';
   if (ok && ground === 'edge') { const d = Math.hypot(g.x - x, g.z - z), ux = (g.x - x) / d, uz = (g.z - z) / d; ok = false; for (let s = 6; s <= 20 && !ok; s += 2) ok = w.surface(x + ux * s, z + uz * s) === 'native'; }
   if (ok) { best = {x, z}; break; } }
  const found = best !== null;
  if (!best) best = {x: g.x, z: g.z - 60};
  window.__play(v.course.toLocal(best));
  v.aimLine.visible = true;
  return {...best, toward: g, pin: g, ground, found};
 }, [hourFor(biome, 'afternoon'), ground, hole, nativeSpot.toString()]);
 // No native ground a player meets: no stills, the reason in meta.json, and a
 // clean exit so a loop over landscapes carries on.
 if (!spot.found && ground === 'native') {
  await p.context().close();
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({label, biome, tier, seed, hole, wind, spot, errors, at: new Date().toISOString()}, null, 1));
  console.log(`${biome} (${tier}): no native spot on the playable part -- ${spot.reason}; no stills`);
 } else {
 await p.waitForTimeout(4000);
 await save(p, [{file: path.join(dir, 'ball-play.jpg'), width: W, quality: .9}]);
 // The same with the clouds' shadows off: is a darker patch round the ball a
 // cloud's shadow or the grass?
 const depth = await p.evaluate(() => { const u = window.__view.cloudUniforms; const d = u?.cloudDepth.value ?? null; if (u) u.cloudDepth.value = 0; return d; });
 await p.waitForTimeout(600);
 await save(p, [{file: path.join(dir, 'ball-clear.jpg'), width: W, quality: .9}]);
 await p.evaluate(d => { const u = window.__view.cloudUniforms; if (u && d !== null) u.cloudDepth.value = d; }, depth);
 // Where the play camera stood: the carpet fades out 20-32 m from it (16 m on Phone).
 const play = await p.evaluate(() => { const v = window.__view, c = v.camera.position, b = v.ball.position;
  return {mode: v.config.mode, height: +(c.y - b.y).toFixed(2), fromBall: +Math.hypot(c.x - b.x, c.z - b.z).toFixed(2)}; });
 // The ball in a long-grass colony (vegetation.js `longGrassSpots`): the
 // colony of four clumps or more nearest the first spot, the ball at its
 // middle, the play camera as a round shows it -- taken while the play camera
 // is still the game's (the side view below takes it over); then the ball
 // goes back to the first spot.
 const colony = await p.evaluate(([s, fixed]) => {
  const v = window.__view; let best = fixed ? {x: fixed[0], z: fixed[1]} : null, d = fixed ? Math.hypot(fixed[0] - s.x, fixed[1] - s.z) : Infinity;
  if (!fixed) for (const c of v.longGrassSpots || []) { const e = Math.hypot(c.x - s.x, c.z - s.z); if (e < d) { d = e; best = c; } }
  if (!best) return null;
  window.__play(v.course.toLocal(best));
  v.aimLine.visible = true;
  return {x: best.x, z: best.z, fromSpot: +d.toFixed(1)};
 }, [spot, colonyAt]);
 if (colony) {
  await p.waitForTimeout(5000);
  await save(p, [{file: path.join(dir, 'ball-colony.jpg'), width: W, quality: .9}]);
  colony.play = await p.evaluate(() => { const v = window.__view, c = v.camera.position, b = v.ball.position;
   return {mode: v.config.mode, height: +(c.y - b.y).toFixed(2), fromBall: +Math.hypot(c.x - b.x, c.z - b.z).toFixed(2)}; });
  await p.evaluate(s => { const v = window.__view, L = v.course.toLocal(s); if (s.aimDeg != null) { window.__play(L, s.aimDeg); v.setCamera(L, s.aimDeg, true); } else window.__play(L); v.aimLine.visible = true; }, {x: spot.x, z: spot.z, aimDeg: spot.aimDeg});
  await p.waitForTimeout(3000);
 }
 // 3 m to the side of the line to the pin (native: to the fairway it aims
 // at), at knee height, looking at the ball.
 const side = await p.evaluate(s => {
  const dx = s.toward.x - s.x, dz = s.toward.z - s.z, L = Math.hypot(dx, dz) || 1, cx = s.x - dz / L * 3, cz = s.z + dx / L * 3;
  window.lab.camera({x: cx, z: cz, yaw: Math.atan2(s.x - cx, s.z - cz) * 180 / Math.PI, height: .5, pitch: -9});
  window.__view.aimLine.visible = true;
  return {cx, cz};
 }, spot);
 await p.waitForTimeout(2500);
 await save(p, [{file: path.join(dir, 'ball-side.jpg'), width: W, quality: .9}]);
 clock.wind1 = await p.evaluate(() => window.__view.foliageTime.value);
 await save(p, [{file: path.join(dir, 'wind-1.jpg'), width: W, quality: .9}]);
 await p.waitForTimeout(gap * 1000);
 clock.wind2 = await p.evaluate(() => window.__view.foliageTime.value);
 await save(p, [{file: path.join(dir, 'wind-2.jpg'), width: W, quality: .9}]);
 await p.context().close();
 fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({label, biome, tier, seed, hole, wind, spot, play, side, colony, clock, errors, at: new Date().toISOString()}, null, 1));
 console.log(`${biome} (${tier}): ball on ${ground} at ${spot.x.toFixed(1)}, ${spot.z.toFixed(1)}${ground === 'native' ? ` (${spot.open ? 'open' : 'under trees'}, ${spot.fromCentre} m from hole ${spot.hole + 1}'s centre line, ${spot.fromEdge} m inside the property line)` : ''}; play camera ${JSON.stringify(play)}; wind stills ${(clock.wind2 - clock.wind1).toFixed(2)} s of the view's clock apart; ${errors.length} error(s)`);
 }
} finally {
 await b.close();
 logRun({goal: 'fairway-1-0', what: `rough-ball ${label}: ${biome} (${tier})`, started, before: card, after: readCard(), result: errors.length ? `${errors.length} errors` : 'ok'});
}
