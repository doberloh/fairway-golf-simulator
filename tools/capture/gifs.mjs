// A SHORT LOOPING GIF FROM A CLIP (18 December 2026, the 0.9.29 website
// retake: "videos, gifs, screenshots for features").
//
//   node tools/capture/gifs.mjs <clip.mp4|.webm> <start s> <length s> [--width 800] [--fps 20]
//        [--out file.gif] [--dither 10] [--keep 6] [--looks 3] [--crop x,y,w,h]
//
// `--crop` takes part of the clip (in its own pixels) before scaling: the
// putt's cup is small in the whole 4K picture, and a 1600x900 part of the
// master scaled to 800 is still sharper than the 1080p copy.
//
// There is no ffmpeg on this machine, so everything is done here:
// - THE FRAMES are decoded from the clip itself with WebCodecs in the capture
//   browser (a <video> from a file taints a canvas, and seeking one returned
//   the same frame over and over: motion.mjs). The master MP4 is the best
//   source (3840x2160, 80 Mbit/s); every third frame of 60 is exactly 20 fps.
//   Each is halved in steps down to the width, as capture.mjs `save` does, so
//   the edges stay clean.
// - TWO PASSES FOR THE PALETTE: the first reads every frame into one colour
//   histogram and cuts ONE palette of 255 colours from it (median cut), so the
//   whole gif shares the colours the grass actually has and nothing flickers
//   from frame to frame; the second maps each frame onto it. Grass bands when
//   a gradient falls between two palette colours, so the mapping is dithered
//   with an 8x8 ordered (Bayer) pattern, `--dither` its strength in 0-255
//   steps: unlike error diffusion it is the same pattern every frame, so a
//   still part of the picture stays still and costs nothing.
// - SMALLER FRAMES: a pixel whose colour is within `--keep` (0-255, per
//   channel) of what the gif already shows there is left transparent, and each
//   frame is cut to the box of what changed. `--keep 0` is lossless against
//   the palette mapping.
// - `--looks n` writes n frames of the finished gif (as it shows them, every
//   change laid over the last) as JPEGs beside it, to look at.
// Prints the size, the frames and the time. Closes its browser.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {readMp4, readWebm} from './mux.mjs';

// ------------------------------------------------------------ decoding
// The frames `want` (indices at the clip's own rate) of a clip, each scaled
// to `width`, handed to `onFrame(index, rgba, w, h)` in order. `browser` is a
// Playwright browser (any: decoding is on the processor).
export async function decodeFrames(browser, file, {want, width, onFrame, crop = null}) {
  const buf = fs.readFileSync(file);
  const isMp4 = buf.toString('latin1', 4, 8) === 'ftyp';
  const info = isMp4 ? readMp4(buf) : readWebm(buf);
  const wanted = [...new Set(want)].filter(i => i >= 0 && i < info.frames).sort((a, b) => a - b);
  if (!wanted.length) throw Error(`decodeFrames: none of the frames asked for is in ${file} (${info.frames} frames)`);
  // From the key frame at or before the first wanted frame to the last.
  let from = wanted[0]; while (from > 0 && !info.samples[from].key) from--;
  const to = wanted.at(-1);
  const page = await browser.newPage();
  const blank = path.join(path.dirname(path.resolve(file)), '.decode.html');
  fs.writeFileSync(blank, '<!doctype html><title>decode</title>');
  try {
    await page.goto(pathToFileURL(blank).href);
    await page.exposeFunction('__sampleOf', i => { const s = info.samples[i]; return buf.subarray(s.offset, s.offset + s.size).toString('base64'); });
    const got = [];
    await page.exposeFunction('__frameOut', (i, b64, w, h) => { got.push(i); return onFrame(i, Buffer.from(b64, 'base64'), w, h); });
    const codec = isMp4 ? info.codec : info.codec === 'V_VP9' ? 'vp09.00.51.08' : 'av01.0.12M.08';
    const res = await page.evaluate(async ([codec, desc, from, to, wanted, keys, fps, width, crop]) => {
      const want = new Set(wanted), b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
      const toB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
      let pending = Promise.resolve(), err = null, out = 0;
      const scale = frame => {
        // The part of the picture wanted (all of it unless `crop`), halved in steps.
        const sx = crop ? crop[0] : 0, sy = crop ? crop[1] : 0, sw = crop ? crop[2] : frame.displayWidth, sh = crop ? crop[3] : frame.displayHeight;
        let c = new OffscreenCanvas(sw, sh); c.getContext('2d').drawImage(frame, sx, sy, sw, sh, 0, 0, sw, sh);
        let w = sw, h = sh;
        while (w / 2 >= width) { const n = new OffscreenCanvas(Math.round(w / 2), Math.round(h / 2)), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, n.width, n.height); c = n; w = n.width; h = n.height; }
        const o = new OffscreenCanvas(width, Math.round(width * h / w)), g = o.getContext('2d', {willReadFrequently: true});
        g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height);
        return {data: g.getImageData(0, 0, o.width, o.height).data, w: o.width, h: o.height};
      };
      const dec = new VideoDecoder({
        output: frame => {
          const i = Math.round(frame.timestamp * fps / 1e6);
          if (want.has(i)) { const s = scale(frame); out++; pending = pending.then(() => window.__frameOut(i, toB64(new Uint8Array(s.data.buffer)), s.w, s.h)); }
          frame.close();
        },
        error: e => { err = e.message; },
      });
      const config = {codec, hardwareAcceleration: 'prefer-software', ...(desc ? {description: b64(desc)} : {})};
      const ok = await VideoDecoder.isConfigSupported(config);
      if (!ok.supported) return {error: `decoder not supported: ${codec}`};
      dec.configure(config);
      for (let i = from; i <= to; i++) {
        const data = b64(await window.__sampleOf(i));
        dec.decode(new EncodedVideoChunk({type: keys.includes(i) || i === from ? 'key' : 'delta', timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps), data}));
        while (dec.decodeQueueSize > 4) await new Promise(r => setTimeout(r, 2));
        if (err) return {error: err};
      }
      await dec.flush(); await pending; dec.close();
      return {error: err, out};
    }, [codec, info.avcC ? info.avcC.toString('base64') : null, from, to, wanted, info.samples.map((s, i) => s.key ? i : -1).filter(i => i >= 0 && i >= from && i <= to), info.fps, width, crop]);
    if (res.error) throw Error(`decodeFrames ${file}: ${res.error}`);
    if (got.length !== wanted.length) throw Error(`decodeFrames ${file}: ${got.length} of ${wanted.length} frames came out`);
    return info;
  } finally { await page.close(); fs.rmSync(blank, {force: true}); }
}

