// WHAT THE 1.0 ROUND SCREEN SAYS (phase 1 of the 1.0 interface, 17 October
// 2026; docs/PROJECT_HANDOFF.md, *The 1.0 round screen*).
//
// The round screen is a handful of pieces pinned to the corners: the hole slab
// (top left), the conditions under it (wind, plays like, rise), the golfer
// cards (top right), the map (right, straight), the club (bottom left), the
// Swing Meter or the monitor's ball light (bottom middle) and a faint logo
// (bottom right). main.js reads the round and the course and fills them; this
// module decides what each one SAYS, so the wording is checked in Node rather
// than only by looking.
//
// Pure: no DOM, no three.js. Distances come in metres and leave as the words
// and numbers a player reads.

import {canvasFrame} from './ui-layout.js';

export const YARD = .9144, FOOT = .3048;

// The hole slab: the number in the coloured block, the course's name over
// "PAR 4 / 412 YDS". The range has no number and no par: "R", and the green
// being played to. An endless run has no total.
// `title` is the hole's own name (hole-names.js), shown in place of the
// course's when there is one; the course's name stays as `name`.
export function holeSlab({range = false, hole = 0, par = 4, yards = 0, course = '', pin = '', green = '', title = ''} = {}) {
 if (range) return {number: 'R', name: 'DRIVING RANGE', line: [green ? String(green).toUpperCase() : 'RANGE', `${Math.round(yards)} YDS`]};
 return {
  number: String(hole + 1),
  name: String(course).toUpperCase(),
  line: [`PAR ${par}`, `${Math.round(yards)} YDS`],
  pin: pin ? `PIN ${String(pin).toUpperCase()}` : '',
  title: title ? String(title).toUpperCase() : '',
 };
}

// A distance as the round reads it: yards, or feet inside ten metres (the
// same switch the flag's label has always made).
export function distanceText(metres) {
 const m = Math.max(0, Number(metres) || 0);
 return m < 10 ? {value: (m / FOOT).toFixed(1), unit: 'FT'} : {value: String(Math.round(m / YARD)), unit: 'YDS'};
}

// The rise to the hole in feet, as the third condition: "+6 FT UP",
// "−4 FT DOWN", or "LEVEL" inside half a foot. The minus is a real minus.
export function riseText(metres) {
 const ft = (Number(metres) || 0) / FOOT;
 if (Math.abs(ft) < .5) return {value: 'LEVEL', unit: ''};
 return ft > 0 ? {value: `+${Math.round(ft)}`, unit: 'FT UP'} : {value: `−${Math.round(-ft)}`, unit: 'FT DOWN'};
}

// The conditions under the hole slab. Wind always; plays-like only when there
// is a flight to adjust (not a putt); the rise only off the green, where the
// map's slope picture says more than a number.
export function conditions({wind = 0, playsLike = null, rise = 0, putting = false} = {}) {
 const out = [{id: 'wind', value: String(Math.max(0, Math.round(Number(wind) || 0))), unit: 'MPH'}];
 if (!putting && Number.isFinite(playsLike)) out.push({id: 'plays', value: String(Math.round(playsLike)), unit: 'PLAYS'});
 if (!putting) out.push({id: 'rise', ...riseText(rise)});
 return out;
}

// THE CAMERA, NAMED beside the wind (owner, 20 October 2026): which view the
// player is looking through. A flyover overrides the view it left; the play
// camera in a simulator bay is the bay's own view.
export const CAMERA_NAMES = {player: 'BEHIND BALL', target: 'AIM POINT', green: 'GREEN', overview: 'OVERVIEW', free: 'FREE FLIGHT'};
export function cameraName({mode = 'player', sim = false, tour = false} = {}) {
 if (tour) return 'FLYOVER';
 if (mode === 'player' && sim) return 'BAY VIEW';
 return CAMERA_NAMES[mode] || CAMERA_NAMES.player;
}

// What is left from the aim point to the hole, under the aim point's own
// distance (owner, 20 October 2026): "142 YDS TO HOLE", feet inside ten metres.
export function leaveText(metres) {
 const d = distanceText(metres);
 return `${d.value} ${d.unit} TO HOLE`;
}

// The club panel: the code in the hot block, the club's own name, and what a
// full swing does with it.
export function clubPanel(club) {
 if (!club) return {code: '', name: '', line: ''};
 const putt = club.code === 'PT';
 return {
  code: String(club.code || '').toUpperCase(),
  name: String(club.label || '').toUpperCase(),
  line: putt ? `${Math.round(club.carry)} YD ROLL` : `${Math.round(club.carry)} CARRY`,
 };
}

