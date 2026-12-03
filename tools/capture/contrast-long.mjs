// THE LONG VIEW OVER ONE GROUND (Fairway 1.0, piece 1: the rough's contrast,
// 30 November 2026). The native look's long view (bench/shots/p4n-base/long.mjs,
// local) for any ground: a spot on `--ground` (rough or native) whose way to
// its hole's pin runs over that ground the farthest, open of trees and straw,
// the ball put there and seen by the play camera (`long-play`), then from eye
// height at the ball looking down that run (`long-eye`), and from 18 m up
// behind it (`long-high`). What it is for: the carpet against the paint past
// it -- a darker or lighter disc round the ball, or an edge where it thins,
// shows here if anywhere.
//
//   node tools/capture/contrast-long.mjs <label> <biome> [--ground rough] [--tier high] [--build index.html]
//
// Needs a capture build (tools/capture/build-hooked.mjs). Goes through the GPU
// gate as a picture job and is logged. Stills in bench/shots/overhaul/<label>/<biome>/.
import fs from 'node:fs';
import path from 'node:path';
import {launch, openGame, save, HIDE_HUD, hourFor} from './capture.mjs';
import {gpuGate, logRun, readCard} from '../gpu-gate.mjs';
const argv = process.argv.slice(2);
const opt = (name, d) => { const i = argv.indexOf(name); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const tier = opt('--tier', 'high'), build = opt('--build', undefined), ground = opt('--ground', 'rough');
const [label, biome] = argv;
if (!label || !biome) throw Error('usage: node tools/capture/contrast-long.mjs <label> <biome> [--ground rough|native] [--tier high] [--build index.html]');
const dir = path.join('bench', 'shots', 'overhaul', label, biome);
fs.mkdirSync(dir, {recursive: true});
const card = gpuGate({goal: 'fairway-1-0', cap: Infinity, restMin: 0, utilMax: 30, tempMax: 80, lookSeconds: 5, whileGaming: 'alone'});
const started = new Date().toISOString(), errors = [];
const b = await launch();
try {
 const p = await openGame(b, {width: 1600, height: 900, density: 1, quality: tier, ...(build ? {game: build} : {})});
 p.on('pageerror', e => errors.push(`page error: ${e.message}`));
 p.on('console', m => { if (m.type() === 'error') errors.push(`console.error: ${m.text().slice(0, 300)}`); });
 await p.evaluate(c => window.lab.course(c), {biome, holes: 9, seed: 'overhaul', wind: 15});
 await p.addStyleTag({content: HIDE_HUD});
 const spot = await p.evaluate(([at, kind]) => {
  const v = window.__view, w = v.world; v.daylight.hour = at; v.daylight.rate = 0;
  let best = null;
  for (const h of w.holes) { const g = h.worldPin;
   for (let r = 80; r < 400; r += 12) for (let a = 0; a < 6.28; a += .15) {
    const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; if (Math.abs(x) > w.halfX * .8 || Math.abs(z) > w.halfZ * .8 || w.surface(x, z) !== kind) continue;
    const ux = (g.x - x) / r, uz = (g.z - z) / r; let run = 0, open = 0;
    for (let s = 4; s <= 160; s += 4) { const px = x + ux * s, pz = z + uz * s; if (w.surface(px, pz) === kind && Math.abs(px) < w.halfX && Math.abs(pz) < w.halfZ) run = s; else break; }
    if (run < 60) continue;
    for (let s = 0; s <= run; s += 8) for (let o = -15; o <= 15; o += 7.5) { const px = x + ux * s - uz * o, pz = z + uz * s + ux * o; if (w.surface(px, pz) === kind && w.groundCover?.(px, pz) !== 'straw') open++; }
    const trees = (w.trees || []).filter(t => { const tx = t.x - x, tz = t.z - z, along = tx * ux + tz * uz, side = Math.abs(-tx * uz + tz * ux); return along > -20 && along < run && side < 20; }).length;
    const score = open + run / 8 - trees * 3;
    if (!best || score > best.score) best = {x, z, pin: g, run, score, trees};
   } }
  if (!best) return null;
  window.__play(v.course.toLocal(best));
  v.aimLine.visible = true;
  return best;
 }, [hourFor(biome, 'afternoon'), ground]);
 if (!spot) { console.log(`${biome}: no run of ${ground} 60 m long`); }
 else {
  await p.waitForTimeout(5000);
  await save(p, [{file: path.join(dir, 'long-play.jpg'), width: 1600, quality: .9}]);
  const dx = spot.pin.x - spot.x, dz = spot.pin.z - spot.z, L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz) * 180 / Math.PI;
  await p.evaluate(c => window.lab.camera(c), {x: spot.x, z: spot.z, yaw, height: 1.7, pitch: -2});
  await p.waitForTimeout(3500);
  await save(p, [{file: path.join(dir, 'long-eye.jpg'), width: 1600, quality: .9}]);
  await p.evaluate(c => window.lab.camera(c), {x: spot.x - dx / L * 25, z: spot.z - dz / L * 25, yaw, height: 18, pitch: -14});
  await p.waitForTimeout(3500);
  await save(p, [{file: path.join(dir, 'long-high.jpg'), width: 1600, quality: .9}]);
  console.log(`${biome} (${tier}): ${ground} run ${spot.run} m from ${spot.x.toFixed(1)}, ${spot.z.toFixed(1)}; ${errors.length} error(s)`);
 }
 await p.context().close();
 fs.writeFileSync(path.join(dir, 'meta-long.json'), JSON.stringify({label, biome, tier, ground, spot, errors, at: new Date().toISOString()}, null, 1));
} finally {
 await b.close();
 logRun({goal: 'fairway-1-0', what: `contrast-long ${label}: ${biome} ${ground} (${tier})`, started, before: card, after: readCard(), result: errors.length ? `${errors.length} errors` : 'ok'});
}
