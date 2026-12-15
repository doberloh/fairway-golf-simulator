// A build of the game for capturing pictures and clips of it: the real game, plus
// four handles on `window` the capture scripts drive it through --
//   __view      the renderer (camera, clock, floodlights, aim line)
//   __takeShot  a launch-monitor shot, as if one had arrived from the bridge
//   __play      put the current player's ball somewhere and set up that shot
//   __lastShot  main.js's last shot record ({shot, result, ...}; null before one)
// They are added while bundling, so src/ is never edited. (Editing src/main.js
// and reverting it by hand is how real work was once lost here.)
//
//   node tools/capture/build-hooked.mjs     -> bench/shots/dist-exp/index.html
//   OUT=bench/shots/dist-before node tools/capture/build-hooked.mjs   (another folder)
//
// SWAP builds the game with another version of a source file in place of the one
// in src/, for a before/after without touching src/ either: a `;`-separated list
// of `src/<file>=<path to the replacement>`. The replacement is loaded as if it
// were the src/ file, so its own relative imports resolve inside src/.
//
//   SWAP="src/physics.js=../scratch/physics.js" OUT=bench/shots/dist-after node tools/capture/build-hooked.mjs
import fs from 'node:fs';
import path from 'node:path';
import {build} from 'vite';

const LINE = " view=new GolfView($('scene'),graphics.quality);";
// __lastShot (2 December 2026): main.js's record of the last shot, read when
// called; its `.result` carries the flight's `leafHits` and `contacts`, so a
// capture can see whether leaves met the ball instead of inferring it.
const HOOK = 'window.__view=view;window.__takeShot=takeShot;window.__lastShot=()=>lastShot;'
 + 'window.__play=(b,a)=>{round.positions[round.active]={...b};round.teePlaced=true;view.setBall(b);setUpTurn();if(a!==undefined){aim=a;updateAim();}};';
const OUT = process.env.OUT || 'bench/shots/dist-exp';
const norm = p => path.resolve(p).replace(/\\/g, '/').toLowerCase();
const SWAP = new Map((process.env.SWAP || '').split(';').filter(Boolean).map(pair => {
 const [target, from] = pair.split('=');
 if (!target || !from || !fs.existsSync(target) || !fs.existsSync(from)) throw Error(`build-hooked: SWAP needs src/<file>=<existing path>, got "${pair}"`);
 return [norm(target), path.resolve(from)];
}));
const used = new Set();
// THE SWAP REACHES THE GROUND WORKERS TOO (7 December 2026). gen-pool.js
// imports gen-worker.js as an inline worker, which vite bundles apart from
// the page with its own plugin list (`worker.plugins`): a plugin given only
// to the page never sees the worker's modules. Until this was two plugins, a
// swapped generation file (biomes.js, course.js, land-shape.js) changed the
// page's course and left the workers building the ground and the ownership
// atlas of the UNSWAPPED one, and the picture was a mix of two courses: the
// committed land with one stray strip of fairway and no greens. `loads` counts
// each bundle that took the swap, and the line printed at the end says so.
const loads = new Map();
const swap = where => ({
 name: `fairway-capture-swap-${where}`,
 load(id) {
  const from = SWAP.get(norm(id.split('?')[0]));
  if (!from) return null;
  used.add(from);
  loads.set(from, new Set([...(loads.get(from) || []), where]));
  return fs.readFileSync(from, 'utf8');
 },
});
const hook = {
 name: 'fairway-capture-hooks',
 transform(code, id) {
  // THE MODEL A TREE IS DRAWN WITH, CHOSEN (tools/capture/landscape-models.mjs,
  // 8 November 2026): a tree carrying `model` is drawn with that one of its
  // species' models; the seeded pick is still drawn, so nothing else moves.
  // And the species tables, so the tool can list every model a species has.
  if (id.replace(/\\/g, '/').endsWith('/src/vegetation.js')) {
   const PICK = 'const model=models[Math.floor(rng()*models.length)];';
   if (code.split(PICK).length !== 2) throw Error(`build-hooked: the line the model hook attaches to has changed in src/vegetation.js:\n${PICK}`);
   return code.replace(PICK, 'const pick=models[Math.floor(rng()*models.length)],model=t.model&&models.includes(t.model)?t.model:pick;')
    + '\nwindow.__plants={FAMILY_OF,familyModels,GROUND_PLANTS};\n';
  }
  if (!id.replace(/\\/g, '/').endsWith('/src/main.js')) return null;
  if (code.split(LINE).length !== 2) throw Error(`build-hooked: the line the hooks attach to has changed in src/main.js:\n${LINE}`);
  return code.replace(LINE, LINE + HOOK);
 },
};
// MINIFY=0 keeps function names, so a processor profile of the build
// (tools/frame-variants.mjs --cpuprofile) names what it measured.
await build({configFile: 'vite.config.js', plugins: [swap('page'), hook], worker: {plugins: () => [swap('workers')]}, logLevel: 'warn',
 build: {outDir: OUT, emptyOutDir: true, ...(process.env.MINIFY === '0' ? {minify: false} : {})}});
// A swap that never matched a module would build the unchanged game and call it
// the "after" -- the one mistake a before/after cannot afford.
if (used.size !== SWAP.size) throw Error(`build-hooked: a SWAP target was never loaded: ${[...SWAP.values()].filter(f => !used.has(f)).join(', ')}`);
console.log(`${OUT}/index.html: the game with capture hooks${SWAP.size ? `, ${SWAP.size} file(s) swapped (${[...loads].map(([f, w]) => `${path.basename(f)}: ${[...w].sort().join(' and ')}`).join('; ')})` : ''}.`);
