import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWorld, ovalRadius, insideOval, fairwayWidth, DEFAULT_COURSE, POND_EDGE_SLOPE} from '../src/course.js';
import {pondForm, pondTight, pondBend, roundRows, POND_FORM, pondShore, pondShoreK, pondShoreStep, pondRow, POND_SHORE, OUTLINE_GLSL} from '../src/outline.js';

// A POND'S FORM (pond-sharp-points, generator 151; outline.js pondForm and pondRound). The owner,
// 19 December 2026, of the pointed pond ends: "Yes round them. And also work on them looking less
// "elliptical "". Three promises are held here on every pond (hole ponds, lakes, creek-end ponds)
// of six courses: no bend of the shore tighter than POND_FORM.floor (2.05 m, the bunkers' floor)
// over a metre or half a metre of it; the outline drawn (512 points, renderer.js), the play test
// (insideOval, which surface() asks) and the world's surface() agree; and the ground the ball and
// the eye meet (the half-metre grid) crosses the water's level at a slope, so its edge does not
// wander through the level (the saw teeth; RESEARCH.md, *Saw teeth on a pond's waterline*).
// Before generator 151, 8 of 13 ponds on five of these courses had a bend under 2.05 m (0.42 m
// the least), and the slope across the outline was 0.019 at its least (prairie BISON hole 7).
const COURSES = [
 ['lowgulf', 'EGRET'], ['parkland', 'FAIRWAY'], ['prairie', 'BISON'], ['mountain', 'FAIRWAY'], ['redwood', 'overhaul'],
 // Every water feature on: lakes and creeks (so a creek may end in a pond), as the fingerprint builds them.
 ['parkland', 'LAKES', {rivers: 1, creeks: 2, water: 60, lakes: 1}],
];
const worlds = COURSES.map(([biome, seed, more]) => ({name: `${biome} ${seed}`, w: generateWorld({...DEFAULT_COURSE, seed, biome, holes: 9, season: 'summer', ...more})}));
const ponds = worlds.flatMap(({name, w}) => w.holes.flatMap((h, i) => h.ponds.map(p => ({name: `${name} hole ${i + 1}${p.large ? ' lake' : p.sink ? ' creek-end' : ''}`, w, h, p}))));
const TAU = Math.PI * 2;
// The least slope, rise over run, the drawn ground keeps across the outline (PLACED: the build's
// least is 0.09 on these courses; 0.08 leaves room for the grid's own wander).
const LEAST_SLOPE = .08;

test('the courses have ponds of every kind to check (else this proves nothing)', () => {
 assert.ok(ponds.length >= 12, `${ponds.length} ponds`);
 assert.ok(ponds.some(q => q.p.large), 'no lake');
 assert.ok(ponds.some(q => !q.p.large && !q.p.sink), 'no hole pond');
});

test('no pond\'s shore bends tighter than the floor over a metre or half a metre of it', () => {
 for (const {name, p} of ponds) {
  const R = pondTight(p);
  assert.ok(R >= POND_FORM.floor, `${name}: tightest bend ${R.toFixed(2)} m`);
 }
});

