// READING THE LAND (piece 6, part 1, step 3; the build plan is
// docs/studies/fairway-1-0/PIECE-6-PART-1-PLAN.md, local, sections 1.1 and 4).
// The land model (land-shape.js) read on a grid before any hole exists, and
// where on it a tee, a landing area and a green would sit well. The hole
// finder (src/hole-finder.js) searches these grids.
//
// WIRED since generator 106: hole-finder.js `layoutHoles` reads the land with
// it for every generated course (course.js `layoutCourse`).
//
// `readLand(model, box, cell = READ_CELL)` returns
//   {x0, z0, cell, nx, nz, pad, box,
//    height   model.height: macro with the coast laid on (metres)
//    slope    rise over run, from the cells either side
//    tpi40    height less the mean over a square 40 m each way (topographic
//    tpi150   position: above 0 a rise, below a hollow), and over 150 m
//    flow     square metres draining through the cell (priority flood, D8)
//    pond     metres water would stand in a closed hollow before spilling
//    sea      0..1 the coast's share; rock 0..1 the model's rock
//    teeSite, landingSite, greenSite   the site scores, 0..1}
// Every grid is a Float32Array of nx * nz, row by row (index j * nx + i, the
// cell centred on x0 + i * cell, z0 + j * cell). The grid covers the box and
// `pad` metres (150) round it, so the 150 m TPI is not biased at the box's
// edge.
//
// A SCORE THAT DEPENDS ON A BEARING cannot be one grid: a tee's height over
// its landing, the landing's cross-slope and a green's bank seen from the
// approach. Each is exported as a function of a bearing (`teeDrop`,
// `crossSlopeAt`, `bankFrom`); the grids hold the best over 16 bearings where
// a score needs one, and say so.
//
// EVERY WEIGHT AND THRESHOLD HERE IS PLACED (named where made), from the plan's
// step 3, which takes the research's figures: landing slope 5% ideal and 10%
// heavy (research Q4); a tee 0 to 8 m over its landing preferred and a penalty
// past 12 m (the rating system's 3/6/9/12 m topography steps, research Q1 and
// Q8); a green's surface 4% at most.
//
// Pure, deterministic: fixed loop counts, typed arrays, heap ties broken by
// index, no iteration over object keys.

export const READ_CELL = 8; // metres; the plan's question 8 (8 or 12): measured in tools/land-map.mjs
export const READ_PAD = 150; // metres round the box. PLACED

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// A smoothstep from a to b; a > b runs downhill.
const sm = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
// Bearings are atan2(x, z) (ARCHITECTURE.md, *Units and coordinates*).
const BEARINGS = 16;
const DIRS = Array.from({length: BEARINGS}, (_, k) => { const b = k * 2 * Math.PI / BEARINGS; return [Math.sin(b), Math.cos(b)]; });
const RING8 = Array.from({length: 8}, (_, k) => { const b = k * Math.PI / 4; return [Math.sin(b), Math.cos(b)]; });

// ---------------------------------------------------------------- sampling
// Bilinear on a read grid, clamped at its edge.
export function sampleGrid(read, grid, x, z) {
 const {x0, z0, cell, nx, nz} = read;
 const fx = clamp((x - x0) / cell, 0, nx - 1.000001), fz = clamp((z - z0) / cell, 0, nz - 1.000001);
 const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j, k = j * nx + i;
 return (grid[k] * (1 - tx) + grid[k + 1] * tx) * (1 - tz) + (grid[k + nx] * (1 - tx) + grid[k + nx + 1] * tx) * tz;
}
// The plane's gradient over `r` metres either way: [dh/dx, dh/dz]. Its net
// tilt only: a hummock's top or a V's bottom reads level (see `surfaceSlope`).
function gradientOver(read, x, z, r) {
 const h = read.height;
 return [(sampleGrid(read, h, x + r, z) - sampleGrid(read, h, x - r, z)) / (2 * r), (sampleGrid(read, h, x, z + r) - sampleGrid(read, h, x, z - r)) / (2 * r)];
}

