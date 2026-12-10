// THE PLAYERS' PROFILES: who plays on this device, what each of them has hit,
// and every round each has played -- kept in this browser until its site data
// is cleared.
//
// One store under one key: every golfer who has ever been in a group here, and
// which of them is the MAIN profile -- the device's owner, who starts every new
// group as player 1 and whom the menu and My profile open on. Apart from that
// the main profile is a profile like any other; everyone's shots are counted.
//
// The store has its own version and its own migrations, so a later build can
// add to it without losing what is already there. Profiles are deliberately NOT
// part of a round or a course: those can be exported, shared and deleted, and a
// golfer's history should survive all three.
//
// ADDING A STAT is one entry in COUNTERS or BESTS and one line in `tallyShot`
// that counts it. Old profiles simply read zero for a counter they have never
// seen, so it needs no migration; the page lists whatever the registry holds.
// A change to the SHAPE of the record -- renaming a counter, restructuring a
// round -- bumps PROFILE_VERSION and adds a MIGRATIONS entry, with a test that
// the older record still loads.
//
// WHOSE STATS. Every golfer in a group is a profile: a round's player carries
// the profile's id, and each seat's shots and card go to that profile. A player
// with no id -- a save from before profiles -- is matched by name, ignoring case.
import {simHandicap} from './handicap.js';
import {isTee} from './tees.js';
import {validateBag, stockBag} from './clubs.js';
import {WEARABLE, reward, isUnlocked} from './rewards.js';
import {normaliseProgress, normaliseEarned} from './achievements.js';
import {normaliseWeekly, normaliseChallengeWeeks} from './weekly.js';
import {normaliseRecords, normaliseMedals} from './challenges.js';
import {normaliseChallengeDay} from './progression.js';

export const PROFILE_KEY = 'fairway-profiles-v1';
// The single-profile record the first build wrote, read once and converted.
export const LEGACY_KEY = 'fairway-profile-v1';
export const PROFILE_VERSION = 3;
export const MAX_PROFILES = 60;
// How many removed round ids a profile remembers; far more than are ever in play.
const MAX_REMOVED = 200;
// The same limit a player's name has on a round, so the profile name always
// fits in the group editor it is copied into.
export const MAX_PLAYER_NAME = 24;
export const MAX_HISTORY = 150;

// Running totals. `help` is what the profile page says the number means.
export const COUNTERS = [
 {key: 'shots', label: 'Shots hit', help: 'Every ball struck on a course, putts included. Mulligans count -- the ball was still hit.'},
 {key: 'sandShots', label: 'Sand shots', help: 'Shots played from a bunker.'},
 {key: 'bunkers', label: 'Bunkers found', help: 'Shots that came to rest in sand.'},
 {key: 'water', label: 'Water hazards', help: 'Balls that found water.'},
 {key: 'outOfBounds', label: 'Out of bounds', help: 'Balls that left the course.'},
 {key: 'trees', label: 'Trees hit', help: 'Every trunk the ball struck, counted per hit.'},
 {key: 'houses', label: 'Houses hit', help: 'Every time a ball struck a house.'},
 {key: 'chipIns', label: 'Chip-ins', help: 'Holed from off the green, tee shots aside.'},
 // Phase 7: the two counts achievements wait on. New keys read as zero, so,
 // like any new counter, no migration.
 {key: 'sandSaves', label: 'Sand saves', help: 'Up and down from a bunker: the hole finished within one stroke of the last shot from sand.'},
 {key: 'onNumber', label: 'On the number', help: 'Shots on a course that came down within 5% of the aim distance of where you aimed.'},
 {key: 'lipOuts', label: 'Lip-outs', help: 'Balls that caught the cup and stayed out.'},
 {key: 'mulligans', label: 'Mulligans', help: 'Shots taken back.'},
 {key: 'distance', label: 'Ball travel', unit: 'mi', scale: 1 / 1760, help: 'How far all your balls have travelled, in miles.'},
 {key: 'airtime', label: 'Hang time', unit: 'min', scale: 1 / 60, help: 'Minutes your balls have spent in the air.'},
 {key: 'rangeBalls', label: 'Range balls', help: 'Balls hit on the driving range. They count for nothing else here.'},
];
// Personal bests: the largest value ever seen.
export const BESTS = [
 {key: 'longestDrive', label: 'Longest drive', unit: 'yd', help: 'The farthest tee shot with a driver, carry and roll, that stayed in play.'},
 {key: 'longestPutt', label: 'Longest putt holed', unit: 'ft'},
 {key: 'ballSpeed', label: 'Fastest ball speed', unit: 'mph', help: 'Off the club face, on a course or the range.'},
];
// Score names, best first. `ace` is kept out of the eagle and albatross counts
// so the rows add up to the holes played.
export const SCORE_TYPES = [
 {key: 'ace', label: 'Holes in one'},
 {key: 'albatross', label: 'Albatross or better'},
 {key: 'eagle', label: 'Eagles'},
 {key: 'birdie', label: 'Birdies'},
 {key: 'par', label: 'Pars'},
 {key: 'bogey', label: 'Bogeys'},
 {key: 'double', label: 'Double bogeys'},
 {key: 'triple', label: 'Triple or worse'},
];
// Decimal putting makes fractional scores; they are named by the nearest whole
// stroke, so a 4.3 on a par 4 is a par.
export function scoreType(score, par) {
 if (score === 1) return 'ace';
 const rel = Math.round(score - par);
 return rel <= -3 ? 'albatross' : rel === -2 ? 'eagle' : rel === -1 ? 'birdie' : rel === 0 ? 'par' : rel === 1 ? 'bogey' : rel === 2 ? 'double' : 'triple';
}

