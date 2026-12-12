import test from 'node:test';
import assert from 'node:assert/strict';
import {SCHEMA_VERSION,GENERATOR_VERSION,SETTINGS,FIELD,CATEGORIES,BIOME_KEYS,DEFAULT_COURSE,bound,validateSettings,migrateSettings,generationKeys,PLAY_KEYS,playScope} from '../src/settings-schema.js';
import {randomSettings,surpriseSettings,STARTING_CHOICES,STARTING_COURSE} from '../src/settings-schema.js';
import {BIOMES,generateCourse,random} from '../src/course.js';

test('the schema is the single source of defaults, and every entry is complete',()=>{
 assert(Number.isInteger(SCHEMA_VERSION)&&SCHEMA_VERSION>=1);
 assert(Number.isInteger(GENERATOR_VERSION)&&GENERATOR_VERSION>=1);
 const categories=new Set(CATEGORIES.map(([k])=>k));
 for(const f of SETTINGS){
  assert(f.key&&f.label&&f.tip,`${f.key} needs a label and help text`);
  assert(categories.has(f.category),`${f.key} sits in an unknown category`);
  // `hand`: the Architect's hand-shaped features, a list the studio's Hand
  // tools edit (hand-tools.js; the owner's review).
  // `drawing`: the course layout drawing, a short string (layout-drawing.js; schema 54).
  assert(['range','int','choice','toggle','text','hand','drawing'].includes(f.kind),`${f.key} has an unknown kind`);
  assert(f.def!==undefined,`${f.key} needs a default`);
 }
 assert.equal(new Set(SETTINGS.map(f=>f.key)).size,SETTINGS.length,'duplicate setting key');
 assert.deepEqual(Object.keys(DEFAULT_COURSE).sort(),generationKeys().sort());
 // Defaults must themselves be valid, or a fresh course starts out rejected.
 assert.doesNotThrow(()=>validateSettings(DEFAULT_COURSE));
});

test('every setting belongs to exactly one rendered category, in a sensible order',()=>{
 // The studio panel renders CATEGORIES in order and filters SETTINGS by
 // category, so a setting in no category would silently never be shown.
 const used=new Set();
 let covered=0;
 for(const [key,label,note] of CATEGORIES){
  assert(label&&typeof label==='string',`${key} needs a heading`);
  assert(!used.has(key),`duplicate category ${key}`);
  used.add(key);
  if(note!==undefined)assert(typeof note==='string'&&note.length>20,`${key}'s note should say something useful`);
  const members=SETTINGS.filter(f=>f.category===key);
  assert(members.length,`category ${key} renders a heading with nothing under it`);
  covered+=members.length;
 }
 assert.equal(covered,SETTINGS.length,'every setting must fall into a rendered category');
 // Help text is what the panel shows behind each control's hint button.
 for(const f of SETTINGS)assert(f.tip.length>25&&f.tip.trim()===f.tip,`${f.key} needs real help text`);
});

test('the schema key lists stay in step with the modules that own them',()=>{
 assert.deepEqual(BIOME_KEYS.slice().sort(),Object.keys(BIOMES).sort());
});

test('validation rejects out-of-range, wrong-typed and contradictory settings',()=>{
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,trees:140}),/Tree density/);
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,lakes:1.5}),/whole number/);
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,homes:'yes'}),/on or off/);
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,biome:'tundra'}),/not a recognised option/);
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,seed:''}),/Course seed/);
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,seed:'x'.repeat(51)}),/Course seed/);
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,waterMin:4,waterMax:2}),/cannot exceed/);
 // Bounds that depend on another field follow it: 6480 yd is a normal eighteen
 // and far past the longest nine.
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,holes:9,courseYards:6480}),/Course length/);
 assert.doesNotThrow(()=>validateSettings({...DEFAULT_COURSE,holes:18,courseYards:6480}));
 assert.equal(bound(FIELD.courseYards.max,{holes:9}),4230);
 assert.equal(bound(FIELD.courseYards.max,{holes:18}),8460);
});

test('play-scope settings survive validation instead of being stripped',()=>{
 const out=validateSettings({...DEFAULT_COURSE,turf:{stimp:11},clubYardages:{driver:260},style:'cartoon'});
 assert.equal(out.turf.stimp,11);
 assert.equal(out.clubYardages.driver,260);
 assert.equal(out.style,'cartoon');
});

