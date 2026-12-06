// THE GROUND YOU STAND ON (Fairway 1.0, piece 1, slice 1; the plan is
// docs/studies/fairway-1-0/PIECE-1-PLAN.md, local). The near ring of grass
// round the camera (vegetation.js addNearbyGrass), rebuilt as a carpet: broad
// cartoon blades in patches that interlock, each rooted in the paint's own
// colour as the ground draws it at that spot, so the gaps between them read
// as grass. A landscape says what grows on each ground type in its `carpet`
// record (biomes.js). Since the last five (30 November 2026) every landscape
// has one; a biome without one grows no near ring (the old ring of tufts,
// vegetation.js `tuftTile`, was reached by none and removed, 2 December 2026).
//
// Pure: no DOM, no three.js. vegetation.js and renderer.js wire it in; the
// numbers live here once, and the shader's clearance and thinning are
// written from them (CLEAR_GLSL, thinGlsl), so the JS the tests check and
// the GLSL the card runs agree.
//
// Drawn only: nothing here is in the world. No lie, bounce, surface query or
// generated ground reads it, and its placement is its own hash, not a stream
// the generator draws from.
//
// THE SECOND LOOK (29 November 2026, from the first pictures): six-blade
// clumps at 5.6 a square metre read as separate stars on bare paint, and
// their colour did not follow the paint's (PROJECT_HANDOFF *THE CARPET'S ROOT
// IS THE PAINT'S COLOUR*). Now a patch an instance on a jittered grid, wider
// than the grid, thinned with distance on the card, and coloured per patch.

// THE KINDS. `blades` an instance; `height` in metres [shortest, tallest],
// `nominal` the height the shape below is drawn at (an instance's footprint
// scales with its height over this, so a short patch is a small one);
// `radius` metres from the patch's centre a blade's root may stand; `lean`
// degrees from upright [least, most], every direction; `half` the blade's
// half-width at its base in metres; `rise` the shortest blade as a share of
// the patch's height. `tip` how the tip is coloured: 'own' the root's own
// hue made lighter and yellower by `tipRatio` (red, green, blue), 'accent'
// toward the landscape's long-grass accent by `tipShare`. Every number
// PLACED, to be judged in pictures.
// THE CONTRAST'S STOPS (below, THE ROUGH'S CONTRAST): the lawn's levers and
// the native stands' (`stand`, NATIVE_LOOK) at three strengths, one named
// setting, CONTRAST, picks the stop drawn. Each stop's tip is the lift that
// brings the play camera's mean at the ball back to the paint with its own
// root, spread and mottle in (docs/studies/fairway-1-0/contrast-solve.mjs,
// over flat paint; medium's was found over the atlas and is within .2% of
// flat). tests/carpet-contrast.test.mjs holds every stop's mean within 1% and
// its contrast above its own floor. The stands have two strengths ("a
// little"): medium's, and strong's at both strong and stronger. `runCap` the
// most a stand's run may move a channel a unit of drift (a cream-over-green
// family -- Florida's plume -- read as a dark green blotch at an uncapped
// .12). Every number PLACED (30 November 2026).
const STAND_MEDIUM = {spread: .1, mottle: .06, run: .12, tone: .13, runCap: .06};
const STAND_STRONG = {spread: .14, mottle: .09, run: .16, tone: .16, runCap: .075};
// THE CARPET'S END (the owner, 30 November 2026, shown Badlands at knee
// height -- the textured blades stopping along a line a few car-lengths out:
// "Yes, fix it"; docs/studies/fairway-1-0/edge-notes.md, local). Seen low,
// a blade shows its TIP: at 3 degrees the stronger stop's dark root under a
// tip 29% redder and 20% greener read 5.8% lighter and yellower than the paint
// it ended on (balanced only for the play camera, 21 degrees). So the stops'
// root and tip are now gentle -- the light and dark comes from blade against
// blade and patch against patch (`spread`, `mottle`), which every angle sees
// alike -- each root a little under the paint and each tip the old ratio's
// lift scaled down to balance it (.2, .25, .3 of [1.17, 1.12, .98] - 1): the
// mean within 1% of the paint from 3 degrees to overhead, and 1.8% at 1.5
// (edge-measure.mjs). PLACED. (Were: roots .92, .90, .87; tips [1.191, 1.135,
// .978], [1.222, 1.157, .974], [1.288, 1.203, .966].)
export const CONTRAST_STOPS = {
 medium: {rootDark: .98, tipRatio: [1.034, 1.024, .996], spread: .15, mottle: .08, warm: [.03, 0, -.045], floor: .05, stand: STAND_MEDIUM},
 strong: {rootDark: .975, tipRatio: [1.042, 1.03, .995], spread: .2, mottle: .12, warm: [.04, 0, -.06], floor: .07, stand: STAND_STRONG},
 stronger: {rootDark: .97, tipRatio: [1.051, 1.036, .994], spread: .25, mottle: .16, warm: [.053, 0, -.08], floor: .09, stand: STAND_STRONG},
};
// THE STOP DRAWN: 'stronger', the owner's choice from the pick sheets (30
// November 2026: "Keep stronger"). Medium and strong still read close to
// flat paint from the play camera, where the owner had said the rough
// "blends in"; stronger is the first that reads as grass from 9 m up.
export const CONTRAST = 'stronger';
// A colour as linear [r, g, b] from sRGB hex, hoisted for the kinds below.
function linearOf(hex) { return [1, 3, 5].map(i => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }); }
// The lawn kind at a stop (its contrast levers over the lawn's shape).
export const lawnAt = stop => { const {floor, stand, ...lever} = CONTRAST_STOPS[stop]; return {...LAWN_SHAPE, ...lever, ease: true}; };
// THE CONTRAST EASES OUT BEFORE THE CARPET ENDS (the carpet's end, 30
// November 2026; edge-notes.md, local). On ground falling away from a low eye
// -- the Badlands' knee-height still -- everything from about 12 m to 40 m
// lies in a dozen pixel rows, so wherever the carpet shrinks away it ends
// there in a line: textured blades against smooth paint. No distance fade can
// be soft in a dozen rows. So on the regular rough (`ease`: the lawn and the
// Badlands' grama, not the native stands, whose tips are their family's
// colour and whose ground is tinted toward it as they thin) every blade's
// light and dark eases to the paint's own colour with distance from the
// ring's centre, from `from` to `to` of the fade's end (High 9.6 to 24 m,
// Phone 4.8 to 12), before the shrink (the fade) takes the blades away: the
// last blades are the paint's colour, lit as the paint, and nothing is left
// to end. The patch's mottle moves onto the card for these kinds (a hash of
// where the patch stands, `easeGlsl`), since the instance colour carries the
// paint with it; the mean holds (each term averages 1, and easing toward the
// paint mixes two means of 1). PLACED.
export const EASE = {from: .25, to: .8};
export const easeRange = tier => [tier.fade[1] * EASE.from, tier.fade[1] * EASE.to];
// The patch's mottle on the card: 1 + (hash x 2 - 1) x (mottle + warm), the
// same spread as the cell's value draw gave (`patchColour`), by
// windMaterial's gustHash at the patch's root.
export const easeMottle = (k, h) => [0, 1, 2].map(i => 1 + (h * 2 - 1) * (k.mottle + (k.warm ? k.warm[i] : 0)));
// The GLSL, after three's colour (vColor = vertex colour x instance colour,
// the paint): the blade's colour times its mottle, eased toward the paint.
// `range` [from, to] in metres; `carpetFar` and `carpetAt` the carpet's own.
// ONE PROGRAM FOR THE PLAIN AND THE EASED CARPET (the carpet's performance
// pass, 1 December 2026; PERF-PLAN.md item 3): the numbers are uniforms, so
// the eased material and the plain one (`carpetEase.z` 0: the colour left as
// three made it) are one program with two sets of values, where they were two
// programs of 60 to 130 ms each to compile. `easeValues` the numbers, rounded
// as the shader text rounded them (three places), so the card reads what it
// read before. `carpetEase` = (from, to, on), `carpetEaseMottle` the mottle
// and warm per channel.
const r3 = n => Math.round(n * 1000) / 1000;
export const easeValues = (k, range) => k ? {ease: [r3(range[0]), r3(range[1]), 1], mottle: [0, 1, 2].map(i => r3(k.mottle + (k.warm ? k.warm[i] : 0)))} : {ease: [0, 0, 0], mottle: [0, 0, 0]};
export const EASE_GLSL_DECL = 'uniform vec3 carpetEase;uniform vec3 carpetEaseMottle;';
export const EASE_GLSL = `if(carpetEase.z>.5){float carpetE=1.-smoothstep(carpetEase.x,carpetEase.y,carpetFar);vColor.rgb=mix(instanceColor.rgb,vColor.rgb*(1.+(gustHash(carpetAt.xz*3.71+vec2(1.3,.2))*2.-1.)*carpetEaseMottle),carpetE);}`;
// The text it replaced, for a test's comparison of the two (it is the same
// arithmetic on the same numbers).
export const easeGlsl = (k, range) => {
 const g = n => n.toFixed(3), m = [0, 1, 2].map(i => g(k.mottle + (k.warm ? k.warm[i] : 0)));
 return `float carpetE=1.-smoothstep(${g(range[0])},${g(range[1])},carpetFar);vColor.rgb=mix(instanceColor.rgb,vColor.rgb*(1.+(gustHash(carpetAt.xz*3.71+vec2(1.3,.2))*2.-1.)*vec3(${m.join(',')})),carpetE);`;
};
const LAWN_SHAPE = {blades: 14, height: [.10, .18], nominal: .14, radius: .3, lean: [20, 45], half: .055, rise: .7, tip: 'own'};
// THE BADLANDS' GRAMA ROUGH (the last five, round 2, 30 November 2026; the
// coordinator on round 1: its grama read as flat olive paint from the play
// camera, the owner's "it blends in" again). The landscape's ROUGH, so the
// rough's treatment: blue grama's blade shape and height (FAMILIES
// .grassgrama's carpet, its blades twice as broad so they cover from 9 m up)
// with the lawn's contrast levers at the stop drawn -- its root the paint
// darkened, its tip the paint's own hue lightened, each blade and patch its
// own brightness -- the tip's lift scaled by `GRAMA_LIFT` so the play camera's
// mean is the paint's for this shape (tests/carpet-contrast.test.mjs
// rasterises it, as the lawn's). PLACED.
const GRAMA_SHAPE = {blades: 14, height: [.15, .3], nominal: .22, radius: .2, lean: [25, 50], half: .028, rise: .6, splay: .7, droop: .45, tip: 'own'};
export const GRAMA_LIFT = 1;
export const gramaAt = stop => { const {floor, stand, ...lever} = CONTRAST_STOPS[stop]; return {...GRAMA_SHAPE, ...lever, tipRatio: lever.tipRatio.map(r => 1 + (r - 1) * GRAMA_LIFT), ease: true}; };
export const KINDS = {
 lawn: lawnAt(CONTRAST),
 grama: gramaAt(CONTRAST),
 fescue: {blades: 12, height: [.45, .8], nominal: .62, radius: .2, lean: [6, 28], half: .022, rise: .65,
  tip: 'accent', tipShare: .5},
 // THE DESERT FLOOR'S SCRUB (the last five, 30 November 2026; PIECE-1-LAST-FOUR,
 // local): desert bunchgrass and low scrub on Desert Mountain's rough and
 // hardpan, as sparse fine blades -- seven one-triangle blades a patch, knee
 // high at most, splaying a little from a middle, their tips along the
 // landscape's bunch grass's own leaf-to-accent run (grey-green to dry straw)
 // so a patch reads as a dot of dry grass on the grit, not a blob. One shape
 // (the plan's broader bursage "mound" was dropped: broad blades read as
 // blobs, and a second shape is a second mesh a tile). Sparse by the kind,
 // not the tier: the record gives each ground its `share` (shareGrows). The
 // ramp shows half again as much of the tip as a straight blade (rampShown),
 // the root a little darker than the paint; the stands' variance (spread,
 // mottle; mean 1). `oneMesh`: its tip worked out against the first ground's
 // base on every ground it grows on (vegetation.js tipGroupsOf), so rough
 // and hardpan share one mesh a tile (two drew 29 to 37 against 0.9.24's 18;
 // RESEARCH.md, *The carpet on the last five*). Every number PLACED.
 // (Round 1, last5-r1: 0.12-0.3 m at mix .1-.7, tip .75, ramp 2 and root
 // .85, on .14 of the rough's points, the patches were pale straw on tan grit,
 // not found from the play camera -- "invisible is not" sparse, the
 // coordinator. Round 2: taller, toward the bunch grass's grey-green leaf
 // over a darker root, on .2 of the points. Still not found: the desert's
 // bunch-grass leaf `#a9a06a` is the grit's own tan. Round 3, on the hardpan
 // only since the rough went green: a fixed grey-green of creosote and
 // bursage, `#66714a`, the whole way, darker than the pan so it reads as a
 // dot of plant on it.)
 scrub: {oneMesh: true, blades: 7, height: [.2, .4], nominal: .3, radius: .16, lean: [12, 40], half: .016, rise: .55, splay: .5, droop: .25,
  tip: 'colour', tipColour: linearOf('#66714a'), tipShare: 1, ramp: 3, rootDark: .7, spread: STAND_STRONG.spread, mottle: STAND_STRONG.mottle},
};
// THE ROUGH'S CONTRAST (30 November 2026; the owner: "more light and dark
// within the grass"; docs/studies/fairway-1-0/ROUGH-CONTRAST.md, local; the
// numbers are the stop's, CONTRAST_STOPS above). The lawn read as flat paint from the play camera: the
// carpet averaged 2.3% LIGHTER than the paint (a root at the paint, a lit tip)
// and was smoother than the ground it hid -- its roots skip the ground's
// detail atlas, and every blade of a patch shared one root and one tip. Now,
// with every multiplier averaging exactly 1 so the carpet's mean stays the
// paint's at every distance and on every tier (tests/carpet-contrast.test.mjs
// rasterises it within 1% from the play camera, 18 m up and overhead):
//  `rootDark` the root's colour over the paint, darker in the gaps;
//  `tipRatio` the tip lifted to balance it (the lift that brings the play
//             camera's mean at the ball back to the paint, found by the study's
//             rasteriser with the levers below in; it was [1.17, 1.12, .98]);
//  `spread`   each blade its own brightness, +- this, centred by area so a
//             patch averages 1 (`bladeSpread`; vegetation.js writeTip);
//  `mottle`   each patch its own brightness, +- this, from the cell's own
//             value draw (carpetCell `value`, uniform: exact mean 1), in place
//             of CLUMP_VALUE's 3% (`patchColour`);
//  `warm`     with it a lean per channel [r, g, b] a unit, a lighter patch a
//             touch yellower, a darker one a touch bluer.
// Colour only: no triangle, draw, attribute or shader text added. Every
// number PLACED.
// FESCUE'S TIP, HALF WAY (step 2 stage A, p2a-r5): at 85% to the accent the
// carpet read gold from the play camera, 9 m up, against the paint past its
// fade, and its edge could be pointed to. The paint past the carpet is the
// ground's, which this stage may not change; so the grass comes nearer it.
// EACH LANDSCAPE'S OWN NATIVE GRASS (step 2, stage C, 30 November 2026). The
// long-grass families (biomes.js `longGrass.families`) were Blender clump
// models (tools/blender/cartoon_grass.py, cartoon_prairiegrass.py), each with
// a character: how tall, how broad and how drooping its blades, how much of
// each blade its accent colours, and its HEAD. Stages A and B grew every one
// of them as the same straw strands -- the plan's "no colour of its own" read
// as no look of its own (RESEARCH.md, *The ground you stand on*, stage C). A
// family is now a blade kind with a look, in two shapes: `carpet`, the stand
// a landscape's native ground grows evenly (the carpet's tiles; no heads, see
// below), and `colony`, a clump of a colony (addLongGrass), with its heads.
//
// Fields, beside the carpet kinds' (above): `splay` how far a blade leans
// outward from the patch's middle rather than any way (0 an even stand, 1 a
// tussock's fountain); `droop` how far its tip falls and runs out (0 stiff, 1
// arching over); `mix` [least, most] how far a blade's tip goes from the
// family's leaf colour to its accent (the models' `tip_from`: the share of a
// blade the accent covered), taller blades further; `leafTop` the tallest
// leaf as a share of the patch where stems stand above the leaves; `head`
// {stems, shape}: so many of the patch's middle blades are stems -- narrow,
// near upright, leaf-coloured -- each carrying a head in the accent (or the
// bloom) colour: 'foot' bluestem's three copper fingers, 'plume' a feathery
// diamond, 'flower' a flat star of two triangles, 'spike' a narrow spike,
// 'panicle' two short drooping branches, 'comb' one eyelash held sideways.
// `tipShare` the carpet stand's tip: FAMILY_TIP of the way from the paint to
// the family's colour (not all of it: where the stand thins, the paint past
// it is the ground's own, so a tip far from it is an edge at a radius; stage A).
// The colonies stand course-wide and take the family's colour whole.
//
// Every number PLACED, read from the models' builders (fewer and broader
// blades, since a carpet blade is one triangle where a model's was six, see
// below; `spread`, `lean` in radians at a blade's tip read
// as degrees from upright: .18 about 10, .5 about 27, .9 about 42, 1 about
// 45) and from the before pictures (bench/shots/overhaul/p2b-before, local).
// The heights are each family's own clump (biomes.js gives each landscape's)
// and, for the carpet stand, under it. Wheat and grama were here so every
// family had a look the day one grew: since the last five (30 November 2026)
// grama is the Badlands' rough (`varyKind`) and wheat its native ground. The blade counts are a little over half a
// model's and the blades two to three times as broad (stage C's rounds:
// p3c-r1 at a third, a colony read as a few stray hairs).
export const FAMILIES = {
 // Fine wiry blades in loose arching tufts, the top half straw by summer:
 // Fescue_1-3, 0.55-0.8 m, tip_from .5-.6, Fescue_3 with four heads.
 grassfescue: {splay: .5, droop: .35, mix: [.35, .95], head: {stems: 2, shape: 'panicle'},
  carpet: {blades: 12, height: [.45, .8], nominal: .62, radius: .2, lean: [8, 30], half: .022, rise: .65},
  colony: {blades: 26, nominal: .7, radius: .35, lean: [12, 38], half: .042, rise: .5, taper: .45, leafTop: .9}},
 // The transition zone's rough: coarse flat arching blades, light green (tip
 // from .9), open panicles nodding on stems well above them (TallFescue_1).
 grasstallfescue: {splay: .6, droop: .55, mix: [.2, .6], head: {stems: 3, shape: 'panicle'},
  carpet: {blades: 12, height: [.4, .75], nominal: .55, radius: .22, lean: [15, 40], half: .03, rise: .6},
  colony: {blades: 28, nominal: .55, radius: .35, lean: [20, 50], half: .05, rise: .5, taper: .4, leafTop: .75}},
 // Big bluestem: few upright stems (lean .18), the copper only at the top
 // (tip from .85) and on the turkey foot, one stem in three (Bluestem_1, 2).
 grassbluestem: {splay: .25, droop: .12, mix: [.3, .8], head: {stems: 4, shape: 'foot'},
  carpet: {blades: 10, height: [.5, .9], nominal: .7, radius: .2, lean: [3, 14], half: .02, rise: .7},
  colony: {blades: 22, nominal: 1.2, radius: .25, lean: [3, 16], half: .045, rise: .65, taper: .3, leafTop: .85}},
 // Marram: stiff rolled blades splaying from the tussock (stiff, droop .1,
 // tip from .75-.8). The models had no heads; its pale spikes from life.
 grassmarram: {splay: .7, droop: .06, mix: [.3, .75], head: {stems: 2, shape: 'spike'},
  carpet: {blades: 12, height: [.5, .9], nominal: .7, radius: .22, lean: [8, 26], half: .028, rise: .65},
  colony: {blades: 22, nominal: 1, radius: .35, lean: [10, 28], half: .05, rise: .6, taper: .35, leafTop: .85}},
 // A rounded fountain (lean .9-1, droop .55-.6) of fine blades, straw for
 // more than half their length (tip from .4-.45); Bunch_2 three heads.
 grassbunch: {splay: .85, droop: .55, mix: [.3, .9], head: {stems: 2, shape: 'panicle'},
  carpet: {blades: 14, height: [.4, .75], nominal: .55, radius: .15, lean: [25, 55], half: .022, rise: .6},
  colony: {blades: 30, nominal: .7, radius: .25, lean: [30, 62], half: .045, rise: .55, taper: .3, leafTop: .9}},
 // A low green tussock (tip from .9) with flowers on stalks above it, five
 // to seven a clump (Alpine_1, 2).
 grassalpine: {splay: .8, droop: .3, mix: [.1, .4], head: {stems: 5, shape: 'flower'},
  carpet: {blades: 12, height: [.2, .4], nominal: .3, radius: .22, lean: [20, 45], half: .03, rise: .6},
  colony: {blades: 22, nominal: .35, radius: .22, lean: [25, 50], half: .05, rise: .55, taper: .25, leafTop: .75}},
 // Tall green blades (tip from .85) under feathery plumes, four or five a
 // clump (Plume_1, 2).
 grassplume: {splay: .6, droop: .25, mix: [.05, .3], head: {stems: 4, shape: 'plume'},
  carpet: {blades: 12, height: [.5, .9], nominal: .7, radius: .22, lean: [10, 26], half: .028, rise: .6},
  colony: {blades: 22, nominal: 1.2, radius: .3, lean: [12, 30], half: .052, rise: .55, taper: .3, leafTop: .75}},
 // Dark arching sedge (lean .9-1, droop .55-.6), green to the tip (from .95),
 // no heads (Sedge_1, 2). Its tips a little toward the accent so a colony shows
 // on a lawn of nearly its own green (stage B's p2b-r1: not found at all).
 grasssedge: {splay: .85, droop: .55, mix: [.1, .5], head: null,
  carpet: {blades: 14, height: [.25, .45], nominal: .35, radius: .22, lean: [30, 55], half: .032, rise: .6},
  colony: {blades: 30, nominal: .4, radius: .24, lean: [35, 62], half: .055, rise: .55, taper: .25}},
 // Western wheatgrass: stiff upright blue-green blades in a loose sod (lean
 // .4, spread .18), narrow wheat-like spikes on stems (Wheatgrass_1, 2).
 grasswheat: {splay: .2, droop: .1, mix: [.1, .5], head: {stems: 3, shape: 'spike'},
  carpet: {blades: 12, height: [.4, .7], nominal: .55, radius: .25, lean: [4, 18], half: .016, rise: .7},
  colony: {blades: 26, nominal: .7, radius: .4, lean: [5, 20], half: .03, rise: .65, taper: .3, leafTop: .85}},
 // Blue grama: a low fine curling tuft, comb spikes held out sideways like
 // an eyelash from stems above it (BlueGrama_1, 2).
 grassgrama: {splay: .7, droop: .45, mix: [.1, .5], head: {stems: 3, shape: 'comb'},
  carpet: {blades: 14, height: [.15, .3], nominal: .22, radius: .2, lean: [25, 50], half: .014, rise: .6},
  colony: {blades: 28, nominal: .3, radius: .22, lean: [30, 55], half: .028, rise: .55, taper: .25, leafTop: .6}},
};
// The carpet stand's tip: 70% of the way from the paint to the family's
// colour. At the fescue carpet's half (stage C round 1, p3c-r1) every native
// ground still read as the native paint's gold hay; past the carpet the
// stand now carries the same colour itself (FAR_NATIVE), so the paint matters
// less there than it did in stage A. PLACED.
export const FAMILY_TIP = .7;
// Each family's two shapes as kinds: the carpet stand under the family's own
// name (`tip: 'family'`, no heads: see `blendedPatch` and the far blades --
// a head colour on the carpet alone would start where the carpet starts), the
// colony's under `<family>:colony`, with its heads.
export const colonyKind = family => `${family}:colony`;
// And its stand past the carpet (FAR_NATIVE below) under `<family>:far`: the
// stand's own blades `FAR_WIDE` times as broad, since at 40 m a carpet blade
// two or three centimetres across is under a pixel and the stand read as
// specks (p3c-r2, Northern Woods). PLACED.
export const FAR_WIDE = 2.5;
export const farKind = family => `${family}:far`;
// THE NATIVE LOOK FROM THE PLAY CAMERA (piece 1, the native-look experiment,
// 30 November 2026; docs/studies/fairway-1-0/NATIVE-LOOK.md, local). Stage C's
// stand read as flat paint from the play camera, 9 m up and 23 m back: a blade
// is one triangle whose colour runs straight from the paint at its root to its
// tip, and a triangle has most of its area low down (its mean is a third of
// the way up), so a tip 70% of the way to the family's colour showed about a
// quarter of it -- gold paint on every native ground. Each lever below began
// at stage C's value; the experiment's variants V0-V6 are in
// NATIVE-LOOK.md and RESEARCH.md, *The native look from the play camera*.
// Everything here applies only where native ground grows a STAND -- a
// landscape whose rough is lawn (`standKind`, carpetOf); Seaside, whose rough
// is fescue, keeps stage C's carpet and colonies exactly.
//  `ramp`      a stand blade reaches its tip colour by 1/ramp of its height,
//              worked in the fragment shader from the blade's own shade
//              (RAMP_FRAGMENT): a blade shows 77% of its tip colour, not 33%;
//  `tipShare`  how far a stand's tip goes from the paint to the family's colour;
//  `drift`     {height, tone}: patch-to-patch drift from a field metres across;
//  `rootDark`  the root's colour over the paint (an occlusion at the base);
//  `streak`    the ground's native streaks' strength under a stand (ground.js;
//              .3 is the ground's own, every landscape without a stand keeps it:
//              the 0.28 x 1.1 m cells read as a woven checker between blades);
//  `colonyRamp` the same ramp for the colonies' look and full kinds;
//  `satellite` from Medium up, the share of colony clumps that grow a second
//              clump beside them (vegetation.js addLongGrass), so a colony
//              reads as a tuft from the play camera;
//  `cover`     how much of the native ground the near stand covers as the play
//              camera sees it: the distance tint (ground.js nativeFar) takes the
//              ground this share of the way to the blades' own colour as the
//              carpet thins, so near and far average the same;
//  `farStand`  {low, high}: the share of stage C's far stand (FAR_NATIVE) grown
//              under High and on High and Ultra. 0 on every tier since the
//              native-look experiment (the measured course wait and Low's
//              processor time; the ground's tint carries the colour instead).
// Every number PLACED.
// THE STAND'S VARIANCE (30 November 2026, the owner: "add a little variance
// to native grass colors as well"; ROUGH-CONTRAST.md section 4): the drift's
// tone .1 to .13 (its height kept: nothing taller at a radius), and `vary`:
// `spread` each blade +- its share (centred by area, in the root's ramp
// colour too: bladeRampOf), `mottle` each patch +- its share (the cell's own
// value draw, for CLUMP_VALUE's 3%), `run` the drift moving a patch along
// its family's own leaf-to-accent run, this share of the run a unit of drift
// (fescue keeps its own `hue`). Each averages 1. PLACED.
// (Since the stops: the tone and `vary` are the stop's, CONTRAST_STOPS `stand`:
// .13 and spread .1, mottle .06, run .12 at medium; .16 and .14, .09, .16 at
// strong and stronger.)
export const NATIVE_LOOK = {stand: true, ramp: 4, tipShare: 1, heads: true, drift: {height: .25, tone: CONTRAST_STOPS[CONTRAST].stand.tone}, rootDark: .75, streak: .06, colonyRamp: 4, satellite: .33, cover: .55, farStand: {low: 0, high: 0},
 vary: CONTRAST_STOPS[CONTRAST].stand};
