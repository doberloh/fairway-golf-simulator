// THE LAND MODEL SEEN FROM ABOVE, with no game and no graphics card (piece 6,
// part 1; src/land-shape.js, src/land-read.js).
//
//   node tools/land-map.mjs <biome> <seed> [--holes 18] [--out dir]
//        [--set key=value]... [--relief '{"valley":{"depth":9}}'] [--exag 1]
//        [--cell 8] [--px 1.5] [--no-read]
//
// Writes into `--out` (default bench/land-map/, git-ignored), each with +x
// (red arrow) and +z (blue arrow) marked top left and the search box a white
// line:
//   <biome>-<seed>-<holes>-shade-x<exag>-c2m.png
//                                       a hillshade of `macro` (the coast laid
//                                       on) over the search box and 150 m
//                                       round it, `--px` metres a pixel (about
//                                       1000 pixels on 18 holes), light from
//                                       the top left, heights drawn `--exag`
//                                       times (true by default), tinted low
//                                       green to high tan, a contour every
//                                       2 m, rock red, the sea blue
//   ...-closed.png                      the same with the closed hollows (water
//                                       would stand over 0.3 m) flat cyan
//   ...-valleys.png                     the feature layer alone, blue low, tan high
//   ...-tee.png, -landing.png, -green.png, -flow.png
//                                       land-read.js's site scores and flow,
//                                       one cell a pixel block, over a faint
//                                       hillshade (best over every bearing
//                                       where a score depends on one)
// and prints the numbers each picture should be judged with: the feature
// layer's depth percentiles, the share of the box at 5% slope or less, the
// rock and sea shares, and the times.
import {writeFileSync, mkdirSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import {join} from 'node:path';
import {biomeOf} from '../src/biomes.js';
import {landModel, RELIEF} from '../src/land-shape.js';

const args = process.argv.slice(2);
const flag = (name, d) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : d; };
const VALUED = ['--holes', '--out', '--set', '--relief', '--exag', '--px', '--cell'];
const [biome = 'parkland', seed = 'FAIRWAY'] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && VALUED.includes(args[i - 1])));
const holes = +flag('--holes', 18), out = flag('--out', 'bench/land-map'), exag = +flag('--exag', 1), PX = +flag('--px', 1.5), cell = +flag('--cell', 8);
const extra = {};
args.forEach((a, i) => { if (a === '--set') { const [k, v] = args[i + 1].split('='); extra[k] = isNaN(Number(v)) ? v : Number(v); } });
const merge = (a, b) => { const o = {...a}; for (const k of Object.keys(b)) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a?.[k] ? merge(a[k], b[k]) : b[k]; return o; };
const reliefArg = flag('--relief', null);
const relief = reliefArg ? merge(RELIEF[biome] || {}, JSON.parse(reliefArg)) : undefined;
mkdirSync(out, {recursive: true});

// ---------------------------------------------------------------- PNG
const crcT = new Uint32Array(256).map((_, k) => { let c = k; for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function writePng(file, W, H, rgb) {
 const px = Buffer.alloc((W * 3 + 1) * H);
 for (let j = 0; j < H; j++) { px[j * (W * 3 + 1)] = 0; rgb.copy(px, j * (W * 3 + 1) + 1, j * W * 3, (j + 1) * W * 3); }
 const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
 writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(px)), chunk('IEND', Buffer.alloc(0))]));
 console.log('  wrote', file, `${W}x${H}`);
}
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];

// ---------------------------------------------------------------- the model
const bio = biomeOf(biome);
const settings = {seed, biome, holes, ...extra};
let t0 = performance.now();
const model = landModel(bio, settings, relief ? {relief} : {});
const tModel = performance.now() - t0;
const box = model.searchBox, PAD = 150;
const X0 = box.x0 - PAD, Z0 = box.z0 - PAD, W = Math.ceil((box.x1 - box.x0 + 2 * PAD) / PX), H = Math.ceil((box.z1 - box.z0 + 2 * PAD) / PX);
t0 = performance.now();
const hgt = new Float32Array(W * H), feat = new Float32Array(W * H), rock = new Float32Array(W * H), sea = new Float32Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
 const x = X0 + (i + .5) * PX, z = Z0 + (j + .5) * PX, k = j * W + i;
 hgt[k] = model.height(x, z); feat[k] = model.parts.features(x, z); rock[k] = model.rock(x, z); sea[k] = model.coast ? model.coast.share(x, z) : 0;
}
const tSample = performance.now() - t0;
const inBox = (i, j) => { const x = X0 + (i + .5) * PX, z = Z0 + (j + .5) * PX; return x >= box.x0 && x <= box.x1 && z >= box.z0 && z <= box.z1; };

