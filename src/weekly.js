// THE COURSE OF THE WEEK (Phase 7, 14 October 2026; the agreed spec, 8.2).
//
// The same course on every copy of Fairway, with no server: its seed is made
// from the year and the week, and its landscape rotates through every one, one
// a week. Eighteen holes on the starting course (settings-schema.js
// `STARTING_CHOICES`), at a length drawn from the week (`weeklyYards`). Pure;
// the menu tile and the round live in main.js.
//
// SAME WEEK, SAME COURSE -- ON THE SAME GENERATOR. The seed only fixes the
// recipe; when courses are made differently (GENERATOR_VERSION) the same seed
// grows different holes. So the tile names the generator version, and a
// week's bests are kept under the week AND the version (`weekKey`).
//
// Weeks are ISO weeks (Monday to Sunday, the week holding the year's first
// Thursday is week 1), counted in the player's own time zone: the week turns
// over at their midnight, Sunday to Monday. `weekIndex` counts weeks since
// Monday 1 January 2024 and drives the landscape and the streak.

import {BIOME_KEYS, DEFAULT_COURSE, STARTING_CHOICES, GENERATOR_VERSION, validateSettings, WIND_LEVELS} from './settings-schema.js';
import {challenge, better, seeded} from './challenges.js';
import {dayOf} from './progression.js';
import {weatherChoice} from './weather.js';
import {windLevelOf} from './forecast.js';

