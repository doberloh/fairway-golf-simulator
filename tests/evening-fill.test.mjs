// The evening fill (piece 2 of the 1.0 work, step B1, 3 December 2026):
// daylight.js EVENING_FILL, solarState's fill fields and hemiSky, the colour
// renderer.js updateDaylight gives the hemisphere's sky half.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {
 solarState, hemiSky, hourForElevation, peakElevation,
 EVENING_FILL, FILL, FILL_COOL, FILL_FROM, FILL_FULL, FILL_PEAK,
} from '../src/daylight.js';

const SKY_BASE = new T.Color('#cce5ff');      // renderer.js, the hemisphere's sky half
const GROUND_BASE = new T.Color('#777855');
const lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
// Three landscapes' noon heights and their light records (biomes.js).
const LANDS = [
 {name: 'puget', sun: 28, shade: '#7f93b0'},
 {name: 'keys', sun: 47, shade: '#6fa0bf'},
 {name: 'newengland', sun: 19, shade: '#9a7fa6'},
];
const OPTIONS = ['off', 'mild', 'medium', 'strong'];
// The sky colour as the renderer drew it before B1, hard-coded from a run of
// the old solarState (base lerp tint by tintAmount) on 3 December 2026.
const DAY = [0.6038273388475408, 0.7835377915215659, 1];
const NIGHT = [0.008023192982520522, 0.01680737574872404, 0.04970656597728773];
const OLD = {
 28: {9: DAY, 12: DAY, 15: DAY, 16.5: DAY,
  17.5: [0.6075911160329729, 0.7743454265110843, 0.983453698877874],
  18.9: [0.6982948317576444, 0.5528175247066576, 0.5847024127801999],
  19.45: [0.6638244831250897, 0.5010506887535866, 0.5354859582908467],
  20: NIGHT, 23: NIGHT,
  6.15: [0.7152036622497713, 0.5115206747269085, 0.5103678846820398]},
 47: {9: DAY, 12: DAY, 15: DAY, 16.5: DAY, 17.5: DAY,
  18.9: [0.689731212842162, 0.5737326604874016, 0.6223497575324739],
  19.45: [0.6772311463483145, 0.5035478450049058, 0.5285849877577717],
  20: NIGHT, 23: NIGHT,
  6.15: [0.7147916191362191, 0.512527017693885, 0.5121793068508438]},
 19: {9: DAY, 12: DAY, 15: DAY, 16.5: DAY,
  17.5: [0.6162097713181641, 0.753295874059456, 0.9455644034731021],
  18.9: [0.7018980462670162, 0.5440173058442312, 0.5688619766060177],
  19.45: [0.6568910877426154, 0.49975925841525903, 0.539054867006755],
  20: NIGHT, 23: NIGHT,
  6.15: [0.7153437478015575, 0.5111785403599491, 0.5097520411800157]},
};
const sky = (hour, land, fill) => hemiSky(SKY_BASE, solarState(hour, land.sun, land.shade, fill));
const rgb = c => [c.r, c.g, c.b];
// The afternoon hour at which a landscape's sun stands at `e` degrees.
const atElevation = (land, e) => hourForElevation(e, peakElevation(land.sun));

test('the shipped strength is one of the named options', () => {
 assert.ok(Object.values(EVENING_FILL).includes(FILL));
 assert.deepEqual(Object.keys(EVENING_FILL), OPTIONS);
 const gains = OPTIONS.map(k => EVENING_FILL[k].gain), pulls = OPTIONS.map(k => EVENING_FILL[k].pull);
 assert.deepEqual(gains, [...gains].sort((a, b) => a - b), 'gains rise off -> strong');
 assert.deepEqual(pulls, [...pulls].sort((a, b) => a - b), 'pulls rise off -> strong');
 assert.ok(FILL_FROM > FILL_FULL && FILL_FULL > FILL_PEAK && FILL_PEAK > 0);
});

