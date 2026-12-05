// CHALLENGE A FRIEND (rival.js, 20 October 2026): a finished card, its course
// and its shots packed into a code, read back on another copy of the same
// version, the shots flown again exactly, and a friend's card measured
// against the card.
import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_COURSE, GENERATOR_VERSION, SCHEMA_VERSION} from '../src/settings-schema.js';
import {simulateShot, MPH} from '../src/physics.js';
import {Round} from '../src/game.js';

const map = new Map();
globalThis.localStorage = {getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k), clear: () => map.clear()};
const R = await import('../src/rival.js');
const {checksum} = await import('../src/course-library.js');

const VERSION = '0.9.0';
const flat = {height: () => 0, surface: () => 'fairway', bounds: {x: 2000, minZ: -2000, maxZ: 2000}, trees: []};
// Numbers as a monitor or the meter hands them over: nowhere near the grid.
const rawDrive = {origin: {x: 3.0004917, z: -1.2345678}, aim: 1.23456789, speed: 150 * MPH, vla: 12.3456, hla: 1.0987, spin: 2600.4, spinAxis: 6.789};
const rawPitch = {origin: {x: 0.5, z: 230.25}, aim: -3.3333333, speed: 60 * MPH, vla: 30.123, hla: -0.555, spin: 7000.7, spinAxis: 0, roll: 2.345};
const settings = {...DEFAULT_COURSE, seed: 'RIVAL-1', holes: 9};
const rules = {tee: 'white', putting: {mode: 'holeout', one: 3, two: 10, three: 20, gimme: 3}, ob: 'stroke', lie: true, input: 'meter', turf: {stimp: 11, greenFirmness: 'medium', courseFirmness: 'medium'}};
const card = [4, 5, 3, 4, 4, 6, 3, 5, 4];
// Seat 0 drives, then pitches from where the drive stopped; seat 1 hits one
// pitch a hole. As main.js does: grid the shot, fly it, log it.
function play(log, hole, seat, raw, from) {
 const shot = R.gridShot(from ? {...raw, origin: from} : raw), r = simulateShot(shot, flat);
 R.recordShot(log, {hole, seat, shot, end: r.end, flagstick: hole % 2 === 0, poles: hole === 3});
 return r;
}
function log() {
 const l = [];
 for (let h = 0; h < 9; h++) { const d = play(l, h, 0, rawDrive); play(l, h, 1, rawPitch); play(l, h, 0, rawPitch, {x: d.end.x, z: d.end.z}); }
 return l;
}
const make = (over = {}) => R.makeRivalCode({name: 'Sam', course: 'Dune Run', version: VERSION, settings, holes: 9, pars: [4, 5, 3, 4, 4, 5, 3, 4, 4], card, putts: [2, 2, 1, 2, 2, 3, 1, 2, 2], rules, log: log(), seat: 0, day: '2026-10-20', ...over});

test('a shot is flown on the grid, and comes back from its numbers exactly', () => {
 for (const raw of [rawDrive, rawPitch]) {
  const shot = R.gridShot(raw);
  assert.deepEqual(R.gridShot(shot), shot, 'the grid is where it stays');
  assert.ok(Math.abs(shot.speed - raw.speed) <= 0.005 && Math.abs(shot.aim - raw.aim) <= 0.0005 && Math.abs(shot.origin.x - raw.origin.x) <= 0.0005);
  const flown = simulateShot(shot, flat);
  const back = R.shotFrom(R.shotNumbers(shot, flown.end, {flagstick: true}));
  for (const k of ['aim', 'speed', 'vla', 'hla', 'spin', 'spinAxis', 'roll']) assert.equal(back.shot[k], shot[k], k);
  assert.deepEqual(back.shot.origin, {x: shot.origin.x, z: shot.origin.z});
  assert.equal(back.flagstick, true);
  // The point of all of it: flown again, it is the same flight to the bit.
  const again = simulateShot(back.shot, flat);
  assert.equal(again.end.x, flown.end.x);
  assert.equal(again.end.z, flown.end.z);
  assert.equal(again.points.length, flown.points.length);
 }
});

