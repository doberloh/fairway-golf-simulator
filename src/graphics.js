// Device-local rendering preferences.
//
// Deliberately kept out of the course settings and the save record. A quality
// tier belongs to the machine you are playing on, not to the course: putting it
// in courseSettings would stamp your GPU into every saved course, and
// GENERATOR_VERSION would then treat a tier change as a different landscape.
// Nothing here may ever affect world.height, hazards or any played surface --
// these are display knobs only, so two players on different tiers play the
// identical course.
import {cleanTextSize} from './ui-scale.js';
const KEY = 'fairway-graphics-v1';

export const QUALITY = ['low', 'medium', 'high', 'ultra'];
// 0 means uncapped, which in practice means the display's own refresh rate.
export const FRAME_CAPS = [0, 30, 60, 120, 144];

// THE PHONE TIER (branch phone-performance, 14 November 2026; the owner: "I
// would still like to target 45-60fps on an iPhone. We might need to hide
// graphics options entirely from phone users"). Not one of QUALITY: a phone
// starts on it every time the game opens (main.js, `isPhoneDevice`), its
// picker offers it first, and no other machine is offered it.
export const PHONE = 'phone';
// A phone's frame cap every time the game opens (main.js `phoneDevice`): 30,
// one of FRAME_CAPS. Apple: "stay at 30 frames per second if you cannot
// sustain 60 for ten minutes or more" (WWDC18 612; RESEARCH).
export const PHONE_FRAME_CAP = 30;
// A phone, from what the browser says it is: an iPhone or iPod, or Android
// with "Mobile" (an Android tablet leaves it out). An iPad is not a phone: it
// says it is a Mac and keeps the four tiers (PLACED). Read once at boot, never
// from the screen's size, so turning the phone over never changes the tier.
export function isPhoneDevice(nav = globalThis.navigator) {
 const ua = String(nav?.userAgent ?? '');
 return /iPhone|iPod/.test(ua) || /Android/.test(ua) && /Mobile/.test(ua);
}

export const QUALITY_LABELS = {
 phone: 'Phone · made for this phone',
 low: 'Low · older laptops and integrated graphics',
 medium: 'Medium · the balanced default',
 high: 'High · discrete GPU',
 ultra: 'Ultra · everything, for a card with room to spare',
};

