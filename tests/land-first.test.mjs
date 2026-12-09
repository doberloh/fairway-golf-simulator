import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, layoutCourse, localSurface, fairwayWidth} from '../src/course.js';
import {shapedCenter, planScorecard} from '../src/course-plan.js';
import {courseLayout} from '../src/course-picture.js';
import {YARD} from '../src/physics.js';

// LAND FIRST, WIRED (piece 6, part 1, step 6). On Classic Parkland, Seaside
// Links and Desert Mountain the holes are found on the land (hole-finder.js)
// and built from what was found (course.js `layoutCourse`). These check that
// what is built is what was found, that the world, the course picture and the
// layout agree, and that the holes keep off each other and the sea.

// Batch (a)'s four since generator 114 (piece 6, step 10), the Pacific Northwest, the default,
// since generator 115, Florida Palms, Desert Resort and Hawaiian Resort since 116, and Lowcountry
// and Gulf since 117, and the Badlands since 125.
const LAND_FIRST = ['parkland', 'seaside', 'dmountain', 'northwoods', 'redwood', 'southpines', 'prairie', 'pacnw', 'flpalms', 'dresort', 'hiresort', 'lowgulf', 'badlands', 'calcoast', 'mountains'];
// PLACED from the figures this test prints (seed FAIRWAY, 9 and 18 holes, 6
// December 2026): how far a built hole's green and line may stand from the
// finder's. The built line carries the hole's own small wiggles and its drawn
// corner rounding, which the finder's line does not (course-plan.js
// `shapedCenter`), so the two differ by a few metres, never by a hole.
const GREEN_OFF = 8, LINE_OFF = 10;

const cases = [];
for (const biome of LAND_FIRST) for (const holes of [9, 18]) cases.push({biome, holes, seed: 'FAIRWAY'});
const built = new Map();
const get = s => {
 const k = JSON.stringify(s);
 if (!built.has(k)) built.set(k, {w: generateWorld(s), laid: layoutCourse(s)});
 return built.get(k);
};
const worldOf = (h, p) => h.toWorld(p);

test('a built hole lies where the finder found it: its green and its line', () => {
 let worstGreen = 0, worstLine = 0, where = '';
 for (const s of cases) {
  const {laid} = get(s), {shift} = laid;
  laid.holes.forEach((h, i) => {
   const f = laid.found[i], p = laid.placed[i];
   // The finder's green and line in the land's frame; the built hole's moved back by `shift`.
   const g = worldOf(h, h.green), dg = Math.hypot(g.x + shift.x - p.green.x, g.z + shift.z - p.green.z);
   const finder = shapedCenter(f.chord, f.shape.corners), c = Math.cos(p.rot), sn = Math.sin(p.rot);
   let dl = 0;
   for (let z = 0; z <= Math.min(h.length, f.chord); z += 4) {
    const a = worldOf(h, {x: h.center(z), z}), x = finder.center(z);
    const b = {x: p.origin.x + x * c + z * sn - shift.x, z: p.origin.z - x * sn + z * c - shift.z};
    dl = Math.max(dl, Math.hypot(a.x - b.x, a.z - b.z));
   }
   if (dg > worstGreen) { worstGreen = dg; where = `${s.biome} ${s.holes} hole ${i + 1}`; }
   worstLine = Math.max(worstLine, dl);
   assert.ok(dg < GREEN_OFF, `${s.biome} ${s.holes} hole ${i + 1}: green ${dg.toFixed(2)} m from the finder's`);
   assert.ok(dl < LINE_OFF, `${s.biome} ${s.holes} hole ${i + 1}: line ${dl.toFixed(2)} m from the finder's`);
  });
 }
 console.log(`land-first: worst green ${worstGreen.toFixed(2)} m (${where}), worst line ${worstLine.toFixed(2)} m from the finder's`);
});

test('built holes keep off each other: no hole\'s fairway, green or tee is another hole\'s', () => {
 // Sampled down each hole's own fairway (centre and both edges, `fairwayWidth`) and at its tees
 // and green; each point asked of every other hole by the game's own `localSurface`.
 // A links pairs holes side by side on one shared fairway on purpose (course.js `shareFairways`,
 // `sharedFairway` on both): their fairways meeting is the design, so fairway on fairway between
 // two such holes is counted, not refused.
 const PLAY = new Set(['fairway', 'green', 'fringe', 'tee']);
 let checked = 0, shared = 0;
 for (const s of cases) {
  const {w} = get(s);
  for (const h of w.holes) {
   const pts = [];
   for (let z = h.mowStart ?? h.fairwayStart; z <= h.length; z += 6) for (const side of [-1, 0, 1]) {
    const x = h.center(z) + side * .9 * fairwayWidth(h, z, 0, side || 1);
    if (localSurface(h, x, z) === 'fairway' || localSurface(h, x, z) === 'green') pts.push(h.toWorld({x, z}));
   }
   const nFairway = pts.length;
   for (const t of Object.values(h.tees)) pts.push(h.toWorld(t));
   pts.push(h.toWorld(h.green));
   pts.forEach((q, j) => { for (const o of w.holes) {
    if (o === h) continue;
    const l = o.toLocal(q), k = localSurface(o, l.x, l.z);
    checked++;
    if (j < nFairway && k === 'fairway' && h.sharedFairway && o.sharedFairway) { shared++; continue; }
    assert.ok(!PLAY.has(k), `${s.biome} ${s.holes}: hole ${h.hole + 1}'s ground at (${q.x.toFixed(0)}, ${q.z.toFixed(0)}) is hole ${o.hole + 1}'s ${k}`);
   } });
  }
 }
 assert.ok(checked > 10000);
 console.log(`land-first: ${checked} points asked of other holes; ${shared} on a links pair's shared fairway`);
});