// ------------------------------------------------------------ the palette
// Median cut over a histogram of 5 bits a channel, weighted by how often
// each colour is seen across every frame.
export function medianCut(hist, colours = 255) {
  const bins = [];
  for (let k = 0; k < hist.count.length; k++) if (hist.count[k]) bins.push(k);
  const ch = (k, c) => (k >> (10 - c * 5)) & 31;
  let boxes = [{bins}];
  const stats = b => {
    let n = 0, lo = [31, 31, 31], hi = [0, 0, 0];
    for (const k of b.bins) { n += hist.count[k]; for (let c = 0; c < 3; c++) { const v = ch(k, c); if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } }
    const range = [0, 1, 2].map(c => hi[c] - lo[c]), axis = range.indexOf(Math.max(...range));
    return Object.assign(b, {n, axis, range: range[axis], score: range[axis] * Math.sqrt(n)});
  };
  boxes.forEach(stats);
  while (boxes.length < colours) {
    boxes.sort((a, b) => b.score - a.score);
    const b = boxes[0];
    if (b.range === 0 || b.bins.length < 2) break;
    b.bins.sort((p, q) => ch(p, b.axis) - ch(q, b.axis));
    let half = b.n / 2, acc = 0, cut = 1;
    for (let i = 0; i < b.bins.length; i++) { acc += hist.count[b.bins[i]]; if (acc >= half) { cut = Math.min(b.bins.length - 1, Math.max(1, i + (i === 0 ? 1 : 0))); break; } }
    const a = stats({bins: b.bins.slice(0, cut)}), c = stats({bins: b.bins.slice(cut)});
    boxes.splice(0, 1, a, c);
  }
  return boxes.map(b => {
    let n = 0, r = 0, g = 0, bl = 0;
    for (const k of b.bins) { const m = hist.count[k]; n += m; r += hist.r[k]; g += hist.g[k]; bl += hist.b[k]; }
    return [Math.round(r / n), Math.round(g / n), Math.round(bl / n)];
  });
}

// ------------------------------------------------------------ LZW
function lzw(indices, minCode = 8) {
  const out = [], clear = 1 << minCode, eoi = clear + 1;
  let bits = 0, acc = 0, size = minCode + 1, next = eoi + 1;
  const emit = code => { acc |= code << bits; bits += size; while (bits >= 8) { out.push(acc & 255); acc >>>= 8; bits -= 8; } };
  // The dictionary: (prefix, byte) -> code, with a stamp so a clear is free.
  const codeOf = new Int16Array(4096 * 256), stampOf = new Int32Array(4096 * 256);
  let stamp = 1;
  emit(clear);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const c = indices[i], key = prefix * 256 + c;
    if (stampOf[key] === stamp) { prefix = codeOf[key]; continue; }
    emit(prefix);
    if (next < 4096) {
      stampOf[key] = stamp; codeOf[key] = next++;
      if (next > (1 << size) && size < 12) size++;
    } else { emit(clear); stamp++; size = minCode + 1; next = eoi + 1; }
    prefix = c;
  }
  emit(prefix); emit(eoi);
  if (bits > 0) out.push(acc & 255);
  return Buffer.from(out);
}
const subBlocks = data => { const parts = []; for (let i = 0; i < data.length; i += 255) { const n = Math.min(255, data.length - i); parts.push(Buffer.from([n]), data.subarray(i, i + n)); } parts.push(Buffer.from([0])); return Buffer.concat(parts); };