// Medium began as exactly what the renderer did before tiers existed, every
// number the literal that used to be hardcoded. It has since moved where that
// look was broken -- the trees' shadow offset, 16 October --
// so change it for a fault on screen, never for taste: it is the default.
export const TIERS = {
 // LOW IS FOR A MACHINE WITH NO GRAPHICS CARD, so it spends where a weak
 // device actually loses time: pixels and shadow-map fill. Measured on this
 // renderer, dropping the pixel ratio from 2 to 1 gave back 26% of the frame.
 // Below 1 the renderer draws smaller than the display and upscales, which is
 // what phone games have always done and the only fill lever left once the
 // ratio is already 1.
 //
 // What it deliberately does NOT do is thin the planting. A tier may not
 // change a played surface and trunks are collidable, so two players on
 // different tiers must hit the same trees. A tier-driven draw distance (draw
 // fewer, collide with all) was the remaining lever; the owner closed it as
 // won't do on 30 September, on the look, and reopened it for Low only on 9
 // November: "Medium should still show all trees. Low can draw less trees but
 // only if we can ensure that we draw all of the trees for the hole we are on
 // at a minimum." Medium and up draw every tree; Low may skip far ones, never
 // one of the hole being played. So may Phone (the owner, 14 November 2026,
 // of phones: "maybe we only render things in the hole we are on?"; PHONE,
 // above). Every tier collides with all of them.
 low: {
  pixelRatio: .75,
  // (Until the surroundings rework Low and Medium drew the far woods as grove
  // domes only, `farWoods: 'groves'`; no tier draws domes now -- `surround`.)
  // THE FAR GROUND'S FINENESS (landscape-edge.js RING_DETAIL; the surroundings
  // rework): Low's rings grow 6% a time, about 30,000 triangles to the horizon
  // (it drew 13,000 until the rework); Medium's 3.5%, about 90,000; High and
  // Ultra take the full ring, 2%, about 190,000. PLACED, then measured.
  farGround: {grow: 1.06},
  // THE SURROUNDINGS' TREES (surround.js SURROUND_TREES, far-trees.js): how far
  // past the property line the real models run (`near`), how far the pictures
  // of them run (`reach`), how fast they thin (`fall`) and how many pixels
  // high each picture is taken (`cell`). Low: 60 m, 1.5 km (its fog closes at
  // 3.5), 128 px. PLACED, then measured.
  surround: {near: 60, reach: 1500, fall: 1200, cell: 128, nearMax: 0, most: 30000},
  shadow: {size: 512, radius: 1},
  fog: {near: 900, far: 3500, overviewNear: 3000, overviewFar: 10000},
  grass: .35,
  foliage: .55,
  // Sixteen is free on a real card and is not free without one.
  anisotropy: 2,
  // Shadow frustum around the camera, in metres. Smaller is crisper but covers
  // less ground; a fragment outside it is simply lit.
  shadowSpan: {half: 140, top: 190, bottom: -120, far: 700},
  // THE NORMAL OFFSET GOES WITH THE TEXEL. A 512 map over this span is about
  // 0.6 m a texel, and an offset smaller than a texel lets every crown shade
  // itself in stripes -- the "mangled" trees of 16 October (RESEARCH.md
  // *Low and Medium trees: striped crowns and shards*). 0.7 m is just over a
  // texel. It only moves where a fragment looks itself up, so it costs nothing;
  // the price is shadows a metre or two shorter at a low sun. `flood` is the
  // floodlights' own: their small maps cover a few dozen metres, and an offset
  // sized for the sun's map would lift their shadows off the trunks.
  shadowBias: {normal: .7, constant: -.0002, flood: .15},
  // Cascades off: one shadow frustum that follows the camera, so ground beyond
  // it is simply lit. Medium has always worked this way.
  cascades: 0, shadowFar: 0, overviewShadowFar: 0,
  // NO thinned shadow trees (instance-cull.js). The single map covers the
  // trees beside the player, and a crown shades ITSELF from it: shaded by a
  // thinned twin whose grown sprays do not sit where the drawn ones do, every
  // near crown went visibly darker (28 September screenshots, RESEARCH.md
  // *Only the trees a shadow map can reach*). A caster standing in for a
  // receiver has to be the same shape.
  thinShadowsFrom: Infinity,
  // Crowns smaller than 15% of the screen's height are drawn as their thinned
  // twins (instance-cull.js) -- ONLY THE GROWN TREES, which have a twin worth
  // drawing (TWIN_MIN_TRIANGLES). On Redwood that is trees past ~600 m: from
  // the edge tee 43% of crowns, 3.15 -> 2.62 ms graphics for ~52 more draw
  // calls; from mid-course tees nothing. Until 16 October the cartoon crowns
  // were thinned too -- 84-93% of every crown past 60 m on the other biomes,
  // each torn into floating shards to save 48 triangles. RESEARCH.md
  // *Distant crowns drawn thinned* and *Low and Medium trees: striped crowns
  // and shards*.
  farTrees: .15,
  // The painted trees' shipped twins (the cartoon overhaul): below 30% of the
  // screen's height, a 15 m tree from about 55 m. The overhaul's stands put
  // thousands of crowns in view, all solid, so none can be left out; swapping
  // at 30% rather than 15% measured 10-17% of a Low frame on Autumn
  // (history/CARTOON_OVERHAUL.md *Frame rate*). PLACED.
  farPainted: .3,
  // The ground drawn coarser with distance (ground-lod.js; the frame-rate goal,
  // 9 November 2026): the most a square may stand off the ground the ball
  // meets, in pixels -- Low and Medium may look different (the owner). PLACED.
  groundTolerance: 4,
  // LOW DRAWS FEWER TREES, NEVER THE HOLE'S (the owner, 9 November 2026;
  // low-trees.js has the rule and its PLACED distances; instance-cull.js
  // draws it). Medium and up draw every tree; Phone draws as Low does.
  thinTrees: true,
  // A quarter of a stand's understory, for a laptop with no graphics card. PLACED.
  understory: .25,
  // How far the long grass between the holes is drawn, in metres; it sinks
  // into the ground over the last 40% (vegetation.js addLongGrass, the
  // frame-rate pass: Links drew 77,000 clumps out to the horizon). PLACED.
  longGrassReach: 90,
  // THE CARPET ROUND THE CAMERA (floor.js; Fairway 1.0, piece 1), on the
  // landscapes with a `carpet` record: 16 m tiles, `range` each way, shrinking
  // into the paint over `fade` metres from the camera, `density` the share of
  // each tile's grid of patches grown (at most all of them). Every tier's ring
  // reaches its fade's end from anywhere in the camera's tile
  // (tests/floor.test.mjs). PLACED, to be measured: Low three quarters.
  // (The carpet's end, 30 November 2026: the regular rough's light and dark
  // eases to the paint's from .3 to .75 of the fade's end, floor.js EASE,
  // before this fade shrinks its blades away. A shrink from 12 m was tried
  // first, round 1: on ground falling away from a low eye it still ended in a
  // line.)
  floor: {tile: 16, range: 2, fade: [20, 32], density: .75},
  godRays: 0,
  clouds: 0,
  mist: 0,
  // HOW MANY FLOODLIGHTS CAST SHADOWS, the lamps nearest the shot.
  //
  // Bounded by texture units, not frame time. Every shadow-casting spot light
  // costs a texture sampler in EVERY lit fragment shader, and WebGL guarantees
  // sixteen. Until 30 September the ground alone used 13 of them (15 with the
  // three cascades of High and Ultra), so on High one caster linked and TWO did
  // not -- a program that fails to link does not draw, and the ground itself
  // disappeared. Packing four of the ground's per-hole tables into one
  // (HOLE_ATLAS, ground.js) freed three: measured, Low and Medium now link six
  // casters and fail at seven; High and Ultra four, failing at five.
  //
  // ONE UNIT IS KEPT SPARE on every tier: five here, three on High and Ultra.
  // At the limit, the next texture anyone adds to the ground shader would make
  // the ground vanish at night with the lights on -- the failure this already
  // shipped once. The `floodlit-night` smoke journey turns a link failure into a
  // red build rather than a missing course.
  //
  // Frame time was never the constraint: six casters at 512 measured 8.3 ms
  // against 8.4 in daylight, and they are now redrawn only when a lamp moves or
  // the view does (renderer.js, FLOOD_SHADOW_EVERY), not every frame. The switch
  // in Graphics turns them off on any tier.
  floodShadows: 5,
  bloom: 0,
  // Smaller, not off. Measured: switching reflections off does not stop the
  // reflection pass -- the same 210 draws happen either way -- so the buffer
  // size is the only part of it a tier can currently reach. See TODO.
  reflection: 256,
  // Trees in still water (water-mirror.js): an extra small render a frame.
  mirrorTwins: false,
 },
 // PHONE (branch phone-performance; docs/RESEARCH.md *The first figures from a
 // real phone*). Measure this device on the owner's iPhone, Redwood Coast on
 // Medium, 14 November 2026: from the tee every tree and plant off saved 57% of
 // a frame's work and 309 of 356 draws; not redrawing the shadow map 51% (the
 // map draws every tree whole a second time: 8 of the frame's 17.7 million
 // triangles); the course's ground 23% (38% from 250 m up); the far ground and
 // far trees nothing; fewer pixels nothing measurable. So the first Phone tier
 // spends on geometry, not pixels:
 //   - Low's rule for trees: every tree of the hole being played and round the
 //     ball, fewer and fewer further off (low-trees.js) -- the owner's "only
 //     render things in the hole we are on", which an endless hole already is;
 //   - the shadow map cast by the trees' far twins (`thinShadowsFrom: 0`): a
 //     painted crown never receives the shadow map (PROJECT_HANDOFF *A PAINTED
 //     CROWN*), so the reason Low and Medium keep twins out of their one map,
 //     crowns shading themselves from another shape, does not reach it;
 //   - the shadow map redrawn every fourth frame, or at once when the camera
 //     has moved two metres (renderer.js, `shadowEvery`);
 //   - the ground drawn coarser with distance (`groundSquares`, ground-lod.js),
 //     six drawn pixels off the ball's ground at most. The second run (the
 //     same course on this tier, 15 November) found it had never happened: the
 //     squares were only built for a ground of 4 million triangles or more, so
 //     a generated course's 2.4 million were drawn whole every frame and the
 //     tolerance read nothing. On the iPhone's course the squares draw about
 //     0.55 million at the tee and 0.33 million from 250 m up;
 //   - Low's far land, grass and planting under the trees.
 // Medium's pixel ratio, kept: the owner found automatic resolution "a blurry
 // mess". Half the pixels saved 15 to 18% of the work on the second run (the
 // first, already at a quarter of them, could not show it). Every number here
 // PLACED, to be measured on the phone and moved.
 phone: {
  pixelRatio: 1.75,
  farGround: {grow: 1.06},
  surround: {near: 60, reach: 1500, fall: 1200, cell: 128, nearMax: 0, most: 30000},
  shadow: {size: 1024, radius: 1},
  shadowEvery: 4,
  fog: {near: 1300, far: 5500, overviewNear: 4500, overviewFar: 14000},
  grass: .35,
  foliage: .55,
  anisotropy: 4,
  // A 1,024 map over 280 m is about 0.27 m a texel; the offset goes with it
  // (*A SHADOW'S NORMAL OFFSET GOES WITH ITS TEXEL*).
  shadowSpan: {half: 140, top: 190, bottom: -120, far: 700},
  shadowBias: {normal: .4, constant: -.0002, flood: .15},
  cascades: 0, shadowFar: 0, overviewShadowFar: 0,
  thinShadowsFrom: 0,
  // Twice Medium's lines, which it had (the fifth run, below at `nearGrass`).
  farTrees: .3,
  farPainted: .5,
  groundTolerance: 6,
  groundSquares: true,
  // Its ground's own program (ground.js `phoneGround`): the seventh run found
  // the slow state's ground cost in the painting itself (plain paint -33% from
  // 250 m up, no shadow +1%, cues off -3%, the cover and detail textures 0%).
  // First, savings that change no pixel: a bunker too far off to touch a
  // pixel is skipped.
  phoneGround: true,
  // And the ground painted into pictures round the camera and drawn from them
  // by a small program (ground-bake.js; the owner, 15 November 2026): the
  // eighth run found no one part of the painter its cost, the whole program
  // was; plain paint saved 33 to 39% of the sustained frame. A Graphics switch
  // on a phone turns it off (`groundBake` in the saved settings).
  groundBake: true,
  // Trees kept whatever the view only within 15 m of the camera, not 60
  // (instance-cull.js `near`). The third and fourth iPhone runs (15 November):
  // the chip's wait was 43 to 50 of a 48 to 55 ms frame, the trees and plants
  // over half of it, about 180 whole trees held at the tee at some 12,000
  // triangles a crown -- many in the 60 m ring kept behind the camera, which
  // an upright phone's 28-degree view never shows. PLACED: 15 m.
  cullNear: 15,
  // The fifth run (15 November, the 15 m ring): no grass round the camera
  // saved 8% of the tee's work (the heaviest thing held there: 36,536 clumps,
  // 0.8 M triangles), the far versions from twice as near 6%. Both taken, at
  // half the grass and the doubled lines. PLACED: to be read on the phone.
  nearGrass: .5,
  // The carpet (Low says what): one tile each way, nine not twenty-five, half
  // the patches, gone by 16 m. `nearGrass` above stays for the old ring on the
  // other landscapes; the carpet does not multiply by it. PLACED.
  floor: {tile: 16, range: 1, fade: [10, 16], density: .5},
  thinTrees: true,
  // LOW'S RULE, HARDER (the owner, 15 November 2026: "on phone we can
  // massively thin or even get rid of outside gameplay landscape trees"; the
  // painted ground's watch left the trees the largest piece of the slow
  // frame, -49% from 250 m up). The hole's trees and the ball's are kept as
  // Low keeps them (low-trees.js `holeReach`, `ballReach`, untouched);
  // outside them every tree only to 60 m from the camera, thinning to one in
  // twenty by 300 m, with a narrow fade band (a fading tree is drawn, so the
  // band is kept too). In free flight and the hole's flyover Low keeps every
  // tree within 250 m of the camera (`flyReach`): from the flyover's circle,
  // 150 to 350 m out over the next holes' woods, thousands of them -- the
  // flyover's last 20 s fell to 20-23 frames a second in every iPhone watch.
  // The Phone tier keeps 100 m. PLACED, for the owner's eye.
  lowTrees: {nearAll: 60, thinTo: 300, minKeep: .05, fade: .05, flyReach: 100},
  // IN FLIGHT -- the hole's flyover, free flight (renderer.js `cullFlying`):
  // the far versions from a crown a full screen tall, not half (and the
  // other trees from 0.6, not 0.3). The 100 m reach above did not touch the
  // flyover's dip: it skims 34 m over the canopy, and at the iPhone watch's
  // busiest frame 150 crowns under it were drawn whole, 2 M of 4.6 M
  // triangles. PLACED, for the owner's eye.
  flyFarPainted: 1,
  flyFarTrees: .6,
  understory: .25,
  longGrassReach: 90,
  godRays: 0,
  clouds: 0,
  mist: 0,
  floodShadows: 3,
  bloom: 0,
  reflection: 256,
  mirrorTwins: false,
 },
 medium: {
  pixelRatio: 1.75,
  farGround: {grow: 1.035},
  surround: {near: 90, reach: 2500, fall: 2000, cell: 160, nearMax: 0, most: 70000},
  shadow: {size: 2048, radius: 1},
  fog: {near: 1300, far: 5500, overviewNear: 4500, overviewFar: 14000},
  grass: 1,
  foliage: 1,
  anisotropy: 16,
  shadowSpan: {half: 185, top: 250, bottom: -160, far: 900},
  // As low: a 2048 map over this span is about 0.2 m a texel, and .15 left
  // fine stripes on every crown; .35 is the least that cleared them.
  shadowBias: {normal: .35, constant: -.0002, flood: .15},
  cascades: 0, shadowFar: 0, overviewShadowFar: 0,
  // No thinned shadow trees, for the same reason as low.
  thinShadowsFrom: Infinity,
  // As low.
  farTrees: .15,
  // As low, a little later. PLACED.
  farPainted: .25,
  // The ground drawn coarser with distance (ground-lod.js): pixels. PLACED.
  groundTolerance: 3,
  // Half a stand's understory: shrubs a ball passes through, so a share is
  // only a look (vegetation.js). PLACED.
  understory: .5,
  longGrassReach: 130,
  // The carpet (Low says what), every candidate. PLACED.
  floor: {tile: 16, range: 2, fade: [20, 32], density: 1},
  godRays: 0,
  clouds: 0,
  mist: 0,
  floodShadows: 5,
  bloom: 0,
  reflection: 768,
  mirrorTwins: false,
 },
 high: {
  pixelRatio: 2,
  // three removed PCFSoftShadowMap: it warns and silently falls back to hard
  // PCF. Softness now comes from shadow.radius, which the PCF chunk spreads
  // over a Vogel disk. Medium keeps radius 1, which is three's default and
  // exactly the edge it has always had.
  shadow: {size: 4096, radius: 3.5},
  // Fog must reach full density before the landscape's outer ring, which sits
  // 13000 m past the course perimeter -- otherwise the terrain runs out while
  // the air is still clear and the edge of the world shows. 9000 leaves a wide
  // margin while still seeing far past medium's 5500.
  fog: {near: 2800, far: 9000, overviewNear: 6000, overviewFar: 16000},
  // The surroundings' trees (surround.js): pictures to 4 km.
  surround: {reach: 4000, fall: 2800, cell: 192, most: 140000},
  grass: 2,
  foliage: 1.8,
  anisotropy: 16,
  // Four times the texels of medium over the same ground, so the bias that
  // hid medium's acne can come down and contact shadows tighten up.
  shadowSpan: {half: 185, top: 250, bottom: -160, far: 900},
  shadowBias: {normal: .055, constant: -.00008},
  // Three cascades out to 2.5 km, so a tree casts a shadow wherever it stands
  // rather than only inside a 370 m box around the camera.
  cascades: 3, shadowFar: 2500, overviewShadowFar: 0,
  // The first two cascades end 100 m and 500 m from the camera rather than
  // where three's own split puts them (~420 m and ~900 m here): the nearest
  // shadow map covers the player's surroundings instead of a kilometre.
  // GolfView.cascadeSplitter says why, and why not in the overview.
  cascadeSplits: [100, 500],
  // The nearest cascade keeps the whole tree -- it is the one a player stands
  // in -- and the two beyond it shadow from the thinned twins (instance-cull.js).
  thinShadowsFrom: 1,
  // Off. At .1 it saved 0.25 ms from the edge tee and nothing elsewhere, for
  // 167 more draw calls there and 50-60 everywhere -- each far mesh is a draw
  // in the picture and in every cascade. Processor time for no graphics time.
  farTrees: 0,
  // Painted trees below 5% of the screen's height draw their shipped twin
  // (instance-cull.js; a few dozen draw calls, not the grown trees' hundreds). PLACED.
  farPainted: .05,
  // A TREE'S MIDDLE VERSION (the frame-rate pass, 13 November 2026;
  // mesh-assets.js midParts, instance-cull.js). In place of the twin above: a
  // painted tree under `px` of the picture's own pixels tall is drawn as
  // itself at `share` of its triangles. The twin is some 300 triangles, right
  // under about a hundred pixels and lumps above; so the line sat at 5% and
  // nearly every tree in view was the whole 12,000-triangle model. PLACED.
  midTrees: {share: .25, px: 300},
  // The ground drawn coarser with distance (ground-lod.js): pixels. PLACED.
  groundTolerance: 2,
  understory: 1,
  longGrassReach: 190,
  // The carpet as Medium's (Low says what). PLACED.
  floor: {tile: 16, range: 2, fade: [20, 32], density: 1},
  // Shafts are composited additively over the finished frame, so this is how
  // bright they get, not how much of the picture they replace.
  godRays: .85,
  // How much of the sun a painted cloud bank's shade takes at its darkest
  // (cloud-shadows.js; the only cloud shadow since 4 December 2026).
  clouds: .55,
  // Height fog and the dawn sheet. A fragment patch over the fog the scene
  // already had, so this is strength, not a new pass.
  mist: 1,
  // How dark a crease gets where geometry meets geometry.
  floodShadows: 3,
  bloom: 0,
  // The planar reflector is shared by every water body and redrawn each frame,
  // so this is the one knob that costs a whole extra scene render per step up.
  reflection: 1536,
  mirrorTwins: true,
 },
 ultra: {
  pixelRatio: 2,
  // three removed PCFSoftShadowMap: it warns and silently falls back to hard
  // PCF. Softness now comes from shadow.radius, which the PCF chunk spreads
  // over a Vogel disk. Medium keeps radius 1, which is three's default and
  // exactly the edge it has always had.
  // ULTRA'S SHADOWS ARE ITS POINT. It used to be high with a glow on it --
  // bloom, a bigger reflection buffer and overview shadows were the whole
  // difference, and measured they came to nothing: 12.64 ms against high's
  // 12.69. The extra goes into shadow resolution and reach instead.
  //
  // NOT A FOURTH CASCADE, however tempting. Three already spend 15 of the 16
  // texture units the real GPU reports, alongside the toon gradient, the
  // environment map and the ground's own atlases -- which is why floodlight
  // shadows are off on every tier. A fourth would take the last unit or
  // overflow it, and a program that fails to link draws nothing at all.
  // Resolution and distance cost fill and geometry, not samplers.
  shadow: {size: 6144, radius: 4},
  // THE NEAREST CASCADE AT 4096, ITS BLUR KEPT (the frame-rate goal, 22
  // October 2026). The nearest map covers about the first 100 m and is drawn
  // every frame; at 6144 it was the costliest map of the frame, and 4096 gave
  // back 4-7% of it (RESEARCH.md, *Frame time on Ultra*). The blur radius is
  // counted in texels, so it comes down by the same 1.5 to keep each shadow's
  // soft edge the same width on the ground. The far two keep 6144: they are
  // drawn every fourth frame (scheduleCascades) and their texels are what
  // carries a shadow across the far hills.
  nearShadow: {size: 4096, radius: 2.67},
  // Fog must reach full density before the landscape's outer ring, which sits
  // 13000 m past the course perimeter -- otherwise the terrain runs out while
  // the air is still clear and the edge of the world shows. 9000 leaves a wide
  // margin while still seeing far past medium's 5500.
  fog: {near: 2800, far: 9000, overviewNear: 6000, overviewFar: 16000},
  // The surroundings' trees at their fullest: the defaults' reach (5 km), and
  // a 256-pixel picture a tree, since Ultra is looked at closely.
  surround: {cell: 256},
  grass: 2,
  foliage: 1.8,
  anisotropy: 16,
  // Four times the texels of medium over the same ground, so the bias that
  // hid medium's acne can come down and contact shadows tighten up.
  shadowSpan: {half: 185, top: 250, bottom: -160, far: 900},
  shadowBias: {normal: .055, constant: -.00008},
  // Three cascades out to 2.5 km, so a tree casts a shadow wherever it stands
  // rather than only inside a 370 m box around the camera.
  // Three cascades reaching 3.5 km rather than high's 2.5, at half again the
  // texels: the far hills keep their shadows and the near ones sharpen.
  cascades: 3, shadowFar: 3500,
  // As high (on Ultra three's split put the first edge near 590 m).
  cascadeSplits: [100, 500],
  // As high: full trees in the nearest cascade, thinned twins beyond it.
  thinShadowsFrom: 1,
  // Off. Every crown on Ultra is the whole tree -- the owner's standing
  // instruction is that Ultra stays amazing, and the swap bought at most a
  // millisecond, from one kind of tee.
  farTrees: 0,
  // PAINTED TREES (the cartoon overhaul) DO swap on Ultra, set aside from
  // "every crown on Ultra is the whole tree" for the stands: thousands of
  // crowns at once. A twin is the same lobes in the same places, faceted
  // (tools/blender/cartoon.py `far_twin`), drawn only below 3% of the
  // screen's height -- about 30 pixels on 1080 lines. PLACED; docs/CARTOON_OVERHAUL.md
  // *Rules set aside*.
  farPainted: .03,
  // A tree's middle version (High says what and why): finer and from
  // smaller here. PLACED.
  midTrees: {share: .33, px: 200},
  // The ground drawn coarser with distance (ground-lod.js; 9 November 2026):
  // the most a square may stand off the ground the ball meets, in the picture's own
  // pixels (a CSS pixel on a screen at twice its density). PLACED.
  groundTolerance: 2,
  // The whole understory of a stand (vegetation.js `under`).
  understory: 1,
  longGrassReach: 260,
  // The carpet as Medium's (Low says what): every patch of the grid already. PLACED.
  floor: {tile: 16, range: 2, fade: [20, 32], density: 1},
  // Zoomed all the way out the whole course should keep its shadows. The
  // cascades stop at shadowFar to hold resolution up close, but in overview
  // there is no close, so they stretch to cover everything instead.
  overviewShadowFar: 9000,
  // Shafts are composited additively over the finished frame, so this is how
  // bright they get, not how much of the picture they replace.
  godRays: .85,
  // How much of the sun a painted cloud bank's shade takes at its darkest
  // (cloud-shadows.js; the only cloud shadow since 4 December 2026).
  clouds: .55,
  // Height fog and the dawn sheet. A fragment patch over the fog the scene
  // already had, so this is strength, not a new pass.
  mist: 1,
  // How dark a crease gets where geometry meets geometry.
  // Ultra is where the passes that need the frame itself live. Measured
  // together they take high from about 6 ms to 8.3 ms of an 8.33 ms budget at
  // 120 Hz, which is why they are not simply part of high.
  floodShadows: 3,
  bloom: .14,
  // Ferns and fallen sticks on the forest floor round the camera (U6), in the
  // grass tiles: two more draws a tile, and every tier below keeps today's
  // planting. vegetation.js, addNearbyGrass.
  forestFloor: 1,
  // The planar reflector is shared by every water body and redrawn each frame,
  // so this is the one knob that costs a whole extra scene render per step up.
  reflection: 2048,
  mirrorTwins: true,
 },
};

