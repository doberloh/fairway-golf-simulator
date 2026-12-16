// THE TURF MOMENTS AS THE GAME WIRES THEM (piece 5, part 2a). The pure
// numbers are tests/turf-moments.test.mjs; this holds the wiring:
// - main.js hands the club's kind to the strike visuals (a shot, own or
//   online, and a replay), and the lab's 'divot' and 'turf-land' read the
//   ground at the spot (main.js cannot run in Node, so its text is read);
// - shot-visuals.js: the divot replaces the strike's specks, a driver or a
//   chip keeps them; the contacts get the hole's pin; the two pelts and their
//   stand-in share one lit, opaque material; a pelt lands on the course's
//   height where it comes down, lies, and goes; the lighter tiers' halves.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {createShotEffects, MOMENT_POOL, PELT_POOL} from '../src/shot-visuals.js';
import {MOMENTS} from '../src/shot-moments.js';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const renderer = readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');
const code = main.split('\n').filter(line => !/^\s*\/\//.test(line)).join('\n');
const fnText = name => {
 const at = code.indexOf(`\nfunction ${name}(`);
 assert.ok(at >= 0, `${name} is in main.js`);
 const next = code.slice(at + 1).search(/\n(?:async )?function [A-Za-z0-9_$]+\(/);
 return code.slice(at, next < 0 ? code.length : at + 1 + next);
};

test('the club\'s kind reaches the strike visuals: a shot (own or online) and a replay', () => {
 // The code too: a club watched online may arrive as a bare 'iron' (turf-moments.test.mjs).
 assert.ok(/view\.hitEffects\(shot\.origin,aim,lie,shot\.speed,c\.kind==='putter'\|\|c\.code==='PT',c\.kind,c\.code\)/.test(fnText('takeShot')));
 assert.ok(/view\.hitEffects\(record\.shot\.origin,[^;]*record\.kind==='putter',record\.kind\)/.test(fnText('replayShot')));
 assert.ok(/hitEffects\(p,aim,lie,speed,putt=false,club=null,code=''\)\{return this\.effects\.hit\(p,aim,lie,speed,putt,club,code\);\}/.test(renderer));
 // The online fallback this guards against is still main.js's.
 assert.ok(/p\.club\.kind=\/\^\[a-z\]\{1,12\}\$\/\.test\(p\.club\.kind\)\?p\.club\.kind:'iron'/.test(code));
});

test('the lab: \'divot\' strikes a 7 iron and \'turf-land\' lands a ball, both on the ground at the spot', () => {
 const at = code.indexOf('moment:(kind,o={})=>{');
 assert.ok(at >= 0);
 const body = code.slice(at, code.indexOf('\n  },', at));
 assert.ok(/kind==='divot'\)return view\.hitEffects\(\{x,y:course\.height\(x,z\),z\},o\.aim\?\?aim,course\.surface\(x,z\),o\.speed\?\?30,false,'iron7'\)/.test(body));
 assert.ok(/kind==='turf-land'\)return view\.contactMoment\(\{t:0,what:course\.surface\(x,z\),speed:o\.speed\?\?15,/.test(body));
 // Unknown kinds still fall through to null.
 assert.ok(/if\(!what\)return null;/.test(body));
});

const heightAt = (x, z) => .1 * z + .02 * x;
const fakeView = (extra = {}) => {
 const camera = new T.PerspectiveCamera(50, 1.6, .1, 5000); camera.position.set(0, 2, -8); camera.updateMatrixWorld();
 return {world: {settings: {biome: 'redwood', wind: 0, windDirection: 0}, bio: {sand: '#e3cf98', water: '#3f7fa0'}}, camera, standIns: [], qualityName: 'high',
  course: {toWorld: q => ({x: q.x, z: q.z}), rotation: 0, height: heightAt, pin: {x: 0, z: 100}}, ...extra};
};
const peltsOf = fx => fx.group.children.filter(o => o.isMesh && o.name === 'moment pelt');
const specksOf = fx => fx.group.children.find(o => o.isPoints && o.geometry.attributes.position.count === 48);
const dotsOf = fx => fx.group.children.filter(o => o.isPoints && o.material.customProgramCacheKey?.() === 'fairway-round-dot-1' && !/stand-in/.test(o.name));

test('two pelts and a stand-in on ONE lit, opaque material, the stand-in far below and in the warm-up list', () => {
 const view = fakeView(), fx = createShotEffects(view);
 const pelts = peltsOf(fx), stand = view.standIns.find(o => o.name === 'moment pelt stand-in');
 assert.equal(pelts.length, PELT_POOL); assert.equal(PELT_POOL, 2);
 assert.ok(stand && stand.position.y < -1000);
 assert.equal(new Set([...pelts, stand].map(o => o.material)).size, 1, 'one material, so one program');
 const m = stand.material;
 assert.ok(m.isMeshToonMaterial, 'lit like the ground, so not bright at night');
 assert.equal(m.transparent, false, 'opaque: it shrinks away, so no second program');
 assert.equal(m.vertexColors, true);
 for (const o of [...pelts, stand]) { assert.equal(o.receiveShadow, true); assert.equal(o.castShadow, false); assert.equal(o.visible, false); }
 // The same attributes as the pelts.
 assert.deepEqual(Object.keys(stand.geometry.attributes).sort(), Object.keys(pelts[0].geometry.attributes).sort());
 // When the renderer has one, its props' material maker is used.
 let asked = null; const v2 = fakeView({surfaceMaterial: (c, o) => { asked = o; return new T.MeshToonMaterial({color: c, ...o}); }});
 createShotEffects(v2);
 assert.deepEqual(asked, {vertexColors: true});
});

test('an iron from the fairway: the divot in place of the specks, the strike ring stays; a driver or a chip keeps the specks', () => {
 const fx = createShotEffects(fakeView());
 const d = fx.hit({x: 0, z: 20}, 0, 'fairway', 30, false, 'iron7');
 assert.equal(d.kind, 'divot'); assert.equal(d.grains, 36); assert.equal(d.pelt, true); assert.equal(d.surface, 'fairway');
 assert.equal(specksOf(fx).visible, false, 'no square specks');
 assert.ok(fx.group.children.some(o => o.isMesh && o.geometry.type === 'RingGeometry' && o.visible), 'the strike ring');
 assert.equal(peltsOf(fx).filter(o => o.visible).length, 1);
 assert.equal(fx.hit({x: 0, z: 20}, 0, 'fairway', 60, false, 'driver'), null);
 assert.equal(specksOf(fx).visible, true);
 assert.equal(fx.hit({x: 0, z: 20}, 0, 'fairway', 12, false, 'wedge'), null, 'a chip');
 assert.equal(fx.hit({x: 0, z: 20}, 0, 'fairway', 30), null, 'no club named (an old replay, the lab\'s blast)');
 const torn = fx.hit({x: 0, z: 20}, 0, 'rough', 30, false, 'wedge');
 assert.equal(torn.kind, 'torn-turf'); assert.equal(torn.pelt, false);
});

// The visuals draw their chances from Math.random; a count of soil bits out
// of 36 at one in three strays outside any honest bounds now and then (it
// failed once in eight runs), so this test deals the chances from a seed.
const seeded = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
test('the divot\'s bits: grass in its shades and soil, by vertex colour; a deep ground\'s darker', t => {
 const real = Math.random; Math.random = seeded(20261215); t.after(() => { Math.random = real; });
 const fx = createShotEffects(fakeView());
 fx.hit({x: 0, z: 20}, 0, 'fairway', 30, false, 'iron7');
 const entry = dotsOf(fx).find(o => o.visible && o.geometry.drawRange.count === 36);
 assert.ok(entry);
 const col = entry.geometry.attributes.color, seen = new Set();
 for (let i = 0; i < 36; i++) seen.add([col.getX(i), col.getY(i), col.getZ(i)].map(v => v.toFixed(4)).join());
 assert.ok(seen.size >= 4 && seen.size <= 6, `grass and soil in three shades each (${seen.size} seen)`);
 const soil = new T.Color(MOMENTS.soil);
 let soilish = 0; for (let i = 0; i < 36; i++) if (col.getX(i) > col.getY(i)) soilish++;
 assert.ok(soilish > 4 && soilish < 24, `some soil (${soilish}), redder than green`);
 assert.ok(soil.r > soil.g);
});

test('a pelt flies along the aim, comes down on the course\'s height where it lands, lies, then goes', () => {
 // The camera near, so the far rule leaves the pelt its own size (tested below).
 const view = fakeView(); view.camera.position.set(0, 5, 17);
 const fx = createShotEffects(view);
 fx.hit({x: 0, z: 20}, 0, 'fairway', 30, false, 'iron7');
 const pelt = peltsOf(fx).find(o => o.visible);
 const start = pelt.position.clone();
 assert.ok(Math.abs(start.y - (heightAt(0, 20) + MOMENTS.pelt.h / 2 + .004)) < 1e-6, 'starts on the ground at the strike');
 for (let i = 0; i < 60; i++) fx.update(1 / 60, i / 60);
 const lying = pelt.position.clone();
 const dist = Math.hypot(lying.x - start.x, lying.z - start.z);
 assert.ok(dist >= 2.5 - 1e-6 && dist <= 4.5 + 1e-6, `${dist} m along`);
 assert.ok(lying.z > start.z && Math.abs(lying.x - start.x) < dist * Math.sin(8.01 * Math.PI / 180), 'forward, near the aim');
 assert.ok(Math.abs(lying.y - (heightAt(lying.x, lying.z) + MOMENTS.pelt.h / 2 + .004)) < 1e-6, 'on the ground where it came down');
 assert.ok(Math.abs(Math.sin(pelt.rotation.x)) < 1e-6, 'flat');
 fx.update(1, 2);
 assert.equal(pelt.visible, true, 'still lying');
 for (let i = 0; i < 30; i++) fx.update(1 / 30, 3);
 assert.equal(pelt.visible, false, 'gone');
 assert.equal(fx.alive(), 0);
});

test('far from the camera a pelt grows so it is never under 9 pixels, at most 2.5 times', () => {
 const size = camZ => {
  const view = fakeView(); view.camera.position.set(0, 3, camZ);
  const fx = createShotEffects(view); fx.hit({x: 0, z: 20}, 0, 'fairway', 30, false, 'iron7');
  return peltsOf(fx).find(o => o.visible).scale.x;
 };
 assert.equal(size(17), 1);
 const d = Math.hypot(3 - heightAt(0, 20), 20 - -20), want = 9 * 2 * d * Math.tan(25 * Math.PI / 180) / 1080 / .16;
 assert.ok(Math.abs(size(-20) - want) < 1e-6, `${size(-20)} vs ${want}`);
 assert.equal(size(-2000), 2.5);
});

test('a turf landing gets the hole\'s pin: a fairway landing puffs, the cup\'s own green contact does not', () => {
 const fx = createShotEffects(fakeView());
 const f = fx.contact({what: 'fairway', speed: 15, x: 3, y: 0, z: 60});
 assert.equal(f.kind, 'turf-land'); assert.equal(f.surface, 'fairway'); assert.equal(f.pelt, false);
 assert.equal(fx.contact({what: 'green', speed: 15, x: .05, y: 0, z: 100}), null);
 assert.ok(fx.contact({what: 'green', speed: 15, x: 2, y: 0, z: 100}));
 assert.equal(fx.contact({what: 'path', speed: 15, x: 3, y: 0, z: 60}), null);
 const h = fx.contact({what: 'hardpan', speed: 15, x: 3, y: 0, z: 60});
 assert.equal(h.dust, 4);
 const w = fx.contact({what: 'waste', speed: 15, x: 3, y: 0, z: 60});
 assert.equal(w.kind, 'sand-land'); assert.equal(w.surface, 'waste');
 // Waste's dust is its own tint, not the bunker sand's.
 fx.clear();
});

test('part 2c: a grass landing\'s bits drawn larger than the divot\'s and lighter than the ground; the loose grounds keep the divot\'s size', () => {
 // The camera a few metres off, so the far rule leaves each dot its own size.
 const sizeOf = (fire, count) => {
  const view = fakeView(); view.camera.position.set(0, 3, 15);
  const fx = createShotEffects(view); fire(fx); fx.update(1 / 60, 0);
  const e = dotsOf(fx).find(o => o.visible && o.geometry.drawRange.count === count);
  assert.ok(e, `a burst of ${count}`);
  return {size: e.material.size, col: e.geometry.attributes.color};
 };
 const land = sizeOf(fx => fx.contact({what: 'fairway', speed: 15, x: 0, y: 0, z: 20}), 25);
 const divot = sizeOf(fx => fx.hit({x: 0, z: 20}, 0, 'fairway', 30, false, 'iron7'), 36);
 const loose = sizeOf(fx => fx.contact({what: 'hardpan', speed: 15, x: 0, y: 0, z: 20}), 17);
 assert.ok(Math.abs(land.size / divot.size - .15 / .11) < 1e-6, `${land.size} against ${divot.size}`);
 assert.ok(Math.abs(loose.size - divot.size) < 1e-9, 'the loose grounds keep the turf dot');
 // The divot's plain grass bits are the fairway's own colour; every landing
 // bit is lighter than the darkest of those, and its plainest ones lighter
 // than the fairway itself.
 const sum = (c, i) => c.getX(i) + c.getY(i) + c.getZ(i), sums = c => Array.from({length: c.count}, (_, i) => sum(c, i)).filter(Number.isFinite);
 const divotGrass = []; for (let i = 0; i < 36; i++) if (divot.col.getY(i) >= divot.col.getX(i)) divotGrass.push(sum(divot.col, i));
 const ground = [...new Set(divotGrass.map(v => v.toFixed(5)))].map(Number).sort((a, b) => a - b)[1];
 const lands = sums(land.col).slice(0, 25);
 assert.ok(lands.every(v => v > ground * .8), 'none darker than the ground\'s dark shade');
 assert.ok(lands.filter(v => v > ground).length >= 20, `most lighter than the ground (${lands.filter(v => v > ground).length} of 25)`);
 assert.ok(lands.every(v => v < 2.7), 'none white');
});

test('Low and Phone: half the divot\'s bits, the pelt stays', () => {
 const fx = createShotEffects(fakeView({lightTier: () => true}));
 const d = fx.hit({x: 0, z: 20}, 0, 'tee', 30, false, 'gap');
 assert.equal(d.grains, 18); assert.equal(d.pelt, true);
});

test('the pool holds the most a turf moment throws; nothing alive, the pelts untouched', () => {
 const m = MOMENTS;
 assert.ok(MOMENT_POOL.dotSlots >= Math.max(m.divot.bits, m.torn.bits, m.looseStrike.bits, Math.round(m.turfLand.bitsMax * m.turfLand.deepMore)));
 assert.ok(MOMENT_POOL.dustSlots >= Math.max(m.looseStrike.dust, m.looseLand.dust));
 const fx = createShotEffects(fakeView());
 const before = peltsOf(fx).map(o => o.position.toArray().join());
 for (let i = 0; i < 10; i++) fx.update(1 / 60, i / 60);
 assert.deepEqual(peltsOf(fx).map(o => o.position.toArray().join()), before);
 // Clear puts a flying pelt away.
 fx.hit({x: 0, z: 20}, 0, 'fairway', 30, false, 'iron7'); fx.clear();
 assert.ok(peltsOf(fx).every(o => !o.visible)); assert.equal(fx.alive(), 0);
 assert.deepEqual(fx.pool(), {...MOMENT_POOL, pelts: 2});
});
