// EVERY LANDSCAPE AT FOUR TIMES OF DAY (18 October 2026, for the 1.0 website;
// retaken from 0.9.29 on 18 December 2026): morning, noon, golden hour and
// night with the floodlights on, each a pure course picture -- no interface,
// no ball, no aim line -- from ONE camera per landscape, so the four pictures
// of a landscape line up and differ only in the light. A time of day is a sun
// height (capture.mjs hourFor), not a clock time.
//
// WHAT EACH LANDSCAPE SHOWS is media-set.mjs's table: since 18 December 2026
// every landscape has its own seed, hole and view ("I dont want the same seed
// for each biome. Lets show varied landscapes."), picked from angles.mjs's
// scout pictures. Until then all fifteen were seed FAIRWAY from 80 m behind
// hole 1's green.
//
// Drawn at 7680x4320 (a 3840x2160 page at density 2, Ultra, checked in the
// page before every picture: assertUltra) and halved to a 3840x2160 PNG
// master, with 3840, 2560 and 960 JPEGs for the website:
//   <out>/times/<landscape>-<time>.png / -3840.jpg / .jpg (2560) / -thumb.jpg (960)
// under $MEDIA_OUT (default bench/shots/media). Not committed; the owner picks
// what goes on the website.
//
// Needs the capture build first: node tools/capture/build-hooked.mjs
//   node tools/capture/times.mjs [landscape...]   (no names: all fifteen)
// One landscape (four pictures) is about a minute on the graphics card; run a
// few at a time with a pause between (docs/CAPTURE.md, *GPU batches*).
import {launch, openGame, assertUltra, saveStill, HIDE_HUD, hourFor, hideBallAndAim, gpuGate} from './capture.mjs';
import {LANDSCAPES, TIMES} from './media-set.mjs';

export {LANDSCAPES, TIMES};
const OUT = `${process.env.MEDIA_OUT || 'bench/shots/media'}/times`;

const want = process.argv.slice(2);
const list = LANDSCAPES.filter(l => !want.length || want.includes(l.name));
if (want.length && list.length !== want.length) throw Error(`unknown landscape in: ${want.join(' ')} (known: ${LANDSCAPES.map(l => l.name).join(' ')})`);
const b = await launch();
try {
 for (const l of list) {
  console.log(`${l.name}: ${l.seed} hole ${l.hole + 1} ${l.view}; card ${gpuGate()}% before`);
  const p = await openGame(b, {width: 3840, height: 2160, density: 2});
  await p.evaluate(c => window.lab.course(c), {biome: l.biome, holes: 9, seed: l.seed});
  await p.waitForFunction(() => document.getElementById('generating')?.hidden !== false, null, {timeout: 120000});
  await p.evaluate(h => window.lab.hole(h), l.hole);
  await p.waitForTimeout(8000);
  await p.addStyleTag({content: HIDE_HUD});
  for (const t of TIMES) {
   await p.evaluate(([cam, at, flood]) => {
    const v = window.__view; v.daylight.hour = at; v.daylight.rate = 0;
    v.setFloodlights(!!flood);
    window.lab.camera(cam);
   }, [l.cam, t.hour ?? hourFor(l.biome, t.when), !!t.flood]);
   await hideBallAndAim(p);
   // The light settles (the sky, the shadows, the lamps warming up).
   await p.waitForTimeout(t.flood ? 5000 : 3500);
   const u = await assertUltra(p);
   console.log('  ' + await saveStill(p, `${OUT}/${l.name}-${t.name}`), `(Ultra: shadow ${u.shadow}, pixel ratio ${u.ratio}, scale ${u.scale})`, p.errors.length ? p.errors.slice(0, 2) : '');
  }
  await p.context().close();
 }
} finally { await b.close(); }