export function tierOf(name) {
 return TIERS[name] || TIERS.medium;
}

// HOW THE GROUND SHOWS ITS SHAPE. Switches, because they are taste as much as
// technique: one player wants the course to look like a photograph and another
// wants to read every roll from the tee.
//
// They are settings rather than tiers because none of them costs anything worth
// measuring -- they are arithmetic on values the shader already has. Nobody
// should have to drop to Low to turn a look off.
//
// `contours` defaults OFF: banding the whole course at a fixed height interval
// is a deliberate, and deliberately artificial, choice. `sheen` is the grass
// sheen (ground.js): lighter where mown turf tips away from you, darker where
// it tips toward you, which is how a real green shows its slopes at any hour.
export const GROUND_CUES = {relief: true, slopeTint: true, contours: false, stripes: true, sheen: true};
export const LOOKS = {patches: 60, haze: 50, wind: 100, shade: 60};

// THE GREEN. A green is the flattest thing on the course by design, so every
// cue that works from slope has the least to work with exactly where a player
// most needs it. Two settings, where there were five:
//
//   definition  how far the green's SHADING normal is tilted beyond the real
//               one (never the geometry -- the ball rolls on the true surface),
//               which feeds the raking light and the grass sheen, and how far
//               the mowing bands bend to follow the surface.
//   bands       how strong the mowing bands are on the green.
//
// REMOVED on 29 September, with their reasons measured (RESEARCH.md, *Reading
// the ground, again*): "sunlight on contours" moved a green by 0.2 of 255 at
// noon -- nothing; "band grain" by 0.9; and "slope darkening" darkened by
// steepness whichever way the ground faced, which reads as dirty patches rather
// than shape. Their keys are simply dropped from a saved record.
export const GREEN_READ = {definition: 50, bands: 40};
// ONE mapping from slider to uniform, so the panel, the renderer and any dev
// switch cannot drift apart. At definition 70 this is lift 3.2 and bend 3.5.
export function greenCues(g) {
 const d = clampPct(g?.greenDefinition, GREEN_READ.definition) / 100;
 return {
  greenLift: d * 4.571,
  greenBend: 1 + d * 3.571,
  greenBandSoft: clampPct(g?.greenBands, GREEN_READ.bands) / 100,
 };
}
const clampPct = (v, fallback) =>
 typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(100, v)) : fallback;