test('the drawn outline, the outline test and surface() agree', () => {
 const inPoly = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
 for (const {name, w, h, p} of ponds) {
  const P = Array.from({length: 512}, (_, j) => { const q = ovalRadius(p, j / 512 * TAU); return [p.x + q.x, p.z + q.z]; });
  const xs = P.map(v => v[0]), zs = P.map(v => v[1]), cell = .25;
  let drawn = 0, played = 0, both = 0, surf = 0;
  for (let x = Math.min(...xs) - 1; x <= Math.max(...xs) + 1; x += cell) for (let z = Math.min(...zs) - 1; z <= Math.max(...zs) + 1; z += cell) {
   const a = inPoly(P, x, z), o = insideOval(x, z, p);
   if (a !== o) drawn += cell * cell;
   if (o) { played += cell * cell; const q = h.toWorld({x, z}); if (w.surface(q.x, q.z) === 'water') both += cell * cell; }
   else { const q = h.toWorld({x, z}); if (w.surface(q.x, q.z) === 'water' && !w.holes.some(g => g !== h && g.ponds.some(o2 => { const l = g.toLocal(q); return insideOval(l.x, l.z, o2); }))) surf += cell * cell; }
  }
  // The 512-point outline is a polygon: its chords cut the curve by well under a square metre.
  assert.ok(drawn <= 1, `${name}: drawn outline and outline test differ by ${drawn.toFixed(2)} m2`);
  // surface() plays water wherever the outline test does (a tee or green inside a pond's outline
  // would be another fault), and nowhere else but other bodies of water and streams.
  assert.ok(both >= played - 1, `${name}: surface() dry on ${(played - both).toFixed(2)} m2 of the outline's water`);
  assert.ok(surf <= 1 || w.streams?.streams?.length, `${name}: surface() water on ${surf.toFixed(2)} m2 outside the outline`);
 }
});

test('the drawn ground crosses the level at a slope, and stands at most 8 cm over it just inside', () => {
 for (const {name, w, h, p} of ponds) {
  const P = Array.from({length: 1024}, (_, j) => { const q = ovalRadius(p, j / 1024 * TAU); return [p.x + q.x, p.z + q.z]; });
  let least = Infinity, top = [];
  for (let j = 0; j < 1024; j += 8) {
   const a = P[(j + 1023) % 1024], b = P[(j + 1) % 1024], m = P[j], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1;
   let nx = tz / l, nz = -tx / l; if (insideOval(m[0] + nx * .3, m[1] + nz * .3, p)) { nx = -nx; nz = -nz; }
   const at = d => { const q = h.toWorld({x: m[0] + nx * d, z: m[1] + nz * d}); return w.height(q.x, q.z); };
   least = Math.min(least, (at(.25) - at(-.25)) / .5);
   let t = -Infinity; for (let d = -1.2; d <= -.01; d += .05) t = Math.max(t, at(d) - p.level); top.push(t);
  }
  top.sort((x, y) => x - y);
  assert.ok(least >= LEAST_SLOPE, `${name}: slope across the outline ${least.toFixed(3)} at its least`);
  // renderer.js draws a generated pond's sheet POND_SHEET_LIFT (0.1 m) over its level.
  assert.ok(top[Math.floor(top.length * .99)] <= .08, `${name}: drawn ground ${top[Math.floor(top.length * .99)].toFixed(3)} m over the level just inside (the sheet is drawn 10 cm up)`);
 }
 assert.equal(POND_EDGE_SLOPE, .25);
});

// pondForm on its own: a straight fairway edge, the semi-rough's edge 6 m outside it.
const edge = () => 20, anchor = () => 26;
const draw = (strength, gap = 2, more = {}) => pondForm({z: 200, rz: 30, rx: 25, side: 1, gap, variation: [.2, .9, .4, .7], anchor, edge, form: {strength, bend: .8, bay: .7, bayAt: .3}, ...more});

test('the form holds the floor at both strengths shown to the owner and is the same each time', () => {
 for (const s of [0, .5, 1]) {
  const a = draw(s), b = draw(s);
  assert.deepEqual(a, b, `strength ${s}: not repeatable`);
  assert.ok(pondTight({x: a.banks[128].x, ...a}) >= POND_FORM.floor, `strength ${s}`);
 }
 // The two strengths are different shapes.
 const m = draw(.5), d = draw(1);
 assert.ok(m.banks.some((r, j) => Math.abs(r.x - d.banks[j].x) > .5), 'mild and bolder are the same');
});