// THE SLOPE OF A SURFACE `r` metres either way of (i, j): the larger of the
// plane's net tilt and the `slope` grid's worst (`worst`) or mean cell within
// the square -- so a pad or a green on a hummock's top or in a V's bottom,
// level on the net, is not read as level.
function surfaceSlope(read, i, j, r, worst) {
 // Cells whose centre is within `r` each way (each cell's slope spans the cells either side of it).
 const {nx, nz, cell, slope, x0, z0} = read, w = Math.max(1, Math.floor(r / cell));
 const [gx, gz] = gradientOver(read, x0 + i * cell, z0 + j * cell, r);
 let m = 0, t = 0, c = 0;
 for (let b = Math.max(0, j - w); b <= Math.min(nz - 1, j + w); b++) for (let a = Math.max(0, i - w); a <= Math.min(nx - 1, i + w); a++) {
  const v = slope[b * nx + a]; if (v > m) m = v; t += v; c++;
 }
 return Math.max(Math.sqrt(gx * gx + gz * gz), worst ? m : t / c); // sqrt, not hypot: the same in every engine (hole-finder.js)
}

// ---------------------------------------------------------------- bearing terms
// How far a tee at (x, z) stands above the ground `dist` metres along
// `bearing` (a drive's landing: 220 m, PLACED from the good drive).
export function teeDrop(read, x, z, bearing, dist = 220) {
 return sampleGrid(read, read.height, x, z) - sampleGrid(read, read.height, x + Math.sin(bearing) * dist, z + Math.cos(bearing) * dist);
}
// The preference for that drop: 1 from 0 to 8 m; uphill falls to .3 by 8 m
// below; past 8 m eases to .7 at 12 m, then falls away (.35 by 16 m, .1 by
// 26 m). PLACED.
export function dropPreference(d) {
 if (d < 0) return Math.max(.3, 1 + d * .7 / 8);
 if (d <= 8) return 1;
 if (d <= 12) return 1 - .3 * (d - 8) / 4;
 return .7 * Math.exp(-(d - 12) / 5.8);
}
// The ground's fall square to `bearing` over a landing patch (`r` metres
// either way; 20, PLACED), as a share (rise over run).
export function crossSlopeAt(read, x, z, bearing, r = 20) {
 const [gx, gz] = gradientOver(read, x, z, r);
 return Math.abs(gx * Math.cos(bearing) - gz * Math.sin(bearing));
}
// A green at (x, z) played along `bearing` (the approach comes from behind
// the bearing): the ground rising behind it within 30-45 m, by 1.5 m and
// fully by 5 m, with the approach side (60 m back) no higher than the green
// (full at 0.5 m below, none by 1.5 m above). PLACED.
export function bankFrom(read, x, z, bearing) {
 const h0 = sampleGrid(read, read.height, x, z), sx = Math.sin(bearing), sz = Math.cos(bearing);
 const behind = Math.max(sampleGrid(read, read.height, x + sx * 30, z + sz * 30), sampleGrid(read, read.height, x + sx * 45, z + sz * 45)) - h0;
 const front = sampleGrid(read, read.height, x - sx * 60, z - sz * 60) - h0;
 return sm(1.5, 5, behind) * sm(1.5, -.5, front);
}

