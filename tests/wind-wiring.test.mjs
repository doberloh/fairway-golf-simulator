// THE WIND IS READ IN ONE PLACE (piece 2, step C5c): main.js `windFor`.
// Every reader of a round's wind -- the flight, a friend's replay, plays like,
// the opening aim, the blue stop, the wind chip's number and arrow, the pause
// line, the computer golfers' and the caddie's plans -- must ask it, with the
// stroke's key, or the wind shown before a swing and the wind the ball flies
// in can differ. main.js cannot run in Node (DOM, three.js), so this reads its
// text, as tests/leaves-wiring.test.mjs does for `leavesFor`.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const golfer = readFileSync(new URL('../src/ai/golfer.js', import.meta.url), 'utf8');
const code = text => text.split('\n').map((line, i) => ({line, n: i + 1})).filter(({line}) => !/^\s*\/\//.test(line));

test('no round wind is read from the settings outside the one helper', () => {
 // The allowed reads of the course's own wind, and why:
 const ALLOWED = [
  // windFor's memo key: the course's wind is the base a stroke's wind is drawn from.
  /const k=`\$\{s\}\|\$\{weather\}\|/,
  // The chip's and pause line's words: the course's own number untouched when steady.
  /function windMph\(w\)\{return w===settings\?settings\.wind:/,
  // lab.wind: the course's own, reported beside the stroke's for the smoke journey.
  /course:\{wind:settings\.wind,windDirection:settings\.windDirection\}/,
 ];
 const bad = code(main).filter(({line}) => /\bsettings\.wind(Direction)?\b|localWind\(settings\b/.test(line) && !ALLOWED.some(r => r.test(line)));
 assert.deepEqual(bad.map(({n, line}) => `${n}: ${line.trim().slice(0, 140)}`), []);
 // Every localWind in main.js is of the stroke's wind (`w` from windFor, or windFor itself).
 const lw = code(main).filter(({line}) => /localWind\(/.test(line) && !/import /.test(line));
 for (const {n, line} of lw) assert.match(line, /localWind\((w|windFor\()/, `line ${n}`);
 // The golfer's own default (a steady round) is its one read, overridden by a stroke's wind.
 assert.match(golfer, /wind = h => localWind\(settings, h\.rotation \|\| 0\)/);
 assert.match(golfer, /const air = h => \(\{wind: strokeWind \?\? wind\(h\)/);
});

test('every reader goes through the helper, with the stroke\'s key', () => {
 const has = (re, what) => assert.match(main, re, what);
 has(/function windFor\(key,\{weather=settings\.weather,seed\}=\{\}\)\{\n if\(!weatherHere\(weather\)\)return settings;/, 'windFor hands back settings itself when weather is off');
 has(/function flyShot\(shot,lie,c,key\)\{\n return simulateShot\(shot,course,\{wind:windAt\(key\),[^\n]*turf:holeTurf\(\{key\}\)/, 'flyShot: wind and ground on the one key');
 has(/const key=remote\?\.key\?\?strokeKey\(round\);/, 'takeShot takes the key at the swing, a remote shot its message\'s');
 has(/flyShot\(shot,lie,c,key\)/, 'takeShot flies on it');
 has(/pre\.result=flyShot\(shot,lie,c,pre\.key\)/, 'a computer golfer\'s flight flown ahead on its key');
 has(/JSON\.stringify\(pre\.key\)===JSON\.stringify\(key\)/, 'a flight flown ahead is used only on the same key');
 has(/lastShot=\{\.\.\.latest,hole:round\.hole,key,flownWind:/, 'the key kept with the shot');
 has(/\?\{stroke:\(lastShot\.key\?\?strokeKey\(round\)\)\.stroke\}:\{\}/, 'the stroke logged is the shot\'s own');
 has(/key:messageKey\(round,f\)/, 'onlineWatch: the message\'s key');
 has(/key:messageKey\(round,m\)/, 'onlineHostShot: the message\'s key');
 has(/wind=windAt\(\{hole:h,seat,stroke:rival\.strokes\?\.\[h\]\?\.\[i\]\?\?i\+1\},\{weather:rw,seed\}\)/, 'rivalTrails: each shot on its own stroke, the challenger\'s seed');
 has(/const rw=rival\.rules\.weather\?\?'steady'/, 'a steady code is steady, never this round\'s weather');
 has(/const w=windFor\(\),key=\[p\.x,p\.z,pin\.x,pin\.z,\$\('club'\)\.value,c\.speed,w\.wind,w\.windDirection,course\.rotation\]/, 'plays like: its key on the stroke\'s wind');
 has(/const w=windFor\(\),key=\[round\.position\.x,[^\n]*w\.wind,w\.windDirection,holeTurf\(\)\.stimp\]/, 'the blue stop: its key on the stroke\'s wind (and the hole\'s green, tests/turf-wiring)');
 has(/air=windAt\(\);/, 'the opening aim');
 has(/const wind=arrowWind=windFor\(\)\.windDirection\|\|0;/, 'the wind arrow');
 has(/conditions\(\{wind:windFor\(\)\.wind,/, 'the wind chip\'s number');
 has(/\$\{windMph\(windFor\(\)\)\} mph wind/, 'the pause line');
 has(/settings,\.\.\.\(weatherHere\(\)\?\{wind:windAt\(\)\}:\{\}\)\}\);/, 'the caddie: the stroke\'s wind only with weather on');
 has(/fly:false,\.\.\.\(weatherHere\(\)\?\{wind:windAt\(\),turf:holeTurf\(\)\}:\{\}\)\}\);/, 'a computer golfer\'s plan: the stroke\'s wind (and the hole\'s green) only with weather on');
});