const DAY = 86400000;
// The ISO year and week of a date, in local time.
export function isoWeek(date = new Date()) {
 const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
 const dow = (d.getDay() + 6) % 7; // Monday 0
 d.setDate(d.getDate() - dow + 3); // the Thursday of this week
 const year = d.getFullYear(), jan4 = new Date(year, 0, 4);
 const week = 1 + Math.round(((d - jan4) / DAY - 3 + ((jan4.getDay() + 6) % 7)) / 7);
 return {year, week};
}
// Weeks since the Monday of 1 January 2024, by the local calendar.
export function weekIndex(date = new Date()) {
 const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
 d.setDate(d.getDate() - (d.getDay() + 6) % 7);
 return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2024, 0, 1)) / DAY / 7);
}
export const weekSeed = ({year, week}) => `WEEK-${year}-${String(week).padStart(2, '0')}`;
export const weekKey = (date = new Date(), generator = GENERATOR_VERSION) => `${weekSeed(isoWeek(date))}@g${generator}`;
// A NEW LANDSCAPE JOINS ON A WEEK OF ITS OWN, NEVER BY RESHUFFLING THE PAST.
//
// The landscape was simply `BIOME_KEYS[week % count]`, so adding a tenth
// biome would have changed the course of EVERY week -- this one included,
// mid-week, under a best already saved for it (a week's bests are keyed by
// week and generator, not by landscape) -- and every earlier week shown on
// The week's page. Instead the rotation is a list of eras: every week before
// an era's first week keeps the rotation it always had, and the new landscape
// takes its era's first week as its debut, the rest following on in the order
// they would have come. Lakeshore Dunes debuts on Monday 9 November 2026,
// week 149 -- PLACED by Claude (23 October 2026), two and a half weeks out so
// a release can reach players first. If the release lands after that Monday,
// move `debut` on to a week after it, or players updating mid-week see the
// week's course change under them (TODO).
//
// Plain data and a function with no imports, so vite.config.js can write both
// into the start splash, which picks the week's colours before anything loads.
// A RETIRED LANDSCAPE'S WEEKS (`retired`): Haunted Hollow was removed on 2
// November 2026 (the owner), so every week the rotation gives it is played on
// the landscape named instead -- Autumn, the nearest in mood (PLACED; it had
// stood in for Haunted Hollow out of season since 26 October). The rotation
// itself is untouched, so no other week moves. Every landscape removed since
// (Classic Parkland's, the Pacific Northwest's and the others' replacements, up
// to the seven of 8 November 2026) goes the same way, to the one that replaced it.
export const WEEKLY_ROTATION = {
 nine: ['puget', 'sonoran', 'rockies', 'links', 'heartland', 'keys', 'redwood', 'newengland', 'haunted'],
 // The US landscapes goal's phase 3 (2 November 2026): a debut a week from
 // week 160, 25 January 2027 (PLACED, well after the goal's release is
 // likely; move them on if it lands later -- TODO).
 eras: [{debut: 149, biome: 'lakedunes'}, {debut: 160, biome: 'highplains'}, {debut: 161, biome: 'sandhills'},
  {debut: 162, biome: 'oldnortheast'}, {debut: 163, biome: 'pinebarrens'}, {debut: 164, biome: 'alaska'},
  // Phase 5, the South (PLACED, one a week on).
  {debut: 165, biome: 'longleaf'}, {debut: 166, biome: 'piedmont'}, {debut: 167, biome: 'lowcountry'}, {debut: 168, biome: 'bayou'}, {debut: 169, biome: 'flatwoods'},
  // Phase 6, Texas and the deserts (PLACED, one a week on).
  {debut: 170, biome: 'hillcountry'}, {debut: 171, biome: 'bluebonnet'}, {debut: 172, biome: 'gulfcoast'}, {debut: 173, biome: 'mojave'}, {debut: 174, biome: 'palms'}, {debut: 175, biome: 'chihuahuan'},
  // Phase 7, California and the western mountains (PLACED, one a week on).
  {debut: 176, biome: 'monterey'}, {debut: 177, biome: 'socal'}, {debut: 178, biome: 'winecountry'}, {debut: 179, biome: 'cascades'}, {debut: 180, biome: 'sierra'}, {debut: 181, biome: 'ponderosa'},
  // Phase 8a (PLACED, one a week on).
  {debut: 182, biome: 'sagebrush'}, {debut: 183, biome: 'redrock'}, {debut: 184, biome: 'crosstimbers'},
  // Phase 8b (PLACED, one a week on).
  {debut: 185, biome: 'blueridge'}, {debut: 186, biome: 'ozarks'}, {debut: 187, biome: 'bluegrass'},
  // Phase 8c (PLACED, one a week on).
  {debut: 188, biome: 'northwoods'}, {debut: 189, biome: 'oregondunes'}, {debut: 190, biome: 'hawaii'},
  // The owner's addition of 3 November 2026 (PLACED, the week after).
  {debut: 191, biome: 'badlands'}, {debut: 192, biome: 'desertresort'},
  // Classic Parkland (PLACED, the week after).
  {debut: 193, biome: 'parkland'},
  // Southern Pines (PLACED, the week after).
  {debut: 194, biome: 'southpines'},
  // Lowcountry and Gulf (PLACED, the week after).
  {debut: 195, biome: 'lowgulf'},
  // Florida Palms (PLACED, the week after).
  {debut: 196, biome: 'flpalms'},
  // Hawaiian Resort (PLACED, the week after).
  {debut: 197, biome: 'hiresort'},
  // Desert Mountain (PLACED, the week after).
  {debut: 198, biome: 'dmountain'},
  // Desert Resort (PLACED, the week after).
  {debut: 199, biome: 'dresort'},
  // Pacific Northwest (PLACED, the week after).
  {debut: 200, biome: 'pacnw'},
  // California Coast (PLACED, the week after).
  {debut: 201, biome: 'calcoast'},
  // Seaside Links (PLACED, the week after).
  {debut: 202, biome: 'seaside'},
  // Mountain (PLACED, the week after).
  {debut: 203, biome: 'mountains'},
  // Prairie and Sand Hills (PLACED, the week after).
  {debut: 204, biome: 'prairie'}],
 retired: {haunted: 'parkland', newengland: 'parkland', oldnortheast: 'parkland', heartland: 'parkland', bluegrass: 'parkland', ozarks: 'parkland', crosstimbers: 'parkland', piedmont: 'southpines', longleaf: 'southpines', pinebarrens: 'southpines', lowcountry: 'lowgulf', bayou: 'lowgulf', gulfcoast: 'lowgulf', keys: 'flpalms', flatwoods: 'flpalms', hawaii: 'hiresort', desertresort: 'dresort', palms: 'dresort', puget: 'pacnw', monterey: 'calcoast', socal: 'calcoast', winecountry: 'calcoast', links: 'seaside', oregondunes: 'seaside', lakedunes: 'seaside', sonoran: 'dmountain', mojave: 'dmountain', chihuahuan: 'dmountain', redrock: 'dmountain', rockies: 'mountains', cascades: 'mountains', sierra: 'mountains', ponderosa: 'mountains', sagebrush: 'mountains', blueridge: 'mountains', alaska: 'mountains', sandhills: 'prairie', highplains: 'prairie', bluebonnet: 'prairie', hillcountry: 'prairie'},
};
export function biomeForWeek(w, rotation) {
 let keys = rotation.nine, start = 0, lead = null;
 for (const era of rotation.eras) {
  if (w < era.debut) break;
  // The order the old rotation would have shown from the debut week on, with
  // the newcomer in front of it.
  const at = (((era.debut - start) % keys.length) + keys.length) % keys.length;
  keys = [era.biome, ...keys.slice(at), ...keys.slice(0, at)];
  start = era.debut; lead = era.biome;
 }
 const biome = lead === null ? keys[((w % keys.length) + keys.length) % keys.length] : keys[(w - start) % keys.length];
 return rotation.retired?.[biome] ?? biome;
}
export const weeklyBiome = (date = new Date()) => biomeForWeek(weekIndex(date), WEEKLY_ROTATION);
// THE WEEK'S LENGTH IS DRAWN FROM THE WEEK, 6,400 TO 6,850 YARDS FROM THE BLUE
// TEES (the owner, 12 November 2026: the course of the week "got generated
// very SHORT").
//
// What was wrong: the week's course asked for eighteen holes and kept
// `DEFAULT_COURSE.courseYards`, 3,240 -- the default for NINE. The planner
// cannot fit eighteen holes into that, so every hole came out at its shortest
// (300-yard par 4s, 120-yard par 3s): par 68 and about 4,680 yards, every week
// since 14 October 2026. The generator's own fallback for a missing length
// (6,480 for eighteen) never ran, because the defaults had already filled the
// length in.
//
// The range is the owner's. The length is drawn from the week's seed, never
// from Math.random, so every copy agrees; the first draw of its own stream
// (`<seed>:length`), in steps of 10 yards like the slider, each as likely as
// the next. From the white tees that is about 5,750 to 6,230 yards; par is 71
// below 6,560 from the blues and 72 from there up (RESEARCH, *The course of
// the week's length*).
//
// AND THE WEEK'S COURSE IS THE STARTING COURSE, not the bare defaults (the
// owner, the same day): fewer doglegs, wider fairways, bigger and shapelier
// greens with less built up round them, less water but a lake, more trees --
// settings-schema.js `STARTING_CHOICES`, which Surprise me and the Course
// Builder start from too. A figure changed there changes this course on every
// copy.
//
// BOTH START ON A WEEK OF THEIR OWN (`from`), like a new landscape: every
// week before it keeps the short course at the defaults that its bests were
// made on. THAT WEEK IS THE ONE THE CHANGE WAS MADE IN, week 149 (Monday 9
// November 2026), on the owner's say ("Make it for this week too") -- so a
// best saved earlier that week on the short course stands against the longer
// one, and a player who updates mid-week sees the week's course change. It
// was first PLACED at week 150 to avoid exactly that; the owner chose to have
// the week's course fixed now.
export const WEEKLY_COURSE = {from: 149, lo: 6400, hi: 6850, step: 10};
const isNewWeek = date => weekIndex(date) >= WEEKLY_COURSE.from;
export function weeklyYards(date = new Date()) {
 if (!isNewWeek(date)) return DEFAULT_COURSE.courseYards;
 const {lo, hi, step} = WEEKLY_COURSE, n = Math.round((hi - lo) / step) + 1;
 return lo + Math.floor(seeded(`${weekSeed(isoWeek(date))}:length`)() * n) * step;
}
// The week's course: the starting course, its seed, landscape and length, eighteen holes.
export function weeklySettings(date = new Date()) {
 return validateSettings({...DEFAULT_COURSE, ...(isNewWeek(date) ? STARTING_CHOICES : {}), seed: weekSeed(isoWeek(date)), biome: weeklyBiome(date), holes: 18, courseYards: weeklyYards(date)});
}
export const WEEKLY_XP = {first: 150, best: 50};
const KEEP = 60;
// THE ONE BOARD, MARKED (piece 2, step C6; the owner, 5 December 2026: "One
// board, each score marked calm or weather"). A week's best is the lowest
// score whatever it was played in, and it carries what that was: the weather
// ('settled', 'changing' or 'week', this week's own) and the wind's level
// ('none', 'light', 'medium' or 'strong': settings-schema.js WIND_LEVELS ids).
//
// STORED TWO WAYS, READ ONE WAY. A best recorded with a mark is
// {s: score, w: weather, l: level}; one recorded without (every best before
// this step, and every round until main.js passes the mark) stays the plain
// number it always was, so a screen that prints `prof.weekly[key]` directly
// keeps printing a number until it reads it through `weeklyScore`.
// `weeklyEntry` reads either as {s, w, l}: an old plain number was played at
// 4 mph with no weather, so it reads as settled, light wind.
export const WEEKLY_WEATHER = ['settled', 'changing', 'week'];
export const WEEKLY_WIND = ['none', 'light', 'medium', 'strong'];
const scoreOk = v => Number.isInteger(v) && v > 0 && v < 1000;
export function weeklyEntry(v) {
 if (scoreOk(v)) return {s: v, w: 'settled', l: 'light'};
 if (v && typeof v === 'object' && scoreOk(v.s) && WEEKLY_WEATHER.includes(v.w) && WEEKLY_WIND.includes(v.l)) return {s: v.s, w: v.w, l: v.l};
 return null;
}
// The score alone, from either form; null when there is none. Any finite
// number reads as itself, as `recordWeekly` always compared them (a round
// played with decimal putting can total a fraction; only the stored record is
// cleaned to whole scores, by `normaliseWeekly`).
export const weeklyScore = v => typeof v === 'number' && Number.isFinite(v) ? v : weeklyEntry(v)?.s ?? null;
// The mark of a round: its weather choice (weather.js: 'steady', 'changing',
// 'forecast') and its wind's level (forecast.js `windLevelOf`, the nearest of
// settings-schema.js WIND_LEVELS unless `levels` is given).
const MARK_OF_WEATHER = {steady: 'settled', changing: 'changing', forecast: 'week'};
export function weeklyMark({weather, wind} = {}, levels) {
 const l = windLevelOf(wind, levels)?.id;
 return {w: MARK_OF_WEATHER[weatherChoice(weather)], l: WEEKLY_WIND.includes(l) ? l : 'light'};
}
// The mark in words: "settled, light wind", "this week's weather, strong
// wind", "changing weather, no wind". The wind by the levels' own names.
export function weeklyMarkWords(entry, levels = WIND_LEVELS) {
 const e = weeklyEntry(entry);
 if (!e) return '';
 const weather = {settled: 'settled', changing: 'changing weather', week: 'this week\'s weather'}[e.w];
 const named = Array.isArray(levels) ? levels.find(x => x.id === e.l)?.name : null;
 const wind = e.l === 'none' ? 'no wind' : `${(named ?? e.l).toLowerCase()} wind`;
 return `${weather}, ${wind}`;
}
// The mark in ONE word, for the earlier weeks' captions (the owner's words:
// "each score marked calm or weather"): 'CALM' for a settled round (an old
// plain number too), 'WEATHER' for a changing one or this week's; '' when
// there is no best. The full words (`weeklyMarkWords`) go in its title.
export function weeklyMarkWord(entry) {
 const e = weeklyEntry(entry);
 return e ? (e.w === 'settled' ? 'CALM' : 'WEATHER') : '';
}
// A golfer's weekly record: {[weekKey]: best}, each best a plain number or a
// marked {s, w, l}. Cleaned on the way in, each kept in the form it came in:
// an old backup restores as it was, and a backup from this build read by an
// older one loses only its marked bests (that build keeps plain numbers),
// never the rest of the profile.
export function normaliseWeekly(d) {
 const out = {};
 if (d && typeof d === 'object') for (const [k, v] of Object.entries(d).slice(-KEEP)) {
  if (!/^WEEK-[0-9]{4}-[0-9]{2}@g[0-9]{1,4}$/.test(k)) continue;
  if (scoreOk(v)) out[k] = v;
  else { const e = weeklyEntry(v); if (e) out[k] = e; }
 }
 return out;
}
// Record a finished round on the week's course. Returns what it earned:
// `first` (the first finished round this week) and `better` (beat their best
// this week, whatever either was played in), and writes the new best --
// marked when `mark` ({w, l}, `weeklyMark`) is given, a plain number when not.
export function recordWeekly(prof, key, score, mark) {
 prof.weekly ||= {};
 const was = weeklyScore(prof.weekly[key]), first = was === null, better = !first && score < was;
 const m = mark && WEEKLY_WEATHER.includes(mark.w) && WEEKLY_WIND.includes(mark.l) ? mark : null;
 if (first || better) prof.weekly[key] = m ? {s: score, w: m.w, l: m.l} : score;
 const keys = Object.keys(prof.weekly);
 if (keys.length > KEEP) for (const k of keys.slice(0, keys.length - KEEP)) delete prof.weekly[k];
 return {first, better};
}
// The golfer's best ever on any week's course, for the tile: a number.
export const bestEverWeekly = prof => { const v = Object.values(prof?.weekly || {}).map(weeklyScore).filter(s => s !== null); return v.length ? Math.min(...v) : null; };

