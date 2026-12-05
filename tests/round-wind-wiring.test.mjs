// THE ROUND'S WIND IS MINTED WHERE A ROUND IS MADE (piece 2, step C6, build
// step 1): main.js `mintWind` beside every `new Round` that starts one, with
// the fixed modes passing what they keep, and never in `settleSettings`, which
// runs again mid-round. A path that made a new round without it would play
// the last round's bearing (PROJECT_HANDOFF "THE WIND IS THE ROUND'S"). main.js
// cannot run in Node (DOM, three.js), so this reads its text, as
// tests/wind-wiring.test.mjs does.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
// Comment lines out, so a mention in words is never mistaken for the code.
const code = main.split('\n').filter(line => !/^\s*\/\//.test(line)).join('\n');
// The top-level function a place in the text sits in: from the last line
// starting `function` or `async function` before it to the next one.
function enclosing(at) {
 const starts = [...code.matchAll(/\n(?:async )?function [A-Za-z0-9_$]+\(/g)].map(m => m.index);
 const from = Math.max(0, ...starts.filter(i => i < at)), to = starts.find(i => i > at) ?? code.length;
 return {from, to, name: (code.slice(from).match(/function ([A-Za-z0-9_$]+)/) || [])[1] || '(top level)', text: code.slice(from, to)};
}

test('every new Round that starts a round mints its wind after it, in the same function', () => {
 // Not round starts, each for its reason:
 const NOT_A_START = [
  // A group checked before anything goes: the Round is thrown away.
  /^;?new Round\((group|\{\.\.\.group,(endless:true|holes:pick\.holes|holes:18)\})\)/,
  // The very first round object at load, before any save is read.
  /^new Round\(\),course,world,worldKey=''/,
  // A legacy three-hole save made a nine: the save's own settings carry its wind.
  /^new Round\(\{players:(next|pendingRound)\.players,mode:(next|pendingRound)\.mode,holes:9,gimme:/,
 ];
 const found = [...code.matchAll(/new Round\(/g)];
 assert.ok(found.length >= 14, `only ${found.length} found: has the text moved?`);
 const minted = [];
 for (const m of found) {
  const rest = code.slice(m.index, m.index + 140), before = code.slice(Math.max(0, m.index - 1), m.index);
  if (NOT_A_START.some(r => r.test((before === ';' ? ';' : '') + rest) || r.test(rest))) continue;
  const fn = enclosing(m.index), after = fn.text.slice(m.index - fn.from);
  // The menu's showcase hole is a picture, not a round: its settings take a
  // wind of their own before its world is grown.
  if (fn.name === 'loadMenuBackdrop') { assert.match(fn.text, /const backdrop=\{\.\.\.endlessSettings\(endlessHole\(seed,0\)\),\.\.\.roundWind\(\{courseSeed:seed,roundId:'menu'\}\)\};/); minted.push(fn.name); continue; }
  assert.match(after, /mintWind\((settings|next),(fresh|round)\b/, `${fn.name}: a new Round with no mint after it`);
  minted.push(fn.name);
 }
 // Every way a round starts is here (a new one must be added, with its mint).
 assert.deepEqual([...new Set(minted)].sort(), ['buildEndless', 'buildRoundOn', 'continueRound', 'enterRange', 'enterStudio', 'loadMenuBackdrop', 'regenerateStudio', 'showVersionNotice'].sort());
});

test('the mint is the one helper, never in settleSettings, and the scene reads the round\'s numbers', () => {
 assert.match(code, /function mintWind\(s,r,fixed=\{\}\)\{return Object\.assign\(s,roundWind\(\{courseSeed:r\.endless\?r\.seed:s\.seed,roundId:r\.uid,\.\.\.fixed\}\)\);\}/);
 const settle = enclosing(code.indexOf('\nfunction settleSettings(') + 1).text;
 assert.ok(!/mintWind|roundWind|wind:/.test(settle), 'settleSettings runs again mid-round and must not touch the wind');
 // Until the scene reads the round's own (build step 2), loadCourse writes the
 // round's two numbers onto the world's copy of the settings, every load.
 const load = enclosing(code.indexOf('\nfunction loadCourse(') + 1).text;
 assert.match(load, /\n Object\.assign\(world\.settings,windOf\(settings\)\);\n if\(view\.world!==world/);
});

test('the fixed modes pass what they keep; an ordinary round passes nothing', () => {
 const has = (re, what) => assert.match(code, re, what);
 has(/await startRoundOn\(s,\{\.\.\.group,mode:'stroke'\},name,\{quiet:true,wind:STEADY_WIND\}\);/, 'a practice challenge and the challenge of the week: 4 toward 65');
 has(/goal:'bogeyfree'\},`\$\{CHALLENGE_COURSE_NAME\} · the nine`,\{wind:STEADY_WIND\}\);/, 'the Bogey-free nine, on the Challenge Course');
 has(/,\{wind:keptWind\(ev\.course\.settings\)\}\)/, 'a tour event: its course\'s');
 has(/pick\.course,\{wind:keptWind\(pick\.rules\)\}\);/, 'a friend\'s challenge: the challenger\'s');
 has(/await startRoundOn\(s,group,name,\{wind:\{week:true\}\}\);/, 'the course of the week: the week\'s bearing');
 has(/mintWind\(settings,fresh,RANGE_WIND\);/, 'the range: none');
 has(/undefined,\{wind:keptWind\(overrides\)\}\)/, 'the lab\'s course: what it is handed');
 assert.equal((code.match(/mintWind\(settings,round,STEADY_WIND\);/g) || []).length, 2, 'the studio, entered and regrown: 4 toward 65');
 // The studio's Wind box is gone.
 assert.ok(!/keys:\['wind','windDirection'\]/.test(code));
 // One place threads the fixed modes into the mint.
 has(/function startRoundOn\(courseSettings,group,name,\{quiet=false,wind=\{\}\}=\{\}\)/);
 has(/buildRoundOn\(courseSettings,group,name,wind\)/);
});
