// ONE HOME FOR AN OUTLINE (src/outline.js; piece 6, part 4, step 2). The
// module must give the old arithmetic exactly (step 2 moves nothing), its
// GLSL twin must say the same thing, and a reach must bound its outline.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {greenEdge, greenOutlineDistance, greenOutlineOffset, greenOutlinePoint, greenReach, greenBend,
 outlineProfile, outlineMetric, outlineInside, outlinePoint, outlineDistance, outlineReach, OUTLINE_GLSL,
 hazardHasShape, hazardBend, HAZARD_SHAPE} from '../src/outline.js';
import {bunkerForm, BUNKER_BEND_FLOOR} from '../src/bunker-form.js';
import {greenRadius, greenDistance, greenPoint, greenOffset, hazardProfile, hazardMetric, ovalRadius, insideOval} from '../src/course.js';
import {bunkerDistance} from '../src/surface-field.js';

// THE OLD LINES, copied verbatim from the source before step 2 (generator
// 143, commit 342fccee: course.js greenRadius, greenDistance's single-green
// tail, greenOffset, greenPoint, hazardProfile, hazardMetric, ovalRadius,
// insideOval; surface-field.js bunkerDistance). Compared with Object.is.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const old = {};
old.greenRadius = function(hole,angle){return (hole.greenSize??17)*(1+(hole.greenWave2??0)*Math.sin(angle*2+hole.phase)+(hole.greenWave3??.075)*Math.sin(angle*3+hole.phase)+(hole.greenWave5??.045)*Math.cos(angle*5));};
old.greenDistance = function(hole,x,z){const c=hole.green??hole.pin,t=hole.greenTurn;let ux=x-c.x,uz=z-c.z;if(t){const cs=Math.cos(t),sn=Math.sin(t),rx=ux*cs+uz*sn;uz=-ux*sn+uz*cs;ux=rx;}const dx=ux/(hole.greenAspect??1.17),dz=uz,angle=Math.atan2(dz,dx);return Math.hypot(dx,dz)-old.greenRadius(hole,angle);};
old.greenOffset = function(hole,a,r){const x=Math.cos(a)*r*(hole.greenAspect??1.17),z=Math.sin(a)*r,t=hole.greenTurn;if(!t)return {x,z};const cs=Math.cos(t),sn=Math.sin(t);return {x:x*cs-z*sn,z:x*sn+z*cs};};
old.greenPoint = function(hole,a,r){const c=hole.green??hole.pin,o=old.greenOffset(hole,a,r);return {x:c.x+o.x,z:c.z+o.z};};
old.hazardProfile = function(o,z){if(!o.banks)return {x:o.x,rx:o.rx};const f=clamp((z-o.z)/o.rz*.5+.5,0,1)*(o.banks.length-1),i=Math.min(o.banks.length-2,Math.floor(f)),t=f-i;return {x:o.banks[i].x+(o.banks[i+1].x-o.banks[i].x)*t,rx:o.banks[i].rx+(o.banks[i+1].rx-o.banks[i].rx)*t};};
old.hazardMetric = function(x,z,o,margin=0){const profile=old.hazardProfile(o,z),nx=(x-profile.x)/(profile.rx+margin),nz=(z-o.z)/(o.rz+margin),a=Math.atan2(nz,nx);return Math.hypot(nx,nz)/(o.banks?1:1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase));};
old.ovalRadius = function(o,a,margin=0){if(o.banks){const z=o.z+Math.sin(a)*(o.rz+margin),p=old.hazardProfile(o,z);return {x:p.x-o.x+Math.cos(a)*(p.rx+margin),z:z-o.z};}return {x:Math.cos(a)*(o.rx+margin)*(1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase)),z:Math.sin(a)*(o.rz+margin)*(1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase))};};
old.insideOval = function(x,z,o,margin=0){return old.hazardMetric(x,z,o,margin)<1;};
old.bunkerDistance = function(x, z, b) {
 const qx = (x - b.x) / b.rx, qz = (z - b.z) / b.rz, a = Math.atan2(qz, qx), q = Math.hypot(qx, qz);
 const edge = 1 + (b.wave2 ?? 0) * Math.sin(a * 2 + b.phase) + (b.wave3 ?? .07) * Math.sin(a * 3 + b.phase);
 return (q - edge) * Math.hypot(x - b.x, z - b.z) / Math.max(q, 1e-4);
};