test('a code carries the card, the course, the rules and only that golfer’s shots', () => {
 const back = R.readRivalCode(make());
 assert.equal(back.name, 'Sam');
 assert.equal(back.course, 'Dune Run');
 assert.equal(back.version, VERSION);
 assert.equal(back.generator, GENERATOR_VERSION);
 assert.equal(back.settings.seed, 'RIVAL-1');
 assert.equal(back.settings.holes, 9);
 assert.deepEqual(back.card, card);
 assert.deepEqual(back.putts, [2, 2, 1, 2, 2, 3, 1, 2, 2]);
 assert.deepEqual(back.rules, rules);
 assert.equal(back.day, '2026-10-20');
 const mine = log().filter(f => f.seat === 0);
 assert.equal(back.shots.length, 9);
 back.shots.forEach((hole, h) => assert.deepEqual(hole, mine.filter(f => f.hole === h).map(f => f.s), `hole ${h + 1}: seat 0's two shots, numbers intact`));
 const f = R.shotFrom(back.shots[3][0]);
 assert.deepEqual([f.flagstick, f.poles], [false, true]);
 assert.ok(R.isRivalCode(make()) && !R.isRivalCode('FW1.abc.def'));
});

test('a round’s code is a few thousand characters, and whitespace from a message is ignored', () => {
 const code = make();
 // Eighteen shots here; a typical round of about 85 measures in RESEARCH.
 assert.ok(code.length < 1200, `${code.length} characters`);
 const back = R.readRivalCode(`  ${code.slice(0, 40)}\n${code.slice(40)}  `);
 assert.equal(back.shots.flat().length, 18);
 assert.deepEqual(R.readRivalCode(make({log: []})).shots, Array(9).fill([]));
});

test('only a finished card of 9 or 18 holes, on a build with a version, can be sent', () => {
 assert.throws(() => make({card: [4, 5, 3]}), /finished card/);
 assert.throws(() => make({card: [4, 5, 3, 4, 4, undefined, 3, 5, 4]}), /finished card/);
 assert.throws(() => make({holes: 3, card: [4, 5, 3]}), /9 or 18/);
 assert.throws(() => make({version: ''}), /no version/);
});

test('a code cut short, altered, from a newer Fairway or not a challenge is refused in words', () => {
 const code = make();
 assert.throws(() => R.readRivalCode(code.slice(0, -40)), /incomplete or altered/);
 assert.throws(() => R.readRivalCode(code.replace('.', '.A')), /incomplete or altered/);
 assert.throws(() => R.readRivalCode('FW1.abc.def'), /does not look like a Fairway challenge/);
 assert.throws(() => R.readRivalCode(''), /does not look/);
 const parts = code.split('.');
 const wrap = (head, shots = parts[2]) => { const body = `${Buffer.from(JSON.stringify(head)).toString('base64url')}.${shots}`; return `FWC1.${body}.${checksum(body)}`; };
 const head = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
 assert.equal(R.readRivalCode(wrap(head)).name, 'Sam', 'the wrapper itself makes a good code');
 assert.throws(() => R.readRivalCode(wrap({...head, s: SCHEMA_VERSION + 1})), /newer version/);
 assert.throws(() => R.readRivalCode(wrap({...head, k: [4, 5]})), /no complete card/);
 // A correct checksum over shots that do not parse, or that run on: refused.
 assert.throws(() => R.readRivalCode(wrap(head, 'gICAgICA')), /shots could not be read/);
 assert.throws(() => R.readRivalCode(wrap(head, parts[2] + 'AA')), /shots could not be read/);
});

