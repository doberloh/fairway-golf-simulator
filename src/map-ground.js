// THE MAPS' GROUND (5 December 2026; the owner: "big map seems to have lost
// its resolution outside the holes?", then of a 5 m softened tile: "its still
// really blurry. look at the difference between the small map in the corner
// and the big map.", then, of the two pictures side by side: "why does the
// minimap even draw something different. Shouldnt it just be the zoomed in view
// on the larger map? seems inefficient. Fix that plz."). Pure: no DOM, no
// three.js; tests/map-ground.test.mjs.
//
// ONE GROUND PICTURE FOR EVERY MAP. The ground outside the holes is painted
// from tiles cached on the world (renderer.js `drawMap`):
//
// - the COARSE tile, `world.mapBackground`: 150 by 150 point samples of the lie
//   (`world.surface`) across the world, endpoint-inclusive, lit by the relief
//   and a height tint, with that light kept as `world.mapLight`. Over a 9-hole
//   world (about 1,520 by 1,210 m) a sample every 10 m. The corner course map
//   (flyover, free camera, overview) draws it, as it always did.
// - the FINE tile: the lie every `metres`, NOT softened, each texel's light read
//   from the coarse tile's own grid (`gridAt`), so the light on the hills is what
//   it was. Built once, as TWO pictures from the one pass over the lie (the
//   lookups are the cost, not the bytes): `world.mapGroundFine` LIT, drawn by
//   the big map, and `world.mapGroundFlat` UNLIT, drawn by the hole map under
//   its own relief film. The hole map is turned so its hole points up and its
//   light must come from the top left of the SCREEN (the owner, 8 November
//   2026), so a light baked for the unturned world would turn hills into
//   hollows on it. Where the light is 1 the two pictures are the same bytes.
//
// Every map uses the same colours: each ground's map colour (grounds.js `map`,
// the landscape's rough where it names none, pale shore sand on a coast, sea
// below the land) taken as linear and written back as sRGB, so a colour at
// light 1 is the hex it was written as. Until 5 December the hole map wrote the
// linear values as bytes, a darker rust than the big map's tan.
//
// THE HOLE MAP DRAWS THE FINE TILE TURNED (`tileAffine`), at 2 m a texel: about
// 2.8 canvas pixels on a corner hole map, where its own 96-by-96 sampling of
// the lie was about 5.4. Framed on the green, or zoomed in, its own sampling is
// the finer (0.4 m a texel), so it keeps it there (`holeTileSharp`), in the same
// colours: the same picture, sampled finer, never blurrier. Until the tile is
// whole it shows that sampling too, so the swap changes sharpness, not colour.
//
// It is about 3.8 microseconds a sample (the lie is the course's whole
// `surface` question), so a fine tile of half a million samples is about two
// seconds of work: never in one go. The jobs fill a SLICE at a time (`slice`
// ms, the clock read every `every` texels); the renderer runs one slice a task
// between frames and shows what it had until the tile is whole.
//
// PLACED, all of it:
// - 2 m a texel, at most 2,048 texels a side (an 18-hole world of 3 km would be
//   1,500 by about 1,200, still under it).
// - `from`: a course map whose coarse texel covers 4.5 canvas pixels or more is
//   the BIG map: it builds at `slice` ms (8) a slice, back to back. Any other
//   map that a player can see (the corner hole map, the corner course map) asks
//   at the CORNER pace: `sliceCorner` ms (4), then `gapCorner` ms (12) before
//   the next, about one slice a frame, so a phone at 30 frames a second is not
//   pushed past its frame at the start of a round. The plan (`slicePlan`, at
//   3.8 microseconds a sample) is about 7 s to the whole tile on 9 holes
//   instead of 2; what the capture measured is in RESEARCH.
// - `within`: a map that has not drawn for a second no longer asks; the job
//   stops, kept on its world, and carries on when a map of that world asks again.
// - `grid`: the hole map's own sampling, 96 by 96 across its canvas.
export const MAP_GROUND = {coarse: 150, metres: 2, max: 2048, from: 4.5, slice: 8, sliceCorner: 4, gapCorner: 12, every: 64, within: 1000, grid: 96};

