import test from 'node:test';
import assert from 'node:assert/strict';
import {graphicsLost} from '../src/graphics-lost.js';

// What the player is told when the 3D graphics go (5 December 2026: the
// owner's Mac mini froze, then was told its browser "needs WebGL 2").

const JARGON = /webgl context|context lost|gpu|renderer/i;

test('lost while running, in a saved round: the round is saved, reload and Continue', () => {
 const w = graphicsLost({phase: 'running', saved: true});
 assert.equal(w.kind, 'lost');
 assert.equal(w.title, 'The graphics stopped.');
 assert.deepEqual(w.lines, ['Your round is saved.', 'Reload the page, then choose Continue on the menu to carry on.']);
 assert.deepEqual(w.buttons, ['reload']);
 assert.equal(w.detail, '');
});

test('lost while running with nothing saved (studio, a challenge, online): no claim of a save', () => {
 const w = graphicsLost({phase: 'running', saved: false});
 assert.deepEqual(w.lines, ['Reload the page to carry on.']);
 assert.deepEqual(w.buttons, ['reload']);
 assert.ok(!w.lines.join(' ').includes('saved'));
});

test('lost while running: the browser\'s words never decide it, it is always the plain loss', () => {
 const w = graphicsLost({phase: 'running', message: 'Web page caused context loss and was blocked', saved: true});
 assert.equal(w.kind, 'lost');
});

test('blocked at startup, from the browser\'s own reason: quit the browser, a reload will not help', () => {
 // three.js throws only its generic text; Chrome's reason comes from the
 // canvas's webglcontextcreationerror event, joined on by main.js.
 const message = 'THREE.WebGLRenderer: Error creating WebGL context. Web page caused context loss and was blocked';
 const disk = graphicsLost({phase: 'startup', message, fromDisk: true});
 assert.equal(disk.kind, 'blocked');
 assert.equal(disk.title, 'The browser has switched off 3D graphics.');
 assert.match(disk.lines[0], /reloading will not/);
 assert.equal(disk.lines[1], 'Quit the browser completely, then open it and open Fairway again.');
 assert.deepEqual(disk.buttons, []);
 assert.equal(disk.detail, message);
 const served = graphicsLost({phase: 'startup', message, fromDisk: false});
 assert.equal(served.lines[1], 'Quit the browser completely, then open it and come back to this page.');
});

test('blocked is matched loosely, whatever the case', () => {
 for (const m of ['Web page caused context loss and was blocked', 'WebGL is BLOCKED for this page', 'context lost'])
  assert.equal(graphicsLost({phase: 'startup', message: m}).kind, 'blocked', m);
});

test('anything else at startup keeps the old needs-WebGL-2 words', () => {
 for (const message of ['THREE.WebGLRenderer: Error creating WebGL context.', '', undefined, null]) {
  const w = graphicsLost({phase: 'startup', message});
  assert.equal(w.kind, 'unsupported');
  assert.equal(w.title, 'Let’s get you on the course.');
  assert.deepEqual(w.lines, ['This simulator needs WebGL 2. Enable hardware acceleration or open it in a current Chrome, Edge, Firefox, or Safari browser.']);
  assert.deepEqual(w.buttons, []);
 }
 assert.equal(graphicsLost().kind, 'unsupported');
});

test('the new words carry no jargon, and are one or two sentences', () => {
 for (const w of [graphicsLost({phase: 'running', saved: true}), graphicsLost({phase: 'running'}), graphicsLost({phase: 'startup', message: 'blocked'})]) {
  assert.ok(!JARGON.test(w.title + ' ' + w.lines.join(' ')), w.title);
  assert.ok(w.lines.length >= 1 && w.lines.length <= 2);
 }
});
