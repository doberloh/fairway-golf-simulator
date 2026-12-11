// A BUNKER'S FORM (piece 6, part 4, step 4; generator 146; docs/studies part-4-plan section 3.3).
// Pure: no DOM, no three.js. course.js `generateCourse` hands each bunker it has sited here, with
// its own stream (`':bunker-shape:'` + hole), and gets back the same object with a kind, its size,
// its turn and bend, a fourth wave and how deep it is dug (`dig`, metres below the lowest rim
// point; course.js sets `depth` from it where the floor is laid). The outline itself is outline.js's.
//
// The kinds, every number PLACED (sizes are half-axes, metres; x the bunker's long axis):
//  - pot: small, round and deep -- 4.4 to 5.4 m across, dug 1.5 to 2 m. The links and the prairie.
//  - oval: today's bunker, turned to play (its old along-the-hole axis kept along it).
//  - crescent: greenside only, 16 to 26 m long, 8 to 11 m wide, and bent round the green it guards (bend 1 / its distance from
//    the green's centre, so it hugs a circle concentric with the green). Parkland.
//  - finger: 18 to 30 m long, 9 to 14 m wide, with a fourth wave for lobes, slightly bent. Parkland.
//  - waste: 22 to 36 m long, 12 to 19 m wide, low, ragged (a fourth wave and a stronger third), dug only 0.3 to 0.5 m. The
//    deserts and the sandhills.
// A landscape's `bunkers` record (biomes.js) weights them; a fairway bunker never draws a
// crescent (its weight goes to the oval). `bunkerShape` 0 gives ovals everywhere, still turned.
// The fit: the tightest bend of the edge is held at or over BUNKER_BEND_FLOOR and the outline kept
// star-shaped (outline.js hazardBend), the waves and bend shrunk first, then the short axis widened.
import {hazardBend,hazardBendCap,HAZARD_SHAPE} from './outline.js';

export const BUNKER_KINDS = ['pot', 'oval', 'crescent', 'finger', 'waste'];
export const BUNKER_BEND_FLOOR = 2.05;
export const BUNKER_MIX_DEFAULT = {oval: 4, crescent: 3, finger: 2};
const DIG = 1.05;

// The kind, from one draw.
export function bunkerKind(mix, greenSide, u) {
 const w = {...(mix || BUNKER_MIX_DEFAULT)};
 if (!greenSide) { w.oval = (w.oval || 0) + (w.crescent || 0); w.crescent = 0; }
 const total = BUNKER_KINDS.reduce((a, k) => a + (w[k] || 0), 0);
 if (!(total > 0)) return 'oval';
 let t = u * total;
 for (const k of BUNKER_KINDS) { t -= w[k] || 0; if (t < 0) return k; }
 return 'oval';
}

// Shape `b` (x, z, rx across, rz along, phase, wave2, wave3 as course.js drew them) in place.
// `turn`: the long axis's direction in the hole's frame; `greenDist`: a greenside bunker's distance
// from the green's centre (its bend); `shape` the bunkerShape setting (0 to 100); `rand` the
// bunker-shape stream, drawn exactly six times whatever the kind.
export function bunkerForm(b, {mix, greenSide, turn, greenDist, shape, rand}) {
 const d = [rand(), rand(), rand(), rand(), rand(), rand()];
 const kind = shape > 0 ? bunkerKind(mix, greenSide, d[0]) : 'oval';
 const lobes = Math.min(1, shape / 30);
 b.kind = kind;
 b.turn = turn;
 b.dig = DIG;
 if (kind === 'pot') {
  const r = 2.2 + d[1] * .5;
  b.rx = r * (1 + d[2] * .06); b.rz = r;
  b.wave2 *= .3; b.wave3 *= .3;
  b.dig = 1.5 + d[3] * .5;
 } else if (kind === 'oval') {
  // The old along-the-hole axis lies along the hole (or round the green), the old across one across.
  const along = b.rz, across = b.rx;
  b.rx = along; b.rz = across;
 } else if (kind === 'crescent') {
  b.rx = 8 + d[1] * 5; b.rz = 4 + d[2] * 1.6;
  b.wave2 *= .5;
  b.bend = greenDist > 0 ? 1 / greenDist : 0;
 } else if (kind === 'finger') {
  b.rx = 9 + d[1] * 6; b.rz = 4.5 + d[2] * 2.5;
  b.wave4 = (.05 + d[3] * .06) * lobes;
  b.bend = (d[4] - .5) / 30;
 } else {
  b.rx = 11 + d[1] * 7; b.rz = 6 + d[2] * 3.5;
  b.wave3 = Math.min(.2, b.wave3 * 1.3);
  b.wave4 = (.06 + d[3] * .06) * lobes;
  b.bend = (d[4] - .5) / 40;
  b.dig = .3 + d[5] * .2;
 }
 if (b.wave4) b.wave4 = Math.max(-HAZARD_SHAPE.w4max, Math.min(HAZARD_SHAPE.w4max, b.wave4));
 fitBunker(b);
 return b;
}

// Hold the bend floor and the star shape, and the bend under the skip bound's cap.
export function fitBunker(b) {
 const capBend = () => { if (b.bend) { const c = hazardBendCap(b); if (Math.abs(b.bend) > c) b.bend = Math.sign(b.bend) * c; } };
 capBend();
 for (let i = 0; i < 24; i++) {
  const m = hazardBend(b, 360);
  if (m.tightest >= BUNKER_BEND_FLOOR && m.star) break;
  if (i < 12) { b.wave2 *= .8; b.wave3 *= .8; if (b.wave4) b.wave4 *= .8; if (b.bend && b.kind !== 'crescent') b.bend *= .8; }
  else { b.rz = Math.min(b.rx, b.rz * 1.08); if (b.rz >= b.rx) b.rx *= 1.04; }
  capBend();
 }
 if (!b.bend) delete b.bend;
 if (!b.wave4) delete b.wave4;
 return b;
}