test('another version of Fairway, or another course generator, is refused', () => {
 const rival = R.readRivalCode(make());
 assert.equal(R.rivalProblem(rival, {version: VERSION}), '');
 assert.match(R.rivalProblem(rival, {version: '0.9.1'}), /Fairway 0\.9\.0, and this is Fairway 0\.9\.1/);
 assert.match(R.rivalProblem(R.readRivalCode(make({generator: GENERATOR_VERSION - 1})), {version: VERSION}), /same version/);
});

test('total strokes decide it, part of the way round and at the end', () => {
 const theirs = [4, 5, 3, 4];
 let c = R.compareCards(theirs, [3, 6]);
 assert.deepEqual([c.played, c.finished, c.theirTotal, c.myTotal, c.lead, c.won, c.lost, c.halved], [2, false, 9, 9, 0, 1, 1, 0]);
 assert.equal(R.compareText(c, 'Sam'), 'Level with Sam after 2');
 c = R.compareCards(theirs, [3, 5, 3]);
 assert.equal(R.compareText(c, 'Sam'), '1 ahead of Sam after 3');
 c = R.compareCards(theirs, [5, 5, 4, 4]);
 assert.equal(R.compareText(c, 'Sam'), 'Sam wins by 2');
 assert.equal(R.holesText(c), 'Holes won 0, lost 2, halved 2');
 c = R.compareCards(theirs, [3, 5, 3, 4]);
 assert.equal(R.compareText(c, 'Sam', 'Alex'), 'Alex beat Sam by 1');
 assert.equal(R.compareText(R.compareCards(theirs, []), 'Sam'), 'Sam’s card is waiting on the first hole.');
});

test('the rules are shown, and only the ones that differed are named', () => {
 assert.deepEqual(R.rulesDiff(rules, rules, 'Sam'), []);
 const mine = {...rules, tee: 'blue', input: 'monitor', putting: {mode: 'dartboard', one: 3, two: 10, three: 20}, turf: {...rules.turf, stimp: 12}};
 assert.deepEqual(R.rulesDiff(rules, mine, 'Sam'), ['Tees: Sam White, you Blue.', 'Putting: Sam hole out, you dartboard putting (3/10/20 yd).', 'Played on: Sam the swing pad, you a launch monitor.', 'Green speed: Sam Stimp 11, you Stimp 12.']);
 const round = new Round({players: [{name: 'Alex', team: 'A', hand: 'RH', tee: 'red'}], putting: {mode: 'decimal'}, outOfBounds: 'e5', monitorLie: false});
 const r = R.rulesOf(round, 0, {turf: {stimp: 12, greenFirmness: 'firm', courseFirmness: 'soft'}}, 'monitor');
 assert.deepEqual([r.tee, r.putting.mode, r.ob, r.lie, r.input, r.turf.stimp, r.turf.greenFirmness, r.turf.courseFirmness], ['red', 'decimal', 'e5', false, 'monitor', 12, 'firm', 'soft']);
 // A golfer's conditions from before the three still read (turf.js).
 assert.deepEqual(R.rulesOf(round, 0, {turf: {stimp: 9, firmness: 0.6, fairway: 100, semi: 90, rough: 80}}, 'monitor').turf, {stimp: 9, greenFirmness: 'soft', courseFirmness: 'medium'});
 assert.deepEqual(R.describeRules(r).slice(-3), [['Green speed', 'Stimp 12'], ['Greens', 'firm'], ['Fairways', 'soft']]);
});

test('the shot log takes back a mulligan and drops what a damaged save carries', () => {
 const l = log();
 assert.equal(l.length, 27);
 R.takeBackShot(l);
 assert.equal(l.length, 26);
 const bad = [null, {hole: 99, seat: 0, s: l[0].s}, {hole: 0, seat: 7, s: l[0].s}, {hole: 0, seat: 0, s: [1, 2, 3]}, {hole: 0, seat: 0, s: [...l[0].s, 5]}, {hole: 0, seat: 0, s: l[0].s.map(v => v + 0.5)}];
 assert.deepEqual(R.normaliseShots([...l, ...bad]), l);
 assert.deepEqual(R.normaliseShots('junk'), []);
});

