// The Course difficulty ladder (piece 6, part 5): what each of the five steps puts in a ball's way,
// measured on the world the game builds (src's own generateWorld and its surface query, never a
// second copy of the geometry). Prints, per landscape and step: fairway area, mean green area,
// bunkers and their sand area, ponds in play and carries (ponds the generator marked as carried
// by the shot into a green).
//   node tools/difficulty-ladder.mjs [--biomes parkland,seaside,dmountain] [--seed S1] [--holes 9]
import {generateWorld} from '../src/course.js';
import {DEFAULT_COURSE, validateSettings} from '../src/settings-schema.js';
import {DIFFICULTY_STEPS} from '../src/difficulty.js';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const biomes = arg('biomes', 'parkland,seaside,dmountain').split(',');
const seed = arg('seed', 'S1'), holes = Number(arg('holes', 9)), STEP = 2;

console.log('landscape   step          fairway m2  green m2/hole  bunkers  dig m  sand m2  ponds  carries  ms');
for (const biome of biomes) {
 for (const difficulty of DIFFICULTY_STEPS) {
  const t0 = Date.now();
  const w = generateWorld(validateSettings({...DEFAULT_COURSE, seed, biome, holes, difficulty}));
  const n = {};
  for (let x = -w.halfX; x <= w.halfX; x += STEP)
   for (let z = -w.halfZ; z <= w.halfZ; z += STEP) { const k = w.surface(x, z); n[k] = (n[k] || 0) + 1; }
  const area = k => (n[k] || 0) * STEP * STEP;
  const hs = w.holes;
  const bunkers = hs.reduce((a, h) => a + (h.bunkers?.length || 0), 0);
  const digs = hs.flatMap(h => (h.bunkers || []).map(b => b.depth).filter(Number.isFinite));
  const depth = digs.length ? digs.reduce((a, d) => a + d, 0) / digs.length : 0;
  const ponds = hs.reduce((a, h) => a + (h.ponds?.length || 0), 0);
  const carries = hs.reduce((a, h) => a + (h.ponds || []).filter(p => p.place === 'carry').length, 0);
  console.log([biome.padEnd(11), difficulty.padEnd(13), String(area('fairway')).padStart(10), String(Math.round(area('green') / hs.length)).padStart(13),
   String(bunkers).padStart(8), depth.toFixed(2).padStart(7), String(area('sand')).padStart(8), String(ponds).padStart(6), String(carries).padStart(8), String(Date.now() - t0).padStart(6)].join(' '));
 }
}
