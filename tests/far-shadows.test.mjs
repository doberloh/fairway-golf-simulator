// FAR SHADOWS SOFTEN, NEAR ONES STAY CRISP (piece 2 of the 1.0 work, step B4;
// src/far-shadows.js).
//
// The curves first (the ease, the reach fade, the lift with the eye's height,
// the overview), then the text: CSM's sun line found once in three's real
// chunks and made one per cascade, the nearest verbatim; the spot lights
// (floodlights) untouched; B3's scaling still finding its token after it;
// and the ground program in every combination of the two B4 switches with
// GREENS_LIT_CODE, with and without cascades: without USE_CSM the text is
// the build before's to the character whatever the switches. The text of the
// commit before is compared to the byte by docs/studies/fairway-1-0/
// p2-far-shadows/before-text.mjs (local; it needs git).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from 'three';
import {CSMShader} from 'three/examples/jsm/csm/CSMShader.js';
import * as F from '../src/far-shadows.js';
import {thinGroundShadow, SHADOW_TOKEN} from '../src/greens-lit.js';
import {skipDarkPointLights} from '../src/light-skip.js';
import {generateWorld} from '../src/course.js';
import * as G from '../src/ground.js';

const {FAR_SHADOW, FAR_SHADOW_PICK, REACH_FADE, EYE_LIFT, easeKeep, reachKeep, liftFor, farShadowFrame, farKeep,
 farShadowsIn, farShadowKey, CSM_SUN_LINE, EASE_TERM, STEEP_TERM, STEEP_EDGES, farShadowPars, cascadeLines, farLightsText} = F;
const worlds = {};
const world = key => worlds[key] ??= generateWorld({seed: 'FAR-SHADOWS', biome: key, holes: 9});

// ---- The switches ----

test('the switches: one tap on, the ease on at A (the owner, 4 December 2026), the fallback constant at the plan\'s 1', () => {
 assert.equal(F.FAR_SHADOW_EASE, true);
 assert.equal(F.FAR_CASCADE_ONE_TAP, true);
 assert.equal(F.ONE_TAP_FROM, 1);
 assert.equal(FAR_SHADOW_PICK, 'A');
 assert.deepEqual({...FAR_SHADOW.A}, {start: 120, end: 600, keep: .5, reach: 1});
 assert.deepEqual({...FAR_SHADOW.B}, {start: 200, end: 800, keep: .7, reach: 1});
 assert.equal(REACH_FADE, .8);
 assert.equal(EYE_LIFT, 4);
 // The steep-face fade (piece 6, 9 December 2026: the Badlands' striped faces).
 assert.equal(F.STEEP_FACE_FADE, true);
 assert.deepEqual([...STEEP_EDGES], [.6, .85]);
});

// ---- The steep-face fade ----

test('the steep-face fade: its exact text, no sun in it, whole on ground flatter than about 32 degrees, none on a wall', () => {
 assert.equal(STEEP_TERM, ' * smoothstep( 0.60, 0.85, normalize( groundNormal ).y )');
 assert.ok(!/directLight|geometryNormal|uniform/.test(STEEP_TERM), 'the slope alone: no sun, no new uniform');
 // The factor as the shader works it, for a slope in degrees.
 const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
 const factor = deg => ss(STEEP_EDGES[0], STEEP_EDGES[1], Math.cos(deg * Math.PI / 180));
 // Flat and gentle ground (where the tree shadows lie): exactly 1.
 for (let deg = 0; deg <= 31.5; deg += .25) assert.equal(factor(deg), 1, `slope ${deg}`);
 // A formation's wall: no middle or far cascade shadow at all.
 for (let deg = 53.2; deg <= 90; deg += .5) assert.equal(factor(deg), 0, `slope ${deg}`);
 // Between, monotone.
 let was = 1;
 for (let deg = 31.5; deg <= 53.2; deg += .1) { const f = factor(deg); assert.ok(f <= was + 1e-12); was = f; }
});

// ---- The curves ----

