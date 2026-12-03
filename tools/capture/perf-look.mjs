// THE CARPET'S PERFORMANCE PASS, LOOKED AT (Fairway 1.0, 1 December 2026;
// docs/studies/fairway-1-0/PERF-PLAN.md): two capture builds photographed at
// the same spots with the renderer's clock held at zero (as tools/frame-look.mjs
// holds it: no wind, cloud or water moves), PNGs compared pixel for pixel.
//
//   node tools/capture/perf-look.mjs --a <before index.html> --b <after index.html>
//        --label <name> [--biomes parkland,hiresort] [--tiers high,low,phone] [--size 1600x900]
//
// Per landscape and tier, in bench/shots/perf-look/<label>/:
//   <tier>-<biome>-<A|B>-play.png  the play camera behind the ball on the rough
//                                  spot (rough-ball.mjs's: nearest hole 1's pin
//                                  with rough 8 m all round); Southern Pines on
//                                  its sand (the most waste within 12 m)
//   ...-knee.png   3 m to the side at knee height, looking at the ball
//   ...-fly.png    the free camera 40 m over hole 1 (the ring on the camera)
//   ...-sun.png    looking into the sun from hole 1 (High and Ultra: the god rays)
//   <tier>-<biome>-diff-<view>.png  the changed pixels
// and report.json: each view's share of pixels changed and mean difference,
// and the still check (two shots of one build 10 frames apart).
import fs from 'node:fs';
import path from 'node:path';
import {launch, openGame, HIDE_HUD, hourFor} from './capture.mjs';
import {diffPng, writeDiffPng} from '../png-diff.mjs';

const argv = process.argv.slice(2);
const opt = (name, d) => { const i = argv.indexOf('--' + name); return i >= 0 ? argv[i + 1] : d; };
const A = path.resolve(opt('a')), B = path.resolve(opt('b')), LABEL = opt('label', 'perf');
const BIOMES = opt('biomes', 'parkland,hiresort,dmountain,southpines').split(','), TIERS = opt('tiers', 'high,low,phone').split(',');
const [W, H] = opt('size', '1600x900').split('x').map(Number);
const OUT = path.join('bench', 'shots', 'perf-look', LABEL);
fs.mkdirSync(OUT, {recursive: true});
const frames = (page, n) => page.evaluate(n => new Promise(done => { let i = 0; const step = () => (++i < n ? requestAnimationFrame(step) : done()); requestAnimationFrame(step); }), n);

