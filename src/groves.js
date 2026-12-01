// THE PACIFIC NORTHWEST'S NATIVE GRASS IN GROVES (the owner, 1 December 2026,
// of generator 104's circle under every rough tree: "i want the patches to feel
// more connected instead of just adding under every tree. Can we do a better
// job of combining into one shape so it doesnt look like bubbles under the
// trees? Maybe only add it if there are a certain amount of trees close to one
// another?"). Pure: no DOM, no three.js (tests/groves.test.mjs).
//
// A tree counts only as part of a GROVE: `min` trees or more whose trunks
// chain to one another within `link` metres. A lone tree or a pair lays none.
// A grove's ground is ONE shape: every grove tree adds a smooth bump to a
// field (1 at its trunk, falling to 0 at `reach` metres, (1 - (d/reach)^2)^2),
// and the ground is where the field passes `level` -- so neighbours' bumps add
// up between them and the gaps and necks close, the outline bends smoothly
// where two trees meet, and every trunk is inside (its own bump alone is 1, over
// any level under 1). The level is wobbled by a broad noise (`wobble` of it
// either way, over `scale` metres), so the outer edge is no circle's arc; and a
// pocket of rough the shape closes round, smaller than `fill` square metres, is
// filled. The result is a mask on the ground atlas's grid, which course.js lays
// into the landform's channel b as generator 104 laid its circles (landforms.js
// underBake): the gate on channel b, the lie, the paint, the carpet and the map
// read the same bytes as before. Every number PLACED (biomes.js TERRAIN.pacnw
// `groves`).

// The groves among `trees` ({x, z}): lists of trees, each `min` or more long,
// linked trunk to trunk within `link` metres (single linkage).
export function groveClusters(trees, {link, min}) {
 const n = trees.length, parent = Int32Array.from({length: n}, (_, i) => i);
 const find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
 const cells = new Map(), key = (i, j) => i + ',' + j;
 trees.forEach((t, k) => { const c = key(Math.floor(t.x / link), Math.floor(t.z / link)); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(k); });
 trees.forEach((t, k) => {
  const i = Math.floor(t.x / link), j = Math.floor(t.z / link);
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) for (const m of cells.get(key(i + di, j + dj)) || []) {
   if (m <= k) continue;
   const u = trees[m];
   if (Math.hypot(u.x - t.x, u.z - t.z) <= link) { const a = find(k), b = find(m); if (a !== b) parent[a] = b; }
  }
 });
 const groups = new Map();
 trees.forEach((t, k) => { const r = find(k); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(t); });
 return [...groups.values()].filter(g => g.length >= min);
}

// The groves' ground on a grid of Sx by Sz texels over [-ex, ex] by [-ez, ez]
// (texel centres at (i + .5) / S, as landforms.js bakes): a Uint8Array, 1 inside.
// `noise(x, z)` a broad 0-1 noise (landforms.js fbm), for the wobble.
export function groveMask(trees, o, {Sx, Sz, ex, ez}, noise = () => .5) {
 const field = new Float32Array(Sx * Sz), mask = new Uint8Array(Sx * Sz);
 const tx = 2 * ex / Sx, tz = 2 * ez / Sz, R = o.reach;
 const groves = groveClusters(trees, o);
 let i0 = Sx, i1 = -1, j0 = Sz, j1 = -1;
 for (const g of groves) for (const t of g) {
  const a = Math.max(0, Math.floor((t.x - R + ex) / tx)), b = Math.min(Sx - 1, Math.ceil((t.x + R + ex) / tx));
  const c = Math.max(0, Math.floor((t.z - R + ez) / tz)), d = Math.min(Sz - 1, Math.ceil((t.z + R + ez) / tz));
  i0 = Math.min(i0, a); i1 = Math.max(i1, b); j0 = Math.min(j0, c); j1 = Math.max(j1, d);
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) {
   const x = (i + .5) * tx - ex, z = (j + .5) * tz - ez, q = ((x - t.x) ** 2 + (z - t.z) ** 2) / (R * R);
   if (q < 1) field[j * Sx + i] += (1 - q) * (1 - q);
  }
 }
 if (i1 < 0) return {mask, groves};
 for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
  const k = j * Sx + i;
  if (!field[k]) continue;
  const x = (i + .5) * tx - ex, z = (j + .5) * tz - ez;
  if (field[k] >= o.level * (1 + (o.wobble ?? 0) * (2 * noise(x, z) - 1))) mask[k] = 1;
 }
 // Pockets: each piece of the grid outside the shape that touches no edge of
 // the grid and is under `fill` square metres is filled (4-connected).
 if (o.fill > 0) {
  const seen = new Uint8Array(Sx * Sz), queue = new Int32Array(Sx * Sz), most = o.fill / (tx * tz);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
   const s = j * Sx + i;
   if (mask[s] || seen[s]) continue;
   let head = 0, tail = 0, edge = false; queue[tail++] = s; seen[s] = 1;
   while (head < tail) {
    const k = queue[head++], ki = k % Sx, kj = (k - ki) / Sx;
    // Outside the groves' box is outside every shape: a piece reaching it is open rough.
    // (Walked to the end either way: a piece left half walked would be met
    // again as a smaller piece and filled.)
    if (ki <= i0 || ki >= i1 || kj <= j0 || kj >= j1) edge = true;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
     const ni = ki + di, nj = kj + dj;
     if (ni < i0 || ni > i1 || nj < j0 || nj > j1) continue;
     const m = nj * Sx + ni;
     if (!mask[m] && !seen[m]) { seen[m] = 1; queue[tail++] = m; }
    }
   }
   if (!edge && tail <= most) for (let q = 0; q < tail; q++) mask[queue[q]] = 1;
  }
 }
 return {mask, groves};
}
