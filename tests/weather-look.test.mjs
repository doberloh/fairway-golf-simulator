// HOW THE WEATHER LOOKS (weather-look.js, piece 2 steps C1 and C3, 4 December
// 2026): overcast and a wet look, drawn only, made by moving values the game
// already has. At {cover 0, wetness 0} every output is today's value exactly;
// the shadow is gone wherever its map stops being redrawn; the banks bake
// nothing at cover 0 and only grow toward the deck; the renderer's weather
// code adds no shader text, uniform, define or castShadow switch. (Node cannot
// see programs: the program check on the card is the local
// docs/studies/fairway-1-0/p2-overcast/shoot.mjs `programs`.)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {weatherLook, bankCoverFor, deckSky, keyColour, hemiColour, wetTint, wetMaterials, greyInto, lerpInto, scaleInto, luma,
 KEY_OVERCAST, HOLD_COVER, BANK_DECK, BANK_STEP, WET_STEP, WET_KINDS, SAND_WET, SAND_WET_MIX, RAIN_GLOOM} from '../src/weather-look.js';
import {bakeSky, DEFAULT_SKY, BANK_EDGE} from '../src/sky-clouds.js';
import {BIOMES} from '../src/biomes.js';

const col = (r, g, b) => ({r, g, b});
const same = (a, b) => assert.deepEqual([a.r, a.g, a.b], [b.r, b.g, b.b]);

test('a steady round is today: every factor 1, every amount 0, at any hour', () => {
 for (const dayness of [0, .3, 1, undefined]) {
  const l = weatherLook({cover: 0, wetness: 0, dayness});
  assert.equal(l.identity, true);
  for (const k of ['key', 'hemiGain', 'exposure', 'shadow', 'rays', 'cloudShade', 'starsMoon', 'sheen']) assert.equal(l[k], 1, k);
  for (const k of ['dim', 'keyGrey', 'hemiGrey', 'sky', 'wet']) assert.equal(l[k], 0, k);
  assert.equal(l.hold, false);
 }
 // A missing or garbled state reads as steady.
 for (const s of [undefined, {}, {cover: NaN, wetness: 'x'}, {cover: -1, wetness: -3}]) assert.equal(weatherLook(s).identity, true);
});

test('at steady the colour helpers return their colour to the bit', () => {
 const l = weatherLook();
 const odd = () => col(.123456789, .987654321, .333333333);
 for (const f of [c => keyColour(l, c), c => hemiColour(l, c), c => greyInto(c, 0), c => lerpInto(c, 1, 1, 1, 0), c => scaleInto(c, 1)]) { const c = odd(); f(c); same(c, odd()); }
 const u = {top: odd(), horizon: odd(), bankLit: odd(), bankShade: odd(), discColor: odd(), glowColor: odd(), glowTint: odd(), starness: .7, moonAmount: .4, afterglow: .2, streak: .5};
 const fog = odd();
 deckSky(l, u, [fog]);
 for (const k of ['top', 'horizon', 'bankLit', 'bankShade', 'discColor', 'glowColor', 'glowTint']) same(u[k], odd());
 same(fog, odd());
 assert.deepEqual([u.starness, u.moonAmount, u.afterglow, u.streak], [.7, .4, .2, .5]);
 for (const kind of [...WET_KINDS, 'bark', 'rock']) same(wetTint(kind, odd(), 0), odd());
});

test('below the cover where the light starts to flatten, the key and the shade\'s light are untouched', () => {
 // A fair-weather sky (weather.js FAIR_COVER .1 to .4) may sit under DIM_FROM:
 // the key's colour must then be its own exactly (renderer.js builds the
 // cascades' sun colour from its base through keyColour).
 const l = weatherLook({cover: .1});
 const c = col(.9, .8, .7);
 keyColour(l, c); same(c, col(.9, .8, .7));
 hemiColour(l, c); same(c, col(.9, .8, .7));
 assert.equal(l.shadow, 1);
});

