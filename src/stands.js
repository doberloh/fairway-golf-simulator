// UNCLEARED STANDS (the cartoon overhaul, 25 October 2026; the owner's
// addendum: "parts of the course THICK brush or forest, like on the perimeter
// of courses where forest wasn't fully cleared").
//
// A course is cut out of the country it sits in. Until now every landscape
// planted one even scatter of trees over the whole property, thinning to
// nothing about 135 m from the holes -- an orchard on bare hills. A biome's
// `stands` record now says where the ground was never cleared:
//
//  THE RIM: everything more than `edge` metres outside the corridors (give or
//  take `wobble`, so the line wanders as a cleared edge does), rising over
//  `ramp` metres from scattered to closed.
//
//  PATCHES: woods left standing between the holes, where a broad noise field
//  passes `patch` (the share of the country they cover) -- never nearer the
//  corridors than `near`.
//
// Inside, trees are planted from a jittered grid every `spacing` metres, so a
// stand is dense and even the way a real one is, with crowns allowed to
// overlap more (`share`) than the open scatter's. `plants` names the stand's
// own mix where it differs from the biome's (a links' gorse thickets, a
// desert's mesquite bosque); otherwise it is the biome's trees.
//
// Seeded from the course's seed with salts of its own (landforms.js `saltOf`),
// drawing nothing from any generator stream, so nothing else on the course is
// decided differently because of it -- what the new trees themselves stand on
// or shade aside. EVERY NUMBER IN THE STAND RECORDS IS PLACED (RESEARCH, *The
// overhaul's stands*). Pure: no three.js, no DOM.
import {fbm, hash, saltOf} from './landforms.js';

const smooth = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };

// The stand for a biome record, or null. `at(x, z, d)` is how much of a stand
// the point is in, 0..1, where `d` is nearest().d (signed metres outside the
// corridor envelope); a tree is planted where it is at least one half.
export function standsOf(bio, seed) {
 const o = bio.stands;
 if (!o) return null;
 const sEdge = saltOf(seed, 'stand-edge'), sPatch = saltOf(seed, 'stand-patch');
 const at = (x, z, d) => {
  const edge = o.edge + o.wobble * (fbm(x / 170, z / 170, sEdge) * 2 - 1);
  const rim = smooth(edge, edge + o.ramp, d);
  if (!o.patch || rim >= 1) return rim;
  // fbm sits near 0.5 with a spread of about +-0.2; the threshold below gives
  // roughly `patch` of the country, measured (RESEARCH).
  const cut = .5 + .42 * (.5 - o.patch), n = fbm(x / o.scale, z / o.scale, sPatch, 4);
  return Math.max(rim, smooth(cut - .03, cut + .03, n) * smooth(o.near, o.near + 25, d));
 };
 return {...o, at};
}

// WOODS SET BY THE LAND (piece 6, part 2, step 1; generator 131; the owner, 6 December 2026: "you
// can still see 'hole corridors' on our courses ... That needs to go away entirely"). The rim above
// ran parallel to every hole 45 to 95 m out, and from the air it was a wall that traced the routing.
// On every course that is not the range (all of them land first since part 1) the woods now stand
// where the COUNTRY and the LAND say, and the distance to a hole enters only as a clearance from play
// (course.js plants by `settleStands`; `standsOf` above is still the record, its `at` the rim):
//
//  WHERE: a score at each place, the higher the more a wood belongs there --
//   the country's own cover (surround.js `coverField`, the far woods' pattern, so the woods inside
//   the property join the woods outside it), broad drifts and clearings (the patches' own noise,
//   `scale`), finer clumps for ragged edges and singles, the land's hollows and valley sides (how far
//   a place lies below the ground `ring` m round it; crests stay open), and the land's own say where
//   it already keeps trees off (`treeKeep`: Mountain's massif, the Badlands' formations, a marsh).
//  CLEARANCE: no stand tree nearer play than `clearMin` m (25, the tested minimum; course.js hands in
//   the generation setting `woodsSetback` in its place, schema 52, whose default is this), and that distance
//   itself wanders by a noise of long wavelength (`clearScale` 140 m, two octaves) up to `clearMin +
//   clearSpan` m, so the woods come in close in places and stand far back in others.
//  HOW MANY: the same sites the rim would have planted, counted on this course (`standCut`): the
//   score's cut is set so that as many sites pass as passed the rim, times `count` (one number for
//   every landscape: trees nearer play lose more to the tee fans and the greens' keep-out) and the
//   record's own `fill` where a landscape loses more than most (Classic Parkland's dense scatter).
//  THE LINE: the score leans toward woods near the property line, easing out over a wandering
//   `line` m (edge-woods.js measures the course's woods in a 45 m strip there and carries them on
//   past it), so the woods outside close in at the line. (Round one kept the old rim in a strip at
//   the line; its inner edge ran dead straight beside it, and it went.)
//
// Pure: a function of the seed and the place, through the fields the course hands it.
// EVERY NUMBER HERE IS PLACED (RESEARCH, *Woods set by the land*).
export const STAND_FIELD = {
 clearMin: 25, clearSpan: 75, clearScale: 140, clearFrom: .62, clearTo: .72, clearJitter: 5, jitterScale: 35, ramp: 12,
 line: 60, lineWobble: 25, lineScale: 150,
 ring: 60, relief: 6, cell: 20, clumpScale: 55,
 weights: {cover: 1.5, drift: .8, clump: .45, hollow: .4, keep: .6, ramp: 0, line: 1},
 count: 1.03,
};