// Numbers to judge by.
const boxVals = (arr, keep = () => true) => { const v = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (inBox(i, j) && keep(j * W + i)) v.push(arr[j * W + i]); return Float32Array.from(v).sort(); };
const pct = (v, q) => v.length ? v[Math.min(v.length - 1, Math.round(q * (v.length - 1)))] : NaN;
const land = k => sea[k] < .5 && rock[k] < .5;
const fv = boxVals(feat, land), hv = boxVals(hgt, land);
let gentle = 0, n = 0, rockN = 0, seaN = 0, all = 0;
for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
 if (!inBox(i, j)) continue;
 const k = j * W + i; all++;
 if (rock[k] >= .5) rockN++;
 if (sea[k] >= .5) seaN++;
 if (!land(k)) continue;
 // Slope over 3 pixels each way (a 24 m plane at 4 m a pixel).
 const r = Math.max(1, Math.round(12 / PX)), ii0 = Math.max(0, i - r), ii1 = Math.min(W - 1, i + r), jj0 = Math.max(0, j - r), jj1 = Math.min(H - 1, j + r);
 const sx = (hgt[j * W + ii1] - hgt[j * W + ii0]) / ((ii1 - ii0) * PX), sz = (hgt[jj1 * W + i] - hgt[jj0 * W + i]) / ((jj1 - jj0) * PX);
 n++; if (Math.hypot(sx, sz) <= .05) gentle++;
}
const f = v => v.toFixed(1);
console.log(`${biome} ${seed} ${holes} holes: box ${Math.round(box.x1 - box.x0)} x ${Math.round(box.z1 - box.z0)} m centred (${Math.round(box.cx)}, ${Math.round(box.cz)})`);
console.log(`  landModel ${tModel.toFixed(0)} ms; ${W * H} samples ${tSample.toFixed(0)} ms`);
console.log(`  feature layer (land only) p5 ${f(pct(fv, .05))} p25 ${f(pct(fv, .25))} p50 ${f(pct(fv, .5))} p75 ${f(pct(fv, .75))} p95 ${f(pct(fv, .95))} m; span p5-p95 ${f(pct(fv, .95) - pct(fv, .05))} m`);
console.log(`  height above the sea (land only) p5 ${f(pct(hv, .05))} p50 ${f(pct(hv, .5))} p95 ${f(pct(hv, .95))} m; ${(100 * hv.filter(v => v >= 3 && v <= 12).length / Math.max(1, hv.length)).toFixed(0)}% between 3 and 12 m`);
console.log(`  box at 5% slope or less (24 m plane, land only) ${(100 * gentle / Math.max(1, n)).toFixed(0)}%; rock ${(100 * rockN / all).toFixed(0)}%; sea ${(100 * seaN / all).toFixed(0)}%`);
{
 // The roll against the features: base + hills (the tilt taken out) and the
 // feature layer, p5-p95 in the box; and how wide a valley floor is, the
 // median run of pixels across a row in the feature layer's lowest fifth.
 const roll = [], p20 = pct(fv, .2), runs = [];
 for (let j = 0; j < H; j += 2) {
  let run = 0;
  for (let i = 0; i < W; i++) {
   const x = X0 + (i + .5) * PX, z = Z0 + (j + .5) * PX;
   if (!inBox(i, j)) { if (run) runs.push(run); run = 0; continue; }
   if (i % 2 === 0) roll.push(model.parts.base(x, z) - model.tilt(x, z) + model.parts.hills(x, z));
   if (feat[j * W + i] <= p20 && land(j * W + i)) run++; else { if (run) runs.push(run); run = 0; }
  }
  if (run) runs.push(run);
 }
 const rv = Float32Array.from(roll).sort(), wv = Float32Array.from(runs).sort();
 console.log(`  roll (base + hills, no tilt) p5-p95 ${f(pct(rv, .95) - pct(rv, .05))} m against the features' ${f(pct(fv, .95) - pct(fv, .05))} m; valley floor across a row: median ${Math.round(pct(wv, .5) * PX)} m, p75 ${Math.round(pct(wv, .75) * PX)} m`);
}