const bool = (v, fallback) => typeof v === 'boolean' ? v : fallback;
// A SAVED RECORD BEATS A NEW DEFAULT, which is right for a preference and wrong
// for a default nobody has deliberately chosen yet. Anyone who has opened the
// graphics panel since the green cues landed has the old numbers written to
// their browser, so a new default would never reach them.
//
// So the green settings carry a generation. Raise it when the chosen defaults
// change and every saved record adopts them ONCE; anything the player sets
// afterwards sticks, because their record is saved at the current generation.
// 5: the ground-readability phase of the cartoon overhaul (26 October 2026)
// folded the seven ground-reading controls into one choice (READINGS below);
// every record adopts Clear once -- Map lines where contour lines were on.
export const GREEN_READ_GEN = 5;
// READING THE GROUND, ONE CHOICE (the owner, 26 October 2026: "too many
// complicated settings"). Seven switches and sliders -- ground shading, slope
// tinting, grass sheen, contour lines, mowing stripes, green definition, green
// mowing bands -- are three settings a player can tell apart:
//   natural  the cues as the owner tuned them through September and October
//   clear    the green's shape shown plainly: definition 85, bands 65, and its
//            sheen allowed further (ground.js `span`)
//   map      clear, with contour lines -- every metre, every 5 cm on a green
// The keys stay in the record and the renderer reads them as before; the
// choice writes them. Clear is the default -- PLACED in the readability rounds
// (history/CARTOON_OVERHAUL.md *Reading the ground*), the owner's to overrule.
export const READINGS = ['natural', 'clear', 'map'];
export const READING_DEFAULT = 'clear';
export const READING_LABELS = {natural: 'Natural', clear: 'Clear', map: 'Map lines'};
export function readingCues(reading) {
 const natural = {...GROUND_CUES, greenDefinition: GREEN_READ.definition, greenBands: GREEN_READ.bands};
 const clear = {...natural, greenDefinition: 85, greenBands: 65};
 return {natural, clear, map: {...clear, contours: true}}[READINGS.includes(reading) ? reading : READING_DEFAULT];
}
const current = g => (g?.greenReadGen ?? 0) >= GREEN_READ_GEN;
// The reading a record is at: its own if current, else adopted once.
const readingOf = g => current(g) && READINGS.includes(g?.groundReading) ? g.groundReading : g?.contours === true ? 'map' : READING_DEFAULT;
const greenValue = (g, key, fallback) => current(g) ? clampPct(g?.[key], fallback) : readingCues(readingOf(g))[key];
const cueValue = (g, key) => current(g) ? bool(g?.[key], readingCues(readingOf(g))[key]) : readingCues(readingOf(g))[key];
const clean = g => ({
 greenReadGen: GREEN_READ_GEN,
 groundReading: readingOf(g),
 quality: QUALITY.includes(g?.quality) || g?.quality === PHONE ? g.quality : 'medium',
 frameCap: FRAME_CAPS.includes(g?.frameCap) ? g.frameCap : 0,
 relief: cueValue(g, 'relief'),
 slopeTint: cueValue(g, 'slopeTint'),
 contours: cueValue(g, 'contours'),
 stripes: cueValue(g, 'stripes'),
 sheen: cueValue(g, 'sheen'),
 terrainShadows: bool(g?.terrainShadows, true),
 // The Phone tier's painted ground (ground-bake.js), on unless turned off; no
 // other tier reads it.
 groundBake: bool(g?.groundBake, true),
 reflections: bool(g?.reflections, true),
 // AUTOMATIC RESOLUTION (F4, auto-resolution.js): on by default, because the
 // player who needs it most -- on a phone, or a laptop with no graphics card --
 // is the one least likely to go looking for it. A switch at every tier, for
 // anyone who would rather have a steady picture than a steady frame rate.
 autoResolution: bool(g?.autoResolution, true),
 // TEXT SIZE (ui-scale.js): 'auto' -- 100% at a desk, sized from the bay in
 // simulator mode -- or a percentage the player chose, 75-200.
 textSize: cleanTextSize(g?.textSize),
 // Shadows from the floodlights' nearest lamps (renderer.js, setFloodShadows).
 // On by default: they cost nothing per frame, and a floodlit course whose
 // lights throw no shadows looks unfinished.
 floodlightShadows: bool(g?.floodlightShadows, true),
 // Flagsticks drawn larger with distance so they never vanish (renderer.js,
 // FLAGSTICKS STAY VISIBLE FROM ANYWHERE). OFF by default (the owner, 14
 // October 2026, the day after it shipped always on): flagsticks are drawn
 // exactly to size unless the player asks for the help. No record saved before
 // the switch carries the key, so everyone starts off. Drawing only: the ball
 // hits the real stick either way.
 distantFlags: bool(g?.distantFlags, false),
 greenDefinition: greenValue(g, 'greenDefinition', GREEN_READ.definition),
 greenBands: greenValue(g, 'greenBands', GREEN_READ.bands),
 // LOOKS (U items in TODO): taste, not performance, so they stay on at every
 // tier the tier allows them. Defaults are the settings the before/after report
 // was judged at.
 // Turf colour variation and the shade under trees left the panel in the
 // readability phase (fewer settings): fixed at the values they were judged
 // at. Haze and wind stay -- wind for anyone motion bothers.
 patches: LOOKS.patches,
 haze: clampPct(g?.haze, LOOKS.haze),
 wind: clampPct(g?.wind, LOOKS.wind),
 shade: LOOKS.shade,
});


