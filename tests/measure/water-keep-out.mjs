// What tests/water-keep-out.test.mjs reads from each course, measured on the
// thread that built it (worlds.mjs `measured`). Each block is the loop its
// test ran over the worlds, answering in numbers instead of asserting.
import {ovalRadius, fairwayWidth, landingCore, outsideLandingCore} from '../../src/course.js';

// How far a pond reaches into its hole's fairway (`reach`, metres past the
// fairway edge), and whether its water lies across the line (`far`): an
// outline point on the far side of the centre line, past half that side's
// fairway width.
// THE FAR SIDE IS THE POND'S OWN `side` (6 December 2026, piece 6 step 6,
// generator 106). It was the side of the pond's centre x from the centre line
// at each outline point's z, and a bending line swings past that x: on the
// land-first holes three ponds 184 m long beside a 45 degree bend (seed S1,
// hole 1, on Desert Mountain and both Parkland keys) read as crossing while
// none of their water was on the far side. Judged by `side`, 0 of 142 ponds
// cross and none has water on the far half of a fairway. A pond with no
// `side` (none is made so today) falls back to its centre at its own z.
// tests/water-keep-out.test.mjs proves this still catches a pond across a line.
export function pondCrossing(h, p) {
 let reach = -Infinity, far = false;
 const own = p.side || Math.sign(p.x - h.center(Math.min(h.length, Math.max(0, p.z)))) || 1;
 for (let i = 0; i < 96; i++) {
  const e = ovalRadius(p, i * Math.PI / 48), x = p.x + e.x, z = p.z + e.z;
  if (z < 0 || z > h.length) continue;
  const off = x - h.center(z), side = Math.sign(off) || 1, half = fairwayWidth(h, z, 0, side);
  if (!half) continue;
  reach = Math.max(reach, half - Math.abs(off));
  if (Math.sign(off) !== own && Math.abs(off) > half * .5) far = true;
 }
 return {reach, far};
}

export function measure(w) {
 const m = {};
 // No channel runs over a green.
 m.holes = 0; m.greenWorst = Infinity;
 for (const h of w.holes) {
  m.holes++;
  const g = h.worldGreen ?? h.worldPin, radius = h.greenSize * Math.max(1, h.greenAspect);
  for (const st of w.streams.streams) for (const p of st.points)
   m.greenWorst = Math.min(m.greenWorst, Math.hypot(p.x - g.x, p.z - g.z) - p.width * .5 - radius);
 }
 // No channel crosses a playing corridor.
 m.inside = 0; m.channels = 0;
 for (const st of w.streams.streams) {
  m.channels++;
  for (const p of st.points) for (const h of w.holes) {
   const q = h.toLocal(p);
   if (q.z < 0 || q.z > h.length) continue;
   const off = q.x - h.center(q.z), half = fairwayWidth(h, q.z, 0, Math.sign(off) || 1);
   if (half && Math.abs(off) < half + p.width * .5) m.inside++;
  }
 }
 // No channel runs into standing water it did not create.
 m.pondWorst = Infinity; m.bodies = 0;
 for (const h of w.holes) for (const p of h.ponds) {
  if (p.sink) continue;
  m.bodies++;
  const edge = Array.from({length: 48}, (_, i) => {
   const e = ovalRadius(p, i * Math.PI / 24);
   return h.toWorld({x: p.x + e.x, z: p.z + e.z});
  });
  for (const st of w.streams.streams) for (const q of st.points) for (const v of edge)
   m.pondWorst = Math.min(m.pondWorst, Math.hypot(q.x - v.x, q.z - v.z) - q.width * .5);
 }
 // A pond bites into a fairway but never crosses one.
 m.crossed = 0; m.bit = 0; m.total = 0; m.deepest = 0;
 for (const h of w.holes) for (const p of h.ponds) {
  if (p.sink) continue;
  m.total++;
  const {reach, far} = pondCrossing(h, p);
  if (reach > 0) { m.bit++; m.deepest = Math.max(m.deepest, reach); }
  if (far) m.crossed++;
 }
 // On a land-first hole (one with landing patches): the least distance of any ordinary pond's
 // water outside its own hole's landing cores (course.js `landingCore`, `outsideLandingCore`), and
 // how many ponds that is over. Infinity where the course has none (generator 108). A hole whose
 // fairway is shared with a neighbour (`sharedFairway`, Seaside) is left out and counted: sharing
 // widens it after its ponds were sited, and a core's width is the hole's wider half on both sides,
 // so a core can reach a pond there (TODO.md, *Fairway 1.0*, piece 6).
 m.coreGap = Infinity; m.coreChecked = 0; m.coreShared = 0;
 for (const h of w.holes) {
  if (!h.patches?.length) continue;
  if (h.sharedFairway) { m.coreShared += h.ponds.filter(p => !p.sink && !p.large).length; continue; }
  const cores = h.patches.map(p => landingCore(h, p));
  for (const p of h.ponds) {
   if (p.sink || p.large) continue;
   m.coreChecked++;
   for (let i = 0; i < 48; i++) {
    const e = ovalRadius(p, i * Math.PI / 24), q = h.toWorld({x: p.x + e.x, z: p.z + e.z});
    for (const t of cores) m.coreGap = Math.min(m.coreGap, outsideLandingCore(t, q.x, q.z));
   }
  }
 }
 // A channel that ends in a hollow ends in a real pond: what each terminal
 // pond fails of an ordinary pond's checks, by name.
 const made = w.holes.flatMap(h => h.ponds.filter(p => p.sink).map(p => ({h, p})));
 m.made = made.length;
 m.sinks = w.streams.streams.filter(st => st.end === 'sink').length;
 m.terminalFaults = [];
 for (const {h, p} of made) {
  if (!(p.level !== undefined && p.shoreWidth > 0 && p.reachX > 0 && p.banks.length === 257)) m.terminalFaults.push('missing an ordinary pond\'s fit');
  const c = h.toWorld(p);
  if (w.surface(c.x, c.z) !== 'water') m.terminalFaults.push('a terminal pond must play as water');
  if (!(w.height(c.x, c.z) < p.level - .2)) m.terminalFaults.push('a terminal pond must have a basin under it');
  if (!(h.ponds.length <= 4)) m.terminalFaults.push('the per-hole atlas limit still holds');
 }
 return m;
}
