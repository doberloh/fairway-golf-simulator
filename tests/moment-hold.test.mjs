// THE CAMERA STAYS FOR THE SPLASH (piece 5, part 1; src/presentation.js
// momentHold): how long, in real seconds, the whole-shot view and the
// end-of-shot hold wait after a flight ends. 1.4 s when its LAST contact is
// water at the splash's own speed, otherwise none. PLACED.
import test from 'node:test';
import assert from 'node:assert/strict';
import {momentHold, SPLASH_HOLD_SECONDS} from '../src/presentation.js';
import {MOMENTS} from '../src/shot-moments.js';

const water = (speed, t = 4) => ({t, what: 'water', speed, x: 0, y: 0, z: 0});

test('a flight ending in a splash holds 1.4 s', () => {
 assert.equal(SPLASH_HOLD_SECONDS, 1.4);
 assert.equal(momentHold({contacts: [{t: 3, what: 'fairway', speed: 20}, water(15)]}), 1.4);
 assert.equal(momentHold({contacts: [water(4)]}), 1.4, 'the splash\'s own threshold');
 assert.equal(MOMENTS.splash.minSpeed, 4);
});

test('slower into water (a plop), or water not last, or no water: no hold', () => {
 assert.equal(momentHold({contacts: [water(3.9)]}), 0);
 assert.equal(momentHold({contacts: [water(15, 2), {t: 3, what: 'fairway', speed: 8}]}), 0);
 assert.equal(momentHold({contacts: [{t: 2, what: 'sand', speed: 20}]}), 0);
 assert.equal(momentHold({contacts: []}), 0);
 assert.equal(momentHold({}), 0);
 assert.equal(momentHold(null), 0);
});

test('the last contact by time, whatever the list order', () => {
 assert.equal(momentHold({contacts: [water(15, 5), {t: 1, what: 'fairway', speed: 30}]}), 1.4);
});

test('a putt never holds', () => {
 assert.equal(momentHold({puttStroke: true, contacts: [water(15)]}), 0);
});