test('the ease: exactly 1 to its start, its keep from its end, monotone, no step', () => {
 for (const k of ['A', 'B']) {
  const s = FAR_SHADOW[k];
  for (let d = 0; d <= s.start; d += .25) assert.equal(easeKeep(d, s), 1, `${k}: not whole at ${d} m`);
  for (let d = s.end; d <= 5000; d += 5) assert.equal(easeKeep(d, s), s.keep, `${k}: not ${s.keep} at ${d} m`);
  let was = 1;
  for (let d = 0; d <= 1500; d += .5) {
   const e = easeKeep(d, s);
   assert.ok(e <= was + 1e-15, `${k}: rises at ${d} m`);
   // The steepest a smoothstep gets is 1.5 / width: never a step.
   assert.ok(was - e <= .5 * (1 - s.keep) * 1.5 / (s.end - s.start) + 1e-12, `${k}: a step at ${d} m`);
   was = e;
  }
 }
 // Worked exactly. The plan's hand figures were A .96 at 200 m, .84 at 300, .63 at 450 (exactly .616), and
 // B .96 at 300, .85 at 450, .74 at 600: B's were too low, it keeps .98, .89 and .78 there.
 const r = (d, k) => Math.round(easeKeep(d, FAR_SHADOW[k]) * 100) / 100;
 assert.deepEqual([r(200, 'A'), r(300, 'A'), r(450, 'A')], [.96, .84, .62]);
 assert.deepEqual([r(300, 'B'), r(450, 'B'), r(600, 'B')], [.98, .89, .78]);
 // Off: exactly 1 at every distance.
 for (let d = 0; d <= 5000; d += 7) assert.equal(easeKeep(d, FAR_SHADOW.off), 1);
});

test('the reach fade: 1 to the last 20% of the reach, 0 at CSM\'s cut, no step; off is 1', () => {
 for (const k of ['A', 'B']) {
  for (let t = 0; t <= REACH_FADE; t += .001) assert.equal(reachKeep(t, FAR_SHADOW[k]), 1);
  assert.equal(reachKeep(1, FAR_SHADOW[k]), 0);
  let was = 1;
  for (let t = REACH_FADE; t <= 1.0001; t += .0005) { const v = reachKeep(t, FAR_SHADOW[k]); assert.ok(v <= was && was - v <= .0005 * 1.5 / .2 + 1e-12, `${k}: a step at ${t}`); was = v; }
 }
 for (let t = 0; t <= 1.2; t += .01) assert.equal(reachKeep(t, FAR_SHADOW.off), 1);
});

test('the lift: start and end move out together with the eye, start always below end; the overview keeps the strength whole', () => {
 for (const pick of ['A', 'B', 'off']) {
  const s = FAR_SHADOW[pick];
  for (let eye = -5; eye <= 2000; eye += .5) {
   const [a, b, keep, reach] = farShadowFrame({eye, pick});
   assert.ok(a < b, `${pick}: start ${a} not below end ${b} at ${eye} m up`);
   assert.ok(a >= s.start && b - a === s.end - s.start, `${pick}: the span moved at ${eye} m`);
   assert.equal(keep, s.keep); assert.equal(reach, s.reach);
   const o = farShadowFrame({eye, pick, overview: true});
   assert.equal(o[2], 1, 'the overview eases nothing'); assert.equal(o[3], 0, 'the overview has no reach fade either: its camera puts the whole course inside it');
   assert.equal(farKeep(5000, .95, o), 1, 'so the overview\'s shadows are exactly today\'s at any distance and depth');
  }
 }
 // The plan's figures: the play camera (9 m up) does not move A; 85 m up A runs 340 to 820 m; 250 m up 1000 to 1480 m.
 assert.deepEqual(farShadowFrame({eye: 9}).slice(0, 2), [120, 600]);
 assert.deepEqual(farShadowFrame({eye: 85}).slice(0, 2), [340, 820]);
 assert.deepEqual(farShadowFrame({eye: 250}).slice(0, 2), [1000, 1480]);
 assert.equal(liftFor(NaN), 0); assert.equal(liftFor(-3), 0);
 // An unknown pick falls back to the module's.
 assert.deepEqual(farShadowFrame({pick: 'nope'}), farShadowFrame({}));
});

