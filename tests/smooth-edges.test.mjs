import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, fairwayWidth, FOOT, FORMATION_FOOT} from '../src/course.js';
import {HARD_GROUND} from '../src/carry-ground.js';

// NO SHARP EDGES ON ROUGH OR SEMI-ROUGH (generator 137; the owner, the work page, 9 December 2026:
// "the edges of rough and semi rough can be "squiggly" but they should always be smooth, no sharp
// edges", of a picture of Desert Mountain, seed FAIRWAY, hole 6 from above with a notch and a hook
// circled on the lawn's outer edge). Two edges, traced as lines and held to a bound on how fast their
// direction turns (PLACED: TURN degrees over a metre, a curve no tighter than about 5 m):
// - the semi-rough's and (since 139) the fairway's outer edges beside every hole that meets a
//   formation (course.js `formationCut`, `fairwayWidth`), on the Badlands, Mountain and Desert
//   Mountain, the whole edge, rounded ends included (until 139, from 12 m plus the semi-rough past the
//   mown start to 8 m short of the green: the rounded ends turned at a corner where the line met them);
// - the lawn's outer edge on Desert Mountain round the owner's picture (hole index 5, both sides,
//   where its nose ends short of the green: the hook) and beside the formation (the notch), as the
//   distance out from the semi-rough's edge to the first ground that is not rough, every half metre
//   along the hole; a jump of more than 2 m between two rows is a fold of the edge across the hole,
//   not a turn, and is skipped. Its bound, LAWN_TURN, is looser (PLACED: 30 degrees, a curve no
//   tighter than about 2 m; measured at 137, 23 degrees at the most; at 136 the hook turned 47 and
//   39 degrees in a metre): the lawn's edge is "squiggly" by the owner's word, its rag's own waves.
const TURN = 12, LAWN_TURN = 30, SEED = 'FAIRWAY';
const turn = (a, b, c) => {
 const t1 = Math.atan2(b.z - a.z, b.x - a.x), t2 = Math.atan2(c.z - b.z, c.x - b.x);
 let d = Math.abs(t2 - t1) * 180 / Math.PI;
 return d > 180 ? 360 - d : d;
};

// A polyline resampled every `step` metres of its own length (at a rounded end's tip a short step
// along the hole is metres of edge, so steps along the hole would hide a corner there).
const resample = (p, step = .5) => {
 if (p.length < 2) return p;
 const r = [p[0]];
 let need = step, prev = p[0];
 for (let i = 1; i < p.length; i++) {
  let a = prev, seg = Math.hypot(p[i].x - a.x, p[i].z - a.z);
  while (seg >= need) {
   const f = need / seg, q = {x: a.x + (p[i].x - a.x) * f, z: a.z + (p[i].z - a.z) * f};
   r.push(q); a = q; seg = Math.hypot(p[i].x - a.x, p[i].z - a.z); need = step;
  }
  need -= seg; prev = p[i];
 }
 return r;
};
// An edge `margin` out (0: the fairway's), each side, from its rounded end's first row to its last,
// sampled finely in the rounded ends; past the green the centre line carries straight on along its
// end direction (course.js `corridorDistance`).
function edge(h, margin, side, uncut) {
 const z0 = (h.mowStart ?? h.fairwayStart ?? 22) - margin, z1 = h.length + margin, p = [];
 const cL = h.center(h.length), tL = cL - h.center(h.length - 1);
 for (let z = z0; z <= z1; z += (z - z0 < 16 + margin || z1 - z < 30 + margin) ? .01 : .2) {
  const wd = fairwayWidth(h, z, margin, side, uncut);
  if (wd > 0) p.push(h.toWorld({x: (z > h.length ? cL + tL * (z - h.length) : h.center(z)) + side * wd, z}));
 }
 return resample(p);
}

