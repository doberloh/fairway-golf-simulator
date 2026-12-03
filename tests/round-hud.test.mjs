import test from 'node:test';
import assert from 'node:assert/strict';
import {holeSlab, distanceText, cameraName, leaveText, CAMERA_NAMES, riseText, conditions, clubPanel, parScore, golferCards, keyHints, ballLight, hudScale, standings, xpThisRound, handicapLine, MIN_HUD_SCALE, ROUND_MIN_WIDTH, YARD, FOOT} from '../src/round-hud.js';
import {CLUBS} from '../src/clubs.js';

const MINUS = '−';

test('the hole slab: number, course, par and yards; the range says R and its green', () => {
 assert.deepEqual(holeSlab({hole: 6, par: 4, yards: 412.4, course: 'Hemlock Head', pin: 'front'}),
  {number: '7', name: 'HEMLOCK HEAD', line: ['PAR 4', '412 YDS'], pin: 'PIN FRONT', title: ''});
 // The hole's own name (architect-courses, phase 2) rides beside the course's.
 assert.equal(holeSlab({hole: 2, course: 'x', title: 'The Cape'}).title, 'THE CAPE');
 assert.deepEqual(holeSlab({range: true, yards: 152, green: 'Green 3'}), {number: 'R', name: 'DRIVING RANGE', line: ['GREEN 3', '152 YDS']});
 assert.equal(holeSlab({hole: 0, course: 'x'}).pin, '');
});

test('distances read in yards, and in feet inside ten metres', () => {
 assert.deepEqual(distanceText(412 * YARD), {value: '412', unit: 'YDS'});
 assert.deepEqual(distanceText(3), {value: (3 / FOOT).toFixed(1), unit: 'FT'});
 assert.deepEqual(distanceText(-1), {value: '0.0', unit: 'FT'});
});

test('the rise to the hole: up, down with a real minus, or level', () => {
 assert.deepEqual(riseText(6 * FOOT), {value: '+6', unit: 'FT UP'});
 assert.deepEqual(riseText(-4 * FOOT), {value: `${MINUS}4`, unit: 'FT DOWN'});
 assert.deepEqual(riseText(.1), {value: 'LEVEL', unit: ''});
});

test('the conditions: wind always, plays-like and rise only off the green', () => {
 assert.deepEqual(conditions({wind: 9, playsLike: 421, rise: 6 * FOOT}).map(c => c.id), ['wind', 'plays', 'rise']);
 assert.deepEqual(conditions({wind: 9, playsLike: null, rise: 0}).map(c => c.id), ['wind', 'rise']);
 assert.deepEqual(conditions({wind: 3.6, playsLike: 30, putting: true}), [{id: 'wind', value: '4', unit: 'MPH'}]);
});

test('the club panel: code, name, and a full swing\'s carry or a putter\'s roll', () => {
 assert.deepEqual(clubPanel(CLUBS.driver), {code: 'DR', name: 'DRIVER', line: '250 CARRY'});
 assert.deepEqual(clubPanel(CLUBS.putter), {code: 'PT', name: 'PUTTER', line: '30 YD ROLL'});
 assert.deepEqual(clubPanel({label: 'Old faithful', code: '7I', carry: 151.6}), {code: '7I', name: 'OLD FAITHFUL', line: '152 CARRY'});
 assert.deepEqual(clubPanel(null), {code: '', name: '', line: ''});
});

test('a score against par: E, plus, a real minus, and only under par is red', () => {
 assert.deepEqual(parScore(0), {text: 'E', under: false});
 assert.deepEqual(parScore(3), {text: '+3', under: false});
 assert.deepEqual(parScore(-2), {text: `${MINUS}2`, under: true});
 assert.deepEqual(parScore(-1.5), {text: `${MINUS}1.5`, under: true});
 assert.deepEqual(parScore(-2, false), {text: 'E', under: false});
});