// ------------------------------------------------------------ the gif
const BAYER = (() => { const m = [[0, 2], [3, 1]]; let b = m; for (let s = 2; s < 8; s *= 2) { const n = []; for (let y = 0; y < s * 2; y++) { n.push([]); for (let x = 0; x < s * 2; x++) n[y].push(4 * b[y % s][x % s] + m[Math.floor(y / s)][Math.floor(x / s)]); } b = n; } return b.flat().map(v => (v + .5) / 64 - .5); })();

// frames: [{rgba, w, h}] all the same size. Returns {gif: Buffer, shown: [Uint8Array of palette indices per frame], palette}.
export function encodeGif(frames, {fps = 20, dither = 10, keep = 6, colours = 255} = {}) {
  const {w, h} = frames[0], N = w * h, T = colours;   // T: the transparent index
  // Pass 1: one histogram over every frame.
  const hist = {count: new Float64Array(32768), r: new Float64Array(32768), g: new Float64Array(32768), b: new Float64Array(32768)};
  for (const f of frames) for (let p = 0; p < N; p++) {
    const r = f.rgba[p * 4], g = f.rgba[p * 4 + 1], b = f.rgba[p * 4 + 2], k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    hist.count[k]++; hist.r[k] += r; hist.g[k] += g; hist.b[k] += b;
  }
  const pal = medianCut(hist, colours);
  while (pal.length < colours) pal.push([0, 0, 0]);
  // The nearest palette colour, cached at 6 bits a channel.
  const cache = new Int16Array(1 << 18).fill(-1);
  const nearest = (r, g, b) => {
    const k = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
    let v = cache[k];
    if (v < 0) { let best = 1e9; const R = (r & ~3) + 2, G = (g & ~3) + 2, B = (b & ~3) + 2; for (let i = 0; i < colours; i++) { const p = pal[i], d = 2 * (p[0] - R) ** 2 + 4 * (p[1] - G) ** 2 + 3 * (p[2] - B) ** 2; if (d < best) { best = d; v = i; } } cache[k] = v; }
    return v;
  };
  const clamp = v => v < 0 ? 0 : v > 255 ? 255 : v | 0;
  const head = Buffer.concat([Buffer.from('GIF89a'), Buffer.from([w & 255, w >> 8, h & 255, h >> 8, 0xf7, 0, 0])]);
  const table = Buffer.alloc(256 * 3); pal.forEach((p, i) => { table[i * 3] = p[0]; table[i * 3 + 1] = p[1]; table[i * 3 + 2] = p[2]; });
  const loop = Buffer.from([0x21, 0xff, 0x0b, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0]);
  const parts = [head, table, loop], delay = Math.round(100 / fps);
  const shown = new Uint8Array(N), shownFrames = [];
  frames.forEach((f, fi) => {
    // Pass 2: each pixel onto the palette, dithered by the fixed pattern.
    const idx = new Uint8Array(N);
    for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) {
      const d = BAYER[(y & 7) * 8 + (x & 7)] * dither;
      idx[p] = nearest(clamp(f.rgba[p * 4] + d), clamp(f.rgba[p * 4 + 1] + d), clamp(f.rgba[p * 4 + 2] + d));
    }
    // What changes from what is shown: the rest stays (transparent).
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    const out = new Uint8Array(N);
    for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) {
      let same = false;
      if (fi > 0) {
        if (idx[p] === shown[p]) same = true;
        else if (keep > 0) { const s = pal[shown[p]]; same = Math.abs(s[0] - f.rgba[p * 4]) <= keep && Math.abs(s[1] - f.rgba[p * 4 + 1]) <= keep && Math.abs(s[2] - f.rgba[p * 4 + 2]) <= keep; }
      }
      if (same) out[p] = T;
      else { out[p] = idx[p]; shown[p] = idx[p]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    shownFrames.push(shown.slice());
    if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0; }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, box = new Uint8Array(bw * bh);
    for (let y = 0; y < bh; y++) box.set(out.subarray((y0 + y) * w + x0, (y0 + y) * w + x0 + bw), y * bw);
    // Graphic control: leave the frame in place (disposal 1), index T transparent.
    parts.push(Buffer.from([0x21, 0xf9, 4, (1 << 2) | 1, delay & 255, delay >> 8, T, 0]));
    parts.push(Buffer.from([0x2c, x0 & 255, x0 >> 8, y0 & 255, y0 >> 8, bw & 255, bw >> 8, bh & 255, bh >> 8, 0]));
    parts.push(Buffer.from([8]), subBlocks(lzw(box, 8)));
  });
  parts.push(Buffer.from([0x3b]));
  return {gif: Buffer.concat(parts), shown: shownFrames, palette: pal};
}

