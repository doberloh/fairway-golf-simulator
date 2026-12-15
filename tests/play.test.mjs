import test from 'node:test';
import assert from 'node:assert/strict';
import {Round} from '../src/game.js';
import {awardedPutts,puttingConfig,sumScores} from '../src/putting.js';
import {simulateShot,MPH,YARD,R,CUP_RADIUS,trunkRadius} from '../src/physics.js';
import {customizeClubs,manualLaunch} from '../src/clubs.js';
import {teePad, padDistance, localSurface, teeBox, TEE_PAD, TEE_APRON, TEE_ROUND, TEE_APRON_SCALE, TEE_LIFT_CAP, collarOf, generateWorld,generateCourse} from '../src/course.js';
import {TEE_FREE_LIFT} from '../src/tee-complex.js';
const flat={height:()=>0,surface:()=> 'green',bounds:{x:2000,minZ:-2000,maxZ:2000},trees:[]};
const shot={origin:{x:0,z:0},aim:0,hla:0,spinAxis:0,vla:0,spin:0,speed:2};
const pin={x:0,z:100},finish=(yards,onGreen=true)=>({end:{x:yards*YARD,z:100},holed:false,onGreen});
const players=[{name:'A',team:'A',hand:'RH'},{name:'B',team:'B',hand:'RH'},{name:'A2',team:'A',hand:'LH'}];
test('automatic putting obeys circles, interpolation and the green boundary',()=>{const c={one:2,two:8,three:16};for(const mode of ['dartboard','decimal'])assert.equal(awardedPutts(1,false,{...c,mode}),0);assert.equal(awardedPutts(0,true,{...c,mode:'holeout'}),0);assert.equal(awardedPutts(2*YARD,true,{...c,mode:'dartboard'}),1);assert.equal(awardedPutts(8*YARD,true,{...c,mode:'dartboard'}),2);assert.equal(awardedPutts(9*YARD,true,{...c,mode:'dartboard'}),3);for(const[d,p]of[[0,1],[2,1],[5,1.5],[8,2],[12,2.5],[16,3],[100,3]])assert.equal(awardedPutts(d*YARD,true,{...c,mode:'decimal'}),p);assert.throws(()=>puttingConfig({one:10,two:2}));});
test('hole-out ignores legacy gimmes; only captured balls finish',()=>{const r=new Round({gimme:3});r.takeShot(finish(.01),pin);assert(!r.done[0]);r.takeShot({...finish(0),holed:true},pin);assert.equal(r.cards[0][0],2);});
test('cup capture respects actual ball clearance and speed',()=>{const c={...flat,pin:{x:0,z:3}};assert(CUP_RADIUS>R);const roll=extra=>({...shot,vla:0,spin:0,...extra,roll:extra.speed});
 assert(simulateShot(roll({speed:1.9}),c).holed);assert(!simulateShot(roll({speed:5}),c).holed);
 // 45 mm off the middle is 0.83 of the cup's radius: still inside the rim, so
 // a ball rolled to die there drops. That ball arrives at a crawl.
 const softer=simulateShot(roll({origin:{x:.045,z:0},speed:1.9}),c);
 assert(softer.holed,'a dying putt 45 mm off the middle drops');
 // 30 mm off the middle and hit to run well past: somewhere between dropping
 // and missing clean it catches the rim, is turned by it, and finishes
 // somewhere else than the same putt with the hole moved out of its way --
 // which is the only way to show the hole did anything.
 let lips=0;
 for(let speed=2.3;speed<=3.3;speed+=.05){
  const lipped=simulateShot(roll({origin:{x:.03,z:0},speed}),c);
  if(!lipped.lipped)continue;
  lips++;assert(!lipped.holed);
  const untouched=simulateShot(roll({origin:{x:.03,z:0},speed}),{...flat,pin:{x:0,z:9e9}});
  const moved=Math.hypot(lipped.end.x-untouched.end.x,lipped.end.z-untouched.end.z);
  assert(moved>.02,`at ${speed.toFixed(2)} m/s the rim moved the ball only ${moved.toFixed(3)} m`);
  assert(Math.hypot(lipped.end.x,lipped.end.z-3)>CUP_RADIUS,'a lipped ball is not in the hole');
 }
 assert(lips>=2,`${lips} lip-outs between dropping and missing`);});