// THE WEEK'S OWN WIND (step C6, PLAN sections 2 and 8). The course of the
// week is played from one bearing by everyone that week, and "this week's
// weather" brings the week's own strength; both from the week's seed (its
// course seed, `weekSeed`), so every copy agrees with no server.
// - The bearing the wind blows toward, whole compass degrees 0-359:
//   floor(360 x the first draw of seeded(seed + ':wind')).
// - The strength, PLACED: Light, Medium or Strong weighted 2:2:1 (never No
//   wind: the week's weather is a wind to play in), from
//   seeded(seed + ':strength'). A WIND_LEVELS id; its mph is that table's.
export const weekWindDirection = seed => Math.floor(360 * seeded(`${seed}:wind`)());
export const WEEK_STRENGTH_WEIGHTS = [['light', 2], ['medium', 2], ['strong', 1]];
export function weekStrength(seed) {
 const total = WEEK_STRENGTH_WEIGHTS.reduce((a, [, w]) => a + w, 0);
 let r = seeded(`${seed}:strength`)() * total;
 for (const [id, w] of WEEK_STRENGTH_WEIGHTS) { if (r < w) return id; r -= w; }
 return WEEK_STRENGTH_WEIGHTS[WEEK_STRENGTH_WEIGHTS.length - 1][0];
}