// `version` n upgrades a store FROM version n to n + 1.
const MIGRATIONS = {
 // 1 -> 2: one profile becomes a store of them, and that profile is main.
 1: d => { const id = newProfileId(); return {version: 2, main: id, profiles: [{...d, id}]}; },
 // 2 -> 3: XP and levels (14 October 2026). Nobody is back-filled from their
 // history (the owner's call): every golfer starts at level 1 with no XP, and
 // `xpNew` shows each existing golfer, once, a note that XP is new.
 2: d => ({...d, version: 3, profiles: (Array.isArray(d.profiles) ? d.profiles : []).map(p => p && typeof p === 'object' ? {...p, xp: 0, xpNew: true} : p)}),
};
export const newProfileId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const sameGolfer = (a, b) => typeof a === 'string' && typeof b === 'string' && a.trim().toLowerCase() === b.trim().toLowerCase() && a.trim().length > 0;

export function validName(name) {
 const n = String(name ?? '').trim().replace(/\s+/g, ' ');
 if (!n.length) throw Error('Type a name to play under.');
 if (n.length > MAX_PLAYER_NAME) throw Error(`Keep it to ${MAX_PLAYER_NAME} characters or fewer.`);
 return n;
}

export function blankProfile(name, now = Date.now(), id = newProfileId()) {
 return {id, name: validName(name), created: now, counters: {}, bests: {}, rounds: [], removed: [], xp: 0, xpLog: {}};
}