test('decimal stroke scoring adds the shot, keeps golfer order, and restores fractional scores',()=>{const r=new Round({players:players.slice(0,2),putting:{mode:'decimal',one:2,two:8,three:16}});r.takeShot(finish(5,false),pin);assert.equal(r.active,0);r.takeShot(finish(5),pin);assert.equal(r.cards[0][0],3.5);assert.equal(r.active,1);r.takeShot(finish(12),pin);assert(r.holeComplete);assert.equal(r.cards[1][0],3.5);const copy=Round.restore(JSON.parse(JSON.stringify(r)));assert.equal(copy.cards[0][0],3.5);});
test('scramble waits for selection and adds only selected automatic putts',()=>{const r=new Round({players:[players[0],players[2]],mode:'scramble',putting:{mode:'decimal',one:2,two:8,three:16}});r.takeShot(finish(12),pin);assert(!r.holeComplete);r.takeShot(finish(5),pin);assert(r.scrambleSelection);r.chooseScramble(1);assert.equal(r.teamCards.A[0],2.5);assert(r.holeComplete);assert(r.mulligan());assert.equal(r.active,1);assert.equal(r.candidates.length,1);assert(!r.holeComplete);});
test('decimal match scoring and mulligan restore match outcome',()=>{const r=new Round({players:players.slice(0,2),mode:'match',holes:3,putting:{mode:'decimal',one:2,two:8,three:16}});r.takeShot(finish(5),pin);r.takeShot(finish(12),pin);assert.equal(r.match.A,1);assert(r.mulligan());assert.equal(r.match.A,0);assert.equal(r.active,1);assert(!r.holeComplete);});
test('mulligan restores hazard penalties, lies, and persists across reloads and holes',()=>{const r=new Round();r.simDrop({x:5,z:20});r.takeShot({...finish(12),hazard:'Water'},pin);r.takeRelief({spot:r.relief.from,penalty:1},pin);assert.equal(r.strokes[0],2);const saved=Round.restore(JSON.parse(JSON.stringify(r)));assert(saved.mulligan());assert.equal(saved.strokes[0],0);assert.deepEqual(saved.position,{x:5,z:20});saved.takeShot({...finish(0),holed:true},pin);
 // HOLED BUT STILL ON THE CARD: the putt that just dropped can go back. The
 // scorecard sits up for a few seconds before the next tee and taking it back
 // there is a reasonable thing to want.
 assert(saved.canMulligan());
 saved.nextHole();
 // A FRESH TEE HAS NOTHING OF ITS OWN TO TAKE BACK. This used to reach across
 // the hole boundary and rewind the whole previous hole, unrecording its score:
 // pressing Mulligan on a tee undid nothing you had done on that hole, which is
 // the one thing the button claims to do.
 assert(!saved.canMulligan());
 const card=JSON.parse(JSON.stringify(saved.cards));
 assert(!saved.mulligan());
 assert.equal(saved.hole,1);
 assert.deepEqual(saved.cards,card);
 // And it comes back the moment there is a shot on this hole to take back.
 saved.takeShot(finish(12),pin);
 assert(saved.canMulligan());
 assert(saved.mulligan());
 assert.equal(saved.hole,1);
 assert.equal(saved.strokes[0],0);});
