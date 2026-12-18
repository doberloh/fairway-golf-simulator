// THE MAPS' GROUND, CAPTURED (5 December 2026; map-ground.js). Plays a built
// page in a headless browser on a course from the lab, and saves the hole map
// in the corner as it first shows (`stand`: the hole map's own sampling of the
// lie, before the shared tile is whole) and again once the tile is whole
// (`hole`), then the big map (`big`, with --big). Prints what the build cost
// (`world.mapGroundStats` via the canvas: slices, work, the longest slice, the
// time to the whole tile), the frame gaps while it was built and after, and
// how far the hole map's two pictures differ.
//
//   node tools/capture/map-shots.mjs --dist dist/index.html --tag after --biome pacnw --seed FAIRWAY
//     [--holes 9] [--hole 0] [--throttle 4] [--big] [--against <big.png>] [--wait 60] [--dpr 1.5]
//
// With --big it also saves the hole map made large (`aim`), the course map in
// the corner under the overview camera (`course`) and that map made large (`big`).
//
// --throttle slows the page's processor (Chrome's own CPU throttling): an
// estimate of a slower device, never a reading from one. --against diffs the
// big map with an earlier capture of it (the same course and framing). An older
// build never starts the tile from the corner map: give it --wait 5.
// Pictures go to bench/shots/map/<tag>-<biome>-h<hole>-<what>.png (not committed).
// One browser, screen size, closed at the end; run one at a time beside a game.
import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] ?? true); };
const DIST = arg('dist', 'dist/index.html'), TAG = arg('tag', 'x'), BIOME = arg('biome', 'pacnw'), SEED = arg('seed', 'FAIRWAY');
const HOLES = Number(arg('holes', 9)), HOLE = Number(arg('hole', 0)), THROTTLE = Number(arg('throttle', 1)), WAIT = Number(arg('wait', 60));
const BIG = process.argv.includes('--big'), AGAINST = arg('against', null);
const OUT = path.join(ROOT, 'bench/shots/map');
fs.mkdirSync(OUT, {recursive: true});
const GPU_ARGS = ['--use-angle=default', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-background-timer-throttling',
 '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'];