async function shoot(browser, game, tag, tier, biome) {
 const page = await openGame(browser, {width: W, height: H, density: 1, quality: tier, game});
 const errors = [];
 page.on('pageerror', e => errors.push(String(e.message).split('\n')[0]));
 page.on('console', m => { if (m.type() === 'error') errors.push(m.text().split('\n')[0]); });
 await page.evaluate(() => { const v = window.__view, r = v.render; v.render = function () { return r.call(this, 0); }; });
 await page.evaluate(c => window.lab.course(c), {biome, holes: 9, seed: 'overhaul', wind: 15});
 await page.addStyleTag({content: HIDE_HUD});
 const spot = await page.evaluate(([at, biome]) => {
  const v = window.__view, w = v.world, g = w.holes[0].worldPin; v.daylight.hour = at; v.daylight.rate = 0; v.elapsed = 0; if (v.waterTime) v.waterTime.value = 0;
  const inside = (x, z) => Math.abs(x) <= w.halfX - 10 && Math.abs(z) <= w.halfZ - 10;
  let best = null;
  if (biome === 'southpines') {
   let most = 0;
   for (let z = -w.halfZ * .7; z < w.halfZ * .7; z += 9) for (let x = -w.halfX * .7; x < w.halfX * .7; x += 9) { if (w.surface(x, z) !== 'waste' || w.surface(x - 23, z) === 'water') continue; let n = 0; for (let dz = -12; dz <= 12; dz += 4) for (let dx = -12; dx <= 12; dx += 4) if (w.surface(x + dx, z + dz) === 'waste') n++; if (n > most) { most = n; best = {x, z}; } }
  }
  for (let r = 60; r < 260 && !best; r += 10) for (let a = 0; a < 6.28; a += .2) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; let ok = inside(x, z) && w.surface(x, z) === 'rough';
   for (let k = 0; k < 8 && ok; k++) ok = w.surface(x + Math.cos(k * .785) * 8, z + Math.sin(k * .785) * 8) === 'rough';
   if (ok) { best = {x, z}; break; } }
  if (!best) best = {x: g.x, z: g.z - 60};
  window.__play(v.course.toLocal(best));
  v.aimLine.visible = true;
  return {...best, toward: g};
 }, [hourFor(biome, 'afternoon'), biome]);
 const shots = {};
 const take = async (view, n) => { await frames(page, n); const file = path.join(OUT, `${tier}-${biome}-${tag}-${view}.png`); await page.screenshot({path: file}); shots[view] = file; };
 await page.waitForTimeout(3000);
 await take('play', 150);
 await frames(page, 10);
 const again = path.join(OUT, `${tier}-${biome}-${tag}-play-again.png`); await page.screenshot({path: again});
 // A TREE'S SHADOW ACROSS THE LAWN: the ball on rough 7 m from a tree (the
 // first in the world's list with rough there), the play camera behind it as
 // a round sets it, so a shade's edge crosses the carpet near the ball; then
 // the ball back on the spot.
 const shadeAt = await page.evaluate(() => {
  const v = window.__view, w = v.world, trees = w.trees || [];
  for (const t of trees) for (let a = 0; a < 6.28; a += .5) { const x = t.x + Math.cos(a) * 7, z = t.z + Math.sin(a) * 7; if (w.surface(x, z) === 'rough' && Math.abs(x) < w.halfX - 20 && Math.abs(z) < w.halfZ - 20) { window.__play(v.course.toLocal({x, z})); v.aimLine.visible = true; return {x: +x.toFixed(1), z: +z.toFixed(1)}; } }
  return null;
 });
 if (shadeAt) { await take('shade', 150); await page.evaluate(s => { const v = window.__view; window.__play(v.course.toLocal(s)); v.aimLine.visible = true; }, spot); await frames(page, 60); }
 await page.evaluate(s => { const dx = s.toward.x - s.x, dz = s.toward.z - s.z, L = Math.hypot(dx, dz) || 1, cx = s.x - dz / L * 3, cz = s.z + dx / L * 3; window.lab.camera({x: cx, z: cz, yaw: Math.atan2(s.x - cx, s.z - cz) * 180 / Math.PI, height: .5, pitch: -9}); window.__view.aimLine.visible = true; }, spot);
 await take('knee', 150);
 await page.evaluate(() => window.lab.camera({hole: 0, along: 150, height: 40, look: 'pin'}));
 await take('fly', 150);
 if (tier === 'high' || tier === 'ultra') {
  await page.evaluate(() => window.lab.camera({hole: 0, along: 60, height: 3, look: 'sun', pitch: 'sun'})); await take('sun', 150);
  // From above, where the clouds' shadows lie on the course (High and Ultra draw clouds).
  await page.evaluate(() => window.lab.camera({hole: 2, along: 120, height: 160, look: 'pin', pitch: -35})); await take('over', 150);
 }
 await page.context().close();
 return {shots, again, errors, spot: {x: +spot.x.toFixed(1), z: +spot.z.toFixed(1)}, shadeAt};
}

const report = {};
const browser = await launch();
try {
 for (const tier of TIERS) for (const biome of BIOMES) {
  const a = await shoot(browser, A, 'A', tier, biome), b = await shoot(browser, B, 'B', tier, biome), r = {spot: a.spot, shadeAt: a.shadeAt, errors: {A: a.errors, B: b.errors}, views: {}};
  r.still = diffPng(a.shots.play, a.again).share;
  for (const view of Object.keys(a.shots)) {
   // Every pixel that differs at all (threshold 0), and those past frame-look's 24.
   const d = diffPng(a.shots[view], b.shots[view], 0), d24 = diffPng(a.shots[view], b.shots[view]);
   writeDiffPng(a.shots[view], b.shots[view], path.join(OUT, `${tier}-${biome}-diff-${view}.png`), 0);
   r.views[view] = {share: +(d.share * 100).toFixed(4), pixels: d.changed, share24: +(d24.share * 100).toFixed(4), mean: +d.mean.toFixed(4)};
  }
  report[`${tier} ${biome}`] = r;
  console.log(`${tier} ${biome} (spot ${a.spot.x}, ${a.spot.z}): still ${(r.still * 100).toFixed(4)}%; ` + Object.entries(r.views).map(([v, d]) => `${v} ${d.share}% (mean ${d.mean})`).join(', ') + `; errors A ${a.errors.length} B ${b.errors.length}`);
 }
} finally { await browser.close(); }
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
