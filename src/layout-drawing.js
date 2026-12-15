// THE COURSE LAYOUT DRAWING (piece 6, part 6; the owner: draw "a rough shape of the whole
// course" or "each hole ... just a line", in place of the ready-made shapes). Pure: no DOM, no
// three.js, no imports, so settings-schema.js can read it and keep its own import-free nature.
//
// A drawing is a generation SETTING (`layoutDrawing`), a short string, so every worker, save,
// course code and online copy carries it as it carries the seed. '' is "no drawing" and is the
// default, so it never rides in a course code and no old save needs it.
//
// THE STRING. One mode letter, then the points, two characters each (x then y), every character
// one of the 64 URL-safe base64 digits (A-Z a-z 0-9 - _), so a coordinate is a whole step 0..63
// of the plot box, 0 at the box's left or top edge and 63 at its right or bottom (y grows down
// the screen, as drawn):
//   c<points>                one continuous line for the whole course, 2 to 48 points;
//   h<points>.<points>...    one line a hole, in hole order, '.' between holes; a hole not
//                            drawn is an empty slot; 2 to 6 points a drawn line; at most 18 slots.
// PLACED: the 64-step grid (about 18 to 21 m a step on an 18-hole box: enough for a rough
// layout), the point caps (48 continuous, 2 to 6 a hole), 18 slots, and the 256-character cap
// on the whole string (the largest legal drawing is 234). docs/RESEARCH.md, *The layout drawing*.
//
// Course codes come from strangers, so `parseDrawing` NEVER throws: anything malformed is null,
// and a setting that does not parse is stored as '' (settings-schema.js validateSettings).
//
// The geometry helpers (lineLength, pointAlong, holeShare) work on the quantised points turned
// to 0..1 by exact division, with only + - * / and Math.sqrt, so the same drawing gives the same
// numbers on every machine (the rule hole-finder.js keeps for its `qL`/`qA`).

export const DRAWING_GRID = 64;// steps a side: coordinates 0..63 (PLACED)
export const DRAWING_MAX_LENGTH = 256;// characters (PLACED)
export const CONTINUOUS_POINTS = [2, 48];// a continuous line's least and most points (PLACED)
export const HOLE_POINTS = [2, 6];// a hole's line's least and most points (PLACED)
export const DRAWING_MAX_HOLES = 18;
export const DRAWING_MODES = ['c', 'h'];

const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const TOP = DRAWING_GRID - 1;
const digitOf = ch => DIGITS.indexOf(ch);

// One stretch of characters to its points, or null when it is not whole points of legal digits.
function readPoints(text) {
  if (text.length % 2) return null;
  const out = [];
  for (let i = 0; i < text.length; i += 2) {
    const qx = digitOf(text[i]), qy = digitOf(text[i + 1]);
    if (qx < 0 || qy < 0) return null;
    out.push({x: qx / TOP, y: qy / TOP});
  }
  return out;
}

// A line with no length (every point the same) has no direction: refused, so no NaN is ever
// made from one.
const hasLength = line => line.some(p => p.x !== line[0].x || p.y !== line[0].y);

export function parseDrawing(str) {
  if (typeof str !== 'string' || str.length < 1 || str.length > DRAWING_MAX_LENGTH) return null;
  const mode = str[0], body = str.slice(1);
  if (mode === 'c') {
    const line = readPoints(body);
    if (!line || line.length < CONTINUOUS_POINTS[0] || line.length > CONTINUOUS_POINTS[1] || !hasLength(line)) return null;
    return {mode, lines: [line]};
  }
  if (mode === 'h') {
    const slots = body.split('.');
    if (slots.length > DRAWING_MAX_HOLES) return null;
    const lines = [];
    for (const slot of slots) {
      if (!slot.length) { lines.push([]); continue; }
      const line = readPoints(slot);
      if (!line || line.length < HOLE_POINTS[0] || line.length > HOLE_POINTS[1] || !hasLength(line)) return null;
      lines.push(line);
    }
    if (!lines.some(l => l.length)) return null;
    return {mode, lines};
  }
  return null;
}

