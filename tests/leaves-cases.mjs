// Flights shared by tests/leaves-wiring.test.mjs and the capture that pinned
// them before physics.js learned about leaves (1 December 2026). Not a test
// file itself (no node:test), so a script can import it.
import {MPH} from '../src/physics.js';
import {crownShape} from '../src/leaves.js';

const flat = trees => ({height: () => 0, surface: () => 'fairway', bounds: {x: 2000, minZ: -2000, maxZ: 2000}, trees});
const iron7 = {aim: 0, speed: 105 * MPH, vla: 20, hla: 0, spin: 6500, spinAxis: 0};
const driver = {aim: 0, speed: 155 * MPH, vla: 12.5, hla: 0, spin: 2700, spinAxis: 0};
const wedge = {aim: 0, speed: 76 * MPH, vla: 30, hla: 0, spin: 9000, spinAxis: 0};

// Flat ground with trees: through crowns, into a trunk, under branches, a putt
// under a tree, a shot with no trees near.
export function FLIGHT_CASES() {
 const oak = {x: 0, z: 40, y: 0, h: 18, r: 6, kind: 'oak'};
 const spruce = {x: 1.2, z: 60, y: 0, h: 22, r: 4, kind: 'spruce'};
 const pine = {x: -2, z: 120, y: 0, h: 28, r: 5, kind: 'whitepine'};
 const far = {x: 300, z: 300, y: 0, h: 20, r: 6, kind: 'oak'};
 return {
  'iron7 through an oak (trunk)': {shot: {...iron7, origin: {x: 0, z: 0}}, course: flat([oak])},
  'iron7 past an oak': {shot: {...iron7, origin: {x: 3.5, z: 0}}, course: flat([oak])},
  'driver through a spruce and a pine': {shot: {...driver, origin: {x: 0, z: 0}}, course: flat([spruce, pine, far])},
  'wedge over an oak': {shot: {...wedge, origin: {x: 2.5, z: -10}}, course: flat([oak])},
  'putt under an oak': {shot: {aim: 0, speed: 4, vla: 0, hla: 0, spin: 0, spinAxis: 0, origin: {x: 2.5, z: 30}}, course: flat([oak]), options: {turf: {stimp: 10}}},
  'iron7 in the open': {shot: {...iron7, origin: {x: 0, z: 0}}, course: flat([far])},
 };
}

// A generated course: from each of the first three holes' start, a 7-iron at
// each of the two nearest crowned trees 40 to 120 m away.
export function worldCases(w) {
 const out = {};
 for (let i = 0; i < 3; i++) {
  const h = w.holes[i], near = [];
  for (const t of h.world?.trees || w.trees || []) {
   if (!crownShape(t)) continue;
   const q = h.toLocal(t), d = Math.hypot(q.x, q.z);
   if (d > 40 && d < 120) near.push({q, d});
  }
  near.sort((a, b) => a.d - b.d);
  near.slice(0, 2).forEach(({q}, j) => {
   out[`hole ${i + 1}, tree ${j + 1}`] = {shot: {...iron7, origin: {x: 0, z: 0}, aim: Math.atan2(q.x, q.z) * 180 / Math.PI}, course: h, options: {wind: [0, 0, 0], flagsticks: {current: true}}};
  });
 }
 return out;
}