test('golfer cards: one big card for the golfer up, a plate for everyone else', () => {
 const cards = golferCards([
  {name: 'Ann', level: 23, title: 'Single digit', into: 1240, need: 1800, rel: -2, played: true},
  {name: 'Ben', level: 12, title: 'Climber', into: 50, need: 100, rel: 0, played: true},
  {name: 'Cal', level: 4, rel: 1, played: true, note: 'In'},
 ], 1);
 assert.deepEqual(cards.map(c => c.up), [false, true, false]);
 assert.equal(cards[1].title, 'CLIMBER');
 assert.equal(cards[1].xp, .5);
 assert.equal(cards[0].title, '', 'only the golfer up shows a title');
 assert.equal(cards[0].xp, null);
 assert.deepEqual([cards[0].score, cards[0].under], [`${MINUS}2`, true]);
 assert.equal(cards[2].note, 'IN');
 // A score handed in already worded (the range's shot count) is kept as it is.
 assert.equal(golferCards([{name: 'x', score: {text: 'SHOT 4', under: false}}], 0)[0].score, 'SHOT 4');
 assert.equal(golferCards([{name: 'x', into: 5, need: 0}], 0)[0].xp, 0);
});

// The shape keys (S W X) went on 16 November 2026 (pull-push-swing): curve and
// height come from the swing, spin from the spin ball.
test('the keys: no shape keys; Escape always', () => {
 const keys = o => keyHints(o).map(k => k.key);
 assert.deepEqual(keys({}), ['Q E', 'TAB', 'C', 'ESC']);
 assert.deepEqual(keys({putting: true}), ['Q E', 'TAB', 'C', 'ESC']);
 assert.deepEqual(keys({monitor: true}), ['Q E', 'TAB', 'C', 'ESC']);
 assert.deepEqual(keys({range: true}), ['Q E', 'TAB', 'C', 'R', 'ESC']);
});

test('the ball light names the monitor\'s state in one word', () => {
 assert.deepEqual(ballLight('green', 'Ben'), {word: 'READY', sub: 'BEN · SWING AWAY'});
 assert.equal(ballLight('amber').word, 'FINDING BALL');
 assert.equal(ballLight('red').word, 'NO MONITOR');
 assert.equal(ballLight('nonsense').word, 'NO MONITOR');
});

test('the pieces scale with the screen and the Text size, never below the floor', () => {
 assert.equal(hudScale(1280, 720), 1);
 assert.equal(hudScale(1920, 1080), 1.5);
 // Text size 125% on 16:9: the pieces already span the screen, so they grow
 // only as far as they still fit (1920 / 1160 on screen, of which #app's own
 // zoom already gives 1.25).
 const drawn = hudScale(1920, 1080, 1.25) * 1.25;
 assert.ok(Math.abs(drawn - 1920 / ROUND_MIN_WIDTH) < 1e-9, `drawn ${drawn}`);
 assert.ok(drawn > 1.5 && drawn < 1.7);
 // A small window: the pieces stay readable.
 assert.equal(hudScale(800, 600), MIN_HUD_SCALE);
 // 4:3 and wider than 16:9 fill by height, as the canvas does.
 assert.equal(hudScale(1024, 768), .8);
 assert.ok(Math.abs(hudScale(2560, 1080) - 1.5) < .001);
 // An iPad held upright is held by its width (here at the floor).
 assert.equal(hudScale(820, 1180), MIN_HUD_SCALE);
 assert.ok(hudScale(1180, 820) > .9 && hudScale(1180, 820) < .93);
 // Along the foot, the club panel (about 370) and the centred meter (400)
 // never meet, at any tested size or Text size; along the top the slab
 // (about 400) and the cards (340) neither.
 for (const [w, h] of [[1920, 1080], [1536, 864], [1440, 900], [1366, 768], [1280, 720], [1180, 820], [2560, 1440]])
  for (const z of [1, 1.25, 1.5, 2]) {
   const s = hudScale(w, h, z) * z, room = w / s;
   assert.ok(370 + 8 <= room / 2 - 200, `${w}x${h} at ${z}: club and meter meet (room ${room.toFixed(0)})`);
   assert.ok(30 + 400 + 24 + 340 + 30 <= room, `${w}x${h} at ${z}: slab and cards meet`);
  }
});

