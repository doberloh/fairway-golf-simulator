// THE SHOT'S MOMENTS AS THE GAME WIRES THEM (piece 5, part 1). The pure
// numbers are tests/sand-water-moments.test.mjs (tests/shot-moments.test.mjs
// is the shot card's and the banners', older); this holds the wiring:
// - main.js walks the flight's contacts for the PICTURE on its own cursor,
//   apart from the sound, so the moments play with the sound off (main.js
//   cannot run in Node, so its text is read, as tests/wind-wiring.test.mjs does);
// - shot-visuals.js's pool: built once, two stand-ins for the warm-up, the
//   oldest reused, nothing touched while nothing is alive, cleared on demand.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {createShotEffects, MOMENT_POOL} from '../src/shot-visuals.js';
import {MOMENTS} from '../src/shot-moments.js';
import {GolfView} from '../src/renderer.js';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const code = main.split('\n').filter(line => !/^\s*\/\//.test(line)).join('\n');
const fnText = name => {
 const at = code.indexOf(`\nfunction ${name}(`);
 assert.ok(at >= 0, `${name} is in main.js`);
 const next = code.slice(at + 1).search(/\n(?:async )?function [A-Za-z0-9_$]+\(/);
 return code.slice(at, next < 0 ? code.length : at + 1 + next);
};

test('the moments have their own walk over the contacts, apart from the sound', () => {
 const walk = fnText('showFlightMoments');
 assert.ok(!/gameAudio/.test(walk), 'the picture never asks whether there is sound');
 assert.ok(/soundsOf\(/.test(walk), 'the same contact list as the sounds');
 assert.ok(/f\.seen/.test(walk) && !/f\.heard/.test(walk), 'its own cursor');
 assert.ok(/view\.contactMoment\(/.test(walk));
 assert.ok(/f\.elapsed-from>\.5/.test(walk), 'a jump of more than half a second plays nothing');
 // Called in the frame loop beside the sounds, not from inside them.
 assert.ok(/playFlightSounds\(flight,heardFrom\);showFlightMoments\(flight,heardFrom\);/.test(code));
 assert.ok(!/showFlightMoments/.test(fnText('playFlightSounds')));
 // The sounds still return at once with no audio; that is why the walk is apart.
 assert.ok(/if\(!gameAudio\)return;/.test(fnText('playFlightSounds')));
});

test('every strike reaches the strike visuals: a shot (own or online) and a replay', () => {
 assert.ok(/view\.hitEffects\(shot\.origin,aim,lie,shot\.speed,/.test(fnText('takeShot')));
 assert.ok(/view\.hitEffects\(record\.shot\.origin,/.test(fnText('replayShot')));
 // An online shot is flown through takeShot.
 assert.ok(/takeShot\(null,\{remote:/.test(fnText('onlineWatch')));
});

const fakeView = (extra = {}) => {
 const camera = new T.PerspectiveCamera(50, 1.6, .1, 5000);camera.position.set(0, 2, -8);camera.updateMatrixWorld();
 return {world: {settings: {biome: 'desert', wind: 0, windDirection: 0}, bio: {sand: '#e3cf98', water: '#3f7fa0'}}, camera, standIns: [], qualityName: 'high',
  course: {toWorld: q => ({x: q.x, z: q.z}), rotation: 0, height: () => 0}, ...extra};
};
const dotsOf = fx => fx.group.children.filter(o => o.isPoints && o.material.customProgramCacheKey?.() === 'fairway-round-dot-1' && !/stand-in/.test(o.name));
const ringsOf = fx => fx.group.children.filter(o => o.isMesh && o.name === 'moment ring');

test('the camera stays for a splash: the whole-shot view and the end hold wait momentHold, the card does not', () => {
 assert.ok(/import \{[^}]*\bmomentHold\b[^}]*\} from '\.\/presentation\.js'/.test(main));
 const at = code.indexOf('const momentHeld=');
 assert.ok(at >= 0, 'the hold is in the frame loop');
 // The hold's line and the one after it.
 const line = code.slice(at, code.indexOf('\n', code.indexOf('\n', at) + 1));
 assert.ok(/\(flight\.momentWait\+=dt\)>=momentHold\(flight\.result\)/.test(line), 'real seconds, from the result');
 assert.ok(/if\(momentHeld&&!flight\.reviewAsked\)\{[^]*view\.tvReview\(pose\)/.test(line), 'the whole-shot view waits for it');
 assert.ok(/if\(momentHeld\)\{if\(flight\.replay\)\{flight\.endHold=/.test(line), 'so does the end hold, replays too');
 // The shot card still comes at once, when the flight ends.
 const before = code.slice(code.lastIndexOf('\n', at - 2) - 400, at);
 assert.ok(/flight\.reviewing=true;flight\.momentWait=0;if\(hud1&&!flight\.replay\)showShotCard\(/.test(before));
});

test('the pool is built once: three dot bursts, two dust, six rings, stand-ins with the pool\'s programs', () => {
 const view = fakeView(), fx = createShotEffects(view);
 assert.equal(dotsOf(fx).length, MOMENT_POOL.dots + MOMENT_POOL.dust);
 assert.equal(ringsOf(fx).length, MOMENT_POOL.rings);
 // The dot's and the ring's, then (part 2a) the pelt's: tests/turf-moments-wiring.test.mjs.
 assert.equal(view.standIns.length, 3);
 const [dot, ring] = view.standIns;
 assert.ok(dot.isPoints && dot.material.customProgramCacheKey() === 'fairway-round-dot-1');
 assert.equal(dot.geometry.attributes.color.itemSize, 4, 'the same attributes as the pool, so the same program');
 assert.ok(dot.geometry.attributes.position.array[1] < -1000, 'far below the ground');
 assert.ok(ring.isMesh && ring.material.side === T.DoubleSide && ring.material.forceSinglePass);
 for (const o of [...dotsOf(fx), ...ringsOf(fx), dot, ring]) assert.equal(o.visible, false);
 // Round, by the shader text three hands over.
 const s = {fragmentShader: T.ShaderLib.points.fragmentShader};dot.material.onBeforeCompile(s);
 assert.ok(/length\(gl_PointCoord-vec2\(\.5\)\)>\.5\)discard/.test(s.fragmentShader));
});

test('the pool\'s slots hold the most any moment throws, so a tuned count is never silently cut', () => {
 const m = MOMENTS;
 assert.ok(MOMENT_POOL.dotSlots >= Math.max(m.blast.grains, m.sandLand.grainsMax, m.splash.dropsMax, m.plop.drops));
 assert.ok(MOMENT_POOL.dustSlots >= Math.max(m.blast.dust, m.sandLand.dust));
 assert.ok(MOMENT_POOL.rings >= m.splash.rings);
 assert.equal(MOMENT_POOL.dotSlots, 150); assert.equal(MOMENT_POOL.dustSlots, 16);
});

test('nothing alive: nothing shown and nothing written', () => {
 const fx = createShotEffects(fakeView());
 const versions = () => [...dotsOf(fx), ...ringsOf(fx)].map(o => o.geometry.attributes.position.version);
 const before = versions();
 for (let i = 0; i < 10; i++) fx.update(1 / 60, i / 60);
 assert.deepEqual(versions(), before);
 assert.equal(fx.alive(), 0);
});

test('a ring\'s band thins as it grows: its own geometry, the inner row moved while it lives', () => {
 const fx = createShotEffects(fakeView({waterSurfaceAt: () => 0}));
 const geos = ringsOf(fx).map(r => r.geometry);
 assert.equal(new Set(geos).size, MOMENT_POOL.rings, 'one geometry each');
 fx.contact({what: 'water', speed: 15, x: 0, y: 0, z: 7});
 const bandOf = r => { const p = r.geometry.attributes.position; return (1 - Math.hypot(p.getX(0), p.getY(0))) * r.scale.x; };
 fx.update(.3, 0);
 const ring = ringsOf(fx).find(r => r.visible && r.position.z === 7);
 const early = {radius: ring.scale.x, band: bandOf(ring)};
 for (let t = 0; t < 1.5; t += .1) fx.update(.1, t);
 const late = {radius: ring.scale.x, band: bandOf(ring)};
 assert.ok(late.radius > early.radius * 2);
 for (const s of [early, late]) assert.ok(Math.abs(s.band - (.1 + .02 * s.radius)) < 1e-5, `band ${s.band} at radius ${s.radius}`);
 // The outer row stays the unit circle: vertex 65 on, RingGeometry's layout.
 const p = ring.geometry.attributes.position;
 assert.ok(Math.abs(Math.hypot(p.getX(65), p.getY(65)) - 1) < 1e-6);
});

test('sand grains carry their shades in the vertex colour; a splash after sand on the same entry is all one colour', () => {
 const fx = createShotEffects(fakeView());
 fx.hit({x: 0, z: 0}, 0, 'sand', 30);
 const entry = dotsOf(fx).find(o => o.visible && o.geometry.drawRange.count === 150);
 assert.ok(entry, 'the blast\'s 150 grains');
 assert.deepEqual(entry.material.color.toArray(), [1, 1, 1], 'the material is white; the colour is per dot');
 const col = entry.geometry.attributes.color, reds = new Set();
 for (let i = 0; i < 150; i++) reds.add(col.getX(i).toFixed(5));
 assert.equal(reds.size, 3, 'dark, sand and light');
 // Two more bursts fill the pool, then a splash takes the oldest: the blast's.
 fx.contact({what: 'sand', speed: 10, x: 1, y: 0, z: 0}); fx.update(.01, 0);
 fx.contact({what: 'sand', speed: 10, x: 2, y: 0, z: 0}); fx.update(.01, 0);
 fx.contact({what: 'water', speed: 15, x: 3, y: 0, z: 0});
 const n = entry.geometry.drawRange.count, one = new Set();
 assert.equal(n, 57);
 for (let i = 0; i < n; i++) one.add([col.getX(i), col.getY(i), col.getZ(i)].map(v => v.toFixed(5)).join());
 assert.equal(one.size, 1);
});

test('a splash at night is dimmed, drops and rings alike, and the same pool is bright again by day', () => {
 const view = fakeView({waterSurfaceAt: () => 0, solar: {dayness: 1}}), fx = createShotEffects(view);
 const splash = () => {
  fx.clear(); fx.contact({what: 'water', speed: 15, x: 0, y: 0, z: 7}); fx.update(.1, 0);
  const drops = dotsOf(fx).find(o => o.visible), ring = ringsOf(fx).find(r => r.visible);
  return {drop: drops.geometry.attributes.color.getX(0), ring: ring.material.color.r};
 };
 const day = splash();
 view.solar = {dayness: 0};
 const night = splash(), share = new T.Color(MOMENTS.waterNight).r;
 assert.ok(Math.abs(night.drop / day.drop - share) < 1e-5 && Math.abs(night.ring / day.ring - share) < 1e-5);
 view.solar = {dayness: 1};
 assert.deepEqual(splash(), day);
});

// A FOUNTAIN'S OWN RINGS, its boil and its skirt of foam (all unlit) take the
// night by the splash's rule and number (17 December 2026): renderer.js
// addFountains on a stand-in view, GolfView's own method. By day not a single
// value moves; at full night they are the day's white times
// MOMENTS.waterNight, as a splash's ring is; by day again, the day's white
// exactly. The jet and the drops are lit, and not touched.
test('a fountain\'s rings and foam are dimmed at night like a splash\'s, and the day is untouched', () => {
 const v = Object.create(GolfView.prototype);
 Object.assign(v, {resources: [], group: new T.Group(), solar: null});
 const f = v.addFountains([{kind: 'fountain', x: 5, y: 1, z: 9}]);
 const white = new T.Color('#f4fbff'), others = () => {
  const out = [];
  f.group.traverse(o => { if (o.material && !f.foam.includes(o)) out.push(o.material.color.getHex()); });
  return out;
 };
 assert.equal(f.foam.length, 5, 'three rings, the boil and the skirt');
 const before = others();
 const ringColours = () => f.foam.map(r => [r.material.color.r, r.material.color.g, r.material.color.b]);
 // No clock and a full day: the white exactly, frame after frame.
 for (const solar of [null, {dayness: 1}, {dayness: NaN}]) {
  v.solar = solar; f.update(1 / 60, 1);
  for (const c of ringColours()) assert.deepEqual(c, [white.r, white.g, white.b]);
 }
 // Full night: the white times the splash's night colour, channel for channel.
 v.solar = {dayness: 0}; f.update(1 / 60, 2);
 const night = new T.Color(MOMENTS.waterNight);
 for (const c of ringColours()) for (const [k, ch] of ['r', 'g', 'b'].entries()) assert.ok(Math.abs(c[k] - white[ch] * night[ch]) < 1e-12, `${ch}: ${c[k]}`);
 // Dusk: between them.
 v.solar = {dayness: .5}; f.update(1 / 60, 3);
 for (const c of ringColours()) assert.ok(c[0] > white.r * night.r && c[0] < white.r);
 // Day again: the white exactly.
 v.solar = {dayness: 1}; f.update(1 / 60, 4);
 for (const c of ringColours()) assert.deepEqual(c, [white.r, white.g, white.b]);
 assert.deepEqual(others(), before, 'the jet and the drops keep their colour');
 // The same rule and number, not a copy: renderer.js asks shot-moments for both.
 const renderer = readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');
 assert.match(renderer, /import \{[^}]*\bwaterTint\b[^}]*\bMOMENTS\b[^}]*\} from '\.\/shot-moments\.js';/);
 assert.match(renderer, /nightWater=new T\.Color\(MOMENTS\.waterNight\)/);
});

test('a splash plays, ends and leaves nothing; the oldest is reused; clear puts all away', () => {
 const fx = createShotEffects(fakeView({waterSurfaceAt: () => 1.25}));
 const s = fx.contact({what: 'water', speed: 15, x: 3, y: -2, z: 40});
 assert.equal(s.kind, 'splash'); assert.equal(s.rings, 3);
 const ring = ringsOf(fx).find(r => r.position.z === 40);
 assert.ok(Math.abs(ring.position.y - 1.28) < 1e-9, 'on the water\'s drawn surface, not the contact\'s bed');
 assert.equal(fx.alive(), 4);
 fx.update(.1, 0);
 assert.ok(dotsOf(fx).some(o => o.visible));
 for (let t = 0; t < 4; t += .1) fx.update(.1, t);
 assert.equal(fx.alive(), 0);
 assert.ok([...dotsOf(fx), ...ringsOf(fx)].every(o => !o.visible));
 // Four landings in sand into three dot bursts: the fourth takes the oldest.
 for (let i = 0; i < 4; i++) { fx.contact({what: 'sand', speed: 10, x: i, y: 0, z: 0}); fx.update(.05, 0); }
 assert.equal(fx.alive(), MOMENT_POOL.dots + MOMENT_POOL.dust);
 fx.clear();
 assert.equal(fx.alive(), 0);
 assert.ok([...dotsOf(fx), ...ringsOf(fx)].every(o => !o.visible));
});

test('a strike from sand is the blast, in place of the old sand specks; a putt from sand keeps them', () => {
 const fx = createShotEffects(fakeView());
 const blast = fx.hit({x: 0, z: 0}, 0, 'sand', 30);
 assert.equal(blast.kind, 'sand-blast'); assert.equal(blast.grains, 150);
 // The strike's own burst: the one 48-slot buffer.
 const old = fx.group.children.find(o => o.isPoints && o.geometry.attributes.position.count === 48);
 assert.equal(old.visible, false, 'the 48 square specks are not shown');
 assert.equal(fx.hit({x: 0, z: 0}, 0, 'sand', 3, true), null);
 assert.equal(old.visible, true, 'a putter from sand: the old specks');
 assert.equal(fx.hit({x: 0, z: 0}, 0, 'fairway', 30), null);
});
