import {addLargeLakes} from './lakes.js';
import {generateHomes} from './homes.js';
import {generateStreams,shoreBands,WATER_FREEBOARD,WATER_LIP,cutFor} from './streams.js';
import {planCourse,holeLine,enabledTees,greenContour,greenPedestal,rng,shapeGain,spreadHarmonics,GREEN_SHAPE,BUNKER_SHAPE} from './course-plan.js';
import {makeGroundGrid,makeGroundGridSteps,makeGroundGridPooled,groundHeight} from './terrain-grid.js';
import {placeRange,placeHole} from './routing.js';
// LAND FIRST (piece 6, part 1). A MODULE CYCLE: hole-finder.js imports
// landing-view.js and markings.js, which import this file. So nothing at this
// file's top level may read an export of hole-finder.js, land-shape.js,
// land-read.js or landing-view.js (a test that imports the finder first
// evaluates this file inside the cycle, and such a read throws); inside a
// function it is safe. PROJECT_HANDOFF *Land first*.
import {layoutHoles} from './hole-finder.js';
import {moved} from './land-shape.js';
import {sampleGrid} from './land-read.js';
import {buildRange,rangeContour} from './range.js';
import {clamp} from './physics.js';
import {greenEdge,greenHasForm,greenFormDistance,greenOutlineDistance,greenOutlineOffset,greenOutlinePoint,greenReach,greenHalfAcross,outlineProfile,outlineMetric,outlineInside,outlinePoint,outlineReach,hazardSpan,hazardHasShape,pondForm,pondRound,pondShore,pondShorePoint} from './outline.js';
import {greenForm,greenAreaFactors} from './green-form.js';
import {bunkerForm,fitBunker} from './bunker-form.js';
import {DEFAULT_COURSE as SCHEMA_DEFAULTS} from './settings-schema.js';
import {applyDifficulty} from './difficulty.js';
import {CHALLENGE_SEED} from './challenges.js';
import {routePaths,pathIndex,linkBuilding,pathTouches,pathClearance,findBridges} from './paths.js';
import {placeMarkings,placeWear} from './markings.js';
import {placeWaterworks} from './waterworks.js';
import {placeStory,wallBoxes,segDist} from './story.js';
import {placeLife} from './life.js';
import {markOverflow,surfaceField,isFieldSand} from './surface-field.js';
import {siteClubhouse,inBuilding,inForecourt} from './clubhouse.js';
import {placeRoads,placeStreets,onRoad,streetFurniture,placeCartBarn} from './roads.js';
import {GROUND_PLANTS,TREE_SIZE,tallHeight,crownFraction,crownRadius,COVER_STEEPEST} from './species.js';
import {gapAt,coverRadius,FLOAT_TOLERANCE} from './seat-core.js';
import {teeOn} from './tees.js';
import {teeComplex,liftCap,leastLift} from './tee-complex.js';
import {shortTeePlace} from './short-tees.js';
// (A module cycle: landing-view.js imports course.js. Used only inside functions, generator 140's
// tee siting, so neither reads the other while it loads: ARCHITECTURE, the module-cycle trap.)
import {landingView} from './landing-view.js';
// The biome table lives in its own module now: it had grown into the answer to
// every "what does this biome do" question, and half those answers were
// conditionals in other files. Re-exported because everything imports it from
// here, and because range.js documents a cycle that this quietly removes.
export {BIOMES, biomeOf} from './biomes.js';
import {BIOMES, biomeOf} from './biomes.js';
import {blowoutField,isBlowout,BLOWOUT_WATER} from './blowouts.js';
import {landformOf,wildField,wildGround,wildGate,wildAt,fallenBake,fallenAt,underBake,WILD_WATER,fbm,saltOf,tideMarshOf,tideInlandOf} from './landforms.js';
import {groveMask} from './groves.js';
import {carryRule,holeCarry,carryOpen as carryShareAt,carryBonus,carryGates,carryOutline,outlineValue,openCarry,CARRY_FILL_ROOM,OUTLINE_RAMP,OPEN_GATE,HARD_GROUND,CARRY_NOSE_OPEN} from './carry-ground.js';
import {standsOf,standSites,choose,landStandField,standCut,settleStands,STAND_FIELD} from './stands.js';
import {coverField} from './surround.js';
import {allows,isNatural} from './grounds.js';
// FNV-1a-style string seed hash, then Mulberry32: Tommy Ettinger (CC0),
// JavaScript variant published by bryc (MIT fallback). See THIRD_PARTY_NOTICES.txt.
// Seeded generation lives in course-plan.js so the scorecard and the course
// cannot use different dice. Re-exported here because this is where callers
// have always found it.
export const random=rng;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
// Defaults, bounds and validation all live in the settings schema; re-exported
// here because course.js has long been the import site for them.
export {DEFAULT_COURSE} from './settings-schema.js';
// A green's and a hazard's outline are said once, in outline.js (with the
// ground shader's twin, OUTLINE_GLSL); the names below are thin calls into it.
export function greenRadius(hole,angle){return greenEdge(hole,angle);}
// Measured from the centre of the green, which since hole locations started
// moving is not the same point as the cup. Falling back to the pin keeps any
// caller that only has a cup working.
// A hole with a LIST of greens (the driving range, range.js) is as near a green
// as its nearest one: the lie, the painted ground and the map all ask this, so
// every green in the list plays as a green. A green hidden by the centre green
// standing over it is not there.
// A GREEN TURNED TO ITS APPROACH (Architect, phase 3: `greenTurn`, radians,
// architect.js `approachTurn`): the oval is laid in its own frame, turned by
// that much about its centre. Classic has none, and takes the same arithmetic
// it always did -- the turn is skipped, not multiplied by one -- so its lie and
// its paint (ground.js, the same branch) are bit for bit what they were.
// A BUILT hole (built-world.js) answers from its stored outline, exactly.
export function greenDistance(hole,x,z){if(hole.built)return hole.greenDist(x,z);if(hole.greens){let d=Infinity;for(const g of hole.greens)if(!g.hidden)d=Math.min(d,greenDistance(g,x,z));return d;}return greenOutlineDistance(hole,x,z);}
// The point at angle `a` round a green's own oval, `r` out in the oval's
// stretched frame (r = greenRadius(hole,a) is the edge), turned with the green.
// Everything that draws or places round a green asks this, so a turned green
// is one shape on the ground and the maps.
export function greenPoint(hole,a,r){return greenOutlinePoint(hole,a,r);}
// THE REFINED GROUND ROUND A GREEN (piece 6, part 4, step 3a; generator 144): the half-metre cells
// were a fixed 38 m disc round the green's centre, which a long green (a peanut, a green at a large
// Green size) reaches past. It is the outline's reach plus `margin`, never under the old disc.
// PLACED: margin 12 m (today's widest green, 15 m at 1.33 with every wave at its peak, reached
// about 27 m, 11 m inside the disc). The range and a built hole keep the disc.
export const GREEN_REFINE={disc:38,margin:12};
export function greenRefineReach(h){return h.greens||h.built?GREEN_REFINE.disc:Math.max(GREEN_REFINE.disc,greenReach(h)+GREEN_REFINE.margin);}
// The same, from the green's centre.
export function greenOffset(hole,a,r){return greenOutlineOffset(hole,a,r);}
// Where the cup is cut, and why it moves.
//
// A tournament moves the hole around the green through the week, and the two
// things that decide how hard a location is are how much slope is under the ball
// and how little green there is between the cup and an edge. Both are in the
// USGA's own guidance for hole locations: the cup wants a reasonably level piece
// of ground so a ball can come to rest beside it, and several paces of green
// around it -- four or five for championship play, less as the setup gets harder.
// Fast greens tighten the slope figure rather than the distance one, which is why
// the caps below sit where they do: at Stimp 10 and above a ball will not sit
// still much past three per cent.
//
// Thursday takes the flattest ground with the most room. Sunday takes the
// steepest and the tightest that still holds a ball. Nothing here is allowed to
// be unplayable: every day has a hard cap on the slope it will accept, and the
// search relaxes distance from the edge before it ever relaxes that.
// `edge` is the LEAST green a day will leave between the cup and an edge, not a
// distance every cup is put at. Scoring it as a target -- penalising a location
// for having too MUCH room as well as too little -- pulled every pin on the
// course to within a few inches of the same number, which is not how a setup
// sheet reads: the minimum is a rule, and the rest of the green is still in play.
const PIN_DAYS = {
 Thursday: {slope: 1.0, cap: 2.0, edge: 5.0},
 Friday:   {slope: 1.8, cap: 2.8, edge: 4.3},
 Saturday: {slope: 2.5, cap: 3.5, edge: 3.6},
 Sunday:   {slope: 3.2, cap: 4.2, edge: 3.0},
};
export const PIN_DAY_KEYS = Object.keys(PIN_DAYS);
export const pinDayOf = settings => PIN_DAYS[settings?.pinDay] ? settings.pinDay : 'Thursday';
// Front, middle and back rotate hole by hole, starting at the front, so a round
// works its way around the greens instead of playing the same spot every time.
export const PIN_BANDS = ['front', 'middle', 'back'];
export const pinBandFor = index => PIN_BANDS[((index % 3) + 3) % 3];
// THE FLAG SAYS WHERE THE CUP IS (architect-courses, phase 2; a free extra both
// designers get, since it moves nothing generated): red at the front, white in
// the middle, blue at the back -- the commonest scheme at real clubs (RESEARCH
// *Architect courses: people*). White cloth takes dark numbers so they read.
export const PIN_FLAGS = {
 front: {cloth: '#d4443a', ink: '#fffaf0', name: 'red'},
 middle: {cloth: '#f2eee1', ink: '#23342a', name: 'white'},
 back: {cloth: '#2c5cb6', ink: '#fffaf0', name: 'blue'},
};
// The band a hole's cup was actually cut in, by the same rule `choosePin` uses.
export const pinBandOf = h => h?.settings?.pinBand === 'centre' ? 'middle'
 : BAND_WINDOW[h?.settings?.pinBand] ? h.settings.pinBand : pinBandFor(h?.hole ?? 0);
// The lab sets pinBand to 'centre' so its cup sits in the middle of a
// flat green with the same reach in every direction. It is a bench, not a round:
// a front hole location would leave a preset with no green to roll out on.
const BAND_WINDOW = {front: [-.70, -.26], middle: [-.20, .20], back: [.26, .70]};
// No cup goes nearer than this to the edge of the green whatever the day asks
// for. Three metres is about four paces, the tightest a championship setup cuts.
const ROOM_FLOOR = 3.0;

// Slope at a point on the green, in per cent. Read off the green's own contour
// rather than the finished terrain, because the terrain does not exist yet when
// the cup is cut -- and inside the green the two are the same surface anyway.
function greenSlopeAt(h, x, z) {
 const e = .4;
 // A BUILT hole's green is stored ground, which exists when its cup is cut
 // (per round, built-world.js), so the slope is read off that ground.
 if (h.built) return Math.hypot((h.height(x + e, z) - h.height(x - e, z)) / (2 * e), (h.height(x, z + e) - h.height(x, z - e)) / (2 * e)) * 100;
 const gx = (greenContour(h, x + e, z) - greenContour(h, x - e, z)) / (2 * e);
 const gz = (greenContour(h, x, z + e) - greenContour(h, x, z - e)) / (2 * e);
 return Math.hypot(gx, gz) * 100;
}

export function choosePin(h, index = 0, rng = () => .5) {
 const day = PIN_DAYS[pinDayOf(h.settings)];
 // The bench case: dead centre, both ways. A band only says how far up the green
 // the cup is, so asking for 'centre' through one would still let it slide
 // fifteen metres sideways -- which it did.
 if (h.settings?.pinBand === 'centre') return {...h.green};
 const band = BAND_WINDOW[h.settings?.pinBand] ? h.settings.pinBand : pinBandFor(index);
 const [lo, hi] = BAND_WINDOW[band];
 const centre = h.green, reach = h.greenSize ?? 17;
 // "Plus or minus a bit": the band is where the cup belongs, not a line it sits
 // on, so each hole slides its own window a little.
 const drift = (rng() - .5) * .10;
 const zLo = centre.z + (lo + drift) * reach, zHi = centre.z + (hi + drift) * reach;
 const candidates = [];
 for (let dx = -reach * 1.3; dx <= reach * 1.3; dx += .9) {
  for (let z = zLo; z <= zHi; z += .9) {
   const x = centre.x + dx;
   const room = -greenDistance(h, x, z);
   if (room < 2.0) continue;
   const slope = greenSlopeAt(h, x, z);
   // A cup on the shoulder of a ridge is not a hole location however flat the
   // exact point is, so the ground a putt's length around it has to agree.
   let worst = slope;
   for (const [ox, oz] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]])
    worst = Math.max(worst, greenSlopeAt(h, x + ox, z + oz));
   candidates.push({x, z, room, slope, worst});
  }
 }
 if (!candidates.length) return {...centre};
 // Scored in one pass rather than filtered in stages. A ladder of relaxations
 // reads as tidier but it falls off a cliff: on a severe green no location
 // satisfies a Thursday setup, every stage rejects everything, and the cup lands
 // wherever the last-resort sort happened to leave it -- which measured as three
 // and a half per cent of slope on a day that asked for under two.
 //
 // The weights say what matters in what order: never put the cup somewhere a
 // ball cannot rest, then hit the day's slope, then the day's room. Exceeding
 // the cap costs six times what missing the target slope by the same amount
 // does, so a legal location always beats a closer one that is not.
 const room = ROOM_FLOOR;
 const usable = candidates.filter(c => c.room >= room);
 const pool = usable.length ? usable : candidates;
 const score = c =>
  6 * Math.max(0, c.worst - day.cap) +
  Math.abs(c.slope - day.slope) +
  // One-sided. Short of the day's minimum is a fault; beyond it is just green.
  .8 * Math.max(0, day.edge - c.room);
 pool.sort((a, b) => score(a) - score(b));
 // A little choice among the near-equals, so two courses on the same green shape
 // do not cut the cup in identical places.
 const spread = pool.filter(c => score(c) <= score(pool[0]) + .25);
 const pick = spread[Math.floor(rng() * spread.length)] ?? pool[0];
 return {x: pick.x, z: pick.z};
}

export function fairwayWidth(h,z,margin=0,side=0,uncut=false){
 // A land-first par 3 with no fairway (`par3Mow` 'none', generator 110): no fairway and no
 // semi-rough corridor anywhere; the green keeps its own collar (`localSurface`'s ring).
 if(h.par3Mow==='none')return 0;
 const start=(h.mowStart??h.fairwayStart??22)-margin,end=h.length+margin;if(z<start||z>end)return 0;
 const cap=12+margin,capFactor=Math.sqrt(Math.max(0,1-(1-clamp(Math.min(z-start,end-z)/cap,0,1))**2));
 // The green's half-width across the line (outline.js greenHalfAcross: `greenSize*greenAspect`
 // unturned; a turned green's own frame across the hole since generator 144).
 const green=greenHalfAcross(h);
 // A par three's apron reads as an apron the green wears, so it never runs wider
 // than the green itself. A land-first par three mown as a fairway (`par3Mow`
 // 'half' or 'full', generator 110) is a fairway and is not held to it; any
 // other hole object with par 3 (no `par3Mow`: the old path, stubs, the finder's
 // pseudo-holes) keeps the cap.
 const p3Fairway=h.par3Mow==='half'||h.par3Mow==='full';
 const full=side<0?h.leftWidth(z):side>0?h.rightWidth(z):h.width(z),width=h.par===3&&!p3Fairway?Math.min(full,green*.95):full;
 // A hole necks down into an approach at the green, because an approach is a
 // different shot played to a different target. A driving range does not: its
 // whole value is that the turf is the same everywhere, and necking the back of
 // the field to green width would pinch the one part long clubs land on. The
 // flag lives here rather than in the range builder because BOTH the ground
 // shader's width texture and localSurface call this function -- putting it
 // anywhere else would let the painted corridor and the classified lie drift.
 const blend=h.noNeck?0:smooth((z-(h.length-28))/28),neck=Math.min(width,green*.65);
 // A GAP (an Architect barranca, phase 6): no fairway across the ravine, its
 // lips rounded over 6 m; the semi-rough's margin stays, so the shader's
 // curves and this agree. A Classic hole has none.
 let g=1;if(h.gaps)for(const [g0,g1] of h.gaps)g=Math.min(g,z<g0?smooth((g0-z)/6):z>g1?smooth((z-g1)/6):0);
 // The semi-rough is one even width, `margin`, the whole length of a hole (generator 135: the
 // uneven width of 132, `semiCutOf`, was taken out at the owner's word; RESEARCH, *The semi-rough
 // goes back to one even width*).
 const bare=(width*(1-blend)+neck*blend)*g;
 let W=bare+margin;
 // THE FORMATION WINS (generator 133, the fairway too since 135; `formationCut`, below): on a
 // landscape whose rock is formations standing beside the holes (biomes.js CARRY `standing`: the
 // Badlands, Mountain) the semi-rough and the fairway stop at the rock's foot, on each side. The
 // semi-rough is never narrower than the fairway's own width here; the fairway is never narrower
 // than FORMATION_FLOOR of its width at that point. `uncut` (the turf mask) reads the widths the
 // land was shaped on.
 // SINCE GENERATOR 137 (the owner, the work page, 9 December 2026: "B: Always keep a thin band of
 // semi-rough round the fairway; the fairway narrows more", and "the edges of rough and semi rough can
 // be "squiggly" but they should always be smooth, no sharp edges"): the fairway stops FORMATION_BAND
 // short of the limit, so a band of semi-rough always wraps it; where the floor holds the fairway
 // wider, the band is still mown, over the rock's foot (the wild ground is rough-only, so the rock
 // yields under it). Every join (the limit meeting the even width, the floor, the band) is a smooth
 // min or max over FORMATION_EASE metres, so the edges turn there as curves, not corners.
 // SINCE GENERATOR 139 THE CUT COMES BEFORE THE ROUNDED ENDS (`formationWidth`, below): the width is
 // cut while it is still the even width, then multiplied by the end's `capFactor`. Cut after the cap
 // (136 to 138), the smooth joins, eased over FORMATION_EASE metres of WIDTH, covered a metre or two
 // ALONG the hole where the cap's width climbs several metres a metre, so the fairway's rounded start
 // turned at a corner where the line met it (the Badlands at 137: 51 degrees in a metre on the
 // semi-rough's edge). The cut width is smooth along the hole and the cap is a smooth factor, so their
 // product has no corner. Widths are as before wherever the line is more than FORMATION_EASE past the
 // even width; with a line near, the rounded ends are a little narrower than before, never wider.
 // ON THE DESERTS SINCE GENERATOR 141 (`desertCutOf`, `desertWidth`): the even width, exactly, but
 // where shown rock stands inside the semi-rough's even edge; a desert hole is never cut by the line.
 if(h.rockDesert){
  if(uncut||!h.rockCut||!(W>0&&capFactor>0))return W*capFactor;
  const D=side?h.rockCut(side<0?-1:1,z):Math.max(h.rockCut(-1,z),h.rockCut(1,z));
  return D>0?desertWidth(bare,margin,h.rockSemi,capFactor,D):W*capFactor;
 }
 if(h.rockLimit&&!uncut&&W>0&&capFactor>0){
  const lim=side?h.rockLimit(side<0?-1:1,z):Math.min(h.rockLimit(-1,z),h.rockLimit(1,z));
  if(Number.isFinite(lim))W=formationWidth(bare,margin,lim);
 }
 let w=W*capFactor;
 // THE MARSH WINS (generator 117; `marshCut`, below): on Lowcountry and Gulf the fairway and its
 // semi-rough stop where the marsh begins, on each side. Only a hole that met the marsh has
 // `marshLimit`; every other hole returns `w` as before. `uncut` (the turf mask only, built
 // before the cut) reads the widths the land was shaped on, so `land` does not move.
 if(!h.marshLimit||uncut)return w;
 return Math.min(w,side?h.marshLimit(side<0?-1:1,z):Math.min(h.marshLimit(-1,z),h.marshLimit(1,z)));
}
// A row's width cut at a formation's line `lim`, before the rounded ends (generator 139; `fairwayWidth`):
// `bare` the fairway's even width there, `margin` the semi-rough's (0: the fairway itself). The fairway
// stops FORMATION_BAND short of the line, never under FORMATION_FLOOR of its width; the semi-rough stops
// at the line, never nearer the fairway's own cut width than the band (the fairway's width here is its
// width before ITS cap, so the bound exists on every row of the semi-rough, the rows before the
// fairway's mown start too: no step from 0 to the band there). The two lower bounds ease over no more
// than their own gap from the even width, so where no formation is near the width is exactly the even
// width.
function formationWidth(bare,margin,lim){
 const K=FORMATION_EASE,F=FORMATION_FLOOR;
 const fair=W=>Math.max(0,smoothMax(W*F,-smoothMax(-W,-(lim-FORMATION_BAND),K),Math.min(K,W*(1-F))));
 if(!(margin>0))return fair(bare);
 const W=bare+margin,b=Math.min(margin,FORMATION_BAND);
 return smoothMax(-smoothMax(-W,-lim,K),bare>0?fair(bare)+b:0,Math.min(K,Math.max(0,margin-b)));
}
// THE MARSH WINS OVER THE MOWN GROUND (generator 117; the session's decision, 7 December 2026, of
// the owner's answer on the work page: "A: Holes stay out of the marsh, and many run along its
// edge"). The hole finder keeps a hole's disc CENTRES off the Lowcountry's marsh, but a disc's edge
// may reach over the marsh's steep rim: on 40 fresh seeds the fairway and semi-rough stood on the
// marsh platform in places, and on about one course in seven reached a creek's bank under 0.3 m.
// So where the marsh's share (`share`, landforms.js `tideMarshOf`, in the world's frame) is
// MARSH_CUT or more, no fairway or semi-rough is mown: on each side of each hole, every metre
// along it, the distance out from the centre line to the first point at that share caps the
// fairway's and the semi-rough's width there (`h.marshLimit`, read by `fairwayWidth`, which the
// lie, the ground shader's width table, the map and the carpet all read, so they cut alike).
// What is cut becomes rough, as unplayed ground beside play is (the native paint's gate, 12 m
// from the corridor, is unchanged). Made after the tees are sited and the ground is shaped, so the
// layout and the heights do not move; the turf mask keeps the widths it was built on, where the
// marsh has already flattened the rumple. Tees, greens, fringes and the green's own semi collar
// are not cut: no tee pad was found on the marsh, but on 16 holes of 94 courses a green's or a
// fringe's edge stands on the marsh flat (1 to 7 cells of 5 m, none under 0.9 m), and the green's
// semi collar does on about half the courses (RESEARCH, generator 117). PLACED: MARSH_CUT .5; the
// 1 m step along the hole, the 2 m search refined to 0.5 m across it.
export const MARSH_CUT=.5;
// THE SEMI-ROUGH IS ONE EVEN WIDTH AGAIN (generator 135; the owner, the work page, 9 December 2026:
// "C: Put it back to one even width", with the note "Natural ground should not cut into the semi
// rough. It should always stay out."). Generator 132 scaled the semi-rough along each side of a
// land-first hole by 0.4 to 1.0 of the setting (`SEMI_CUT`, `semiCutOf`, `h.semiCut`); that is
// taken out, and the semi-rough is `semiRough` wide the whole length of every hole, as until 131.
// The landscape's own ground grows on rough only (`surface`, below), so it never stands inside
// the band; the marsh (`marshCut`) and a standing formation's rock (`formationCut`) are the two
// places the band is cut on purpose (RESEARCH, *The semi-rough goes back to one even width*).
// THE FORMATION WINS OVER THE FIRST CUT (generator 133; piece 6, part 2, step 4: the owner, the work
// page, 9 December 2026: "A: Yes: the first cut gives way to the formation, so the rock comes down
// to its base and the edge follows the rock (a ball there lies on clay)"). On a `standing` record
// (the Badlands' formations, Mountain's crag walls: their rock's gate is open, carry-ground.js
// carryRule) the semi-rough beside a fairway was mown wherever its margin reached, up the face of a
// formation standing at the fairway's side. Here, as `marshCut` does for the marsh, each side of
// each hole, every metre along it, the distance out from the centre line to the first point where
// the rock's own field reads FORMATION_CUT (the 0.5 the lie and the paint switch at) caps the
// semi-rough there (`h.rockLimit`, read by `fairwayWidth`, so the lie, the ground shader's width
// table, the map and the carpet cut alike). SINCE GENERATOR 135 THE FAIRWAY TOO (the owner, the
// work page, 9 December 2026: "on places where the semi rough may be going up a rock face like a
// mountain on badlands or desert the semi rough and fairway should conform to the foot of that rock
// face"): the same limit caps the fairway's own width, never under FORMATION_FLOOR of it at that
// point, so a fairway is never pinched shut (where the floor holds, the fairway stays on the rock's
// edge and the semi-rough there is gone). Measured over 3 seeds at 9 and 18 holes: only the
// Badlands has fairway on a formation (4 holes of 27, 4 of 54; up to 16 m of overlap), and the
// floor holds on 42 of 186 rows narrowed at 9 holes, 51 of 123 at 18; Mountain's crags never reach a fairway. The
// green's own semi collar is not cut. The freed ground is rough, so the rock's own field paints and
// plays it as rock (or its hardpan) from the formation's foot up (on a standing record; on a gated
// one, the landscape's ground short of the gated rock). Until 136 the limit was the least within
// 2 m along the hole; since 136 it is the smooth line below. PLACED: FORMATION_CUT .5, FORMATION_FLOOR .6, the 1 m step along the hole, the 2 m
// search refined to 0.5 m across it (marshCut's).
// SMOOTHLY, TO THE FOOT, ON ANY LANDSCAPE (generator 136; the owner, the work page, 9 December 2026:
// "when a rock formation (on any biome) meets semi rough, smoothly contour the semi rough for the
// hole to the foot of the rock formation."). Until 136 the limit was the least of the rock's
// distance within 2 m along the hole, which followed every texel of the rock's edge in steps and
// notches; and it was found on the two standing records only. Now, on every land-first landscape
// with a hard kind (rock, coral rock: carry-ground.js HARD_GROUND) but those whose hard ground is
// flat patches and not formations (`FORMATION_FLAT`), each side's row distances `a` (Infinity where
// no rock is in reach) become a smooth line that never lies on the rock: (1) a cone, the least of
// `a[j] + FORMATION_SLOPE * |k - j|`, so the line turns in toward the rock no faster than
// FORMATION_SLOPE metres a metre along the hole; (2) the least within FORMATION_SPAN / 2 + 1 rows;
// (3) the mean within FORMATION_SPAN / 2 rows. Each step keeps the slope bound and every value at
// or under `a` at its own row and the rows either side (the least in (2) reaches one row past the
// mean in (3)), so `h.rockLimit`, read between rows by linear interpolation, is never past the rock
// at the rows it was measured on. On a gated record (rock held back from the holes by its gate,
// as the owner asked on 8 December 2026) the rock is read from its own field before the gate's rag
// is baked into its byte (`rockRaw` where formationCut is called); the rock's bytes and gates do
// not move, only the mown edge, so between the contoured semi-rough and the gated rock lies the
// landscape's own ground. PLACED: FORMATION_SPAN 12 m (the smoothing window), FORMATION_SLOPE 1 (a
// metre in for a metre along at most; 0.5 was tried and stood the line off the Badlands' rock by
// 25 m at the 90th percentile of cut rows, against 11 m at 1).
export const FORMATION_CUT=.5,FORMATION_SPAN=12,FORMATION_SLOPE=1,FORMATION_FLOOR=.6;
// SINCE GENERATOR 137 (the owner, the work page, 9 December 2026, of the deserts: "B: On the deserts
// too, let a formation's rock come down to the semi-rough's curved edge", with the note "but also
// rough needs to countour the rock the same way semi rough does"; and "B: Always keep a thin band of
// semi-rough round the fairway; the fairway narrows more", with the note "the edges of rough and semi
// rough can be "squiggly" but they should always be smooth, no sharp edges"):
// - FORMATION_BAND: the fairway stops this many metres short of the line, so a band of semi-rough
//   always wraps it (`fairwayWidth`). PLACED 2 m.
// - FORMATION_EASE: every join of the line with the even width, the floor and the band is a smooth
//   min or max over this many metres (course.js `smoothMax`), so the mown edges turn there as curves.
//   PLACED 6 m (half the smoothing window).
// - FORMATION_REACH: the line is found this far past the semi-rough's edge (it was 1 m), so it also
//   runs along a formation standing out in the rough: that is the rough's own edge at the formation
//   (`formationFoot`, below). PLACED 30 m (the deserts' widest lawn: Desert Resort's floor gate 14 + 3
//   m and the rag's 14 m).
// - FORMATION_FOOT: the landscape's own soft ground laid between the line and the rock's jagged edge
//   (`formationFoot`), so the edges read semi-rough, smooth line, natural ground, rock. FOOT.depth the
//   most metres past the line it is laid (fading over FOOT.fade), FOOT.near how near the rock (the
//   rock's field grown by FOOT.near texels and blurred), FOOT.ramp the metres its share rises over
//   across the line (two texels or more, so the field's 0.5 is a smooth line, not texel steps),
//   FOOT.along the metres it fades in from the fairway's mown start and out before the green. PLACED.
// - FOOT.union: the soft max (`smoothMax`, on 0-1 shares) that joins the deserts' floor to the rock,
//   the waste and the strip, so the lawn's edge is one smooth line where any of them meets it. PLACED.
export const FORMATION_BAND=2,FORMATION_EASE=6,FORMATION_REACH=30;
export const FORMATION_FOOT={badlands:'hardpan',mountains:'scree',dmountain:'hardpan',dresort:'hardpan'};
export const FOOT={depth:24,fade:8,near:6,ramp:4,along:10,union:.3,fillet:1};
// Landscapes whose hard ground is flat patches, not formations standing up from the ground round
// them (measured at generator 136 over 3 seeds at 9 holes, the rock's own field before its gate;
// RESEARCH, *The semi-rough contoured to a formation's foot*): where a hole meets their rock the
// ground does not rise past its edge (median rise over 11 m across it -1.8 to -0.2 m) and it lies
// under the fairway and across the centre line (the Redwood Coast's outcrops on 308 rows), so it
// is outcrop and cliff top, not a formation. Their rock stays held back by its gate as at 135, and
// their semi-rough is not cut. PLACED (the session's reading of the measurement).
export const FORMATION_FLAT=new Set(['redwood','parkland','pacnw','calcoast','northwoods']);
// THE DESERTS' LINE ONLY WHERE ROCK IS SHOWN, THE MOWN EDGES CUT ONLY BY ROCK INSIDE THEM, THE LAWN
// CAPPED BY THE ROCK YOU SEE (generator 141; the owner, 10 December 2026, in chat, circling Desert
// Mountain's hole 6: "the rough should surround the hole properly where it can ... the rough shouldnt
// go over the foot of the rock, but it certainly should not be left out entirely on the right side
// of the fairway. Make the fix so that there is still a smooth line once the rough is placed, and as
// discussed before, keep the semi rough an equal width around the entire hole."). Measured at 139
// (FAIRWAY, 9 holes, hole index 5, a par 3): the line was read from the rock's field before its gate
// (`rockRaw`) on every row, also where that rock is never shown (the formation's rock is opened only
// where `footAlongOf * footAwayOf` is up, so near a par three's green it stays gated 29 to 41 m out),
// and a hidden bulge 14.8 m out pinned the line inside the semi-rough's even edge for 20 m; the strip
// (`fill`, with no `away`) then laid desert from that line, so the lawn was gone for 20.5 m where the
// twin without the rag (`ragOff`) has 9 to 11 m, and its share edge across the hole (`along` at 0.5)
// made the hook. On the deserts (`desert`, the 'gates' records) since 141:
// - the line (`h.rockLimit`, read by `footAt`'s opening, which still fades by `along` and `away` as
//   at 137) is read only on rows where the rock is shown (`shown(h, z)` DESERT_FOOT.shown or more), so
//   rock that is never shown no longer pins it; the cone carries it out of the shown span at
//   FORMATION_SLOPE;
// - the semi-rough and the fairway are cut only by how far the shown rock stands INSIDE the semi-rough's
//   even edge (`h.rockCut`, the depth `need` grown by FORMATION_SPAN / 2 rows and blurred twice, so it
//   is never under `need` on a row that has one and rises from 0 as a smooth curve); nowhere else is
//   either narrowed (no ease beside rock that is merely near), and where it is cut the fairway keeps
//   FORMATION_BAND of semi-rough round it, never under FORMATION_FLOOR of its width (`desertWidth`);
// - the lawn is capped by the rock you see (`h.lawnLimit`, the same smooth line read from the rock's
//   bytes after they are baked, gated and opened alike), its edge DESERT_FOOT.gap short of it, and
//   kept at least DESERT_FOOT.lawn wide from the semi-rough's cut edge where the room allows
//   (`raggedGates`' floor, below). The strip at the foot (`fill`) is not laid on the deserts.
// The lawn's line is smoothed over DESERT_FOOT.span rows, not FORMATION_SPAN: the shown rock's own
// edge steps across the hole where the opening fades (`along`, `away` at 0.5), and the longer window
// held the lawn's edge in for about 13 m either side of the step (measured at 141 on hole index 5:
// up to 2.8 m less lawn, at z 122 to 128, at 12 m than at 6 m); the cone still bounds its turn in to a metre a metre.
// The lawn's minimum and cap join the floor by a soft min and max whose ease is DESERT_FOOT.union
// where their share is a half and 0 where it is whole (at .3 the edge turned 38 degrees a metre where
// the cap met the nose's lawn on hole index 5; at .5, 32 on Desert Mountain seed 2).
// PLACED: DESERT_FOOT.shown .5 (a row half faded in counts as shown), .gap 1 m, .lawn 3 m, .span 6 m,
// .union .8.
export const DESERT_FOOT={shown:.5,gap:1,lawn:3,span:6,union:.8};
// THE LAWN'S OWN EDGE MEETS THE CAP IN A CURVE (generator 144, piece 6 part 4 step 3a's fix;
// `lawnMeet`, below). The soft max above rounds the meeting of the lawn's own edge (the floor's rag,
// or a par three's nose widening into its apron) with the cap only inside the cap's 4 m ramp, in
// shares, not metres: where the lawn's edge climbs into the cap at 45 to 60 degrees the bytes, 1.75
// m apart, turned it as a corner (Desert Mountain, FAIRWAY, hole index 5, side -1: 37 degrees in a
// metre at z 94 once step 3a's green moved the apron; 22 to 27 there at 143; Desert Resort S2, hole
// index 3, side 1, z 114, 39 degrees at 143 and since). DESERT_FOOT.union at .8, 1.2, 1.6 and 2.4
// left the first at 37, 36, 42 and 37 degrees: no ease in shares rounds past the ramp. So the meeting is rounded in metres, on lines
// along the hole, as `formationLine` rounds the rock's: after the bake, each row's lawn edge is read
// from the bytes (`E`, the first floor share of .5 out from the semi-rough), the lawn opened by a
// disc of `radius` m (a corner its edge turns outward becomes an arc of that radius; a straight or
// inward-turning edge does not move; so the line is never outside `E`), and the floor raised to
// that line by a plain max where the cap shapes the row: `E` within `near` m of the cap, spread
// `reach` rows along the hole and eased over `span`/2 rows each way (`w`), so the rounding is whole
// across the corner and nothing moves away from the cap. (A least-then-mean window, as
// `formationLine` rounds the rock, was tried first: it pulled every steep stretch in by its slope
// times the window, 4 m and more along a par three's nose.) PLACED: radius 10 m (a turn of 30
// degrees in a metre is a radius of about 1.9 m, but the bytes are 1.75 m apart and the line is
// laid on 1 m rows: read at five offsets of the test's rows, hole index 5's side -1 turned at most
// 29 degrees at 5 m, 30 at 8, 24 at 10 and 25 at 12 (27 at 143); a 55 degree meeting is pulled in
// about 1.3 m at 10), near 1 m, reach 8 rows, span 6 rows, hold 2 m (a row with less lawn holds
// no disc in: without it the disc cut 8.6 m off a nose's tip, Desert Resort S2 hole index 3).
// NEAR 2 M SINCE GENERATOR 150 (piece 6 part 4 step 9): at near 1 the cap's soft max flattened a
// rag's steep rise at 1.3 to 1.5 m short of the cap, outside the disc's reach, and that row turned
// as a corner (Desert Mountain seed 2, 9 holes, hole index 2, side 1: the edge rose 34.2 to 36.9 m out
// over 3 m and turned 33.2 degrees in a metre at 432.5 m, the cap at 38.5 m and the green 33 m on).
// At 2 m the disc rounds every row whose edge lies within the same 2 m the smooth-edges test holds
// as shaped. Chosen over the brief's fade of the rag before the green: this row lies far short of
// the green, and the rag's own waves elsewhere are left as they are. PLACED.
DESERT_FOOT.meet={radius:10,near:2,reach:8,span:6,hold:2};
// The rows' lines (`lines`: {h, line} with line from `formationLine`), then the bytes raised to them.
function lawnMeet(lines,wild,{N,seen,nH,nOff,nZ,holes,rampF,semi}){
 const M=DESERT_FOOT.meet,{ex,ez}=wild,V=Math.round(M.span/2),meet=new Map();
 if(!(M.radius>0))return;
 const f=(x,z)=>Math.abs(x)>=ex||Math.abs(z)>=ez?1:wildAt(wild,'f',x,z);
 for(const {h,line} of lines){
  const {z0,n}=line,rows={};let any=false;
  for(const side of [-1,1]){
   const E=new Float64Array(n+1).fill(NaN),cap=new Float64Array(n+1).fill(NaN);
   for(let k=0;k<=n;k++){
    const z=z0+k,ll=line.fn(side,z);
    if(!Number.isFinite(ll))continue;
    cap[k]=ll-DESERT_FOOT.gap;
    const c=h.center(z),at=x=>{const p=h.toWorld({x:c+side*x,z});return f(p.x,p.z);};
    const x0=Math.max(0,fairwayWidth(h,clamp(z,0,h.length),semi,side)),x1=cap[k]+M.near+4;
    for(let x=x0;x<=x1;x+=.25){
     if(at(x)<.5)continue;
     let a=Math.max(x0,x-.25),b=x;
     if(at(a)>=.5){E[k]=a;break;}
     for(let i=0;i<6;i++){const m=(a+b)/2;if(at(m)>=.5)b=m;else a=m;}
     E[k]=b;break;
    }
    // A row with under `hold` m of lawn (a nose's first rows, where the desert reaches the mown
    // ground) holds no disc in, so the tip of a nose is not cut back.
    if(E[k]-x0<M.hold)E[k]=NaN;
   }
   // The cap shapes a row (`E` within `near` of it), spread `reach` rows each way, then eased.
   const w0=new Float64Array(n+1),w1=new Float64Array(n+1),w=new Float64Array(n+1);
   for(let k=0;k<=n;k++)if(E[k]>=cap[k]-M.near)w0[k]=1;
   for(let k=0;k<=n;k++){let m=0;for(let q=Math.max(0,k-M.reach);q<=Math.min(n,k+M.reach);q++)m=Math.max(m,w0[q]);w1[k]=m;}
   for(let k=0;k<=n;k++){let t=0,c=0;for(let q=Math.max(0,k-V);q<=Math.min(n,k+V);q++){t+=w1[q];c++;}w[k]=t/c;}
   if(!w.some(v=>v>0))continue;
   // The rounded line: the lawn opened by a disc of `radius` m (the union of every disc that fits
   // inside it), so a corner the lawn's edge turns outward becomes an arc of that radius and a
   // straight or inward-turning edge does not move. `C[q]`: how far out a disc centred on row q
   // may stand; the line, the farthest any such disc reaches on the row. Rows with no edge do not
   // hold a disc in.
   const R=M.radius,Ri=Math.ceil(R),C=new Float64Array(n+1).fill(-Infinity),L=new Float64Array(n+1).fill(Infinity);
   const arc=d=>Math.sqrt(Math.max(0,R*R-d*d));
   for(let q=0;q<=n;q++){let m=Infinity;for(let r=Math.max(0,q-Ri);r<=Math.min(n,q+Ri);r++)if(Number.isFinite(E[r]))m=Math.min(m,E[r]-arc(r-q));C[q]=m;}
   for(let k=0;k<=n;k++){
    if(!(w[k]>0)||!Number.isFinite(E[k]))continue;
    let o=-Infinity;for(let q=Math.max(0,k-Ri);q<=Math.min(n,k+Ri);q++)if(Number.isFinite(C[q]))o=Math.max(o,C[q]+arc(k-q));
    // Every row the cap shapes holds a line, the edge itself where nothing is cut, so a row cut
    // beside one that is not is joined by its chord, never by a step.
    const inset=w[k]*(E[k]-Math.min(E[k],o));
    L[k]=E[k]-inset;if(inset>.01)any=true;
   }
   rows[side]=L;
  }
  if(!any)continue;
  meet.set(h,(side,z)=>{const L=rows[side];if(!L)return Infinity;const t=z-z0;if(!(t>=0&&t<=n))return Infinity;const k=Math.floor(t),k1=Math.min(n,k+1);if(!Number.isFinite(L[k])||!Number.isFinite(L[k1]))return Infinity;return L[k]+(L[k1]-L[k])*(t-k);});
 }
 if(!meet.size)return;
 for(let k=0;k<N;k++){
  if(!seen[k]||!nH[k])continue;
  const fn=meet.get(holes[nH[k]-1]);if(!fn)continue;
  const L=fn(nOff[k]<0?-1:1,nZ[k]);if(!Number.isFinite(L))continue;
  const c=smooth((Math.abs(nOff[k])-L)/rampF+.5),b=Math.round(255*c);
  if(b>wild.f[k])wild.f[k]=b;
 }
}
// How far along a hole's mown length the strip at the line is laid, and the opening's fade before the
// green (generator 137 inside `generateWorldSteps`; hoisted at 141 for the deserts' `shown`).
export const footAlongOf=(h,zz)=>smooth((zz-(h.mowStart??h.fairwayStart??22))/FOOT.along)*(1-smooth((zz-(h.length-FOOT.along))/FOOT.along));
export const footAwayOf=(h,zz)=>{const green=(h.greenSize??17)*Math.max(1,h.greenAspect??1.17);return 1-smooth((zz-(h.length-green-2*FOOT.along))/FOOT.along);};
// One side's smooth line and its raw rows (`formationCut`'s steps (1) to (3)), as a function of z.
function formationLine(h,rockAt,semi,shown,span=FORMATION_SPAN){
 const V=Math.round(span/2),S=FORMATION_SLOPE;
 const z0=Math.floor((h.mowStart??h.fairwayStart??22)-semi-2),z1=Math.ceil(h.length+semi+2),n=z1-z0,lim={},raw={};
 let any=false;
 for(const side of [-1,1]){
  const a=new Float32Array(n+1).fill(Infinity);
  for(let k=0;k<=n;k++){
   const z=z0+k,edge=fairwayWidth(h,z,semi,side);
   if(!(edge>0))continue;
   if(shown&&!(shown(h,z)>=DESERT_FOOT.shown))continue;
   const reach=edge+FORMATION_REACH;
   const c=h.center(z),hit=x=>{const p=h.toWorld({x:c+side*x,z});return rockAt(p.x,p.z)>=FORMATION_CUT;};
   for(let x=0;x<=reach+2;x+=2){
    if(!hit(x))continue;
    let y=Math.max(0,x-2);while(y<x&&!hit(y+.5))y+=.5;
    a[k]=y;any=true;break;
   }
  }
  lim[side]=a;raw[side]=a;
 }
 if(!any)return null;
 for(const side of [-1,1]){
  const a=lim[side];
  if(!a.some(Number.isFinite)){lim[side]=null;continue;}
  // (1) The cone: two passes.
  const c=Float64Array.from(a);
  for(let k=1;k<=n;k++)c[k]=Math.min(c[k],c[k-1]+S);
  for(let k=n-1;k>=0;k--)c[k]=Math.min(c[k],c[k+1]+S);
  // (2) The least within V+1 rows, (3) the mean within V rows (the window shortened at the ends).
  const e=new Float64Array(n+1),b=new Float64Array(n+1);
  for(let k=0;k<=n;k++){let m=Infinity;for(let q=Math.max(0,k-V-1);q<=Math.min(n,k+V+1);q++)m=Math.min(m,c[q]);e[k]=m;}
  for(let k=0;k<=n;k++){const q0=Math.max(0,k-V),q1=Math.min(n,k+V);let t=0;for(let q=q0;q<=q1;q++)t+=e[q];b[k]=t/(q1-q0+1);}
  lim[side]=b;
 }
 const at=(arr,z)=>{const f=z-z0;if(!arr||!(f>=0&&f<=n))return Infinity;const k=Math.floor(f),k1=Math.min(n,k+1);return arr[k]+(arr[k1]-arr[k])*(f-k);};
 return {fn:(side,z)=>at(lim[side],z),raw,z0,n};
}
// The deserts' cut (generator 141, above): on each side, the depth the shown rock stands inside the
// semi-rough's even edge, grown FORMATION_SPAN / 2 rows and blurred twice over a quarter of the span,
// so it is never under the depth on a row that has one and eases in and out along the hole. Null where
// no shown rock stands inside.
function desertCutOf(h,line,semi,rockAt){
 const {raw,z0,n,fn}=line,V=Math.round(FORMATION_SPAN/2),B=Math.round(FORMATION_SPAN/4),D={};
 let any=false;
 for(const side of [-1,1]){
  const a=raw[side],need=new Float64Array(n+1);
  let some=false;
  for(let k=0;k<=n;k++){
   if(!Number.isFinite(a[k]))continue;
   const z=z0+k,e=fairwayWidth(h,z,semi,side,true);if(!(e>a[k]))continue;
   // The rock as it will be shown here: its field opened past the line as `footAt` opens it.
   const lz=fn(side,z),aa=footAlongOf(h,z)*footAwayOf(h,z),c=h.center(z);
   for(let x=a[k];x<e;x+=.25){const p=h.toWorld({x:c+side*x,z});if(rockAt(p.x,p.z)*clamp((x-lz)/FOOT.ramp+.5,0,1)*aa>=FORMATION_CUT){need[k]=e-x;some=true;break;}}
  }
  if(!some){D[side]=null;continue;}
  any=true;
  let g=new Float64Array(n+1);
  for(let k=0;k<=n;k++){let m=0;for(let q=Math.max(0,k-V);q<=Math.min(n,k+V);q++)m=Math.max(m,need[q]);g[k]=m;}
  for(let pass=0;pass<2;pass++){const o=new Float64Array(n+1);for(let k=0;k<=n;k++){let t=0,c=0;for(let q=k-B;q<=k+B;q++){t+=q<0||q>n?0:g[q];c++;}o[k]=t/c;}g=o;}
  D[side]=g;
 }
 if(!any)return null;
 return (side,z)=>{const arr=D[side],f=z-z0;if(!arr||!(f>=0&&f<=n))return 0;const k=Math.floor(f),k1=Math.min(n,k+1);return arr[k]+(arr[k1]-arr[k])*(f-k);};
}
// A row's width on a desert beside a formation (generator 141; `fairwayWidth`): `cap` the rounded
// ends' factor, `bare` the fairway's even width, `margin` the asked margin, `semi` the semi-rough's
// width, `D` how far the shown rock stands inside the semi-rough's even edge here (0: the even width,
// exactly). The semi-rough's edge moves in by D; the fairway keeps FORMATION_BAND of semi-rough round
// it, yielding only once D passes the semi-rough's width less the band, never under FORMATION_FLOOR
// of its width; each join is a smooth min or max whose ease is no more than its gap at D = 0, so
// where D is 0 every width is the even width.
function desertWidth(bare,margin,semi,cap,D){
 const K=FORMATION_EASE,F=FORMATION_FLOOR,b=Math.min(semi,FORMATION_BAND),Bc=bare*cap,Sc=(bare+semi)*cap,L=Sc-D;
 const kf=Math.min(K,Math.max(0,semi-b));
 const fair=Math.max(0,smoothMax(Bc*F,-smoothMax(-Bc,-(L-FORMATION_BAND),kf),Math.min(K,Bc*(1-F))));
 if(!(margin>0))return fair;
 if(margin>=semi)return Math.max(fair+Math.min(margin,b),(bare+margin)*cap-D);
 const Wm=(bare+margin)*cap,bm=Math.min(margin,b);
 return Math.max(0,smoothMax(-smoothMax(-Wm,-L,Math.min(K,semi-margin)),fair+bm,Math.min(K,Math.max(0,margin-bm))));
}
function formationCut(holes,rockAt,semi,shown=null){
 for(const h of holes){
  const line=formationLine(h,rockAt,semi,shown);
  if(!line)continue;
  h.rockLimit=line.fn;
  // The deserts (`shown` given): the mown edges cut only by shown rock inside them.
  if(shown){h.rockDesert=true;h.rockSemi=semi;h.rockCut=desertCutOf(h,line,semi,rockAt);}
 }
}
// RAGGED ROCK AND LAWN EDGES (generator 133; piece 6, part 2, step 4: the owner, 6 December 2026,
// the hole corridors "need to go away entirely"). Where a landscape's own ground is still held back
// by a gate on the distance from the corridor envelope -- bare rock and coral rock beside the holes
// (the owner, 8 December 2026: "bare rock should stay back from the fairways"), and on the two
// deserts every kind with the floor's lawn edge (the owner, 8 December 2026: "A: Yes, the deserts
// keep their lawns") -- that edge ran at one distance the length of every hole and drew it from
// above. Each such gate now reads `d - reach * r`, `r` 0 to 1 a long value noise (landforms.js
// `fbm`, hashed, no sin or cos) through a rational squash (no tanh), baked into the kind's byte of
// the wild field (`raggedGates`, course.js, after the carry's bake): the byte is multiplied by the
// shifted gate, never by more than 1, so the rock only ever steps BACK from play -- nearer than at
// 132 nowhere. (At 133 the desert's lawn only widened too; since 134 a desert's soft gates are
// lowered first, `DESERT_LAWN` below, so its lawn's edge moves in as well as out.) The desert floor has
// no field of its own, so it gets one here (`wild.f`, 255 away from the holes), which the ground
// shader reads through its third layer's field fetch (ground.js `wildFieldC`), the lie through
// `wildGround`, the carpet through `groundShareAt`. Round the tees (the nose), on a rock tee's
// outcrop (`perchOpen`) and in a carry the mask is the gate's own opening there, so nothing the
// nose opens is cut. A gate open at any distance (OPEN_GATE: the soft kinds on an open record, the
// standing rock) has no line to rag. PLACED: `reach` 14 m (the most the edge steps back); `wave`
// 70 m (the noise's scale); `spread` .06 (the squash's scale: r from about .1 to .9); two octaves.
// `keep` 2 texels (about 3.5 m) round every hole's nose left untouched; CARRY_NOSE_ROOM 60 m, how
// far past the corridor envelope a nose's box is searched (the nose's bonus reaches CARRY_NOSE_OPEN,
// 40 m, past it).
export const ROCK_RAG={reach:14,wave:70,spread:.06,keep:2,blend:10};
const CARRY_NOSE_ROOM=60;
// THE DESERT LAWN'S EDGE MOVES IN AS WELL AS OUT (generator 134; the owner, the work page, 9 December
// 2026, asked whether the deserts' lawn only ever grows: "B: Let the edge move in as well as out (less
// lawn in places and more desert; a stronger effect, about the same grass as before)"). On the two
// deserts (`side: 'gates'`) the bake above can only multiply a byte down, so it steps the desert back
// from play and never nearer. So the desert FLOOR's gate (the lawn's edge; waste beyond it and the
// HARD_GROUND rock keep their gates and stay outward only) is lowered by `L` metres where every reader takes it
// (course.js `wildRecipe`: the lie, `world.wildGates`: the ground shader's gate uniforms on every tier
// and the Phone's painted ground, the carpet and the map), and the bake steps back from the lowered
// gate by `r`, so the lawn's edge lies `r - L` from the generator-132 line: from `L` in to `R - L`
// out. `L` is the floor gate's room, `near - DESERT_LAWN.near`, at most `DESERT_LAWN.in` (Desert
// Mountain 2 m, its floor's gate 2 + 4; Desert Resort 8 m, its 14 + 3). THE MINIMUM LAWN
// is the lowered gate itself: the floor's gate opens no nearer than `DESERT_LAWN.near` metres past the corridor
// envelope, so in every reader the desert's 0.5 lies at least `near + ramp/2` past it (Desert Mountain
// 2 m, Desert Resort 6 + 1.5 m), never on the semi-rough (one even width inside
// the envelope since 135; the wild ground is rough-only) or a green's collar -- except within a nose, where
// the readers add the nose's bonus and the nose's bake alone holds it, to a texel. `r` is `ROCK_RAG.reach` times the
// rag through a rational bias (`u / ((1/t - 2)(1 - u) + 1)`, no pow) whose middle is `t = centre x L /
// reach`: mostly in, out in long bulges up to `R - L`, the lawn's area about 132's, `centre` the one
// constant tuned (RESEARCH, *The desert lawn's edge moves in as well as out*). The
// nose (every hole's, and `ROCK_RAG.keep` texels round it) is baked back to the old gate (its byte the
// old gate over the lowered one, and in a tee block the largest of that a texel round, so the filter
// keeps the desert), so round the tees no rough is added; a texel of desert may reach past the
// tip's rim where 133 had rough. The Rough border setting
// leaves a desert alone, as since 124. PLACED: `near` 0, `in` 8 m; `centre` .6, tuned once so both
// deserts' lawn (seed FAIRWAY, 9 holes) is within 3% of 132's (1 gave Desert Mountain +7%).
// SINCE GENERATOR 137 the lowered gate (and the rock's) is baked whole into the byte and the readers'
// gates for the floor and the rock are open (`opened`, `wildRecipe`, in `generateWorldSteps`), so the
// minimum lawn above is held by the byte through the texels' filter, within about a texel.
export const DESERT_LAWN={near:0,in:8,centre:.6};
// The channels a desert lowers (the floor) and by how much: `{chs, L}`, or null.
function desertLawnOf(landform,carry){
 if(!carry?.nose||!landform?.gates)return null;
 // The floor only: it is the lawn's edge on both deserts (waste lies beyond it), and its byte has no
 // pattern of its own, so a nose's bake can give it back its old gate; waste lowered too switched
 // hardpan to waste round the tees between texels (tests/ragged-edges), and is left as at 133.
 const chs=['floor'].filter(ch=>{const k=landform.kinds?.[ch],g=landform.gates[ch];return k&&g&&g!==OPEN_GATE&&carry.kinds?.has(k)&&!HARD_GROUND.has(k);});
 if(!chs.length)return null;
 const L=Math.min(DESERT_LAWN.in,...chs.map(ch=>landform.gates[ch].near-DESERT_LAWN.near));
 return L>0?{chs,L}:null;
}
// THE LOWCOUNTRY'S INLAND CREEKS' GATE FROM PLAY (generator 122): 0 within `clear[0]` m outside a
// hole's corridor envelope (`nearest().d`), opening over `clear[1]` m. course.js `land` lays the
// creeks (landforms.js `tideInlandOf`) through it; tests/turf-ease reads the same function.
export const inlandGate=(d,clear)=>smooth((d-clear[0])/clear[1]);
// The gate's [clear, ramp] metres for a landscape: its record's `tide.creeks.inland.clear`. PLACED.
export const inlandClearOf=bio=>bio.landform?.tide?.creeks?.inland?.clear??[8,4];
function marshCut(holes,share,semi){
 for(const h of holes){
  const z0=Math.floor((h.mowStart??h.fairwayStart??22)-semi-2),z1=Math.ceil(h.length+semi+2),n=z1-z0,lim={};
  let any=false;
  for(const side of [-1,1]){
   const a=new Float32Array(n+1).fill(Infinity);
   for(let k=0;k<=n;k++){
    const z=z0+k,reach=fairwayWidth(h,z,semi,side)+1;
    if(!(reach>1))continue;
    const c=h.center(z),hit=x=>{const p=h.toWorld({x:c+side*x,z});return share(p.x,p.z)>=MARSH_CUT;};
    for(let x=0;x<=reach+2;x+=2){
     if(!hit(x))continue;
     let y=Math.max(0,x-2);while(y<x&&!hit(y+.5))y+=.5;
     a[k]=y;any=true;break;
    }
   }
   lim[side]=a;
  }
  if(!any)continue;
  h.marshLimit=(side,z)=>{const a=lim[side],f=z-z0;if(!(f>=0&&f<=n))return Infinity;const k=Math.floor(f);return Math.min(a[k],a[Math.min(n,k+1)]);};
 }
}
// SHARED FAIRWAYS (the cartoon overhaul, 25 October 2026; the owner's
// addendum). On the Old Course the 1st and 18th share one fairway about 129
// yards wide, and Chambers Bay plays on wide fairways of fescue (RESEARCH,
// *Shared links fairways*). Here, on a biome that asks for it: wherever a
// hole runs roughly parallel to another and the rough between their
// fairways is narrower than `gap`, each side of each fairway widens to the
// middle of that gap, so the two meet and the strip between them is
// fairway. Measured after routing, from the holes' own geometry; no random
// draw, so nothing else on the course moves because of it except what the
// wider fairways themselves move.
//
// Never across any hole's pond (a pond crossing a fairway is an invariant:
// `ponds.pondCrossesAFairway`), never from a hole's tee end or into its green
// complex (the stretch from the mown start + 25 m to 40 m short of the
// green), only where the two centre lines run within `cos` of parallel AT
// THAT POINT (the tee-to-green lines failed every dogleg), and only along a
// run of at least `run` m so a passing corner does not grow a bulge. The
// widening fades in and out over `ease` m; at 30 m the ends looked cut square.
// PLACED: the links values (gap 85 m, cos 0.9 -- about 26 degrees -- run 80 m,
// ease 60 m). Two fairways about 33 m wide and 85 m apart make one about
// 150 m across, against the Old Course's 118 m: wider, as asked ("LARGE").
// Which way a hole's centre line runs at z, in the world: the direction there,
// not the tee-to-green line, so a dogleg's straight stretch can still lie
// alongside its neighbour.
const heading=(h,z)=>{const a=h.toWorld({x:h.center(z-6),z:z-6}),b=h.toWorld({x:h.center(z+6),z:z+6}),l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l};};
// THE POLISH GOAL'S ROUNDS (the owner: "make the fairways look smoothly
// conjoined ... it shouldn't look forced, it needs to look like it was thought
// through"). `close` fills a gap in a join up to that many metres, so a join
// does not stop and start (an H of square rungs); `blur` averages the shared
// edge along that many metres, so it flows; `ease` -- longer here -- lets a
// join run out as a long tongue of rough rather than a quick wedge.
// THE FAR-LANDSCAPE GOAL'S ROUNDS (the owner: "thoughtful fairway connections
// on links"): a double fairway is a DECISION ABOUT A PAIR, as an architect
// makes it -- these two holes, running alongside each other for most of
// their fairways, are one piece of ground. Each hole used to decide side by
// side alone, and later passes undid half-made joins; now each pair's join is
// measured from both holes and taken or refused whole. `cover`: the share of
// each hole's shareable stretch (its mown fairway short of the green complex)
// the join must run along -- a pair that only crosses in the middle (the
// staggered out-and-back, whose fairways each lie beside the other's tee
// ground) is refused rather than joined by a crossbar.
export function shareFairways(holes,{gap=55,step=4,cos=.75,run=40,ease=30,close=0,blur=0,stretch=false,strip=0,cover=0,endEase=null,roundTip=true,seam=0,pairs=false,debug=null}={}){
 const shareStretch=stretch;
 const extra=holes.map(()=>({[-1]:null,[1]:null})),partners=holes.map(()=>new Set()),per=holes.map(()=>({}));
 // A pond drawn nearer another hole's centre line than its own is dropped
 // later (a pond stays on its own hole's ground), so it must not stop the
 // sharing now: one sited in the neighbour's fairway blocked the very strip
 // that was to be shared.
 const along=(o,p)=>Math.abs(p.x-o.center(clamp(p.z,0,o.length)));
 const ownPonds=holes.map(h=>h.ponds.filter(p=>{const q=h.toWorld(p),own=along(h,p);return !holes.some(o=>o!==h&&along(o,o.toLocal(q))<own);}));
 for(const [i,h] of holes.entries()){
  // Round 4 of the polish goal: from 10 m past the mown start to 25 m short
  // of the green (were 25 and 40): with the ends now tapered, pairs whose
  // closeness lay near those ends no longer joined at all and stood as two
  // fairways a sliver of rough apart.
  const z0=(h.mowStart??h.fairwayStart??22)+(shareStretch?10:25),z1=h.length-(shareStretch?25:40);
  if(z1-z0<50)continue;
  const n=Math.max(2,Math.ceil((z1-z0)/step));
  for(const side of [-1,1]){
   const want=new Float32Array(n+1),own=new Float32Array(n+1),who=new Int16Array(n+1).fill(-1),par=new Float32Array(n+1),rough=new Float32Array(n+1);
   for(let k=0;k<=n;k++){
    const z=z0+(z1-z0)*k/n,cx=h.center(z),w=side<0?h.leftWidth(z):h.rightWidth(z),dirH=heading(h,z);
    own[k]=w;
    // Out from this fairway's edge across the rough, a metre at a time.
    for(let t=w+1;t<=w+gap;t+=1){
     const q=h.toWorld({x:cx+side*t,z});
     let hit=false,partner=-1;
     for(const [j,o] of holes.entries()){
      if(j===i)continue;
      const p=o.toLocal(q),oz0=(o.mowStart??o.fairwayStart??22)+(shareStretch?5:15),oz1=o.length-(shareStretch?20:30);
      if(p.z<oz0||p.z>oz1){if(debug&&p.z>-20&&p.z<o.length+20){const off=p.x-o.center(clamp(p.z,0,o.length));if(Math.abs(off)<(off<0?o.leftWidth(clamp(p.z,0,o.length)):o.rightWidth(clamp(p.z,0,o.length))))debug.push({hole:h.hole,side,k,why:'stretch',other:o.hole,pz:Math.round(p.z),oz0:Math.round(oz0),oz1:Math.round(oz1)});}continue;}
      const off=p.x-o.center(p.z),ow=off<0?o.leftWidth(p.z):o.rightWidth(p.z);
      if(Math.abs(off)>ow)continue;
      const dirO=heading(o,p.z);
      if(Math.abs(dirO.x*dirH.x+dirO.z*dirH.z)<cos){if(debug)debug.push({hole:h.hole,side,k,why:'angle',other:o.hole,dot:+Math.abs(dirO.x*dirH.x+dirO.z*dirH.z).toFixed(2)});continue;}
      hit=true;partner=j;partners[i].add(j);par[k]=Math.abs(dirO.x*dirH.x+dirO.z*dirH.z);break;
     }
     if(!hit)continue;
     // Meet at the middle of the rough between the two edges.
     const reach=w+(t-w)/2+1.5;
     // Any hole's pond in the strip the widening would cover (8 m margin): the
     // neighbour's pond lies across the shared ground as surely as our own.
     let pondInWay=false;
     for(let u=w;u<=reach+8&&!pondInWay;u+=3){const v=h.toWorld({x:cx+side*u,z});pondInWay=holes.some((o,j)=>{if(!ownPonds[j].length)return false;const l=o.toLocal(v);return ownPonds[j].some(p=>insideOval(l.x,l.z,p,8));});}
     if(!pondInWay){want[k]=reach;who[k]=partner;rough[k]=t-w;}
     else if(debug)debug.push({hole:h.hole,side,k,why:'pond'});
     break;
    }
   }
   // Close short gaps first (`close`): a gap between two joined stretches,
   // filled with the reach either side of it, so a join that only paused for
   // a pond's margin or a passing kink is one join -- one with the SAME hole.
   if(close){
    const cg=Math.round(close/step);
    for(let k=0;k<=n;){
     if(want[k]){k++;continue;}
     let e=k;while(e<=n&&!want[e])e++;
     if(k>0&&e<=n&&e-k<=cg&&who[k-1]===who[e]){const a=want[k-1],b=want[e];for(let m=k;m<e;m++){want[m]=a+(b-a)*(m-k+1)/(e-k+1);who[m]=who[e];}}
     k=e;
    }
   }
   // The runs: stretches of at least `run` m joined to one hole.
   const runs=[];
   for(let k=0;k<=n;){
    if(!want[k]){k++;continue;}
    let e=k;while(e<=n&&want[e]&&who[e]===who[k])e++;
    if((e-k)*step>=run)runs.push({j:who[k],k0:k,k1:e});else if(debug)debug.push({hole:h.hole,side,k,why:`run ${(e-k)*step} m`});
    k=e;
   }
   per[i][side]={z0,z1,n,want,own,runs,par,rough};
  }
 }
 // EACH PAIR TAKEN OR REFUSED WHOLE (above): how far each hole's joins with
 // the other run, against each hole's own shareable stretch.
 const joined=(i,j)=>{let L=0;for(const side of [-1,1])for(const r of per[i][side]?.runs||[])if(r.j===j)L+=(r.k1-r.k0)*step;return L;};
 const span=i=>per[i][-1]?per[i][-1].z1-per[i][-1].z0:0;
 // How parallel the pair runs along its join (mean |cos| of the two centre
 // lines), and how much the rough between them changes along it.
 const shape=(i,j)=>{let c=0,s=0,lo=1e9,hi=0;for(const side of [-1,1]){const p=per[i][side];for(const r of p?.runs||[])if(r.j===j)for(let m=r.k0;m<r.k1;m++){if(!p.par[m])continue;c++;s+=p.par[m];lo=Math.min(lo,p.rough[m]);hi=Math.max(hi,p.rough[m]);}}return {par:c?s/c:0,spread:c?hi-lo:0};};
 const takes=(i,j)=>{const a=joined(i,j),b=joined(j,i);if(a<run||b<run)return false;const f=shape(i,j),ok=(a/Math.max(1,span(i))+b/Math.max(1,span(j)))/2>=cover;if(debug)debug.push({hole:holes[i].hole,why:`pair with ${holes[j].hole+1} covers ${(a/span(i)*100).toFixed(0)}% / ${(b/span(j)*100).toFixed(0)}%, parallel ${f.par.toFixed(3)}, rough spread ${f.spread.toFixed(0)} m${ok?'':' REFUSED'}`});return ok;};
 // PAIRS ONLY (`pairs`, an Architect course; the owner's review, 30 October
 // 2026, Links ST-1: four fairways ran together into one field). Each hole
 // joins one neighbour at most -- the pairs that would join, longest join
 // first, each taken while neither hole has a partner yet. Classic joins
 // every pair `takes` allows, as before.
 let chosen=takes;
 if(pairs){
  const cand=[];
  for(let i=0;i<holes.length;i++)for(let j=i+1;j<holes.length;j++)if(takes(i,j))cand.push({i,j,L:joined(i,j)+joined(j,i)});
  cand.sort((a,b)=>b.L-a.L||a.i-b.i||a.j-b.j);
  const mate=new Map();
  for(const c of cand)if(!mate.has(c.i)&&!mate.has(c.j)){mate.set(c.i,c.j);mate.set(c.j,c.i);}
  chosen=(i,j)=>mate.get(i)===j;
 }
 for(const [i,h] of holes.entries())for(const side of [-1,1]){
  const s=per[i][side];if(!s)continue;
  const {z0,z1,n,want,own}=s,keep=new Float32Array(n+1);
  for(const r of s.runs)if(chosen(i,r.j))for(let m=r.k0;m<r.k1;m++)keep[m]=want[m];
  if(!keep.some(Boolean))continue;
   // Blur the joined reach along its length (`blur`), inside each run only.
   if(blur){
    const br=Math.round(blur/step/2),src=keep.slice();
    for(let k=0;k<=n;k++){if(!src[k])continue;let s=0,c=0;for(let m=Math.max(0,k-br);m<=Math.min(n,k+br);m++)if(src[m]){s+=src[m];c++;}keep[k]=s/c;}
   }
   const fade=Math.round(ease/step),out=new Float32Array(n+1);
   // Round 2 of the polish goal: the taper runs from the shared reach down to
   // the fairway's OWN width, not to nothing. Toward nothing, the edge met
   // the fairway's own edge a third of the way down the ease and the rest was
   // never seen -- a quick wedge whatever `ease` said.
   for(let k=0;k<=n;k++){
    let best=0,full=0;
    for(let m=Math.max(0,k-fade);m<=Math.min(n,k+fade);m++)if(keep[m]){const v=(keep[m]-own[m])*smooth(1-Math.abs(m-k)/fade);if(v>best){best=v;full=keep[m]-own[m];}}
    // THE FAR-LANDSCAPE GOAL'S ROUND 6: A TONGUE OF ROUGH ENDS ROUND. Where a
    // join ran out, the rough between the two fairways narrowed over the whole
    // ease (170 m) to a hairline point -- the sliver the polish goal ruled
    // out, drawn long. Now each side keeps at least half a strip of rough
    // (`strip`) until the last quarter of its taper, then closes on a circle's
    // profile, so the tongue ends in a rounded tip about a strip wide.
    if(strip&&roundTip&&full>strip/2&&best>0){const f=best/full,fc=1-strip/2/full;if(f>fc){const u=Math.min(1,(f-fc)/(1-fc)*4);best=full*(1-(1-fc)*Math.sqrt(1-u));}}
    // Round 3: and to the stretch's ends. A join that ran up to the end of
    // its allowed stretch (25 m past the mown start, 40 m short of the green)
    // stopped there at full width -- the square end of every "H" rung.
    // The far-landscape goal: over `endEase` m when given -- at ease x 0.6
    // (100 m on a links) only the middle 27 m of a 230 m stretch reached full
    // width, and an out-and-back pair stood 5-16 m apart, never touching.
    best*=smooth(Math.min(k,n-k)/Math.max(1,endEase!==null?endEase/step:fade*.6));
    out[k]=best>0?own[k]+best:0;
   }
   extra[i][side]={z0,z1,n,out};
 }
 // MUTUAL OR NOT AT ALL (the polish goal, round 13): a hole whose partners
 // all kept no widening of their own -- refused at their tee or green end --
 // bulged halfway toward a fairway that never came to meet it. Its widening
 // goes; the clear-strip pass below handles the gap.
 if(strip)for(const [i] of holes.entries()){
  if(!extra[i][-1]&&!extra[i][1])continue;
  // A partner that widened and reached back for THIS hole (S3's hole 1 had a
  // partner widening toward a third hole instead).
  if(![...partners[i]].some(j=>(extra[j][-1]||extra[j][1])&&partners[j].has(i))){if(debug)debug.push({hole:holes[i].hole,why:"no partner reached back",partners:[...partners[i]].map(j=>holes[j].hole)});extra[i][-1]=null;extra[i][1]=null;}
 }
 // The widened profile: the old width or the shared reach, whichever is wider.
 for(const [i,h] of holes.entries()){
  const at=(e,z)=>{if(!e||z<e.z0||z>e.z1)return 0;const f=(z-e.z0)/(e.z1-e.z0)*e.n,k=Math.min(e.n-1,Math.floor(f)),t=f-k;return e.out[k]*(1-t)+e.out[k+1]*t;};
  const L=h.leftWidth,R=h.rightWidth,eL=extra[i][-1],eR=extra[i][1];
  if(!eL&&!eR)continue;
  h.leftWidth=z=>Math.max(L(z),at(eL,z));
  h.rightWidth=z=>Math.max(R(z),at(eR,z));
  h.width=z=>Math.max(h.leftWidth(z),h.rightWidth(z));
  h.sharedFairway=true;
  h._unshare=()=>{h.leftWidth=L;h.rightWidth=R;h.width=z=>Math.max(L(z),R(z));h.sharedFairway=false;};
 }
 // AND CHECKED ON THE RESULT: two holes can each reach for the other on
 // different stretches and never meet (S3's 1 and 2 stayed 16.5 m apart).
 // A widened hole whose edges touch no other fairway anywhere gives its
 // widening back. Repeated until nothing changes, since a hole given back can
 // leave its partner touching nothing.
 if(strip)for(let changed=true;changed;){
  changed=false;
  for(const h of holes){
   if(!h.sharedFairway)continue;
   let touch=false;
   for(let z=h.mowStart??22;z<h.length-10&&!touch;z+=6)for(const side of [-1,1]){
    const wd=side<0?h.leftWidth(z):h.rightWidth(z),q=h.toWorld({x:h.center(z)+side*(wd+.5),z});
    if(holes.some(o=>{if(o===h)return false;const p=o.toLocal(q);if(p.z<0||p.z>o.length)return false;const off=p.x-o.center(p.z);return Math.abs(off)<=(off<0?o.leftWidth(p.z):o.rightWidth(p.z));})){touch=true;break;}
   }
   if(!touch){if(debug)debug.push({hole:h.hole,why:"touches nothing"});h._unshare();changed=true;}
  }
 }
 for(const h of holes)delete h._unshare;
 if(strip)keepStrips(holes,strip,step,ease);
 if(seam)seamBunkers(holes,seam,step);
}
// BUNKERS ON THE SEAM (round 7 of the far-landscape goal's shared fairways;
// the owner: "thoughtful fairway connections on links"). A double fairway on
// the Old Course is not a bare lawn: pot bunkers lie along the line between
// its two holes (the Coffins, the Principal's Nose), so the shared ground is
// still two holes and a player chooses a side. Each joined stretch of 60 m or
// more gets up to `count` pot bunkers, 3.6-5.2 m across, near the seam --
// 38% of the way from the lower-numbered hole's centre line to its partner's,
// so the bunker lies wholly on its own hole's ground (one that does not is
// dropped with every other such bunker, below) -- spread along the middle of
// the join at least 45 m apart. Never on a pond, a tee or another bunker, and
// never past the hole's twelve hazard slots (ponds keep theirs). Seeded from
// the hole's own shape. PLACED: every number.
function seamBunkers(holes,count,step){
 for(const [i,h] of holes.entries()){
  if(!h.sharedFairway)continue;
  const z0=(h.mowStart??22)+20,z1=h.length-45,runs=[];let run=null;
  for(let z=z0;z<=z1;z+=step){
   const c=h.center(z),q=h.toWorld({x:c,z});let hit=null;
   for(const [j,o] of holes.entries()){
    if(j<=i)continue;
    const p=o.toLocal(q);if(p.z<0||p.z>o.length)continue;
    const off=p.x-o.center(p.z),D=Math.abs(off);if(D<12||D>140)continue;
    const back=h.toLocal(o.toWorld({x:o.center(p.z),z:p.z})),side=Math.sign(back.x-c);
    const wh=side<0?h.leftWidth(z):h.rightWidth(z),wo=off<0?o.leftWidth(p.z):o.rightWidth(p.z);
    if(wh+wo>=D-1){hit={j,x:c+(back.x-c)*.38};break;}
   }
   if(hit&&run&&run.j===hit.j)run.pts.push({z,x:hit.x});
   else{run=hit?{j:hit.j,pts:[{z,x:hit.x}]}:null;if(run)runs.push(run);}
  }
  const r=rng(`seam:${h.hole}:${h.length.toFixed(2)}`);
  for(const {pts} of runs){
   if(pts[pts.length-1].z-pts[0].z<60)continue;
   const want=Math.min(count,1+Math.floor((pts[pts.length-1].z-pts[0].z)/90)),placed=[];
   for(let k=0;k<want*3&&placed.length<want;k++){
    if(h.bunkers.length+h.ponds.length>=12)break;
    const at=pts[Math.floor(pts.length*(.25+.5*r()))],rx=2.2+r()*.5,rz=rx*(.96+r()*.08),x=at.x+(r()-.5)*4,z=at.z;
    if(placed.some(b=>Math.abs(b.z-z)<45))continue;
    if(h.ponds.some(p=>insideOval(x,z,p,rx+6))||h.bunkers.some(b=>insideOval(x,z,b,rx+4))||Object.values(h.tees).some(t=>Math.hypot(t.x-x,t.z-z)<20))continue;
    // A seam pot (piece 6, part 4, step 4; generator 146): 4.4 to 5.4 m across (it was 3.6 to
    // 5.2, under the 2 m bend floor), dug 1.5 to 2 m by its size, its waves fitted to the floor.
    const b=fitBunker({x,z,rx,rz,phase:r()*6.28,wave2:(r()-.5)*.04,wave3:.02+r()*.03,greenSide:false,seam:true,kind:'pot',dig:1.5+(rx-2.2)});
    h.bunkers.push(b);placed.push(b);
   }
  }
 }
}
// ROUND 5 OF THE POLISH GOAL: A JOIN OR A REAL STRIP, NEVER A SLIVER. Where two
// fairways come within `strip` m of each other and do not join -- a tee or a
// green end, where joining is refused, or a pair not parallel enough -- a
// sliver of rough a metre or three wide lay between them, the most forced
// thing on a links. Each edge there is pulled back by half the shortfall, so
// at least `strip` m of rough lies between, eased in and out over `ease` m and
// never by more than a third of the fairway's own width. Edges that touch
// (joined) are left. Measured over the whole fairway, mown start to green.
function keepStrips(holes,strip,step,ease){
 const cuts=holes.map(h=>{
  const z0=h.mowStart??h.fairwayStart??22,z1=h.length-8,n=Math.max(2,Math.ceil((z1-z0)/step)),res={};
  for(const side of [-1,1]){
   const need=new Float32Array(n+1),joined=new Uint8Array(n+1);let any=false;
   for(let k=0;k<=n;k++){
    const z=z0+(z1-z0)*k/n,cx=h.center(z),w=side<0?h.leftWidth(z):h.rightWidth(z);
    for(let t=w+.5;t<w+strip;t+=.5){
     const q=h.toWorld({x:cx+side*t,z});let hit=false;
     for(const o of holes){if(o===h)continue;const p=o.toLocal(q);if(p.z<0||p.z>o.length)continue;const off=p.x-o.center(p.z),ow=off<0?o.leftWidth(p.z):o.rightWidth(p.z);if(Math.abs(off)<=ow){hit=true;break;}}
     if(hit){if(t-w>1.5){need[k]=(strip-(t-w))/2;any=true;}else joined[k]=1;break;}
    }
   }
   if(!any)continue;
   // Round 6: eased over a third of `ease`, and never into a joined stretch
   // (round 5's full ease pulled joins apart again).
   const fade=Math.max(1,Math.round(ease/3/step)),out=new Float32Array(n+1);
   for(let k=0;k<=n;k++){if(joined[k])continue;let best=0;for(let m=Math.max(0,k-fade);m<=Math.min(n,k+fade);m++)if(need[m])best=Math.max(best,need[m]*smooth(1-Math.abs(m-k)/fade));out[k]=best;}
   res[side]={z0,z1,n,out};
  }
  return res;
 });
 for(const [i,h] of holes.entries()){
  const c=cuts[i];if(!c[-1]&&!c[1])continue;
  const at=(e,z)=>{if(!e||z<e.z0||z>e.z1)return 0;const f=(z-e.z0)/(e.z1-e.z0)*e.n,k=Math.min(e.n-1,Math.floor(f)),t=f-k;return e.out[k]*(1-t)+e.out[k+1]*t;};
  const L=h.leftWidth,R=h.rightWidth;
  h.leftWidth=z=>{const w=L(z);return w-Math.min(w/3,at(c[-1],z));};
  h.rightWidth=z=>{const w=R(z);return w-Math.min(w/3,at(c[1],z));};
  h.width=z=>Math.max(h.leftWidth(z),h.rightWidth(z));
 }
}
// A hazard's outline (outline.js): its banks' profile at z, the radius ratio,
// and the point at an angle, as thin calls.
export function hazardProfile(o,z){return outlineProfile(o,z);}
export function hazardMetric(x,z,o,margin=0){return outlineMetric(o,x,z,margin);}
export function ovalRadius(o,a,margin=0){return outlinePoint(o,a,margin);}

// FITTING A POND TO THE GROUND IT SITS IN.
//
// Extracted so that a pond a channel creates at a sink goes through exactly
// this, rather than through a parallel copy that has to be kept in step with
// the cut bank, the shore band, the mown collar and the rim tolerances. It
// shrinks the body up to six times to find a site it can sit level on, and
// returns null for one that cannot -- which is the caller's cue to drop it.
export function fitPondBasin(h,p,shapedLand){
 let low,high;for(let attempt=0;attempt<6;attempt++){const elevations=Array.from({length:128},(_,i)=>{const e=ovalRadius(p,i*Math.PI/64),q=h.toWorld({x:p.x+e.x,z:p.z+e.z});return shapedLand(q.x,q.z);});low=Math.min(...elevations);high=Math.max(...elevations);if(high-low<=(p.large?24:6))break;const old={...p},factor=.76;p.rz*=factor;p.banks=Array.from({length:257},(_,j)=>{const b=hazardProfile(old,p.z+(j/256*2-1)*p.rz);return{x:b.x,rx:b.rx*factor};});p.x=p.banks[128].x;p.rx*=factor;}
 if(high-low>(p.large?26:9))return null;p.shoreWidth=(p.large?24:14)+(high-low)*2;
 // Fit the flat lake below both the shoreline and its outer transition. A
 // center-only elevation can perch a lake above the downhill bank.
 // (Read where the shelf's own measure puts it, outline.js pondShorePoint: since generator 151 the
 // bands round a pond are measured along its own angle, not along the ray from its centre.)
 for(let i=0;i<128;i++){for(const f of [.5,1]){const e=pondShorePoint(p,i*Math.PI/64,p.shoreWidth*f),q=h.toWorld({x:p.x+e.x,z:p.z+e.z});low=Math.min(low,shapedLand(q.x,q.z));}}
 p.level=low-WATER_FREEBOARD; p.reachX=Math.max(...p.banks.map(b=>Math.abs(b.x-p.x)+b.rx));return {h,b:p,pond:true,reach:Math.max(p.reachX,p.rz)+p.shoreWidth+4};
}

export function insideOval(x,z,o,margin=0){return outlineInside(o,x,z,margin);}
// A LANDING PATCH'S CORE (piece 6, land first): the ellipse round a found landing (`h.patches`, the
// hole finder's), LANDING_ALONG m either way along the centre line's heading there and the fairway's
// wider half plus LANDING_WIDE across, in the hole's current frame (`h.toWorld`). `shapedNoTees`
// lays a patch's plane over it, and a pond is sited clear of it (`POND_CLEAR`, `generateCourse`).
// A square root, not Math.hypot: the pond's siting decides on it (PROJECT_HANDOFF *NO Math.hypot ON
// THE LAYOUT PATH*). `outsideLandingCore`: metres outside the core along the ray from its centre
// (0 inside), the measure `shapedNoTees` blends the patch over.
export const LANDING_ALONG=35,LANDING_WIDE=5;
export function landingCore(h,p){
 const z0=Math.min(h.length,Math.max(0,p.z)),at=z=>h.toWorld({x:h.center(z),z}),c=at(z0),a0=at(Math.max(0,z0-5)),a1=at(Math.min(h.length,z0+5));
 const ex=a1.x-a0.x,ez=a1.z-a0.z,l=Math.sqrt(ex*ex+ez*ez)||1,ux=ex/l,uz=ez/l;
 return {x:c.x,z:c.z,ux,uz,vx:uz,vz:-ux,A:LANDING_ALONG,B:h.width(z0)+LANDING_WIDE};
}
export function outsideLandingCore(t,x,z){const dx=x-t.x,dz=z-t.z,a=dx*t.ux+dz*t.uz,b=dx*t.vx+dz*t.vz,r=Math.sqrt((a/t.A)**2+(b/t.B)**2);return r<=1?0:(r-1)*Math.sqrt(a*a+b*b)/r;}
// A POND STAYS CLEAR OF A LANDING PATCH'S CORE (6 December 2026, generator 108): its water at least
// POND_CLEAR m outside every core of its own hole. See the siting in `generateCourse`.
export const POND_CLEAR=20;
// THE SLOPE THE GROUND CROSSES A POND'S OUTLINE AT (generator 151; analyticHeight), rise over run
// in the outline's own measure, and how far inside the bed's ramp fades out, metres. PLACED.
export const POND_EDGE_SLOPE=.25,POND_EDGE_RAMP=1.5;
// How many ponds this module has dropped for standing above their own landing (the rule beside
// `POND_OVER_PATCH`, generateWorld), counted over its life; read by tools, never by the game.
export let pondsPerched=0;
// THE TURF'S RUMPLE EASED ON MOWN GROUND (piece 6, part 1; generator 109). On a land-first course
// `land` is `full - K * m * turfEased(micro)` (land-shape.js: `full` = `macro + micro`, the broad
// shape and the small rumple), K the landscape's `turfEase` (biomes.js) and m this mask. THE EASING
// TAKES OUT RIPPLE, IT DOES NOT FILL A WASH: what is removed is the rumple saturated smoothly at
// TURF_DEPTH (`turfEased`, u / sqrt(1 + (u / TURF_DEPTH)^2): all of a small bump, at most TURF_DEPTH
// of anything deeper), because on Desert Mountain `micro` also holds cut washes up to 11 m deep and
// the uncapped easing filled one under a fairway (RESEARCH). m: 1 on the hole's mown ground, 0 more than
// TURF_FALL m from it, the largest over all holes. A greenkeeper's fairway keeps the land's broad
// shape and loses the ripple; the ripple on the fairway was what hid the landing from the tee
// (RESEARCH, *The turf's rumple eased*). Mown ground, per hole, in its own frame: within the
// fairway's half width of the centre line as the fairway is drawn (`fairwayWidth` by side, the rule
// `localSurface` calls fairway by), from where the turf starts to the green; and a TURF_STRIP m
// half-width strip from the tees to the turf, tapering into the fairway over the fairway's own
// 12 m rounding at its start (`fairwayWidth`'s cap), so the two never meet in a step. Outside it m
// falls as a smoothstep of the straight distance (a square root, not Math.hypot) over TURF_FALL m.
// THE TEE END IS THE PLAN'S, NOT THE SITED PADS': pads are sited later on the finished ground, so
// the strip runs from the hole's plan tees (`teePad(t).z`, since generator 138 a complex pad's back
// edge, else the marker) less TEE_SLIDE, the
// farthest a pad may slide back, and the mask never reads a sited pad (no circle). Built once from
// the holes as they stand when called (course.js calls it after `shareFairways`, the fairways'
// final widths), so it is the same function for every caller of `land` at every stage and in
// every ground worker. A box per hole (its centre line from tee end to green, padded by its widest
// half width plus twice TURF_FALL plus 12 m of sampling slack) rules a hole out before any
// local-frame work. PLACED: TURF_STRIP 8 m, TURF_FALL 15 m.
export const TURF_STRIP=8,TURF_FALL=15,TEE_SLIDE=20,TURF_DEPTH=3;
export const turfEased=u=>u/Math.sqrt(1+(u/TURF_DEPTH)**2);
const TURF_CAP=12;
export function turfMask(holes,{strip=TURF_STRIP,fall=TURF_FALL,slide=TEE_SLIDE}={}){
 const recs=holes.map(h=>{
  // A complex's pad by its back edge (generator 138: a runway tee runs 30 to 60 m), less the old
  // pad's half-length, so a pad of the old size reads its centre as it always did.
  const zs=Object.values(h.tees||{}).map(t=>{const p=teePad(t);return !p?t.z:p.own?p.z-p.rz+TEE_PAD.z:p.z;}),L=h.length;
  const t0=(zs.length?Math.min(...zs):0)-slide,start=h.mowStart??h.fairwayStart??22;
  let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity,wide=strip;
  for(let i=0;i<=64;i++){
   const z=t0+(L-t0)*i/64,zc=clamp(z,0,L),p=h.toWorld({x:h.center(zc),z});
   if(p.x<minX)minX=p.x;if(p.x>maxX)maxX=p.x;if(p.z<minZ)minZ=p.z;if(p.z>maxZ)maxZ=p.z;
   wide=Math.max(wide,h.leftWidth(zc),h.rightWidth(zc));
  }
  const pad=wide+2*fall+12;
  return {h,t0,L,start,minX:minX-pad,maxX:maxX+pad,minZ:minZ-pad,maxZ:maxZ+pad};
 });
 const one=(r,x,z)=>{
  const h=r.h,l=h.toLocal({x,z});
  if(l.z<=r.t0-fall||l.z>=r.L+fall)return 0;
  const zz=l.z<r.t0?r.t0:l.z>r.L?r.L:l.z,off=l.x-h.center(clamp(zz,0,r.L));
  // `uncut`: the widths before the Lowcountry's marsh cut (generator 117), so `land` stays the
  // land the ground was shaped and baked on, before and after the cut.
  const half=Math.max(fairwayWidth(h,zz,0,off<0?-1:1,true),strip*(1-smooth((zz-r.start)/TURF_CAP)));
  const a=Math.max(0,Math.abs(off)-half),b=Math.max(0,r.t0-l.z,l.z-r.L);
  if(a>=fall||b>=fall)return 0;
  const e=Math.sqrt(a*a+b*b);
  return e>=fall?0:1-smooth(e/fall);
 };
 return (x,z)=>{
  let m=0;
  for(const r of recs){
   if(x<r.minX||x>r.maxX||z<r.minZ||z>r.maxZ)continue;
   const v=one(r,x,z);
   if(v>m){m=v;if(m>=1)return 1;}
  }
  return m;
 };
}
// `found` (optional, from the hole finder, piece 6): `{shape, teeBase,
// greenBase, patches, forced}`. `shape` goes to `holeLine` (course-plan.js,
// its units there); the others are carried on the hole untouched (`forced`:
// the finder's fallback rungs; the rest for step 7's land).
// ON A LAND-FIRST LANDSCAPE `generateCourse(s, i)` ALONE IS NOT THE WORLD'S
// HOLE: the world's is `layoutCourse(s).holes[i]`, built with the finder's
// `found[i]` (same plan, same draws, another line).
// Without it, the hole is the one this function has always built.
export function generateCourse(settings={},hole=0,found){
 // COURSE DIFFICULTY (piece 6, part 5; difficulty.js): the step scales the settings here, in
 // layoutCourse and in generateWorldSteps, once (a stepped object carries `tuned` and is not
 // stepped again); Standard passes through untouched.
 const s=applyDifficulty({...SCHEMA_DEFAULTS,...settings,courseYards:settings.courseYards??(settings.holes===18?6480:3240)}),rng=random(s.seed+':'+hole),bio=biomeOf(s.biome)||BIOMES.pnw;
 const plan=planCourse(s),planned=plan.holes[hole%s.holes],par=planned.par;
 // THE SKELETON COMES FROM course-plan.js, so the scorecard shown before a
 // course is built and the course that gets built cannot disagree: they run
 // the same function over the same seeded stream. It consumes a contiguous
 // prefix of `rng`, and everything below carries on from where it left off.
 const line=holeLine(s,planned,rng,found?.shape);
 const {angle,isDogleg,turnFraction,soft,slope,unitCenter,arc,length,pivot,center,tees,turns}=line;
 // A GREEN'S FORM (piece 6, part 4, step 3a; green-form.js): turned to its approach, deep or wide
 // by the shot in, sized by it (the course's mean area kept) and of a kind (oval, peanut,
 // three-lobe), from the hole's own stream after the skeleton, so no skeleton draw moves. The
 // range keeps the skeleton's green, unturned.
 const form=s.range?{...line,greenTurn:undefined,greenFront:undefined,greenKind:undefined}:greenForm({par,yards:planned.yards,length,center,skeleton:line,
  slider:s.greenShape,scale:s.greenScale,areaFactor:greenAreaFactors(plan.holes)[hole%s.holes],
  mix:bio.greens,rand:random(s.seed+':green-shape:'+hole)});
 const {greenSize:drawnGreen,greenAspect,greenWave2,greenWave3,greenWave5,phase,greenTurn,greenFront,greenKind,greenWave4,greenArc:drawnArc,greenBayAngle,greenBayDepth}=form;
 // Each edge is an independent, smooth random field. No outline/profile catalogue.
 const widthTrend=(rng()-.5)*1.8;
 const makeEdge=()=>{const count=4+Math.floor(rng()*5),knots=[0,...Array.from({length:count-2},(_,i)=>(i+1+(rng()-.5)*.65)/(count-1)),1],trend=widthTrend+(rng()-.5)*.65,base=.85+rng()*.35,values=knots.map(u=>clamp(base+trend*(u-.5)+(rng()-.5)*1.05,.42,1.85));return{knots,values};};
 const leftEdge=makeEdge(),rightEdge=makeEdge();
 if(par===3)for(const edge of [leftEdge,rightEdge])edge.values=edge.values.map(v=>1+(v-1)*.35);
 const sample=(edge,u)=>{let i=0;while(i<edge.knots.length-2&&u>edge.knots[i+1])i++;return edge.values[i]+(edge.values[i+1]-edge.values[i])*smooth((u-edge.knots[i])/(edge.knots[i+1]-edge.knots[i]));};
 // A biome's `fairwayScale` (the cartoon overhaul): links play on fairways
 // wider than parkland's -- Chambers Bay's run 26-96 m (28-105 yd), against
 // about 22-29 m at Oakmont or Winged Foot -- so the same
 // setting cuts a broader one there. Never on the range (its own targets).
 // Widened by the centre line's slope, read from points kept inside the hole
 // (the straight tone step, round 5): in the last half metre the point ahead
 // fell past the green, where the centre line stops, so the slope halved and
 // the width dropped 1.3 m in half a metre -- a step every distance from the
 // hole carried, and the ground creased along it.
 const lean=z=>{const a=Math.max(0,z-.5),b=Math.min(length,z+.5);return b>a?(center(b)-center(a))/(b-a):0;};
 // A PAR 3'S FAIRWAY, OF FOUR KINDS (piece 6, part 1, step 9; generator 110; `P3_MOW`). The
 // apron is the old short approach (below, `mowStart`); on a land-first hole (`found`) a par 3 may
 // instead be mown from just ahead of its forward tee ('full') or from midway ('half'), as real
 // short holes often are, or have no fairway at all and a bigger green ('none'). Its own stream,
 // so no other draw moves. A half or full one is a fairway, so it is cut a fairway's width
 // (`P3_MOW.width` of the setting's) and is not held to the green's width (`fairwayWidth`). The
 // kind kept on the hole is the one BUILT: a hole too short for its half or full start to gain
 // `P3_MOW.minGain` m on the apron's is an apron, and so is a 'none' whose bigger green would not
 // fit among the placed holes (`layoutCourse`, `bigGreenFits`).
 const frontTee=Math.max(...Object.values(tees).map(t=>t.z));
 let par3Mow=null,greenGrow=1,u=0;
 if(found&&par===3&&!s.range){
  const pr=random(s.seed+':par3:'+hole),k=pr();u=pr();
  par3Mow=k<P3_MOW.none?'none':k<P3_MOW.none+P3_MOW.apron?'apron':k<P3_MOW.none+P3_MOW.apron+P3_MOW.half?'half':'full';
  // `found.noBigGreen`: set by `layoutCourse` when the bigger green did not fit among the placed
  // holes (`bigGreenFits`); the hole is built again as an apron, with every draw as before.
  if(par3Mow==='none'){if(found.noBigGreen)par3Mow='apron';else greenGrow=P3_MOW.green;}
 }
 const greenSize=drawnGreen*greenGrow;
 // The bend is 1/m, so a green grown by `greenGrow` takes its bend eased by the same factor, or the
 // grown green is not the fitted one made bigger and its tightest bend falls under its floor (step 7,
 // generator 148: Desert Resort FORM hole 6, a boomerang at 3.86 m against 4.39 m).
 const greenArc=drawnArc&&drawnArc/greenGrow;
 // Step 3b's terms (outline.js): one object for every check below that asks for the green's shape.
 const greenFormFields={greenKind,greenWave4,greenArc,greenBayAngle,greenBayDepth};
 const apronStart=Math.max(frontTee+22,length*.55,length-(greenSize+38));
 let par3Start=apronStart;
 if(par3Mow==='half'||par3Mow==='full'){
  const fullStart=Math.min(apronStart,frontTee+P3_MOW.ahead+P3_MOW.spread*u);
  const start=par3Mow==='full'?fullStart:(fullStart+apronStart)/2;
  if(apronStart-start<P3_MOW.minGain)par3Mow='apron';else par3Start=start;
 }
 const par3Wide=par3Mow==='half'||par3Mow==='full'?P3_MOW.width:1;
 const sideWidth=(edge,z)=>s.width/2*(s.range?1:bio.fairwayScale??1)*par3Wide*sample(edge,clamp(z/length,0,1))*Math.sqrt(1+lean(z)**2);
 const leftWidth=z=>sideWidth(leftEdge,z),rightWidth=z=>sideWidth(rightEdge,z),width=z=>Math.max(leftWidth(z),rightWidth(z));
 // ONE LONG TEE ON A SHORT HOLE. The markers are spread down it rather than
 // sitting on three pads of their own, which on a par three is both what a
 // real course does and the only way they fit.
 // A SHORT HOLE NO LONGER NEEDS A TEE OF ITS OWN KIND. Three pads used to
 // overlap on every par three, because spacing is a fraction of the hole's
 // length -- so they were replaced by one long shared pad with the markers set
 // down it. Now that a pad is 9 by 12 m rather than 12 by 16, three of them fit
 // on a short hole at honest spacing, and three separate pads give the stepped
 // form a real short hole has for nothing. It also removes the 8 m of dead pad
 // that used to sit in front of the forward marker, which existed only because
 // one oval had to span every marker.

 const fairwayStart=Math.min(length*.54,Math.max(...Object.values(tees).map(t=>t.z))+14+rng()*45);
 // Where mown turf begins, which is not where the hole's hazard zone begins.
 // fairwayStart still anchors bunker and pond placement, so par threes keep
 // their hazards. A par three's start is `par3Start` (above): on the old path,
 // and on a land-first hole drawn 'apron', a short approach in front of the
 // green -- never more than the last 45% of the hole, never within 22 m of the
 // forward tee (`apronStart`); a land-first hole drawn 'half' or 'full' is
 // mown further back, toward the tees (`P3_MOW`).
 const mowStart=par===3?par3Start:fairwayStart;
 const tee={x:0,z:0},green={x:center(length),z:length},bounds={x:Math.max(220,s.doglegAngle*3+100),minZ:-180,maxZ:length+150},ponds=[],bunkers=[];
 // A found shape can bulge further sideways than the setting's dogleg (two
 // bends add up), and a lone hole's out-of-bounds (physics.js) reads
 // `bounds.x`: keep it 120 m (PLACED) past the line's widest point. Unshaped
 // holes keep the old bound.
 if(found?.shape){let widest=0;for(let z=0;z<=length;z+=5)widest=Math.max(widest,Math.abs(center(z)));bounds.x=Math.max(bounds.x,widest+120);}
 // (The turn too, since generator 144: `fairwayWidth`'s neck reads the turned green's width across.)
 const fairwayGuide={fairwayStart,length,greenSize,greenAspect,greenTurn,leftWidth,rightWidth,width};
 // A LANDSCAPE'S SHARE OF HOLES WITH A POND (`pondShare`; Desert Mountain, the owner, 8 November
 // 2026: "1.5 ponds per 18 holes"): at the default Pond frequency only that share of holes try for
 // one, scaled with the setting; drawn from its own stream, so the hole's own draws do not move.
 const cores=(found?.patches||[]).map(p=>landingCore({length,center,width,toWorld:q=>q},p));
 const pondTries=NO_INLAND_WATER.has(s.biome)?0:bio.pondShare==null?Math.round(s.water/27):random(s.seed+':pond:'+hole)()<bio.pondShare*s.water/35?Math.max(1,Math.round(s.water/27)):0;
 const pondSite=found?.site?.read?random(s.seed+':pond-site:'+hole):null;
 // A SITED POND IS THINNED (generator 147, the session's read of the builder's first cut). Sited
 // in low ground a pond nearly always finds a place, where the old station beside the fairway was
 // mostly refused or culled: at the default Pond frequency every hole tries once, and the first
 // cut doubled the water (213 to 428 ponds on the land tier's 75 courses; 5 holes of 9 on Classic
 // Parkland FAIRWAY, against 2). So a hole keeps its tries on a draw from its own stream: 0.65 at
 // the default 35% (PLACED: about the count before generator 108's loss, and about the share of
 // holes the setting's own figure names), rising with the setting to every hole from 54%. A
 // landscape with its own `pondShare` is already thinned above and is left alone.
 const pondKeep=!pondSite||bio.pondShare!=null||random(s.seed+':pond-keep:'+hole)()<POND_KEEP*s.water/35;
 // The hole's pond kind (step 8, generator 149): drawn once, on its own stream, so no other draw moves.
 const pondKind=pondSite&&par>3?random(s.seed+':pond-kind:'+hole):null,pondLarge=!!pondKind&&pondKind()<POND_LARGE,pondFormRng=random(s.seed+':pond-form:'+hole);
 // (A hole that does not keep them still runs every try and drops the pond at the end, so the
 // main stream's draws, and with them the hole's bunkers and trees, are the same either way.)
 for(let i=0;i<pondTries;i++){
  // Banks are anchored a fixed gap outside the fairway edge, so a larger pond
  // grows away from play rather than into it.
  // pondSize is a plain multiplier on both dimensions; its default of 120 leaves
  // the ranges the generator has always used.
  const pondScale=(s.pondSize??120)/120;
  let z=length*(.27+rng()*.46),rx=(18+rng()*34)*pondScale,rz=Math.min((32+rng()*70)*pondScale,length*.30),side=rng()<.5?-1:1;
  // HOW FAR INTO PLAY THE POND IS ALLOWED TO REACH.
  //
  // The bank is anchored outside the semi-rough, and `gap` could only ever push
  // it further out -- so a pond could never touch the corridor, let alone cross
  // it. That ruled out a shape golf actually uses: water carried off the tee.
  //
  // A POND MAY BITE INTO A FAIRWAY, BUT IT MAY NOT CROSS ONE. The first version
  // of this allowed both, and a pond that reaches the far side does not pinch a
  // hole into two landing areas -- it severs it, and the player is left walking
  // round water the routing never planned a way past. The bite is the part that
  // was actually wanted: the corridor narrows, the fairway is mown around the
  // water, and the line off the tee becomes worth thinking about.
  //
  // So the crossing branch is gone, and what is left is bounded rather than
  // capped: `reach` never exceeds 0.70 of the half width, and the shore is
  // measured inward from the SEMI-ROUGH edge, so the near bank cannot arrive at
  // the centreline for any value the random stream can produce -- whatever the
  // corridor happens to be doing at that station.
  //
  // The first setting of this was too timid to be worth having: at 0.12-0.37 it
  // reached past the fairway edge on 5% of ponds and never by more than 4.1 m,
  // which is a shore beside a fairway rather than water in play. The bite has
  // to be seen from the tee to change a decision.
  const bite=rng(),halfWay=fairwayWidth(fairwayGuide,z,0,side);
  const reachDraw=bite<.40?.25+rng()*.45:0;let reach=halfWay*reachDraw;
  const gapDraw=rng();let gap=-s.semiRough*.8-reach+gapDraw*(s.semiRough*.8+10);const phase=rng()*6.28,variation=[rng(),rng(),rng(),rng()];const minZ=fairwayStart+rz+8,maxZ=length-greenSize*1.5-rz;let sitePlace=null;
  // Where the old station had no room (a par 3, mostly) the try ended here, before its depth was
  // drawn; a sited pond then draws its depth from ':pond-site:', so the main stream keeps its count.
  const oldSkip=minZ>maxZ;if(oldSkip&&!pondSite)continue;if(!oldSkip)z=clamp(z,minZ,maxZ);
  // The old lens (siting reads it; the water is its form, below). A POND'S FORM (generator 151;
  // outline.js pondForm) takes three draws a try from ':pond-form:' (its own stream, so no other
  // draw moves).
  const form={bend:pondFormRng()*2-1,bay:pondFormRng(),bayAt:pondFormRng()*2-1};
  const banksAt=(z,side,rx,rz,gap)=>{const banks=[];for(let j=0;j<=256;j++){const u=j/256,zz=z+(u*2-1)*rz,k=Math.min(2,Math.floor(u*3)),t=smooth(u*3-k),size=rx*(.65+.65*(variation[k]*(1-t)+variation[k+1]*t)),edge=center(zz)+side*fairwayWidth(fairwayGuide,zz,s.semiRough,side);banks.push({x:edge+side*(gap+.75+size),rx:size});}return banks;};
  // A POND IN LOW GROUND (piece 6, part 4, step 6; generator 147). On a land-first course (the
  // hole handed the land read, `found.site`) the station and side drawn above are only the
  // fallback: the pond is sited where the land is low, in one of three places (Lohmann and
  // Rodgers 1987; the plan's 3.4): beside the approach, at a dogleg's corner (its inside), or
  // against a par 3's green. Each candidate is built in today's outline (the banks, anchored
  // outside the fairway's semi-rough), held to every keep-out below, and scored on the read alone
  // (no new height sampling): the water the read says would stand there (`pond`, x2) less its
  // height over the 40 m mean (`tpi40`), with a draw from ':pond-site:' (up to 0.5 m) to break
  // ties. Its long half-axis is laid the way the land falls more steeply over 12 m on the read's
  // height (a swap of rx and rz where today's lens allows: rz no more than 30% of the hole, rx
  // no more than its largest draw). The main stream's draws are all taken first, in their old
  // order, so the hole's other draws keep theirs. PLACED: the weights, 12 m, the stations.
  if(pondSite){
   const {read,origin:o,rot,own,others=[]}=found.site,co=Math.cos(rot),sn=Math.sin(rot);
   const at=(grid,x,z)=>sampleGrid(read,grid,o.x+x*co+z*sn,o.z-x*sn+z*co);
   const stations=[];
   if(par>3){
    for(const f of [.55,.65,.75])stations.push({z:length*f,place:'approach'});
    let bend=0,zc=0;for(let zz=length*.25;zz<=length*.75;zz+=5){const b=center(zz+20)-2*center(zz)+center(zz-20);if(Math.abs(b)>Math.abs(bend)){bend=b;zc=zz;}}
    if(Math.abs(bend)>1)stations.push({z:zc,place:'corner',side:Math.sign(bend)});
    // A CARRY TO THE GREEN: short of the green, on the side the line from an approach 130 yards
    // out cuts across (the inside of a late bend; either side on a straight finish), biting the
    // fairway to 0.95 of its half width (PLACED; a drawn bite stops at 0.7), its near bank just
    // short of the centre line, so the line of play stays dry (tests/land-first) while the shot in
    // from the centre, bent across it, plays over water; the far half is the dry way round. (1.15,
    // past the centre line, put water on Seaside's line of play.)
    const zs=length-130*.9144,zm=(zs+length)/2,off=(center(zs)+center(length))/2-center(zm);
    if(zs>fairwayStart)stations.push({z:(zm+length)/2,place:'green',side:Math.abs(off)>.5?Math.sign(off):0,bite:.95});
   }else stations.push({z:length-greenSize*.5,place:'green',near:true},{z:length-greenSize*1.5,place:'green',near:true});
   let best=null;
   for(const st of stations)for(const sd of st.side?[st.side]:[-1,1]){
    const tie=pondSite()*.5;
    // COURSE DIFFICULTY (difficulty.js): the carry short of the green is not offered on Beginner or
    // Casual. Passed over after its tie draw, so the stream's later draws do not move.
    if(st.bite&&s.tuned&&!s.tuned.carryStation)continue;
    // A carry's pond is held to 30 m each way along the hole (PLACED), so it fits between the
    // drive's landing (20 m clear) and the green.
    // It lies between the last landing core's far end (20 m clear) and the green, and is passed
    // over where that room is under 20 m long (PLACED).
    let crx=rx,crz=rz,zHi,cz;
    if(st.bite){const lo=Math.max(fairwayStart,...cores.map(t=>t.z+t.A))+POND_CLEAR,hi=length-greenSize*1.5;if(hi-lo<20)continue;crz=Math.min(rz,30*pondScale,(hi-lo)/2);zHi=hi-crz;cz=lo+crz;}
    else{zHi=st.near?length-crz*.35:length-greenSize*1.5-crz;cz=clamp(st.z,fairwayStart+crz+8,zHi);if(fairwayStart+crz+8>zHi)continue;}
    const cReach=fairwayWidth(fairwayGuide,cz,0,sd)*(st.bite??reachDraw),cGap=-s.semiRough*.8-cReach+(st.bite?0:gapDraw*(s.semiRough*.8+10));
    let b=banksAt(cz,sd,crx,crz,cGap);const cx=b[128].x;
    const gx=Math.abs(at(read.height,cx+12,cz)-at(read.height,cx-12,cz)),gz=Math.abs(at(read.height,cx,cz+12)-at(read.height,cx,cz-12));
    if(!st.bite&&(gx>gz)!==(crx>crz)){const t=crx;crx=Math.min(crz,52*pondScale);crz=Math.min(t,length*.30);const hi=st.near?length-crz*.35:length-greenSize*1.5-crz;if(fairwayStart+crz+8<=hi){cz=clamp(st.z,fairwayStart+crz+8,hi);b=banksAt(cz,sd,crx,crz,cGap);}else{crx=rx;crz=rz;}}
    const q={x:b[128].x,z:cz,rx:crx,rz:crz,banks:b};
    let ring=Array.from({length:64},(_,j)=>{const e=ovalRadius(q,j*Math.PI/32);return{x:q.x+e.x,z:q.z+e.z};});
    // Moved out from the landing cores as the fallback below is (the same 20 m, eight steps), and
    // scored a little worse for every metre it was moved (0.15 m a metre, PLACED).
    // So too from the green (its fringe and 5 m) and the tees (12 m), the refusals below: a pond
    // against a green stands beside it, with the other side dry.
    const gg={green,phase,greenSize,greenAspect,greenWave2,greenWave3,greenWave5,greenTurn,...greenFormFields},teeList=Object.values(tees);
    let pushed=0,clear=false;
    for(let k=0;k<8;k++){
     let short=0;for(const v of ring){for(const t of cores)short=Math.max(short,POND_CLEAR-outsideLandingCore(t,v.x,v.z));short=Math.max(short,s.fringe+5-greenDistance(gg,v.x,v.z));for(const t of teeList)short=Math.max(short,12-Math.hypot(v.x-t.x,v.z-t.z));}
     short=Math.round(short*1e3)/1e3;if(short<=0){clear=true;break;}
     const push=short+1;pushed+=push;q.x+=sd*push;for(const v of ring)v.x+=sd*push;
    }
    if(!clear)continue;
    if(own&&others.length&&ring.some((v,j)=>{if(j%4)return false;const X=o.x+v.x*co+v.z*sn,Z=o.z-v.x*sn+v.z*co,d=list=>{let m=Infinity;for(const c of list)m=Math.min(m,Math.hypot(X-c.x,Z-c.z)-c.r);return m;};return d(others)<d(own);}))continue;
    // A pond the shot in carries (the line from the centre 110, 130 or 150 yards out to the green's
    // centre crosses it) scores 1.5 m more (PLACED): a carry is one of the three places, and the
    // only one the read's low ground does not find by itself.
    const qs={...q,banks:b.map(v=>({x:v.x+sd*pushed,rx:v.rx}))};
    // The approach's place is found as challenge-spots.js `onLine` finds it: the station on the
    // centre line that far from the green in a straight line.
    const carry=par>3&&[110,130,150].some(y=>{let lo=-60,hi=length;for(let k=0;k<30;k++){const m=(lo+hi)/2;if(Math.hypot(center(m)-green.x,m-length)>y*.9144)lo=m;else hi=m;}const z0=(lo+hi)/2;if(z0<fairwayStart)return false;const x0=center(z0);for(let k=1;k<24;k++){const t=k/24,x=x0+(green.x-x0)*t,z=z0+(length-z0)*t;if(hazardMetric(x,z,qs)<1)return true;}return false;});
    const score=2*at(read.pond,q.x,q.z)-at(read.tpi40,q.x,q.z)-.15*pushed+(carry?1.5*(s.tuned?.carry??1):0)+tie;
    if(!best||score>best.score)best={score,z:cz,side:sd,rx:crx,rz:crz,reach:cReach,gap:cGap+pushed,place:carry?'carry':st.place};
   }
   // A LARGE POND ALONG THE FAIRWAY (piece 6, part 4, step 8; generator 149; the owner, 11
   // December 2026: "C: Bring back some large ponds along fairways as well"). On the hole's
   // ':pond-kind:' draw (POND_LARGE of the holes with a sited pond, never a par 3, never where the
   // sited pond is a carry to the green), the pond is instead the old lateral kind: today's lens
   // and banks anchored outside the semi-rough, at the size the main stream drew (not capped at
   // 30 m), its long axis along the hole. Tried at the drawn station, then 35, 50 and 65% along,
   // on both sides; held to the sited pond's keep-outs (the landing cores, green and tees, its own
   // hole's ground), its centre line dry along its length, and screened on the read for the world's
   // later refusals where the read can answer (a rim spread over 15 m, which shrinks a pond; a shelf
   // over 3 m above a landing within 40 m, which drops one). Scored lowest-lying on the read, the
   // mean of its middle and its two ends. None fits: the sited pond stands, as before. PLACED.
   let big=null;
   if(pondLarge&&!oldSkip&&best?.place!=='carry'){
    for(const zz of [z,length*.35,length*.5,length*.65])for(const sd of [-1,1]){
     const cz=clamp(zz,minZ,maxZ),cReach=fairwayWidth(fairwayGuide,cz,0,sd)*reachDraw,cGap=-s.semiRough*.8-cReach+gapDraw*(s.semiRough*.8+10);
     const b=banksAt(cz,sd,rx,rz,cGap),q={x:b[128].x,z:cz,rx,rz,banks:b},tie=pondKind()*.5;
     const ring=Array.from({length:64},(_,j)=>{const e=ovalRadius(q,j*Math.PI/32);return{x:q.x+e.x,z:q.z+e.z};});
     const gg={green,phase,greenSize,greenAspect,greenWave2,greenWave3,greenWave5,greenTurn,...greenFormFields},teeList=Object.values(tees);
     let pushed=0,clear=false;
     for(let k=0;k<8;k++){
      let short=0;for(const v of ring){for(const t of cores)short=Math.max(short,POND_CLEAR-outsideLandingCore(t,v.x,v.z));short=Math.max(short,s.fringe+5-greenDistance(gg,v.x,v.z));for(const t of teeList)short=Math.max(short,12-Math.hypot(v.x-t.x,v.z-t.z));}
      short=Math.round(short*1e3)/1e3;if(short<=0){clear=true;break;}
      const push=short+1;pushed+=push;q.x+=sd*push;for(const v of ring)v.x+=sd*push;
     }
     if(!clear)continue;
     if(own&&others.length&&ring.some((v,j)=>{if(j%4)return false;const X=o.x+v.x*co+v.z*sn,Z=o.z-v.x*sn+v.z*co,d=list=>{let m=Infinity;for(const c of list)m=Math.min(m,Math.hypot(X-c.x,Z-c.z)-c.r);return m;};return d(others)<d(own);}))continue;
     const qs={...q,banks:b.map(v=>({x:v.x+sd*pushed,rx:v.rx}))};
     let wet=false;for(let k=0;k<=16&&!wet;k++){const zk=cz+(k/8-1)*rz;wet=hazardMetric(center(zk),zk,qs)<1;}
     if(wet)continue;
     const hs=ring.filter((_,j)=>j%2===0).map(v=>at(read.height,v.x,v.z)).sort((a,c)=>a-c),target=hs[Math.floor(hs.length*.3)];
     if(hs[hs.length-1]-target>15)continue;
     if(cores.some(t=>target-at(read.height,t.x,t.z)>3&&ring.some(v=>outsideLandingCore(t,v.x,v.z)<=40)))continue;
     const low=(x,zp)=>2*at(read.pond,x,zp)-at(read.tpi40,x,zp);
     const score=(low(q.x,cz)+low(qs.banks[64].x,cz-rz/2)+low(qs.banks[192].x,cz+rz/2))/3-.15*pushed+tie;
     if(!big||score>big.score)big={score,z:cz,side:sd,rx,rz,reach:cReach,gap:cGap+pushed};
    }
   }
   if(big){({z,side,rx,rz,reach,gap}=big);sitePlace='lateral';}
   else if(best){({z,side,rx,rz,reach,gap}=best);sitePlace=best.place;}
  }
  if(oldSkip&&!sitePlace)continue;
  // The siting above, the push and the refusals below read the old lens (`lens`), so a pond is
  // sited, pushed and kept as at generator 150; the water is its form at the same place (generator
  // 151), and the push and the refusals read both, so the form never stands nearer a landing, a
  // green, a tee or another pond than the lens would have, nor is kept where the lens was not.
  // A narrow pond's shorter, wider shape (outline.js pondForm, generator 151) is kept only where
  // it stands no nearer a landing than the lens or the mild form did, and as clear of the green
  // and the tees as the refusals below ask (else the mild form stands, as before).
  const lensBanks=banksAt(z,side,rx,rz,gap);
  const lens={x:lensBanks[128].x,z,rx,rz,banks:lensBanks};
  const ringOf=o=>Array.from({length:64},(_,j)=>{const q=ovalRadius(o,j*Math.PI/32);return{x:o.x+q.x,z:o.z+q.z};});
  const coreGap=o=>{let near=Infinity;for(const v of ringOf(o))for(const t of cores)near=Math.min(near,outsideLandingCore(t,v.x,v.z));return near;};
  const greenGuide={green,phase,greenSize,greenAspect,greenWave2,greenWave3,greenWave5,greenTurn,...greenFormFields};
  let mildGap=null,mildWet=null;
  // Fairway water on a half-metre grid (the measure RESEARCH.md quotes for every pond).
  const fairwayWet=o=>{const R=Math.max(...o.banks.map(b=>Math.abs(b.x-o.x)+b.rx),o.rz)+1;let a=0;for(let x=o.x-R;x<=o.x+R;x+=.5)for(let zz=o.z-o.rz-1;zz<=o.z+o.rz+1;zz+=.5){if(!insideOval(x,zz,o))continue;const sd=Math.sign(x-center(zz))||1;if(Math.abs(x-center(zz))<fairwayWidth(fairwayGuide,zz,0,sd))a+=.25;}return a;};
  const accept=(c,m)=>{const o={x:c.banks[128].x,z:c.z,rz:c.rz,banks:c.banks},ring=ringOf(o);
   if(ring.some(q=>greenDistance(greenGuide,q.x,q.z)<s.fringe+5||Object.values(tees).some(t=>Math.hypot(q.x-t.x,q.z-t.z)<12)))return false;
   if(mildWet===null)mildWet=fairwayWet({x:m.banks[128].x,z:m.z,rz:m.rz,banks:m.banks});
   if(fairwayWet(o)>mildWet)return false;
   if(!cores.length)return true;
   if(mildGap===null)mildGap=Math.min(coreGap(lens),coreGap({x:m.banks[128].x,z:m.z,rz:m.rz,banks:m.banks}));
   return coreGap(o)>=mildGap-1e-6;};
  // THE CHALLENGE COURSE KEEPS ITS PONDS MILD (PLACED, 19 December 2026): every reshape draws a
  // narrow pond's near tip 1.5 to 5 m back from play, and on CHALLENGE-13's 2nd hole that took the
  // water out of every line *Over the water* is played on, so the challenge lost its only hole
  // (tests/challenge-spots). No guard on the lines kept it without refusing every reshape
  // (RESEARCH.md, *What the whole suite found after it*); moving the seed is the owner's question.
  const shaped=pondForm({z,rz,rx,side,gap,variation,form,accept,narrow:sitePlace!=='carry'&&s.seed!==CHALLENGE_SEED,anchor:zz=>center(zz)+side*fairwayWidth(fairwayGuide,zz,s.semiRough,side),edge:zz=>center(zz)+side*fairwayWidth(fairwayGuide,zz,0,side)}),banks=shaped.banks;
  const p={x:banks[128].x,z:shaped.z,rx,rz:shaped.rz,phase,banks,side,gap,depth:s.waterMin+(oldSkip?pondSite():rng())*(s.waterMax-s.waterMin)};
  if(sitePlace)p.place=sitePlace;
  p.reachX=Math.max(...banks.map(b=>Math.abs(b.x-p.x)+b.rx))+8;
  let boundary=[...ringOf(lens),...ringOf(p)];
  if(cores.length){
   const clear=POND_CLEAR;let ok=false;
   for(let k=0;k<8;k++){
    let near=Infinity;for(const v of boundary)for(const t of cores)near=Math.min(near,outsideLandingCore(t,v.x,v.z));
    near=Math.round(near*1e3)/1e3;
    if(near>=clear){ok=true;break;}
    const push=clear-near+1;p.gap+=push;p.x+=side*push;for(const b of p.banks)b.x+=side*push;lens.x+=side*push;
    boundary=boundary.map(v=>({x:v.x+side*push,z:v.z}));
   }
   if(!ok)continue;
  }
  if(boundary.some(q=>greenDistance(greenGuide,q.x,q.z)<s.fringe+5||Object.values(tees).some(t=>Math.hypot(q.x-t.x,q.z-t.z)<12)))continue;
  if(pondKeep&&!ponds.some(q=>boundary.some(v=>insideOval(v.x,v.z,q,5))||insideOval(q.x,q.z,p,5)))ponds.push(p);
 }
 // Greenside pockets are measured from the fringe, with an explicit turf gap.
 const bunkerTotal=Math.round(s.bunkerCount*(.3+rng()*.7)),greenShare=rng(),cluster=rng()*Math.PI*2,bunkerShapes=random(s.seed+':bunker-shape:'+hole);
 for(let i=0;i<bunkerTotal;i++){
  // A par three has no fairway to bunker, so every pocket guards the green. The
  // draw is still taken so the seeded stream keeps its shape.
  // A BUNKER'S FORM (piece 6, part 4, step 4; generator 146; bunker-form.js): the main stream's
  // draws are taken in their old order and number, the kind, size, turn, bend and depth from the
  // hole's own ':bunker-shape:' stream, six draws a bunker; a fairway bunker's offset is laid
  // after its form, from its own across half-axis.
  const roll=rng()<greenShare,greenSide=par===3||roll,rx=4.5+rng()*5.5,rz=5+rng()*9;let x,z,side=0,inFairway=false,uIn=0;
  if(greenSide){const a=cluster+(greenShare>.65?(rng()-.5)*2:rng()*Math.PI*2),gr=17*(1+.075*Math.sin(a*3+phase)+.045*Math.cos(a*5)),radius=gr+s.fringe+s.bunkerGap+Math.max(rx,rz)*1.08;x=green.x+Math.cos(a)*radius*1.17;z=length+Math.sin(a)*radius;}
  else{if(length-fairwayStart<65)continue;z=fairwayStart+18+rng()*Math.max(1,length-fairwayStart-55);side=rng()<.5?1:-1;inFairway=rng()*100<s.fairwayBunkers;if(inFairway)uIn=rng()-.5;x=center(z);}
  const b={x,z,rx,rz,phase:rng()*6.28,wave2:(rng()-.5)*.1,wave3:.025+rng()*.08,greenSide};
  // Same treatment as a green's outline, and for the same reason: the hazard
  // texture packs whatever the bunker carries, so scaling here keeps the sand a
  // player sees and the sand the ball lands in as one shape. The binary search
  // BELOW re-fits a green-side bunker after this, so a lumpier outline still
  // ends up the intended distance off the fringe rather than eating into it.
  {const even=spreadHarmonics([b.wave2,b.wave3],s.bunkerShape);
   const k=shapeGain(s.bunkerShape,BUNKER_SHAPE),sum=even.reduce((a,w)=>a+Math.abs(w),0);
   const use=sum>1e-6?Math.min(k,BUNKER_SHAPE.cap/sum):1;b.wave2=even[0]*use;b.wave3=even[1]*use;}
  // Turned to play: greenside, its long axis along the green's edge (square to the line from the
  // green's centre) and a crescent bent toward the green; a fairway bunker along the hole.
  {const dc=(center(z+1)-center(z-1))/2;
   bunkerForm(b,{mix:bio.bunkers,greenSide,turn:greenSide?Math.atan2(z-green.z,x-green.x)+Math.PI/2:Math.atan2(1,dc),greenDist:greenSide?Math.sqrt((x-green.x)**2+(z-green.z)**2):0,shape:s.bunkerShape,rand:bunkerShapes});
   if(!greenSide){const across=b.rz+Math.abs(b.bend??0)*hazardSpan(b)**2/2;x=center(z)+(inFairway?uIn*Math.max(0,width(z)-across)*.9:side*((side<0?leftWidth(z):rightWidth(z))+across+1+s.bunkerGap));b.x=x;}}
  const reach=outlineReach(b);
  if(greenSide){const a=Math.atan2(z-green.z,(x-green.x)/greenAspect),target=s.fringe+s.bunkerGap+.04;let lo=0,hi=90;for(let j=0;j<16;j++){const radius=(lo+hi)/2;b.x=green.x+Math.cos(a)*radius*greenAspect;b.z=green.z+Math.sin(a)*radius;let gap=Infinity;for(let k=0;k<64;k++){const q=ovalRadius(b,k*Math.PI/32);gap=Math.min(gap,greenDistance({green,phase,greenSize,greenAspect,greenWave2,greenWave3,greenWave5,greenTurn,...greenFormFields},b.x+q.x,b.z+q.z));}if(gap<target)lo=radius;else hi=radius;}const radius=hi;b.x=green.x+Math.cos(a)*radius*greenAspect;b.z=green.z+Math.sin(a)*radius;x=b.x;z=b.z;}if(!Object.values(tees).some(t=>Math.hypot(t.x-x,t.z-z)<reach+11)&&!ponds.some(p=>insideOval(x,z,p,reach+3))&&!bunkers.some(p=>insideOval(x,z,p,reach+2)))bunkers.push(b);
 }
 let routeLength=0;for(let z=0;z<length;z+=1){const next=Math.min(length,z+1);routeLength+=Math.hypot(center(next)-center(z),next-z);}

 const h={greenSize,greenAspect,greenWave2,greenWave3,greenWave5,greenTurn,greenFront,greenKind,greenWave4,greenArc,greenBayAngle,greenBayDepth,leftEdge,rightEdge,fairwayStart,mowStart,tees,turnFraction,routeLength,settings:s,bio,par,length,tee,green,bounds,center,width:z=>Math.max(leftWidth(z),rightWidth(z)),leftWidth,rightWidth,ponds,bunkers,seed:s.seed,hole,phase,doglegAngle:angle,turns};
 if(found){h.teeBase=found.teeBase;h.greenBase=found.greenBase;h.patches=found.patches;h.forced=found.forced;if(par3Mow)h.par3Mow=par3Mow;}
 // A PAR 3 WITH NO FAIRWAY ('none'): its turf starts at the front of the green's collar on the
 // centre line (the fringe's outer edge), so everything that reads `mowStart` as "where the turf
 // starts" -- the tee strip in `turfMask`, the tee siting's room, `teeAim`, the carry's fade, the
 // maps -- runs from the tees to the green itself; `fairwayWidth` is 0 along all of it. Found by
 // halving between the forward tee (outside) and the green's centre (inside), to a millimetre,
 // with `greenGap` (no Math.hypot: the start is read by yes/no rules downstream).
 // `greenGrow`: how much bigger the green was made (1 on every other hole).
 if(par3Mow==='none'){
  h.greenGrow=greenGrow;
  let lo=frontTee,hi=length;
  for(let i=0;i<40;i++){const m=(lo+hi)/2;if(greenGap(h,center(m),m)>s.fringe)lo=m;else hi=m;}
  h.mowStart=Math.round(lo*1e3)/1e3;
 }
 h.toWorld=p=>({...p});h.toLocal=p=>({...p});h.rotation=0;
 // The cup, cut from the green's own contours. It needs the shape and the phase,
 // both of which are on h by now, and nothing from the wider world.
 // Its own stream of numbers, not the course's. Drawing from the shared one
 // would shift every tree, bunker and stream generated after it, so adding hole
 // locations would have quietly rebuilt every existing seed's landscape.
 h.pin=choosePin(h,hole,random(`${s.seed}-pin-${hole}`));
 h.surface=(x,z)=>localSurface(h,x,z);
 h.height=(x,z)=>s.elevation/100*(22*Math.sin(z/130)+12*Math.sin(x/100+z/170));
 h.trees=[];const count=Math.round(s.trees*(bio.treeKind==='shrub'?.25:bio.treeKind==='cactus'?.5:2.2));
 for(let i=0;i<count*3&&h.trees.length<count;i++){const z=-25+rng()*(length+70),x=(rng()-.5)*215;if(h.surface(x,z)!=='rough'||Math.abs(x-center(z))<width(z)+s.semiRough+13||Math.hypot(x-green.x,z-green.z)<31+s.fringe+s.semiRough||Math.hypot(x,z)<22)continue;const small=bio.treeKind==='shrub';h.trees.push({x,z,y:h.height(x,z),h:small?1+rng()*2:bio.canopy.min+rng()*bio.canopy.range,r:small?1+rng():3+rng()*4,shade:rng()});}
 return h;
}
// A pond built the way Classic builds one -- banks anchored a gap outside the
// fairway edge, sampled down its length -- but at a place and side the
// architect chose, with the bite it asked for. Null when it would touch the
// green, a tee or another pond (the same refusals as Classic's).
function pondAt({guide,center,z,side,rx,rz,reach,phase,variation,gapRand,depthRand,greenGuide,tees,ponds,fairwayStart,length,greenSize,s}){
 const minZ=fairwayStart+rz+8,maxZ=length-greenSize*1.5-rz;if(minZ>maxZ)return null;z=clamp(z,minZ,maxZ);
 const halfWay=fairwayWidth(guide,z,0,side),bite=halfWay*clamp(reach,0,.7);
 const gap=-s.semiRough*.8-bite+gapRand*4,banks=[];
 for(let j=0;j<=256;j++){const u=j/256,zz=z+(u*2-1)*rz,k=Math.min(2,Math.floor(u*3)),t=smooth(u*3-k),size=rx*(.65+.65*(variation[k]*(1-t)+variation[k+1]*t)),edge=center(zz)+side*fairwayWidth(guide,zz,s.semiRough,side);banks.push({x:edge+side*(gap+.75+size),rx:size});}
 const p={x:banks[128].x,z,rx,rz,phase,banks,side,gap,depth:s.waterMin+depthRand*(s.waterMax-s.waterMin)};
 p.reachX=Math.max(...banks.map(b=>Math.abs(b.x-p.x)+b.rx))+8;
 const boundary=Array.from({length:64},(_,j)=>{const q=ovalRadius(p,j*Math.PI/32);return{x:p.x+q.x,z:p.z+q.z};});
 if(boundary.some(q=>greenDistance(greenGuide,q.x,q.z)<s.fringe+5||Object.values(tees).some(t=>Math.hypot(q.x-t.x,q.z-t.z)<12)))return null;
 if(ponds.some(q=>boundary.some(v=>insideOval(v.x,v.z,q,5))||insideOval(q.x,q.z,p,5)))return null;
 return p;
}
// Tee pad half-extents and the maintained collar around them. A pad on its own
// reads as an oval dropped into scrub: the collar is what makes it look like
// ground somebody mows. The ground shader in ground.js paints both from these
// same numbers, so the painted surface and the classified lie cannot drift.
// A TEE IS A RECTANGLE WITH ROUNDED CORNERS, NOT AN OVAL.
//
// An oval is what the code happened to have -- ponds and bunkers are ovals --
// and it never looked like a tee, which is mown in straight lines by a machine
// that turns at the corners. Owner's call, and it costs nothing: the rounded
// box below is a proper signed distance in METRES, so the shoulder that falls
// away from a pad gets simpler rather than harder. The oval version had to
// normalise into the ellipse and convert back along the ray to recover a
// distance at all.
//
// Sizes uniformly smaller with it. The mown collar was 20 by 27 metres, which
// is most of why three tees on one hole read as a single green blob and why a
// quarter of consecutive pairs sat within 1.5 m of each other sideways.
// SHORTER DOWN THE LINE OF PLAY THAN IT WAS. 9 m long became 7.2, on the
// owner's call. Measured, it is not what makes a tee shot blind -- see
// RESEARCH -- but it is half of what took the ground within 40 m of a tee out
// of the sight line on 6 of the 8 shots where it was in it, and a 9 m pad on a
// 6 m width reads long.
// A LAND-FIRST PAR 3'S FAIRWAY (piece 6, part 1, step 9; generator 110; generateCourse). The owner,
// 6 December 2026: par 3s "just look like little nubs ... many times they have full length
// fairways", and "we can also have no fairway at all with a bigger green right?". Drawn per hole
// from ':par3:': no fairway and a bigger green `none` of the time, an apron (the old approach)
// `apron`, a fairway from midway `half`, one from just ahead of the forward tee `full`. A full
// start is `ahead` plus up to `spread` m past the forward tee (it leaves the forward pad its room:
// the tee siting's `frontLimit` keeps a pad TEE_PAD.z + 10 m short of mown turf, so it may still
// slide 6.4 m or more forward); half is midway between full and the apron; a hole where its start
// gains under `minGain` m on the apron's is built (and recorded) as an apron. A half or full
// fairway is cut at `width` of the setting's fairway width. A none hole's green is `green` times
// its drawn size on each axis (1.69 times the area); `layoutCourse` builds it as an apron instead
// when that green, with its fringe, semi-rough and `room` m more, would reach another hole's
// maintained ground or water or leave the property (`bigGreenFits`). Every number PLACED
// (RESEARCH, *Par 3 fairways of varied length*).
export const P3_MOW={none:.20,apron:.25,half:.25,full:.30,ahead:20,spread:10,minGain:10,width:.8,green:1.3,room:6};
export const TEE_PAD={x:3,z:3.6},TEE_ROUND=1.1,TEE_APRON_SCALE=1.45;
// Six inches, which is where a marker stands relative to the mown edge. They
// were set at 4 m either side of a pad 3 m wide, so both markers stood a metre
// OFF the tee they mark.
export const TEE_MARKER_INSET=.1524;
export const TEE_APRON={x:TEE_PAD.x*TEE_APRON_SCALE,z:TEE_PAD.z*TEE_APRON_SCALE};
// A TEE COMPLEX'S MOWN COLLAR IS A FIXED WIDTH ALL ROUND (piece 6, part 3, step 3; generator 140):
// the owner, on the work page, 9 December 2026: "B: A fixed narrow collar all round every tee".
// Until then it was TEE_APRON_SCALE (1.45) times the pad, which on a 60 m runway tee is a collar
// 13 m deep at its ends. TEE_COLLAR m past the pad's edge, the corner `r + TEE_COLLAR`. PLACED:
// 2.5 m. An old pad (`own` false: the driving range's mats, a built course's tees) keeps its
// 1.45 times, to the bit. Every reader of a collar asks `collarOf` (a `teePad`, or any record with
// `own`, `hx`, `rz` and `r`): the siting, the lie, the paint, the shaping, the planting, the map.
export const TEE_COLLAR=2.5;
export function collarOf(p){
 return p.own?{hx:p.hx+TEE_COLLAR,rz:p.rz+TEE_COLLAR,r:p.r+TEE_COLLAR}
  :{hx:p.hx*TEE_APRON_SCALE,rz:p.rz*TEE_APRON_SCALE,r:p.r*TEE_APRON_SCALE};
}
// The middle of the fairway, which is not the centre line it is drawn around:
// the two edges vary independently, so where one side runs wider the playable
// middle sits several metres off that line. Stub holes in tests carry a centre
// line and no edges, and fall back to it.
export function fairwayMiddle(h,z){
 const c=h.center(z);
 if(!h.leftWidth||!h.rightWidth)return c;
 const left=fairwayWidth(h,z,0,-1),right=fairwayWidth(h,z,0,1);
 return left+right>0?c+(right-left)/2:c;
}
// WHERE A TEE IS SQUARED UP: as far down the hole as you can see in a
// straight line.
//
// Walk out along the middle of the fairway and stop where the straight line
// from this tee would start leaving the mown corridor. That is the dogleg
// corner where there is one and the landing area where there is not, which is
// where a player aims in both cases.
//
// Four simpler rules were measured first, over 810 tees on ordinary courses
// and 324 on deliberately dogleg-heavy ones. Each fails at one end or the
// other, and the two ends pull against each other:
//
//   20 yards ahead   median turn 44 degrees, two thirds of tees over 30. With
//                    tees sited a median 18 m off the centre line, aiming 18 m
//                    ahead is a 45 degree turn by arithmetic, not by taste.
//   the green        tidiest angles of all, and 40 of 324 tees on a dogleg
//                    course squared to a line leaving the fairway by over 25 m.
//                    Pointing at the pin points you into the trees.
//   fairway midpoint good lines on doglegs, but a bad tail elsewhere -- one tee
//                    turned 78 degrees, because on a short hole the midpoint
//                    can be nearly beside the tee.
//   landing area     good angles, 11 of 324 still straying past the corner.
//
// This one: median turn 7 degrees, 6 tees of 810 past 30, and ZERO lines
// straying badly on a dogleg course. It is the only candidate that is not
// trading one against the other.
export const TEE_AIM_MIN=55,TEE_AIM_FAR=250*.9144,TEE_AIM_SLACK=18;
// Where a shot from here is headed: the middle of the corridor, walked `range`
// metres along it so the answer follows a dogleg instead of cutting the corner.
// Runs past the end of the hole, or already on the green, and it is the pin.
export function fairwayAim(h,p,range){
 if(h.surface(p.x,p.z)==='green')return {...h.pin};
 let z=Math.max(0,p.z),remaining=Math.max(20,range),last={x:fairwayMiddle(h,z),z};
 while(z<h.length&&remaining>0){const nextZ=Math.min(h.length,z+2),next={x:fairwayMiddle(h,nextZ),z:nextZ};remaining-=Math.hypot(next.x-last.x,next.z-last.z);last=next;z=nextZ;}
 return z>=h.length?{...h.pin}:last;
}
// THE LAUNCH CORRIDOR: the one piece of ground a tee shot is entitled to.
//
// Measured before this existed: 29 of 648 tee shots (4.5%) had a trunk on the
// straight line to the fairway, the close ones 8 to 20 m off the tee. The only
// rule world trees obeyed was "at least 10 m outside a corridor", and beside a
// tee that is a tree in your face. (There was a 22 m no-tree bubble, but it sat
// in the per-hole tree list -- which nothing reads -- centred on hole-local
// origin while the tees stand 11 to 85 m away from it.)
//
// IT IS A WEDGE, NOT A BUBBLE, AND IT ONLY LOOKS FORWARD. Trees beside and
// behind a tee are wanted: they give the tee box something to sit in and they
// break up the basin the terracing leaves around a pad. So the keep-out starts
// at the tee, points where the tee points, and everything off to the side or
// behind it is left alone.
//
// It widens with distance the way a miss does, off a floor that keeps the first
// few metres clear regardless. LENGTH stops where the ball is well up and a
// trunk stops mattering; past that the corridor rules already apply.
// `apex` is the nominal shot's peak as a share of its carry, so a 210 m drive
// tops out near 30 m and a 150 m par-three shot proportionally lower.
// The siting rules for a specimen, exported so the tests assert against the
// numbers the generator actually uses.
//   gap       open short grass left on one side, so there is always a route
//   greenKeep how far back from the putting surface it stays
//   minHalf   the narrowest corridor that gets one at all
//   standoff  how far from a tee it must stand: inside this there is nothing a
//             player can do about it, which is the original complaint
// THE GREEN SURROUND: open where the shot comes in, closed behind and beside.
//
// Greens had the same moat as tees and worse -- 0% of course tree density inside
// 20 m, 10% out to 35 m, then a ring of 160-179% beyond it. But a green is not a
// tee: the clearance there is doing real work, because an approach has to have
// somewhere to land. Closing one in on every side changes how the hole plays,
// not just how it looks.
//
// So the keep-out is ASYMMETRIC. The approach -- the arc facing back down the
// fairway, where the shot comes from -- keeps its full clearance at every
// setting of the slider. Everything else, the back and the flanks, is what
// `greenTrees` moves: at 0 the trees stand off as far as they ever did, at 100
// they come in close to the collar.
export const GREEN={
 // Half-angle of the protected approach arc, measured off the line back down
 // the hole. Wide enough to cover a shot coming in from either side of the
 // fairway rather than only from dead centre.
 arc:62*Math.PI/180,
 open:46,          // clearance on the approach side, whatever the slider says
 far:40, near:24,  // back and flanks, at slider 0 and slider 100
 zone:90,          // how far out this rule replaces the ordinary corridor gate
 ramp:20,          // metres over which acceptance climbs once past the keep-out
};
// Every green with the direction its approach comes FROM, in world space.
// NOT `greenGuards` -- that name is already taken inside generateWorld by the
// tee-shoulder guard, and using it here silently shadowed this one.
export function greenApproaches(holes){
 const out=[];
 for(const h of holes||[]){
  const g=h.worldGreen;
  // A point back down the middle of the hole: that is where a shot comes from,
  // and on a dogleg it is not the same as the straight line from the tee.
  const backZ=Math.max(0,h.length-70);
  const back=h.toWorld({x:h.center(backZ),z:backZ});
  const dx=back.x-g.x,dz=back.z-g.z,len=Math.hypot(dx,dz)||1;
  // `grow`: how much further a bigger green (a no-fairway par 3, generator 110) reaches than the
  // drawn one at its widest, added to every keep-out round it; 0 on every other green.
  const grow=h.greenGrow>1?(h.greenGrow-1)/h.greenGrow*h.greenSize*Math.max(1,h.greenAspect??1):0;
  out.push({x:g.x,z:g.z,dx:dx/len,dz:dz/len,grow});
 }
 return out;
}
// How far a tree must stand off this green here, or 0 if it is out of range.
export function greenKeepOut(guards,x,z,closeness){
 let worst=0;
 for(const g of guards){
  const lx=x-g.x,lz=z-g.z,d=Math.hypot(lx,lz);
  if(d>GREEN.zone||d<1e-6)continue;
  // Angle off the approach direction: 0 means straight back down the fairway.
  const cos=(lx*g.dx+lz*g.dz)/d;
  const open=cos>=Math.cos(GREEN.arc);
  const keep=(open?GREEN.open:GREEN.far+(GREEN.near-GREEN.far)*clamp(closeness,0,1))+(g.grow||0);
  if(keep>worst)worst=keep;
 }
 return worst;
}
// THE TEE FAN: one combined cone for the whole tee complex.
//
// The shot test is per tee and stays that way -- each tee plays its own line.
// But a tree can sit outside the back tee's own wedge and still stand squarely
// in what you SEE from it, because the three tees are staggered and can be
// ninety metres apart across the hole. Judging each tee alone leaves the ground
// between them plantable, and that ground is directly down the view from the
// back of the complex.
//
// So planting is refused anywhere inside the convex hull of all three tees'
// wedges: trees go BEHIND the complex or outside the widest tee on each side,
// and nowhere in front of it. Unlike the shot test this ignores height, because
// a tree the ball flies over still blocks the view of where it is going.
const FAN_NEAR=10, FAN_ANGLE=9*Math.PI/180, FAN_LENGTH=200;
// Monotone chain. Tiny input -- twelve points per hole -- so clarity wins.
function hull(pts){
 const p=[...pts].sort((a,b)=>a.x-b.x||a.z-b.z);
 if(p.length<3)return p;
 const cross=(o,a,b)=>(a.x-o.x)*(b.z-o.z)-(a.z-o.z)*(b.x-o.x);
 const half=src=>{const out=[];for(const q of src){while(out.length>1&&cross(out[out.length-2],out[out.length-1],q)<=0)out.pop();out.push(q);}out.pop();return out;};
 return [...half(p),...half([...p].reverse())];
}
export function teeFans(holes){
 const fans=[];
 for(const h of holes||[]){
  const pts=[];
  for(const tee of Object.values(h.tees||{})){
   const aim=fairwayAim(h,tee,LAUNCH.reach);
   const from=h.toWorld(tee),to=h.toWorld(aim);
   const dx=to.x-from.x,dz=to.z-from.z,len=Math.hypot(dx,dz)||1;
   const ux=dx/len,uz=dz/len,px=-uz,pz=ux;
   const endW=FAN_NEAR+FAN_LENGTH*Math.tan(FAN_ANGLE);
   pts.push({x:from.x+px*FAN_NEAR,z:from.z+pz*FAN_NEAR},{x:from.x-px*FAN_NEAR,z:from.z-pz*FAN_NEAR});
   pts.push({x:from.x+ux*FAN_LENGTH+px*endW,z:from.z+uz*FAN_LENGTH+pz*endW},
            {x:from.x+ux*FAN_LENGTH-px*endW,z:from.z+uz*FAN_LENGTH-pz*endW});
  }
  if(pts.length>=3)fans.push(hull(pts));
 }
 return fans;
}
// `pad` is how far OUTSIDE the fan still counts as in it, in metres, so a thing
// with a body can be tested by its edge rather than by its centre. The cross
// product is divided by the edge length to turn it into a distance -- left as a
// raw cross it is an area, and a pad added to that would mean a different number
// of metres on every edge of the hull.
export function inTeeFan(fans,x,z,pad=0){
 for(const poly of fans){
  let inside=true;
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length];
   const ex=b.x-a.x,ez=b.z-a.z,len=Math.hypot(ex,ez)||1;
   if((ex*(z-a.z)-ez*(x-a.x))/len<-pad){inside=false;break;}
  }
  if(inside)return true;
 }
 return false;
}
// A TREE LINE THINS OUT; IT DOES NOT STOP DEAD.
//
// Planting obeyed one hard rule -- at least 10 m outside any corridor -- and a
// cliff produces two artefacts at once. Measured around tee boxes: density in
// the first 25 m ran at 18-50% of the course average, and around greens 0% at
// 20 m with a RING of 160-179% further out, because every candidate the rule
// refused was pushed outward and bunched at the boundary. Together that reads
// as a clear-cut with a wall of trees round it, which is what it is.
//
// So the edge is a ramp: nothing at all below `floor`, then acceptance climbing
// to certainty by `soft`. Candidates near the edge are sometimes KEPT rather
// than all shoved out, which is what removes the bare moat and the pile-up in
// the same move.
//
// AROUND A TEE THE RAMP IS MUCH TIGHTER, and that is only safe because of the
// launch corridor. The blanket 10 m used to be what kept a tee shot clear; now
// `blocksLaunch` does that exactly, pointing where the shot actually goes, so
// the blanket is free to stop being a moat. Trees come right up to the mown
// apron behind and beside a pad, where they frame the box instead of standing
// back from it in a ring.
//
// Ground cover has no trunk and cannot block anything, so it runs closest of all.
// NEAR A TEE THE CORRIDOR-DISTANCE GATE GOES ENTIRELY, and it has to: measured,
// 71.5% of the ground in a 3-20 m ring around a tee sits within 2 m of a
// corridor by that rule while the SURFACE classifier calls it rough. The two
// disagree there, because the corridor envelope is wider than the mown turf at
// a hole's start. Any floor at all on `n.d` therefore bans most of the tee
// surround, which is precisely the clear-cut being complained about.
//
// What keeps it safe is that two other rules already do the real work: nothing
// may stand on mown turf, and nothing may stand in the launch corridor. Trees
// grow right up to the apron behind and beside the pad, and not in front of it
// (on a land-first course, a crown's width short of it: `crowdsTee`, below).
// THE TEE RAMP IS A SHARE OF THE HOLE'S OWN WIDTH, NOT A NUMBER OF METRES.
//
// `teeFloor` was -20 m flat, and the quantity it is compared against scales with
// the fairway: `n.d` is the distance outside the corridor ENVELOPE, so a wider
// hole pushes the ground near its tee further negative. Measured across the
// width slider, the tee surround held at the 38 m default and collapsed at the
// top of the range -- 40% of course density on midwest and 26% on pnw at 92 m,
// worse than the clear-cut this work started from. A fixed floor cannot track a
// corridor that doubles in width.
//
// So the floor is `teeSpan` times the corridor's half-width at the tee, which
// holds the same shape of surround whatever the hole is doing. `teeFloorMin`
// keeps a sensible floor on the narrowest holes, where half of very little is
// not enough room for anything.
export const EDGE={floor:5,soft:18,teeSpan:-3,teeFloorMin:-20,teeSoft:5,teeZone:45};
// THE TEE FRAME (piece 6, step 9; land first only): beside every candidate of
// the open scatter, `share` more drawn between the apron's clearance and
// `reach` m of a tee (trees only), so a tee's surround is offered about
// (1 + share) times the scatter's candidates there. `reach` 20 m is the ring
// tests/tee-corridor.test.mjs measures; `share` 2 brought Parkland's tee
// surround from 43-61% of course density to 70-105% (0.8 left two seeds under
// 60%, 1.5 a mean of 78%). Both PLACED (RESEARCH, *The tee frame*).
export const TEE_FRAME={share:2,reach:20};
// A crown keeps off a tee's pad and apron: no trunk nearer a tee's centre than
// the apron's half-diagonal plus the crown's radius -- a circle round the
// apron, so the rule is a little wider than the apron in front and behind.
// Land first only (course.js's scatter and redwood rings).
// A COMPLEX'S PAD (generator 138) is up to 60 m long, so a circle round its marker no longer holds
// a crown off it: a corridor that carries its pad (`launchCorridors`, `c.pad`) keeps a crown
// `TEE_CROWN_MARGIN` m off the pad's own mown collar, measured as the paint has it. PLACED: 0.5 m
// (at 1 m Parkland's tee surround read 60% of its course's density, at tests/tee-corridor's line).
export const TEE_CROWN_CLEAR=Math.hypot(TEE_APRON.x,TEE_APRON.z),TEE_CROWN_MARGIN=.5;
export function crowdsTee(corridors,x,z,crown=0){
 for(const c of corridors){
  const p=c.pad;
  if(p){
   const dx=x-p.x,dz=z-p.z;
   if(Math.abs(dx)>p.reach+crown||Math.abs(dz)>p.reach+crown)continue;
   if(teeBox(dx*p.az-dz*p.ax,dx*p.ax+dz*p.az,p.hx,p.hz,p.r)<TEE_CROWN_MARGIN+crown)return true;
  }else if(Math.hypot(c.x-x,c.z-z)<TEE_CROWN_CLEAR+crown)return true;
 }
 return false;
}
export const FEATURE={gap:13,greenKeep:75,minHalf:15,standoff:130};
export const LAUNCH={near:8,angle:9*Math.PI/180,reach:210,apexShare:30/210};
// Every tee of every hole, as a world-space ray. Built once and reused: the
// alternative is asking each of ~18,000 candidate trees to work out which hole
// it might be in front of.
export function launchCorridors(holes,groundAt){
 const out=[];
 for(const h of holes||[]){
  for(const tee of Object.values(h.tees||{})){
   // NOT teeAim. That is the bearing the tee PAD is squared to and it looks
   // only ~60 m ahead; measured on one hole it pointed 35 degrees away from
   // where the ball goes, and the wedge missed an oak 20 m off the tee sitting
   // 0.7 m off the played line. The corridor follows the shot.
   const aim=fairwayAim(h,tee,LAUNCH.reach);
   const from=h.toWorld(tee),to=h.toWorld(aim);
   const dx=to.x-from.x,dz=to.z-from.z,len=Math.hypot(dx,dz)||1;
   // The carry is the distance to that target, not a constant: a par three is
   // played to the green, and a shot that stops at the green must not be
   // credited with clearing ground beyond it.
   // `aimY` is the ground at the target, which the view test sights to.
   // The complex pad it stands on, in the world (generator 138; `crowdsTee`): its centre, its
   // axis, its collar's half-extents and corner, and a reach to rule it out by.
   const pp=teePad(tee)??(tee.on?teePad(h.tees[tee.on]):null);
   let pad=null;
   if(pp?.own){
    const c=h.toWorld({x:pp.x,z:pp.z}),e=h.toWorld({x:pp.x+pp.ux,z:pp.z+pp.uz}),k=collarOf(pp);
    pad={x:c.x,z:c.z,ax:e.x-c.x,az:e.z-c.z,hx:k.hx,hz:k.rz,r:k.r,reach:Math.sqrt(k.hx*k.hx+k.rz*k.rz)+TEE_CROWN_MARGIN};
   }
   out.push({x:from.x,z:from.z,dx:dx/len,dz:dz/len,carry:len,
    groundY:groundAt?groundAt(from.x,from.z):0,aimY:groundAt?groundAt(to.x,to.z):0,pad});
  }
 }
 return out;
}
// Would a tee shot pass THROUGH something standing here, between baseY and topY?
//
// A fixed-length wedge was the first attempt and it is the wrong shape. At 90 m
// it let a fir through at 118 m on a redwood hole, where the ball is still only
// thirty metres up and the tree is eighty; lengthening it instead would have
// thrown away short trees far down the hole that nothing could ever hit. Asking
// about the actual height handles both ends, and it is the same question the
// acceptance test asks, which is the point.
// `within` limits how far down the shot the question is asked. Scatter planting
// gets the whole carry: a trunk anywhere on the line is an accident. A SPECIMEN
// gets only the near stretch, because a feature tree standing in the middle of
// the fairway at 180 m is not an accident -- it is the hole, and you play to the
// side of it. What makes that fair is the gap beside it, not an empty centre.
export function blocksLaunch(corridors,x,z,baseY,topY,pad=0,within=Infinity){
 for(const c of corridors){
  const lx=x-c.x,lz=z-c.z;
  const along=lx*c.dx+lz*c.dz;
  if(along<0||along>Math.min(c.carry,within))continue;
  const off=Math.abs(lx*c.dz-lz*c.dx);
  if(off>Math.max(LAUNCH.near,along*Math.tan(LAUNCH.angle))+pad)continue;
  const s=along/c.carry;
  const y=c.groundY+4*(c.carry*LAUNCH.apexShare)*s*(1-s);
  if(y>=baseY&&y<=topY)return true;
 }
 return false;
}
// WOULD SOMETHING STANDING HERE HIDE THE LANDING AREA FROM A TEE?
//
// `blocksLaunch` asks whether the BALL meets a thing, and near a tee the ball
// is already ten metres up, so a bush or a house fifteen metres out passes it
// while standing squarely in what the golfer sees. The tee fan answers the view
// question for trees by refusing them outright, whatever their height. That is
// too blunt for things often lower than the eye -- ankle-high cover in front
// of a tee is wanted -- so this asks the real question: inside a tee's forward
// view (the fan's own wedge, per tee), does the top rise above the line from
// the golfer's eye to the ground at the target? `pad` is the body's
// half-width, so a thing is judged by its edge rather than its centre.
// Added 12 October 2026 for bushes and houses (the owner: "bushes and houses
// sit in front of tees and block the view").
export function blocksView(corridors,x,z,topY,pad=0){
 for(const c of corridors){
  const lx=x-c.x,lz=z-c.z,along=lx*c.dx+lz*c.dz;
  if(along<0||along>c.carry)continue;
  const off=Math.abs(lx*c.dz-lz*c.dx);
  if(off>FAN_NEAR+along*Math.tan(FAN_ANGLE)+pad)continue;
  const eye=c.groundY+TEE_EYE,s=along/c.carry;
  if(topY>eye+((c.aimY??c.groundY)-eye)*s)return true;
 }
 return false;
}
export function teeAim(h,tee){
 if(!tee){
  // No tee given: the hole's own answer, a little inside where mown turf
  // starts, since a corridor is capped to nothing at its very edge.
  const start=h.mowStart??h.fairwayStart??22,z=Math.min(h.length,start+14);
  return {x:fairwayMiddle(h,z),z};
 }
 const far=h.par===3?h.length:Math.min(h.length-30,tee.z+TEE_AIM_FAR);
 const near=Math.min(far,tee.z+TEE_AIM_MIN);
 let best={x:fairwayMiddle(h,near),z:near};
 for(let z=near+8;z<=far;z+=8){
  const a={x:fairwayMiddle(h,z),z},dx=a.x-tee.x,dz=a.z-tee.z,len=Math.hypot(dx,dz)||1;
  let clear=true;
  for(let d=20;d<len&&clear;d+=6){
   const u=d/len,x=tee.x+dx*u,zz=tee.z+dz*u,c=h.center(zz);
   const half=fairwayWidth(h,zz,0,Math.sign(x-c)||1);
   if(half&&Math.abs(x-c)-half>TEE_AIM_SLACK)clear=false;
  }
  if(!clear)break;
  best=a;
 }
 return best;
}
// Distance from the centre of a rounded box, negative inside. One definition,
// used by the lie, the paint, the shaping, the siting and the measurements --
// five places that have to agree about where a tee is.
export function teeBox(dx,dz,hx,hz,r){
 const qx=Math.abs(dx)-(hx-r),qz=Math.abs(dz)-(hz-r);
 return Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-r;
}
// How much a clear shot is worth against flat ground when picking a tee site.
// How much a clear shot is worth against flat ground when picking a tee site.
// Swept: at 1.6 a fifth more pads had to be RAISED to see over what was in
// front of them, and there were half again as many blind shots. Past 10 it
// stops buying anything and only picks rougher ground.
const TEE_SEE=10;
// The biggest height difference two neighbouring pads may have and still be
// levelled into one platform.
const TEE_MERGE=1.2;
// How far apart across the hole two consecutive tees would like to sit.
const TEE_STAGGER=10;
// How hard the siting pushes a tee out of line with the ones already placed.
// Swept against the measurement rather than chosen: see RESEARCH.
const TEE_STAGGER_W=5;
// HOW MUCH OF THE SHOULDER IS TAKEN OFF DIRECTLY IN FRONT OF A TEE.
//
// The shoulder was isotropic: the same reach in every direction, so the bank
// that makes a tee read as built when you see it from the side is also a long
// gentle slope sitting between you and the fairway when you stand on it. Those
// two want opposite things, and only one of them is in shot while you play.
//
// 0 is the old behaviour. 0.5 halves the reach straight ahead and therefore
// doubles the steepness there, tapering to nothing at the sides so the bank
// behind and beside the pad -- the part you actually look at -- is untouched.
const TEE_FRONT_FALL=0.35;
// BENCHED, NOT LIFTED (piece 6, part 3, step 3; generator 140). The owner, 6 December 2026: "our
// tees can also sometimes end up on massive hills. I think they need a complete re work". A tee
// complex's pad (`own`) stands at its collar's median ground (cut equals fill), its surface falling
// TEE_FALL the way the land falls (or as much as the land falls, if less), and the sight lift
// stops at TEE_LIFT_CAP. Its bank is the land's own slope where that is gentle and never steeper
// than 1 in TEE_BANK.side to the sides and behind, 1 in TEE_BANK.front straight ahead (the front
// shorter by TEE_FRONT_FALL, as before), 1 in TEE_BANK.free round a free-form pad (Seaside, the
// Prairie: pressed low); `peak` is smoothstep's steepest slope over its mean, so the steepest point
// of the bank is the ratio named; `min` and `max` bound its width, m. Every number PLACED (Tucker
// 2009 and USGA: 0.5 to 1.5% on a teeing ground; Brauer: banks 25%, 33% at most; RESEARCH, *Part 3,
// the tees: benched and stepped (step 3)*). An old pad (the range's mats, a built course's tees)
// keeps the old shoulder (9 + 4 x drop, to 33 m) and lift (TEE_LIFT_OLD), to the bit.
// (TEE_LIFT_STEP: the steps a blind complex is lifted in, PLACED 0.3 m; the siting's `seeLift`.)
export const TEE_LIFT_CAP=1.2,TEE_LIFT_STEP=.3;
// WHAT A COMPLEX'S SITE PAYS FOR SIGHT AND HEIGHT (generator 140; the siting's `sightOf`): `blind`
// a set that sees none of its landing zone (`landingView`), `high` a metre above its zone's centre
// past `over` m, and past `refuse` m the site is refused. All PLACED (the bench's `teeAbove10m` line
// is the 10 m).
export const TEE_SIGHT={blind:60,high:3,over:6,refuse:10};
const TEE_LIFT_OLD=3.5,TEE_FALL=.01,TEE_BANK={side:4,front:3,free:6,peak:1.5,min:2,max:24};
// A TIER'S FLAT TOP REACHES TEE_TIER_FLAT m past its pad on the side facing the other tier; the
// rest of the two collars between them is the bank (PLACED: 0.5 m). With the collars meeting, the
// pads stand 2 x TEE_COLLAR apart edge to edge, so the bank is 4 m across: a 0.3 to 0.6 m step is
// 1 in 13 to 1 in 6.7 at its mean, about 1 in 9 to 1 in 4.4 at its steepest.
const TEE_TIER_FLAT=.5;
// A pad's own level at a point of its hole's frame `q`: flat on an old pad and a tier, falling
// across a complex's other pads (`fx`, `fz`, m a metre in the hole's frame).
export function padLevel(p,q){return p.y+(p.fx||0)*(q.x-p.px)+(p.fz||0)*(q.z-p.localZ);}
// HOW A PAD SHAPES THE GROUND AT A WORLD POINT, `y0` the ground without it: `b` (1 on its flat top,
// falling to 0 at its bank's foot) and the height it pulls toward. One function for the shaping
// (`shapedLand`), the siting's view of the pads already built (`built`) and the pond shelves'
// restore, so the three agree. `p`: a siting record (course.js `teePads`: h, px, localZ, ux, uz,
// hx, rz, r, own, y, fx, fz, kind, tier, partner). A tier's flat top stops TEE_TIER_FLAT m past
// its pad toward the other tier, and the back tier owns the bank between them: flat to each pad's
// edge plus TEE_TIER_FLAT, then a smooth fall from one tier's level to the other's, its sides
// falling to the land as a bank does. `out`: how far the point is from the pad's flat region (its
// top, or the bank between tiers), 0 inside it (a complex's pad only).
function padShape(p,x,z,y0){
 const q=p.h.toLocal({x,z}),f=teeFrame(q.x-p.px,q.z-p.localZ,p.ux,p.uz);
 if(!p.own){
  const ahead=f.along>0?f.along/Math.max(1e-6,Math.hypot(f.across,f.along)):0;
  const out=Math.max(0,teeBox(f.across,f.along,p.hx*TEE_APRON_SCALE,p.rz*TEE_APRON_SCALE,p.r*TEE_APRON_SCALE));
  const ramp=(9+Math.min(24,Math.abs(y0-p.y)*4))*(1-TEE_FRONT_FALL*ahead);
  return {b:ramp>1e-6?1-smooth(out/ramp):0,target:p.y};
 }
 const k=collarOf(p),B=TEE_BANK,ahead=f.along>0?f.along/Math.max(1e-6,Math.sqrt(f.across*f.across+f.along*f.along)):0;
 const rampOf=drop=>Math.min(B.max,Math.max(B.min,B.peak*drop*(p.kind==='freeform'?B.free:B.side)*(1-TEE_FRONT_FALL*ahead),B.peak*drop*B.front));
 const P=p.tier?p.partner:null;
 if(P){
  const g=teeFrame(P.px-p.px,P.localZ-p.localZ,p.ux,p.uz),sg=g.along>=0?1:-1;
  // The bank between the tiers, the back tier's: along its axis from its flat top's edge to the
  // other's.
  if(sg>0){
   const s0=p.rz+TEE_TIER_FLAT,s1=g.along-P.rz-TEE_TIER_FLAT,w=Math.min(k.hx,collarOf(P).hx);
   if(s1>s0&&f.along>=s0&&f.along<=s1){
    const target=p.y+(P.y-p.y)*smooth((f.along-s0)/(s1-s0)),side=Math.abs(f.across)-w;
    return {b:side<=0?1:1-smooth(side/rampOf(Math.abs(y0-target))),target,out:Math.max(0,side)};
   }
  }
  const sh=(TEE_COLLAR-TEE_TIER_FLAT)/2,hz=k.rz-sh;
  const out=Math.max(0,teeBox(f.across,f.along+sg*sh,k.hx,hz,Math.min(k.r,k.hx,hz)));
  return {b:1-smooth(out/rampOf(Math.abs(y0-p.y))),target:p.y,out};
 }
 const out=Math.max(0,teeBox(f.across,f.along,k.hx,k.rz,k.r)),level=padLevel(p,q);
 return {b:1-smooth(out/rampOf(Math.abs(y0-level))),target:level,out};
}
// The range's ground (`land`): how much of the distance from its corridor
// counts as the corridor still, so that a tee at its tip stays clear. PLACED.
// (The old path's country constants -- COUNTRY_SOFT 50, CLEAR_SOFT 14,
// COUNTRY_MARGIN 340, COUNTRY_KEEP 1.85, COUNTRY_SPREAD 18.5 -- went with it
// at step 11, 9 December 2026.)
const CLEAR_EDGE=12;
// THE PAD IS THE GROUND; THE TEE IS WHERE YOU STAND ON IT.
//
// They used to be the same thing -- one fixed oval centred on every marker --
// which is why every par three had overlapping tees. Spacing between markers
// is a fraction of the hole's length, so on a short hole they land 9 to 12 m
// apart while each pad is 16 m long. Measured over thirty courses: all 66 par
// threes overlapped, and 21% of all tee pairs overlapped somewhere.
//
// A real short hole answers this with ONE long tee and the markers set at
// different points down it, which is what `pad` allows: a marker can carry a
// pad of its own size and position, or carry none at all and simply stand on
// a neighbour's. A tee that says nothing gets exactly the old behaviour, so
// the driving range and everything else is untouched.
// A rectangle in a hole's own frame, as a box in the world that contains it. The
// frame is a rotation and a shift, so the four corners are enough; a metre of
// slack keeps a point that sits on an edge from being lost to rounding.
export function worldBoxOf(h,x0,x1,z0,z1,pad=1){
 let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
 for(const [x,z] of [[x0,z0],[x0,z1],[x1,z0],[x1,z1]]){const w=h.toWorld({x,z});minX=Math.min(minX,w.x);maxX=Math.max(maxX,w.x);minZ=Math.min(minZ,w.z);maxZ=Math.max(maxZ,w.z);}
 return {minX:minX-pad,maxX:maxX+pad,minZ:minZ-pad,maxZ:maxZ+pad};
}
// A TEE COMPLEX'S PAD (piece 6, part 3, step 2; generator 138; tee-complex.js) carries its own
// centre across the hole (`x`), half-width (`hx`) and corner (`r`) besides its centre down the line
// and half-length (`z`, `rz`); a tee with no `pad` is today's 6 by 7.2 m pad centred on its marker
// (the driving range, a built course's tees), so every reader gets the old numbers there. `own`:
// the pad is a complex's. A marker standing on another set's pad has `pad: null` and names the
// set whose pad it stands on (`on`). The facing is the owning marker's, as it always was.
export function teePad(t){
 if(t.pad===null)return null;
 const p=t.pad;
 return p?{x:p.x,z:p.z,rz:p.rz,hx:p.hx,r:p.r,ux:t.ux??0,uz:t.uz??1,own:true}
  :{x:t.x,z:t.z,rz:TEE_PAD.z,hx:TEE_PAD.x,r:TEE_ROUND,ux:t.ux??0,uz:t.uz??1,own:false};
}
// The rounded-box distance (negative inside) of a hole-frame point from a pad (`teePad`), or from
// its mown collar (`collar` true: `collarOf`, as the paint and the lie have it).
export function padDistance(p,x,z,collar=false){
 const f=teeFrame(x-p.x,z-p.z,p.ux,p.uz);
 if(!collar)return teeBox(f.across,f.along,p.hx,p.rz,p.r);
 const k=collarOf(p);
 return teeBox(f.across,f.along,k.hx,k.rz,k.r);
}
// A TEE IS SQUARED TO THE SHOT, AND SO IS THE GROUND UNDER IT.
//
// The pad was axis-aligned in the hole's own frame while the markers were
// squared to `teeAim`. That was invisible while a pad was an oval and every
// tee sat on the centre line; it is obvious once a pad is a rectangle and tees
// sit a median 15 m off to one side, because the box and the markers on it
// point different ways.
//
// Rotates an offset into the pad's own frame: along the line of play, and
// across it.
export function teeFrame(dx,dz,ux,uz){
 return {across:dx*uz-dz*ux,along:dx*ux+dz*uz};
}
export const TEE_EYE=1.6;
// IS THE SHOT BLIND, AND WHAT WOULD IT COST TO SEE OVER IT?
//
// Exported, and this is the point of exporting it: the generator asks this to
// decide how far to raise a tee, and a measurement asks it to report how many
// shots are blind. Written twice, the two drifted -- one sampled a straight
// line in world space and the other the centreline, which are the same line
// only on a straight hole, and the straight one cut dogleg corners and read
// terrain off the hole entirely. A metric that calls what it measures cannot
// disagree with it.
//
// `sample` is the height field to ask: the generator passes its pre-tee shaping
// field, a measurement passes the finished terrain.
//
// Returns how far the ground rises above the sightline, and what raising the
// tee would cost to clear that. Raising the eye by L lifts the sightline at
// fraction u of the way out by L*(1-u), so an obstruction h at u costs h/(1-u).
export function sightline(h,tee,eyeY,sample){
 // A par three is played to the green; anything else to a good drive.
 const reach=h.par===3?h.length-tee.z:Math.min(h.length-tee.z-30,250*.9144);
 if(reach<60)return {over:0,lift:0,reach:0};
 const aimZ=tee.z+reach,aim={x:h.center(aimZ),z:aimZ};
 const aw=h.toWorld(aim);
 const target=sample(aw.x,aw.z);
 const span=Math.hypot(aim.x-tee.x,aim.z-tee.z)||1;
 const wide=(h.settings?.semiRough??6)+45;
 let over=0,lift=0;
 // FROM WHERE THE PLAYER ACTUALLY STANDS, ALONG THE LINE THEY ACTUALLY HIT.
 //
 // This used to start at the centre line at the tee's distance down the hole,
 // which was true when every tee sat on the centre line and stopped being true
 // the moment tees were sited on ground that suits them -- they now sit a
 // median 19 m off it. It was measuring a shot nobody plays.
 //
 // The centre line was used for a reason: a straight line to a point 250 yards
 // along a curving hole leaves the corridor on a dogleg and reads whatever
 // happens to be out there. That is still handled, but by ignoring ground well
 // outside the corridor rather than by pretending the tee is somewhere else.
 for(let d=12;d<span*.8;d+=5){
  const u=d/span,lx=tee.x+(aim.x-tee.x)*u,lz=tee.z+(aim.z-tee.z)*u;
  const centre=h.center(lz),half=fairwayWidth(h,lz,0,Math.sign(lx-centre)||1);
  if(half&&Math.abs(lx-centre)>half+wide)continue;
  const q=h.toWorld({x:lx,z:lz});
  const o=sample(q.x,q.z)-(eyeY+(target-eyeY)*u);
  if(o>over)over=o;
  // Raising the eye by L lifts the sightline at fraction u by L*(1-u), so an
  // obstruction of o at u costs o/(1-u) to see over. Only the first three
  // quarters, and the divisor is floored: near the target 1-u goes to zero and
  // the required lift goes to infinity with it, which once had a 0.35 m ripple
  // demanding a 3.5 m tee on dead flat ground. A threshold, too, so the height
  // field's own noise cannot raise anything.
  if(o>.15)lift=Math.max(lift,o/Math.max(.25,1-u));
 }
 return {over,lift,reach};
}
export function localSurface(h,x,z){
 const d=greenDistance(h,x,z),s=h.settings;
 if(d<=0)return 'green';if(d<=s.fringe)return 'fringe';
 if(Object.values(h.tees).some(t=>{const p=teePad(t);return !!p&&padDistance(p,x,z)<0;}))return 'tee';
 if(h.ponds.some(p=>insideOval(x,z,p)))return 'water';
 // A bunker past the hole table's slots (`field`) is the surface field's, and
 // the world's surface reads it there (surface-field.js).
 if(h.bunkers.some(p=>!p.field&&insideOval(x,z,p)))return 'sand';
 // The fairway is tested BEFORE the green's semi collar, and the order is the
 // whole point. The ground shader paints the mown corridor OVER that collar, so
 // an apron running up to the fringe is drawn as fairway; testing the collar
 // first here returned 'semi' for the same ground and the painted surface then
 // disagreed with the lie the ball actually got. It was about half a percent of
 // a hole -- the apron short of every green -- and invisible until the driving
 // range put a green inside a full-width corridor and made it 1.4%.
 if(Math.abs(x-h.center(z))<fairwayWidth(h,z,0,x-h.center(z)))return 'fairway';
 // A COLLECTION AREA (architect-courses, phase 3; architect.js): short grass
 // on a green's low side, mown at fairway height, over the semi-rough and the
 // rough only -- the rule the ground shader paints by (its hazard slots, kind
 // -1). Only an Architect hole has any.
 if(h.collections?.some(c=>insideOval(x,z,c)))return 'fairway';
 if(d<=s.fringe+s.semiRough||Math.abs(x-h.center(z))<fairwayWidth(h,z,s.semiRough,x-h.center(z)))return 'semi';
 // Last, so anything already maintained keeps the better surface and a bunker
 // or pond beside a tee still plays as itself.
 if(Object.values(h.tees).some(t=>{const p=teePad(t);return !!p&&padDistance(p,x,z,true)<0;}))return 'semi';
 return 'rough';
}
// AN ISLAND'S WATER IS THE OCEAN.
//
// Ponds, lakes, rivers and creeks are all switched off there. The land is a
// narrow strip with sea on every side, so an inland hazard is both redundant --
// the ocean is already in play on most shots -- and the hardest possible site to
// place one on: a pond needs flat ground clear of the corridor, and an island
// has very little that is not already within sight of the coast.
//
// This is the biome deciding what it is, not a settings validation: the pond and
// channel controls keep their values, so switching a course to island and back
// returns the water it had.
// Kept as a name because tests and other modules ask the question this way,
// but the answer lives on the biome now rather than in a list here.
export const NO_INLAND_WATER = {has: key => !biomeOf(key).inlandWater};
// The share of holes that keep their pond tries at the default Pond frequency, once a pond is
// sited in low ground (generateCourse, `pondKeep`). PLACED.
export const POND_KEEP = .65;
// The share of holes with a sited pond (never a par 3, never a carry to the green) whose pond is
// instead the large kind lying along the fairway, where one fits (generateCourse, `pondLarge`;
// piece 6, part 4, step 8, generator 149; the owner, 11 December 2026: "C: Bring back some large
// ponds along fairways as well"). PLACED: the brief's share was 0.4 of kept ponds, and a draw of
// 0.4 made 45 of 189 hole ponds the large kind on the land tier (24%: par 3s, carries and holes
// with no place that fits keep the small kind), so the draw is 0.65: 64 of 190 (34%), one
// adjustment and no more.
export const POND_LARGE = .65;

// WHERE THE SEA MEETS THE LAND.
//
// The ocean is the one body of water that does NOT get a cut bank: a coast is a
// beach, not an excavation. Ponds, lakes and channels are dug into the ground
// and hold a level; the sea is the level, and the land runs down into it.
//
// Keyed to HEIGHT ABOVE SEA LEVEL rather than to distance from the water, which
// is both simpler and more nearly right -- a flat shore gets a broad beach and a
// steep one a narrow strip, for the same reason real beaches do. `land` already
// carries the number, so no new distance field is needed.
//
// BEACH_RISE is where sand stops, and where it stops PLAYING as sand. BEACH_FADE
// is how far above that the colour keeps blending, so the beach does not end on
// a contour line. The lie switches on the first of those two only, so the ball
// and the paint change surface at the same height.
export const BEACH_RISE = .9, BEACH_FADE = .8;
// AND THE SHORE HAS TO BE FLAT ENOUGH TO HOLD ONE.
//
// Measured before this existed, the island coast rose a metre for every metre
// inland -- forty-five degrees, a cliff -- and the 4 m contour was eight metres
// from the water. No classification rule can make a beach out of that; the sand
// would have been a two-metre ribbon. A beach is a landform, so it is made in
// the landform.
//
// Ground between sea level and BEACH_TOP is pulled down toward the water by a
// power curve, which flattens the foreshore while leaving the waterline itself
// exactly where it was -- the curve is anchored at 0, so nothing about which
// ground is sea changes. Above BEACH_TOP the island is untouched.
// The curve has to REJOIN the land, not just meet it. A plain power curve
// anchored at zero and BEACH_TOP hits the top of the beach with several times
// the natural gradient -- a 4.2 power puts a seventy-degree wall exactly where
// the sand should be running out into the dunes. Easing the height toward zero
// instead leaves both the value and the slope continuous at BEACH_TOP, so the
// foreshore flattens without building a cliff behind itself.
export const BEACH_TOP = 16;
// Over how many metres the greenside allowance in `nearest` comes in. Long
// enough that the change of distance stays gentler than the ground it is
// shaping; see the note on `nearest` itself.
export const GREEN_RAMP = 30;
// HOW FAR THE MOWN OUTLINE IS ROUNDED WHERE TWO EDGES MEET.
//
// The fairway near water is the intersection of two regions -- inside the
// corridor, and clear of the water's reach -- and an intersection has a sharp
// corner where its two boundaries cross. A mower cannot cut a sharp corner; it
// arrives on an arc. Rounding that corner is the whole of this change, and it
// is deliberately small: it moves about 0.2% of a hole, all of it within a
// couple of metres of one point.
//
// The band's WIDTH is untouched. Measured, the visible band was already exactly
// the hole's semi-rough whatever the size of the water body -- what varied was
// only the shape where a pond's band ran into the corridor's own.
export const BAND_ROUND = 2;
// Polynomial smooth-max, the same one ground.js uses, so the painted outline and
// the lie round by the same arc. At k <= 0 it is a plain max.
export const smoothMax = (a, b, k) => {
 if (!(k > 0)) return Math.max(a, b);
 const h = Math.max(0, 1 - Math.abs(a - b) / k) * .5;
 return Math.max(a, b) + h * h * k;
};
// AND ONLY NEAR THE COAST. The first version keyed on elevation alone, so every
// piece of ground under BEACH_TOP was eased toward sea level -- measured, a tee
// 510 m inland dropped from 11.34 m to 9.01 m. Worse than the drop was the
// gradient: d/dy of y*smooth(y/T) reaches about 1.67 in the middle of the range,
// so the curve AMPLIFIED every slope it touched by two thirds. That is where the
// steep edges came from, and why tee pads stopped sitting flat -- the worst pad
// spread grew by exactly that ratio, 0.455 m to 0.760 m.
//
// `near` is the coastal blend, so the shaping lives where the coast is and
// nowhere else. Sharpened with a smoothstep because the raw blend is only about
// 0.6 at the waterline, which would otherwise cost most of the beach.
export const foreshore = (y, near = 1) => {
 if (!(y > 0) || y >= BEACH_TOP) return y;
 const w = smooth((near - .06) / .24);
 return y + (y * smooth(y / BEACH_TOP) - y) * w;
};

// GENERATION IN STEPS, with a synchronous drain in front of it.
//
// The tests, the bench and the fingerprint tool all call `generateWorld` and get
// exactly what they always got: the generator runs to completion with nothing
// between the steps. The app calls `generateWorldSteps` through a driver that
// pauses on a time budget, so the browser gets frames and the overlay can show
// real progress instead of a message that cannot move.
//
// Every step yields {label, done} where `done` is 0..1 across the whole build,
// weighted by PHASE so the reading advances at something like an even rate --
// the ground grid alone is 81% of the work and would otherwise sit at 3% for
// seven seconds and then finish.
//
// A WEB WORKER CANNOT DO THIS. The world handed back holds closures --
// `toWorld`, `height`, `surface`, `nearest` -- and a closure cannot cross a
// worker boundary. Moving generation off-thread means making the world pure
// data and rebuilding every closure on the main thread afterwards.
// The grid reports its own 0..1; this lifts it onto the whole-build scale and
// hands back the finished grid, so the call site reads like a function call.
function* stepGrid(it){
 let r=it.next(),last=0;
 while(!r.done){
  // A wait on the workers is passed up to the driver with the progress so far,
  // and whatever it resolves to is passed back down.
  if(r.value&&r.value.await){const got=yield {...phaseAt(3,last),await:r.value.await};r=it.next(got);continue;}
  last=r.value;yield phaseAt(3,r.value);r=it.next();
 }
 return r.value;
}
// 'Reading the land' (piece 6): the land model, its reading and the hole
// finder, shown only on a land-first landscape (`layoutCourse`) before the
// rest; elsewhere the bar starts past it. It sits ahead of PHASE so the
// indices below keep their meaning. PLACED at .05, taken from the grid's
// share (.74 -> .69), NOT MEASURED: tools/gen-time.mjs is to set it.
const READING_LAND=.05;
// How far sideways of the centre line a tee may be re-sited on a land-first
// course (plan section 2, a bridge until part 3's tees). Metres. PLACED.
const LAND_TEE_REACH=12;
// How much a metre of a tee's height away from the finder's rise costs in the tee site's score, on
// a land-first course (step 7; a metre of the collar's spread costs 3). PLACED.
const TEE_BASE_W=1.5;
const readingLand=()=>({label:'Reading the land',done:0});
const PHASE=[
 ['Routing the holes',.03],
 ['Shaping the land',.09],
 ['Cutting the water',.04],
 // The cartoon overhaul's stands made planting a fifth of a wooded course's
 // wait in one Node process (the grid runs on workers in the browser, so its
 // share there is smaller still): .03 -> .10, taken from the grid. Measured on
 // Autumn, PNW, Links and Desert, 18 holes; PLACED between them.
 ['Building the ground',.69],
 ['Planting',.10],
];
const phaseAt=(i,local=0)=>{
 let base=READING_LAND;for(let k=0;k<i;k++)base+=PHASE[k][1];
 return {label:PHASE[i][0],done:base+PHASE[i][1]*Math.min(1,Math.max(0,local))};
};
// THE RANGE'S GREENS IN THE GROUND (16 October 2026). Each green with a slope
// set up (range.js rangeContour) is its contour inside the green and collar,
// faded back to the level field over RANGE_BANK beyond the fringe, then blended
// in the way a course green is. Faded rather than left to the blend alone,
// because a tilted plane keeps rising past the edge: blended over a course
// green's 40 m shoulder it leaned the ground under the next target. A flat
// green changes nothing and is skipped. PLACED: an 8 m bank, a 12 m shoulder.
const RANGE_BANK=8,RANGE_SHOULDER=12;
function rangeGreensShape(h,p,y,base,fringe){
 for(const g of h.greens){
  if(g.hidden||!g.setup||g.setup.slope==='flat')continue;
  const d=greenDistance(g,p.x,p.z);
  if(d-fringe-1>=RANGE_SHOULDER)continue;
  const w=h.toWorld(g.green),fade=1-smooth((d-fringe)/RANGE_BANK);
  const greenY=base(w.x,w.z)+rangeContour(g,p.x,p.z)*fade,blend=1-smooth((d-fringe-1)/RANGE_SHOULDER);
  if(blend>0)y=y*(1-blend)+greenY*blend;
 }
 return y;
}
// DOES A NO-FAIRWAY PAR 3'S BIGGER GREEN FIT (generator 110)? hole-finder.js (frozen) kept a
// green's room with a disc of FIND.GREEN_SIZE (13.5 m) x greenScale x FIND.GREEN_ASPECT (1.2) x 1.2
// plus the fringe and semi-rough round its green end, sized for a drawn green (10 to 15 m); a green
// 1.3 times as big can pass it. So 48 points round the grown green, each at its edge plus the
// fringe, the semi-rough and P3_MOW.room m, must all be inside the property (`halfX`, `halfZ`) and
// off every other hole's maintained ground: its green and collar (fringe plus semi-rough), its
// fairway and semi-rough corridor, a circle round each tee's collar, and a box round each pond and
// bunker (boxes and circles, so a little more is refused than a surface reading would). A yes/no
// on the layout, so no Math.hypot anywhere in it (PROJECT_HANDOFF, *NO Math.hypot ON THE LAYOUT
// PATH*): `greenGap` is greenDistance with a square root.
export function greenGap(hole,x,z){
 // A green with a kind (step 3b, generator 145) is measured by outline.js's own metric distance,
 // which takes no Math.hypot.
 if(greenHasForm(hole))return greenFormDistance(hole,x,z);
 // Turned into the green's own frame first, as greenOutlineDistance does (generator 144: every
 // generated green is turned to its approach); skipped with no turn.
 const c=hole.green,t=hole.greenTurn;let ux=x-c.x,uz=z-c.z;
 if(t){const cs=Math.cos(t),sn=Math.sin(t),rx=ux*cs+uz*sn;uz=-ux*sn+uz*cs;ux=rx;}
 const dx=ux/(hole.greenAspect??1.17),dz=uz;
 return Math.sqrt(dx*dx+dz*dz)-greenRadius(hole,Math.atan2(dz,dx));
}
export function bigGreenFits(holes,i,halfX,halfZ){
 const h=holes[i],s=h.settings,out=s.fringe+s.semiRough+P3_MOW.room;
 const teeR=Math.sqrt(TEE_APRON.x*TEE_APRON.x+TEE_APRON.z*TEE_APRON.z)+1;
 for(let k=0;k<48;k++){
  // The green's own point, turned with it (generator 144).
  const ang=k*Math.PI/24,r=greenRadius(h,ang)+out;
  const q=h.toWorld(greenPoint(h,ang,r));
  if(Math.abs(q.x)>halfX||Math.abs(q.z)>halfZ)return false;
  for(const [j,o] of holes.entries()){
   if(j===i)continue;
   const l=o.toLocal(q),os=o.settings,off=l.x-o.center(clamp(l.z,0,o.length));
   if(greenGap(o,l.x,l.z)<os.fringe+os.semiRough)return false;
   if(Math.abs(off)<fairwayWidth(o,l.z,os.semiRough,off))return false;
   for(const t of Object.values(o.tees)){const dx=l.x-t.x,dz=l.z-t.z;if(Math.sqrt(dx*dx+dz*dz)<teeR)return false;}
   for(const p of o.ponds)if(Math.abs(l.x-p.x)<(p.reachX??p.rx*1.6)&&Math.abs(l.z-p.z)<p.rz*1.2)return false;
   for(const b of o.bunkers){const R=hazardHasShape(b)?outlineReach(b)*1.3+1:0;if(Math.abs(l.x-b.x)<(R||b.rx*1.3+1)&&Math.abs(l.z-b.z)<(R||b.rz*1.3+1))return false;}
  }
 }
 return true;
}
// A LAND-FIRST COURSE'S HOLES (piece 6, part 1, step 6; the plan's stages 2-6).
// The land is made (land-shape.js), read (land-read.js) and the holes found on
// it (hole-finder.js `layoutHoles`); each hole is then built by
// `generateCourse(s, i, found[i])` -- the same plan and draws as ever, the
// finder's line -- and placed at the finder's tee and bearing, less the
// course's `shift` (the property's centre), as routing.js places one. Pure and
// deterministic: generateWorldSteps, course-picture.js and every ground worker
// (which re-runs it from the settings, gen-worker.js) get the same holes.
// Returns the routing's form ({holes, halfX, halfZ, footprint: null, shift})
// plus `model` (the land, moved by `shift` into the course's frame), `found`
// and `placed` (the finder's, in the land model's own frame).
export function layoutCourse(settings={}){
 const s=applyDifficulty({...SCHEMA_DEFAULTS,...settings,courseYards:settings.courseYards??(settings.holes===18?6480:3240)});s.holes=s.holes===18?18:s.holes===1?1:9;s.waterMin=clamp(s.waterMin,.2,8);s.waterMax=clamp(s.waterMax,s.waterMin,12);
 const bio=biomeOf(s.biome);
 const out=layoutHoles(bio,s);
 if(!out.placed)throw new Error(`layoutCourse: no layout was found for ${s.biome} '${s.seed}' (${s.holes} holes), even past the finder's last rung`);
 const {shift}=out;
 // THE LAND READ, HANDED TO A HOLE (piece 6, part 4, step 6; generator 147): `generateCourse`
 // works in the hole's own frame before the hole is placed, and the read is gridded in the land
 // model's own (unshifted) frame, so each hole is handed the read with its placement (the finder's
 // origin and turn, the same transform `placeHole` lays) to site its ponds in low ground. Not on
 // `out.found`, which the fingerprint and the finder's own callers read.
 // With it, the corridor discs of this hole and of the others (the finder's own, model frame), so
 // a site nearer another hole's corridor than its own is passed over there rather than culled later.
 const siteOf=i=>({read:out.read,origin:out.placed[i].origin,rot:out.placed[i].rot,own:out.placed[i].points,others:out.placed.flatMap((p,j)=>j===i?[]:p.points)});
 const holes=out.found.map((f,i)=>generateCourse(s,i,{...f,site:siteOf(i)}));
 const place=(h,i)=>{const p=out.placed[i];placeHole(h,{x:p.origin.x-shift.x,z:p.origin.z-shift.z},p.rot);};
 holes.forEach(place);
 // A NO-FAIRWAY PAR 3'S BIGGER GREEN (generator 110) is checked among the placed holes, in hole
 // order; one that does not fit is built again as an apron (`noBigGreen`), so the hole finder's
 // spacing (sized for a drawn green) is never overrun.
 for(let i=0;i<holes.length;i++)if(holes[i].par3Mow==='none'&&!bigGreenFits(holes,i,out.halfX,out.halfZ)){
  holes[i]=generateCourse(s,i,{...out.found[i],noBigGreen:true,site:siteOf(i)});place(holes[i],i);
 }
 const model=moved(out.model,shift);
 layTeeComplexes(holes,s,bio,model);
 // A drawn course carries the finder's summary of how it followed the drawing (`drawFollow`,
 // hole-finder.js; each found hole its `drawMiss`); absent with no drawing.
 return {holes,halfX:out.halfX,halfZ:out.halfZ,footprint:null,shift,model,found:out.found,placed:out.placed,...(out.drawFollow?{drawFollow:out.drawFollow}:{})};
}
// TEE COMPLEXES ON THE HOLES (piece 6, part 3, step 2; generator 138; tee-complex.js). Laid here,
// after every hole is placed and its par 3 green settled and before anything reads a pad (the turf
// mask, the rock-tee outcrops, the siting), so every caller of `layoutCourse` -- generateWorld, the
// course picture, the ground workers, the tests -- gets the same pads. The plan's tee places, from
// which the fairway's start, the hazards and the yardage on the card were drawn, are the complex's
// input and are not moved before it; the markers then stand where the complex puts them. The land's
// rise is read on the land model's broad height (`macro`, as the siting's `teeGoal` reads it) from
// the back tee's place to TEE_RISE_OVER m down the line (a par 3: at most half its length).
// Its own stream a hole (':tee-complex:<hole>'), so no other draw moves. PLACED: 60 m.
const TEE_RISE_OVER=60;
function layTeeComplexes(holes,s,bio,model){
 for(const h of holes){
  const names=Object.keys(h.tees||{});
  if(!names.length)continue;
  const plan=Object.fromEntries(names.map(k=>[k,{x:h.tees[k].x,z:h.tees[k].z}]));
  const z0=Math.min(...names.map(k=>plan[k].z)),over=h.par===3?Math.min(TEE_RISE_OVER,h.length*.5):TEE_RISE_OVER;
  const at=z=>{const q=h.toWorld({x:h.center(clamp(z,0,h.length)),z});return model?.macro?model.macro(q.x,q.z):0;};
  // Quantised to the centimetre: the kind is a discrete choice on the layout path (ARCHITECTURE,
  // *NO Math.hypot ON THE LAYOUT PATH*).
  const rise=Math.round((at(z0+over)-at(z0))*100)/100;
  const c=teeComplex({par:h.par,length:h.length,tees:plan,rise,record:bio.tees,rng:random(s.seed+':tee-complex:'+h.hole),margin:TEE_COLLAR});
  // `planTees`: the plan's places, which the fairway's start and the par 3 apron were drawn from.
  h.teeKind=c.kind;h.teeRise=rise;h.planTees=plan;
  for(const p of c.pads){
   const [own,...riders]=p.sets;
   h.tees[own].pad={x:p.x,z:p.z,rz:p.hz,hx:p.hx,r:p.r,gap:p.gap,step:p.step,kind:c.kind,tier:p.tier};
   for(const k of riders){h.tees[k].pad=null;h.tees[k].on=own;}
  }
  for(const k of names){h.tees[k].x=c.markers[k].x;h.tees[k].z=c.markers[k].z;}
 }
}
export function generateWorld(settings={}){
 const it=generateWorldSteps(settings);
 let r=it.next();while(!r.done)r=it.next();
 return r.value;
}
// `options.gridPool`: heights for the ground grid computed on other cores (see
// makeGroundGridPooled); the grid is the same either way. `options.capture`: a
// worker's run, which stops at the grid and yields `{capture: {sample, refine}}`.
export function* generateWorldSteps(settings={},options={}){
 const s=applyDifficulty({...SCHEMA_DEFAULTS,...settings,courseYards:settings.courseYards??(settings.holes===18?6480:3240)});s.holes=s.holes===18?18:s.holes===1?1:9;s.waterMin=clamp(s.waterMin,.2,8);s.waterMax=clamp(s.waterMax,s.waterMin,12);
 // The driving range is one hand-built hole rather than a generated one, but it
 // is still a hole, so everything past this line -- routing, terrain, ground
 // textures, vegetation -- treats it exactly like any other and needs no branch.
 // LAND FIRST (`bio.landFirst`, piece 6): the land is made and the holes are
 // found on it (`layoutCourse`). Every generated landscape is land first since
 // generator 128, so every course but the range takes this path; the old one
 // (holes built flat and packed by routing.js `routeHoles`, the land fitted
 // to them) was removed at step 11 (9 December 2026). The range is one
 // hand-built hole placed by routing.js `placeRange`, on `base` and the
 // corridor fade below. On the land-first path `land` is the land model's
 // own, with no easing under the holes (step 7, generator 107; said there)
 // but the rumple eased on mown ground (`turfMask`, generator 109).
 const bio=biomeOf(s.biome),landFirst=!s.range;
 if(landFirst)yield readingLand();
 const laid=landFirst?layoutCourse(s):null,landM=laid?.model??null;
 const holes=laid?laid.holes:[buildRange(s,0)],{halfX,halfZ,footprint}=laid??placeRange(holes[0]),waterLevel=0,severity=s.elevation/100;
 yield phaseAt(1);
 // WHERE AN EDGE COAST RUNS (`coastAt(z)`: the middle of the shore's ramp at
 // each z; the water itself starts about 40 m further out). 90 m in from the
 // course's edge -- except a landscape that `coastSeek`s (Monterey: the
 // owner, 3 November 2026, "Make sure the holes can genuinely play along the
 // coast"), where the shore follows the holes: at each z its line runs 130 m
 // inside the eastern edge of the nearest hole's corridor (its tees-to-green
 // line plus 30 m) -- the ramp needs some 80 m to take high ground under the
 // sea -- and the land never ramps down within 25 m of any corridor (land,
 // below), so the eastern holes play along the sea, a cliff at their edge. The profile is a running maximum over 60 m and then an
 // average, so the shore never comes in nearer a hole than its own band says
 // and its coves are rounded. Generator 79; every number PLACED.
 // landscape-edge.js and vegetation.js read it from the world.
 const coastFar=halfX-90;let coastAt=()=>coastFar,coastMin=coastFar,coastMax=coastFar;
 // On a land-first course the coast is the land model's (land-shape.js: 90 m
 // inside the search box with its 30 m wave over 150 m, fixed before the
 // holes), moved into the course's frame; `land` lays it on below.
 if(landM?.coast){const c=landM.coast;coastAt=c.at;coastMin=c.line-30;coastMax=c.line+30;}
 else if(bio.edgeCoast&&bio.coastSeek){
  const step=10,z0=-halfZ-200,n=Math.ceil((2*halfZ+400)/step)+1,east=new Float32Array(n).fill(-Infinity);
  for(const h of holes){
   const line=[...Object.values(h.tees||{}).slice(0,1),...(h.aims||[]),h.green].filter(Boolean).map(p=>h.toWorld(p));
   for(let q=1;q<line.length;q++){const a=line[q-1],b=line[q],k=Math.max(2,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/8));
    for(let i=0;i<=k;i++){const x=a.x+(b.x-a.x)*i/k,z=a.z+(b.z-a.z)*i/k,j0=Math.max(0,Math.floor((z-40-z0)/step)),j1=Math.min(n-1,Math.ceil((z+40-z0)/step));for(let j=j0;j<=j1;j++)east[j]=Math.max(east[j],x+30);}}
  }
  // A cliff coast (`cliffCoast`, below) needs no 80 m ramp: its line runs `offset` metres OUTSIDE
  // the eastern holes' line, so the sea never comes in among them.
  const raw=Array.from(east,e=>Number.isFinite(e)?Math.min(coastFar,bio.cliffCoast?e+bio.cliffCoast.offset:e-130):coastFar),W=6;
  const at=(arr,j)=>arr[Math.min(n-1,Math.max(0,j))];
  const dil=raw.map((_,j)=>{let m=-Infinity;for(let d=-W;d<=W;d++)m=Math.max(m,at(raw,j+d));return m;});
  const sm=dil.map((_,j)=>{let t=0;for(let d=-W;d<=W;d++)t+=at(dil,j+d);return t/(2*W+1);});
  coastAt=z=>{const f=(z-z0)/step,j=Math.max(0,Math.min(n-2,Math.floor(f))),t=Math.min(1,Math.max(0,f-j));return sm[j]*(1-t)+sm[j+1]*t;};
  coastMin=Math.min(...sm);coastMax=Math.max(...sm);
 }
 const phase=random(s.seed+':land')()*100,coastal=bio.coastal;
 // THE COUNTRY BETWEEN THE HOLES (the cartoon overhaul; landforms.js): the
 // biome's recipe of crags, mesas, dunes or washes. Its relief rides on the
 // landform setting the way the hills do, at 70% (the default) exactly as the
 // recipe states it.
 // Not on the driving range: it is a hand-built hole whose flatness is the
 // instrument (PROJECT_HANDOFF *The range is a hole*), and a crag or a wash
 // across it is a variable nobody set.
 // On a land-first course it is the land model's own recipe (turned, where its
 // `relief` turns it), already moved by the course's shift (land-shape.js
 // `moved`): the {lift, raw, treeKeep, kinds, gates, ...} shape, the land's
 // own pattern.
 let landform=landM?landM.parts.recipe:landformOf(s.range?{}:bio,s.seed);
 // The Lowcountry's inland creeks (generator 122), laid by `land` after the holes; null elsewhere.
 const inlandCreeks=landM?tideInlandOf(bio.landform,s.seed):null,inlandClear=inlandClearOf(bio);
 // (A course routed round its ranges, routing.js, was moved to the middle after routing and its
 // recipe moved with it, `routeShift`, until the old path went at step 11: the range's recipe is
 // the empty one, and a land-first course's is already moved by land-shape.js `moved`.)
 const liftScale=(s.landform??70)/70;
 // THE GREEN-END ALLOWANCE IS RAMPED, NOT SWITCHED.
 //
 // This read `zz===h.length ? 25+fringe+semiRough : 0` -- an exact float
 // equality on a clamped coordinate, so the instant a point passed the end of a
 // hole the allowance appeared whole. The distance stepped by 25+fringe-width in
 // nothing at all: measured at 57.04 m to 39.94 m across a QUARTER METRE, with
 // the same owning hole either side.
 //
 // `land` reads this distance, so every course has been torn along a line at the
 // end of every hole -- worst single step 10.87 m on mountain, 7.18 m on island,
 // 4.65 m on pnw. It shows on an island because a waterline draws it: the
 // coastline jumped up to 222 m sideways where the tear crossed it. Ramping the
 // allowance in over GREEN_RAMP removes the step at its source, for every biome.
 //
 // The ramp runs BEYOND the green, not up to it. Starting it before the green
 // reshaped the ground the green sits in -- the surround-slope test went from
 // passing to 0.624 against a 0.6 limit -- because the allowance was already
 // growing across exactly the ground that test measures. One-sided, the
 // allowance is still exactly the corridor everywhere up to the green, so the
 // green surround is untouched, and it grows only out past the end where the
 // step used to be. Continuous at the join either way.
 //
 // Note this reshapes EVERY seed beyond its greens. There was no version of
 // fixing it that did not.
 // A ROUGH BOX AROUND EACH HOLE, so the search below can rule one out cheaply.
 //
 // `nearest` answers "which hole is this patch of ground nearest, and how far
 // outside its corridor does it sit". Every grid the generator builds asks it
 // for every cell, which made it 15% of the time taken to build a course, and
 // the hole-centre-line work it drives about 40%. It used to measure against
 // all nine holes every time, including ones on the far side of the property.
 //
 // The box holds the hole's whole centre line. The distance from a point to
 // that box, less the widest its corridor ever gets, can never be more than
 // the real answer -- so once that lower figure is already worse than the best
 // hole found so far, this hole cannot win and the real work is skipped.
 // SHARED FAIRWAYS on a links (the cartoon overhaul; `sharedFairways`).
 // Before anything measures a corridor, so ownership, the ground and every
 // surface question see the widened holes.
 if(bio.sharedFairways&&!s.range)shareFairways(holes,bio.sharedFairways);
 // THE TURF MASK (generator 109; `turfMask`, above): built here, once, after the fairways are shared
 // (nothing widens or narrows a fairway after this line but the Lowcountry's marsh cut, `marshCut`,
 // and since generator 135 a standing formation's foot, `formationCut`, which the mask does not
 // read: `fairwayWidth`'s `uncut`) and before the tees are sited, so `land`
 // reads the fairways as drawn and the plan's tees, never a sited pad. Land-first courses only.
 const turfEase=landM?(bio.turfEase??0):0,turfAt=turfEase>0?turfMask(holes):null;
 const holeBoxes = holes.map(h => {
  const greenEnd = 25 + s.fringe + s.semiRough;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, reach = greenEnd;
  for (let i = 0; i <= 32; i++) {
   const zz = h.length * i / 32, w = h.toWorld({x: h.center(zz), z: zz});
   minX = Math.min(minX, w.x); maxX = Math.max(maxX, w.x);
   minZ = Math.min(minZ, w.z); maxZ = Math.max(maxZ, w.z);
   reach = Math.max(reach, h.width(zz) + s.semiRough);
  }
  // Slack, because the box comes from samples of a curve rather than the curve.
  // Too generous only costs a few skips it could have taken; too tight is wrong.
  return {minX: minX - 12, maxX: maxX + 12, minZ: minZ - 12, maxZ: maxZ + 12,
   reach, group: Math.floor(h.hole / 3)};
 });
 // Ground is asked about in scans, so whichever hole won last time usually wins
 // again. Measuring it first makes the rejection above bite straight away.
 let lastBest = 0;
 // Each centre line's ends and the way it runs there, a metre in (`measure`).
 const ends = holes.map(h => ({c0: h.center(0), t0: h.center(1) - h.center(0), cL: h.center(h.length), tL: h.center(h.length) - h.center(h.length - 1)}));
 function nearest(x, z) {
  let best = -1, distance = Infinity, local = null;
  // ONLY AN ISLAND READS `other`. Keeping a minimum per group of three holes
  // means measuring at least one hole in every group no matter where the point
  // is, which is most of the work the box would otherwise save. Everywhere
  // else it is simply not computed.
  const groups = coastal ? new Array(Math.ceil(holes.length / 3)).fill(Infinity) : null;
  const measure = i => {
   const {d, p} = corridorDistance(i, x, z);
   if (groups) {const g = holeBoxes[i].group; if (d < groups[g]) groups[g] = d;}
   if (d < distance) {best = i; distance = d; local = p;}
  };
  measure(lastBest);
  for (let i = 0; i < holes.length; i++) {
   if (i === lastBest) continue;
   const b = holeBoxes[i];
   const dx = Math.max(b.minX - x, 0, x - b.maxX), dz = Math.max(b.minZ - z, 0, z - b.maxZ);
   const floor = Math.hypot(dx, dz) - b.reach;
   // Skipping is only safe when this hole can beat neither the best so far nor
   // its own group's minimum. A group still holding Infinity has had no hole
   // measured yet, so the first of every group is always measured.
   if (floor >= distance && (!groups || floor >= groups[b.group])) continue;
   measure(i);
  }
  lastBest = best;
  return {h: holes[best], p: local, d: distance,
   other: groups ? Math.min(...groups.filter((_, i) => i !== holeBoxes[best].group)) : Infinity};
 }
 // How far (x, z) is outside hole i's corridor (negative inside it), and the
 // point in the hole's frame.
 function corridorDistance(i, x, z) {
   const h = holes[i], p = h.toLocal({x, z}), zz = clamp(p.z, 0, h.length);
   const corridor = h.width(zz) + s.semiRough, greenEnd = 25 + s.fringe + s.semiRough;
   // THE STRAIGHT TONE STEP, round 5 (the far-landscape goal). Past either end
   // the centre line carries straight on along its end direction. It stopped
   // dead there, so beside a green the distance turned at once from "across
   // the bending centre line" to "from its end point", a kink along a straight
   // line through the green's end, out across the rough on both sides; the
   // hills fade in by this distance, so the ground creased there and the slope
   // tint drew it (Midwest hole 2, seen from the approach). Carried on, the
   // distance turns smoothly; behind the green it still rounds the end.
   const e = ends[i], cx = p.z > h.length ? e.cL + e.tL * (p.z - h.length) : p.z < 0 ? e.c0 + e.t0 * p.z : h.center(zz);
   const d = Math.hypot(p.x - cx, p.z - zz) -
    (corridor + Math.max(0, greenEnd - corridor) * smooth((p.z - h.length) / GREEN_RAMP));
   return {d, p};
 }
 const nearby=(x,z)=>nearest(x,z).h;
 // THE BASE ROLL'S SHARE (`baseRoll`, terrain true to place, 3 November
 // 2026): the corridor's broad roll answers the elevation setting the same
 // way on every landscape, so the Bayou rolled 14 m like the Heartland where
 // the Mississippi's alluvial plain has about 5 m at the most (USDA MLRA
 // 131A). A landscape may scale it down; 1 everywhere else. PLACED.
 const baseRoll=bio.baseRoll??1;
 // `baseHeight`: where the ground sits above the sea before it rolls, for a
 // landscape whose sea comes in among the holes (the Lowcountry's creeks,
 // generator 80). 12 m everywhere else. PLACED.
 // (THE LAND TILTED UP TOWARD THE BIG MOUNTAIN, `tilt`, Desert Mountain, was laid on the old
 // path's `base` here, never on the range's; it is the land model's own now, land-shape.js.)
 const cliffSalt=saltOf(s.seed,'cliff');
 // On a land-first course `base` is the land model's (its own roll, base height and tilt, land-shape.js),
 // so a pond's first level (below; fitPondBasin sets the one it keeps) reads the same land. The
 // formula is the range's.
 const base=landM?landM.parts.base:(x,z)=>Math.max(coastal?1.8:-100,(coastal?3.5:bio.baseHeight??12)+severity*baseRoll*((coastal?15:22)+(coastal?12:22)*Math.sin(x/145+phase)*Math.cos(z/190)+(coastal?6:12)*Math.sin(z/94+x/180)));
 // Hazards follow their local ground elevation instead of draining every lake
 // down to a single sea level. Depth is the selected maximum basin depth.
 // And POND_CLEAR from every OTHER hole's landing cores too (generator 147): with ponds sited in
 // low ground, one could lie 20 m clear of its own hole's landings and inside a neighbour's.
 const otherCores=holes.flatMap(h=>(h.patches||[]).map(pt=>({h,t:landingCore(h,pt)})));
 for(const h of holes){h.ponds=h.ponds.filter(p=>{const q=h.toWorld(p);return nearby(q.x,q.z)===h&&Array.from({length:24},(_,i)=>{const edge=ovalRadius(p,i*Math.PI/12,1);const v=h.toWorld({x:p.x+edge.x,z:p.z+edge.z});return nearby(v.x,v.z)===h&&otherCores.every(c=>c.h===h||outsideLandingCore(c.t,v.x,v.z)>=POND_CLEAR);}).every(Boolean)&&!holes.some(other=>other!==h&&['tee','green','fringe','fairway'].includes(localSurface(other,other.toLocal(q).x,other.toLocal(q).z)));});for(const p of h.ponds){const q=h.toWorld(p);p.level=base(q.x,q.z)-.45;}}
 // A BUNKER STAYS ON ITS OWN HOLE'S GROUND, as a pond already must. The ground
 // shader paints only the owning hole's hazards, and the owner is `nearest`, so
 // a bunker reaching onto a neighbour's ground was dug out there -- every
 // hole's excavation applies everywhere -- but painted, and played, as that
 // hole's rough: a buried bowl with a white sliver along a staircase edge
 // (2 October, seen behind a green on the website's desert clip; about one
 // bunker in twenty, `bench bunkers`). The ring is the excavation's own reach,
 // 1.15 of the outline. Dropped rather than moved: nudging it inward would
 // re-fit green-side pockets the binary search above already placed off the
 // fringe, and handing the ground to the bunker's hole instead would cut the
 // neighbour's corridor. No draw is taken, so nothing generated after shifts.
 for(const h of holes)h.bunkers=h.bunkers.filter(b=>Array.from({length:48},(_,i)=>{const e=ovalRadius(b,i*Math.PI/24),v=h.toWorld({x:b.x+e.x*1.15,z:b.z+e.z*1.15});return nearby(v.x,v.z)===h;}).every(Boolean));
 // (THE ROAD'S VALLEY, `roadLines`, cut the Badlands' formations along the road's four lines on
 // the old path, a recipe that `sinks`; the range's recipe never sinks, and on a land-first course
 // the land model stands the formations, so it went with the old path at step 11.)
 // THE RANGE'S GROUND. The driving range keeps `base` under its hole (`floorAt`): any tilt on a
 // range is a variable the player did not set. The country (`base`, the hills and the recipe's
 // lift; the range's recipe is the empty one) comes back in past the recipe's reach from the
 // corridor's own distance (`clearOf`, `land` below). (THE COUNTRY IS ONE SURFACE, generator 85:
 // the old path laid a routed course's holes on the country's softened long shape, `softField` in
 // country.js, read the corridor distance softened too, and kept a recipe's `longLift` out of the
 // long shape; all of it went with the old path at step 11, 9 December 2026.)
 const relief=s.landform/100;
 const rollingAt=(x,z)=>.45+.28*Math.sin(x/96+phase)*Math.cos(z/113)+.2*Math.sin(x/49-z/71);
 const hillsAt=(x,z)=>relief*(bio.hills.base+severity*bio.hills.severity)*rollingAt(x,z);
 // LAND FIRST: none of the country, the floor or the corridor distance below is built on a
 // land-first course (`landM`): `land` is the land model's own (step 7), so each is null there and
 // nothing reads it (greens stand on the finder's `greenBase`).
 const countryAt=landM?null:(x,z)=>base(x,z)+hillsAt(x,z)+liftScale*landform.lift(x,z);
 const floorAt=landM?null:base;
 const clearOf=landM?null:(x,z)=>nearest(x,z).d;
 // TEES UP ON THE ROCK (`rockTees`, Desert Mountain; the owner, 7 November
 // 2026: "is there any way we can have some of our tee shots hit off of these
 // mountain structures? Maybe like 1.5 holes per 18"). On that share of holes
 // a long rock outcrop -- the landform's own football shape, its long axis down
 // the hole -- rises under the back tee, and the middle tee too where the room
 // allows, rocky all over and flat only where each pad is cut (round 3, the
 // owner: "Instead of flattening the entire top. Let's just try flattening only
 // the tee box ... Make sure we don't introduce blind shots"), wholly on
 // its own hole's ground, and gone 10 m short of the fairway, so the drive is played down off it. Laid in
 // `land` on top of the land model's ground, after the turf's rumple is eased (`perchAt`), never
 // in the landform recipe (on the old path, until step 11 of piece 6, the corridor fade would have
 // flattened a landform outcrop like any other knob). Its own draws (':rock-tees'), so no other hole moves. Every
 // number PLACED: height 10 to 16 m, 26 m half-width, its body full to 0.6 of
 // it, the tees within 0.55; 9 m clear round each pad, and in front of each, a
 // lane 8 m either side (widening 15% of the way out) where no rock stands above
 // the body, so nothing on the outcrop blocks the drive.
 const perches=[];
 if(bio.rockTees&&!s.range){
  const pr=random(s.seed+':rock-tees'),want=Math.floor(holes.length*bio.rockTees+pr()),order=holes.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(pr()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  for(const i of order){
   if(perches.length>=want)break;
   const h=holes[i],t=Object.values(h.tees),mow=h.mowStart??h.fairwayStart;
   if(!t.length||mow==null)continue;
   // The tees on it sit on the flat top (d under .55); its foot stops 10 m short of
   // the mown fairway, and every part of it is this hole's own ground. The middle tee too
   // where that fits, else the back tee alone, else no outcrop on this hole.
   const zs=t.map(q=>q.z).sort((a,b)=>a-b),back=zs[0],r=26;
   // Never shorter than 46 m end to end each way (a short one stood round, a crater): the
   // extra length goes behind the tees, so its foot stays where it was.
   const fit=front=>{const z0=back-14,L=Math.max(46,(front-z0)/2/.4),zc=Math.min((z0+front)/2,mow-10-L);
    return Math.abs(back-zc)/L<=.4&&Math.abs(front-8-zc)/L<=.4?{zc,L,front}:null;};
   const f=(zs.length>1&&fit(zs[1]+8))||fit(back+8);
   if(!f)continue;
   const {zc,L,front}=f;
   const a=h.toWorld({x:h.center(zc),z:zc}),b=h.toWorld({x:h.center(zc+10),z:zc+10}),len=Math.hypot(b.x-a.x,b.z-a.z)||1;
   const p={h,cx:a.x,cz:a.z,ux:(b.x-a.x)/len,uz:(b.z-a.z)/len,L,r,top:front,height:10+6*pr(),
    // Each with the rock-free ground round it (9 m; a complex's pad, generator 138, its own collar's
    // half-diagonal and a metre more, at least the 9 m).
    pads:t.filter(q=>q.z<=front-8+1e-6).map(q=>{const pp=teePad(q);return {...h.toWorld(q),clear:pp?.own?(k=>Math.max(9,Math.sqrt(k.hx*k.hx+k.rz*k.rz)+1))(collarOf(pp)):9};})};
   let own=true;
   for(let u=-1;u<=1&&own;u+=.1)for(let v=-1;v<=1&&own;v+=.1){if(u*u+v*v>1)continue;const x=p.cx+u*L*p.ux-v*r*p.uz,z=p.cz+u*L*p.uz+v*r*p.ux;if(nearby(x,z)!==h)own=false;}
   if(own)perches.push(p);
  }
 }
 // Where (x, z) sits on a perch: its normalised distance d (0 on the crest line's middle, 1 at
 // the foot), the perch, and the lift there -- its body full inside d .6, falling to nothing at 1,
 // and the landform's boulders over all of it at 0.6 of their size, fading out at the foot.
 const perchAt=(x,z)=>{let best=null,bd=1;for(const p of perches){const dx=x-p.cx,dz=z-p.cz,u=Math.abs(dx*p.ux+dz*p.uz)/p.L,v=(dz*p.ux-dx*p.uz)/p.r,d=Math.sqrt(Math.pow(u,1.4)+v*v);if(d<bd){bd=d;best=p;}}
  if(!best)return null;const t=Math.min(1,Math.max(0,(1-bd)/.4));
  // (Round 2 kept the top flat and the boulders on the flanks, never above the top: at full size
  // there they stood round the rim and read as a crater.)
  let rock=landform.rocky?.6*landform.rocky(x,z)*Math.min(1,Math.max(0,(1-bd)/.2)):0;
  // The lane in front of each pad falls away from it at 0.25 (about 14 degrees), steeper than
  // any line from the eye to the fairway, so neither the outcrop's top nor the tee cut in front
  // blocks the drive (a test caught the flat top doing so, round 3; at 0.15 a middle tee 20 m
  // ahead still stood half a metre into the back tee's line).
  let cap=Infinity;
  for(const q of best.pads){const ax=x-q.x,az=z-q.z,c=Math.min(1,Math.max(0,(Math.hypot(ax,az)-q.clear)/5)),al=ax*best.ux+az*best.uz,ac=Math.abs(az*best.ux-ax*best.uz);
   rock*=c*c*(3-2*c);if(al>-4&&ac<8+Math.max(al,0)*.15){rock=Math.min(rock,0);cap=Math.min(cap,best.height+.3-Math.max(al,0)*.25);}}
  return {d:bd,p:best,lift:Math.max(0,Math.min(cap,best.height*t*t*(3-2*t)+rock))};};
 // How far an outcrop opens the wild ground's gates: all of it, to just past its foot (round 2
 // opened its flanks only, from d .5), as ground.js reads it from the same numbers (`perchUniforms`).
 const perchOpen=(x,z)=>{let o=0;for(const p of perches){const dx=x-p.cx,dz=z-p.cz,u=Math.abs(dx*p.ux+dz*p.uz)/p.L,v=(dz*p.ux-dx*p.uz)/p.r,d=Math.sqrt(Math.pow(u,1.4)+v*v),b=Math.min(1,Math.max(0,(d-.9)/.15));o=Math.max(o,1-b*b*(3-2*b));}return o;};
 for(const p of perches)p.h.rockTee=true;
 if(perches.length){
  // Rock on it wherever it stands steep, and no trees on it at all.
  const raw0=landform.raw,keep0=landform.treeKeep;
  landform={...landform,
   raw:(x,z,y,slope=0)=>{const r=raw0(x,z,y,slope),q=perchAt(x,z);if(q)r[0]=Math.max(r[0],Math.min(1,(slope-.15)/.2));return r;},
   treeKeep:(x,z)=>{const q=perchAt(x,z);return q?0:keep0(x,z);}};
 }
 // A cliff coast's face is rock wherever it stands steep (the sandstone the owner's photographs show).
 if(bio.cliffCoast){const raw3=landform.raw;landform={...landform,needsSlope:true,raw:(x,z,y,slope=0)=>{const r=raw3(x,z,y,slope);if(Math.abs(x-coastAt(z))<60)r[0]=Math.max(r[0],Math.min(1,(slope-.35)/.3));return r;}};}
 // (Round 6's first try raised rock in every space the holes left, `wrapMountains`, and boxed the
 // whole course in; the owner: "The holes need to move to wrap around the mountains that are
 // generated". The holes are routed round the ranges instead: routing.js.)
 // (Round 4 of Desert Mountain laid ridges along both sides of every hole here, `hugRidges`; the
 // owner turned them down the same day as "placed after the holes". The landform's ranges, with the
 // holes in the draws between them, replaced them: landforms.js `knobs`, `range`.)
 function land(x,z,n){
  if(coastal){n??=nearest(x,z);const reach=28+(1-relief)*50+12*Math.sin(x/66+Math.sin(z/91)),coast=Math.max(smooth((n.d-reach)/30),(1-smooth((n.other-n.d)/(18+relief*20)))*smooth(n.d/6));const depth=s.waterMin+(s.waterMax-s.waterMin)*(.5+.25*Math.sin(x/130+phase)+.25*Math.cos(z/170));return foreshore(base(x,z)*(1-coast)-depth*coast,coast);}
  // LAND FIRST, THE SMOOTHED STRIP GONE (piece 6, part 1, step 7; generator 107). The land is the
  // land model's whole land (macro + micro), with the rock-tee perches and the coast laid on: no
  // floor, no fade, no `wideFade`, and nothing read from `nearest()` or a corridor distance, so no
  // line can stand where two holes' easing met (PROJECT_HANDOFF *Land first*). Everything a hole
  // asks of the ground is a compact term of `shapedNoTees`, in this order: landing patches, pond
  // shelves (held to POND_IN_PATCH inside a patch), greens.
  // THE ONE HOLE TERM HERE (generator 109): on mown ground the land's small rumple is eased,
  // `full - turfEase * m * turfEased(micro)` (the rumple saturated at TURF_DEPTH, so a wash stays a
  // wash), m the turf mask (`turfMask`, at the top of the file): built
  // once from the fairways as drawn and the plan's tees, compact (0 more than TURF_FALL m from any
  // hole's mown ground) and continuous, so it adds no seam; nothing here reads `nearest()` or a
  // corridor distance still. Off the mask the ground is `full` exactly, as at generator 108.
  if(landM){
   // A `level` (the Lowcountry's marsh, generator 117) and a recipe that `sinks` (the Badlands,
   // generator 125) are the land model's: land-shape.js lays the level on `full` and `macro`, stands
   // the formations at full height with the finder keeping the holes off them, and hands on the
   // recipe without either; so one still here is a rule the model did not take, and would be lost.
   if(landform.sinks||landform.level)throw new Error(`course.js land: '${s.biome}' is land-first but its recipe still ${landform.sinks?'sinks':'sets a level'}, which the land model did not take (land-shape.js landModel)`);
   let y=landM.full(x,z);
   if(turfAt){const m=turfAt(x,z);if(m>0)y-=turfEase*m*turfEased(landM.micro(x,z));}
   if(perches.length){const q=perchAt(x,z);if(q)y+=q.lift;}
   // INLAND CREEKS AMONG THE HOLES (generator 122; landforms.js `tideInlandOf`; the owner: "I would
   // like that water to be brought in amongst the holes"): the one term here that reads a corridor
   // distance. Laid after the holes are found, never in the land model, so the finder and the holes
   // do not move; open from `inland.clear[0]` m outside a corridor's envelope (`nearest().d`, its
   // widest side plus the semi-rough, round the green and past the tees) over `inland.clear[1]` m,
   // so no creek water lies on or across a hole's corridor and a run near one ends there. Only where
   // a creek may lie (`reach`) is the corridor asked. Lowcountry and Gulf only.
   if(inlandCreeks){const wx=x+laid.shift.x,wz=z+laid.shift.z,a=inlandCreeks.at(wx,wz);if(a){n??=nearest(x,z);y=inlandCreeks.apply(a,wx,wz,y,inlandGate(n.d,inlandClear));}}
   // The coast is the land model's (its own line and wave, the fall over its `shore`), with the
   // beach (`foreshore`) laid on as before. A cliff coast (the California Coast, generator 126) is
   // laid by the model's own `apply`, the function the finder read through `height`, with no beach:
   // `foreshore` would flatten the face's lower 16 m into sand.
   if(landM.coast?.cliff)y=landM.coast.apply(y,x,z);
   else if(landM.coast){const coast=landM.coast.share(x,z);y=foreshore(y*(1-coast)-s.waterMax*coast,coast);}
   return y;
  }
  // THE RANGE (the one hole not laid land first): `base` under the hole, the country back in over
  // the recipe's reach from the corridor. (The old path's `wideFade` bench easing, a sinking
  // recipe's lift, a recipe's `level` and the rock-tee perches were laid here too until step 11;
  // the range has none of them, and on a land-first course each is the land model's or laid above.)
  const fade=smooth((clearOf(x,z)-CLEAR_EDGE)/(landform.reach??bio.hills.reach)),floor=floorAt(x,z);
  let y=floor+(countryAt(x,z)-floor)*fade;
  // A coast that seeks play never ramps down within 5 m of a corridor's
  // envelope, and is sea from 25 m
  // (`nearest().d`, the real corridor, doglegs and all): the sea comes in
  // close and the holes' own ground stays a cliff above it.
  // SANDSTONE CLIFFS (`cliffCoast`, the California Coast; the owner, 8 November 2026: "actual craggy
  // cliffs on the ocean side that are part of the landscape ... like a sandstone cliff, with vertical
  // lines that trail into the water"; Torrey Pines' and Pebble Beach's in the owner's photographs).
  // The land drops to the sea over `width` metres at the coast line, its foot wandering in coves
  // and headlands (`cove` metres over 140 m) and fluted every few metres (`flute` metres of
  // vertical grooves); below it, rock ribs run out from the foot (`ribs` metres high, dying away
  // over 40 m), some breaking the surface. No inlets between holes: the sea is kept east of the line
  // alone (Monterey's ramp let it in wherever the ground stood 25 m from a hole -- the "pits").
  // PLACED, every number.
  // Round 2 (the owner: "very straight lines on the actual cliff part. And really sharp angles"):
  // the coast line is the holes' line in straight 10 m pieces, so it is averaged over 160 m first;
  // coves at two scales; the grooves soft (plain noise, not ridged).
  if(bio.edgeCoast&&bio.cliffCoast){const o=bio.cliffCoast;let base0=0;for(let k=-4;k<=4;k++)base0+=coastAt(z+k*20);base0/=9;
   const line=base0+o.cove*(fbm(z/150,3.3,cliffSalt,3)-.5)*2+o.cove*.4*(fbm(z/55,5.9,cliffSalt+3,2)-.5)*2+o.flute*(fbm(z/13,7.1,cliffSalt+1,2)-.5)*2,u=(x-line)/o.width;
   if(u>-1){const c=Math.min(1,Math.max(0,(u+1)/2)),k=c*c*(3-2*c),out=Math.max(0,x-line-o.width);
    const rib=o.ribs*Math.pow(fbm(z/22,x/50,cliffSalt+2,2),2.5)*Math.exp(-out/40);
    // Deep water at a cliff's foot (the sea's own depth setting is a beach's, a few metres, and
    // read as a pale sand flat against the rock).
    y=y*(1-k)+(-Math.max(9,s.waterMax*2)+rib)*k;}
   return y;}
  if(bio.edgeCoast){n??=nearest(x,z);const coast=smooth((x-(coastAt(z)+Math.sin(z/150)*30*(bio.coastSeek?.3:1)))/90)*(bio.coastSeek?smooth((n.d-5)/20):1);y=foreshore(y*(1-coast)-s.waterMax*coast,coast);}
  return y;
 }
 // OPEN WATER, AS OPPOSED TO GROUND THAT MERELY SITS LOW.
 //
 // Only the two biomes that have a coast can answer yes: elsewhere `land` may
 // go negative in a deep valley without any sea being there, and treating that
 // as ocean would refuse ponds and trim channels on perfectly dry ground.
 //
 // This is the raw landform, deliberately -- not `shapedLand`. Shaping is what
 // ponds and channels do TO the land, and no water body may decide it is on dry
 // ground because another one already dug a hole there.
 const isSea=bio.sea?((x,z)=>land(x,z)<0):(()=>false);
 // Every local modifier has compact, continuous support. Never switch height
 // functions at the nearest-hole boundary (that used to cut cracks into ridges).
 const modifiers=holes.map(h=>({h,minX:Math.min(h.worldTee.x,h.worldGreen.x)-180,maxX:Math.max(h.worldTee.x,h.worldGreen.x)+180,minZ:Math.min(h.worldTee.z,h.worldGreen.z)-180,maxZ:Math.max(h.worldTee.z,h.worldGreen.z)+180}));
 // Settle the ground to a level shelf under each pond rather than hunting for a
 // site that happens to be flat. Targets are read off the base landform, and the
 // green/tee modifiers below still override this where they overlap, so a pond
 // can never flatten a green complex.
 const pondSites=[],tooSteep=new Set(),seaPonds=!!biomeOf(s.biome).sea;
 // Shrink a pond toward ground it can actually sit on before giving up on it.
 // Levelling a shelf for a pond on a hillside means a deep cut, and cutting one
 // per pond flattened half the course; a smaller pond needs a smaller shelf.
 // A carry (generator 147) shrinks away from play: its near bank stays where the shot in crosses it.
 const shrinkPond=(p,factor)=>{const old={...p},keep=p.place==='carry'?-(p.side||0):0;p.rz*=factor;p.banks=Array.from({length:257},(_,j)=>{const b=hazardProfile(old,p.z+(j/256*2-1)*p.rz);return{x:b.x+keep*b.rx*(1-factor),rx:b.rx*factor};});p.x=p.banks[128].x;p.rx*=factor;p.reachX=Math.max(...p.banks.map(b=>Math.abs(b.x-p.x)+b.rx));};
 for(const h of holes)for(const p of h.ponds){
  let site=null;
  for(let attempt=0;attempt<5&&!site;attempt++){
   const reach=Math.max(p.reachX||p.rx,p.rz),c=h.toWorld(p),ring=[];
   // THE SEABED IS NOT STEEP GROUND, IT IS NOT A SITE.
   //
   // These samples judge whether the terrain around a pond is flat enough to
   // hold one. On a coast the ground falls to minus the water depth within tens
   // of metres of anywhere, so an unclamped sample read the sea as a cliff and
   // every island pond was rejected as too steep -- measured at zero ponds and
   // zero lakes per island course, against two of each everywhere else. Clamped
   // at the waterline the test judges the land; `drowned` below is what keeps a
   // pond out of the water, and it does it by refusing the site outright.
   for(let i=0;i<24;i++){const e=ovalRadius(p,i*Math.PI/12,2),q=h.toWorld({x:p.x+e.x,z:p.z+e.z});ring.push(Math.max(0,land(q.x,q.z)));}
   if(isSea(c.x,c.z)||Array.from({length:12},(_,i)=>{const e=ovalRadius(p,i*Math.PI/6,2);const q=h.toWorld({x:p.x+e.x,z:p.z+e.z});return isSea(q.x,q.z);}).some(Boolean)){tooSteep.add(p);break;}
   ring.sort((a,b)=>a-b);
   // The margin scales with the pond. Holding it at a fixed 34 m meant a pond
   // could shrink to a third of its size and still be judged over nearly the
   // same footprint, so the rise never fell and steep biomes lost every pond.
   const target=ring[Math.floor(ring.length*.3)],innerM=Math.max(11,Math.min(34,reach*.6));
   // On a sea's landscape, water that would stand under the beach band is no site (step 7,
   // generator 148; the fit's backstop, NO POND'S LIP IN THE BEACH BAND, is below): refused here,
   // before its shelf is cut, so no dry bench is left where it was.
   if(seaPonds&&target-WATER_FREEBOARD<waterLevel+BEACH_RISE){tooSteep.add(p);break;}
   // How far the ground stands above the shelf, across the rim and outward.
   // Margins run out from the pond's own outline, never from a circle around its
   // longest axis: circling a long thin pond levelled a disc many times its size.
   // Measured over the shelf that actually gets cut — the outline plus its
   // margin — and nothing further out. Sampling at fixed distances instead meant
   // the figure never fell as a pond shrank, so shrinking could never help and
   // hilly courses lost every pond.
   let rise=ring[ring.length-1]-target;
   for(let i=0;i<24;i++){const a=i*Math.PI/12,e=ovalRadius(p,a),len=Math.hypot(e.x,e.z)||1,ux=e.x/len,uz=e.z/len;
    for(const d of [innerM*.5,innerM]){const q=h.toWorld({x:p.x+e.x+ux*d,z:p.z+e.z+uz*d});rise=Math.max(rise,Math.max(0,land(q.x,q.z))-target);}}
   if(rise>15){shrinkPond(p,.78);continue;}
   const outerM=innerM+Math.max(45,Math.min(150,rise*6)),span=reach+outerM;
   site={h,p,x:c.x,z:c.z,reach,target,innerM,outerM,minX:c.x-span,maxX:c.x+span,minZ:c.z-span,maxZ:c.z+span};
  }
  if(site)pondSites.push(site);else tooSteep.add(p);
 }
 if(tooSteep.size)for(const h of holes)h.ponds=h.ponds.filter(p=>!tooSteep.has(p));
 // Ponds whose shelves overlap settle to one shared level, the lowest of them.
 // Two shelves at different heights meeting under a pond is what left its water
 // metres below its own bank: the rim sat on this pond's shelf while the outer
 // bank sampling reached into the neighbour's, and the level followed the lower.
 for(let pass=0;pass<pondSites.length;pass++){
  let merged=false;
  for(let i=0;i<pondSites.length;i++)for(let j=i+1;j<pondSites.length;j++){
   const a=pondSites[i],b=pondSites[j];
   if(a.target===b.target||Math.hypot(a.x-b.x,a.z-b.z)>a.reach+b.reach+70)continue;
   a.target=b.target=Math.min(a.target,b.target);merged=true;
  }
  if(!merged)break;
 }
 // LANDING PATCHES (land first, piece 6 part 1 step 7, plan 1.2). With no easing under a hole, a
 // drive could come down on whatever the land does there; so where the drives land -- the finder's
 // patches, one where each tee set's drive comes down and a par 5's second (`h.patches`) -- the ground is
 // blended toward a plane fitted to the land over the patch, its slope held to LANDING_MAX. An
 // ellipse LANDING_ALONG each way along the built line at the patch and the fairway's half width
 // plus LANDING_WIDE across, with a LANDING_SHOULDER back to the land; the plane is the least-squares
 // fit over a LANDING_FIT-square lattice inside the ellipse, through the samples' mean (so cut equals
 // fill over them; the plan said the height at the centre). Weighted as the pond shelves are, and
 // laid BEFORE them (shapedNoTees says why); greens win over both. Every number PLACED: 35 m (70 m along), 5 m (fairway plus 10 m
 // across), 30 m, 5% (plan 1.2; research Q4: about 7% cross slope at most in a level landing zone,
 // 4-5% where it falls), a 5 by 5 lattice.
 //
 // ONE PLANE FOR PATCHES THAT OVERLAP. A hole's good and average drives land about 40 m apart, so
 // their 70 m patches overlap, and a links pairs holes side by side; each with a plane of its own,
 // the pond-shelf weight (which runs away as a site reaches full strength) switched from one plane
 // to the other just outside an ellipse's edge, a crease of 15 to 26% across a landing area (the
 // first build, `land` tier, 18 holes). So patches whose ellipses overlap, on any hole, share one
 // plane fitted over all their samples; each keeps its own ellipse for the blend.
 const LANDING_SHOULDER=30,LANDING_MAX=.05,LANDING_FIT=5,POND_IN_PATCH=1.5;
 const patchSites=[];
 if(landM){
  for(const h of holes)for(const p of h.patches||[]){
   // The core: `landingCore` (above), the same ellipse a pond was sited clear of.
   const c=landingCore(h,p),{ux,uz,vx,vz,A,B}=c,pts=[];
   for(let i=0;i<LANDING_FIT;i++)for(let j=0;j<LANDING_FIT;j++){
    const a=(i/(LANDING_FIT-1)*2-1)*A,b=(j/(LANDING_FIT-1)*2-1)*B;
    if((a/A)**2+(b/B)**2>1+1e-9)continue;
    const x=c.x+a*ux+b*vx,z=c.z+a*uz+b*vz;
    pts.push({x,z,y:land(x,z)});
   }
   const R=Math.max(A,B)+LANDING_SHOULDER+2;
   // The tee this patch's drive comes from, carried on the patch by the finder (`p.tee`: 'blue'
   // the back tee's good drive, 'white' the middle tee's average, 'red' the forward tee's average;
   // null for a par 5's second), where the hole put it before siting, and the golfer's eye there
   // over the land (A LANDING PATCH FACES ITS TEE). A square root, not Math.hypot, for the branch
   // on L (hole-finder.js, SAME HOLES IN EVERY ENGINE).
   const tt=p.tee==='blue'?h.tees[Object.keys(h.tees)[0]]:p.tee?teeOn(h.tees,p.tee):null;
   let tee=null;
   if(tt){const tw=h.toWorld(tt),ex=c.x-tw.x,ez=c.z-tw.z,L=Math.sqrt(ex*ex+ez*ez);if(L>1)tee={x:tw.x,z:tw.z,eye:land(tw.x,tw.z)+TEE_EYE,ux:ex/L,uz:ez/L};}
   patchSites.push({h,x:c.x,z:c.z,ux,uz,vx,vz,A,B,pts,tee,minX:c.x-R,maxX:c.x+R,minZ:c.z-R,maxZ:c.z+R});
  }
  // Groups: two patches whose ellipses could touch (centres closer than the sum of their longer
  // half-axes) join, in order, so the grouping is the same in every worker -- and in every engine:
  // decided on positions and half-axes quantised to a micrometre (they came through sin and cos),
  // with a square root, not Math.hypot (hole-finder.js, SAME HOLES IN EVERY ENGINE). PLACED: 1e-6.
  const group=patchSites.map((_,i)=>i),find=i=>group[i]===i?i:(group[i]=find(group[i])),qP=v=>Math.round(v*1e6)/1e6;
  for(let i=0;i<patchSites.length;i++)for(let j=i+1;j<patchSites.length;j++){
   const a=patchSites[i],b=patchSites[j],ex=qP(a.x)-qP(b.x),ez=qP(a.z)-qP(b.z);
   // Two patches of ONE hole join while their shoulders could meet (LANDING_SHOULDER more): a par
   // 5's second patch 73 m past the third had its core 3 m from the group's and a plane 5 m lower,
   // a 4 m step across a fairway (6 December 2026, tests/corridor-seam).
   if(Math.sqrt(ex*ex+ez*ez)<qP(Math.max(a.A,a.B)+Math.max(b.A,b.B)+(a.h===b.h?LANDING_SHOULDER:0))){const ri=find(i),rj=find(j);if(ri!==rj)group[Math.max(ri,rj)]=Math.min(ri,rj);}
  }
  // Each group's plane: least squares over all its samples, y = m + gx (x - cx) + gz (z - cz)
  // about the samples' centroid, so m is their mean and cut equals fill over them (the plan said
  // the height at the centre); its slope held to LANDING_MAX.
  const planes=new Map();
  patchSites.forEach((t,i)=>{const r=find(i);if(!planes.has(r))planes.set(r,[]);planes.get(r).push(...t.pts);});
  for(const [r,pts] of planes){
   const n=pts.length,cx=pts.reduce((t,q)=>t+q.x,0)/n,cz=pts.reduce((t,q)=>t+q.z,0)/n,m=pts.reduce((t,q)=>t+q.y,0)/n;
   let sxx=0,szz=0,sxz=0,sxy=0,szy=0;
   for(const q of pts){const dx=q.x-cx,dz=q.z-cz,dy=q.y-m;sxx+=dx*dx;szz+=dz*dz;sxz+=dx*dz;sxy+=dx*dy;szy+=dz*dy;}
   const det=sxx*szz-sxz*sxz;
   let gx=det>1e-9?(sxy*szz-szy*sxz)/det:0,gz=det>1e-9?(szy*sxx-sxy*sxz)/det:0;
   const g=Math.hypot(gx,gz);if(g>LANDING_MAX){gx*=LANDING_MAX/g;gz*=LANDING_MAX/g;}
   planes.set(r,{cx,cz,m,gx,gz});
  }
  // A LANDING PATCH FACES ITS TEE (6 December 2026). The fitted plane can lie flat, or fall, where
  // the hole climbs to it; then the golfer's eye stands below the plane carried back to the tee and
  // sees only the patch's near lip (12 of 21 blind tee shots on the `land` tier, 18 holes). So the
  // plane's slope along the line from each member's tee to its patch is raised -- rising away from
  // the tee, never below the fitted slope -- until the plane at the tee passes LANDING_FACE below the
  // eye (TEE_EYE over the land at the tee's home), up to LANDING_ALONG_MAX along that line, or that
  // cap where it cannot reach; the cross slope keeps the fit's (held to LANDING_MAX above). A
  // group keeps its one plane, which answers every member's tee, the rearmost first, in three
  // passes. (Tried and not taken: no grouping within a hole, each patch its own facing plane --
  // 15 blind against 12, and 52 landing zones over 15% against 30.) PLACED: 0.5 m, 7%.
  const LANDING_FACE=.5,LANDING_ALONG_MAX=.07;
  const cons=new Map();
  patchSites.forEach((t,i)=>{if(!t.tee)return;const r=find(i);if(!cons.has(r))cons.set(r,[]);cons.get(r).push(t.tee);});
  for(const [r,list] of cons){
   const P=planes.get(r);
   for(let pass=0;pass<3;pass++)for(const c of list){
    const over=P.m+P.gx*(c.x-P.cx)+P.gz*(c.z-P.cz)-(c.eye-LANDING_FACE),L=(P.cx-c.x)*c.ux+(P.cz-c.z)*c.uz;
    if(over<=0||L<=1)continue;
    const ga=P.gx*c.ux+P.gz*c.uz,want=Math.min(LANDING_ALONG_MAX,ga+over/L);
    if(want>ga){P.gx+=(want-ga)*c.ux;P.gz+=(want-ga)*c.uz;}
   }
  }
  patchSites.forEach((t,i)=>{t.plane=planes.get(find(i));delete t.pts;});
  // NO POND STANDS ABOVE ITS OWN LANDING (piece 6, part 4, step 6; generator 147): a pond whose
  // shelf level (`target`, what its rim is cut to) stands more than POND_OVER_PATCH above the plane
  // of one of its own hole's landing patches, at a rim point within POND_OVER_REACH of that patch's
  // core, is dropped: water perched over a fairway's landing (the two of TODO's 9-hole count) is
  // what the hold of POND_IN_PATCH below otherwise ramps a landing up toward. PLACED: 3 m, 40 m.
  const POND_OVER_PATCH=3,POND_OVER_REACH=40,perched=new Set();
  for(const st of pondSites)for(const t of patchSites){
   if(t.h!==st.h||!t.plane)continue;
   for(let i=0;i<24&&!perched.has(st.p);i++){const e=ovalRadius(st.p,i*Math.PI/12),q=st.h.toWorld({x:st.p.x+e.x,z:st.p.z+e.z});
    if(outsideLandingCore(t,q.x,q.z)>POND_OVER_REACH)continue;
    const P=t.plane;if(st.target-(P.m+P.gx*(q.x-P.cx)+P.gz*(q.z-P.cz))>POND_OVER_PATCH)perched.add(st.p);}
  }
  if(perched.size){for(let i=pondSites.length-1;i>=0;i--)if(perched.has(pondSites[i].p))pondSites.splice(i,1);for(const h of holes)h.ponds=h.ponds.filter(p=>!perched.has(p));}
  pondsPerched+=perched.size;
 }
 const capOut=[],capPlane=[];
 function shapedNoTees(x,z){let y=land(x,z),capN=0;
 // The landing patches (above) come FIRST on a land-first course, then the pond shelves, then the
 // greens. The plan had the shelves first; the builder tried both on the `land` tier at 18 holes
 // (6 December 2026): with the patch laid over a shelf, a pond biting into a landing area met a
 // tilted plane and was cut into it (78 landing zones over 15%, 23 blind tee shots); with the shelf
 // laid over the patch the pond keeps its level bench (51 and 14). RESEARCH, *Piece 6: land first*.
 if(patchSites.length){
  let patchBlend=0,pw=0,pt=0;
  for(const t of patchSites){
   if(x<t.minX||x>t.maxX||z<t.minZ||z>t.maxZ)continue;
   const dx=x-t.x,dz=z-t.z,a=dx*t.ux+dz*t.uz,b=dx*t.vx+dz*t.vz,r=Math.hypot(a/t.A,b/t.B);
   const out=r<=1?0:(r-1)*Math.hypot(a,b)/r,w=1-smooth(out/LANDING_SHOULDER);
   if(w<=0)continue;
   const weight=w/(1.001-w);
   const P=t.plane;
   const py=P.m+P.gx*(x-P.cx)+P.gz*(z-P.cz);
   capOut[capN]=out;capPlane[capN++]=py;
   patchBlend=Math.max(patchBlend,w);pw+=weight;pt+=weight*py;
  }
  if(patchBlend>0)y=y*(1-patchBlend)+pt/pw*patchBlend;
 }
 const yPatched=y;
 // Overlapping pond shelves are averaged with a weight that runs away as a site
 // reaches full strength, so the pond you are standing beside decides the level
 // while the field stays continuous. Applying each site in turn let a pond in a
 // valley drag the shelf under a pond on a hill down to its own level; picking
 // only the nearest instead put a cliff wherever the winner changed.
 let pondBlend=0,weightSum=0,targetSum=0,topShore=0;
 for(const s of pondSites){
  if(x<s.minX||x>s.maxX||z<s.minZ||z>s.maxZ)continue;
  const q=s.h.toLocal({x,z}),metric=hazardMetric(q.x,q.z,s.p);
  const shore=metric<=1?0:pondShore(s.p,q.x,q.z);
  const b=1-smooth((shore-s.innerM)/(s.outerM-s.innerM));
  if(b<=0)continue;
  const weight=b/(1.001-b);
  if(b>pondBlend)topShore=shore;
  pondBlend=Math.max(pondBlend,b);weightSum+=weight;targetSum+=weight*s.target;
 }
 if(pondBlend>0)y=y*(1-pondBlend)+targetSum/weightSum*pondBlend;
 // A POND SHELF INSIDE A LANDING PATCH (6 December 2026: a shelf whose band reached 90 m dropped a
 // landing 7 m below its patch, half the tees over 10 m above their landing on Parkland and
 // Seaside). Inside a patch's core ellipse the shelf lowers the ground at most POND_IN_PATCH below
 // the patch's plane; the rest of its lowering is taken up between the core's edge and the pond (a
 // share out / (out + shore) of it, so all of it at the pond's edge, none at the core's), faded out
 // over the patch's own shoulder; on the pond itself, nothing is held. Only where a patch is, so
 // only on a land-first course. PLACED: 1.5 m. (Measured, 18 courses: tees over 10 m 16 to 12 alone;
 // landing zones over 15% away from hazards 35 to 17, at hazards 27 to 46 -- the total level.)
 // EVERY PATCH IN REACH, BLENDED (6 December 2026, tests/corridor-seam): taking the nearest core's
 // plane alone switched planes where two patches' reaches met, a 2 m step (Seaside FAIRWAY's 7th,
 // bend 0.39). Each patch's hold is weighted as the patches themselves are.
 // AND NOT ABOVE IT EITHER (generator 108, 6 December 2026): a pond moved out from the hole (POND_CLEAR,
 // `generateCourse`) can stand up a valley side, and its shelf, whose target is the level round its
 // rim, then RAISED a landing toward it (Parkland S4's 9th at 9 holes: 31% across the landing). The
 // hold is symmetric: a shelf lifts the ground at most POND_IN_PATCH above the patch's plane, taken
 // up toward the pond with the same share and faded over the same shoulder.
 if(pondBlend>0&&capN){
  let most=0,ws=0,ls=0;
  for(let i=0;i<capN;i++){
   const o=capOut[i],floor=Math.min(yPatched,capPlane[i]-POND_IN_PATCH),ceil=Math.max(yPatched,capPlane[i]+POND_IN_PATCH),f=1-smooth(o/LANDING_SHOULDER);
   if(f<=0)continue;
   const share=topShore>0?o/(o+topShore):1,lift=(y<floor?floor-y:y>ceil?ceil-y:0)*(1-share),wt=f/(1.001-f);
   most=Math.max(most,f);ws+=wt;ls+=wt*lift;
  }
  if(ws>0)y+=most*ls/ws;
 }
 // Greens shaped one after another (PROJECT_HANDOFF *greens shaped in turn drag
 // each other*: Architect blended them together, since its routing put greens
 // close; the generator keeps its order exactly, and went on doing so when
 // Architect was removed, 2 November 2026).
 for(const {h,minX,maxX,minZ,maxZ} of modifiers){if(x<minX||x>maxX||z<minZ||z>maxZ)continue;const p=h.toLocal({x,z});if(h.greens){y=rangeGreensShape(h,p,y,base,s.fringe);continue;}const d=greenDistance(h,p.x,p.z);
 // The shoulder is never wider than 100 m, so past it the blend below is
 // exactly nothing (smooth clamps at 1) whatever the green's height. Asking for
 // the green's contour first, as this did, was a third of what shaping an
 // eighteen cost -- for points a hundred metres and more from any green.
 if(d-s.fringe-1>=100)continue;
 // Raised and sunken greens (greenPedestal in course-plan.js): the green and its
 // collar lifted or dropped as one, with banks beyond the collar. Inside the
 // blend, so the shoulder still carries the terrain back to the land around it.
 // On a land-first course the green stands on the finder's site height (`greenBase`, the median of
 // the land's macro over the green's disc), not on the long shape (step 7).
 const greenY=(landM&&h.greenBase!=null?h.greenBase:floorAt(h.worldGreen.x,h.worldGreen.z))+greenContour(h,p.x,p.z)+greenPedestal(h,d),shoulder=40+Math.min(60,Math.abs(y-greenY)*4),blend=1-smooth((d-s.fringe-1)/shoulder);
 if(blend>0)y=y*(1-blend)+greenY*blend;}
 return y;}
 // A tee is a terrace cut into whatever the rest of the shaping already
 // decided, so its height is sampled from shapedNoTees rather than from the
 // raw landform: levelling to land() put a step wherever a tee sat inside a
 // green shoulder or a pond shelf. The ramp off the pad widens with the drop
 // it has to absorb, the way a green shoulder does. A fixed five-metre ramp
 // left a wall around every pad once the ground got steep.
 // Squared to the same aim the markers use, so the box and the markers on it
 // point the same way.
 for(const h of holes){
  // A PROVISIONAL FACING: siting has not run yet, so every tee is still where
  // the hole first put it. It is recomputed the moment a pad lands on its real
  // site -- squaring a tee to the shot from somewhere it no longer is was why
  // they still pointed the wrong way after the shape work.
  //
  // EVERY MAT ON A RANGE FACES STRAIGHT DOWN THE FIELD. They sit side by side
  // at the same distance, so squaring each to the middle of the fairway turns
  // the outer two by a few degrees and they stop being the same mat -- which
  // is the one thing a range may not do.
  for(const t of Object.values(h.tees)){
   if(h.range){t.ux=0;t.uz=1;continue;}
   const target=teeAim(h,t);
   const dx=target.x-t.x,dz=target.z-t.z,len=Math.hypot(dx,dz)||1;
   t.ux=dx/len;t.uz=dz/len;
  }
 }
 const teePads=[];
 for(const h of holes){
  const all=Object.entries(h.tees);
  for(const [key,t] of all){
   const p=teePad(t);
   if(!p)continue;
   const q=h.toWorld({x:p.x,z:p.z});
   // A pad carries every marker standing on it -- itself, plus any marker that
   // has no pad of its own and names this one (`on`, a complex's rider; one that
   // names none stands on every pad, as the old long par 3 tee had it). They move
   // together or the markers end up off the ground they tee from.
   // A complex's pad (generator 138) has its own centre across (`px`), half-width, corner, the gap
   // it keeps to the pad in front and its kind; `along`: each marker's place down the pad's centre
   // line, so the markers are laid back on that line once the pad is squared to the shot.
   const markers=[t,...all.filter(([k,m])=>m!==t&&teePad(m)===null&&(m.on==null||m.on===key)).map(([,m])=>m)];
   // (Generator 140: `tier`, `step` and the tier's `partner`, the other tier of its complex; `fx`,
   // `fz` the pad's fall, `padLevel`.)
   teePads.push({h,t,rz:p.rz,hx:p.hx,r:p.r,px:p.x,own:p.own,gap:t.pad?.gap,kind:t.pad?.kind,tier:!!t.pad?.tier,step:t.pad?.step??0,partner:null,fx:0,fz:0,localZ:p.z,x:q.x,z:q.z,ux:p.ux,uz:p.uz,
    markers,along:markers.map(m=>m.z-p.z),refused:0,tried:0});
  }
  const tiers=teePads.filter(p=>p.h===h&&p.tier);
  if(tiers.length===2){tiers[0].partner=tiers[1];tiers[1].partner=tiers[0];}
 }
 // Must cover the apron plus the WIDEST ramp, or the falloff is cut off part
 // way down and the cut is a crease. At the old 78 a full-lift pad wanted 98
 // and got 64, which is where the one 13.5 degree outlier came from.
 const PAD_REACH=115;
 // THE SURROUND COUNTS, NOT JUST THE GREEN. The guard used to stop at the
 // fringe plus four metres, which leaves the mown surround outside it -- so a
 // tee's shoulder could still fall across maintained turf beside a green. On a
 // gentle ramp that went unnoticed; on the short steep shoulder it reads as a
 // brown scar, because mown grass is tinted dry past about six degrees and a
 // tee bank is far steeper than that.
 const greenGuards=holes.map(h=>{
  const c=h.worldGreen??h.worldPin,keep=h.greenSize*Math.max(1,h.greenAspect)+s.fringe+s.semiRough+4;
  return {x:c.x,z:c.z,keep,fade:keep+16};
 });
 // A TEE COMPLEX IS LEVELLED AS ONE THING, NOT AS THREE INDEPENDENT PADS.
 //
 // Each pad used to read its own height straight off the shaped landform, and
 // the three sit at 0%, 9% and 18% down the hole -- so on any hole that climbs
 // off the tee the order simply inverted, with the back tee lowest. That is not
 // a bug in the shaping; there was never a rule saying the back tee should be
 // the high one. Measured over 270 holes, 34% had at least one tee stacked
 // backwards, worst single step 2.9 m.
 //
 // Two things happen here, and they are the same lever: deciding the complex's
 // level deliberately instead of reading it off the ground.
 // (TEE_SLIDE, 20 m, is at the top of the file since generator 109: the turf mask reads it.)
 // (TEE_STEP and TEE_ORDER_RAISE, the order rule, and TEE_LIFT_OLD hold for an old pad only since
 // generator 140: a complex's pad is benched, `padShape`.)
 const TEE_STEP=.35,TEE_TRIES=44,TEE_ORDER_RAISE=1,TEE_TIER_PULL=.3,TEE_SHRINK=[1,.85,.7,.55];
 // A TEE IS SITED ON GROUND THAT SUITS IT, RATHER THAN CUT INTO GROUND THAT
 // DOES NOT.
 //
 // Every tee used to go straight down the middle at a fixed fraction of the
 // hole's length, and the land was then forced to become a tee there. Every
 // complaint about how they looked came from that one decision: the wide
 // excavated footprint, the ramps reaching into greens, the sense of a pad
 // dropped onto a hillside rather than built into it.
 //
 // Turned round, each pad now tries a few dozen nearby sites and takes the one
 // the ground already suits. Flat ground scores best, so most tees barely need
 // moving earth at all -- which is the actual cure, since the footprint only
 // ever existed to absorb a drop we were creating ourselves.
 //
 // It also gives the variety for free. Nothing says "put the back tee on a
 // rise" or "tuck the forward tee beside the fairway"; those simply win on
 // ground where they are the flattest, clearest option.
 //
 // WHY THE SITES ARE BOUNDED. Tees are chosen long before any terrain exists,
 // and the rest of the hole is built from them -- where the fairway starts,
 // where ponds and bunkers sit. Re-siting freely here would pull the hole out
 // from under its own features. So a pad may slide across the hole as far as
 // the corridor allows and up to TEE_SLIDE along it, which is enough for every
 // shape the owner asked for and little enough that nothing downstream moves.
 // Yardage is recomputed from where the tee actually ends up.
 const blindRng=random(s.seed+':blind-tees'),blindShare=(s.blindTees??0)/100;
 const siteRng=random(s.seed+':tee-sites');
 for(const h of holes){
  const keepBlind=blindRng()<blindShare;
  const pads=teePads.filter(p=>p.h===h);
  if(!pads.length)continue;
  // Forward-most first, so a tee behind it knows what height it has to beat.
  const order=[...pads].sort((a,b)=>b.localZ-a.localZ);
  let aheadZ=Infinity,aheadLevel=-Infinity,aheadRz=TEE_PAD.z,aheadX=0;
  const placed=[];
  for(const pad of order){
   let {hx:rx,rz}=collarOf(pad);
   // How the ground reads over the whole collar, not just at a point: a site
   // is only as good as its worst corner.
   // (`raw`: the 12 rim heights in order, then the centre, for a complex's fall and a tier pair's
   // level, generator 140.)
   const survey=(cx,cz)=>{
    const ys=[];
    for(let i=0;i<12;i++){
     const a=i*Math.PI/6;
     const q=pad.h.toWorld({x:cx+Math.cos(a)*rx*.9,z:cz+Math.sin(a)*rz*.9});
     ys.push(shapedNoTees(q.x,q.z));
    }
    const c=pad.h.toWorld({x:cx,z:cz});
    ys.push(shapedNoTees(c.x,c.z));
    const raw=[...ys];
    ys.sort((m,n)=>m-n);
    return {lo:ys[0],hi:ys[ys.length-1],mid:ys[ys.length>>1],spread:ys[ys.length-1]-ys[0],raw,cx,cz};
   };
   // The room this pad has. Never past the start of mown turf, never past the
   // pad ahead of it, and never so far across that it leaves the hole.
   const home={x:pad.px,z:pad.localZ};
   const backLimit=home.z-TEE_SLIDE;
   const homeW=h.rockTee?h.toWorld(home):null,homeQ=homeW?perchAt(homeW.x,homeW.z):null,onPerch=!!homeQ&&homeQ.d<.55;
   // Never nearer the pad in front than 14 m centre to centre less this pad's half-length (an old
   // pad: 10.4 m of clear ground between two 7.2 m pads); a complex's pad (generator 138) keeps its
   // own gap (tee-complex.js) from the front pad's back edge.
   // And its mown collar as far short of the mown turf as an old pad's was (10 m from the pad, 8.4 m
   // from its collar): a complex's collar reaches TEE_COLLAR past the pad (generator 140).
   const mowGap=pad.own?rz+10-TEE_PAD.z*(TEE_APRON_SCALE-1):pad.rz+10;
   const frontLimit=Math.min(home.z+TEE_SLIDE,(h.mowStart??h.fairwayStart)-mowGap,aheadZ-pad.rz-(pad.gap==null?14:aheadRz+pad.gap));
   // The height this pad should keep to on a land-first course (the score's last term, below):
   // the back tee (sited last) the finder's `teeBase`, a forward pad the land's macro at its home.
   const teeGoal=!landM||h.teeBase==null?null:pad===order[order.length-1]?h.teeBase:(q=>landM.macro(q.x,q.z))(h.toWorld(home));
 // GROUND AS IT WILL BE ONCE THE TEES ALREADY BUILT ON THIS HOLE ARE THERE.
   //
   // The blindness check read the shaped land WITHOUT any tee pads in it, so
   // it could not see the one thing the owner reported being unable to see
   // over -- the tee box in front of you. Measured from the real tee over the
   // real ground, 13% of shots were blocked by more than a metre where this
   // check believed 3%, and a fifth of those were blocked by another tee.
   //
   // Pads are sited forward-most first, so by the time a back tee is judged
   // the tees in front of it are already placed and their levels are known.
   // (A complex's pads since generator 140: shaped as `shapedLand` shapes them, `padShape`, the
   // flat tops, the falls, the banks and the bank between two tiers, blended as it blends them.)
   const built=(x,z)=>{
    if(pad.own&&landM&&placed.length){
     const y0=shapedNoTees(x,z);let blend=0,ws=0,ts=0;
     for(const p of placed){const {b,target}=padShape(p,x,z,y0);if(b<=0)continue;const wt=b/(1.001-b);blend=Math.max(blend,b);ws+=wt;ts+=wt*target;}
     return blend>0?y0*(1-blend)+ts/ws*blend:y0;
    }
    const q=pad.h.toLocal({x,z});
    for(const p of placed){
     const f=teeFrame(q.x-p.px,q.z-p.localZ,p.ux,p.uz);
     if(teeBox(f.across,f.along,p.hx*TEE_APRON_SCALE,p.rz*TEE_APRON_SCALE,p.r*TEE_APRON_SCALE)<0)return p.y;
    }
    // AND THEIR BANKS, on a land-first course (6 December 2026): with the order capped
    // (TEE_ORDER_RAISE, below) a back tee can stand below the pad in front of it, and that pad's
    // bank, not its flat top, is what hides the drive; read without it the sight lift saw nothing
    // to clear: blind tee shots read 42 without the banks and 33 with them (15 courses of 18
    // holes, as the shaping stood that hour). The bank as shapedLand makes it, pad by pad, the
    // highest winning (shapedLand averages them; this check only needs what stands in the way).
    if(landM&&placed.length){
     const y0=shapedNoTees(x,z);let y=y0;
     for(const p of placed){
      const {b}=padShape(p,x,z,y0);
      if(b>0)y=Math.max(y,y0*(1-b)+p.y*b);
     }
     return y;
    }
    return shapedNoTees(x,z);
   };
   // The collar's outline, sampled, for a site at (cx, cz), the collar scaled by k. An old pad: 12
   // points by angle onto its box, as ever. A complex's pad (generator 138; up to 60 m long): equal
   // steps round its box, a point every 5 m or closer (PLACED), so a long pad's sides are read along
   // their length rather than bunched at their middles.
   // (Since generator 140 a complex's collar is the pad, scaled by k when it is made smaller, plus
   // TEE_COLLAR, `collarOf`; `P` another pad than this one, the tier behind a forward tier.)
   const rimNOf=P=>{if(!P.own)return 12;const c=collarOf(P);return Math.max(12,4*Math.ceil((c.hx+c.rz)/5));};
   const rimN=rimNOf(pad);
   const rimAt=(cx,cz,i,k,P=pad,N=rimN)=>{
    if(!P.own){
     const a=i*Math.PI/6,c=Math.cos(a),n=Math.sin(a);
     const kk=Math.min(Math.abs(c)>1e-6?rx/Math.abs(c):1e9,Math.abs(n)>1e-6?rz/Math.abs(n):1e9);
     // c is across the line of play and n is along it, so the outline turns
     // with the pad instead of with the hole.
     return {x:cx+c*kk*pad.uz+n*kk*pad.ux,z:cz-c*kk*pad.ux+n*kk*pad.uz};
    }
    const ax=P.hx*k+TEE_COLLAR,az=P.rz*k+TEE_COLLAR,d=(i+.5)/N*4*(ax+az);
    let c,n;
    if(d<2*ax){c=-ax+d;n=az;}else if(d<2*ax+2*az){c=ax;n=az-(d-2*ax);}
    else if(d<4*ax+2*az){c=ax-(d-2*ax-2*az);n=-az;}else{c=-ax;n=-az+(d-4*ax-2*az);}
    return {x:cx+c*P.uz+n*P.ux,z:cz-c*P.ux+n*P.uz};
   };
   // Nothing a tee may not stand on, round the collar. `count`: a site refused for another hole's
   // ground is counted on the pad (`refused`, of `tried`; generator 138, part 3's step 1 could not
   // count it from outside), as the bench's `teeparts` reads it from `teeSites`.
   const blockedAt=(cx,cz,k,count,P=pad)=>{
    const N=rimNOf(P);
    for(let i=0;i<N;i++){
     const {x:lx,z:lz}=rimAt(cx,cz,i,k,P,N);
     const surf=localSurface(h,lx,lz);
     if(surf==='green'||surf==='fringe'||surf==='water'||surf==='sand')return true;
     // And clear of the green's mown surround, not merely of the green.
     if(greenDistance(h,lx,lz)<s.fringe+s.semiRough+4)return true;
     const q=h.toWorld({x:lx,z:lz});
     if(isSea(q.x,q.z))return true;
     if(nearby(q.x,q.z)!==h){if(count)pad.refused++;return true;}
    }
    return false;
   };
   let best=null;
   // A TIER PAIR IS SITED AS ONE (generator 140). The forward tier, sited first, keeps room for the
   // back one (`backTier`, above in the loop); the back tier then stands on the forward tier's axis
   // behind it, its collar meeting the forward tier's, facing the same way (`rigid`), unless that
   // spot is refused, when it is sited as before with the pull toward the forward tier
   // (`backOfPair`).
   let worst=null;
   const names=pad.markers.map(m=>Object.keys(h.tees).find(k=>h.tees[k]===m));
   // The sets on this pad seen from a site (cx, cz) at `level`: how many see none of their landing
   // zone (`blind`), and the most any stands above its zone's centre (`above`). The markers are moved
   // there for the call (`landingView` reads `h.tees`) and put back.
   // The eye stands `raise` higher: the lift the pad may still take (`mayLift`), so a site the
   // capped lift lets see is not priced as blind: TEE_LIFT_CAP for most kinds, a free-form pad's
   // TEE_FREE_LIFT 0.5 m since generator 143 (`liftCap`; none from 140 to 142). (Lifting a free-form
   // pad without counting its 0.5 m here bought almost nothing, blind tee shots 86 to 85 at 9 holes:
   // RESEARCH, *A small lift for the free-form tees*.)
   const mayLift=keepBlind||!pad.own?0:liftCap(pad.kind,TEE_LIFT_CAP);
   const sightOf=(cx,cz,level,raise=0)=>{
    const ddx=cx-home.x,ddz=cz-home.z;let blind=0,above=-Infinity;
    for(const m of pad.markers){m.x+=ddx;m.z+=ddz;}
    for(const name of names){
     const v=name&&landingView(h,name,level+raise+TEE_EYE,built);
     if(!v)continue;
     if(v.visible===0)blind++;
     above=Math.max(above,level-v.landY);
    }
    for(const m of pad.markers){m.x-=ddx;m.z-=ddz;}
    return {blind,above};
   };
   // How many sets on the pads `list` see none of their landing zone with each pad at its level in
   // `levels` plus `raise`; and the least lift from `lift` up, in TEE_LIFT_STEP steps to `cap`, that
   // leaves none blind (`lift` itself if none does). The markers stand where they will (the pads are
   // squared by then).
   const blindOf=(list,levels,raise)=>{
    let n=0;
    list.forEach((P,i)=>{for(const m of P.markers){
     const name=Object.keys(h.tees).find(k=>h.tees[k]===m),v=name&&landingView(h,name,levels[i]+raise+TEE_EYE,built);
     if(v&&v.visible===0)n++;
    }});
    return n;
   };
   // A COMPLEX'S PADS ARE LIFTED ONLY WHEN `landingView` FINDS ONE OF THEIR SETS BLIND, and only as
   // far as lets every set see: the least of `sightline`'s lift (`lift`, capped) and the
   // TEE_LIFT_STEP steps to `cap` (PLACED: 0.3 m) that does; none if no lift up to the cap sees (a
   // lift that buys no sight only stands the pad proud). (`sightline` alone lifted pads that
   // already saw: more pads over 1 m proud than before step 3.) The rule is tee-complex.js
   // `leastLift`, tested there.
   const seeLift=(list,levels,lift,cap)=>leastLift(L=>blindOf(list,levels,L)>0,{lift,cap,step:TEE_LIFT_STEP});
   const backTier=pad.tier&&pad.partner&&!placed.includes(pad.partner)?pad.partner:null;
   const backOfPair=pad.tier&&!!pad.partner&&placed.includes(pad.partner);
   if(backOfPair){
    const F=pad.partner,d=F.rz+pad.gap+pad.rz,cx=F.px-d*F.ux,cz=F.localZ-d*F.uz;
    pad.ux=F.ux;pad.uz=F.uz;
    pad.tried++;
    if(!blockedAt(cx,cz,1,true)){const g=survey(cx,cz);best={score:0,cx,cz,level:g.mid,g};pad.rigid=true;}
   }
   for(let attempt=0;attempt<TEE_TRIES&&!pad.rigid;attempt++){
    // The first attempt is where the hole put it, so a good original site is
    // never thrown away for a worse one.
    const cz=attempt===0?home.z:backLimit+siteRng()*(frontLimit-backLimit);
    if(cz>frontLimit)continue;
    const side=siteRng()<.5?-1:1,corridor=fairwayWidth(h,cz,0,side);
    // On a land-first course the finder chose the tee's ground, so a pad keeps within 12 m
    // (LAND_TEE_REACH, PLACED) of the line rather than wandering 34 m past the semi-rough.
    const reach=landM?LAND_TEE_REACH:corridor+s.semiRough+34;
    const cx=attempt===0?home.x:h.center(cz)+side*(corridor*.15+siteRng()*(reach-corridor*.15));
    // A tee on a rock outcrop stays on the flat cut for it, its home (`rockTees`). After the
    // draws, so a course without one takes the same numbers as before.
    if(onPerch&&attempt>0)continue;
    // Nothing a tee may not stand on. Sampled round the collar, because a pad
    // half on a green is as wrong as a pad wholly on one.
    // Round the collar's outline. A box has corners, and a corner on a green
    // is as wrong as a whole pad on one.
    const rim=i=>rimAt(cx,cz,i,1);
    pad.tried++;
    if(blockedAt(cx,cz,1,true))continue;
    // A FORWARD TIER'S SITE MUST LEAVE ITS BACK TIER ROOM (generator 140): the back tier stands on
    // its axis behind it, collars meeting, so that spot too must clear every hard rule.
    if(backTier){
     const d=pad.rz+backTier.gap+backTier.rz,save=[backTier.ux,backTier.uz];
     backTier.ux=pad.ux;backTier.uz=pad.uz;
     const no=blockedAt(cx-d*pad.ux,cz-d*pad.uz,1,false,backTier);
     backTier.ux=save[0];backTier.uz=save[1];
     if(no)continue;
    }
    // NO TWO COLLARS SHOULD TOUCH. Siting can move a tee sideways, and nothing
    // said it had to keep out of its neighbour's way -- measured, the mown
    // collars overlapped on 12% of tee pairs, which is the merged blob of
    // green the owner reported. The pads themselves almost never clashed, so
    // checking those alone would have missed it.
    //
    // A PENALTY RATHER THAN A BAN, because a ban leaves nowhere to go on a
    // tight hole and the tee falls back to where it started -- which is often
    // the overlapping spot it was trying to escape. Scored, the worst site
    // still beats no site.
    let clash=0;
    for(let i=0;i<rimN;i++){
     const {x:lx,z:lz}=rim(i);
     for(const p of placed){
      const f=teeFrame(lx-p.px,lz-p.localZ,p.ux,p.uz),k=collarOf(p);
      const d=teeBox(f.across,f.along,k.hx,k.rz,k.r);
      if(d<0)clash=Math.max(clash,-d);
     }
    }
    const g=survey(cx,cz);
    // Sat at the middle of what the ground is doing, so the cut and the fill
    // are the same size and neither is large.
    const level=g.mid;
    // ONE MEASURE OF BLIND ON A COMPLEX'S PAD (generator 140): `landingView`, the finder's and the
    // bench's, below, after the cheap terms; an old pad keeps `sightline`'s.
    const blind=pad.own?0:Math.max(...pad.markers.map(m=>
     sightline(h,{x:m.x+(cx-home.x),z:m.z+(cz-home.z)},level+TEE_EYE,built).over));
    // Lower is better. Flatness dominates: it is both how little digging the
    // site needs and how much it already looks like a tee.
    let score=g.spread*3
     // (The order's term on an old pad only since generator 140: a complex's tees step with the land.)
     +(pad.own?0:Math.max(0,aheadLevel+TEE_STEP-level)*2.5)
     +blind*TEE_SEE
     // A TIERED COMPLEX'S PADS (generator 138) overlap their collars by design and keep together:
     // no clash between them, and a pull toward the pad in front's line and its back edge
     // (TEE_TIER_PULL, 0.3 a metre off, PLACED), so the siting moves the complex rather than scattering it.
     // (Since generator 140 the back tier stands where its forward tier puts it, `rigid`, and is sited
     // here only when that spot is refused; the forward tier is scored as a separate pad.)
     +(backOfPair?(Math.abs(cx-aheadX)+Math.max(0,aheadZ-aheadRz-pad.rz-pad.gap-cz))*TEE_TIER_PULL:clash*4)
     +Math.abs(cx-h.center(cz))*.02
     // STAGGERED, BECAUSE A TEE DIRECTLY IN FRONT IS A TEE YOU LOOK OVER.
     // A quarter of consecutive pairs used to sit within 1.5 m of each other
     // sideways, which is in line. A preference and not a rule: on a tight
     // hole there may be nowhere to go, and a tee in line beats no tee.
     //
     // AGAINST EVERY TEE ALREADY PLACED, not only the one immediately in front.
     // Blue can sit in line with red while white is in line with neither, and
     // the pair that matters is whichever two share a sightline -- measured,
     // 110 of 945 pairs had collars overlapping sideways while this looked only
     // at consecutive ones. The worst offender decides the penalty, so moving
     // clear of one tee cannot be paid for by sliding into another.
     // NOT ON A TIERED COMPLEX (generator 138): its pads stand in line, edge to edge, by design.
     // (Since generator 140, against every pad but the other tier.)
     +placed.reduce((worst,p)=>p===pad.partner?worst:Math.max(worst,Math.max(0,TEE_STAGGER-Math.abs(cx-p.px))),0)*TEE_STAGGER_W
     // ON THE FINDER'S RISE (land first, step 7): a pad keeps to the height the finder chose it for
     // rather than climbing a shoulder. The back tee's goal is the finder's own `teeBase`; a forward
     // pad's, the land's broad height (`macro`) at its home site.
     +(teeGoal==null?0:Math.abs(level-teeGoal)*TEE_BASE_W);
    // SEEN AND NOT TOO HIGH, ON A COMPLEX'S PAD (generator 140), asked only of a site whose cheap
    // terms could still beat the best (the wait): `landingView` from each set on the pad, its markers
    // moved here, the eye TEE_EYE over the pad's level, over the ground with the pads already built
    // (`built`). A set that sees none of its landing zone costs TEE_SIGHT.blind (not on a hole that
    // drew `keepBlind`: it is not moved for sight); a tee more than TEE_SIGHT.over m above its
    // landing costs TEE_SIGHT.high a metre, and one more than TEE_SIGHT.refuse m is refused (a rock
    // tee exempt: the owner's outcrops), the least high of those kept should nothing else do.
    if(pad.own&&(!best||score<best.score)){
     const v=sightOf(cx,cz,level,mayLift);
     if(!h.rockTee&&v.above>TEE_SIGHT.refuse){if(!worst||v.above<worst.above)worst={score,cx,cz,level,g,above:v.above};continue;}
     score+=(keepBlind?0:v.blind*TEE_SIGHT.blind)+(h.rockTee?0:Math.max(0,v.above-TEE_SIGHT.over)*TEE_SIGHT.high);
    }
    if(!best||score<best.score)best={score,cx,cz,level,g};
   }
   if(!best&&worst)best=worst;
   if(!best){
    // No candidate cleared the hard rules, so leave the tee where the hole put
    // it and settle it to the ground there.
    // BUT NEVER AHEAD OF THE PAD IN FRONT'S LIMIT (generator 109, 6 December 2026): the pad in front,
    // sited first, may slide back behind this pad's home (Seaside S3's 16th at 18 holes: red from
    // z 38.3 to 19.1, behind white's home at 22.6), leaving this pad a front limit behind its back
    // limit, so no candidate is tried and the home stood beside the pad in front, collars
    // overlapping and 0.63 m apart in height (the bench's `teeCollarTilted`). The fallback keeps to
    // the same front limit every candidate keeps to. No draw is added. LAND-FIRST COURSES ONLY: the
    // driving range's mats stand side by side by design, so a mat's front limit can lie behind its
    // home and it falls back here (ungated, tests/range went red: a golfer no longer played off the
    // centre mat); the
    // landscapes not yet switched keep the old fallback until they are.
    const fz=landM?Math.min(home.z,frontLimit):home.z;
    // A COMPLEX'S PAD WITH NO SITE IS MADE SMALLER, NOT LEFT ACROSS GROUND IT MAY NOT USE
    // (generator 138): three times the old pad's size, at its home it can reach another hole's
    // ground, a green's surround or water. The first of TEE_SHRINK's sizes whose collar clears every
    // hard rule there (no draw), else the smallest; its markers come in with it. PLACED.
    if(pad.own){
     const k=TEE_SHRINK.find(f=>!blockedAt(home.x,fz,f,false))??TEE_SHRINK[TEE_SHRINK.length-1];
     if(k<1){
      pad.hx*=k;pad.rz*=k;pad.r*=k;({hx:rx,rz}=collarOf(pad));pad.along=pad.along.map(a=>a*k);pad.shrunk=k;
      Object.assign(pad.t.pad,{hx:pad.hx,rz:pad.rz,r:pad.r});
     }
    }
    const g=survey(home.x,fz);
    best={cx:home.x,cz:fz,level:g.mid,g};
   }
   // Move the pad and everything standing on it.
   const dx=best.cx-home.x,dz=best.cz-home.z;
   for(const m of pad.markers){m.x+=dx;m.z+=dz;}
   if(pad.t.pad){pad.t.pad.z+=dz;pad.t.pad.x+=dx;}
   pad.localZ+=dz;pad.px+=dx;
   const w=h.toWorld({x:pad.px,z:pad.localZ});
   pad.x=w.x;pad.z=w.z;
   // Squared to the shot from where it ACTUALLY ended up. A tee sited 37 m off
   // the centre line has to turn most of a right angle to face the fairway,
   // and computing that before it moved gave it eight degrees.
   if(pad.own){
    // A COMPLEX'S PAD (generator 138) is squared from its own centre, and every marker on it is
    // laid back on its centre line at its own place down it and faces the way the pad does: a
    // marker 20 m down a runway tee would otherwise stand metres off a pad turned a few degrees.
    // (A back tier at its spot faces the way its forward tier does, generator 140: one axis.)
    const target=teeAim(h,{x:pad.px,z:pad.localZ}),ax=target.x-pad.px,az=target.z-pad.localZ,alen=Math.hypot(ax,az)||1;
    const ux=pad.rigid?pad.partner.ux:ax/alen,uz=pad.rigid?pad.partner.uz:az/alen;
    pad.markers.forEach((m,i)=>{m.x=pad.px+ux*pad.along[i];m.z=pad.localZ+uz*pad.along[i];m.ux=ux;m.uz=uz;});
   }else if(!h.range)for(const m of pad.markers){
    const target=teeAim(h,m),ax=target.x-m.x,az=target.z-m.z,alen=Math.hypot(ax,az)||1;
    m.ux=ax/alen;m.uz=az/alen;
   }
   pad.ux=pad.t.ux;pad.uz=pad.t.uz;
   // The order still has to hold, but now it costs centimetres rather than
   // metres, because a site that breaks it was penalised before it was picked.
   //
   // AND THE STEP IS SCALED BY WHAT THE GROUND IS DOING, as it was before this
   // was rewritten. A fixed step manufactures a staircase on flat land -- it
   // put 0.70 m of rise on a dead-flat course and tilted the driving range,
   // whose three mats sit side by side and must stay identical. Where the site
   // is level there is no inversion to correct, so there is nothing to add.
   const step=Math.min(TEE_STEP,best.g.spread*.5);
   // ON A LAND-FIRST COURSE THE ORDER RAISES A TEE AT MOST TEE_ORDER_RAISE above its own site's
   // level (6 December 2026: where the land climbs to the forward tees this rule jacked a back tee
   // up to 20 m above its ground to stand over them, the commonest reason a tee stood over 10 m above
   // its landing). Beyond that the tees step UP the hill toward the green, as they do on real
   // climbing holes; the sight lift below (its own cap, TEE_LIFT_OLD) still sees a tee over the pads
   // in front of it, their banks included (`built`). PLACED: 1.0 m.
   // (An old pad only since generator 140: a complex's pad is benched, below.)
   const raiseCap=landM?TEE_ORDER_RAISE:Infinity;
   let level=pad.own?best.level:Math.max(best.level,aheadLevel>-Infinity?Math.min(aheadLevel+step,best.level+raiseCap):-Infinity);
   // A COMPLEX'S PAD FALLS TEE_FALL THE WAY THE LAND FALLS (generator 140), or as far as the land
   // does if that is less, and stands where the cut equals the fill under that plane: the fall from
   // the 12 rim heights round its site (a least-squares plane: with the points evenly round, its
   // slope is the sum of each height times its cosine or sine over 6 times the radius). A tier is
   // flat (its step is the pair's). `fx`, `fz`: the plane's rise a metre across and along the hole.
   if(pad.own&&!pad.tier){
    const r=best.g.raw;let gx=0,gz=0;
    for(let i=0;i<12;i++){const a=i*Math.PI/6;gx+=r[i]*Math.cos(a);gz+=r[i]*Math.sin(a);}
    gx/=6*rx*.9;gz/=6*rz*.9;
    const gl=Math.sqrt(gx*gx+gz*gz),k=gl>1e-9?Math.min(TEE_FALL,gl)/gl:0;
    pad.fx=gx*k;pad.fz=gz*k;
    const off=[];
    for(let i=0;i<12;i++){const a=i*Math.PI/6;off.push(r[i]-pad.fx*Math.cos(a)*rx*.9-pad.fz*Math.sin(a)*rz*.9);}
    off.push(r[12]);off.sort((m,n)=>m-n);
    level=off[off.length>>1];
   }
   // And only now, if the best site available is still blind, is the tee
   // raised to see over what is in front of it. (A complex's pad at most TEE_LIFT_CAP, generator
   // 140; a free-form one, pressed low, at most tee-complex.js TEE_FREE_LIFT, 0.5 m, since
   // generator 143 (none from 140 to 142), `liftCap`.)
   // (A forward tier's lift is its pair's, below, once the back tier is sited.)
   const cap=!pad.own?TEE_LIFT_OLD:backTier?0:liftCap(pad.kind,TEE_LIFT_CAP);
   let lift=0;
   if(!keepBlind&&cap>0)for(const m of pad.markers)lift=Math.max(lift,sightline(h,m,level+TEE_EYE,built).lift);
   lift=Math.min(lift,cap);
   // A complex's pad still blind by `landingView` after `sightline`'s lift takes the least more,
   // in TEE_LIFT_STEP steps up to its cap, that lets every set on it see; none if no lift will.
   if(pad.own&&!keepBlind&&cap>0)lift=seeLift([pad],[level],lift,cap);
   pad.y=level+lift;
   // What the site was like before anything was done to it, and how far it
   // had to move to be found, and the level its site gave it before the order rule (`site`; the
   // tee order test reads it on a land-first course). Reported by the measurement harness.
   pad.spread=best.g.spread;pad.slid=Math.hypot(dx,dz);pad.lift=lift;pad.site=best.level;pad.ys=best.g.raw;
   // A TIER PAIR'S LEVEL (generator 140), once the back tier is sited: the two tiers flat, the
   // forward one `step` above the back one on a hole that climbs and below it on one that falls
   // (the owner: "A: Yes. The tees step up the hill, as on real climbing holes"), the back tier at
   // the level that makes the cut equal the fill over both collars given the step (the median of
   // both surveys, the forward one less the step; PLACED). A sight lift raises both together.
   if(backOfPair){
    const F=pad.partner,ys=[...pad.ys,...F.ys.map(y=>y-F.step)].sort((m,n)=>m-n);
    const base=ys[ys.length>>1];
    F.y=base+F.step;pad.y=base;
    let both=0;
    if(!keepBlind)for(const P of [F,pad])for(const m of P.markers)both=Math.max(both,sightline(h,m,P.y+TEE_EYE,built).lift);
    both=Math.min(both,TEE_LIFT_CAP);
    if(!keepBlind)both=seeLift([F,pad],[F.y,pad.y],both,TEE_LIFT_CAP);
    F.y+=both;pad.y+=both;F.lift=both;pad.lift=both;
   }
   placed.push(pad);
   aheadZ=pad.localZ;aheadLevel=pad.y;aheadRz=pad.rz;aheadX=pad.px;
  }
  // ONE PIECE OF EARTHWORK, NOT ONE PER TEE.
  //
  // Three pads near each other, each settled to its own level, build three
  // separate humps with saddles between them -- which is what a tee complex
  // must not look like. Where their shoulders would run into each other they
  // share a level instead, so the shaping blends them into a single platform.
  // The highest wins, because dropping a tee to meet a lower neighbour would
  // undo the sightline it was raised for.
  const near=(a,b)=>{
   const dx=(a.px-b.px)/((a.hx+b.hx)/2*TEE_APRON_SCALE*1.7);
   const dz=(a.localZ-b.localZ)/((a.rz+b.rz)*TEE_APRON_SCALE*.85);
   return dx*dx+dz*dz<1;
  };
  //
  // ONLY WHERE THE STEP BETWEEN THEM WAS NOT DELIBERATE. A back tee raised to
  // see over the tee in front of it must not then drag that tee up to meet it
  // -- that is precisely the view it was raised for. Merging is for pads that
  // already sit at much the same height and would otherwise read as two humps.
  // OLD PADS ONLY SINCE GENERATOR 140: a complex's pads are benched each on its own ground, a tier
  // pair stepped as one, and a merge raised a benched pad up to TEE_MERGE off it (and would undo a
  // tier's step).
  for(let again=true;again;){
   again=false;
   for(const a of pads)for(const b of pads)
    if(a!==b&&!a.own&&near(a,b)&&b.y>a.y+1e-6&&b.y-a.y<TEE_MERGE){a.y=b.y;again=true;}
  }
  // Yardage follows the tee, or the card lies about the hole.
  for(const t of Object.values(h.tees)){
   let d=0;
   for(let z=t.z;z<h.length;z+=1){const next=Math.min(h.length,z+1);d+=Math.hypot(h.center(next)-h.center(z),next-z);}
   t.yards=d/.9144;
  }
 }
 function shapedLand(x,z){
  let y=shapedNoTees(x,z),blend=0,weightSum=0,targetSum=0;
  for(const pad of teePads){
   if(Math.abs(x-pad.x)>PAD_REACH||Math.abs(z-pad.z)>PAD_REACH)continue;
   // AN OVAL, BECAUSE THE PAINT IS AN OVAL.
   //
   // This was a BOX -- the larger of the two axis overhangs -- while the tee
   // surface and its mown collar are both ellipses. At each of the four corners
   // the flat ground therefore jutted about 3 m past the painted tee, so the
   // shading broke along a rectangle that nothing on screen agreed with. The
   // plateau reaches the APRON rather than the pad as well, so the whole mown
   // collar is flat ground: it was sitting on the ramp, carrying 0.33 m of
   // relief at the median and 0.82 m at worst, which is a mown surface visibly
   // tilting away from the dead-flat pad inside it.
   //
   // Same idiom the pond shelves use: normalise into the ellipse, then convert
   // back to metres along the ray so the ramp width means the same thing in
   // every direction.
   // A ROUNDED SHOULDER, THE WAY A BUNKER HAS ONE -- NOT A LONG RAMP.
   //
   // The reach used to grow with the drop, 14 m plus seven times it, so a tee
   // needing a lift disturbed ground 40 m past its collar. That was only ever
   // there to keep the slope gentle, and the owner's call is that the slope
   // does not matter as long as the edge is round: a tee sitting above its
   // surroundings on a short curved bank reads as built, where the same tee at
   // the centre of a 50 m saucer reads as excavated.
   //
   // So the shoulder is close to a fixed width and the steepness is whatever
   // the drop makes it. `smooth` flattens at both ends, so it meets the collar
   // and the natural ground without a crease at either. It barely matters in
   // practice any more, because siting picks ground that hardly needs a drop.
   // AND IT FALLS AWAY FASTER IN FRONT THAN IT DOES ANYWHERE ELSE.
   //
   // `f.along` is positive down the line of play, so this is the share of the
   // way out that is FORWARD: 1 straight ahead, 0 to the side, 0 behind. The
   // reach is cut by that share, which steepens the ground between the pad and
   // the fairway without touching the bank you see when you look at the tee.
   // (An old pad's shoulder as it was; a complex's pad benched, generator 140: `padShape`.)
   const {b,target:level}=padShape(pad,x,z,y);
   if(b<=0)continue;
   // Same weighting the pond shelves use: the pad you are standing on decides
   // the height while neighbouring pads stay continuous with it, instead of
   // whichever one the loop happened to reach last.
   const weight=b/(1.001-b);
   blend=Math.max(blend,b);weightSum+=weight;targetSum+=weight*level;
  }
  if(blend<=0)return y;
  // A GREEN ALWAYS WINS.
  // Whether this sample is on a pad or its collar rather than out on a
  // shoulder. The guard below must not unlevel the tee itself.
  const onPad=blend>=1-1e-9;
  //
  // Greens are shaped first and tees last, so a tee's ramp simply overwrote
  // whatever the green had decided -- measured, 78 tees had earthworks reaching
  // into a green's ground and the worst pushed 15 m inside one, which is the
  // terrain seen clipping through a green and its fringe. Tee shaping now fades
  // out before it arrives. Only ground already near a tee pays for this test,
  // which is why it sits behind the blend check.
  for(const g of greenGuards){
   const d=Math.hypot(x-g.x,z-g.z);
   if(d>=g.fade)continue;
   blend*=smooth((d-g.keep)/(g.fade-g.keep));
   if(blend<=0&&!onPad)return y;
  }
  // A TEE BESIDE A GREEN IS STILL A TEE. The guard exists to stop a tee's
  // SHOULDER spilling across maintained ground, and applied to the whole
  // blend it also stopped levelling the pad -- so the tee came out following
  // the natural slope, which on one hole left a marker sitting below the one
  // in front of it. The shoulder still fades; the pad does not.
  if(onPad)blend=1;
  return y*(1-blend)+targetSum/weightSum*blend;
 }
 yield phaseAt(2);
 if(!NO_INLAND_WATER.has(s.biome))addLargeLakes(s,holes,halfX,halfZ,nearest,shapedLand,random);
 let basins=[];
 // EVERY POND HELD TO THE BEND FLOOR (generator 151): a pond cut down after its form (shrinkPond
 // scales its rows, and its bends with them) and the large lakes are rounded here, before their
 // basins are dug (outline.js pondRound; a pond that already holds the floor is left as it is).
 for(const h of holes)for(const p of h.ponds){const r=pondRound(p);if(r.banks!==p.banks){p.z=r.z;p.rz=r.rz;p.banks=r.banks;p.reachX=Math.max(...p.banks.map(b=>Math.abs(b.x-p.x)+b.rx))+(p.large?0:8);}}
 const rockIdx=landFirst&&!FORMATION_FLAT.has(s.biome)?['a','b','c'].map((ch,i)=>HARD_GROUND.has(landform.kinds?.[ch])?i:-1).filter(i=>i>=0):[];
 const rawRockAt=(x,z)=>{const E=1.5,sl=landform.needsSlope?Math.sqrt((shapedLand(x+E,z)-shapedLand(x-E,z))**2+(shapedLand(x,z+E)-shapedLand(x,z-E))**2)/(2*E):0,r=landform.raw(x,z,landform.needsHeight?shapedLand(x,z):undefined,sl,shapedLand);return Math.max(0,...rockIdx.map(i=>r[i]??0));};
 // NO POND'S LIP IN THE BEACH BAND (piece 6, part 4, step 7; generator 148): on a landscape with a
 // sea, a pond whose water stands under BEACH_RISE is dropped. Its cut bank runs from its water up to
 // its rim, and the mown ground down that bank then lies where the sea's sand band reads (Lowcountry
 // W02, 18 holes: a carry pond sited in the low ground at generator 147, water at 0.82 m, semi-rough
 // on its lip at 0.86 m; tests/lowcountry-marsh). Most such ponds are refused at their site, before
 // the shelf is cut (`seaPonds`, above); this catches one whose ground fell lower than its shelf.
 for(const h of holes){h.ponds=h.ponds.filter(p=>{const basin=fitPondBasin(h,p,shapedLand);if(basin&&seaPonds&&p.level<waterLevel+BEACH_RISE)return false;if(basin)basins.push(basin);return !!basin;});
 // NO BUNKER ON A FORMATION'S ROCK (piece 6, part 4, step 4; generator 146): on a landscape whose
 // rock is formations (not FORMATION_FLAT), a bunker whose sand, or its centre, stands where the
 // recipe raises rock (its hard channels at FORMATION_CUT or more, read on the ground before any
 // bunker is dug) is dropped: its bowl would be dug into the formation's foot and the rock read
 // round it moved (tests/ragged-edges, Badlands FAIRWAY hole index 8 was mown on rock beside one).
 if(rockIdx.length)h.bunkers=h.bunkers.filter(b=>![{x:0,z:0},...Array.from({length:24},(_,i)=>ovalRadius(b,i*Math.PI/12))].some(e=>{const v=h.toWorld({x:b.x+e.x,z:b.z+e.z});return rawRockAt(v.x,v.z)>=FORMATION_CUT;}));
 // Dug by kind (step 4; bunker-form.js `dig`): pots deeper, waste shallow, the rest 1.05 m. A
 // shaped bunker's basin reaches its outline's own reach past the bowl's 1.15 ratio.
 for(const b of h.bunkers){const q=h.toWorld(b);let low=Infinity;for(let i=0;i<24;i++){const e=ovalRadius(b,i*Math.PI/12),v=h.toWorld({x:b.x+e.x,z:b.z+e.z});low=Math.min(low,shapedLand(v.x,v.z));}const dig=(b.dig??1.05)*(h.settings?.tuned?.bunkerDig??1);b.floor=low-dig;b.depth=dig;basins.push({h,b,pond:false,reach:hazardHasShape(b)?outlineReach(b)*1.33:Math.max(b.rx,b.rz)*1.3});}}
 // An island's water is the ocean: it is handed no channels rather than
 // streams.js being taught about biomes, which would make the two files
 // import each other.
 // A CHANNEL THAT ENDS IN A HOLLOW ENDS IN A POND.
 //
 // The drainage model leaves a channel at one of four places: off the edge of
 // the map, at the sea, at another channel it has joined, or at a SINK -- a
 // depression too large for the fill to have flattened away, which is to say a
 // real low point in the landscape. Until now the channel simply stopped in
 // one, which reads as water running into a hillside.
 //
 // It gets a real pond, built and fitted by the SAME `fitPondBasin` every other
 // body goes through, so it inherits the cut bank, the shore band, the mown
 // collar, the map outline, the reflection probe and the rim tolerances rather
 // than becoming a second kind of water with its own rules to keep in step.
 //
 // This is a callback rather than a pass afterwards because the join needs the
 // channel's path while it is still editable: streams.js trims the stations
 // that fall in the water and ramps the last stretch down to the level returned
 // here. It is also before the ground grid, which matters for a different
 // reason -- `analyticHeight` closes over `basins` and the mesh is sampled
 // from it.
 // HOW FAR THE NEAREST PLAYING CORRIDOR IS, AND WHICH WAY IS OUT.
 //
 // The direction matters as much as the distance. streams.js first estimated it
 // by finite-differencing the distance, which is exact in open ground and
 // degenerate on the ridge halfway between two holes -- precisely where a
 // channel squeezing through a gap needs it, and where one station stayed stuck
 // inside a fairway however many rounds it was given. `nearest` already knows
 // which hole won and where on its centreline, so the outward normal is a
 // subtraction rather than a guess.
 function corridorClearance(x,z){
  const q=nearest(x,z),h=q.h,zz=clamp(q.p.z,0,h.length),cx=h.center(zz);
  let ux=q.p.x-cx,uz=q.p.z-zz,len=Math.hypot(ux,uz);
  // Dead on the centreline there is no outward direction; straight across is
  // the shortest way off it, and which side is arbitrary from there anyway.
  if(len<1e-6){ux=1;uz=0;len=1;}
  const a=h.toWorld({x:q.p.x,z:q.p.z}),b=h.toWorld({x:q.p.x+ux/len,z:q.p.z+uz/len});
  return {d:q.d,ux:b.x-a.x,uz:b.z-a.z};
 }
 const sinkRng=random(s.seed+':sink-ponds');
 function sinkPond({sink,points}){
  // AT THE BOTTOM OF THE HOLLOW, SIZED BY THE CHANNEL THAT FILLS IT.
  //
  // A first version sized the pond to the depression and centred it on the
  // centroid, which was wrong twice over: a surviving depression is a valley
  // floor of 40 000 to 430 000 square metres, and its centroid sat 267 to 773 m
  // from where the channel actually arrived. The hollow says WHERE the water
  // collects; the channel says HOW MUCH. The span survives only as a cap, so a
  // pond never climbs out of the ground that holds it.
  const t=points[points.length-1];
  const want=(15+t.width*2.4)*(.85+sinkRng()*.5);
  const rx=Math.max(11,Math.min(want,sink.spanX*.85)),rz=Math.max(11,Math.min(want*(.7+sinkRng()*.55),sink.spanZ*.85));
  const reach=Math.max(rx,rz)*1.12,cx=sink.x,cz=sink.z;
  if(isSea(cx,cz)||Math.abs(cx)+reach>halfX-8||Math.abs(cz)+reach>halfZ-8)return null;
  const q=nearest(cx,cz);
  // Four bodies per hole is the GPU atlas limit, not a design choice.
  if(q.h.ponds.length>=4)return null;
  // The same separation a lake obeys. Where a terminal pond would land on water
  // that is already there, the channel has found its way to it, and draining
  // into an existing body is a better answer than stacking a second surface
  // over the first -- which is the exact fault the lake check was added for, at
  // 14.19 m of daylight between the two planes.
  if(holes.some(hh=>hh.ponds.some(p=>{const c=hh.toWorld(p);return Math.hypot(cx-c.x,cz-c.z)<reach+Math.max(p.reachX||p.rx,p.rz)+35;})))return null;
  const h=q.h,c=h.toLocal({x:cx,z:cz}),phase=sinkRng()*6.28;
  const p={x:c.x,z:c.z,rx,rz,phase,sink:true,depth:s.waterMin+sinkRng()*(s.waterMax-s.waterMin),
   banks:Array.from({length:257},(_,i)=>{const u=i/256*Math.PI*2;
    return {x:c.x+rx*.1*Math.sin(u+phase),rx:rx*(.8+.14*Math.sin(u+phase)+.08*Math.sin(u*3+phase*1.7))};})};
  {const r=pondRound(p);p.z=r.z;p.rz=r.rz;p.banks=r.banks;}
  const basin=fitPondBasin(h,p,shapedLand);
  if(!basin)return null;
  // AND THE BASIN HAS TO REACH THE WATER IT WAS GIVEN.
  //
  // `fitPondBasin` pulls the level down to the lowest ground around the pond's
  // outer transition, deliberately, so a lake is never perched over its own
  // downhill bank. On sloping ground that can set a water plane deeper than
  // this pond digs, and then its middle stands proud of its own surface --
  // measured on desert S4, a 24 m pond on 5.5 m of fall digging 1.6 m left
  // four metres of dry hump that still reported as water.
  //
  // The spread guard inside the fit cannot catch it: it weighs the fall
  // against a fixed 9 m without knowing how deep this pond is. Asked here
  // rather than in the fit because the fit is shared with lakes and ordinary
  // ponds, which reach their water by other means and were not asking.
  //
  // A channel that would have filled this one fades out instead, which is
  // already one of the two endings a sink is allowed.
  if(shapedLand(cx,cz)-p.depth>=p.level-.2)return null;
  h.ponds.push(p);basins.push(basin);
  const world=h.toWorld(p);
  return {level:p.level,
   inside:(x,z)=>{const l=h.toLocal({x,z});return hazardMetric(l.x,l.z,p)<1;},
   // Handed back so a LATER channel on the same course avoids this pond; the
   // protect list was built before it existed.
   protect:{...world,pond:true,r:Math.max(p.reachX,p.rz)+p.shoreWidth+12,keep:Math.max(p.reachX,p.rz)+p.shoreWidth+12}};
 }
 const streams=generateStreams(NO_INLAND_WATER.has(s.biome)?{...s,rivers:0,creeks:0}:s,holes,halfX,halfZ,shapedLand,random,isSea,corridorClearance,sinkPond);
 // Channel routing avoids bunkers, but a tightly packed course can force a
 // crossing. Water standing in sand is neither a playable bunker nor a readable
 // hazard, so the channel washes that bunker out. Bunker count is already an
 // upper target; the basin must go with it or the terrain keeps its bowl.
 const drowned=new Set();
 for(const h of holes)for(const b of h.bunkers){const ring=[{x:b.x,z:b.z},...Array.from({length:16},(_,i)=>{const e=ovalRadius(b,i*Math.PI/8);return{x:b.x+e.x,z:b.z+e.z};})];
  if(ring.some(p=>{const q=h.toWorld(p);return (streams.at(q.x,q.z)?.edge??Infinity)<=1;}))drowned.add(b);}
 if(drowned.size){for(const h of holes)h.bunkers=h.bunkers.filter(b=>!drowned.has(b));basins=basins.filter(x=>x.pond||!drowned.has(x.b));}
 // A CHANNEL THAT ENDS IN A SINK ENDS IN A POND.
 //
 // The drainage model leaves a channel at one of four places: the sea, a
 // surviving lake, another channel it has joined, or a sink -- a depression too
 // large to have been flooded away. A sink is much the commonest, 40 of 59
 // endings across twenty courses, and until now the channel simply stopped in
 // one, which reads as water running into a hillside.
 //
 // It gets a real pond, built and fitted by the SAME `fitPondBasin` every other
 // body goes through, so it inherits the cut bank, the shore band, the mown
 // collar, the map outline, the reflection probe and the rim tolerances rather
 // than becoming a second kind of water with its own rules to keep in step.
 //
 // The position in the pipeline is forced from both sides: after
 // `generateStreams`, because that is what says where the sinks are, and before
 // the ground grid, because `analyticHeight` closes over `basins` and the mesh
 // is sampled from it.
 // EVERY GRID POINT ASKED EVERY BASIN on the course whether it was near, by
 // turning itself into that basin's hole frame first -- the hole's rotation,
 // for every pond and bunker, for every one of the ~1.6 M points an eighteen
 // takes. `basinBox` is the same square as the test below, turned into the
 // world and boxed there, so a point outside it is outside the square and the
 // answer is exactly the one the full test would give; only the work goes.
 // The boxes are rebuilt whenever the list is not the one they were made for
 // (it is replaced when drowned bunkers are dropped, and grows by sink ponds),
 // and are flat numbers because this runs for every point on the course.
 let boxedFor=null,boxedCount=-1,boxes=null;
 const basinBoxes=()=>{
  if(boxedFor===basins&&boxedCount===basins.length)return boxes;
  boxes=new Float64Array(basins.length*4);
  basins.forEach(({h,b,reach},i)=>{const w=worldBoxOf(h,b.x-reach,b.x+reach,b.z-reach,b.z+reach);boxes.set([w.minX,w.maxX,w.minZ,w.maxZ],i*4);});
  boxedFor=basins;boxedCount=basins.length;return boxes;
 };
 function analyticHeight(x,z){let y=shapedLand(x,z);const w=basinBoxes();for(let i=0;i<basins.length;i++){if(x<w[i*4]||x>w[i*4+1]||z<w[i*4+2]||z>w[i*4+3])continue;const {h,b,pond,reach}=basins[i];const q=h.toLocal({x,z});if(Math.abs(q.x-b.x)>reach||Math.abs(q.z-b.z)>reach)continue;const d=hazardMetric(q.x,q.z,b);
 // A cut bank rather than a ramp: natural ground is held right out to the rim
 // and then drops over WATER_LIP, which is what a bunker does and what makes one
 // read as excavated rather than as a dip.
 // THE GROUND CROSSES THE WATER AT A SLOPE (generator 151). Both curves used to
 // flatten at the outline, so the ground only touched the level there and the
 // half-metre grid drawn and played wandered a few cm over and under it: saw
 // teeth along the waterline (RESEARCH.md, *Saw teeth on a pond's waterline*).
 // Now the bed falls and the bank rises at POND_EDGE_SLOPE across the outline:
 // the bed's old curve less a ramp that fades out over POND_EDGE_RAMP metres
 // inside, the bank a quartic, straight at the water (no bend there) and level
 // at the rim as before.
 if(pond){if(d<=1){const sin=(1-d)*Math.hypot(q.x-b.x,q.z-b.z)/Math.max(d,1e-4);y=b.level-b.depth*(1-smooth((d-.35)/.65))-POND_EDGE_SLOPE*Math.min(sin,POND_EDGE_RAMP)*(1-smooth(sin/POND_EDGE_RAMP));}else{
  // The bank and shelf by the shore's own measure (outline.js pondShore, generator 151): along
  // the line from the centre they came to a point past the pond's end rows.
  const shore=pondShore(b,q.x,q.z);
  // TWO STAGES, and the outer one is what stops a cut bank becoming a cliff.
  // Cutting straight from natural ground to the water over the lip gave a drop
  // of whatever the ground happened to be doing -- measured at 7.8 m on an
  // uneven rim, where the old 14 m ramp had simply spread it out of sight. So
  // the ground is eased to a RIM height one freeboard above the water first,
  // over the shelf the pond already owns, and only the last WATER_LIP metres
  // are the cut. The bank is then the freeboard everywhere, by construction.
  const rim=b.level+WATER_FREEBOARD,shelf=Math.max(b.shoreWidth,WATER_LIP+1);
  if(shore<WATER_LIP){const t=shore/WATER_LIP,a=POND_EDGE_SLOPE*WATER_LIP/WATER_FREEBOARD;y=b.level+(rim-b.level)*(a*t+(4-3*a)*t*t*t+(2*a-3)*t*t*t*t);}
  else if(shore<shelf)y=rim+(y-rim)*smooth((shore-WATER_LIP)/(shelf-WATER_LIP));
 }}
 else if(d<1.15){const blend=1-smooth((d-.62)/.53);y=y*(1-blend)+(b.floor+.08*(d*d))*blend;}}
 // A TEE KEEPS ITS LEVEL UNDER A POND'S SHELF. On rolling ground a pond's shelf
 // can run 60 m to meet the land, past a tee on the way, and the shelf is laid
 // after the tee was: a pad with no level to it, on six tees of 5,265 (the bench's
 // `teeCollarTilted`). The pad and its collar are set back to their level here,
 // over a 3 m edge.
 // A COMPLEX'S PAD (generator 140) is set back to what `padShape` made of it -- its flat top
 // under its fall, the bank between two tiers -- not to one level over its whole collar (that
 // flattened the tiers' bank into a 3 m fall at the meeting line). Its flat region (`out` 0) wins
 // outright, as on the shaping; within the 3 m edge the pads are weighed as the shaping weighs them.
 let rb=0,rws=0,rts=0,rn=0,rs=0;
 for(const pad of teePads){
  // (A complex's pad, generator 138, by its own collar's half-diagonal and the 3 m edge.)
  const k=collarOf(pad),near=pad.own?Math.max(14,Math.sqrt(k.hx*k.hx+k.rz*k.rz)+3):14;
  if(Math.abs(x-pad.x)>near||Math.abs(z-pad.z)>near)continue;
  if(pad.own){
   const s=padShape(pad,x,z,y);
   if(s.out>=3)continue;
   if(s.out<=0){rn++;rs+=s.target;continue;}
   const b=1-smooth(s.out/3),wt=b/(1.001-b);rb=Math.max(rb,b);rws+=wt;rts+=wt*s.target;
   continue;
  }
  const q=pad.h.toLocal({x,z}),f=teeFrame(q.x-pad.px,q.z-pad.localZ,pad.ux,pad.uz);
  const out=Math.max(0,teeBox(f.across,f.along,k.hx,k.rz,k.r));
  if(out<3){const b=1-smooth(out/3);y=y*(1-b)+pad.y*b;}
 }
 if(rn)y=rs/rn;else if(rb>0)y=y*(1-rb)+rts/rws*rb;
 return streams.carve(x,z,y);}
 // THE SHORELINE IS REFINED LIKE ANY OTHER FEATURE.
 //
 // The mesh is 3 m of countryside subdivided six ways to half a metre near
 // things worth looking at -- channels, greens, ponds, bunkers. The coast was
 // not on that list, so an island's edge was tessellated at the full 3 m and
 // came out as a staircase: the second difference along the traced waterline had
 // a 90th percentile of exactly 3.00 m, which is the grid admitting it.
 //
 // Only the two biomes with a sea pay for this, and only within a couple of
 // metres of sea level either side -- the strip that is actually the edge.
 // ASKED OF THE SAME FIELD THE MESH IS BUILT FROM.
 //
 // This asked `land`, the raw landform, while the mesh is `analyticHeight` --
 // the landform plus hole shaping, pond basins and stream carving. Wherever
 // those diverge the real waterline falls outside the band and keeps the full
 // 3 m tessellation: measured at 23.3% of true waterline cells missed, which
 // is why halving the owner atlas changed nothing about the jagged edges.
 // DOES THIS CELL STRADDLE THE WATERLINE? Not "is its centre near sea level",
 // which is a proxy and a bad one: tested at the centre, a height band misses
 // any shore steeper than the band is wide, and widening it until it catches
 // them sweeps in the whole seabed -- the ocean is only waterMax deep, so going
 // a metre under cost 4.6 million triangles and ten seconds of generation to
 // refine water nobody can see through.
 //
 // The corner heights come from the grid, which sampled them anyway, so this is
 // exact and free. It refines the cells the waterline actually crosses and
 // nothing else.
 const nearShore=bio.sea
  ?((x,z,a,b,c,d)=>a===undefined?false:Math.min(a,b,c,d)<waterLevel&&Math.max(a,b,c,d)>=waterLevel)
  :(()=>false);
 yield phaseAt(3);
 // WHICH CELLS ARE REFINED asked every hole about every cell -- green, tees,
 // ponds, bunkers -- in that hole's own frame: the single most expensive thing
 // in building an eighteen (1.4 s of its own, plus the frame changes, of 7.5 s
 // measured). Each hole's box holds every one of those questions' reach, in
 // the hole's frame, turned into the world; a cell outside it gets `false`
 // from every question, which is what the full test would have said.
 const refineBoxes=holes.map(h=>{
  const g=h.green??h.pin,R=greenRefineReach(h);let x0=g.x-R,x1=g.x+R,z0=g.z-R,z1=g.z+R;
  const grow=(a,b,c,d)=>{x0=Math.min(x0,a);x1=Math.max(x1,b);z0=Math.min(z0,c);z1=Math.max(z1,d);};
  // (A complex's pad, generator 138, turned to the shot: its half-diagonal every way.)
  for(const t of Object.values(h.tees)){const q=teePad(t);if(!q)continue;if(q.own){const e=Math.hypot(q.hx,q.rz)+6;grow(q.x-e,q.x+e,q.z-e,q.z+e);}else grow(t.x-TEE_PAD.x-6,t.x+TEE_PAD.x+6,q.z-q.rz-6,q.z+q.rz+6);}
  for(const b of h.ponds){
   // hazardMetric < 1.35: the distance it divides is at least either axis on
   // its own, and its divisor is at most 1 + |wave2| + |wave3| (1 with banks),
   // so either axis stays inside 1.35 times that of the widest bank.
   const f=1.35*(b.banks?1:1+Math.abs(b.wave2??0)+Math.abs(b.wave3??.07));
   const banks=b.banks??[{x:b.x,rx:b.rx}];
   for(const k of banks)grow(k.x-k.rx*f,k.x+k.rx*f,b.z-b.rz*f,b.z+b.rz*f);
  }
  for(const b of h.bunkers){if(hazardHasShape(b)){const R=outlineReach(b)*1.4+4;grow(b.x-R,b.x+R,b.z-R,b.z+R);}else grow(b.x-b.rx*1.4-4,b.x+b.rx*1.4+4,b.z-b.rz*1.4-4,b.z+b.rz*1.4+4);}
  return worldBoxOf(h,x0,x1,z0,z1);
 });
 // Which large lake owns a point, if any. Defined before the grid (nothing in
 // it depends on the grid) so a generation worker holds it too: the ground's
 // ownership atlas asks it for every texel (owner-atlas.js).
 const largeLakes=holes.flatMap(h=>h.ponds.filter(p=>p.large).map(p=>({h,p})));
 const lakeOwner=(x,z,margin=0)=>largeLakes.find(({h,p})=>{const q=h.toLocal({x,z});return hazardMetric(q.x,q.z,p)<1+margin/Math.min(p.rx,p.rz);})?.h;
 // Which cells are cut to half a metre. Named, because a worker that computes
 // heights for the grid (B2) has to ask exactly this.
 const refineCell=(x,z,a,b,c,d)=>(streams.at(x,z)?.edge<3)||nearShore(x,z,a,b,c,d)||holes.some((h,i)=>{const w=refineBoxes[i];if(x<w.minX||x>w.maxX||z<w.minZ||z>w.maxZ)return false;const p=h.toLocal({x,z});return Math.hypot(p.x-(h.green??h.pin).x,p.z-(h.green??h.pin).z)<greenRefineReach(h)||Object.values(h.tees).some(t=>{const q=teePad(t);return q&&(q.own?padDistance(q,p.x,p.z)<6:Math.abs(p.x-t.x)<TEE_PAD.x+6&&Math.abs(p.z-q.z)<q.rz+6);})||h.ponds.some(b=>{const d=hazardMetric(p.x,p.z,b);return d<1.35;})||h.bunkers.some(b=>{const R=hazardHasShape(b)?outlineReach(b)*1.4+4:0;return Math.abs(p.x-b.x)<(R||b.rx*1.4+4)&&Math.abs(p.z-b.z)<(R||b.rz*1.4+4);});});
 // A worker stops here: it needed the land and the question, not the grid.
 if(options.capture){yield {capture:{sample:analyticHeight,refine:refineCell,nearest,lakeOwner,streamAt:(x,z)=>streams.at(x,z)}};return null;}
 const groundGrid=yield* stepGrid(options.gridPool
  ?makeGroundGridPooled(analyticHeight,halfX+150,halfZ+150,3,refineCell,options.gridPool)
  :makeGroundGridSteps(analyticHeight,halfX+150,halfZ+150,3,refineCell));
 const height=(x,z)=>groundHeight(groundGrid,x,z,analyticHeight);
 // Lakeshore Dunes' wind-torn sand (blowouts.js), baked on the ground atlas's
 // own grid so the shader paints exactly what `surface` plays. Null for every
 // biome without blowouts, which therefore builds nothing and moves nothing.
 const blowouts=bio.blowouts>0?blowoutField(s.seed,groundGrid.halfX,groundGrid.halfZ,bio.blowouts):null;
 // The recipe's ground types (rock, scree, waste sand...), baked on the same
 // grid for the same reason (landforms.js). Null where the biome has none.
 const wild=wildField(landform,groundGrid.halfX,groundGrid.halfZ,height);
 // THE GROUND BETWEEN THE TEES AND THE FAIRWAY (piece 6, part 1, step 9; generator 111;
 // carry-ground.js; the owner, 6 December 2026: "on desert biomes, in between the tee boxes and
 // fairway, we dont need rough to be there. it should be desert. Make sure other biomes are
 // consistent"). On a land-first landscape, once every tee is sited and the ground grid is built --
 // nothing `land`, `turfMask` or the siting reads comes after this -- each hole gets `h.carry`
 // from its forward-most pad, its turf's start and its own stream (':carry:'), and the landscape's
 // record (biomes.js `carry`). A kind that FILLS the strip is baked into its channel of the wild
 // field here, before anything is planted, inside the corridor and on the hole's own ground (as
 // `underBake` lays the groves), so the lie, the paint and the carpet read the same bytes.
 // `carryOff` is a caller's switch, never a player's (tests/carry-ground.test.mjs: the land
 // does not move with it).
 // A DESERT'S NOSE (generator 113; the owner, 6 December 2026, 11:44 pm: "There should just be no
 // rough at all around the tees and then the rough should be smooth around the start of the
 // fairway"): on a record whose floor fills the strip (`side: 'gates'`) `h.carry` is
 // `{tip, base, nose}` on every hole, and `carryBonusAt` is the metres added to `d` before each
 // of the record's kinds reads its gate -- open behind the tip (the whole tee block), a rounded
 // nose to the lawn's full width at the base. `lawnW` is the lawn's half-width as `d` measures it
 // (the corridor's `h.width + semiRough`, plus the middle of the floor's gate), the shader's
 // `curve.w + info.w + carryNose.y`.
 const carry=landFirst&&!s.carryOff&&wild?carryRule(bio.carry,landform,!!s.roughBorder):null;
 const lawnW=(h,z)=>h.width(clamp(z,0,h.length))+s.semiRough+(carry?.nose?.lawn??0);
 // A fill record's outline may reach this far from the centre line: the corridor's half-width (as
 // `d` measures it) less the bake's ramp and a metre (carry-ground.js CARRY_FILL_ROOM).
 const fillRoom=(h,z)=>h.width(clamp(z,0,h.length))+s.semiRough-CARRY_FILL_ROOM;
 if(carry)for(const h of holes){
  let front=-Infinity;
  // (On a desert's nose, `side: 'gates'`, a complex's pad, generator 138, by its turned box's front
  // corner: 5 m wide and turned to the shot, its corner stands a metre or more past its centre
  // line's end, and "no rough at all around the tees" is measured from the pad, not its middle.
  // Elsewhere the natural ground comes up to the tees anyway, and the centre line's end is kept.)
  const corner=bio.carry?.side==='gates';
  for(const t of Object.values(h.tees)){const p=teePad(t);if(p)front=Math.max(front,p.own&&corner?p.z+Math.abs(p.uz)*p.rz+Math.abs(p.ux)*p.hx:p.z+p.rz);}
  const mow=h.mowStart??h.fairwayStart;
  const c=Number.isFinite(front)?holeCarry(bio.carry,front,mow,random(s.seed+':carry:'+h.hole),carry.nose?lawnW(h,mow):0):null;
  // A FILL record's strip is a seeded outline (generator 121; carry-ground.js carryOutline), from
  // its own stream so no other draw moves; a strip with too little room has none, its nose kept.
  if(c?.shaped){c.outline=carryOutline(c,random(s.seed+':carry-shape:'+h.hole),z=>fillRoom(h,z));if(!c.outline){delete c.shaped;delete c.outline;}}
  if(c)h.carry=c;
 }
 const carryAt=n=>n.h.carry?carryShareAt(n.h.carry,carry.side,n.p.z,n.d):0;
 const carryBonusAt=n=>n.h.carry?.nose?carryBonus(n.h.carry,n.p.z,lawnW(n.h,n.p.z)):0;
 // THE GATES THE WILD GROUND READS (generator 124; carry-ground.js carryGates): on an open record
 // every kind but the hard ones (bare rock: the owner, 8 December 2026, "bare rock should stay back
 // from the fairways") opens at any distance; the hard ones keep their gates and read the nose, as at
 // 122. The planting reads the landform's own (`plantSurface`). world.wildGates hands the same to
 // the shader's gate uniforms and the carpet.
 // A DESERT'S FLOOR GATE LOWERED (generator 134; `DESERT_LAWN`, at the top of the file): on the
 // record whose floor fills the strip, not with the rag off (a caller's switch); the Rough border
 // setting leaves a desert as it is (tests/band-open). `carry`, `lawnW` and `carryLawn` keep reading
 // the landform's own gates, so every nose is shaped as at 133; the planting reads them too
 // (`plantSurface`), so nothing is planted nearer, and a plant the lowered ground refuses is dropped.
 const deserted=landFirst&&wild&&!s.ragOff&&bio.carry?.side==='gates'?desertLawnOf(landform,carry):null;
 // `bakeRecipe` is what the readers took until 137; since 137 a desert's rock and floor gates are
 // baked whole into their bytes and the readers' gates for them are open (`wildRecipe`, after the bake).
 const bakeRecipe=carry?.open?{...landform,gates:carryGates(landform,carry)}:deserted?{...landform,gates:{...landform.gates,...Object.fromEntries(deserted.chs.map(ch=>[ch,{...landform.gates[ch],near:landform.gates[ch].near-deserted.L}]))}}:landform;
 const fillCh=carry?.fill?['a','b','c'].find(k=>landform.kinds?.[k]===carry.fill&&wild[k]):null;
 // A carry on a fill record is a nose since generator 121 (`side: 'tees'`), its strip the outline:
 // only an outlined carry is baked, over the outline's own box, and the outline's value is KEPT
 // WHERE THE FIELD'S OWN IS HIGHER (max), so the kind's own field round the tees, which the nose
 // now opens, is never cut. A carry that is a share (no record today) bakes 255 as before.
 if(fillCh)for(const h of holes){
  const c=h.carry;if(!c||(c.nose&&!c.outline))continue;
  const za=c.outline?c.outline.zA-OUTLINE_RAMP:c.z0,zb=c.outline?c.outline.zB+OUTLINE_RAMP:c.z1;
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(let z=za;z<=zb+2;z+=2)for(const sd of [-1,1]){const zz=Math.min(z,zb),q=h.toWorld({x:h.center(zz)+sd*(h.width(zz)+s.semiRough+2),z:zz});x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);}
  const {Sx,Sz,ex,ez}=wild,data=wild[fillCh];
  const i0=Math.max(0,Math.floor(((x0/ex)+1)*.5*Sx)),i1=Math.min(Sx-1,Math.ceil(((x1/ex)+1)*.5*Sx)),j0=Math.max(0,Math.floor(((z0/ez)+1)*.5*Sz)),j1=Math.min(Sz-1,Math.ceil(((z1/ez)+1)*.5*Sz));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const x=((i+.5)/Sx*2-1)*ex,z=((j+.5)/Sz*2-1)*ez,n=nearest(x,z);
   // The outline's value (generator 121): 1 inside, 0.5 on its edge, 0 outside, inside the
   // corridor on the hole's own ground, the field's own kept where higher.
   if(c.outline){if(n.h===h&&n.d<0){const zz=n.p.z,k=j*Sx+i,v=Math.round(255*outlineValue(c.outline,zz,n.p.x-h.center(clamp(zz,0,h.length)),q=>fillRoom(h,q)));if(v>data[k])data[k]=v;}}
   else if(n.h===h&&carryAt(n)>0)data[j*Sx+i]=255;
  }
 }
 // THE BAND ALONG THE HOLE TAKEN AWAY (generator 123; carry-ground.js `openCarry`; the owner, 7
 // December 2026, 4:50 pm: "C: Tees right; take that band away, wild ground right up to the mown
 // grass (harder to play)"; the night of 7 to 8 December 2026: "for all BIOMES we let the natural
 // land come up against the semi rough and green if it wants to", "we should not interrupt it at
 // default settings"). On an 'open' record every hole's carry opens every gate the whole hole long,
 // so every kind of the landscape's own ground grows right up to the mown surfaces wherever its
 // field puts it. The setting `roughBorder` (on) keeps the band, the world along the holes as at
 // generator 122. After the fill bake: the outline reads the 121 tip, kept on the carry.
 if(carry?.open)for(const h of holes)if(h.carry)h.carry=openCarry(h.carry);
 // RAGGED ROCK AND LAWN EDGES (generator 133; `ROCK_RAG`, at the top of the file): every gate still
 // closed along the holes reads a shifted gate, baked into its byte (the desert floor into a byte of
 // its own, `wild.f`), so the lie, the paint, the carpet and the map read one answer. After the
 // carry's bake and opening, before anything asks a surface or plants. `ragOff` is a caller's
 // switch, never a player's (tests/ragged-edges.test.mjs).
 // THE ROCK'S OWN FIELD BEFORE ITS GATE'S RAG (generator 136; `formationCut`, below): on a record
 // whose rock is gated, its bytes are copied before the rag is baked into them, so the formation's
 // foot is read where the rock stands, not where its gate lets it show.
 // NO ROCK ON A POND'S OWN BANK (piece 6, part 4, step 7; generator 148): the recipe reads rock off
 // the slope, and a pond's cut bank (its freeboard over WATER_LIP) is steep enough to read as a
 // formation's face, so a carry pond sited beside play at 147 laid rock under its mown semi-rough
 // (Mountain FAIRWAY hole index 8: 0.55 on the far bank, 26 m out; tests/ragged-edges). Every hard
 // channel is cleared out to twice WATER_LIP past the water's edge (in the outline's own measure,
 // from its shorter half-axis; PLACED), before the rock's field is copied or read, on the twin too.
 if(landFirst&&wild&&!FORMATION_FLAT.has(s.biome)){
  const hardChs=['a','b','c'].filter(ch=>wild[ch]&&HARD_GROUND.has(landform.kinds?.[ch]));
  if(hardChs.length)for(const h of holes)for(const p of h.ponds){
   const c=h.toWorld(p),R=Math.max(p.reachX||p.rx,p.rz)+WATER_LIP*2+3,lim=1+WATER_LIP*2/Math.min(p.rx,p.rz);
   const i0=Math.max(0,Math.floor(((c.x-R)/wild.ex+1)*.5*wild.Sx)),i1=Math.min(wild.Sx-1,Math.ceil(((c.x+R)/wild.ex+1)*.5*wild.Sx));
   const j0=Math.max(0,Math.floor(((c.z-R)/wild.ez+1)*.5*wild.Sz)),j1=Math.min(wild.Sz-1,Math.ceil(((c.z+R)/wild.ez+1)*.5*wild.Sz));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const q=h.toLocal({x:((i+.5)/wild.Sx*2-1)*wild.ex,z:((j+.5)/wild.Sz*2-1)*wild.ez});
    if(hazardMetric(q.x,q.z,p)<=lim)for(const ch of hardChs)wild[ch][j*wild.Sx+i]=0;
   }
  }
 }
 const rockChs=landFirst&&wild&&!s.ragOff&&!FORMATION_FLAT.has(s.biome)?['a','b','c'].filter(ch=>wild[ch]&&HARD_GROUND.has(landform.kinds?.[ch])):[];
 const rockRaw=rockChs.length?{Sx:wild.Sx,Sz:wild.Sz,ex:wild.ex,ez:wild.ez,...Object.fromEntries(rockChs.map(ch=>[ch,bio.carry?.standing?wild[ch]:wild[ch].slice()]))}:null;
 // THE FORMATION WINS (generator 133, the fairway too since 135; `formationCut`, at the top of the
 // file): before anything asks a surface. On a standing record until 136; since 136 on every
 // landscape with a hard kind but FORMATION_FLAT, the rock read from `rockRaw` (its field before the
 // gate's rag; on a standing record the bytes themselves, never ragged). Since 137 here, before the
 // rag's bake, which lays the ground at the line (`formationFoot`); until 137 after the marsh cut
 // (a landscape has a marsh or formations, never both, and nothing between read a fairway's width).
 // Since 141 on the deserts only where the rock is shown (`DESERT_FOOT`, at the top of the file).
 const desertFoot=landFirst&&wild&&bio.carry?.side==='gates';
 if(rockRaw)formationCut(holes,(x,z)=>Math.abs(x)>=rockRaw.ex||Math.abs(z)>=rockRaw.ez?0:Math.max(...rockChs.map(ch=>wildAt(rockRaw,ch,x,z))),s.semiRough,desertFoot?(h,z)=>footAlongOf(h,z)*footAwayOf(h,z):null);
 // THE GROUND AT A FORMATION'S FOOT (generator 137; FORMATION_FOOT and FOOT, at the top of the file):
 // `footNear` is the rock's own field (its 0.5) grown by FOOT.near texels and blurred twice by a
 // five-texel box, so its 0.5 is a smooth line some metres out from the rock, round its notches;
 // `footAt` is, at a texel whose nearest hole has a line on that side, the share of the landscape's
 // soft ground laid there (`fill`: past the line, within FOOT.depth of it, near the rock, along the
 // hole from the mown start to the green) and how far a desert's gated rock is opened (`open`: past
 // the line, rock kept back from the green as from the fairway before 137).
 const footKind=rockRaw?FORMATION_FOOT[s.biome]:null;
 const footCh=footKind?['b','c','floor'].find(ch=>landform.kinds?.[ch]===footKind&&(ch==='floor'||wild[ch])):null;
 let footNear=null;
 // Since 139 on a standing record whether or not a hole has a line: the strip at the holes' ends
 // (below) is laid beside every hole.
 if(footCh&&(holes.some(h=>h.rockLimit)||bio.carry?.standing)){
  const {Sx,Sz}=rockRaw,N=Sx*Sz;
  let g=new Float32Array(N);
  for(let k=0;k<N;k++){let v=0;for(const ch of rockChs)v=Math.max(v,rockRaw[ch][k]);g[k]=v>=128?1:0;}
  // One separable pass along rows (`along` 1) or columns (Sx): the largest (grow) or the mean (blur)
  // within `r` texels, the window shortened at the field's edge.
  const pass=(src,step,count,lines,lineStep,r,grow)=>{
   const out=new Float32Array(N);
   for(let l=0;l<lines;l++){
    const o=l*lineStep;
    for(let i=0;i<count;i++){
     let v=0,c=0;
     for(let q=Math.max(0,i-r);q<=Math.min(count-1,i+r);q++){const s0=src[o+q*step];if(grow){if(s0>v)v=s0;}else{v+=s0;c++;}}
     out[o+i*step]=grow?v:v/c;
    }
   }
   return out;
  };
  const both=(src,r,grow)=>pass(pass(src,1,Sx,Sz,Sx,r,grow),Sx,Sz,Sx,1,r,grow);
  g=both(g,FOOT.near,true);
  g=both(both(g,2,false),2,false);
  footNear=g;
 }
 // How far along a hole's mown length the strip at the line is laid (1 from FOOT.along past the mown
 // start to FOOT.along short of the green, fading over FOOT.along at each end; 0 outside).
 const footAlong=footAlongOf;
 const footAt=(n,k)=>{
  const h=n.h;if(!footNear||!h?.rockLimit)return null;
  const zz=n.p.z;
  const along=footAlong(h,zz);
  if(!(along>0))return null;
  const off=n.p.x-h.center(clamp(zz,0,h.length)),foot=h.rockLimit(off<0?-1:1,zz);
  if(!Number.isFinite(foot))return null;
  const t=Math.abs(off)-foot,beyond=clamp(t/FOOT.ramp+.5,0,1);
  if(!(beyond>0))return null;
  const depth=1-smooth((t-FOOT.depth)/FOOT.fade);
  const away=footAwayOf(h,zz);
  // On the deserts since 141 no strip is laid: the lawn's cap (`lawnLimit`, read from the rock as
  // baked) keeps the lawn off the rock in a smooth line, so the strip's share edge across the hole
  // (`along` at 0.5, the hook) is gone. The rock still opens as at 137, faded by `along` and `away`,
  // so near the green it stays back as before.
  return {fill:h.rockDesert?0:beyond*depth*footNear[k]*along,open:beyond*depth*along*away};
 };
 // The channels whose gates a desert's readers take open since 137 (their whole gate baked into the
 // byte below): the floor and the hard kinds. Empty everywhere else.
 let openedChs=[];
 if(landFirst&&wild&&!s.ragOff&&!bio.carry?.standing){
  // Hard ground everywhere; on a desert ('gates' record) every kind, the floor's lawn edge too. A
  // soft kind's gate closed only by the Rough border setting (or a caller's `carryOff`) keeps its
  // even band: that band is what the setting asks for.
  const desert=bio.carry?.side==='gates';
  const gates=bakeRecipe.gates||{},closed=['a','b','floor'].filter(ch=>landform.kinds?.[ch]&&gates[ch]&&gates[ch]!==OPEN_GATE&&(ch==='floor'||wild[ch])&&(desert||HARD_GROUND.has(landform.kinds[ch])));
  if(closed.length){
   const {Sx,Sz,ex,ez}=wild,sr=saltOf(s.seed,'rock-rag'),R=ROCK_RAG;
   const rag=(x,z)=>{const v=(fbm(x/R.wave,z/R.wave,sr,2)-.5)/R.spread;return (v/(1+Math.abs(v))+1)/2;};
   if(closed.includes('floor'))wild.f=new Uint8Array(Sx*Sz).fill(255);
   const data=ch=>ch==='floor'?wild.f:wild[ch];
   let pad=0;for(const ch of closed)pad=Math.max(pad,gates[ch].near+gates[ch].ramp);pad+=R.reach+4;
   // EVERY HOLE'S NOSE KEPT WHOLE: a texel inside any hole's nose (its bonus over 0, measured from
   // that hole, which need not be the nearest: behind one hole's tees a neighbour's lawn edge is
   // often nearer), or within ROCK_RAG.keep texels of one, is not touched, so a neighbour's widened
   // lawn never reaches round a tee or into the ground between a tee and its fairway, and the
   // linear filter cannot carry a cut byte into a nose.
   const tx=(x,ex_,S)=>((x/ex_)+1)*.5*S;
   let keep=null;
   if(carry?.nose){
    const nose=new Uint8Array(Sx*Sz);
    holes.forEach((h,hi)=>{
     const c=h.carry;if(!c?.nose)return;
     let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
     for(let z=-80;z<=c.base+8;z+=4)for(const sd of [-1,1]){const zz=clamp(z,0,h.length),q=h.toWorld({x:h.center(zz)+sd*(h.width(zz)+s.semiRough+CARRY_NOSE_ROOM),z});x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);}
     const i0=Math.max(0,Math.floor(tx(x0,ex,Sx))),i1=Math.min(Sx-1,Math.ceil(tx(x1,ex,Sx))),j0=Math.max(0,Math.floor(tx(z0,ez,Sz))),j1=Math.min(Sz-1,Math.ceil(tx(z1,ez,Sz)));
     for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const k=j*Sx+i;if(nose[k])continue;
      const x=((i+.5)/Sx*2-1)*ex,z=((j+.5)/Sz*2-1)*ez,q=corridorDistance(hi,x,z);
      if(carryBonusAt({h,p:q.p,d:q.d})>0)nose[k]=1;
     }
    });
    keep=new Uint8Array(Sx*Sz);const K=R.keep;
    for(let j=0;j<Sz;j++)for(let i=0;i<Sx;i++)if(nose[j*Sx+i])for(let b=Math.max(0,j-K);b<=Math.min(Sz-1,j+K);b++)for(let a=Math.max(0,i-K);a<=Math.min(Sx-1,i+K);a++)keep[b*Sx+a]=1;
   }
   // THE KEPT NOSE BLENDS OUT (generator 137): until 137 a texel was kept whole or ragged, so where a
   // nose ended (its base, a par three's just short of the green) the lawn's edge stepped from the old
   // gate's line to the rag's in one texel: the hook the owner circled on Desert Mountain's hole 6.
   // `blend` is 1 on a kept texel and falls smoothly to 0 over ROCK_RAG.blend texels from the nearest
   // (a two-pass chamfer distance), and the floor's wanted gate is mixed by it (the floor's only).
   // On the deserts only (their lawn's edge is the one the owner named; other landscapes' ground
   // round their noses does not move).
   let blend=null;
   if(keep&&R.blend>0&&desert){
    const D=new Float32Array(Sx*Sz),Q=Math.SQRT2;
    for(let k=0;k<Sx*Sz;k++)D[k]=keep[k]?0:1e9;
    for(let j=0;j<Sz;j++)for(let i=0;i<Sx;i++){const k=j*Sx+i;let v=D[k];if(i>0)v=Math.min(v,D[k-1]+1);if(j>0){v=Math.min(v,D[k-Sx]+1);if(i>0)v=Math.min(v,D[k-Sx-1]+Q);if(i<Sx-1)v=Math.min(v,D[k-Sx+1]+Q);}D[k]=v;}
    for(let j=Sz-1;j>=0;j--)for(let i=Sx-1;i>=0;i--){const k=j*Sx+i;let v=D[k];if(i<Sx-1)v=Math.min(v,D[k+1]+1);if(j<Sz-1){v=Math.min(v,D[k+Sx]+1);if(i<Sx-1)v=Math.min(v,D[k+Sx+1]+Q);if(i>0)v=Math.min(v,D[k+Sx-1]+Q);}D[k]=v;}
    blend=D;for(let k=0;k<Sx*Sz;k++)D[k]=1-smooth(D[k]/R.blend);
   }
   // A desert's lowered floor gate (`deserted`, DESERT_LAWN): its own reach, `r` through the bias
   // whose middle is `t`, and the byte set to the wanted gate over the gate the readers take there.
   const low=new Set(deserted?.chs||[]),orig=landform.gates||{};
   const tl=deserted?Math.min(.95,DESERT_LAWN.centre*deserted.L/R.reach):0;
   const bias=u=>u/((1/tl-2)*(1-u)+1),tsz=Math.max(2*ex/Sx,2*ez/Sz);
   const seen=new Uint8Array(Sx*Sz);
   // A DESERT'S ROCK AND FLOOR BAKED WHOLE (generator 137): the readers' gates for these channels are
   // open (`wildRecipe`, below), so each byte holds the share the readers took at 136 (its byte times
   // its gate, the nose's bonus and a perch as they added them), and then: the rock opened past a
   // formation's line (`footAt`'s `open`: "B: On the deserts too, let a formation's rock come down to
   // the semi-rough's curved edge"), and the floor joined by a soft max (FOOT.union) to the strip at
   // the formation's foot, the rock and the waste, so the lawn's outer edge is one smooth line and
   // never the rock's own jagged edge ("rough needs to countour the rock the same way semi rough
   // does"). Each box reaches past the green's rounded end (`greenEnd`), where a gate still closed.
   const opened=deserted?closed.filter(ch=>ch==='floor'||HARD_GROUND.has(landform.kinds[ch])):[];
   const N=Sx*Sz,val=Object.fromEntries(opened.map(ch=>[ch,new Float32Array(N)]));
   const other=opened.length?new Float32Array(N):null,fill=opened.length?new Float32Array(N):null,open=opened.length?new Float32Array(N):null;
   const nH=opened.length?new Int16Array(N):null,nOff=opened.length?new Float32Array(N):null,nZ=opened.length?new Float32Array(N):null,holeIx=new Map(holes.map((h,i)=>[h,i]));
   const greenEnd=25+s.fringe+s.semiRough;
   for(const h of holes){
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    const zEnd=h.length+pad+(opened.length?greenEnd:0);
    for(let z=-pad;z<=zEnd+4;z+=4)for(const sd of [-1,1]){const zz=Math.min(z,zEnd),zc=clamp(zz,0,h.length),q=h.toWorld({x:h.center(zc)+sd*((opened.length?Math.max(h.width(zc)+s.semiRough,greenEnd):h.width(zc)+s.semiRough)+pad),z:zz});x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);}
    const i0=Math.max(0,Math.floor(((x0/ex)+1)*.5*Sx)),i1=Math.min(Sx-1,Math.ceil(((x1/ex)+1)*.5*Sx)),j0=Math.max(0,Math.floor(((z0/ez)+1)*.5*Sz)),j1=Math.min(Sz-1,Math.ceil(((z1/ez)+1)*.5*Sz));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
     const k=j*Sx+i,kept=!!keep?.[k];if(seen[k]||(kept&&!low.size))continue;seen[k]=1;
     if(!closed.some(ch=>data(ch)[k]>0))continue;
     const x=((i+.5)/Sx*2-1)*ex,z=((j+.5)/Sz*2-1)*ez,n=nearest(x,z),u=rag(x,z),r=R.reach*u,po=perches.length?perchOpen(x,z):0;
     const wb=kept?1:blend?blend[k]:0;
     if(opened.length){
      const f=footAt(n,k);if(f){fill[k]=f.fill;open[k]=f.open;}
      // The texel's hole and where it lies across and along it, for the lawn's cap (since 141).
      if(n.h){const zz=n.p.z;nH[k]=holeIx.get(n.h)+1;nOff[k]=n.p.x-n.h.center(clamp(zz,0,n.h.length));nZ[k]=zz;}
     }
     for(const ch of closed){
      const d=data(ch);if(!(d[k]>0))continue;
      const kind=landform.kinds[ch],mine=!!carry?.kinds?.has(kind),bonus=mine&&carry.nose?carryBonusAt(n):0;
      // The share the readers take of this byte at 136: its gate at the distance they read (the
      // nose's bonus added), a perch's opening, a share carry's.
      const reads0=Math.max(wildGate(bonus>0?n.d+bonus:n.d,gates[ch]),po,mine?carryAt(n):0);
      if(kept&&!low.has(ch)){
       if(val[ch])val[ch][k]=d[k]/255*reads0;else if(other)other[k]=Math.max(other[k],d[k]/255*reads0);
       continue;
      }
      if(low.has(ch)){
       // What the readers take here (the lowered gate, the nose's bonus added as they add it) and
       // what is wanted: in a nose, the old gate as at 133; elsewhere the lowered gate stepped back
       // by the biased rag, the nose's old opening kept where it reaches; within ROCK_RAG.blend
       // texels of a kept one, the two mixed by `blend` (since 137).
       const dn=bonus>0?n.d+bonus:n.d,reads=Math.max(wildGate(dn,gates[ch]),po);
       // THE NOSE'S ROUNDED FRONT AS A SMOOTH LINE (generator 137; opened channels only): the bonus
       // climbs steeply near the nose's tip (its circle's end), so the old gate went from 0 to 1 in
       // under a texel along the hole and the byte's 0.5 followed the texels, a row of teeth along
       // the lawn's rounded start. There the gate reads its distance over the bonus's slope (the
       // distance's own across the hole is about 1), so its 0.5 stays where it was and its ramp is its
       // own width on the ground. `slope` from the bonus half a metre either way along the hole.
       let gB=1;
       if(val[ch]&&bonus>0){const e=.5,b0=carryBonusAt({h:n.h,p:{x:n.p.x,z:n.p.z-e},d:n.d}),b1=carryBonusAt({h:n.h,p:{x:n.p.x,z:n.p.z+e},d:n.d}),sl=(b1-b0)/(2*e);gB=Math.sqrt(1+sl*sl);}
       const gOrig=gB>1?(q=>{const gt=orig[ch],c=gt.near+gt.ramp/2;return wildGate(c+(q-c)/gB,gt);}):(q=>wildGate(q,orig[ch]));
       const wantK=Math.max(gOrig(dn),po),wantR=Math.max(wildGate(n.d-R.reach*bias(u),gates[ch]),bonus>0?gOrig(dn):0,po);
       const want=wb>=1?wantK:wb>0?wb*wantK+(1-wb)*wantR:wantR;
       if(val[ch]){
        // The readers' gate is open: the byte is the share itself (at 136, `want` under the lowered
        // gate the readers took, which never closed what `want` opened). Round the tees, the
        // largest a point a texel round it in a tee block wants (the block's share itself: the
        // filter then keeps the block's desert, and it reaches up to a texel past the block's rim:
        // no rough round a tee, the owner's rule of 6 December 2026). From a point of this texel's
        // own hole that share is read through the same stretched gate (its own bonus's slope), so
        // the rim follows the nose's rounded front and not the texels.
        let v=want;
        if(kept&&v<1)for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
         if(!a&&!b)continue;
         const px=x+a*tsz,pz=z+b*tsz,pn=nearest(px,pz);
         const pb=mine&&carry.nose?carryBonusAt(pn):0;
         if(pn.h===n.h){
          // The block's rim, a line across the hole (the bonus is a function of the distance along
          // it), as a ramp two texels wide instead of a texel in or out.
          const e=.5,b0=carryBonusAt({h:pn.h,p:{x:pn.p.x,z:pn.p.z-e},d:pn.d}),b1=carryBonusAt({h:pn.h,p:{x:pn.p.x,z:pn.p.z+e},d:pn.d}),sl=Math.abs(b1-b0)/(2*e);
          const rim=clamp(.5+(pb-CARRY_NOSE_OPEN)/Math.max(1e-6,sl*2*tsz),0,1);
          if(!(rim>0))continue;
          const gt=orig[ch],c=gt.near+gt.ramp/2,pw=Math.max(wildGate(c+(pn.d+pb-c)/Math.sqrt(1+sl*sl),gt),perches.length?perchOpen(px,pz):0);
          v=Math.max(v,pw*rim);
          continue;
         }
         // From another hole's block (the bonus jumps where the two holes meet): as at 136, the ratio
         // the block wants over the gate it read, under this texel's own lowered gate, so this hole's
         // lawn is not cut back; the block's rim there may read up to half a texel of lawn.
         if(pb<CARRY_NOSE_OPEN)continue;
         const pp=perches.length?perchOpen(px,pz):0,pw=Math.max(wildGate(pn.d+pb,orig[ch]),pp),pr=Math.max(wildGate(pn.d+pb,gates[ch]),pp);
         if(pr>0&&pw>=.5)v=Math.max(v,Math.min(1,pw/pr)*reads);
        }
        val[ch][k]=Math.min(1,v);
        continue;
       }
       let m=reads>0?Math.min(1,want/reads):1;
       // ROUND THE TEES, THE LARGEST OVER THE TEXEL'S REACH: the filter reads this byte at points up
       // to a texel away, where the nose's bonus may be much larger (its rounded tip rises steeply)
       // or the nearest hole another. Of the eight points a texel round it, each in a tee block (its
       // bonus at CARRY_NOSE_OPEN or more) and desert at 133 wants the old gate over the lowered one
       // at its own distance, and the byte keeps the largest. The tees keep their desert (a texel of
       // it may reach past the tip); the nose's sides are left at their own texel's value.
       if(kept&&m<1)for(let b=-1;b<=1&&m<1;b++)for(let a=-1;a<=1&&m<1;a++){
        if(!a&&!b)continue;
        const px=x+a*tsz,pz=z+b*tsz,pn=nearest(px,pz),pb=mine&&carry.nose?carryBonusAt(pn):0;
        if(pb<CARRY_NOSE_OPEN)continue;
        const pd=pn.d+pb,pp=perches.length?perchOpen(px,pz):0,pw=Math.max(wildGate(pd,orig[ch]),pp),pr=Math.max(wildGate(pd,gates[ch]),pp);
        if(pr>0&&pw>=.5)m=Math.max(m,Math.min(1,pw/pr));
       }
       if(m<1)d[k]=Math.floor(d[k]*m);
       continue;
      }
      // The nose's own opening is kept whole (`bonus`: round the tees, to its base), so the rag
      // never closes what the nose opens; the rag reads the plain distance. (The blend out of a nose
      // is the floor's alone: rock and waste keep their rag up to the kept texels as at 136, and the
      // floor's soft max keeps the lawn off their edges.)
      const m=Math.max(wildGate(n.d-r,gates[ch]),bonus>0?wildGate(n.d+bonus,gates[ch]):0,po,mine?carryAt(n):0);
      if(val[ch]){val[ch][k]=d[k]/255*m*reads0;continue;}
      if(m<1)d[k]=Math.floor(d[k]*m);
      if(other)other[k]=Math.max(other[k],d[k]/255*reads0);
     }
    }
   }
   // The bytes the open readers take: the rock opened past a formation's line, the floor joined to
   // the strip, the rock and the waste (every texel a box reached; the rest keep their bytes, which
   // their gates took whole at 136, far from every hole).
   if(opened.length){
    const U=FOOT.union,hard=opened.filter(ch=>ch!=='floor');
    const rockOf=new Float32Array(N);
    for(let k=0;k<N;k++){
     if(!seen[k])continue;
     let rock=0;
     for(const ch of hard){
      let v=val[ch][k];
      if(open[k]>0)v=Math.max(v,rockRaw[ch][k]/255*open[k]);
      wild[ch][k]=Math.round(255*Math.min(1,v));rock=Math.max(rock,v);
     }
     rockOf[k]=rock;
    }
    // THE LAWN CAPPED BY THE ROCK YOU SEE (generator 141; DESERT_FOOT, at the top of the file): each
    // hole's smooth line read from the rock's bytes as now baked (gated and opened alike), and the
    // floor's share past it: its 0.5 DESERT_FOOT.gap short of the line, over the floor gate's ramp;
    // and short of it, along the mown length (`footAlongOf`), the lawn kept DESERT_FOOT.lawn wide from
    // the semi-rough's cut edge. Both joined by a soft min and max (DESERT_FOOT.union), so the lawn's edge is
    // one smooth line: the rag's, the minimum's or the cap's.
    const lawnLines=[];
    if(hard.length&&val.floor&&nH){
     const vis=(x,z)=>Math.abs(x)>=ex||Math.abs(z)>=ez?0:Math.max(...hard.map(ch=>wildAt(wild,ch,x,z)));
     for(const h of holes){const line=formationLine(h,vis,s.semiRough,null,DESERT_FOOT.span);h.lawnLimit=line?.fn??null;if(line)lawnLines.push({h,line});}
    }
    const rampF=gates.floor?.ramp||4;
    for(let k=0;k<N;k++){
     if(!seen[k]||!val.floor)continue;
     let v=val.floor[k];
     const h=nH?.[k]?holes[nH[k]-1]:null;
     if(h?.lawnLimit){
      const side=nOff[k]<0?-1:1,zz=nZ[k],ll=h.lawnLimit(side,zz);
      if(Number.isFinite(ll)){
       const x=Math.abs(nOff[k]),al=footAlongOf(h,zz);
       // The ease is DESERT_FOOT.union where the minimum's or the cap's share is a half, and 0 where it
       // is 0 or 1 (4 s (1 - s)), so the joins are exact on the plain lawn and the plain desert: at a
       // fixed ease the soft min of two whole desert shares is 1 - union / 4, a lighter desert across
       // the whole strip between the lawn and the cap.
       const UC=s=>DESERT_FOOT.union*4*s*(1-s);
       if(al>0){const cut=fairwayWidth(h,clamp(zz,0,h.length),s.semiRough,side),m=smooth((x-(cut+DESERT_FOOT.lawn*al))/rampF+.5);v=-smoothMax(-v,-m,UC(m));}
       const c=smooth((x-(ll-DESERT_FOOT.gap))/rampF+.5);v=smoothMax(v,c,UC(c));
      }
     }
     v=smoothMax(v,fill[k],U);
     v=smoothMax(v,rockOf[k],U);v=smoothMax(v,other[k],U);
     wild.f[k]=Math.round(255*Math.min(1,Math.max(0,v)));
    }
    // THE LAWN'S EDGE MEETS THE CAP IN A CURVE (generator 144, step 3a's fix; DESERT_FOOT.meet, at
    // the top of the file): read row by row from the bytes just baked, the lawn's edge rounded where
    // the cap shapes it, and the floor raised to that line (a plain max, so the edge is the line
    // wherever it lies inside the baked edge, and the baked edge elsewhere).
    if(lawnLines.length)lawnMeet(lawnLines,wild,{N,seen,nH,nOff,nZ,holes,rampF,semi:s.semiRough});
    openedChs=opened;
   }
  }
 }
 // THE STRIP AT A STANDING FORMATION'S FOOT (generator 137; `footAt`): on the Badlands and Mountain,
 // whose soft kinds' gates are open, the landscape's soft ground (hardpan, scree) is joined into its
 // byte by the same soft max, so between the smooth mown line and the rock's jagged edge the ground
 // is the landscape's own and the rough's edge there is the strip's smooth line.
 // SINCE GENERATOR 139 AT THE HOLES' ENDS TOO (the edge follow-up of 137: before the mown start and
 // past the green the rough met a formation's rock at the rock's own texel edge, since the line, and
 // so `footAt`, exists only along the mown length): from the back tee to the fairway's mown start and
 // past the green, the soft ground is laid round the rock from `footNear` (already a smooth contour
 // round it) within FOOT.depth of the corridor envelope (`nearest`'s distance, whose centre line
 // carries straight on past both ends), fading out over FOOT.fade, on every hole, a line or none. It
 // takes `1 - along` where the strip at the line takes `along`, and the two are ADDED (clamped at 1),
 // so the strip keeps its full share through the FOOT.along metres where one hands over to the other
 // (their larger would be half there). Rock bytes are not touched, and the wild ground grows on rough
 // only, so nothing enters the semi-rough, a tee's apron or a green's collar. The deserts keep 137's
 // strip (their floor is joined to the rock by its soft max on every texel a box reached). PLACED:
 // the ends' reach (FOOT.depth, fading over FOOT.fade, from the envelope); the box's ends, FOOT.depth
 // before the back tee and past the green's semi-rough.
 if(footNear&&bio.carry?.standing&&footCh!=='floor'){
  const {Sx,Sz,ex,ez}=wild,d=wild[footCh],done=new Uint8Array(Sx*Sz),U=FOOT.union,share=new Float32Array(Sx*Sz);
  for(const h of holes){
   let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
   const zA=Math.min(0,...Object.values(h.tees||{}).map(t=>t.z))-FOOT.depth,zB=h.length+25+s.fringe+s.semiRough+FOOT.depth;
   const e0=h.center(0),t0=h.center(1)-e0,eL=h.center(h.length),tL=eL-h.center(h.length-1);
   for(let z=zA;z<=zB+4;z+=4)for(const sd of [-1,1]){
    const zz=Math.min(z,zB),zc=clamp(zz,0,h.length),cx=zz>h.length?eL+tL*(zz-h.length):zz<0?e0+t0*zz:h.center(zc);
    const q=h.toWorld({x:cx+sd*(h.width(zc)+s.semiRough+FORMATION_REACH+FOOT.depth+FOOT.fade+4),z:zz});
    x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);
   }
   const i0=Math.max(0,Math.floor(((x0/ex)+1)*.5*Sx)),i1=Math.min(Sx-1,Math.ceil(((x1/ex)+1)*.5*Sx)),j0=Math.max(0,Math.floor(((z0/ez)+1)*.5*Sz)),j1=Math.min(Sz-1,Math.ceil(((z1/ez)+1)*.5*Sz));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const k=j*Sx+i;if(done[k])continue;done[k]=1;
    const x=((i+.5)/Sx*2-1)*ex,z=((j+.5)/Sz*2-1)*ez,n=nearest(x,z),f=footAt(n,k);
    const ends=n.h?(1-footAlong(n.h,n.p.z))*footNear[k]*(1-smooth((n.d-FOOT.depth)/FOOT.fade)):0;
    const v=Math.min(1,(f?.fill??0)+ends);
    if(v>0){share[k]=v;d[k]=Math.round(255*Math.min(1,smoothMax(d[k]/255,v,U)));}
   }
  }
  // THE JOIN ROUNDED IN METRES (piece 6, part 4, step 8b; generator 149): the soft max above rounds
  // the meeting of the strip's line and the landscape's own patch of the same ground only where their
  // two bytes are within FOOT.union of each other, which against a patch's steep edge is a fraction of
  // a texel; where a patch poked a metre or two inside the line and ended there, the rough's edge
  // stepped round the patch's tip at a corner (the Badlands, seed FAIRWAY, hole index 8, 40 m past the
  // green: 84 degrees in a metre, once the pond that had covered it moved up the fairway). So within
  // the strip's reach the byte is blended toward its own box blur (FOOT.fillet texels each side, run
  // twice; about 3.5 m), by the strip's share blurred the same way and doubled: a straight edge keeps
  // its 0.5 line, a corner turns as a curve of a few metres, and there is no new edge where the blend
  // fades. Only this channel's byte; rock bytes are not touched. PLACED: FOOT.fillet.
  const box=(src,r)=>{
   const a=new Float32Array(Sx*Sz),b=new Float32Array(Sx*Sz);
   for(let j=0;j<Sz;j++){const o=j*Sx;for(let i=0;i<Sx;i++){let v=0,c=0;for(let q=Math.max(0,i-r);q<=Math.min(Sx-1,i+r);q++){v+=src[o+q];c++;}a[o+i]=v/c;}}
   for(let i=0;i<Sx;i++)for(let j=0;j<Sz;j++){let v=0,c=0;for(let q=Math.max(0,j-r);q<=Math.min(Sz-1,j+r);q++){v+=a[q*Sx+i];c++;}b[j*Sx+i]=v/c;}
   return b;
  };
  const R=FOOT.fillet,f0=Float32Array.from(d,v=>v/255),blur=box(box(f0,R),R),reach=box(box(share,R),R);
  for(let k=0;k<Sx*Sz;k++){const t=Math.min(1,2*reach[k]);if(t>0)d[k]=Math.round(255*(f0[k]+(blur[k]-f0[k])*t));}
 }
 // The gates the readers take (the lie, world.wildGates: the ground shader's uniforms, the carpet,
 // the map): a desert's rock and floor open since 137, their whole gate in the byte.
 const wildRecipe=openedChs.length?{...bakeRecipe,gates:{...bakeRecipe.gates,...Object.fromEntries(openedChs.map(ch=>[ch,OPEN_GATE]))}}:bakeRecipe;
 // THE SURFACE FIELD (surface-field.js): a hole's bunkers past the table's
 // slots, baked on the same grid. Architect's hand made them; since it went
 // (2 November 2026) no generated hole has more than twelve, so this is null
 // until one does.
 const sandField=surfaceField(holes,groundGrid.halfX,groundGrid.halfZ);
 // THE MARSH WINS OVER THE MOWN GROUND (generator 117; `marshCut`, at the top of the file): on a
 // land-first landscape with a tidal marsh, here -- after the tees are sited and the ground is
 // shaped and baked, before anything asks a surface -- so the layout and the heights stay as found.
 const marshShare=landFirst&&laid?tideMarshOf(bio.landform,s.seed):null;
 if(marshShare)marshCut(holes,(x,z)=>marshShare(x+laid.shift.x,z+laid.shift.z),s.semiRough);
 // Fallen needles and leaves (biomes.js `fallen`) are planted with the trees,
 // so their field is baked after planting below; until then nothing is litter.
 let fallenField=null;
 // The sited pads, so a measurement can report what the generator decided
 // rather than trying to infer it back out of the terrain.
 // Since generator 138 also each pad's half-width, its complex's kind (null: an old pad), and how many
 // siting candidates were tried and how many refused for another hole's ground (`teeRefusals`, the
 // course's totals).
 const teeSites=teePads.map(p=>({hole:p.h.hole,x:p.x,z:p.z,rz:p.rz,hx:p.hx,kind:p.kind??null,level:p.y,
  spread:p.spread??0,slid:p.slid??0,lift:p.lift??0,site:p.site??p.y,tried:p.tried,refused:p.refused,shrunk:p.shrunk??1,
  // (Generator 140: a complex's fall, `padLevel`; a tier, its step, whether it stood where its pair put it.)
  own:!!p.own,fx:p.fx,fz:p.fz,tier:!!p.tier,step:p.step??0,rigid:!!p.rigid}));
 const teeRefusals={tried:teePads.reduce((n,p)=>n+p.tried,0),otherHole:teePads.reduce((n,p)=>n+p.refused,0)};
 // THE LIE HALF OF THE MOWN BAND AROUND WATER. The painted half is in
 // ground.js and both use `semiRough`, because a first attempt at this changed
 // only this file -- the ground shader classifies from corridor geometry and
 // never consults `surface()`, so nothing on screen moved at all while the lie
 // quietly stopped matching what was drawn.
 //
 // The sea is deliberately not included. A coastline is not mown around; the
 // rough runs to the dunes and the beach takes over.
 // The band sits OUTSIDE the painted shore, so its reach is the shore's outer
 // stop plus the hole's semi-rough. `mown` is true because the ground being
 // reclassified is fairway, which is mown by definition -- the same branch the
 // shader takes for it.
 const collar=s.semiRough;
 const pondReach=p=>shoreBands(Math.min(Math.min(p.rx,p.rz),10),true,16).outer+collar;
 // How far this point is OUTSIDE the mown corridor. Negative inside, which is
 // always the case here -- the caller only asks about ground already classified
 // fairway -- but the magnitude is what rounds the corner.
 const fairwayDepth=n=>{
  const h=n.h,z=n.p.z,side=Math.sign(n.p.x-h.center(z))||1,mow=h.mowStart??h.fairwayStart;
  return Math.max(Math.abs(n.p.x-h.center(z))-fairwayWidth(h,z,0,side),mow-z,z-(h.length+8));
 };
 // Distance in metres from a pond's outline, by the same construction the ground
 // shader uses, so the two round the same corner in the same place.
 // Since generator 151 that construction is outline.js pondShore, gated as the shader takes it.
 const ovalDistance=(x,z,p)=>pondShore(p,x,z,true);
 // Demoted to semi when the point fails to be BOTH inside the corridor and clear
 // of the water -- an intersection, so smoothMax rounds its corner.
 //
 // Lakes keep the plain margin test: `lakeOwner` answers inside-or-out rather
 // than a distance, and a lake's own outline is gentle enough that the corner
 // it makes with a corridor is not the shape this is here to fix.
 const besideWater=(x,z,n,st)=>{
  if(!(collar>0))return false;
  const fd=fairwayDepth(n);
  const cut=(reach,d)=>smoothMax(fd,reach-d,BAND_ROUND)>=0;
  if(st&&st.edge>0&&cut(shoreBands(Math.max(st.width,.6),true,Math.max(st.bank,8)*.8).outer+collar,st.edge))return true;
  if(lakeOwner(x,z,collar))return true;
  return n.h.ponds.some(p=>cut(pondReach(p),ovalDistance(n.p.x,n.p.z,p)));
 };
 // The course's cart paths (paths.js), set once the holes are built and before
 // anything is planted; none on the range.
 let pathIdx=null,paths=[],bridges=[],pathConnect=null,pathBlock=null,pathShapeOf=null;
 // The roads and the lot (roads.js), known once the clubhouse is sited.
 let roadIdx=null,roadLot=null;
 // `plants` (generator 123): the surface as generator 122 had it -- the landform's own gates, not
 // the open record's (`wildRecipe`; until 124 the carry's bonus without its open rows) -- which
 // every planting decision reads (`plantSurface`), so the planting streams draw
 // as at 122; a plant the REAL surface then refuses is dropped afterwards (`groundRefuses`, below).
 function surface(x,z,plants=false){
  if(lakeOwner(x,z))return 'water';
  const st=streams.at(x,z);
  if(st?.edge<=0)return 'water';
  const n=nearest(x,z);
  // THE SEA IS WHERE THE GROUND ACTUALLY GOES UNDER IT.
  //
  // This asked `land`, the raw landform, while the ocean plane sits at
  // `waterLevel` and the ground drawn beneath it is `height` -- the landform
  // plus every bit of hole shaping. On one island course they disagreed over
  // 1512 sampled cells, and the disagreement is not small: ground scored as a
  // water hazard stood a median 0.88 m above sea level and as much as 6.13 m.
  // A ball could come to rest on a visible hillock and be penalised as the sea.
  //
  // Generation still uses `land` for this, in `isSea`, and has to -- ponds and
  // channels are placed before there is a ground mesh to ask.
  const y=height(x,z);
  if(bio.sea&&y<waterLevel)return 'water';
  const found=localSurface(n.h,n.p.x,n.p.z);
  // The surface field's sand: where a slot bunker would be sand -- over the
  // rough, semi-rough and fairway, before a path -- read from the bytes the
  // shader paints (ground.js, after the hazard slots).
  if(sandField&&(found==='rough'||found==='semi'||found==='fairway')&&isFieldSand(sandField,x,z))return 'sand';
  // A CART PATH (architect-courses, phase 2): over rough, semi-rough, fairway
  // or any ground type, never a green, its fringe, a tee, sand or water.
  // A ROAD OR THE LOT (roads.js): only ever on unplayed ground, and over a
  // cart path where the two cross.
  if(roadIdx&&(found==='rough'||isNatural(found))&&onRoad(roadIdx,roadLot,x,z))return 'road';
  if(pathIdx&&(found==='rough'||found==='semi'||found==='fairway'||isNatural(found))&&pathIdx.onPath(x,z))return 'path';
  // The beach, on the two biomes that have a coast. `height` rather than `land`
  // because that is the field the ground mesh is actually built from, and the
  // shader keys its own copy off exactly the same number.
  //
  // ROUGH ONLY, matching ground.js. Maintained turf of any kind keeps its
  // surface whatever its elevation -- letting the beach take the corridor turned
  // a fifth of every island hole into sand, and a green shaped down near the sea
  // would have become a bunker.
  if(bio.sea&&found==='rough'&&y<waterLevel+BEACH_RISE)return 'sand';
  // A blowout: rough only, clear of the hole's ponds and lakes and of a creek
  // within its own valley, then the field -- the questions ground.js asks.
  if(blowouts&&found==='rough'&&!(st&&st.edge<Math.min(BLOWOUT_WATER,st.bank))
   &&!n.h.ponds.some(p=>ovalDistance(n.p.x,n.p.z,p)<BLOWOUT_WATER)&&isBlowout(blowouts,x,z,n.d))return 'sand';
  // THE OVERHAUL'S GROUND TYPES: the recipe's channels, then fallen needles
  // or leaves -- rough only, clear of water by WILD_WATER, the questions
  // ground.js asks in the same order.
  if(found==='rough'&&(wild||fallenField)&&!(st&&st.edge<Math.min(WILD_WATER,st.bank))
   &&!n.h.ponds.some(p=>ovalDistance(n.p.x,n.p.z,p)<WILD_WATER)){
   // The gates open on a rock tee's outcrop (all kinds) and in a land-first hole's carry (the
   // record's kinds): `carryOpen` on the world below, the shader's carryOpen, the carpet's.
   const g=wildGround(wild,plants?landform:wildRecipe,x,z,n.d,perches.length?perchOpen(x,z):0,carry?carryAt(n):0,carry?.kinds,carry?.nose?carryBonusAt(n):0);
   if(g)return g;
   if(fallenField&&fallenAt(fallenField,x,z))return bio.fallen.kind;
  }
  return found==='fairway'&&besideWater(x,z,n,st)?'semi':found;
 }
 // What every planting refusal reads (generator 123): the surface as at 122 (`surface`'s `plants`).
 const plantSurface=(x,z)=>surface(x,z,true);
 yield phaseAt(4);
 // NO FACILITIES FOR NOW (the owner, 8 November 2026: "Just get rid of the road. Clubhouse area. Parking
 // lot. And cart paths from generated courses ... We can maybe add them back later"): the cart paths,
 // the clubhouse and with it the public road, the lot, the drive and the cart barn are made only when a
 // caller asks (`facilities`, not a player setting: the tests of those parts turn it on). A built
 // course keeps its own (built-world.js).
 const facilities=!s.range&&!!s.facilities;
 // CART PATHS FIRST (architect-courses, phase 2): the houses and the trees
 // that follow ask `surface`, which now knows where the paths run.
 const setDecks=bs=>{for(const b of bs){const ca=Math.sin(b.angle),cb=Math.cos(b.angle);b.deck=Math.max(height(b.x+ca*b.span/2,b.z+cb*b.span/2),height(b.x-ca*b.span/2,b.z-cb*b.span/2),height(b.x,b.z))+.45;}};
 if(facilities){({paths,bridges,connect:pathConnect,block:pathBlock,shape:pathShapeOf}=routePaths({holes,s,surface,streams,height,ravines:[]}));pathIdx=pathIndex(paths);
  // A BRIDGE'S DECK (phase 5): its top 0.45 m over the higher of its two ends
  // and its middle, decided here once so the drawn deck and the solid one
  // (physics.js) are the same plank.
  setDecks(bridges);}
 // The tees are sited by now, so their corridors are final; built before the
 // houses because a house may not stand in what a tee sees either.
 const launch=launchCorridors(holes,height);
 // THE CLUBHOUSE (clubhouse.js; architect-courses, phase 2; every generated
 // course since Architect was removed, 2 November 2026): sited once the tee
 // shots are known, before the houses and the trees, which keep off it; the
 // path runs from its door to the first tee and back from the last green.
 // None on the range.
 const buildings=[];
 if(facilities){
  const fans0=teeFans(holes);
  // NOTHING BUILT ON A PATH (the owner, 31 October 2026: a path ran under
  // the Midwest farmhouse): the whole footprint clear of the paths, and its
  // own link routed round it (paths.js `pathTouches`, `block`).
  const club=siteClubhouse({holes,s,surface,nearest,height,blocked:(x,z,pad)=>blocksView(launch,x,z,height(x,z)+12,pad)||inTeeFan(fans0,x,z,pad),clear:b=>!pathTouches(paths,b,10)});
  // Its link to the network gets its bridges too (paths.js findBridges): the
  // ground is still unpathed here, so the surface says water where there is.
  if(club){buildings.push(club);if(paths.length){pathBlock(club);linkBuilding(paths,club,pathConnect,height);bridges=findBridges(paths,{surface,streams,width:paths[0].width});setDecks(bridges);pathIdx=pathIndex(paths);}}
 }
 // NO RIGHT ANGLES, NO DEAD ENDS (paths.js `shape`; the owner, 2 November
 // 2026): the whole network, the clubhouse's link included, rounded and its
 // dead ends looped; its bridges found again after.
 if(pathShapeOf&&paths.length){pathShapeOf(paths,buildings);bridges=findBridges(paths,{surface,streams,width:paths[0].width});setDecks(bridges);pathIdx=pathIndex(paths);}
 // THE ROADS (roads.js; the US landscapes goal, phase 4): the public road
 // along the clubhouse's side of the property, the lot beside the clubhouse
 // and the drive between them, never across play; before the story, the
 // houses and the trees, which keep off them.
 let roads=[],boundary=null;
 if(!s.range&&buildings[0]?.kind==='clubhouse'){({roads,lot:roadLot,boundary}=placeRoads({holes,s,surface,nearest,height,halfX,halfZ,club:buildings[0],paths,streams,pathTouches}));roadIdx=pathIndex(roads);}
 const nearRoad=(x,z,pad)=>!!roadIdx&&((roadIdx.at(x,z)?.d??Infinity)<pad+4.5||(roadLot&&inBuilding(roadLot,x,z,pad)));
 // The cart barn beside the lot (roads.js placeCartBarn), a building: the
 // trees, houses and story keep off it as off the clubhouse.
 {const barn=placeCartBarn({lot:roadLot,club:buildings[0]?.kind==='clubhouse'?buildings[0]:null,surface,nearest,height,paths,pathTouches});if(barn)buildings.push(barn);}
 // THE LAND'S STORY (story.js; architect-courses, phase 6; every generated
 // course since 2 November 2026): field walls, a farmstead, ruins and a
 // landmark -- placed before the houses and the trees, which keep off them.
 // Its buildings join `buildings` (solid, never out of bounds); its walls are
 // solid too (`wallBoxes`, physics.js).
 let walls=[],storyProps=[],clearings=[];
 if(!s.range){
  const fans1=teeFans(holes);
  const story=placeStory({holes,s,surface:plantSurface,nearest,height,halfX,halfZ,buildings,paths,onRoad:nearRoad,blocked:(x,z,pad)=>blocksView(launch,x,z,height(x,z)+12,pad)||inTeeFan(fans1,x,z,pad)||pathClearance(paths,x,z)<pad+3||nearRoad(x,z,pad+2)});
  buildings.push(...story.buildings);walls=story.walls;storyProps=story.props;clearings=story.clearings;
 }
 // A house keeps off the paths too (the range has none, and `pathClearance` of
 // no paths is Infinity).
 const homes=generateHomes(s,holes,height,plantSurface,random,(x,z,top,pad)=>blocksView(launch,x,z,top,pad)||buildings.some(b=>inBuilding(b,x,z,(pad||0)+14))||walls.some(w=>segDist(w,x,z)<(pad||0)+8)||paths.length>0&&pathClearance(paths,x,z)<(pad||0)+4||nearRoad(x,z,(pad||0)+4));
 // THE STREETS (roads.js placeStreets; generator 84): the houses are known now,
 // so their streets are laid, joined to the road, before the trees keep off them.
 if(homes.length){const {streets,lanes}=placeStreets({homes,roads,lot:roadLot,holes,s,surface,height,halfX,halfZ,buildings,walls});roads.push(...streets,...lanes);roadIdx=pathIndex(roads);}
 // A ROAD OVER WATER IS A BRIDGE (the rule the cart paths keep): a creek thin
 // enough to slip between the public road's samples, or one the club's drive
 // routed across, gets its deck, as wide as the road. The streets are closed
 // to water and need none.
 for(const r of roads)if(r.kind==='boundary'||r.kind==='drive'){const decks=findBridges([r],{surface,streams,width:r.width});setDecks(decks);bridges.push(...decks);}
 // Built on already: a house or a building, with a margin.
 // A building keeps a clear forecourt: 15 m round it for trees (iteration 4: a
 // chalet stood hidden in its own wood).
 // Only the clubhouse keeps a lawn; a wall keeps a stride clear either side.
 const builtOn=(x,z,m=5)=>homes.some(home=>Math.hypot(home.x-x,home.z-z)<Math.max(home.width,home.depth)+m)||buildings.some(b=>inBuilding(b,x,z,m+(b.story?20:10))||(b.kind==='clubhouse'&&inForecourt(b,x,z)))||walls.some(w=>segDist(w,x,z)<m*.3+1.2)||clearings.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+m)||nearRoad(x,z,m*.3);
 const trees=[];
 // The plant mix is the biome's own; `pick` only turns weights into a draw.
 const fans=teeFans(holes);
 const guards=greenApproaches(holes),closeness=(s.greenTrees??0)/100;
 // How far this point is from the nearest tee. The launch corridors already
 // carry every tee in world coordinates, so there is no second list to keep in
 // step with where the tees ended up.
 const teeNear=(x,z)=>{
  let best=Infinity;
  for(const c of launch){const d=Math.hypot(c.x-x,c.z-z);if(d<best)best=d;}
  return best;
 };
 const rng=random(s.seed+':ecology'),pick=(R=rng)=>{let r=R();for(const[k,f]of bio.plants){r-=f;if(r<=0)return k;}return bio.plants[0][0];};
 // A species may be understorey: a third number scales its height, so a biome
 // can have a mid-storey under its giants instead of everything reaching the
 // same canopy. Without it the redwood grove's cedars were also 380 feet tall,
 // which is the christmas-tree-through-a-redwood look.
 const heightScale=Object.fromEntries(bio.plants.map(([k,,scale])=>[k,scale??1]));
 const count=Math.round(s.trees*s.holes*(bio.treeDensity));
 // TREES MUST LEAVE ROOM FOR EACH OTHER. There was no spacing rule at all --
 // invisible while a tree was 20 m with a 3 m crown, and mangled at 116 m with
 // a 10 m one. Crowns in a closed canopy do interlock, so the rule is not "no
 // overlap": it is that two crowns may not be mostly the same crown, and two
 // trunks may never intersect. A grid keeps it from being quadratic.
 const CROWN_SHARE=bio.crownShare,TRUNK_CLEAR=1.5,SPACE_CELL=32;
 const placed=new Map();
 const cellKey=(x,z)=>Math.floor(x/SPACE_CELL)+','+Math.floor(z/SPACE_CELL);
 const roomFor=(t,share=CROWN_SHARE)=>{
  const x=Math.floor(t.x/SPACE_CELL),z=Math.floor(t.z/SPACE_CELL);
  for(let i=x-2;i<=x+2;i++)for(let j=z-2;j<=z+2;j++){
   for(const o of placed.get(i+','+j)||[]){
    const d=Math.hypot(o.x-t.x,o.z-t.z);
    if(d<share*(crownRadius(t)+crownRadius(o)))return false;
    if(d<trunkGirth(t)+trunkGirth(o)+TRUNK_CLEAR)return false;
   }
  }
  return true;
 };
 // A REDWOOD'S RING OF STEMS (the owner's photographs of Northwood; biomes.js
 // `clump`): the stems a redwood sprouts from its roots, a few metres out and a
 // little shorter, their crowns sharing the air but never their trunks. Hashed
 // from where the tree stands, so no stream moves and no other landscape does.
 // A ring's stems are not the open scatter's, which counts to its own target.
 let ringStems=0;
 const clumpRound=(t,n)=>{
  const c=bio.clump;if(!c||!c.kinds.includes(t.kind))return;
  const u=k=>{const v=Math.sin(t.x*12.9898+t.z*78.233+k*37.719)*43758.5453;return v-Math.floor(v);};
  if(u(0)>c.chance)return;
  const stems=c.stems[0]+Math.floor(u(1)*(c.stems[1]-c.stems[0]+1)),a0=u(2)*Math.PI*2;
  for(let k=0;k<stems;k++){
   const a=a0+k/stems*Math.PI*2+(u(3+k)-.5)*.7,d=c.ring[0]+u(10+k)*(c.ring[1]-c.ring[0]),x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;
   if(Math.abs(x)>halfX||Math.abs(z)>halfZ||height(x,z)<.8||!allows(plantSurface(x,z),'trees')||builtOn(x,z))continue;
   // A green's approach stays open, whatever stands beside it.
   const keep=greenKeepOut(guards,x,z,closeness);
   if(keep>0&&Math.min(...guards.map(g=>Math.hypot(x-g.x,z-g.z)))<keep+GREEN.ramp)continue;
   const h=t.h*(.72+.26*u(17+k)),stem={x,z,y:height(x,z),h,r:t.r*.8,shade:u(24+k),kind:t.kind,hole:t.hole??n?.h?.hole,stand:true};
   if(blocksLaunch(launch,x,z,stem.y,stem.y+h,trunkGirth(stem)+1.2)||inTeeFan(fans,x,z,trunkGirth(stem))||onLip(stem))continue;
   if(landFirst&&crowdsTee(launch,x,z,crownRadius(stem)))continue;
   // The crowns close over a ring; only the trunks keep apart.
   if(!roomFor(stem,0))continue;
   const key=cellKey(x,z);if(!placed.has(key))placed.set(key,[]);placed.get(key).push(stem);
   trees.push(stem);ringStems++;
  }
 };
 // The drawn trunk radius, which physics also uses. Kept local rather than
 // imported so the generator does not depend on the flight model.
 const trunkGirth=t=>GROUND_PLANTS.has(t.kind)?0:Math.min(t.h*.027,3.6);
 // NO TRUNK ON A CLIFF'S LIP (the polish goal's floating trees, round 3): a
 // tree whose trunk spans ground falling away by more than 15% of its height
 // (PLACED) would be drawn that far into the ground to seat it (tree-seat.js)
 // and read as stunted on the edge -- so none is planted there. Measured on a
 // ring a tenth of the tree's height out (1-2.5 m): the widest trunk foot of
 // any family, which is what the seat measures (one and a half girths, the
 // first try, was a metre and let half the lipped pines and spruces through).
 // NO GROUND COVER ON A WALL (species.js COVER_STEEPEST): the ground's slope
 // over a plant's spread, the way tree-seat.js measures it. Past 40 degrees
 // no seat holds a fern, so none is planted there -- in the open scatter and
 // the stands alike.
 // At two spans -- the cover's tilt span, and half of it -- the steeper of the
 // two: a shrub at 39 degrees over its span stood on a 45-degree step.
 const slopeOver=(x,z,d)=>Math.hypot(height(x+d,z)-height(x-d,z),height(x,z+d)-height(x,z-d))/(2*d);
 // And on a creek's cut bank, none that would float: a shrub 0.4 m from a
 // Wine Country creek's water stood on the cut's drop, which the centred
 // slopes above average away, and its capped seat left it 6 cm proud
 // (generator 81). Asked only on a cut bank on a course with no layout
 // drawing -- refusing every cover there moved every landscape's planting
 // for one shrub then. On a DRAWN course (piece 6, part 6) it is asked of
 // every cover, anywhere: on a drawn S on Mountain S2 two understorey
 // ferns stood 4.5 and 41 cm proud at the lip of a steep step in the
 // ground that fell away diagonally (no creek there), which the centred
 // slopes average away just as they did the creek's cut. The fault is
 // latent on undrawn courses too (none of the bench's 70 holds one); it
 // is kept to drawn courses so that no course without a drawing changes
 // at GENERATOR_VERSION 150. At the next bump that moves planting, ask it
 // of every course (TODO.md, *Left open by piece 6*, still open).
 const drawnCourse=!!laid?.drawFollow;
 const floats=(x,z,r,kind,h)=>{if(!drawnCourse){const st=streams.at(x,z);if(!st||!(st.edge<cutFor(st.width).lip+r))return false;}return gapAt({x,z,y:height(x,z),h,r,kind},height,coverRadius({r})).worst>FLOAT_TOLERANCE;};
 const coverTooSteep=(x,z,r,kind,h)=>{const d=Math.max(.5,r*.6);return Math.max(slopeOver(x,z,d),slopeOver(x,z,Math.max(.3,d/2)))>COVER_STEEPEST||(kind!==undefined&&floats(x,z,r,kind,h));};
 // A drop under the foot of more than 15% of the tree's height, or 2 m at
 // most (generator 76: a magnolia stood over a 2.5 m creek bank).
 const onLip=t=>{if(GROUND_PLANTS.has(t.kind))return false;const R=Math.min(2.5,Math.max(1,t.h*.1));let low=Infinity;for(let k=0;k<8;k++){const a=k*Math.PI/4;low=Math.min(low,height(t.x+Math.cos(a)*R,t.z+Math.sin(a)*R));}return t.y-low>Math.min(t.h*.15,2);};
 // The overhaul's brush (tools/blender/cartoon_brush.py), sized to the real
 // plants, metres (RESEARCH, *The overhaul's brush*): creosote 1.2-3, brittle-
 // bush 0.3-1.5, big sagebrush up to about 2 (field means 0.2-0.7), bracken
 // 1-2, evergreen huckleberry 1.2-4 in the woods. PLACED within those.
 // The Pacific pack's shrubs (the US landscapes goal; the study's specs):
 // vine maple 2-6 m, Oregon grape 0.5-2, Scotch broom 1-3, Pacific
 // rhododendron 2-6, Douglas iris 0.3. PLACED within those.
 const BRUSH_SIZE={creosote:[1.2,2.6],brittlebush:[.5,1.2],sagebrush:[.5,1.4],bracken:[.8,1.7],huckleberry:[1.2,2.8],
  vinemaple:[2,4.8],oregongrape:[.6,1.8],scotchbroom:[1,2.6],pacificrhododendron:[2,4.6],douglasiris:[.25,.4],
  // The mountain pack's: willow thickets 1-4 m, columbine 0.3-0.6, lupine 0.4-1.
  willowthicket:[1.4,3.6],columbine:[.3,.6],lupine:[.4,.9],
  // The dry-and-lake pack's: jojoba 1.2-1.8 m, sand cherry 0.4-0.9.
  jojoba:[1.2,1.8],sandcherry:[.4,.9],
  // The Heartland's prairie flowers 0.6-1.2 m.
  prairieforbs:[.6,1.2],
  // The Keys' shrubs: sea grape 2.5-5 m, bougainvillea 2-4, hibiscus 1.5-2.6.
  seagrape:[2.5,5],bougainvillea:[2,4],hibiscus:[1.5,2.6],
  // The north's and Hawaii's (PLACED within their specs).
  fireweed:[1,1.8],devilsclub:[1.2,2.2],cottongrass:[0.3,0.5],tiplant:[1.5,2.5],heliconia:[1.4,2.2],
  // Appalachia's and the Northeast parkland's (PLACED within their specs).
  rosebay:[2.5,4.5],mountainlaurelshrub:[1.8,3],flameazalea:[1.8,2.6],scruboak:[1,2.5],bayberry:[1.4,2.2],beachrose:[1,1.6],hydrangea:[1.1,1.6],
  // The high desert's and the plains' (PLACED within their specs).
  // The Badlands' (its specs: chokecherry 1-6 m, here a draw's thicket; leadplant 0.3-1).
  chokecherry:[2,4],leadplant:[0.4,0.9],
  rabbitbrush:[0.8,1.6],blackbrush:[0.6,1.2],cliffrose:[1.8,3],balsamroot:[0.4,0.7],globemallow:[0.4,0.8],cheatgrass:[0.25,0.5],soapweedyucca:[0.6,1.2],buffalograss:[0.12,0.25],wildsunflower:[1.2,2.4],
  // California's and the western mountains' (PLACED within their specs).
  iceplant:[0.15,0.3],coastalsage:[0.8,1.5],chaparral:[1.5,3.5],grapevine:[1.4,1.8],californiapoppy:[0.25,0.4],manzanita:[1.5,3],bitterbrush:[0.8,1.8],mulesear:[0.4,0.8],beargrass:[0.6,1.5],
  // Texas's and the deserts' (PLACED within their specs).
  pampasgrass:[2.2,3.4],mountainlaurel:[3,5],bluebonnet:[0.3,0.45],mojaveyucca:[1.8,3.5],oleander:[2.5,4],sotol:[1,1.6],lechuguilla:[0.3,0.5],beavertail:[0.4,1],
  // The South's (the packs' reports, within their specs).
  sawpalmetto:[1,1.8],longleafgrass:[0.5,0.9],wiregrass:[0.3,0.6],cypressknees:[0.5,1],azalea:[1,1.6],yaupon:[3.5,5.5],spartina:[1.2,1.7],sawgrass:[1.6,2.6],muhlygrass:[0.75,1],waxmyrtle:[3,5]};
 // A plant's height and spread from two uniform numbers -- drawn from the
 // ecology stream for the open scatter, hashed for a stand (stands.js). The
 // low cacti (`cholla`: teddy-bear cholla, prickly pear, barrel) stand
 // 0.7-1.6 m, the teddy bear's real height (RESEARCH, *The overhaul's desert pack*).
 // (An Architect course's trees grew with its age dial until the designer was
 // removed, 2 November 2026.)
 const treeSize=(kind,a,b)=>baseTreeSize(kind,a,b);
 const baseTreeSize=(kind,a,b)=>{const small=GROUND_PLANTS.has(kind);if(kind==='cholla')return {h:.7+a*.9,r:.5+b*.6};if(TREE_SIZE[kind]){const [h0,h1,r0,r1]=TREE_SIZE[kind];return {h:h0+a*(h1-h0),r:r0+b*(r1-r0)};}if(BRUSH_SIZE[kind]){const [h0,h1]=BRUSH_SIZE[kind],h=h0+a*(h1-h0);return {h,r:h*(.5+b*.3)};}return {h:small?.8+a*2.1:tallHeight(bio,kind,a,heightScale[kind]??1),r:small?1+b*1.3:kind==='aspen'?2+b*2:kind==='palo'||kind==='mesquite'||kind==='ironwood'?4+b*3:3+b*4};};
 // TREES IN THE SHALLOWS (biomes.js `inWater`; the Bayou's bald cypress and
 // its knees, the US landscapes goal): a kind the landscape names may stand in
 // a pond's or lake's water -- never the sea -- within 8 m of its shore
 // (PLACED). Only a landscape that names one tests it, so no other moves.
 const inShallows=(kind,x,z)=>!!bio.inWater?.includes(kind)&&plantSurface(x,z)==='water'&&!isSea(x,z)&&[[8,0],[-8,0],[0,8],[0,-8]].some(([dx,dz])=>plantSurface(x+dx,z+dz)!=='water');
 // ONE CANDIDATE OF THE OPEN SCATTER, judged by every rule below and planted
 // if it passes; `R` is the stream it draws from (the ecology stream, or the
 // tee frame's own below). A refusal is a `return`.
 const plantOne=(R,x,z,n,kind)=>{if(builtOn(x,z)||!(allows(plantSurface(x,z),'trees')||inShallows(kind,x,z))||n.d>135+30*Math.sin(x/95+phase)*Math.cos(z/140)||height(x,z)<.8)return;if(R()>(.64+.3*Math.sin(x/55+phase)*Math.cos(z/67)))return;if(bio.landform&&R()>landform.treeKeep(x,z))return;
  // WOODS BEHIND THE DUNES (biomes.js `woods`): a tree near the holes is
  // mostly turned away, so the ground beside play stays open dune and the
  // trees mass up farther back. Ground plants are exempt. The draw is taken
  // only when a biome sets `woods`, so no other biome's planting moves.
  if(bio.woods&&!GROUND_PLANTS.has(kind)&&R()>bio.woods.floor+(1-bio.woods.floor)*smooth((n.d-bio.woods.from)/(bio.woods.to-bio.woods.from)))return;
  const small=GROUND_PLANTS.has(kind),{h,r}=treeSize(kind,R(),R());
  // The soft edge. Drawn before anything else is decided about this candidate,
  // so a rejection here costs one number and not a whole tree's worth of them.
  {
   // `n.d` IS SIGNED, and that is the whole story. It is the distance outside a
   // hole's corridor ENVELOPE, which near a tee is far wider than the mown turf
   // -- measured, 99% of the rough around a tee sits at a negative d, as deep as
   // -34 m. So "at least 10 m outside" banned the entire tee surround while the
   // surface classifier was calling that same ground rough.
   //
   // Near a tee, and for ground cover anywhere, the gate simply does not apply:
   // nothing may stand on mown turf and nothing may stand in the launch
   // corridor, and those two are the rules that actually matter.
   // Near a tee the ramp runs over NEGATIVE distances, because that is where the
   // ground is. Without one the tee zone ends up denser than the rest of the
   // course -- measured at 129-160% of average, a thicket rather than a frame.
   const cover=GROUND_PLANTS.has(kind);
   if(!cover){
    // Near a green the green's own rule replaces the corridor gate, for the
    // same reason it does near a tee: the corridor envelope there is far wider
    // than the mown surround, so the ordinary gate bans everything.
    const keep=greenKeepOut(guards,x,z,closeness);
    if(keep>0){
     const dg=Math.min(...guards.map(g=>Math.hypot(x-g.x,z-g.z)));
     if(dg<keep)return;
     if(dg<keep+GREEN.ramp&&R()>smooth((dg-keep)/GREEN.ramp))return;
    }else{
     const tee=teeNear(x,z)<EDGE.teeZone;
     // The hole's own half-width where this ground sits, so the ramp tracks a
     // corridor that widens instead of being a fixed number of metres beside it.
     const floor=tee?Math.min(EDGE.teeFloorMin,EDGE.teeSpan*(n.h?.width?.(Math.max(0,n.p?.z??0))??EDGE.soft)):EDGE.floor;
     const soft=tee?EDGE.teeSoft:EDGE.soft;
     if(n.d<floor)return;
     if(n.d<soft&&R()>smooth((n.d-floor)/(soft-floor)))return;
    }
   }
  }
  const tree={x,z,y:height(x,z),h,r,shade:R(),kind,hole:n.h.hole};
  // NO CROWN OVER A TEE (piece 6, step 9; land first only): a tree's crown
  // keeps off the pad and its apron (`crowdsTee`). Asked after every draw is
  // taken, so a refusal moves no stream.
  if(landFirst&&!small&&crowdsTee(launch,x,z,crownRadius(tree)))return;
  // Ground cover threads between the trunks and needs no room of its own.
  // A ground plant is ankle height with no trunk, so nothing can hit it and it
  // is exactly what should still grow in front of a tee.
  // BOTH TESTS ARE ABOUT THE BODY, not about the point it grew from. The
  // corridor test has always padded by the trunk; the fan test did not, so a
  // trunk up to 3.6 m across could stand half inside the view from the back
  // tees with its centre just outside it. Measured across 35 planted courses,
  // 154 trunks were over that line.
  if(!small&&(blocksLaunch(launch,x,z,tree.y,tree.y+h,trunkGirth(tree)+1.2)||inTeeFan(fans,x,z,trunkGirth(tree))))return;
  // A bush is under the ball but can still stand in the golfer's eye line. It
  // was exempt from both tests above, and 232 of them stood in a tee's view on
  // 12 planted courses (12 October 2026). Low cover still grows in front of a
  // tee; only cover whose top rises above the sightline is refused.
  if(small&&(blocksView(launch,x,z,tree.y+h,r)||coverTooSteep(x,z,r,kind,h)))return;
  if(!small&&CROWN_SHARE&&!roomFor(tree))return;
  if(onLip(tree))return;
  if(!small){const key=cellKey(x,z);if(!placed.has(key))placed.set(key,[]);placed.get(key).push(tree);}
  trees.push(tree);
  clumpRound(tree,n);
 };
 // THE TEE FRAME (piece 6, step 9; the owner, 6 December 2026, of the tee
 // surrounds against the woods: "B: Too bare. Plant closer around the tees").
 // On a land-first course the property is cut to what the holes need, so the
 // far, empty rough that used to dilute the course average is gone, and the
 // surround of a tee -- two thirds of it the tee shot and its view, which stay
 // empty -- read bare against the rest. So, beside each candidate of the
 // scatter, the tee frame offers `TEE_FRAME.share` more, from the apron's
 // clearance (`TEE_CROWN_CLEAR`) out to `TEE_FRAME.reach` m of a tee, the
 // distance drawn evenly (not by area), so more fall close in. Each is judged
 // by exactly the rules any tree is: the shot, the fan, the view, a green's
 // approach, the pad and apron. They count toward the scatter's target, so
 // trees move to the tees rather than multiply. Its own stream, so the
 // ecology stream's candidates are the same ones in the same order; no other
 // landscape draws it. TREES ONLY: ground cover is free of the shot rules and
 // already stands thick by a tee on the sandy landscapes; offering it put
 // Seaside's and Desert Mountain's surrounds at 140-216% of their courses'.
 const frameRng=landFirst&&launch.length?random(s.seed+':teeframe'):null;
 const frameRate=frameRng?TEE_FRAME.share*launch.length*Math.PI*TEE_FRAME.reach**2/(4*halfX*halfZ):0;
 let frameDue=0;
 for(let i=0;i<count*6&&trees.length-ringStems<count;i++){
  const x=(rng()-.5)*halfX*2,z=(rng()-.5)*halfZ*2,n=nearest(x,z),kind=pick();
  plantOne(rng,x,z,n,kind);
  if(!frameRng)continue;
  for(frameDue+=frameRate;frameDue>=1&&trees.length-ringStems<count;frameDue--){
   // (A complex's pad, generator 138, is bigger than the old pad's clearance: the ring is laid
   // round its own collar instead, from
   // TEE_CROWN_MARGIN past the collar's box out the old ring's depth, in the direction drawn, from
   // the pad's centre (a ring grown round the marker put Parkland's tee surround at 53% of its
   // course's density, under the test's 60%). Same draws.)
   const c=launch[Math.floor(frameRng()*launch.length)],a=frameRng()*Math.PI*2,u=frameRng(),d=TEE_CROWN_CLEAR+u*(TEE_FRAME.reach-TEE_CROWN_CLEAR);
   let fx=c.x+Math.cos(a)*d,fz=c.z+Math.sin(a)*d;
   if(c.pad){
    const P=c.pad,ca=Math.cos(a),sa=Math.sin(a),across=Math.abs(ca*P.az-sa*P.ax),along=Math.abs(ca*P.ax+sa*P.az);
    const m=Math.min(across>1e-6?P.hx/across:1e9,along>1e-6?P.hz/along:1e9),dd=m+TEE_CROWN_MARGIN+u*(TEE_FRAME.reach-TEE_CROWN_CLEAR);
    fx=P.x+ca*dd;fz=P.z+sa*dd;
   }
   const fk=pick(frameRng);
   if(GROUND_PLANTS.has(fk)||Math.abs(fx)>halfX||Math.abs(fz)>halfZ)continue;
   plantOne(frameRng,fx,fz,nearest(fx,fz),fk);
  }
 }
 // UNCLEARED STANDS (stands.js; the cartoon overhaul): the woods round the
 // property and between the holes that were never cut, planted densely from
 // a jittered grid after the open scatter, by the same rules every tree
 // obeys -- ground that allows it, clear of houses, the tee shots, the view
 // from the tee and each other's trunks -- with crowns allowed to close.
 // Hashed, not drawn: the ecology stream above is untouched. The range has
 // none.
 // WOODS SET BY THE LAND (generator 131; stands.js `landStandField`): the
 // rim that ran parallel to every hole is gone; a site is a wood where the
 // country's cover, the drifts, the land's hollows and the nearness of the
 // property line score it highest, outside a clearance from play that
 // wanders from the setting `woodsSetback` (25 m by default) to wide open. Two passes over the same sites: the first
 // asks each site's ground once and counts how many the rim would have
 // planted, and sets the score's cut to plant as many (`standCut`); the
 // second plants, in grid order as before.
 const standRec=s.range?null:standsOf(bio,s.seed);
 let stands=null;
 if(standRec){
  const mix=standRec.plants??bio.plants.filter(([k])=>!GROUND_PLANTS.has(k));
  // The setting `woodsSetback` (schema 52) is the clearance's minimum; the span above it is the
  // field's own. At its default, 25 m, `STAND_FIELD.clearMin`, the woods are generator 131's.
  const field=landStandField(standRec,s.seed,{halfX,halfZ,cover:coverField(bio,s.seed),height,keep:bio.landform?landform.treeKeep:null},{...STAND_FIELD,clearMin:s.woodsSetback??STAND_FIELD.clearMin});
  // PROGRESS THROUGH THE STANDS (the cartoon overhaul): they made planting a
  // fifth of a wooded course's wait, and as one step the bar stood still and
  // the page got no frames for a second. Reporting is all a yield does here --
  // generateWorld runs straight through -- so nothing generated moves.
  const sites=standSites(standRec,halfX,halfZ,s.seed);
  yield phaseAt(4,.25);
  const near=new Array(sites.length),may=new Uint8Array(sites.length),free=[];let rimmed=0;
  for(let i=0;i<sites.length;i++){
   if((i+1)%300===0)yield phaseAt(4,.25+.25*(i+1)/sites.length);
   const p=sites[i],{x,z}=p,n=nearest(x,z);near[i]=n;
   if(height(x,z)<.8||!allows(plantSurface(x,z),'trees')||builtOn(x,z))continue;
   if(bio.landform&&p.shade>landform.treeKeep(x,z))continue;
   may[i]=1;
   if(standRec.at(x,z,n.d)>=.5)rimmed++;
   const f=field.free(x,z,n.d);if(f>-Infinity)free.push(f);
  }
  stands=settleStands(standRec,field,standCut(free,Math.round(rimmed*STAND_FIELD.count*(standRec.fill??1))));
  for(let i=0;i<sites.length;i++){
   if((i+1)%300===0)yield phaseAt(4,.5+.25*(i+1)/sites.length);
   if(!may[i])continue;
   const p=sites[i],{x,z}=p,n=near[i];
   if(stands.at(x,z,n.d)<.5)continue;
   // Trees in a closed wood grow taller than in the open, reaching for light
   // (`grow`, 1.2 unless the stand says: PLACED); ground plants do not.
   const kind=choose(mix,p.pick),small=GROUND_PLANTS.has(kind),size=treeSize(kind,p.a,p.b),grow=small?1:stands.grow??1.2,h=size.h*grow,r=size.r*grow;
   if(greenKeepOut(guards,x,z,closeness)>0&&Math.min(...guards.map(g=>Math.hypot(x-g.x,z-g.z)))<greenKeepOut(guards,x,z,closeness)+GREEN.ramp)continue;
   const tree={x,z,y:height(x,z),h,r,shade:p.shade,kind,hole:n.h.hole,stand:true};
   if(!small&&(blocksLaunch(launch,x,z,tree.y,tree.y+h,trunkGirth(tree)+1.2)||inTeeFan(fans,x,z,trunkGirth(tree))))continue;
   if(small&&(blocksView(launch,x,z,tree.y+h,r)||coverTooSteep(x,z,r,kind,h)))continue;
   if(!small&&(onLip(tree)||!roomFor(tree,stands.share)))continue;
   if(!small){const key=cellKey(x,z);if(!placed.has(key))placed.set(key,[]);placed.get(key).push(tree);}
   trees.push(tree);
   clumpRound(tree,n);
  }
  // THE UNDERSTORY (the owner: THICK brush): shrubs and ferns under a stand,
  // from a grid of their own (`under.spacing`, its own salt), about one in
  // two sites kept, by the ground-plant rules -- ground that allows shrubs,
  // clear of houses and of the view from the tee. No trunk, so nothing a
  // ball stops on. Marked `under`, so a graphics tier may draw fewer.
  const underSites=stands.under?standSites({spacing:stands.under.spacing},halfX,halfZ,s.seed,'under'):[];let visited=0;
  yield phaseAt(4,.75);
  for(const p of underSites){
   if(++visited%600===0)yield phaseAt(4,.75+.2*visited/underSites.length);
   const {x,z}=p;
   // (A record's `fill` widens its woods to hold the trees' count; the understory is thinned by
   // as much, so its count holds too.)
   if(p.shade>.55/(standRec.fill??1))continue;
   const n=nearest(x,z);
   if(stands.at(x,z,n.d)<.5||height(x,z)<.8||!allows(plantSurface(x,z),'shrubs'))continue;
   if(builtOn(x,z))continue;
   const kind=choose(stands.under.plants,p.pick),{h,r}=treeSize(kind,p.a,p.b),tree={x,z,y:height(x,z),h,r,shade:p.shade,kind,hole:n.h.hole,stand:true,under:true};
   if(blocksView(launch,x,z,tree.y+h,r)||coverTooSteep(x,z,r,kind,h))continue;
   trees.push(tree);
  }
 }
 // THE LOT'S ISLAND TREES (the streets kit, PLAN 4): one in each planted
 // island at the ends of the lot's rows, the landscape's most-planted tree,
 // kept to an island's size (5.5 m tall, 2.2 m of crown at most; PLACED: drawn
 // 10 m tall, a Heartland oak keeps its own wide crown and eight of them roofed
 // the lot over). A
 // tree like any other: solid, and drawn as its species.
 if(roadLot){
  const tall=bio.plants.filter(([k])=>!GROUND_PLANTS.has(k)).sort((a,b)=>b[1]-a[1]),kind=tall[0]?.[0];
  if(kind)for(const p of streetFurniture({lot:roadLot,roads,club:buildings[0]}).filter(p=>p.kind==='island')){
   const {h,r}=treeSize(kind,.5,.5),n=nearest(p.x,p.z),y=height(p.x,p.z);
   // Never in a tee shot or its view, as every other tree (the full bench:
   // a lot below a Lake Dunes tee).
   // Only where a tree may stand, and off the clubhouse and its lawn (the tests:
   // a Sonoran island on the drive's ground, a Keys palm on the lawn).
   const club=buildings[0]?.kind==='clubhouse'?buildings[0]:null;
   if(!allows(plantSurface(p.x,p.z),'trees')||(club&&(inBuilding(club,p.x,p.z,2)||inForecourt(club,p.x,p.z))))continue;
   if(blocksView(launch,p.x,p.z,y+Math.min(h,5.5),Math.min(r,2.2))||inTeeFan(teeFans(holes),p.x,p.z,Math.min(h*.027,3.6)))continue;
   trees.push({x:p.x,z:p.z,y:height(p.x,p.z),h:Math.min(h,5.5),r:Math.min(r,2.2),shade:.3,kind,hole:n.h.hole,island:true});
  }
 }
 // A VINEYARD IN ROWS (biomes.js `vineyard`; Wine Country, the US landscapes
 // goal): up to `blocks` blocks of 60 by 36 m on open, near-level ground well
 // off play (30 m from any corridor), each turned to its own bearing, a vine
 // every 2 m along rows 3 m apart; the scattered trees inside a block are
 // cleared. Its own stream, so nothing before it moves. Sizes PLACED.
 if(bio.vineyard){
  const vr=random(s.seed+':vineyard'),W=60,D=36,blocks=[];
  for(let t=0;t<400&&blocks.length<(bio.vineyard.blocks||1);t++){
   const cx=(vr()-.5)*halfX*1.6,cz=(vr()-.5)*halfZ*1.6,a=vr()*Math.PI,ca=Math.cos(a),sa=Math.sin(a);
   const at=(u,v)=>({x:cx+u*ca+v*sa,z:cz-u*sa+v*ca});
   let ok=true,lo=Infinity,hi=-Infinity;
   for(let u=-W/2;u<=W/2&&ok;u+=10)for(let v=-D/2;v<=D/2;v+=9){const p=at(u,v),n=nearest(p.x,p.z);if(!allows(plantSurface(p.x,p.z),'trees')||n.d<30||builtOn(p.x,p.z)||nearRoad(p.x,p.z,4)||blocks.some(b=>Math.hypot(b.cx-p.x,b.cz-p.z)<80)){ok=false;break;}const y=height(p.x,p.z);lo=Math.min(lo,y);hi=Math.max(hi,y);}
   if(!ok||hi-lo>4)continue;
   blocks.push({cx,cz,a,at});
  }
  for(const b of blocks){
   const inside=(x,z)=>{const dx=x-b.cx,dz=z-b.cz,u=dx*Math.cos(b.a)-dz*Math.sin(b.a),v=dx*Math.sin(b.a)+dz*Math.cos(b.a);return Math.abs(u)<=W/2+2&&Math.abs(v)<=D/2+2;};
   for(let i=trees.length-1;i>=0;i--)if(!trees[i].island&&inside(trees[i].x,trees[i].z))trees.splice(i,1);
   for(let v=-D/2;v<=D/2;v+=3)for(let u=-W/2;u<=W/2;u+=2){const p=b.at(u,v),{h,r}=treeSize('grapevine',.5,.5);trees.push({x:p.x,z:p.z,y:height(p.x,p.z),h,r,shade:.4,kind:'grapevine',hole:nearest(p.x,p.z).h.hole,vineyard:true});}
  }
 }
 // BOULDERS ARE WORLD DATA NOW, NOT DECORATION.
 //
 // They were placed in vegetation.js at draw time, from an rng the generator
 // never saw, which meant the world did not know where they were and physics
 // could not possibly collide with one -- a ball flew through a six-metre
 // boulder. Moving them here is what lets them be solid; the renderer reads
 // this list instead of inventing its own.
 //
 // The draw order is preserved exactly as the renderer had it, so a rock is the
 // same shape and sits the same way it used to; only the stream it draws from
 // is new, which is why the fingerprints move.
 const rocks=[];
 {
  const rockRng=random(s.seed+':rocks'),scatter=bio.scatter||{};
  const n=scatter.rocks||0,base=scatter.rockScale||1,STONES=4;
  for(let i=0;i<n;i++){
   const x=(rockRng()-.5)*halfX*2,z=(rockRng()-.5)*halfZ*2;
   if(!allows(plantSurface(x,z),'boulders')||nearest(x,z).d<5)continue;
   const scale=base*(.6+rockRng()*3),shape=Math.floor(rockRng()*STONES);
   const y=height(x,z);
   const rot=[rockRng(),rockRng()*6.28,rockRng()];
   const sx=scale*(1.15+rockRng()*.5),sy=scale*(.48+rockRng()*.42),sz=scale*(.82+rockRng()*.42);
   // `top` and `reach` are what physics reads: the stone is drawn as a squashed
   // icosahedron sunk a quarter of its scale into the ground, so its crown sits
   // at centre + sy and the widest it gets across is the larger half-extent.
   const top=y+scale*.25+sy,reach=Math.max(sx,sz);
   // BUILD IT, THEN JUDGE WHAT WAS BUILT -- the same order the specimen
   // obstacles use, and for the same reason. A boulder used to be tested as a
   // POINT with no width, against a ceiling of y+scale that is not its height:
   // a stone is drawn up to 0.9 of its scale above centre and sunk a quarter
   // of it, so its crown reaches y + 1.15 scale. Both errors let the same kind
   // of rock through -- one whose centre sits just outside the launch cone and
   // whose body, up to 1.65 scale across, stands in it. Desert and mountain
   // carry the most rocks at twice the size of anywhere else, which is exactly
   // where blocked tee shots were reported.
   //
   // The tee FAN is checked too. Trees have obeyed it since it was built -- it
   // is the combined cone from all three tees, which is what stops something
   // standing in the view from the back box without being in the shot line from
   // the front one. Rocks never consulted it at all.
   if(blocksLaunch(launch,x,z,y,top,reach)||inTeeFan(fans,x,z,reach))continue;
   rocks.push({x,z,y,scale,shape,rot,sx,sy,sz,top,reach});
  }
 }
 // SPECIMEN OBSTACLES: the lone cypress, the oak in the middle of the fairway.
 //
 // The difference between a feature and a nuisance is entirely in the siting, so
 // the rules are explicit and each one is tested:
 //
 //   Never on a tee shot        -- blocksLaunch, the same rule everything else
 //                                 obeys. A feature you cannot get past off the
 //                                 tee is not a feature.
 //   Never seals the hole       -- at least FEATURE_GAP of open short grass is
 //                                 left on one side, so there is always a route.
 //   Never in the green's lap   -- kept back from the putting surface, where a
 //                                 blind pitch is a different and meaner thing.
 //   Only where there is room   -- a narrow corridor gets nothing rather than a
 //                                 tree that makes it unplayable.
 //
 // They go straight into `trees` and `rocks`, which means they draw and collide
 // through the paths everything else already uses; there is no separate kind of
 // object to keep working.
 const {gap:FEATURE_GAP,greenKeep:FEATURE_GREEN_KEEP,minHalf:FEATURE_MIN_HALF,standoff:FEATURE_STANDOFF}=FEATURE;
 {
  const fRng=random(s.seed+':features'),share=(s.fairwayFeature??0)/100;
  // Decided once for the biome rather than per attempt: it is a property of
  // what grows here, not of where this particular feature landed.
  const featureTree=bio.plants.find(([k])=>!GROUND_PLANTS.has(k))?.[0]||null;
  for(const h of holes){
   if(h.range||fRng()>=share)continue;
   const from=Math.max((h.mowStart??h.fairwayStart??22)+70,95);
   const to=h.length-FEATURE_GREEN_KEEP;
   if(to-from<40)continue;
   // A few attempts, because most of what it tries will be refused.
   for(let a=0;a<14;a++){
    const z=from+fRng()*(to-from);
    const half=fairwayWidth(h,z);
    if(half<FEATURE_MIN_HALF)continue;
    const centre=h.center(z);
    // A cheap early-out on the widest a feature ever gets. The real check is
    // below, against the geometry that actually gets built.
    const room=half-6-FEATURE_GAP;
    if(room<0)continue;
    const x=centre+(fRng()*2-1)*room;
    const w0=h.toWorld({x,z});
    const lie=plantSurface(w0.x,w0.z);
    if(lie==='green'||lie==='sand')continue;
    if(lakeOwner(w0.x,w0.z,6))continue;
    const ground=height(w0.x,w0.z);
    // ONLY A TREE, A CACTUS OR A ROCK MAY STAND IN A FAIRWAY.
    //
    // `featureTree` is the biome's first species that is not ground cover, and
    // on LINKS there is no such species: gorse, heather and shrub are all
    // ground plants, so the picker fell through to `bio.plants[0]` and chose
    // GORSE -- then sized it by the biome canopy, 13 to 29 m. A gorse bush
    // three times the height of a house, in the middle of the fairway. The
    // fallback was silent, which is why it survived: every other biome leads
    // with a real tree and nobody looked at links.
    //
    // A biome with no tree gets a rock instead of a stretched shrub. The roll
    // happens either way so the choice does not shift the rest of the stream.
    const rock=fRng()<.3||!featureTree;
    const spread=rock?2.2+fRng()*1.6:3.4+fRng()*2.2;
    const tall=rock?spread*1.1:bio.canopy.min+bio.canopy.range*(.75+fRng()*.35);
    // BUILD IT, THEN JUDGE WHAT WAS BUILT. The first version validated the
    // cluster's CENTRE and then scattered stones up to a full radius away --
    // including sideways, straight into the gap it had just guaranteed. The
    // test caught it 0.1 m under. Everything is laid out first now and every
    // piece of it has to pass, because the piece that sticks out is the one a
    // ball hits.
    const pieces=[];
    if(rock){
     const n=2+Math.floor(fRng()*3);
     for(let k=0;k<n;k++){
      const ang=fRng()*6.283,rad=fRng()*spread*.6;
      const rx=w0.x+Math.cos(ang)*rad,rz=w0.z+Math.sin(ang)*rad;
      const scale=(bio.scatter?.rockScale||1)*(1.1+fRng()*1.5);
      const ry=height(rx,rz);
      const sx=scale*(1.15+fRng()*.5),sy=scale*(.48+fRng()*.42),sz=scale*(.82+fRng()*.42);
      pieces.push({rock:true,x:rx,z:rz,y:ry,scale,shape:Math.floor(fRng()*4),
       rot:[fRng(),fRng()*6.28,fRng()],sx,sy,sz,
       top:ry+scale*.25+sy,reach:Math.max(sx,sz)});
     }
    }else{
     pieces.push({rock:false,x:w0.x,z:w0.z,y:ground,h:tall,r:spread,reach:spread,
      shade:fRng(),kind:featureTree,hole:h.hole});
    }
    // Every piece: clear of the near stretch of every tee shot, and leaving a
    // route past it in the corridor it actually stands in.
    let fair=true;
    for(const q of pieces){
     const qTop=q.rock?q.top:q.y+q.h;
     if(blocksLaunch(launch,q.x,q.z,q.y,qTop,q.reach,FEATURE_STANDOFF)){fair=false;break;}
     const local=h.toLocal(q),qHalf=fairwayWidth(h,local.z);
     if(qHalf<=0){fair=false;break;}
     const mid=h.center(local.z);
     const leftRoom=(mid+qHalf)-(local.x+q.reach);
     const rightRoom=(local.x-q.reach)-(mid-qHalf);
     if(Math.max(leftRoom,rightRoom)<FEATURE_GAP){fair=false;break;}
    }
    if(!fair)continue;
    for(const q of pieces){
     if(q.rock){const{rock:_,...r}=q;rocks.push({...r,feature:true});}
     else{const{rock:_,reach:__,...t}=q;trees.push({...t,feature:true});}
    }
    break;
   }
  }
 }
 // FALLEN NEEDLES AND LEAVES under the species the biome names (`fallen`):
 // pine straw under the conifers, leaves under Autumn's hardwoods. Patches as
 // they always were (an oval per tree, most trees), then baked onto the ground
 // atlas's grid so the lie (surface, above) and the paint (ground.js, the
 // cover texture's green channel) read the same bytes. `groundCover` answers
 // from those bytes too, so grass is kept off exactly the ground that plays
 // as straw. Before the overhaul the patches were only paint, and only under
 // pine, spruce and cedar.
 // NATIVE GRASS UNDER THE ROUGH'S GROVES (the landform's `groves`; the owner,
 // 30 November 2026: "PNW native grass would mostly be under clumps of trees
 // in the rough"; docs/studies/fairway-1-0/NATIVE-ON-THREE.md section 7; and
 // 1 December 2026, of a circle under every tree: "combining into one shape so
 // it doesnt look like bubbles under the trees"): the trees standing in the
 // rough -- not a feature, not a ground plant, outside the stands (stands.js
 // `at` under one half) -- that make a grove lay one shape of native ground
 // round it into channel b, which must hold native ground, after planting
 // (groves.js groveMask, landforms.js underBake); a lone tree or a pair lays
 // none. None of the rough's trees lays pine straw below, grove or not, as
 // under generator 104: a straw oval under a lone tree was the bubble again,
 // and a ring of straw lie would stand round a grove's grass. The gate on
 // channel b still holds it off the corridors. No landscape without `groves`
 // asks anything here, so none other moves. PLACED: the record's numbers.
 const groves=bio.landform?.groves,roughTrees=new Set();
 if(groves&&wild&&stands&&landform.kinds?.b==='native'){
  for(const t of trees)if(!t.feature&&!GROUND_PLANTS.has(t.kind)&&stands.at(t.x,t.z,nearest(t.x,t.z).d)<.5)roughTrees.add(t);
  const gs=saltOf(s.seed,'groves'),{mask}=groveMask([...roughTrees],groves,wild,(x,z)=>fbm(x/groves.scale,z/groves.scale,gs,2));
  underBake(wild,(x,z)=>mask[Math.min(wild.Sz-1,Math.floor((z/wild.ez+1)*.5*wild.Sz))*wild.Sx+Math.min(wild.Sx-1,Math.floor((x/wild.ex+1)*.5*wild.Sx))]===1);
 }
 const fallenFrom=new Set(bio.fallen?.from||[]);
 const straw=trees.filter(t=>fallenFrom.has(t.kind)&&t.shade<.72&&!roughTrees.has(t)).map(t=>({x:t.x,z:t.z,rx:t.r*(1.1+t.shade),rz:t.r*(.85+t.shade),phase:t.shade*6.28}));
 const coverCells=new Map();for(const patch of straw){for(let x=Math.floor((patch.x-patch.rx*1.1)/24);x<=Math.floor((patch.x+patch.rx*1.1)/24);x++)for(let z=Math.floor((patch.z-patch.rz*1.1)/24);z<=Math.floor((patch.z+patch.rz*1.1)/24);z++){const key=x+','+z;if(!coverCells.has(key))coverCells.set(key,[]);coverCells.get(key).push(patch);}}
 if(straw.length)fallenField=fallenBake((x,z)=>(coverCells.get(Math.floor(x/24)+','+Math.floor(z/24))||[]).some(p=>insideOval(x,z,p)),groundGrid.halfX,groundGrid.halfZ);
 const groundCover=(x,z)=>fallenField&&fallenAt(fallenField,x,z)?'straw':bio.cover;
 // A PLANT MUST NOT STAND ON GROUND THAT REFUSES IT (generator 123). Every plant above was decided
 // on the 122 surface (`plantSurface`), so every stream drew as at 122, and the groves and the
 // fallen needles laid from them are 122's; where the band's ground now opens a kind that refuses it
 // (waste sand: grounds.js ALLOWS; rock too at 123, but since 124 the hard kinds keep their 122 gates,
 // so a plant refused only by that rock stands again), the plant is dropped here, after all of that, so
 // nothing else moves: the plants are 122's less those the real ground refuses. Only a plant the 122
 // surface took and the real one refuses: a feature tree on its fairway or a tree in its shallows is
 // untouched. The deadfall and the trees past the line do the same (vegetation.js, surround.js).
 // Homes keep the 122 surface's say (a house is laid with its streets; none was found standing on
 // ground the real surface refuses in the courses checked: RESEARCH, generator 123).
 const refusedNow=(x,z,what)=>allows(plantSurface(x,z),what)&&!allows(surface(x,z),what);
 // A desert's lowered floor gate (generator 134, `DESERT_LAWN`) brings the desert nearer than the
 // planting's gates: the same drop, where the ground refuses a plant.
 if(carry?.open||deserted){
  for(let i=trees.length-1;i>=0;i--)if(refusedNow(trees[i].x,trees[i].z,'trees'))trees.splice(i,1);
  for(let i=rocks.length-1;i>=0;i--)if(!rocks[i].feature&&refusedNow(rocks[i].x,rocks[i].z,'boulders'))rocks.splice(i,1);
 }
 // THE VIEW TO THE SEA (generator 129; a cliff coast with `seaView` metres, the California Coast;
 // the owner, 8 December 2026: "A: Yes: holes closer to the edge and no trees between a coast hole
 // and the cliff"). Along a coast hole (below: the whole length since 130), nothing taller than low cover
 // (a ground plant, or a plant under SEA_VIEW_LOW m) stands between that corridor's seaward edge and
 // the top: the plants are dropped after everything else is placed, so no stream moves. The sea is
 // on +x (land-shape.js's cliff coast). PLACED: the 4 m step, the 8 m reach either way along the
 // coast, SEA_VIEW_LOW 1.2 m.
 // THE WHOLE LENGTH (generator 130; 129 cleared only beside the stretches within `seaView`, so a
 // clump stood where a seaward fairway bent inland and another beyond its green): a hole is a coast
 // hole when any of its points comes within `seaView` of the top, and then every point of it within
 // SEA_VIEW_REACH m of the top is cleared from. Its points: the corridor's seaward edge every 4 m,
 // a ring round the green at the fringe and semi-rough (48 points, as bigGreenFits walks it) and a
 // ring of TEE_CROWN_CLEAR round each tee, so the 8 m reach along the coast carries past the tee
 // end and the green's back. PLACED: SEA_VIEW_REACH 150 m (the hole finder's own reach of the
 // coast, SHORE_NEAR), the tee ring.
 if(landM?.coast?.cliff&&bio.seaView&&!s.range){
  const top=landM.coast.top,SEA_VIEW_LOW=1.2,SEA_VIEW_REACH=150,bins=new Map();
  for(const h of holes){
   const half=z=>Math.max(h.leftWidth(z),h.rightWidth(z))+s.semiRough,pts=[];
   for(let z=0;z<=h.length;z+=4){
    const w=half(z),a=h.toWorld({x:h.center(z)-w,z}),b=h.toWorld({x:h.center(z)+w,z});pts.push(a.x>b.x?a:b);
   }
   // The green's own points, turned with it (generator 144).
   const g=h.green;
   if(g)for(let k=0;k<48;k++){const ang=k*Math.PI/24,r=greenRadius(h,ang)+s.fringe+s.semiRough;pts.push(h.toWorld(greenPoint(h,ang,r)));}
   // (A complex's pad, generator 138: the ring round its collar, TEE_CROWN_CLEAR less the old
   // collar's half-width further out, 16 points round its box.)
   for(const t of Object.values(h.tees||{})){
    const p=teePad(t);
    if(p?.own){const e=TEE_CROWN_CLEAR-TEE_APRON.x,k=collarOf(p),ax=k.hx+e,az=k.rz+e;
     for(let k=0;k<16;k++){const ang=k*Math.PI/8,c=Math.cos(ang),n=Math.sin(ang),m=Math.min(Math.abs(c)>1e-6?ax/Math.abs(c):1e9,Math.abs(n)>1e-6?az/Math.abs(n):1e9);
      pts.push(h.toWorld({x:p.x+c*m*p.uz+n*m*p.ux,z:p.z-c*m*p.ux+n*m*p.uz}));}
    }else if(p||t.pad===undefined)for(let k=0;k<16;k++){const ang=k*Math.PI/8;pts.push(h.toWorld({x:t.x+Math.cos(ang)*TEE_CROWN_CLEAR,z:t.z+Math.sin(ang)*TEE_CROWN_CLEAR}));}
   }
   if(!pts.some(e=>top(e.z)-e.x<bio.seaView))continue;
   for(const e of pts){
    if(top(e.z)-e.x>=SEA_VIEW_REACH)continue;
    const k=Math.floor(e.z/4);bins.set(k,Math.min(bins.get(k)??Infinity,e.x));
   }
  }
  const inView=(x,z)=>{if(x>=top(z))return false;const k=Math.floor(z/4);for(let j=k-2;j<=k+2;j++){const e=bins.get(j);if(e!==undefined&&x>e)return true;}return false;};
  if(bins.size)for(let i=trees.length-1;i>=0;i--){const t=trees[i];if(t.feature||GROUND_PLANTS.has(t.kind)||t.h<SEA_VIEW_LOW)continue;if(inView(t.x,t.z))trees.splice(i,1);}
 }
 // THE COURSE'S MARKINGS (markings.js): stakes, yardage posts and rakes,
 // decoration placed on the finished ground. None on the range.
 const markers=!s.range?placeMarkings({holes,surface,nearest,halfX,halfZ,streams}):[];
 const wear=!s.range?placeWear({holes,s,surface}):[];
 // Animals (life.js; phase 6): rendering only.
 const life=!s.range?placeLife({holes,s,surface,nearest,halfX,halfZ,paths,trees}):[];
 // Rip-rap, tie walls and fountains (waterworks.js; phase 5).
 const waterworks=!s.range?placeWaterworks({holes,s,surface}):[];
 // How far the wild gates are open at (x, z) besides their own distance: a rock tee's outcrop
 // (every kind) and the carry (`carryKinds` only; null on every landscape without one). The
 // carpet reads both (vegetation.js); `surface` reads them above.
 const world={perches:perches.map(({cx,cz,ux,uz,L,r})=>({cx,cz,ux,uz,L,r})),
  perchOpen:perches.length?perchOpen:null,carryOpen:carry?((x,z,n=nearest(x,z))=>carryAt(n)):null,carryKinds:carry?.kinds??null,carrySide:carry?.side??null,
  // A desert's nose (generator 113): the metres added to `d` for `carryKinds`, null where the
  // landscape's carry is a share or there is none; `carryLawn` the floor gate's middle the shader
  // is handed. `holeDistance(i, x, z)`: hole i's own `d` (corridorDistance), for the checks.
  carryBonus:carry?.nose?((x,z,n=nearest(x,z))=>carryBonusAt(n)):null,wildGates:wildRecipe?.gates??null,plantSurface,carryLawn:carry?.nose?.lawn??null,holeDistance:(i,x,z)=>corridorDistance(i,x,z).d,coastAt,coastMin,coastMax,teeSites,teeRefusals,lakeOwner,largeLakes,homes,buildings,life,walls,wallBoxes:wallBoxes(walls,height),storyProps,roads,lot:roadLot,boundary,streetProps:streetFurniture({lot:roadLot,roads,club:buildings.find(b=>b.kind==='clubhouse')}),waterworks,rocks,paths,bridges,markers,wear,streams,footprint,groundGrid,groundCover,straw,blowouts,wild,fallenField,surfaceField:sandField,landform,settings:s,bio,holes,halfX,halfZ,waterLevel,height,surface,trees,treeSize,nearby,nearest,land,stands,seed:s.seed,ecology:bio.plants.map(([kind])=>kind),
  // How a drawn course followed its layout drawing (hole-finder.js `drawFollow`; part 6, step 3),
  // for the Course studio's one line. Absent on an undrawn course, so nothing else changes. The
  // world is built on the main thread (gen-worker.js sends back only the ground grid).
  ...(laid?.drawFollow?{drawFollow:laid.drawFollow}:{})};
 for(const h of holes){h.world=world;h.residentialOB=!!s.residentialOB;h.height=(x,z)=>{const p=h.toWorld({x,z});return height(p.x,p.z);};h.surface=(x,z)=>{const p=h.toWorld({x,z});return surface(p.x,p.z);};h.trees=trees.filter(t=>t.hole===h.hole).map(t=>({...t,...h.toLocal(t)}));}
 // THE PAR 3 TEES' PLACES (piece 6, part 3, step 4; generator 142; short-tees.js). Chosen last, on
 // the finished course, so the place reads the world's own surface (water, field sand, rock, paths,
 // another hole's ground) and the trees already standing; it is data only (`h.shortTee`, the
 // hole's own frame), so no ground, planting or other draw moves. Its own stream a hole
 // (':par3-tees:<hole>'). The green seen from it is `landingView` with the green as the zone (a
 // par 3's), as the finder and the siting read a tee. Not on the range; a built course never comes
 // here, so it has none.
 if(!s.range)for(const h of holes){
  const standing=h.trees.filter(t=>!GROUND_PLANTS.has(t.kind)&&t.h>=1.5);
  // The hole read as a par 3 from the place, made once a hole, its one tee swapped per candidate. (A
  // par 4 or 5 keeps its own fairway's width: `par3Mow` 'full', so `fairwayWidth` does not hold it
  // to a par 3 apron's.)
  const asPar3={...h,par:3,par3Mow:h.par===3?h.par3Mow:'full',tees:{}};
  h.shortTee=shortTeePlace(h,{rng:random(s.seed+':par3-tees:'+h.hole),surface:h.surface,trees:standing,
   seen:p=>{asPar3.tees={short:p};return landingView(asPar3,'short',undefined,height)?.share??0;}});
 }
 return world;
}
