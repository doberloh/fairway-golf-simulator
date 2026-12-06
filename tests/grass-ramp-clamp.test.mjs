// THE RAMP'S CLAMP (floor.js RAMP_FRAGMENT; RESEARCH.md, *The grass's shimmer*).
// With multisampling a blade's edge pixels are shaded from values carried past
// the triangle, so the ramp's x and y can be a little outside a blade. The
// fragment's own factor, read from its text and evaluated here, must keep the
// colour between the root's and the tip's there -- the 5 December 2026 specks
// were the colour thrown hundreds of times past the tip just past the root.
import test from 'node:test';
import assert from 'node:assert/strict';
import {RAMP_FRAGMENT, rampAt} from '../src/floor.js';

// The factor the fragment multiplies (vColor - vRampRoot) by, as GLSL text.
const factorText = RAMP_FRAGMENT.match(/\(vColor\.rgb-vRampRoot\)\*\((.*)\);/)?.[1];
const glsl = {clamp: (v, a, b) => Math.min(b, Math.max(a, v)), max: Math.max, min: Math.min};
const factorOf = text => new Function('clamp', 'max', 'min', 'vRamp', `return ${text.replace(/([0-9])\.(?![0-9])/g, '$1.0')};`);
// The colour at ramp coordinates (x, K x), every varying carried linearly as
// the rasteriser would carry it past the edge: vColor runs root to tip with x.
const colourAt = (factor, root, tip, x, K) => root.map((r, i) => {
 const vColor = r + (tip[i] - r) * x;
 return r + (vColor - r) * factor(glsl.clamp, glsl.max, glsl.min, {x, y: x * K});
});
const root = [.12, .2, .06], tip = [.3, .42, .12];
const inRange = (c, what) => c.forEach((v, i) => {
 const lo = Math.min(root[i], tip[i]) - 1e-9, hi = Math.max(root[i], tip[i]) + 1e-9;
 assert.ok(v >= lo && v <= hi, `${what}: channel ${i} ${v} outside ${lo}..${hi}`);
});

test('the fragment carries the clamp', () => {
 assert.ok(factorText, 'the ramp factor is found in RAMP_FRAGMENT');
 assert.match(factorText, /clamp\(vRamp\.y,0\.,1\.\)/);
 assert.doesNotMatch(RAMP_FRAGMENT, /min\(1\.,vRamp\.y\)/);
});

test('a little outside a blade the colour stays between root and tip', () => {
 const factor = factorOf(factorText);
 for (const K of [1, 3, 4]) for (const x of [-.2, -.05, -.01, -1e-3, -1e-5, 0, 1e-6, 1.01, 1.1, 1.5]) inRange(colourAt(factor, root, tip, x, K), `K ${K}, x ${x}`);
});

test('inside a blade the colour is the ramp as before (rampAt)', () => {
 const factor = factorOf(factorText);
 for (const K of [1, 3, 4]) for (const x of [.01, .1, .25, .5, 1]) {
  const c = colourAt(factor, root, tip, x, K), want = rampAt(root, tip, x, K);
  c.forEach((v, i) => assert.ok(Math.abs(v - want[i]) < 1e-9, `K ${K}, x ${x}`));
 }
});

test('the old text threw the colour far past the tip just past the root', () => {
 const old = factorOf('min(1.,vRamp.y)/max(vRamp.x,1e-4)'), c = colourAt(old, root, tip, -.05, 4);
 assert.ok(c[1] > tip[1] * 3, 'the fault this guards against reproduces in the old expression');
});