let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const same = (a, b, what) => assert.ok(Object.is(a, b), `${what}: ${a} against ${b}`);
const samePoint = (a, b, what) => { same(a.x, b.x, `${what} x`); same(a.z, b.z, `${what} z`); };

// Greens as the generator, the range and a built course make them, with the
// fields left out in turn so every default is exercised.
function greens() {
 const out = [];
 for (let k = 0; k < 40; k++) {
  const g = {green: {x: rnd() * 200 - 100, z: rnd() * 400}, pin: {x: 0, z: 0}, phase: rnd() * 6.3,
   greenSize: 10 + rnd() * 8, greenAspect: .95 + rnd() * .38, greenWave2: (rnd() - .5) * .13, greenWave3: .025 + rnd() * .075, greenWave5: .015 + rnd() * .035};
  if (k % 4 === 1) g.greenTurn = (rnd() - .5) * 2;
  if (k % 5 === 2) { delete g.greenWave2; delete g.greenWave3; delete g.greenWave5; }
  if (k % 7 === 3) { delete g.greenSize; delete g.greenAspect; }
  if (k % 6 === 4) { delete g.green; g.pin = {x: rnd() * 50, z: rnd() * 50}; }
  if (k % 9 === 5) Object.assign(g, {greenWave2: 0, greenWave3: 0, greenWave5: 0, greenAspect: 1, greenTurn: 0});
  out.push(g);
 }
 return out;
}
// Bunkers and ponds: ovals with and without waves, and banked ponds.
function hazards() {
 const out = [];
 for (let k = 0; k < 40; k++) {
  const o = {x: rnd() * 200 - 100, z: rnd() * 400, rx: 4 + rnd() * 30, rz: 5 + rnd() * 60, phase: rnd() * 6.3, wave2: (rnd() - .5) * .1, wave3: .025 + rnd() * .08};
  if (k % 4 === 1) { delete o.wave2; delete o.wave3; }
  if (k % 3 === 2) {
   const n = 257, bend = (rnd() - .5) * 20, base = o.rx;
   o.banks = Array.from({length: n}, (_, j) => { const t = j / (n - 1) * 2 - 1; return {x: o.x + bend * (1 - t * t), rx: base * Math.sqrt(Math.max(.05, 1 - t * t)) + 1}; });
  }
  out.push(o);
 }
 return out;
}

test('the greens give the old arithmetic exactly', () => {
 for (const g of greens()) {
  const c = g.green ?? g.pin;
  for (let i = 0; i < 64; i++) {
   const a = i / 64 * Math.PI * 2 - Math.PI, r = 5 + rnd() * 20;
   same(greenEdge(g, a), old.greenRadius(g, a), 'greenEdge');
   same(greenRadius(g, a), old.greenRadius(g, a), 'greenRadius');
   samePoint(greenOutlineOffset(g, a, r), old.greenOffset(g, a, r), 'greenOffset');
   samePoint(greenOffset(g, a, r), old.greenOffset(g, a, r), 'course greenOffset');
   samePoint(greenOutlinePoint(g, a, r), old.greenPoint(g, a, r), 'greenPoint');
   samePoint(greenPoint(g, a, r), old.greenPoint(g, a, r), 'course greenPoint');
   const x = c.x + (rnd() * 2 - 1) * 40, z = c.z + (rnd() * 2 - 1) * 40;
   same(greenOutlineDistance(g, x, z), old.greenDistance(g, x, z), 'greenOutlineDistance');
   same(greenDistance(g, x, z), old.greenDistance(g, x, z), 'course greenDistance');
  }
 }
});