// A coordinate 0..1 to its grid step; anything not a finite number is refused by the caller.
const step = v => Math.min(TOP, Math.max(0, Math.round(v * TOP)));
const finitePoint = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);

// Points to grid steps, consecutive repeats dropped (two raw points in one cell are one point).
function quantise(points) {
  const out = [];
  for (const p of Array.isArray(points) ? points : []) {
    if (!finitePoint(p)) continue;
    const q = {x: step(p.x), y: step(p.y)}, last = out[out.length - 1];
    if (!last || last.x !== q.x || last.y !== q.y) out.push(q);
  }
  return out;
}
const writePoints = q => q.map(p => DIGITS[p.x] + DIGITS[p.y]).join('');
// Back to 0..1, to simplify again when a quantised line is still over its cap.
const unit = q => q.map(p => ({x: p.x / TOP, y: p.y / TOP}));

function encodeLine(points, [least, most]) {
  let q = quantise(points);
  if (q.length > most) q = quantise(simplifyStroke(unit(q), most));
  return q.length >= least ? writePoints(q) : '';
}

// {mode, lines} -> the string, or '' when nothing legal is left. Points are 0..1 (clamped).
// Round-trips with parseDrawing: encodeDrawing(parseDrawing(s)) === s for any canonical s.
export function encodeDrawing(drawing) {
  if (!drawing || typeof drawing !== 'object' || !Array.isArray(drawing.lines)) return '';
  let out = '';
  if (drawing.mode === 'c') {
    const body = encodeLine(drawing.lines[0], CONTINUOUS_POINTS);
    out = body ? 'c' + body : '';
  } else if (drawing.mode === 'h') {
    const slots = drawing.lines.slice(0, DRAWING_MAX_HOLES).map(l => encodeLine(l, HOLE_POINTS));
    while (slots.length && !slots[slots.length - 1]) slots.pop();// trailing undrawn holes say nothing
    out = slots.length ? 'h' + slots.join('.') : '';
  }
  return parseDrawing(out) ? out : '';
}

// Any value to the canonical string, or '' (the setting's validation).
export function normaliseDrawing(str) {
  const d = parseDrawing(str);
  return d ? encodeDrawing(d) : '';
}

// A raw pointer stroke (many {x,y} in 0..1) to at most `maxPoints` points: the two ends kept,
// then the point furthest from the line drawn so far added, again and again (Douglas-Peucker
// taken top-down to a point budget). Deterministic: a tie goes to the earlier point. It stops
// early once no point is half a grid step off the line.
export function simplifyStroke(points, maxPoints = CONTINUOUS_POINTS[1]) {
  const pts = (Array.isArray(points) ? points : []).filter(finitePoint).map(p => ({x: Math.min(1, Math.max(0, p.x)), y: Math.min(1, Math.max(0, p.y))}));
  const most = Math.max(2, Math.floor(Number(maxPoints) || 2));
  if (pts.length <= most) return pts;
  const keep = [0, pts.length - 1], tol = 0.5 / TOP;
  const off = (p, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
    if (len2 === 0) { const ex = p.x - a.x, ey = p.y - a.y; return Math.sqrt(ex * ex + ey * ey); }
    let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = p.x - (a.x + t * dx), ey = p.y - (a.y + t * dy);
    return Math.sqrt(ex * ex + ey * ey);
  };
  while (keep.length < most) {
    let best = -1, bestD = tol;
    for (let k = 0; k + 1 < keep.length; k++) {
      const i0 = keep[k], i1 = keep[k + 1];
      for (let i = i0 + 1; i < i1; i++) {
        const d = off(pts[i], pts[i0], pts[i1]);
        if (d > bestD) { bestD = d; best = i; }
      }
    }
    if (best < 0) break;
    keep.push(best);
    keep.sort((a, b) => a - b);
  }
  return keep.map(i => pts[i]);
}

const segLen = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y; return Math.sqrt(dx * dx + dy * dy); };

// The line's length in box units (the box's side is 1).
export function lineLength(line) {
  let total = 0;
  for (let i = 1; i < (line?.length || 0); i++) total += segLen(line[i - 1], line[i]);
  return total;
}

