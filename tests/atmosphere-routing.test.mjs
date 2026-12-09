import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCourse,ovalRadius,hazardMetric,hazardProfile,fairwayWidth,greenDistance} from '../src/course.js';
import {aimTarget,windDrift,localWind} from '../src/shot-visuals.js';

test('par 3 centerlines stay straight at maximum dogleg settings and fairways end inside the green',()=>{
 let count=0;for(let seed=0;seed<20;seed++)for(let i=0;i<18;i++){const h=generateCourse({seed:String(seed),holes:18,doglegs:100,doglegAngle:70},i);if(h.par===3){count++;assert.equal(h.doglegAngle,0);for(let z=0;z<=h.length;z+=2)assert(Math.abs(h.center(z))<1e-8);}for(const side of [-1,1])for(let z=h.length-2;z<h.length+8;z+=.5){const width=fairwayWidth(h,z,0,side);if(width>0)assert(greenDistance(h,h.center(z)+side*width,z)<0);}}
 assert(count>40);
});
test('procedural water banks follow fairways without crossing turf and share a closed boundary',()=>{
 let count=0,curved=0;for(let i=0;i<18;i++){const h=generateCourse({seed:'SHORE',holes:18,water:100,doglegs:100,doglegAngle:70},i);for(const p of h.ponds){count++;for(let j=0;j<256;j++){const q=ovalRadius(p,j*Math.PI/128),x=p.x+q.x,z=p.z+q.z;assert(Math.abs(hazardMetric(x,z,p)-1)<1e-6);assert(Math.abs(x-h.center(z))>=fairwayWidth(h,z,h.settings.semiRough,p.side)+p.gap-.15);assert(greenDistance(h,x,z)>h.settings.fringe+3);}
  assert(hazardMetric(p.x,p.z,p)<1);const a=hazardProfile(p,p.z-p.rz*.7),b=hazardProfile(p,p.z+p.rz*.7);if(Math.abs(a.x-b.x)>5)curved++;
 }}assert(count>10);assert(curved>4);
});
// (A test that the footprint choices routed an 18 into distinct arrangements stood here until
// step 11 of piece 6, 9 December 2026: courses are laid land first, and routing.js `routeHoles`,
// which read the footprint, went with the old path.)
test('the aim target sits exactly the requested distance away in every playing direction',()=>{
 for(const degrees of [-180,-90,0,45,135,180]){const origin={x:24,z:-10},target=aimTarget(origin,degrees,120);assert(Math.abs(Math.hypot(target.x-origin.x,target.z-origin.z)-120)<1e-8);}
});
test('wind debris is capped, calm is clear, and physics wind matches world direction on rotated holes',()=>{
 assert.equal(windDrift({wind:0}).count,0);let prior=0;for(let wind=1;wind<=25;wind++){const d=windDrift({wind,windDirection:90});assert(d.count>=prior&&d.count<=76);assert(d.x>0&&Math.abs(d.z)<1e-7);prior=d.count;}
 for(const rotation of [0,.3,Math.PI/2,Math.PI,4.5]){const settings={wind:14,windDirection:240},world=windDrift(settings),[x,,z]=localWind(settings,rotation);assert(Math.abs(x*Math.cos(rotation)+z*Math.sin(rotation)-world.x)<1e-8);assert(Math.abs(-x*Math.sin(rotation)+z*Math.cos(rotation)-world.z)<1e-8);}
});
