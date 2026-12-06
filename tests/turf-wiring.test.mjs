// THE GREEN'S SPEED IS READ IN ONE PLACE (a wet green putts a little slower,
// 5 December 2026): main.js `holeTurf`. The putt's roll, the putt meter's full
// length and the blue stop (`swingContext`), the blue stop's cache key, a
// friend's replay and a computer golfer's putt read must all take the hole's
// conditions from it, or on a wet green the meter promises one length and the
// ball rolls another. main.js cannot run in Node, so this reads its text, as
// tests/wind-wiring.test.mjs does for the wind.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const golfer = readFileSync(new URL('../src/ai/golfer.js', import.meta.url), 'utf8');
const lines = main.split('\n').map((line, i) => ({line, n: i + 1}));
const code = lines.filter(({line}) => !/^\s*\/\//.test(line));
// The lab's tools (`window.lab = {...}`) are the range's bench and the smoke
// harness's: the range is always dry, so they read the player's own turf.
const LAB_FROM = lines.find(({line}) => /^ window\.lab=\{/.test(line))?.n ?? Infinity;

test('no round\'s green is read from the settings outside the one place', () => {
 // The allowed reads of `settings.turf`, and why each is not a round's ball:
 const ALLOWED = [
  // The one place: holeTurf's default is the round's own conditions.
  /function holeTurf\(\{turf=settings\.turf,/,
  // A friend's replay: the challenger's conditions, passed THROUGH holeTurf.
  /turf=holeTurf\(\{turf:\{\.\.\.settings\.turf,\.\.\.rival\.rules\.turf\}/,
  // The player's own conditions: read, set, checked and kept (the menus and
  // presetOf read them; a wet hole's are never written here).
  /turfConfig\(settings\.turf\?\?playerTurf\)/,
  /playerTurf=settings\.turf=turfConfig\(turf\)/,
  /^\s*turfConfig\(settings\.turf\);$/,
  /settings\.turf=conditionsNow\(\)/,
  // The range's lab (always dry): its shot line, its two sliders and their panel.
  /Stimp \$\{settings\.turf\.stimp\}`,$/,
  /settings\.turf=turfConfig\(\{\.\.\.settings\.turf,(greenFirmness|stimp):/,
  /return \{firmness:firmnessValue\(settings\.turf\.greenFirmness\)/,
  /return \{stimp:settings\.turf\.stimp\};/,
  /const firm=firmnessValue\(settings\.turf\?\.greenFirmness\),stimp=settings\.turf\?\.stimp\?\?10;/,
 ];
 const bad = code.filter(({line, n}) => n < LAB_FROM && /(?<![.\w])settings\??\.turf\b/.test(line) && !ALLOWED.some(r => r.test(line)));
 assert.deepEqual(bad.map(({n, line}) => `${n}: ${line.trim().slice(0, 140)}`), []);
 // Each allowed pattern still matches something (a stale list hides nothing).
 for (const r of ALLOWED) assert.ok(code.some(({line}) => r.test(line)), `nothing matches ${r}`);
});

test('every putt reader takes the hole\'s green', () => {
 const has = (re, what) => assert.match(main, re, what);
 has(/function flyShot\(shot,lie,c,key\)\{\n return simulateShot\([^\n]*turf:holeTurf\(\{key\}\)/, 'the roll itself, on the stroke\'s key');
 has(/ const turf=holeTurf\(\);\n return \{club:c,[^\n]*turf,zoom,\n  \.\.\.\(putt\?\{puttRange:puttRange\(c,turf,aimRange\?\?distance\(\)\)\}:\{\}\)\};\}/, 'the putt meter and the struck putt\'s speed (swingContext)');
 has(/w\.wind,w\.windDirection,holeTurf\(\)\.stimp\]\.join\(\)/, 'the blue stop\'s cache key');
 has(/turf:holeTurf\(\)\}:\{\}\)\}\);/, 'a computer golfer\'s putt read, with weather on');
 // The golfer reads its green only through turfNow(): its own captured turf
 // when nothing is passed (a steady round), the hole's when it is.
 assert.match(golfer, /const turfNow = \(\) => strokeTurf \?\? turf;/);
 assert.match(golfer, /strokeWind = given; strokeTurf = green;/);
 // (Line 80's capture, `const turf = turfConfig(settings.turf)`, is the one
 // place the golfer's own turf is made.)
 const raw = golfer.split('\n').filter(l => !/^\s*\/\//.test(l) && /\bturf\b(?!:)/.test(l) && !/turfNow|strokeTurf|turf: green|import|const turf = turfConfig\(settings\.turf\)/.test(l));
 assert.deepEqual(raw, [], 'golfer.js reads `turf` only through turfNow()');
});