// The point a share t (0..1) of the way along the line by length; t is clamped.
export function pointAlong(line, t) {
  if (!line?.length) return null;
  if (line.length === 1) return {x: line[0].x, y: line[0].y};
  const total = lineLength(line);
  const tt = Number.isFinite(t) ? (t < 0 ? 0 : t > 1 ? 1 : t) : 0;
  if (total === 0 || tt === 0) return {x: line[0].x, y: line[0].y};
  if (tt === 1) { const e = line[line.length - 1]; return {x: e.x, y: e.y}; }
  const want = tt * total;
  let run = 0;
  for (let i = 1; i < line.length; i++) {
    const len = segLen(line[i - 1], line[i]);
    if (len > 0 && run + len >= want) {
      const f = (want - run) / len, a = line[i - 1], b = line[i];
      return {x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f};
    }
    run += len;
  }
  const e = line[line.length - 1];
  return {x: e.x, y: e.y};
}

// The stretch of a line between two shares, as a polyline: its two ends and the drawn corners
// between them.
function stretch(line, from, to) {
  const total = lineLength(line), pts = [pointAlong(line, from)];
  let run = 0;
  for (let i = 1; i < line.length - 1; i++) {
    run += segLen(line[i - 1], line[i]);
    const s = total > 0 ? run / total : 0;
    if (s > from && s < to) pts.push({x: line[i].x, y: line[i].y});
  }
  pts.push(pointAlong(line, to));
  return pts;
}

// Holes as words: [4] "Hole 4", [4, 11, 12] "Holes 4, 11 and 12".
const holeList = hs => hs.length === 1 ? `Hole ${hs[0]}` : `Holes ${hs.slice(0, -1).join(', ')} and ${hs[hs.length - 1]}`;

// The one plain line the Course studio shows after a drawn course is grown, from the world's
// `drawFollow` (hole-finder.js: {mode, holes, strayed, ...}); '' when there is none (no drawing).
// "Close to it" is a drawn hole whose middle ended within the finder's `limit` of its share's.
export function followSummary(follow) {
  if (!follow || !(follow.holes >= 1)) return '';
  const strayed = Array.isArray(follow.strayed) ? follow.strayed : [];
  const close = follow.holes - strayed.length, drawn = follow.mode === 'h' ? ' drawn' : '';
  const head = `Followed your drawing: ${close} of ${follow.holes}${drawn} hole${follow.holes === 1 ? '' : 's'} close to it.`;
  return strayed.length ? `${head} ${holeList(strayed)} went where the land allowed.` : head;
}

// What hole `holeIndex` of `holeCount` is given by the drawing (a parsed drawing, or a string):
//   continuous: its stretch of the one line, the shares equal or weighted by `weights` (one
//     positive number a hole, e.g. the planned lengths; anything else means equal shares):
//     {from, to, start, end, mid, line}, `from`/`to` the shares (the last hole's `to` is 1);
//   per hole: its own line, {start, end, mid, line}, or null when that hole was not drawn.
// null for no drawing or an index outside 0..holeCount-1.
export function holeShare(drawing, holeIndex, holeCount, weights = null) {
  const d = typeof drawing === 'string' ? parseDrawing(drawing) : drawing;
  const n = Math.floor(Number(holeCount)), i = Math.floor(Number(holeIndex));
  if (!d || !Array.isArray(d.lines) || !(n >= 1) || !(i >= 0) || i >= n) return null;
  if (d.mode === 'h') {
    const line = d.lines[i];
    if (!line?.length) return null;
    return {start: line[0], end: line[line.length - 1], mid: pointAlong(line, 0.5), line};
  }
  if (d.mode !== 'c' || !d.lines[0]?.length) return null;
  const good = Array.isArray(weights) && weights.length === n && weights.every(w => Number.isFinite(w) && w > 0);
  const w = good ? weights : new Array(n).fill(1);
  const prefix = [0];
  for (let k = 0; k < n; k++) prefix.push(prefix[k] + w[k]);
  const total = prefix[n], from = prefix[i] / total, to = prefix[i + 1] / total, line = d.lines[0];
  return {from, to, start: pointAlong(line, from), end: pointAlong(line, to), mid: pointAlong(line, (from + to) / 2), line: stretch(line, from, to)};
}
