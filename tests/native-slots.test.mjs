import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {generateWorld, BIOMES} from '../src/course.js';
import {landformOf, wildField, wildAt} from '../src/landforms.js';
import {GROUND_PLANTS} from '../src/species.js';
import {groveClusters} from '../src/groves.js';
import {groundMaterial, HOLE_ATLAS} from '../src/ground.js';

// NATIVE GRASS ON THREE MORE LANDSCAPES (the owner, 30 November 2026: "add to
// all three", "add the third slot, keep the scree", "PNW native grass would
// mostly be under clumps of trees in the rough"; generator 104; the plan is
// docs/studies/fairway-1-0/NATIVE-ON-THREE.md, local):
// - the third ground slot `c` (landforms.js wildField, wildGround; ground.js
//   WILD_C) and Mountain's meadow on it (`crags` `meadow`), rock and scree kept;
// - California Coast's drifts on channel b (`steps` `drift`);
// - the Pacific Northwest's native grass under the rough's trees (`under`,
//   landforms.js underBake, course.js).
// Each is checked against the same landscape with its new fields taken off,
// laid over the in-memory BIOMES and restored after (biomes.js untouched).
// That every OTHER landscape still generates byte for byte what it did is
// `node tools/biome-fingerprint.mjs --check`.

const gate = (near, ramp) => ({near, ramp});
const NO_MEADOW = lf => ({...lf, meadow: undefined, kinds: {a: lf.kinds.a, b: lf.kinds.b}, gates: {a: lf.gates.a, b: lf.gates.b}});
// The drift alone taken away (generator 129): its channel b and gate are kept, so only the drift
// differs. Until then the trial also dropped channel b, and with it b's gate from the carry nose's
// width round the tees (carry-ground.js carryRule's `lawn`): once a California Coast tee stood by
// the cliff's rock (generator 129, the holes nearer the cliff) that moved one rock point (N1).
const NO_DRIFT = lf => ({...lf, drift: undefined});
const NO_UNDER = lf => ({...lf, groves: undefined, gates: {...lf.gates, b: gate(8, 10)}}); // the Northwest's gate before generator 104
function trial(key, change, fn) {
 const was = BIOMES[key].landform;
 BIOMES[key].landform = change(was);
 try { return fn(); } finally { BIOMES[key].landform = was; }
}
// Every point of the property on a grid, by surface.
function surfaces(w, step = 6) {
 const out = [];
 for (let x = -w.halfX; x < w.halfX; x += step) for (let z = -w.halfZ; z < w.halfZ; z += step) out.push(w.surface(x, z));
 return out;
}
const share = (list, s) => list.filter(v => v === s).length / list.length;
const pc = v => (100 * v).toFixed(2) + '%';

test('the records: Mountain names the third slot, the coast its drift, the Northwest its trees', () => {
 const m = BIOMES.mountains.landform, c = BIOMES.calcoast.landform, n = BIOMES.pacnw.landform;
 assert.deepEqual(m.kinds, {a: 'rock', b: 'scree', c: 'native'}, 'Mountain keeps its rock and scree');
 assert.ok(m.meadow > 0 && m.gates.c.ramp > 0);
 assert.equal(c.kinds.b, 'native'); assert.ok(c.drift > 0);
 assert.equal(n.kinds.b, 'native'); assert.ok(n.groves?.min >= 3 && n.groves.link > 0, 'the Northwest\'s groves'); assert.equal(n.under, undefined, 'no circle under every tree (generator 105)');
 assert.ok(!Object.values(BIOMES).some(b => b.landform?.kinds?.c && b.landform?.kinds?.floor), 'a third slot and a floor on one record');
});