test('every schema version between 1 and the current one has a migration',()=>{
 // A gap here is silent: the loop in migrateSettings simply skips the missing
 // step, and a save arrives short of whatever that version added. Adding a
 // setting means bumping SCHEMA_VERSION and writing the step that supplies it --
 // this is the assertion that notices when only the first half was done.
 for(let v=1;v<SCHEMA_VERSION;v++){
  const migrated=migrateSettings({seed:'STEP',biome:v<17?'pnw':'pacnw'},v); // the keys were renamed going into 17
  assert.doesNotThrow(()=>validateSettings(migrated),`a version ${v} save does not survive migration`);
  for(const f of SETTINGS)
   assert.notEqual(migrated[f.key],undefined,`a version ${v} save comes through without ${f.key}`);
 }
});
test('a version 1 save migrates silently: dead tee toggles go, pond size arrives',()=>{
 const legacy={seed:'OLD',biome:'links',water:60,teeBlue:true,teeWhite:false,teeRed:true,turf:{stimp:9}};
 const s=migrateSettings(legacy,1);
 assert.equal(s.teeBlue,undefined);
 assert.equal(s.teeWhite,undefined);
 assert.equal(s.teeRed,undefined);
 // 120 is the size the generator always used, so a migrated course keeps its ponds.
 assert.equal(s.pondSize,120);
 assert.equal(s.seed,'OLD');
 assert.equal(s.biome,'seaside','the Scottish Links became Seaside Links (8 November 2026)');
 assert.equal(s.water,60);
 assert.equal(s.turf.stimp,9,'play settings ride along untouched');
 // 3 -> 4: hole locations started moving through the week. A save from before
 // that was played with the cup in the middle of its greens, so it comes back as
 // Thursday -- the gentlest setup -- rather than whatever a later day would cut.
 assert.equal(s.pinDay,'Thursday');
 assert.doesNotThrow(()=>validateSettings(s));
});

test('a save from before raised greens, punchbowls and false fronts keeps none of them',()=>{
 // 8 -> 9. Their greens change shape anyway (GENERATOR_VERSION 33, which the
 // player is told about); what the migration must not do is quietly hand an old
 // course a quarter of its greens on pedestals as well.
 const old={...DEFAULT_COURSE,seed:'OLDGREENS'};
 delete old.raisedGreens;delete old.sunkenGreens;delete old.falseFronts;
 const s=migrateSettings(old,8);
 assert.equal(s.raisedGreens,0);assert.equal(s.sunkenGreens,0);assert.equal(s.falseFronts,0);
 assert.doesNotThrow(()=>validateSettings(s));
 // And a new course gets the defaults.
 assert.ok(DEFAULT_COURSE.raisedGreens>0&&DEFAULT_COURSE.falseFronts>0);
});

// 47 -> 48 (26 November 2026): the mowing styles. A save from before was
// mown in stripes on the fairways and diamonds on the greens; it still is.
test('a save from before the mowing styles keeps stripes and diamonds',()=>{
 const old={...DEFAULT_COURSE,seed:'OLDMOWING'};
 delete old.mowFairway;delete old.mowGreen;
 const s=validateSettings(migrateSettings(old,47));
 assert.equal(s.mowFairway,'stripes');assert.equal(s.mowGreen,'diamonds');
 assert.deepEqual(FIELD.mowFairway.options,['stripes','checker','diamonds']);
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,mowGreen:'plaid'}));
});

// 48 -> 49 (5 December 2026): the wind is the round's (piece 2, step C6). A
// save keeps its two numbers as its round's; a course and a code lose them.
test('a schema 48 save keeps its wind as the round\'s; a 48 course or course code reads with none',async()=>{
 const {courseSettings,exportCourse,importCourse,checksum}=await import('../src/course-library.js');
 const s=validateSettings(migrateSettings({...DEFAULT_COURSE,seed:'OLDWIND',wind:7,windDirection:200},48));
 assert.equal(s.wind,7);assert.equal(s.windDirection,200);
 assert.ok(PLAY_KEYS.includes('wind')&&PLAY_KEYS.includes('windDirection'));
 const course=courseSettings(s);
 assert.ok(!('wind' in course)&&!('windDirection' in course),'a course has no wind');
 assert.equal(course.seed,'OLDWIND');
 // A 48 save that carried none meant the old defaults: written in.
 const bare=migrateSettings({seed:'NOWIND'},48);
 assert.equal(bare.wind,4);assert.equal(bare.windDirection,65);
 // A course code made at 48, its wind among its differences: read, it has none.
 const body=Buffer.from(JSON.stringify({v:48,g:1,n:'Old windy',d:{seed:'OLDWIND',wind:7,windDirection:200}})).toString('base64url');
 const read=importCourse(`FW1.${body}.${checksum(body)}`);
 assert.ok(!('wind' in read.settings)&&!('windDirection' in read.settings));
 assert.equal(read.settings.seed,'OLDWIND');
 // And a code made now never writes one.
 const code=exportCourse({name:'New',settings:{...DEFAULT_COURSE,seed:'NEW',wind:16,windDirection:10}});
 assert.ok(!/wind/.test(Buffer.from(code.split('.')[1],'base64url').toString()));
 // Its old slider is gone from the course's controls.
 assert.ok(!SETTINGS.some(f=>f.key==='wind'||f.key==='windDirection'));
});

