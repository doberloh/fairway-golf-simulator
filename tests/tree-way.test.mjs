import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {makeTreeWay, TREE_WAY_LOOK, aimSplit} from '../src/tree-way.js';

test('the aim line is bright to the tree and dimmed past it, the two halves meeting', () => {
 // A line of 11 points a metre apart along +z.
 const flat = new Float32Array(33); for (let i = 0; i < 11; i++) flat[i * 3 + 2] = i;
 assert.equal(aimSplit(flat, 11, null), 11);
 assert.equal(aimSplit(flat, 11, 4), 5, 'points 0-4 bright, the dimmed part starts at 4');
 assert.equal(aimSplit(flat, 11, 4.5), 6);
 assert.equal(aimSplit(flat, 11, 50), 11, 'past the end: nothing dimmed');
 const way = makeTreeWay();
 way.set({kind: 'trunk', at: {x: 0, y: 1, z: 4}, along: 4}, {toWorld: p => p});
 assert.equal(way.split(flat, 11), 5);
 way.set(null, null);
 assert.equal(way.split(flat, 11), 11);
});

const frame = {toWorld: p => ({x: p.x + 100, z: p.z - 50})};

test('the marker: hidden with nothing to show, placed in the world where the flight meets the tree', () => {
 const way = makeTreeWay();
 assert.equal(way.object.visible, false);
 way.set({kind: 'trunk', at: {x: 2, y: 14, z: 40}}, frame);
 assert.ok(way.object.visible);
 assert.deepEqual(way.object.position.toArray(), [102, 14, -10]);
 assert.equal(way.object.material.opacity, 1);
 assert.equal(way.object.material.depthTest, false, 'no tree hides it');
 way.set(null, frame); assert.equal(way.object.visible, false);
 way.set({kind: 'trunk', at: {x: 0, y: 0, z: 0}}, null); assert.equal(way.object.visible, false);
});

test('a crown is the quiet one; the ring faces the camera and keeps its size on screen', () => {
 const way = makeTreeWay(), cam = new T.PerspectiveCamera(53, 16 / 9, .1, 1000);
 way.set({kind: 'crown', at: {x: 0, y: 10, z: 0}}, frame);
 assert.equal(way.object.material.opacity, TREE_WAY_LOOK.crown.opacity);
 cam.position.set(100, 10, -50 - 45); cam.lookAt(100, 10, -50); cam.updateMatrixWorld();
 way.object.onBeforeRender(null, null, cam);
 assert.ok(Math.abs(way.object.scale.x - 45 * TREE_WAY_LOOK.size * TREE_WAY_LOOK.crown.scale) < 1e-9);
 assert.ok(way.object.quaternion.angleTo(cam.quaternion) < 1e-9);
 way.set({kind: 'trunk', at: {x: 0, y: 10, z: 0}}, frame); way.object.onBeforeRender(null, null, cam);
 assert.ok(Math.abs(way.object.scale.x - 45 * TREE_WAY_LOOK.size) < 1e-9);
 // With the aim line hidden it folds to nothing; shown for a compile and put back.
 const line = {visible: false}, quiet = makeTreeWay(line);
 quiet.set({kind: 'trunk', at: {x: 0, y: 10, z: 0}}, frame); quiet.object.onBeforeRender(null, null, cam);
 assert.ok(quiet.object.scale.x < 1e-3);
 quiet.set(null, frame); let seen = false; quiet.warm(() => { seen = quiet.object.visible; });
 assert.ok(seen && !quiet.object.visible);
 // One geometry: one draw.
 assert.ok(way.object.geometry.index.count > 0 && way.object.geometry.attributes.color);
});