// A colour as linear [r, g, b] from sRGB hex (floor.js is pure: no three.js).
const linear = hex => [1, 3, 5].map(i => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
// Each family's stand on a lawn-rough landscape's native ground: its blades
// (with its head, no more triangles a patch than the lawn's 14, which
// patchBudget already counts for every ring), its leaf-to-accent run, its
// head and the share of patches that carry one, and the head's own colour
// (sRGB; null: the family's accent). `half` a broader blade where the family's
// was too fine to cover its ground from the play camera (Hawaii: gold sand
// showed between). `hue` how the drift moves a patch between two colours of
// the family [r, g, b] a unit of drift (Northern Woods: copper to straw).
// `tip` the family's own tipShare where the full colour was too strong
// (Northern Woods' fescue ran to a neon orange against the pines, p6-r1).
// `heads` the share of patches that show a head (it was `share` until p7,
// which gave `share` to the cover lever below); `dim` a head's colour at its
// stem over its tips (HEAD_DIM where not given).
// THE COVER LEVER (p7; kept in p8 for the desert's `scrub` kind, built with
// the last five, which set it from a ground's record entry): `share`, the share of the grid's points that grow a
// patch of this kind -- a kind's own cover, not the tier's -- point by point
// by the cell's own `keep` draw against the tier's density times the share
// (`shareGrows`), so a lower tier still grows a subset. No family sets it.
// (p7's tussocks -- patches gathered into clumps on 1.1 m cells and painted
// past the carpet -- were taken out in p8 at the owner's word, 30 November
// 2026: "I prefer the thinner blade grasses"; RESEARCH.md, the tussock round.)
// Every number PLACED, judged in the build round's pictures (p6).
// (30 November 2026, the stand's variance: tall fescue's, alpine's and
// sedge's `mix` widened .05 at each end, about the same middle, so the far
// tint, which reads only the middle (standSeen), is unmoved. Fescue, bluestem,
// plume and bunch have no room at one end and keep theirs. PLACED.)
export const STAND = {
 grassfescue: {blades: 10, mix: [0, .4], tip: .65, head: {stems: 1, shape: 'wisp'}, heads: .5, colour: '#a8683c', hue: [-.1, .06, .2]},
 grasstallfescue: {blades: 10, mix: [.05, .5], head: {stems: 1, shape: 'wisp'}, heads: .6, colour: '#cdbb8e'},
 grassbluestem: {blades: 11, mix: [.6, 1], head: {stems: 1, shape: 'finger'}, heads: .6, colour: '#a8582c'},
 grassmarram: {blades: 12, mix: [.3, .75], head: {stems: 1, shape: 'spike'}, heads: .5, colour: null},
 grassbunch: {blades: 10, mix: [0, .25], head: {stems: 1, shape: 'brush'}, heads: .35, colour: '#cdb98a', half: .036},
 grassalpine: {blades: 11, mix: [.05, .45], head: {stems: 1, shape: 'flower'}, heads: .7, colour: null},
 grassplume: {blades: 10, mix: [0, .2], head: {stems: 1, shape: 'lens'}, heads: .6, colour: '#f6f0e0', dim: .78},
 grasssedge: {blades: 14, mix: [.05, .55], head: null, heads: 0, colour: null},
 grasswheat: {blades: 12, mix: [.1, .5], head: {stems: 1, shape: 'spike'}, heads: .5, colour: null},
 grassgrama: {blades: 13, mix: [.1, .5], head: {stems: 1, shape: 'comb'}, heads: .5, colour: null},
};
// Each family's colony on a stand landscape (the `look` kind on Low and Phone,
// and the `full` kind from Medium up): the head the stand has, at the
// colonies' own count of stems, with blades taken away so a clump sends no
// more triangles than stage C's (Low and Phone colony triangles at most
// HEAD's); its body's run toward the leaf, and `body` [gain, saturation]: a
// colony's blades darker and richer than the leaf, which over the lit lawn
// read as pale ghost fountains (p4n-v5 colony-eye). The full kind's blades
// `wide` times broader and its footprint `spread` wider. PLACED.
// (p7 made fescue's colonies browner on every landscape, gain .74 and
// saturation .8: Northern Woods' flecks stayed orange and Southern Pines'
// and Mountain's fescue went fainter on Low. p8 takes it out for a tone of
// Northern Woods' own, its carpet record's `colonyTone`.)
export const COLONY_LOOK = {
 grassfescue: {blades: 22, mix: [.1, .5]},
 grasstallfescue: {blades: 22, mix: [.1, .45]},
 grassbluestem: {blades: 22, mix: [.3, .75]},
 grassmarram: {blades: 22},
 grassbunch: {blades: 26, mix: [0, .3]},
 grassalpine: {blades: 22},
 grassplume: {blades: 18, mix: [0, .12]},
 grasssedge: {blades: 30},
 grasswheat: {blades: 26},
 grassgrama: {blades: 28},
};
// (p6-r2: at saturation 1.3 Northern Woods' copper colonies went neon
// orange against the pines; 1.1.)
// `lowWide`, `lowSpread` the look kind's (Low and Phone) blades and footprint
// over stage C's (p7: on Low, Southern Pines' and Mountain's colonies barely
// showed beside 0.9.24's; broader, not more triangles, which a test pins).
// At 1.6 and 1.2 (p7-r3) they still barely showed, darker than the lit lawn
// at the High body's colour; and broader blades are chunkier, which the owner
// turned down (p8, 30 November 2026). So p8 makes them read by colour and
// count, the blades as fine as stage C's: `lowGain`, `lowSat` brighter and
// richer than High's body, and a satellite clump beside `lowSatellite` of
// them (the full kind's own, placed by hashes), each clump's blades cut so
// that a clump and its share of satellites send no more triangles than stage
// C's clump did (the pinned test). PLACED.
export const COLONY_BODY = {gain: .82, sat: 1.1, wide: 1.35, spread: 1.15, lowGain: 1.05, lowSat: 1.3, lowSatellite: .5};
export const standKind = family => `${family}:stand`;
export const varyKind = family => `${family}:vary`;
export const VARY_TIP = .85; // PLACED (the last five, round 2)
// The ground's native streaks' strength on a landscape (ground.js): the
// ground's own .3 unless its native ground grows a stand (NATIVE_LOOK.streak).
export const nativeStreak = biome => carpetOf(biome)?.kinds.native?.key?.endsWith(':stand') ? NATIVE_LOOK.streak : .3;
// THE GROUND UNDER A STAND (the coordinator, the build round): native ground
// that grows a stand is painted `under` of the way from its palette paint
// toward its family's leaf, at every distance and on every tier (ground.js
// nativeUnder; the carpet painter's native base the same, so roots still
// match), from the landscape's carpet record (biomes.js `carpet.native.under`;
// the palette and the 2D maps unchanged). A thin stand on gold sand is not the
// owner's native grass. `underRatio` the ratio a channel: `base` the native
// paint, `leaf` the family's leaf, linear [r, g, b] each.
export const nativeUnder = biome => carpetOf(biome)?.kinds.native?.under ?? 0;
export const underRatio = (base, leaf, under) => base.map((b, i) => 1 + (leaf[i] / Math.max(b, 1e-4) - 1) * under);
// THE PAINT IS THE LANDSCAPE'S AND THE MAP'S (the coordinator, p7, 30 November
// 2026). The build round's under-tint (Hawaii .65, the Pacific Northwest .6,
// Florida .45, ...) and its distance tint (.55 of the way to what the stand
// shows) painted Florida's gold waste and Hawaii's sand as green as the rough
// beside them from the fairway and from above, while the 2D map still showed
// them gold: a player could no longer see a different lie coming. The rule
// now: the native paint as the ground draws it far from the camera (the
// palette's native colour times the under-tint times the far tint) stays
// nearer the palette's native colour than the
// rough's, and moves no more than `NATIVE_CAP` of the way from the palette
// colour to the stand's leaf (`paintDrift`: the distance moved over the
// distance from palette to leaf, linear RGB). tests/carpet-wiring.test.mjs
// holds it, from the uniforms vegetation.js actually sets, on every landscape
// whose native ground grows a stand EXCEPT those in OWNER_TINTED. PLACED: .25.
// The rule is the coordinator's, not the owner's: shown Florida and Hawaii
// gold under the cap beside green at the build round's tint (p8, 30
// November 2026, p8-sheets/choice-*.jpg), the owner chose "Green".
export const NATIVE_CAP = .25;
// THE OWNER'S GREEN (p8, 30 November 2026): the landscapes whose native
// ground is tinted toward its grass by the owner's word, each with the
// under-tint he was shown, so the number cannot drift unnoticed. The
// California coast follows Hawaii's family and was given Hawaii's treatment
// by the coordinator (not shown to the owner). The far tint is the build
// round's .55 on all three.
export const OWNER_TINTED = {flpalms: .45, hiresort: .65, calcoast: .65};
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const paintDrift = (palette, drawn, leaf) => dist3(drawn, palette) / Math.max(dist3(leaf, palette), 1e-6);
// The far tint's share on a landscape: its record's `far`, else NATIVE_LOOK.cover.
export const nativeFarShare = biome => carpetOf(biome)?.kinds.native?.far ?? NATIVE_LOOK.cover;
// The colony kind a tier draws on a landscape: stage C's on one with no stand
// (Seaside), else the look kind on Low and Phone and the full kind from Medium
// up (Low and Phone send no more colony triangles than stage C: Parkland on a
// phone is the tightest frame measured).
export const colonyKindFor = (family, quality, carpet) => !carpet?.kinds.native?.key?.endsWith(':stand') ? colonyKind(family)
 : colonyKind(family) + ((quality?.grass ?? 1) >= 1 ? ':full' : ':look');
for (const [name, f] of Object.entries(FAMILIES)) {
 const look = {splay: f.splay, droop: f.droop, mix: f.mix, tip: 'family', family: name};
 KINDS[name] = {...look, ...f.carpet, tipShare: FAMILY_TIP};
 KINDS[farKind(name)] = {...KINDS[name], half: f.carpet.half * FAR_WIDE};
 KINDS[colonyKind(name)] = {...look, ...f.colony, head: f.head};
 const s = STAND[name], c = COLONY_LOOK[name], L = NATIVE_LOOK, heads = L.heads && s.head, colour = s.colour ? linear(s.colour) : null;
 const colonyHead = f.head && s.head ? {stems: f.head.stems, shape: s.head.shape} : f.head;
 KINDS[colonyKind(name) + ':look'] = {...KINDS[colonyKind(name)], blades: c.blades, ...(c.mix ? {mix: c.mix} : {}), head: colonyHead, headColour: colour, ramp: L.colonyRamp, body: {...COLONY_BODY, gain: COLONY_BODY.lowGain, sat: COLONY_BODY.lowSat}};
 KINDS[colonyKind(name) + ':full'] = {...KINDS[colonyKind(name) + ':look'], body: COLONY_BODY, half: f.colony.half * COLONY_BODY.wide, radius: f.colony.radius * COLONY_BODY.spread, satellite: L.satellite};
 KINDS[standKind(name)] = {...KINDS[name], mix: s.mix, tipShare: s.tip ?? L.tipShare, ramp: L.ramp, rootDark: L.rootDark, ...(s.half ? {half: s.half} : {}), hue: s.hue ?? null,
  spread: L.vary.spread, mottle: L.vary.mottle, run: s.hue ? 0 : L.vary.run, driftTone: L.vary.tone, runCap: L.vary.runCap,
  ...(s.share != null ? {share: s.share} : {}),
  ...(heads ? {blades: s.blades, head: s.head, headShare: s.heads, headColour: colour, ...(s.dim ? {headDim: s.dim} : {})} : {})};
 KINDS[farKind(standKind(name))] = {...KINDS[standKind(name)], half: KINDS[standKind(name)].half * FAR_WIDE};
 // The family's carpet shape with the stands' variance (the last five: a
 // ground's record entry `vary: true`; Badlands' grama rough, Southern Pines'
 // wiregrass on its waste): each blade and each patch its own brightness,
 // averaging 1, and nothing else of stage C's kind moved -- no ramp, no head,
 // so the course-wide blades past the carpet (one tip ratio, no ramp) average
 // as it does. PLACED: the stands' strong stop.
 // Its tip `VARY_TIP` of the way to the family's colour, not stage C's .7
 // (round 1: Southern Pines' wiregrass went grey in a tree's shadow on the
 // white sand; a touch more of its own colour).
 KINDS[varyKind(name)] = {...KINDS[name], spread: L.vary.spread, mottle: L.vary.mottle, tipShare: VARY_TIP};
}
// Triangles a head of each shape draws. The stand's and the stand
// landscapes' colonies' (the build round): `lens` Florida's plume, two crossed
// feathery lenses; `finger` bluestem's turkey foot, three thin fingers;
// `wisp` fescue's nodding panicle, two arching branches of two segments;
// `brush` bunch grass's buff bottlebrush, two crossed narrow spindles.
export const HEAD_TRIANGLES = {foot: 3, plume: 3, flower: 3, spike: 2, panicle: 2, comb: 1, tuft: 2, lens: 4, finger: 3, wisp: 4, brush: 4};
// A kind's triangles a patch: a blade each, and its heads (the budgets count them).
export const kindTriangles = k => k.blades + (k.head ? k.head.stems * HEAD_TRIANGLES[k.head.shape] : 0);
// The look kind's (Low and Phone) blades and satellites (COLONY_BODY,
// p8): a clump and its share of satellites send no more triangles than stage
// C's clump, its heads kept, at least 6 blades. The full kind keeps COLONY_LOOK's.
for (const name of Object.keys(FAMILIES)) {
 const base = KINDS[colonyKind(name)], look = KINDS[colonyKind(name) + ':look'];
 look.blades = Math.max(6, Math.floor(kindTriangles(base) / (1 + COLONY_BODY.lowSatellite)) - (kindTriangles(look) - look.blades));
 look.satellite = COLONY_BODY.lowSatellite;
}
// THE LANDSCAPE'S LEADING FAMILY: its first long-grass family, as 0.9.24's near
// ring grew on tall ground (vegetation.js, the old ring's `clumpModel`) and the
// carpet painter takes the tip of. Its native ground's carpet is that
// family's stand (biomes.js `carpet.native.family`; a test holds the two
// together). PLACED: the first, not the heaviest.
export const leadFamily = longGrass => longGrass?.families?.[0]?.[0] ?? null;
// THE GRID. Patches stand one to a cell of `spacing` metres, jittered
// anywhere in the cell, so there are no rows and no holes the size of two
// cells; a patch's footprint (radius above, 0.3 m) is wider than half the
// spacing, so neighbours interlock. PLACED.
export const SPACING = .45;
// Each patch's value varied by up to this share either way: the paint's own
// patches already vary it, and more than a little picks a patch out. PLACED.
export const CLUMP_VALUE = .03;
// The old ring, for the budget's comparison (vegetation.js, today's path):
// 24 m tiles, two each way, 21 triangles a tuft, and on tall ground four in
// ten candidates a long-grass clump. `clumpTriangles` is the Links' measured
// 15.7 M triangles over 77,000 clumps (RESEARCH.md, *The overhaul's frame
// rate, first pass*).
export const TODAY = {tile: 24, range: 2, tuftTriangles: 21, clumpShare: .4, clumpTriangles: 204, heathShare: .3};

// A landscape's carpet, resolved: for each ground type the kind that grows
// there. Null where the landscape has no `carpet` record: the old ring.
//
// STEP 2, STAGE B (30 November 2026): the other landscapes' records. A
// ground's entry is a kind's name, or {kind, height} where the landscape's
// own tall grass stands at its own height [shortest, tallest] in metres (the
// Pacific Northwest's sedge is not Seaside's knee-high fescue). Only the
// height is the landscape's: a blade's shape, count and lean stay the kind's,
// so a landscape adds no geometry and no draw. `NONE` on a ground grows
// nothing there; a record of nothing but NONE resolves to null, the old ring
// (Redwood's record said so until the last five, 30 November 2026: it is a
// lawn now, and no landscape names NONE). Its `colonyShapes` is how many shapes each family's colony patch
// is drawn in (COLONY.variants when absent): a mesh each, so a landscape
// whose long grass was one or two cheap models (the Pacific Northwest's
// sedge, two models of one part, two draws) keeps its colonies to the draws
// it had.
//
// STAGE C (30 November 2026): a `fescue` entry may name a `family`
// (FAMILIES): the ground grows that family's stand, in its blades and its
// look, at its own height unless the entry gives one. It stays a `fescue`
// kind for everything that asks the kind (the tee's fade, the far blades,
// the blend at the rough's edge); `key` is what its geometry is made from.
// Stage B's record `accent` (a colour every tip went toward in place of the
// long grass's own) is gone: it dulled each landscape's grass to straw.
//
// THE LAST FIVE (30 November 2026): an entry may also carry `share`, the
// share of the grid's points that grow a patch on that ground (shareGrows;
// Desert Mountain's scrub, Southern Pines' wiregrass, a landscape's thinner
// fallback), and a family entry `vary: true`, the family's carpet shape with
// the stands' variance (varyKind). A record may name grounds past rough and
// native (`hardpan`, `waste`): vegetation.js carpetTile grows them in their
// own paint (groundTone) and their own tip group. And a native entry's
// `feather` (metres): its stand's kind and height follow the native share
// averaged over that far either way, where the lie and the paint step at a
// line (Prairie's tees hold their carry rough inside its native field).
export const NONE = 'none';
const NOT_GROUNDS = new Set(['colonyShapes', 'colonyTone']);
const resolved = new WeakMap();
export function carpetOf(biome) {
 if (!biome?.carpet) return null;
 if (resolved.has(biome)) return resolved.get(biome);
 const kinds = {}, rough = biome.carpet.rough, lawnRough = (typeof rough === 'string' ? rough : rough?.kind) === 'lawn';
 for (const [surface, entry] of Object.entries(biome.carpet)) {
  if (NOT_GROUNDS.has(surface)) continue;
  const name = typeof entry === 'string' ? entry : entry?.kind, family = name === 'fescue' && FAMILIES[entry?.family] ? entry.family : null;
  if (!KINDS[name]) continue;
  // The native-look experiment: a lawn-rough landscape's native ground grows
  // its family's stand kind (NATIVE_LOOK.stand); Seaside, whose rough is
  // fescue, keeps stage C's.
  const stand = family && NATIVE_LOOK.stand && lawnRough && surface === 'native', key = stand ? standKind(family) : family && entry.vary ? varyKind(family) : family;
  const share = entry?.share != null ? {share: entry.share} : {};
  kinds[surface] = family ? {...KINDS[key], kind: name, key, ...(entry.height ? {height: entry.height} : {}), ...(stand && entry.under ? {under: entry.under} : {}), ...(stand && entry.far != null ? {far: entry.far} : {}), ...(entry.feather ? {feather: entry.feather} : {}), ...share}
   : {kind: name, key: name, ...KINDS[name], ...(entry?.height ? {height: entry.height} : {}), ...share};
 }
 const list = Object.values(kinds);
 const out = list.length ? {kinds, names: [...new Set(list.map(k => k.kind))], blades: Math.max(...list.map(k => k.blades)), triangles: Math.max(...list.map(kindTriangles)), shapes: biome.carpet.colonyShapes ?? COLONY.variants, colonyTone: biome.carpet.colonyTone ?? null} : null;
 resolved.set(biome, out);
 return out;
}
// The kind on one ground type, or null (nothing grows there, or no carpet).
export const floorOf = (biome, surface) => carpetOf(biome)?.kinds[surface] ?? null;

// A tier's ring (graphics.js `floor`): tile size, tiles each way, the fade
// [starts, ends] in metres from the camera, and the share of the grid's
// patches grown. Defaults are Medium's.
export const FLOOR_TIER = {tile: 16, range: 2, fade: [20, 32], density: 1};
export const floorTier = quality => ({...FLOOR_TIER, ...(quality?.floor || {})});

// Tile keys round the camera's tile, nearest first: by ring, then by
// distance, so the ground under the camera fills in before the ring's edge.
export function ringTiles(cx, cz, range) {
 const out = [];
 for (let tz = cz - range; tz <= cz + range; tz++) for (let tx = cx - range; tx <= cx + range; tx++)
  out.push({tx, tz, key: tx + ',' + tz, reach: Math.max(Math.abs(tx - cx), Math.abs(tz - cz)), d: (tx - cx) ** 2 + (tz - cz) ** 2});
 return out.sort((a, b) => a.reach - b.reach || a.d - b.d);
}

// Cells a side, and the candidates a tile draws (every cell, whatever the
// tier: the tier's density decides which grow, below).
export const gridSide = tier => Math.round(tier.tile / SPACING);
export const tileCandidates = (floor, tier) => gridSide(tier) ** 2;

// THE CARPET'S OWN HASH. A tile's draw comes from the course's seed and the
// tile's key through this, never from a stream the generator draws from, so
// nothing here can move generated ground. FNV-1a into a 32-bit state, then
// mulberry32.
export function tileRandom(seed, tx, tz) {
 const s = `${seed}:carpet:${tx},${tz}`;
 let h = 2166136261;
 for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
 let a = h >>> 0;
 return () => {
  a = (a + 0x6D2B79F5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
 };
}
// Cell `i` of a tile's grid, in order: always seven draws, whatever becomes
// of it, so a cell's numbers are the same on every tier. `grow` is whether
// the tier's density keeps it: a lower density keeps a subset of the same
// patches where they stood (the jittered grid's form of the first plan's
// prefix rule), so a tier change adds or removes patches and never moves one.
export function carpetCell(rnd, tx, tz, tier, i) {
 const n = gridSide(tier), cx = i % n, cz = (i - cx) / n;
 const x = (tx + (cx + rnd()) / n) * tier.tile, z = (tz + (cz + rnd()) / n) * tier.tile;
 const keep = rnd();
 return {x, z, u: rnd(), turn: rnd() * Math.PI * 2, roll: rnd(), value: 1 + (rnd() * 2 - 1) * CLUMP_VALUE, keep, grow: keep < tier.density};
}

// A patch of the kind's blades, one triangle each, unit height: roots spread
// over the footprint (in metres, at the kind's nominal height), each blade
// leaning its own way, so a patch has no centre to read as a clump. `position`
// is three vertices a blade (two base corners, then the tip); `shade` how far
// toward the tip's colour each vertex is: 0 at the root, 1 at the tip; `root`
// each vertex's blade root (the middle of its base), for a shader that
// shrinks a blade toward its own root rather than the patch's centre (the
// colonies' clearance, vegetation.js). Seeded: the same seed gives the same
// patch. A kind's `taper` shortens its rim's blades from the draws it already
// has, so the kinds without one are what they were.
//
// STAGE C: a family's kinds (FAMILIES) also splay, droop, colour each blade's
// tip its own way and carry heads, all from the same seven draws a blade or
// from numbers its draws already made, so the kinds without them (lawn,
// fescue) are exactly what they were. `mix` each vertex's leaf-to-accent share
// at its blade's tip (the blade's), `head` 1 on a head's vertices (their
// colour is the head's, whatever the shade). A head's stem is one of the
// patch's own blades -- its innermost, narrow and near upright -- so a head
// costs only its own triangles (HEAD_TRIANGLES).
export function carpetBlades(kind, seed) {
 const k = typeof kind === 'object' ? kind : KINDS[kind] || KINDS.lawn, name = typeof kind === 'object' ? kind.key ?? kind.family ?? 'kind' : kind;
 const rnd = tileRandom(seed, name, 0), position = [], shade = [], root = [], mix = [], head = [];
 const rad = Math.PI / 180, stems = k.head?.stems ?? 0, leafTop = k.leafTop ?? 1, size = k.headSize ?? 1, up = k.head ? HEAD_UP[k.head.shape] * size / (k.head.shape === 'flower' ? k.nominal : 1) : 0;
 // `hide` 1 on a stem's and its head's vertices: a stand shows its heads on
 // a share of its patches (NATIVE_LOOK.heads), the rest hide them on the card.
 const hide = [], dim = [];
 const frac = v => v - Math.floor(v);
 for (let i = 0; i < k.blades; i++) {
  // Roots: a sunflower spiral over the disc, jittered, so they fill it evenly.
  const r = k.radius * Math.sqrt((i + .5) / k.blades) * (.85 + .3 * rnd()), ra = i * 2.39996 + (rnd() - .5) * .8;
  const bx = Math.cos(ra) * r, bz = Math.sin(ra) * r;
  // Lean: any direction, the angle from upright in the kind's range; a
  // splaying family's turned toward the way out from the middle (a fountain).
  let a = rnd() * Math.PI * 2;
  if (k.splay) a = ra + (a - Math.PI) * (1 - k.splay);
  const ca = Math.cos(a), sa = Math.sin(a), stem = i < stems;
  let h = (k.rise + (1 - k.rise) * rnd()) * (1 - (k.taper || 0) * Math.min(1, r / k.radius) ** 2), tilt = (k.lean[0] + (k.lean[1] - k.lean[0]) * rnd()) * rad;
  const rank = k.mix ? Math.min(1, Math.max(0, (h - k.rise * .5) / (1 - k.rise * .5))) : 0;
  // A stem stands nearly upright to just under its head; a leaf to `leafTop`.
  if (stem) { h = (1 - up) * (.88 + .12 * rank); tilt *= .35; } else h *= leafTop;
  let reach = Math.tan(tilt) * k.nominal * h, half = k.half * (.8 + .4 * rnd()), y = h;
  // A stem 60% of a leaf's breadth: at 40% the heads floated free of their
  // clumps from eye height (p3c-r1, Florida's plumes). PLACED.
  if (stem) half *= .6;
  // Droop: the tip falls and runs on, as an arching blade's does, by a share
  // read from where the blade stands (no new draw). PLACED: to 45% lower and
  // 35% of the patch's height further out.
  if (k.droop && !stem) { const d = k.droop * (.5 + .7 * frac(r * 97.13 + i * .37)); y = h * (1 - .45 * d); reach += d * .35 * k.nominal * h; }
  // The base edge across the lean, so a blade lying over shows its face from above.
  const px = -sa * half, pz = ca * half, tx = bx + ca * reach, tz = bz + sa * reach;
  position.push(bx - px, 0, bz - pz, bx + px, 0, bz + pz, tx, y, tz);
  shade.push(0, 0, 1);
  root.push(bx, 0, bz, bx, 0, bz, bx, 0, bz);
  // The tip's share of the way from leaf to accent: taller blades further, as
  // a model's accent covered its top. A stem is a seed stalk gone half way
  // from the family's most to the accent: leaf-green stems left the heads
  // floating over the clump from eye height (p3c-t1, Parkland's tall fescue).
  const t = !k.mix ? 0 : stem ? (k.mix[1] + 1) / 2 : k.mix[0] + (k.mix[1] - k.mix[0]) * (.55 * rank + .45 * frac(i * .618034 + r * 31.7));
  mix.push(t, t, t); head.push(0, 0, 0); hide.push(stem ? 1 : 0, stem ? 1 : 0, stem ? 1 : 0); dim.push(1, 1, 1);
  if (stem) {
   const from = position.length;
   headAt(k, tx, y, tz, ca, sa, position, a);
   // A head drawn larger about the stem's top (a stand's, to read from the play camera).
   if (size !== 1) for (let v = from; v < position.length; v += 3) { position[v] = tx + (position[v] - tx) * size; position[v + 1] = y + (position[v + 1] - y) * size; position[v + 2] = tz + (position[v + 2] - tz) * size; }
   // A head's own colour where its kind has one (mix 2: floor.js tipRatio),
   // and a little shade toward its base (`dim`, by how far a vertex is from
   // the stem's top over the head's farthest: HEAD_DIM at the stem, 1 at its tips).
   let far = 1e-6; for (let v = from; v < position.length; v += 3) far = Math.max(far, Math.hypot(position[v] - tx, (position[v + 1] - y) * k.nominal, position[v + 2] - tz));
   const HD = k.headDim ?? HEAD_DIM;
   for (let v = from; v < position.length; v += 3) { shade.push(1); root.push(bx, 0, bz); mix.push(k.headColour ? 2 : 1); head.push(1); hide.push(1); dim.push(HD + (1 - HD) * Math.min(1, Math.hypot(position[v] - tx, (position[v + 1] - y) * k.nominal, position[v + 2] - tz) / far)); }
  }
 }
 return {position, shade, root, mix, head, hide, dim};
}
// How far a head rises over its stem's top, in the patch's height (a flower's
// in metres, over the kind's nominal height: a flower is a size, not a share
// of the clump). PLACED from the models: bluestem's fingers rise .09 of the
// clump, a plume about a fifth, a spike .16; a panicle and a comb hang from
// the stem's top.
// A head's colour at its stem over its tips' (carpetBlades `dim`). PLACED: .7.
export const HEAD_DIM = .7;
export const HEAD_UP = {foot: .09, plume: .22, flower: .04, spike: .16, panicle: 0, comb: 0, tuft: .24, lens: .28, finger: .12, wisp: .04, brush: .22};
// A head's triangles at a stem's tip (x, y, z), its lean (ca, sa) and angle
// `a`, pushed onto `position`. Sizes in metres at the kind's nominal height
// (N); every one PLACED from the models' builders: bluestem's fingers .06 of
// the clump out and .09 up, a plume three feathers about 10 cm across, a
// flower a cup about 9 cm across (the model's 7.5 cm lump, a little larger to read from
// the play camera), a spike 2.4 cm across, a panicle's two branches 9 cm
// long hanging 9 cm, a comb 8 cm held out sideways.
function headAt(k, x, y, z, ca, sa, position, a) {
 const N = k.nominal, px = -sa, pz = ca, P = [x, y, z], tri = (p, q, r) => position.push(...p, ...q, ...r);
 const at = (dx, dy, dz) => [x + dx, y + dy, z + dz];
 switch (k.head.shape) {
  case 'foot': for (let j = 0; j < 3; j++) {
   const b = a + (j - 1) * .5, cb = Math.cos(b), sb = Math.sin(b), w = .012;
   tri(at(-sb * w, 0, cb * w), at(sb * w, 0, -cb * w), at(cb * .06 * N, .09, sb * .06 * N));
  } break;
  // A loose fan of three narrow feathers nodding the stem's way (a two-
  // triangle diamond read as a paper flag from eye height, p3c-r1 and
  // p3c-t1, Florida): each 3 cm across at its base, a fifth of the clump long.
  case 'plume': for (let j = 0; j < 3; j++) {
   const s = (j - 1) * .035, w = .015, bx = px * s, bz = pz * s;
   tri(at(bx - px * w, 0, bz - pz * w), at(bx + px * w, 0, bz + pz * w), at(bx * 1.6 + ca * .08 * N, .22 - Math.abs(j - 1) * .03, bz * 1.6 + sa * .08 * N));
  } break;
  // An open cup of three petals round the stem's top, so it reads from the
  // side as from above (round 1's flat diamond read as yellow confetti from
  // eye height, p3c-r1 Mountain).
  case 'flower': { const s = .045, u = 1 / N, B = at(0, -.012 * u, 0), rim = [0, 1, 2].map(k => { const b = a + k * 2.0944; return at(Math.cos(b) * s, .03 * u, Math.sin(b) * s); }); for (let k = 0; k < 3; k++) tri(B, rim[k], rim[(k + 1) % 3]); } break;
  case 'spike': { const w = .012, L = at(-px * w, .08, -pz * w), R = at(px * w, .08, pz * w), T = at(ca * .01 * N, .16, sa * .01 * N); tri(P, L, T); tri(P, T, R); } break;
  case 'panicle': for (let j = 0; j < 2; j++) {
   const b = a + (j - .5) * 1.4, cb = Math.cos(b), sb = Math.sin(b);
   tri(P, at(cb * .05 * N - sb * .015, -.02, sb * .05 * N + cb * .015), at(cb * .09 * N, -.09, sb * .09 * N));
  } break;
  case 'comb': tri(P, at(px * .08 * N, -.03, pz * .08 * N), at(ca * .01 * N, -.06, sa * .01 * N)); break;
  // A stand's head (the native-look experiment): two flames crossed at right
  // angles, each a triangle 7 cm across at the stem's top narrowing to a
  // point a quarter of the patch's height up and nodding the stem's way, so
  // one faces any camera -- a plume or a seed tuft that reads as a dab of its
  // colour at 30 m, where the colonies' feathers and fingers are under a
  // pixel. (First drawn as fans opening upward: from eye height they read as
  // paper cones, p4n-v6-high ball-side.)
  // THE BUILD ROUND'S HEADS (the coordinator: "not paper arrowheads"; a shape
  // of each family's own in four triangles or fewer). Sizes in metres across
  // at the kind's nominal height, heights in the patch's. PLACED.
  // Florida's plume: two feathery lenses crossed at right angles, narrow at
  // the stem, widest two-fifths up (4 cm across), tapering to a tip 28% of
  // the patch up, nodding 12% of the patch out the stem's way: the slim plume
  // of the build round (bebdb686), the one the owner liked (p8). p7 made it 10
  // cm across and fuller, which went with the tussocks; its colour stays,
  // cream at the stem to near white at the tip (STAND `colour`, `dim`).
  // Hawaii's bottlebrush the same in narrower spindles (3.6 cm), widest half
  // way. PLACED.
  case 'lens': case 'brush': {
   const lens = k.head.shape === 'lens', w = lens ? .02 : .018, up = lens ? .28 : .22, at2 = lens ? .4 : .5, nod = (lens ? .12 : .03) * N;
   for (let j = 0; j < 2; j++) {
    const b = a + j * Math.PI / 2 + .4, cb = Math.cos(b), sb = Math.sin(b), mx = ca * nod * at2, mz = sa * nod * at2;
    const L = at(-sb * w + mx, up * at2, cb * w + mz), R = at(sb * w + mx, up * at2, -cb * w + mz), T = at(ca * nod, up, sa * nod);
    tri(P, L, T); tri(P, T, R);
   }
  } break;
  // Bluestem's turkey foot: three thin fingers spread from the stem's top.
  case 'finger': for (let j = 0; j < 3; j++) {
   const b = a + (j - 1) * .55, cb = Math.cos(b), sb = Math.sin(b), w = .007;
   tri(at(-sb * w, 0, cb * w), at(sb * w, 0, -cb * w), at(cb * .05 * N, .12, sb * .05 * N));
  } break;
  // Fescue's nodding panicle: two branches, each rising out a little and then
  // arching down, as two thin segments.
  case 'wisp': for (let j = 0; j < 2; j++) {
   const b = a + (j - .5) * 1.2, cb = Math.cos(b), sb = Math.sin(b), w = .008, M = at(cb * .045 * N, .04, sb * .045 * N), E = at(cb * .09 * N, -.05, sb * .09 * N);
   tri(at(-sb * w, 0, cb * w), at(sb * w, 0, -cb * w), M);
   tri([M[0] - sb * w, M[1], M[2] + cb * w], [M[0] + sb * w, M[1], M[2] - cb * w], E);
  } break;
  case 'tuft': for (let j = 0; j < 2; j++) {
   const b = a + j * Math.PI / 2 + .4, cb = Math.cos(b), sb = Math.sin(b), w = .035, lean = .06 * N;
   tri(at(-sb * w, -.03, cb * w), at(sb * w, -.03, -cb * w), at(ca * lean, .24, sa * lean));
  } break;
 }
}
// The tip's colour over the root's, a ratio a channel, baked into the
// geometry's vertex colour (vegetation.js): `own` the kind's own, `accent`
// toward the landscape's long-grass accent from the paint's mean. `mean` and
// `accent` linear [r, g, b].
// A family's stand (`tip: 'family'`): `accent` is the family's look {leaf,
// accent} (linear [r, g, b] each), and the tip goes `tipShare` of the way
// from the paint's mean to the family's colour at `t` along its leaf-to-accent
// run (the blade's own `mix`; the middle of the family's when not given).
export const familyColour = (look, t) => look.leaf.map((l, i) => l + (look.accent[i] - l) * t);
export function tipRatio(k, mean, accent, t) {
 if (k.tip === 'family') {
  // A head with a colour of its own carries a share of 2 (carpetBlades), and
  // takes that colour whole, whatever its blades' tipShare.
  const own = t > 1.5 && k.headColour, target = own ? k.headColour : familyColour(accent, Math.min(1, t ?? (k.mix[0] + k.mix[1]) / 2)), share = own ? 1 : k.tipShare;
  return mean.map((m, i) => (m + (target[i] - m) * share) / Math.max(m, 1e-4));
 }
 // A kind's own fixed colour (`tip: 'colour'`, `tipColour` linear [r, g, b];
 // the desert's scrub, round 3), `tipShare` of the way from the paint.
 if (k.tip === 'colour') return mean.map((m, i) => (m + (k.tipColour[i] - m) * k.tipShare) / Math.max(m, 1e-4));
 if (k.tip !== 'accent') return k.tipRatio;
 return mean.map((m, i) => (m + (accent[i] - m) * k.tipShare) / Math.max(m, 1e-4));
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// A patch's height in metres from its draw `u` (0..1) and the tee and carry
// fade (vegetation.js teeFade, carryFade; 0 at a tee's mown edge, 1 clear of
// it). Lawn is short everywhere. Fescue at the edge is lawn's height and
// grows to its own over the fade, so the golfer at a tee sees past it (the
// old ring's reason, lakeshore-r3, -r4).
export function bladeHeight(floor, fade, u) {
 const lawn = KINDS.lawn.height, lh = lawn[0] + (lawn[1] - lawn[0]) * u;
 if (floor.kind === 'lawn') return lh;
 const own = floor.height[0] + (floor.height[1] - floor.height[0]) * u, f = Math.min(1, Math.max(0, fade));
 return lh * (1 - f) + own * f;
}
// The patch's footprint scale for a height: its shape is drawn at the kind's
// nominal height, and a shorter patch is a smaller one. PLACED: .6 to 1.3.
export const patchScale = (floor, h) => Math.min(1.3, Math.max(.6, h / floor.nominal));

// THE RAMP, ON THE CARD (NATIVE_LOOK.ramp). A blade's vertex colour still runs
// from the root's (the paint, times `rootDark`) to its tip's, but the fragment
// takes the run `ramp` times as fast from the root and holds the tip's colour
// above it, so a blade shows its family's colour over most of its area. Each
// vertex of a blade carries `bladeRamp`: x its shade (0 root, 1 tip or head),
// y the shade times the ramp, z 1 on a stem or head (`hide`), w the root's
// darkening. With ramp 1 and rootDark 1 the colour is the vertex colour as
// three draws it. `rampAt` the JS twin the tests check: the colour at shade
// `s` of a blade whose vertex colours are `root` and `tip`.
// `spread` (bladeSpread), each vertex's blade brightness: it goes into the
// root's darkening as well as the vertex colour (vegetation.js writeTip), or
// on a ramp of 4 the fragment would multiply the difference near the root by
// the ramp and show a blade's spread four times over there (ROUGH-CONTRAST.md).
export function bladeRampOf(k, shade, hide, spread = null) {
 const n = shade.length, out = new Float32Array(n * 4), K = k?.ramp ?? 1, D = k?.rootDark ?? 1;
 for (let i = 0; i < n; i++) { out[i * 4] = shade[i]; out[i * 4 + 1] = shade[i] * K; out[i * 4 + 2] = hide?.[i] ?? 0; out[i * 4 + 3] = D * (spread ? spread[i] : 1); }
 return out;
}
// EACH BLADE ITS OWN BRIGHTNESS (THE ROUGH'S CONTRAST, `spread`): a factor a
// vertex for a patch made by carpetBlades, `1 + spread x (2u - 1)` with u from
// the blade's place in the patch (no new draw, so no patch changes shape),
// then divided by its area-weighted mean over the leaf blades so the patch
// averages exactly 1. Stems and heads (`hide`) keep 1: a head is its own
// colour. Null for a kind without one.
export function bladeSpread(k, blades) {
 if (!k?.spread) return null;
 const {position, hide} = blades, n = position.length / 3, f = new Float32Array(n).fill(1), N = k.nominal ?? 1;
 const frac = v => v - Math.floor(v), tris = [];
 let j = 0, area = 0, sum = 0;
 for (let t = 0; t * 3 < n; t++) {
  if (hide?.[t * 3]) continue;
  const p = i => [position[(t * 3 + i) * 3], position[(t * 3 + i) * 3 + 1] * N, position[(t * 3 + i) * 3 + 2]];
  const a = p(0), b = p(1), c = p(2), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const A = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2, v = 1 + k.spread * (frac(j++ * .618034 + .137) * 2 - 1);
  tris.push([t, v]); area += A; sum += A * v;
 }
 const m = sum / Math.max(area, 1e-12);
 for (const [t, v] of tris) f[t * 3] = f[t * 3 + 1] = f[t * 3 + 2] = v / m;
 return f;
}
// A PATCH'S OWN COLOUR over the paint, [r, g, b] (the instance colour's
// multiplier; vegetation.js carpetTile): `value` the cell's value draw
// (carpetCell: 1 +- CLUMP_VALUE, uniform), `dr` the drift there (driftAt; 0
// off a stand), `look` the family's {leaf, accent} (linear) for a stand's
// `run`. A kind with a `mottle` takes that share of the same draw in place of
// CLUMP_VALUE's, leaning per channel by `warm`; a stand's drift darkens it by
// NATIVE_LOOK.drift.tone and moves it between two colours by its `hue`, or
// along its family's run by `run`. Every term is symmetric about 1 in its
// draw, so a carpet averages the paint (tests/carpet-contrast.test.mjs). A
// kind with none of them is exactly as before: value x (1 + tone x dr).
export function patchColour(k, value, dr = 0, look = null, out = [0, 0, 0]) {
 const t = (value - 1) / CLUMP_VALUE, m = k?.mottle, w = k?.warm, d = 1 + (k?.driftTone ?? NATIVE_LOOK.drift.tone) * dr;
 // A kind whose contrast eases out (`ease`) takes its mottle on the card
 // (easeGlsl), so its instance colour is the paint alone.
 for (let i = 0; i < 3; i++) out[i] = (k?.ease ? 1 : m ? 1 + t * (m + (w ? w[i] : 0)) : value) * d;
 if (dr && k?.hue) for (let i = 0; i < 3; i++) out[i] *= 1 + k.hue[i] * dr;
 else if (dr && k?.run && look && k.mix) {
  // Linear in the drift, so it averages 1; its step held so no channel moves
  // more than RUN_CAP a unit of drift (a family whose accent is far from its
  // leaf -- Florida's cream plume over green -- read as a dark green blotch at
  // the full run, contrast round 1).
  const a = familyColour(look, (k.mix[0] + k.mix[1]) / 2), slope = look.leaf.map((l, i) => (look.accent[i] - l) / Math.max(a[i], 1e-4));
  const step = Math.min(k.run, (k.runCap ?? RUN_CAP) / Math.max(1e-6, ...slope.map(Math.abs)));
  for (let i = 0; i < 3; i++) out[i] *= 1 + slope[i] * step * dr;
 }
 return out;
}
// The most a stand's run may move a channel a unit of drift: the stop's
// (CONTRAST_STOPS `stand.runCap`). PLACED: .06 at medium, .075 at strong.
export const RUN_CAP = CONTRAST_STOPS[CONTRAST].stand.runCap;
// The share of its tip colour a one-triangle blade shows from above, area-
// weighted (its width at height s is 1 - s), for a ramp K: 1/3 when straight,
// .77 at a ramp of 4.
export const rampShown = K => K <= 1 ? 1 / 3 : 1 - 1 / K + 1 / (3 * K * K);
// THE STAND SEEN FROM ABOVE (V6): the paint's ratio, a channel each, that
// takes the native paint `share` of the way to what the stand shows -- its
// blades' colour at the middle of their leaf-to-accent run, `tipShare` of the
// way from the paint, shown by the ramp's share. `mean` the native base,
// `look` the family's {leaf, accent}, linear [r, g, b] each.
export function standSeen(k, mean, look, share) {
 const t = familyColour(look, (k.mix[0] + k.mix[1]) / 2), s = rampShown(k.ramp ?? 1) * (k.tipShare ?? FAMILY_TIP);
 return mean.map((m, i) => 1 + ((m + (t[i] - m) * s) / Math.max(m, 1e-4) - 1) * share);
}
export const rampAt = (root, tip, s, K) => root.map((r, i) => r + (tip[i] - r) * Math.min(1, s * K));
export const RAMP_VERTEX_DECL = 'attribute vec4 bladeRamp;varying vec3 vRampRoot;varying vec2 vRamp;';
export const rampVertex = root => `vRampRoot=${root}*bladeRamp.w;vRamp=bladeRamp.xy;`;
export const RAMP_FRAGMENT_DECL = 'varying vec3 vRampRoot;varying vec2 vRamp;';
// THE CLAMP (5 December 2026; the owner: "There is a lot of "shimmering" in
// the new grass? I saw specifically on redwood coast. and some on seaside
// links."). With multisampling a pixel at a blade's edge is shaded from
// values carried PAST the triangle's edge. Just past the root the ramp's x
// and y go slightly negative; `min(1., y)` let the negative y through and
// the 1e-4 floor under x divided it into a factor of hundreds, which threw
// the pixel far past the tip colour: one-pixel pale or dark specks in new
// places every frame under a moving camera. y clamped at 0 gives the root's
// colour there instead; inside a blade y >= 0, so nothing else changes.
// RESEARCH.md, *The grass's shimmer*. (`centroid` on the two varyings did
// the same in the measurement and was not added.)
export const RAMP_FRAGMENT = `#if defined(USE_COLOR)||defined(USE_COLOR_ALPHA)
 diffuseColor.rgb*=vRampRoot+(vColor.rgb-vRampRoot)*(clamp(vRamp.y,0.,1.)/max(vRamp.x,1e-4));
#endif`;
// A stand's heads on a share of its patches, by a hash of where the patch
// stands (windMaterial's gustHash): 1 where this patch shows them.
export const headShowGlsl = (share, at) => `step(gustHash(${at}.xz*2.71+vec2(3.1,1.7)),${share.toFixed(3)})`;
// THE DRIFT (NATIVE_LOOK.drift): -1..1 from a field 7 m and 3 m across, so
// the stand rises and darkens in drifts patch to patch, not one flat tone.
export function driftAt(x, z) {
 const d = (patchNoise(x / 7 + 11.3, z / 7 - 5.1) * .65 + patchNoise(x / 2.9 - 3.7, z / 2.9 + 8.2) * .35 - .5) * 2.6;
 return Math.max(-1, Math.min(1, d));
}

// THINNING WITH DISTANCE, ON THE CARD. Every patch within `near` metres,
// falling to `far` of them by the fade's start, so the ground at the
// player's feet is thick and the ring's outer part cheap to shade. A patch
// goes by a hash of where it stands against this curve, shrinking over a
// narrow band rather than popping. The triangles are still sent (the budget
// counts them); what is saved is their pixels. PLACED.
export const THIN = {near: 8, far: .4, band: .08};
export const thinKeep = (d, fadeStart) => 1 - (1 - THIN.far) * smooth(Math.min(THIN.near, fadeStart * .6), fadeStart, d);
// The share of a patch drawn at distance `d` for its hash `h` (0..1).
export const thinAt = (d, fadeStart, h) => smooth(0, THIN.band, thinKeep(d, fadeStart) * (1 + THIN.band) - h);
export const thinGlsl = (fadeStart, d, h) => {
 const g = n => n.toFixed(3), near = Math.min(THIN.near, fadeStart * .6);
 return `smoothstep(0.,${g(THIN.band)},(1.-${g(1 - THIN.far)}*smoothstep(${g(near)},${g(fadeStart)},${d}))*${g(1 + THIN.band)}-${h})`;
};
// THE THINNING DRAWN ONLY WHERE IT CAN SHOW (the carpet's performance pass, 1
// December 2026; docs/studies/fairway-1-0/PERF-PLAN.md item 1). A patch
// shows only while its hash is under `thinKeep(d) x (1 + band)` (thinAt), and
// the keep never rises with distance, so every patch a tile can show this
// frame has its hash under that bound at the tile's NEAREST point to the
// ring's centre. vegetation.js carpetTile writes each tile's patches in the
// order of their hash and draws only the front of the list up to the bound
// (`tileShown`); a tile wholly past the fade's end draws nothing.
// THE HASH IS EXACT ON BOTH SIDES. windMaterial's gustHash, which the
// thinning read until now, is float arithmetic that amplifies a last-digit
// difference to tenths of its value (its products reach about 20,000), so the
// card's answer cannot be copied in JavaScript: an integer hash of the bits
// of the patch's own position (the float32 the instance matrix holds, read
// back exactly by the card) gives the same 24-bit number in both. A different
// hash thins a different, equally random set of patches: the one thing this
// change alters in a picture (`THIN_SORT` false is the build before: the
// gustHash, and only the tiles past the fade dropped). PLACED: the hash's
// constants (murmur3's and golden-ratio mixers).
export const THIN_SORT = true;
const hashF32 = new Float32Array(1), hashU32 = new Uint32Array(hashF32.buffer);
export function thinHash(x, z) {
 hashF32[0] = x; const ux = hashU32[0];
 hashF32[0] = z; const uz = hashU32[0];
 let h = Math.imul(ux ^ 0x9e3779b9, 0x85ebca6b);
 h ^= h >>> 13;
 h = Math.imul(h ^ uz, 0xc2b2ae35);
 h ^= h >>> 16;
 h = Math.imul(h, 0x27d4eb2f);
 h ^= h >>> 15;
 return (h >>> 8) / 16777216;
}
// The same, as GLSL ES 3.00 (WebGL 2: floatBitsToUint), step for step.
export const THIN_HASH_GLSL = `float carpetHash(vec2 p){uvec2 u=floatBitsToUint(p);uint h=(u.x^0x9e3779b9u)*0x85ebca6bu;h^=h>>13u;h=(h^u.y)*0xc2b2ae35u;h^=h>>16u;h*=0x27d4eb2fu;h^=h>>15u;return float(h>>8u)*(1./16777216.);}`;
// The thinning's hash at a patch rooted at `at` (a GLSL vec3), as the carpet's
// shader reads it.
export const thinHashAt = at => THIN_SORT ? `carpetHash(${at}.xz)` : `gustHash(${at}.xz*1.37+vec2(.5,7.1))`;
// How far a tile [x0, x1] x [z0, z1] lies from the ring's centre (fx, fz) at its nearest.
export const tileNear = (fx, fz, x0, z0, x1, z1) => Math.hypot(Math.max(x0 - fx, 0, fx - x1), Math.max(z0 - fz, 0, fz - z1));
// The patches of a tile to draw: `hashes` its patches' hashes in rising
// order, `near` its nearest distance, `fade` the tier's [start, end], `heads`
// whether its kind carries heads the material may show (a stand's heads are
// not thinned: vegetation.js, `mix(carpetThin, headShow, bladeRamp.z)`), so
// such a tile is cut only past the fade's end. `MARGIN` covers float32 on the
// card against float64 here (the keep in the shader is rounded to three
// places, thinGlsl, which these numbers are). PLACED: .001 of the hash, .01 m.
export const SHOWN_MARGIN = {hash: .001, metres: .01};
export function tileShown(hashes, near, fade, heads = false) {
 const n = hashes.length;
 if (near > fade[1] + SHOWN_MARGIN.metres) return 0;
 if (heads || !THIN_SORT) return n;
 const bound = thinKeep(Math.max(0, near - SHOWN_MARGIN.metres), fade[0]) * (1 + THIN.band) + SHOWN_MARGIN.hash;
 if (bound >= 1) return n;
 let lo = 0, hi = n;
 while (lo < hi) { const m = (lo + hi) >> 1; if (hashes[m] < bound) lo = m + 1; else hi = m; }
 return lo;
}
// ONE SHADOW TAP FOR A BLADE (the carpet's performance pass, 1 December 2026;
// the coordinator's item 1). three's PCF shadow (shadowmap_pars_fragment's
// 2D `getShadow`) is five hardware-compare taps on a Vogel disk turned by a
// per-pixel noise, each tap a 2x2 compare: on a blade a few pixels wide that is
// five reads, a hash and five sines and cosines a pixel, to soften an edge the
// blade is narrower than. The carpet's fragment takes ONE hardware-compare
// tap at the point itself (still a 2x2 bilinear compare): its blades' shadow
// edges are a little harder than the ground's under them -- by about the
// tier's radius, 1 texel on Low, 1.4 on High (renderer.js shadowRadius) -- and
// nothing else changes. The only change of picture in this pass's items 1 to 5
// besides the thinning hash. PLACED: one tap. CARPET_ONE_TAP false is the five.
// The cube (point light) shadows below the 2D one are left as they are.
export const CARPET_ONE_TAP = true;
const TAP_FROM = 'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;', TAP_TO = ') * 0.2;';
export const ONE_TAP = 'shadow = texture( shadowMap, vec3( shadowCoord.xy, shadowCoord.z ) );';
export function oneTapShadow(chunk) {
 const a = chunk.indexOf(TAP_FROM), b = a < 0 ? -1 : chunk.indexOf(TAP_TO, a);
 if (a < 0 || b < 0 || !chunk.slice(a, b).includes('vogelDiskSample( 4, 5, phi )')) throw new Error('Fairway: three\'s five-tap PCF shadow not found in shadowmap_pars_fragment');
 return chunk.slice(0, a) + ONE_TAP + chunk.slice(b + TAP_TO.length);
}
// THE COVER LEVER (STAND `share`): whether a patch of kind `k` grows at a cell
// with its `keep` draw on a tier of `density` -- the tier's density times the
// kind's share, so a lower tier still grows a subset where they stood.
export const shareGrows = (k, keep, density) => keep < density * (k.share ?? 1);

// THE PAINT AT A SPOT, as the ground shader paints the rough before light
// (ground.js, the rough's path through the colour fragment, kind 0): the
// baked relief, the raking light from the sun's side, the slope's drying,
// the patches and their drying, and the shade under trees, each with its
// Graphics-panel strength. Not the detail atlas's strokes, which average to
// one, nor the far ring's or the bloom's. `c` linear [r, g, b]; `at` is
// {x, z, relief (-1..1), nx, ny, nz (the ground's normal), sunX, sunZ (the
// sun's direction), occ (0..1)}; `cues` {relief, slope, patches, shade}.
// Mirrors GLSL; float32 against float64 moves the noise by a hair.
const hashGround = (x, y) => {
 const fr = v => v - Math.floor(v);
 let q0 = fr(x * .1031), q1 = fr(y * .1031), q2 = fr(x * .1031);
 const d = q0 * (q1 + 33.33) + q1 * (q2 + 33.33) + q2 * (q0 + 33.33);
 q0 += d; q1 += d; q2 += d;
 return fr((q0 + q1) * q2);
};
export function patchNoise(x, y) {
 const i = Math.floor(x), j = Math.floor(y);
 let fx = x - i, fy = y - j;
 fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
 const a = hashGround(i, j), b = hashGround(i + 1, j), c = hashGround(i, j + 1), d = hashGround(i + 1, j + 1);
 return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
}
// Written in scalars, into the array it is given (G, 30 November 2026): the
// first version made a dozen small arrays a call, and a Seaside course on
// High asks it about three quarters of a million times as it loads.
function dryTurf(c, tint, a) {
 if (!(a > 0)) return c;
 const r = c[0], gg = c[1], b = c[2];
 let dr = r * tint[0], dg = gg * tint[1], db = b * tint[2];
 const l = (.3 * r + .59 * gg + .11 * b) * 1.04, k = l / Math.max(.3 * dr + .59 * dg + .11 * db, 1e-4);
 dr *= k; dg *= k; db *= k;
 const c0 = Math.max(r, gg, b) - Math.min(r, gg, b), c1 = Math.max(dr, dg, db) - Math.min(dr, dg, db), s = Math.min(1, c0 / Math.max(c1, 1e-4));
 dr = Math.max(0, l + (dr - l) * s); dg = Math.max(0, l + (dg - l) * s); db = Math.max(0, l + (db - l) * s);
 c[0] = r + (dr - r) * a; c[1] = gg + (dg - gg) * a; c[2] = b + (db - b) * a;
 return c;
}
// Its numbers, every one ground.js's own for the rough (kind 0), kept here
// once so tests/floor.test.mjs can find each in ground.js's shader text: a
// number changed there and not here fails the test.
export const PAINT = {
 relief: .15,                                        // LOCAL RELIEF, BAKED: the rough's gain
 rake: {gain: 2.6, lo: .88, hi: 1.12, old: [-.6, -.5], ease: [.05, .25]}, // DIRECTIONAL RELIEF
 dry: {from: .07, to: .30, parched: [1.22, 1, .45], green: 2.5},          // SLOPE DRIES OUT
 patch: {scale: 30, amp: .18, mix: [.62, .38], o1: [17.3, -4.1], o2: [-8.2, 21.7], k2: 2.7, o3: [3.3, 9.9], k3: 3.1,
  dryAmt: .5, dryTint: [1.1, 1.02, .76], dryRamp: [.55, .85], lush: [.9, 1.04, .94], lushRamp: [.58, .88], lushShare: .8}, // PATCHES
 shade: [.95, .9, .78],                              // SOFT OCCLUSION
};
// THE PAINT ON HARDPAN AND WASTE (the last five, 30 November 2026). The ground
// shader paints a wild ground's own pattern over the rough's tint and then
// runs the rough's whole path over it (ground.js: the layers are painted with
// `kind` still 0, before LOCAL RELIEF, the raking light, the slope's drying,
// the PATCHES row and SOFT OCCLUSION), so the paint under a blade there is
// roughPaint of the ground's own colour times its pattern's tone at the spot:
// hardpan `gt_hardpan*(.93+.1*patchNoise(q/7.))` (its faint cracks, 6% on a
// few percent of the ground, left out), waste `gt_waste*(.95+.05*r)` with r
// its ripple. `groundTone` that tone, 1 on any other ground. Its numbers are
// ground.js's (tests/floor.test.mjs finds them in the shader's text).
export const GROUND_TONE = {hardpan: {base: .93, amp: .1, scale: 7}, waste: {base: .95, amp: .05, kx: .8, kz: .35, freq: 2.4, scale: 5, warp: 4}};
export function groundTone(surface, x, z) {
 if (surface === 'hardpan') { const h = GROUND_TONE.hardpan; return h.base + h.amp * patchNoise(x / h.scale, z / h.scale); }
 if (surface === 'waste') { const s = GROUND_TONE.waste; return s.base + s.amp * Math.sin((x * s.kx + z * s.kz) * s.freq + patchNoise(x / s.scale, z / s.scale) * s.warp); }
 return 1;
}
export function roughPaint(c, at, cues, out = [0, 0, 0]) {
 const P = PAINT, t = out;
 // The baked relief (ground.js, LOCAL RELIEF, BAKED).
 const lift = 1 + Math.max(-1, Math.min(1, at.relief)) * P.relief * cues.relief;
 t[0] = c[0] * lift; t[1] = c[1] * lift; t[2] = c[2] * lift;
 // The raking light from the sun's side (DIRECTIONAL RELIEF).
 let ny = at.ny; const nx = at.ny < 0 ? -at.nx : at.nx, nz = at.ny < 0 ? -at.nz : at.nz; ny = Math.abs(ny);
 const ox = P.rake.old[0], oz = P.rake.old[1], ol = Math.hypot(ox, oz), sl = Math.hypot(at.sunX, at.sunZ) + 1e-9, e = smooth(P.rake.ease[0], P.rake.ease[1], sl);
 let bx = ox / ol + (at.sunX / sl - ox / ol) * e, bz = oz / ol + (at.sunZ / sl - oz / ol) * e;
 const bl = Math.hypot(bx, bz) || 1; bx /= bl; bz /= bl;
 const rake = 1 + (Math.min(P.rake.hi, Math.max(P.rake.lo, 1 + (nx * bx + nz * bz) * P.rake.gain)) - 1) * cues.relief;
 t[0] *= rake; t[1] *= rake; t[2] *= rake;
 // The slope's drying, as far as the turf is green (SLOPE DRIES OUT).
 const slope = Math.hypot(nx, nz) / Math.max(ny, 1e-3), dry = smooth(P.dry.from, P.dry.to, slope);
 const lum = .3 * t[0] + .59 * t[1] + .11 * t[2], green = Math.min(1, Math.max(0, (t[1] - Math.max(t[0], t[2])) / Math.max(lum, 1e-3) * P.dry.green));
 dryTurf(t, P.dry.parched, dry * green * cues.slope);
 // The rough's patches (PATCHES, the rough's row).
 const q = P.patch, s = q.scale, n1 = patchNoise(at.x / s + q.o1[0], at.z / s + q.o1[1]), n2 = patchNoise(at.x / s * q.k2 + q.o2[0], at.z / s * q.k2 + q.o2[1]), n3 = patchNoise(at.x / (s * q.k3) + q.o3[0], at.z / (s * q.k3) + q.o3[1]);
 const tone = 1 + ((n1 * q.mix[0] + n2 * q.mix[1]) - .5) * 2 * q.amp * cues.patches;
 t[0] *= tone; t[1] *= tone; t[2] *= tone;
 dryTurf(t, q.dryTint, smooth(q.dryRamp[0], q.dryRamp[1], n3) * q.dryAmt * cues.patches);
 const lush = smooth(q.lushRamp[0], q.lushRamp[1], 1 - n3) * q.dryAmt * q.lushShare * cues.patches;
 for (let i = 0; i < 3; i++) t[i] += (t[i] * q.lush[i] - t[i]) * lush;
 // The shade under trees, rocks and houses (SOFT OCCLUSION).
 const occ = at.occ * cues.shade;
 for (let i = 0; i < 3; i++) t[i] *= 1 - occ * P.shade[i];
 return t;
}

// THE CLEARANCE: grass parts round the ball and shortens where it would hide
// the shot. All PLACED. `ball` round the ball, measured in three dimensions
// so a ball in the air parts nothing (below). `lane` between the camera and
// the ball: to 20% within .6 m of that line, full by 1.6 m -- not nothing, so
// it does not read as a furrow. `aim`
// along the aim line's first 30 m (easing out over the last 5): 35% within
// .35 m, full by .9 m. The lane only while the camera stands within `reach`
// metres of the ball (vegetation.js sets the switch): the play camera, not a
// view from across the hole drawing a strip through the grass at its feet.
//
// THE BALL'S PATCH, SECOND LOOK (the first ball pictures, 30 November 2026):
// nothing within 1.2 m read on Seaside's fescue as a mown disc round the ball.
// Now nothing only under the ball (`clear`, gone within .12 m, back by .3 m),
// and round it a trampled patch at `keep` of the height out to `from`, whole
// by `to` (the second ball pictures: .3 to 1.4 m still read as a disc); and
// the lane to the camera kept at 20%, not 35%, so the play camera sees over
// the knee-high fescue in front of the ball. The lane is the play camera's
// only: not a free camera's (vegetation.js). (The 20% and the aim's 35%
// below are history: p7 and p8 replaced both.)
//
// THE LANE SHORTENS, IT DOES NOT BARE (p7, 30 November 2026). Shrinking a
// patch whole to 20% took its footprint with its height, so wherever a stand
// stood in the lane the paint showed through as a lighter stripe from the
// camera to the ball (Florida, Lowcountry, Hawaii, p6). The carpet's patches
// now keep their footprint in the lane, each blade lowered toward its own
// root, and stand no taller there than the line from the camera's eye to the
// ball's top allows: `sight` of that line's height `lean` metres nearer the
// ball (a blade's tip leans up to about that far), and never less than
// `height`, about the lawn's own (`laneHeightAt`). Lowering the whole lane to
// the lawn's height (p7's first round) still read as a stripe on Lowcountry's
// knee-high bluestem; only the last few metres before the ball need it.
// PLACED: height .14 (the lawn's nominal), sight .75, lean .4. Since p8 the
// colonies take the same lane, each blade toward its own root.
//
// NO CLEARED LINE ALONG THE AIM (p8, 30 November 2026; the owner: "The line
// of cleared grasses still looks like its there. Looks like its on the aim
// line? Please make sure that does not happen."). Until p8 the aim's first 30
// m shrank every patch within .35-.9 m of it to 35% (`aim`), a bare line out
// past the ball in every still. Gone from the carpet and the colonies alike:
// nothing is cleared, shrunk or lowered for the aim. The aim line rides on
// the grass instead (renderer.js setAim, vegetation.js `grassTopAt`).
//
// NOTHING IS CLEARED, BARED OR SHRUNK WHOLE, ANYWHERE (p8, 30 November 2026;
// the owner on a knee-height still with a bare disc round the ball and a bare
// strip along the aim: "i still, see the cleared grass around the ball and
// aim line. Dont lose that fix."). The ball's own trampled patch (`ball`:
// nothing within .12-.3 m, 45% out to .35-1 m, every patch shrunk whole) is
// gone too. What remains is the lane alone: a blade standing between the
// play camera's eye and the ball is lowered toward its own root, its
// footprint whole, only as far as the sight line to the ball's top needs, and
// only on the camera's side of the ball (the lane fades out over `past`
// metres beyond it). At a low close camera the ball may sit down in the grass
// with blades in front of it: a lie in the rough. The lane's band is
// narrowed to `from`-`to` metres either side of the eye's line (it was .6-1.6
// m): the eye's line needs a ball's width and a leaning blade's. Do not put a
// clearing back to help the ball show; the white ring marks it. With the
// ball's patch gone, the lane's floor `height` is no longer the lawn's .14
// (which stood a lawn-high blade over the ball's top just in front of it)
// but .03: a blade right before the ball goes almost to its root, a few
// centimetres of the lane wide, and rises with the sight line from there.
// PLACED: from .3, to .9, past .3, height .03.
export const CLEAR = {
 lane: {from: .3, to: .9, past: .3, reach: 40, height: .03, sight: .75, lean: .4},
};
// WHERE THE RING STANDS (the first ball pictures): the play camera stands
// about 23 m behind the ball and 9 m up, so a ring round the camera faded out
// (20-32 m) just where the ball lay, and the player looked at bare paint round
// it. The ring -- its tiles, its fade, its thinning -- is centred on the ball
// while the ball is shown and the camera stands within the lane's reach of it
// and is not following it in flight; otherwise on the camera. The centre
// moves toward its target by `follow` of the way a frame, so the switch at a
// shot is a slide, not a jump; past `snap` metres (a new hole) it jumps. PLACED.
//
// ONLY FOR A PLAY CAMERA, AND NOT FLICKERING AT THE LINE (the review, 30
// November 2026). A free-flight camera within 40 m of the ball drew the ring
// at the ball and left bare paint at its own feet; and a camera standing about
// 40 m off swapped the ring between itself and the ball frame by frame. Now
// `play` must be true (vegetation.js: not free flight, not the overview, not
// the menu's circling camera), and once on the ball the ring stays there until
// the camera is `leave` metres off (PLACED: 48, against the 40 m it joins at).
// `state.onBall` carries the choice from frame to frame.
export const FOCUS = {follow: .12, snap: 60, leave: 48};
export function focusTarget(cam, ball, {shown, tracking, play = true, onBall = false} = {}) {
 const d = Math.hypot(cam.x - ball.x, cam.z - ball.z), on = !!shown && !tracking && play && d < (onBall ? FOCUS.leave : CLEAR.lane.reach);
 return on ? {x: ball.x, z: ball.z, onBall: true} : {x: cam.x, z: cam.z, onBall: false};
}
export function focusStep(focus, target) {
 const d = Math.hypot(target.x - focus.x, target.z - focus.z);
 if (d > FOCUS.snap || d < 1e-3) return {x: target.x, z: target.z};
 return {x: focus.x + (target.x - focus.x) * FOCUS.follow, z: focus.z + (target.z - focus.z) * FOCUS.follow};
}
// 0..1, how far into the camera's lane a spot stands (1 on its line, between
// the eye and the ball; fading out over CLEAR.lane.past metres beyond the
// ball). `ball` is {x, y, z, lane}: lane 0 turns the lane off (no ball shown,
// or the camera following a ball in flight).
export function laneAt(x, z, cam, ball) {
 if (!(ball.lane > 0)) return 0;
 const vx = ball.x - cam.x, vz = ball.z - cam.z, L = Math.max(Math.hypot(vx, vz), 1e-3), raw = ((x - cam.x) * vx + (z - cam.z) * vz) / (L * L), t = Math.min(1, Math.max(0, raw));
 return (1 - smooth(CLEAR.lane.from, CLEAR.lane.to, Math.hypot(x - cam.x - vx * t, z - cam.z - vz * t))) * (1 - smooth(0, CLEAR.lane.past, (raw - 1) * L));
}
// The tallest a patch may stand in the lane at (x, z): the eye's line to the
// ball's top (ball radius .043 m, `cam.y` the eye's height) CLEAR.lane.lean
// metres nearer the ball, times CLEAR.lane.sight, and never under
// CLEAR.lane.height.
export function laneCap(x, z, cam, ball) {
 const C = CLEAR.lane, vx = ball.x - cam.x, vz = ball.z - cam.z, L = Math.hypot(vx, vz), t = Math.min(1, Math.max(0, ((x - cam.x) * vx + (z - cam.z) * vz) / Math.max(L * L, 1e-4)));
 const sight = .043 + Math.max(0, (1 - t) * L - C.lean) * Math.max((cam.y ?? 0) - (ball.y ?? 0) - .043, 0) / Math.max(L, 1e-3);
 return Math.max(C.height, C.sight * sight);
}
// The share of its height a carpet patch or colony clump `h` metres tall
// rooted at (x, z) keeps, each blade lowered toward its own root (its
// footprint never shrinks): no taller than `laneCap` on the lane's line, and
// whole everywhere else.
export function laneHeightAt(x, z, h, cam, ball) {
 return 1 + (Math.min(1, laneCap(x, z, cam, ball) / Math.max(h, 1e-3)) - 1) * laneAt(x, z, cam, ball);
}
// The same, as GLSL for the carpet's and the colonies' vertex shaders:
// `floorClear` is the ball's xyz and the lane switch (renderer.js).
const g = n => n.toFixed(3);
// THE LANE'S EARLY OUT (the carpet's performance pass, 1 December 2026; the
// coordinator's item 5): with the lane off (`ball.w` 0: no ball shown, a free
// camera, a ball in flight) the height was worked out in full and then
// multiplied by `step(.5, ball.w)`, 0: it returned exactly 1. It returns 1
// first now, on a uniform, so every vertex takes the same branch.
// LANE_EARLY_OUT false is the text before.
export const LANE_EARLY_OUT = true;
export const CLEAR_GLSL = `float floorLaneAt(vec3 p,vec3 cam,vec4 ball){
 vec2 v=ball.xz-cam.xz;float L=max(length(v),1e-3),raw=dot(p.xz-cam.xz,v)/(L*L),t=clamp(raw,0.,1.);
 return (1.-smoothstep(${g(CLEAR.lane.from)},${g(CLEAR.lane.to)},length(p.xz-cam.xz-v*t)))*(1.-smoothstep(0.,${g(CLEAR.lane.past)},(raw-1.)*L))*step(.5,ball.w);
}
float floorLaneHeight(vec3 p,vec3 cam,vec4 ball,float h){
 ${LANE_EARLY_OUT ? 'if(ball.w<.5)return 1.;' : ''}vec2 v=ball.xz-cam.xz;float L=length(v),t=clamp(dot(p.xz-cam.xz,v)/max(L*L,1e-4),0.,1.);
 float sight=.043+max(0.,(1.-t)*L-${g(CLEAR.lane.lean)})*max(cam.y-ball.y-.043,0.)/max(L,1e-3);
 return 1.+(min(1.,max(${g(CLEAR.lane.height)},${g(CLEAR.lane.sight)}*sight)/max(h,1e-3))-1.)*floorLaneAt(p,cam,ball);}`;

// THE HEATH AND THE FOREST FLOOR ON A CARPET LANDSCAPE (the review, 30
// November 2026). The carpet's tiles carry the heather's cushions and Ultra's
// ferns and sticks, and these took the carpet's fade (20-32 m, Phone 10-16 m)
// measured from the CAMERA while the tiles ringed the BALL; the far heath's
// domes still grew in over 28-48 m from the camera. From the play camera, 23 m
// behind the ball on Seaside, the cushions were gone 9 m past the ball and the
// domes barely begun: a band with no heath in it; and Ultra's ferns stopped at
// 32 m where 0.9.24 drew them to 48. Now the cushions, the ferns and sticks
// and the domes' grow-in all fade on one range from the ring's centre
// (floorFocus): 0.9.24's 28-48 m, or the carpet's own fade where that reaches
// further, and the ring of tiles carrying them reaches its end (`decorRange`
// tiles each way; the carpet itself still grows only `range` each way).
export const DECOR = {fade: [28, 48]};
export const decorFade = tier => [Math.max(DECOR.fade[0], tier.fade[0]), Math.max(DECOR.fade[1], tier.fade[1])];
export const decorRange = tier => Math.max(tier.range, Math.ceil(decorFade(tier)[1] / tier.tile));

// THE EDGE BETWEEN ROUGH AND NATIVE GROUND (the review; the owner's sheet
// bench/shots/overhaul/p2b-sheets/5-native-ground-play-and-side.jpg, local:
// a hard line of tall gold grass against the lawn on five landscapes). The
// ground paints native ground over the rough by its gated field through
// `wildSoft` (ground.js: smoothstep .34-.66), while the lie -- and so the
// carpet, which asked `surface` -- switches at .5. `nativeShare` is the
// paint's share at a spot (vegetation.js reads the field and the gate); the
// colour under a patch is the rough's and the native's mixed by it, and its
// height and kind follow it (`blendedPatch`), so the tall grass rises out of
// the lawn across the band the paint blends over.
export const wildSoft = f => smooth(.34, .66, f);
// A patch at a spot with native share `share`: its kind is the native's where
// `pick` (0..1, a hash of the patch) falls under the share, else the rough's,
// so the band is a dither of the two; its height the two kinds' heights at
// draw `u` mixed by the share, so it rises evenly whichever kind it is. `fr`
// and `fn` are the rough's and the native's floors (floorOf); `fade` the tee
// and carry fade, which lawn ignores (bladeHeight). Null where neither grows.
export function blendedPatch(fr, fn, share, fade, u, pick) {
 const s = Math.min(1, Math.max(0, share));
 if (!fr && !fn) return null;
 const hr = fr ? bladeHeight(fr, fade, u) : 0, hn = fn ? bladeHeight(fn, fade, u) : 0;
 const floor = !fn ? fr : !fr ? fn : pick < s ? fn : fr;
 const h = !fn ? hr : !fr ? hn : hr + (hn - hr) * s;
 return {floor, h, native: floor === fn && !!fn};
}

// THE TIP, WORKED OUT AGAINST THE GROUND IT GROWS ON (the review: Parkland's
// fescue on native ground took a tip ratio worked out against the green
// rough's mean, so a gold root went about twice as red at the tip -- orange).
// A patch's geometry carries tip over root, so it is made once for each kind
// and ground base whose ratios differ; two whose ratios agree within `merge`
// in every channel share one, and so one mesh a tile. PLACED: .04.
export const TIP_MERGE = .04;
export function tipGroups(entries) {
 // entries: [{key, kind, ratio}] -> {groups: [{kind, ratio}], of: {key: index}}
 const groups = [], of = {};
 for (const e of entries) {
  let i = groups.findIndex(g => g.kind === e.kind && g.ratio.every((v, c) => Math.abs(v - e.ratio[c]) <= TIP_MERGE));
  if (i < 0) { i = groups.length; groups.push({kind: e.kind, ratio: e.ratio}); }
  of[e.key] = i;
 }
 return {groups, of};
}

// WHEN THE PAINT HAS MOVED UNDER A BUILT TILE (the review: tiles, colonies and
// far blades keep the colour they were painted with). The Graphics panel's
// cues and the colour lab's rough change in a frame; the sun turns all day.
// The paint is read again when any cue or tint moves, or the sun's bearing
// has turned `sunTurn` degrees since (the raking light reads only its bearing:
// at 3 degrees a rough slope's tone moves under 3%). PLACED.
export const REPAINT = {sunTurn: 3};
export function paintMoved(a, b) {
 if (!a || !b) return true;
 for (const k of ['relief', 'slope', 'patches', 'shade', 'r', 'g', 'b', 'nr', 'ng', 'nb']) if (Math.abs((a[k] ?? 0) - (b[k] ?? 0)) > 1e-6) return true;
 const la = Math.hypot(a.sunX, a.sunZ), lb = Math.hypot(b.sunX, b.sunZ);
 if ((la < 1e-6) !== (lb < 1e-6)) return true;
 if (la < 1e-6) return false;
 const cos = (a.sunX * b.sunX + a.sunZ * b.sunZ) / (la * lb);
 return cos < Math.cos(REPAINT.sunTurn * Math.PI / 180);
}

// A SHADER PATCH THAT CANNOT MISS SILENTLY. Every text the carpet's
// materials replace in a three.js shader goes through this: a target that is
// not there (three renamed a chunk, another patch replaced it first) throws,
// so the program fails to build where a test or the console can see it,
// instead of drawing the grass without the change.
export function patchShader(source, target, replacement, what = 'a carpet patch') {
 if (!source.includes(target)) throw new Error(`Fairway: ${what} found no "${target}" in its shader`);
 return source.replace(target, replacement);
}

// Heather keeps its cushions inside the carpet (vegetation.js, the old ring's
// heather), at the old ring's cushions a square metre: the old share of its
// candidates, over the carpet's cells a square metre. `tufts` is the
// landscape's old tile count, `nearGrass` the tier's old share (Phone's .5).
export function heathShare(floor, tier, tufts, nearGrass = 1) {
 const old = TODAY.heathShare * tufts * nearGrass / (TODAY.tile * TODAY.tile);
 return Math.min(1, old / (tileCandidates(floor, tier) / (tier.tile * tier.tile)));
}

// WHAT THE CARPET'S OWN PATCHES COST, as an upper bound: every patch the tier
// grows, each of the landscape's largest kind. Instances are patches,
// triangles theirs (sent, whether or not the distance thinning draws them),
// draws at most one mesh a ground a tile (a tip group a ground, tipGroups).
// ONLY THE PATCHES (renamed from ringBudget, the review): the heather's
// cushions and Ultra's forest floor ride on the tiles at the old ring's counts
// a square metre over a ring no larger than the old one (decorRange; tested),
// and the course-wide blades are the scatter's, not the ring's.
// `ground` (the last five): a ring wholly of that ground, its kind's own
// triangles and its `share` (shareGrows) -- Desert Mountain's scrub on rough;
// without it, every patch of the landscape's largest kind, as before.
export function patchBudget(floor, tier, ground = null) {
 const k = ground ? floor.kinds[ground] : null, tiles = (2 * tier.range + 1) ** 2, instances = tiles * Math.round(tileCandidates(floor, tier) * Math.min(1, tier.density) * (k?.share ?? 1));
 if (k) return {tiles, instances, triangles: instances * kindTriangles(k), draws: tiles};
 return {tiles, instances, triangles: instances * (floor.triangles ?? floor.blades), draws: tiles * Object.keys(floor.kinds).length};
}
// THE LONG GRASS ON A CARPET LANDSCAPE (step 2, stage A, 30 November 2026;
// vegetation.js addLongGrass). The colonies were Blender clump models, about
// 200 triangles each, standing beside the carpet as separate green and orange
// bushes (bench/shots/overhaul/p1-c3/parkland/ball-play.jpg, local). On a
// landscape with a carpet each clump is now one patch of one-triangle blades,
// rooted in the paint under it, tilted to the ground, in the carpet's gust
// wind. The same colonies in the same places from the same draws: only what
// is drawn at each clump changed. Since stage C (30 November 2026) the patch
// is its own family's colony shape and look (FAMILIES, `colonyKind`), with
// its heads, not one straw patch for every family (stage A's KINDS.colony
// and colonyLawn, gone). `variants` shapes a family, one draw each, picked by
// where a clump stands; `spread` the colony's radius in metres (addLongGrass's
// own, unchanged); `rim` how much shorter a clump at the colony's rim stands
// than one at its middle (by the square of its distance out), so a colony
// thins into the carpet round it rather than ending at a wall. `most` the
// most clumps a colony draws (8 to 14), for the budget's bound. `seen` the
// height in metres below which a clump keeps that height's footprint: stage
// A drew a patch as wide as it was tall, so Mountain's 0.4 m alpine grass
// and the Pacific Northwest's 0.5 m sedge were patches a quarter of a metre
// across, not found from the play camera (p2b-r2). PLACED: variants, rim,
// seen.
export const COLONY = {variants: 3, spread: 4, rim: .45, most: 14, seen: .45};
// A clump's height in metres: today's (the family's height, its draw `u`, the
// tee and carry `fade`), times the rim's shortening at `r` metres from the
// colony's middle.
export const colonyHeight = (family, u, fade, r) =>
 family * (.75 + u * .5) * (.35 + .65 * fade) * (1 - COLONY.rim * Math.min(1, r / COLONY.spread) ** 2);
// A clump's footprint scale for its height `h` (its shape is drawn at the
// kind's nominal height): as tall as it stands, but never narrower than a
// clump `seen` metres tall, nor wider than 1.3 times its shape.
export const colonyFoot = (kind, h) => Math.min(1.3, Math.max(h, COLONY.seen) / kind.nominal);

// A COLONY'S COLOURS, ON THE CARD (stage C). A clump's look is its family's
// leaf and accent (in the geometry's vertex colour, one mesh a family a
// shape), its root the paint under it (the instance colour, painted again
// when the paint moves), and two things of its own the models had: its
// heads' colour -- the landscape's bloom in a spring colony, else the
// family's accent -- and a little variation of its tint. The instance colour
// is the only thing a clump carries the cull keeps in step (instance-cull.js
// holds the matrix and the colour, nothing else), so these ride in it as
// whole multiples of `step` above the paint, which is under `step` in every
// channel (as instance-cull.js's thinning does with red): red the head (0 the
// family's, 1-3 a bloom colour), green the native ground's share of the paint
// at the root (0-`share`), blue the tint's variation (0-`vary`). The shader
// takes them off, works out what the paint did to the ground's base colour
// there (the paint over the base, a channel each: relief, sun, drying,
// patches, shade) and does the same to the leaf, accent and head, so a clump
// in shade is shaded at the tip as at the root -- as a tip ratio did until
// now, but against the root's own mix of rough and native. `tint` the most
// the variation moves a clump's colour either way. PLACED: share's and
// vary's steps, tint.
export const PACK = {step: 4, share: 63, vary: 15, bloom: 3, tint: .08};
export function packColony(paint, bloom, share, vary, out = [0, 0, 0]) {
 const P = PACK;
 out[0] = paint[0] + P.step * Math.min(P.bloom, Math.max(0, bloom | 0));
 out[1] = paint[1] + P.step * Math.round(Math.min(1, Math.max(0, share)) * P.share);
 out[2] = paint[2] + P.step * Math.round(Math.min(1, Math.max(0, vary)) * P.vary);
 return out;
}
export function unpackColony(c) {
 const P = PACK, q = c.map(v => Math.floor(v / P.step));
 return {paint: c.map((v, i) => v - P.step * q[i]), bloom: q[0], share: q[1] / P.share, vary: q[2] / P.vary};
}
// The tip's colour, as the shader works it out (and tests check): `target`
// the family's at that vertex (leaf to accent, or the head's), `paint` the
// root's, `base` the ground's base there; `vary` 0..1.
export const colonyTip = (target, paint, base, vary) => target.map((t, i) => t * Math.min(3, Math.max(.25, paint[i] / Math.max(base[i], 1e-4))) * (1 + (vary - .5) * 2 * PACK.tint));
// The same in GLSL, in place of three's `color_vertex`: `colonyBase` the
// rough's and the native's base colours, `colonyBloom` the bloom's colours
// (vegetation.js colonyMaterial). A head's vertices carry 1 in their
// `bladeRoot`'s y. Root vertices stand at y 0 and take the paint.
export const COLONY_COLOUR_GLSL = `#if defined(USE_INSTANCING_COLOR)&&defined(USE_COLOR)
 vec3 colonyQ=floor(instanceColor*${(1 / PACK.step).toFixed(3)});vec3 colonyPaint=instanceColor-${PACK.step.toFixed(1)}*colonyQ;
 vec3 colonyGround=mix(colonyBase[0],colonyBase[1],colonyQ.y/${PACK.share.toFixed(1)});
 vec3 colonyTarget=bladeRoot.y>.5&&colonyQ.x>.5?colonyBloom[int(min(colonyQ.x,${PACK.bloom.toFixed(1)}))-1]:color;
 vec3 colonyTipAt=colonyTarget*clamp(colonyPaint/max(colonyGround,vec3(1e-4)),.25,3.)*(1.+(colonyQ.z/${PACK.vary.toFixed(1)}-.5)*${(2 * PACK.tint).toFixed(3)});
 vColor=vec4(mix(colonyPaint,colonyTipAt,step(1e-5,position.y)),1.);
 vRampRoot=colonyPaint*bladeRamp.w;vRamp=bladeRamp.xy;
#else
 #include <color_vertex>
 vRampRoot=vec3(1.);vRamp=vec2(1.);
#endif`;

// PINE STRAW'S EDGE (stage C; the Pacific Northwest's colony-eye in p2b-r1:
// the carpet's outer patches lay a few blades over the straw's painted edge).
// The lie switches to straw where its field reaches .5; the paint (ground.js,
// the fallen ground's `fp`) averages the field at the spot and 3 m off it on
// the four diagonals, adds a noise of +-.17 and blends over .34-.66 of that
// (wildSoft), so straw is painted well outside the lie's line. `strawShare`
// is that paint's share at a spot, from `sample(x, z)` the field (0..1); the
// carpet shrinks a patch away as it rises (`STRAW`): whole below `from`, gone
// by `to`. PLACED: from, to.
export const STRAW = {reach: 3, noise: .34, from: .05, to: .4};
export function strawShare(sample, x, z) {
 const d = STRAW.reach;
 let f = (sample(x, z) + sample(x + d, z + d) + sample(x - d, z - d) + sample(x + d, z - d) + sample(x - d, z + d)) * .2;
 if (f >= .01) f += (patchNoise(x / 3, z / 3) - .5) * STRAW.noise;
 return f > 0 ? wildSoft(f) : 0;
}
export const strawKeep = share => 1 - smooth(STRAW.from, STRAW.to, share);

// NATIVE GROUND PAST THE CARPET (stage C; the coordinator's picture of the
// committed carpet, p3-r1/hiresort/ball-play, local: past the carpet's fade
// native ground was gold paint with sparse green sprouts -- the course-wide
// scatter blades, a few hundredths a square metre -- and thick only near the
// ball: sparser from a radius, and separate little plants). On a landscape
// whose rough is lawn, the lawn draws no course-wide blades (slice 1), which
// frees their whole count, `scatter.grass x quality.grass` (0.9.24's): it is
// spent on native ground alone, as patches of the family's own stand (the
// carpet's geometry, so the same grass from the ball out), spread evenly over
// the native ground, as many as the count allows up to `cap` a square metre,
// each grown wide enough that together they cover it (`cover`: footprints'
// area over the ground's), up to `widest` times the carpet's patch. Placed on
// a jittered grid by a hash of its cell (`nativeHash`), never a stream the
// generator draws from; kept where a hash falls under the native ground's
// share of the paint, at the share's mix of the lawn's and the native's
// height (blendedPatch), so the blend band into the lawn thins AND shortens
// rather than dotting tall sprouts about. Culled and sunk at the tier's
// long-grass reach, as the colonies. Across the band each patch is grown
// only as far as the share (`scale` at a full share, the carpet's own at
// none), and none stands where the share is under `floor`: at the full
// scale with a low share the band was dotted with enlarged tufts on the
// lawn. PLACED: cap, cover, widest, floor.
export const FAR_NATIVE = {cap: 3, cover: 1.2, widest: 3, patch: .5, floor: .15};
// The grid's spacing in metres and each patch's footprint scale (over the
// carpet's), for `budget` patches over `area` square metres of native share.
export function nativePlan(budget, area) {
 if (!(budget > 0) || !(area > 0)) return null;
 const density = Math.min(FAR_NATIVE.cap, budget / area), spacing = 1 / Math.sqrt(density);
 const scale = Math.min(FAR_NATIVE.widest, Math.max(1, Math.sqrt(FAR_NATIVE.cover / density) / FAR_NATIVE.patch));
 return {density, spacing, scale};
}
// A number in [0, 1) from a grid cell (i, j) and a salt: an integer hash
// (Thomas Wang's mix of the two), the same every time.
export function nativeHash(i, j, salt = 0) {
 let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(salt | 0, 2246822519)) | 0;
 h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
 return (h >>> 0) / 4294967296;
}
// The models the colonies drew until stage A, counted from src/asset-meshes.js
// on 30 November 2026 (triangles a model, and its parts: a draw each, the
// leaf and the accent): the budget's "today". Only the families the carpet
// landscapes plant; a new carpet landscape adds its own here.
export const LONG_GRASS_TODAY = {
 grasstallfescue: {triangles: [576, 300], parts: [2, 1]},
 grassfescue: {triangles: [200, 160, 322], parts: [2, 2, 2]},
 grassmarram: {triangles: [145, 170], parts: [1, 1]},
 grassbluestem: {triangles: [180, 144], parts: [2, 2]},
 // Stage B's (30 November 2026, the same count from MESH_MODELS).
 grasssedge: {triangles: [145, 115], parts: [1, 1]},
 grassalpine: {triangles: [245, 276], parts: [2, 2]},
 grassbunch: {triangles: [255, 284], parts: [2, 2]},
 grassplume: {triangles: [245, 207], parts: [2, 2]},
 // The last five's (30 November 2026, Badlands): the heaviest models on any
 // landscape, read from the meshes as the test does.
 grasswheat: {triangles: [904, 675], parts: [2, 2]},
 grassgrama: {triangles: [1092, 810], parts: [2, 2]},
};
// What the colonies send, as an upper bound (every colony its most clumps;
// the tee's thinning and the ground's refusals only lower both sides alike),
// before and after. `quality` the tier (its `grass` share scales the count),
// `carpet` the landscape's (carpetOf). Draws: before, a mesh a model a part;
// after, a mesh a shape a family (stage C: the colour is the family's, the
// root's ground is worked out on the card, so the grounds no longer split
// them). Triangles: every clump the largest of its families' colony shapes,
// heads counted.
export function colonyBudget(longGrass, quality, carpet) {
 const colonies = Math.round(longGrass.count * (quality?.grass ?? 1)), clumps = colonies * COLONY.most;
 const families = [...new Set(longGrass.families.map(([name]) => name).filter(n => KINDS[colonyKind(n)]))];
 const fams = longGrass.families.map(([name, weight]) => ({weight, ...LONG_GRASS_TODAY[name]}));
 const total = fams.reduce((n, f) => n + f.weight, 0);
 const per = fams.reduce((n, f) => n + f.weight * f.triangles.reduce((a, b) => a + b, 0) / f.triangles.length, 0) / total;
 return {colonies, clumps,
  before: {triangles: Math.round(clumps * per), draws: fams.reduce((n, f) => n + f.parts.reduce((a, b) => a + b, 0), 0)},
  after: {triangles: clumps * Math.max(...families.map(f => kindTriangles(KINDS[colonyKind(f)]))), draws: (carpet.shapes ?? COLONY.variants) * families.length}};
}
// The old ring on the same terms, for the comparison: `tufts` the landscape's
// count a 24 m tile, `tall` whether every candidate is tall (the Links' rough),
// `parts` the draws a long-grass clump's model makes, `nearGrass` the tier's
// share. A candidate on short ground is a 21-triangle tuft; on tall ground
// four in ten are a long-grass clump.
export function ringToday({tufts, tall, parts}, nearGrass = 1) {
 const tiles = (2 * TODAY.range + 1) ** 2, count = Math.round(tufts * nearGrass);
 const per = tall ? TODAY.clumpShare * TODAY.clumpTriangles : TODAY.tuftTriangles;
 return {tiles, instances: tiles * count, triangles: Math.round(tiles * count * per), draws: tiles * (1 + parts)};
}