// The fine tile's size for a world of these half-extents: `metres` a texel,
// the long side at most `max`, the short side in proportion (never under 2).
export function fineGroundSize(halfX, halfZ, {metres = MAP_GROUND.metres, max = MAP_GROUND.max} = {}) {
 const long = Math.max(halfX, halfZ) * 2, n = Math.max(2, Math.min(max, Math.ceil(long / metres)));
 const per = long / n;
 return {w: Math.max(2, Math.round(halfX * 2 / per)), h: Math.max(2, Math.round(halfZ * 2 / per))};
}

// Whether a course map drawn at `scale` canvas pixels a metre is the BIG map:
// the coarse tile's texel would cover `from` canvas pixels or more. It draws
// the fine tile once whole and builds it at the big map's pace.
export function wantsFineGround(scale, halfX, halfZ, {coarse = MAP_GROUND.coarse, from = MAP_GROUND.from} = {}) {
 return Number.isFinite(scale) && Math.max(halfX, halfZ) * 2 / coarse * scale >= from;
}

// WHO MAY ASK FOR THE TILE: a map a player can see. The renderer draws the
// hole map behind the menu (its panel is `display: none` there) and on a phone
// before MAP is pressed; neither may start two seconds of work. `onScreen` is
// what an IntersectionObserver last said of the canvas (nothing read from the
// layout per frame); `undefined` until it has spoken, and that is not yet. A
// world without finite half-extents has no tile to build.
export function mapMayAsk({connected = true, onScreen, w, h, halfX, halfZ}) {
 return !!connected && onScreen === true && w > 0 && h > 0 && halfX > 0 && halfZ > 0 && Number.isFinite(halfX) && Number.isFinite(halfZ);
}

// THE PACE of the next slice: null to stop (no map of the world drew within
// `within` ms), else the slice's length and the wait before the next one.
// `askedAt` is the last draw of any visible map of the world, `bigAskedAt` the
// last of a big one (0 if none).
export function groundJobPace({now, askedAt, bigAskedAt = 0, within = MAP_GROUND.within, slice = MAP_GROUND.slice, sliceCorner = MAP_GROUND.sliceCorner, gapCorner = MAP_GROUND.gapCorner}) {
 if (!(now - askedAt <= within)) return null;
 return bigAskedAt && now - bigAskedAt <= within ? {slice, gap: 0} : {slice: sliceCorner, gap: gapCorner};
}

// Whether the hole map draws the fine tile at this framing: its texel no larger
// on the canvas than the hole map's own sample (`grid` across the canvas's
// shorter side). Framed on the green or zoomed in, it is not, and the hole map
// samples the lie itself.
export function holeTileSharp(scale, w, h, {metres = MAP_GROUND.metres, grid = MAP_GROUND.grid} = {}) {
 return Number.isFinite(scale) && scale > 0 && metres * scale <= Math.min(w, h) / grid;
}

// WHETHER A MAP'S FRAMING REACHES PAST THE WORLD: `corners` are where the
// canvas's four corners fall in the world. The canvas is a rectangle (turned
// on the hole map) and the world one too, so the framing is inside the world
// exactly when all four corners are. Past the edge the tile has nothing, so the
// hole map paints the lie itself there, under the tile (the lie carries on past
// the edge: sea under the water on a coast, ground on the land sides).
export function framingPastWorld(corners, halfX, halfZ) {
 return corners.some(p => !(Math.abs(p.x) <= halfX && Math.abs(p.z) <= halfZ));
}

// WHERE A WORLD TILE GOES ON A TURNED MAP: the canvas transform [a, b, c, d,
// e, f] (`ctx.transform`) that puts a `w` by `h` tile of the whole world (pixel
// (0, 0) at minimum x and minimum z) where `toCanvas(x, z)` puts the world.
// The hole map's `toCanvas` is `mapPoint(m, course.toLocal(p))`: a turn and a
// shift, so three points settle it, read from the far corners for precision.
// Deriving it from the same function the outlines use means the tile cannot
// disagree with the ponds and bunkers drawn over it.
export function tileAffine(toCanvas, halfX, halfZ, w, h) {
 const o = toCanvas(-halfX, -halfZ), r = toCanvas(halfX, -halfZ), d = toCanvas(-halfX, halfZ);
 return [(r[0] - o[0]) / w, (r[1] - o[1]) / w, (d[0] - o[0]) / h, (d[1] - o[1]) / h, o[0], o[1]];
}