test('the world\'s holes are layoutCourse\'s holes, and the picture\'s', () => {
 for (const s of cases) {
  const {w, laid} = get(s);
  assert.equal(w.footprint, null);
  assert.equal(w.holes.length, laid.holes.length);
  w.holes.forEach((h, i) => {
   const l = laid.holes[i];
   assert.deepEqual([h.origin, h.rotation, h.turns, h.length], [l.origin, l.rotation, l.turns, l.length], `${s.biome} ${s.holes} hole ${i + 1}`);
   assert.ok(h.teeBase !== undefined && Array.isArray(h.forced));
  });
  if (s.holes === 9) {
   const pic = courseLayout(s);
   assert.deepEqual(pic.holes.map(h => [h.origin, h.rotation]), w.holes.map(h => [h.origin, h.rotation]), `${s.biome}: the picture's holes`);
  }
 }
});

test('a one-hole course builds on each land-first landscape', () => {
 for (const biome of LAND_FIRST) {
  const w = generateWorld({seed: 'FAIRWAY', biome, holes: 1, courseYards: 410});
  assert.equal(w.holes.length, 1);
  const h = w.holes[0];
  assert.ok(h.teeBase !== undefined, `${biome}: found on the land`);
  assert.equal(h.surface(h.pin.x, h.pin.z), 'green');
  for (let z = 0; z <= h.length; z += 20) assert.ok(Number.isFinite(h.height(h.center(z), z)));
 }
});

// `w.coastAt(z)` is where the land BEGINS its fall to the sea (land-shape.js: the coast's share is 0
// there and 1 a `shore`, 160 m, further out), not the water's edge; the finder keeps play short of the
// middle of that fall less 25 m (hole-finder.js `FIND.SHORE`). So the check is the sea itself: every
// tee, the green and the line stand on dry ground, out of the water, a margin above the sea.
const DRY = 1; // metres above the sea. PLACED
test('no hole on Seaside Links stands in the sea', () => {
 for (const holes of [9, 18]) {
  const {w} = get({biome: 'seaside', holes, seed: 'FAIRWAY'});
  let lowest = Infinity, past = -Infinity;
  for (const h of w.holes) {
   const pts = [...Object.values(h.tees), h.green];
   for (let z = 0; z <= h.length; z += 5) pts.push({x: h.center(z), z});
   for (const p of pts) {
    const q = h.toWorld(p), y = w.height(q.x, q.z);
    lowest = Math.min(lowest, y); past = Math.max(past, q.x - w.coastAt(q.z));
    assert.ok(y > w.waterLevel + DRY && w.surface(q.x, q.z) !== 'water', `hole ${h.hole + 1} at (${q.x.toFixed(0)}, ${q.z.toFixed(0)}): ${y.toFixed(2)} m, ${w.surface(q.x, q.z)}`);
   }
  }
  console.log(`land-first: seaside ${holes}, the lowest hole point stands ${lowest.toFixed(1)} m above the sea; the furthest ${past.toFixed(1)} m past the line where the land starts to fall`);
 }
});

test('the card before the course: forward tees on the plan against the built course (printed, not judged)', () => {
 const gaps = [];
 for (const biome of LAND_FIRST) {
  const s = {biome, holes: 18, seed: 'FAIRWAY'}, {w} = get(s), card = planScorecard(s);
  w.holes.forEach((h, i) => {
   const names = Object.keys(h.tees);
   for (const name of names.slice(1)) gaps.push(Math.abs(card.holes[i].tees[name] - h.tees[name].yards));
  });
 }
 const worst = Math.max(...gaps), mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
 console.log(`land-first: forward tees, the plan's card against the built course over ${LAND_FIRST.length} 18s: worst ${worst.toFixed(1)} yd, mean ${mean.toFixed(2)} yd (${gaps.length} tees)`);
 assert.ok(Number.isFinite(worst));
 // And the back tee's yards are the plan's within the measure's own rounding.
 for (const biome of LAND_FIRST) {
  const s = {biome, holes: 18, seed: 'FAIRWAY'}, {laid} = get(s), card = planScorecard(s);
  laid.holes.forEach((h, i) => { const back = Object.keys(h.tees)[0]; assert.ok(Math.abs(card.holes[i].tees[back] - h.tees[back].yards) < 1, `${biome} hole ${i + 1}`); });
 }
 void YARD;
});
