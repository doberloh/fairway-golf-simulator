// THE BIG MAP'S GROUND (5 December 2026; the owner: "big map seems to have
// lost its resolution outside the holes?", then of a 5 m softened tile: "its
// still really blurry. look at the difference between the small map in the
// corner and the big map."). Pure: no DOM, no three.js; tests/map-ground.test.mjs.
//
// The full-course map paints the ground outside the holes from one tile, cached
// on the world (renderer.js `drawMap`, `world.mapBackground`): 150 by 150 point
// samples of the lie (`world.surface`) since the cartoon overhaul. Over a
// 9-hole world (about 1,520 by 1,210 m) that is a sample every 10 m, while the
// fallen needles and leaves under the trees (course.js `fallenField`) and the
// native grass come in patches of a few metres: a speckle of square cells,
// about 11 screen pixels each on the big map at 1,900 px.
//
// THE LOOK TO MATCH is the hole map in the corner (renderer.js `drawMap`, the
// `!full` path): 96 by 96 point samples of the lie across its own canvas, no
// blur, drawn with ordinary smoothing -- about 3 to 4 m a texel over a hole,
// each texel 3 to 4 canvas pixels, so a patch keeps a hard edge. A 5 m tile
// softened by a texel read as blobs beside it.
//
// So the big map gets a FINE GROUND TILE, once per world and only when a map
// draws the small tile's texels large: the lie every `metres`, NOT softened,
// each texel's relief and height tint read from the small tile's own grid, so
// the light on the hills is what it was. Finer than the hole map (the big map
// is about 0.8 m a canvas pixel at 1,900 px over a 9-hole world, so a texel is
// about 2.5 canvas pixels), so its patches are at least as crisp.
//
// It is about 3.8 microseconds a sample (the lie is the course's whole
// `surface` question), so a fine tile of half a million samples is about two
// seconds of work: never in one go. `fineGroundJob` fills it a SLICE at a time
// (`slice` ms, the clock read every `every` texels); the renderer runs one slice
// a task between frames and shows the small tile until the fine one is whole.
//
// PLACED: 2 m a texel, at most 2,048 texels a side (an 18-hole world of 3 km
// would be 1,500 by about 1,200, still under it), switched on when a small-tile
// texel covers 4.5 canvas pixels or more -- whatever the world's size, a map
// whose fitted world is about 675 canvas pixels across or more: the big map is
// about 9 at 1,370 px; the corner map in free flight is about 3 on a screen of
// 2 device pixels a point, and keeps the small tile, so it never starts the
// build -- 8 ms a slice, the clock every 64 texels.
export const MAP_GROUND = {coarse: 150, metres: 2, max: 2048, from: 4.5, slice: 8, every: 64};

// The fine tile's size for a world of these half-extents: `metres` a texel,
// the long side at most `max`, the short side in proportion (never under 2).
export function fineGroundSize(halfX, halfZ, {metres = MAP_GROUND.metres, max = MAP_GROUND.max} = {}) {
 const long = Math.max(halfX, halfZ) * 2, n = Math.max(2, Math.min(max, Math.ceil(long / metres)));
 const per = long / n;
 return {w: Math.max(2, Math.round(halfX * 2 / per)), h: Math.max(2, Math.round(halfZ * 2 / per))};
}

// Whether a map drawn at `scale` canvas pixels a metre wants the fine tile:
// the small tile's texel would cover `from` canvas pixels or more.
export function wantsFineGround(scale, halfX, halfZ, {coarse = MAP_GROUND.coarse, from = MAP_GROUND.from} = {}) {
 return Number.isFinite(scale) && Math.max(halfX, halfZ) * 2 / coarse * scale >= from;
}

// The fine tile, filled a slice at a time (RGBA, row j is z, column i is x,
// each texel sampled at its centre). `colourAt(x, z, y)` gives the ground's
// colour there as [r, g, b] 0..1 BEFORE light; `lightAt(u, v)` the small
// tile's light (relief times height tint) at a fraction of the world across and
// down; `finish(rgb, light)` applies it and returns 0..255 bytes; `water` is the
// bytes for ground under water (`land` below 0). Split this way so the colour
// rules stay in the renderer, written once, and the loop can be tested and
// timed in Node.
//
// `run(until, now)` fills texels until the clock `now()` reaches `until`,
// reading it every `every` texels (at least that many are filled a call), and
// returns whether the tile is whole. `done`, `filled` (texels so far) and `px`
// can be read at any time.
export function fineGroundJob({w, h, halfX, halfZ, land, colourAt, lightAt, finish, water, every = MAP_GROUND.every}) {
 const px = new Uint8ClampedArray(w * h * 4), total = w * h;
 let n = 0;
 const fill = t => {
  const i = t % w, j = (t - i) / w, u = (i + .5) / w, v = (j + .5) / h, x = (u * 2 - 1) * halfX, z = (v * 2 - 1) * halfZ, y = land(x, z), k = t * 4;
  const rgb = y < 0 ? null : colourAt(x, z, y), out = rgb ? finish(rgb, lightAt(u, v)) : water;
  px[k] = out[0]; px[k + 1] = out[1]; px[k + 2] = out[2]; px[k + 3] = 255;
 };
 return {
  w, h, px,
  get filled() { return n; },
  get done() { return n >= total; },
  run(until = Infinity, now = () => 0) {
   while (n < total) {
    const end = Math.min(total, n + every);
    while (n < end) fill(n++);
    if (now() >= until) break;
   }
   return n >= total;
  },
 };
}

// The whole tile at once (tests, tools): the same texels as the job.
export function fineGroundPixels(o) {
 const job = fineGroundJob(o);
 job.run();
 return job.px;
}

// How many slices a tile of `samples` takes at `usPerSample` microseconds a
// sample and `slice` ms a slice: the plan the renderer runs, for the tests and
// the docs.
export function slicePlan(samples, usPerSample, {slice = MAP_GROUND.slice} = {}) {
 const ms = samples * usPerSample / 1000;
 return {ms, slices: Math.max(1, Math.ceil(ms / slice))};
}

// The small tile's light grid (n by n, endpoint-inclusive like the tile's own
// samples) read bilinearly at a fraction (u, v) of the world.
export function gridAt(grid, n, u, v) {
 const fx = Math.min(Math.max(u * (n - 1), 0), n - 1), fz = Math.min(Math.max(v * (n - 1), 0), n - 1);
 const i = Math.min(Math.floor(fx), n - 2), j = Math.min(Math.floor(fz), n - 2), a = fx - i, b = fz - j;
 const p = j * n + i;
 return (grid[p] * (1 - a) + grid[p + 1] * a) * (1 - b) + (grid[p + n] * (1 - a) + grid[p + n + 1] * a) * b;
}