// 50 -> 51 (8 December 2026): `roughBorder`, a generation switch, off by default (the owner: "we
// should not interrupt it at default settings"). A save from schema 50 loads and takes the default;
// a course code from before imports with it off; one with it on round-trips.
test('a schema 50 save loads with the rough border off; the switch round-trips in a course code',async()=>{
 const {exportCourse,importCourse}=await import('../src/course-library.js');
 // (Pinned at 51 until schema 52 added `woodsSetback`, below.)
 assert.ok(SCHEMA_VERSION>=51);
 assert.equal(FIELD.roughBorder.kind,'toggle');
 assert.equal(DEFAULT_COURSE.roughBorder,false);
 assert.ok(generationKeys().includes('roughBorder'),'it changes the ground, so it is a generation key');
 const old={...DEFAULT_COURSE,seed:'OLDBORDER'};delete old.roughBorder;
 const s=validateSettings(migrateSettings(old,50));
 assert.equal(s.roughBorder,false);
 for(const on of [false,true]){
  const code=exportCourse({name:'Border',settings:{...DEFAULT_COURSE,seed:'BORDER',roughBorder:on}});
  assert.equal(importCourse(code).settings.roughBorder??false,on,`roughBorder ${on}`);
 }
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,roughBorder:'yes'}));
});

// 51 -> 52 (9 December 2026): `woodsSetback`, the nearest the woods set by the land may come to a
// hole, 25 m by default (stands.js STAND_FIELD.clearMin). A save from schema 51 loads and takes it;
// a course code carries it only when it differs, and round-trips.
test('a schema 51 save loads with the woods set back 25 m; the setting round-trips in a course code',async()=>{
 const {exportCourse,importCourse}=await import('../src/course-library.js');
 const {STAND_FIELD}=await import('../src/stands.js');
 // (Pinned at 52 until schema 53 added `difficulty`, below.)
 assert.ok(SCHEMA_VERSION>=52);
 const f=FIELD.woodsSetback;
 assert.equal(f.kind,'range');assert.equal(f.category,'scenery');
 assert.equal(f.def,STAND_FIELD.clearMin,'the default is generator 131\'s clearance');
 assert.deepEqual([f.min,f.max,f.step],[15,80,5]);
 assert.ok(generationKeys().includes('woodsSetback'),'it moves the woods, so it is a generation key');
 const old={...DEFAULT_COURSE,seed:'OLDWOODS'};delete old.woodsSetback;
 const s=validateSettings(migrateSettings(old,51));
 assert.equal(s.woodsSetback,25);
 const bare=importCourse(exportCourse({name:'Woods',settings:{...DEFAULT_COURSE,seed:'WOODS'}}));
 assert.equal(bare.settings.woodsSetback??DEFAULT_COURSE.woodsSetback,25);
 const code=exportCourse({name:'Woods',settings:{...DEFAULT_COURSE,seed:'WOODS',woodsSetback:60}});
 assert.equal(importCourse(code).settings.woodsSetback,60);
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,woodsSetback:10}),/Woods setback/);
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,woodsSetback:90}),/Woods setback/);
});