test('a full deck: the key at the plan\'s .35, no shadow, the map held, no rays, no cloud shade', () => {
 const l = weatherLook({cover: 1, dayness: 1});
 assert.equal(l.key, KEY_OVERCAST);
 assert.equal(l.shadow, 0); assert.equal(l.hold, true); assert.equal(l.rays, 0); assert.equal(l.cloudShade, 0);
 assert.ok(l.hemiGain > 1);
 // The exposure lift is off (EXPOSURE_LIFT 1: daylight.js's recorded dead end).
 assert.equal(l.exposure, 1);
 // At night the shade's light does not rise (only by day).
 const n = weatherLook({cover: 1, dayness: 0});
 assert.equal(n.hemiGain, 1); assert.equal(n.exposure, 1);
 // The owner's pick for a night under a deck (C, 4 December 2026): the moon is
 // not dimmed and the deck keeps a soft grey floor; by day there is no floor.
 assert.equal(n.key, 1); assert.equal(n.deckFloor, .1); assert.equal(l.deckFloor, 0);
 const sky = {top: {r: .002, g: .004, b: .02}, horizon: {r: .004, g: .006, b: .03}};
 const grey = deckSky(n, sky);
 const lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
 assert.ok(Math.abs(lum(grey) - .1) < 1e-9, 'the night deck sits at its floor');
 assert.ok(lum(sky.horizon) > .05 && lum(sky.horizon) < .12, 'a soft dark grey, not black and not day');
 // No cover, no floor: a clear night is today's.
 assert.equal(weatherLook({cover: 0, dayness: 0}).deckFloor, 0);
});

test('wherever the sun\'s map stops being redrawn, its shadow is already exactly 0', () => {
 for (let c = 0; c <= 1.0001; c += .005) {
  const l = weatherLook({cover: c});
  if (l.hold) { assert.equal(l.shadow, 0, `cover ${c}`); assert.equal(l.rays, 0); assert.equal(l.cloudShade, 0); }
  assert.equal(l.hold, c >= HOLD_COVER);
 }
 // And the shadow eases there, never jumps: no step over .05 between 0.005 steps.
 let last = 1;
 for (let c = 0; c <= 1.0001; c += .005) { const s = weatherLook({cover: c}).shadow; assert.ok(Math.abs(s - last) < .05, `cover ${c}`); assert.ok(s <= last); last = s; }
});

test('the light only flattens as the cover rises', () => {
 let prev = weatherLook({cover: 0});
 for (let c = .01; c <= 1.0001; c += .01) {
  const l = weatherLook({cover: c});
  assert.ok(l.key <= prev.key && l.sky >= prev.sky && l.hemiGain >= prev.hemiGain && l.shadow <= prev.shadow, `cover ${c}`);
  assert.ok(l.key >= KEY_OVERCAST && l.key <= 1);
  prev = l;
 }
});

test('the banks: the landscape\'s own at cover 0 (no bake), up to the deck in whole steps', () => {
 const covers = [DEFAULT_SKY.cover, ...Object.values(BIOMES).map(b => b.cloudBanks?.cover).filter(Number.isFinite)];
 for (const raw of covers) {
  const base = Math.min(BANK_DECK, raw);
  assert.equal(bankCoverFor(raw, 0), base);
  assert.equal(bankCoverFor(raw, 1), BANK_DECK);
  let prev = base;
  for (let c = .05; c <= 1.0001; c += .05) {
   const g = bankCoverFor(raw, c);
   assert.ok(g >= prev && g >= base && g <= BANK_DECK, `${raw} ${c}`);
   if (g !== base) assert.ok(Math.abs(g / BANK_STEP - Math.round(g / BANK_STEP)) < 1e-9);
   prev = g;
  }
 }
});

test('a deck bake only adds cloud: every bank of the landscape\'s own sky is still there', () => {
 const record = {cover: .3, size: 1, streaks: .3};
 const a = bakeSky('FAIRWAY', record), b = bakeSky('FAIRWAY', {...record, cover: bankCoverFor(.3, 1)});
 const edge = BANK_EDGE * 255;
 let lost = 0, base = 0, deck = 0;
 for (let i = 0; i < a.data.length; i += 4) {
  if (a.data[i] >= edge) { base++; if (b.data[i] < edge) lost++; }
  if (b.data[i] >= edge) deck++;
  assert.equal(a.data[i + 2], b.data[i + 2]);  // the streaks are untouched
 }
 assert.equal(lost, 0);
 assert.ok(deck > base * 2, `deck ${deck} against ${base}`);
 assert.deepEqual(a.streakAxis, b.streakAxis);
});

