// COURSE DIFFICULTY (piece 6, part 5; the owner, 6 December 2026: "options that make a course
// easier or harder"; the five names are the owner's pick). One control, five steps, that moves
// levers the generator already has together. Pure: no DOM, no three.js; tests/difficulty.test.mjs.
//
// STANDARD IS TODAY'S COURSE, BIT FOR BIT: `applyDifficulty` hands a Standard (or unknown) course's
// settings back untouched, not even clamped, so the fingerprint is silent at the default and no
// GENERATOR_VERSION is owed for it. Every other step multiplies each lever's own slider value by
// the step's factor and holds the result inside that setting's schema bounds (a whole number for
// a whole-number setting). The separate sliders stay for fine tuning: they set the Standard value
// a step scales.
//
// Where a lever has no setting (how deep a bunker is dug, the carry pond short of a green) the step's factor rides on the settings as `tuned`, read
// in course.js as `s.tuned?.x ?? 1`. `tuned` is also the mark that the settings were already
// stepped: generateWorldSteps, layoutCourse and generateCourse all pass their settings through
// here, and nest, so a course is stepped once however it is entered. It is a plain key (not a
// symbol) so it survives a worker's postMessage.
//
// The land is the same on every step (the owner: the bold look of the land is kept apart from
// difficulty): no lever is read by land-shape.js. The hole finder does read the fairway's width
// and the green's size, so the holes may be laid a little differently on the same land.
//
// EVERY FACTOR IS PLACED (the session's design, 11 December 2026): Beginner about 1.3 of
// Standard in each lever's easy direction, Casual half-way, Tough and Championship the mirror
// (1/1.15 and 1/1.3 where a lever is a size, 1.15 and 1.3 where it is a share), clamped by the
// schema. RESEARCH.md, *Course difficulty*, has the table.
import {FIELD,bound,DIFFICULTY_KEYS} from './settings-schema.js';

export const DIFFICULTY_STEPS=DIFFICULTY_KEYS;
export const DEFAULT_DIFFICULTY='standard';
export const difficultyOf=s=>DIFFICULTY_KEYS.includes(s?.difficulty)?s.difficulty:DEFAULT_DIFFICULTY;

// Each lever: [Beginner, Casual, Standard, Tough, Championship].
// `easy` says which way is easier: 'up' (bigger is easier) or 'down'.
export const DIFFICULTY_LEVERS=Object.freeze({
 // Sliders (schema keys).
 width:          {easy:'up',  f:[1.3,1.15,1,.87,.77]},   // Typical fairway width
 greenScale:     {easy:'up',  f:[1.3,1.15,1,.87,.77]},   // Green size
 greenDifficulty:{easy:'down',f:[.7,.85,1,1.15,1.3]},    // Green slope & difficulty
 bunkerCount:    {easy:'down',f:[.6,.8,1,1.2,1.4]},      // Bunkers per hole (whole numbers: 3,4,5,6,7 at 5)
 water:          {easy:'down',f:[.7,.85,1,1.15,1.3]},    // Pond frequency
 woodsSetback:   {easy:'up',  f:[1.3,1.15,1,.87,.77]},   // Woods setback from holes
 greenTrees:     {easy:'down',f:[.7,.85,1,1.15,1.3]},    // Trees close to greens
});
// Constants with no slider, handed to course.js through `tuned`.
export const DIFFICULTY_CONSTANTS=Object.freeze({
 bunkerDig:{easy:'down',f:[.7,.85,1,1.15,1.3]},          // how deep a bunker is dug (b.dig ?? 1.05 m)
 // No factor on POND_KEEP (the share of holes keeping a sited pond): course.js already scales it by
 // `s.water/35`, and `water` has taken the step's factor, so a second one squared it (part 5b).
 carry:   {easy:'down',f:[0,.5,1,2,3]},                 // the 1.5 m score a pond the shot in carries earns
});
// The carry pond that bites the fairway short of a green: not offered on the two easy steps.
export const CARRY_STATION=Object.freeze([false,false,true,true,true]);
// The band of plain rough between the semi-rough and the landscape's own ground (`roughBorder`):
// on for the two easy steps; from Standard up the player's own setting (off by default).
export const ROUGH_BORDER_ON=Object.freeze([true,true,false,false,false]);

const indexOf=step=>DIFFICULTY_KEYS.indexOf(step);
export function difficultyFactors(step){
 const i=indexOf(step)<0?indexOf(DEFAULT_DIFFICULTY):indexOf(step),out={};
 for(const [k,l] of Object.entries(DIFFICULTY_LEVERS))out[k]=l.f[i];
 for(const [k,l] of Object.entries(DIFFICULTY_CONSTANTS))out[k]=l.f[i];
 out.carryStation=CARRY_STATION[i];out.roughBorder=ROUGH_BORDER_ON[i];
 return out;
}

export function applyDifficulty(settings){
 const s=settings||{},step=difficultyOf(s);
 // Standard, an unknown step, a course already stepped, the range and a built course: untouched.
 if(step===DEFAULT_DIFFICULTY||s.tuned||s.range||s.built)return settings;
 const k=difficultyFactors(step),out={...s};
 for(const key of Object.keys(DIFFICULTY_LEVERS)){
  const f=FIELD[key],v=s[key];
  if(!f||!Number.isFinite(v))continue;
  let x=v*k[key];
  if(f.kind==='int')x=Math.round(x);
  out[key]=Math.min(bound(f.max,out),Math.max(bound(f.min,out),x));
 }
 if(k.roughBorder)out.roughBorder=true;
 // `asked`: the player's own value of every key the step moved, so the player's settings can be
 // had back from a stepped copy (playerSettings).
 const asked={};
 for(const key of [...Object.keys(DIFFICULTY_LEVERS),'roughBorder'])if(out[key]!==s[key])asked[key]=s[key];
 out.tuned={step,bunkerDig:k.bunkerDig,carry:k.carry,carryStation:k.carryStation,asked};
 return out;
}

// THE PLAYER'S SETTINGS FROM A STEPPED COPY (piece 6, part 5b). A world's `settings` (and a hole's)
// are the stepped copy the generator used: scaled sliders, `difficulty` still named, and `tuned`.
// What is stored or sent (a saved course, a course code, a saved round, a frozen course's record,
// a room) must be the player's own settings, never the stepped copy: `tuned` is not a schema field,
// so a store that keeps only schema keys would drop it and the step would be applied twice on
// reload. Anything that stores from a world reads it through here. Unstepped settings come back
// as they are.
export function playerSettings(settings){
 const t=settings?.tuned;
 if(!t||typeof t!=='object')return settings;
 const {tuned,...rest}=settings;
 return {...rest,...(t.asked||{})};
}