test('the factor the shader works is ease x reach; off is exactly 1 everywhere', () => {
 const fr = farShadowFrame({eye: 2, pick: 'A'});
 for (let d = 0; d <= 4000; d += 37) for (const t of [0, .5, .85, .95, 1]) assert.equal(farKeep(d, t, fr), easeKeep(d, FAR_SHADOW.A) * reachKeep(t, FAR_SHADOW.A));
 const off = farShadowFrame({eye: 2, pick: 'off'});
 for (let d = 0; d <= 4000; d += 13) for (let t = 0; t <= 1; t += .05) assert.equal(farKeep(d, t, off), 1);
});

test('the one gap in "near is untouched": the nearest cascade is cut by view depth, the ease runs on distance', () => {
 // The play camera's view: 53 degrees tall (renderer.js), 16:9. At a screen
 // corner a pixel at the nearest cascade's end (100 m of depth) is this far:
 const tv = Math.tan(26.5 * Math.PI / 180), th = tv * 16 / 9, corner = 100 * Math.sqrt(1 + tv * tv + th * th);
 assert.ok(corner > 140 && corner < 145, `corner ${corner}`);
 // Under A the middle cascade's first pixel there keeps this much: a step of
 // under half a percent at the 100 m seam in the corners, none under B.
 const stepA = 1 - easeKeep(corner, FAR_SHADOW.A), stepB = 1 - easeKeep(corner, FAR_SHADOW.B);
 assert.ok(stepA > 0 && stepA < .005, `A steps ${stepA}`);
 assert.equal(stepB, 0);
});

// ---- The text against three's real chunks ----

const stock = T.ShaderChunk.lights_fragment_begin, csm = CSMShader.lights_fragment_begin, csmSkip = skipDarkPointLights(csm);
const COMBOS = [];
for (const ease of [false, true]) for (const tap of [false, true]) for (const from of [1, 2]) for (const steep of [false, true]) if (ease || tap || steep) if (tap || from === 1) COMBOS.push({ease, tap, from, steep});
const count = (t, a) => t.split(a).length - 1;

