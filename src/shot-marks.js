// THE MARKS THAT STAY FOR THE HOLE (Fairway 1.0, piece 5, part 2b): a
// divot's scar where an iron took turf, and a pitch mark where a full
// approach landed on a green. The owner, 15 December 2026: "A: For the hole:
// they go when the group moves to the next tee".
//
// Pure: no DOM, no three.js. The rules (which strike leaves a scar, which
// landing a pitch mark) and the LEDGER that holds a hole's marks live here;
// main.js lays them as the shot plays and clears them when the group leaves
// the hole, renderer.js `setMarks` draws them (two instanced meshes, written
// only when the list changes, never per frame).
//
// A mark is {id, kind: 'scar'|'pitch', hole, shot, x, z, rot, w, len} in the
// hole's own frame (x across, z along; `rot` radians as the aim is measured,
// x = sin, z = cos), `w` across and `len` along it in metres. Its id is the
// shot's key and the contact's index, so the same shot's mark added twice is
// one mark: the walk of the flight and the finish after a skipped one, the
// same shot flown on a second machine in a room. Its small turn and size
// come from a seed of that id, never Math.random, so every machine draws it
// alike. Marks are never saved with a round and never sent over the relay.
//
// EVERY NUMBER IS PLACED (RESEARCH.md, *The shot's moments: the marks that
// stay*); tests/shot-marks.test.mjs holds them.
import {MOMENTS} from './shot-moments.js';

export const MARKS = {
 // A divot's scar: bare soil, `w` across by `len` along the aim, its centre
 // `ahead` metres past the ball (a divot starts at the ball and runs on),
 // turned up to `turn` degrees off the aim, sized up to `jitter` either way.
 // Two and a half times part 2b's .11 by .22 (part 2c, the owner's question
 // q-p5-marks-size, option B): from the game's address camera 3 m short of
 // it, the picture with the scar could not be told from the one without;
 // at twice it was a speck of about 7 by 4 pixels there. `ahead` is half
 // its length less .04 (first .07), so its back edge stays .04 m behind the
 // ball.
 scar: {w: .275, len: .55, ahead: .235, turn: 6, jitter: .15},
 // A pitch mark: a green landing at `minSpeed` m/s or more (a full approach,
 // not a chip's first bounce) leaves a dent about 5 cm across, drawn `w` by
 // `len` (larger than life, so it is seen), in any turn. First .06 by .075:
 // from the putt's own camera, about 6.5 m behind the ball (camera.js
 // PUTT_RIG), a 4 or 5 pixel speck (the session's builder, 15 December
 // 2026); then .07 by .08, still not told apart from the putting camera with
 // the mark 3 m ahead; now two and a half times that (part 2c,
 // q-p5-marks-size, option B; at twice, a dash of about 14 by 3 pixels).
 pitch: {minSpeed: 9, w: .175, len: .2, jitter: .15},
 // At most this many of each kind on a hole; the oldest goes first.
 cap: 24,
 // How far above the ground a mark is drawn (metres): under the bottom of a
 // ball lying on it plus the polygon offset, so it never slices the ball.
 lift: .004,
 // A pitch mark is the green's own colour times this (multiplied, never
 // mixed toward white); a scar is MOMENTS.soil.
 pitchDark: .62,
};
export const SCAR_COLOUR = MOMENTS.soil;
const RAD = Math.PI / 180;