// 52 -> 53 (11 December 2026): `difficulty`, Course difficulty (piece 6, part 5). A save from
// schema 52 loads at Standard, the course it was; a course code carries a step only when it is
// not Standard, and round-trips; the random rolls stay at Standard.
test('a schema 52 save loads at Standard difficulty; the step round-trips in a course code',async()=>{
 const {exportCourse,importCourse}=await import('../src/course-library.js');
 // (Pinned at 53 until schema 54 took the shapes away, below.)
 assert.ok(SCHEMA_VERSION>=53);
 const f=FIELD.difficulty;
 assert.equal(f.kind,'choice');assert.equal(f.category,'course');assert.equal(f.def,'standard');
 assert.deepEqual(f.options,['beginner','casual','standard','tough','championship']);
 assert.deepEqual(f.options.map(o=>f.names[o]),['Beginner','Casual','Standard','Tough','Championship']);
 assert.equal(SETTINGS.filter(x=>x.category==='course')[0].key,'difficulty','first in its category');
 assert.ok(generationKeys().includes('difficulty'));
 const old={...DEFAULT_COURSE,seed:'OLDSTEP'};delete old.difficulty;
 assert.equal(validateSettings(migrateSettings(old,52)).difficulty,'standard');
 const bare=importCourse(exportCourse({name:'Step',settings:{...DEFAULT_COURSE,seed:'STEP'}}));
 assert.equal(bare.settings.difficulty??DEFAULT_COURSE.difficulty,'standard');
 for(const step of f.options){
  const code=exportCourse({name:'Step',settings:{...DEFAULT_COURSE,seed:'STEP',difficulty:step}});
  assert.equal(importCourse(code).settings.difficulty??'standard',step,step);
 }
 for(let i=0;i<20;i++){let n=i*7919;const r=()=>((n=(n*16807+11)%2147483647)/2147483647);assert.equal(randomSettings(r).difficulty,'standard');}
 assert.throws(()=>validateSettings({...DEFAULT_COURSE,difficulty:'easy'}),/Course difficulty/);
});

// 53 -> 54 (11 December 2026): the ready-made shapes (`footprint`) are gone and the layout drawing
// (`layoutDrawing`, layout-drawing.js) is in their place (piece 6, part 6, step 1). A save or a code
// naming a shape loads, and grows the SAME course as the seed without it; a drawing round-trips in
// a code, and a broken one loads as none.
// A real schema 53 code, printed by the build before this step (ad6908d3): `exportCourse` of
// {...DEFAULT_COURSE, seed:'OLDSHAPE', footprint:'figure8'}, named 'Old shape'.
const CODE_53_FIGURE8='FW1.eyJ2Ijo1MywiZyI6MTUwLCJuIjoiT2xkIHNoYXBlIiwiZCI6eyJzZWVkIjoiT0xEU0hBUEUiLCJmb290cHJpbnQiOiJmaWd1cmU4In19.lgs2iz';
test('a schema 53 save or code naming a shape loads without it; a drawing round-trips, a broken one loads as none',async()=>{
 const {exportCourse,importCourse,checksum}=await import('../src/course-library.js');
 assert.equal(SCHEMA_VERSION,54);
 assert.equal(FIELD.footprint,undefined,'the shape is gone');
 const f=FIELD.layoutDrawing;
 assert.equal(f.kind,'drawing');assert.equal(f.category,'landscape');assert.equal(f.def,'');
 assert.ok(generationKeys().includes('layoutDrawing'));
 // A schema 53 save with a shape.
 const old={...DEFAULT_COURSE,seed:'OLDSHAPE',footprint:'figure8'};delete old.layoutDrawing;
 const s=validateSettings(migrateSettings(old,53));
 assert.ok(!('footprint' in s));
 assert.equal(s.layoutDrawing,'');
 assert.deepEqual(s,validateSettings({...DEFAULT_COURSE,seed:'OLDSHAPE'}));
 // The real old code.
 const rec=importCourse(CODE_53_FIGURE8);
 assert.equal(rec.name,'Old shape');assert.equal(rec.generator,150);
 assert.ok(!('footprint' in rec.settings));
 assert.deepEqual(validateSettings(rec.settings),validateSettings({...DEFAULT_COURSE,seed:'OLDSHAPE'}));
 // A drawing round-trips; none is never written into a code.
 for(const d of ['cAA__','cAAgg_A__','hAAgg.ggzz','h.AAzz..zzAA']){
  const code=exportCourse({name:'Drawn',settings:{...DEFAULT_COURSE,seed:'DRAWN',layoutDrawing:d}});
  assert.equal(importCourse(code).settings.layoutDrawing,d,d);
 }
 const bareBody=exportCourse({name:'Bare',settings:{...DEFAULT_COURSE}}).split('.')[1];
 assert.ok(!('layoutDrawing' in JSON.parse(Buffer.from(bareBody,'base64url').toString()).d));
 // A stranger's code with a broken drawing loads, with none.
 for(const bad of ['c','cA','x12','c!!@@','hAA','c'+'AB'.repeat(200),42,null,{}]){
  const body=Buffer.from(JSON.stringify({v:54,g:150,n:'Broken',d:{seed:'BROKEN',layoutDrawing:bad}})).toString('base64url');
  const rec2=importCourse(`FW1.${body}.${checksum(body)}`);
  assert.equal(rec2.settings.layoutDrawing,'',JSON.stringify(bad));
  assert.equal(validateSettings({...DEFAULT_COURSE,layoutDrawing:bad}).layoutDrawing,'');
 }
 // Never rolled.
 for(let i=0;i<20;i++){let n=i*7919;const r=()=>((n=(n*16807+11)%2147483647)/2147483647);const rolled=randomSettings(r);assert.equal(rolled.layoutDrawing,'');assert.ok(!('footprint' in rolled));}
});

