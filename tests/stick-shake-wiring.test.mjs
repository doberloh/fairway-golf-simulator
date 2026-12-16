// THE FLAGSTICK SHAKING AS THE GAME WIRES IT (piece 5, part 2a). The pure
// numbers are tests/stick-shake.test.mjs; this holds the wiring:
// - main.js walks the flight's contacts (own shots, replays, shots watched
//   online: one walk) and hands each stick or cup contact to the renderer
//   with whether the stick was in, the same rule the attended pin lifts by;
//   the made-up drop is marked; the lab's 'cup-drop' (main.js cannot run in
//   Node, so its text is read);
// - renderer.js (GolfView's own methods on a stand-in view): the stick's pole
//   and cloth turn about its foot, first away from the ball, and stand exactly
//   upright after; a lifted stick never shakes and a lift ends a shake; the
//   frame loop does one check when nothing shakes; the cloth's vertices are
//   never touched (the no-wind skip stands); a contact far from every stick
//   shakes nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GolfView} from '../src/renderer.js';
import {FLAGSTICK_HEIGHT} from '../src/physics.js';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const renderer = readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');
const code = main.split('\n').filter(line => !/^\s*\/\//.test(line)).join('\n');
const fnText = name => {
 const at = code.indexOf(`\nfunction ${name}(`);
 assert.ok(at >= 0, `${name} is in main.js`);
 const next = code.slice(at + 1).search(/\n(?:async )?function [A-Za-z0-9_$]+\(/);
 return code.slice(at, next < 0 ? code.length : at + 1 + next);
};

test('main.js: every flight\'s stick and cup contacts reach shakeStick, with the stick in by the attended pin\'s own rule', () => {
 const walk = fnText('showFlightMoments');
 assert.ok(/if\(c\.what==='flagstick'\|\|c\.what==='cup'\)view\.shakeStick\?\.\(c,\{pinIn:!pinOutOf\(f\.record\),from:f\.origin\}\)/.test(walk));
 assert.ok(/const pinOutOf=r=>r\?\.pinOut\?\?\(r\?\.putting\|\|r\?\.shot\?\.vla===0\);/.test(code));
 // The attended pin lifts by the same rule, so a stick drawn standing is one played in.
 assert.ok(/if\(pinOutOf\(r\)&&Math\.hypot\(p\.x-pin\.x,p\.z-pin\.z\)<PIN_ATTEND_M\)view\.liftFlag\(\);/.test(code));
 // Own, online (takeShot) and replays all build a flight with its record and origin.
 assert.ok(/flight=\{result,elapsed:0,index:0,origin:shot\.origin,record:lastShot,/.test(fnText('takeShot')));
 assert.ok(/flight=\{result:record\.result,[^}]*origin:record\.shot\.origin,record\}/.test(fnText('replayShot')));
 // The made-up drop is marked, so it never shakes (stickShake).
 assert.ok(/list\.push\(\{t:r\.time,what:'cup',speed:1,\.\.\.r\.end,made:true\}\)/.test(fnText('soundsOf')));
});

test('the lab: \'cup-drop\' is a pin-in cup contact at the hole\'s pin, 1.5 m/s unless told', () => {
 const at = code.indexOf('moment:(kind,o={})=>{');
 const body = code.slice(at, code.indexOf('\n  },', at));
 assert.ok(/if\(kind==='cup-drop'\)\{const p=course\.pin;return view\.shakeStick\?\.\(\{t:0,what:'cup',speed:o\.speed\?\?1\.5,x:p\.x,y:course\.height\(p\.x,p\.z\),z:p\.z\},\{pinIn:true,from:o\.from\?\?at\}\)\?\?null;\}/.test(body));
});

test('the frame loop: one check when nothing shakes, straight after the sticks are stood up', () => {
 assert.ok(/this\.holdFlagsticks\(\);if\(this\.stickShaking\)this\.updateStickShake\(dt\);/.test(renderer));
 // A new hole and a lift end it.
 assert.ok(/this\.endStickShake\(\);for\(const flag of this\.flagsticks\|\|\[\]\)\{flag\.userData\.lift=false;/.test(renderer));
});

// A stand-in view: GolfView's own methods, one stick at (10, 0, 20) in the
// world, the hole's frame the world's.
function standIn({wind = 0} = {}) {
 const v = Object.create(GolfView.prototype);
 const pole = new T.Mesh(new T.CylinderGeometry(.01, .01, FLAGSTICK_HEIGHT, 6)), cloth = new T.Mesh(new T.PlaneGeometry(.48, .33, 4, 2));
 const a = new T.Group(); a.add(pole, cloth);
 Object.assign(a.userData, {lift: false, base: {x: 10, y: 0, z: 20}, pole, cloth, tall: 1, clothScale: 1});
 const camera = new T.PerspectiveCamera(50, 1.6, .1, 5000); camera.position.set(10, 1.5, 17); camera.updateMatrixWorld();
 Object.assign(v, {camera, flagsticks: [a], course: {hole: 0, toWorld: q => ({x: q.x, z: q.z})}, cssSize: () => ({w: 1600, h: 900}), windNow: () => ({wind, windDirection: 0}), distantFlags: false, stickShaking: null});
 return {v, a, pole, cloth};
}
const frame = (v, dt = 1 / 60) => { v.holdFlagsticks(); if (v.stickShaking) v.updateStickShake(dt); };
const topOf = pole => new T.Vector3(0, FLAGSTICK_HEIGHT / 2, 0).applyQuaternion(pole.quaternion).add(pole.position);

test('a ball striking the stick: it tips about its foot, first away from the ball, and ends exactly upright', () => {
 const {v, a, pole, cloth} = standIn();
 frame(v);
 const restPole = pole.position.clone(), restCloth = cloth.position.clone(), restClothQ = cloth.quaternion.clone(), clothVerts = [...cloth.geometry.attributes.position.array];
 // The ball on the stick's -z side, so it tips toward +z.
 const r = v.shakeStick({what: 'flagstick', speed: 4, x: 10, y: .5, z: 19.97}, {pinIn: true});
 assert.deepEqual(r, {kind: 'stick-shake', grains: 0, dust: 0, rings: 0, life: 2.5, pelt: false, surface: 'flagstick', shake: {amp: 4.4, hz: 3, life: 2.5}});
 frame(v, .02);
 const top = topOf(pole), foot = new T.Vector3(0, -FLAGSTICK_HEIGHT / 2, 0).applyQuaternion(pole.quaternion).add(pole.position);
 assert.ok(top.z > 20 + 1e-4, `the top tips toward +z (${top.z})`);
 assert.ok(Math.abs(top.x - 10) < 1e-9, 'and not sideways');
 assert.ok(foot.distanceTo(new T.Vector3(10, 0, 20)) < 1e-9, 'about its foot');
 assert.ok(cloth.position.z > restCloth.z, 'the cloth goes with it');
 let most = 0;
 for (let i = 0; i < 170 && v.stickShaking; i++) { frame(v); most = Math.max(most, Math.abs(topOf(pole).z - 20)); }
 assert.ok(most <= FLAGSTICK_HEIGHT * Math.sin(4.4 * Math.PI / 180) + 1e-9, `never past its amplitude (${most})`);
 assert.equal(v.stickShaking, null, 'over within its 2.5 s');
 frame(v);
 assert.ok(pole.position.distanceTo(restPole) < 1e-12 && pole.quaternion.angleTo(new T.Quaternion()) < 1e-12, 'the pole exactly upright');
 assert.ok(cloth.position.distanceTo(restCloth) < 1e-12 && cloth.quaternion.angleTo(restClothQ) < 1e-12, 'the cloth exactly as it hung');
 assert.deepEqual([...cloth.geometry.attributes.position.array], clothVerts, 'the cloth\'s vertices never touched');
 assert.equal(a.position.y, 0);
});

test('a lifted stick never shakes; a lift, a hidden stick or a new hole ends a shake', () => {
 const {v, a, pole} = standIn();
 a.userData.lift = true;
 assert.equal(v.shakeStick({what: 'flagstick', speed: 4, x: 10, z: 19.97}), null);
 assert.equal(v.shakeStick({what: 'cup', speed: 1, x: 10, z: 20}, {pinIn: true}), null);
 a.userData.lift = false;
 assert.ok(v.shakeStick({what: 'flagstick', speed: 4, x: 10, z: 19.97}));
 frame(v, .03); assert.ok(pole.quaternion.angleTo(new T.Quaternion()) > 1e-4);
 v.liftFlag();
 assert.equal(v.stickShaking, null); assert.ok(pole.quaternion.angleTo(new T.Quaternion()) < 1e-12);
 a.userData.lift = false;
 v.shakeStick({what: 'flagstick', speed: 4, x: 10, z: 19.97}); frame(v, .03);
 a.visible = false; frame(v);
 assert.equal(v.stickShaking, null, 'hidden'); assert.ok(pole.quaternion.angleTo(new T.Quaternion()) < 1e-12);
 a.visible = true;
 v.shakeStick({what: 'flagstick', speed: 4, x: 10, z: 19.97}); frame(v, .03);
 v.flagsticks = []; frame(v);
 assert.equal(v.stickShaking, null, 'no longer one of the drawn sticks (the range\'s greens)');
});

test('a cup contact shakes only with the stick in; the made-up drop never; far from every stick, nothing', () => {
 const {v} = standIn();
 assert.equal(v.shakeStick({what: 'cup', speed: 1, x: 10.03, z: 20}, {pinIn: false}), null);
 assert.equal(v.shakeStick({what: 'cup', speed: 1, x: 10, z: 20, made: true}, {pinIn: true}), null);
 assert.equal(v.shakeStick({what: 'flagstick', speed: 4, x: 30, z: 20}), null, 'another stick\'s contact, none standing there');
 assert.equal(v.shakeStick({what: 'green', speed: 4, x: 10, z: 20}), null);
 const r = v.shakeStick({what: 'cup', speed: 1.5, x: 10, z: 20}, {pinIn: true, from: {x: 0, z: 20}});
 assert.equal(r.surface, 'cup'); assert.deepEqual(r.shake, {amp: 3, hz: 3, life: 2.5});
 // From the -x side: tips toward +x.
 frame(v, .02); assert.ok(topOf(v.flagsticks[0].userData.pole).x > 10 + 1e-4);
});

test('a second contact while it shakes restarts it at the larger amplitude', () => {
 const {v} = standIn();
 v.shakeStick({what: 'flagstick', speed: 8, x: 10, z: 19.97}, {pinIn: true});
 for (let i = 0; i < 12; i++) frame(v);
 const r = v.shakeStick({what: 'cup', speed: 1, x: 10.02, z: 20}, {pinIn: true});
 assert.equal(r.shake.amp, 6.4);
 assert.equal(v.stickShaking.age, 0);
});

test('with no wind the cloth is left flat: the shake adds nothing to the no-wind skip', () => {
 // The frame loop's skip compares flagsFlat with the cloth list; the shake
 // keeps no cloth list of its own and never names it.
 const body = renderer.slice(renderer.indexOf(' updateStickShake(dt){'), renderer.indexOf(' endStickShake(){'));
 assert.ok(body.length > 0 && !/flagsFlat|geometry|this\.flags\b/.test(body));
});