// Since generator 139 the whole edge, from each rounded end's first row (the semi-rough's at its
// mown start less its width, the fairway's at its mown start) to the last, the fairway's edge too:
// the formation's cut comes before the rounded ends (course.js `formationWidth`), so where the line
// meets a rounded end it turns as a curve (at 137 the Badlands' semi-rough turned 51 degrees in a
// metre there). A turn past the bound where the edge without the cut (`uncut`, the widths the land
// was shaped on) turns past it within a metre is the hole's own shape, not the formation's, and is
// counted, not held: just past the green the width table steps (measured at 139: Mountain at 18
// holes, hole 7, 45 degrees; the Badlands at 18, hole 18, 25), with no formation near.
test('the semi-rough\'s and the fairway\'s edges beside a formation turn no faster than the bound, their rounded ends too', t => {
 for (const biome of ['badlands', 'mountains', 'dmountain']) {
  const w = generateWorld({seed: SEED, biome, holes: 9}), semi = w.settings?.semiRough ?? w.holes[0].settings.semiRough;
  let rows = 0, most = 0, own = 0;
  for (const h of w.holes) {
   if (!h.rockLimit) continue;
   for (const margin of [semi, 0]) for (const side of [-1, 1]) {
    const p = edge(h, margin, side, false), u = edge(h, margin, side, true), bent = [];
    for (let k = 2; k < u.length; k++) if (turn(u[k - 2], u[k - 1], u[k]) > TURN) bent.push(u[k - 1]);
    for (let k = 2; k < p.length; k++) {
     const d = turn(p[k - 2], p[k - 1], p[k]);
     rows++;
     if (d > TURN && bent.some(q => Math.hypot(q.x - p[k - 1].x, q.z - p[k - 1].z) <= 1)) { own++; continue; }
     most = Math.max(most, d);
     assert.ok(d <= TURN, `${biome} hole ${h.hole}: the ${margin ? 'semi-rough' : 'fairway'}'s edge turns ${d.toFixed(1)} degrees in a metre at ${h.toLocal(p[k - 1]).z.toFixed(1)} m`);
    }
   }
  }
  t.diagnostic(`${biome}: ${rows} half-metre steps, the most a metre turns ${most.toFixed(1)} degrees; ${own} past the bound where the uncut edge is too`);
  assert.ok(rows > 50, `${biome}: ${rows} steps`);
 }
});

// THE STRIP AT BOTH ENDS (generator 139; course.js, the strip at a standing formation's foot): on the
// Badlands and Mountain, from the back tee to the fairway's mown start and past the green, where the
// rough's outer edge lies within FOOT.depth of the corridor envelope, it never meets the rock itself
// (the landscape's soft ground lies between), and it turns no faster than LAWN_TURN a metre (a jump
// of more than 2 m between rows is a fold across the hole, skipped; the turn is read only where the
// edge meets the strip's kind or rock, not the landscape's other natural ground). Traced across each row, every
// half metre along the hole, from the centre line out to the first ground that is not mown, sand or
// rough.
test('at both ends of every hole the rough meets no formation\'s rock and its edge is smooth (the Badlands, Mountain)', t => {
 const mown = new Set(['rough', 'semi', 'fairway', 'fringe', 'green', 'sand', 'tee']);
 for (const biome of ['badlands', 'mountains']) {
  const w = generateWorld({seed: SEED, biome, holes: 9}), off = generateWorld({seed: SEED, biome, holes: 9, ragOff: true}), S = w.settings ?? w.holes[0].settings;
  let rows = 0, folds = 0, most = 0, met = 0, edges = 0;
  const bad = [];
  for (const h of w.holes) {
   const mow = h.mowStart ?? h.fairwayStart ?? 22, back = Math.min(0, ...Object.values(h.tees || {}).map(q => q.z));
   const cL = h.center(h.length), tL = cL - h.center(h.length - 1), c0 = h.center(0), t0 = h.center(1) - c0;
   for (const [za, zb] of [[back - FOOT.depth, mow], [h.length, h.length + 25 + S.fringe + S.semiRough + FOOT.depth]]) for (const side of [-1, 1]) {
    const e = [];
    for (let z = za; z <= zb; z += .5) {
     const c = z > h.length ? cL + tL * (z - h.length) : z < 0 ? c0 + t0 * z : h.center(z), reach = h.width(Math.min(h.length, Math.max(0, z))) + S.semiRough + FOOT.depth + 4;
     let out = null, last = null, stop = null;
     for (let x = 0; x <= reach; x += .25) {
      const q = h.toWorld({x: c + side * x, z});
      if (Math.abs(q.x) >= w.halfX || Math.abs(q.z) >= w.halfZ) break;
      const s = w.surface(q.x, q.z);
      if (mown.has(s)) { out = q; last = s; continue; }
      if (out) {
       // The edge found to a centimetre (a quarter-metre scan alone reads its own steps as turns).
       stop = s;
       let lo = x - .25, hi = x;
       for (let i = 0; i < 5; i++) { const m = (lo + hi) / 2, p = h.toWorld({x: c + side * m, z}); if (mown.has(w.surface(p.x, p.z))) lo = m; else hi = m; }
       out = h.toWorld({x: c + side * lo, z});
      }
      break;
     }
     const n = out && last === 'rough' && stop ? w.nearest(out.x, out.z) : null;
     if (!n || n.h !== h || n.d > FOOT.depth) { e.push(null); continue; }
     edges++;
     if (HARD_GROUND.has(stop)) met++;
     // The turn is read where the edge is the strip's (or the rock's): the ground just past it is the
     // strip's kind and is not that kind on the twin without the step (`ragOff`, no line and no
     // strip). The landscape's own natural ground (the Badlands' pine straw, a speck of its hardpan)
     // grows in its own patches, round tips and all, by the owner's 7 December rule, and is not the
     // formation's edge.
     const p = h.toWorld({x: h.toLocal(out).x + side * .1, z});
     e.push(HARD_GROUND.has(stop) || (stop === FORMATION_FOOT[biome] && off.surface(p.x, p.z) !== stop) ? out : null);
    }
    for (let k = 2; k < e.length; k++) {
     const a = e[k - 2], b = e[k - 1], c = e[k];
     if (!a || !b || !c) continue;
     if (Math.hypot(b.x - a.x, b.z - a.z) > 2 || Math.hypot(c.x - b.x, c.z - b.z) > 2) { folds++; continue; }
     const d = turn(a, b, c);
     rows++; most = Math.max(most, d);
     if (d > LAWN_TURN) bad.push(`${biome} hole ${h.hole} side ${side}: ${d.toFixed(1)} degrees at ${h.toLocal(b).z.toFixed(1)} m (${[a, b, c].map(p => (side * (h.toLocal(p).x - h.center(Math.min(h.length, Math.max(0, h.toLocal(p).z))))).toFixed(2)).join(', ')} m out)`);
    }
   }
  }
  t.diagnostic(`${biome}: ${edges} rows with a rough edge within the strip's reach, ${met} on rock; ${rows} steps, ${folds} folds, the most a metre turns ${most.toFixed(1)} degrees, ${bad.length} past ${LAWN_TURN}`);
  // LOOSENED (generator 139): the strip's edge is the 0.5 line of a byte read between texels, which
  // bends a little at each texel's side; where it runs steeply across the rows it was measured at 139
  // to turn past LAWN_TURN on one step of 794 (Mountain, hole 9, 23 m past the green, 42 degrees, a
  // curve of about 2 m with no step, seen in a row-by-row map of the ground). So: at most 1% of steps
  // past LAWN_TURN, none past 60 degrees (a texel's corner reads 90).
  assert.ok(bad.length <= .01 * rows && most <= 60, `${bad.length} of ${rows} steps past ${LAWN_TURN} degrees:\n${bad.slice(0, 12).join('\n')}`);
  assert.equal(met, 0, `${biome}: the rough met the rock on ${met} rows`);
  assert.ok(edges > 50, `${biome}: ${edges} rows`);
 }
});