test('the form brings no new water into play: off the fairway it stays off, a bite covers no more of it', () => {
 // The old lens, from course.js's banksAt (four sizes by smoothsteps at the thirds): its near and
 // far banks, from the fairway's edge, row by row.
 const v = [.2, .9, .4, .7], smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
 const lens = (gap, u) => { const uu = (u + 1) / 2, k = Math.min(2, Math.floor(uu * 3)), t = smooth(uu * 3 - k), size = 25 * (.65 + .65 * (v[k] * (1 - t) + v[k + 1] * t)), s = Math.sqrt(Math.max(0, 1 - u * u)); return {near: 26 + gap + .75 + size * (1 - s) - 20, far: 26 + gap + .75 + size * (1 + s) - 20}; };
 const wet = rows => rows.reduce((a, r) => a + Math.max(0, Math.min(0, r.far) - r.near), 0);
 for (const gap of [8, 2, -9, -14]) {
  const o = draw(1, gap), U = j => j / 128 - 1;
  const now = o.banks.map((b, j) => { const s = Math.sqrt(Math.max(0, 1 - U(j) ** 2)); return {near: b.x - b.rx * s - 20, far: b.x + b.rx * s - 20}; });
  const then = o.banks.map((_, j) => lens(gap, U(j)));
  const nearNow = Math.min(...now.map(r => r.near)), nearThen = Math.min(...then.map(r => r.near));
  if (nearThen >= POND_FORM.playGap) assert.ok(nearNow >= POND_FORM.playGap - 1e-6, `gap ${gap}: ${nearNow.toFixed(2)} m off the fairway`);
  else {
   assert.ok(nearNow >= nearThen - 1e-6, `gap ${gap}: nearest ${nearNow.toFixed(2)} m against the lens's ${nearThen.toFixed(2)}`);
   assert.ok(wet(now) * o.rz <= wet(then) * 30 + 1e-6, `gap ${gap}: ${(wet(now) * o.rz / 128).toFixed(1)} m2 of fairway against ${(wet(then) * 30 / 128).toFixed(1)}`);
  }
 }
});

test('a plain lens rounded as a loop comes back as rows of the same shape', () => {
 const X = new Float64Array(257), G = new Float64Array(257).fill(20);
 const r = roundRows(X, G, 0, 30, .25);
 for (let j = 0; j <= 256; j += 16) {
  const u = j / 128 - 1, want = 20 * Math.sqrt(1 - u * u), got = r.G[j] * Math.sqrt(1 - u * u);
  assert.ok(Math.abs(got - want) < .2 || Math.abs(u) > .97, `row ${j}: half-width ${got.toFixed(2)} against ${want.toFixed(2)}`);
 }
 assert.ok(Math.abs(r.rz - 30) < .1 && Math.abs(r.z) < .05);
 assert.ok(pondBend({x: 0, z: r.z, rz: r.rz, banks: Array.from(r.X, (x, j) => ({x, rx: r.G[j]}))}).tightest > 10);
});

