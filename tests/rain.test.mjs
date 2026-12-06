// THE SHOWER'S STREAKS (rain.js, piece 2 step C2, 4 December 2026), built in
// Node without a card: no rain draws nothing, rain draws the count rain-look.js
// gives, the overview draws none, the warm-up draws one invisible streak, and
// the mesh is kept out of the sun mask, the shadows and the cull.
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRain} from '../src/rain.js';
import {RAIN_POOL, streakCount, streakAlpha} from '../src/rain-look.js';

const state = over => ({rain: 1, tier: 'high', pick: 'steady', mode: 'player', eye: {x: 10, y: 2, z: -40}, forward: {x: 0, y: 0, z: 1}, time: 12.5, wind: 8, windDirection: 220, colour: {r: .4, g: .42, b: .45}, width: 2560, height: 1440, pixelRatio: 1, ...over});

test('built with the whole pool, nothing drawn until it rains', () => {
 const r = makeRain({seed: 42});
 assert.equal(r.mesh.geometry.attributes.seed.count, RAIN_POOL);
 assert.equal(r.mesh.geometry.instanceCount, 0);
 assert.equal(r.mesh.visible, false);
 for (const k of ['noSunMask', 'noCull']) assert.equal(r.mesh.userData[k], true);
 assert.equal(r.mesh.castShadow, false); assert.equal(r.mesh.frustumCulled, false);
 assert.equal(r.mesh.material.customProgramCacheKey(), 'fairway-rain-v1');
 // Drawn from both sides: the quad's winding on screen depends on the streak's direction.
 assert.equal(r.mesh.material.side, 2);
 r.dispose();
});

test('no rain: nothing drawn; rain: the count rain-look.js gives; the overview: none', () => {
 const r = makeRain({seed: 1});
 r.update(state({rain: 0}));
 assert.equal(r.mesh.visible, false); assert.equal(r.mesh.geometry.instanceCount, 0);
 for (const [tier, rain, pick] of [['high', 1, 'steady'], ['phone', .4, 'fine'], ['ultra', 1, 'heavy']]) {
  r.update(state({tier, rain, pick}));
  assert.equal(r.mesh.geometry.instanceCount, streakCount(tier, rain, pick));
  assert.equal(r.mesh.visible, true);
  assert.equal(r.mesh.material.uniforms.rainAlpha.value, streakAlpha(rain, pick));
 }
 r.update(state({mode: 'overview'}));
 assert.equal(r.mesh.visible, false);
 const u = r.mesh.material.uniforms;
 r.update(state({pixelRatio: 2}));
 assert.ok([u.rainCentre, u.rainShift, u.rainFall, u.rainEye].every(v => [v.value.x, v.value.y, v.value.z].every(Number.isFinite)));
 assert.ok(u.rainWidth.value > 2);
 r.dispose();
});

test('the warm-up: one streak, fully transparent, then nothing', () => {
 const r = makeRain();
 r.warm(true);
 assert.equal(r.mesh.geometry.instanceCount, 1); assert.equal(r.mesh.visible, true); assert.equal(r.mesh.material.uniforms.rainAlpha.value, 0);
 r.warm(false);
 assert.equal(r.mesh.geometry.instanceCount, 0); assert.equal(r.mesh.visible, false);
 r.dispose();
});

// The renderer's wiring, read as text (Node cannot run the view).
const src = (await import('node:fs')).readFileSync(new URL('../src/renderer.js', import.meta.url), 'utf8');
const body = name => { const i = src.indexOf('\n ' + name + '('); assert.ok(i > 0, name); const j = src.indexOf('\n }', i); return src.slice(i, j); };

test('a steady round builds no rain: makeRain only in prepareRain, prepareRain only behind rainAhead or past weatherRain\'s return', () => {
 const calls = [...src.matchAll(/makeRain\(/g)].map(m => m.index);
 const prep = src.indexOf('\n prepareRain(late=false){');
 assert.equal(calls.length, 1); assert.ok(calls[0] > prep && calls[0] < prep + body('prepareRain').length + 1);
 const uses = [...src.matchAll(/this\.prepareRain\(/g)].map(m => src.slice(Math.max(0, m.index - 40), m.index + 22));
 assert.equal(uses.length, 2, uses.join(' | '));
 assert.ok(uses.some(u => u.includes('if(this.rainAhead)this.prepareRain()')), 'ready, behind rainAhead');
 const rain = body('weatherRain');
 assert.ok(rain.indexOf('this.prepareRain(true)') > rain.indexOf('if(this.rainNow===0&&goal===0)return;'), 'the late build only past the return');
});

test('weatherRain and weatherRainDraw return at once on a steady round', () => {
 const rain = body('weatherRain').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//'));
 assert.ok(rain[1].startsWith('const look=this.weatherMemo?.look,goal=this.timed&&this.weatherHold&&look?look.rain:0;'));
 assert.equal(rain[2], 'if(this.rainNow===0&&goal===0)return;');
 const draw = body('weatherRainDraw').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//'));
 assert.equal(draw[1], 'const rain=this.rain;if(!rain||this.readying)return;');
});

test('the fog closes after the tier writes it and before the far plane follows; the streaks just before the frame is drawn', () => {
 const fogLine = src.indexOf('this.scene.fog.far=over?fog.overviewFar:fog.far;'), call = src.indexOf('this.weatherRain(dt);'), far = src.indexOf('const far=Math.max(1500,this.scene.fog.far*1.05);');
 assert.ok(fogLine > 0 && call > fogLine && far > call);
 const draw = src.indexOf('this.weatherRainDraw();'), main = src.indexOf('this.renderer.render(this.scene,this.camera);this.frameWork.mainMs');
 assert.ok(draw > 0 && main > draw && src.indexOf('this.bloom?.begin(this.renderer);', draw) < main);
});

test('the rain is kept out of the ponds\' photographs and their compile, and the water\'s program is unchanged', () => {
 const probe = body('probeCapture');
 assert.ok(probe.includes('if(this.rain)this.rain.mesh.visible=false;') && probe.includes('if(this.rain)this.rain.mesh.visible=rainShown;'));
 const ready = body('async ready');
 assert.ok(ready.indexOf('if(this.rain)this.rain.mesh.visible=false;') < ready.indexOf('this.asProbe('));
 assert.ok(ready.indexOf('this.settleRain();') > ready.indexOf('this.drawEverythingOnce();'));
 // The paws' uniform is made once, outside the callback, and its cache key is as before.
 const water = body('dressWater');
 assert.ok(water.includes('shader.uniforms.pawK=pawK;') && !water.includes('shader.uniforms.pawK={value'));
 assert.ok(water.includes("material.customProgramCacheKey=()=>'fairway-water-v29-'+kind+(calm?'-calm':'');"));
 // Every water value the shower moves is put back from its base.
 const wet = body('rainOnWater');
 for (const s of ['this.waterChop.value=b.chop', 'mirror.value=b.mirror', 'u.pawK.value=u.pawBase', 'this.rainWaterBase=null']) assert.ok(wet.includes(s), s);
});

test('the same seed lays the same rain on every copy', () => {
 const a = makeRain({seed: 9}).mesh.geometry.attributes.seed.array, b = makeRain({seed: 9}).mesh.geometry.attributes.seed.array;
 assert.deepEqual(a.slice(0, 64), b.slice(0, 64));
 assert.ok(a.every(v => v >= 0 && v < 1));
});
