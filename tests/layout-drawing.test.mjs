// THE COURSE LAYOUT DRAWING (piece 6, part 6, step 1): src/layout-drawing.js, the pure module the
// drawing screen (step 3) writes and the hole finder (step 2) reads. A drawing is a setting, so it
// comes in course codes from strangers: nothing here may throw on what it is given.
import test from 'node:test';
import assert from 'node:assert/strict';
import {parseDrawing, encodeDrawing, normaliseDrawing, simplifyStroke, lineLength, pointAlong, holeShare,
 DRAWING_MAX_LENGTH, DRAWING_MAX_HOLES, CONTINUOUS_POINTS, HOLE_POINTS} from '../src/layout-drawing.js';

const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const near = (a, b, eps = 1e-12) => Math.abs(a - b) <= eps;

test('the string: a mode letter, then two digits a point on a 64-step grid', () => {
 const d = parseDrawing('cAA_g');
 assert.equal(d.mode, 'c');
 assert.deepEqual(d.lines, [[{x: 0, y: 0}, {x: 1, y: 32 / 63}]]);
 const h = parseDrawing('h.AAzz..zzAA');
 assert.equal(h.mode, 'h');
 assert.deepEqual(h.lines.map(l => l.length), [0, 2, 0, 2]);
 assert.equal(parseDrawing(''), null, 'none');
});

test('round trip: parse then encode gives the same string, and normalise is a fixed point', () => {
 let n = 12345;
 const r = () => ((n = (n * 16807) % 2147483647) / 2147483647);
 for (let k = 0; k < 300; k++) {
  const hole = k % 2 === 1;
  const pts = c => Array.from({length: c}, () => DIGITS[Math.floor(r() * 64)] + DIGITS[Math.floor(r() * 64)]).join('');
  let s;
  if (!hole) s = 'c' + pts(2 + Math.floor(r() * 47));
  else {
   const slots = Array.from({length: 1 + Math.floor(r() * DRAWING_MAX_HOLES)}, () => r() < .25 ? '' : pts(2 + Math.floor(r() * 5)));
   s = 'h' + slots.join('.');
  }
  const norm = normaliseDrawing(s);
  if (!norm) continue;// a random line may repeat a point or have no length
  assert.equal(normaliseDrawing(norm), norm, 'a fixed point');
  assert.equal(encodeDrawing(parseDrawing(norm)), norm, 'parse then encode');
  assert.ok(norm.length <= DRAWING_MAX_LENGTH);
 }
 for (const s of ['cAA__', 'cAAgg_A__', 'hAAgg.ggzz', 'h.AAzz..zzAA']) assert.equal(normaliseDrawing(s), s, s);
 // Encoding from 0..1 points: clamped, quantised, repeats in one cell dropped, trailing undrawn
 // holes left out.
 assert.equal(encodeDrawing({mode: 'c', lines: [[{x: -1, y: 0}, {x: 0.001, y: 0.002}, {x: 2, y: 1}]]}), 'cAA__');
 assert.equal(encodeDrawing({mode: 'h', lines: [[{x: 0, y: 0}, {x: 1, y: 1}], [], []]}), 'hAA__');
 assert.equal(encodeDrawing({mode: 'h', lines: [[], [{x: 0, y: 0}, {x: 1, y: 1}]]}), 'h.AA__');
});

test('garbage in: never a throw, always null or none', () => {
 const bad = [undefined, null, 0, 42, true, {}, [], 'c', 'h', 'x', 'cA', 'cAAA', 'cAA', 'c!!@@', 'cAA AA', 'C' + 'AA__',
  'hAA', 'h.', 'h..', 'hAA__.A', 'hAA__..AA', 'c' + 'AB'.repeat(49), 'c' + '_'.repeat(400),
  'h' + Array(DRAWING_MAX_HOLES + 1).fill('AA__').join('.'), 'hAAAAAAAAAAAAA__', 'cAAAA', 'hAAAA', 'cAA__.AA__',
  'c\u0000\u0000AA', 'cÀÀ__'];
 for (const s of bad) {
  assert.doesNotThrow(() => parseDrawing(s));
  assert.equal(parseDrawing(s), null, JSON.stringify(s));
  assert.equal(normaliseDrawing(s), '', JSON.stringify(s));
  assert.equal(holeShare(s, 0, 9), null);
 }
 for (const d of [null, undefined, 7, 'x', {}, {mode: 'q', lines: []}, {mode: 'c'}, {mode: 'c', lines: [[]]}, {mode: 'c', lines: [[{x: NaN, y: 0}, {x: 1, y: 1}]]}, {mode: 'h', lines: [[], []]}]) {
  assert.doesNotThrow(() => encodeDrawing(d));
  assert.equal(encodeDrawing(d), '');
 }
 for (const p of [null, undefined, [], [{x: 'a'}], 'abc']) assert.doesNotThrow(() => simplifyStroke(p, 10));
});