const finite = v => Number.isFinite(v) ? v : 0;
// What survives from a stored record. Anything unreadable is dropped rather
// than allowed to take the profile down: a golfer who loses one corrupt round
// keeps the rest, and one who loses a counter keeps the others.
export function normaliseProfile(d) {
 if (!d || typeof d !== 'object' || typeof d.id !== 'string') return null;
 let name;
 try { name = validName(d.name); } catch { return null; }
 const counters = {}, bests = {};
 for (const {key} of COUNTERS) if (Number.isFinite(d.counters?.[key]) && d.counters[key] >= 0) counters[key] = d.counters[key];
 for (const {key} of BESTS) if (Number.isFinite(d.bests?.[key]) && d.bests[key] > 0) bests[key] = d.bests[key];
 const rounds = Array.isArray(d.rounds) ? d.rounds.filter(r => r && typeof r.id === 'string' && Array.isArray(r.card)).slice(0, MAX_HISTORY) : [];
 // Rounds the player took out of their history (`removeRound`). A record from
 // before this existed has none, which reads the same as an empty list -- so,
 // like a new counter, it needs no migration.
 const removed = Array.isArray(d.removed) ? d.removed.filter(x => typeof x === 'string' && x.length <= 40).slice(-MAX_REMOVED) : [];
 // The golfer's own bag (12 October 2026). Absent -- every record from before
 // then, and every new golfer -- reads as the stock bag, so like a new counter it
 // needs no migration. One that no longer validates is dropped, not the profile.
 let bag = null;
 if (Array.isArray(d.bag)) try { bag = validateBag(d.bag); } catch {}
 // The Swing Meter's difficulty (14 October 2026), the golfer's own so a group
 // can play on different settings. Absent reads as Normal, so like the bag it
 // needs no migration; anything unrecognised is dropped.
 const meter = METER_DIFFICULTIES.includes(d.meter?.difficulty) ? {difficulty: d.meter.difficulty} : null;
 // How this golfer plays and which hand they swing with (Phase 3, 14 October
 // 2026): remembered for the next group. Absent reads as the launch monitor
 // when armed and right-handed, which is how everyone played before.
 const play = {};
 if (['RH', 'LH'].includes(d.hand)) play.hand = d.hand;
 if (['monitor', 'meter'].includes(d.input)) play.input = d.input;
 if (isTee(d.tee)) play.tee = d.tee;
 // A handicap the golfer typed (the fairway-tour goal, Q8): used for net
 // rounds until the sim handicap has one of its own.
 if (Number.isFinite(d.typedIndex) && d.typedIndex >= -6 && d.typedIndex <= 54) play.typedIndex = Math.round(d.typedIndex * 10) / 10;
 // XP (Phase 4): the total, the ledger of recent awards a mulligan can take
 // back (progression.js `award`), the last day the daily bonus was given, the
 // range's daily trickle, and whether the 'XP is new' note is still to show.
 const xp = Number.isFinite(d.xp) && d.xp >= 0 ? Math.floor(d.xp) : 0;
 const xpLog = {};
 if (d.xpLog && typeof d.xpLog === 'object') for (const [k, v] of Object.entries(d.xpLog)) if (typeof k === 'string' && k.length <= 120 && Number.isFinite(v?.xp) && v.xp > 0) xpLog[k] = {xp: Math.round(v.xp), at: finite(v.at), ...(Number.isInteger(v.stroke) ? {stroke: v.stroke} : {})};
 const extra = {};
 if (typeof d.xpDaily === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d.xpDaily)) extra.xpDaily = d.xpDaily;
 if (typeof d.xpRange?.day === 'string' && Number.isFinite(d.xpRange.xp)) extra.xpRange = {day: d.xpRange.day, xp: d.xpRange.xp};
 if (d.xpNew === true) extra.xpNew = true;
 // WHAT THEY WEAR (Phase 5): a ball finish, a tracer and a title, by id from
 // the reward table. Kept whether or not it is earned yet -- rewards.js
 // `wornItem` decides what shows -- and dropped when the table has no such
 // thing. Absent reads as the starting look, so it needs no migration.
 const worn = {};
 for (const kind of WEARABLE) if (typeof d.worn?.[kind] === 'string' && (d.worn[kind] === '' && (kind === 'title' || kind === 'frame') || reward(kind, d.worn[kind]))) worn[kind] = d.worn[kind];
 if (Object.keys(worn).length) extra.worn = worn;
 // ACHIEVEMENTS (Phase 7): which are earned and when, and what they count
 // across rounds (achievements.js). Absent reads as none, so no migration.
 const earned = normaliseEarned(d.achievements);
 if (Object.keys(earned).length) extra.achievements = earned;
 if (d.progress) extra.progress = normaliseProgress(d.progress);
 // The course of the week's bests, by week and generator (weekly.js).
 const weekly = normaliseWeekly(d.weekly);
 if (Object.keys(weekly).length) extra.weekly = weekly;
 // The challenges' records (challenges.js).
 const records = normaliseRecords(d.challenges);
 if (Object.keys(records).length) extra.challenges = records;
 // Their medals (16 October 2026): kept even when empty, because an empty
 // record is what says old records have already been turned into medals
 // (challenges.js `medalsFromRecords`). And the day's challenge XP allowance
 // (progression.js `challengePay`). Absent reads as none: no migration.
 if (d.medals && typeof d.medals === 'object') extra.medals = normaliseMedals(d.medals);
 const chalDay = normaliseChallengeDay(d.xpChallenge);
 if (chalDay) extra.xpChallenge = chalDay;
 // The challenge of the week's bests, by week, challenge and generator (weekly.js).
 const chalWeeks = normaliseChallengeWeeks(d.challengeWeek);
 if (Object.keys(chalWeeks).length) extra.challengeWeek = chalWeeks;
 return {id: d.id, name, created: finite(d.created), counters, bests, rounds, removed, ...(bag ? {bag} : {}), ...(meter ? {meter} : {}), ...play, xp, xpLog, ...extra};
}
// The whole store. A profile that cannot be read is dropped, not the store; two
// with the same name or id keep the first. Main falls back to the first profile
// when it points at nothing. No profiles at all reads as no store.
export function normalise(raw) {
 if (!raw || typeof raw !== 'object') return null;
 let d = raw, v = Number.isInteger(raw.version) ? raw.version : 1;
 while (v < PROFILE_VERSION) { if (!MIGRATIONS[v]) return null; d = MIGRATIONS[v](d); v++; }
 if (v > PROFILE_VERSION) return null;
 const profiles = [], ids = new Set();
 for (const raw of Array.isArray(d.profiles) ? d.profiles : []) {
  const p = normaliseProfile(raw);
  if (!p || ids.has(p.id) || profiles.some(q => sameGolfer(q.name, p.name))) continue;
  ids.add(p.id); profiles.push(p);
  if (profiles.length >= MAX_PROFILES) break;
 }
 if (!profiles.length) return null;
 return {version: PROFILE_VERSION, main: ids.has(d.main) ? d.main : profiles[0].id, profiles};
}