test('pasted challenges are kept, the same code once, newest first', () => {
 map.clear();
 const a = R.saveRival(make());
 const b = R.saveRival(make({name: 'Bo'}));
 assert.equal(R.saveRival(make()).id, a.id, 'the same code pasted again is the same challenge');
 assert.deepEqual(R.listRivals().map(r => r.name), ['Sam', 'Bo']);
 assert.equal(R.findRival(b.id).name, 'Bo');
 assert.equal(R.findRival('nothing'), null);
 assert.throws(() => R.saveRival('FW1.abc.def'), /does not look/);
 for (let i = 0; i < R.MAX_RIVALS + 3; i++) R.saveRival(make({name: `G${i}`}));
 assert.equal(R.listRivals().length, R.MAX_RIVALS);
});

test('a round played against a challenge remembers it through a save', () => {
 const round = new Round({players: [{name: 'Alex', team: 'A', hand: 'RH'}], holes: 9, rival: 'fabc12345'});
 assert.equal(round.rival, 'fabc12345');
 assert.equal(Round.restore(JSON.parse(JSON.stringify(round))).rival, 'fabc12345');
 assert.throws(() => new Round({rival: 'BAD ID'}), /challenge/);
 assert.equal(new Round({}).rival, '');
});

// THE WHOLE CHAIN ON A REAL COURSE: one machine plays two holes through trees
// and wind, logging each shot as main.js does; a second world grown from the
// code's settings flies them again. Every ball must stop on the same
// millimetre, or the drawn shots would not be the shots that were played.
test('shots from a code fly again to the same millimetre on a freshly grown course', async () => {
 const {generateWorld} = await import('../src/course.js');
 const {localWind} = await import('../src/shot-visuals.js');
 const turf = {stimp: 11, greenFirmness: 'medium', courseFirmness: 'medium'};
 const fly = (shot, hole, s, f) => simulateShot(shot, hole, {wind: localWind(s, hole.rotation), altitude: hole.bio.altitude, temperature: hole.bio.temperature, turf, flagsticks: {current: f}});
 // The wind is the round's (step C6): it travels in the rules, not the course.
 const mine = {...DEFAULT_COURSE, seed: 'RIVAL-WORLD', holes: 9, trees: 70, wind: 12, windDirection: 65};
 const here = generateWorld(mine), l = [];
 for (let h = 0; h < 2; h++) {
  const hole = here.holes[h];
  let pos = {...hole.tees.blue};
  for (let k = 0; k < 4; k++) {
   const dx = hole.pin.x - pos.x, dz = hole.pin.z - pos.z, d = Math.hypot(dx, dz), green = hole.surface(pos.x, pos.z) === 'green';
   const shot = R.gridShot(green ? {origin: pos, aim: Math.atan2(-dx, dz) * 180 / Math.PI, speed: 1 + d * 0.3, vla: 0, hla: 0.3, spin: 0, spinAxis: 0}
    : {origin: pos, aim: Math.atan2(-dx, dz) * 180 / Math.PI + 2.5, speed: Math.min(70, 18 + d * 0.22), vla: 14, hla: -1.2, spin: 3200, spinAxis: -4});
   const r = fly(shot, hole, mine, !green);
   R.recordShot(l, {hole: h, seat: 0, shot, end: r.end, flagstick: !green});
   pos = {x: r.end.x, z: r.end.z};
  }
 }
 const back = R.readRivalCode(R.makeRivalCode({name: 'Sam', course: 'Wooded', version: VERSION, settings: mine, holes: 9, pars: here.holes.map(h => h.par), card: Array(9).fill(4), rules: R.rulesOf({players: [{tee: 'white'}], tee: 'white', putting: {mode: 'holeout'}, outOfBounds: 'stroke', monitorLie: true, uid: 'gwind12'}, 0, {...mine, turf}, 'meter'), log: l}));
 assert.ok(!('wind' in back.settings), 'the course carries no wind');
 assert.deepEqual([back.rules.wind, back.rules.windDirection], [12, 65], 'the rules carry the challenger\'s');
 const there = generateWorld({...DEFAULT_COURSE, ...back.settings});
 // The friend's round is started in the challenger's wind (main.js startRivalRound, keptWind(rules)).
 const friend = {...back.settings, wind: back.rules.wind, windDirection: back.rules.windDirection};
 let n = 0;
 back.shots.forEach((hole, h) => hole.forEach(s => {
  const f = R.shotFrom(s), r = fly(f.shot, there.holes[h], friend, f.flagstick);
  assert.deepEqual([Math.round(r.end.x * 1000), Math.round(r.end.z * 1000)], [s[9], s[10]], `hole ${h + 1}, shot ${++n}`);
 }));
 assert.equal(n, 8);
});

