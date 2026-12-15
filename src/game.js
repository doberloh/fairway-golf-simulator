import {puttingConfig,awardedPutts} from './putting.js';
import {isTee,teeFor} from './tees.js';
import {goalProblem} from './round-goals.js';
import {cleanCpu} from './ai/seat.js';
import {shortTeesAllowed} from './short-tees.js';
import {honours,nextToPlay,validPlayOrder,defaultPlayOrder} from './play-order.js';
// HOW A GOLFER PLAYS IN A MIXED GROUP (Phase 3, 14 October 2026). 'monitor' --
// the default, and every golfer from before this -- plays off the launch
// monitor whenever it is armed, which is exactly how a round played before;
// 'meter' always plays on the Swing Meter, armed or not, and a ball hit into the
// monitor on their turn is refused as if it were unarmed.
// 'cpu' -- a computer golfer (the fairway-tour goal, 17 November 2026; src/ai/):
// it never plays off the monitor or the meter, and its seat carries a `cpu`
// record (src/ai/seat.js) saying who it is and how good.
export const INPUTS=['monitor','meter','cpu'];
export const playsWith=p=>p?.input==='meter'?'meter':p?.input==='cpu'&&p.cpu?'cpu':'monitor';
// EVERY ROUND FORMAT, in one list. A format added here is refused by nothing
// else -- and tests/round-matrix.test.mjs fails until its scorer plays it with
// every group the format allows (AGENTS.md, *Game rules live in pure modules*).
// Stableford (stableford.js, the fairway-tour goal, 17 November 2026) is played
// as stroke play is -- each golfer holes out in turn -- and scored in points.
export const FORMATS=['stroke','match','scramble','skins','stableford'];
// Formats played as stroke play: each golfer for themselves, hole out in turn.
export const ownBall=mode=>mode==='stroke'||mode==='skins'||mode==='stableford';
// A SAVE FROM BEFORE SKINS WAS A FORMAT (16 October 2026): the Skins challenge
// was a stroke round with `challenge: 'skins'`. It resumes as a skins round,
// with the same card and so the same skins. Every way a round comes back goes
// through `restore` -- Continue, Saved rounds, an imported file, and each of
// the thirty mulligan snapshots -- so this is the one place it is upgraded.
function upgradeSave(data){
 if(!data||typeof data!=='object'||data.challenge===undefined)return data;
 const {challenge,...rest}=data;
 if(challenge!=='skins')return rest;
 if(rest.mode!=='stroke')throw Error('Invalid saved skins game.');
 return {...rest,mode:'skins'};
}
// A handicap round's strokes, as saved: per seat, per hole, small whole numbers
// (a plus handicap gives one back: -1). Anything else is a gross round.
function cleanNet(net,seats){
 if(!net||typeof net!=='object'||!Array.isArray(net.strokes))return null;
 const row=r=>Array.isArray(r)&&r.length<=9999&&r.every(v=>Number.isInteger(v)&&v>=-2&&v<=6)?r.slice():[];
 const strokes=Array.from({length:seats},(_,i)=>row(net.strokes[i]));
 const team=net.team&&typeof net.team==='object'?{A:row(net.team.A),B:row(net.team.B)}:null;
 return {on:true,strokes,...(team?{team}:{})};
}
// A golfer's tee, when they carry one, is one of the six sets (tees.js).
const validTee=p=>p.tee===undefined||p.tee===null||isTee(p.tee);
// AN ONLINE GUEST'S SEAT (online play, 19 November 2026; src/online/): the
// guest's member id, which the host's game waits on for that seat's shots.
// A seat without one is played on the machine the round is on.
export const onlineSeat=v=>typeof v==='string'&&/^[a-z0-9]{6,24}$/.test(v);
export class Round{
 // The golfer a round starts with when nobody has been chosen. main.js sets it
 // to the main profile -- name and profile id -- so a new group starts with the
 // person who owns the device.
 static defaultPlayer={name:'Alex',team:'A',hand:'RH'};
 // The out-of-bounds rule a new round starts with; main.js keeps it as a preference.
 static defaultOutOfBounds='stroke';
 // Whether the lie costs a launch-monitor shot ball speed, as it costs a Swing
 // Meter one (main.js, *THE LIE*). On unless the group switches it off; main.js
 // keeps the choice as a preference, like the out-of-bounds rule.
 static defaultMonitorLie=true;
 // WHO PLAYS NEXT (play-order.js): 'holeOut' or 'farthest'. main.js keeps the
 // group's choice as a preference, like the out-of-bounds rule.
 static defaultPlayOrder=defaultPlayOrder;
 constructor({players=[{...Round.defaultPlayer}],mode='stroke',holes=9,gimme=0,putting,tee='blue',endless=false,seed='',uid,outOfBounds=Round.defaultOutOfBounds,monitorLie=Round.defaultMonitorLie,playOrder=Round.defaultPlayOrder,weekly='',goal='',rival='',pinSeed='',net=null,handicaps=false,event='',shortTees=false}={}){
  if(!Array.isArray(players)||players.length<1||players.length>4)throw Error('Choose 1–4 players.');
  if(!FORMATS.includes(mode)||![3,9,18].includes(holes)||!Number.isFinite(gimme)||gimme<0||gimme>3)throw Error('Invalid round settings.');
  if(!players.every(p=>p&&typeof p.name==='string'&&p.name.length<=24&&['A','B'].includes(p.team)&&validTee(p)&&(p.online===undefined||onlineSeat(p.online))))throw Error('Invalid player.');
  // A computer golfer's record is cleaned as it comes in (a save, a tour file);
  // one that cannot be read leaves an ordinary golfer in the seat.
  players=players.map(p=>{if(p.input!=='cpu'&&!p.cpu)return p;const cpu=cleanCpu(p.cpu);return cpu?{...p,input:'cpu',cpu}:{...p,input:'monitor',cpu:undefined};});
  if(mode==='match'&&new Set(players.map(p=>p.team)).size!==2)throw Error('Match play needs players on both teams.');
  // SKINS (skins.js) is every golfer for themselves, so it needs two to four.
  if(mode==='skins'&&players.length<2)throw Error('Skins is for two to four golfers.');
  if(endless&&mode==='match')throw Error('Match play needs a last hole, so it cannot run endlessly.');
  if(typeof seed!=='string'||seed.length>40)throw Error('Invalid round seed.');
  if(!isTee(tee))throw Error('Invalid tee selection.');this.tee=tee;
  // Out of bounds is stroke and distance under the Rules of Golf; 'e5' adds the
  // two-stroke drop of Model Local Rule E-5 (relief.js).
  if(!['stroke','e5'].includes(outOfBounds))throw Error('Invalid out-of-bounds rule.');this.outOfBounds=outOfBounds;
  if(typeof monitorLie!=='boolean')throw Error('Invalid lie rule.');this.monitorLie=monitorLie;
  if(!validPlayOrder(playOrder))throw Error('Invalid order of play.');this.playOrder=playOrder;
  // THE COURSE OF THE WEEK this round is on (weekly.js weekKey), or ''. It rides
  // through saves like the rest, so a week's round resumed still counts for it.
  if(typeof weekly!=='string'||(weekly&&!/^WEEK-[0-9]{4}-[0-9]{2}@g[0-9]{1,4}$/.test(weekly)))throw Error('Invalid course of the week.');this.weekly=weekly;
  // A FRIEND'S CHALLENGE this round is played against (rival.js), by the id
  // it is kept under on this device, or ''. Rides through saves like `weekly`.
  if(typeof rival!=='string'||(rival&&!/^[a-z0-9]{4,32}$/.test(rival)))throw Error('Invalid friend’s challenge.');this.rival=rival;
  // A GOAL on top of the round (round-goals.js): Sudden death or Bogey-free
  // nine, or ''. It changes nothing about how the round is played; it rides
  // through saves so a resumed round still counts for it.
  {const why=typeof goal==='string'?goalProblem(goal,{endless,holes,mode}):'Invalid round goal.';if(why)throw Error(why);this.goal=goal;}
  // WHICH ROUND THIS IS, for the player's history. It rides through every save,
  // mulligan and restore, so a round left and resumed is one entry, not two. A
  // save from before it existed gets one on its first load.
  this.uid=typeof uid==='string'&&/^[a-z0-9]{4,32}$/.test(uid)?uid:'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  // WHERE A BUILT COURSE'S CUPS ARE CUT (the course builder, stage 2): a built
  // course has no seed to fix its pins, so each round cuts its own from this
  // (built-world.js placeBuiltPins); saved with the round, so a resumed round
  // finds the same cups, and carried by a friend's challenge, so theirs does.
  this.pinSeed=typeof pinSeed==='string'&&/^[a-z0-9-]{4,40}$/.test(pinSeed)?pinSeed:this.uid;
  // A HANDICAP ROUND (net.js, the fairway-tour goal): each golfer's strokes,
  // hole by hole, worked out by main.js once the course is known (setNet);
  // null for a gross round, which is every round before.
  this.net=cleanNet(net,players.length);
  // Whether the round is played with handicaps at all: main.js works the
  // strokes out (setNet) whenever this is on and `net` is not there yet.
  // An endless run has no set of holes to give strokes on.
  if(handicaps&&endless)throw Error('Handicaps need a set of holes, so an endless run is played without them.');
  this.handicaps=!!handicaps;
  // A ROUND OF A TOUR EVENT (tour.js, tournament.js): which tour, event and
  // round, as `tour.event.round`, or ''. Rides through saves like `weekly`.
  if(typeof event!=='string'||(event&&!/^[a-z0-9]{2,40}\.[a-z0-9]{2,40}\.[0-3]$/.test(event)))throw Error('Invalid tour event.');this.event=event;
  // THE PAR 3 TEES (short-tees.js; piece 6, part 3, step 5): the whole group plays every hole
  // from its par 3 tee, par 3 on every hole (the owner, 9 December 2026: "A: The whole round:
  // everyone plays the par 3 tees, par 3 on every hole"). Off unless the round is set up with it,
  // and never on a course of the week, a tour event or a round with a goal (short-tees.js
  // `shortTeesAllowed`); a save
  // from before it existed has none, and is off. Rides through saves like `weekly`.
  if(typeof shortTees!=='boolean')throw Error('Invalid par 3 tee rule.');this.shortTees=shortTees&&shortTeesAllowed({weekly,event,goal});
  this.players=players.map((p,i)=>({...p,id:i}));this.mode=mode;this.holes=holes;this.gimme=gimme;this.hole=0;this.finished=false;this.endless=!!endless;this.seed=seed;this.pars=[];
  this.putting=puttingConfig(putting);this.history=[];this.puttCards=players.map(()=>[]);this.cards=players.map(()=>[]);this.teamCards={A:[],B:[]};this.match={A:0,B:0};this.beginHole();
 }
 beginHole(){this.relief=null;this.teePlaced=false;this.puttStrokes=this.players.map(()=>0);this.teamPutts={A:0,B:0};this.positions=this.players.map(()=>({x:0,z:0}));this.strokes=this.players.map(()=>0);this.done=this.players.map(()=>false);this.holeComplete=false;this.candidates=[];this.scrambleSelection=false;this.scrambleShots={A:0,B:0};
  // HONOURS. Who plays first is a rule of golf, not the order the names were
  // typed in: lowest score on the previous hole tees off first, and the rest
  // follow in the order they scored. The group's own order decides the first
  // tee, because nobody has a score to be ranked by yet.
  this.order=this.honoursOrder();this.active=this.order[0];}
 // The playing order for THIS hole, from the previous hole's cards.
 //
 // Ties keep the order they already had -- `sort` is stable, so two golfers who
 // both made four stay in the order they stood in, which is what a group does
 // rather than reshuffling itself for no reason. A golfer with no score for that
 // hole (one who joined mid-round) goes to the back rather than to the front,
 // which is where an undefined score would sort them.
 //
 // MATCH PLAY'S HONOUR IS THE SIDE'S (Rule 6.4a, 19 November 2026): the side
 // that won the hole -- on the team card, so net in a handicap match -- tees
 // off first, and on a halved hole the side that had the honour keeps it.
 // Before this the lowest single gross score led, which a side that lost the
 // hole on handicap strokes could hold.
 honoursOrder(){
  const previous=this.hole-1;
  const ids=this.players.map(p=>p.id);
  const base=Array.isArray(this.order)&&this.order.length===ids.length&&ids.every(id=>this.order.includes(id))?this.order.slice():ids;
  if(previous<0)return ids;
  const scoreOf=id=>this.cards[id]?.[previous];
  if(this.mode!=='match')return honours(base,scoreOf);
  const a=this.teamCards.A?.[previous],b=this.teamCards.B?.[previous];
  const held=this.players[base[0]]?.team;
  const leadSide=Number.isFinite(a)&&Number.isFinite(b)&&a!==b?(a<b?'A':'B'):held;
  return honours(base,scoreOf,{sideOf:id=>this.players[id]?.team,leadSide});
 }
 // WHO PLAYS NEXT once a shot is over, in a round played farthest-out
 // (play-order.js): golfers, or in a scramble the teams. -1 when everyone is in.
 nextUp(pin){
  const away=p=>pin&&p?Math.hypot(p.x-pin.x,p.z-pin.z):0;
  const order=this.order||this.players.map(p=>p.id);
  if(this.mode==='scramble'){
   const teams=[...new Set(order.map(id=>this.players[id].team))];
   const team=nextToPlay(teams,{done:t=>this.teamMembers(t).every(id=>this.done[id]),started:t=>this.scrambleShots[t]>0,away:t=>away(this.positions[this.teamMembers(t)[0]])});
   return team===null?-1:this.teamMembers(team)[0];
  }
  const id=nextToPlay(order,{done:i=>this.done[i],started:i=>this.strokes[i]>0,away:i=>away(this.positions[i])});
  return id===null?-1:id;
 }
 // Whether this round moves the turn after every shot: match play always, the
 // other formats when the group plays farthest-out.
 get farthestFirst(){return this.mode==='match'||this.playOrder==='farthest';}
 // The next golfer who has not holed out, IN PLAYING ORDER. -1 when everyone is
 // in, which is what tells the caller the hole is over.
 nextInOrder(){const id=(this.order||this.players.map(p=>p.id)).find(i=>!this.done[i]);return id===undefined?-1:id;}
 // EACH GOLFER'S OWN TEE (round 13, 17 October 2026): a golfer may carry `tee`,
 // and plays every hole from it; one without plays from the round's. A course
 // without that tee set plays the nearest it has (tees.js teeFor: up to six sets).
 teeOf(seat){return this.players[seat]?.tee||this.tee;}
 placeTee(tees){if(this.teePlaced)return;const have=Object.keys(tees),name=teeFor(this.tee,have)??have[0];this.tee=name;this.positions=this.players.map((_,i)=>{const t=tees[teeFor(this.teeOf(i),have)]||tees[name];return {x:t.x,z:t.z};});this.teePlaced=true;}
 // Change the group WITHOUT restarting. Every per-player array is resized in
 // step, matched by position: a golfer who stays keeps their scorecard, their
 // strokes on this hole and where their ball is sitting.
 //
 // A golfer who JOINS mid-round starts from the tee with nothing behind them.
 // Their earlier holes stay empty rather than being invented -- `cards` is
 // indexed by hole and the scorecard already guards every cell with
 // `Number.isFinite`, so a missing hole reads as not played, which is the truth.
 //
 // A golfer who LEAVES takes their card with them. That is what removing
 // somebody means, and it is why the button asks on a round in progress.
 setPlayers(next,tees){
  if(!Array.isArray(next)||next.length<1||next.length>4)throw Error('Choose 1–4 players.');
  if(!next.every(p=>p&&typeof p.name==='string'&&p.name.length<=24&&['A','B'].includes(p.team)&&validTee(p)))throw Error('Invalid player.');
  next=next.map(p=>{if(p.input!=='cpu'&&!p.cpu)return p;const cpu=cleanCpu(p.cpu);return cpu?{...p,input:'cpu',cpu}:{...p,input:'monitor',cpu:undefined};});
  if(this.mode==='match'&&new Set(next.map(p=>p.team)).size!==2)throw Error('Match play needs players on both teams.');
  if(this.mode==='skins'&&next.length<2)throw Error('Skins is for two to four golfers.');
  const tee=tees&&tees[teeFor(this.tee,Object.keys(tees))];
  // WHICH SEAT EACH GOLFER CAME FROM. `seat` is the id they held before the
  // edit; a golfer who has just been added has none.
  //
  // This used to resize by LENGTH -- slot `i` kept slot `i`, and the arrays were
  // simply truncated from the end. So removing the first of two golfers deleted
  // the SECOND one's card and handed the first one's strokes, ball and scorecard
  // to whoever was left, under the remaining name. The editor removes by
  // identity and this has to match it, or "remove Alex" removes Bo's round and
  // calls the result Bo.
  const before=this.players.length,wasActive=this.active;
  const from=next.map(p=>Number.isInteger(p.seat)&&p.seat>=0&&p.seat<before?p.seat:-1);
  const take=(arr,make)=>from.map(seat=>seat<0?make():arr[seat]);
  this.cards=take(this.cards,()=>[]);
  this.puttCards=take(this.puttCards,()=>[]);
  this.strokes=take(this.strokes,()=>0);
  this.puttStrokes=take(this.puttStrokes,()=>0);
  this.done=take(this.done,()=>false);
  // Handicap strokes follow their golfer; a golfer who joins gets none until
  // main.js works the group's strokes out again (setNet).
  if(this.net)this.net={...this.net,strokes:take(this.net.strokes,()=>[])};
  this.positions=from.map((seat,i)=>{if(seat>=0)return this.positions[seat];const own=tees&&next[i].tee&&tees[teeFor(next[i].tee,Object.keys(tees))]||tee;return own?{x:own.x,z:own.z}:{x:0,z:0};});
  // `seat` is an instruction to this method, not part of a golfer. Spreading it
  // through would persist it into every save and then be read back as a seat in
  // a group that has since changed.
  // `profile` is which player profile this golfer is: it rides through so a
  // golfer who stays keeps counting to the same profile, and one who joins
  // counts to theirs from their first shot.
  // `input` is how this golfer plays (playsWith, below): it rides through a
  // group change mid-round, so switching a golfer to the Swing Meter or back
  // to the monitor is just applying the group again.
  // `online` is which guest of an online room plays this seat (src/online/):
  // it follows its golfer like `profile` does.
  this.players=next.map((p,i)=>({name:p.name,team:p.team,hand:p.hand||'RH',...(typeof p.profile==='string'?{profile:p.profile}:{}),...(INPUTS.includes(p.input)?{input:p.input}:{}),...(p.tee?{tee:p.tee}:{}),...(onlineSeat(p.online)?{online:p.online}:{}),id:i}));
  // The playing order is a per-player array like the rest, but it holds ids
  // rather than values, so it is remapped rather than resized. A golfer who
  // left takes their place in it with them; one who joined goes to the back,
  // which is also where honours puts someone with no score on the last hole.
  const moved=new Map();from.forEach((seat,i)=>{if(seat>=0)moved.set(seat,i);});
  const kept=(this.order||[]).filter(id=>moved.has(id)).map(id=>moved.get(id));
  this.order=[...kept,...this.players.map(p=>p.id).filter(id=>!kept.includes(id))];
  // The golfer who was up keeps the turn if they are still here and still have
  // a ball in play; otherwise it passes to the next in order.
  // A golfer waiting to take relief keeps the choice if they stay; if they
  // leave, the choice goes with them.
  if(this.relief){const seat=moved.get(this.relief.player);this.relief=seat===undefined?null:{...this.relief,player:seat};}
  const stillHere=moved.get(wasActive);
  this.active=stillHere!==undefined&&!this.done[stillHere]?stillHere:Math.max(0,this.nextInOrder());
  return this.players;
 }
 get player(){return this.players[this.active];}
 get position(){return this.positions[this.active];}
 get team(){return this.player.team;}
 get stroke(){return this.mode==='scramble'?this.scrambleShots[this.team]+1:this.strokes[this.active]+1;}
 teamMembers(team){return this.players.filter(p=>p.team===team).map(p=>p.id);}
 takeShot(result,pin){
  if(this.relief)throw Error('Choose where to take relief first.');
  if(this.holeComplete||this.finished||this.scrambleSelection)throw Error('This round is not ready for a shot.');
  this.checkpoint();const i=this.active,puttStroke=result.puttStroke===true?1:0;
  // TROUBLE WAITS FOR A CHOICE. A ball in water or out of bounds used to be put
  // straight back where it was played from, a penalty stroke added -- stroke and
  // distance, which the Rules allow but do not require: in a penalty area the
  // golfer chooses (Rule 17.1d), and a round under Local Rule E-5 has a second
  // option out of bounds. So the stroke is counted now, the trouble is recorded
  // with where it was played from and where it crossed the edge, and nothing
  // else can happen until `takeRelief` is given the golfer's choice. The penalty
  // is added then, because how many strokes it costs depends on that choice.
  if(result.hazard){
   const at=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)?{x:p.x,z:p.z}:null;
   this.relief={player:i,hazard:String(result.hazard).slice(0,40),from:{...this.position},cross:at(result.cross),puttStroke};
   if(this.mode!=='scramble'){this.puttStrokes[i]=Math.round((this.puttStrokes[i]+puttStroke)*100)/100;this.strokes[i]=Math.round((this.strokes[i]+1)*100)/100;}
   return {holed:false,penalty:0,putts:0,complete:false,relief:true,player:i,score:this.mode==='scramble'?this.scrambleShots[this.players[i].team]:this.strokes[i],puttingTotal:this.mode==='scramble'?this.teamPutts[this.players[i].team]:this.puttStrokes[i]};
  }
  const position={x:result.end.x,z:result.end.z};
  const distance=Math.hypot(position.x-pin.x,position.z-pin.z);
  const putts=result.holed?0:awardedPutts(distance,result.onGreen===true,this.putting);
  const holed=!!result.holed,complete=holed||putts>0;
  if(this.mode==='scramble'){
   this.candidates.push({player:i,position,penalty:0,holed,putts,puttStroke,distance,hazard:null});
   if(holed){this.teamPutts[this.team]+=puttStroke;this.scrambleShots[this.team]+=1;this.finishTeam(this.team,pin);}
   else this.nextTeammate();
  }else{
   this.puttStrokes[i]=Math.round((this.puttStrokes[i]+puttStroke+putts)*100)/100;this.strokes[i]=Math.round((this.strokes[i]+1+putts)*100)/100;this.positions[i]=position;
   if(complete){this.done[i]=true;this.cards[i][this.hole]=this.strokes[i];this.puttCards[i][this.hole]=this.puttStrokes[i];}
   // Simulator stroke play, and skins, which is played the same way: keep the
   // same golfer until their ball is holed.
   // Played farthest-out (match play always), the turn goes to whoever is
   // away after every shot.
   if(!this.farthestFirst){if(complete)this.active=this.nextInOrder();}
   else this.active=this.nextUp(pin);
   if(this.done.every(Boolean))this.completeHole();
  }
  return {holed,penalty:0,putts,complete,player:i,score:this.mode==='scramble'?this.scrambleShots[this.players[i].team]:this.strokes[i],puttingTotal:this.mode==='scramble'?this.teamPutts[this.players[i].team]:this.puttStrokes[i]};
 }
 // THE GOLFER'S RELIEF, as main.js offers it from relief.js: where to play from
 // and how many penalty strokes that costs. One stroke for everything except
 // Local Rule E-5, which is two and only out of bounds. A ball is never holed
 // by a drop, so nothing here completes a hole.
 takeRelief({spot,penalty},pin){
  const r=this.relief;
  if(!r)throw Error('There is no ball to take relief for.');
  if(![1,2].includes(penalty))throw Error('Relief costs one penalty stroke, or two under Local Rule E-5.');
  if(penalty===2&&r.hazard!=='Out of bounds')throw Error('Two-stroke relief is only for a ball out of bounds.');
  if(!spot||!Number.isFinite(spot.x)||!Number.isFinite(spot.z)||Math.abs(spot.x)>20000||Math.abs(spot.z)>20000)throw Error('Choose a valid place to drop.');
  const i=r.player,position={x:spot.x,z:spot.z};
  this.relief=null;
  if(this.mode==='scramble'){
   // The team's options include this ball, played from where its golfer
   // dropped, carrying its own penalty -- chooseScramble adds it if taken.
   this.candidates.push({player:i,position,penalty,holed:false,putts:0,puttStroke:r.puttStroke||0,distance:Math.hypot(position.x-pin.x,position.z-pin.z),hazard:r.hazard});
   this.nextTeammate();
  }else{
   this.strokes[i]=Math.round((this.strokes[i]+penalty)*100)/100;this.positions[i]=position;
   // Hole-out order keeps the same golfer; farthest-out goes back to the
   // farthest ball, which a drop may have changed -- and a golfer sent back to
   // the tee plays after the others have teed off (Rule 6.4c).
   if(this.farthestFirst)this.active=this.nextUp(pin);
  }
  return {penalty,player:i,position};
 }
 // The next teammate still to hit, or the team's choice once everyone has.
 nextTeammate(){
  const remaining=this.teamMembers(this.team).filter(id=>!this.candidates.some(c=>c.player===id));
  if(remaining.length)this.active=remaining[0];else this.scrambleSelection=true;
 }
 // A SCRAMBLE'S CHOSEN BALL. Hole-out order keeps the team on it to the cup;
 // farthest-out passes the turn to whichever team is away (`pin` is needed for
 // that; without it the team plays on, as before).
 chooseScramble(index,pin){
  if(!this.scrambleSelection||!this.candidates[index])throw Error('Select a valid team shot.');
  const c=this.candidates[index],team=this.players[c.player].team;
  this.teamPutts[team]=Math.round((this.teamPutts[team]+(c.puttStroke||0)+(c.putts||0))*100)/100;this.scrambleShots[team]=Math.round((this.scrambleShots[team]+1+c.penalty+(c.putts||0))*100)/100;
  if(c.putts>0){this.finishTeam(team,pin);return;}
  for(const id of this.teamMembers(team))this.positions[id]={...c.position};
  this.candidates=[];this.scrambleSelection=false;this.active=this.teamMembers(team)[0];
  if(this.playOrder==='farthest'&&pin)this.active=this.nextUp(pin);
 }
 finishTeam(team,pin){for(const id of this.teamMembers(team)){this.done[id]=true;this.cards[id][this.hole]=this.scrambleShots[team];this.puttCards[id][this.hole]=this.teamPutts[team];}this.teamCards[team][this.hole]=this.scrambleShots[team];this.candidates=[];this.scrambleSelection=false;this.active=this.playOrder==='farthest'&&pin?this.nextUp(pin):this.nextInOrder();if(this.active<0)this.completeHole();}
 // The handicap strokes a golfer gets on a hole (0 in a gross round).
 strokesOn(seat,hole=this.hole){return this.net?.strokes?.[seat]?.[hole]||0;}
 // Set or clear the handicap strokes (net.js roundStrokes): {strokes, team}.
 setNet(net){this.net=cleanNet(net,this.players.length);}
 completeHole(){
  this.holeComplete=true;this.active=this.order?.[0]??0;
  if(this.mode==='match'){
   // Net best ball when the round is played with handicaps: each golfer's
   // score less their strokes on the hole; the team card keeps the net.
   const sc=i=>this.cards[i][this.hole]-this.strokesOn(i);
   const a=Math.min(...this.teamMembers('A').map(sc)),b=Math.min(...this.teamMembers('B').map(sc));
   // A net score below nothing (an ace on a hole with two strokes) is decided
   // as it is and written as 0, which a save can hold.
   this.teamCards.A[this.hole]=Math.max(0,a);this.teamCards.B[this.hole]=Math.max(0,b);if(a<b)this.match.A++;if(b<a)this.match.B++;
  }
  const lead=Math.abs(this.match.A-this.match.B),remaining=this.holes-this.hole-1;
  if(!this.endless&&(this.hole+1>=this.holes||(this.mode==='match'&&lead>remaining)))this.finished=true;
 }
 nextHole(){if(!this.holeComplete||this.finished)return false;this.hole++;this.beginHole();return true;}
 checkpoint(){const {history,...state}=this.toJSON();this.history.push(JSON.parse(JSON.stringify(state)));if(this.history.length>30)this.history.shift();}
 // A MULLIGAN IS A SHOT ON THE HOLE YOU ARE PLAYING. The history runs across
 // hole boundaries -- thirty shots deep, kept so a reload can still take one
 // back -- so on a fresh tee with nothing hit yet the top of it was the last
 // shot of the PREVIOUS hole. Pressing Mulligan there rewound a whole hole and
 // unrecorded its score: nothing you did on this hole was undone, which is the
 // one thing the button claims to do.
 //
 // Holing out does not end the chance to take one: the card is up for a few
 // seconds before the next tee, `holeComplete` is true, and taking back the putt
 // that just dropped is a reasonable thing to want.
 canMulligan(){const top=this.history[this.history.length-1];return !!top&&top.hole===this.hole;}
 mulligan(){if(!this.canMulligan())return false;const history=this.history.slice(),previous=Round.restore(history.pop(),false);Object.assign(this,previous);this.history=history;return true;}
 simDrop(position){if(this.relief)throw Error('Choose where to take relief first.');if(this.holeComplete||this.finished||this.scrambleSelection)throw Error('Finish the current team selection or start the next hole before dropping.');if(!Number.isFinite(position.x)||!Number.isFinite(position.z))throw Error('Choose a valid drop position.');const ids=this.mode==='scramble'?this.teamMembers(this.team):[this.active];if(this.mode==='scramble'&&this.candidates.length)throw Error('Choose the team lie before taking a drop.');for(const i of ids)this.positions[i]={x:position.x,z:position.z};}
 toJSON(){return {...this};}
 static restore(data,withHistory=true){
  // A save from before the order of play was a choice was played hole-out.
  data=upgradeSave(data);const r=new Round({...data,playOrder:data.playOrder===undefined?'holeOut':data.playOrder,shortTees:data.shortTees===true});r.teePlaced=data.teePlaced!==false;if(!Number.isInteger(data.hole)||data.hole<0||(!r.endless&&data.hole>=r.holes)||data.hole>9999)throw Error('Invalid saved hole.');
  for(const key of ['cards','positions','strokes','done'])if(!Array.isArray(data[key])||data[key].length!==r.players.length)throw Error('Invalid saved round.');
  const integer=v=>Number.isInteger(v)&&v>=0&&v<=999,score=v=>Number.isFinite(v)&&v>=0&&v<=999&&Math.abs(v*100-Math.round(v*100))<1e-6;
  // A HOLE NOBODY SCORED. A golfer who joins mid-round has no score for the
  // holes before, and neither has a scramble team that forms mid-round: their
  // rows are sparse, and a save writes each gap as null. This refused null, so
  // every save after somebody joined -- Continue, the library, and the
  // mulligan, which restores its own snapshots -- threw "Invalid saved player
  // state" (found by tests/round-matrix.test.mjs, 16 October 2026). A gap is
  // allowed, and goes back to being a gap -- an explicit undefined, which a
  // mulligan snapshot taken from a loaded round then carries, so that is
  // allowed too.
  const slot=v=>v===null||v===undefined||score(v),gaps=row=>row.map(v=>v===null?undefined:v);
  if(!Number.isInteger(data.active)||data.active<0||data.active>=r.players.length||!data.strokes.every(score)||!data.done.every(v=>typeof v==='boolean')||!data.cards.every(row=>Array.isArray(row)&&(r.endless||row.length<=r.holes)&&row.every(slot))||!data.positions.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<20000&&Math.abs(p.z)<20000))throw Error('Invalid saved player state.');
  if(!['finished','holeComplete','scrambleSelection'].every(k=>typeof data[k]==='boolean')||!['A','B'].every(t=>score(data.scrambleShots?.[t])&&integer(data.match?.[t])&&Array.isArray(data.teamCards?.[t])&&data.teamCards[t].every(slot)))throw Error('Invalid saved scores.');
  if(!Array.isArray(data.candidates)||data.candidates.length>4||!data.candidates.every(c=>c&&integer(c.player)&&c.player<r.players.length&&Number.isFinite(c.position?.x)&&Number.isFinite(c.position?.z)&&[0,1,2].includes(c.penalty)&&typeof c.holed==='boolean'&&Number.isFinite(c.distance)&&(c.putts===undefined||(score(c.putts)&&c.putts<=3))))throw Error('Invalid scramble candidates.');
  if(data.puttCards!==undefined){if(!Array.isArray(data.puttCards)||data.puttCards.length!==r.players.length||!data.puttCards.every(row=>Array.isArray(row)&&(r.endless||row.length<=r.holes)&&row.every(slot))||!Array.isArray(data.puttStrokes)||data.puttStrokes.length!==r.players.length||!data.puttStrokes.every(score)||!['A','B'].every(t=>score(data.teamPutts?.[t])))throw Error('Invalid putting statistics.');r.puttCards=data.puttCards.map(gaps);r.puttStrokes=data.puttStrokes;r.teamPutts=data.teamPutts;}
  if(data.pars!==undefined){if(!Array.isArray(data.pars)||data.pars.length>9999||!data.pars.every(v=>v===null||(Number.isInteger(v)&&v>=3&&v<=6)))throw Error('Invalid saved pars.');r.pars=data.pars;}
  for(const k of ['hole','finished','cards','teamCards','match','positions','strokes','done','active','holeComplete','candidates','scrambleSelection','scrambleShots'])r[k]=data[k];
  r.cards=r.cards.map(gaps);r.teamCards={A:gaps(r.teamCards.A),B:gaps(r.teamCards.B)};
  // A ball waiting for its relief choice. Anything that is not a clean record
  // of one is refused rather than guessed at, like every other field here.
  if(data.relief!==undefined&&data.relief!==null){
   const x=data.relief,pt=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<20000&&Math.abs(p.z)<20000;
   if(!integer(x.player)||x.player>=r.players.length||typeof x.hazard!=='string'||x.hazard.length>40||!pt(x.from)||(x.cross!==null&&x.cross!==undefined&&!pt(x.cross))||![0,1,undefined].includes(x.puttStroke))throw Error('Invalid relief in progress.');
   r.relief={player:x.player,hazard:x.hazard,from:{x:x.from.x,z:x.from.z},cross:x.cross?{x:x.cross.x,z:x.cross.z}:null,puttStroke:x.puttStroke||0};
  }
  // The playing order, if the save has one. A save written before honours
  // existed does not, and anything that is not a clean permutation of the
  // players is not trusted -- an order missing a golfer would drop them from the
  // hole entirely, which is worse than losing whose turn it was.
  const ids=r.players.map(p=>p.id);
  r.order=Array.isArray(data.order)&&data.order.length===ids.length&&ids.every(id=>data.order.includes(id))?data.order.slice():ids;if(withHistory&&data.history){if(!Array.isArray(data.history)||data.history.length>30)throw Error('Invalid mulligan history.');r.history=data.history.map(s=>{const {history,...state}=Round.restore(s,false).toJSON();return state;});}return r;
 }
}