// ------------------------------------------------------------ the command
export async function makeGif(browser, {clip, start, length, width = 800, fps = 20, out, dither = 10, keep = 6, looks = 0, crop = null}) {
  const t0 = Date.now();
  const head = fs.readFileSync(clip).subarray(0, 8).toString('latin1', 4, 8) === 'ftyp' ? readMp4(fs.readFileSync(clip)) : readWebm(fs.readFileSync(clip));
  const every = head.fps / fps;
  if (Math.abs(every - Math.round(every)) > 1e-6) throw Error(`${fps} fps is not a whole share of the clip's ${head.fps}`);
  const first = Math.round(start * head.fps), n = Math.round(length * fps), want = Array.from({length: n}, (_, i) => first + i * Math.round(every));
  if (want.at(-1) >= head.frames) throw Error(`the clip has ${head.frames} frames (${head.seconds.toFixed(2)} s); ${start} + ${length} s runs past it`);
  const frames = new Map();
  await decodeFrames(browser, clip, {want, width, crop, onFrame: (i, rgba, w, h) => { frames.set(i, {rgba, w, h}); }});
  const list = want.map(i => frames.get(i));
  const {gif, shown, palette} = encodeGif(list, {fps, dither, keep});
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, gif);
  const looked = [];
  if (looks > 0) {
    // The frames as the gif shows them, as JPEGs (the browser encodes them).
    const page = await browser.newPage();
    const {w, h} = list[0];
    for (let k = 0; k < looks; k++) {
      const fi = Math.min(list.length - 1, Math.round(k * (list.length - 1) / Math.max(1, looks - 1)));
      const rgba = Buffer.alloc(w * h * 4), s = shown[fi];
      for (let p = 0; p < w * h; p++) { const c = palette[s[p]]; rgba[p * 4] = c[0]; rgba[p * 4 + 1] = c[1]; rgba[p * 4 + 2] = c[2]; rgba[p * 4 + 3] = 255; }
      const jpg = await page.evaluate(async ([b64, w, h]) => { const d = Uint8ClampedArray.from(atob(b64), c => c.charCodeAt(0)); const c = new OffscreenCanvas(w, h); c.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0); const blob = await c.convertToBlob({type: 'image/jpeg', quality: .92}); const u8 = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); }, [rgba.toString('base64'), w, h]);
      const f = out.replace(/\.gif$/, `-look${k + 1}-${(start + fi / fps).toFixed(2)}s.jpg`);
      fs.writeFileSync(f, Buffer.from(jpg, 'base64')); looked.push(f);
    }
    await page.close();
  }
  return {out, mb: +(gif.length / 1048576).toFixed(2), frames: list.length, size: [list[0].w, list[0].h], seconds: +((Date.now() - t0) / 1000).toFixed(1), looked};
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const argv = process.argv.slice(2), flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
  const pos = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
  const [clip, start, length] = pos;
  if (!clip || start == null || length == null) throw Error('usage: node tools/capture/gifs.mjs <clip.mp4|.webm> <start s> <length s> [--width 800] [--fps 20] [--out file.gif] [--dither 10] [--keep 6] [--looks 3]');
  const out = path.resolve(flag('out', clip.replace(/\.(mp4|webm)$/, '.gif')));
  // Decoding is on the processor: no graphics card, no card lock.
  const browser = await chromium.launch();
  try {
    const crop = flag('crop', null)?.split(',').map(Number) ?? null;
    if (crop && (crop.length !== 4 || crop.some(v => !Number.isFinite(v)))) throw Error('--crop x,y,w,h in the clip\'s own pixels');
    const r = await makeGif(browser, {clip, start: Number(start), length: Number(length), width: Number(flag('width', 800)), fps: Number(flag('fps', 20)), out, dither: Number(flag('dither', 10)), keep: Number(flag('keep', 6)), looks: Number(flag('looks', 0)), crop});
    console.log(`${path.basename(r.out)}: ${r.size.join('x')}, ${r.frames} frames, ${r.mb} MB, ${r.seconds} s${r.looked.length ? `; looks: ${r.looked.map(f => path.basename(f)).join(', ')}` : ''}`);
  } finally { await browser.close(); }
}
