// UNCLEARED STANDS (the cartoon overhaul; src/stands.js): dense woods or
// thicket round the property and between the holes. These hold that every
// landscape that asks gets one, that it keeps back from play, that it obeys
// the rules every tree obeys, and that it is the seed's alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import {standsOf, standSites, choose, landStandField, standCut, STAND_FIELD} from '../src/stands.js';
import {BIOMES} from '../src/biomes.js';
import {allows} from '../src/grounds.js';
import {generateWorld} from '../src/course.js';

const build = (biome, seed = 'stand') => generateWorld({seed, biome, holes: 9, trees: 60, homes: true});

test('every stand record is whole, and names plants its landscape can draw', () => {
 for (const [key, bio] of Object.entries(BIOMES)) {
  const o = bio.stands;
  if (!o) continue;
  for (const k of ['edge', 'wobble', 'ramp', 'spacing']) assert.ok(o[k] > 0, `${key}: ${k}`);
  // (Generator 131: the rim no longer says where a wood stands. course.js plants by the woods set
  // by the land, at least STAND_FIELD.clearMin from play, so the record's own rim numbers are no
  // longer held to 25 and 30 m here; the test below holds the planted trees to the minimum.)
  assert.ok(!o.fill || (o.fill >= 1 && o.fill <= 1.5), `${key}: fill ${o.fill}`);
  for (const [kind] of o.plants ?? bio.plants) assert.ok(bio.plants.some(([k]) => k === kind) || ['gorse', 'shrub', 'palm', 'hala', 'naupaka', 'mesquite', 'palo', 'cactus', 'ocotillo'].includes(kind), `${key}: ${kind}`);
 }
});

test('a stand is planted thick, back from play, on ground that holds a tree', () => {
 for (const biome of ['pacnw', 'dmountain', 'newengland']) {
  const w = build(biome), stand = w.trees.filter(t => t.stand), open = w.trees.filter(t => !t.stand);
  assert.ok(stand.length > open.length, `${biome}: ${stand.length} stand trees against ${open.length} in the open`);
  for (const t of stand) {
   assert.ok(allows(w.surface(t.x, t.z), 'trees') || w.surface(t.x, t.z) === 'pinestraw' || w.surface(t.x, t.z) === 'litter', `${biome}: a stand tree on ${w.surface(t.x, t.z)}`);
   // A Redwood ring's extra stems carry `stand` from the tree they ring, scattered or not (course.js
   // clumpRound); none of these three landscapes rings, so every stand tree is a site's own.
   assert.ok(w.nearest(t.x, t.z).d >= STAND_FIELD.clearMin - 1e-9, `${biome}: a stand tree ${w.nearest(t.x, t.z).d.toFixed(1)} m outside a corridor`);
  }
 }
});

test('a landscape without a stand plants none, nor does the range', () => {
 assert.equal(standsOf({}, 'x'), null);
 const range = generateWorld({seed: 'stand', biome: 'pacnw', holes: 1, range: true, trees: 60});
 assert.equal(range.trees.filter(t => t.stand).length, 0);
});

test('the sites and the field are the seed\'s alone', () => {
 const o = standsOf(BIOMES.pacnw, 'a');
 const a = standSites(o, 300, 200, 'a'), b = standSites(o, 300, 200, 'a'), c = standSites(o, 300, 200, 'b');
 assert.deepEqual(a, b);
 assert.notDeepEqual(a.map(p => p.x), c.map(p => p.x));
 for (const p of a) assert.ok(Math.abs(p.x) <= 300 && Math.abs(p.z) <= 200);
 assert.equal(o.at(0, 0, -10), 0, 'inside a corridor is never a stand');
 assert.equal(o.at(0, 0, 500), 1, 'far outside every corridor is always a stand');
 assert.equal(choose([['a', 1], ['b', 3]], .1), 'a');
 assert.equal(choose([['a', 1], ['b', 3]], .9), 'b');
 assert.deepEqual(build('pacnw', 's1').trees.filter(t => t.stand).map(t => [t.x, t.z, t.kind]).slice(0, 50),
  build('pacnw', 's1').trees.filter(t => t.stand).map(t => [t.x, t.z, t.kind]).slice(0, 50));
});