// Six ways round a point, as literals (no sin or cos: the same bits in every browser engine).
const RING = [[1, 0], [.5, .8660254037844386], [-.5, .8660254037844386], [-1, 0], [-.5, -.8660254037844386], [.5, -.8660254037844386]];

// The field for a stand record on a course: {clearance(x, z), lineShare(x, z), score(x, z),
// free(x, z, d)}. `ctx`: {halfX, halfZ} the property, `cover(x, z)` the country's cover 0..1 (or
// null: all wooded), `height(x, z)` the ground (or null: no hollows), `keep(x, z)` the land's
// treeKeep (or null). `free` is the score of a place away from the line, -Infinity inside the
// clearance.
export function landStandField(stands, seed, ctx, o = STAND_FIELD) {
 const {halfX, halfZ, cover = null, height = null, keep = null} = ctx, W = o.weights;
 const sPatch = saltOf(seed, 'stand-patch'), sClear = saltOf(seed, 'stand-clear'), sJit = saltOf(seed, 'stand-jitter'), sClump = saltOf(seed, 'stand-clump'), sLine = saltOf(seed, 'stand-line');
 const scale = stands.scale ?? 240, n1 = v => Math.max(-1, Math.min(1, (v - .5) / .2));
 const clearance = (x, z) => o.clearMin + o.clearSpan * smooth(o.clearFrom, o.clearTo, fbm(x / o.clearScale, z / o.clearScale, sClear, 2)) + o.clearJitter * fbm(x / o.jitterScale, z / o.jitterScale, sJit, 2);
 // How much of the property line's woods a place has: 1 at the line, easing to none `line` m in
 // (give or take `lineWobble`). A lean in the score, not a strip of its own: the strip's inner edge
 // ran dead straight beside the line (round one, the Pacific Northwest's west side).
 const lineShare = (x, z) => 1 - smooth(0, o.line + o.lineWobble * n1(fbm(x / o.lineScale, z / o.lineScale, sLine, 2)), Math.min(halfX - Math.abs(x), halfZ - Math.abs(z)));
 // The hollows, asked at the corners of `cell` m squares, once each, and blended between.
 const corners = new Map(), C = o.cell;
 const corner = (i, j) => {
  const k = i * 131071 + j;
  let v = corners.get(k);
  if (v === undefined) {
   const x = i * C, z = j * C, h0 = height(x, z);
   let m = 0;
   for (const [ux, uz] of RING) m += height(x + o.ring * ux, z + o.ring * uz);
   // A rational squash, not tanh: every engine must give the same bits, or a tree moves between
   // two players in one room.
   const r = (m / 6 - h0) / o.relief;
   v = r / (1 + Math.abs(r));
   corners.set(k, v);
  }
  return v;
 };
 const hollow = height ? (x, z) => {
  const fx = x / C, fz = z / C, i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j;
  const a = corner(i, j), b = corner(i + 1, j), c = corner(i, j + 1), e = corner(i + 1, j + 1);
  const top = a + (b - a) * tx, bottom = c + (e - c) * tx;
  return top + (bottom - top) * tz;
 } : () => 0;
 const score = (x, z) => W.cover * (cover ? cover(x, z) : 1) + W.drift * n1(fbm(x / scale, z / scale, sPatch, 4))
  + W.clump * n1(fbm(x / o.clumpScale, z / o.clumpScale, sClump, 2)) + W.hollow * hollow(x, z) + W.keep * ((keep ? keep(x, z) : 1) - 1) + W.line * lineShare(x, z);
 const free = (x, z, d) => { const c = clearance(x, z); return d < c ? -Infinity : score(x, z) - W.ramp * (1 - smooth(c, c + o.ramp, d)); };
 return {clearance, lineShare, score, free};
}

// The cut on `free` that lets `want` of the `values` (the free scores of the sites that may hold a
// tree) through: every one when they are fewer, none when nothing is wanted.
export function standCut(values, want) {
 if (want <= 0 || !values.length) return Infinity;
 const v = Float64Array.from(values).sort();
 return want >= v.length ? -Infinity : v[v.length - want];
}

// The course's stand: the record with `at(x, z, d)` now the field's (1 in a wood, 0 out), the rim
// kept as `rim`.
export function settleStands(stands, field, cut) {
 const at = (x, z, d) => { const f = field.free(x, z, d); return f > -Infinity && f >= cut ? 1 : 0; };
 return {...stands, rim: stands.at, field, cut, at};
}

// The places a stand tree may grow: one per grid cell, jittered within it,
// with its own uniform numbers for the species, size and shade -- hashed, not
// drawn, so the sites are the seed's alone.
export function standSites(stands, halfX, halfZ, seed, what = 'stand-site') {
 const s = stands.spacing, salt = saltOf(seed, what), out = [];
 const nx = Math.ceil(halfX * 2 / s), nz = Math.ceil(halfZ * 2 / s);
 for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
  const u = k => hash(i, j, salt + k * 7919);
  const x = -halfX + (i + .1 + .8 * u(0)) * s, z = -halfZ + (j + .1 + .8 * u(1)) * s;
  if (x > halfX || z > halfZ) continue;  // the last row and column overhang the property
  out.push({x, z, pick: u(2), a: u(3), b: u(4), shade: u(5)});
 }
 return out;
}

// A weighted choice from `[[kind, weight, heightScale?], ...]` by a uniform
// number, as course.js `pick` chooses from a stream.
export function choose(plants, u) {
 const total = plants.reduce((n, [, f]) => n + f, 0);
 let r = u * total;
 for (const [k, f] of plants) { r -= f; if (r <= 0) return k; }
 return plants[plants.length - 1][0];
}
