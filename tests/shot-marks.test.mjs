// THE MARKS THAT STAY FOR THE HOLE (piece 5, part 2b; src/shot-marks.js):
// the rules (which strike leaves a scar, which landing a pitch mark) and the
// ledger (one mark an id, the group's hole only, caps oldest first, the
// hole's marks cleared, a mulligan's taken back). Every number is PLACED
// (RESEARCH.md, *The shot's moments: the marks that stay*).
import test from 'node:test';
import assert from 'node:assert/strict';
import {MARKS, SCAR_COLOUR, createMarks, scarOf, pitchOf, pitchesOf, shotKey, markId, seededRandom} from '../src/shot-marks.js';
import {MOMENTS} from '../src/shot-moments.js';

const HOLE = 'g1:3', PIN = {x: 2, z: 300};
const shot = (o = {}) => shotKey({hole: HOLE, seat: 0, stroke: 2, who: 'Alex', ...o});
const pitch = (o = {}, c = {}) => pitchOf({what: 'green', speed: 15, x: 0, z: 290, ...c}, {hole: HOLE, shot: shot(), pin: PIN, ...o});
const scar = (o = {}) => scarOf({kind: 'divot'}, {hole: HOLE, shot: shot(), at: {x: 1, z: 150}, aim: 10, ...o});

test('the numbers: a scar 0.275 by 0.55 m of soil starting 0.04 m behind the ball, a pitch mark 0.175 by 0.2 m from 9 m/s, 24 of each, 4 mm up', () => {
 // Part 2c: two and a half times part 2b's 0.11 by 0.22 and 0.07 by 0.08.
 assert.deepEqual([MARKS.scar.w, MARKS.scar.len, MARKS.scar.ahead, MARKS.pitch.w, MARKS.pitch.len, MARKS.pitch.minSpeed, MARKS.cap, MARKS.lift], [.275, .55, .235, .175, .2, 9, 24, .004]);
 assert.ok(Math.abs(MARKS.scar.len / 2 - MARKS.scar.ahead - .04) < 1e-9, 'its back edge 0.04 m behind the ball');
 assert.equal(SCAR_COLOUR, MOMENTS.soil);
 // Never as high as the bottom of a ball lying on it would reach through it.
 assert.ok(MARKS.lift < .02135 / 4);
 assert.ok(MARKS.pitchDark > 0 && MARKS.pitchDark < 1);
});

test('scars only from the strike\'s divot: torn turf, loose ground, sand and no strike leave none', () => {
 const s = scar();
 assert.equal(s.kind, 'scar');
 assert.equal(s.hole, HOLE);
 assert.equal(s.id, markId(shot(), 'scar', 0));
 for (const kind of ['torn-turf', 'loose-strike', 'sand-blast', undefined]) assert.equal(scarOf(kind ? {kind} : null, {hole: HOLE, shot: shot(), at: {x: 0, z: 0}}), null, String(kind));
 assert.equal(scarOf({kind: 'divot'}, {hole: HOLE, shot: shot()}), null, 'no place, no scar');
 // Its centre a little past the ball along the aim, its long axis near the aim.
 const a = 10 * Math.PI / 180;
 assert.ok(Math.abs(s.x - (1 + Math.sin(a) * MARKS.scar.ahead)) < 1e-9 && Math.abs(s.z - (150 + Math.cos(a) * MARKS.scar.ahead)) < 1e-9);
 assert.ok(Math.abs(s.rot - a) <= MARKS.scar.turn * Math.PI / 180 + 1e-9);
 assert.ok(s.len > s.w);
 const k = s.w / MARKS.scar.w;
 assert.ok(k >= 1 - MARKS.scar.jitter && k <= 1 + MARKS.scar.jitter);
 assert.ok(Math.abs(s.len / MARKS.scar.len - k) < 1e-9, 'the same size factor both ways');
});

test('pitch marks only on greens, only at speed, never the cup\'s contacts, the made-up cup or a putt', () => {
 assert.equal(pitch().kind, 'pitch');
 assert.equal(pitch({}, {speed: MARKS.pitch.minSpeed}).kind, 'pitch');
 assert.equal(pitch({}, {speed: MARKS.pitch.minSpeed - .01}), null, 'a chip\'s soft bounce');
 for (const what of ['fringe', 'fairway', 'semi', 'rough', 'sand', 'water', 'cup', 'flagstick']) assert.equal(pitch({}, {what}), null, what);
 // Within MOMENTS.cupNear of the pin: the cup's own contact, read as 'green'.
 assert.equal(pitch({}, {x: PIN.x + MOMENTS.cupNear * .9, z: PIN.z}), null);
 assert.equal(pitch({}, {x: PIN.x + MOMENTS.cupNear * 1.1, z: PIN.z}).kind, 'pitch');
 // The 'cup' contact soundsOf makes up for a ball that slid in.
 assert.equal(pitch({}, {what: 'cup', made: true, speed: 20, x: PIN.x, z: PIN.z}), null);
 assert.equal(pitch({}, {made: true}), null);
 assert.equal(pitch({pin: null}), null, 'no pin, no pitch mark (cannot tell the cup)');
 assert.equal(pitch({putt: true}), null);
 assert.equal(pitch({}, {speed: NaN}), null);
});