// A seeded source from a string (FNV-1a into mulberry32): the same id gives
// the same numbers on every machine and every run.
export function seededRandom(text) {
 let a = 2166136261;
 for (const c of String(text)) { a ^= c.charCodeAt(0); a = Math.imul(a, 16777619); }
 return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// THE SHOT'S KEY: the hole (a place token: the round and its hole), the
// seat, the stroke, and WHO struck it -- in a scramble every teammate plays
// the same {hole, seat, stroke}, and two teammates' marks are two marks.
export function shotKey({hole, seat = 0, stroke = 0, who = ''} = {}) { return `${hole}|${seat}|${stroke}|${who}`; }
export const markId = (shot, kind, n) => `${shot}|${kind}|${n}`;

// A SCAR from the strike's summary (renderer hitEffects: its `kind` is
// 'divot' only for an iron or wedge from short grass at 20 m/s or more --
// shot-moments strikeMoment). Torn rough, loose ground, sand and a putt
// leave none. `at` the ball's place and `aim` degrees, the hole's frame.
export function scarOf(strike, {hole, shot, at, aim = 0} = {}) {
 if (strike?.kind !== 'divot' || !at || !Number.isFinite(at.x) || !Number.isFinite(at.z)) return null;
 const m = MARKS.scar, id = markId(shot, 'scar', 0), r = seededRandom(id);
 const rot = aim * RAD + (r() * 2 - 1) * m.turn * RAD, k = 1 + (r() * 2 - 1) * m.jitter, a = aim * RAD;
 return {id, kind: 'scar', hole, shot, x: at.x + Math.sin(a) * m.ahead, z: at.z + Math.cos(a) * m.ahead, rot, w: m.w * k, len: m.len * k};
}
// A PITCH MARK from a contact of the flight ({what, speed, x, z, made}; the
// hole's frame) and its index `n` in the shot's contact list. Only the green
// (never the fringe or the fairway), only at MARKS.pitch.minSpeed or more,
// never within MOMENTS.cupNear of `pin` (the cup's own contacts are reported
// as 'green' too), never a 'cup' contact or the one made up for a ball that
// slid in (`made`), never on a putt.
export function pitchOf(contact, {hole, shot, n = 0, pin = null, putt = false} = {}) {
 if (putt || contact?.what !== 'green' || contact.made) return null;
 if (!(contact.speed >= MARKS.pitch.minSpeed) || !Number.isFinite(contact.x) || !Number.isFinite(contact.z)) return null;
 if (!pin || Math.hypot(contact.x - pin.x, contact.z - pin.z) < MOMENTS.cupNear) return null;
 const m = MARKS.pitch, id = markId(shot, 'pitch', n), r = seededRandom(id);
 const rot = r() * Math.PI * 2, k = 1 + (r() * 2 - 1) * m.jitter;
 return {id, kind: 'pitch', hole, shot, x: contact.x, z: contact.z, rot, w: m.w * k, len: m.len * k};
}
// Every pitch mark a whole shot's contacts leave (the finish, when the walk
// did not reach them): the same ids the walk gives, by index.
export function pitchesOf(contacts, ctx = {}) {
 const out = [];
 (contacts || []).forEach((c, n) => { const p = pitchOf(c, {...ctx, n}); if (p) out.push(p); });
 return out;
}

// THE LEDGER. `at(hole)` says which hole the group is on (a token: the
// round's uid and its hole); a different one drops every mark. An add whose
// hole is not the group's current hole is refused (a replay of an earlier
// hole's shot lays nothing anywhere), an id already held is one mark, and
// past `cap` of a kind the oldest goes. Returns true when something changed.
export function createMarks({cap = MARKS.cap} = {}) {
 let current = null, marks = [];
 const has = id => marks.some(m => m.id === id);
 return {
  at(hole) { if (hole === current) return false; current = hole; const had = marks.length > 0; marks = []; return had; },
  current: () => current,
  add(mark) {
   if (!mark || current === null || mark.hole !== current || has(mark.id)) return false;
   marks.push(mark);
   const same = marks.filter(m => m.kind === mark.kind);
   if (same.length > cap) { const drop = new Set(same.slice(0, same.length - cap)); marks = marks.filter(m => !drop.has(m)); }
   return true;
  },
  list(hole = current) { return marks.filter(m => m.hole === hole); },
  clearHole(hole = current) { const n = marks.length; marks = marks.filter(m => m.hole !== hole); return marks.length !== n; },
  removeShot(shot) { const n = marks.length; marks = marks.filter(m => m.shot !== shot); return marks.length !== n; },
  counts() { let scars = 0, pitch = 0; for (const m of marks) if (m.kind === 'scar') scars++; else pitch++; return {scars, pitch}; },
 };
}
