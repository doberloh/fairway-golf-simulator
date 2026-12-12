// The hole finder follows a layout drawing (piece 6, part 6, step 2;
// src/hole-finder.js `drawTargets`, `followOf`; the setting `layoutDrawing`,
// src/layout-drawing.js). At the finder's level, so it stays fast: no drawing
// (or one that does not parse) lays the same holes to the byte; a drawing
// lays the same holes twice, and other holes than none; on two fixed cases
// the holes lie nearer the drawing's shares than the same seed's undrawn
// holes; every hole count lays out under a hostile drawing; a drawn course
// records each hole's miss and a summary, an undrawn one neither.
// tools/draw-follow.mjs is the whole measurement.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {biomeOf} from '../src/biomes.js';
import {layoutHoles, followOf} from '../src/hole-finder.js';
import {encodeDrawing} from '../src/layout-drawing.js';

const lay = (biome, holes, layoutDrawing, seed = 'FAIRWAY') => layoutHoles(biomeOf(biome), {seed, biome, holes, ...(layoutDrawing === undefined ? {} : {layoutDrawing})});
const routing = r => JSON.stringify({placed: r.placed, found: r.found});
const S = encodeDrawing({mode: 'c', lines: [[{x: .15, y: .15}, {x: .85, y: .15}, {x: .85, y: .5}, {x: .15, y: .5}, {x: .15, y: .85}, {x: .85, y: .85}]]});
const loopPts = [];
for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2; loopPts.push({x: .5 - .32 * Math.sin(a), y: .5 + .32 * Math.cos(a)}); }
const LOOP = encodeDrawing({mode: 'c', lines: [loopPts]});
const mean = (r, d) => { const m = followOf(r, d).miss; return m.reduce((a, b) => a + b, 0) / m.length; };

const plain = lay('parkland', 9);

test('no drawing, an empty one or one that does not parse: the same holes to the byte', () => {
 const want = routing(plain);
 for (const d of ['', 'c', 'cAA', 'cAAAA', 'x0011', 'h..', 42, null]) {
  const r = lay('parkland', 9, d);
  assert.equal(routing(r), want, `layoutDrawing ${JSON.stringify(d)}`);
  assert.equal(r.drawFollow, undefined);
  assert.ok(r.found.every(f => !('drawMiss' in f)));
 }
});

test('a drawing lays the same holes twice, and other holes than none', () => {
 const a = lay('parkland', 9, S), b = lay('parkland', 9, S);
 assert.equal(routing(a), routing(b));
 assert.notEqual(routing(a), routing(plain));
});

test('a drawn course records each hole\'s miss and a summary', () => {
 const r = lay('parkland', 9, S);
 assert.ok(r.found.every(f => Number.isFinite(f.drawMiss) && f.drawMiss >= 0));
 const f = r.drawFollow;
 assert.equal(f.mode, 'c');
 assert.equal(f.holes, 9);
 assert.ok(f.worst >= f.mean && f.limit > 0 && Array.isArray(f.strayed));
 assert.ok(f.strayed.every(h => r.found[h - 1].drawMiss > f.limit));
});

for (const [biome, d, name] of [['parkland', S, 'an S'], ['seaside', LOOP, 'a loop']]) {
 test(`${biome}, 9 holes, ${name}: the holes lie nearer the drawing than the undrawn holes do`, () => {
  const drawn = lay(biome, 9, d), none = biome === 'parkland' ? plain : lay(biome, 9);
  const a = mean(drawn, d), b = mean(none, d);
  console.log(`  ${biome} ${name}: mean miss ${a.toFixed(0)} m drawn, ${b.toFixed(0)} m undrawn`);
  assert.ok(a < .6 * b, `${a} against ${b}`);
 });
}

test('a line per hole is priced too, and an undrawn hole is free', () => {
 const H = encodeDrawing({mode: 'h', lines: [[{x: .2, y: .8}, {x: .2, y: .3}], [], [{x: .5, y: .2}, {x: .8, y: .6}]]});
 const r = lay('parkland', 9, H);
 assert.equal(r.placed.length, 9);
 assert.notEqual(routing(r), routing(plain));
 assert.ok(Number.isFinite(r.found[0].drawMiss) && Number.isFinite(r.found[2].drawMiss));
 assert.ok(!('drawMiss' in r.found[1]) && !('drawMiss' in r.found[5]));
 assert.equal(r.drawFollow.mode, 'h');
 assert.equal(r.drawFollow.holes, 2);
});

// Hostile: a short line in one corner, and a tight scribble.
const corner = encodeDrawing({mode: 'c', lines: [[{x: 0, y: 0}, {x: .06, y: .04}]]});
const scribble = [];
for (let k = 0; k < 40; k++) scribble.push({x: .7 + .08 * ((k * 37) % 11) / 10, y: .1 + .07 * ((k * 23) % 7) / 6});
const SCRIBBLE = encodeDrawing({mode: 'c', lines: [scribble]});
for (const [name, d] of [['a corner line', corner], ['a scribble', SCRIBBLE]]) for (const holes of [1, 9, 18]) {
 test(`${holes} hole${holes > 1 ? 's' : ''} under ${name}: every hole laid`, () => {
  assert.ok(d, 'the drawing encodes');
  const r = lay('parkland', holes, d);
  assert.equal(r.placed.length, holes);
  assert.equal(r.found.length, holes);
  assert.ok(r.found.every(f => Number.isFinite(f.drawMiss)));
 });
}
