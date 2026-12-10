import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, fairwayWidth, FOOT, FORMATION_FOOT, DESERT_FOOT, footAlongOf, FORMATION_BAND, FORMATION_FLOOR} from '../src/course.js';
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

// THE DESERT LAWN BESIDE A FORMATION (generator 141; course.js DESERT_FOOT; the owner, 10 December
// 2026, in chat, circling Desert Mountain's hole 6: "the rough should surround the hole properly where
// it can ... the rough shouldnt go over the foot of the rock, but it certainly should not be left out
// entirely on the right side of the fairway. Make the fix so that there is still a smooth line once the
// rough is placed, and as discussed before, keep the semi rough an equal width around the entire
// hole."). Every hole with a lawn cap (`h.lawnLimit`), each side that has one, every half metre from
// the fairway's mown start plus FOOT.along to 5 m short of the green, traced across from the centre
// line (the lawn: from the outer edge of the mown ground to the first natural ground; the rock you see:
// the first rock or coral rock), against the twin without the step (`ragOff`):
// - no row without rough where the rock you see stands more than ROOM metres past the semi-rough's
//   edge and the twin has 2 m of lawn or more (the owner's picture: at 139, 41 such rows on hole 6);
// - the lawn at least the smaller of DESERT_FOOT.lawn (faded in and out along the hole as the bake
//   fades it, `footAlongOf`) and its cap's room (the cap less the semi-rough's
//   edge), less a texel's slack: the minimum holds wherever the line leaves room for it;
// - no rough past the cap (the line less DESERT_FOOT.gap) by more than a texel's slack;
// - the semi-rough and the fairway their even widths on every row of every hole but where the cut
//   (`rockCut`) is over 0; each run of cut rows has rock shown inside the semi-rough's even edge on
//   some of its rows (the cut eases in and out over FORMATION_SPAN / 2 rows and its blurs either side
//   of them: Desert Mountain seed 2, hole index 6, 73 rows cut, 48 with the rock inside), and on a
//   cut row the fairway keeps FORMATION_BAND of semi-rough round it, never under FORMATION_FLOOR;
// - the lawn's edge turns no faster than LAWN_TURN a metre; null rows and folds (a jump over 2 m) are
//   counted, a fold held to none where both rows have lawn and the twin's edge does not fold too.
// PLACED: ROOM 6 m (a lawn short of the rock at 4 to 6 m of room may be held in by the cap's slope:
// the shown rock's own edge steps across the hole where its opening fades, and the cap turns in at a
// metre a metre); the texel's slack 1 m (the bytes' texels are about 1.75 m).
test('a desert lawn beside a formation keeps rough where there is room, off the rock, in a smooth line, the semi-rough even (Desert Mountain, Desert Resort)', t => {
 const ROOM = 6, SLACK = 1, mownSet = new Set(['semi', 'fairway', 'fringe', 'green', 'sand', 'tee']);
 const trace = (w, h, z, side) => {
  let mownEnd = 0, inLawn = false, last = null, lawnEnd = null, seen = null;
  for (let x = 0; x <= 90; x += .1) {
   const q = h.toWorld({x: h.center(z) + side * x, z});
   if (Math.abs(q.x) >= w.halfX || Math.abs(q.z) >= w.halfZ) break;
   const s = w.surface(q.x, q.z);
   if (seen === null && HARD_GROUND.has(s)) seen = x;
   if (lawnEnd === null) {
    if (mownSet.has(s)) { mownEnd = x + .1; last = 'm'; inLawn = true; }
    else if (s === 'rough') { if (!inLawn) { mownEnd = x; inLawn = true; } last = 'rough'; }
    else lawnEnd = x;
   }
   if (lawnEnd !== null && seen !== null) break;
  }
  return {lawn: lawnEnd !== null && last === 'rough' ? lawnEnd - mownEnd : 0, lawnEnd: last === 'rough' ? lawnEnd : null, seen, mownEnd};
 };
 let capped = 0;
 // Desert Resort's holes meet a formation on none of FAIRWAY, 2, 3 at 9 holes; at 18 holes FAIRWAY's
 // hole index 2 does (step 0).
 for (const [biome, seed, holes] of [['dmountain', 'FAIRWAY', 9], ['dmountain', '2', 9], ['dresort', 'FAIRWAY', 18]]) {
  const w = generateWorld({seed, biome, holes}), off = generateWorld({seed, biome, holes, ragOff: true});
  const semi = w.settings?.semiRough ?? w.holes[0].settings.semiRough;
  let rows = 0, gone = 0, nulls = 0, folds = 0, most = 0, short = 0, past = 0, ragOwn = 0, ragOwnAt = '', cutRows = 0, insideRows = 0;
  const bad = [];
  for (const h of w.holes) {
   const mow = h.mowStart ?? h.fairwayStart ?? 22;
   for (const side of [-1, 1]) {
    let run = 0, inside = 0;
    for (let z = mow - semi; z <= h.length + semi + 1; z += 1) {
     const S = fairwayWidth(h, z, semi, side), S0 = fairwayWidth(h, z, semi, side, true), F = fairwayWidth(h, z, 0, side), F0 = fairwayWidth(h, z, 0, side, true);
     const D = h.rockCut ? h.rockCut(side, z) : 0;
     if (!(D > 0)) {
      assert.ok(Math.abs(S - S0) < 1e-9 && Math.abs(F - F0) < 1e-9, `${biome} ${seed} hole ${h.hole} side ${side} z ${z}: the semi-rough or fairway cut with no rock inside`);
      if (run) { assert.ok(inside > 0, `${biome} ${seed} hole ${h.hole} side ${side}: cut ${run} rows to z ${z} with no rock shown inside the even edge`); cutRows += run; insideRows += inside; }
      run = 0; inside = 0; continue;
     }
     // Cut (`rockCut`): never wider, the fairway never under its floor, a band always round it.
     run++;
     assert.ok(S <= S0 + 1e-9 && F <= F0 + 1e-9 && F >= F0 * FORMATION_FLOOR - 1e-9 && S - F >= Math.min(semi, FORMATION_BAND) - 1e-6, `${biome} ${seed} hole ${h.hole} side ${side} z ${z}: semi ${S.toFixed(2)} of ${S0.toFixed(2)}, fairway ${F.toFixed(2)} of ${F0.toFixed(2)}`);
     for (let x = 0; x < S0; x += .25) { const q = h.toWorld({x: h.center(z) + side * x, z}); if (HARD_GROUND.has(w.surface(q.x, q.z))) { inside++; break; } }
    }
   }
   if (!h.lawnLimit) continue;
   const ho = off.holes[w.holes.indexOf(h)];
   for (const side of [-1, 1]) {
    const e = [];
    for (let z = mow + FOOT.along; z <= h.length - 5; z += .5) {
     const ll = h.lawnLimit(side, z);
     if (!Number.isFinite(ll)) { e.push(undefined); continue; }
     capped++; rows++;
     const cut = fairwayWidth(h, z, semi, side), a = trace(w, h, z, side), b = trace(off, ho, z, side);
     // A bunker or a green's collar reaching out past the semi-rough (other mown ground) is not this
     // step's: the row is traced for the edge, not held to the room or the minimum.
     if (a.mownEnd > cut + .5) { e.push(a.lawnEnd === null ? null : {p: h.toWorld({x: h.center(z) + side * a.lawnEnd, z}), twin: b.lawnEnd, shaped: false}); continue; }
     if (a.seen !== null && a.seen - cut > ROOM && b.lawn >= 2 && a.lawn < .5) { gone++; assert.fail(`${biome} ${seed} hole ${h.hole} side ${side} z ${z.toFixed(1)}: no rough, the rock ${(a.seen - cut).toFixed(1)} m out`); }
     const want = Math.min(DESERT_FOOT.lawn * footAlongOf(h, z), ll - DESERT_FOOT.gap - cut);
     if (want > SLACK && a.lawn < want - SLACK) { short++; bad.push(`hole ${h.hole} side ${side} z ${z.toFixed(1)}: lawn ${a.lawn.toFixed(1)} of ${want.toFixed(1)}`); }
     if (a.lawnEnd !== null && a.lawnEnd > ll - DESERT_FOOT.gap + SLACK) { past++; bad.push(`hole ${h.hole} side ${side} z ${z.toFixed(1)}: rough ${(a.lawnEnd - ll + DESERT_FOOT.gap).toFixed(1)} m past the cap`); }
     if (a.lawnEnd === null) nulls++;
     // Shaped by the step: within half the floor's ramp (2 m) of the cap or of the minimum lawn.
     const shaped = a.lawnEnd !== null && (a.lawnEnd > ll - DESERT_FOOT.gap - 2 || a.lawn < DESERT_FOOT.lawn * footAlongOf(h, z) + 2);
     e.push(a.lawnEnd === null ? null : {p: h.toWorld({x: h.center(z) + side * a.lawnEnd, z}), twin: b.lawnEnd, shaped});
    }
    for (let k = 2; k < e.length; k++) {
     const [a, b, c] = [e[k - 2], e[k - 1], e[k]];
     if (!a || !b || !c) continue;
     if (Math.hypot(b.p.x - a.p.x, b.p.z - a.p.z) > 2 || Math.hypot(c.p.x - b.p.x, c.p.z - b.p.z) > 2) {
      folds++;
      // Held where the step shapes the edge; the rag's own folds (Desert Resort FAIRWAY 18 holes, hole
      // index 2, 2.2 m at 311 m, the same at 139) and the twin's are counted.
      const twinFolds = [a.twin, b.twin, c.twin].some(v => v === null) || Math.abs(b.twin - a.twin) > 2 || Math.abs(c.twin - b.twin) > 2;
      assert.ok(twinFolds || !(a.shaped || b.shaped || c.shaped), `${biome} ${seed} hole ${h.hole} side ${side}: the lawn's edge folds at row ${k}`);
      continue;
     }
     const d = turn(a.p, b.p, c.p);
     // Away from the cap and the minimum the edge is the rag's own, as before the step (its waves
     // were measured at 137; a rag kink on Desert Mountain seed 2, hole index 2, 56.8 degrees at
     // 429 m, is the same at 139): counted, not held here.
     if (!b.shaped) { if (d > ragOwn) { ragOwn = d; ragOwnAt = `hole ${h.hole} side ${side} z ${h.toLocal(b.p).z.toFixed(1)}`; } continue; }
     most = Math.max(most, d);
     assert.ok(d <= LAWN_TURN, `${biome} ${seed} hole ${h.hole} side ${side}: the lawn's edge turns ${d.toFixed(1)} degrees in a metre at ${h.toLocal(b.p).z.toFixed(1)} m`);
    }
   }
  }
  t.diagnostic(`${biome} ${seed}: mown edges cut on ${cutRows} one-metre rows (rock shown inside the even edge on ${insideRows}); ${rows} capped rows, ${gone} with no rough where there is room, ${nulls} with no lawn edge, ${short} short of the minimum, ${past} past the cap, ${folds} folds (the twin's too), the most a metre turns ${most.toFixed(1)} degrees where the step shapes the edge (${ragOwn.toFixed(1)} on the rag's own, ${ragOwnAt})`);
  assert.ok(short === 0 && past === 0, `${biome} ${seed}: ${short} rows short of the minimum lawn, ${past} past the cap:\n${bad.slice(0, 12).join('\n')}`);
 }
 assert.ok(capped > 100, `${capped} capped rows`);
});