// ---- storage --------------------------------------------------------------
// The store, or null when nobody has been named on this device yet. A store
// written by the first, single-profile build is converted on the way in.
export function loadProfiles() {
 try {
  const raw = localStorage.getItem(PROFILE_KEY) ?? localStorage.getItem(LEGACY_KEY);
  return normalise(JSON.parse(raw || 'null'));
 } catch { return null; }
}
// A full browser keeps the store it has rather than throwing in the middle of a
// shot. Round history is what gets big, so the oldest half of everyone's goes.
export function storeProfiles(store) {
 const write = () => { localStorage.setItem(PROFILE_KEY, JSON.stringify(store)); try { localStorage.removeItem(LEGACY_KEY); } catch {} };
 try { write(); return true; }
 catch {
  try { for (const p of store.profiles) p.rounds = p.rounds.slice(0, Math.ceil(p.rounds.length / 2)); write(); return true; }
  catch { return false; }
 }
}
export const findProfile = (store, id) => store?.profiles.find(p => p.id === id) || null;
export const profileByName = (store, name) => store?.profiles.find(p => sameGolfer(p.name, name)) || null;
export const mainProfile = store => findProfile(store, store?.main);

// A new golfer. The first one on a device becomes main. Names are unique on a
// device, ignoring case, because a name is what a player picks from a list.
export function addProfile(store, name) {
 const n = validName(name);
 if (profileByName(store, n)) throw Error(`There is already a player called ${profileByName(store, n).name}.`);
 if (store && store.profiles.length >= MAX_PROFILES) throw Error(`This device keeps at most ${MAX_PROFILES} players.`);
 const p = blankProfile(n);
 store ||= {version: PROFILE_VERSION, main: p.id, profiles: []};
 store.profiles.push(p);
 storeProfiles(store);
 return {store, profile: p};
}
export function renameProfile(store, id, name) {
 const p = findProfile(store, id), n = validName(name);
 if (!p) throw Error('That player is no longer on this device.');
 const other = profileByName(store, n);
 if (other && other !== p) throw Error(`There is already a player called ${other.name}.`);
 p.name = n; storeProfiles(store); return p;
}
// A golfer's bag, checked before it is kept. Null puts them back on the stock bag.
// The Swing Meter difficulties a profile may hold; swing-meter.js has what each
// one does. Listed here rather than imported so the profile store does not load
// the ball model.
export const METER_DIFFICULTIES = ['easy', 'normal', 'hard'];
// Put on a ball finish, a tracer or a title (the empty title is none). Only
// what the golfer has earned; the table says what that is.
export function setProfileWorn(store, id, kind, item, level) {
 const p = findProfile(store, id);
 if (!p) return null;
 if (!WEARABLE.includes(kind)) throw Error('That cannot be worn.');
 if (!(item === '' && (kind === 'title' || kind === 'frame')) && !isUnlocked(kind, item, level, p.achievements)) throw Error('Not earned yet.');
 p.worn = {...(p.worn || {}), [kind]: item};
 storeProfiles(store);
 return p;
}
export const meterDifficulty = p => p?.meter?.difficulty || 'normal';
export function setProfileMeter(store, id, difficulty) {
 if (!METER_DIFFICULTIES.includes(difficulty)) throw Error('Choose Easy, Normal or Hard.');
 const p = findProfile(store, id);
 if (!p) return null;
 p.meter = {...(p.meter || {}), difficulty};
 storeProfiles(store);
 return p;
}
// A golfer's hand and way of playing, saved when a group is started or changed.
// The index a golfer plays a net round off: the sim handicap's, else the one
// they typed, else none (scratch).
export const playingIndex = (p, simIndex) => Number.isFinite(simIndex) ? simIndex : Number.isFinite(p?.typedIndex) ? p.typedIndex : null;
export function setProfilePlay(store, id, {hand, input, tee, typedIndex} = {}) {
 const p = findProfile(store, id);
 if (!p) return null;
 if (['RH', 'LH'].includes(hand)) p.hand = hand;
 if (typedIndex === null) delete p.typedIndex;
 else if (Number.isFinite(typedIndex) && typedIndex >= -6 && typedIndex <= 54) p.typedIndex = Math.round(typedIndex * 10) / 10;
 if (['monitor', 'meter'].includes(input)) p.input = input;
 // The golfer's own tee (round 13), remembered for the next group they join.
 if (isTee(tee)) p.tee = tee;
 storeProfiles(store);
 return p;
}
export function setProfileBag(store, id, bag) {
 const p = findProfile(store, id);
 if (!p) throw Error('That player is no longer on this device.');
 if (bag == null) delete p.bag; else p.bag = validateBag(bag);
 storeProfiles(store); return p;
}
// ONCE, when the bag became the golfer's: the distances that used to be one set
// for the whole device become the bag of every golfer who has none yet. A
// golfer who already has a bag keeps it. Distances that no longer validate are
// ignored -- those golfers stay on the stock bag. Returns how many changed.
export function adoptDistances(store, yardages) {
 let bag;
 try { bag = validateBag(stockBag(yardages)); } catch { return 0; }
 let n = 0;
 for (const p of store?.profiles ?? []) if (!p.bag) { p.bag = bag.map(c => ({...c})); n++; }
 return n;
}
export function setMainProfile(store, id) { if (findProfile(store, id)) { store.main = id; storeProfiles(store); } return store; }
// Everyone but main can be removed; main has to be handed to someone else first.
export function deleteProfile(store, id) {
 if (id === store.main) throw Error('Make someone else the main profile first.');
 store.profiles = store.profiles.filter(p => p.id !== id); storeProfiles(store); return store;
}