test('a field has no third array unless its record names kinds.c, and the meadow touches neither a nor b', () => {
 for (const [key, bio] of Object.entries(BIOMES)) {
  if (!bio.landform) continue;
  const f = wildField(landformOf(bio, 'L1'), 600, 600, () => 1.5);
  assert.equal(!!f && 'c' in f, !!bio.landform.kinds?.c, `${key}: a third array iff it names one`);
 }
 const lf = BIOMES.mountains.landform, slope = (x, z) => .4 * Math.sin(x / 37) * Math.cos(z / 53) * 20;
 const without = wildField(landformOf({landform: NO_MEADOW(lf)}, 'L1'), 700, 600, slope);
 assert.ok(!('c' in without));
 const withC = wildField(landformOf({landform: lf}, 'L1'), 700, 600, slope);
 assert.deepEqual(withC.a, without.a, 'rock moved');
 assert.deepEqual(withC.b, without.b, 'scree moved');
 assert.ok(withC.c.some(v => v > 127), 'no meadow at all');
 // Read back as a linear filter reads it, as a and b are.
 const i = 100, j = 120, x = ((i + .5) / withC.Sx * 2 - 1) * withC.ex, z = ((j + .5) / withC.Sz * 2 - 1) * withC.ez;
 assert.equal(Math.round(wildAt(withC, 'c', x, z) * 255), withC.c[j * withC.Sx + i]);
});

test('a record may name the third slot or a floor, never both: they share one paint layer', () => {
 const lf = BIOMES.mountains.landform;
 assert.throws(() => landformOf({landform: {...lf, kinds: {...lf.kinds, floor: 'hardpan'}, gates: {...lf.gates, floor: gate(2, 4)}}}, 'L1'), /share one paint layer/);
 assert.doesNotThrow(() => landformOf({landform: lf}, 'L1'));
});

test('Mountain\'s meadow on the third slot keeps every point of rock and scree and gains native ground', () => {
 for (const seed of ['N1', 'N2']) {
  const settings = {seed, biome: 'mountains', holes: 9};
  const before = trial('mountains', NO_MEADOW, () => surfaces(generateWorld(settings)));
  const w = generateWorld(settings), after = surfaces(w);
  for (let k = 0; k < before.length; k++) {
   if (before[k] === 'rock' || before[k] === 'scree') assert.equal(after[k], before[k], `${seed}: point ${k} was ${before[k]}`);
   if (after[k] === 'rock' || after[k] === 'scree') assert.equal(before[k], after[k], `${seed}: point ${k} became ${after[k]}`);
   if (after[k] === 'native') assert.ok(before[k] === 'rough' || before[k] === 'pinestraw', `${seed}: native over ${before[k]}`);
  }
  assert.ok(share(after, 'native') > 0, `${seed}: no meadow`);
  // (Until generator 128 the meadow also kept its 12 m gate from every hole: Mountain was routed. It
  // is land first since then, and on a land-first landscape the natural ground comes up to the mown
  // grass at default settings, the owner's rule of generator 123 -- tests/band-open holds that
  // instead -- so the distance is no longer this test's claim.)
  console.log(`mountains ${seed} (9 holes): rock ${pc(share(before, 'rock'))} -> ${pc(share(after, 'rock'))}, scree ${pc(share(before, 'scree'))} -> ${pc(share(after, 'scree'))}, native ${pc(share(after, 'native'))}, pine straw ${pc(share(before, 'pinestraw'))} -> ${pc(share(after, 'pinestraw'))}`);
 }
});

test('California Coast\'s drift on channel b grows native ground and leaves its rock', () => {
 const settings = {seed: 'N1', biome: 'calcoast', holes: 9};
 const before = trial('calcoast', NO_DRIFT, () => surfaces(generateWorld(settings)));
 const after = surfaces(generateWorld(settings));
 assert.equal(share(before, 'native'), 0, 'native ground without the drift');
 assert.ok(share(after, 'native') > 0, 'the drift grew none');
 assert.equal(share(after, 'rock'), share(before, 'rock'), 'rock moved');
 console.log(`calcoast N1 (9 holes) drift: native ${pc(share(after, 'native'))}, pine straw ${pc(share(before, 'pinestraw'))} -> ${pc(share(after, 'pinestraw'))}`);
});

