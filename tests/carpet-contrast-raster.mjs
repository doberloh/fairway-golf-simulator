// The small rasteriser of the rough's contrast (not a test file: read by
// tests/carpet-contrast.test.mjs and by the study's solver,
// docs/studies/fairway-1-0/contrast-solve.mjs). Real lawn patches --
// carpetCell, bladeHeight, patchScale and the matrix vegetation.js builds
// (turned, mirrored, stretched) -- seen orthographically from `elev` degrees,
// each pixel the nearest blade's colour or the paint (1), as a luminance
// ratio to the paint. Light, shadow and the tone curve are not modelled (the
// same normal lights blade and ground alike, vegetation.js groundLit).
import {carpetBlades, carpetCell, tileRandom, bladeHeight, patchScale, thinAt, bladeSpread, patchColour, CLEAR} from '../src/floor.js';

const frac = v => v - Math.floor(v);
export const lum = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
const TIER = {tile: 16, range: 2, fade: [20, 32], density: 1};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// A screen pixel at slant distance R from the play camera's 53-degree, 900-row view.
export const pixel = R => R * 53 / 900 * Math.PI / 180;

// A lawn kind `lawn` (KINDS.lawn, or a stop of it) made ready to draw.
// `own` (the last five): a kind of the lawn's colouring on another shape at
// its own height (floor.js `grama`), its patches at that height.
export function lawnScene(lawn, seed = 'contrast', own = false) {
 const geo = carpetBlades({...lawn, key: own ? 'grama' : 'lawn'}, seed + ':carpet'), spread = bladeSpread(lawn, geo), nb = geo.shade.length / 3, rnd = tileRandom(seed, 0, 0), patches = [];
 for (let i = 0; i < 36 * 36; i++) {
  const s = carpetCell(rnd, 0, 0, TIER, i), h = bladeHeight(own ? {kind: 'grama', height: lawn.height} : {kind: 'lawn'}, 1, s.u), q = patchScale(lawn, h);
  const mirror = (s.keep * 997) % 1 < .5 ? -1 : 1, sx = .85 + .3 * ((s.u * 613) % 1), sz = .85 + .3 * ((s.roll * 389) % 1);
  patches.push({...s, h, sx: q * sx * mirror, sz: q * sz, colour: patchColour(lawn, s.value)});
 }
 return {lawn, geo, spread, nb, patches};
}
export function render(scene, elev, {keepOf = null, px = .008, win = 4, cx = 8, cz = 8, az = .7} = {}) {
 const {lawn, geo, spread, nb, patches} = scene;
 const th = elev * Math.PI / 180, st = Math.sin(th), ct = Math.cos(th), fx = Math.cos(az), fz = Math.sin(az), rx = -fz, rz = fx;
 const W = Math.round(2 * win / px), H = Math.round((2 * win * st + .4 * ct) / px) + 2, v0 = -win * st;
 const L = new Float32Array(W * H).fill(NaN), dep = new Float32Array(W * H).fill(Infinity);
 for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const f = (v0 + j * px) / st; if (Math.abs(f) <= win) { L[j * W + i] = 1; dep[j * W + i] = f * ct; } }
 const proj = (x, y, z) => { const dx = x - cx, dz = z - cz, f = dx * fx + dz * fz; return [dx * rx + dz * rz, f * st + y * ct, f * ct - y * st]; };
 for (const p of patches) {
  if (Math.abs(p.x - cx) > win + .5 || Math.abs(p.z - cz) > win + .5) continue;
  const kp = keepOf ? keepOf(p) : 1;
  if (!(kp > 1e-3)) continue;
  const c = Math.cos(p.turn), s = Math.sin(p.turn);
  for (let b = 0; b < nb; b++) {
   const V = [0, 1, 2].map(t => { const o = (b * 3 + t) * 3, lx = geo.position[o] * p.sx * kp, ly = geo.position[o + 1] * p.h * kp, lz = geo.position[o + 2] * p.sz * kp;
    const sh = geo.shade[b * 3 + t], f = spread ? spread[b * 3 + t] : 1, D = lawn.rootDark ?? 1, col = lawn.tipRatio.map(r => (D + (r - D) * sh) * f);
    return {q: proj(p.x + lx * c + lz * s, ly, p.z - lx * s + lz * c), l: lum(p.colour.map((pc, i) => pc * col[i]))}; });
   const [A, B, C] = V, den = (B.q[1] - C.q[1]) * (A.q[0] - C.q[0]) + (C.q[0] - B.q[0]) * (A.q[1] - C.q[1]);
   if (Math.abs(den) < 1e-12) continue;
   const x0 = Math.min(A.q[0], B.q[0], C.q[0]), x1 = Math.max(A.q[0], B.q[0], C.q[0]), y0 = Math.min(A.q[1], B.q[1], C.q[1]), y1 = Math.max(A.q[1], B.q[1], C.q[1]);
   for (let j = Math.max(0, Math.floor((y0 - v0) / px)); j <= Math.min(H - 1, Math.ceil((y1 - v0) / px)); j++)
    for (let i = Math.max(0, Math.floor((x0 + win) / px)); i <= Math.min(W - 1, Math.ceil((x1 + win) / px)); i++) {
     const u = -win + i * px, v = v0 + j * px, a = ((B.q[1] - C.q[1]) * (u - C.q[0]) + (C.q[0] - B.q[0]) * (v - C.q[1])) / den, bb = ((C.q[1] - A.q[1]) * (u - C.q[0]) + (A.q[0] - C.q[0]) * (v - C.q[1])) / den, g = 1 - a - bb;
     if (a < 0 || bb < 0 || g < 0) continue;
     const k = j * W + i, d = a * A.q[2] + bb * B.q[2] + g * C.q[2];
     if (L[k] !== L[k] || d >= dep[k]) continue;
     dep[k] = d; L[k] = a * A.l + bb * B.l + g * C.l;
    }
  }
 }
 return {W, H, L, st, px};
}
// The mean, and the s.d. between blocks `bw` wide and `bh` tall (screen metres).
export function stats({W, H, L, px}, bw = 0, bh = bw) {
 let s = 0, n = 0; for (const v of L) if (v === v) { s += v; n++; }
 const out = {mean: s / n};
 if (bw) {
  const nw = Math.max(1, Math.round(bw / px)), nh = Math.max(1, Math.round(bh / px)), vals = [];
  for (let j = 0; j + nh <= H; j += nh) for (let i = 0; i + nw <= W; i += nw) { let t = 0, m = 0; for (let y = j; y < j + nh; y++) for (let x = i; x < i + nw; x++) { const v = L[y * W + x]; if (v === v) { t += v; m++; } } if (m === nw * nh) vals.push(t / m); }
  const mu = vals.reduce((a, b) => a + b, 0) / vals.length; out.sd = Math.sqrt(vals.reduce((a, b) => a + (b - mu) ** 2, 0) / vals.length);
 }
 return out;
}
// The card's keep for a patch `d` metres past the ball along the view, on a
// tier of `density` and `fade` (thinning, fade, the ball's patch if any).
export function keepPast(d, t, az = .7) {
 const bx = 8 - d * Math.cos(az), bz = 8 - d * Math.sin(az), hash = p => frac(Math.sin(p.x * 12.9898 + p.z * 78.233) * 43758.5453);
 return p => {
  if (!(p.keep < t.density)) return 0;
  const dist = Math.hypot(p.x - bx, p.z - bz), B = CLEAR.ball;
  let k = (1 - sm(t.fade[0], t.fade[1], dist)) * thinAt(dist, t.fade[0], hash(p));
  if (B && dist < B.to) k *= dist < B.clear[1] ? sm(B.clear[0], B.clear[1], dist) * B.keep : B.keep + (1 - B.keep) * sm(B.from, B.to, dist);
  return k;
 };
}
export const TIERS_SEEN = [{density: 1, fade: [20, 32]}, {density: .75, fade: [20, 32]}, {density: .5, fade: [10, 16]}];
export const playElev = d => Math.atan2(9, 23 + d) * 180 / Math.PI;