// ---------------------------------------------------------------- pictures
const lo = pct(hv, .02), hi = pct(hv, .98);
function shadeAt(arr, i, j, ex) {
 const a = arr[j * W + Math.max(0, i - 1)], b = arr[j * W + Math.min(W - 1, i + 1)], c = arr[Math.max(0, j - 1) * W + i], d = arr[Math.min(H - 1, j + 1) * W + i];
 const nx = -(b - a) / (2 * PX) * ex, nz = -(d - c) / (2 * PX) * ex, len = Math.hypot(nx, nz, 1);
 // Light from the north-west (up-left of the picture), 45 degrees up.
 const L = [-.5, .7071, -.5];
 return Math.max(0, (nx * L[0] + L[1] + nz * L[2]) / len);
}
// The way the picture lies: +x to the right (red arrow, X), +z down (blue
// arrow, Z), in the top-left corner; there is no north in the game's frame,
// the coast is always at +x.
const GLYPH = {X: ['10001', '01010', '00100', '01010', '10001'], Z: ['11111', '00010', '00100', '01000', '11111']};
function marks(rgb) {
 const put = (i, j, c) => { if (i >= 0 && j >= 0 && i < W && j < H) rgb.set(c, (j * W + i) * 3); };
 const S = Math.max(2, Math.round(W / 250)), o = 8 * S, len = 24 * S, red = [220, 40, 40], blue = [40, 60, 220];
 for (let t = 0; t < len; t++) for (let w = -Math.floor(S / 2); w <= Math.floor(S / 2); w++) { put(o + t, o + w, red); put(o + w, o + t, blue); }
 for (let t = 0; t < 4 * S; t++) for (let w = -t; w <= t; w++) { put(o + len + 4 * S - t, o + Math.round(w / 2), red); put(o + Math.round(w / 2), o + len + 4 * S - t, blue); }
 const glyph = (g, gi, gj, c) => { for (let r = 0; r < 5; r++) for (let q = 0; q < 5; q++) if (g[r][q] === '1') for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) put(gi + q * S + a, gj + r * S + b, c); };
 glyph(GLYPH.X, o + len + 6 * S, o - 2 * S, red);
 glyph(GLYPH.Z, o - 2 * S, o + len + 6 * S, blue);
}
function boxLine(rgb, i, j) {
 const x = X0 + (i + .5) * PX, z = Z0 + (j + .5) * PX, e = PX * 1.25;
 const onX = (Math.abs(x - box.x0) < e || Math.abs(x - box.x1) < e) && z >= box.z0 && z <= box.z1;
 const onZ = (Math.abs(z - box.z0) < e || Math.abs(z - box.z1) < e) && x >= box.x0 && x <= box.x1;
 if (onX || onZ) rgb.set([255, 255, 255], (j * W + i) * 3);
}
const tag = `${biome}-${seed}-${holes}`;
// The hillshade's name says how it is drawn: heights times `exag`, a contour every 2 m.
const shadeName = `shade-x${exag}-c2m`;
let shadeRgb;
{
 const rgb = Buffer.alloc(W * H * 3);
 shadeRgb = rgb;
 for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const k = j * W + i, t = Math.max(0, Math.min(1, (hgt[k] - lo) / Math.max(1e-6, hi - lo)));
  let c = t < .5 ? mix([70, 125, 60], [160, 165, 90], t * 2) : mix([160, 165, 90], [190, 150, 110], (t - .5) * 2);
  c = mix(c, [175, 80, 60], Math.min(1, rock[k]) * .7);
  c = mix(c, [40, 80, 170], sea[k]);
  const sh = shadeAt(hgt, i, j, exag), lit = .35 + .9 * sh;
  c = c.map(v => Math.max(0, Math.min(255, v * lit)));
  // A thin contour every 2 m.
  const band = v => Math.floor(v / 2);
  if (i < W - 1 && j < H - 1 && (band(hgt[k]) !== band(hgt[k + 1]) || band(hgt[k]) !== band(hgt[k + W])) && sea[k] < .5) c = c.map(v => v * .72);
  rgb.set(c.map(Math.round), k * 3);
  boxLine(rgb, i, j);
 }
 marks(rgb);
 writePng(join(out, `${tag}-${shadeName}.png`), W, H, rgb);
}
{
 const rgb = Buffer.alloc(W * H * 3), fl = pct(fv, .02), fh = pct(fv, .98);
 for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const k = j * W + i, t = Math.max(0, Math.min(1, (feat[k] - fl) / Math.max(1e-6, fh - fl)));
  const c = mix([40, 70, 150], [220, 190, 130], t).map(v => v * (.5 + .6 * shadeAt(feat, i, j, exag)));
  rgb.set(c.map(v => Math.round(Math.min(255, v))), k * 3);
  boxLine(rgb, i, j);
 }
 writePng(join(out, `${tag}-valleys.png`), W, H, rgb);
}