// The nearest hole's centre line, as points every 4 m in 40 m buckets.
function centreDistance(w) {
 const B = 40, grid = new Map();
 for (const h of w.holes) for (let z = 0; z <= h.length; z += 4) {
  const p = h.toWorld({x: h.center(z), z}), k = Math.floor(p.x / B) + ',' + Math.floor(p.z / B);
  if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p);
 }
 return (x, z) => {
  let best = Infinity; const i = Math.floor(x / B), j = Math.floor(z / B);
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) for (const p of grid.get((i + di) + ',' + (j + dj)) || []) best = Math.min(best, Math.hypot(p.x - x, p.z - z));
  return best;
 };
}
// (Generator 105: in groves, not under every tree -- groves.js; the grove rule's
// own checks are tests/groves.test.mjs. Here, on a real course: a grove's
// trees stand on native ground, a rough tree far from any grove stands on rough.)
test('the Pacific Northwest: native grass under the rough\'s groves, straw under the forest\'s, and some within 40 m of play', () => {
 const settings = {seed: 'overhaul', biome: 'pacnw', holes: 9, trees: 60, homes: true};
 const STEP = 3, near = w => {
  const cl = centreDistance(w); let n = 0;
  for (let x = -w.halfX; x < w.halfX; x += STEP) for (let z = -w.halfZ; z < w.halfZ; z += STEP) if (cl(x, z) < 40 && w.surface(x, z) === 'native') n++;
  return n * STEP * STEP / 1e4;
 };
 const before = trial('pacnw', NO_UNDER, () => generateWorld(settings)), haBefore = near(before);
 const w = generateWorld(settings), haAfter = near(w);
 // The course's own stand (generator 131: the woods set by the land, `w.stands`), not the record's rim.
 const stands = w.stands, fallen = new Set(w.bio.fallen.from);
 const big = w.trees.filter(t => !t.feature && !GROUND_PLANTS.has(t.kind));
 const inRough = big.filter(t => stands.at(t.x, t.z, w.nearest(t.x, t.z).d) < .5);
 const onNative = inRough.filter(t => w.surface(t.x, t.z) === 'native');
 const forest = big.filter(t => fallen.has(t.kind) && t.shade < .72 && stands.at(t.x, t.z, w.nearest(t.x, t.z).d) >= .5);
 const G = w.landform.groves ?? BIOMES.pacnw.landform.groves, inGrove = new Set(groveClusters(inRough, G).flat());
 // A grove tree past the gate's reach (12 m from the corridor's edge) stands on native ground.
 // And clear of water (landforms.js WILD_WATER, 12 m: the ground stays rough
 // there whatever channel b holds, as it always has), asked as points on rings to 13 m.
 const nearWater = t => [3, 6, 9, 13].some(r => Array.from({length: 16}, (_, k) => k * Math.PI / 8).some(a => w.surface(t.x + r * Math.cos(a), t.z + r * Math.sin(a)) === 'water'));
 const groveTrees = [...inGrove].filter(t => w.nearest(t.x, t.z).d > 12 && !nearWater(t));
 assert.ok(groveTrees.length > 0, 'no grove in the rough');
 // (Not rough or straw: a path, a bunker or rock may still hold a point, as they did.)
 assert.ok(!groveTrees.some(t => ['rough', 'pinestraw'].includes(w.surface(t.x, t.z))), `${groveTrees.filter(t => ['rough', 'pinestraw'].includes(w.surface(t.x, t.z))).length} of ${groveTrees.length} grove trees on rough or straw`);
 // A rough tree with no grove tree within the shape's reach lays nothing: its
 // ground is what the same course without groves gives it (the bogs' own
 // native ground on channel b stays; trees are planted before either bake).
 const bare = trial('pacnw', lf => ({...lf, groves: undefined}), () => generateWorld(settings));
 const lone = inRough.filter(t => !inGrove.has(t) && ![...inGrove].some(g => Math.hypot(g.x - t.x, g.z - t.z) < G.reach));
 assert.ok(lone.length > 0, 'no lone tree to check');
 // (Native only where the bare course is native too: without groves the rough's trees lay straw again.)
 assert.ok(lone.every(t => w.surface(t.x, t.z) !== 'native' || bare.surface(t.x, t.z) === 'native'), 'native ground under a lone tree');
 assert.ok(forest.some(t => w.surface(t.x, t.z) === 'pinestraw'), 'no forest conifer stands on straw');
 // A rough tree lays no straw (generator 105: none of them, grove or not); straw
 // under one is a forest tree's oval reaching it (up to 1.82 crowns out).
 const layers = big.filter(t => fallen.has(t.kind) && t.shade < .72 && !inRough.includes(t));
 assert.ok(inRough.filter(t => w.surface(t.x, t.z) === 'pinestraw').every(t => layers.some(f => Math.hypot(f.x - t.x, f.z - t.z) < f.r * 1.9)), 'straw under a rough tree that no forest tree laid');
 assert.ok(haAfter > haBefore, `native near play ${haBefore} -> ${haAfter} ha`);
 console.log(`pacnw overhaul (9 holes): native within 40 m of a centre line ${haBefore.toFixed(2)} -> ${haAfter.toFixed(2)} ha; native ${pc(share(surfaces(before), 'native'))} -> ${pc(share(surfaces(w), 'native'))}; ${onNative.length} of ${inRough.length} rough trees stand on native ground`);
});

