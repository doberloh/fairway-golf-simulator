// THE WIND IN EVERYTHING THAT IS NOT GRASS (textures.js windMaterial `body`,
// piece 2, 5 December 2026; the owner: "It kinda looks like you are on an acid
// trip. Not that the wind is moving the trees."). The grass is not part of it:
// every grass caller's shader text is pinned, character for character, to
// what the build before wrote (tests/fixtures/wind-grass-shaders.json, taken
// from 0d189005's textures.js before the change). The trees, shrubs, flowers,
// heath and ferns take the body path; the sticks are drawn still. Numbers
// checked in plain JavaScript mirroring the shader's own formula.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {windMaterial} from '../src/textures.js';
import {BODY_SWAY, bodySwayOf} from '../src/view-wind.js';

const view = {foliageTime: {value: 0}, breeze: {value: 1}, windVec: {value: new T.Vector2(0, 1)}, sway: {value: 1}};
const compiled = material => {
 const shader = {vertexShader: T.ShaderLib.toon.vertexShader, fragmentShader: T.ShaderLib.toon.fragmentShader, uniforms: {}};
 material.onBeforeCompile(shader, null);
 return shader;
};
const PINNED = JSON.parse(readFileSync(new URL('./fixtures/wind-grass-shaders.json', import.meta.url), 'utf8'));
const vegetation = readFileSync(new URL('../src/vegetation.js', import.meta.url), 'utf8');

test('the grass\'s wind is the build before\'s to the character', () => {
 assert.equal(Object.keys(PINNED).length, 4);
 for (const [name, {args, key, vertexShader}] of Object.entries(PINNED)) {
  const m = windMaterial(new T.MeshToonMaterial({color: '#ffffff'}), view, ...args);
  assert.equal(m.customProgramCacheKey(), key, `${name}: the program key`);
  assert.equal(compiled(m).vertexShader, vertexShader, `${name}: the shader text`);
 }
 // And the grass callers in vegetation.js still pass those arguments.
 assert.equal((vegetation.match(/view,\.3,true\)/g) || []).length, 3, 'colonies, native stands, carpet at .3');
 assert.equal((vegetation.match(/view,\.22,true\)/g) || []).length, 1, 'the nearby blades at .22');
 assert.equal((vegetation.match(/view,4,false,true,true,false,!!painted\)\)/g) || []).length, 1, 'the long-grass models, as they were');
});

