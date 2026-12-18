// WHICH PROGRAMS A COURSE BUILDS, AND WHAT THE GROUND'S COST (Fairway 1.0, the
// carpet's performance pass, 1 December 2026; PERF-PLAN.md item 13). Opens a
// capture build to its main menu (whose backdrop course builds its programs),
// then loads a named course, and lists every program linked during that load:
// the ground's (its text holds `wildKinds`) with its defines and how long the
// first wait on its link took (the driver links on its own threads; the first
// LINK_STATUS query waits for it), the see-through and swap dissolve's copies
// (`vSee`), and the total.
//
//   node tools/capture/programs-probe.mjs --build <index.html> --biome mountains --tier low [--seed overhaul]
import fs from 'node:fs';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import path from 'node:path';
import {holdMenuPass, MENU_PASS_AT} from '../menu-pass-hold.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const BUILD = path.resolve(flag('build', 'bench/shots/dist-perf/index.html')), BIOME = flag('biome', 'mountains'), TIER = flag('tier', 'low'), SEED = flag('seed', 'overhaul');
const html = fs.readFileSync(BUILD);
const server = await new Promise(r => { const s = createServer((_, res) => { res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); res.end(html); }); s.listen(0, '127.0.0.1', () => r(s)); });
const browser = await chromium.launch({headless: true, args: ['--use-angle=default', '--enable-gpu', '--ignore-gpu-blocklist']});
try {
 const page = await browser.newPage({viewport: {width: 1600, height: 900}});
 await page.addInitScript(p => {
  try { localStorage.setItem('fairway-graphics-v1', JSON.stringify(p)); localStorage.removeItem('fairway-round-v1'); } catch {}
  // No hole introduction (piece 5, part 3), so the programs counted are the
  // ones they were before it. Merged into the camera settings.
  try { const c = JSON.parse(localStorage.getItem('fairway-camera-v1') || '{}') || {}; if (c.holeIntro !== false) localStorage.setItem('fairway-camera-v1', JSON.stringify({...c, holeIntro: false})); } catch {}
  const P = WebGL2RenderingContext.prototype, create = P.createProgram, shaderSource = P.shaderSource, attach = P.attachShader, param = P.getProgramParameter;
  const src = new WeakMap(), parts = new WeakMap(), waited = new WeakSet();
  window.__phase = 'menu'; window.__programs = [];
  P.shaderSource = function (s, t) { src.set(s, t); return shaderSource.call(this, s, t); };
  P.attachShader = function (p, s) { (parts.get(p) || parts.set(p, []).get(p)).push(s); return attach.call(this, p, s); };
  P.createProgram = function () { const p = create.call(this); p.__rec = {phase: window.__phase}; window.__programs.push(p.__rec); return p; };
  P.getProgramParameter = function (p, what) {
   // The first question about a program but the parallel-compile poll (0x91B1)
   // waits for its link: LINK_STATUS when three checks errors, ACTIVE_UNIFORMS otherwise.
   if (what !== 0x91B1 && p.__rec && !waited.has(p)) {
    waited.add(p); const t = performance.now(), r = param.call(this, p, what);
    const text = (parts.get(p) || []).map(s => src.get(s) || '').join('\n');
    // A short name for the list: three's SHADER_NAME, the defines that set
    // a variant apart, and the game's own marks in the text.
    const name = (text.match(/#define SHADER_NAME (\S+)/) || [])[1] || '?', defs = [...new Set((text.match(/#define (USE_INSTANCING_COLOR|USE_INSTANCING|USE_SHADOWMAP|USE_COLOR|DEPTH_PACKING \d|USE_MAP|USE_ALPHAMAP|BUILT_COURSE|WILD_C|GROUND_BAKE|GROUND_HAZARD_REACH|DOUBLE_SIDED|FLAT_SHADED)\b/g) || []).map(s => s.slice(8)))].sort();
    const marks = ['wildKinds', 'carpetFar', 'vSee', 'vThin', 'colonyAt', 'sinkRoot', 'treeRoot', 'gustNoise'].filter(k => text.includes(k));
    p.__rec.sig = [name, ...defs, ...marks].join(' ');
    Object.assign(p.__rec, {ms: +(performance.now() - t).toFixed(1), ground: text.includes('wildKinds'), wildC: /#define WILD_C/.test(text), built: /#define BUILT_COURSE/.test(text), see: text.includes('vSee'), fade: text.includes('vThin'), carpet: text.includes('carpetFar'), chars: text.length});
    return r;
   }
   return param.call(this, p, what);
  };
 }, {quality: TIER, frameCap: 0, autoResolution: false});
 await page.goto(`http://127.0.0.1:${server.address().port}/`, {waitUntil: 'load'});
 await page.waitForFunction(() => window.__view && window.lab && window.lab.course && !document.getElementById('splash'), null, {timeout: 120000});
 // The menu's camera held half way along its pass (piece 5, part 4), so the
 // menu's programs are counted over the same view each run; a no-op on a
 // build without lab.menuPass.
 await holdMenuPass(page, {at: MENU_PASS_AT});
 await page.waitForTimeout(4000);
 const t0 = Date.now();
 await page.evaluate(() => { window.__phase = 'course'; });
 await page.evaluate(c => window.lab.course(c), {biome: BIOME, holes: 9, seed: SEED});
 await page.evaluate(() => new Promise(done => { let i = 0; const step = () => (++i < 60 ? requestAnimationFrame(step) : done()); requestAnimationFrame(step); }));
 const loadMs = Date.now() - t0;
 const progs = await page.evaluate(() => window.__programs);
 const sum = phase => { const p = progs.filter(q => q.phase === phase); return {programs: p.length, ground: p.filter(q => q.ground).map(q => ({wildC: q.wildC, built: q.built, ms: q.ms, chars: q.chars})), see: p.filter(q => q.see).length, fade: p.filter(q => q.fade).length, carpet: p.filter(q => q.carpet).length, linkWaitMs: +p.reduce((s, q) => s + (q.ms || 0), 0).toFixed(0), list: p.map(q => `${q.sig} ${q.ms ?? '-'}ms`).sort()}; };
 console.log(JSON.stringify({build: path.relative(process.cwd(), BUILD), biome: BIOME, tier: TIER, menu: sum('menu'), course: sum('course'), courseLoadAndSixtyFramesMs: loadMs}));
} finally { await browser.close(); server.close(); }