// A LOOP FILLED A SLICE AT A TIME: `fill(t)` for t = 0 .. total - 1. `run(until,
// now)` fills until the clock `now()` reaches `until`, reading it every `every`
// texels (at least that many a call), and returns whether all are filled.
export function slicedJob(total, fill, every = MAP_GROUND.every) {
 let n = 0;
 return {
  total,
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

// The fine tiles, filled a slice at a time (RGBA, row j is z, column i is x,
// each texel sampled at its centre). `colourAt(x, z, y)` gives the ground's
// colour there as [r, g, b] 0..1 BEFORE light; `lightAt(u, v)` the coarse
// tile's light (relief times height tint) at a fraction of the world across and
// down; `finish(rgb, light)` applies it and returns 0..255 bytes; `unlit(rgb)`
// the same at light 1 (passed so the renderer can keep one per colour); `water`
// the bytes for ground under water (`land` below 0), in both. Split this way so
// the colour rules stay in the renderer, written once, and the loop can be
// tested and timed in Node. `px` is the lit tile, `flat` the unlit one.
export function fineGroundJob({w, h, halfX, halfZ, land, colourAt, lightAt, finish, unlit = rgb => finish(rgb, 1), water, every = MAP_GROUND.every}) {
 const px = new Uint8ClampedArray(w * h * 4), flat = new Uint8ClampedArray(w * h * 4);
 const job = slicedJob(w * h, t => {
  const i = t % w, j = (t - i) / w, u = (i + .5) / w, v = (j + .5) / h, x = (u * 2 - 1) * halfX, z = (v * 2 - 1) * halfZ, y = land(x, z), k = t * 4;
  const rgb = y < 0 ? null : colourAt(x, z, y), out = rgb ? finish(rgb, lightAt(u, v)) : water, bare = rgb ? unlit(rgb) : water;
  px[k] = out[0]; px[k + 1] = out[1]; px[k + 2] = out[2]; px[k + 3] = 255;
  flat[k] = bare[0]; flat[k + 1] = bare[1]; flat[k + 2] = bare[2]; flat[k + 3] = 255;
 }, every);
 return {
  w, h, px, flat,
  get filled() { return job.filled; },
  get done() { return job.done; },
  run: (until, now) => job.run(until, now),
 };
}

// The whole tile at once (tests, tools): the same texels as the job.
export function fineGroundPixels(o) {
 const job = fineGroundJob(o);
 job.run();
 return job.px;
}

// How many slices a tile of `samples` takes at `usPerSample` microseconds a
// sample, `slice` ms a slice and `gap` ms between slices: the plan the renderer
// runs, for the tests and the docs (`wall` is the time to the whole tile).
export function slicePlan(samples, usPerSample, {slice = MAP_GROUND.slice, gap = 0} = {}) {
 const ms = samples * usPerSample / 1000, slices = Math.max(1, Math.ceil(ms / slice));
 return {ms, slices, wall: ms + (slices - 1) * gap};
}

// The coarse tile's light grid (n by n, endpoint-inclusive like the tile's own
// samples) read bilinearly at a fraction (u, v) of the world.
export function gridAt(grid, n, u, v) {
 const fx = Math.min(Math.max(u * (n - 1), 0), n - 1), fz = Math.min(Math.max(v * (n - 1), 0), n - 1);
 const i = Math.min(Math.floor(fx), n - 2), j = Math.min(Math.floor(fz), n - 2), a = fx - i, b = fz - j;
 const p = j * n + i;
 return (grid[p] * (1 - a) + grid[p + 1] * a) * (1 - b) + (grid[p + n] * (1 - a) + grid[p + n + 1] * a) * b;
}