test('the hazards give the old arithmetic exactly', () => {
 for (const o of hazards()) {
  for (let i = 0; i < 64; i++) {
   const a = i / 64 * Math.PI * 2 - Math.PI, m = [0, 1.5, -.5, 4][i % 4];
   const x = o.x + (rnd() * 2 - 1) * (o.rx * 2 + 10), z = o.z + (rnd() * 2 - 1) * (o.rz * 2 + 10);
   samePoint(outlineProfile(o, z), old.hazardProfile(o, z), 'outlineProfile');
   samePoint(hazardProfile(o, z), old.hazardProfile(o, z), 'course hazardProfile');
   same(outlineMetric(o, x, z, m), old.hazardMetric(x, z, o, m), 'outlineMetric');
   same(hazardMetric(x, z, o, m), old.hazardMetric(x, z, o, m), 'course hazardMetric');
   same(hazardMetric(x, z, o), old.hazardMetric(x, z, o), 'course hazardMetric, no margin');
   same(outlineInside(o, x, z, m), old.insideOval(x, z, o, m), 'outlineInside');
   same(insideOval(x, z, o, m), old.insideOval(x, z, o, m), 'course insideOval');
   samePoint(outlinePoint(o, a, m), old.ovalRadius(o, a, m), 'outlinePoint');
   samePoint(ovalRadius(o, a, m), old.ovalRadius(o, a, m), 'course ovalRadius');
   samePoint(ovalRadius(o, a), old.ovalRadius(o, a), 'course ovalRadius, no margin');
   if (!o.banks) {
    same(outlineDistance(o, x, z), old.bunkerDistance(x, z, o), 'outlineDistance');
    same(bunkerDistance(x, z, o), old.bunkerDistance(x, z, o), 'surface-field bunkerDistance');
   }
  }
 }
});

test('a few values pinned', () => {
 const g = {green: {x: 3, z: 200}, phase: 1.1, greenSize: 14, greenAspect: 1.2, greenWave2: .03, greenWave3: .05, greenWave5: .02};
 assert.equal(greenEdge(g, 0), 14 * (1 + .03 * Math.sin(1.1) + .05 * Math.sin(1.1) + .02));
 assert.equal(greenOutlineDistance(g, 3, 200 + 20), 20 - greenEdge(g, Math.PI / 2));
 const b = {x: 0, z: 0, rx: 6, rz: 9, phase: 0, wave2: 0, wave3: 0};
 assert.equal(outlineMetric(b, 6, 0), 1);
 assert.equal(outlineMetric(b, 0, 4.5), .5);
 assert.equal(outlineDistance(b, 12, 0), 6);
 assert.deepEqual(outlinePoint(b, 0, 1), {x: 7, z: 0});
});

test('a reach bounds every point of its outline', () => {
 for (const g of greens()) {
  const R = greenReach(g);
  for (let i = 0; i < 360; i++) {
   const a = i / 360 * Math.PI * 2, o = greenOutlineOffset(g, a, greenEdge(g, a));
   assert.ok(Math.hypot(o.x, o.z) <= R + 1e-9, `green reach ${R} at ${a}`);
  }
 }
 for (const o of hazards()) for (const m of [0, 2]) {
  const R = outlineReach(o, m);
  for (let i = 0; i < 360; i++) {
   const p = outlinePoint(o, i / 360 * Math.PI * 2, m);
   assert.ok(Math.hypot(p.x, p.z) <= R + 1e-9, `hazard reach ${R}`);
  }
 }
});

test('every outline is star-shaped from its centre: one crossing a ray', () => {
 for (const o of hazards()) {
  if (o.banks) continue; // a banked pond is z-monotone (its own rows), checked by its readers
  for (let i = 0; i < 90; i++) {
   const a = i / 90 * Math.PI * 2;
   let crossings = 0, prev = true;
   for (let s = 1; s <= 400; s++) {
    const t = s / 400 * outlineReach(o) * 1.2, inside = outlineInside(o, o.x + Math.cos(a) * t, o.z + Math.sin(a) * t);
    if (inside !== prev) crossings++;
    prev = inside;
   }
   assert.equal(crossings, 1, `ray ${a.toFixed(2)}`);
  }
 }
 for (const g of greens()) {
  const c = g.green ?? g.pin;
  for (let i = 0; i < 90; i++) {
   const a = i / 90 * Math.PI * 2;
   let crossings = 0, prev = true;
   for (let s = 1; s <= 400; s++) {
    const t = s / 400 * greenReach(g) * 1.2, inside = greenOutlineDistance(g, c.x + Math.cos(a) * t, c.z + Math.sin(a) * t) < 0;
    if (inside !== prev) crossings++;
    prev = inside;
   }
   assert.equal(crossings, 1, `green ray ${a.toFixed(2)}`);
  }
 }
});

