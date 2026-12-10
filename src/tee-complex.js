// TEE COMPLEXES (piece 6, part 3, step 2; generator 138). Pure: no DOM, no three.js.
//
// The owner, 6 December 2026: "real courses have things like combined tees tiered tees. Etc. our
// tees can also sometimes end up on massive hills. I think they need a complete re work"; and on the
// work page, 9 December 2026, asked how big: "A: Real size, about three times today's". Until
// generator 137 every hole had three pads of 6 by 7.2 m, about 127 m2 of teeing ground a hole.
//
// From what is known before the land is shaped -- the hole's par and length, its sets' plan places
// (course-plan.js `holeLine`, in the hole's own frame: z down the line, x across it), how much the
// land rises over the first stretch of the line, and the landscape's `tees` record (biomes.js) --
// this decides the hole's teeing ground: one of five kinds, and its pads (centre, half-width,
// half-length, corner, which sets stand on each, the gap kept to the pad in front, a step in height
// for a tiered one) and where each set's marker stands on them.
//
// THE KINDS (docs/studies PIECE-6-RESEARCH section 1; Brauer 2006 and 2012, Hanse, Tucker 2009):
// - separate: one pad a set, as before, larger (flat ground; the deserts' only kind);
// - combined: the back set alone, the other two on one long pad (flat ground, short par 4s);
// - runway: one long pad for every set (par 3s, mostly);
// - tiered: a pad a set, in line, a short bank between collars, each `step` m above or below the one behind it in
//   the way the land goes (a rise or fall of more than TEE_COMPLEX.tierRise m). The step is DATA in
//   this step: the levels are still the siting's (course.js), which step 3 changes;
// - freeform: a pad a set with corners rounded almost to an oval, pressed low (Seaside Links and
//   the Prairie; the lowness is step 3's, with the lift caps).
//
// Its own stream (the caller passes `random(seed+':tee-complex:'+hole)`), three draws a hole always,
// so no draw of any other stream moves and a hole's complex never depends on another's.
//
// Every number in TEE_COMPLEX is PLACED (RESEARCH, *Part 3, the tees: complexes*), the areas from
// Tucker 2009's and Brauer's figures for a teeing ground (about 400 m2 a par 4 or 5, 500 to 600 m2 a
// par 3), the tier step from Hanse's 0.3 to 0.6 m.
export const TEE_KINDS = ['separate', 'combined', 'runway', 'tiered', 'freeform'];
export const TEE_COMPLEX = {
 // Pad area a hole, m2, before the landscape's `size` and a draw of +-8%.
 area: {long: 400, short: 550}, jitter: .08,
 // A set's share of the area: back to front. Combined: the back set, then the two on one pad.
 split: {3: [.30, .42, .28], 2: [.45, .55], 1: [1]}, combined: [.35, .65],
 // Half-widths, m, back to front (a pad is wider than today's 3 m: Brauer's teeing grounds are 9 to
 // 10 m wide). A par 3's separate pads are wider so three fit in its shorter run.
 halfWidth: {separate: [5, 5, 4.5], short: [6, 6, 5.5], freeform: [5.5, 5.5, 5], tiered: 5.5, combined: [5, 5.5]},
 runwayWidth: [4.5, 7.5],
 // A corner's radius as a share of the pad's smaller half-extent (today's 1.1 m on a 3 m pad is
 // 0.37); free-form nearly an oval.
 corner: .32, freeCorner: .9,
 // Edge to edge along the line to the pad in front, m: separate pads keep their mown collars
 // `collarGap` m apart (the collar is TEE_APRON_SCALE times the pad); a par 3's separate pads keep
 // theirs `shortGap` m apart, so three fit its shorter run; a tiered complex's collars `tierGap` m
 // apart, room for the short bank between two tiers (with the pads 1.5 m apart edge to edge, a
 // collar stood half on the tier in front: the bench's `teeCollarTilted`, 4 pads on its quick tier).
 collarGap: 3, shortGap: 1, tierGap: 2,
 // A runway: its markers `runwayEnd` m in from its ends, at most `runwayMax` m long and at least
 // `runwayMin`; a combined pad's markers `combinedEnd` m in from its ends, at least `markerGap` apart.
 runwayEnd: 5, runwayMax: 60, runwayMin: 30, combinedEnd: 3.5, markerGap: 6,
 // Tiered: the land's rise over the measured stretch beyond which a hole is tiered (with the
 // landscape's share), and the step between tiers.
 tierRise: 2, tierStep: [.3, .6],
 // Combined is a short par 4's kind: its weight scaled by these.
 combinedShort: 340, combinedScale: {short: 1.5, long: .7, par5: .3},
};
// The landscape's record when it has none of its own (biomes.js `tees`): flat holes separate or
// combined, par 3s mostly one long runway, a hole on a slope tiered four times in five.
export const TEE_RECORD = {flat: {separate: .6, combined: .4}, par3: {runway: .75, separate: .25}, tiered: .8, size: 1};