// A TREE IN THE WAY OF THE SHOT (Fairway 1.0, 30 November 2026;
// flight-trees.js): the word beside the lie. A trunk is a strong warning --
// the ball will probably stop there; a crown a quiet note -- in this game the
// ball passes through leaves. `hit` is flight-trees.js's verdict as shown
// (`treeWayShown`), or null for nothing to say.
export const TREE_WAY_WORDS = Object.freeze({trunk: 'Tree in the way', crown: 'Through the branches'});
export function treeWayText(hit) {
 const kind = hit?.kind;
 if (kind !== 'trunk' && kind !== 'crown') return null;
 return {text: TREE_WAY_WORDS[kind], kind, strong: kind === 'trunk'};
}

// A score against par as a card shows it: "E", "+3", "−2" (a real minus), and
// whether it is under par -- the one red that is the same in every biome.
export function parScore(rel, played = true) {
 if (!played || !Number.isFinite(rel) || rel === 0) return {text: 'E', under: false};
 const n = Math.round(rel * 10) / 10, s = Number.isInteger(n) ? String(Math.abs(n)) : Math.abs(n).toFixed(1);
 return n < 0 ? {text: `−${s}`, under: true} : {text: `+${s}`, under: false};
}

// The golfer cards, top right, in seat order. The golfer up gets the big card:
// their title and level, how far into the level they are, and the score in
// large. Everyone else a short plate: name, level, score.
//   players  [{name, level, title, into, need, rel, played, note}]
export function golferCards(players, active) {
 return (players || []).map((p, i) => {
  const up = i === active, score = p.score ?? parScore(p.rel, p.played);
  const xp = p.need > 0 ? Math.max(0, Math.min(1, (p.into || 0) / p.need)) : 0;
  return {
   seat: i, up,
   name: String(p.name || 'Golfer').toUpperCase(),
   level: Number.isFinite(p.level) ? p.level : null,
   title: up && p.title ? String(p.title).toUpperCase() : '',
   xp: up ? xp : null,
   score: score.text, under: score.under,
   note: p.note ? String(p.note).toUpperCase() : '',
  };
 });
}

// The keys along the foot of the club panel. Escape is the way to everything
// the top bar used to hold, until the pause screen of phase 3 replaces it.
// On the range, R opens the range controls (the view bar's button, which the
// round screen does not show).
export function keyHints({putting = false, monitor = false, range = false} = {}) {
 const keys = [['Q E', 'CLUB'], ['TAB', 'NUMBERS'], ['C', 'CAMERA'], ['ESC', 'MENU']];
 if (range) keys.splice(3, 0, ['R', 'RANGE']);
 // (S W X, the shot's shape, went on 16 November 2026: curve and height come
 // from the swing, spin from the spin ball.)
 return keys.map(([key, text]) => ({key, text}));
}

// The ball light's words, when a launch monitor is armed. The bridge reports
// one of four states (main.js MONITOR_WORDS); the light names it in one word.
export const LIGHT_WORDS = {green: 'READY', amber: 'FINDING BALL', red: 'NO MONITOR', off: 'NO MONITOR'};
export function ballLight(state, who) {
 const word = LIGHT_WORDS[state] || LIGHT_WORDS.off;
 return {word, sub: who ? `${String(who).toUpperCase()} · ${state === 'green' ? 'SWING AWAY' : 'WAIT'}` : ''};
}