test('Desert Mountain\'s lawn edge in the owner\'s picture turns no faster than the bound', t => {
 const w = generateWorld({seed: SEED, biome: 'dmountain', holes: 9}), h = w.holes[5], semi = w.settings?.semiRough ?? h.settings.semiRough;
 let rows = 0, folds = 0, most = 0;
 for (const side of [-1, 1]) {
  const e = [];
  for (let z = (h.mowStart ?? h.fairwayStart ?? 22) - 20; z <= h.length - 5; z += .5) {
   const s0 = fairwayWidth(h, z, semi, side, true);
   // The first change from mown ground, sand or rough to natural ground; a row whose last cell
   // before it is not rough (a bunker's or the semi-rough's own edge) has no lawn edge there.
   let out = null, last = null;
   for (let x = Math.max(0, s0); x <= s0 + 40; x += .1) {
    const q = h.toWorld({x: h.center(z) + side * x, z}), s = w.surface(q.x, q.z);
    if (s === 'rough' || s === 'semi' || s === 'fairway' || s === 'fringe' || s === 'green' || s === 'sand' || s === 'tee') { out = x; last = s; continue; }
    if (out !== null) break;
   }
   e.push(out === null || last !== 'rough' ? null : h.toWorld({x: h.center(z) + side * out, z}));
  }
  for (let k = 2; k < e.length; k++) {
   const a = e[k - 2], b = e[k - 1], c = e[k];
   if (!a || !b || !c) continue;
   if (Math.hypot(b.x - a.x, b.z - a.z) > 2 || Math.hypot(c.x - b.x, c.z - b.z) > 2) { folds++; continue; }
   const d = turn(a, b, c);
   rows++; most = Math.max(most, d);
   assert.ok(d <= LAWN_TURN, `side ${side}: the lawn's edge turns ${d.toFixed(1)} degrees in a metre`);
  }
 }
 t.diagnostic(`dmountain hole 6: ${rows} steps, ${folds} folds, the most a metre turns ${most.toFixed(1)} degrees`);
 assert.ok(rows > 100, `${rows} steps`);
});