// A MACHINE WITH NO GRAPHICS CARD (the US landscapes goal's profile, 3
// November 2026: on SwiftShader the Medium tier crashed its page, twice; Low
// ran). WebGL there is a software renderer -- SwiftShader, llvmpipe or
// softpipe (Mesa), Windows' Microsoft Basic Render Driver -- and its name says
// so. Such a machine starts on Low unless its player has chosen a tier
// (main.js); a choice is always kept.
export const isSoftwareRenderer = name => /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name || '');
// Whether the player has ever saved graphics settings (a chosen tier).
export function hasSavedGraphics() {
 try { return localStorage.getItem(KEY) !== null; } catch { return false; }
}
export function loadGraphics() {
 try {
  return clean(JSON.parse(localStorage.getItem(KEY) || 'null'));
 } catch {
  return clean(null);
 }
}

export function saveGraphics(graphics) {
 const next = clean(graphics);
 try {
  localStorage.setItem(KEY, JSON.stringify(next));
 } catch {}
 return next;
}

// Only grass density and foliage detail are baked into the scene graph, so only
// those two force the course to be rebuilt when the tier changes. Everything
// else is applied live.
export function needsRebuild(a, b) {
 const x = tierOf(a), y = tierOf(b);
 if ((x.godRays > 0) !== (y.godRays > 0)) return true;
 if ((x.clouds > 0) !== (y.clouds > 0)) return true;
 if ((x.mist > 0) !== (y.mist > 0)) return true;
 if ((x.bloom > 0) !== (y.bloom > 0)) return true;
 if (x.reflection !== y.reflection) return true;
 if (!!x.mirrorTwins !== !!y.mirrorTwins) return true;
 // Cascades are built with the course and register themselves against every
 // material in it, so turning them on or off needs the scene built again.
 // The thinned twins -- shadow and far -- are made with the course, for the tiers that use them.
 return x.grass !== y.grass || x.foliage !== y.foliage || x.cascades !== y.cascades || (x.forestFloor ?? 0) !== (y.forestFloor ?? 0) ||
  (x.thinShadowsFrom ?? Infinity) !== (y.thinShadowsFrom ?? Infinity) || (x.farTrees ?? 0) !== (y.farTrees ?? 0) ||
  (x.farPainted ?? 0) !== (y.farPainted ?? 0) || JSON.stringify(x.midTrees ?? 0) !== JSON.stringify(y.midTrees ?? 0) || (x.understory ?? 1) !== (y.understory ?? 1) ||
  (x.longGrassReach ?? 0) !== (y.longGrassReach ?? 0) || JSON.stringify(x.floor ?? 0) !== JSON.stringify(y.floor ?? 0) ||
  (x.farGround?.grow ?? 0) !== (y.farGround?.grow ?? 0) || JSON.stringify(x.surround ?? 0) !== JSON.stringify(y.surround ?? 0) ||
  !!x.thinTrees !== !!y.thinTrees;
}