test('a deck goes grey from the clock\'s own horizon: dusk stays dull, night stays dark', () => {
 const l = weatherLook({cover: 1});
 const night = {top: col(.002, .004, .02), horizon: col(.004, .006, .03)};
 deckSky(l, night);
 assert.ok(luma(night.horizon) < .01 && luma(night.top) < .012);
 const day = {top: col(.13, .5, .74), horizon: col(.6, .75, .85), bankLit: col(.97, .975, .96), bankShade: col(.25, .3, .45), starness: 0, moonAmount: .2, afterglow: 0, streak: .3};
 const y = luma(day.horizon);
 deckSky(l, day);
 // Nearly one grey, the horizon's own brightness kept.
 assert.ok(Math.abs(luma(day.horizon) - y) < .02);
 assert.ok(Math.abs(day.horizon.r - day.horizon.g) < .08 && Math.abs(day.horizon.b - day.horizon.g) < .1);
 assert.ok(luma(day.bankShade) < luma(day.bankLit));
 assert.ok(day.moonAmount < .2 && day.streak < .3);
});

// Step C2, the passing shower.
test('rain counts only under a deck: identity stays true for rain in a clear sky, gloom exactly 1 with no rain', () => {
 for (const dayness of [0, .5, 1]) {
  const dry = weatherLook({cover: 0, wetness: 0, rain: 0, dayness});
  assert.equal(dry.rain, 0); assert.equal(dry.gloom, 1); assert.equal(dry.identity, true);
  for (const cover of [0, .5, HOLD_COVER - .001]) {
   const l = weatherLook({cover, rain: 1, dayness});
   assert.equal(l.rain, 0); assert.equal(l.gloom, 1);
   if (cover === 0) assert.equal(l.identity, true, 'rain with no deck is a steady frame');
  }
  for (const cover of [HOLD_COVER, .95]) for (const rain of [.4, 1]) {
   const l = weatherLook({cover, rain, dayness});
   assert.equal(l.rain, rain); assert.equal(l.identity, false); assert.ok(Math.abs(l.gloom - (1 - RAIN_GLOOM * rain)) < 1e-12);
  }
 }
 // A deck with no rain is exactly C1's deck.
 const a = weatherLook({cover: .95, wetness: .3, dayness: .4}), b = weatherLook({cover: .95, wetness: .3, rain: 0, dayness: .4});
 assert.deepEqual(a, b);
});

test('rain darkens the deck by day; at night the owner\'s floor still holds', () => {
 const grey = (look, horizon) => { const u = {top: col(...horizon), horizon: col(...horizon)}; return deckSky(look, u, [], col(0, 0, 0)); };
 const day = [.6, .75, .85];
 const dry = grey(weatherLook({cover: .95, dayness: 1}), day), wet = grey(weatherLook({cover: .95, rain: 1, dayness: 1}), day);
 assert.ok(Math.abs(luma(wet) / luma(dry) - (1 - RAIN_GLOOM)) < 1e-9, 'by day the grey is RAIN_GLOOM darker');
 const night = [.004, .006, .03];
 const nDry = weatherLook({cover: .95, dayness: 0}), nWet = weatherLook({cover: .95, rain: 1, dayness: 0});
 const gd = grey(nDry, night), gw = grey(nWet, night);
 assert.ok(luma(gw) >= nWet.deckFloor - 1e-12, 'never under the floor');
 assert.ok(Math.abs(luma(gw) - luma(gd)) < 1e-12, 'where the floor holds a rainy night is a dry night');
});

test('wet: turf darker, sand toward the beach\'s wet sand, sheen up, in whole steps', () => {
 const l = weatherLook({wetness: 1});
 assert.equal(l.identity, false); assert.equal(l.wet, 1); assert.ok(l.sheen > 1);
 assert.equal(l.shadow, 1); assert.equal(l.key, 1);  // wet alone leaves the light as it is
 const dry = col(.2, .5, .1);
 for (const k of ['rough', 'semi', 'fairway', 'fringe', 'green', 'bark']) assert.ok(luma(wetTint(k, dry, 1)) < luma(dry), k);
 const sand = col(.8, .7, .5), w = wetTint('sand', sand, 1);
 assert.ok(Math.abs(w.r - (sand.r + (sand.r * SAND_WET[0] - sand.r) * SAND_WET_MIX)) < 1e-12);
 assert.equal(weatherLook({wetness: WET_STEP * .4}).wet, 0);
 assert.equal(weatherLook({wetness: .52}).wet, .5);
});