const html = fs.readFileSync(path.resolve(ROOT, DIST));
const server = await new Promise(r => { const s = createServer((q, res) => { res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); res.end(html); }); s.listen(0, '127.0.0.1', () => r(s)); });
const browser = await chromium.launch({headless: true, args: GPU_ARGS});
const out = {tag: TAG, biome: BIOME, seed: SEED, holes: HOLES, hole: HOLE + 1, throttle: THROTTLE, errors: []};
const name = k => path.join(OUT, `${TAG}-${BIOME}-h${HOLE + 1}-${k}.png`);
let page;
const grab = async k => { const url = await page.evaluate(() => document.getElementById('map').toDataURL('image/png')); fs.writeFileSync(name(k), Buffer.from(url.split(',')[1], 'base64')); return path.relative(ROOT, name(k)); };
const stats = () => page.evaluate(() => { const s = document.getElementById('map').mapGroundStats; return s ? {...s, wall: s.finished ? +(s.finished - s.started).toFixed(0) : null, work: +s.work.toFixed(0), longest: +s.longest.toFixed(1)} : null; });
try {
 page = await browser.newPage({viewport: {width: 1600, height: 900}, deviceScaleFactor: Number(arg('dpr', 1.5))});
 // A golfer already made, so no welcome stands over the map (as tools/frame-look.mjs).
 await page.addInitScript(() => {
  try { localStorage.removeItem('fairway-round-v1'); } catch {}
  // No hole introduction (piece 5, part 3): its card and sweep would be in
  // the round's pictures. Merged into the camera settings.
  try { const c = JSON.parse(localStorage.getItem('fairway-camera-v1') || '{}') || {}; if (c.holeIntro !== false) localStorage.setItem('fairway-camera-v1', JSON.stringify({...c, holeIntro: false})); } catch {}
  try { if (!localStorage.getItem('fairway-profiles-v1')) localStorage.setItem('fairway-profiles-v1', JSON.stringify({version: 2, main: 'pmap', profiles: [{id: 'pmap', name: 'Map', created: Date.now(), counters: {}, bests: {}, rounds: []}]})); } catch {}
 });
 page.on('pageerror', e => out.errors.push(String(e.message).split('\n')[0]));
 page.on('console', m => { if (m.type() === 'error') out.errors.push(m.text().split('\n')[0]); });
 await page.goto(`http://127.0.0.1:${server.address().port}/`, {waitUntil: 'load'});
 await page.waitForFunction(() => window.lab && window.lab.course, null, {timeout: 60000});
 if (THROTTLE > 1) { const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', {rate: THROTTLE}); }
 // Frame times from the start of the course, and the hole map's first picture.
 await page.evaluate(() => { const t = window.__frames = []; const f = n => { t.push(n); requestAnimationFrame(f); }; requestAnimationFrame(f); });
 await page.evaluate(o => window.lab.course(o), {biome: BIOME, holes: HOLES, seed: SEED});
 out.courseReady = await page.evaluate(() => performance.now());
 if (HOLE) await page.evaluate(n => window.lab.hole(n), HOLE);
 await page.waitForTimeout(700);
 out.stand = await grab('stand');
 await page.evaluate(() => { const c = document.getElementById('map'); window.__stand = c.getContext('2d').getImageData(0, 0, c.width, c.height); });
 const t0 = Date.now();
 await page.waitForFunction(() => document.getElementById('map').mapGroundStats?.finished, null, {timeout: WAIT * 1000}).catch(() => {});
 out.waited = (Date.now() - t0) / 1000;
 out.stats = await stats();
 await page.waitForTimeout(1500);
 out.holePic = await grab('hole');
 out.standVsHole = await page.evaluate(() => { const c = document.getElementById('map'), a = window.__stand.data, b = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, big = 0, sum = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); sum += d; if (d > 8) n++; if (d > 40) big++; } const px = a.length / 4; return {size: [c.width, c.height], meanDelta: +(sum / px).toFixed(2), over8: +(n / px).toFixed(4), over40: +(big / px).toFixed(4)}; });
 // Frame gaps while the tile was built (from the course being ready, so the
 // course's own building is not counted) and after it.
 out.frames = await page.evaluate(ready => { const t = window.__frames, st = document.getElementById('map').mapGroundStats, start = st ? Math.max(st.started, ready) : Infinity, end = st ? st.finished ?? Infinity : ready, during = [], after = []; for (let i = 1; i < t.length; i++) { const g = t[i] - t[i - 1]; if (t[i] > start && t[i] <= end) during.push(g); else if (t[i] > end) after.push(g); } const s = a => a.length ? {frames: a.length, median: +a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(1), max: +Math.max(...a).toFixed(1), over50ms: a.filter(g => g > 50).length, over34ms: a.filter(g => g > 34).length} : null; return {during: s(during), after: s(after)}; }, out.courseReady);
 // THE TURNED TILE AGAINST THE HOLE MAP'S OWN SAMPLING (--align): the map
 // zoomed to just past the point where it changes over (map-ground.js
 // `holeTileSharp`), once each side: the sampling goes canvas to world, the
 // tile world to canvas, so pictures that agree prove the placement.
 if (process.argv.includes('--align')) {
  const at = z => page.evaluate(async z => { const c = document.getElementById('map'); c.mapNav = {zoom: z, x: 0, z: 0}; await new Promise(r => setTimeout(r, 900)); return c.getContext('2d').getImageData(0, 0, c.width, c.height); }, z);
  const zt = await page.evaluate(() => { const c = document.getElementById('map'), m = c.mapTransform; return Math.min(c.width, c.height) / 96 / 2 / (m.scale / (m.zoom || 1)); });
  out.alignZoom = +zt.toFixed(3);
  if (zt > 1.02) {
   await at(zt * 1.003); out.alignGrid = await grab('align-grid');
   await page.evaluate(() => { const c = document.getElementById('map'); window.__grid = c.getContext('2d').getImageData(0, 0, c.width, c.height); });
   await at(zt * .997); out.alignTile = await grab('align-tile');
   out.gridVsTile = await page.evaluate(() => { const c = document.getElementById('map'), a = window.__grid.data, b = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, big = 0, sum = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); sum += d; if (d > 8) n++; if (d > 40) big++; } const px = a.length / 4; return {meanDelta: +(sum / px).toFixed(2), over8: +(n / px).toFixed(4), over40: +(big / px).toFixed(4)}; });
   await page.evaluate(() => { document.getElementById('map').mapNav = {zoom: 1, x: 0, z: 0}; });
   await page.waitForTimeout(500);
  }
 }
 if (BIG) {
  // The hole map made large (the aim view: Enlarge), then the course map
  // (the overview camera) in the corner and made large: the BIG map.
  await page.click('#mapExpand');
  await page.waitForTimeout(1500);
  out.aimPic = await grab('aim');
  await page.click('#aimViewDone');
  await page.waitForTimeout(800);
  await page.evaluate(() => window.lab.view('overview'));
  await page.waitForTimeout(1500);
  out.coursePic = await grab('course');
  await page.click('#mapExpand');
  await page.waitForTimeout(800);
  await page.waitForFunction(() => document.getElementById('map').mapGroundStats?.finished, null, {timeout: WAIT * 1000}).catch(() => {});
  await page.waitForTimeout(1200);
  out.big = await grab('big');
  out.bigStats = await stats();
  if (AGAINST) {
   const other = 'data:image/png;base64,' + fs.readFileSync(path.resolve(ROOT, AGAINST)).toString('base64');
   out.bigVsAgainst = await page.evaluate(async src => {
    const c = document.getElementById('map'), img = new Image(); img.src = src; await img.decode();
    if (img.width !== c.width || img.height !== c.height) return {sizes: [[img.width, img.height], [c.width, c.height]]};
    const o = document.createElement('canvas'); o.width = img.width; o.height = img.height; const oc = o.getContext('2d'); oc.drawImage(img, 0, 0);
    const a = oc.getImageData(0, 0, o.width, o.height).data, b = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) { n++; const p = i / 4, x = p % o.width, y = (p - x) / o.width; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return {differing: n, of: a.length / 4, box: n ? [x0, y0, x1, y1] : null};
   }, other);
  }
 }
} finally { await browser.close(); server.close(); }
console.log(JSON.stringify(out, null, 1));
