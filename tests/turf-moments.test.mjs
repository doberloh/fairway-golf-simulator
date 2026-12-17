// THE SHOT'S MOMENTS ON TURF (piece 5, part 2a; src/shot-moments.js): a ball
// landing on grass, the green and the loose grounds; sandy waste as sand; the
// divot an iron or a wedge takes (bits, soil and one flying pelt), torn grass
// from the rough, bits and dust from hardpan; what never throws anything (a
// path, rock, the cup's own contacts); the lighter tiers' halves. Every number
// is PLACED; these hold the table as written, so a tuning is a deliberate edit
// here too. Part 1's sand and water: tests/sand-water-moments.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {strikeMoment, contactMoment, peltOf, peltAt, bitColour, ironOrWedge, shadeColour, shadeOf, lifeOf, MOMENTS, GRAVITY, GRASS, DEEP, LOOSE} from '../src/shot-moments.js';
import {cupSim, CUP, CUP_RADIUS, BALL_RADIUS} from '../src/cup.js';

const mid = () => .5, top = () => 1 - 1e-12, low = () => 0;
const RAD = Math.PI / 180;
const upOf = p => Math.atan2(p.vy, Math.hypot(p.vx, p.vz)) / RAD;
const speedOf = p => Math.hypot(p.vx, p.vy, p.vz);
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`);
const PIN = {x: 0, z: 100};
const land = (what, speed, o = {}) => contactMoment({what, speed, x: 5, z: 80, ...o.at}, {rng: mid, pin: PIN, ...o});

test('a grass landing: 5 m/s or more, clamp(10 + 1 x speed, 12, 40) bits all round, no dust, only with the pin given', () => {
 for (const what of GRASS) {
  assert.equal(contactMoment({what, speed: 30, x: 5, z: 80}), null, `${what} with no pin: nothing (the cup cannot be ruled out)`);
  assert.equal(land(what, 4.99), null);
  const m = land(what, 10);
  assert.equal(m.kind, 'turf-land'); assert.equal(m.surface, what); assert.equal(m.tint, what);
  assert.equal(m.deep, false); assert.equal(m.dust.length, 0); assert.equal(m.pelt, null); assert.equal(m.grains.length, 20);
  // Part 2c: drawn larger than the divot's bits (shot-visuals DOT_METRES.turf, 0.11 m).
  assert.equal(m.dot, .15); assert.equal(m.seenPx, 7);
 }
 for (const [speed, n] of [[5, 15], [2.9, null], [3, null], [1, null], [30, 40], [60, 40]]) {
  const m = land('fairway', speed);
  assert.equal(m ? m.grains.length : null, n, `speed ${speed}`);
 }
 // The clamp's lower end, 12: above the 5 m/s threshold the formula already
 // gives 15, so it is held as written rather than reached.
 assert.equal(MOMENTS.turfLand.bitsMin, 12);
});

test('a grass landing\'s bits: 45 to 80 degrees up, 1.6 to min(5.5, 1.6 + 0.2 x speed) m/s, 1.2 s at most, fading over 0.15 s, puff bits', () => {
 const lo = land('fairway', 10, {rng: low}).grains[0];
 near(upOf(lo), 45, 1e-6); near(speedOf(lo), 1.6, 1e-9);
 const hi = land('fairway', 10, {rng: top}).grains[0];
 near(upOf(hi), 80, 1e-6); near(speedOf(hi), 1.6 + 10 * .2, 1e-6);
 near(speedOf(land('fairway', 40, {rng: top}).grains[0]), 5.5, 1e-6);
 for (const g of land('fairway', 40, {rng: top}).grains) { assert.ok(g.life <= 1.2); assert.equal(g.fade, .15); assert.equal(g.tone, 'puff'); assert.ok(g.shade); }
 // Why (part 2c): at 0.15 s after the lab's 15 m/s landing, with the bits
 // at the middle of their draws, every bit is still in the air and whole.
 const mids = land('fairway', 15).grains;
 for (const g of mids) { assert.ok(g.life > .3, `alive past 0.15 s with its fade (${g.life})`); }
 // The slowest, lowest bit (the floor of both draws) is still alive at 0.15 s.
 assert.ok(land('fairway', 15, {rng: low}).grains[0].life > .15);
});

test('rough, native and heather: a quarter more bits (part 2c: no longer darker); the green a very small puff of 8 to 14, the smallest', () => {
 for (const what of DEEP) {
  const m = land(what, 10);
  assert.equal(m.deep, true); assert.equal(m.grains.length, 25); assert.equal(m.dot, .15);
 }
 assert.equal(land('rough', 40).grains.length, 50);
 assert.equal(land('green', 5).grains.length, 8);
 assert.equal(land('green', 20).grains.length, 12);
 assert.equal(land('green', 40).grains.length, 14);
 near(speedOf(land('green', 40, {rng: top}).grains[0]), 3, 1e-6);
 near(speedOf(land('green', 40, {rng: low}).grains[0]), 1.3, 1e-9);
 assert.equal(land('green', 4.9), null);
 // Still the smallest of the grass puffs: fewer, slower, smaller bits.
 const g = MOMENTS.greenLand, f = MOMENTS.turfLand;
 for (const k of ['bitsBase', 'bitsPerSpeed', 'bitsMin', 'bitsMax', 'speedMin', 'speedShare', 'speedMax', 'dot', 'seenPx']) assert.ok(g[k] < f[k], k);
 assert.equal(land('green', 15).dot, .13);
 assert.ok(land('green', 15).grains.every(b => b.tone === 'puff'));
});

test('hardpan, pine straw and leaves: part 2a\'s bits in their own tint and a small dust puff, not the puff\'s', () => {
 for (const what of LOOSE) {
  const m = land(what, 10);
  assert.equal(m.kind, 'turf-land'); assert.equal(m.tint, what); assert.equal(m.grains.length, 13); assert.equal(m.dust.length, 4);
  for (const d of m.dust) assert.ok(d.floats);
  assert.equal(m.dot, undefined); assert.equal(m.seenPx, undefined);
  for (const g of m.grains) { assert.equal(g.tone, 'ground'); assert.ok(g.life <= 1.1); assert.equal(g.fade, .3); }
  near(speedOf(land(what, 10, {rng: low}).grains[0]), .8, 1e-9);
  near(speedOf(land(what, 40, {rng: top}).grains[0]), 4.5, 1e-6);
  assert.equal(land(what, 40).grains.length, 28);
 }
});

test('sandy waste plays as sand in its own tint: the landing crown and the strike\'s blast', () => {
 const l = contactMoment({what: 'waste', speed: 10}, {rng: mid});
 assert.equal(l.kind, 'sand-land'); assert.equal(l.tint, 'waste'); assert.equal(l.grains.length, 30); assert.equal(l.dust.length, 6);
 assert.equal(contactMoment({what: 'waste', speed: 2.9}), null);
 const b = strikeMoment({lie: 'waste', speed: 30}, {rng: mid});
 assert.equal(b.kind, 'sand-blast'); assert.equal(b.tint, 'waste'); assert.equal(b.grains.length, 150);
 assert.equal(strikeMoment({lie: 'waste', speed: 5, putt: true}), null);
 // The bunker itself is unchanged, and named.
 assert.equal(strikeMoment({lie: 'sand', speed: 30}, {rng: mid}).tint, 'sand');
});

test('path, road, rock, coral, scree, trees, the cup and the flagstick throw nothing', () => {
 for (const what of ['path', 'road', 'rock', 'coral', 'scree', 'cup', 'flagstick', 'canopy', 'trunk', 'house', undefined]) assert.equal(land(what, 30), null, what);
});

test('the cup\'s own contacts never puff: a green contact within 0.26 m of the pin may be the cup\'s', () => {
 near(MOMENTS.cupNear, CUP.zone + .15, 1e-12);
 assert.equal(land('green', 20, {at: {x: PIN.x + .26, z: PIN.z}}), null);
 assert.ok(land('green', 20, {at: {x: PIN.x + .27, z: PIN.z}}), 'just past it');
 assert.ok(land('green', 20, {at: {x: PIN.x + 1, z: PIN.z}}), 'a real landing a metre away');
 // Real cup.js runs started as physics.js starts them: from the ball's place
 // one physics step (1/240 s) short of the hole, low, at many speeds, lines
 // and descents, flagstick in and out -- slam dunks, lip-outs, rattles and
 // balls bounding over. Every contact they report throws nothing.
 const hole = {x: 0, z: 0, y: 0, gx: 0, gz: 0}, pin = {x: 0, z: 0};
 let contacts = 0, greens = 0, far = 0;
 for (const down of [0, 2, 5, 9, 14]) for (const along of [.5, 1.5, 3, 6, 10, 20, 30, 40]) for (const off of [0, .02, .04, .06]) for (const pinIn of [0, .0064]) for (const step of [.25, 1]) {
  const back = Math.max(.07, CUP_RADIUS + .012 + along * step / 240);
  const out = cupSim({p: [off, BALL_RADIUS + (down ? .01 : 0), -back], v: [0, -down, along], w: [0, 0, 0]}, hole, {pin: pinIn});
  for (const c of out.contacts) {
   contacts++; if (c.what === 'green') { greens++; far = Math.max(far, Math.hypot(c.x, c.z)); }
   assert.equal(contactMoment({...c, x: c.x, z: c.z}, {rng: mid, pin}), null, `${c.what} at ${c.speed.toFixed(2)} m/s, ${Math.hypot(c.x, c.z).toFixed(3)} m from the pin`);
  }
 }
 assert.ok(contacts > 50 && greens > 20, `the runs made contacts (${contacts}, ${greens} on the green)`);
 assert.ok(far > CUP.zone, `some green contacts were past CUP.zone (${far.toFixed(3)} m), which is why the margin`);
 // And the made-up 'cup' main.js adds for a ball that slid in.
 assert.equal(contactMoment({what: 'cup', speed: 1, x: 0, z: 0}, {pin}), null);
 assert.ok(CUP_RADIUS < MOMENTS.cupNear);
});

test('irons and wedges, by kind: never a driver, a wood, a hybrid or the putter', () => {
 for (const k of ['iron3', 'iron4', 'iron5', 'iron6', 'iron7', 'iron8', 'iron9', 'wedge', 'gap', 'sand', 'lob']) assert.equal(ironOrWedge(k), true, k);
 for (const k of ['driver', 'wood', 'wood5', 'wood7', 'hybrid3', 'hybrid4', 'hybrid5', 'putter', '', null, undefined, 'Lab', 7, 'irons', 'iron10']) assert.equal(ironOrWedge(k), false, String(k));
});

test('a bare \'iron\' (main.js onlineStruck\'s fallback for a kind with a digit) counts only by its code', () => {
 // The sanitiser as main.js has it: a 5 wood or a hybrid watched online arrives as 'iron'.
 const sent = kind => /^[a-z]{1,12}$/.test(kind) ? kind : 'iron';
 assert.equal(sent('wood5'), 'iron'); assert.equal(sent('hybrid3'), 'iron'); assert.equal(sent('iron7'), 'iron');
 for (const code of ['3I', '7I', '9I', 'PW', 'GW', 'SW', 'LW']) assert.equal(ironOrWedge('iron', code), true, code);
 for (const code of ['5W', '7W', '3W', '3H', '4H', '5H', 'DR', 'PT', '', undefined, null, 'XX']) assert.equal(ironOrWedge('iron', code), false, String(code));
 assert.equal(strikeMoment({lie: 'fairway', speed: 40, club: sent('wood5'), code: '5W'}), null, 'a 5 wood watched online');
 assert.equal(strikeMoment({lie: 'fairway', speed: 40, club: sent('hybrid4'), code: '4H'}), null, 'a hybrid watched online');
 assert.equal(strikeMoment({lie: 'fairway', speed: 40, club: sent('iron7'), code: '7I'}, {rng: mid}).kind, 'divot', 'a 7 iron watched online');
 assert.equal(strikeMoment({lie: 'fairway', speed: 40, club: 'iron'}), null, 'a replay of it, no code: the specks');
});

test('the divot: an iron or wedge at 20 m/s or more from fairway, tee, semi or fringe; 36 bits and one pelt', () => {
 for (const lie of ['fairway', 'tee', 'semi', 'fringe']) {
  const m = strikeMoment({lie, speed: 30, club: 'iron7'}, {rng: mid});
  assert.equal(m.kind, 'divot'); assert.equal(m.surface, lie); assert.equal(m.grains.length, 36); assert.ok(m.pelt); assert.equal(m.dust.length, 0);
  assert.equal(m.life, Math.max(lifeOf(m.grains, [], []), m.pelt.life));
 }
 for (const club of ['driver', 'wood5', 'hybrid4', 'putter', null]) assert.equal(strikeMoment({lie: 'fairway', speed: 60, club}), null, String(club));
 assert.equal(strikeMoment({lie: 'fairway', speed: 19.99, club: 'wedge'}), null, 'a chip keeps the specks');
 assert.ok(strikeMoment({lie: 'fairway', speed: 20, club: 'lob'}));
 assert.equal(strikeMoment({lie: 'fairway', speed: 30, club: 'iron7', putt: true}), null);
 for (const lie of ['green', 'path', 'rock', 'litter', 'water', undefined]) assert.equal(strikeMoment({lie, speed: 30, club: 'iron7'}), null, String(lie));
 // The sand WEDGE from the sand LIE is the blast, not a divot.
 assert.equal(strikeMoment({lie: 'sand', speed: 30, club: 'sand'}, {rng: mid}).kind, 'sand-blast');
});

test('the divot\'s bits: a fan of 22 degrees about the aim, 25 to 55 up, 2.5 to 6 m/s, about a third soil', () => {
 const lo = strikeMoment({lie: 'fairway', speed: 30, club: 'iron7', heading: 0}, {rng: low}).grains[0];
 near(Math.atan2(lo.vx, lo.vz) / RAD, -22, 1e-6); near(upOf(lo), 25, 1e-6); near(speedOf(lo), 2.5, 1e-9);
 assert.equal(lo.tone, 'soil');
 const hi = strikeMoment({lie: 'fairway', speed: 30, club: 'iron7', heading: 0}, {rng: top}).grains[0];
 near(Math.atan2(hi.vx, hi.vz) / RAD, 22, 1e-6); near(upOf(hi), 55, 1e-6); near(speedOf(hi), 6, 1e-6);
 assert.equal(hi.tone, 'ground');
 const turned = strikeMoment({lie: 'fairway', speed: 30, club: 'iron7', heading: Math.PI / 2}, {rng: mid}).grains[0];
 near(Math.atan2(turned.vx, turned.vz), Math.PI / 2, 1e-9);
 let r = 7; const lcg = () => (r = (r * 16807) % 2147483647) / 2147483647;
 const all = []; for (let i = 0; i < 40; i++) all.push(...strikeMoment({lie: 'fairway', speed: 30, club: 'iron7'}, {rng: lcg}).grains);
 near(all.filter(g => g.tone === 'soil').length / all.length, 1 / 3, .04);
 for (const g of all) assert.ok(g.life <= 1.4);
});

test('torn grass from rough, native or heather: 40 darker bits, no soil, no pelt; hardpan and pine straw: bits and dust, no pelt', () => {
 for (const lie of ['rough', 'native', 'heather']) {
  const m = strikeMoment({lie, speed: 30, club: 'wedge'}, {rng: mid});
  assert.equal(m.kind, 'torn-turf'); assert.equal(m.deep, true); assert.equal(m.grains.length, 40); assert.equal(m.pelt, null);
  assert.ok(m.grains.every(g => g.tone === 'ground'));
 }
 for (const lie of ['hardpan', 'pinestraw']) {
  const m = strikeMoment({lie, speed: 30, club: 'iron5'}, {rng: mid});
  assert.equal(m.kind, 'loose-strike'); assert.equal(m.grains.length, 24); assert.equal(m.dust.length, 6); assert.equal(m.pelt, null);
 }
 assert.equal(strikeMoment({lie: 'rough', speed: 19, club: 'wedge'}), null);
});

test('the pelt: 2.5 to 4.5 m along the aim, within 8 degrees, low, a whole number of half turns, lies 1.5 s, shrinks over 0.3', () => {
 const lo = peltOf(low), hi = peltOf(top);
 near(lo.dist, 2.5); near(hi.dist, 4.5, 1e-9); near(lo.side, -8); near(hi.side, 8, 1e-9);
 near(lo.up, 14); near(hi.up, 24, 1e-9);
 assert.equal(lo.halfTurns, 3); assert.equal(hi.halfTurns, 6);
 for (const p of [lo, hi, peltOf(mid)]) {
  // A ballistic arc over the straight line to where it lands: launched `up` above it.
  near(Math.atan2(p.vy, p.dist / p.flight) / RAD, p.up, 1e-9);
  near(p.flight, Math.sqrt(2 * p.dist * Math.tan(p.up * RAD) / GRAVITY), 1e-12);
  assert.ok(p.flight < .8, 'low and quick');
  near(p.life, p.flight + 1.5 + .3, 1e-12);
  assert.deepEqual([p.w, p.len, p.h], [.09, .16, .03]);
  const start = peltAt(p, 0), down = peltAt(p, p.flight), apex = peltAt(p, p.flight / 2);
  assert.equal(start.along, 0); assert.equal(start.arc, 0);
  near(down.along, 1); near(down.arc, 0, 1e-9); assert.ok(down.landed);
  near(apex.arc, p.vy * p.vy / (2 * GRAVITY), 1e-9);
  // Flat once down: a whole number of half turns, still while it lies.
  near(Math.sin(peltAt(p, p.flight + .7).roll), 0, 1e-9);
  assert.equal(peltAt(p, p.flight + .7).roll, peltAt(p, p.flight + 1.4).roll);
  assert.equal(peltAt(p, p.flight + 1.5).scale, 1);
  near(peltAt(p, p.flight + 1.65).scale, .5, 1e-9);
  assert.equal(peltAt(p, p.life), null); assert.equal(peltAt(p, -.01), null);
  assert.equal(peltAt(p, 0).soilUp, p.halfTurns % 2 === 1);
 }
 assert.equal(peltAt(null, 0), null);
});

test('Low and Phone: half the bits and dust (rounded up); the pelt stays', () => {
 for (const tier of ['low', 'phone']) {
  const d = strikeMoment({lie: 'fairway', speed: 30, club: 'iron7'}, {tier, rng: mid});
  assert.equal(d.grains.length, 18); assert.ok(d.pelt);
  assert.equal(strikeMoment({lie: 'rough', speed: 30, club: 'iron7'}, {tier, rng: mid}).grains.length, 20);
  const l = strikeMoment({lie: 'hardpan', speed: 30, club: 'iron7'}, {tier, rng: mid});
  assert.equal(l.grains.length, 12); assert.equal(l.dust.length, 3);
  assert.equal(land('fairway', 10, {tier}).grains.length, 10);
  assert.equal(land('rough', 10, {tier}).grains.length, 13);
  assert.equal(land('green', 5, {tier}).grains.length, 4);
  assert.equal(land('hardpan', 10, {tier}).dust.length, 2);
 }
 for (const tier of ['medium', 'high', 'ultra']) assert.equal(strikeMoment({lie: 'fairway', speed: 30, club: 'iron7'}, {tier, rng: mid}).grains.length, 36);
});

test('a bit\'s colour: the ground\'s own or the soil, the deep grounds darker, grass shades keep their hue', () => {
 const grass = {r: .1, g: .3, b: .05}, soil = {r: .2, g: .15, b: .08};
 assert.deepEqual(bitColour(grass, soil, {tone: 'ground', shade: 'sand'}), grass);
 assert.deepEqual(bitColour(grass, soil, {tone: 'soil', shade: 'sand'}), soil);
 const deep = bitColour(grass, soil, {tone: 'ground', shade: 'sand'}, true);
 near(deep.g, .3 * .6); near(deep.r, .1 * .6);
 // Soil is never darkened as deep ground.
 assert.deepEqual(bitColour(grass, soil, {tone: 'soil', shade: 'sand'}, true), soil);
 const dark = bitColour(grass, soil, {tone: 'ground', shade: 'dark'});
 near(dark.g, .3 * .6);
 const light = bitColour(grass, soil, {tone: 'ground', shade: 'light'});
 near(light.r, .135); near(light.g, .405); near(light.b, .0675);
 assert.ok(bitColour({r: .9, g: .9, b: .9}, soil, {tone: 'ground', shade: 'light'}).r <= 1);
 // The grass table's shares; sand's own are untouched (part 1).
 assert.equal(shadeOf(.34, MOMENTS.grassShades), 'dark'); assert.equal(shadeOf(.74, MOMENTS.grassShades), 'sand'); assert.equal(shadeOf(.76, MOMENTS.grassShades), 'light');
 near(shadeColour({r: .8, g: .6, b: .4}, 'light').r, .85);
});

test('a landing puff\'s colour (part 2c): the ground mixed 0.2 of the way to a pale straw, then the puff\'s shades; lighter, never white', () => {
 const grass = {r: .1, g: .3, b: .05}, soil = {r: .2, g: .15, b: .08}, straw = {r: .69, g: .76, b: .32};
 assert.equal(MOMENTS.turfLand.straw, '#d8e29a'); assert.equal(MOMENTS.turfLand.strawMix, .2);
 const k = MOMENTS.turfLand.strawMix;
 const own = bitColour(grass, soil, {tone: 'puff', shade: 'sand'}, false, straw);
 near(own.r, .1 + (.69 - .1) * k); near(own.g, .3 + (.76 - .3) * k); near(own.b, .05 + (.32 - .05) * k);
 // The deep grounds' puff is NOT darkened: the same as any ground's.
 assert.deepEqual(bitColour(grass, soil, {tone: 'puff', shade: 'sand'}, true, straw), own);
 // Every shade of it lighter than the ground in every channel, and none white.
 for (const shade of ['dark', 'sand', 'light']) for (const d of [false, true]) {
  const c = bitColour(grass, soil, {tone: 'puff', shade}, d, straw);
  for (const ch of ['r', 'g', 'b']) { assert.ok(c[ch] > grass[ch], `${shade} ${d ? 'deep' : ''} ${ch}`); assert.ok(c[ch] < .95, `${shade} ${ch} not white`); }
 }
 // The puff's shades: few dark.
 const s = MOMENTS.puffShades;
 assert.equal(shadeOf(.14, s), 'dark'); assert.equal(shadeOf(.64, s), 'sand'); assert.equal(shadeOf(.66, s), 'light');
 near(bitColour(grass, soil, {tone: 'puff', shade: 'dark'}, false, straw).g, own.g * .8);
 // With no straw given: unmixed, the puff's shades only.
 assert.deepEqual(bitColour(grass, soil, {tone: 'puff', shade: 'sand'}), grass);
 // The divot's and loose ground's bits are not touched.
 assert.deepEqual(bitColour(grass, soil, {tone: 'ground', shade: 'sand'}, false, straw), grass);
});