// The area of a rounded box of half-extents hx, hz and corner r.
export const padArea = p => 4 * p.hx * p.hz - (4 - Math.PI) * p.r * p.r;
// A pad of area `a` and half-width hx: its half-length and corner, the corner a share `k` of the
// smaller half-extent.
function sized(a, hx, k) {
 let r = k * hx, hz = (a + (4 - Math.PI) * r * r) / (4 * hx);
 if (hz < hx) { for (let i = 0; i < 4; i++) { r = k * hz; hz = (a + (4 - Math.PI) * r * r) / (4 * hx); } }
 return {hx, hz, r: Math.min(r, hx, hz)};
}
const pickFrom = (weights, u) => {
 const e = Object.entries(weights).filter(([k, w]) => w > 0 && TEE_KINDS.includes(k));
 const sum = e.reduce((s, [, w]) => s + w, 0);
 if (!sum) return 'separate';
 let acc = 0;
 for (const [k, w] of e) { acc += w / sum; if (u < acc) return k; }
 return e[e.length - 1][0];
};
// The kind, from the par, the land's rise, the hole's length, the record and a draw.
export function complexKind({par, rise = 0, length = 0, sets = 3, record = TEE_RECORD, u = 0, force = null}) {
 if (force) return force;
 const r = {...TEE_RECORD, ...record}, C = TEE_COMPLEX;
 // On a slope the tiers come first: the share of steep holes that are tiered is the first part of
 // the same draw, so a landscape with none never spends it.
 const tierShare = sets > 1 && Math.abs(rise) > C.tierRise ? r.tiered ?? 0 : 0;
 if (u < tierShare) return 'tiered';
 const v = tierShare > 0 ? (u - tierShare) / (1 - tierShare) : u;
 const w = {...(par === 3 ? r.par3 : r.flat)};
 if (w.combined) w.combined *= par === 5 ? C.combinedScale.par5 : par === 4 && length < C.combinedShort ? C.combinedScale.short : C.combinedScale.long;
 // Combined needs three sets; a runway on a long hole would be a 60 m strip, so it is a par 3's.
 if (sets < 3) delete w.combined;
 if (par !== 3) delete w.runway;
 if (sets < 2) return 'separate';
 return pickFrom(w, v);
}
// THE COMPLEX. `tees`: the plan's sets ({name: {x, z}}, any order); `rise`: the land's height
// gained from the back tee's place to `riseOver` m down the line (negative: it falls); `rng`: the
// hole's own stream. `collar`: the collar's scale (course.js TEE_APRON_SCALE), for the gaps.
// Returns {kind, pads, markers}: pads back to front, each {sets (the first its owner), x, z, hx, hz,
// r, gap, step}; markers {name: {x, z}}, every one on its pad's centre line, inside it.
export function teeComplex({par, length = 0, tees, rise = 0, record = TEE_RECORD, rng, collar = 1.45, force = null}) {
 const C = TEE_COMPLEX, rec = {...TEE_RECORD, ...record};
 // Three draws, always, in this order: the kind, the size, the tier step.
 const u = rng(), v = rng(), w = rng();
 const names = Object.keys(tees).sort((a, b) => tees[a].z - tees[b].z), n = names.length;
 const kind = complexKind({par, rise, length, sets: n, record: rec, u, force});
 const area = (par === 3 ? C.area.short : C.area.long) * (rec.size ?? 1) * (1 + (v * 2 - 1) * C.jitter);
 const at = names.map(k => tees[k]);
 const pads = [], markers = {};
 const sepGap = (a, b) => (collar - 1) * (a.hz + b.hz) + C.collarGap;
 // Laid front to back: each pad at its own place unless that runs into the pad in front of it,
 // so the forward pad's front never passes the forward set's plan place (the fairway's start and
 // the siting's front limit were drawn from it) and the complex grows back toward the back tee.
 const stack = (list, gapOf) => {
  for (let i = list.length - 2; i >= 0; i--) {
   const a = list[i], b = list[i + 1], g = gapOf(a, b);
   a.z = Math.min(a.z, b.z - b.hz - g - a.hz);
   a.gap = g;
  }
 };
 const one = (sets, x, z, s) => ({sets, x, z, hx: s.hx, hz: s.hz, r: s.r, gap: 0, step: 0});
 if (kind === 'runway') {
  const z0 = at[0].z, z1 = at[n - 1].z;
  const len = Math.min(C.runwayMax, Math.max(C.runwayMin, z1 - z0 + 2 * C.runwayEnd)), hz = len / 2;
  let hx = Math.min(C.runwayWidth[1], Math.max(C.runwayWidth[0], (area + (4 - Math.PI) * (C.corner * 5) ** 2) / (4 * hz)));
  const r = C.corner * Math.min(hx, hz);
  hx = Math.min(C.runwayWidth[1], Math.max(C.runwayWidth[0], (area + (4 - Math.PI) * r * r) / (4 * hz)));
  // Its front where the forward set's place was (plus the end margin), never further forward.
  const zc = Math.min((z0 + z1) / 2, z1 + C.runwayEnd - hz), x = at[0].x;
  pads.push(one(names, x, zc, {hx, hz, r}));
  // The markers at their plan places where those fit on it, in from its ends; a long hole's spread
  // squeezed in evenly.
  const lo = zc - hz + C.runwayEnd, hi = zc + hz - C.runwayEnd;
  names.forEach((k, i) => {
   const even = n > 1 ? lo + (hi - lo) * i / (n - 1) : zc;
   const z = z1 - z0 > hi - lo ? even : Math.min(hi, Math.max(lo, at[i].z));
   markers[k] = {x, z};
  });
 } else if (kind === 'combined') {
  const [a0, a1] = C.combined, back = sized(area * a0, C.halfWidth.combined[0], C.corner), two = sized(area * a1, C.halfWidth.combined[1], C.corner);
  const p1 = one([names[1], names[2]], at[1].x, Math.min((at[1].z + at[2].z) / 2, at[2].z + C.combinedEnd - two.hz), two);
  const p0 = one([names[0]], at[0].x, at[0].z, back);
  stack([p0, p1], sepGap);
  pads.push(p0, p1);
  markers[names[0]] = {x: p0.x, z: p0.z};
  const lo = p1.z - p1.hz + C.combinedEnd, hi = p1.z + p1.hz - C.combinedEnd;
  let zw = Math.min(hi, Math.max(lo, at[1].z)), zr = Math.min(hi, Math.max(lo, at[2].z));
  if (zr - zw < C.markerGap) { const m = (zw + zr) / 2; zw = Math.max(lo, m - C.markerGap / 2); zr = Math.min(hi, zw + C.markerGap); }
  markers[names[1]] = {x: p1.x, z: zw};markers[names[2]] = {x: p1.x, z: zr};
 } else {
  // Separate, tiered, free-form: a pad a set.
  const split = C.split[n] ?? Array(n).fill(1 / n);
  const short = par === 3 && kind === 'separate';
  const hxs = kind === 'tiered' ? Array(n).fill(C.halfWidth.tiered) : short ? C.halfWidth.short : kind === 'freeform' ? C.halfWidth.freeform : C.halfWidth.separate;
  const k = kind === 'freeform' ? C.freeCorner : C.corner;
  // A tiered complex stands in line, on the back set's line across.
  const list = at.map((t, i) => one([names[i]], kind === 'tiered' ? at[0].x : t.x, t.z, sized(area * split[i], hxs[Math.min(i, hxs.length - 1)], k)));
  if (kind === 'tiered') {
   // Edge to edge from the back tee's place forward: the back tee keeps its place (and the card
   // its length), the forward sets come back toward it.
   // Each collar its own level (the bank between two tiers falls between their collars, so a
   // collar never sits half on the tier above: the bench's `teeCollarTilted`).
   for (let i = 1; i < n; i++) { const a = list[i - 1], b = list[i], g = (collar - 1) * (a.hz + b.hz) + C.tierGap; b.z = a.z + a.hz + g + b.hz; a.gap = g; }
   // But never past the forward set's place (a short hole): then the whole complex comes back.
   const over = list[n - 1].z - at[n - 1].z;
   if (over > 0) for (const p of list) p.z -= over;
   const step = (C.tierStep[0] + (C.tierStep[1] - C.tierStep[0]) * w) * (rise < 0 ? -1 : 1);
   for (let i = 1; i < n; i++) list[i].step = step;
  } else stack(list, par === 3 ? (a, b) => (collar - 1) * (a.hz + b.hz) + C.shortGap : sepGap);
  pads.push(...list);
  list.forEach((p, i) => { markers[names[i]] = {x: p.x, z: p.z}; });
 }
 return {kind, pads, markers, area: pads.reduce((s, p) => s + padArea(p), 0)};
}
