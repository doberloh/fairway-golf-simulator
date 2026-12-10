// A GREEN'S FORM: TURNED TO ITS APPROACH, DEEP OR WIDE, SIZED BY THE SHOT IN,
// AND OF A KIND (piece 6, part 4, step 3a; docs/studies/fairway-1-0
// part-4-plan.md, section 3.2 and step 3).
//
// Pure: no DOM, no three.js, no import of course.js. `generateCourse` calls
// `greenForm` once a hole, after the skeleton (`holeLine`), with draws from
// the hole's own stream `<seed>:green-shape:<hole>`, so no draw of the
// skeleton or of anything after it moves. The range never calls it, and a
// built course never runs the generator.
//
// Everything here makes values the outline already carries (outline.js:
// size, aspect, turn, the 2, 3 and 5 waves, the phase), so the ground shader,
// the lie and the maps need no change: OUTLINE_GLSL and what renderer.js
// writes per texel are untouched.
//
// THE GREEN'S FRAME. outline.js stretches a green's local x by its aspect and
// turns the local frame by `greenTurn` (its local z runs along (-sin t, cos t)
// in the hole's frame). Here local z is laid down the line of the approach, so
// the false front (course-plan.js greenContour, on local -z) stays on the
// green's front, and the aspect says which axis is long: under 1 a green is
// deeper than wide (local z long), over 1 wider than deep. Every reader that
// takes `greenSize*greenAspect` as a reach bound reads it as
// `greenSize*Math.max(1,greenAspect)` since this step.
import {greenArea, greenBend} from './outline.js';
import {shapeGain, GREEN_SHAPE} from './course-plan.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Every figure below is PLACED unless a source is named (RESEARCH.md, *Part 4
// ...: greens turned and the first kinds (step 3a)*).
export const GREEN_FORM = {
 // The approach's heading: the centre line over its last `back` m on a par 4
 // or 5, from the line's start on a par 3 (z 0, the hole's tee point; the
 // tee complexes stand about it) (the plan's 60 m, PLACED; the same
 // reading as tools/metrics.mjs's shapes group).
 back: 60,
 // The approach's length in yards, from the card alone (integers, so no
 // threshold flips between engines): a par 3's whole length; a par 4 less a
 // drive of `drive`; a par 5 less a drive and a second of `second`; never under
 // `shortest`. PLACED.
 drive: 235, second: 215, shortest: 40,
 // Over `deep` yd the green is deeper than wide; at or under it, wider (the
 // plan: "deep for approaches over about 150 yd, wide for short ones"; Brauer:
 // bogey players need about 20% more depth than width [S]).
 deep: 150,
 // A short approach's green may sit up to `offMax` off the line (the plan,
 // after Golf Course Industry's "about 1 to 3 degrees per club" [S]): the
 // whole of it at `offFull` yd or under, none at `offNone` or over, straight
 // between. PLACED.
 offMax: 30 * Math.PI / 180, offFull: 80, offNone: 200,
 // How long a green may be against its width through the aspect alone: the
 // collar (fringe, the mown surround, the pin's margin, the bunker's gap, all
 // measured off greenOutlineDistance, which divides across by the aspect and
 // never scales back to metres) is wider along the long axis by the aspect, so
 // 1.25 keeps it even to within 25% all round (PLACED; measured in
 // tests/green-form.test.mjs). Today's draw (.95 to 1.33) is clamped to it.
 aspectCap: 1.25,
 // Size by the approach (the plan's choice 5 (a)): the green's AREA times
 // 1 + (approach - areaRef)/areaYards, held to areaLo..areaHi, then divided by
 // the course's mean of the same so the course's mean area is kept. PLACED.
 areaRef: 140, areaYards: 400, areaLo: .8, areaHi: 1.25,
 // No sharp edges, by the green's own size: every bend of the edge, outward and
 // inward, at least `bendRel` of the green's mean radius (sqrt(area/pi)), and
 // never under `bendMin` m at the default Green size (greenBendFloor, below).
 // PLACED (RESEARCH.md, step 3a): under the 10th percentile of what generator
 // 143 drew at Green shape 0 (bend over mean radius .355; its least .304), so
 // at 0 no green is eased; .25 is the highest figure that keeps the Green shape
 // slider's range (tests/exotic-shapes, 1.3 times from 0 to 100: 1.31 on its
 // tightest landscape), and a wave-free frame clears it up to aspect 2.5
 // (an ellipse bends at least its mean radius times aspect^-1.5). A fixed
 // 7.6 m (Brauer's 25 ft, a figure for a real green's whole edge) eased nearly
 // every green to a plain oval and small greens first; it was dropped. Both
 // terms scale with Green size, so the slider stays a pure multiplier of every
 // green (tests/green-scale): the minimum is 1.5 m at 60%, 4 m at 160%.
 bendRel: .25, bendMin: 2.5,
 // The kinds' waves are written as they are at the default Green shape (30);
 // higher, they lean further by the slider's own gain, capped at the old
 // total (GREEN_SHAPE.cap).
 wavesAt: 30,
};

