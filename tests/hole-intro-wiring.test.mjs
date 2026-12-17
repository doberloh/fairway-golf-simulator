// HOLE INTRODUCTIONS AS THE GAME WIRES THEM (piece 5, part 3). The pure rule
// is tests/hole-intro.test.mjs, the sweep tests/hole-sweep.test.mjs; main.js
// cannot run in Node, so its text is read:
// - A SHOT IS NEVER LOST OR DELAYED: every shot path ends the introduction
//   before its own busy check, and takeShot's gate never asks about it;
// - a computer golfer waits for it (cpuMayPlay);
// - the card goes wherever the flight is cleared: one frame check against
//   the renderer's camFlight, and every end goes through endIntro;
// - the switch, the card's element, the Phone tier's flying view, the lab.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const main = read('../src/main.js'), renderer = read('../src/renderer.js'), html = read('../index.html');
const code = main.split('\n').filter(line => !/^\s*\/\//.test(line)).join('\n');
const fnText = name => {
 const at = code.indexOf(`\nfunction ${name}(`);
 assert.ok(at >= 0, `${name} is in main.js`);
 const next = code.slice(at + 1).search(/\n(?:async )?function [A-Za-z0-9_$]+\(/);
 return code.slice(at, next < 0 ? code.length : at + 1 + next);
};
const before = (text, a, b, what) => {
 const i = text.indexOf(a), j = text.indexOf(b);
 assert.ok(i >= 0, `${what}: ${a} is there`);
 assert.ok(j >= 0, `${what}: ${b} is there`);
 assert.ok(i < j, `${what}: ${a} comes before ${b}`);
};

test('every shot path ends the introduction before its busy check', () => {
 // takeShot: on its first line, ahead of the gate.
 const take = fnText('takeShot');
 before(take, "endIntro('shot')", 'if(appMode!==', 'takeShot');
 // The gate itself never refuses a shot for an introduction.
 const gate = take.split('\n').find(l => l.includes("if(appMode!=='play'||tour||flight"));
 assert.ok(gate && !/intro/i.test(gate), 'takeShot refuses nothing for an introduction');
 assert.ok(!/intro/i.test(fnText('canSwing')), 'canSwing knows nothing of it');
 // The launch monitor's socket.
 assert.ok(/else if\(armed\)\{endIntro\('shot'\);accepted=takeShot\(d\)/.test(code), 'the monitor socket ends it before takeShot');
 // Online: a guest's shot on the host, any shot watched on a guest.
 before(fnText('onlineHostShot'), "endIntro('shot')", 'shotProblem(', 'onlineHostShot');
 before(fnText('onlineWatch'), "endIntro('shot')", 'takeShot(', 'onlineWatch');
 // The swing pad's stroke (and the stick's, which comes through it).
 before(fnText('beginStroke'), "endIntro('shot')", 'canSwing()', 'beginStroke');
 // A computer golfer's swing.
 before(fnText('planComputerTurn'), "endIntro('shot')", 'const ok=takeShot(', 'planComputerTurn');
 // And a shot ends it by cutting to the address view.
 assert.ok(/if\(cut&&appMode==='play'&&course\)view\.setCamera\(round\.position,aim,true\)/.test(fnText('endIntro')));
});

test('a swing on the pad is played, never swallowed as a skip', () => {
 assert.ok(/swingPress=!!t\?\.closest\?\.\('#swingArea'\)/.test(code));
 assert.ok(/if\(swingPress\|\|menu\)return;/.test(code), 'the swing press and the Menu button go on to do what they do');
});

test('a computer golfer waits for it, and is asked again when it ends', () => {
 assert.ok(/const cpuMayPlay=\(\)=>!graphicsDown&&!intro\.busy\(\)&&/.test(code));
 assert.ok(/planComputerTurn\(\)/.test(fnText('afterIntro')));
});

test('the card goes wherever the flight is cleared', () => {
 // One check a frame, before the frame is drawn: anything else holding the
 // camera (setCamera, follow, chase, tvShot, placeCamera) ends it.
 assert.ok(/if\(!f\|\|view\.camFlight!==f\)\{endIntro\('cut',false\);return;\}/.test(fnText('stepIntro')));
 {const at = code.indexOf('stepIntro(now);');
  assert.ok(at >= 0 && code.slice(at, at + 800).includes('view.render(dt)'), 'the frame steps the introduction just before it is drawn');}
 // Every end takes the card down at once.
 assert.ok(/hideIntroCard\(true\)/.test(fnText('endIntro')));
 // The places a hole is replaced or left.
 assert.ok(/endIntro\('load',false\)/.test(fnText('loadCourse')));
 assert.ok(/endIntro\('tour',false\)/.test(fnText('startTour')));
 assert.ok(/endIntro\('mode',false\)/.test(fnText('setMode')));
 assert.ok(/visibilitychange',\(\)=>\{if\(document\.hidden\)endIntro\('hidden'\)/.test(code));
 // The renderer's own flight: it holds a frozen flight still and returns the
 // flight it made, the one main.js compares against.
 assert.ok(/if\(!this\.camFlight\.frozen\)this\.camFlight\.elapsed\+=dt;/.test(renderer));
 assert.ok(/introduceHole\(p,aim,build\)\{/.test(renderer));
 assert.ok(/this\.camFlight=\{path,elapsed:0,intro:true,frozen:false\};\s*return this\.camFlight;/.test(renderer));
 // No other centred card beside it.
 assert.ok(/if\(intro\.busy\(\)\|\|tour\)return;/.test(fnText('flashTurn')));
 // The first-swing coach waits too (seen 16 December 2026: it sat over the card).
 assert.ok(/!intro\.busy\(\)&&/.test(fnText('drawCoach')));
 assert.ok(/intro\.busy\(\)\|\|/.test(code.split('\n').find(l => l.includes('const quiet=')) || ''), 'the aim and yards labels wait for it');
});

test('a new hole asks for it; off, or already seen, the plain fly', () => {
 const arrive = fnText('arriveAtHole');
 assert.ok(/if\(freshHole\(\)&&requestIntro\(\)\)return;\s*view\.flyCamera\(round\.position,aim\);/.test(arrive));
 assert.ok(!/view\.arriveAtHole/.test(code), 'the old arrival is gone');
 assert.ok(/introWanted\(\{fresh:freshHole\(\),range:rangeMode\|\|!!settings\.range,challenge:!!challenge\|\|challengeStarting,prefs:view\.config,seenKey:key,seen:introSeen\}\)/.test(fnText('requestIntro')));
});

test('the switch, the card, the Phone tier and the lab', () => {
 assert.ok(/<input id="cameraHoleIntro" type="checkbox" \$\{c\.holeIntro!==false\?'checked':''\}> Hole introductions<\/label>/.test(main));
 assert.ok(/holeIntro:\$\('cameraHoleIntro'\)\?\.checked!==false/.test(main));
 assert.ok(/<div class="hole-intro" id="holeIntro" role="status" aria-live="polite" hidden><\/div>/.test(html));
 assert.ok(/view\.flyingView=!!tour\|\|introSweeping\(\)\|\|/.test(code));
 // The aim line, its ring and the green's reading are not drawn in the sweep.
 // (And, since piece 5, part 4, not in the menu: tests/menu-flyover-wiring.)
 assert.ok(/view\.setReadingHidden\(!!flight\|\|introSweeping\(\)\|\|appMode==='menu'\)/.test(code));
 assert.ok(/if\(introSweeping\(\)\)introHideAim\(\);/.test(fnText('stepIntro')));
 assert.ok(/intro\.settle\(\);hideIntroCard\(false\);introShowAim\(true\);/.test(fnText('stepIntro')));
 // The card leaves before the green fills the picture.
 assert.ok(/up=introCardUp\(f\.elapsed,sweep\);/.test(fnText('stepIntro')));
 assert.ok(/hideIntroCard\(true\);introShowAim\(reason!=='load'&&reason!=='mode'\);/.test(fnText('endIntro')));
 assert.ok(/intro:\(o\)=>\{/.test(code) && /introState:\(\)=>\(\{state:intro\.state,t:/.test(code));
});