test('off is the old light to the last digit, at every hour', () => {
 for (const land of LANDS) {
  for (const [hour, old] of Object.entries(OLD[land.sun])) {
   assert.deepEqual(rgb(sky(+hour, land, 'off')), old, `${land.name} at ${hour}`);
  }
  for (let h = 0; h < 24; h += .05) {
   const s = solarState(h, land.sun, land.shade, EVENING_FILL.off);
   assert.equal(s.fillShare, 0); assert.equal(s.fillGain, 1);
   assert.deepEqual(rgb(hemiSky(SKY_BASE, s)), rgb(SKY_BASE.clone().lerp(s.tint, s.tintAmount)), `${land.name} at ${h.toFixed(2)}`);
  }
 }
});

test('with the sun 25 degrees up or more, every option is the old light exactly', () => {
 for (const land of LANDS) for (const fill of OPTIONS) {
  for (const [hour, old] of Object.entries(OLD[land.sun])) {
   if (solarState(+hour, land.sun).elevation < FILL_FROM) continue;
   assert.deepEqual(rgb(sky(+hour, land, fill)), old, `${land.name} ${fill} at ${hour}`);
  }
  for (let h = 6; h < 19.5; h += .02) {
   const s = solarState(h, land.sun, land.shade, fill);
   if (s.elevation < FILL_FROM) continue;
   assert.equal(s.fillShare, 0, `${land.name} ${fill} pull at ${h.toFixed(2)}`);
   assert.equal(s.fillGain, 1, `${land.name} ${fill} gain at ${h.toFixed(2)}`);
   assert.equal(s.fillTint, s.tint, 'the tint itself, untouched');
  }
 }
});

test('night is the old night exactly, for every option', () => {
 for (const land of LANDS) for (const fill of OPTIONS) {
  for (const hour of [20, 23]) assert.deepEqual(rgb(sky(hour, land, fill)), NIGHT, `${land.name} ${fill} at ${hour}`);
  for (let h = 19.5; h < 30; h += .05) {
   const s = solarState(h, land.sun, land.shade, fill);
   const old = lum(SKY_BASE.clone().lerp(s.tint, s.tintAmount));
   if (s.nightness >= 1) assert.deepEqual(rgb(hemiSky(SKY_BASE, s)), rgb(SKY_BASE.clone().lerp(s.tint, s.tintAmount)));
   // Below the horizon the lift falls away with the twilight; never brighter
   // than the option's own gain over the old value, and gone by full night.
   assert.ok(lum(hemiSky(SKY_BASE, s)) <= old * EVENING_FILL[fill].gain + 1e-9);
  }
 }
});

test('the value rises from 15 degrees to its peak at 3, by the option, and the hue cools', () => {
 for (const land of LANDS) {
  let lastLift = {};
  for (const fill of OPTIONS) lastLift[fill] = 1;
  for (let e = FILL_FULL; e >= FILL_PEAK - 1e-9; e -= .5) {
   const h = atElevation(land, e), lifts = [];
   for (const fill of OPTIONS) {
    const s = solarState(h, land.sun, land.shade, fill);
    const old = lum(SKY_BASE.clone().lerp(s.tint, s.tintAmount));
    const lift = lum(hemiSky(SKY_BASE, s)) / old;
    assert.ok(Math.abs(lift - s.fillGain) < 1e-9, `the luminance is the old one times the gain (${land.name} ${fill} ${e})`);
    assert.ok(lift >= lastLift[fill] - 1e-9, `${land.name} ${fill}: the lift never falls on the way down to 3 degrees (${e})`);
    lastLift[fill] = lift; lifts.push(lift);
   }
   for (let i = 1; i < lifts.length; i++) assert.ok(lifts[i] >= lifts[i - 1] - 1e-9, `off <= mild <= medium <= strong at ${e}`);
  }
  for (const fill of OPTIONS) {
   const at15 = solarState(atElevation(land, FILL_FULL), land.sun, land.shade, fill);
   const at3 = solarState(atElevation(land, FILL_PEAK), land.sun, land.shade, fill);
   assert.ok(Math.abs(at15.fillGain - 1) < 1e-6, `${fill}: 1 at 15 degrees`);
   assert.ok(Math.abs(at3.fillGain - EVENING_FILL[fill].gain) < 1e-6, `${fill}: the peak at 3 degrees`);
  }
  // At golden hour the sky half is bluer than it was: less red against blue.
  const gold = atElevation(land, 8);
  const cool = c => c.b / c.r;
  assert.ok(cool(sky(gold, land, 'mild')) > cool(sky(gold, land, 'off')), `${land.name}: mild cools`);
  assert.ok(cool(sky(gold, land, 'strong')) > cool(sky(gold, land, 'medium')), `${land.name}: strong cools most`);
 }
});