// The kinds this step makes (3b adds the bend, the 4 wave and the bay).
export const GREEN_KINDS = ['oval', 'peanut', 'three-lobe'];
// A landscape's `greens` record (biomes.js): weights only.
export const GREEN_MIX_DEFAULT = {oval: 6, peanut: 2, threeLobe: 2};

// THE BEND FLOOR, metres, for a green of `area` m2 at Green size `scale` %:
// `bendRel` of its mean radius, never under `bendMin` scaled by the setting.
// The fit holds every generated green at or over it; tests and the bench's
// shapes group read the same function.
export function greenBendFloor(area, scale = 100) {
 const G = GREEN_FORM;
 return Math.max(G.bendRel * Math.sqrt(area / Math.PI), G.bendMin * scale / 100);
}

export function approachYards(par, yards) {
 const G = GREEN_FORM;
 const left = par === 3 ? yards : par === 4 ? yards - G.drive : yards - G.drive - G.second;
 return Math.max(G.shortest, left);
}

// The turn that lays a green's local z down the approach, radians (the hole's
// frame: z down the hole, x across). `center(z)` is the hole's centre line.
export function approachTurn(par, length, center) {
 const G = GREEN_FORM;
 const zA = length - G.back, gx = center(length);
 const from = par === 3 || !(zA > 0) ? {x: center(0), z: 0} : {x: center(zA), z: zA};
 return Math.atan2(-(gx - from.x), length - from.z);
}

// Each planned hole's area factor (`planned`: planCourse(s).holes), the
// course's mean held at exactly 1.
export function greenAreaFactors(planned) {
 const G = GREEN_FORM;
 const raw = planned.map(p => clamp(1 + (approachYards(p.par, p.yards) - G.areaRef) / G.areaYards, G.areaLo, G.areaHi));
 const mean = raw.reduce((a, v) => a + v, 0) / Math.max(1, raw.length);
 return raw.map(v => v / mean);
}

// Which kind, from a landscape's weights. A peanut wants a long green (a deep
// one, over `deep` yd); a three-lobe a short shot (a par 3, or a short
// approach). At Green shape 0 every green is an oval; at the default 30 the
// weights are the record's; higher, the other kinds weigh more by as much.
export function greenKindOf(u, {par, approach, slider, mix}) {
 const G = GREEN_FORM, m = {...GREEN_MIX_DEFAULT, ...(mix || {})};
 const lean = clamp(slider ?? 30, 0, 100) / G.wavesAt, deep = approach > G.deep;
 const w = [['oval', m.oval], ['peanut', deep ? m.peanut * lean : 0], ['three-lobe', par === 3 || !deep ? m.threeLobe * lean : 0]];
 const total = w.reduce((a, [, v]) => a + v, 0);
 if (!(total > 0)) return 'oval';
 let t = u * total;
 for (const [k, v] of w) { if (t < v) return k; t -= v; }
 return 'oval';
}