test('a challenge carries the gimme circle and its size, and an older code without one still reads', () => {
 const round = new Round({players: [{name: 'Alex', team: 'A', hand: 'RH'}], putting: {mode: 'gimme', gimme: 4}});
 const r = R.rulesOf(round, 0, {}, 'meter');
 assert.deepEqual([r.putting.mode, r.putting.gimme], ['gimme', 4]);
 assert.deepEqual(R.rulesDiff(rules, r, 'Sam').filter(l => l.startsWith('Putting')), ['Putting: Sam hole out, you gimme circle (4 ft).']);
 assert.deepEqual(R.readRivalCode(make({rules: {...rules, putting: {mode: 'gimme', gimme: 4}}})).rules.putting, {mode: 'gimme', one: 3, two: 10, three: 20, gimme: 4});
 // A code made by 0.9.12 carries no gimme: it reads with the default circle.
 assert.equal(R.readRivalCode(make({rules: {...rules, putting: {mode: 'dartboard', one: 3, two: 10, three: 20}}})).rules.putting.gimme, 3);
});

// THE STROKE AND THE WEATHER'S ROUND (piece 2, step C5d).
// Each shot logged with its stroke, as main.js does since C5d (`round.stroke`).
function strokedLog() {
 const l = [];
 const hit = (hole, seat, raw, from, stroke) => {
  const shot = R.gridShot(from ? {...raw, origin: from} : raw), r = simulateShot(shot, flat);
  R.recordShot(l, {hole, seat, shot, end: r.end, flagstick: hole % 2 === 0, poles: hole === 3, stroke});
  return r;
 };
 // Hole 4: the drive found water, the penalty drop skipped stroke 2, so the
 // pitch is stroke 3 (game.js); the log's place would say 2.
 for (let h = 0; h < 9; h++) { const d = hit(h, 0, rawDrive, null, 1); hit(h, 1, rawPitch, null, 1); hit(h, 0, rawPitch, {x: d.end.x, z: d.end.z}, h === 4 ? 3 : 2); }
 return l;
}
const round1 = {players: [{tee: 'white'}], tee: 'white', putting: {mode: 'holeout'}, outOfBounds: 'stroke', monitorLie: true, uid: 'gabcdef'};

