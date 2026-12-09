// What water is forbidden to touch: greens, playing corridors, other water,
// and a fairway a pond may bite but not cross. Plus the pond a channel makes
// for itself where it ends in a hollow.
//
// SPLIT FROM water-terrain.test.mjs BECAUSE THE RUNNER PARALLELISES BY FILE.
// Tests inside one file run on one thread, so a file that builds forty courses
// is a forty-course serial queue however many cores are idle. This file and
// its sibling were one 326-second file -- the single longest in the suite, and
// therefore the suite's entire wall time.
import test from 'node:test';
import assert from 'node:assert/strict';
import {measured} from './worlds.mjs';
import {biomeOf} from '../src/biomes.js';
import {POND_CLEAR} from '../src/course.js';
// ---------------------------------------------------------------------------
// WHAT WATER IS NOT ALLOWED TO TOUCH.
//
// Four separate rules, all of them owner decisions and all of them measured
// before they were asked for, because every one of them was happening. They
// share a fixture: generating twenty-four courses is the expensive part, and
// asserting four things about each is nearly free.
// Built on worker threads and measured there (worlds.mjs `measured`; the
// testing audit, 31 October 2026): one thread, these were three minutes and
// the whole suite's wall. Each test's loop is in tests/measure/water-keep-out.mjs.
const SETTINGS = [];
// California Coast added 7 December 2026 (generator 115): with the Pacific Northwest land first,
// Mountains alone was left of the six on the old path, eight courses for the bite rate below.
// California Coast is land first itself since generator 126: the bite rate below rests on Mountains'
// eight courses alone (it held at 126); the old path goes at step 11, and the rate with it.
for (const biome of ['pacnw', 'dmountain', 'mountains', 'seaside', 'heartland', 'newengland', 'calcoast'])
 // EIGHT SEEDS, NOT FOUR. Several assertions here are rates across the whole
 // fixture -- what fraction of ponds bite into a fairway, whether a channel
 // terminating in a hollow turns up at all -- and four seeds was too small a
 // sample to measure them stably. Changing hole lengths moved the pond bite
 // rate from just over the 8% floor to just under it, with the invariant that
 // actually matters (no pond crosses a fairway) untouched at zero. Measured
 // over eight seeds it is 9.2%.
 for (const seed of ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'])
  SETTINGS.push({seed, biome, holes: 9, rivers: 1, creeks: 2, water: 60, lakes: 1});
const KEEP_OUT = await measured(SETTINGS, './measure/water-keep-out.mjs');
const sum = key => KEEP_OUT.reduce((n, m) => n + m[key], 0);
const least = key => Math.min(...KEEP_OUT.map(m => m[key]));

test('no channel runs over a green', () => {
 // The drainage model raises greens 60 m so the ROUTE goes round them, and
 // everything applied afterwards ignored that: meander is up to 17 m of lateral
 // offset and corner cutting pulls a path across the inside of its own bends.
 // Measured before the finished polyline was pushed clear: water on 3 greens in
 // 216, as much as 16.2 m inside one.
 const holes = sum('holes'), worst = least('greenWorst');
 assert.ok(holes > 200, `only ${holes} holes in the fixture`);
 assert.ok(worst > 0, `channel water reaches ${worst.toFixed(1)} m past a green edge`);
});

test('no channel crosses a playing corridor', () => {
 // Rivers crossing fairways was a feature, with its own blended-turf exception
 // in the ground shader, until the owner asked for it gone. Corridors are
 // raised in the drainage model the way greens are, so the route goes between
 // the holes rather than being steered across them -- and the point of doing it
 // that way is that the path stays a pure descent.
 // And the rule must not be kept by refusing to place channels.
 const inside = sum('inside'), channels = sum('channels');
 assert.equal(inside, 0, `${inside} channel stations inside a fairway`);
 assert.ok(channels >= 60, `only ${channels} channels placed across 24 courses`);
});

test('no channel runs into standing water it did not create', () => {
 // Two water surfaces meeting at different fitted levels is the same fault the
 // lake-on-pond check was added for. A channel is kept a clear margin outside
 // any pond or lake -- its own terminal pond excepted, which is the one body it
 // is supposed to arrive at.
 // Comfortably outside the shore band, which is 14 to 24 m wide, so the two
 // bodies do not share painted ground either.
 const bodies = sum('bodies'), worst = least('pondWorst');
 assert.ok(bodies > 100, `only ${bodies} water bodies in the fixture`);
 assert.ok(worst > 14, `channel water comes within ${worst.toFixed(1)} m of a pond`);
});

test('a pond bites into a fairway but never crosses one', () => {
 // A pond that reaches the far side does not pinch a hole into two landing
 // areas, it severs it -- the routing never planned a way past. The bite is the
 // part that was wanted. `reach` is bounded at 0.70 of the half width and the
 // shore is measured inward from the SEMI-ROUGH edge, so the crossing is
 // impossible by construction rather than by a rejection test.
 // A bite nobody can see from the tee is not the feature that was asked for.
 // PLACED floor. Greens at real size (generator 36, 15 October 2026) took it
 // from 32 of 348 (9.2%) to 26 of 331 (7.9%): a par three's fairway now starts
 // later, leaving a pond less of it to bite. The floor moved from 8% to 7%.
 // THE BITE IS COUNTED ON THE LANDSCAPES THAT ARE NOT LAND FIRST (6 December 2026, generator 108).
 // On a land-first landscape (biomes.js `landFirst`: here Desert Mountain, Seaside Links,
 // heartland and newengland, which load as Classic Parkland, and the Pacific Northwest since
 // generator 115, and California Coast since 126; the bite is counted on Mountains) a pond is now moved out until its water
 // is POND_CLEAR m outside every landing core (course.js `generateCourse`), because a pond biting
 // into a landing area tipped the fairway into the water; there no pond bites any more (0 of 116
 // over this fixture, 8 of 136 before). That is deliberate for now and waits for the owner's look
 // at pictures (TODO.md, *Fairway 1.0*, piece 6); bringing bites back with the ground made right
 // belongs to the later pond part. So the floor is held over the other landscapes alone, unlowered;
 // "never crosses" holds over all of them; and on the land-first ones the statement now true is
 // checked instead (below, and tests/pond-clear.test.mjs on the two holes that found it).
 const crossed = sum('crossed');
 assert.equal(crossed, 0, `${crossed} ponds cross a fairway`);
 const other = KEEP_OUT.filter((m, i) => !biomeOf(SETTINGS[i].biome).landFirst);
 const bit = other.reduce((n, m) => n + m.bit, 0), total = other.reduce((n, m) => n + m.total, 0), deepest = Math.max(...other.map(m => m.deepest));
 assert.ok(bit / total > .07, `only ${bit} of ${total} ponds reach into a fairway on the landscapes that are not land first`);
 assert.ok(deepest > 6, `the deepest bite is only ${deepest.toFixed(1)} m`);
});

test('on a land-first landscape a pond\'s water stands POND_CLEAR m clear of every landing core', () => {
 // Not on a hole whose fairway a neighbour shares (Seaside): sharing widens it after the ponds are
 // sited, and on S2's 8th and 9th a widened core reaches a pond's water. Known and left (TODO.md,
 // *Fairway 1.0*, piece 6); the measure counts those ponds (`coreShared`) and leaves them out.
 const first = KEEP_OUT.filter((m, i) => biomeOf(SETTINGS[i].biome).landFirst);
 const checked = first.reduce((n, m) => n + m.coreChecked, 0), gap = Math.min(...first.map(m => m.coreGap));
 assert.ok(checked > 50, `only ${checked} ponds on land-first holes in the fixture`);
 // 0.5 m: the siting reads 64 outline points, the measure 48.
 assert.ok(gap >= POND_CLEAR - .5, `a pond's water ${gap.toFixed(1)} m outside a landing core (wants ${POND_CLEAR})`);
});

// THE MEASURE STILL SEES A CROSSING (6 December 2026, piece 6 step 6, generator
// 106): it now judges the far side by the pond's own `side`, so it must still
// catch a pond that truly lies across a fairway -- a synthetic one laid over the
// line, on a straight hole and on a bent one -- and pass one beside it.
import {pondCrossing} from './measure/water-keep-out.mjs';
import {generateCourse, fairwayWidth as halfWidth} from '../src/course.js';
test('the crossing measure catches a pond laid across the line, and passes one beside it', () => {
 const straight = generateCourse({seed: 'CROSS', holes: 9, doglegs: 0}, 1);
 const bent = generateCourse({seed: 'CROSS', holes: 9}, 1, {shape: {corners: [{at: .5, turn: .8}]}});
 for (const h of [straight, bent]) for (const side of [-1, 1]) {
  const z = h.length * .5, half = halfWidth(h, z, 0, side);
  const across = {x: h.center(z), z, rx: half * 1.6, rz: 20, phase: 0, side};
  const beside = {x: h.center(z) + side * (half + 30), z, rx: 10, rz: 20, phase: 0, side};
  assert.equal(pondCrossing(h, across).far, true, `a pond across the line (side ${side}) is caught`);
  assert.equal(pondCrossing(h, beside).far, false, `a pond beside the fairway (side ${side}) is not`);
 }
});

test('a channel that ends in a hollow ends in a real pond', () => {
 // The owner's choice over filling the sink or fading out. It has to be a real
 // pond object, because that is what makes it inherit the cut bank, the shore
 // band, the mown collar, the map outline and the overlap rules instead of
 // being a second kind of water with its own copy of all of them.
   // Everything an ordinary pond carries, because it went through the same fit.
 const sinks = sum('sinks'), ponds = sum('made'), faults = KEEP_OUT.flatMap(m => m.terminalFaults);
 assert.deepEqual(faults, [], 'a terminal pond is not an ordinary pond');
 assert.ok(sinks > 0, 'no channel reached a hollow in the fixture');
 assert.ok(ponds > 0, `${sinks} channels ended in a hollow and none of them got a pond`);
});
