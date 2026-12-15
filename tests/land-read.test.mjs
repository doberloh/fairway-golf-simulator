// Reading the land (piece 6, part 1; src/land-read.js): a synthetic bowl,
// ridge, summit and shelf each score where expected, flow gathers in a
// valley, and a reading is repeatable.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readLand, sampleGrid, crossSlopeAt, teeDrop, dropPreference} from '../src/land-read.js';
import {landModel} from '../src/land-shape.js';
import {biomeOf} from '../src/biomes.js';

const BOX = {x0: -300, z0: -300, x1: 300, z1: 300};
const synthetic = height => ({height, macro: height, rock: () => 0, coast: null});
const at = (read, grid, x, z) => grid[Math.round((z - read.z0) / read.cell) * read.nx + Math.round((x - read.x0) / read.cell)];
const sm = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };

test('a bowl is a green site at its bottom (a hollow), the flat round it is not', () => {
 // Flat-bottomed: level to 30 m from the middle, rising 6 m by 90 m.
 const r = readLand(synthetic((x, z) => -6 * sm(90, 30, Math.hypot(x, z))), BOX);
 assert.ok(at(r, r.tpi150, 0, 0) < -3, 'the bowl reads low');
 assert.ok(at(r, r.greenSite, 0, 0) > .8, `bottom ${at(r, r.greenSite, 0, 0)}`);
 assert.ok(at(r, r.greenSite, 250, -250) < .3, `flat ${at(r, r.greenSite, 250, -250)}`);
 assert.ok(at(r, r.pond, 0, 0) > 5, 'water would stand in it');
});

test('a ridge is a tee site on its crest, a summit is not, and its flanks are no landing', () => {
 const ridge = readLand(synthetic(x => 8 * Math.exp(-((x / 50) ** 2))), BOX);
 assert.ok(at(ridge, ridge.teeSite, 0, 0) > .7, `crest ${at(ridge, ridge.teeSite, 0, 0)}`);
 assert.ok(at(ridge, ridge.teeSite, 0, 0) > 3 * at(ridge, ridge.teeSite, -250, 0), 'more than the flat');
 assert.ok(at(ridge, ridge.landingSite, 30, 0) < .3, `flank ${at(ridge, ridge.landingSite, 30, 0)}`);
 assert.ok(at(ridge, ridge.landingSite, -250, 0) > .8, `flat ${at(ridge, ridge.landingSite, -250, 0)}`);
 const peak = readLand(synthetic((x, z) => 20 * Math.exp(-((x * x + z * z) / 3600))), BOX);
 assert.ok(at(peak, peak.teeSite, 0, 0) < .2, `summit ${at(peak, peak.teeSite, 0, 0)}`);
});

test('a shelf is a green site on its tread', () => {
 // Treads at 0, 4 and 8 m, risers 30 m wide, the middle tread 60 m deep.
 const r = readLand(synthetic(x => 4 * sm(-60, -30, x) + 4 * sm(30, 60, x)), BOX);
 assert.ok(at(r, r.greenSite, 0, 0) > .8, `tread ${at(r, r.greenSite, 0, 0)}`);
 assert.ok(at(r, r.greenSite, 45, 0) < .2, `riser ${at(r, r.greenSite, 45, 0)}`);
 assert.ok(at(r, r.greenSite, 250, 0) < .3, `upper flat ${at(r, r.greenSite, 250, 0)}`);
});

test('a V bottom is no green and a knife crest no tee pad, though both are level on the net', () => {
 const v = readLand(synthetic(x => .15 * Math.abs(x)), BOX);
 assert.ok(at(v, v.greenSite, 0, 0) < .1, `V bottom ${at(v, v.greenSite, 0, 0)}`);
 const crest = readLand(synthetic(x => 12 - .15 * Math.abs(x)), BOX);
 assert.ok(at(crest, crest.teeSite, 0, 0) < .1, `knife crest ${at(crest, crest.teeSite, 0, 0)}`);
});

test('flow gathers in a valley', () => {
 const r = readLand(synthetic((x, z) => .02 * z + 5 * (1 - Math.exp(-((x / 40) ** 2)))), BOX);
 const floor = at(r, r.flow, 0, 0), side = at(r, r.flow, 100, 0);
 assert.ok(floor > 20 * side, `valley ${floor} m2, side ${side} m2`);
 assert.ok(at(r, r.landingSite, 0, 0) < at(r, r.landingSite, 0, -250) || floor > 4e4, 'the flow line counts against a landing');
});

test('flow across a filled hollow follows its old floor, not the flood front', () => {
 // A trough falling toward -z, its floor wandering (x = 60 sin(z / 120)),
 // dammed at z = -100: above the dam it is a closed hollow. The flow on the
 // trough's old floor beats the flow 40 m to the side of it.
 const r = readLand(synthetic((x, z) => 3 * (1 - Math.exp(-(((x - 60 * Math.sin(z / 120)) / 30) ** 2))) + .02 * z + 4 * Math.exp(-(((z + 100) / 20) ** 2))), BOX);
 const zz = 0, floorX = 60 * Math.sin(zz / 120);
 assert.ok(at(r, r.pond, floorX, zz) > .5, 'the trough above the dam holds water');
 assert.ok(at(r, r.flow, floorX, zz) > 3 * at(r, r.flow, floorX + 40, zz), `floor ${at(r, r.flow, floorX, zz)}, side ${at(r, r.flow, floorX + 40, zz)}`);
});

test('the bearing terms: cross-slope square to the line, the tee over its landing', () => {
 const r = readLand(synthetic(x => .1 * x), BOX);
 assert.ok(Math.abs(crossSlopeAt(r, 0, 0, 0) - .1) < 1e-4, 'along z, the whole fall is across');
 assert.ok(crossSlopeAt(r, 0, 0, Math.PI / 2) < 1e-4, 'along x, none');
 assert.ok(Math.abs(teeDrop(r, 0, 0, -Math.PI / 2, 100) - 10) < 1e-3, 'toward -x the ground falls 10 m in 100');
 assert.equal(dropPreference(4), 1);
 assert.ok(dropPreference(20) < dropPreference(10) && dropPreference(10) < 1 && dropPreference(-6) < 1);
 assert.ok(Math.abs(sampleGrid(r, r.height, 12.5, 3) - 1.25) < 1e-4);
});

test('a reading is repeatable, and every grid is finite', () => {
 const m = landModel(biomeOf('seaside'), {seed: 'FAIRWAY', biome: 'seaside', holes: 9});
 const a = readLand(m, m.searchBox, 12), b = readLand(landModel(biomeOf('seaside'), {seed: 'FAIRWAY', biome: 'seaside', holes: 9}), m.searchBox, 12);
 for (const name of ['height', 'slope', 'tpi40', 'tpi150', 'flow', 'pond', 'sea', 'rock', 'teeSite', 'landingSite', 'greenSite']) {
  assert.deepEqual(Buffer.from(a[name].buffer), Buffer.from(b[name].buffer), name);
  assert.ok(a[name].every(Number.isFinite), `${name} finite`);
 }
 assert.ok(a.sea.some(v => v > .5), 'the sea is read');
});