// The same course to the hole: an object that still carries a shape (a profile's Replay record
// skips migration) grows the very course the seed grows without it.
test('a shape left in the settings grows the same course as without it',async()=>{
 const {generateWorld}=await import('../src/course.js');
 const sig=w=>JSON.stringify({halfX:w.halfX,halfZ:w.halfZ,holes:w.holes.map(h=>[h.par,h.yards,h.worldTee,h.worldGreen])});
 const clean=generateWorld({...DEFAULT_COURSE,seed:'OLDSHAPE',holes:9});
 const shaped=generateWorld({...DEFAULT_COURSE,seed:'OLDSHAPE',holes:9,footprint:'figure8'});
 assert.equal(sig(shaped),sig(clean));
});

// 49 -> 50 (5 December 2026): the season is the round's, and only spring,
// summer and autumn remain, summer the default (the owner).
test('a schema 49 save keeps spring or autumn, and winter or today read as summer; a course carries no season',async()=>{
 const {courseSettings,exportCourse,importCourse,checksum}=await import('../src/course-library.js');
 // (Pinned at 50 until schema 51 added `roughBorder`, below: the season's step is 49 -> 50 whatever
 // comes after it.)
 assert.ok(SCHEMA_VERSION>=50);
 assert.ok(PLAY_KEYS.includes('season'));
 assert.ok(!SETTINGS.some(f=>f.key==='season'),'not a course control');
 assert.ok(!('season' in DEFAULT_COURSE)&&!generationKeys().includes('season'));
 for(const [old,now] of [['winter','summer'],['today','summer'],['spring','spring'],['autumn','autumn'],['summer','summer'],[undefined,'summer']]){
  const s=validateSettings(migrateSettings({...DEFAULT_COURSE,seed:'OLDSEASON',...(old?{season:old}:{})},49));
  assert.equal(s.season,now,`49 ${old}`);
  assert.equal(playScope(s).season,now);
  assert.ok(!('season' in courseSettings(s)),'a course has no season');
 }
 // A record that skips migration (a profile's Replay) is set right, never refused.
 assert.equal(validateSettings({...DEFAULT_COURSE,season:'today'}).season,'summer');
 assert.equal(validateSettings({...DEFAULT_COURSE,season:'winter'}).season,'summer');
 assert.equal(validateSettings({...DEFAULT_COURSE,season:'autumn'}).season,'autumn');
 // A new course object has none.
 assert.ok(!('season' in validateSettings({})));
 // A course code made at 49 with a season among its differences: it imports, without one.
 for(const season of ['winter','today','autumn']){
  const body=Buffer.from(JSON.stringify({v:49,g:1,n:'Old season',d:{seed:'OLDSEASON',season}})).toString('base64url');
  const read=importCourse(`FW1.${body}.${checksum(body)}`);
  assert.ok(!('season' in read.settings),season);
  assert.equal(read.settings.seed,'OLDSEASON');
 }
 // And a code made now never writes one.
 const code=exportCourse({name:'New',settings:{...DEFAULT_COURSE,seed:'NEW',season:'autumn'}});
 assert.ok(!/season/.test(Buffer.from(code.split('.')[1],'base64url').toString()));
});

test('the green slope slider warns past 75%, and says 100% is extreme',()=>{
 // The studio turns the slider red and shows this note past `above`; the owner
 // asked for the top of the range to be called out. A warning is not a setting,
 // so it must not reach a saved settings object.
 const w=FIELD.greenDifficulty.warn;
 assert.equal(w.above,75);
 assert.ok(/100%/.test(w.text)&&/extreme/.test(w.text),w.text);
 assert.ok(w.toast.length<60,'the toast is one short line');
 assert.ok(!('warn' in DEFAULT_COURSE));
});