test('round complete: places with ties, XP earned this round, the handicap line', () => {
 const s = standings([{name: 'Ann', total: 74}, {name: 'Ben', total: 70}, {name: 'Cal', total: 74}, {name: 'Dot', total: NaN}]);
 assert.deepEqual(s.map(r => [r.name, r.place, r.win]), [['Ben', 1, true], ['Ann', 2, false], ['Cal', 2, false], ['Dot', null, false]]);
 assert.deepEqual(standings([{name: 'A', total: 70}, {name: 'B', total: 70}]).map(r => r.win), [true, true]);
 assert.deepEqual(standings(null), []);
 const log = {'r1:h0': {xp: 30}, 'r1:h1': {xp: 45}, 'r2:h0': {xp: 99}, 'ach:x': {xp: 50}, 'r1:done': {xp: 100}};
 assert.equal(xpThisRound(log, 'r1'), 175);
 assert.equal(xpThisRound(log, 'r'), 0, 'a prefix of another round is not that round');
 assert.equal(xpThisRound(null, 'r1'), 0);
 assert.equal(handicapLine(8.4, 8.1), '8.4 → 8.1');
 assert.equal(handicapLine(null, 12), 'FIRST HANDICAP 12.0');
 assert.equal(handicapLine(null, null, 2), '2 MORE ROUNDS FOR A HANDICAP');
 assert.equal(handicapLine(null, null, 1), '1 MORE ROUND FOR A HANDICAP');
 assert.equal(handicapLine(null, null, 0), '');
});

// Round 13's compact rules: everything at seven tenths of round 9's sizes
// (margins 60 -> 42, rows 48 -> 34, titles 36 -> 25), the Text size on top.
test('the compact scale is seven tenths of the round screen scale', async () => {
 const {COMPACT, compactScale} = await import('../src/round-hud.js');
 assert.equal(COMPACT, 0.7);
 assert.ok(Math.abs(compactScale(1280, 720) - 0.7) < 1e-9);
 assert.ok(Math.abs(compactScale(1920, 1080) - 1.05) < 1e-9);
 assert.ok(compactScale(1920, 1080, 1.25) * 1.25 > compactScale(1920, 1080), "the Text size still draws it larger");
});

test('the sheets never go below their floor on any screen; the round screen stays compact', async () => {
 const {sheetScale, compactScale, SHEET_FLOOR, SHEET_FLOORS} = await import('../src/round-hud.js');
 assert.equal(SHEET_FLOOR, 0.93);
 assert.deepEqual(SHEET_FLOORS.map(([w]) => w), [1200, 1024, 700, 700, 0], 'widest first, and a floor for every width');
 assert.ok(Math.abs(sheetScale(1280, 720) - 0.93) < 1e-9, '0.7 raised to the floor at 1280 x 720');
 assert.ok(Math.abs(sheetScale(1024, 768) - 0.8) < 1e-9, 'a sideways tablet takes the lower floor');
 assert.ok(Math.abs(sheetScale(1920, 1080) - 1.05) < 1e-9, 'above the floor it is the compact scale');
 assert.ok(Math.abs(sheetScale(844, 390) - 0.7) < 1e-9, 'a sideways phone: 0.7');
 assert.ok(Math.abs(sheetScale(768, 1024) - 0.8) < 1e-9, 'an upright tablet: as a sideways one');
 assert.ok(Math.abs(sheetScale(390, 844) - 0.55) < 1e-9, 'an upright phone: 0.55, its labels about 11 px');
 assert.ok(compactScale(390, 844) < 0.55, 'which is above the compact scale there');
 assert.ok(Math.abs(sheetScale(1280, 720, 1.25) - 1.25 * Math.max(compactScale(1280, 720, 1.25), .93)) < 1e-9, 'the Text size multiplies it');
 assert.ok(Math.abs(compactScale(1280, 720) - 0.7) < 1e-9, 'the round screen keeps 0.7');
});