// ---- recording ------------------------------------------------------------
// The history entry for a round, created the first time anything happens on it.
// `meta` is what main.js knows about the round: id, me, mode, players, tee,
// holes, endless, course {name, settings, seed, biome, generator, schema}.
function entryFor(p, meta, now) {
 let e = p.rounds.find(r => r.id === meta.id);
 if (!e) {
  e = {id: meta.id, started: now, card: []};
  p.rounds.unshift(e);
  if (p.rounds.length > MAX_HISTORY) p.rounds.length = MAX_HISTORY;
 }
 Object.assign(e, {updated: now, me: meta.me, mode: meta.mode, players: meta.players, tee: meta.tee,
  holes: meta.holes, endless: !!meta.endless, finished: !!meta.finished, course: meta.course});
 // A round from the par 3 tees (short-tees.js; piece 6, part 3, step 5): marked, and only then,
 // so every other entry is as it was.
 if (meta.short) e.short = true;
 return e;
}
const holeRecord = (e, hole) => (e.card[hole] ||= {});

// One shot by the profile's golfer. Pure apart from the clock: it changes `p`
// and returns it, so the counting can be tested without a browser.
//
// `f` is the shot as main.js saw it:
//   range         true on the driving range -- only the range count moves
//   lie           where it was played from ('tee', 'sand', 'green', ...)
//   rest          where it came to rest
//   hazard        'Water', 'Out of bounds' or null
//   holed, lipped, trees, houses
//   yards, airtime, mph
//   teeShot       the first stroke on the hole
//   driver        played with the driver
//   puttFeet      the putt's length, when played from the green
//   strokes       the golfer's score on the hole after this shot, penalties in
//   hole          {index, par, yards}
export function tallyShot(p, f, meta = null, now = Date.now()) {
 const c = p.counters, add = (k, n = 1) => { c[k] = (c[k] || 0) + n; };
 const best = (k, v) => { if (Number.isFinite(v) && v > (p.bests[k] || 0)) p.bests[k] = Math.round(v * 10) / 10; };
 best('ballSpeed', f.mph);
 if (f.range) { add('rangeBalls'); return p; }
 add('shots');
 if (f.lie === 'sand') add('sandShots');
 if (!f.hazard && f.rest === 'sand') add('bunkers');
 if (f.hazard === 'Water') add('water');
 if (f.hazard === 'Out of bounds') add('outOfBounds');
 if (f.trees) add('trees', f.trees);
 if (f.houses) add('houses', f.houses);
 if (f.lipped && !f.holed) add('lipOuts');
 if (f.holed && f.lie !== 'green' && !f.teeShot) add('chipIns');
 if (Number.isFinite(f.yards)) add('distance', Math.max(0, f.yards));
 if (Number.isFinite(f.airtime)) add('airtime', Math.max(0, f.airtime));
 if (f.teeShot && f.driver && !f.hazard) best('longestDrive', f.yards);
 if (f.holed && f.lie === 'green') best('longestPutt', f.puttFeet);
 // Fairway and green in regulation belong to the HOLE, so they are written on
 // the round's card rather than counted: a hole replayed after a mulligan
 // overwrites its own record instead of counting twice.
 if (meta && f.hole && !p.removed?.includes(meta.id)) {
  const h = holeRecord(entryFor(p, meta, now), f.hole.index);
  h.par = f.hole.par; h.yards = f.hole.yards;
  if (f.teeShot && f.hole.par >= 4) h.fairway = !f.hazard && f.rest === 'fairway';
  // Which strokes were played from sand, for the up-and-down count (Phase 7).
  if (f.lie === 'sand' && Number.isInteger(f.stroke)) h.sand = [...new Set([...(h.sand || []), f.stroke])].slice(-12);
  if (!f.hazard && (f.rest === 'green' || f.holed) && f.strokes <= f.hole.par - 2) h.gir = true;
  else if (f.teeShot) h.gir = false;
 }
 return p;
}
export function tallyMulligan(p) { p.counters.mulligans = (p.counters.mulligans || 0) + 1; return p; }