// THE CHALLENGE OF THE WEEK (16 October 2026; the owner's plan, step 2).
//
// Picked from the date, the same on every copy, with no server. The weeks run
// in cycles as long as the pool; each cycle shuffles the pool with a seed made
// from the cycle's number, and week n of the cycle plays the n-th of that
// shuffle -- so every challenge comes round once a cycle, in a different order
// each time, and nothing is random at play time.
//
// THE POOL IS VERSIONED. Adding a challenge to it would move every week's pick
// on copies that know it and not on copies that do not, so a new pool starts
// at a stated future week (`from`, a weekIndex) and every week before it keeps
// the pool it had. Append a row; never edit one already shipped.
//
// What can be the week's challenge: every challenge but the ones that need a
// particular feature on the course (water to carry, greenside sand, a short
// side -- hole rule 'spots'), because the course of the week grows in every
// landscape and Island has no inland water. Played on the course of the week
// (range ones on the range), with spots seeded from the week's seed, so
// everyone on the same course generator plays the same balls.
export const WEEKLY_POOLS = [
 {from: 0, ids: ['long', 'fairway', 'straight', 'streak', 'shape', 'zone', 'closest', 'ace', 'ladder', 'hold',
  'dartboard', 'clock', 'number', 'oneclub', 'highlow', 'curve', 'updown', 'chipclose', 'chipin', 'pitch',
  'fourft', 'puttladder', 'lag', 'world']},
 // From Monday 4 January 2027 (week 157), with the four that go from hole to
 // hole (step 3 of the plan, 16 October 2026). Head to head needs a group and
 // the rounds are rounds, so neither is ever the week's challenge.
 {from: 157, ids: ['long', 'fairway', 'straight', 'streak', 'shape', 'zone', 'closest', 'ace', 'ladder', 'hold',
  'dartboard', 'clock', 'number', 'oneclub', 'highlow', 'curve', 'updown', 'chipclose', 'chipin', 'pitch',
  'fourft', 'puttladder', 'lag', 'world', 'par3s', 'gir', 'scrambler', 'putttour']},
];
// The pool and the position in it for a week.
function poolFor(index) {
 let pool = WEEKLY_POOLS[0];
 for (const p of WEEKLY_POOLS) if (index >= p.from) pool = p;
 return pool;
}
// The shuffled order of a pool's cycle.
export function cycleOrder(pool, cycle) {
 const rnd = seeded(`CHALLENGE-WEEK-${pool.from}-${cycle}`), ids = [...pool.ids];
 for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
 return ids;
}
// The week's challenge: its id, and `next` -- the rest of the cycle after it,
// in order, for the rare course that cannot host it (the game plays the first
// of those it can).
export function weeklyChallenge(date = new Date()) {
 const index = weekIndex(date), pool = poolFor(index), n = pool.ids.length, k = index - pool.from;
 const cycle = Math.floor(k / n), at = ((k % n) + n) % n, order = cycleOrder(pool, cycle);
 return {id: order[at], next: [...order.slice(at + 1), ...order.slice(0, at)], index};
}
// Its record's key: the week, the challenge, and the generator for one played
// on the course of the week (a generator change grows a different course, so
// its bests start again, as the course of the week's do). Range ones leave the
// generator out: the range is the same on every version.
export function challengeWeekKey(id, date = new Date(), generator = GENERATOR_VERSION) {
 const base = `CHAL-${weekSeed(isoWeek(date)).slice(5)}:${id}`;
 return challenge(id)?.where === 'range' ? base : `${base}@g${generator}`;
}
const CHAL_KEY = /^CHAL-[0-9]{4}-[0-9]{2}:[a-z]{2,20}(@g[0-9]{1,4})?$/;
const idOfKey = key => key.split(':')[1].split('@')[0];
// A golfer's weeks: {[key]: {best, medal, gold (its gold was paid), day (the
// day a better score was last paid)}}, the last 60. Cleaned on the way in.
export function normaliseChallengeWeeks(d) {
 const out = {};
 if (!d || typeof d !== 'object') return out;
 for (const [k, v] of Object.entries(d).slice(-KEEP)) {
  if (!CHAL_KEY.test(k) || !challenge(idOfKey(k)) || !v || typeof v !== 'object') continue;
  const def = challenge(idOfKey(k)), b = v.best;
  const best = def.play === 'updown' ? (Number.isFinite(b?.made) && Number.isFinite(b?.strokes) ? {made: b.made, strokes: b.strokes} : null) : Number.isFinite(b) ? b : null;
  out[k] = {best, medal: [0, 1, 2, 3].includes(v.medal) ? v.medal : 0, ...(v.gold === true ? {gold: true} : {}), ...(typeof v.day === 'string' && v.day.length <= 10 ? {day: v.day} : {})};
 }
 return out;
}
export const WEEKLY_CHALLENGE_XP = {first: 100, better: 25, gold: 100};
// A finished play of the week's challenge. Writes the week's best and medal
// and returns what it pays: the first finish of the week (100, never
// multiplied -- like the daily bonus), beating the week's best (25, once a
// day), and a gold on it (100, once a week). The challenge's own medal and its
// first-medal pay come from progression.js `challengePay`, as for any play.
export function recordChallengeWeek(prof, key, score, medal, now = Date.now(), mult = 1) {
 const def = challenge(idOfKey(key)), weeks = (prof.challengeWeek ||= {}), was = weeks[key], parts = [];
 const m = Number.isFinite(mult) ? mult : 1, day = dayOf(now);
 if (!was) parts.push({label: 'Challenge of the week', xp: WEEKLY_CHALLENGE_XP.first});
 const rec = weeks[key] = was || {best: null, medal: 0};
 const improved = score != null && better(def, score, rec.best);
 if (improved) {
  if (was && rec.best != null && rec.day !== day) { rec.day = day;parts.push({label: 'Best this week', xp: Math.round(WEEKLY_CHALLENGE_XP.better * m)}); }
  rec.best = def.play === 'updown' ? {...score} : Math.round(score * 10) / 10;
 }
 if (medal > rec.medal) rec.medal = medal;
 if (medal === 3 && !rec.gold) { rec.gold = true;parts.push({label: 'Gold this week', xp: Math.round(WEEKLY_CHALLENGE_XP.gold * m)}); }
 const keys = Object.keys(weeks);
 if (keys.length > KEEP) for (const k of keys.slice(0, keys.length - KEEP)) delete weeks[k];
 return {parts, xp: parts.reduce((a, p) => a + p.xp, 0), first: !was, better: improved && !!was};
}