// A tiny preprocessor for the block B4 writes: which line each unrolled
// cascade keeps (three's unroller writes the index as a literal first).
function liveLine(text, i) {
 const lines = text.split('\n'), out = [], stack = [];
 const cond = c => { const m = /\(\s*UNROLLED_LOOP_INDEX\s*(==|<)\s*(\d+)\s*\)/.exec(c); assert.ok(m, `unexpected condition ${c}`); return m[1] === '==' ? i === +m[2] : i < +m[2]; };
 for (const l of lines) {
  const t = l.trim();
  if (/^#if \( UNROLLED_LOOP_INDEX/.test(t)) { const on = cond(t); stack.push({on, taken: on}); continue; }
  if (stack.length && /^#elif/.test(t)) { const s = stack.at(-1); s.on = !s.taken && cond(t); s.taken ||= s.on; continue; }
  if (stack.length && t === '#else') { const s = stack.at(-1); s.on = !s.taken; s.taken = true; continue; }
  if (stack.length && t === '#endif') { stack.pop(); continue; }
  if (stack.length && stack.every(s => s.on)) out.push(l);
 }
 return out;
}

test('CSM\'s sun line is there once in its real chunk, with and without the dark-light skip, and never in three\'s stock one', () => {
 assert.equal(count(csm, CSM_SUN_LINE), 1);
 assert.equal(count(csmSkip, CSM_SUN_LINE), 1);
 assert.equal(count(stock, CSM_SUN_LINE), 0);
 for (const c of COMBOS) assert.throws(() => farLightsText(stock, c.ease, c.tap, c.from, c.steep), /not found once/);
 assert.throws(() => farLightsText(csm + csm, true, false, 1), /not found once/);
 assert.equal(farLightsText(csm, false, false, 1, false), csm, 'all off: the chunk as it was');
 assert.equal(farShadowPars(false, false), '');
});

test('every combination: the nearest cascade keeps three\'s line verbatim, nothing else in the chunk moves, the floodlights untouched', () => {
 for (const chunk of [csm, csmSkip]) for (const c of COMBOS) {
  const name = JSON.stringify(c), out = farLightsText(chunk, c.ease, c.tap, c.from, c.steep), want = cascadeLines(c.ease, c.tap, c.from, c.steep);
  // Which line each cascade runs.
  const start = out.indexOf('\n#if ( UNROLLED_LOOP_INDEX'), end = out.indexOf('#endif\n', start) + 7;
  assert.ok(start > 0 && end > start, `${name}: the block`);
  for (let i = 0; i < 3; i++) assert.deepEqual(liveLine(out.slice(start, end), i), [want[i]], `${name}: cascade ${i}`);
  assert.equal(want[0], CSM_SUN_LINE, `${name}: the nearest is three's own`);
  assert.equal(want[1].includes('sunOneTap('), c.tap && c.from === 1, `${name}: the middle cascade's taps`);
  assert.equal(want[2].includes('sunOneTap('), c.tap, `${name}: the far cascade's taps`);
  for (const l of want.slice(1)) assert.equal(l.includes(EASE_TERM), c.ease, `${name}: the ease`);
  // The steep-face fade: in the middle and far cascades' lines when on, never in the nearest's.
  assert.ok(!want[0].includes('groundNormal'), `${name}: the nearest cascade has no steep fade`);
  for (const l of want.slice(1)) assert.equal(l.includes(STEEP_TERM), c.steep, `${name}: the steep fade`);
  // Undo the block: the chunk as it was, to the character.
  assert.equal(out.slice(0, start) + CSM_SUN_LINE + out.slice(end), chunk, `${name}: more than the one line moved`);
  // The spot lights' (floodlights') lines and the light-skip marker are untouched.
  assert.equal(count(out, 'spotLightShadow.shadowIntensity'), count(chunk, 'spotLightShadow.shadowIntensity'));
  assert.equal(count(out, 'getShadow( spotShadowMap[ i ]'), count(chunk, 'getShadow( spotShadowMap[ i ]'));
  assert.equal(count(out, '/* fairway: a dark point light is skipped */'), count(chunk, '/* fairway: a dark point light is skipped */'));
  // B3 after B4: its token in the fade branch, in every copy of the line, and in the no-CSM branch.
  const copies = new Set(want).size, thin = thinGroundShadow(out);
  assert.equal(count(thin, SHADOW_TOKEN + '*groundKeep'), 2 + copies, `${name}: B3's scaling`);
  if (c.ease) assert.ok(thin.includes(SHADOW_TOKEN + '*groundKeep' + EASE_TERM), `${name}: the two multiply`);
  if (c.steep) assert.ok(thin.includes(SHADOW_TOKEN + '*groundKeep' + (c.ease ? EASE_TERM : '') + STEEP_TERM), `${name}: B3's token, the ease, then the steep fade`);
 }
});

test('the declarations: after three\'s shadow chunk, three\'s getShadow never redefined, guarded to cascades, every name new', async () => {
 for (const [ease, tap] of [[true, false], [false, true], [true, true]]) {
  const p = farShadowPars(ease, tap);
  assert.ok(p.startsWith('\n#if defined( USE_SHADOWMAP ) && defined( USE_CSM ) && NUM_DIR_LIGHT_SHADOWS > 0\n') && p.endsWith('#endif\n'));
  assert.ok(!/float\s+getShadow\s*\(/.test(p), 'three\'s getShadow redefined');
  assert.equal(p.includes('uniform vec4 sunFarEase;'), ease);
  assert.equal(p.includes('float sunOneTap('), tap);
  if (tap) assert.ok(p.includes('#define sunOneTap getShadow'), 'a basic or VSM map still compiles');
  // The ease has no early return and no branch: off is keep 1 and reach 0.
  if (ease) assert.ok(!/\bif\s*\(/.test(p.slice(p.indexOf('sunFarKeep'), p.indexOf('}', p.indexOf('sunFarKeep')))));
 }
 // None of the new names is in the ground's program of the build before
 // (the far forest already owns `farReach`, which is why the uniform is `sunFarEase`).
 const {s} = programOf(await groundWith({lit: true}), world('parkland'), {csm: true});
 for (const word of ['sunFarEase', 'sunFarKeep', 'sunOneTap']) assert.ok(!s.fragmentShader.includes(word), word);
 for (const word of ['sunFarEase', 'sunFarKeep', 'sunOneTap']) assert.ok(!T.ShaderChunk.shadowmap_pars_fragment.includes(word) && !csm.includes(word), word);
});

test('the program key and the gate: only with cascades and a switch on', () => {
 assert.equal(farShadowsIn({USE_CSM: 1}), true, 'committed: one tap on');
 assert.equal(farShadowsIn({}), false, 'committed: nothing without cascades');
 assert.equal(farShadowsIn({USE_CSM: 1}, false, false, false), false, 'all off: nothing');
 assert.equal(farShadowKey(), '-farET1S', 'the committed suffix');
 assert.equal(farShadowsIn({USE_CSM: 1}, true, false, false), true);
 assert.equal(farShadowsIn({USE_CSM: 1}, false, true, false), true);
 assert.equal(farShadowsIn({USE_CSM: 1}, false, false, true), true, 'the steep fade alone');
 assert.equal(farShadowsIn({}, true, true, true), false);
 assert.equal(farShadowsIn(undefined, true, true, true), false);
 assert.equal(farShadowKey(true, false, 1, false), '-farE');
 assert.equal(farShadowKey(true, true, 1, false), '-farET1');
 assert.equal(farShadowKey(false, true, 2, false), '-farT2');
 assert.equal(farShadowKey(false, false, 1, true), '-farS');
});

// ---- The ground program, every combination ----

const SRC = new URL('../src/', import.meta.url);
// ground.js with GREENS_LIT_CODE as asked, importing a copy of far-shadows.js
// with its switches as asked (tests/switched-off.mjs's way, two files).
async function groundWith({ease = false, tap = false, from = 1, steep = false, lit = false}) {
 const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fairway-far-'));
 const flip = (text, a, b) => { assert.equal(text.split(a).length, 2, `"${a}" not once`); return text.replace(a, b); };
 // Each constant set from whatever its committed value is.
 const set = (text, re, line) => { assert.equal((text.match(new RegExp(re.source, 'gm')) || []).length, 1, `${re} not once`); return text.replace(new RegExp(re.source, 'm'), line); };
 let far = fs.readFileSync(new URL('far-shadows.js', SRC), 'utf8');
 far = set(far, /^export const FAR_SHADOW_EASE = (true|false);$/, `export const FAR_SHADOW_EASE = ${ease};`);
 far = set(far, /^export const FAR_CASCADE_ONE_TAP = (true|false);$/, `export const FAR_CASCADE_ONE_TAP = ${tap};`);
 far = set(far, /^export const ONE_TAP_FROM = \d;$/, `export const ONE_TAP_FROM = ${from};`);
 far = set(far, /^export const STEEP_FACE_FADE = (true|false);$/, `export const STEEP_FACE_FADE = ${steep};`);
 const farAt = path.join(dir, 'far-shadows.js'); fs.writeFileSync(farAt, far);
 let g = fs.readFileSync(new URL('ground.js', SRC), 'utf8');
 g = flip(g, "from './far-shadows.js'", `from '${pathToFileURL(farAt).href}'`);
 g = set(g, /^export const GREENS_LIT_CODE=(true|false);$/, `export const GREENS_LIT_CODE=${lit};`);
 g = g.replace(/(from\s+|import\()'\.\/([^']+)'/g, (_, head, rel) => `${head}'${new URL(rel, SRC).href}'`)
  .replace(/(from\s+|import\()'(three[^']*)'/g, (_, head, bare) => `${head}'${import.meta.resolve(bare)}'`);
 const at = path.join(dir, 'ground.js'); fs.writeFileSync(at, g);
 try { return await import(pathToFileURL(at).href); } finally { fs.rmSync(dir, {recursive: true, force: true}); }
}
// The ground's program as three hands it over; `csm` as CSM's setupMaterial
// leaves it (the define on the material, CSM's chunk in three's place with
// the dark-light skip in it); `chunk` alone: CSM's chunk installed but no
// define (a High to Low change: CSM never puts three's chunk back).
function programOf(mod, w, {csm: withCsm = false, chunk = withCsm} = {}) {
 const N = w.holes.length, b = w.bio;
 const view = {world: w, holeAtlas: {image: {data: new Float32Array(N * mod.HOLE_ATLAS.width * 4)}}, bankAtlas: {image: {data: new Float32Array(512 * N * 4 * 4)}}, resources: [], quality: {}};
 const m = mod.groundMaterial(view, {rough: b.rough, semi: b.semi, fairway: b.fairway, fringe: b.fringe, green: b.green, sand: b.sand});
 if (withCsm) { m.defines = m.defines || {}; m.defines.USE_CSM = 1; m.defines.CSM_CASCADES = 3; }
 const s = {vertexShader: T.ShaderLib.toon.vertexShader, fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}};
 const was = T.ShaderChunk.lights_fragment_begin;
 if (chunk) T.ShaderChunk.lights_fragment_begin = csmSkip;
 try { m.onBeforeCompile(s, null); } finally { T.ShaderChunk.lights_fragment_begin = was; }
 return {m, s, key: m.customProgramCacheKey()};
}
const samplers = t => [...t.matchAll(/uniform\s+sampler2D\w*\s+([^;]+);/g)].reduce((n, x) => n + x[1].split(',').length, 0);

test('the ground: without cascades every combination is the build before\'s text, key and uniforms; with them, exactly the planned additions', async () => {
 const w = world('parkland');
 for (const lit of [false, true]) {
  const base = await groundWith({lit});
  const offPlain = programOf(base, w), offCsm = programOf(base, w, {csm: true}), offChunk = programOf(base, w, {chunk: true});
  assert.equal(offCsm.key, offPlain.key, `B3 ${lit}: the key moved with nothing on`);
  for (const c of COMBOS) {
   const name = `B3 ${lit ? 'on' : 'off'}, ${JSON.stringify(c)}`, mod = await groundWith({...c, lit});
   // Phone, Low, Medium: nothing of B4, to the character.
   for (const [label, ref, opts] of [['no cascades', offPlain, {}], ['CSM\'s chunk left installed, no define', offChunk, {chunk: true}]]) {
    const p = programOf(mod, w, opts);
    assert.equal(p.s.fragmentShader, ref.s.fragmentShader, `${name}, ${label}: the fragment moved`);
    assert.equal(p.s.vertexShader, ref.s.vertexShader, `${name}, ${label}: the vertex moved`);
    assert.equal(p.key, ref.key, `${name}, ${label}: the key moved`);
    assert.deepEqual(Object.keys(p.s.uniforms).sort(), Object.keys(ref.s.uniforms).sort(), `${name}, ${label}: the uniforms`);
   }
   // High, Ultra: the lights block, the declarations, the uniform, the key.
   const on = programOf(mod, w, {csm: true});
   assert.equal(on.s.vertexShader, offCsm.s.vertexShader, `${name}: the vertex moved`);
   assert.equal(on.key, offCsm.key + farShadowKey(c.ease, c.tap, c.from, c.steep), `${name}: the key`);
   let lights = farLightsText(csmSkip, c.ease, c.tap, c.from, c.steep);
   if (lit) lights = thinGroundShadow(lights);
   const offLights = lit ? thinGroundShadow(csmSkip) : '#include <lights_fragment_begin>';
   let back = on.s.fragmentShader;
   assert.equal(count(back, lights), 1, `${name}: the lights block`);
   back = back.split(lights).join(offLights);
   const pars = farShadowPars(c.ease, c.tap);
   assert.equal(count(back, '#include <shadowmap_pars_fragment>' + pars), 1, `${name}: the declarations' place`);
   back = back.split('#include <shadowmap_pars_fragment>' + pars).join('#include <shadowmap_pars_fragment>');
   assert.equal(back, offCsm.s.fragmentShader, `${name}: more than the planned additions`);
   assert.ok(on.s.fragmentShader.indexOf('#include <shadowmap_pars_fragment>') < on.s.fragmentShader.indexOf('void main()'), 'declared at global scope');
   const added = Object.keys(on.s.uniforms).filter(k => !(k in offCsm.s.uniforms));
   assert.deepEqual(added, c.ease ? ['sunFarEase'] : [], `${name}: the uniforms added`);
   if (c.ease) { assert.equal(on.s.uniforms.sunFarEase, on.m.userData.farShadow); assert.deepEqual(on.m.userData.farShadow.value.toArray(), farShadowFrame({pick: 'off'})); }
   assert.equal(samplers(on.s.fragmentShader), samplers(offCsm.s.fragmentShader), `${name}: a new sampler`);
  }
 }
});

test('the real ground.js as committed (B3 on, one tap on, the ease on at A): no B4 without cascades, the one tap and the ease with them', async () => {
 const before = await groundWith({lit: true}), w = world('dresort');
 for (const opts of [{}, {chunk: true}]) {
  const {m, s, key} = programOf(G, w, opts), ref = programOf(before, w, opts);
  for (const word of ['sunFarEase', 'sunFarKeep', 'sunOneTap']) assert.ok(!s.fragmentShader.includes(word), `${word} ${JSON.stringify(opts)}`);
  assert.equal(s.fragmentShader, ref.s.fragmentShader, `${JSON.stringify(opts)}: not the text with B4 off`);
  assert.equal(key, 'continuous-cartoon-ground-v89');
  // The holder is made for every ground (the cascades are set up later);
  // without them no program is handed it, and renderer.js never writes it.
  assert.equal(s.uniforms.sunFarEase, undefined, `${JSON.stringify(opts)}: no ease uniform without cascades`);
  assert.deepEqual(m.userData.farShadow.value.toArray(), farShadowFrame({pick: 'off'}));
 }
 const {m, s, key} = programOf(G, w, {csm: true});
 assert.equal(key, 'continuous-cartoon-ground-v89-farET1S');
 // The steep fade's one name is in scope: ground.js's varying, declared before main.
 const fs0 = s.fragmentShader, main0 = fs0.indexOf('void main()');
 assert.ok(/varying vec3 groundPoint;varying vec3 groundNormal;/.test(fs0.slice(0, main0)), 'groundNormal declared at global scope');
 const block = fs0.slice(fs0.indexOf('\n#if ( UNROLLED_LOOP_INDEX'));
 // Cascades 1 and 2 only.
 const end = block.indexOf('#endif\n') + 7;
 assert.ok(!liveLine(block.slice(0, end), 0)[0].includes(STEEP_TERM), 'the nearest cascade: no steep fade');
 for (const i of [1, 2]) assert.ok(liveLine(block.slice(0, end), i)[0].includes(STEEP_TERM), `cascade ${i}: the steep fade`);
 assert.equal(s.uniforms.sunFarEase, m.userData.farShadow, 'the ease uniform is the one renderer.js writes');
 assert.deepEqual(m.userData.farShadow.value.toArray(), farShadowFrame({pick: 'off'}), 'whole until the first frame writes it');
 assert.ok(s.fragmentShader.includes('float sunOneTap(') && s.fragmentShader.includes('sunFarKeep'));
 assert.equal(count(s.fragmentShader, thinGroundShadow(farLightsText(csmSkip, true, true, 1))), 1, 'one tap and the ease, then B3');
});