// ---------------------------------------------------------------- site scores
if (!args.includes('--no-read')) {
 let readLand;
 try { ({readLand} = await import('../src/land-read.js')); } catch { readLand = null; }
 if (readLand) {
  const box2 = {x0: box.x0, z0: box.z0, x1: box.x1, z1: box.z1};
  const times = [];
  let read;
  readLand(model, box2, 16); // warm the code first, so the times below are not the first run's
  // Three runs of each, the best (the session chooses READ_CELL from these).
  for (const c of [8, 12]) {
   let best = Infinity, r;
   for (let rep = 0; rep < 3; rep++) { const t = performance.now(); r = readLand(model, box2, c); best = Math.min(best, performance.now() - t); }
   times.push(`${c} m best of 3 ${best.toFixed(0)} ms (${r.nx}x${r.nz})`);
   if (c === cell) read = r;
  }
  if (!read) read = readLand(model, box2, cell);
  console.log(`  readLand ${times.join(', ')}`);
  let ponded = 0, cells = 0;
  for (let j = 0; j < read.nz; j++) for (let i = 0; i < read.nx; i++) {
   const x = read.x0 + i * read.cell, z = read.z0 + j * read.cell;
   if (x < box.x0 || x > box.x1 || z < box.z0 || z > box.z1) continue;
   cells++; if (read.pond[j * read.nx + i] > .3) ponded++;
  }
  console.log(`  closed hollows (water would stand over 0.3 m): ${(100 * ponded / cells).toFixed(1)}% of the box`);
  {
   // The closed hollows, flat cyan over the hillshade: ground that cannot
   // drain out of the read grid (water would stand over 0.3 m).
   const rgb = Buffer.from(shadeRgb), {sampleGrid} = await import('../src/land-read.js');
   for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = X0 + (i + .5) * PX, z = Z0 + (j + .5) * PX;
    if (sampleGrid(read, read.pond, x, z) > .3) rgb.set([60, 220, 230], (j * W + i) * 3);
   }
   for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) boxLine(rgb, i, j);
   marks(rgb);
   writePng(join(out, `${tag}-closed.png`), W, H, rgb);
  }
  const heat = t => t <= 0 ? [20, 20, 40] : t < .5 ? mix([30, 40, 140], [200, 60, 90], t * 2) : mix([200, 60, 90], [255, 230, 80], (t - .5) * 2);
  const draw = (name, grid, scale = v => v) => {
   const rgb = Buffer.alloc(W * H * 3);
   const vals = [], landVals = [];
   for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = X0 + (i + .5) * PX, z = Z0 + (j + .5) * PX, k = j * W + i;
    const ci = Math.round((x - read.x0) / read.cell), cj = Math.round((z - read.z0) / read.cell);
    const inside = ci >= 0 && cj >= 0 && ci < read.nx && cj < read.nz;
    const v = inside ? Math.max(0, Math.min(1, scale(grid[cj * read.nx + ci]))) : 0;
    if (inside && inBox(i, j)) { vals.push(v); if (land(k)) landVals.push(v); }
    const sh = .45 + .55 * shadeAt(hgt, i, j, exag);
    const c = heat(v).map(q => q * (.55 + .45 * sh));
    rgb.set((sea[k] > .5 ? [20, 40, 90] : c).map(q => Math.round(Math.min(255, q))), k * 3);
    boxLine(rgb, i, j);
   }
   const sv = Float32Array.from(vals).sort();
   console.log(`  ${name}: p50 ${pct(sv, .5).toFixed(2)} p90 ${pct(sv, .9).toFixed(2)} p99 ${pct(sv, .99).toFixed(2)}; share over .5 ${(100 * sv.filter(v => v > .5).length / Math.max(1, sv.length)).toFixed(1)}% of the box, ${(100 * landVals.filter(v => v > .5).length / Math.max(1, landVals.length)).toFixed(1)}% of its land (not rock, not sea)`);
   marks(rgb);
   writePng(join(out, `${tag}-${name}.png`), W, H, rgb);
  };
  draw('tee', read.teeSite);
  draw('landing', read.landingSite);
  draw('green', read.greenSite);
  draw('flow', read.flow, v => Math.log10(Math.max(1, v)) / 6);
 }
}