test('sim drop is penalty-free and moves a whole scramble team from a shared lie',()=>{const r=new Round({mode:'scramble',players:[players[0],players[2]]});r.simDrop({x:300,z:800});assert.deepEqual(r.positions,[{x:300,z:800},{x:300,z:800}]);assert.equal(r.stroke,1);r.takeShot(finish(10,false),pin);assert.throws(()=>r.simDrop({x:0,z:0}));assert.throws(()=>new Round().simDrop({x:NaN,z:0}));});
test('ball escapes a trunk overlap instead of oscillating in place',()=>{const tree={x:0,z:0,y:0,h:18,kind:'oak'},radius=trunkRadius(tree)+R;for(const vla of [0,25]){const result=simulateShot({...shot,origin:{x:0,z:radius-.015},speed:9,vla},{...flat,surface:()=> 'rough',trees:[tree]});assert(result.total>3,`stuck: ${result.total}`);assert(result.time<30);assert(result.end.z>radius);assert(Number.isFinite(result.end.y));}});
test('incoming rolling balls bounce off trunks and can be struck away afterward',()=>{const tree={x:0,z:2,y:0,h:18,kind:'oak'},c={...flat,trees:[tree]},r=simulateShot({...shot,speed:2},c);assert(r.end.z<1.5);const next=simulateShot({...shot,origin:r.end,aim:180,speed:3,vla:20},c);
 // The point is that the ball is NOT STUCK against the trunk, not the exact
 // distance. 3 m encoded the old bounce, which barely slowed a slow ball; the
 // corrected one gives 1.46 m, and the arithmetic agrees -- 3 m/s at 20 deg
 // carries 0.59 m and rolling from ~1.5 m/s on a fairway adds about 0.78.
 // Worth flagging honestly: this is the low-speed regime, where the model has
 // no validation data at all, so 1.46 is defensible rather than confirmed.
 assert(next.total>1.2,`stuck at the trunk: ${next.total.toFixed(2)} m`);});
test('editable carry calibrates launch speed',()=>{const clubs=customizeClubs({driver:210,iron7:140,putter:20}),c={...flat,surface:()=> 'fairway'};for(const id of ['driver','iron7']){const r=simulateShot({...shot,...manualLaunch(clubs[id],1,1)},c);assert(Math.abs(r.carry/YARD-clubs[id].carry)<.2);}const putt=simulateShot({...shot,...manualLaunch(clubs.putter,1,1)},flat);assert(Math.abs(putt.total/YARD-20)<.2);assert.throws(()=>customizeClubs({driver:-2}));});
test('elevation changes playing surfaces substantially and widths vary procedurally',()=>{
 // Raised and punchbowl greens lift or drop the end of the corridor on their own,
 // whatever the elevation; this is about the elevation setting, so they are off.
 const flatGreens={raisedGreens:0,sunkenGreens:0,falseFronts:0};
 // WHAT ELEVATION 0 MEANS ON A LAND-FIRST LANDSCAPE (the owner, 6 December 2026, on the work page:
 // "A: Both sliders at 0 give flat land. Elevation 0 alone keeps the landscape's shape"). The
 // default landscape, the Pacific Northwest, is land first since generator 115: its land is made
 // before any hole and the holes are found on it, so nothing eases a corridor level any more.
 // Before, elevation 0 alone levelled every mown line (under 0.1 m) and elevation 100 put a hole
 // climbing over 25 m on this seed.
 const opts={seed:'HEIGHT',greenDifficulty:0,trees:0,water:0,bunkerCount:0,...flatGreens};
 const flat=generateWorld({...opts,elevation:0,landform:0}),low=generateWorld({...opts,elevation:0}),mid=generateWorld({...opts,elevation:35}),high=generateWorld({...opts,elevation:100});
 // MEASURED OVER THE MOWN CORRIDOR, which is what 'playing surfaces' means.
 // The ground behind the tee is deliberately not flat any more -- it carries
 // its own relief so a tee has somewhere to be cut into -- and sampling from
 // the hole's origin swept that in and called it an elevation change. (A par 3
 // with no fairway, `par3Mow` 'none', starts its `mowStart` at the green's
 // fringe, so it adds only its green's own rise.)
 const rises=w=>w.holes.map(h=>{const from=h.mowStart??h.fairwayStart,ys=Array.from({length:30},(_,i)=>{const z=from+(h.length-from)*i/29;return h.height(h.center(z),z);});return Math.max(...ys)-Math.min(...ys);});
 // The land's own spread over the property, p5 to p95 every 12 m.
 const spread=w=>{const v=[];for(let x=-w.halfX;x<w.halfX;x+=12)for(let z=-w.halfZ;z<w.halfZ;z+=12)v.push(w.height(x,z));v.sort((a,b)=>a-b);return v[Math.round(.95*(v.length-1))]-v[Math.round(.05*(v.length-1))];};
 // Both at 0: flat land, every mown line level (measured 0.00 m on five seeds).
 assert(Math.max(...rises(flat))<.1,'elevation 0 and landform 0 are not flat');
 assert(spread(flat)<.1,`elevation 0 and landform 0 leave ${spread(flat).toFixed(2)} m of land`);
 // Elevation 0 alone keeps the landscape's shape, the holes found on it: the land still rolls.
 // Measured 7 December 2026, generator 115, seeds HEIGHT and E2-E5: the land's spread 6.0-10.2 m
 // (10.0 here), the steepest mown line 3.2-9.8 m (9.75 here). PLACED: over 4 m of spread.
 assert(spread(low)>4,`elevation 0 alone flattened the land to ${spread(low).toFixed(1)} m`);
 assert.equal(low.holes.length,9);
 // And at the top end the land is far bolder than at the default and a hole climbs well. The same
 // five seeds: spread at 100 against 35, 31.6-41.5 m against 18.3-23.4 m (1.73-2.08 times; 32.9
 // against 18.7 here); the steepest mown line at 100, 19.2-33.3 m (33.3 here). The finder chooses
 // which ground a hole is laid on, so the steepest climb is not monotone in elevation on every
 // seed (E2: 24.6 m at 35, 19.2 at 100), and it refuses climbs a golfer should not face, so the
 // old 25 m is not promised. PLACED: spread at 100 over 1.5 times its spread at 35; the steepest
 // mown line at 100 over 15 m.
 assert(spread(high)>1.5*spread(mid),`elevation 100 spreads the land ${spread(high).toFixed(1)} m against ${spread(mid).toFixed(1)} m at 35`);
 assert(Math.max(...rises(high))>15,`the steepest hole at elevation 100 climbs only ${Math.max(...rises(high)).toFixed(1)} m`);
 const h=generateCourse({seed:'SHELF',width:40,doglegs:0});assert.notDeepEqual(h.leftEdge,h.rightEdge);const widths=Array.from({length:20},(_,i)=>h.width(35+i*14));assert(Math.max(...widths)/Math.min(...widths)>1.2);});