test('migrating an already current save is a no-op, and gaps fall back to defaults',()=>{
 const current=validateSettings({...DEFAULT_COURSE,water:80});
 assert.deepEqual(migrateSettings(current,SCHEMA_VERSION),current);
 const sparse=migrateSettings({seed:'SPARSE'},SCHEMA_VERSION);
 assert.equal(sparse.seed,'SPARSE');
 assert.equal(sparse.trees,DEFAULT_COURSE.trees);
 assert.doesNotThrow(()=>validateSettings(sparse));
});

// HAUNTED HOLLOW WAS REMOVED (the owner, 2 November 2026): a save on it opens
// on Autumn, the landscape that stood in for it out of season -- New England
// since the landscapes' new keys (schema 17).
test('a save on Haunted Hollow opens on Autumn, New England, now Classic Parkland',()=>{
 const s=migrateSettings({...DEFAULT_COURSE,seed:'GLOAM',biome:'haunted'},14);
 assert.equal(s.biome,'parkland');
 assert.equal(validateSettings(s).biome,'parkland');
 assert.ok(!BIOME_KEYS.includes('haunted'));
});

// THE LANDSCAPES' NEW KEYS (schema 17, 2 November 2026): a save on every old
// key opens on the landscape it became, and keeps everything else.
test('a save on an old landscape key opens on its new one',()=>{
 // (Since 8 November 2026 Puget Sound, Lakeshore Dunes and the Links are the Pacific Northwest and Seaside Links.)
 const to={pnw:'pacnw',desert:'dmountain',mountain:'mountains',midwest:'parkland',island:'flpalms',autumn:'parkland',lakeshore:'seaside',redwood:'redwood',links:'seaside'};
 for(const [old,now] of Object.entries(to)){
  const s=migrateSettings({...DEFAULT_COURSE,seed:'RENAMED',biome:old,trees:37},16);
  assert.equal(validateSettings(s).biome,now,old);
  assert.equal(s.trees,37);
  assert.ok(!BIOME_KEYS.includes(old)||old===now);
 }
});

// ARCHITECT WAS REMOVED (the owner, 2 November 2026): a save that carried the
// designer and its four dials opens as the generator's course of its seed.
test('a save from an Architect course opens as a generated one',()=>{
 const s=migrateSettings({...DEFAULT_COURSE,seed:'ARCH',biome:'links',designer:'architect',archStyle:'links',archClub:'championship',archAge:'old',archStory:'lots'},15);
 for(const k of ['designer','archStyle','archClub','archAge','archStory'])assert.ok(!(k in s),`${k} kept`);
 assert.equal(s.seed,'ARCH');assert.equal(s.biome,'seaside');
 assert.doesNotThrow(()=>validateSettings(s));
});

test('a surprise course is always valid, always a nine, and never the same twice',()=>{
 const seeds=new Set(),biomes=new Set();
 for(let i=0;i<60;i++){
  const s=randomSettings(random('surprise-'+i));
  // Whatever it rolls must pass the same validator a hand-made course faces.
  assert.doesNotThrow(()=>validateSettings(s),`roll ${i} produced settings the validator rejects`);
  assert.equal(s.holes,9,'a surprise round should not be a ten-second eighteen-hole wait');
  assert(s.waterMin<=s.waterMax);
  assert(s.courseYards>=9*110&&s.courseYards<=9*470);
  seeds.add(s.seed);biomes.add(s.biome);
 }
 assert(seeds.size>55,`only ${seeds.size} distinct seeds in 60 rolls`);
 assert(biomes.size>=5,`only ${biomes.size} biomes in 60 rolls`);
 // Overrides win, so callers can pin anything they need.
 assert.equal(randomSettings(random('x'),{biome:'seaside',holes:18,courseYards:6480}).biome,'seaside');
 assert.equal(randomSettings(random('x'),{holes:18,courseYards:6480}).holes,18);
});

