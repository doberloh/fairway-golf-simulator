// Placing a hole in the world: `placeHole` turns a hole about its tee and sets it down, giving it
// `toWorld`/`toLocal` and its cached world points. A land-first course's holes are placed by
// course.js `layoutCourse` at the hole finder's tees and bearings, a built course's by
// built-world.js, and the driving range's by `placeRange` below.
//
// (Until step 11 of piece 6, 9 December 2026, this file was also `routeHoles`: the old path's
// seeded corridor packing, which built a course's holes flat and walked each tee out from the last
// green along a footprint guide (`footprintGuide`, the `footprint` setting), round the mountain
// ranges and formations and up against them, links holes paired side by side (`routeParallel`).
// Generator 128 made the last generated landscape land first, so nothing but the range reached it.
// Its code is in git history (7d065c3c and before).)
export function placeHole(h,origin,rotation){
 const c=Math.cos(rotation),sn=Math.sin(rotation);h.rotation=rotation;h.origin={...origin};
 h.toWorld=p=>({x:origin.x+p.x*c+p.z*sn,z:origin.z-p.x*sn+p.z*c,...(p.y===undefined?{}:{y:p.y})});
 h.toLocal=p=>{const x=p.x-origin.x,z=p.z-origin.z;return{x:x*c-z*sn,z:x*sn+z*c,...(p.y===undefined?{}:{y:p.y})};};
 h.worldPin=h.toWorld(h.pin);h.worldGreen=h.toWorld(h.green??h.pin);h.worldTee=h.toWorld(h.tee);h.cell=h.toWorld({x:h.center(h.length/2),z:h.length/2});
}
// THE DRIVING RANGE'S PLACE (piece 6, part 1, step 11; 9 December 2026). The range is one hand-built
// hole (range.js buildRange) and the one thing still placed here. This repeats exactly what
// `routeHoles` did for a single hole, so no range moved (tests/old-path-pin.test.mjs, checked
// against `routeHoles` itself to the bit over 33 range settings before it was removed): the hole
// stays at the origin unturned, its line sampled every 16 m from the tee to one metre past its
// length, and the green's centre; the property is the box round those samples' centres plus 125 m
// a side, and the hole is moved so that box is centred.
// Returns the routing's form ({shift, halfX, halfZ, footprint: null}).
export function placeRange(h){
 const local=[];for(let z=0;z<=h.length+1;z+=16)local.push({x:h.center(z),z});
 local.push({...(h.green??h.pin)});
 const xs=local.map(p=>p.x),zs=local.map(p=>p.z),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
 const dx=(minX+maxX)/2,dz=(minZ+maxZ)/2;
 placeHole(h,{x:0-dx,z:0-dz},0);
 return {shift:{x:dx,z:dz},halfX:(maxX-minX)/2+125,halfZ:(maxZ-minZ)/2+125,footprint:null};
}