test('everything else that moves takes the body path; the sticks are still', () => {
 const bodies = vegetation.match(/\{body:true(,unit:[.0-9]+)?\}/g) || [];
 assert.equal(bodies.length, 7, 'model trees and shrubs, procedural bark and leaf, round flowers, model flowers, ferns, heath');
 assert.ok(vegetation.includes(',view,0,true),true)'), 'the sticks at strength 0');
 const body = compiled(windMaterial(new T.MeshToonMaterial({color: '#ffffff'}), view, 1, false, true, true, false, true, {body: true})).vertexShader;
 const tree = windMaterial(new T.MeshToonMaterial({color: '#ffffff'}), view, 1, false, true, true, false, true, {body: true});
 assert.equal(tree.customProgramCacheKey(), 'breeze-body-v2-1-1-true-false');
 // The literal the haze, the fades and the sinking patch against.
 assert.ok(body.includes('mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;'));
 // No rustle wave, one octave of gust, no pow.
 assert.ok(!body.includes('7.3') && !body.includes('rustle'), 'the old rustle is gone');
 assert.equal((body.match(/gustNoise\(vec2\(/g) || []).length, 1, 'one octave of gust');
 assert.ok(!body.includes('pow('));
 assert.ok(!/attribute float flex/.test(body), 'flex is not read');
 // The bark: no flutter.
 const bark = compiled(windMaterial(new T.MeshToonMaterial({color: '#ffffff'}), view, 1, false, true, false, true, false, {body: true})).vertexShader;
 assert.equal((bark.match(/sin\(/g) || []).length, 2, 'the bark sways and does not flutter');
 assert.equal((body.match(/sin\(/g) || []).length, 3);
 assert.ok(bark.includes('attribute vec4 treeRoot;') && bark.includes('treeRoot.w'));
 // A frond is measured on its own .26.
 const fern = windMaterial(new T.MeshToonMaterial({color: '#ffffff'}), view, 2, false, true, true, false, false, {body: true, unit: .26});
 assert.ok(compiled(fern).vertexShader.includes('length(instanceMatrix[1].xyz)*0.260'));
 // Still: no gust work at all, the literal kept.
 const stick = windMaterial(new T.MeshToonMaterial({color: '#ffffff'}), view, 0, true);
 const sv = compiled(stick).vertexShader;
 assert.equal(stick.customProgramCacheKey(), 'breeze-still');
 assert.ok(!sv.includes('gustNoise') && !sv.includes('foliageTime'));
 assert.ok(sv.includes('mvPosition=instanceMatrix*mvPosition;') && sv.includes('mvPosition=modelViewMatrix*mvPosition;'));
});

// The shader's lean, written out (textures.js body): the share of the plant's
// height its top leans by along the wind.
const lean = ({mph, gust, rock, limb = 0, strength = 1}) => {
 const breeze = .55 + .07 * mph, w = Math.min(1, Math.max(0, (breeze - .55) * .8929)), a = w * Math.sqrt(w);
 const L = strength * .0085 * a, calm = .3 + .7 * gust;
 return L * (1 + 1.2 * gust + .35 * calm * rock) * (1 + .2 * limb * limb);
};
const flutter = ({mph, gust, H, strength = 1}) => {
 const breeze = .55 + .07 * mph, w = Math.min(1, Math.max(0, (breeze - .55) * .8929)), a = w * Math.sqrt(w);
 return Math.min(.03 * H * strength, .026 * a) * (.4 + .6 * gust);
};

test('nothing moves at No wind; Light is calm; Strong never looks like a storm', () => {
 for (const gust of [0, .5, 1]) for (const rock of [-1, 0, 1]) {
  assert.equal(lean({mph: 0, gust, rock, limb: 1}), 0);
  assert.equal(flutter({mph: 0, gust, H: 15}), 0);
 }
 // Light, no gust: about a tenth of a percent of the height.
 assert.ok(Math.abs(lean({mph: 4, gust: 0, rock: 0}) - .00106) < .00002);
 assert.ok(lean({mph: 4, gust: 1, rock: 1, limb: 1}) < .0033, 'Light at its gustiest: a third of a percent');
 // Strong at its peak: 2.2% on the trunk, 2.6% at an outer spray.
 assert.ok(Math.abs(lean({mph: 16, gust: 1, rock: 1}) - .0217) < .0002);
 assert.ok(lean({mph: 16, gust: 1, rock: 1, limb: 1}) < .0265);
 // Past Strong it holds (the level is capped at 16 mph).
 assert.equal(lean({mph: 25, gust: 1, rock: 1, limb: 1}), lean({mph: 16, gust: 1, rock: 1, limb: 1}));
 // The flutter: at most 2.6 cm, and never more than 3% of a small plant.
 assert.ok(Math.abs(flutter({mph: 16, gust: 1, H: 20}) - .026) < 1e-9);
 assert.ok(flutter({mph: 16, gust: 1, H: .4}) <= .012 + 1e-9);
 assert.ok(flutter({mph: 4, gust: 1, H: 20}) < .004);
 // Rising with the wind.
 const steps = [0, 4, 10, 16].map(mph => lean({mph, gust: .5, rock: 0}));
 for (let i = 1; i < steps.length; i++) assert.ok(steps[i] > steps[i - 1]);
});

// THE BODY'S SWAY ON TOP (5 December 2026; the owner: "The trees are not
// moving enough IMO."). The shader's added line, written out: the along-wind
// swing at a rock of `rock` (.62 s1 + .38 s2, -1..1) and the crosswind swing
// at `yaw` (s1 - s2, -2..2), with the uniform from view-wind.js bodySwayOf.
const swayAt = ({mph, gust, rock = 0, yaw = 0, limb = 0, strength = 1, H = 1, look = 1}) => {
 const [x, calm, cross] = bodySwayOf(mph), A = H * look * strength * x * (calm + (1 - calm) * gust);
 return {along: A * rock * (1 + .2 * limb * limb), across: A * cross * yaw};
};
// Peak to peak along the wind at the trunk's top, metres: the lean's own rock
// and the sway together, between gusts (gust 0) and in a full gust (1).
const travel = (mph, gust, H, strength) => 2 * (H * lean({mph, gust, rock: 1, strength}) - H * lean({mph, gust, rock: 0, strength}) + swayAt({mph, gust, rock: 1, H, strength}).along);

test('the sway is one uniform: the shader has the insert and no new root or power', () => {
 const view2 = {...view, bodySway: {value: new T.Vector3(...bodySwayOf(10))}};
 const m = windMaterial(new T.MeshToonMaterial({color: '#ffffff'}), view2, 1, false, true, true, false, true, {body: true}), s = compiled(m);
 assert.equal(s.uniforms.bodySway, view2.bodySway, 'the view\'s one uniform object');
 assert.ok(s.vertexShader.includes('uniform vec3 bodySway;'));
 assert.ok(s.vertexShader.includes('float bodyA=H*sway*1.000*bodySway.x*(bodySway.y+(1.-bodySway.y)*gust);rel.xz+=(windVec*((.62*s1+.38*s2)*(1.+.2*limb))+across*(bodySway.z*(s1-s2)))*(bodyA*shape);'));
 assert.equal((s.vertexShader.match(/sqrt\(/g) || []).length, 3, 'the lean\'s two roots and inversesqrt, as before: none added');
 assert.ok(!s.vertexShader.includes('pow('));
 // A view without the uniform (the builder's pictures, a test) draws it still.
 const bare = compiled(windMaterial(new T.MeshToonMaterial({color: '#ffffff'}), view, 1, false, true, true, false, true, {body: true}));
 assert.equal(bare.uniforms.bodySway.value.x, 0);
 // The numbers live in one place.
 assert.deepEqual(BODY_SWAY, {k: .015, calm: .5, cross: .4});
});

test('the sway: nothing at No wind; Light and Medium as the design says', () => {
 // Zero at No wind, every gust and phase, and on any plant.
 assert.deepEqual(bodySwayOf(0), [0, .5, .2]);
 assert.equal(bodySwayOf(undefined)[0], 0);
 for (const gust of [0, .5, 1]) for (const rock of [-1, 1]) for (const yaw of [-2, 2]) {
  const s = swayAt({mph: 0, gust, rock, yaw, limb: 1, H: 60});
  assert.ok(s.along === 0 && s.across === 0, 'it moves at No wind');
 }
 // The sway alone on a 15 m broadleaf, peak to peak, between gusts and in one.
 const pp = (mph, gust, H = 15, strength = 1) => 2 * swayAt({mph, gust, rock: 1, H, strength}).along;
 const near = (a, b, tol = .0005) => Math.abs(a - b) < tol;
 assert.ok(near(pp(4, 0), .1125) && near(pp(4, 1), .225), 'Light 11 to 22 cm');
 assert.ok(near(pp(10, 0), .1779) && near(pp(10, 1), .3557), 'Medium 18 to 36 cm');
 assert.ok(near(pp(16, 0), .225) && near(pp(16, 1), .45), 'Strong 22 to 45 cm');
 // Capped at Strong, rising with the wind.
 assert.equal(pp(25, 1), pp(16, 1));
 assert.ok(pp(4, .5) < pp(10, .5) && pp(10, .5) < pp(16, .5));
 // Crosswind .4 of the along-wind swing at its widest.
 assert.ok(near(2 * swayAt({mph: 10, gust: 1, yaw: 2, H: 15}).across, .4 * pp(10, 1), 1e-9));
 // With the lean's own rock, the whole back and forth at the trunk's top.
 assert.ok(near(travel(4, 0, 15, 1), .1158) && near(travel(4, 1, 15, 1), .2361));
 assert.ok(near(travel(10, 0, 15, 1), .1911) && near(travel(10, 1, 15, 1), .3999));
 // Strong at its peak, lean and sway together: under 4% of the height on the
 // trunk, under 4.5% at an outer spray -- leaning, not blown over.
 const peak = (limb = 0) => lean({mph: 16, gust: 1, rock: 1, limb}) + swayAt({mph: 16, gust: 1, rock: 1, limb, H: 1}).along;
 assert.ok(near(peak(), .0367, .0002), 'Strong peak 3.7% of the height');
 assert.ok(peak(1) < .045);
 // The Graphics look at 0 stills it as it stills the lean.
 assert.equal(swayAt({mph: 16, gust: 1, rock: 1, H: 15, look: 0}).along, 0);
});
