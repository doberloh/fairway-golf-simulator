// THE FLYOVER AND THE MENU'S PASS AS THE GAME WIRES THEM (piece 5, part 4).
// The paths are tests/flyover.test.mjs and tests/menu-pass.test.mjs; main.js
// cannot run in Node, so its text is read, as tests/hole-intro-wiring does.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const main = read('../src/main.js'), html = read('../index.html'), css = read('../src/style.css'), veg = read('../src/vegetation.js');
const code = main.split('\n').filter(line => !/^\s*\/\//.test(line)).join('\n');
const fnText = name => {
 const at = code.indexOf(`\nfunction ${name}(`);
 assert.ok(at >= 0, `${name} is in main.js`);
 const next = code.slice(at + 1).search(/\n(?:async )?function [A-Za-z0-9_$]+\(/);
 return code.slice(at, next < 0 ? code.length : at + 1 + next);
};

test('the Flyover: the sweep first, a running flight cancelled, its two lines', () => {
 const start = fnText('startTour');
 assert.match(start, /^\nfunction startTour\(opts=\{\}\)\{/);
 assert.match(start, /view\.cancelFlight\(\);tour=\{path:makeFlyover\(course,course\.world\|\|world,\{sweep:opts\.sweep!==false,par:holePar\(course\)\}\)/);
 assert.ok(!/makeHoleTour/.test(code), 'the circle alone is makeFlyover\'s sweep:false');
 const loop = code.split('\n').find(l => l.includes('if(tour){'));
 assert.ok(loop, 'the frame steps the Flyover');
 assert.match(loop, /if\(tour\.frozen==null\)tour\.elapsed\+=dt;/);
 assert.match(loop, /pose\.phase==='circle'\?'Hole flyover · Circling the hole':'Hole flyover · Along the hole'/);
 assert.match(loop, /if\(pose\.done&&tour\.frozen==null\)stopTour\(\);/);
 // Watch this device keeps its 40 s of circle, comparable with earlier runs.
 assert.match(code, /if\(step\.id==='flyover'\)\{if\(!tour\)startTour\(\{sweep:false\}\);\}/);
 // The pause list's row: no event passed in as options.
 assert.match(code, /else if\(c==='flyover'\)\{if\(tour\)stopTour\(\);else startTour\(\);\}/);
});

test('the menu\'s pass at the call site, its fade, its leaving', () => {
 assert.match(code, /if\(appMode==='menu'&&menuBackdrop\)passBackdrop\(dt\);else if\(menuFadeShown\)setMenuFade\(0\);/);
 assert.ok(!/orbitBackdrop/.test(code), 'the circle is gone');
 assert.match(fnText('passBackdrop'), /if\(!menuPass\|\|menuPass\.course!==h\)menuPass=newMenuPass\(h,view\.world\|\|world\);/);
 assert.match(code, /\n menuPass=newMenuPass\(course,world\);\n\}/, 'built once where the backdrop is grown');
 // The fade's style is written only when its value changes.
 assert.match(fnText('setMenuFade'), /if\(v===menuFadeShown\)return;menuFadeShown=v;/);
 // One leave for every way out, Endless adopting the menu's hole included
 // (map risk 7: it left `orbiting` set for the whole run).
 assert.match(fnText('leaveMenuCamera'), /view\.orbiting=false;view\.circleClears=false;menuPass=null;setMenuFade\(0\);/);
 assert.match(fnText('leaveBackdrop'), /^\nfunction leaveBackdrop\(\)\{leaveMenuCamera\(\);if\(!menuBackdrop\)return;/);
 assert.match(code, /if\(adopt\)\{const shown=view\.daylight\.hour;leaveMenuCamera\(\);menuBackdrop=false;/);
});

test('a player can start the Flyover: a button on the Tools tab, not on the range', () => {
 // The pause list's row was its only way in and has been hidden at every size
 // since 21 October, so for eight weeks nobody could start it.
 const tray = html.slice(html.indexOf('id="toolsTray"'), html.indexOf('id="shotControls"'));
 assert.match(tray, /<button id="holeFlyover"[^>]*>Hole flyover<\/button>/);
 assert.match(code, /\$\('holeFlyover'\)\.onclick=\(\)=>\{popups\?\.close\('settings'\);startTour\(\);\};/);
 assert.match(code, /\$\('holeFlyover'\)\.hidden=rangeMode;/);
});

test('the turn card waits for the Flyover, and its bar says what it is', () => {
 // Seen 16 December 2026: starting the Flyover ends the introduction, which
 // flashed the turn over the first seconds of the sweep.
 assert.match(fnText('flashTurn'), /if\(intro\.busy\(\)\|\|tour\)return;/);
 assert.match(fnText('afterIntro'), /if\(reason!=='tour'\)flashTurn\(\);/);
 assert.match(fnText('startTour'), /\$\('turnFlash'\)\.hidden=true;/);
 assert.match(fnText('stopTour'), /requestAnimationFrame\(\(\)=>flashTurn\(\)\);/);
 assert.match(fnText('updateExplorer'), /setText\(\$\('exploreTitle'\),tour\?'HOLE FLYOVER':'FREE FLIGHT'\);/);
 assert.match(html, /<span class="eyebrow" id="exploreTitle">FREE FLIGHT<\/span>/);
});

test('the menu shows a picture: no reading, no rings, no trees cleared', () => {
 assert.match(code, /view\.setReadingHidden\(!!flight\|\|introSweeping\(\)\|\|appMode==='menu'\)/);
 assert.match(code, /view\.build\(world,'cartoon',0\);view\.setPutting\(null\);/);
 assert.match(veg, /const clearView=\(mode&&mode!=='free'&&mode!=='overview'\)\|\|!!view\.circleClears;/);
 // `orbiting` still keeps a play view's cleared trees from being held, and
 // the ground ring off the menu's camera.
 assert.match(veg, /lastMode!=='overview'&&!view\.orbiting\)held=/);
 assert.match(veg, /const play=mode!=='free'&&mode!=='overview'&&!view\.orbiting;/);
});

test('#menuFade: one element over the picture, under the menu, never in the way', () => {
 assert.match(html, /<canvas id="scene"[^>]*><\/canvas><div class="menu-fade" id="menuFade" aria-hidden="true" hidden><\/div>/);
 assert.match(css, /\.menu-fade\{position:absolute;inset:0;pointer-events:none;background:#0a140e;opacity:0\}/);
 assert.match(css, /#menuFade\{filter:none!important\}/);
});

test('the lab: the Flyover, the pass and a backdrop on a named landscape', () => {
 for (const hook of ['flyover:(o)=>{', 'flyoverState:()=>{', 'menuPass:(o)=>{', 'menuPassState:()=>{', 'menuBackdrop:async({biome,seed}={})=>{'])
  assert.ok(code.includes(hook), hook);
 assert.match(code, /const seed=labBackdrop\?landscapeSeed\(labBackdrop\.seed\|\|freshRunSeed\(\),labBackdrop\.biome\):freshRunSeed\(\);/);
 assert.match(code, /labBackdrop=\{biome,seed\};\n\s*try\{await growBackdrop\(\);\}finally\{labBackdrop=null;\}/);
});
