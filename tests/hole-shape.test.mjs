import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {generateCourse} from '../src/course.js';
import {holeLine,planCourse,rng as random,shapedCenter,shapeCorners,SHAPE_TURN_MAX,SHAPE_LEG_MAX} from '../src/course-plan.js';
import {YARD} from '../src/physics.js';

const SEED='SHAPES',S={seed:SEED,holes:18,courseYards:6800};
const plan=planCourse(S);
const pick=test=>plan.holes.findIndex(test);
const LONG=pick(h=>h.par!==3&&h.turnSign),STRAIGHT4=pick(h=>h.par!==3&&!h.turnSign),SHORT=pick(h=>h.par===3);
// Wrap the hole's stream and count what is taken from it.
const counted=seed=>{const base=random(seed);const f=()=>{f.n++;return base();};f.n=0;return f;};
const draws=(i,shape)=>{const r=counted(SEED+':'+i);holeLine({...S},plan.holes[i],r,shape);return {n:r.n,next:r()};};
const DOUBLE={corners:[{at:.3,turn:.45},{at:.66,turn:.4}]};
const S_BEND={corners:[{at:.35,turn:.55},{at:.7,turn:-.5}]};
const NONE={corners:[]};
// What a hole has to be, shaped or not: a function of z with no leg steeper
// than the cap, ending on the chord, its walked length the planned yards.
const checkLine=(h,planned)=>{
 let prev=h.center(0),steepest=0;
 assert(Math.abs(prev)<1e-6,'the line starts on the chord');
 for(let z=.5;z<=h.length;z+=.5){const x=h.center(z);assert(Number.isFinite(x));steepest=Math.max(steepest,Math.abs(x-prev)/.5);prev=x;}
 assert(Math.abs(h.center(h.length))<1e-6,'the line ends on the chord');
 assert(steepest<Math.tan(SHAPE_LEG_MAX)+.05,`a leg ran ${steepest.toFixed(2)} sideways per metre`);
 // routeLength is the 1 m polyline every hole is measured with; today's holes
 // meet the plan within a fraction of a yard each.
 assert(Math.abs(h.routeLength/YARD-planned.yards)<.5,`${h.routeLength/YARD} against ${planned.yards}`);
};

