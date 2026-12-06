// Every landscape's country between the holes and its planting. Split from
// landscape.test.mjs (the testing audit, 31 October 2026), to run beside it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCourse, greenDistance, ovalRadius, BIOMES} from '../src/course.js';
import {world as buildWorld} from './worlds.mjs';
import {allows} from '../src/grounds.js';

test('mountains and dunes grow between holes, and every biome has mixed vegetation',()=>{
 for(const biome of Object.keys(BIOMES)){const w=buildWorld({biome,trees:45,elevation:70,landform:100});assert(new Set(w.trees.map(t=>t.kind)).size>=3);// SCATTER planting only. A SPECIMEN tree is deliberately in the short grass --
  // the lone cypress, the oak in the middle of the fairway -- and is marked
  // `feature` for exactly this reason. Dropping the assertion rather than
  // narrowing it would stop it catching the thing it was written for, which is
  // scatter planting wandering onto a corridor.
  // Natural ground a tree may stand on (grounds.js `allows`): rough, or since
  // the cartoon overhaul hardpan, native grass, heather or its own straw.
  // Or, for a kind its landscape names (`inWater`: the Bayou's cypress), the
  // shallows of a pond (generator 72).
  assert(w.trees.filter(t=>!t.feature).every(t=>allows(w.surface(t.x,t.z),'trees')||(w.bio.inWater?.includes(t.kind)&&w.surface(t.x,t.z)==='water')));
  assert(w.trees.some(t=>!t.feature),'no scatter trees at all -- the assertion above is vacuous');
  // SEASIDE OVER 25 M, WAS 30 (6 December 2026, piece 6 step 6, generator 106): the land-first
  // links are laid low on purpose (dunes 4 to 10 m over a base near the sea, biomes.js `relief`);
  // the highest point measured 29.1 m here, 79.5 m before.
  if(['mountains','seaside'].includes(biome)){let peak=0;for(let x=-w.halfX;x<w.halfX;x+=40)for(let z=-w.halfZ;z<w.halfZ;z+=40)peak=Math.max(peak,w.height(x,z));assert(peak>(biome==='mountains'?80:25),`${biome}: the highest point is ${peak.toFixed(1)} m`);}
 }
});