test('the camera is named beside the wind: each view, the bay, a flyover', () => {
 assert.equal(cameraName({mode: 'player'}), 'BEHIND BALL');
 assert.equal(cameraName({mode: 'player', sim: true}), 'BAY VIEW');
 assert.equal(cameraName({mode: 'target'}), 'AIM POINT');
 assert.equal(cameraName({mode: 'green', sim: true}), 'GREEN');
 assert.equal(cameraName({mode: 'overview', tour: true}), 'FLYOVER');
 assert.equal(cameraName({mode: 'nonsense'}), CAMERA_NAMES.player);
 assert.equal(cameraName(), 'BEHIND BALL');
});

test('what is left from the aim point to the hole: yards, or feet inside ten metres', () => {
 assert.equal(leaveText(142 * YARD), '142 YDS TO HOLE');
 assert.equal(leaveText(3), `${(3 / FOOT).toFixed(1)} FT TO HOLE`);
});

test('a finished round says who won by what its format counts', async () => {
 const {roundResult} = await import('../src/round-hud.js');
 const e = [{name: 'Alex', total: 40, seat: 0}, {name: 'Sam', total: 38, seat: 1}, {name: 'Jo', total: 38, seat: 2}];
 const tie = roundResult({entries: e});
 assert.equal(tie.headline, 'SAM AND JO TIE');
 assert.ok(tie.rows.every(r => !r.win));
 assert.deepEqual(tie.rows.filter(r => r.tie).map(r => r.name), ['Sam', 'Jo']);
 const one = roundResult({entries: e.slice(0, 2)});
 assert.equal(one.headline, 'SAM WINS');
 assert.equal(one.rows[0].name, 'Sam');
 assert.ok(one.rows[0].win);
 // Skins: ranked by skins won, whatever the strokes.
 const sk = roundResult({mode: 'skins', entries: e, skinsWon: [3, 1, 0], carry: 2});
 assert.equal(sk.headline, 'ALEX WINS THE SKINS');
 assert.equal(sk.rows[0].name, 'Alex');
 assert.equal(sk.rows[0].measure, '3 SKINS');
 assert.match(sk.line, /2 SKINS UNCLAIMED/);
 const none = roundResult({mode: 'skins', entries: e, skinsWon: [0, 0, 0], carry: 9});
 assert.equal(none.headline, 'NO SKINS WON');
 assert.ok(none.rows.every(r => !r.win && !r.tie));
 // Match play: the team.
 const m = roundResult({mode: 'match', entries: [{name: 'Alex', team: 'A'}, {name: 'Sam', team: 'B'}], match: {A: 1, B: 4, holesLeft: 2}});
 assert.equal(m.headline, 'TEAM B WINS');
 assert.equal(m.line, '3 & 2');
 assert.equal(m.rows[0].name, 'Sam');
 assert.equal(roundResult({mode: 'match', entries: [{name: 'A', team: 'A'}], match: {A: 2, B: 2}}).headline, 'ALL SQUARE');
});

test('a tree in the way: a trunk is a strong warning, a crown a quiet note, nothing says nothing (Fairway 1.0)', async () => {
 const {treeWayText} = await import('../src/round-hud.js');
 assert.deepEqual(treeWayText({kind: 'trunk'}), {text: 'Tree in the way', kind: 'trunk', strong: true});
 assert.deepEqual(treeWayText({kind: 'crown'}), {text: 'Through the branches', kind: 'crown', strong: false});
 assert.equal(treeWayText(null), null);
 assert.equal(treeWayText({kind: 'house'}), null);
});