test('golden hour by option, pinned', () => {
 // A record to read the strengths by, not a target: the luminance of the sky
 // half at 8 degrees on Puget Sound against the old value.
 const land = LANDS[0], h = atElevation(land, 8);
 const s = solarState(h, land.sun, land.shade, 'off');
 const old = lum(SKY_BASE.clone().lerp(s.tint, s.tintAmount));
 const ratios = Object.fromEntries(OPTIONS.map(f => [f, +(lum(sky(h, land, f)) / old).toFixed(3)]));
 assert.deepEqual(ratios, {off: 1, mild: 1.075, medium: 1.156, strong: 1.25});
});

test('a landscape with no light record, and a caller passing nothing, still get a fill', () => {
 const h = 18.9, a = solarState(h, 28), b = solarState(h, 28, null, FILL), c = solarState(h, 28, FILL_COOL, FILL);
 assert.deepEqual(rgb(hemiSky(SKY_BASE, a)), rgb(hemiSky(SKY_BASE, c)));
 assert.deepEqual(rgb(hemiSky(SKY_BASE, b)), rgb(hemiSky(SKY_BASE, c)));
 // An unknown key or a broken record falls back to FILL rather than to nothing.
 assert.deepEqual(rgb(hemiSky(SKY_BASE, solarState(h, 28, null, 'nonsense'))), rgb(hemiSky(SKY_BASE, c)));
 assert.deepEqual(rgb(hemiSky(SKY_BASE, solarState(h, 28, null, {gain: NaN}))), rgb(hemiSky(SKY_BASE, c)));
});

test('the ground bounce, colour times intensity, never rises as the sun sets', () => {
 // The ground half is not the fill's: its colour and the shared intensity are
 // exactly what they were, so this holds for every option.
 const bounces = ['#777855', '#b99967', '#5f8a44'];
 for (const land of LANDS) for (const bounce of bounces) for (const fill of OPTIONS) {
  const base = GROUND_BASE.clone().lerp(new T.Color(bounce), .5);
  let previous = Infinity;
  for (let h = 12.75; h <= 22; h += .02) {
   const s = solarState(h, land.sun, land.shade, fill);
   const now = lum(base.clone().lerp(s.groundTint, s.tintAmount)) * s.hemiScale;
   assert.ok(now <= previous + 1e-9, `${land.name} ${bounce} ${fill}: bounce rises at ${h.toFixed(2)}`);
   previous = now;
  }
 }
});

test('below 3 degrees the sky half, times the intensity, only falls into the night', () => {
 for (const land of LANDS) for (const fill of OPTIONS) {
  let previous = Infinity;
  for (let h = atElevation(land, FILL_PEAK); h <= 22; h += .01) {
   const s = solarState(h, land.sun, land.shade, fill);
   const now = lum(hemiSky(SKY_BASE, s)) * s.hemiScale;
   assert.ok(now <= previous + 1e-9, `${land.name} ${fill}: the fill brightens at ${h.toFixed(2)} (${previous.toFixed(4)} -> ${now.toFixed(4)})`);
   previous = now;
  }
 }
});