// THE GLSL TWIN, evaluated in JS: function headers and declarations lose their
// types, vec2/vec3 become plain objects, and atan/length/max/sin/cos map to
// Math. Its arithmetic is then compared with the CPU's over a grid.
function glslFunctions() {
 let js = OUTLINE_GLSL
  .replace(/\b(?:float|vec2|vec3|vec4) (\w+)\(([^)]*)\)\{/g, (_, name, params) => `function ${name}(${params.replace(/\b(?:float|vec2|vec3|vec4) /g, '')}){`)
  .replace(/\b(?:float|vec2|vec3|vec4) (\w+)=/g, 'let $1=');
 const names = [...OUTLINE_GLSL.matchAll(/\b(?:float|vec2|vec3|vec4) (\w+)\(/g)].map(m => m[1]);
 const vec2 = (x, y) => ({x, y}), vec3 = (x, y, z) => ({x, y, z}), length = v => Math.hypot(v.x, v.y), atan = (y, x) => Math.atan2(y, x);
 const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
 return new Function('vec2', 'vec3', 'length', 'atan', 'max', 'sin', 'cos', 'sqrt', 'abs', 'clamp', `${js}\nreturn {${names.join(',')}};`)(vec2, vec3, length, atan, Math.max, Math.sin, Math.cos, Math.sqrt, Math.abs, clamp);
}

// Greens with a kind (step 3b): one of each, turned, with every new term.
function formGreens() {
 const base = {green: {x: 3, z: -2}, greenSize: 12.5, phase: .9, greenTurn: .37};
 return [
  {...base, greenKind: 'oval', greenAspect: 1.2, greenWave2: .03, greenWave3: .05, greenWave5: .03, greenWave4: 0, greenArc: 0, greenBayAngle: 0, greenBayDepth: 0},
  {...base, greenKind: 'kidney', greenAspect: 1.3, greenWave2: 0, greenWave3: .03, greenWave5: .015, greenWave4: 0, greenArc: .025, greenBayAngle: Math.PI / 2, greenBayDepth: .12},
  {...base, greenKind: 'boomerang', greenAspect: 1 / 1.55, greenWave2: 0, greenWave3: .02, greenWave5: .01, greenWave4: 0, greenArc: -.045, greenBayAngle: Math.PI, greenBayDepth: .05, greenTurn: 0},
  {...base, greenKind: 'squared', greenAspect: 1.1, greenWave2: .01, greenWave3: .02, greenWave5: .004, greenWave4: -.07, greenArc: 0, greenBayAngle: 0, greenBayDepth: 0},
 ];
}

test('a green with a kind: the twin agrees, the centre is inside, every ray crosses once, metres all round', () => {
 const G = glslFunctions();
 for (const g of formGreens()) {
  const w = {x: g.greenWave2, y: g.greenWave3, z: g.greenWave5}, s = {x: g.greenArc, y: g.greenWave4, z: g.greenBayAngle, w: g.greenBayDepth};
  for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) {
   const x = g.green.x + i * 1.7 + .01, z = g.green.z + j * 1.7 + .01;
   const gpu = G.greenFormDistG({x: x - g.green.x, y: z - g.green.z}, g.greenTurn, g.greenSize, g.greenAspect, g.phase, w, s);
   assert.ok(Math.abs(gpu - greenOutlineDistance(g, x, z)) < 1e-9, `${g.greenKind} at ${i},${j}`);
  }
  assert.ok(greenOutlineDistance(g, g.green.x, g.green.z) < -5, `${g.greenKind}: the centre is well inside`);
  assert.equal(greenBend(g).star, true, g.greenKind);
  for (let i = 0; i < 72; i++) {
   const a = i * Math.PI / 36; let crossings = 0, prev = greenOutlineDistance(g, g.green.x, g.green.z);
   for (let r = .2; r < 50; r += .2) { const d = greenOutlineDistance(g, g.green.x + Math.cos(a) * r, g.green.z + Math.sin(a) * r); if ((d < 0) !== (prev < 0)) crossings++; prev = d; }
   assert.equal(crossings, 1, `${g.greenKind} ray ${i}`);
  }
  // The edge's own points read zero; a point 2 m out along the normal reads 2 m to 5%.
  for (let i = 0; i < 90; i++) {
   const a = i * Math.PI / 45, p = greenOutlinePoint(g, a, greenEdge(g, a)), q = greenOutlinePoint(g, a + 1e-5, greenEdge(g, a + 1e-5));
   assert.ok(Math.abs(greenOutlineDistance(g, p.x, p.z)) < 1e-6, `${g.greenKind}: edge point ${i}`);
   let nx = q.z - p.z, nz = -(q.x - p.x); const l = Math.hypot(nx, nz); nx /= l; nz /= l;
   if (nx * (p.x - g.green.x) + nz * (p.z - g.green.z) < 0) { nx = -nx; nz = -nz; }
   const d = greenOutlineDistance(g, p.x + nx * 2, p.z + nz * 2);
   assert.ok(Math.abs(d - 2) < .1, `${g.greenKind}: 2 m out reads ${d.toFixed(3)}`);
  }
 }
});