test('tees are sited on ground that suits them, and never on ground they may not use',()=>{
 // Tees used to go down the middle at a fixed fraction of the hole's length
 // and the land was forced to become a tee there. Now each pad tries a few
 // dozen nearby sites and takes the one the ground already suits, which is
 // where the variety comes from as well as the smaller earthworks.
 let tees=0,offCentre=0,staggered=0,onWrongGround=0,markerAdrift=0;
 for(const biome of ['pacnw','mountains','seaside']) for(const seed of ['V1','V2','V3']){
  const w=generateWorld({seed,biome,holes:9,trees:0});
  for(const h of w.holes){
   const pads=Object.values(h.tees).map(t=>({t,p:teePad(t)})).filter(e=>e.p);
   assert(pads.length>0,'a hole with no tee pad at all');
   // Free to move, but not on to a green, into water, into sand, or off the
   // hole. Checked round the collar: half a pad on a green is as wrong as all
   // of it.
   // (Each pad by its own centre, size and facing: a tee complex's since generator 138.)
   for(const {p} of pads) for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    // (Its collar, `collarOf`: TEE_COLLAR m round a complex's pad since generator 140.)
    const c=Math.cos(a),n=Math.sin(a),{hx,rz:hz}=collarOf(p);
    const k=Math.min(Math.abs(c)>1e-6?hx/Math.abs(c):1e9,Math.abs(n)>1e-6?hz/Math.abs(n):1e9);
    const surf=localSurface(h,p.x+c*k*p.uz+n*k*p.ux,p.z-c*k*p.ux+n*k*p.uz);
    if(surf==='green'||surf==='fringe'||surf==='water'||surf==='sand')onWrongGround++;
   }
   const ys=[];
   for(const t of Object.values(h.tees)){
    tees++;
    const q=h.toWorld(t);ys.push(w.height(q.x,q.z));
    if(Math.abs(t.x-h.center(t.z))>6)offCentre++;
    // Wherever it ended up, a marker still has to stand on a pad.
    if(!pads.some(({p})=>padDistance(p,t.x,t.z)<0))markerAdrift++;
   }
   if(Math.max(...ys)-Math.min(...ys)>1)staggered++;
  }
 }
 assert(tees>=81,`only ${tees} tees in the fixture`);
 assert.equal(onWrongGround,0,`${onWrongGround} pad samples on ground a tee may not use`);
 assert.equal(markerAdrift,0,`${markerAdrift} markers standing off any pad`);
 // And the siting must actually be doing something. A generator that always
 // picked the original spot would pass everything above.
 assert(offCentre>tees/4,`only ${offCentre} of ${tees} tees moved off the centre line`);
 assert(staggered>0,'no hole has its tees at meaningfully different heights');
});