// The hole as the scorecard has it. Called whenever the round is saved, so a
// mulligan that un-holes a putt takes the score back off as well.
// `gained` (strokes-gained.js, the fairway-tour goal): the hole's strokes
// gained against scratch by part, kept with the hole for My profile's
// totals; a hole from before has none and is left out of them.
export function syncHole(p, meta, {index, par, yards, score, putts, gained = null}, now = Date.now()) {
 const e = p.rounds.find(r => r.id === meta.id);
 if ((!e && !Number.isFinite(score)) || p.removed?.includes(meta.id)) return p;
 const h = holeRecord(entryFor(p, meta, now), index);
 h.par = par; h.yards = yards;
 if (Number.isFinite(score)) { h.score = score; h.putts = Number.isFinite(putts) ? putts : null; }
 else { delete h.score; delete h.putts; }
 if (gained && Number.isFinite(score)) h.sg = Object.fromEntries(['tee', 'approach', 'short', 'putting'].map(k => [k, Math.round((gained[k] || 0) * 100) / 100]));
 else if (!Number.isFinite(score)) delete h.sg;
 return p;
}
// Strokes gained over every hole that has them: the four parts and the
// total, and how many rounds' worth (eighteen holes a round).
export function gainedSummary(p) {
 const out = {tee: 0, approach: 0, short: 0, putting: 0, holes: 0};
 for (const r of p?.rounds || []) for (const h of r.card || []) if (h?.sg) { for (const k of ['tee', 'approach', 'short', 'putting']) out[k] += Number(h.sg[k]) || 0; out.holes++; }
 out.total = out.tee + out.approach + out.short + out.putting;
 return out;
}
// REMOVING A ROUND FROM THE HISTORY. Its scores leave the scoring totals and
// the sim handicap; the running totals keep the balls that were hit, because a
// shot taken was still taken and the totals cannot say which round they came
// from. The id is remembered so a round removed while it is still being played
// is not written back by the next hole it finishes.
export function removeRound(p, id) {
 p.rounds = p.rounds.filter(r => r.id !== id);
 p.removed = [...(p.removed || []).filter(x => x !== id), id].slice(-MAX_REMOVED);
 return p;
}