test('the shader twin says what the CPU says, over a grid', () => {
 assert.doesNotMatch(OUTLINE_GLSL, /`/, 'no backtick inside the shader text');
 const G = glslFunctions();
 for (const name of ['greenEdgeG', 'greenDistG', 'hazardEdgeG', 'hazardDistG']) assert.equal(typeof G[name], 'function', name);
 for (const g of greens()) {
  if (!g.green) continue;
  const w = {x: g.greenWave2 ?? 0, y: g.greenWave3 ?? .075, z: g.greenWave5 ?? .045};
  for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) {
   const x = g.green.x + i * 1.7, z = g.green.z + j * 1.7;
   const gpu = G.greenDistG({x: x - g.green.x, y: z - g.green.z}, g.greenTurn ?? 0, g.greenSize ?? 17, g.greenAspect ?? 1.17, g.phase, w);
   assert.ok(Math.abs(gpu - greenOutlineDistance(g, x, z)) < 1e-9, `green at ${i},${j}`);
  }
 }
 for (const o of hazards()) {
  if (o.banks) continue;
  for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) {
   const x = o.x + i * o.rx / 8, z = o.z + j * o.rz / 8, q = {x: (x - o.x) / o.rx, y: (z - o.z) / o.rz};
   const edge = G.hazardEdgeG(q, o.phase, o.wave2 ?? 0, o.wave3 ?? .07);
   const gpu = G.hazardDistG(q, edge, Math.hypot(x - o.x, z - o.z));
   assert.ok(Math.abs(gpu - outlineDistance(o, x, z)) < 1e-9, `hazard at ${i},${j}`);
  }
 }
});

// Bunkers of a kind (piece 6, part 4, step 4): every kind, turned and bent, from bunker-form.js.
function shapedBunkers() {
 const out = [];
 for (const kind of ['pot', 'oval', 'crescent', 'finger', 'waste']) for (let k = 0; k < 6; k++) {
  const greenSide = kind === 'crescent' || k % 2 === 0;
  const b = {x: rnd() * 100 - 50, z: rnd() * 300, rx: 4.5 + rnd() * 5.5, rz: 5 + rnd() * 9, phase: rnd() * 6.28, wave2: (rnd() - .5) * .2, wave3: .05 + rnd() * .2, greenSide};
  out.push(bunkerForm(b, {mix: {[kind]: 1}, greenSide, turn: rnd() * 6.28 - 3.14, greenDist: 18 + rnd() * 14, shape: 30 + rnd() * 70, rand: rnd}));
 }
 return out;
}

test('a bunker of a kind: twin, edge, bend floor, star shape and the Phone skip bound', () => {
 const G = glslFunctions();
 for (const o of shapedBunkers()) {
  assert.ok(hazardHasShape(o), o.kind);
  const m = hazardBend(o, 1440);
  assert.ok(m.tightest >= BUNKER_BEND_FLOOR - .05 && m.star, `${o.kind}: tightest bend ${m.tightest.toFixed(2)} m, star ${m.star}`);
  const sh = {x: Math.cos(o.turn || 0), y: Math.sin(o.turn || 0), z: o.bend ?? 0, w: o.wave4 ?? 0};
  const W = Math.abs(o.wave2) + Math.abs(o.wave3) + Math.abs(sh.w), R = outlineReach(o);
  const bound = Math.max(o.rx, o.rz) * (1 + Math.abs(o.wave2) + Math.abs(o.wave3) + HAZARD_SHAPE.w4max + HAZARD_SHAPE.sagmax) + 1;
  for (let j = -24; j <= 24; j++) for (let i = -24; i <= 24; i++) {
   const x = o.x + i * R / 10, z = o.z + j * R / 10;
   const u = G.hazardFrameG({x: x - o.x, y: z - o.z}, o.rx, W, sh), q = {x: u.x / o.rx, y: u.y / o.rz};
   const gpu = G.hazardDistG(q, G.hazardEdge4G(q, o.phase, o.wave2, o.wave3, sh.w), length2(u)), cpu = outlineDistance(o, x, z);
   assert.ok(Math.abs(gpu - cpu) < 1e-9, `${o.kind} at ${i},${j}: ${gpu} against ${cpu}`);
   if (i || j) assert.equal(cpu < 0, outlineInside(o, x, z), `${o.kind} inside at ${i},${j}`);
   // The Phone skip: past its bound, nothing a bunker paints (to 0.35 m out) reaches the pixel.
   if (Math.hypot(x - o.x, z - o.z) > bound) assert.ok(cpu > .35, `${o.kind}: ${cpu.toFixed(2)} m past the skip bound`);
  }
  for (let i = 0; i < 72; i++) {
   const e = outlinePoint(o, i * Math.PI / 36);
   assert.ok(Math.abs(outlineMetric(o, o.x + e.x, o.z + e.z) - 1) < 1e-9, `${o.kind}: edge point ${i}`);
   assert.ok(Math.hypot(e.x, e.z) <= R + 1e-9, `${o.kind}: edge point ${i} past the reach`);
  }
 }
});
const length2 = v => Math.hypot(v.x, v.y);

test('the ground shader reads its outlines from the twin, and water skips the wave', () => {
 const src = fs.readFileSync(new URL('../src/ground.js', import.meta.url), 'utf8');
 assert.ok(src.includes('${OUTLINE_GLSL}'), 'the twin is in the ground shader');
 // A green with a kind (pin texel z marked -1) takes the metric twin; every other the old call, untouched.
 assert.match(src, /float greenD=holeTexel\(10\.,row\)\.z<0\.\?greenFormDistG\(p-cup,holeTexel\(10\.,row\)\.w,cupInfo\.z,cupInfo\.w,info\.y,outline\.yzw,holeTexel\(\$\{HOLE_ATLAS\.shapes\+12\}\.,row\)\):greenDistG\(p-cup,holeTexel\(10\.,row\)\.w,cupInfo\.z,cupInfo\.w,info\.y,outline\.yzw\);/, 'the hole\'s green');
 assert.match(src, /greenD=min\(greenD,greenDistG\(p-ga\.xy,0\.,ga\.z,ga\.w,gb\.w,gb\.xyz\)\);/, 'the range\'s other greens, unturned');
 assert.match(src, /float edge=1\.;if\(meta\.y<=\.5\)edge=hazardEdgeG\(q,meta\.x,meta\.z,meta\.w\);float hd=hazardDistG\(q,edge,length\(p-hz\.xy\)\);/, 'a pond takes edge 1 without the wave\'s trigonometry');
 assert.doesNotMatch(src, /sin\(atan\(q\.y,q\.x\)\*2\./, 'no inline copy of the bunker\'s wave left');
});