test('the caps: 2 to 48 points continuous, 2 to 6 a hole, 18 holes, 256 characters', () => {
 assert.deepEqual(CONTINUOUS_POINTS, [2, 48]);
 assert.deepEqual(HOLE_POINTS, [2, 6]);
 assert.equal(DRAWING_MAX_HOLES, 18);
 assert.equal(DRAWING_MAX_LENGTH, 256);
 const line = c => Array.from({length: c}, (_, i) => DIGITS[i % 64] + DIGITS[(i * 7) % 64]).join('');
 assert.ok(parseDrawing('c' + line(48)));
 assert.equal(parseDrawing('c' + line(49)), null);
 assert.ok(parseDrawing('h' + line(6)));
 assert.equal(parseDrawing('h' + line(7)), null);
 const most = 'h' + Array(18).fill(line(6)).join('.');
 assert.equal(most.length, 234, 'the largest legal drawing');
 assert.ok(parseDrawing(most));
 // Too many points are simplified to the cap on the way in, never refused.
 const wiggle = Array.from({length: 500}, (_, i) => ({x: i / 499, y: .5 + .4 * Math.sin(i / 20)}));
 const c = parseDrawing(encodeDrawing({mode: 'c', lines: [wiggle]}));
 assert.ok(c && c.lines[0].length <= 48 && c.lines[0].length >= 10);
 const h = parseDrawing(encodeDrawing({mode: 'h', lines: [wiggle, wiggle]}));
 assert.ok(h && h.lines.every(l => l.length >= 2 && l.length <= 6));
 // More than 18 holes: the first 18 kept.
 const many = encodeDrawing({mode: 'h', lines: Array(25).fill([{x: 0, y: 0}, {x: 1, y: 1}])});
 assert.equal(parseDrawing(many).lines.length, 18);
});

test('simplifyStroke keeps the ends and the corners, within the budget, the same every time', () => {
 const L = [];
 for (let i = 0; i <= 100; i++) L.push({x: i / 200, y: 0});
 for (let i = 1; i <= 100; i++) L.push({x: .5, y: i / 100});
 const s = simplifyStroke(L, 5);
 assert.deepEqual(s, [{x: 0, y: 0}, {x: .5, y: 0}, {x: .5, y: 1}], 'a straight run needs no more than its corner');
 const wiggle = Array.from({length: 400}, (_, i) => ({x: i / 399, y: .5 + .3 * Math.sin(i / 15)}));
 for (const most of [2, 3, 6, 20, 48]) {
  const a = simplifyStroke(wiggle, most), b = simplifyStroke(wiggle, most);
  assert.deepEqual(a, b);
  assert.ok(a.length <= most && a.length >= 2);
  assert.deepEqual(a[0], wiggle[0]);assert.deepEqual(a[a.length - 1], wiggle[399]);
 }
 assert.deepEqual(simplifyStroke([{x: 2, y: -1}], 5), [{x: 1, y: 0}], 'clamped to the box');
});

test('lineLength and pointAlong: by length, clamped, exact at the ends', () => {
 const d = parseDrawing('cAAA_' + '__');// (0,0) down to (0,1), across to (1,1)
 const line = d.lines[0];
 assert.equal(lineLength(line), 2);
 assert.deepEqual(pointAlong(line, 0), {x: 0, y: 0});
 assert.deepEqual(pointAlong(line, .5), {x: 0, y: 1});
 assert.deepEqual(pointAlong(line, .75), {x: .5, y: 1});
 assert.deepEqual(pointAlong(line, 1), {x: 1, y: 1});
 assert.deepEqual(pointAlong(line, -3), {x: 0, y: 0});
 assert.deepEqual(pointAlong(line, 9), {x: 1, y: 1});
 assert.deepEqual(pointAlong(line, NaN), {x: 0, y: 0});
 assert.equal(pointAlong([], .5), null);
});

test('holeShare, one line: the holes take it in order, the shares add up to the whole', () => {
 const s = 'cAAA_' + '__' + '_A';
 const d = parseDrawing(s);
 for (const n of [1, 9, 18]) {
  let last = 0;
  for (let i = 0; i < n; i++) {
   const h = holeShare(d, i, n);
   assert.equal(h.from, last, 'each hole starts where the last ended');
   assert.ok(h.to > h.from);
   assert.ok(near(h.to - h.from, 1 / n));
   assert.deepEqual(h.start, pointAlong(d.lines[0], h.from));
   assert.deepEqual(h.end, pointAlong(d.lines[0], h.to));
   assert.deepEqual(h.line[0], h.start);assert.deepEqual(h.line[h.line.length - 1], h.end);
   last = h.to;
  }
  assert.equal(last, 1, 'the last hole ends at the line\'s end');
  assert.equal(holeShare(d, n, n), null);
  assert.equal(holeShare(d, -1, n), null);
 }
 // Weighted by planned lengths.
 const w = [100, 300, 200, 400];
 const shares = w.map((_, i) => holeShare(s, i, 4, w));
 assert.ok(near(shares[1].to - shares[1].from, .3));
 assert.equal(shares[3].to, 1);
 // The corner a hole's stretch passes is kept in its line.
 const two = holeShare(d, 0, 2);
 assert.deepEqual(two.line, [{x: 0, y: 0}, {x: 0, y: 1}, {x: 0.5, y: 1}]);
 // Bad weights mean equal shares.
 for (const bad of [[1, 2], [1, 0, 1, 1], [1, NaN, 1, 1], 'abc', [1, -1, 1, 1]]) assert.deepEqual(holeShare(d, 1, 4, bad), holeShare(d, 1, 4));
 // The same numbers every time, from the string or the parsed drawing.
 assert.deepEqual(holeShare(s, 2, 9, null), holeShare(parseDrawing(s), 2, 9));
});

test('holeShare, a line a hole: each hole its own line, a hole not drawn is null', () => {
 const d = parseDrawing('hAAgg..ggzzAz');
 assert.equal(holeShare(d, 0, 9).start.x, 0);
 assert.deepEqual(holeShare(d, 0, 9).end, {x: 32 / 63, y: 32 / 63});
 assert.equal(holeShare(d, 1, 9), null, 'hole 2 not drawn');
 const third = holeShare(d, 2, 9);
 assert.equal(third.line.length, 3);
 assert.deepEqual(third.mid, pointAlong(third.line, .5));
 assert.equal(holeShare(d, 3, 9), null, 'past the last drawn hole');
 assert.equal(holeShare(d, 8, 9), null);
 // A drawing for more holes than the course has: the course's own holes only.
 assert.equal(holeShare(d, 2, 2), null);
});