// ---------------------------------------------------------------- flow
// PRIORITY FLOOD (Barnes, Lehman and Mulla 2014): outlets are the grid's
// border and the sea; a closed hollow fills to its spill, a filled cell a
// small fall (FLOW_FALL a metre) above the one that reached it, so the filled
// floor slopes to the spill and every cell drains. The pop order is a
// drainage order. Each cell then drains to the neighbour popped before it
// with the steepest fall on that filled surface, and where two fall alike (a
// filled floor) to the one lowest on the ground as it is -- so flow across a
// filled hollow follows its old floor to the spill, not the straight lines
// the flood's own wavefront would draw (the first version's fault). The area
// is summed in one pass back up the order. Ties are broken by push order.
const FLOW_FALL = 1e-4; // metres a metre. PLACED
function flowOf(height, sea, nx, nz, cell) {
 const n = nx * nz, filled = new Float64Array(n), rank = new Int32Array(n).fill(-1), order = new Int32Array(n), queued = new Uint8Array(n);
 let cap = n + 16, hk = new Int32Array(cap), hv = new Float64Array(cap), hs = new Int32Array(cap), size = 0, seq = 0;
 const less = (va, sa, vb, sb) => va < vb || (va === vb && sa < sb);
 const push = (k, v) => {
  if (size === cap) { cap *= 2; const a = new Int32Array(cap), b = new Float64Array(cap), c = new Int32Array(cap); a.set(hk); b.set(hv); c.set(hs); hk = a; hv = b; hs = c; }
  const s = seq++;
  let i = size++;
  while (i > 0) { const p = (i - 1) >> 1; if (!less(v, s, hv[p], hs[p])) break; hk[i] = hk[p]; hv[i] = hv[p]; hs[i] = hs[p]; i = p; }
  hk[i] = k; hv[i] = v; hs[i] = s;
 };
 const pop = () => {
  const top = hk[0], k = hk[--size], v = hv[size], s = hs[size];
  let i = 0;
  for (;;) {
   let m = 2 * i + 1;
   if (m >= size) break;
   if (m + 1 < size && less(hv[m + 1], hs[m + 1], hv[m], hs[m])) m++;
   if (!less(hv[m], hs[m], v, s)) break;
   hk[i] = hk[m]; hv[i] = hv[m]; hs[i] = hs[m]; i = m;
  }
  hk[i] = k; hv[i] = v; hs[i] = s;
  return top;
 };
 for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
  const k = j * nx + i;
  if (i === 0 || j === 0 || i === nx - 1 || j === nz - 1 || sea[k] >= .5) { filled[k] = height[k]; queued[k] = 1; push(k, filled[k]); }
 }
 const step = FLOW_FALL * cell;
 let c = 0;
 while (size) {
  const k = pop();
  if (rank[k] >= 0) continue;
  rank[k] = c; order[c++] = k;
  const i = k % nx, j = (k - i) / nx;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
   if (!a && !b) continue;
   const u = i + a, v = j + b;
   if (u < 0 || v < 0 || u >= nx || v >= nz) continue;
   const q = v * nx + u;
   if (queued[q]) continue;
   queued[q] = 1;
   filled[q] = Math.max(height[q], filled[k] + step * (a && b ? 1.414 : 1));
   push(q, filled[q]);
  }
 }
 // Receivers: the steepest fall to a neighbour popped earlier; a near tie
 // (under a millimetre a metre) goes to the lower ground.
 const parent = new Int32Array(n).fill(-1);
 for (let e = 0; e < c; e++) {
  const k = order[e], i = k % nx, j = (k - i) / nx;
  const fallOf = (a, b) => (filled[k] - filled[(j + b) * nx + i + a]) / (a && b ? 1.414 : 1);
  const ok = (a, b) => (a || b) && i + a >= 0 && j + b >= 0 && i + a < nx && j + b < nz && rank[(j + b) * nx + i + a] < e;
  let bf = -Infinity;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (ok(a, b)) bf = Math.max(bf, fallOf(a, b));
  let best = -1, bh = Infinity;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
   if (!ok(a, b) || fallOf(a, b) < bf - 1e-3 * cell) continue;
   const q = (j + b) * nx + i + a;
   if (height[q] < bh) { bh = height[q]; best = q; }
  }
  parent[k] = best;
 }
 const area = new Float32Array(n).fill(cell * cell);
 for (let e = c - 1; e >= 0; e--) { const k = order[e], p = parent[k]; if (p >= 0) area[p] += area[k]; }
 // How deep water would stand in a closed hollow before it spilled (the fill,
 // less the fall laid across it).
 const pond = new Float32Array(n);
 for (let k = 0; k < n; k++) { const d = filled[k] - height[k]; pond[k] = d > .05 ? d : 0; }
 return {area, pond};
}