test('a steady code is byte for byte what it was before strokes were logged (pinned from the build before C5d)', () => {
 // Made by HEAD a99d6066's rival.js on these inputs (a one-off comparison of
 // the two modules, 4 December 2026): its shots part was 504 characters with
 // checksum r8xqd4, and its rules no weather and no weather round.
 const rulesNow = R.rulesOf(round1, 0, {...settings, turf: {stimp: 11}}, 'meter');
 assert.equal(rulesNow.weatherRound, undefined);
 const code = R.makeRivalCode({name: 'Sam', course: 'Dune Run', version: VERSION, settings, holes: 9, pars: [4, 5, 3, 4, 4, 5, 3, 4, 4], card, putts: [2, 2, 1, 2, 2, 3, 1, 2, 2],
  rules: rulesNow, log: strokedLog(), seat: 0, day: '2026-12-04'});
 const parts = code.split('.');
 assert.equal(parts[2].length, 504);
 assert.equal(checksum(parts[2]), 'r8xqd4');
 assert.deepEqual(JSON.parse(Buffer.from(parts[1], 'base64url').toString()).q,
  {tee: 'white', putting: {mode: 'holeout', one: 3, two: 10, three: 20, gimme: 3}, ob: 'stroke', lie: true, input: 'meter', turf: {stimp: 11, greenFirmness: 'medium', courseFirmness: 'medium'}});
 // And the same code with a log carrying no strokes at all.
 assert.equal(code, R.makeRivalCode({name: 'Sam', course: 'Dune Run', version: VERSION, settings, holes: 9, pars: [4, 5, 3, 4, 4, 5, 3, 4, 4], card, putts: [2, 2, 1, 2, 2, 3, 1, 2, 2],
  rules: rulesNow, log: strokedLog().map(({hole, seat, s}) => ({hole, seat, s})), seat: 0, day: '2026-12-04'}));
 assert.equal(R.readRivalCode(code).strokes, undefined);
});

test('a code with weather carries each shot\'s stroke and the weather\'s round, and reads them back', () => {
 const l = strokedLog();
 const rulesW = R.rulesOf(round1, 0, {...settings, turf: {stimp: 11}, weather: 'changing'}, 'meter');
 assert.equal(rulesW.weatherRound, 'gabcdef');
 const back = R.readRivalCode(make({rules: rulesW, log: l}));
 assert.equal(back.rules.weather, 'changing');
 assert.equal(back.rules.weatherRound, 'gabcdef');
 // The challenger's seat (step C5c), the replay's gusts being the seat's.
 assert.equal(rulesW.weatherSeat, 0);
 assert.equal(back.rules.weatherSeat, 0);
 assert.equal(R.readRivalCode(make({rules: {...rulesW, weatherSeat: 2}, log: l})).rules.weatherSeat, 2);
 assert.equal(R.readRivalCode(make({rules: {...rulesW, weatherSeat: 9}, log: l})).rules.weatherSeat, undefined);
 assert.deepEqual(back.strokes, Array.from({length: 9}, (_, h) => [1, h === 4 ? 3 : 2]), 'the penalty drop keeps its number');
 assert.deepEqual(back.shots, R.readRivalCode(make({log: l})).shots, 'the shots themselves are the same');
 // A golfer playing a friend's weather passes the friend's round on.
 assert.equal(R.rulesOf(round1, 0, {weather: 'changing'}, 'meter', {weatherRound: 'gfriend1'}).weatherRound, 'gfriend1');
 assert.equal(R.rulesOf(round1, 0, {weather: 'changing'}, 'meter', {weatherRound: 'not an id'}).weatherRound, 'gabcdef');
 // A forged weather round is dropped, the code still reads.
 assert.equal(R.readRivalCode(make({rules: {...rulesW, weatherRound: '../x'}, log: l})).rules.weatherRound, undefined);
 // Never shown: no rule line names a seed or a round.
 for (const [k, v] of R.describeRules(back.rules, true)) assert.ok(!/gabcdef/.test(k + v), `${k}: ${v}`);
 assert.deepEqual(R.rulesDiff(back.rules, {...back.rules, weatherRound: 'gother1'}, 'Sam'), []);
});

