// THE GROUND YOU STAND ON (Fairway 1.0, piece 1, slice 1; the plan is
// docs/studies/fairway-1-0/PIECE-1-PLAN.md, local). The near ring of grass
// round the camera (vegetation.js addNearbyGrass), rebuilt as a carpet: broad
// cartoon blades in patches that interlock, each rooted in the paint's own
// colour as the ground draws it at that spot, so the gaps between them read
// as grass. A landscape says what grows on each ground type in its `carpet`
// record (biomes.js); one without keeps the old ring exactly.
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
export const KINDS = {
 lawn: {blades: 14, height: [.10, .18], nominal: .14, radius: .3, lean: [20, 45], half: .055, rise: .7,
  tip: 'own', tipRatio: [1.17, 1.12, .98]},
 fescue: {blades: 12, height: [.45, .8], nominal: .62, radius: .2, lean: [6, 28], half: .022, rise: .65,
  tip: 'accent', tipShare: .5},
};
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
// and, for the carpet stand, under it. Wheat and grama grow on no carpeted
// landscape (the Badlands keeps their models): they are here so every family
// has a look the day one does. The blade counts are a little over half a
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
export const NATIVE_LOOK = {stand: true, ramp: 4, tipShare: 1, heads: true, drift: {height: .25, tone: .1}, rootDark: .75, streak: .06, colonyRamp: 4, satellite: .33, cover: .55, farStand: {low: 0, high: 0}};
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
// which gave `share` to the clump lever below).
// Every number PLACED, judged in the build round's pictures (p6).
//
// TUSSOCKS (p7, 30 November 2026; RESEARCH.md, *The native look from the play
// camera*, the tussock round). A thin stand spread evenly over sand averages
// to sand from the play camera; 0.9.24's clumps read because they were dark
// masses with sand between. A family may grow in tussocks: `share` the share
// of the grid's points that grow a patch (the CLUMP LEVER: a kind's own
// cover, not the tier's), and `clump` the cell in metres a tussock stands in
// (TUSSOCK, tussockOwner): points within a tussock's radius of its centre
// grow, the rest are bare paint. A kind with a `share` and no `clump` (the
// last four's `scrub`, PIECE-1-LAST-FOUR) thins point by point instead
// (`shareKeep`). `body` the tussock's own blade shape over the stand's: a
// tight base, broad blades fanned out; `rootDark` its own darker root; `dim`
// its head's colour at the stem over its tips (HEAD_DIM where not given);
// `tone` {gain, sat} its blades darker and richer than the leaf (p7's first
// tussocks read as pale lime sprigs beside 0.9.24's dark clumps).
// Every number PLACED (p7).
export const STAND = {
 grassfescue: {blades: 10, mix: [0, .4], tip: .65, head: {stems: 1, shape: 'wisp'}, heads: .5, colour: '#a8683c', hue: [-.1, .06, .2]},
 grasstallfescue: {blades: 10, mix: [.1, .45], head: {stems: 1, shape: 'wisp'}, heads: .6, colour: '#cdbb8e'},
 grassbluestem: {blades: 11, mix: [.6, 1], head: {stems: 1, shape: 'finger'}, heads: .6, colour: '#a8582c'},
 grassmarram: {blades: 12, mix: [.3, .75], head: {stems: 1, shape: 'spike'}, heads: .5, colour: null},
 grassbunch: {blades: 10, mix: [0, .25], head: {stems: 1, shape: 'brush'}, heads: .5, colour: '#cdb98a', half: .036,
  share: .65, clump: 1.1, body: {radius: .16, half: .085, lean: [25, 58], rise: .55}, rootDark: .55, tone: {gain: .7, sat: 1.05}},
 grassalpine: {blades: 11, mix: [.1, .4], head: {stems: 1, shape: 'flower'}, heads: .7, colour: null},
 grassplume: {blades: 10, mix: [0, .2], head: {stems: 1, shape: 'lens'}, heads: .8, colour: '#f6f0e0', dim: .78,
  share: .65, clump: 1.1, body: {radius: .12, half: .065, lean: [10, 34], rise: .55}, rootDark: .55, tone: {gain: .64, sat: 1.25}},
 grasssedge: {blades: 14, mix: [.1, .5], head: null, heads: 0, colour: null},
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
// `body` a family's own [gain, saturation] over COLONY_BODY's: Northern Woods'
// fescue colonies read as bright orange flecks in the rough beside the
// copper-brown of its stand (p6), so fescue's colonies are browner (p7; seen
// in p7-r3 and NOT enough: Northern Woods' flecks are still orange). PLACED.
export const COLONY_LOOK = {
 grassfescue: {blades: 22, mix: [.08, .4], body: {gain: .74, sat: .8}},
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
// Seen in p7-r3 and NOT enough: they still barely show on Low. PLACED.
export const COLONY_BODY = {gain: .82, sat: 1.1, wide: 1.35, spread: 1.15, lowWide: 1.6, lowSpread: 1.2};
export const standKind = family => `${family}:stand`;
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
// palette's native colour times the under-tint times the far tint, or the
// painted tussocks' mean) stays nearer the palette's native colour than the
// rough's, and moves no more than `NATIVE_CAP` of the way from the palette
// colour to the stand's leaf (`paintDrift`: the distance moved over the
// distance from palette to leaf, linear RGB). tests/carpet-wiring.test.mjs
// holds it on every landscape whose native ground grows a stand, from the
// uniforms vegetation.js actually sets. PLACED: .25.
export const NATIVE_CAP = .25;
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const paintDrift = (palette, drawn, leaf) => dist3(drawn, palette) / Math.max(dist3(leaf, palette), 1e-6);
// The far tint's share on a landscape: its record's `far`, else NATIVE_LOOK.cover;
// on a tussock stand, how far a painted tussock goes toward the family's
// colour: its record's `far`, else TUSSOCK.toward.
export const nativeFarShare = biome => carpetOf(biome)?.kinds.native?.far ?? (carpetOf(biome)?.kinds.native?.clump > 0 ? TUSSOCK.toward : NATIVE_LOOK.cover);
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
 KINDS[colonyKind(name) + ':look'] = {...KINDS[colonyKind(name)], blades: c.blades, ...(c.mix ? {mix: c.mix} : {}), head: colonyHead, headColour: colour, ramp: L.colonyRamp, body: {...COLONY_BODY, ...(c.body ?? {})},
  half: f.colony.half * COLONY_BODY.lowWide, radius: f.colony.radius * COLONY_BODY.lowSpread};
 KINDS[colonyKind(name) + ':full'] = {...KINDS[colonyKind(name) + ':look'], half: f.colony.half * COLONY_BODY.wide, radius: f.colony.radius * COLONY_BODY.spread, satellite: L.satellite};
 KINDS[standKind(name)] = {...KINDS[name], mix: s.mix, tipShare: s.tip ?? L.tipShare, ramp: L.ramp, rootDark: s.rootDark ?? L.rootDark, ...(s.half ? {half: s.half} : {}), ...(s.body ?? {}), hue: s.hue ?? null, ...(s.tone ? {tone: s.tone} : {}),
  ...(s.share != null ? {share: s.share, clump: s.clump ?? 0} : {}),
  ...(heads ? {blades: s.blades, head: s.head, headShare: s.heads, headColour: colour, ...(s.dim ? {headDim: s.dim} : {})} : {})};
 KINDS[farKind(standKind(name))] = {...KINDS[standKind(name)], half: KINDS[standKind(name)].half * FAR_WIDE};
}
// Triangles a head of each shape draws. The stand's and the stand
// landscapes' colonies' (the build round): `lens` Florida's plume, two crossed
// feathery lenses; `finger` bluestem's turkey foot, three thin fingers;
// `wisp` fescue's nodding panicle, two arching branches of two segments;
// `brush` bunch grass's buff bottlebrush, two crossed narrow spindles.
export const HEAD_TRIANGLES = {foot: 3, plume: 3, flower: 3, spike: 2, panicle: 2, comb: 1, tuft: 2, lens: 4, finger: 3, wisp: 4, brush: 4};
// A kind's triangles a patch: a blade each, and its heads (the budgets count them).
export const kindTriangles = k => k.blades + (k.head ? k.head.stems * HEAD_TRIANGLES[k.head.shape] : 0);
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
// (Redwood: its ring has no tufts at all, so any carpet would cost more than
// today). Its `colonyShapes` is how many shapes each family's colony patch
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
export const NONE = 'none';
const NOT_GROUNDS = new Set(['colonyShapes']);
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
  const key = family && NATIVE_LOOK.stand && lawnRough && surface === 'native' ? standKind(family) : family;
  kinds[surface] = family ? {...KINDS[key], kind: name, key, ...(entry.height ? {height: entry.height} : {}), ...(key !== family && entry.under ? {under: entry.under} : {}), ...(key !== family && entry.far != null ? {far: entry.far} : {})}
   : {kind: name, key: name, ...KINDS[name], ...(entry?.height ? {height: entry.height} : {})};
 }
 const list = Object.values(kinds);
 const out = list.length ? {kinds, names: [...new Set(list.map(k => k.kind))], blades: Math.max(...list.map(k => k.blades)), triangles: Math.max(...list.map(kindTriangles)), shapes: biome.carpet.colonyShapes ?? COLONY.variants} : null;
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
export const HEAD_UP = {foot: .09, plume: .22, flower: .04, spike: .16, panicle: 0, comb: 0, tuft: .24, lens: .3, finger: .12, wisp: .04, brush: .22};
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
  // the stem, widest 30% of the way up, tapering to a tip 30% of the patch
  // up, nodding 10% of the patch out the stem's way. p6's lenses (4 cm
  // across, widest two-fifths up) read as flat slivers at knee height, and
  // p7's first (7 cm) still did: 10 cm across and fuller low down, cream at the stem to near white at
  // the tip (STAND `colour`, `dim`). Hawaii's bottlebrush the same in
  // narrower spindles (3.6 cm), widest half way. PLACED.
  case 'lens': case 'brush': {
   const lens = k.head.shape === 'lens', w = lens ? .05 : .018, up = lens ? .3 : .22, at2 = lens ? .3 : .5, nod = (lens ? .1 : .03) * N;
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
  const own = t > 1.5 && k.headColour, share = own ? 1 : k.tipShare;
  let target = own ? k.headColour : familyColour(accent, Math.min(1, t ?? (k.mix[0] + k.mix[1]) / 2));
  // A tussock's body darker and richer than the leaf (STAND `tone`).
  if (!own && k.tone) { const l = .3 * target[0] + .59 * target[1] + .11 * target[2]; target = target.map(c => Math.max(0, (l + (c - l) * k.tone.sat) * k.tone.gain)); }
  return mean.map((m, i) => (m + (target[i] - m) * share) / Math.max(m, 1e-4));
 }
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
export function bladeRampOf(k, shade, hide) {
 const n = shade.length, out = new Float32Array(n * 4), K = k?.ramp ?? 1, D = k?.rootDark ?? 1;
 for (let i = 0; i < n; i++) { out[i * 4] = shade[i]; out[i * 4 + 1] = shade[i] * K; out[i * 4 + 2] = hide?.[i] ?? 0; out[i * 4 + 3] = D; }
 return out;
}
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
export const RAMP_FRAGMENT = `#if defined(USE_COLOR)||defined(USE_COLOR_ALPHA)
 diffuseColor.rgb*=vRampRoot+(vColor.rgb-vRampRoot)*(min(1.,vRamp.y)/max(vRamp.x,1e-4));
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

// THE TUSSOCKS, PLACED AND PAINTED (p7, 30 November 2026; STAND `share`,
// `clump`). The ground is cut into cells `clump` metres square; each cell
// holds one tussock, its centre anywhere in the middle `jitter` of the cell
// and its radius `size` [least, range] times the radius that grows `share`
// of the grid's points (clump x sqrt(share / pi)), from one integer hash of
// the cell (`tussockHash`: exact in JS and in GLSL's 32-bit unsigned
// arithmetic, so the carpet's JS and the card agree to the bit). A point
// belongs to the tussock whose radius it lies deepest inside, of the four
// cells round it (the jitter and the largest radius keep every tussock within
// reach of those four: tested). A carpet patch on a tussock kind grows only
// inside a tussock, drawn `gather` of the way in toward its centre, so three
// or four patches stand as one clump with bare paint between.
//
// PAST THE CARPET, THE GROUND PAINTS THEM (ground.js, the native branch): the
// same tussocks as soft blobs `pad` metres wider than their gathered patches
// (`soft` of the radius solid, each at its own strength from 1 - `vary` to 1
// by its hash, `tussockTone`), in the family's colour (`toward` of the way
// from the paint to `shade` times the leaf), each painted only as far as the
// carpet has let its patches go -- whole tussocks thin together (their cell's
// own hash, `thin`), so a tussock the carpet drops is the one the paint
// takes up. Their contrast eases to their mean as a blob's pixel footprint
// grows (`pixel` radians a pixel, the footprint of a ground pixel d metres
// off seen from h metres up being about d squared times `pixel` over h;
// `ease` the footprint over a blob's radius over which it goes), so nothing
// shimmers far off and the mean is what rule 1 holds. Every number PLACED.
export const TUSSOCK = {jitter: .8, size: [.75, .5], gather: .5, pad: .3, soft: .25, vary: .5, toneStep: 7.31, offset: 8192, pixel: .0012, ease: [.25, .7], shade: .8, toward: .8};
export function tussockHash(i, j) {
 let h = (Math.imul((i + TUSSOCK.offset) | 0, 374761393) + Math.imul((j + TUSSOCK.offset) | 0, 668265263)) | 0;
 h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
 return h >>> 0;
}
// A kind's tussock radius at the middle of its size range.
export const tussockRadius = k => k.clump * Math.sqrt(k.share / Math.PI);
// Cell (i, j)'s tussock: its centre, radius and thinning hash (0..1).
export function tussockCell(i, j, k) {
 const h = tussockHash(i, j), C = k.clump, T = TUSSOCK;
 const ux = (h & 1023) / 1023, uz = ((h >>> 10) & 1023) / 1023, ur = ((h >>> 20) & 1023) / 1023;
 return {i, j, x: (i + .5 + T.jitter * (ux - .5)) * C, z: (j + .5 + T.jitter * (uz - .5)) * C, r: tussockRadius(k) * (T.size[0] + T.size[1] * ur), thin: (Math.imul(h, 2654435761) >>> 8) / 16777216};
}
// The tussock a point belongs to, or null: of the four cells round it, the one
// whose radius it lies deepest inside.
export function tussockOwner(x, z, k) {
 const bi = Math.floor(x / k.clump - .5), bj = Math.floor(z / k.clump - .5);
 let best = null, q = 1;
 for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
  const c = tussockCell(bi + di, bj + dj, k), d = Math.hypot(x - c.x, z - c.z) / c.r;
  if (d < q) { q = d; best = c; }
 }
 return best;
}
// A painted tussock's own strength, 1 - vary to 1, from its hash (p7-r3:
// equal discs with a firm edge read from 18 m up as polka dots).
export const tussockTone = h => 1 - TUSSOCK.vary + TUSSOCK.vary * ((h * TUSSOCK.toneStep) % 1);
// A painted tussock's radius (metres) for a tussock of radius r.
export const tussockPaintRadius = r => TUSSOCK.gather * r + TUSSOCK.pad;
// The share of a tussock's patches the carpet still draws `d` metres from its
// centre (floor.js THIN, the tier's fade [start, end]) for its hash `h`.
export const tussockKeep = (d, fade, h) => (1 - smooth(fade[0], fade[1], d)) * thinAt(d, fade[0], h);
// How much a spot is painted as a tussock (0..1): the strongest of the four
// cells round it, each its soft disc times the share its carpet let go.
// `focus` the carpet's centre {x, z}; past the carpet (or with no focus) 1.
export function tussockPaint(x, z, k, focus = null, fade = null) {
 const bi = Math.floor(x / k.clump - .5), bj = Math.floor(z / k.clump - .5);
 let a = 0;
 for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
  const c = tussockCell(bi + di, bj + dj, k), rp = tussockPaintRadius(c.r);
  const s = (1 - smooth(TUSSOCK.soft * rp, rp, Math.hypot(x - c.x, z - c.z))) * tussockTone(c.thin);
  const let_ = focus && fade ? 1 - tussockKeep(Math.hypot(c.x - focus.x, c.z - focus.z), fade, c.thin) : 1;
  a = Math.max(a, s * let_);
 }
 return a;
}
// The painted tussocks' mean cover past the carpet, sampled from the JS twin
// (60 m square, every 10 cm; once a kind).
const areas = new Map();
export function tussockArea(k) {
 const key = `${k.clump}:${k.share}`;
 if (areas.has(key)) return areas.get(key);
 let sum = 0, n = 0;
 for (let z = .05; z < 60; z += .1) for (let x = .05; x < 60; x += .1) { sum += tussockPaint(x, z, k); n++; }
 areas.set(key, sum / n);
 return sum / n;
}
// Whether a stand patch at a cell grows, and where: null where it does not,
// else {x, z, owner} -- drawn in toward its tussock's centre on a tussock kind
// (and null where that would hand it to another tussock, so the card's lookup
// from where it stands finds the one that placed it), thinned point by point
// on a kind with a `share` and no `clump` (the cell's own `keep` draw against
// the tier's density times the share, so a lower tier still grows a subset).
export function standGrows(k, x, z, keep, density) {
 if (k.share == null) return keep < density ? {x, z, owner: null} : null;
 if (!(k.clump > 0)) return keep < density * k.share ? {x, z, owner: null} : null;
 if (!(keep < density)) return null;
 const o = tussockOwner(x, z, k);
 if (!o) return null;
 const gx = o.x + (x - o.x) * TUSSOCK.gather, gz = o.z + (z - o.z) * TUSSOCK.gather, o2 = tussockOwner(gx, gz, k);
 return o2 && o2.i === o.i && o2.j === o.j ? {x: gx, z: gz, owner: o} : null;
}
// The same in GLSL, for the carpet's vertex shader (the owner, to thin whole
// tussocks) and the ground's native branch (the paint). `T` (clump, radius at
// the middle of the size range); `F` (thinning starts, fade starts, fade ends,
// the thinning's floor), as ground.js's nativeFarFade.
const gg = n => n.toFixed(4);
export const TUSSOCK_GLSL = `uint tussockHash(ivec2 c){uint h=uint(c.x+${TUSSOCK.offset})*374761393u+uint(c.y+${TUSSOCK.offset})*668265263u;h=(h^(h>>13u))*1274126177u;h^=h>>16u;return h;}
vec4 tussockCell(ivec2 c,vec2 T){uint h=tussockHash(c);vec3 u=vec3(float(h&1023u),float((h>>10u)&1023u),float((h>>20u)&1023u))/1023.;
 return vec4((vec2(c)+.5+${gg(TUSSOCK.jitter)}*(u.xy-.5))*T.x,T.y*(${gg(TUSSOCK.size[0])}+${gg(TUSSOCK.size[1])}*u.z),float((h*2654435761u)>>8u)/16777216.);}