test('the seeded turn and size are the same on every run and every machine, and differ by id', () => {
 assert.deepEqual(pitch(), pitch());
 assert.deepEqual(scar(), scar());
 const a = seededRandom('x|1'), b = seededRandom('x|1');
 for (let i = 0; i < 5; i++) assert.equal(a(), b());
 const p0 = pitch({n: 0}), p1 = pitch({n: 1});
 assert.notEqual(p0.id, p1.id);
 assert.notEqual(p0.rot, p1.rot);
 for (const p of [p0, p1]) { const k = p.w / MARKS.pitch.w; assert.ok(k >= 1 - MARKS.pitch.jitter && k <= 1 + MARKS.pitch.jitter); assert.ok(p.rot >= 0 && p.rot < Math.PI * 2); }
 // Nothing from Math.random: swapping it out changes nothing.
 const was = Math.random; Math.random = () => 0;
 try { assert.deepEqual(pitch({n: 0}), p0); } finally { Math.random = was; }
});

test('a whole shot\'s pitch marks by the contact\'s index, the same ids the walk gives', () => {
 const contacts = [{what: 'fairway', speed: 30, x: 0, z: 250}, {what: 'green', speed: 18, x: 0, z: 292}, {what: 'green', speed: 6, x: 0, z: 295}, {what: 'cup', speed: 2, x: PIN.x, z: PIN.z}];
 const all = pitchesOf(contacts, {hole: HOLE, shot: shot(), pin: PIN});
 assert.equal(all.length, 1);
 assert.deepEqual(all[0], pitch({n: 1}, contacts[1]));
});

test('the ledger: an id once, a replay or a second machine adds the same mark, a different hole refused', () => {
 const L = createMarks();
 assert.equal(L.add(pitch()), false, 'no hole yet: nothing');
 L.at(HOLE);
 assert.equal(L.add(pitch()), true);
 assert.equal(L.add(pitch()), false, 'the same shot again (a finish after the walk, a replay)');
 assert.equal(L.add({...pitch()}), false, 'the same shot flown on a second machine: the same id');
 assert.equal(L.add(pitch({hole: 'g1:2'})), false, 'an earlier hole\'s shot lays nothing');
 assert.deepEqual(L.counts(), {scars: 0, pitch: 1});
 assert.equal(L.add(scar()), true);
 assert.deepEqual(L.counts(), {scars: 1, pitch: 1});
 assert.equal(L.list().length, 2);
});

test('scramble teammates on one {hole, seat, stroke} leave two marks', () => {
 const L = createMarks(); L.at(HOLE);
 assert.equal(L.add(scar({shot: shot({who: 'Alex'})})), true);
 assert.equal(L.add(scar({shot: shot({who: 'Sam'})})), true);
 assert.deepEqual(L.counts(), {scars: 2, pitch: 0});
});

test('caps: 24 of each kind, the oldest going first', () => {
 const L = createMarks(); L.at(HOLE);
 for (let i = 0; i < 30; i++) { L.add(pitch({shot: shot({stroke: i})})); L.add(scar({shot: shot({stroke: i})})); }
 assert.deepEqual(L.counts(), {scars: 24, pitch: 24});
 const strokes = L.list().filter(m => m.kind === 'pitch').map(m => Number(m.shot.split('|')[2]));
 assert.deepEqual(strokes, Array.from({length: 24}, (_, i) => i + 6));
 // A small cap, mixed kinds: one kind's cap never takes the other's.
 const S = createMarks({cap: 2}); S.at(HOLE);
 S.add(scar()); for (let i = 0; i < 3; i++) S.add(pitch({n: i}));
 assert.deepEqual(S.counts(), {scars: 1, pitch: 2});
 assert.deepEqual(S.list().filter(m => m.kind === 'pitch').map(m => m.id), [markId(shot(), 'pitch', 1), markId(shot(), 'pitch', 2)]);
});

test('the group moving on clears the hole; the same hole again keeps it; clearHole and removeShot', () => {
 const L = createMarks(); L.at(HOLE); L.add(pitch()); L.add(scar());
 assert.equal(L.at(HOLE), false, 'the same hole (a mulligan\'s reload): kept');
 assert.equal(L.list().length, 2);
 assert.equal(L.at('g1:4'), true, 'the next tee: gone');
 assert.equal(L.list().length, 0);
 assert.equal(L.list(HOLE).length, 0);
 L.at(HOLE); L.add(pitch()); L.add(scar()); L.add(scar({shot: shot({stroke: 3})}));
 // A MULLIGAN takes back that shot's marks only; the re-hit's are the same ids.
 assert.equal(L.removeShot(shot()), true);
 assert.deepEqual(L.counts(), {scars: 1, pitch: 0});
 assert.equal(L.add(scar()), true, 'the re-hit lays again');
 assert.equal(L.clearHole(), true);
 assert.deepEqual(L.counts(), {scars: 0, pitch: 0});
 // A new round on the same hole number is another hole.
 L.add(pitch());
 assert.equal(L.at('g2:3'), true);
 assert.equal(L.add(pitch()), false);
 // The range: no hole, nothing laid.
 L.at(null);
 assert.equal(L.add(pitch({hole: null})), false);
});
