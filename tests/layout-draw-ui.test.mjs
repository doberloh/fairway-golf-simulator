// The course-drawing screen's pure parts (piece 6, part 6, step 3): which way up the drawing lies
// on the course (hole-finder.js `drawTargets` read through the round's own course map,
// course-map.js `mapPoint`), the Course studio's one-line summary (layout-drawing.js
// `followSummary`), and the studio's change list for the drawing (ui-studio.js `settingsChanges`).
// The screen itself (layout-draw-ui.js, DOM) is driven by the smoke journey `draw-layout`.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drawTargets} from '../src/hole-finder.js';
import {mapPoint} from '../src/course-map.js';
import {encodeDrawing, followSummary} from '../src/layout-drawing.js';
import {settingsChanges} from '../src/ui-studio.js';
import {SETTINGS} from '../src/settings-schema.js';

test('a line drawn from the top left to the bottom right runs the same way on the course map', () => {
 const box = {x0: -400, x1: 600, z0: -300, z1: 500};
 const plan = {holes: [{yards: 400}, {yards: 400}]};
 const d = encodeDrawing({mode: 'c', lines: [[{x: .1, y: .1}, {x: .9, y: .9}]]});
 const t = drawTargets(d, plan, box);
 // The full-course map's own transform, centred on the box.
 const m = {w: 1000, h: 1000, cx: (box.x0 + box.x1) / 2, cz: (box.z0 + box.z1) / 2, scale: 1};
 const [sx, sy] = mapPoint(m, t[0].start), [ex, ey] = mapPoint(m, t[1].end);
 assert.ok(sx < ex, `start left of end on the map (${sx} against ${ex})`);
 assert.ok(sy < ey, `start above end on the map (${sy} against ${ey})`);
 // And to scale: the drawing's corners at the map's corners of the box.
 assert.ok(Math.abs(sx - (500 + 1000 * (.1 * 62 / 63 - .5))) < 25 && Math.abs(sy - (500 + 800 * (.1 * 62 / 63 - .5))) < 25);
});

test('the sea side (+x) is the drawing\'s left edge', () => {
 const box = {x0: 0, x1: 1000, z0: 0, z1: 1000};
 const left = drawTargets(encodeDrawing({mode: 'c', lines: [[{x: 0, y: .2}, {x: 0, y: .8}]]}), {holes: [{yards: 300}]}, box);
 assert.equal(left[0].start.x, 1000);
});

test('the studio\'s one line: how the course followed the drawing', () => {
 assert.equal(followSummary(null), '');
 assert.equal(followSummary({mode: 'c', holes: 18, strayed: [4, 11, 12]}), 'Followed your drawing: 15 of 18 holes close to it. Holes 4, 11 and 12 went where the land allowed.');
 assert.equal(followSummary({mode: 'c', holes: 9, strayed: []}), 'Followed your drawing: 9 of 9 holes close to it.');
 assert.equal(followSummary({mode: 'h', holes: 2, strayed: [2]}), 'Followed your drawing: 1 of 2 drawn holes close to it. Hole 2 went where the land allowed.');
});

test('the change list says a drawing in words, never the string', () => {
 const S = encodeDrawing({mode: 'c', lines: [[{x: .1, y: .1}, {x: .9, y: .9}]]});
 const fields = SETTINGS.filter(f => f.key === 'layoutDrawing');
 assert.equal(fields.length, 1);
 assert.deepEqual(settingsChanges(fields, {layoutDrawing: ''}, () => ''), []);
 const [c] = settingsChanges(fields, {layoutDrawing: ''}, () => S);
 assert.equal(c.from, 'not drawn'); assert.equal(c.to, 'drawn');
 assert.equal(settingsChanges(fields, {layoutDrawing: S}, () => '')[0].to, 'not drawn');
 assert.deepEqual(settingsChanges(fields, {layoutDrawing: S}, () => undefined), []);
});
