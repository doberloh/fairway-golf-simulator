// THE BIG MAP'S GROUND (5 December 2026; the owner: "big map seems to have
// lost its resolution outside the holes?"). Pure: no DOM, no three.js;
// tests/map-ground.test.mjs.
//
// The full-course map paints the ground outside the holes from one tile, cached
// on the world (renderer.js `drawMap`, `world.mapBackground`): 150 by 150 point
// samples of the lie (`world.surface`) since the cartoon overhaul. Over a
// 9-hole world (about 1,520 by 1,210 m) that is a sample every 10 m, while the
// fallen needles and leaves under the trees (course.js `fallenField`) and the
// native grass come in patches of a few metres. Point samples that far apart
// alias the patches into a speckle of square cells, about 11 screen pixels
// each on the big map at 1,900 px. It never looked better: 0.9.24 draws the
// same squares in summer.
//
// The fix keeps the small tile for small maps (the corner map in free flight
// shrinks it, and a finer one would only sparkle there and cost the first
// draw) and builds a FINER GROUND TILE, once per world and only when a map
// draws the small tile's texels large: the lie sampled every `metres`, each
// texel's relief and height tint read from the small tile's own grid, so the
// light on the hills is what it was, then softened by a texel (`softenPixels`).
// PLACED: 5 m a texel and at most 360 texels a side (a 9-hole world 305 by
// 243, about a quarter of a second once, the first time the big map opens;
// 4 m cost about 0.4 s in the page), switched on when a small-tile texel
// covers 3 canvas pixels or more.
export const MAP_GROUND = {coarse: 150, metres: 5, max: 360, from: 3};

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

// The fine tile's pixels (RGBA, row j is z, column i is x, each texel sampled
// at its centre). `colourAt(x, z, y)` gives the ground's colour there as
// [r, g, b] 0..1 BEFORE light, or null for water (drawn `water`, unlit);
// `lightAt(u, v)` the small tile's light (relief times height tint) at a
// fraction of the world across and down, read bilinearly; `finish(rgb, light)`
// applies it and returns 0..255 bytes. Split this way so the colour rules stay
// in the renderer, written once, and the loop can be tested and timed in Node.
export function fineGroundPixels({w, h, halfX, halfZ, land, colourAt, lightAt, finish, water}) {
 const px = new Uint8ClampedArray(w * h * 4);
 for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
  const u = (i + .5) / w, v = (j + .5) / h, x = (u * 2 - 1) * halfX, z = (v * 2 - 1) * halfZ, y = land(x, z), k = (j * w + i) * 4;
  const rgb = y < 0 ? null : colourAt(x, z, y), out = rgb ? finish(rgb, lightAt(u, v)) : water;
  px[k] = out[0]; px[k + 1] = out[1]; px[k + 2] = out[2]; px[k + 3] = 255;
 }
 return px;
}

// A light [1, 2, 1] blur across and down, in place, alpha untouched. A lie is
// one kind or another, so even a fine tile stretched over the canvas shows a
// staircase at every edge of a patch; softened by a texel, the patches read
// as the rounded shapes they are on the ground. Edges are held.
export function softenPixels(px, w, h) {
 const row = new Float32Array(w * 3), col = new Float32Array(h * 3);
 for (let j = 0; j < h; j++) {
  for (let i = 0; i < w; i++) for (let c = 0; c < 3; c++) row[i * 3 + c] = px[(j * w + i) * 4 + c];
  for (let i = 0; i < w; i++) for (let c = 0; c < 3; c++) { const a = row[Math.max(i - 1, 0) * 3 + c], b = row[i * 3 + c], d = row[Math.min(i + 1, w - 1) * 3 + c]; px[(j * w + i) * 4 + c] = (a + 2 * b + d) / 4; }
 }
 for (let i = 0; i < w; i++) {
  for (let j = 0; j < h; j++) for (let c = 0; c < 3; c++) col[j * 3 + c] = px[(j * w + i) * 4 + c];
  for (let j = 0; j < h; j++) for (let c = 0; c < 3; c++) { const a = col[Math.max(j - 1, 0) * 3 + c], b = col[j * 3 + c], d = col[Math.min(j + 1, h - 1) * 3 + c]; px[(j * w + i) * 4 + c] = (a + 2 * b + d) / 4; }
 }
 return px;
}

// The small tile's light grid (n by n, endpoint-inclusive like the tile's own
// samples) read bilinearly at a fraction (u, v) of the world.
export function gridAt(grid, n, u, v) {
 const fx = Math.min(Math.max(u * (n - 1), 0), n - 1), fz = Math.min(Math.max(v * (n - 1), 0), n - 1);
 const i = Math.min(Math.floor(fx), n - 2), j = Math.min(Math.floor(fz), n - 2), a = fx - i, b = fz - j;
 const p = j * n + i;
 return (grid[p] * (1 - a) + grid[p + 1] * a) * (1 - b) + (grid[p + n] * (1 - a) + grid[p + n + 1] * a) * b;
}