test('wet bark: only tagged materials, from their dry colours, never compounding, put back exactly', () => {
 const bark = () => ({color: col(.4, .3, .2), userData: {wetRole: 'bark'}});
 const a = bark(), b = bark(), prop = {color: col(.4, .3, .2), userData: {}}, rock = {color: col(.5, .5, .5), userData: {role: 'bark'}};
 const dry = new WeakMap(), all = [a, null, prop, rock, b, {userData: {wetRole: 'bark'}}];
 // Seen while dry: nothing written, nothing recorded.
 assert.equal(wetMaterials(all, dry, 0), 0); assert.ok(!dry.has(a));
 assert.equal(wetMaterials(all, dry, 1), 2);
 same(a.color, wetTint('bark', col(.4, .3, .2), 1)); same(prop.color, col(.4, .3, .2)); same(rock.color, col(.5, .5, .5));
 // A second wetness is worked from dry, not from the darkened colour.
 wetMaterials(all, dry, .5); same(a.color, wetTint('bark', col(.4, .3, .2), .5));
 wetMaterials(all, dry, 1); wetMaterials(all, dry, 1); same(a.color, wetTint('bark', col(.4, .3, .2), 1));
 // Back to dry: exactly the colour it had, and forgotten.
 wetMaterials(all, dry, 0); same(a.color, col(.4, .3, .2)); same(b.color, col(.4, .3, .2)); assert.ok(!dry.has(a) && !dry.has(b));
 // A copy held off the scene (on the see-through carrier: an array material)
 // is in the walk's set, so it is wetted and dried with the rest.
 const copy = bark(), carrier = {material: [copy]}, set = new Set([a, ...[].concat(carrier.material)]);
 wetMaterials(set, dry, 1); assert.ok(luma(copy.color) < luma(col(.4, .3, .2)));
 wetMaterials(set, dry, 0); same(copy.color, col(.4, .3, .2));
});

test('the renderer walks for bark only while wet or drying, never on a steady round, and tags only tree bark', () => {
 const src = fs.readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');
 assert.ok(src.includes('if((look.wet>0||this.weatherBarkAt>0)&&(look.wet!==this.weatherBarkAt||this.weatherBarkWorld!==this.world)&&this.group){'));
 assert.ok(src.includes('wetMaterials(mats,dry,look.wet);') && src.includes('this.weatherBarkDry??=new WeakMap()'));
 // (The ground's dry tints stay on the terrain material's userData: it is never cloned.)
 assert.ok(!/mat\.userData\.wetDry|m\.userData\.wetRole/.test(src), 'bark\'s dry colours kept in userData');
 const veg = fs.readFileSync(new URL('../src/vegetation.js', import.meta.url), 'utf8');
 assert.equal(veg.split("wetRole='bark'").length - 1, 2, 'a model tree\'s bark and a procedural trunk, nothing else');
 // A steady round's environment is never retaken for the weather: the grey
 // step is 0 and so is the picture's.
 assert.ok(src.includes('if(Math.round(look.sky*10)!==(this.envSky??0))this.envElevation=null;'));
 assert.ok(src.includes('this.skyGreyed=0;') && src.includes('this.envSky=this.skyGreyed??0;'));
});

test('the renderer\'s weather code adds no program: no shader text, uniform, define or castShadow switch', () => {
 const src = fs.readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');
 const start = src.indexOf('// THE WEATHER, DRAWN ONLY'), end = src.indexOf('// THE WEATHER ENDS');
 assert.ok(start > 0 && end > start, 'the weather block is marked');
 const block = src.slice(start, end);
 for (const bad of ['onBeforeCompile', 'ShaderMaterial', 'fragmentShader', 'vertexShader', 'defines', 'castShadow=', 'material.needsUpdate', 'customProgramCacheKey', 'uniforms[', 'new T.Uniform', '{value:', 'shadowMap.autoUpdate', 'floodLamps']) assert.ok(!block.includes(bad), bad);
 // The module itself has no three and no DOM (comments aside).
 const code = fs.readFileSync(new URL('../src/weather-look.js', import.meta.url), 'utf8').split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
 assert.ok(!/from ['"]three/.test(code) && !/document\.|window\./.test(code));
});