// THE OLD PATH IS PINNED, NOT TRUSTED. A hole built with no shape must be the
// hole this generator has always built, to the last bit. The fingerprint check
// runs at the default settings, where a 60 degree clamp would never bite, so
// this digests holes at the default and at the steepest dogleg setting (70).
const digestHoles=settings=>{
 const out=[];
 for(let i=0;i<settings.holes;i++){
  const h=generateCourse(settings,i);
  const line=[];for(let k=0;k<=200;k++){const z=h.length*k/200;line.push(h.center(z),h.leftWidth(z),h.rightWidth(z));}
  out.push({line,length:h.length,routeLength:h.routeLength,tees:h.tees,turnFraction:h.turnFraction,doglegAngle:h.doglegAngle,
   fairwayStart:h.fairwayStart,mowStart:h.mowStart,ponds:h.ponds,bunkers:h.bunkers,pin:h.pin,trees:h.trees,green:h.green});
 }
 return createHash('sha256').update(JSON.stringify(out)).digest('hex');
};
const PINNED={
 // Taken from commit 0c11ce6f's generator before `shape` was added (6
 // December 2026). It hashes ponds, bunkers, trees and pins as well as the
 // line, so a DELIBERATE generator change (one with its GENERATOR_VERSION
 // bump) turns it red: re-pin it then, from the digests the failure prints.
 // Re-pinned at generator 144 (piece 6, part 4, step 3a: greens turned, sized
 // and of a kind; again after its fixes, the bend floor by the green's own
 // size among them). Against the tree before it, on these 72 holes the centre
 // line, widths, tees, length, route length, dogleg and green centre were
 // unchanged to the bit; the pins (all 72), bunkers (57 holes), ponds (10),
 // trees (3) and a par three's mown start (10) moved, as they sit against
 // the turned outline.
 // Re-pinned at generator 145 (step 3b: a green with a kind measured in metres, and kidney,
 // boomerang and squared greens): the pins, bunkers and ponds sit against the new outlines and
 // the new metric gap. Was 96985c6f..., 93ebebda..., 9897eac1..., ee8a651c....
 // Re-pinned at generator 146 (step 4: bunkers of a kind, turned and bent, sized by kind, and
 // spaced by their outline's reach): the bunkers move, and whatever is kept clear of them. Was
 // c0ba108f..., db7a3f28..., 6168d6fc..., e562931f....
 // Re-pinned at generator 151 (pond-sharp-points: a pond's water is its rounded form, at the
 // place the old lens was sited; the ponds' rows, z and rz move, and nothing sited after them
 // reads the lens). Was 7e929bde..., f5bb9884..., d7889304..., 8fe411da....
 'DIGEST-A':'71890a68999fb3779307186da17fd83c1d90f385ae9592fc568d04b8654b1d37',
 'DIGEST-A/steep':'d4225dbb1df375df476398f3a367246136e31a42d76da3ae7fe675db1852aeda',
 'DIGEST-B':'df4fe21c4de8c7f9646059cee23b3393408babd6857815631d0e36f39a06d632',
 'DIGEST-B/steep':'54ad6bdd656e5b336700e6371f2828a4b586999718241ef67c6ad3cbf6f0272c',
};
test('a hole built with no shape is bit-for-bit the hole built before shapes existed',()=>{
 const got={};
 for(const seed of ['DIGEST-A','DIGEST-B'])for(const steep of [false,true]){
  const key=seed+(steep?'/steep':''),settings={seed,holes:18,water:60,bunkerCount:6,...(steep?{doglegs:100,doglegAngle:70}:{})};
  got[key]=digestHoles(settings);
 }
 assert.deepEqual(got,PINNED);
});
test('the fixture has a bent par 4 or 5, a straight one and a par 3',()=>{
 assert(LONG>=0&&STRAIGHT4>=0&&SHORT>=0,JSON.stringify({LONG,STRAIGHT4,SHORT}));
});
test('a shape takes the same draws from the hole stream as the drawn line, whatever it holds',()=>{
 for(const i of [LONG,STRAIGHT4,SHORT]){
  const old=draws(i);
  for(const shape of [DOUBLE,S_BEND,NONE,{corners:[{at:.5,turn:3}]}]){
   const got=draws(i,shape);
   assert.equal(got.n,old.n,`hole ${i}: ${got.n} draws against ${old.n}`);
   assert.equal(got.next,old.next,'the next draw after the line is the same number');
  }
 }
});
test('two bends, an S and a straight par 3: one-valued lines of the planned length',()=>{
 const double=generateCourse(S,LONG,{shape:DOUBLE});checkLine(double,plan.holes[LONG]);
 // Both bends the same way: the line stays on one side of the chord.
 const side=[];for(let z=5;z<double.length-5;z+=5)side.push(Math.sign(double.center(z)));
 assert(side.every(v=>v===side[0]),'a double dogleg bows one way');
 assert.deepEqual(double.turns,DOUBLE.corners);
 assert.equal(double.doglegAngle,.45*180/Math.PI,'the larger corner names the dogleg, in degrees');
 assert.equal(double.turnFraction,.3);

 const s=generateCourse(S,STRAIGHT4,{shape:S_BEND});checkLine(s,plan.holes[STRAIGHT4]);
 const xs=[];for(let z=5;z<s.length-5;z+=5)xs.push(s.center(z));
 assert(Math.max(...xs)>8&&Math.min(...xs)<-8,'an S crosses the chord');
 assert.equal(s.doglegAngle,.55*180/Math.PI);

 const short=generateCourse(S,SHORT,{shape:NONE});checkLine(short,plan.holes[SHORT]);
 for(let z=0;z<=short.length;z+=2)assert.equal(short.center(z),0,'a straight shape is straight');
 assert.deepEqual(short.turns,[]);assert.equal(short.doglegAngle,0);
});
test('the finder\'s extra facts ride on the hole untouched; holes built the old way carry their one bend',()=>{
 const teeBase=12.5,greenBase=4,patches=[{z:220,x:3,r:20}];
 const h=generateCourse(S,LONG,{shape:DOUBLE,teeBase,greenBase,patches});
 assert.equal(h.teeBase,teeBase);assert.equal(h.greenBase,greenBase);assert.equal(h.patches,patches);
 const plain=generateCourse(S,LONG);
 assert(!('teeBase' in plain)&&!('patches' in plain));
 for(let i=0;i<18;i++){
  const o=generateCourse(S,i);
  if(o.doglegAngle)assert.deepEqual(o.turns,[{at:o.turnFraction,turn:o.doglegAngle*Math.PI/180}]);
  else assert.deepEqual(o.turns,[]);
 }
 // A shape of the drawn bend itself is the drawn line, to the last bit.
 const o=generateCourse(S,LONG),again=generateCourse(S,LONG,{shape:{corners:o.turns}});
 for(let z=0;z<=o.length;z+=3)assert.equal(again.center(z),o.center(z));
});
test('turns past the clamp are clamped and scaled, never folded',()=>{
 const c=shapeCorners([{at:.5,turn:2.5},{at:.05,turn:-9},{at:.6,turn:.3}]);
 assert.equal(c.length,2,'at most two corners');
 assert(c[0].at<=c[1].at&&c[0].at>=.2);
 for(const k of c)assert(Math.abs(k.turn)<=SHAPE_TURN_MAX+1e-12);
 // The hardest pairs the clamps allow: two 60 degree bends the same way, both
 // at the start or both at the end. Their legs add, and still stay under the
 // 70 degree leg cap (checkLine), so the cap's scaling is a guard only.
 for(const at of [[.2,.2],[.86,.86],[.2,.3]]){
  const corners=at.map(a=>({at:a,turn:1.2}));
  assert.deepEqual(shapeCorners(corners).map(c=>c.turn),[SHAPE_TURN_MAX,SHAPE_TURN_MAX]);
  checkLine(generateCourse(S,LONG,{shape:{corners}}),plan.holes[LONG]);
 }
 const wild=generateCourse(S,LONG,{shape:{corners:[{at:.5,turn:3}]}});checkLine(wild,plan.holes[LONG]);
 assert(Math.abs(wild.doglegAngle-60)<1e-9,'one corner past 60 degrees is held at 60');
});
test('shapedCenter gives the finder the same line without a hole',()=>{
 const L=300,{center,arc,unitArc,corners}=shapedCenter(L,S_BEND.corners);
 assert.deepEqual(corners,S_BEND.corners);
 let walked=0;for(let z=0;z<L;z+=.25)walked+=Math.hypot(center(z+.25)-center(z),.25);
 assert(Math.abs(walked-arc)<.05,`${walked} against ${arc}`);
 assert(Math.abs(arc-L*unitArc)<1e-9&&arc>L);
 assert.equal(center(-5),center(0));assert(Math.abs(center(L))<1e-9);
 assert(Math.abs(shapedCenter(200,[]).arc-200)<1e-9);
});