// THE LAND ROUND A POND (outline.js pondShore). The owner, 19 December 2026: "we now have pointed
// edges in the land around the edge of the ponds as well". Each band's outer edge (the cut bank,
// 2.4 m; the brown soil's fade, 4.25 m; the semi-rough brought round the water at the default,
// 7.4 m; the 12 m kept clear of tall grass and blowouts) is a level of pondShore: found by marching
// squares on a 0.3 m grid and walked as pondBend walks a shore. Measured along the line from the
// centre (the old measure) 98 of 102 ponds on 31 courses had a band edge bending tighter than
// 2.05 m, at the rows' two ends; now 4 (one pond, the same on four landscapes, which keeps the old
// measure because no k of its directions leans near enough its shore).
const BANDS = [2.4, 4.25, 7.4, 12], CELL = .3;
function bandBend(p, W) {
 const R = Math.max(...p.banks.map(b => Math.abs(b.x - p.x) + b.rx), p.rz) + W + 3;
 const x0 = p.x - R, z0 = p.z - R, n = Math.ceil(2 * R / CELL) + 1, f = new Float64Array(n * n);
 for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) f[k * n + i] = pondShore(p, x0 + i * CELL, z0 + k * CELL) - W;
 // Marching squares, the longest loop.
 const adj = new Map(), pts = new Map(), at = (i1, k1, i2, k2) => { const a = f[k1 * n + i1], b = f[k2 * n + i2], t = a / (a - b), id = `${i1},${k1},${i2},${k2}`; pts.set(id, [x0 + (i1 + (i2 - i1) * t) * CELL, z0 + (k1 + (k2 - k1) * t) * CELL]); return id; };
 const link = (a, b) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); };
 for (let k = 0; k < n - 1; k++) for (let i = 0; i < n - 1; i++) {
  const s = [f[k * n + i], f[k * n + i + 1], f[(k + 1) * n + i + 1], f[(k + 1) * n + i]].map(v => v < 0), E = [];
  if (s[0] !== s[1]) E.push(at(i, k, i + 1, k)); if (s[1] !== s[2]) E.push(at(i + 1, k, i + 1, k + 1));
  if (s[3] !== s[2]) E.push(at(i, k + 1, i + 1, k + 1)); if (s[0] !== s[3]) E.push(at(i, k, i, k + 1));
  if (E.length === 2) link(E[0], E[1]); else if (E.length === 4) { link(E[0], E[1]); link(E[2], E[3]); }
 }
 const seen = new Set(); let loop = [];
 for (const id of adj.keys()) { if (seen.has(id)) continue; const L = []; let cur = id, prev = null; while (cur && !seen.has(cur)) { seen.add(cur); L.push(pts.get(cur)); const nx = adj.get(cur).find(q => q !== prev && !seen.has(q)); prev = cur; cur = nx; } if (L.length > loop.length) loop = L; }
 // pondBend's walk over the loop, a span of 1 m and of 0.5 m.
 const walk = span => {
  const m0 = loop.length, Lc = [0]; for (let i = 0; i < m0; i++) { const a = loop[i], b = loop[(i + 1) % m0]; Lc.push(Lc[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const total = Lc[m0], m = Math.floor(total / (span / 4)), Q = [];
  for (let k = 0, i = 0; k < m; k++) { const t = k / m * total; while (Lc[i + 1] < t) i++; const a = loop[i], b = loop[(i + 1) % m0], u = (t - Lc[i]) / Math.max(1e-9, Lc[i + 1] - Lc[i]); Q.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
  const dir = Q.map((q, k) => Math.atan2(Q[(k + 1) % m][1] - q[1], Q[(k + 1) % m][0] - q[0]));
  const turn = dir.map((d, k) => { let a = dir[(k + 1) % m] - d; while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; });
  let sum = 0, tight = Infinity; for (let k = 0; k < 4; k++) sum += turn[k];
  for (let k = 0; k < m; k++) { tight = Math.min(tight, span / Math.max(1e-9, Math.abs(sum))); sum += turn[(k + 4) % m] - turn[k]; }
  return tight;
 };
 return Math.min(walk(1), walk(.5));
}

test('every band round every pond bends no tighter than the floor', () => {
 let measured = 0;
 for (const {name, p} of ponds) {
  if (!pondShoreK(p)) continue;
  measured++;
  for (const W of BANDS) { const R = bandBend(p, W); assert.ok(R >= POND_FORM.floor, `${name}: the band ${W} m out bends ${R.toFixed(2)} m`); }
 }
 // On these six courses no pond keeps the old measure.
 assert.equal(measured, ponds.length, `${ponds.length - measured} ponds keep the old measure`);
});

test('the shader takes the same steps (OUTLINE_GLSL pondStepG against pondShoreStep)', () => {
 const js = OUTLINE_GLSL.replace(/\b(?:float|vec2|vec3|vec4) (\w+)\(([^)]*)\)\{/g, (_, name, params) => `function ${name}(${params.replace(/\b(?:float|vec2|vec3|vec4) /g, '')}){`).replace(/\b(?:float|vec2|vec3|vec4) (\w+)=/g, 'let $1=');
 const names = [...OUTLINE_GLSL.matchAll(/\b(?:float|vec2|vec3|vec4) (\w+)\(/g)].map(m => m[1]);
 const vec2 = (x, y) => ({x, y}), vec3 = (x, y, z) => ({x, y, z}), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
 const G = new Function('vec2', 'vec3', 'length', 'atan', 'max', 'sin', 'cos', 'sqrt', 'abs', 'clamp', `${js}\nreturn {${names.join(',')}};`)(vec2, vec3, v => Math.hypot(v.x, v.y), Math.atan2, Math.max, Math.sin, Math.cos, Math.sqrt, Math.abs, clamp);
 let checked = 0;
 for (const {p} of ponds.slice(0, 6)) {
  const k = pondShoreK(p); if (!k) continue;
  for (let i = 0; i < 40; i++) {
   const x = p.x + Math.cos(i) * (p.rz + 6 + i % 9), z = p.z + Math.sin(i * 1.3) * (p.rz + 4), a = Math.atan2(z - p.z, x - p.x), m = 5, r = pondRow(p, p.z + Math.sin(a) * p.rz);
   const want = pondShoreStep(x, z - p.z, p.rz, k, a, m, r.X, r.G, r.dX, r.dG), got = G.pondStepG(vec2(x, z - p.z), p.rz, k, a, m, r.X, r.G, r.dX, r.dG);
   assert.ok(Math.abs(got.x - want[0]) < 1e-9 && Math.abs(got.y - want[1]) < 1e-9); checked++;
  }
 }
 assert.ok(checked > 100);
 assert.equal(POND_SHORE.steps, 4);
});

test('a narrow pond lying across its hole is shorter and wider, its ends round, its water held', () => {
 // Lowcountry EGRET hole 5 (looks2/mild-egret5-above.jpg): at generator 151 as first committed a
 // lens of aspect 2.80 with a 2.29 m end and 1,083 m2 of water, 132.0 m2 of it on the fairway.
 const {w, h, p} = ponds.find(q => q.name === 'lowgulf EGRET hole 5');
 const n = 2048, P = Array.from({length: n}, (_, j) => { const q = ovalRadius(p, j / n * TAU); return [p.x + q.x, p.z + q.z]; });
 let A = 0; for (let j = 0; j < n; j++) { const a = P[j], b = P[(j + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } A = Math.abs(A) / 2;
 assert.ok(Math.abs(A - 1083) / 1083 < .15, `area ${A.toFixed(0)} m2`);
 // Long half against short half (here the rows' length is the short one).
 let lo = Infinity, hi = -Infinity; for (const q of P) { lo = Math.min(lo, q[0]); hi = Math.max(hi, q[0]); }
 assert.ok(p.rz > 12.5 && (hi - lo) / 2 / p.rz < 2.2, `rz ${p.rz.toFixed(1)}, aspect ${((hi - lo) / 2 / p.rz).toFixed(2)}`);
 // Its ends: no bend under 0.28 of its short half-width (aimed at a third, POND_FORM.endShare; it
 // reaches 0.30, 4.41 m of 14.8 m, against 0.20 before).
 assert.ok(pondTight(p) >= .28 * p.rz, `tightest ${pondTight(p).toFixed(2)} m of a ${p.rz.toFixed(1)} m half-width`);
 // Its water on the fairway, on the half-metre grid narrow.mjs reads: no more than before.
 let fw = 0;
 for (let x = p.x - 60; x <= p.x + 60; x += .5) for (let z = p.z - 60; z <= p.z + 60; z += .5) { if (!insideOval(x, z, p)) continue; const s = Math.sign(x - h.center(z)) || 1; if (Math.abs(x - h.center(z)) < fairwayWidth(h, z, 0, s)) fw += .25; }
 assert.ok(fw <= 132, `${fw} m2 of fairway water`);
 assert.ok(POND_FORM.narrow > 1 && POND_FORM.strength === .5 && w);
});