// How large the pieces are drawn. The round screen's pieces are laid out for
// the 1280-wide canvas (ui-layout.js) and each is zoomed by the canvas's scale
// inside #app, so a 1920 x 1080 screen draws them half again larger and the
// Text size multiplies them (canvasFrame) -- but only as far as they still
// fit side by side. Along the foot the club panel (at most about 370 wide)
// and the Swing Meter (400, centred) need ROUND_MIN_WIDTH design pixels
// between them, and along the top the hole slab and the golfer cards about
// the same, so the pieces are never scaled past the screen's width over that.
// On a 16:9 screen the pieces already span it at 100%, so the Text size can
// add only about a tenth there (PLACED; the menus, which reflow, take all of
// it). A screen narrower than its canvas (an iPad held upright) is held by
// the same rule. Never below 0.75: a small window keeps them readable and
// lets them crowd rather than shrink to nothing (PLACED).
export const MIN_HUD_SCALE = .75, ROUND_MIN_WIDTH = 1160;
// THE COMPACT RULES (round 13, the owner, 17 October 2026: "everything 40-50%
// smaller"). The pieces were drawn to round 9's sizes -- margins 60, rows 48,
// text 13 / 18 / 24 / 36 / 56 -- and round 13 settled on margins 40, rows 32,
// text 10 / 13 / 16 / 24 / 36: two thirds to seven tenths of each. Everything
// is drawn at COMPACT of hudScale, so the area shrinks by about half and the
// course gets the room back. The Text size still multiplies it.
export const COMPACT = 0.7;
export const compactScale = (width, height, zoom = 1) => hudScale(width, height, zoom) * COMPACT;
// THE SHEETS' SCALE ON A DESK SCREEN (the 1.0 polish; docs/UI_POLISH.md, *Type
// on small desk screens*). The menus' sheets were drawn at the round screen's
// compact scale too (main.js applyHudScale, --sheet-z), which at 1280 x 720 is
// 0.7: their 14 px labels came out under 10 px, the size the Xbox guideline
// and the kit's own label size (13) put below readable (RESEARCH.md, *Game
// interface practice*). The compact rule was for the round screen, where the
// course needs the room; a sheet covers the course anyway. So on a desk
// screen a sheet is never drawn below its floor; the round screen keeps
// COMPACT.
// PLACED, from the audit's rounds: 0.93 from 1200 wide (a 14 px label reads
// 13, the kit's label size; 1280 x 720 and 1366 x 768 fit it), 0.8 from 1024
// (a sideways tablet: at 0.93 the profile's stats, Help's keys and the
// studio's fields ran out of their boxes there), 0.7 from 700 (a sideways
// phone) and 0.55 below (an upright phone: labels about 11 px, the audit's
// phone floor). An entry's third number is a height the screen must also
// have: an upright tablet (768 x 1024 and up) takes 0.93 like a laptop -- at
// 0.7 its labels read under 10 px (the final audit, 28 October 2026).
export const SHEET_FLOORS = [[1200, 0.93], [1024, 0.8], [700, 0.8, 900], [700, 0.7], [0, 0.55]];
export const SHEET_FLOOR = SHEET_FLOORS[0][1];
export const sheetScale = (width, height, zoom = 1) => {
 const z = zoom > 0 ? zoom : 1, c = compactScale(width, height, z) * z;
 const floor = SHEET_FLOORS.find(([w, , h = 0]) => width >= w && height >= h)?.[1];
 return floor ? Math.max(c, floor * z) : c;
};
export function hudScale(width, height, zoom = 1) {
 const z = zoom > 0 ? zoom : 1, f = canvasFrame({width, height, zoom: z});
 const across = width > 0 ? width / ROUND_MIN_WIDTH / z : f.scale;
 return Math.max(MIN_HUD_SCALE / z, Math.min(f.scale, across));
}

// ROUND COMPLETE (phase 2). The standings: lowest total first, golfers on the
// same total sharing a place, the winner or winners flagged. A total that is
// not a number (a golfer who never finished a hole) goes last, unplaced.
//   entries  [{name, total, ...anything}]
export function standings(entries) {
 const done = (entries || []).filter(e => Number.isFinite(e.total)).sort((a, b) => a.total - b.total);
 const rest = (entries || []).filter(e => !Number.isFinite(e.total));
 return [...done.map(e => ({...e, place: 1 + done.findIndex(r => r.total === e.total), win: e.total === done[0].total})),
  ...rest.map(e => ({...e, place: null, win: false}))];
}
// The XP a golfer earned in one round: every ledger entry keyed to it.
export function xpThisRound(xpLog, uid) {
 if (!xpLog || !uid) return 0;
 const pre = `${uid}:`;
 return Object.entries(xpLog).reduce((n, [k, v]) => n + (k.startsWith(pre) ? Number(v?.xp) || 0 : 0), 0);
}
// The handicap line: "8.4 → 8.1", or the first number a golfer gets, or how
// many more rounds it needs.
export function handicapLine(before, after, needed = 0) {
 const f = v => (Number.isFinite(v) ? v.toFixed(1) : null);
 if (f(after) == null) return needed > 0 ? `${needed} MORE ROUND${needed === 1 ? '' : 'S'} FOR A HANDICAP` : '';
 if (f(before) == null) return `FIRST HANDICAP ${f(after)}`;
 return `${f(before)} → ${f(after)}`;
}