// THE STARTING COURSE (settings-schema.js STARTING_CHOICES; the owner, 12
// November 2026): what a new course is for the course of the week, Surprise
// me and the Course Builder. The defaults themselves must not move -- a
// missing key in a code or a save means the default.
test('the starting course is the owner\'s choices on the defaults, and the defaults have not moved',()=>{
 assert.deepEqual({...STARTING_CHOICES},{doglegs:30,width:42,semiRough:4,greenShape:70,greenScale:110,raisedGreens:5,sunkenGreens:5,falseFronts:5,
  fairwayBunkers:20,bunkerShape:90,bunkerGap:4,water:15,waterMin:2,waterMax:5,lakes:1,trees:80,greenTrees:50,fairwayFeature:5});
 for(const [k,v] of Object.entries(STARTING_CHOICES)){
  const f=FIELD[k];
  assert.ok(f,`${k} is not a setting`);
  assert.ok(v>=bound(f.min,STARTING_COURSE)&&v<=bound(f.max,STARTING_COURSE),`${k} is outside its control`);
  assert.notEqual(v,f.def,`${k} is listed and is only the default`);
  // On the slider's own steps, so the builder's control can show it.
  assert.ok(Math.abs((v-f.min)/(f.step||1)-Math.round((v-f.min)/(f.step||1)))<1e-6,`${k} is between two steps of its control`);
 }
 assert.doesNotThrow(()=>validateSettings(STARTING_COURSE));
 assert.deepEqual(STARTING_COURSE,{...DEFAULT_COURSE,...STARTING_CHOICES});
 // What the defaults were before the starting course existed, for the
 // settings it changes: codes, Endless, the Challenge Course and the range hang on them.
 const were={doglegs:65,width:38,semiRough:6,greenShape:30,greenScale:100,raisedGreens:25,sunkenGreens:10,falseFronts:20,
  fairwayBunkers:35,bunkerShape:30,bunkerGap:2,water:35,waterMin:.5,waterMax:2.5,lakes:0,trees:65,greenTrees:40,fairwayFeature:20};
 for(const [k,v] of Object.entries(were))assert.equal(DEFAULT_COURSE[k],v,`the default ${k} moved`);
});

test('Surprise me rolls a nine on the starting course: the owner\'s choices held, the rest rolled',()=>{
 const seeds=new Set(),biomes=new Set(),lands=new Set(),yards=new Set();
 for(let i=0;i<60;i++){
  const s=surpriseSettings(random('surprise-me-'+i));
  assert.doesNotThrow(()=>validateSettings(s),`roll ${i}`);
  assert.equal(s.holes,9);
  for(const [k,v] of Object.entries(STARTING_CHOICES))assert.equal(s[k],v,`roll ${i}: ${k}`);
  seeds.add(s.seed);biomes.add(s.biome);lands.add(s.landform);yards.add(s.courseYards);
 }
 assert(seeds.size>55&&biomes.size>=5&&lands.size>20&&yards.size>20,'the rest should still roll');
 // The roll underneath is untouched: Endless grows its holes from it.
 const a=randomSettings(random('same')),b=surpriseSettings(random('same'));
 for(const k of Object.keys(a))if(!(k in STARTING_CHOICES))assert.equal(b[k],a[k],k);
});

test('the pond size default reproduces the dimensions earlier courses were built with',()=>{
 for(const seed of ['PONDS-A','PONDS-B']){
  const base=generateCourse({seed,water:100});
  const explicit=generateCourse({seed,water:100,pondSize:120});
  assert.deepEqual(explicit.ponds.map(p=>[p.rx,p.rz]),base.ponds.map(p=>[p.rx,p.rz]));
  const bigger=generateCourse({seed,water:100,pondSize:240});
  assert(bigger.ponds.length>0,'this fixture needs ponds to be meaningful');
  for(let i=0;i<bigger.ponds.length;i++)assert(bigger.ponds[i].rx>base.ponds[i].rx,'a larger pond size must widen the pond');
 }
});