// THE GROUND PROGRAM'S TEXT (ground.js WILD_C): built in Node as three would
// hand it over. A landscape without the third slot keeps its program to the
// character (every such landscape shares one text; checked against the commit
// before the change, 3754d627, by docs/studies/fairway-1-0/native3-program.mjs
// on 30 November 2026); Mountain's is that text with the two patches and
// nothing else, and never a built course's.
function programOf(w) {
 const N = w.holes.length, b = w.bio;
 const view = {world: w, holeAtlas: {image: {data: new Float32Array(N * HOLE_ATLAS.width * 4)}}, bankAtlas: {image: {data: new Float32Array(512 * N * 4 * 4)}}, resources: [], quality: {}};
 const m = groundMaterial(view, {rough: b.rough, semi: b.semi, fairway: b.fairway, fringe: b.fringe, green: b.green, sand: b.sand});
 const s = {vertexShader: T.ShaderLib.toon.vertexShader, fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}};
 m.onBeforeCompile(s, null);
 return {m, s};
}
// THE THIRD SLOT IS NOT A PROGRAM OF ITS OWN (the carpet's performance pass,
// 1 December 2026): from 30 November to 1 December Mountain compiled its own
// ground program (`WILD_C`), and its course load went from 10.6 to 19.3 s on
// Low. Now every generated landscape has one text and one set of defines,
// and Mountain's third field rides in the surface field's green byte,
// switched on by `wildFieldC`.
test('the third slot shares the one ground program: one text, Mountain\'s field in the surface field\'s green', () => {
 const worlds = {plain: generateWorld({seed: 'PROGRAM', biome: 'parkland', holes: 9}), coast: generateWorld({seed: 'PROGRAM', biome: 'calcoast', holes: 9}), mountain: generateWorld({seed: 'PROGRAM', biome: 'mountains', holes: 9})};
 const {plain, coast, mountain} = Object.fromEntries(Object.entries(worlds).map(([k, w]) => [k, programOf(w)]));
 for (const p of [plain, coast, mountain]) assert.deepEqual(Object.keys(p.m.defines ?? {}).sort(), Object.keys(plain.m.defines ?? {}).sort(), 'the same defines');
 assert.equal(coast.s.fragmentShader, plain.s.fragmentShader);
 assert.equal(mountain.s.fragmentShader, plain.s.fragmentShader, 'Mountain\'s text is the common text');
 assert.equal(mountain.s.vertexShader, plain.s.vertexShader);
 assert.ok(plain.s.fragmentShader.includes('(wildFieldC>.5?texture2D(field,(wp/extent+1.)*.5).g:1.)*max('));
 assert.ok(!plain.s.fragmentShader.includes('texture2D(builtC,(wp'));
 assert.equal(plain.s.uniforms.wildFieldC.value, 0); assert.equal(coast.s.uniforms.wildFieldC.value, 0); assert.equal(mountain.s.uniforms.wildFieldC.value, 1);
 // Mountain's third field, byte for byte, in the green of a field the atlas's size; its red the surface field's own.
 const w = worlds.mountain, f = mountain.s.uniforms.field.value.image, c = w.wild.c, sand = w.surfaceField?.Sx === w.wild.Sx ? w.surfaceField.data : null;
 assert.equal(f.width * f.height * 4, f.data.length);
 assert.equal(f.width * f.height, c.length);
 for (let k = 0; k < c.length; k++) { assert.equal(f.data[k * 4 + 1], c[k]); if (sand) assert.equal(f.data[k * 4], sand[k * 4]); }
 assert.equal(plain.s.uniforms.builtC.value.image.data.length, 1, 'nothing bound to builtC on a generated course');
 console.log(`the ground's fragment text: ${plain.s.fragmentShader.length} characters, every generated landscape`);
});
