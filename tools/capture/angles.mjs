// FINDING A CAMERA: quick, small test pictures of a landscape from many views,
// for picking the one a 4K set (times.mjs, media-set.mjs) should use. 1280x720
// at density 1 on Ultra, interface and ball hidden, a contact sheet a seed.
// Light on the graphics card (about a second a view).
//
//   node tools/capture/angles.mjs <biome> <seed[,seed...]> [holes|auto] [--views a,b] [--when noon]
//     Every view (media-set.mjs VIEWS; --views to name some) of each hole
//     (1-based, e.g. 1,4,7) of each seed. `auto` (the default) asks the
//     generator, in Node, for the three holes with the most golf round the
//     green (water near it first, then greenside bunkers) and says why.
//     Writes $MEDIA_OUT/angles/<biome>/<seed>/h<hole>-<view>.jpg and a
//     contact sheet beside them, ../<seed>.jpg (4 across, 1600 px wide).
//   node tools/capture/angles.mjs <biome> <seed> <hole> --cam '<json>' [--tag t]
//     One custom pose (lab.camera's form, `hole` filled in), to nudge a pick.
//   node tools/capture/angles.mjs --scout <landscape...>
//     The scout sheet of media-set.mjs's picks: the chosen view at morning,
//     noon, golden hour and floodlit night, and the runner-up at noon:
//     $MEDIA_OUT/scout/<landscape>.jpg (4 across, 1600 px wide).
// $MEDIA_OUT defaults to bench/shots/media.
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {launch, openGame, save, HIDE_HUD, hourFor, hideBallAndAim, gpuGate} from './capture.mjs';
import {VIEWS, VIEW_NAMES, pose, LANDSCAPES, TIMES} from './media-set.mjs';

const MEDIA = process.env.MEDIA_OUT || 'bench/shots/media';
const args = process.argv.slice(2);
const flag = (name, fallback = null) => { const i = args.indexOf(`--${name}`); if (i < 0) return fallback; const v = args[i + 1]; args.splice(i, 2); return v; };
const scout = args.includes('--scout') ? (args.splice(args.indexOf('--scout'), 1), true) : false;
const viewsArg = flag('views'), when = flag('when', 'noon'), camArg = flag('cam'), tagArg = flag('tag', 'custom');

const sheet = (dir, out) => execSync(`node tools/capture/contact-sheet.mjs "${dir}" 4 "${out}"`, {stdio: 'inherit'});
// A course on the page (grown only when it is not the one there already) and
// one of its holes (0-based), waited for until it is drawn.
async function course(p, biome, seed, hole) {
 if (p.course !== `${biome}/${seed}`) {
  await p.evaluate(c => window.lab.course(c), {biome, holes: 9, seed});
  await p.waitForFunction(() => document.getElementById('generating')?.hidden !== false, null, {timeout: 120000});
  p.course = `${biome}/${seed}`;
 }
 await p.evaluate(h => window.lab.hole(h), hole);
 await p.waitForTimeout(5000);
 await p.addStyleTag({content: HIDE_HUD});
}
// The camera placed at an hour (night: the floodlights on), then a picture.
async function shot(p, biome, cam, t, file) {
 await p.evaluate(([cam, at, flood]) => { const w = window.__view; w.daylight.hour = at; w.daylight.rate = 0; w.setFloodlights(!!flood); window.lab.camera(cam); }, [cam, t.hour ?? hourFor(biome, t.when), !!t.flood]);
 await hideBallAndAim(p);
 await p.waitForTimeout(t.flood ? 2500 : 900);
 await save(p, [{file, width: 640, quality: .8}]);
}

// THE HOLES WITH THE MOST GOLF ROUND THE GREEN, from the generator in Node:
// the share of water within 45 m of the pin, the greenside bunkers.
async function rankHoles(biome, seed) {
 const {generateWorld} = await import('../../src/course.js');
 const {DEFAULT_COURSE} = await import('../../src/settings-schema.js');
 const w = generateWorld({...DEFAULT_COURSE, seed, biome, holes: 9});
 return w.holes.map((h, i) => {
  let wet = 0, n = 0;
  for (let r = 8; r <= 45; r += 6) for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; n++; if (h.surface(h.pin.x + Math.sin(t) * r, h.pin.z + Math.cos(t) * r) === 'water') wet++; }
  const bunkers = h.bunkers.filter(b => b.greenSide).length;
  return {hole: i + 1, par: h.par, length: Math.round(h.length), water: wet / n, bunkers, score: (wet / n > .02 ? 2 + wet / n : 0) + Math.min(bunkers, 3) * .5};
 }).sort((a, b) => b.score - a.score);
}