// THE ROUND'S WIND IN A CODE (piece 2, step C6): carried in the rules only
// when it is not today's old 4 mph toward 65 degrees.
test('a round in today\'s old wind makes the pinned code; a Strong one from 200 degrees round-trips', () => {
 const steady = R.rulesOf(round1, 0, {...settings, turf: {stimp: 11}, wind: 4, windDirection: 65}, 'meter');
 assert.ok(!('wind' in steady) && !('windDirection' in steady), '4 toward 65 writes nothing');
 const code = R.makeRivalCode({name: 'Sam', course: 'Dune Run', version: VERSION, settings: {...settings, wind: 4, windDirection: 65}, holes: 9, pars: [4, 5, 3, 4, 4, 5, 3, 4, 4], card, putts: [2, 2, 1, 2, 2, 3, 1, 2, 2],
  rules: steady, log: strokedLog(), seat: 0, day: '2026-12-04'});
 const parts = code.split('.');
 assert.equal(parts[2].length, 504);
 assert.equal(checksum(parts[2]), 'r8xqd4');
 const head = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
 assert.deepEqual(head.q, {tee: 'white', putting: {mode: 'holeout', one: 3, two: 10, three: 20, gimme: 3}, ob: 'stroke', lie: true, input: 'meter', turf: {stimp: 11, greenFirmness: 'medium', courseFirmness: 'medium'}});
 assert.ok(!('wind' in head.d) && !('windDirection' in head.d), 'the course part carries no wind');
 const back = R.readRivalCode(code);
 assert.ok(!('wind' in back.rules), 'a code without one reads without one: today\'s old wind');
 // Strong, from 200 degrees.
 const strong = R.rulesOf(round1, 0, {...settings, wind: 16, windDirection: 200}, 'meter');
 assert.deepEqual([strong.wind, strong.windDirection], [16, 200]);
 const read = R.readRivalCode(make({rules: strong}));
 assert.deepEqual([read.rules.wind, read.rules.windDirection], [16, 200]);
 // Light from another bearing is carried too: the friend meets that bearing.
 assert.deepEqual([R.rulesOf(round1, 0, {wind: 4, windDirection: 120}).windDirection], [120]);
 // A forged number is not kept: the other stays, and the bad one is today's old one.
 assert.deepEqual([R.readRivalCode(make({rules: {...strong, wind: 99}})).rules.wind, R.readRivalCode(make({rules: {...strong, wind: 99}})).rules.windDirection], [4, 200]);
 assert.equal(R.readRivalCode(make({rules: {...rules, wind: 'x', windDirection: 'y'}})).rules.wind, undefined);
});

test('the wind\'s strength is a rule a player reads, the bearing never', () => {
 const strong = {...rules, wind: 16, windDirection: 200};
 assert.deepEqual(R.describeRules(strong).find(([k]) => k === 'Wind'), ['Wind', 'strong']);
 assert.equal(R.describeRules(rules).find(([k]) => k === 'Wind'), undefined, 'Light, the old default, is left off the list');
 assert.deepEqual(R.describeRules(rules, true).find(([k]) => k === 'Wind'), ['Wind', 'light']);
 assert.deepEqual(R.describeRules({...rules, wind: 7, windDirection: 10}).find(([k]) => k === 'Wind'), ['Wind', '7 mph']);
 assert.deepEqual(R.describeRules({...rules, wind: 0, windDirection: 65}).find(([k]) => k === 'Wind'), ['Wind', 'no wind']);
 for (const [k, v] of R.describeRules(strong, true)) assert.ok(!/200/.test(k + v), `${k}: ${v}`);
 assert.deepEqual(R.rulesDiff(strong, rules, 'Sam'), ['Wind: Sam strong, you light.']);
 assert.deepEqual(R.rulesDiff(strong, {...rules, wind: 16, windDirection: 10}, 'Sam'), [], 'a bearing is not named');
});

test('the log keeps a stroke through a save, as weather.js reads it, and an older log without one', () => {
 const l = strokedLog();
 assert.deepEqual(R.normaliseShots(JSON.parse(JSON.stringify(l))), l);
 assert.equal(R.strokeOf(2.5), 1); assert.equal(R.strokeOf(0), 1); assert.equal(R.strokeOf(7), 7);
 const old = l.map(({hole, seat, s}) => ({hole, seat, s}));
 assert.deepEqual(R.normaliseShots(old), old);
});