// The forest painted on the far hills (ground.js, rendering only): a record
// the shader can take -- three or four colours, a share of the country, a
// crown spacing -- on every landscape, so none is left with bare hills.
test('every landscape paints forest on its far hills, from a record the shader can take', async () => {
 const {farForestUniforms} = await import('../src/ground.js');
 for (const [key, bio] of Object.entries(BIOMES)) {
  const f = bio.farForest;
  assert.ok(f, `${key} has bare far hills`);
  assert.ok(f.cover > 0 && f.cover <= 1 && f.size >= 4, `${key}: cover ${f.cover}, size ${f.size}`);
  assert.ok(f.colors.length === 3 || f.colors.length === 4, `${key}: ${f.colors.length} colours`);
  for (const c of f.colors) assert.match(c, /^#[0-9a-f]{6}$/i, `${key}: ${c}`);
  const u = farForestUniforms(bio);
  assert.equal(u.farOn.value, 1);
  assert.ok(u.farC3.value.r <= 1 && u.farC3.value.g <= 1);
 }
 assert.equal(farForestUniforms({}).farOn.value, 0);
});

// The long grass between the holes (vegetation.js addLongGrass, decoration):
// every landscape's record names families the model module carries, with a
// height and a weight, and colours the renderer can parse.
test('every landscape grows long grass from families that exist', async () => {
 const {familyModels} = await import('../src/mesh-assets.js');
 for (const [key, bio] of Object.entries(BIOMES)) {
  const g = bio.longGrass;
  if (key === 'redwood') { assert.equal(g, null, 'mown clean to the trunks, as Northwood is'); continue; }
  assert.ok(g, `${key} grows no long grass`);
  assert.ok(g.count > 0 && g.near >= 10, `${key}: count ${g.count}, near ${g.near}`);
  for (const [family, weight, height] of g.families) {
   assert.ok(familyModels(family).length > 0, `${key}: no models in ${family}`);
   assert.ok(weight > 0 && height > .2 && height < 2, `${key}: ${family} ${weight} ${height}`);
  }
  for (const c of [g.leaf, g.accent]) assert.match(c, /^#[0-9a-f]{6}$/i);
 }
});

// A stand's understory (course.js `under`) is shrubs and ferns: trunkless, so
// a ball passes through and a graphics tier may draw a share of it without
// two players meeting different courses.
test('the understory is plants a ball passes through, planted inside stands only', async () => {
 const {GROUND_PLANTS} = await import('../src/species.js');
 for (const [key, bio] of Object.entries(BIOMES)) {
  for (const [kind] of bio.stands?.under?.plants ?? []) assert.ok(GROUND_PLANTS.has(kind), `${key}: ${kind} has a trunk`);
 }
 const w = build('pacnw'), under = w.trees.filter(t => t.under);
 assert.ok(under.length > 100, `only ${under.length} understory plants`);
 const o = w.stands;
 for (const t of under.slice(0, 400)) assert.ok(o.at(t.x, t.z, w.nearest(t.x, t.z).d) >= .5, 'understory outside a stand');
});

// THE WOODS SET BY THE LAND (generator 131, stands.js `landStandField`): the clearance from play
// never comes under its minimum and does vary (the woods come close in places and stand far back
// in others); the cut lets through as many as are wanted; and the woods are not a wall along the
// holes: on a wooded course some stand within 40 m of play and the far band is not all woods.
test('the woods set by the land: a clearance that wanders, never under 25 m, and the count held', () => {
 const f = landStandField(standsOf(BIOMES.pacnw, 'a'), 'a', {halfX: 600, halfZ: 600, cover: null, height: (x, z) => 10 + 6 * Math.sin(x / 90) * Math.cos(z / 70), keep: null});
 let lo = Infinity, hi = -Infinity;
 for (let x = -600; x < 600; x += 23) for (let z = -600; z < 600; z += 29) { const c = f.clearance(x, z); lo = Math.min(lo, c); hi = Math.max(hi, c); }
 assert.ok(lo >= STAND_FIELD.clearMin, `clearance ${lo.toFixed(1)} m`);
 assert.ok(hi > STAND_FIELD.clearMin + 40, `the clearance never opens: at most ${hi.toFixed(1)} m`);
 assert.equal(f.free(0, 0, STAND_FIELD.clearMin - 1), -Infinity);
 assert.equal(standCut([3, 1, 2, 5, 4], 2), 4);
 assert.equal(standCut([3, 1, 2], 0), Infinity);
 assert.equal(standCut([3, 1, 2], 9), -Infinity);
 const w = build('pacnw'), st = w.trees.filter(t => t.stand && !t.under);
 const near = st.filter(t => w.nearest(t.x, t.z).d < 40).length;
 assert.ok(near > 20, `only ${near} stand trees within 40 m of play`);
 assert.ok(w.stands.cut > -Infinity, 'every free site taken: the woods edge is the clearance line');
});

// THE WOODS' SETBACK (schema 52, the generation setting `woodsSetback`): the clearance's minimum.
// Its default is STAND_FIELD.clearMin, so a course at it plants generator 131's woods to the tree;
// set further out no stand tree stands nearer play than the setting (nor nearer than at the
// default), and set nearer they come in closer than the default lets them.
test('the woods\' setback: the default is today\'s woods, further keeps them back, nearer lets them in', async t => {
 const {DEFAULT_COURSE, FIELD} = await import('../src/settings-schema.js');
 assert.equal(DEFAULT_COURSE.woodsSetback, STAND_FIELD.clearMin);
 const stand = w => w.trees.filter(t => t.stand).map(t => [t.x, t.z, t.kind]);
 const nearest = w => Math.min(...w.trees.filter(t => t.stand).map(t => w.nearest(t.x, t.z).d));
 const today = build('pacnw'), at = v => generateWorld({seed: 'stand', biome: 'pacnw', holes: 9, trees: 60, homes: true, woodsSetback: v});
 assert.deepEqual(stand(at(DEFAULT_COURSE.woodsSetback)), stand(today), 'the default moved the woods');
 const far = at(50), near = at(FIELD.woodsSetback.min);
 const dToday = nearest(today), dFar = nearest(far), dNear = nearest(near);
 t.diagnostic(`pacnw 'stand': nearest stand tree ${dNear.toFixed(1)} / ${dToday.toFixed(1)} / ${dFar.toFixed(1)} m and ${stand(near).length} / ${stand(today).length} / ${stand(far).length} stand trees at 15 / 25 / 50 m`);
 assert.ok(stand(far).length > 0 && stand(near).length > 0);
 assert.ok(dFar >= 50 - 1e-9 && dFar >= dToday, `at 50 m a stand tree stands ${dFar.toFixed(1)} m from play (today ${dToday.toFixed(1)} m)`);
 assert.ok(dNear >= FIELD.woodsSetback.min - 1e-9 && dNear < dToday, `at ${FIELD.woodsSetback.min} m the nearest stand tree is ${dNear.toFixed(1)} m (today ${dToday.toFixed(1)} m)`);
});