test('every setting can be rendered and read back by the studio', () => {
 // Course studio renders each control from the live settings object and reads it
 // back by the field's own key. Two things have to hold for that to work, and
 // both of them have failed.
 //
 // First, a field has to carry what its control needs: a range or an int wants
 // bounds, a choice wants options. A choice without them fell through to the
 // slider renderer and came out as a range control with no min, no max, and the
 // word 'Thursday' where a number belonged.
 //
 // Second, every field needs a default, because the studio can be opened before
 // any course has been loaded. The live settings object used to be a hand-written
 // partial copy of these defaults holding eleven of the thirty-eight; the other
 // twenty-seven rendered as `undefined` captions over sliders the browser had
 // quietly parked at the midpoint of their range.
 const kinds = new Set(['range', 'int', 'choice', 'toggle', 'text']);
 for (const f of SETTINGS) {
  // The layout drawing (schema 54) has no control until the drawing screen (piece 6, part 6,
  // step 3): the studio and the Builder's door skip kind `drawing` rather than draw a slider.
  if (f.kind === 'drawing') { assert.equal(DEFAULT_COURSE[f.key], ''); continue; }
  assert.ok(kinds.has(f.kind), `${f.key} has an unrenderable kind: ${f.kind}`);
  assert.notEqual(f.def, undefined, `${f.key} has no default`);
  assert.notEqual(DEFAULT_COURSE[f.key], undefined, `${f.key} is missing from DEFAULT_COURSE`);
  if (f.kind === 'range' || f.kind === 'int') {
   assert.notEqual(f.min, undefined, `${f.key} is a ${f.kind} with no minimum`);
   assert.notEqual(f.max, undefined, `${f.key} is a ${f.kind} with no maximum`);
  }
  if (f.kind === 'choice') {
   assert.ok(Array.isArray(f.options) && f.options.length > 1, `${f.key} is a choice with no options`);
   assert.ok(f.options.includes(f.def), `${f.key} defaults to something it does not offer`);
  }
 }
 // And the defaults are a complete, valid course on their own.
 assert.doesNotThrow(() => validateSettings({...DEFAULT_COURSE}));
 assert.equal(Object.keys(DEFAULT_COURSE).length, SETTINGS.length);
});


// The golfer's own settings, and the reason they need naming at all.
test('play-scope keys are not schema fields, which is exactly why they get lost',()=>{
 // If one of these ever becomes a schema field it will be in DEFAULT_COURSE and
 // this whole mechanism is unnecessary -- but until then, rebuilding settings
 // from DEFAULT_COURSE drops them silently, which is how an endless run reset a
 // player's bag.
 for(const k of PLAY_KEYS){
  assert.ok(!(k in DEFAULT_COURSE),`${k} is in DEFAULT_COURSE; PLAY_KEYS may be obsolete`);
  assert.ok(!generationKeys().includes(k),`${k} is a generation key and must not ride along`);
 }
 assert.ok(!PLAY_KEYS.includes('style'),'art direction belongs to the mode, not the golfer');
});

test('play scope carries the golfer across a settings object rebuilt from scratch',()=>{
 const mine={...DEFAULT_COURSE,seed:'MINE',clubYardages:{driver:225},turf:{stimp:12}};
 // What an endless hole does: grow fresh ground, keep the golfer.
 const grown={...DEFAULT_COURSE,seed:'GROWN',...playScope(mine)};
 assert.equal(grown.seed,'GROWN','the ground is the new hole’s');
 assert.equal(grown.clubYardages.driver,225,'the bag is the player’s');
 assert.equal(grown.turf.stimp,12);
});

test('play scope reports only what is there, and nothing of the course',()=>{
 assert.deepEqual(playScope({}),{});
 assert.deepEqual(playScope(),{});
 assert.deepEqual(playScope({seed:'X',biome:'pnw',trees:40}),{},'no generation key may leak through');
 // A key present but undefined is absent, not a key whose value is undefined --
 // spreading `{clubYardages: undefined}` would blank a bag rather than keep it.
 assert.deepEqual(playScope({clubYardages:undefined}),{});
});

test('migration keeps the golfer too',()=>{
 // migrateSettings rebuilds around DEFAULT_COURSE, and its own comment promises
 // these ride along. Asserted rather than trusted.
 const out=migrateSettings({seed:'OLD',clubYardages:{driver:225},turf:{stimp:9}},1);
 assert.equal(out.clubYardages.driver,225);
 assert.equal(out.turf.stimp,9);
});

// The Swing Meter replaced the ball-flight profile (14 October 2026). A save
// from schema 9 still carries one; it loads, without it, and everything else
// the golfer had comes through.
test('a schema 9 save loads without its ball-flight profile',()=>{
 const old={...DEFAULT_COURSE,seed:'OLD',clubYardages:{driver:240},turf:{stimp:11},
  flightProfile:{speed:104,spin:96,launch:1,axis:-15}};
 const now=migrateSettings(old,9);
 assert.equal(now.flightProfile,undefined,'the profile is dropped');
 assert.equal(now.seed,'OLD');
 assert.equal(now.clubYardages.driver,240);
 assert.equal(now.turf.stimp,11);
 assert.doesNotThrow(()=>validateSettings(now));
 assert.ok(!PLAY_KEYS.includes('flightProfile'),'nothing carries a flight profile across any more');
});