vec4 tussockOwner(vec2 p,vec2 T){ivec2 b=ivec2(floor(p/T.x-.5));vec4 best=vec4(0.);float q=1.;
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 c=tussockCell(b+ivec2(i,j),T);float d=distance(p,c.xy)/c.z;if(d<q){q=d;best=c;}}
 return best;}
float tussockKeep(float d,vec4 F,float h){return (1.-smoothstep(F.y,F.z,d))*smoothstep(0.,${gg(THIN.band)},(1.-(1.-F.w)*smoothstep(F.x,F.y,d))*${gg(1 + THIN.band)}-h);}
float tussockPaint(vec2 p,vec2 T,vec2 focus,vec4 F){ivec2 b=ivec2(floor(p/T.x-.5));float a=0.;
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 c=tussockCell(b+ivec2(i,j),T);float rp=${gg(TUSSOCK.gather)}*c.z+${gg(TUSSOCK.pad)};
  a=max(a,(1.-smoothstep(${gg(TUSSOCK.soft)}*rp,rp,distance(p,c.xy)))*(${gg(1 - TUSSOCK.vary)}+${gg(TUSSOCK.vary)}*fract(c.w*${gg(TUSSOCK.toneStep)}))*(1.-tussockKeep(distance(c.xy,focus),F,c.w)));}
 return a;}`;
// The vec2 T a kind's tussocks are written with.
export const tussockT = k => `vec2(${gg(k.clump)},${gg(tussockRadius(k))})`;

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
// only: not a free camera's (vegetation.js).
//
// THE LANE SHORTENS, IT DOES NOT BARE (p7, 30 November 2026). Shrinking a
// patch whole to 20% took its footprint with its height, so wherever a stand
// stood in the lane the paint showed through as a lighter stripe from the
// camera to the ball (Florida, Lowcountry, Hawaii, p6). The carpet's patches
// now keep their footprint in the lane, each blade lowered toward its own
// root, and stand no taller there than the line from the camera's eye to the
// ball's top allows: `sight` of that line's height `lean` metres nearer the
// ball (a blade's tip leans up to about that far), and never less than
// `height`, about the lawn's own (`carpetClearAt`; the ball's own patch,
// `ball`, still shrinks whole). Lowering the whole lane to the lawn's height
// (p7's first round) still read as a stripe on Lowcountry's knee-high
// bluestem; only the last few metres before the ball need it. `keep` is the
// colonies' lane, which still shrinks each blade toward its root. PLACED:
// height .14 (the lawn's nominal), sight .75, lean .4.
export const CLEAR = {
 ball: {clear: [.12, .3], keep: .45, from: .35, to: 1},
 lane: {from: .6, to: 1.6, keep: .2, reach: 40, height: .14, sight: .75, lean: .4},
 aim: {from: .35, to: .9, keep: .35, length: 30, end: 5, behind: .5},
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
// 0..1, the share of its height a patch rooted at (x, y, z) keeps. `ball` is
// {x, y, z, lane}: lane 0 turns the camera's lane off (no ball shown, or the
// camera following a ball in flight). `aim` is a unit {x, z}, or {0, 0} for none.
export function clearAt(x, y, z, cam, ball, aim) {
 const C = CLEAR;
 const db = Math.hypot(x - ball.x, y - ball.y, z - ball.z);
 const fb = smooth(C.ball.clear[0], C.ball.clear[1], db) * (C.ball.keep + (1 - C.ball.keep) * smooth(C.ball.from, C.ball.to, db));
 let fl = 1;
 if (ball.lane > 0) {
  const vx = ball.x - cam.x, vz = ball.z - cam.z, t = Math.min(1, Math.max(0, ((x - cam.x) * vx + (z - cam.z) * vz) / Math.max(vx * vx + vz * vz, 1e-4)));
  fl = C.lane.keep + (1 - C.lane.keep) * smooth(C.lane.from, C.lane.to, Math.hypot(x - cam.x - vx * t, z - cam.z - vz * t));
 }
 const dx = x - ball.x, dz = z - ball.z, s = dx * aim.x + dz * aim.z, on = aim.x * aim.x + aim.z * aim.z;
 const inside = smooth(-C.aim.behind, 0, s) * (1 - smooth(C.aim.length - C.aim.end, C.aim.length, s)) * on;
 const fa = 1 + (C.aim.keep + (1 - C.aim.keep) * smooth(C.aim.from, C.aim.to, Math.hypot(dx - aim.x * s, dz - aim.z * s)) - 1) * inside;
 return Math.min(fb, fl, fa);
}
// 0..1, how far into the camera's lane a spot stands (1 on its line).
export function laneAt(x, z, cam, ball) {
 if (!(ball.lane > 0)) return 0;
 const vx = ball.x - cam.x, vz = ball.z - cam.z, t = Math.min(1, Math.max(0, ((x - cam.x) * vx + (z - cam.z) * vz) / Math.max(vx * vx + vz * vz, 1e-4)));
 return 1 - smooth(CLEAR.lane.from, CLEAR.lane.to, Math.hypot(x - cam.x - vx * t, z - cam.z - vz * t));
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
// A carpet patch `h` metres tall rooted at (x, y, z): `whole` the share it
// shrinks to whole (the ball's patch and the aim; not the lane), `height` the
// further share of its height it keeps in the lane, each blade toward its own
// root (its footprint whole): no taller than `laneCap` on the lane's line.
export function carpetClearAt(x, y, z, h, cam, ball, aim) {
 const whole = clearAt(x, y, z, cam, {...ball, lane: 0}, aim), lane = laneAt(x, z, cam, ball);
 return {whole, height: 1 + (Math.min(1, laneCap(x, z, cam, ball) / Math.max(h, 1e-3)) - 1) * lane};
}
// The same, as GLSL for the carpet's vertex shader: `floorClear` is the
// ball's xyz and the lane switch, `floorAim` the aim's unit xz (renderer.js).
const g = n => n.toFixed(3);
export const CLEAR_GLSL = `float floorClearAt(vec3 p,vec3 cam,vec4 ball,vec2 aim){
 float db=distance(p,ball.xyz),fb=smoothstep(${g(CLEAR.ball.clear[0])},${g(CLEAR.ball.clear[1])},db)*(${g(CLEAR.ball.keep)}+${g(1 - CLEAR.ball.keep)}*smoothstep(${g(CLEAR.ball.from)},${g(CLEAR.ball.to)},db));
 vec2 v=ball.xz-cam.xz;float t=clamp(dot(p.xz-cam.xz,v)/max(dot(v,v),1e-4),0.,1.);
 float fl=mix(1.,${g(CLEAR.lane.keep)}+${g(1 - CLEAR.lane.keep)}*smoothstep(${g(CLEAR.lane.from)},${g(CLEAR.lane.to)},length(p.xz-cam.xz-v*t)),step(.5,ball.w));
 vec2 d=p.xz-ball.xz;float s=dot(d,aim);
 float inside=smoothstep(${g(-CLEAR.aim.behind)},0.,s)*(1.-smoothstep(${g(CLEAR.aim.length - CLEAR.aim.end)},${g(CLEAR.aim.length)},s))*dot(aim,aim);
 float fa=mix(1.,${g(CLEAR.aim.keep)}+${g(1 - CLEAR.aim.keep)}*smoothstep(${g(CLEAR.aim.from)},${g(CLEAR.aim.to)},length(d-aim*s)),inside);
 return min(fb,min(fl,fa));
}
float floorLaneAt(vec3 p,vec3 cam,vec4 ball){
 vec2 v=ball.xz-cam.xz;float t=clamp(dot(p.xz-cam.xz,v)/max(dot(v,v),1e-4),0.,1.);
 return (1.-smoothstep(${g(CLEAR.lane.from)},${g(CLEAR.lane.to)},length(p.xz-cam.xz-v*t)))*step(.5,ball.w);
}
float floorLaneHeight(vec3 p,vec3 cam,vec4 ball,float h){
 vec2 v=ball.xz-cam.xz;float L=length(v),t=clamp(dot(p.xz-cam.xz,v)/max(L*L,1e-4),0.,1.);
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
export function patchBudget(floor, tier) {
 const tiles = (2 * tier.range + 1) ** 2, instances = tiles * Math.round(tileCandidates(floor, tier) * Math.min(1, tier.density));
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
