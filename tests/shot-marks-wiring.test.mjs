// THE MARKS AS THE GAME WIRES THEM (piece 5, part 2b). The rules and the
// ledger are tests/shot-marks.test.mjs; this holds the wiring:
// - main.js (its text: it cannot run in Node): a scar laid at the strike, a
//   pitch mark in the flight's walk and again from the result at the finish,
//   the marks cleared when the group's round or hole changes in loadCourse
//   (never in the view's setHole), a mulligan's taken back, a replay laying
//   none, and the lab's `pitch-mark`, `layMarks` and `marks`;
// - renderer.js (GolfView's own methods on a stand-in view): two instanced
//   meshes and a stand-in, one program (the same material options, no
//   instance colour), hidden while empty, matrices written only by setMarks,
//   tilted to the slope and lifted MARKS.lift; nothing in the frame loop.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GolfView} from '../src/renderer.js';
import {MARKS, SCAR_COLOUR} from '../src/shot-marks.js';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const renderer = readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');
const strip = s => s.split('\n').filter(line => !/^\s*\/\//.test(line)).join('\n');
const code = strip(main), rcode = strip(renderer);
const fnText = name => {
 const at = code.indexOf(`\nfunction ${name}(`);
 assert.ok(at >= 0, `${name} is in main.js`);
 const next = code.slice(at + 1).search(/\n(?:async )?function [A-Za-z0-9_$]+\(/);
 return code.slice(at, next < 0 ? code.length : at + 1 + next);
};
const method = name => {
 const at = rcode.indexOf(`\n ${name}(`);
 assert.ok(at >= 0, `${name} is in renderer.js`);
 const next = rcode.slice(at + 1).search(/\n [A-Za-z_$][A-Za-z0-9_$]*\([^)]*\)\{/);
 return rcode.slice(at, next < 0 ? rcode.length : at + 1 + next);
};

test('main.js: a scar at the strike, pitch marks in the walk and from the result at the finish', () => {
 assert.ok(/const struckWhat=view\.hitEffects\(shot\.origin,[^;]*;addMark\(scarOf\(struckWhat,\{hole:marksHole\(\),shot:marksShot\(lastShot\),at:shot\.origin,aim\}\)\)/.test(fnText('takeShot')));
 const walk = fnText('showFlightMoments');
 assert.ok(/if\(!f\.replay&&f\.record\?\.key\)addMark\(pitchOf\(c,\{hole:`\$\{round\.uid\}:\$\{f\.record\.hole\}`,shot:marksShot\(f\.record\),n,pin:course\.pin,putt:!!f\.record\.putting\}\)\)/.test(walk), 'the walk lays, a replay none');
 const finish = fnText('finishShot');
 const replayEnd = finish.indexOf('return;}'), lay = finish.indexOf('layShotMarks(flight);'), gone = finish.indexOf('const result=flight.result;flight=null;');
 assert.ok(replayEnd > 0 && lay > replayEnd && gone > lay, 'laid after the replay\'s early return, before the flight is put away and before the online guest\'s early return');
 const layer = fnText('layShotMarks');
 assert.ok(/if\(!f\|\|f\.replay\|\|rangeMode\|\|!f\.record\?\.key\)return;/.test(layer));
 assert.ok(/pitchesOf\(soundsOf\(f\.result,view\.course\),/.test(layer), 'the walk\'s own list and indexes');
 // None on the range, none in a challenge, none with no hole.
 assert.ok(/function addMark\(m\)\{if\(m&&!rangeMode&&!challenge&&shotMarks\.add\(m\)\)drawMarks\(\);\}/.test(code));
});

test('main.js: cleared when the group leaves the hole (loadCourse), never in the view\'s setHole; a mulligan\'s taken back', () => {
 const load = fnText('loadCourse');
 assert.ok(/view\.build\(world,settings\.style,worldHole\(round\.hole\)\);\}else view\.setHole\(worldHole\(round\.hole\)\);\n shotMarks\.at\(rangeMode\?null:marksHole\(\)\);drawMarks\(\);/.test(load));
 assert.ok(/const marksHole=\(\)=>`\$\{round\.uid\}:\$\{round\.hole\}`;/.test(code), 'a new round or a new hole');
 assert.ok(!/[Mm]ark/.test(method('setHole')), 'the view\'s setHole knows nothing of marks');
 const mull = code.slice(code.indexOf("$('mulligan').onclick"), code.indexOf("$('replayShot').onclick"));
 const back = mull.indexOf('if(!round.mulligan())return;'), rm = mull.indexOf('shotMarks.removeShot(marksShot({hole:round.hole,key:strokeKey(round),player:round.player.name}));'), reload = mull.indexOf('loadCourse();');
 assert.ok(back > 0 && rm > back && reload > rm, 'taken back from the round put back, before it is drawn again');
 // A graphics rebuild draws them again (a build drops the meshes).
 assert.ok(/view\.build\(world,'cartoon',round\.hole\);drawMarks\(\);/.test(code));
 // Never saved and never sent: the ledger is named nowhere near save() or the relay.
 assert.equal((code.match(/shotMarks\./g) || []).length, (code.match(/shotMarks\.(at|add|list|current|removeShot)\(/g) || []).length);
 assert.ok(!/shotMarks/.test(fnText('save')));
});

test('main.js: the lab\'s pitch-mark, layMarks and marks', () => {
 const at = code.indexOf('moment:(kind,o={})=>{');
 const body = code.slice(at, code.indexOf('\n  },', at));
 assert.ok(/if\(kind==='pitch-mark'\)\{const c=\{t:0,what:course\.surface\(x,z\),speed:o\.speed\?\?20,[^}]*\},got=view\.contactMoment\(c\);addMark\(pitchOf\(c,\{hole:marksHole\(\),shot:`lab\|\$\{\+\+labMarkN\}`,pin:course\.pin\}\)\);return got;\}/.test(body));
 assert.ok(/\n  layMarks:\(n=12\)=>\{/.test(code));
 const lay = code.slice(code.indexOf('layMarks:(n=12)=>{'), code.indexOf('\n  marks:()=>'));
 assert.ok(/seededRandom\(/.test(lay) && /shotMarks\.add\(m\)/.test(lay) && /drawMarks\(\);return laid;/.test(lay));
 assert.ok(/\n  marks:\(\)=>\(\{\.\.\.\(view\.marksDrawn\?\.\(\)\?\?\{scars:0,pitch:0\}\),hole:round\.hole\}\),/.test(code));
});

test('renderer.js: built at every course, never touched by the frame loop', () => {
 assert.ok(/this\.addWear\(this\.world\);this\.addMarks\(palette\);/.test(rcode));
 // Only addMarks, setMarks and marksDrawn know the meshes.
 const users = rcode.split('\n').filter(l => l.includes('markMeshes')).length;
 const inMethods = ['addMarks', 'setMarks', 'marksDrawn'].reduce((n, m) => n + method(m).split('\n').filter(l => l.includes('markMeshes')).length, 0);
 assert.equal(users, inMethods);
 assert.ok(!/setMarks\(/.test(rcode.replace(/\n setMarks\(/, '')), 'the renderer never calls setMarks itself');
});

// A stand-in view: GolfView's own addMarks and setMarks on a sloping world.
const slope = (x, z) => .05 * x + .1 * z;
const fakeView = () => {
 const v = Object.create(GolfView.prototype);
 v.style = 'cartoon'; v.group = new T.Group(); v.standIns = []; v.resources = [];
 const hole = {toWorld: q => ({x: q.x + 100, z: q.z - 50}), height: (x, z) => slope(x + 100, z - 50)};
 v.world = {holes: [hole], height: slope};
 v.addMarks({green: '#80b060'});
 return v;
};

test('renderer: two meshes and a stand-in, one program, hidden while empty', () => {
 const v = fakeView(), M = v.markMeshes;
 const meshes = v.group.children.filter(o => o.isInstancedMesh);
 assert.equal(meshes.length, 3);
 assert.ok(M.scar.isInstancedMesh && M.pitch.isInstancedMesh);
 assert.equal(M.scar.instanceMatrix.count, MARKS.cap);
 assert.equal(M.pitch.instanceMatrix.count, MARKS.cap);
 const stand = meshes.find(m => m.name === 'marks stand-in');
 assert.ok(v.standIns.includes(stand) && !stand.visible && stand.count === 1 && !stand.frustumCulled);
 assert.ok(new T.Matrix4().fromArray(stand.instanceMatrix.array).elements[13] < -1000, 'far below the ground');
 // One program: the same geometry, the same kind of material and options;
 // the stand-in on the scar's own material.
 assert.equal(stand.material, M.scar.material);
 assert.equal(M.scar.geometry, M.pitch.geometry);
 for (const m of [M.scar, M.pitch, stand]) {
  assert.ok(m.material.isMeshToonMaterial);
  assert.equal(m.instanceColor, null);
  assert.ok(!m.material.vertexColors && !m.material.map && m.material.polygonOffset);
  assert.deepEqual([m.material.polygonOffsetFactor, m.material.polygonOffsetUnits], [-3, -3]);
  assert.ok(m.receiveShadow && !m.castShadow && m.userData.noCull);
 }
 assert.equal('#' + M.scar.material.color.getHexString(), SCAR_COLOUR);
 // Empty: count 0 AND hidden, so nothing is drawn or culled.
 for (const m of [M.scar, M.pitch]) assert.ok(m.count === 0 && m.visible === false);
 assert.deepEqual(v.marksDrawn(), {scars: 0, pitch: 0});
});

test('renderer: setMarks writes, tilts to the slope, lifts, shows; an empty list hides again', () => {
 const v = fakeView(), M = v.markMeshes;
 const marks = [{kind: 'scar', x: 0, z: 0, rot: 0, w: .11, len: .22}, {kind: 'pitch', x: 3, z: 4, rot: 1, w: .06, len: .075}, {kind: 'pitch', x: -3, z: 4, rot: 2, w: .06, len: .075}];
 assert.deepEqual(v.setMarks(marks, 0), {scars: 1, pitch: 2});
 assert.ok(M.scar.visible && M.pitch.visible);
 assert.deepEqual(v.marksDrawn(), {scars: 1, pitch: 2});
 const m4 = new T.Matrix4(), pos = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3();
 M.scar.getMatrixAt(0, m4); m4.decompose(pos, q, sc);
 assert.ok(Math.abs(pos.x - 100) < 1e-6 && Math.abs(pos.z + 50) < 1e-6);
 assert.ok(Math.abs(pos.y - (slope(100, -50) + MARKS.lift)) < 1e-6);
 // The disc's up is the ground's normal.
 const up = new T.Vector3(0, 1, 0).applyQuaternion(q), n = new T.Vector3(-.05, 1, -.1).normalize();
 assert.ok(up.distanceTo(n) < 1e-6);
 // The long axis (local x, half the length) along rot 0: the hole's +z, the world's +z here.
 assert.ok(Math.abs(sc.x - .11) < 1e-6 && Math.abs(sc.z - .055) < 1e-6);
 const along = new T.Vector3(1, 0, 0).applyQuaternion(q);
 // (Tilting to the slope turns it a hair: well under a degree here.)
 assert.ok(along.z > .99 * Math.hypot(along.x, along.z) && Math.abs(along.x) < .01);
 v.setMarks([], 0);
 for (const m of [M.scar, M.pitch]) assert.ok(m.count === 0 && !m.visible);
 // Past the room: the rest wait.
 assert.equal(v.setMarks(Array.from({length: MARKS.cap + 5}, (_, i) => ({kind: 'pitch', x: i, z: 0, rot: 0, w: .06, len: .075})), 0).pitch, MARKS.cap);
});