// THE FORM. `skeleton` is what holeLine drew (size, aspect, the three waves
// already shaped by the slider as they always were, phase); `rand` the hole's
// ':green-shape' stream. Always takes six draws, whatever the kind.
export function greenForm({par, yards, length, center, skeleton, slider, scale, areaFactor = 1, mix, rand}) {
 const G = GREEN_FORM;
 const uKind = rand(), uOff = rand(), uSide = rand(), u1 = rand(), u2 = rand(), u3 = rand();
 const approach = approachYards(par, yards), deep = approach > G.deep;
 const kind = greenKindOf(uKind, {par, approach, slider, mix});
 // Long by the skeleton's own draw, clamped to the cap; which way by the shot.
 const a0 = skeleton.greenAspect ?? 1.17, e = clamp(Math.max(a0, 1 / a0), 1, G.aspectCap);
 const aspect = deep ? 1 / e : e;
 let w2 = skeleton.greenWave2, w3 = skeleton.greenWave3, w5 = skeleton.greenWave5, phase = skeleton.phase;
 if (kind !== 'oval') {
  const side = uSide < .5 ? -1 : 1;
  if (kind === 'peanut') {
   // The 2 wave's low on the green's sides (local x, the short axis): a waist
   // across a long green. The 3 and 5 waves pinch the same side further, so
   // the waist is deeper on one side, and keep the 2 wave from owning the
   // outline (PROJECT_HANDOFF, *One harmonic must never own the outline*).
   w2 = .19 + .04 * u1; w3 = side * (.03 + .02 * u2); w5 = -side * (.01 + .015 * u3); phase = -Math.PI / 2;
  } else {
   // Three lobes, the 5 wave breaking the flower, a little 2 wave.
   w3 = .11 + .04 * u1; w5 = .025 + .02 * u2; w2 = side * (.02 + .03 * u3);
  }
  const k = shapeGain(slider, GREEN_SHAPE) / shapeGain(G.wavesAt, GREEN_SHAPE);
  const sum = (Math.abs(w2) + Math.abs(w3) + Math.abs(w5)) * k;
  const use = sum > GREEN_SHAPE.cap ? k * GREEN_SHAPE.cap / sum : k;
  w2 *= use; w3 *= use; w5 *= use;
 }
 // A short approach's green may sit off the line, a long one's along it.
 const off = (uOff * 2 - 1) * G.offMax * clamp((G.offNone - approach) / (G.offNone - G.offFull), 0, 1);
 const front = approachTurn(par, length, center), turn = front + off;
 // The area the hole always had, by the shot in; the size that gives it.
 const target = greenArea(skeleton) * areaFactor;
 // The waves are eased by how sharply each bends the edge: a wave of n lobes
 // bends it about n*n times as hard, so at `lw` the 5 wave keeps lw^2, the 3
 // wave lw and the 2 wave lw^.5 -- the green keeps its character (which way it
 // is long, where its lobes are) and loses its wobble first.
 const make = (lw, la) => {
  const g = {greenAspect: Math.exp(Math.log(aspect) * la), greenWave2: w2 * Math.sqrt(lw), greenWave3: w3 * lw, greenWave5: w5 * lw * lw, phase};
  g.greenSize = Math.sqrt(target / greenArea({...g, greenSize: 1}));
  return g;
 };
 // No sharp edges: the waves eased first (above), then the length, until every
 // bend passes the floor (the area held throughout, so the floor is fixed).
 const floor = greenBendFloor(target, scale) * 1.002;
 const ok = g => greenBend(g).tightest >= floor;
 let g = make(1, 1);
 if (!ok(g)) {
  const fit = (f, test) => { let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (test(m)) lo = m; else hi = m; } return f(lo); };
  if (ok(make(0, 1))) g = fit(l => make(l, 1), l => ok(make(l, 1)));
  else g = fit(l => make(0, l), l => ok(make(0, l)));
 }
 // `greenFront` is not set at step 3a: the false front is laid in the green's own turned frame
 // (course-plan.js greenContour falls back to `greenTurn`). Laying it on the approach's own heading
 // (`front`, which a short approach's `off` does not turn) was built and taken out the same day,
 // 10 December 2026: the drop has no end down the approach, so turning it moved the ground 30 m
 // short of the green, and on Desert Mountain FAIRWAY hole 6 the rock's opening moved with it and
 // the lawn lost its rough beside the formation (tests/smooth-edges). It is step 3b's, with the
 // drop given an end; course-plan.js keeps the arithmetic for it.
 return {greenKind: kind, greenTurn: turn, greenFront: undefined, greenSize: g.greenSize, greenAspect: g.greenAspect,
  greenWave2: g.greenWave2, greenWave3: g.greenWave3, greenWave5: g.greenWave5, phase, approach};
}