const b = await launch();
try {
 if (scout) {
  const list = args.length ? args.map(n => LANDSCAPES.find(l => l.name === n || l.biome === n) || (() => { throw Error(`unknown landscape ${n}`); })()) : LANDSCAPES;
  for (const l of list) {
   console.log(`${l.name}: ${l.seed} hole ${l.hole + 1} ${l.view}; card ${gpuGate(80, 1000)}% before`);
   const dir = `${MEDIA}/scout/${l.name}`;
   fs.rmSync(dir, {recursive: true, force: true});
   const p = await openGame(b, {width: 1280, height: 720, density: 1});
   await course(p, l.biome, l.seed, l.hole);
   for (const [i, t] of TIMES.entries()) await shot(p, l.biome, l.cam, t, `${dir}/${i + 1}-pick-${l.seed}-h${l.hole + 1}-${l.view}-${t.name}.jpg`);
   const r = l.runnerUp;
   if (p.errors.length) console.log('  page errors:', p.errors.slice(0, 3));
   if (r) {
    // Another seed on a fresh page: a second lab.course over a round in
    // play asks whether to leave it, and that dialog holds every later call.
    let q = p;
    if (r.seed !== l.seed) { await p.context().close(); q = await openGame(b, {width: 1280, height: 720, density: 1}); }
    if (r.seed !== l.seed || r.hole !== l.hole) await course(q, l.biome, r.seed, r.hole);
    else await q.waitForTimeout(500);
    await shot(q, l.biome, pose(r.view, r.hole, r.tweak), TIMES[1], `${dir}/5-runner-up-${r.seed}-h${r.hole + 1}-${r.view}-noon.jpg`);
    if (q.errors.length) console.log('  page errors:', q.errors.slice(0, 3));
    await q.context().close();
   } else await p.context().close();
   sheet(dir, `${MEDIA}/scout/${l.name}.jpg`);
  }
 } else {
  const [biome, seedsArg, holesArg = 'auto'] = args;
  if (!biome || !seedsArg) throw Error('usage: node tools/capture/angles.mjs <biome> <seed[,seed...]> [holes|auto] [--views a,b] [--when noon] [--cam json --tag t] | --scout <landscape...>');
  const views = camArg ? [tagArg] : viewsArg ? viewsArg.split(',') : VIEW_NAMES;
  for (const v of views) if (!camArg && !VIEWS[v]) throw Error(`unknown view ${v} (known: ${VIEW_NAMES.join(' ')})`);
  const t = TIMES.find(x => x.name === when) || {name: when, when};
  for (const seed of seedsArg.split(',')) {
   let holes;
   if (holesArg === 'auto') {
    const ranked = await rankHoles(biome, seed);
    holes = ranked.slice(0, 3).map(r => r.hole);
    console.log(`${biome} ${seed}: ${ranked.map(r => `h${r.hole} par ${r.par} ${r.length} m water ${(r.water * 100).toFixed(0)}% bunkers ${r.bunkers}`).join('; ')}`);
   } else holes = holesArg.split(',').map(Number);
   const dir = `${MEDIA}/angles/${biome}/${seed}`;
   if (!camArg) fs.rmSync(dir, {recursive: true, force: true});
   console.log(`${biome} ${seed}: holes ${holes.join(',')}; card ${gpuGate(80, 1000)}% before`);
   const p = await openGame(b, {width: 1280, height: 720, density: 1});
   for (const hole of holes) {
    await course(p, biome, seed, hole - 1);
    for (const v of views) await shot(p, biome, camArg ? {...JSON.parse(camArg), hole: hole - 1} : pose(v, hole - 1), t, `${dir}/h${hole}-${v}.jpg`);
   }
   if (p.errors.length) console.log('  page errors:', p.errors.slice(0, 3));
   await p.context().close();
   sheet(dir, `${MEDIA}/angles/${biome}/${seed}.jpg`);
  }
 }
} finally { await b.close(); }