// ---- reading --------------------------------------------------------------
const scored = h => h && Number.isFinite(h.score) && Number.isInteger(h.par);
// A round the scoring totals believe: individual cards only. A scramble card is
// the team's score, so it is listed but kept out.
const ownScore = r => r.mode !== 'scramble';
// What the handicap is allowed to see: a whole 9 or 18 on a course that has an
// end, every hole scored with its par and length.
// A round from the par 3 tees (`short`) is kept and shown but not counted (PLACED: a course of
// 80- to 150-yard holes is far below the length a handicap system rates; docs/RESEARCH.md, *Part 3,
// the tees: the par 3 tees*).
export function qualifies(r) {
 if (r.endless || r.short || !ownScore(r) || ![9, 18].includes(r.holes)) return false;
 for (let i = 0; i < r.holes; i++) { const h = r.card[i]; if (!scored(h) || !(h.yards > 0)) return false; }
 return true;
}

export function roundTotals(r) {
 const holes = r.card.filter(scored);
 const score = holes.reduce((t, h) => t + h.score, 0), par = holes.reduce((t, h) => t + h.par, 0);
 return {played: holes.length, score: Math.round(score * 100) / 100, par, rel: Math.round((score - par) * 100) / 100};
}

// Everything the profile page shows, worked from the record.
export function profileSummary(p) {
 const types = Object.fromEntries(SCORE_TYPES.map(t => [t.key, 0]));
 const byPar = {3: [0, 0], 4: [0, 0], 5: [0, 0]};
 let holes = 0, putts = 0, puttHoles = 0, fairways = 0, fairwayChances = 0, gir = 0, girChances = 0;
 const played = p.rounds.filter(r => r.card.some(scored));
 for (const r of played) {
  if (!ownScore(r)) continue;
  for (const h of r.card) {
   if (!scored(h)) continue;
   holes++;
   types[scoreType(h.score, h.par)]++;
   if (byPar[h.par]) { byPar[h.par][0] += h.score; byPar[h.par][1]++; }
   if (Number.isFinite(h.putts)) { putts += h.putts; puttHoles++; }
   if (typeof h.fairway === 'boolean') { fairwayChances++; if (h.fairway) fairways++; }
   if (typeof h.gir === 'boolean') { girChances++; if (h.gir) gir++; }
  }
 }
 const full = played.filter(qualifies).sort((a, b) => a.started - b.started);
 const bestOf = n => {
  const list = full.filter(r => r.holes === n).map(r => ({r, t: roundTotals(r)}));
  return list.length ? list.reduce((a, b) => b.t.rel < a.t.rel ? b : a) : null;
 };
 return {
  name: p.name, created: p.created, counters: p.counters, bests: p.bests,
  roundsPlayed: played.length, roundsFinished: played.filter(r => r.finished).length,
  holes, types,
  scoringAverage: Object.fromEntries(Object.entries(byPar).map(([par, [s, n]]) => [par, n ? Math.round(s / n * 100) / 100 : null])),
  puttsPerHole: puttHoles ? Math.round(putts / puttHoles * 100) / 100 : null,
  fairways: {hit: fairways, of: fairwayChances}, greens: {hit: gir, of: girChances},
  best9: bestOf(9), best18: bestOf(18),
  handicap: simHandicap(full.map(r => ({holes: r.card.slice(0, r.holes).map(h => ({par: h.par, yards: h.yards, score: h.score}))}))),
  history: played,
 };
}