// ---------------------------------------------------------------- the reading
export function readLand(model, box, cell = READ_CELL) {
 const pad = READ_PAD;
 const x0 = box.x0 - pad, z0 = box.z0 - pad;
 const nx = Math.ceil((box.x1 - box.x0 + 2 * pad) / cell) + 1, nz = Math.ceil((box.z1 - box.z0 + 2 * pad) / cell) + 1, n = nx * nz;
 const height = new Float32Array(n), sea = new Float32Array(n), rock = new Float32Array(n);
 for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
  const x = x0 + i * cell, z = z0 + j * cell, k = j * nx + i;
  height[k] = model.height(x, z);
  sea[k] = model.coast ? model.coast.share(x, z) : 0;
  rock[k] = model.rock(x, z);
 }
 const read = {x0, z0, cell, nx, nz, pad, box: {x0: box.x0, z0: box.z0, x1: box.x1, z1: box.z1}, height, sea, rock};

 // Slope from the cells either side.
 const slope = new Float32Array(n);
 for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
  const l = Math.max(0, i - 1), r = Math.min(nx - 1, i + 1), u = Math.max(0, j - 1), d = Math.min(nz - 1, j + 1);
  const gx = (height[j * nx + r] - height[j * nx + l]) / ((r - l) * cell), gz = (height[d * nx + i] - height[u * nx + i]) / ((d - u) * cell);
  slope[j * nx + i] = Math.sqrt(gx * gx + gz * gz); // sqrt, not hypot: the same in every engine (hole-finder.js)
 }
 // TPI over square windows, from a summed-area table.
 const sat = new Float64Array((nx + 1) * (nz + 1)), SW = nx + 1;
 for (let j = 0; j < nz; j++) { let row = 0; for (let i = 0; i < nx; i++) { row += height[j * nx + i]; sat[(j + 1) * SW + i + 1] = sat[j * SW + i + 1] + row; } }
 const tpiOver = metres => {
  const w = Math.max(1, Math.round(metres / cell)), out = new Float32Array(n);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
   const a = Math.max(0, i - w), b = Math.min(nx - 1, i + w) + 1, c = Math.max(0, j - w), d = Math.min(nz - 1, j + w) + 1;
   const sum = sat[d * SW + b] - sat[c * SW + b] - sat[d * SW + a] + sat[c * SW + a];
   out[j * nx + i] = height[j * nx + i] - sum / ((b - a) * (d - c));
  }
  return out;
 };
 const tpi40 = tpiOver(40), tpi150 = tpiOver(150);
 const {area: flow, pond} = flowOf(height, sea, nx, nz, cell);
 Object.assign(read, {slope, tpi40, tpi150, flow, pond});

 // ---- the site scores (PLACED, every number)
 const teeSite = new Float32Array(n), landingSite = new Float32Array(n), greenSite = new Float32Array(n);
 const H = (x, z) => sampleGrid(read, height, x, z);
 const LOG_FLOW_LO = Math.log(5000), LOG_FLOW_HI = Math.log(40000); // a flow line: 0.5 ha draining, fully by 4 ha
 const LOG_CH_LO = Math.log(30000), LOG_CH_HI = Math.log(200000); // a channel a green keeps off: 3 to 20 ha
 const up = new Float64Array(8), down = new Float64Array(8);
 for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
  const k = j * nx + i, x = x0 + i * cell, z = z0 + j * cell;
  const open = (1 - clamp(sea[k], 0, 1)) * (1 - clamp(rock[k], 0, 1));
  if (open <= 0) continue;
  const h0 = height[k], lf = Math.log(Math.max(1, flow[k]));
  // A flow line, but not the flood's straight lines across a filled hollow;
  // the hollow itself, where water would stand over 0.3 m and fully 1.5 m,
  // counts half as much against a landing. PLACED.
  const wet = sm(.3, 1.5, pond[k]), onFlow = pond[k] > 0 ? .5 * wet : sm(LOG_FLOW_LO, LOG_FLOW_HI, lf);

  // LANDING: the slope over 20 m either way (the larger of the net tilt and
  // the mean cell), 1 at 5% or less, .1 at 10% or more; off a flow line (to
  // .2 on one); not on a knob or in a pit (to .6 at 4 m off the 40 m mean).
  const ls = surfaceSlope(read, i, j, 20, false);
  const lSlope = ls <= .05 ? 1 : ls >= .1 ? .1 : 1 - .9 * (ls - .05) / .05;
  landingSite[k] = open * lSlope * (1 - .8 * onFlow) * (.6 + .4 * Math.exp(-((tpi40[k] / 4) ** 2)));

  // TEE: on a rise or shoulder (40 m TPI above 0, fully by 0.75 m; or a
  // broad rise, 150 m TPI fully by 3 m, at .8 -- the fan between two draws;
  // .15 on the flat. At 1.5 m on the 40 m TPI alone, 5% of Desert
  // Mountain's land was a good tee site); the pad (12 m either way; its worst cell) 8% or less (none by 12%);
  // not a summit (150 m TPI over 6 m with all eight ground 40 m away lower by
  // over 6 m: .15); its height over the best landing 220 m away.
  const ts = surfaceSlope(read, i, j, 12, true);
  const rise = .15 + .85 * Math.max(sm(0, .75, tpi40[k]), .8 * sm(0, 3, tpi150[k])), pad = sm(.12, .08, ts);
  let summit = tpi150[k] > 6;
  if (summit) for (let r = 0; r < 8; r++) if (h0 - H(x + RING8[r][0] * 40, z + RING8[r][1] * 40) <= 6) { summit = false; break; }
  let best = 0;
  if (rise * pad > 0) for (let b = 0; b < BEARINGS; b++) {
   const lx = x + DIRS[b][0] * 220, lz = z + DIRS[b][1] * 220;
   const li = Math.round((lx - x0) / cell), lj = Math.round((lz - z0) / cell);
   if (li < 0 || lj < 0 || li >= nx || lj >= nz) continue;
   const at = lj * nx + li, landOk = (1 - clamp(sea[at], 0, 1)) * (1 - clamp(rock[at], 0, 1));
   const v = dropPreference(h0 - H(lx, lz)) * (.3 + .7 * landOk);
   if (v > best) best = v;
  }
  teeSite[k] = open * rise * pad * (summit ? .15 : 1) * best;

  // GREEN: the disc (14 m either way; its worst cell) 4% or less (none by 8%),
  // and one of three kinds, the best of them: a SHELF (ground higher within
  // 30-60 m on one side, by 1.5 m and fully 4 m, lower on the far side, by 1
  // and fully 3 m); a HOLLOW (150 m TPI below -0.5, fully -3 m, ringed: the
  // share of the eight ways higher by 1.5 m at 30-60 m); a BANK (bankFrom,
  // the best bearing, at .8). Flat open ground keeps .15. Off a channel (to .3).
  const gsl = surfaceSlope(read, i, j, 14, true);
  const gSlope = sm(.08, .04, gsl);
  if (gSlope > 0) {
   for (let r = 0; r < 8; r++) {
    let hiV = -Infinity, loV = Infinity;
    for (const d of [30, 45, 60]) { const v = H(x + RING8[r][0] * d, z + RING8[r][1] * d) - h0; if (v > hiV) hiV = v; if (v < loV) loV = v; }
    up[r] = hiV; down[r] = -loV;
   }
   let shelf = 0, ringed = 0;
   for (let r = 0; r < 8; r++) {
    const opp = Math.max(sm(1, 3, down[(r + 3) % 8]), sm(1, 3, down[(r + 4) % 8]), sm(1, 3, down[(r + 5) % 8]));
    shelf = Math.max(shelf, sm(1.5, 4, up[r]) * opp);
    if (up[r] > 1.5) ringed++;
   }
   const hollow = sm(-.5, -3, tpi150[k]) * ringed / 8;
   let bank = 0;
   for (let r = 0; r < 8; r++) bank = Math.max(bank, bankFrom(read, x, z, r * Math.PI / 4));
   const kind = Math.max(shelf, hollow, .8 * bank);
   greenSite[k] = open * gSlope * (.15 + .85 * kind) * (1 - .7 * (pond[k] > 0 ? 0 : sm(LOG_CH_LO, LOG_CH_HI, lf)));
  }
 }
 Object.assign(read, {teeSite, landingSite, greenSite});
 return read;
}
