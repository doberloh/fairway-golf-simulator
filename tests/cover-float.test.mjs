// No ground cover planted where it would float (src/course.js `floats`,
// `coverTooSteep`; src/seat-core.js `gapAt`). Found at piece 6, part 6's gate:
// on Mountain S2 with a drawn S (`layoutDrawing=cKK2K2gKgK222`) two
// understorey ferns stood 4.5 and 41 cm proud at the lip of a steep step that
// fell away diagonally under them -- the generator's centred slope test
// averaged the step away, and the seat test that would have refused them was
// asked only on a creek's cut bank. It is asked of every cover on a DRAWN course now
// (course.js `floats`, the `drawnCourse` gate); a course with no drawing keeps
// the cut-bank form so that it does not change at generator 150.
//
// Two layers: a fast one on a made-up corner step (the seat test sees what
// the centred slopes miss), and the whole course of the case (about ten
// seconds to grow), which the bench's `seated` metric found.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gapAt, coverRadius, isCover, FLOAT_TOLERANCE, COVER_TILT} from '../src/seat-core.js';
import {generateWorld} from '../src/course.js';
import {WATER} from '../tools/fixtures.mjs';

test('a fern at the lip of a diagonal step floats by the seat test, though the centred slopes read gentle', () => {
 // Level ground, with the quarter x < 0, z > 0 dropped by 0.7 m behind a
 // steep 0.25 m riser -- the shape under the first fern.
 const height = (x, z) => { const d = Math.min(-x, z); return d <= 0 ? 0 : -.7 * Math.min(1, d / .25); };
 const fern = {x: 0, z: 0, y: 0, h: .82, r: 1.77, kind: 'fern'};
 const d = Math.max(.5, fern.r * .6), slope = dd => Math.hypot(height(dd, 0) - height(-dd, 0), height(0, dd) - height(0, -dd)) / (2 * dd);
 assert.ok(Math.max(slope(d), slope(d / 2)) < COVER_TILT, 'the centred slopes stay under the steepest a cover is planted on');
 assert.ok(gapAt(fern, height, coverRadius(fern)).worst > FLOAT_TOLERANCE, 'the seat test sees it float');
});

test('Mountain S2 with a drawn S plants no ground cover that floats', () => {
 const w = generateWorld({seed: 'S2', biome: 'mountains', holes: 9, trees: 0, ...WATER, layoutDrawing: 'cKK2K2gKgK222'});
 const floating = w.trees.filter(t => isCover(t) && gapAt(t, w.height, coverRadius(t)).worst > FLOAT_TOLERANCE);
 assert.deepEqual(floating.map(t => `${t.kind} ${t.x.toFixed(1)},${t.z.toFixed(1)}`), []);
});