// ---- backup ---------------------------------------------------------------
// EVERY PLAYER ON THIS DEVICE, AS A FILE. Profiles live in one browser, and the
// game opened from disk, from the server and on a phone are three different
// browsers as far as storage goes -- so a file is how a history moves, and how
// it survives clearing the browser.
export const BACKUP_KIND = 'fairway-profiles';
export function exportProfiles(store, now = Date.now()) {
 if (!store) throw Error('There are no players on this device to back up.');
 return JSON.stringify({kind: BACKUP_KIND, version: PROFILE_VERSION, exported: now, main: store.main, profiles: store.profiles}, null, 1);
}
// When a player was last active: their newest round, or when they were made.
const lastActive = p => Math.max(finite(p.created), ...p.rounds.map(r => finite(r.updated) || finite(r.started)));

// A BACKUP IS MERGED, NEVER POURED OVER. Restoring onto a device that already
// has players must not lose any of them, so:
//  - a player the device does not have is added;
//  - the SAME player (same id -- the file came from this device, or from one it
//    was restored to) keeps whichever copy was active more recently, because
//    counters cannot be added together without counting shots twice;
//  - a DIFFERENT player with a name already taken here comes in renamed,
//    "Sam (2)", since a name is what a player is picked by.
// The device's main profile stays main; a device with nobody on it takes the
// file's. Reads a backup of any version this build knows, the single-profile
// first build's included. Returns the store and what happened.
export function importProfiles(store, text) {
 let raw;
 try { raw = JSON.parse(text); } catch { throw Error('That file is not a Fairway player backup.'); }
 if (raw?.kind && raw.kind !== BACKUP_KIND) throw Error('That file is not a Fairway player backup.');
 const incoming = normalise(raw);
 if (!incoming) throw Error('That file has no players this version of Fairway can read.');
 const report = {added: [], updated: [], kept: [], renamed: []};
 store ||= {version: PROFILE_VERSION, main: incoming.main, profiles: []};
 for (const p of incoming.profiles) {
  const same = findProfile(store, p.id);
  if (same) {
   if (lastActive(p) > lastActive(same)) { Object.assign(same, p); report.updated.push(p.name); } else report.kept.push(same.name);
   continue;
  }
  if (store.profiles.length >= MAX_PROFILES) throw Error(`This device keeps at most ${MAX_PROFILES} players.`);
  let name = p.name;
  for (let n = 2; profileByName(store, name); n++) name = `${p.name.slice(0, MAX_PLAYER_NAME - 4)} (${n})`;
  if (name !== p.name) report.renamed.push(`${p.name} → ${name}`);
  store.profiles.push({...p, name});
  report.added.push(name);
 }
 if (!findProfile(store, store.main)) store.main = findProfile(store, incoming.main) ? incoming.main : store.profiles[0].id;
 storeProfiles(store);
 return {store, ...report};
}
