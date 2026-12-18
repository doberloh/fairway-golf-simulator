// HOLE INTRODUCTIONS (Fairway 1.0, piece 5, part 3). The owner's outline: "a
// card with the hole's name, par and yards, and a camera sweep from tee to
// green that can always be skipped"; and, 15 December 2026: "On every new
// hole, with a switch in the camera settings to turn it off".
//
// Pure: no DOM, no three.js. The rule (does this hole get one), its times,
// the card's lines and the little state machine live here; the sweep's path
// is camera-tours.js `makeHoleSweep`; main.js wires it (the card #holeIntro,
// the skip, the shot paths). It replaced the arrival (the establishing pose,
// a 2.6 s hold and a 3.5-5.5 s descent).
//
// THE TIGHTEST RULE: a shot is never lost or delayed. The introduction never
// gates a shot; every shot path ends it first and the shot is played from the
// address view exactly as if no introduction had run.
//
// EVERY NUMBER IS PLACED (RESEARCH.md, *Hole introductions*);
// tests/hole-intro.test.mjs holds them.

export const INTRO = Object.freeze({
 // The sweep's seconds, by the hole's length in metres: `short` metres and
 // under take `minSweep`, `long` and over `maxSweep`, straight between. A
 // par 3 never takes more than `par3Sweep`.
 minSweep: 4.5, maxSweep: 7, short: 130, long: 520, par3Sweep: 5,
 // The settle: a cut to a little above and behind the address view, eased
 // down into it over this many seconds.
 settle: 1,
 // Never longer than this in all (the arrival it replaced was 6 to 8 s, so
 // a round gets no slower).
 maxTotal: 8,
 // Waiting for the loading cover or the forecast card to go: never longer
 // than this (seconds of wall clock), after which it gives way to a plain
 // fly, so a computer golfer with the honour is never held for ever.
 maxWait: 120,
 // The card leaves seven tenths of the way through the sweep's time, before
 // the green fills the picture (the first pictures had it lying over the
 // green and its front bunker at the end; 16 December 2026). PLACED: at
 // least 3.1 s of card on the shortest sweep.
 cardShare: .7,
});

// Who keys a hole's introduction: this round, this hole.
export const introKey = (roundId, hole) => `${roundId}:${hole}`;

// Does this hole get an introduction? A fresh hole (nobody has struck a ball
// on it), the camera setting on, not the range, not a practice challenge, and
// not already introduced in this run of the game (`seen`, an in-memory set of
// introKey: Menu then Continue on an unplayed tee does not replay it; a cold
// start of the game on one plays it once).
export function introWanted({fresh = false, range = false, challenge = false, prefs = {}, seenKey = '', seen = null} = {}) {
 if (!fresh || range || challenge) return false;
 if (prefs?.holeIntro === false) return false;
 if (seen && seenKey && seen.has(seenKey)) return false;
 return true;
}

// The sweep's and the settle's seconds for a hole `lengthM` metres long.
export function introTimes(lengthM, par = 4) {
 const L = Number(lengthM) || 0, k = Math.min(1, Math.max(0, (L - INTRO.short) / (INTRO.long - INTRO.short)));
 let sweep = INTRO.minSweep + (INTRO.maxSweep - INTRO.minSweep) * k;
 if (Number(par) <= 3) sweep = Math.min(sweep, INTRO.par3Sweep);
 sweep = Math.min(sweep, INTRO.maxTotal - INTRO.settle);
 return {sweep, settle: INTRO.settle, total: sweep + INTRO.settle};
}

// Whether the card is up at `elapsed` seconds of a sweep of `sweep` seconds.
export const introCardUp = (elapsed, sweep) => elapsed < sweep * INTRO.cardShare;

// The card's lines, from what the top-left hole slab shows (round-hud.js
// `holeSlab`): "HOLE 7", the course's name, "PAR 4", and the yards from the tee
// of the golfer who is up. Nothing else. (A hole had a name of its own here and
// on the slab until 17 December 2026; the owner: "I dont think we need hole
// names".)
export function introCard(slab = {}) {
 const number = String(slab.number ?? '').trim();
 const par = (slab.line || [])[0] || '';
 const yards = (slab.line || [])[1] || '';
 return {
  hole: number ? `HOLE ${number}` : '',
  name: number && slab.name ? String(slab.name) : '',
  par: String(par),
  yards: String(yards),
 };
}

// THE STATE: idle -> waiting -> playing -> ending -> idle. `waiting` holds the
// sweep's first picture while the loading cover or the forecast card is up
// (the brief named idle, playing and ending; a round's first hole is asked for
// behind the cover). `skip(reason)` is legal in any state and idempotent: it
// returns true only when it ended something.
export function createIntro() {
 const s = {state: 'idle', key: '', seconds: 0, reason: '', waitedFrom: 0};
 return Object.assign(s, {
  request(key, seconds, now = 0) {
   s.state = 'waiting'; s.key = key; s.seconds = seconds; s.reason = ''; s.waitedFrom = now;
   return true;
  },
  begin() {if (s.state !== 'waiting') return false; s.state = 'playing'; return true;},
  settle() {if (s.state !== 'playing') return false; s.state = 'ending'; return true;},
  skip(reason = 'skip') {
   if (s.state === 'idle') return false;
   s.state = 'idle'; s.reason = reason; s.key = '';
   return true;
  },
  busy() {return s.state !== 'idle';},
  // Input skips it only while it is on screen (the forecast card answers its
  // own taps while it waits).
  skippable() {return s.state === 'playing' || s.state === 'ending';},
  waitedTooLong(now) {return s.state === 'waiting' && now - s.waitedFrom > INTRO.maxWait * 1000;},
 });
}
