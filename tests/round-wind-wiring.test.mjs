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
  if (fn.name === 'loadMenuBackdrop') { assert.match(fn.text, /const backdrop=\{\.\.\.endlessSettings\(endlessHole\(seed,0\)\),\.\.\.roundWind\(\{courseSeed:seed,roundId:'menu'\}\),season:'summer'\};/); minted.push(fn.name); continue; }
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
 assert.match(load, /\n view\.setWind\(windOf\(settings\)\);\n view\.rainAhead=roundRainsNow\(\);\n if\(view\.world!==world/);
 assert.ok(!/Object\.assign\(world\.settings/.test(code), 'the view holds the round\'s wind, not the world\'s copy');
 assert.match(enclosing(code.indexOf('\nasync function loadMenuBackdrop(') + 1).text, /view\.setWind\(null\);\n view\.build\(world,'cartoon',0\)/);
 assert.match(code, /wind:Number\(windOf\(menuBackdrop\?w\.settings:settings\)\.wind\)\|\|0/, 'the sound: the round\'s wind');
 // C5f: the hole's sky set at the hole's start (each load), nowhere else.
 assert.match(load, /view\.weather=skyForHole\(\);/);
 assert.equal((code.match(/view\.weather=skyForHole\(\)/g) || []).length, 1, 'the sky is set in one place');
});

test('the fixed modes pass what they keep; an ordinary round passes nothing', () => {
 const has = (re, what) => assert.match(code, re, what);
 has(/await startRoundOn\(s,\{\.\.\.group,mode:'stroke'\},name,\{quiet:true,\.\.\.roundAir\('challenge'\)\}\);/, 'a practice challenge and the challenge of the week: 4 toward 65');
 has(/goal:'bogeyfree'\},`\$\{CHALLENGE_COURSE_NAME\} · the nine`,roundAir\('challenge'\)\);/, 'the Bogey-free nine, on the Challenge Course');
 has(/,roundAir\('event',\{course:ev\.course\.settings\}\)\)/, 'a tour event: its course\'s');
 has(/pick\.course,roundAir\('friend',\{rules:pick\.rules\}\)\);/, 'a friend\'s challenge: the challenger\'s');
 has(/await startRoundOn\(s,group,name,playerAir\('weekly',\{weekSeed:s\.seed\}\)\);/, 'the course of the week: the week\'s bearing');
 has(/mintWind\(settings,fresh,RANGE_WIND\);/, 'the range: none');
 has(/undefined,\s*\{\.\.\.roundAir\('lab',\{lab:overrides\}\),season:overrides\.season\?\?'summer'\}\)/, 'the lab\'s course: what it is handed (and summer unless it names a season)');
 assert.equal((code.match(/mintWind\(settings,round,STEADY_WIND\);setRoundWeather\(settings,'steady'\);/g) || []).length, 2, 'the studio, entered and regrown: 4 toward 65, settled');
 // Endless: the run's air, minted with its weather.
 has(/mintWind\(settings,fresh,air\.wind\);setRoundWeather\(settings,air\.weather\);/);
 // The studio's Wind box is gone.
 assert.ok(!/keys:\['wind','windDirection'\]/.test(code));
 // One place threads the air into the mint; given nothing, the player's own.
 // The season rides beside it (schema 50): the player's pick unless named.
 has(/function startRoundOn\(courseSettings,group,name,\{quiet=false,wind,weather,season=seasonPick\}=\{\}\)/);
 has(/const air=wind===undefined\?playerAir\(\):\{wind,weather\};/);
 has(/buildRoundOn\(courseSettings,group,name,air\.wind,air\.weather,season\)/);
 has(/mintWind\(next,fresh,wind\);\n setRoundWeather\(next,weather\);/);
 // A practice challenge never shows the forecast; a swing puts it away.
 has(/if\(round===fresh&&!challengeStarting\)showForecast\(\);/);
 // A Settled round gets no card (`card` false), only the pause screen's line.
 has(/if\(!f\?\.card\|\|appMode!=='play'\)\{if\(el\)el\.hidden=true;return;\}/);
 has(/\n hideForecast\(\);\n/);
 // The week's best is recorded with its mark.
 has(/recordWeekly\(prof,round\.weekly,score,weeklyMark\(\{weather:settings\.weather,wind:windOf\(settings\)\.wind\}\)\)/);
});

// THE ROUND'S SEASON (schema 50; the owner, 5 December 2026): the player's
// pick reaches every round the way the wind does, the cached world is keyed on
// it, and the studio and the menu's hole are summer whatever was picked.
test('the season is the round\'s: picked, keyed, and summer in the studio and on the menu', () => {
 const has = (re, what) => assert.match(code, re, what);
 has(/const worldKeyFor=s=>JSON\.stringify\(\[[^\n]*roundSeason\(s\.season\)/, 'a world cached from an autumn round is not a summer one');
 has(/next\.season=roundSeason\(season,/, 'buildRoundOn takes the season handed in, never the last round\'s');
 has(/seasonPick=roundSeason\(r\?\.season\);/, 'a stored winter or today loads as summer');
 has(/season:seasonPick\}\)\);\}catch\{\}\};/, 'saved with the rules');
 assert.equal((code.match(/setRoundWeather\(settings,'steady'\);settings\.season='summer';/g) || []).length, 2, 'the studio, entered and regrown');
 has(/\.\.\.roundWind\(\{courseSeed:seed,roundId:'menu'\}\),season:'summer'\}/, 'the menu\'s hole');
 has(/settings\.season=season;/, 'an endless run: the pick, on every hole');
 has(/tryLandscape:k=>startRoundOn\([^\n]*\{season:'summer'\}\)/, 'the owner\'s landscape tour');
});