test('the back tee is never below the one in front, and a flat course keeps flat tees',()=>{
 // Each pad used to level itself independently to the landform at its own spot,
 // and the three sit at 0%, 9% and 18% down the hole -- so any hole that climbs
 // off the tee inverted them. Measured over 270 holes: 34% had at least one tee
 // stacked backwards, worst single step 2.9 m.
 // On the landscapes not yet made land first (piece 6). Seaside, which this used, is land first
 // since generator 106; Northwoods took its place (6 December 2026, piece 6, part 1, step 7), and
 // is land first itself since generator 114 (step 10, batch (a)): California Coast, the last
 // landscape to be switched, takes its place, and Northwoods joins the land-first half below. The
 // Pacific Northwest is land first since generator 115 and joins it too; Hawaiian Resort, still
 // routed, takes its place here (its land spreads about 30 m on these seeds: holes that climb
 // off the tee, which is what inverted tees). Hawaiian Resort is land first since generator 116
 // and joins the land-first half below; Badlands, still routed, takes its place (on this
 // fixture's measure, 7 December 2026: no tee backwards, 27 of 81 complexes with a stagger).
 // The Badlands are land first since generator 125 and join the land-first half below; Mountain
 // and California Coast stay here (no third routed landscape is left to take its place; the
 // floor of 81 tees still holds at 54 holes). The California Coast is land first since generator
 // 126 and joins the half below too; Mountain, the last routed landscape, stands alone here on six
 // seeds (T1-T6), so the fixture keeps 54 holes. RETIRED at generator 128: Mountain is land first
 // too, so no generated course takes the old path (only the range, one hole with one tee set), and
 // the land-first half below is the rule every landscape plays by; step 11 removed the old path
 // (9 December 2026).

 // ON A LAND-FIRST COURSE THE TEES MAY STEP UP THE HILL (the owner, 6 December 2026, asked "On a
 // hole that climbs, may the back tee stand lower than the forward tees?": "A: Yes. The tees step
 // up the hill, as on real climbing holes").
 // SINCE GENERATOR 140 A COMPLEX'S PADS ARE BENCHED, NOT RAISED (piece 6, part 3, step 3): no order
 // rule; each pad stands at its own collar's median ground under its 1% fall (so within the fall's
 // reach of the median its site gave it, `site`), lifted at most TEE_LIFT_CAP (a free-form pad at
 // most TEE_FREE_LIFT, 0.5 m, since generator 143; none before);a tiered complex's two tiers flat, the forward one exactly its `step` from the back one,
 // the way the land goes, lifted together. Read from the generator's own record (`teeSites`).
 let stepped=0,landTees=0,unexplained=0,tierPairs=0;
 // Hawaiian Resort, a climbing landscape, since generator 116; the Badlands since generator 125;
 // the California Coast since 126; Mountain since 128.
 for(const biome of ['parkland','seaside','dmountain','northwoods','pacnw','hiresort','badlands','calcoast','mountains']) for(const seed of ['T1','T2']){
  const w=generateWorld({seed,biome,holes:9,trees:0});
  for(const h of w.holes){
   assert.notEqual(h.teeBase,undefined,`${biome} is land first`);
   // Back to front along the hole.
   const pads=w.teeSites.filter(p=>p.hole===h.hole).map(p=>({...p,along:h.toLocal({x:p.x,z:p.z}).z})).sort((a,b)=>a.along-b.along);
   landTees+=pads.length;
   for(const p of pads){
    assert(p.own,`${biome} ${seed} hole ${h.hole+1}: a complex's pad`);
    assert(p.lift<=(p.kind==='freeform'?TEE_FREE_LIFT:TEE_LIFT_CAP)+1e-9,`${biome} ${seed} hole ${h.hole+1}: a ${p.kind} pad lifted ${p.lift.toFixed(2)} m`);
    // Benched: within its fall's reach (1% of the collar's half-extent) of its site's median.
    if(!p.tier&&Math.abs(p.level-p.lift-p.site)>.01*(Math.max(p.hx,p.rz)+2.5)+.01){unexplained++;console.log(`${biome} ${seed} hole ${h.hole+1}: a pad ${(p.level-p.lift-p.site).toFixed(2)} m off its site`);}
    // The record is the built ground: the pad's middle stands where the generator says.
    assert(Math.abs(w.height(p.x,p.z)-p.level)<.05,`${biome} ${seed} hole ${h.hole+1}: a pad built ${(w.height(p.x,p.z)-p.level).toFixed(2)} m off its level`);
   }
   const tiers=pads.filter(p=>p.tier);
   if(tiers.length===2){
    tierPairs++;
    const [back,front]=tiers;
    assert(Math.abs(front.level-back.level-front.step)<1e-6,`${biome} ${seed} hole ${h.hole+1}: tiers ${(front.level-back.level).toFixed(2)} m apart, step ${front.step.toFixed(2)}`);
    assert(Math.abs(front.step)>=.3-1e-9&&Math.abs(front.step)<=.6+1e-9&&Math.sign(front.step)===((h.teeRise??0)<0?-1:1),`${biome} ${seed} hole ${h.hole+1}: a tier step ${front.step}`);
    assert.equal(back.lift,front.lift,'a pair is lifted together');
   }
   for(let i=0;i<pads.length-1;i++)if(pads[i].level<pads[i+1].level-1e-6)stepped++;
  }
 }
 assert(landTees>=54,`only ${landTees} land-first tee pads in the fixture`);
 // And the fixture must reach the cases at all, or the checks above prove nothing.
 assert(stepped>0,'no land-first tee in the fixture steps up the hill');
 assert(tierPairs>0,'no tier pair in the fixture');
 assert.equal(unexplained,0,`${unexplained} land-first tees not benched on their own ground`);

 // THE STEP CORRECTS AN INVERSION, IT DOES NOT MANUFACTURE A STAIRCASE.
 //
 // Elevation alone no longer means dead level -- the ground behind a tee keeps
 // its own relief whatever the elevation setting says, which is the owner's
 // call and the point of siting a tee on real ground. Turning BOTH terrain
 // controls off is what leaves nothing for a tee to follow, and then the tees
 // must come out level: anything else was invented here rather than found.
 // A fixed step once built 0.7 m of rise on such a course, and the sightline
 // lift, sampling a straight line in world space, cut a dogleg corner, found a
 // neighbouring green 2.3 m proud of the plain and raised a tee the full 3.5 m
 // to see over it.
 const flat=generateWorld({seed:'HEIGHT',elevation:0,landform:0,greenDifficulty:0,trees:0,water:0,bunkerCount:0});
 for(const h of flat.holes){
  const ys=Object.values(h.tees).map(t=>{const q=h.toWorld(t);return flat.height(q.x,q.z);});
  assert(Math.max(...ys)-Math.min(...ys)<.01,`tees vary by ${(Math.max(...ys)-Math.min(...ys)).toFixed(2)} m on a flat course`);
 }
});

test('decimal score totals remain exact for ties and exports',()=>{assert.equal(sumScores([2.11,2.22,3.1]),7.43);assert.equal(sumScores([1.11,1.11,1.11]),3.33);});

// The per-shot spin adjustment and the ball-flight profile were removed on 14
// October 2026; the Swing Meter's spin dial replaced both, and
// tests/swing-meter.test.mjs covers it.