// THE RESULT OF A FINISHED ROUND, BY ITS FORMAT (UI/UX pass, 21 October 2026).
// Round complete ranked everyone by strokes and called every leader a winner:
// a tie read "ALEX · WINS" and "SAM · WINS", and a skins round ranked by
// strokes while its own line said nobody won a skin. Now the headline and the
// order follow what the format counts.
//   mode     'stroke' | 'scramble' | 'skins' | 'match' | 'stableford'
//            (a net round passes net totals as `total`; main.js)
//   entries  [{name, total, seat, team?}] -- golfers, or teams for a scramble
//   skinsWon [per entry] for skins; match {A, B, holesLeft} for match play
// Returns {headline, line, rows: [{...entry, place, win, tie, measure}]}.
export function roundResult({mode = 'stroke', entries = [], skinsWon = null, carry = 0, match = null} = {}) {
 const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 'S'}`;
 if (mode === 'skins' && skinsWon) {
  const rows = entries.map((e, i) => ({...e, skins: skinsWon[i] || 0}));
  const most = Math.max(0, ...rows.map(r => r.skins));
  const sorted = [...rows].sort((a, b) => b.skins - a.skins || (a.total ?? 1e9) - (b.total ?? 1e9));
  const lead = sorted.filter(r => r.skins === most && most > 0);
  const out = sorted.map(r => ({...r, place: 1 + sorted.findIndex(x => x.skins === r.skins), win: lead.length === 1 && r === lead[0], tie: lead.length > 1 && lead.includes(r), measure: plural(r.skins, 'SKIN')}));
  const left = carry ? ` · ${plural(carry, 'SKIN')} UNCLAIMED` : '';
  if (!most) return {headline: 'NO SKINS WON', line: `EVERY HOLE CARRIED${left}`, rows: out};
  if (lead.length === 1) return {headline: `${String(lead[0].name).toUpperCase()} WINS THE SKINS`, line: `${plural(most, 'SKIN')}${left}`, rows: out};
  return {headline: `${lead.map(r => String(r.name).toUpperCase()).join(' AND ')} TIE`, line: `${plural(most, 'SKIN')} EACH${left}`, rows: out};
 }
 if (mode === 'match' && match) {
  const diff = (match.A || 0) - (match.B || 0), win = diff > 0 ? 'A' : diff < 0 ? 'B' : null;
  const rows = [...entries].sort((a, b) => (a.team === win ? -1 : 0) - (b.team === win ? -1 : 0))
   .map(e => ({...e, place: win ? (e.team === win ? 1 : 2) : 1, win: !!win && e.team === win, tie: !win, measure: `TEAM ${e.team}`}));
  if (!win) return {headline: 'ALL SQUARE', line: 'THE MATCH IS HALVED', rows};
  const margin = match.holesLeft ? `${Math.abs(diff)} & ${match.holesLeft}` : `${Math.abs(diff)} UP`;
  return {headline: `TEAM ${win} WINS`, line: margin, rows};
 }
 // STABLEFORD (the fairway-tour goal): the most points wins; `points` on each
 // entry. A golfer with no points counted goes last.
 if (mode === 'stableford') {
  const has = entries.filter(e => Number.isFinite(e.points)), none = entries.filter(e => !Number.isFinite(e.points));
  const sorted = [...has].sort((a, b) => b.points - a.points);
  const top = sorted.filter(r => r.points === sorted[0]?.points);
  const rows = [...sorted.map(r => ({...r, place: 1 + sorted.findIndex(x => x.points === r.points), win: top.length === 1 && r === top[0], tie: top.length > 1 && top.includes(r), measure: `${r.points} PTS`})),
   ...none.map(r => ({...r, place: null, win: false, tie: false, measure: '—'}))];
  if (!top.length) return {headline: 'ROUND COMPLETE', line: '', rows};
  if (top.length === 1) return {headline: `${String(top[0].name).toUpperCase()} WINS`, line: `${top[0].points} POINTS`, rows};
  return {headline: `${top.map(r => String(r.name).toUpperCase()).join(' AND ')} TIE`, line: `${top[0].points} POINTS EACH`, rows};
 }
 const st = standings(entries);
 const top = st.filter(r => r.place === 1);
 const rows = st.map(r => ({...r, win: r.win && top.length === 1, tie: r.win && top.length > 1, measure: Number.isFinite(r.total) ? String(r.total) : '—'}));
 if (!top.length) return {headline: 'ROUND COMPLETE', line: '', rows};
 if (top.length === 1) return {headline: `${String(top[0].name).toUpperCase()} WINS`, line: `${top[0].total} STROKES`, rows};
 return {headline: `${top.map(r => String(r.name).toUpperCase()).join(' AND ')} TIE`, line: `${top[0].total} STROKES EACH`, rows};
}
