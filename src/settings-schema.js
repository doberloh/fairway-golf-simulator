// Single source of truth for every generated-course setting. Defaults, bounds,
// categories, help text, validation and migration all derive from this list, so
// a new control cannot drift out of step with its validator or its save format.
//
// Two versions, deliberately separate:
//   SCHEMA_VERSION    the shape of a settings object. Renaming, adding or
//                     removing a control bumps this. Migrated silently.
//   GENERATOR_VERSION the behaviour of the generator. Any change that moves
//                     ground for a given seed bumps this. It CANNOT be
//                     migrated: the same settings simply build different
//                     terrain afterwards, so a mismatch is put to the player
//                     rather than applied behind their back.
//   (ARCHITECT_VERSION, the Architect designer's own number, went with the
//   designer on 2 November 2026: the owner. Its history is kept below.)
import {normaliseDrawing,DRAWING_MAX_LENGTH} from './layout-drawing.js';// pure, and imports nothing itself
export const SCHEMA_VERSION=54;
// 54: `layoutDrawing`, the course layout drawing (piece 6, part 6, step 1), in place of `footprint`,
//     the ready-made shape, which no generator code had read since generator 128 (every landscape
//     land first). A drawing is a short string, '' (none) by default (layout-drawing.js); a bad one
//     is stored as ''. A save or code from before drops `footprint` (MIGRATIONS[53]) and builds the
//     same course. `randomSettings` still takes and throws away the shape's draw, so every roll
//     stays as it was. No GENERATOR_VERSION moved: the finder does not read the drawing yet.
// 53: `difficulty`, Course difficulty, five steps (piece 6, part 5; the owner's names): Beginner,
//     Casual, Standard (the default), Tough, Championship. Standard is today's course to the bit
//     (difficulty.js hands its settings back untouched), so no GENERATOR_VERSION moved. A save from
//     before takes Standard (MIGRATIONS[52]; tests/settings-schema.test.mjs loads one).
// 52: `woodsSetback`, how near the woods set by the land may come to a hole (piece 6, part 2; the
//     owner asked for a generation setting for it, 9 December 2026). The nearest an uncut stand
//     tree may stand to play, 25 m by default, which is stands.js `STAND_FIELD.clearMin`, so a
//     course at the default is generator 131's to the tree. Bounds 15 to 80 m, step 5: PLACED. A
//     save from before takes the default (MIGRATIONS[51]; tests/settings-schema.test.mjs loads one).
// 51: `roughBorder`, a generation switch, off by default (piece 6; the owner, the night of 7 to 8
//     December 2026: "Maybe it would be best if we also gave it a setting in the generator"; "we
//     should not interrupt it at default settings"): on keeps a band of plain rough along every
//     hole, as at generator 122. A save from before takes the default, off (MIGRATIONS[50];
//     tests/settings-schema.test.mjs loads one).
// 50: `season` leaves the course and becomes the ROUND'S, and winter and
//     'today' (the date's season) go (piece 2; the owner, 5 December 2026:
//     "please make the default season summer for everything. Not 'current
//     season'. ... remove winter entirely and just keep the three seasons";
//     "Can we make season a weather setting when you are setting up the
//     round?"). A play key now (`PLAY_KEYS`), out of `SETTINGS`,
//     `DEFAULT_COURSE`, the Course studio, the builder's Generate door,
//     course codes and saved courses. Spring, summer or autumn; anything else
//     is summer (seasons.js `roundSeason`). No ground moved: nothing in
//     generation read it. A save from before keeps spring or autumn and turns
//     anything else to summer (MIGRATIONS[49]); a course or a code from before
//     loses it (course-library.js `courseSettings`); a record that skips
//     migration is set right by `validateSettings` (tests/settings-schema.test.mjs).
// 49: `wind` and `windDirection` leave the course and become the ROUND'S (piece
//     2, step C6; the owner, 5 December 2026: "wind should be decoupled from
//     the course it should be a round setting no wind -> light -> medium ->
//     strong"; "A new direction each round"). They are play keys now
//     (`PLAY_KEYS`), out of `SETTINGS`, `DEFAULT_COURSE`, the world's key,
//     course codes and saved courses; a round mints its bearing when it is
//     made (stroke-wind.js `roundWind`). No ground moved: nothing in
//     generation read either. A save from before keeps its two numbers as its
//     round's (MIGRATIONS[48]); a course or a code from before loses them
//     (course-library.js `courseSettings`) (tests/settings-schema.test.mjs).
// 17: the landscapes renamed for the regions of the USA (the owner, 2 November
//     2026: "Lets change all of the base biomes names to match what they would
//     be called under this new plan"). `biome`'s options take their new keys
//     -- pnw puget, desert sonoran, mountain rockies, midwest heartland, island
//     keys, autumn newengland, lakeshore lakedunes; redwood and links keep
//     theirs -- and a save on an old key opens on its new one
//     (regions.js OLD_KEYS; tests/settings-schema.test.mjs).
// 16: Architect removed (the owner, 2 November 2026: "Architect mode needs to
//     be removed. We are going to use the new builder and have real humans do
//     the work"). `designer`, `archStyle`, `archClub`, `archAge` and
//     `archStory` go; a save that carried them opens as the generator's
//     course of the same seed (tests/settings-schema.test.mjs).
// 15: Haunted Hollow removed (the owner, 2 November 2026: the US landscapes
//     goal). `biome` loses an option; a save on it opens on Autumn.
// 14: `archHand` removed (the owner, 31 October 2026: "leave those tools for
//     the architect to use"). The studio's Hand tools are gone; the architect
//     still lays its own hand-made signatures from the seed. A save that
//     carried hand-shaped features drops them.
// 13: `archHand`, the Architect's hand-shaped features (hand-tools.js; the
//     owner's review, 30 October 2026) -- a list, the schema's first. A save
//     from before has none and takes the default, an empty list.
// 12: `designer` (Classic or Architect) and the Architect's four dials --
//     `archStyle`, `archClub`, `archAge`, `archStory`. A save from before has
//     none, takes the defaults, and so is Classic, exactly as it was built.
// 2: pond shelves that overlap now settle to one shared level. Ponds on sloping
//    ground previously sank metres below their own banks, so terrain around
//    water moved for every seed.
// 3: houses gained varied forms that draw from the same seeded stream, moving
//    their siting, and pond shelves follow the pond's own oval instead of a
//    circle, so they no longer bulldoze the ground around an elongated pond.
// 4: footbridges removed. Walking routes cross channels on the ground again, so
//    contact height and surface are read straight off the terrain everywhere.
// 8: `greenShape` and `bunkerShape` added -- how far a green or a bunker
//    departs from an oval.
// 7: `greenTrees` added -- how close planting comes around a green, with
//    the approach side kept open at every setting.
// 6: `fairwayFeature` added -- how often a hole gets a specimen tree or a
//    cluster of stones standing in its own short grass.
// 5: channels are trimmed to the run they can hold within MAX_CUT and faded at
//    a trimmed end instead of being trenched across the map; tee pads terrace
//    against the shaped field on a relief-adaptive ramp; the fairway always
//    starts past the back tee; pond shelf margins scale with the pond.
// 6: tee pads gained a mown collar. Trees and houses site themselves off the
//    classified surface, so both step back from a tee that now reads as
//    maintained ground rather than rough.
// 7: par threes trade their full fairway for a short approach in front of the
//    green, no wider than the green and no longer than the last 45% of the
//    hole, and every par-three bunker is greenside. Mown turf now starts at
//    mowStart; fairwayStart still anchors hazards, so par threes keep them.
// 8: links loses its pines. True linksland is effectively treeless -- salt
//    spray and wind keep trees off it -- so the 12% pine share moved to gorse,
//    heather and low scrub, and the stunting hack that shrank links pines to
//    40% height went with it.
// 9: houses are built at a believable size. They were 10 x 9 m and 5.4 m to the
//    ridge -- a third the height of a median tree, small enough to stand on a
//    tee apron -- and are now about 20 x 16 m and 8.9 m, near half a tree. Their
//    footprint decides where trees may stand and what a ball collides with, so
//    the ground around them moves; siting spacing, corner probes and the slope
//    tolerance all scaled with them.
// 10: pins move by the day and cups are cut to match, so greens and cup sites
//     changed for unchanged seeds. (This entry was missing; recovered from the
//     TODO record of the bump rather than left as a gap in the history.)
// 11: water and the ground around it, in one pass. Ponds, lakes, rivers and
//     creeks are excavated like bunkers instead of rising to meet the land --
//     the surface sits a freeboard below its rim and the bank is cut over a
//     couple of metres, where it used to ramp over fourteen to twenty-four. The
//     ocean instead gained a shaped foreshore and a real beach, which lowers
//     coastal ground up to BEACH_TOP. Island courses carry no inland water at
//     all; channels are trimmed at the shoreline and chosen for crossing the
//     course rather than for length; a pond may now reach into or across a
//     fairway. The shoreline is refined in the ground mesh for the first time.
//     And `nearest` stopped switching its greenside allowance on an exact float
//     equality, which had been tearing the landform past every green in every
//     biome -- so ground moves on EVERY course, not only those with water.
// 12: watercourses are routed by descending the land instead of being drawn
//     across it. A channel was a bearing plus three harmonics -- a sine wave
//     with no reference to the ground -- and terrain entered only afterwards as
//     an excavation budget, so every channel was a trench: a median cut of 2 to
//     9.5 m below the surface along its whole length, reaching 21 m, with water
//     falling 5.4 m over ground that fell 0.7. Now the walk follows the slope,
//     the harmonics bend the heading rather than being the path, and the turn
//     per step is capped so curvature cannot beat the channel's own banks.
//     Median cut is 0.4 to 2.9 m and channels run two to three times longer.
//     Every course with a river or a creek is reshaped.
// 13-21: not written down. The repository's history begins at one squashed
//     commit, so what these were cannot be recovered. The list is the record;
//     bumping the number without adding a line here is how it stopped being one.
// 23: hole length is bounded by par instead of scaled to fit. Lengths were a
//     base per par jittered a quarter either way with no clamp, then every hole
//     multiplied by one factor to hit the course total -- so a hole that
//     jittered long raised the total, lowered the factor and shortened every
//     other hole. At a 7,400-yard target one hole in eight fell outside the
//     USGA's guideline for what may be called that par, and par 5s reached 803
//     yards. Each par has a researched band now and the course length is
//     water-filled inside them. The par MIX is weighted toward a real one
//     rather than drawn flat off the list of combinations that add up, and par
//     order is split across the nines. A hole's line, length and tees moved
//     into `holeLine` in course-plan.js, which also moved the tee draws earlier
//     in the hole's stream so a scorecard can reach them. Every hole on every
//     course changes length, par or both: all eight biome fingerprints moved.
// 24: tee shots got a launch corridor. Planting obeyed one rule -- at least
//     10 m outside a corridor -- which beside a tee is a tree in your face:
//     29 of 648 tee shots (4.5%) had a trunk on the line to the fairway, the
//     close ones 8 to 20 m out. `blocksLaunch` refuses anything standing where
//     the nominal shot would pass through it, judged on HEIGHT rather than a
//     fixed length, aimed along the played line rather than the tee pad's
//     bearing. Six biome fingerprints moved; links and desert did not, their
//     plantings being shrub and cactus.
// 25: boulders became generation output. They were placed by the renderer from
//     an rng the generator never saw, so nothing could collide with one -- a
//     ball flew through a six-metre stone. `world.rocks` now, carrying reach
//     and crown height, and the fingerprint hashes them.
// 26: `fairwayFeature` -- a specimen tree or a cluster of stones standing in a
//     hole's own short grass, sited to leave a route past it.
// 27: planting stopped stepping at the corridor edge and started ramping.
//     `nearest().d` is SIGNED, and near a tee the corridor envelope is far
//     wider than the mown turf, so the old rule banned the whole tee surround:
//     19-50% of course density in the first 20 m. Now 65-105%.
// 28: a combined tee fan replaced three separate wedges, so nothing plants in
//     the view from the back tee, and `greenTrees` opened green surrounds on
//     the back and flanks while keeping the approach clear.
// 30: green and bunker outlines move with two new sliders. Both were a circle
//     with a wobble of a few per cent -- measured, greens ran 1.15 to 1.40
//     widest-over-narrowest and bunkers 1.11 to 2.40, with no outline anywhere
//     turning back on itself. The sliders raise the amplitude AND even out the
//     harmonics. Simply scaling the drawn mix was tried first and looked
//     wrong: it preserved which harmonic dominated, the three-lobed wave leads
//     on 69 of 81 greens, and a three-lobed flower stretched by a green's
//     aspect is two lobes and a shaft.
// 29: the tee ramp scales with the hole's own width instead of being a fixed
//     -20 m. `n.d` grows with the corridor, so a flat floor collapsed at wide
//     settings -- the tee surround fell to 0.03 of course average at a 92 m
//     fairway, worse than before any of this work. Now 0.34 to 0.90 across
//     every biome and the whole width slider.
// 31: rocks are judged as bodies, not as points. A boulder was tested against
//     the launch corridor as a dimensionless point with a ceiling of y+scale,
//     which is not its height -- it is drawn up to 0.9 scale above centre and
//     sunk a quarter of it -- and it never consulted the tee fan at all. Four
//     rocks stood in a tee shot and 41 in the view from the tees across four
//     courses; now zero. Trees gained the same body test on the fan, where 154
//     trunks across 35 courses had a centre just outside it and a trunk inside.
//     A fairway FEATURE on a biome with no tree species fell through to
//     `bio.plants[0]` and grew gorse to canopy height -- a 13 to 29 m bush in
//     the middle of a links fairway. Those become rocks.
// 32: tee boxes. The pad is 7.2 m long rather than 9, its shoulder falls away
//     35% faster directly ahead than it does to the sides or behind, and the
//     siting now staggers against EVERY tee already placed rather than only the
//     one in front. Measured over 945 tees: pairs sitting in line fell from 110
//     to 10, and ground within 40 m of a tee standing above the sight line fell
//     from 8 shots to 2. It did NOT move blind tee shots -- all 25 of those are
//     caused by ground 96 to 190 m out, not by the tee.
// 33: every green has a character. The shape was one recipe for every green --
//     a tilt, three crossing ridges drawn as rounded square waves, a dish and a
//     tier -- so nearly every green had one or two steps, and at a low sun each
//     face lit up across the surface. Each green now draws rolling, tiered,
//     ridged, crowned or bowl from its seed; only tiered greens have a step.
//     The top of the difficulty slider reaches much further: at 100 a green
//     averages 7.2% with 7.2 ft of relief, against 5.4% and 5.6 ft. New settings for
//     raised greens, punchbowl greens and false fronts (SCHEMA_VERSION 9).
// 34: a bunker must sit wholly on its own hole's ground, as a pond already
//     must. The ground shader paints only the owning (nearest) hole's hazards,
//     so a bunker reaching onto a neighbour's ground was dug out but painted and
//     played as that hole's rough -- a grassed-over bowl with a white sliver
//     along a staircase edge, seen behind a green on the website's desert clip.
//     35 of 682 bunkers across the 35 full-tier courses; they are dropped, not
//     moved. Nothing else measured moved: every other bench figure is the same
//     with and without the change.
// 35: nothing may stand in what a tee sees. Bushes were exempt from every tee
//     rule and houses were kept only 28 m from a tee in a circle, so both could
//     stand between the golfer and the landing area (the owner's report).
//     Planting refuses a bush, and siting a house, whose top rises above the
//     line from the eye to the target inside a tee's forward wedge
//     (course.js, blocksView). On 12 planted courses with houses: 232 bushes and
//     4 houses had stood in a tee's view; the bush count fell 2% and houses
//     120 -> 112.
// 36: greens at real size (the owner, 15 October 2026): the green's radius is
//     drawn from 10-15 m instead of 14-21 m (one draw, so no later draw moves).
//     The median putting surface fell from about 12,060 to 6,150 sq ft (the US
//     average is 5,600-5,700); the course re-grows round the smaller greens
//     (full bench: blind tee shots over 1 m 29 -> 35 of about 1,050, tees
//     needing work 32 -> 14, no invariant broken). The green's bumps scale
//     with it (course-plan.js GREEN_REF), so putting slopes are unchanged:
//     median 1.03% before and after, 90th percentile 1.68 -> 1.67%.
// 37: the cartoon overhaul's country between the holes (landforms.js, 25
//     October 2026, branch cartoon-overhaul): every biome but Lakeshore's
//     beach gets a landform recipe -- crags and cliff bands on Mountain,
//     outcrops in the forests, granite ledges in Autumn, mesas and washes in
//     the Desert, marram dunes on Links, prairie in the Midwest, coral on the
//     Island coast, a heather moor in Haunted Hollow -- whose relief rises
//     between the holes and whose ground types (grounds.js: rock, scree,
//     hardpan, waste sand, heather, native grass, coral) play as their own
//     surfaces. Fallen needles and leaves became played ground too, and trees,
//     boulders, props and houses keep to what each ground allows. Every
//     biome's ground moved.
// 38: shared links fairways (the cartoon overhaul, the owner's addendum, 25
//     October 2026): Links fairways are cut 1.3 times as wide, the routing
//     offers each hole a place running beside an earlier one (a back-nine
//     hole beside its front-nine partner first), and where two run side by
//     side within 85 m their fairways widen to meet (course.js
//     shareFairways). Only Links' ground moved.
// 39: uncleared stands (the cartoon overhaul, the owner's addendum, 25
//     October 2026; stands.js): dense forest, bosque or gorse thicket round
//     every property and in patches between the holes, planted from a hashed
//     grid after the open scatter. Every landscape but the Giant Redwood
//     moved: its new trees, the needles and leaves under them, and what
//     anchors to trees (deadfall, Haunted Hollow's toadstools).
// 40: the stands' second round: their edges 15-20 m nearer play, and stand
//     trees 1.2 times as tall and wide as the open scatter's. Every landscape
//     with a stand moved.
// 41: the cartoon desert: the low cacti (teddy-bear cholla, prickly pear,
//     barrel) are a plant of their own (`cholla`, 0.7-1.6 m) instead of
//     being drawn from the saguaros' `cactus`, so the Desert's mix and its
//     bosque's mix changed. Only the Desert moved.
// 42: the brush (tools/blender/cartoon_brush.py): an understory of shrubs
//     and ferns under every stand (`stands.under`, its own hashed grid), and
//     creosote, brittlebush and sagebrush in the open Desert and Mountain
//     mixes. Every landscape with a stand moved but Links (its stand is
//     already gorse).
// 43: Haunted Hollow's pumpkins and toadstools are the cartoon overhaul's
//     own (tools/blender/cartoon_props.py): the prop's model is drawn from
//     three pumpkins rather than one, and every collision radius is the new
//     models' measured half-width (species.js PROP_MODELS). Only Haunted
//     Hollow moved.
// 44: no tree on a cliff's lip and no ground cover on a wall (the polish
//     goal's floating trees): a trunk whose ground falls away by more than
//     15% of its height within a tenth of its height, and a cover on ground
//     steeper than 40 degrees, are not planted. Every landscape moved (its
//     planting; the ground itself is unchanged).
// 45: Mountain's crags (the polish goal): aretes, buttresses and couloirs
//     bend the cliff bands and roughen the faces (landforms.js `jag`), and
//     rock and scree are where the ground is steep rather than on each
//     terrace's riser. Only Mountain moved.
// 46: Links' shared fairways (the polish goal): a join only over a long
//     overlap (140 m), its gaps closed, its edge blurred, tapered to the
//     fairway's own width over 170 m and at its stretch's ends; where two
//     fairways come within 14 m and do not join, a clear strip of rough
//     between them instead of a sliver. Only Links moved.
// 47: Links' shared fairways (the far-landscape goal): a join is decided for
//     the PAIR, from both holes, and taken only where their fairways run
//     alongside for two thirds of their shareable length on average (100 m
//     at least) -- a double fairway, not a crossbar; tapered at the fairway's
//     ends over 36 m (was 100), so an out-and-back pair meets; and a hole
//     routed back beside another is also offered its tee 60 m past
//     the level of the last green (routing.js), so the two fairways lie
//     alongside. Only Links moved.
// 48: Links' shared fairways, round 6 (the far-landscape goal): where a join
//     runs out, the rough between the two fairways keeps half a strip a side
//     until the last quarter of the taper, then closes on a circle's profile
//     -- a tongue with a rounded tip, not a hairline wedge. Only Links moved.
// 49: A green's false front (course-plan.js greenContour) drops only across
//     the green's own width, fading over 12 m beyond each side; it ran the
//     width of the world, so a straight 0.3-0.9 m step crossed the rough
//     beside every false-fronted green (the TODO's "straight step in the
//     fairway's tone"). Putting surfaces unchanged; the ground beside them
//     moved on every landscape.
// 50: The false front's drop starts along an ellipse of the green's own
//     proportions, 74% of the way to its front edge, instead of a straight
//     line across it: the slope tint drew that crease as a straight line
//     (the tone step's round 3). Unchanged on the green's centre line; every
//     landscape's false-fronted greens moved off it.
// 51: Pot bunkers along the seam of each Links shared fairway, up to two a
//     join, on the lower-numbered hole's side (the shared fairways' round 7).
//     Links only.
// 52: The straight tone step, round 5. A hole's side widths read the centre
//     line's slope from points kept inside the hole (in the last half metre
//     the width dropped 1.3 m), and past either end the distance from a hole
//     follows its centre line carried straight on. Both creased the ground
//     along a straight line through every green's end; every landscape moved.
// 53: No seam where two corridors meet, on Classic too (the owner, 31
//     October 2026, after Architect's ARCHITECT_VERSION 20 had it). The
//     relief kept behind a tee fades out over 12 m either side of the line
//     where the nearest hole changes (course.js land, *NO SEAM*); it switched
//     there as a bank, worst a 4 m wall in 3 m at the edge of a lakeshore
//     fairway (HZ-2 hole 5). Every landscape but the island moved, and tees
//     sited on that ground with it.
//     Architect's ground unchanged (it had the fade); its stamp moves with
//     this number.
// 54: Haunted Hollow removed (the owner, 2 November 2026; the US landscapes
//     goal). No other landscape's ground moved (the fingerprints), but an
//     endless run and Surprise me roll their landscape from one fewer, so
//     the same run seed grows other holes.
// 55: Architect removed (the owner, 2 November 2026); its world pieces come
//     to every generated course -- the clubhouse, cart paths and bridges,
//     markings and divots, dressed water, walls, buildings and landmarks,
//     animals (tournament week and people gone) -- so every landscape moved
//     (houses and trees keep off the new pieces). Every path over water is a
//     bridge, the clubhouse's link to the network included; that link stops
//     at the first path it meets, and a join may climb 28% (paths.js
//     JOIN_GRADE). The clubhouse keeps 10 m off the paths (was 3).
// 56: the landscapes' new keys (the US landscapes goal, 2 November 2026;
//     SCHEMA_VERSION 17). The key is part of the seed of the world pieces'
//     streams and of the course name, so the seven renamed landscapes moved
//     (puget, sonoran, rockies, heartland, keys, newengland, lakedunes);
//     Links and Redwood Coast kept their keys and their ground.
// 57: the Pacific pack (the US landscapes goal, step 3): Puget Sound plants
//     madrone, Garry oak, bigleaf maple, Pacific dogwood, vine maple, Oregon
//     grape and Scotch broom among its pines and cedars; Redwood Coast bay
//     laurel, Pacific rhododendron and Douglas iris. Both moved.
// 58: the mountain pack (step 3): the Rockies plant lodgepole pine (in the
//     stands and the open), blue spruce, willow thickets, lupine and
//     columbine, and its field walls are split-rail fences (a wider solid
//     box). Rockies moved.
// 59: the world pieces found their landscapes again. Since 56 the story
//     (walls, farmstead, ruins, landmark), the animals, the clubhouse's
//     build and the path surface were looked up in the regions' tables by
//     the landscape's key, which matched only Links and Redwood Coast: the
//     other seven had no walls, ruins or animals, the generic clubhouse and
//     gravel paths. Looked up through worldOf now (story.js storySet,
//     life.js lifeSet, clubhouse.js clubhouseKind, paths.js pathKind). The
//     seven moved. And walls keep off bare rock and ground steeper than 30%
//     (story.js WALL_GRADE; a Rockies fence ran up a cliff), which moved
//     Links' walls too.
// 60: the dry-and-lake pack (step 3): the Sonoran plants jojoba, Lake Dunes
//     sand cherry, and Lake Dunes' landmark is a Great Lakes pier light. And
//     landmarks are back: since Architect went (55) the story was fixed at
//     "some" and a landmark needed "lots", so no course had its lighthouse
//     or church spire; every landscape with one has it again. Sonoran, Lake
//     Dunes, Links and New England moved.
// 61: the Heartland and New England packs (step 3), and the ironwood after
//     the silhouette pass. The Heartland plants bur oak, American elm,
//     shagbark hickory and prairie flowers, and its farmstead is a red
//     gambrel barn (its silo in the model) with corn behind it; New England
//     plants white pine, beech, paper birch and balsam fir, its walls are
//     fieldstone and its bridges covered; the Sonoran plants ironwood, and
//     jojoba in its stands' understorey. And every planting list sums to 1
//     (tests/landscapes-complete): the open pick is cumulative, so what lay
//     past 1 was never planted -- Redwood Coast's Douglas iris (57), Lake
//     Dunes' sand cherry (60). Heartland, New England, Sonoran, Redwood
//     Coast and Lake Dunes moved.
// 62: the Keys pack (step 3): royal palms, traveler's palms, gumbo limbo,
//     sea grape, mangrove and banyan among the palms and hala, hibiscus and
//     bougainvillea under them. Keys moved.
// 63: roads (the US landscapes goal, phase 4; roads.js): a public road along
//     the clubhouse's side of the property (out of bounds beyond it), a
//     parking lot beside the clubhouse and the drive between, never across
//     play; the clubhouse leans toward the property's edge. Trees, houses
//     and the story keep off them. Every landscape moved.
// 64: cart paths with no right angles and no dead ends (the owner amended
//     the goal, 2 November 2026; paths.js `shape`): joins merge at a shallow
//     angle, corners are rounded, a dead end or a hairpin turns in a teardrop
//     loop, an end that cannot loop is cut back to its junction. Every
//     landscape moved.
// 65: the streets kit placed (roads.js streetFurniture): light poles, islands,
//     wheel stops, the bag drop and drive lamps; a half lot is whole stalls
//     (7 a row), which moved Rockies, Keys and Alaska.
// 66: the drive keeps a cell's berth off everything it may not cross, and the
//     lot is checked every 4 m (the full bench's roadOnPlay: a drive's edge on
//     Pine Barrens sand, a lot corner in a Scottish Links pond). The
//     fingerprint's seed moved its lot or drive in Puget, Sonoran, Heartland,
//     Redwood, Lake Dunes and High Plains; other seeds elsewhere too.
// 67: a path's run over water that bends off its one straight deck is split
//     into decks that follow it (paths.js findBridges; the full bench's
//     pathOverWater on Bluebonnet Prairie and Hill Country). Moved the Pine
//     Barrens' fingerprint seed; other bent crossings elsewhere too.
// 68: the plains on their own pack (phase 8a): eastern red cedar for the
//     stand-in juniper, soapweed yucca, buffalo grass, wild sunflowers;
//     barbed-wire fences, a shelterbelt behind the farm; a windmill for the
//     landmark (a grain elevator on High Plains). Moved High Plains and the
//     Sand Hills.
// 69: the Old Northeast and the Pine Barrens on their own pack (phase 8b):
//     copper beech and hydrangea, a Tudor clubhouse; pitch pine for the
//     stand-in pine, scrub oak, bayberry and beach rose, a shingled windmill
//     for the lighthouse; no autumn leaf ground under the Old Northeast's
//     summer trees. Moved the Old Northeast and the Pine Barrens.
// 70: Alaska on the north pack (phase 8c): black spruce, fireweed for the
//     stand-in lupine, devil's club and cottongrass. Moved Alaska.
// 71: the streets kit's cart barn beside the lot (roads.js placeCartBarn, a
//     building) and a tree in each lot island (the landscape's most-planted
//     tree, kept out of the tee views). Moved every landscape -- the
//     buildings and trees after them shift where a barn stands.
// 72: the Bayou's bald cypress and their knees stand in the shallows of its
//     ponds and lakes, within 8 m of the shore (course.js inShallows,
//     biomes.js `inWater`). Moved the Bayou.
// 73: the Piedmont's red clay -- its prairie drifts beyond play are bare red
//     clay (hardpan) at a quarter of the ground. Moved the Piedmont.
// 74: the Lowcountry's salt marsh -- its drifts beyond play are cordgrass
//     flats at two-thirds of the ground, its water brackish. Moved the
//     Lowcountry.
// 75: Wine Country's vines in rows -- two vineyard blocks of 60 by 36 m off
//     play, a vine every 2 m along rows 3 m apart, the scattered vines down to
//     a few strays (course.js, biomes.js `vineyard`). Moved Wine Country.
// 76: terrain true to place (the owner, 3 November 2026) -- each landscape's
//     ground from its region's geology (biomes.js TERRAIN, landforms.js):
//     stepped limestone (Hill Country), marine terraces (Monterey), karst
//     sinkholes (Bluegrass), dissected hollows (Ozarks), glacial kettles and
//     eskers (North Woods, Old Northeast), granite knobs and washes (Mojave,
//     Desert Palms, with a flat floor and ranges behind), granite domes
//     (High Sierra), coulees (Sagebrush), red-clay gullies (Piedmont),
//     barrancas (SoCal Canyons), cinder cones and lava flows (Ponderosa,
//     Hawaii), sand ridges (Longleaf), and the lowlands' levees and
//     backswamps on a near-flat base roll (Bayou, Flatwoods, Gulf Coast;
//     course.js `baseRoll`). Moved those eighteen. And a tall tree no longer
//     stands on a lip with more than 2 m of drop under its foot (course.js
//     onLip allowed 15% of the tree's height -- 2.7 m for a magnolia, which
//     the bench found floating over a creek bank on the new Piedmont). That
//     moved every landscape's planting a little: thirty of them.
// 77: cart paths round more of their corners (paths.js `round`): a smoothed
//     point that does not fit may move halfway, and on ground already
//     steeper than SHAPE_GRADE a rounded corner may be as steep as the one
//     it replaces, never past 29%. Sharp corners across the bench's 195
//     courses 205 -> 186. Moved thirty-three landscapes' paths.
// 78: the Blue Ridge's coves and ridges (biomes.js TERRAIN, the channels
//     recipe with V walls): branching hollows between rounded forested
//     ridges in place of the Rockies' crags. Moved the Blue Ridge.
// 79: Monterey's holes play along the sea (course.js `coastAt`, biomes.js
//     `coastSeek`): the shore follows the eastern holes, never within 5 m of
//     a corridor; 3-6 holes of 18 with open sea within 50 m of a fairway or
//     green, nothing in play wet. Moved Monterey.
// 80: the Lowcountry's tidal creeks (biomes.js TERRAIN, landforms.js
//     `lowland` with `tide`, course.js `level` and `baseHeight`): a salt
//     marsh laid at the tide line beyond play, meandering creeks cut through
//     it below the sea, the ground 4 m above the sea instead of 12 and the
//     prairie roll replaced by the lowland's; no trees on the marsh's core.
//     Moved the Lowcountry.
// 81: the second look at landscapes on their region's ground: the High
//     Plains a flat table with dry playas (landforms.js `playas`), the Sand
//     Hills' dunes about twice as tall, Wine Country a gentler valley floor
//     under higher ranges. Moved the High Plains, the Sand Hills and Wine
//     Country. And a ground cover on a creek's cut bank that would float
//     is refused (course.js `floatsOnCut`, tree-seat.js `seatGap`): one
//     bench course, no fingerprint.
// 82: the High Plains nearly treeless, as the Llano is: trees a fraction
//     of the plains' (.15), brush and yucca round the holes, the far woods
//     a thin scrub; the shelterbelts stay. Moved the High Plains.
// 83: the Badlands carved by their own drainage (landforms.js `carve`): the
//     ridged field and its ledges replaced by a branching gully network, with
//     spires and flat-topped buttes, up to about 130 m of relief (was 80);
//     sunk into the prairie near a hole rather than squashed, and clear of the
//     four lines the public road can take; the far land carved the same way
//     (`ringCarve`) in place of the mesas. Moved the Badlands.
// 84: the fairway homes' streets (roads.js placeStreets): a house turned
//     round, its front, drive and mailbox to a street behind it (its footprint
//     and collider as before), the streets joined to the public road, the
//     club's drive or the lot, rounded, ending in a join or a cul-de-sac, with
//     a lane from every drive; a drive no street reaches is not built. The
//     trees and scatter keep off them. Moved every landscape's course with
//     fairway homes on; with homes off, only courses whose public road or club
//     drive ran through the clubhouse (now kept off it) or over a creek (now a
//     bridge, as wide as the road).
// 85: the country is one surface (country.js; the owner: "each hole exists
//     in sort of a bowl with a creased rise of land between them"). Hills and
//     landforms stand everywhere and a hole lies on the long shape of them,
//     capped by elevation severity, rather than the land being pressed flat
//     along every corridor; the fade is read from a softened distance, so no
//     crease stands between two holes; a green stands on the same long shape;
//     a tee keeps its level under a pond's shelf; a landmark keeps off the road.
//     Moved all 41 landscapes.
// 86: the cart paths one network (paths.js `stitch`, `isLink`): 31 of 84
//     sampled courses were in two or more parts no cart could drive between,
//     most with a gap of 3-15 m where a short piece had been taken out as a
//     jog. A piece that is the only link stays, and a part left over is joined
//     straight or by the router. Moved the courses that were in parts.
// 87: the last landscapes on another's ground, each researched: the Sonoran
//     on the Basin and Range's granite ranges and bajadas, Red Rock on three
//     great sandstone benches, Alaska a glaciated valley floor, the Oregon
//     Dunes twice a links' sand, Puget Sound's drumlins and kettles, the
//     Redwood Coast's steep gorges, the Cross Timbers' low cuestas, the
//     Cascades sharper than the Rockies. The Chihuahuan keeps the mesas.
//     Moved those eight.
// 88: the Redwood Coast grounded (the owner, with photographs of Northwood):
//     a canopy of 30-75 m, not 42-116, young redwoods their own kind, redwood
//     first in the mix with Douglas fir beside it and hardwoods under, woods
//     in walls and rings of stems, and river terraces in place of its gorges.
//     Moved the Redwood Coast.
// 89: a ring of stems no longer counts against the open scatter's target, which
//     left the Redwood Coast with half its open trees. Moved the Redwood Coast.
// 90: New England, the Old Northeast, the Heartland, the Bluegrass, the Ozarks and the
//     Cross Timbers leave the game for Classic Parkland (the owner, 6 November 2026):
//     a saved course on one of them now opens on Classic Parkland's ground. Moved
//     those six. Nothing else moved.
// 91: the Piedmont, Longleaf Pines and the Pine Barrens leave the game for Southern Pines
//     (the owner, 7 November 2026): a saved course on one of them now opens on Southern
//     Pines' ground. Moved those three. Nothing else moved.
// 92: the Lowcountry, the Bayou and the Gulf Coast leave the game for Lowcountry and Gulf
//     (the owner, 7 November 2026): a saved course on one of them now opens on its
//     ground. Moved those three. Nothing else moved.
// 93: the Keys and Florida Flatwoods leave for Florida Palms, Hawaii for Hawaiian Resort, and
//     the first Desert Resort and Desert Palms for Desert Resort (the owner, 7 November 2026):
//     a saved course on one of them now opens on its replacement's ground. Moved those five.
//     Desert Target became Desert Mountain the same day, its ground new and redrawn twice
//     before this was committed: long rocky ridges piled with boulders scattered on a flat
//     desert floor, about 1.5 holes in 18 teeing off a rocky outcrop (`rockTees`), one big
//     mountain past the course (`ringMassif`), and in the end long joined ranges laid first and
//     the holes routed round and along them (`range`; routing.js). Nothing else moved.
// 94: Puget Sound leaves for the Pacific Northwest; Monterey, SoCal Canyons and Wine Country for
//     the California Coast; Scottish Links, Oregon Dunes and Lake Dunes for Seaside Links (the
//     owner, 8 November 2026): a saved course on one of them now opens on its replacement's ground.
//     Moved those seven. Nothing else moved.
// 95: Pine needles under the Pacific Northwest's and the California Coast's own conifers (their
//     `fallen` named the old pine, spruce and cedar, which they no longer plant, so no needles lay
//     anywhere); Desert Mountain's ranges smaller (share from .55 of the noise, full at .66; was
//     .48 to .6) after the owner found the course boxed in again (8 November 2026). Moved those three.
// 96: Desert Mountain's ranges stand only on the big mountain's side, thicker there (`range.side`
//     150 m, `sideBoost` .08), and its holes are laid along that mountain front (routing.js
//     `frontTurn`): the owner's pick of three trials on four seeds (8 November 2026). Moved Desert
//     Mountain only.
// 97: The owner signed off Desert Mountain (8 November 2026): the Sonoran, Mojave, Chihuahuan and Red
//     Rock leave for it, so a saved course on one of them opens on Desert Mountain's ground; and its
//     ponds come down to about 1.5 in 18 holes (`pondShare` .37 of holes try for one at the default
//     Pond frequency; was about 4.4). Moved Desert Mountain and those four.
// 98: The last batch's trees from Meshy (the owner, 8 November 2026): the Badlands plant green ash,
//     Rocky Mountain juniper and plains cottonwood, the North Woods (now Northern Woods) red pine,
//     eastern white pine, paper birch, sugar maple, white oak and aspen in place of the hand-built
//     trees, both with crowns kept apart. Mountain and Prairie & Sand Hills added beside the ones they
//     will replace (new keys move nothing). Moved the Badlands and the North Woods.
// 99: The owner signed off Mountain and Northern Woods (8 November 2026): the Rockies, Cascades, High
//     Sierra, Ponderosa, Sagebrush, Blue Ridge and Alaska leave for Mountain, so a saved course on one
//     of them opens on Mountain's ground. Moved those seven.
// 100: The owner signed off Prairie & Sand Hills (8 November 2026): the Sand Hills, High Plains,
//     Bluebonnet Prairie and Hill Country leave for it, so a saved course on one of them opens on its
//     ground. Moved those four. The fifteen US golf looks are all in.
// 101: The Badlands routed round its formations (the owner, 8 November 2026: "the same kind of desert
//     routing work while still keeping the badlands look"): routing.js reads them (`formationShareOf`),
//     the field moves with the course's `shift`, and the carving is only lowered 12 m near a hole and
//     back over 30 m (`sink` 80, `reach` 80 before). Moved the Badlands.
// 102: No cart paths, clubhouse, public road, parking lot, drive or cart barn on a generated course
//     (the owner, 8 November 2026: "Just get rid of the road. Clubhouse area. Parking lot. And cart
//     paths ... We can maybe add them back later"; course.js `facilities`, off). The public road also
//     keeps off ground steeper than 30% where it can (roads.js `ROAD_STEEPEST`), for when they return.
//     Moved every landscape.
// 103: No barn and silo in the south, no ruin in the desert (the owner's answers on the status page's
//     Models to check, 9 November 2026: "Take both of these out of the game"; biomes.js WORLD.south and
//     WORLD.desert `story`). Moved Southern Pines, Lowcountry and Gulf, Desert Mountain and Desert Resort.
// 104: Native grass ground on three landscapes (the owner, 30 November 2026: "add to all three", "add the
//     third slot, keep the scree", "PNW native grass would mostly be under clumps of trees in the rough"):
//     California Coast's terraces carry drifts of bunchgrass on channel b (landforms.js `steps` `drift`
//     .65, its scattered trees thinned there); Mountain keeps its rock and scree and gains meadows on a
//     third ground slot, `c` (`crags` `meadow` .6); the Pacific Northwest's rough grows native grass under
//     its trees (`under` 1.5 crowns, channel b's gate 2/6 m, no pine straw under those trees). Moved
//     California Coast, Mountain and the Pacific Northwest.
// 105: The Pacific Northwest's native grass in groves, not bubbles (the owner, 1 December 2026: "combining
//     into one shape so it doesnt look like bubbles under the trees ... only add it if there are a certain
//     amount of trees close to one another"; then "B for PNW", from pictures): generator 104's circle under
//     every rough tree gave way to one smooth shape a grove and wavy bands along the tree lines (groves.js;
//     biomes.js TERRAIN.pacnw `groves`): 3 or more rough trees chained within 18 m, a lone tree or an
//     isolated pair on plain rough; about 9.5% of the property native (9.4% under 104). Moved the Pacific
//     Northwest only.
// 106: Land first (piece 6, part 1, step 6; the owner, 6 December 2026: "I think it should change every
//     course"): on Classic Parkland, Seaside Links and Desert Mountain (biomes.js `landFirst`) the land is
//     made before any hole -- valleys, shelves, hollows, washes (land-shape.js, each landscape's `relief`)
//     -- and the holes are found on it (hole-finder.js; course.js `layoutCourse`), each hole's line with up
//     to two bends, in place of holes built flat and routed blind (routing.js). The land is still eased
//     under each hole (course.js `land`'s floor and fade, kept for this step), Seaside's coast is the land
//     model's, and a tee re-sited keeps within 12 m of its line. Moved those three only.
// 107: Land first, the smoothed strip goes (piece 6, part 1, step 7): on Classic Parkland, Seaside Links
//     and Desert Mountain the ground is the land model's own (course.js `land`), with no per-corridor
//     easing, no long shape under the holes and no Desert Mountain `wideFade`; each hole's landing areas
//     are blended toward a plane no steeper than 5% (`shapedNoTees`, landing patches), greens stand on the
//     finder's site height (`greenBase`) and a tee keeps to the finder's rise (`teeBase`); Classic
//     Parkland's broad roll and hills raised from .3 to .5 of the generic (biomes.js `relief`), as it
//     measured flatter than before land first. With the easing gone the tees came out high and blind,
//     so in the same step: a landing patch is tilted to face its tee, the tee order rule raises a tee at
//     most 1 m (the tees step up a climbing hole; the owner, 6 December 2026), a pond shelf lowers a
//     landing patch at most 1.5 m, and the hole finder refuses a tee more than 7 m above its landing or
//     green, checks every tee set, and lays the same holes in every browser engine (no Math.hypot,
//     decisions on rounded values; hole-finder.js). Moved those three only.
// 108: Land first, a pond kept clear of the landing (piece 6, part 1): on Classic Parkland, Seaside Links
//     and Desert Mountain a pond was sited with its water inside a hole's landing patches, and the pond's
//     shore shelf tipped the landing fairway 20 to 32% toward the water (a good drive rolled in;
//     tests/challenge-virtual's Sudden death). A pond on a land-first hole is now moved out from the hole
//     until its water is at least 20 m outside every landing patch's core (course.js `generateCourse`,
//     `POND_CLEAR`, `landingCore`); the holes found are unchanged. Most ponds beside a landing moved out
//     about 20 m and lost their bite into the fairway; some then fell on a neighbour's ground and were
//     dropped (18 holes, S1-S5: 90 ordinary ponds to 68). In the same step a pond shelf may no longer
//     RAISE a landing patch more than 1.5 m above its plane either (`shapedNoTees`, POND_IN_PATCH both
//     ways: a pushed pond up a valley side lifted a landing to 31%), and a channel whose hollow lies at
//     its head (graded the other way) gets no terminal pond (streams.js; one on Seaside S3, 9 holes,
//     had its basin filled by the channel's bed). Moved those three only.
// 109: Land first, the turf's rumple eased on mown ground (piece 6, part 1): on Classic Parkland, Seaside
//     Links and Desert Mountain the land's small bumps (land-shape.js `micro`) stood under the fairways
//     at full size once the smoothed strip went (107), and hid the landing from the tee: 25 blind tee
//     shots of 810 at 18 holes against the released game's 4. Where the grass is mown the rumple is
//     now taken off (course.js `land`, `turfMask`, `turfEased`): K x mask of it, saturated smoothly at
//     3 m so a small bump goes whole and a Desert Mountain wash stays a wash; the mask 1 on a hole's
//     fairway as drawn and on an 8 m strip from the plan's tees to the turf, falling to 0 over 15 m;
//     K (biomes.js `turfEase`) 1 on Classic Parkland and Desert Mountain, 0.6 on Seaside Links. The
//     holes found are unchanged; tees are sited, landing patches fitted and ponds kept on the eased
//     ground. In the same step a tee pad whose sites were all refused falls back no further forward
//     than the pad in front allows (it stood at its home beside a pad that had slid back past it,
//     collars overlapping: the bench's `teeCollarTilted`), on land-first courses only (not the range,
//     whose mats stand side by side). Moved those three only.
// 110: Land first, par 3s of four kinds (piece 6, part 1, step 9; the owner, 6 December 2026: par 3s
//     "just look like little nubs ... many times they have full length fairways", and "we can also
//     have no fairway at all with a bigger green"): on Classic Parkland, Seaside Links and Desert
//     Mountain each par 3 draws, from its own stream (':par3:'), no fairway and a green 1.3 times
//     as big each way (20%), the old apron (25%), a fairway from midway (25%) or one from just
//     ahead of the forward tee (30%) (course.js `P3_MOW`, `bigGreenFits`); a half or full fairway is
//     cut at 0.8 of the fairway width. A bigger green that would not fit among the placed holes, and
//     a half or full start that gains under 10 m on the apron, are built as an apron. The holes
//     found are unchanged; the ground moves under the new turf (the mask) and with it the trees, tee
//     sites and rock tees. Moved those three only.
// 111: Land first, the ground between the tees and the fairway (piece 6, part 1, step 9; the owner,
//     6 December 2026: "on desert biomes, in between the tee boxes and fairway, we dont need rough
//     to be there. it should be desert. Make sure other biomes are consistent"): each hole's carry
//     (carry-ground.js, biomes.js `carry`) opens its landscape's own ground kinds from 4 m past the
//     forward-most pad toward the fairway. Desert Mountain: the desert floor (hardpan, with its
//     rock and waste) to the fairway on every hole. Seaside Links: native grass laid over the strip
//     (baked into its channel), rough reaching back part or all of the way on a seeded share of
//     holes (':carry:'), the forward tee facing at most 40 m of it. Classic Parkland: its native
//     grass only where its field already puts it, the same reach and cap. Surfaces and planting
//     move; the land, the holes found and the tee sites do not. The fingerprint moved Desert
//     Mountain and Seaside Links only (Classic Parkland's native field lies off its strips).
// 112: Land first, trees closer round the tees (piece 6, part 1, step 9; the owner, 6 December
//     2026: "B: Too bare. Plant closer around the tees"). The tee frame (course.js `TEE_FRAME`):
//     beside each candidate of the open scatter, two more trees offered 6.8-20 m from a tee, from
//     their own stream, by every rule a tree obeys, counted toward the same target, so trees move
//     to the tees rather than multiply; and no crown over a tee's pad or apron (`crowdsTee`).
//     Planting moves only; the land, the holes found and the tee sites do not.
// 113: Land first, the desert's carry corrected (piece 6, part 1, step 9; the owner, 6 December
//     2026, 11:44 pm: "There should just be no rough at all around the tees and then the rough
//     should be smooth around the start of the fairway"). On a desert record (`side: 'gates'`:
//     Desert Mountain now) the carry is a nose (carry-ground.js `carryBonus`): no lawn round the
//     tees -- the whole tee block is the desert floor, its rock and waste -- and the rough begins
//     10 m short of the turf's start (at least 15 m past the forward pad) as a rounded nose that
//     widens to the lawn's full width. Surfaces and planting move on Desert Mountain only; the land,
//     the holes found and the tee sites do not; Seaside Links and Classic Parkland keep 111's form.
// 114: Land first on four more landscapes (piece 6, part 1, step 10, batch (a)): Northern Woods,
//     the Redwood Coast, Southern Pines and Prairie & Sand Hills, each with a `relief` record and
//     `turfEase` in biomes.js (every number PLACED, tuned on tools/land-map.mjs's hillshades). Their
//     land is made before any hole and the holes are found on it, so every course on them changes:
//     the land, the routing, the holes, and with them generators 107-113's rules (landing patches,
//     ponds clear of the landing, the eased rumple, par 3s of four kinds, the carry ground, the tee
//     frame). The fingerprint moved those four only; the Pacific Northwest is switched alone later.
// 115: Land first on the Pacific Northwest (piece 6, part 1, step 10, batch (a)'s second
//     sub-step), the default landscape and the Challenge Course's: a `relief` record and
//     `turfEase` in biomes.js (every number PLACED). Every course on it changes -- the starting
//     course, the Challenge Course, Surprise me's base -- as 114's did on its four. The fingerprint
//     moved the Pacific Northwest only.
// 116: Land first on three more landscapes (piece 6, part 1, step 10, batches (b) and (c)):
//     Florida Palms, Desert Resort and Hawaiian Resort, each with a `relief` record and `turfEase`
//     in biomes.js (Hawaiian Resort in a new TERRAIN entry of its own; every number PLACED).
//     Records only: Florida Palms' and Hawaiian Resort's sea comes from their `edgeCoast`, Desert
//     Resort's desert nose round the tees from its carry record, both already written. Every
//     course on them changes -- the land, the routing, the holes, and generators 107-113's rules
//     -- as 114's did on its four. The fingerprint moved those three only; Lowcountry and Gulf,
//     whose marsh needs new code, is switched alone later.
// 117: Land first on Lowcountry and Gulf (piece 6, part 1, step 10), its `relief` record and
//     `turfEase` in biomes.js (every number PLACED). Its tidal marsh is placed before the holes:
//     one marsh field (landforms.js `tideMarshOf`, new PLACED thresholds `tide.from`/`tide.to`,
//     and `tide.core` for where creeks may be cut) feeds the marsh's level, its paint, its creeks
//     and its trees, and the hole finder keeps the holes off it through the field it already
//     reads (`rangeShareOf`), so they stay out of the marsh and many run along its edge. The
//     level is laid in the land model (land-shape.js), macro + micro = full kept. Every course on
//     it changes, as 114's did on its four. And the marsh wins over the mown ground (course.js
//     `marshCut`): where the marsh's share is .5 or more no fairway or semi-rough of a hole's
//     corridor is mown, its width capped there after the tees are sited and the ground baked, so
//     the layout and the heights do not move. The fingerprint moved Lowcountry and Gulf only.
// 118: Hawaiian Resort bolder (piece 6, part 1; the owner, 7 December 2026: "B: Bolder: raise it
//     toward the old height, and show me again"): its `relief` record's base roll from .5 to 1 and
//     its valleys from 10 m deep, 320 m apart to 12 m, 420 m (biomes.js, PLACED), the land between
//     its low and high ground about 4-5 m more (medians 24.7 m at 9 holes and 22.7 at 18, against
//     20.8 and 17.7), chosen from fourteen records by the session's rule (RESEARCH, *Hawaiian
//     Resort bolder (generator 118)*). The routed 27-32 m is not reached: the hole finder's 10 m
//     climb cap. Every Hawaiian Resort course changes: the land, the holes found on it and
//     everything built on them. The fingerprint moved Hawaiian Resort only.
// 119: Lowcountry and Gulf, more marsh among the holes and creeks that read as creeks (the owner,
//     7 December 2026, on the pictures: "More marsh among the holes, closer to play"; the creeks
//     "need to have rougher edges and be less circular"). Its record (biomes.js, every number
//     PLACED): the cordgrass's gate from 12 + 12 m to 0 + 4 m, so it comes up to the corridors;
//     a high marsh of cordgrass just above the marsh (`tide.paint`), not levelled and not closed to
//     the holes; and tidal creeks that wander, break into open runs narrowing to their heads, with
//     rough banks and branches off the trunks (`tide.creeks`, landforms.js `lowland`), in place of
//     contour lines. The marsh's thresholds are 117's. The creeks move the land the holes are found
//     on, so every Lowcountry course changes. New record fields only: a record without them builds
//     as at 118 (the fingerprint, with the code in and the record untouched, was clean). The
//     fingerprint moved Lowcountry and Gulf only.
// 120: Lowcountry and Gulf, the creeks cleaned up (the owner, 7 December 2026, on the 119 pictures:
//     "The "main sections" of the creeks look good without all of the whispy off shoots. There
//     are still some sharp edges on the shore ... Smooth those out slightly"). Its `tide.creeks`
//     (biomes.js, PLACED): no branches; a run ends blunt at its own width instead of tapering to a
//     thread (`endCut`), and water narrower than `minWidth` is not drawn; the banks a little
//     smoother (`bank` .3 over 12 m, a gentler bank `profile` .3). The trunks, the marsh and the
//     cordgrass are 119's. The creeks move the land the holes are found on, so every Lowcountry
//     course changes. The new fields do nothing when absent (the 119 record read through the new
//     code: identical at every point compared). The fingerprint moved Lowcountry and Gulf only.
// 121: The ground round the tees and between them and the fairway (the owner, 7 December 2026, of
//     Southern Pines: "A: Soften it: uneven edges and rounded ends, like natural sandy waste"; and
//     the same day, of every landscape: "We should just let whatever land type that is trying to
//     grow there to grow around the tee boxes"). On every land-first landscape but the two deserts
//     the carry is a nose (biomes.js `side: 'tees'`, carry-ground.js): behind its tip -- where the
//     strip ended, at least 15 m past the forward pad -- every kind of the landscape's own ground
//     grows where its field puts it, as if no corridor were there, so the corridor no longer bites
//     it round the tees; toward the fairway it closes on the nose's quarter ellipse. On Southern
//     Pines, Seaside Links and Prairie the filled strip is a seeded outline per hole
//     (`carryOutline`, its own stream ':carry-shape:'), baked into the fill's channel where it is
//     higher than the field's own. All PLACED. Ground types move; the land, the holes and the tees
//     do not; the deserts do not move. The fingerprint is to move the ten land-first landscapes
//     with ground of their own round the tees and no other.
// 122: Lowcountry and Gulf, creek water in among the holes and more of it (the owner, 7 December
//     2026: "I would like that water to be brought in amongst the holes instead of being out of
//     play. we can also add more of them"). Inland creeks (biomes.js `tide.creeks.inland`, PLACED;
//     landforms.js `tideInlandOf`): the 120 creeks' own trunks and shape, run on the hammock ground
//     where a 300 m noise passes .3, each with a strip of low marsh at the marsh's platform beside
//     it, laid by course.js `land` AFTER the holes are found and opening from 8 m outside a
//     corridor's envelope over 4 m -- so the finder, the holes and their heights do not move, and
//     no creek lies on or across a hole. The land beside play changes on every Lowcountry course;
//     the layout does not. The new field does nothing when absent (the 121 record through the new
//     code: identical at every point compared). The fingerprint moved Lowcountry and Gulf only.
// 123: The band of plain rough along the fairways and round the greens taken away (the owner, the
//     work page, 7 December 2026, 4:50 pm: "C: Tees right; take that band away, wild ground right
//     up to the mown grass (harder to play)"; and the night of 7 to 8 December 2026: "for all BIOMES
//     we let the natural land come up against the semi rough and green if it wants to"). On the ten
//     land-first landscapes but the deserts (biomes.js `side: 'open'`) each hole's carry opens
//     every gate the whole hole long (carry-ground.js openCarry; "we should not interrupt it at
//     default settings"), so every kind of the landscape's own ground -- native grass, heather,
//     waste sand, rock, the Lowcountry's cordgrass -- grows right up to the mown surfaces (the tee
//     collars, the semi-rough, the green's collar), in front of the tees and round the greens
//     too. Plants are decided on the 122 surface (course.js plantSurface) and those the real
//     ground then refuses are dropped; none moves or is added. The long grass's colonies follow the
//     ground (vegetation.js; drawing only). A new setting, `roughBorder` (schema 51), keeps the band
//     as at 122. The land, holes and tees do not move; the deserts do not move. All PLACED.
// 124: Bare rock kept back from the fairways (the owner, the work page, 8 December 2026: "B: Right,
//     and bare rock should stay back from the fairways (a ball on rock bounces hard)"). On an open
//     record the HARD kinds (carry-ground.js HARD_GROUND: the natural grounds the ball's table plays
//     as hard, rock and coral rock) keep their gates along the holes and round the greens as at
//     122; round the tees they still open (the nose, 121). Every other kind stays open as at 123,
//     now through its gate (carry-ground.js carryGates) rather than a bonus; the shader's program
//     is unchanged. Redwood Coast, whose only kind is rock, is not opened at all. Plants the 123
//     rock refused stand again. The fingerprint moved Redwood Coast and Northern Woods only; Classic
//     Parkland and Cedar Hollow have rock too, but rarely beside a hole past the tees, and none of
//     the fingerprint's samples (surface on a 29 m grid, every plant) moved there; their lie can
//     still move where rock lies by a hole. The land, holes and tees do not move. PLACED.
// 125: Land first on the Badlands (piece 6, part 1, step 10, batch (d); the owner's piece 6
//     direction, 6 December 2026), a `relief` record and `turfEase` in a new TERRAIN entry in
//     biomes.js (every number PLACED). The formations are no longer sunk near the holes: the land
//     model stands them at full height everywhere, and the hole finder keeps the holes off them
//     through the field it reads (landforms.js `rangeShareOf`, now the formations' share, as
//     routing.js read it), so the holes play the prairie between and most run along their feet;
//     the recipe handed on has no `sinks` (land-shape.js). The far ring takes off the world's own
//     moved carving (landscape-edge.js), and the clay faces' rock reads the ground's bend where it
//     is (land-shape.js `moved`). Its hardpan comes up to the mown grass and its rock keeps its
//     gates along the holes (its carry record, written at 123). FEWER FORMATIONS (the owner, 8
//     December 2026, from pictures of three densities: "A-mid: fewer"): the recipe's `from`/`to`
//     .46/.54 -> .56/.64, so about a third of a property is formation (was about two thirds on
//     seed FAIRWAY), in long ridges between the holes; the density the owner was shown, at which no course on
//     FAIRWAY or S1-S5, 9 or 18 holes, has its search run again in a wider box (the finder's rung
//     4); on W01-W40 8 courses of 80 do, none with a hole pushed aside. The relief: valleys
//     11 m deep 260 m apart, hills and roll .3. Every Badlands course changes, as 114's did on its
//     four. The fingerprint moved the Badlands only.
// 126: Land first on the California Coast (piece 6, part 1, step 10, batch (d); the owner, 8
//     December 2026: "A: Yes: a fixed cliff line, holes drawn to it"), a `relief` record and
//     `turfEase` in biomes.js (every number PLACED). The sea and its sandstone cliff are the land
//     model's coast (land-shape.js, a branch for `cliffCoast`): a fixed line on the property's +x
//     side with the routed cliff's width, coves and flutes, deep water at its foot and no beach,
//     instead of a line following the eastern holes (`coastSeek`, old path only); the hole finder
//     keeps every corridor `setback` (10 m) plus 14 m short of the cliff's top and draws holes to run
//     along it (its W_SHORE, as on Seaside Links). Every California Coast course changes, as 114's
//     did on its four. The fingerprint moved the California Coast only.
// 127: On the Badlands the rough ends at the base of a formation (the owner, 8 December 2026, of
//     125's pictures: "The rough is going WAY too far up onto the rock formations. We need to
//     prevent that from happening while keeping the fairways able to be close to the rocks"). 124's
//     rule held the clay faces (rock) back behind their gate, 32 m and more from a corridor, so a
//     formation beside a hole was rough up its face. A carry record marked `standing`
//     (biomes.js CARRY, carry-ground.js carryRule: rock that is formations the hole finder keeps
//     the holes off) opens its hard kinds like the rest: clay from the foot up, and beside the
//     mown grass where a fairway touches a formation (a ball there bounces as on rock). Only the
//     Badlands is marked; bare rock stays back on every other landscape. The fingerprint is to
//     move the Badlands only.
// 128: Land first on Mountain, the last of the fifteen (piece 6, part 1, step 10, batch (d); the
//     owner, 8 December 2026: "A: Yes: full cliffs, holes on the valley floors along their feet"),
//     a `relief` record and `turfEase` in biomes.js (every number PLACED). The crags are no longer
//     faded flat near the holes: they stand at full height everywhere and the hole finder keeps the
//     holes off their walls (landforms.js `cragWallOf`, the crags' lift from 2 m to 12 m, through
//     `rangeShareOf`; only a record with `walls`, so the other `crags` landscapes do not move), so
//     the holes play the valley floors and most run along the walls' feet. Its carry record is
//     `standing` (127's rule): the crag rock is rock from its foot up. Every Mountain course
//     changes, as 114's did on its four. The fingerprint is to move Mountain only.
// 129: California Coast, holes nearer the cliff and the view to the sea open (the owner, 8 December
//     2026, on the work page: "A: Yes: holes closer to the edge and no trees between a coast hole
//     and the cliff"). Its record (biomes.js, PLACED): `setback` 0 (was 10), so the hole finder's
//     keep-off line stands 14 m short of the cliff's top (was 24); a bench along the top (`bench`
//     [40, 200]: the land's relief taken away within 40 m of the top, back by 200 m; land-shape.js)
//     that the finder's scoring likes; and `seaView` 60: where a hole's corridor comes within 60 m
//     of the top, no tree or plant above 1.2 m stands between its seaward edge and the top
//     (course.js, dropped after planting, so no stream moves). The finder is unchanged. Every
//     California Coast course changes. The fingerprint is to move the California Coast only.
// 130: California Coast, the strip clear the whole length of a coast hole (the owner's sentence of
//     129, "no trees between a coast hole and the cliff", which 129 met only beside the stretches
//     within 60 m: a clump stood where a seaward fairway bent inland, another beyond its green).
//     A hole is a coast hole when any point of it (its corridor's seaward edge, a ring round its
//     green, a ring round each tee) comes within `seaView` 60 m of the cliff's top; then every point
//     of it within 150 m of the top (PLACED: the hole finder's own reach of the coast) is cleared
//     from, the green and tee rings carrying the 8 m reach along the coast past both ends (course.js,
//     after planting, so no stream moves). Trees only: on the eight 18-hole courses of 129, 0-68
//     dropped a course (was 0-22). The fingerprint is to move the California Coast only.
// 131: piece 6, part 2, step 1: the woods are set by the land, not by the distance to a hole (the
//     owner, 6 December 2026: the hole corridors "need to go away entirely"). The stands' rim, 45 to
//     95 m outside every hole and parallel to it, no longer says where a wood stands: a stand site
//     is a wood where the country's cover (surround.js `coverField`), broad drifts, finer clumps,
//     the land's hollows, its `treeKeep` and a lean toward the property line score it highest, outside a
//     clearance from play that wanders from 25 m to wide open on a 140 m noise (stands.js
//     `landStandField`, `STAND_FIELD`; PLACED). As many sites are planted as the rim would have
//     planted on the same course (`standCut`). The understory and the groves follow the new field.
//     Every landscape's planting moves; the range and built courses do not.
// 132: piece 6, part 2, step 3: the first cut's uneven width. The semi-rough beside a fairway no
//     longer keeps one even width the length of every hole: on each side of each land-first hole it
//     wanders from 0.4 to 1.0 of `semiRough` on a 55 m noise (course.js `semiCutOf`, `SEMI_CUT`,
//     read by `fairwayWidth`'s margin; PLACED). Never wider than today, so the corridor envelope and
//     every gate measured from it (rock held back, desert lawns, `roughBorder`) stay; the freed
//     ground is the landscape's own ground or plain rough. Fairways, greens, tees, bunkers and water
//     do not move. Every landscape's ground moves; the range and built courses do not. (Taken out
//     at 135, at the owner's word.)
// 133: piece 6, part 2, step 4: ragged rock and lawn edges, and the formation wins over the first
//     cut. Every wild gate still closed along the holes (bare rock and coral rock on the open
//     records and the Redwood Coast; the deserts' rock, waste and floor) reads the gate at
//     `d - 14 m x r`, r a 70 m noise (course.js `ROCK_RAG`, PLACED), baked into the kind's byte (the
//     desert floor into a new byte, `wild.f`, the shader's third-layer field): rock only steps back,
//     a desert lawn only widens, nothing round the tees moves. On the Badlands and Mountain
//     (`standing`) the semi-rough stops where the formation's rock begins (`formationCut`,
//     `h.rockLimit`, owner's answer of 9 December 2026); the fairway never narrows (until 135). Fairways, greens,
//     tees, bunkers and water do not move; planting follows the new bytes. The range and built
//     courses do not move.
// 134: piece 6, part 2, the owner's answer B of 9 December 2026 ("Let the edge move in as well as
//     out"): on the two deserts the floor's gate (the lawn's edge; waste and rock keep theirs) is
//     lowered by its room past the corridor envelope (Desert Mountain 2 m, Desert Resort 8 m;
//     course.js `DESERT_LAWN`, PLACED) where every reader takes it, and the rag's bake steps back
//     from the lowered gate through a rational bias, so the lawn's edge moves in and out about the
//     132 line with about its area. Rock, fairways, greens, tees, bunkers and water do not move; no
//     rough is added round the tees (a texel of desert may pass a nose's tip); planting reads the
//     old gates, and a plant the new ground refuses is dropped. Every other landscape, the range
//     and built courses do not move.
// 135: piece 6, part 2, the owner's answer C of 9 December 2026 ("Put it back to one even width";
//     "Natural ground should not cut into the semi rough ... the semi rough and fairway should
//     conform to the foot of that rock face"): 132's uneven semi-rough is taken out (`SEMI_CUT`,
//     `semiCutOf`, `h.semiCut`), so the semi-rough is `semiRough` wide the length of every hole
//     again; and on the Badlands and Mountain (`standing`) the fairway too stops at a formation's
//     foot (`h.rockLimit` on the fairway's width in `fairwayWidth`), never under 0.6 of its width
//     there (course.js `FORMATION_FLOOR`, PLACED). Measured over 3 seeds: only the Badlands has
//     fairway on a formation (4 holes of 27 at 9 holes, 4 of 54 at 18); Mountain has none; the
//     deserts' rock is held back by its gate and is not cut. Every landscape's ground moves (the
//     semi-rough beside its fairways); rock, greens, tees, bunkers, water and the deserts' lawn edges
//     do not. The range and built courses do not move.
// 136: piece 6, part 2, the owner on the work page, 9 December 2026 ("when a rock formation (on any
//     biome) meets semi rough, smoothly contour the semi rough for the hole to the foot of the rock
//     formation."): `formationCut` runs on every landscape with a hard kind but those whose rock is
//     flat outcrop or cliff top (course.js FORMATION_FLAT: Redwood Coast, Classic Parkland, Pacific
//     Northwest, California Coast, Northwoods), so on the Badlands, Mountain and the two deserts; the
//     rock read from its own field before the gate's rag, and its limit is a smooth line (a cone of
//     slope FORMATION_SLOPE 1, then the least and the mean over FORMATION_SPAN 12 m along the hole)
//     that never lies on the rock. The semi-rough and the fairway (floor .6 as at 135) beside a
//     formation move on the landscapes where a hole meets one; rock's bytes and gates, greens, tees,
//     bunkers, water and the deserts' lawn edges do not. The range and built courses do not move.
// 137: piece 6, part 2, the owner on the work page, 9 December 2026 ("B: On the deserts too, let a
//     formation's rock come down to the semi-rough's curved edge", "but also rough needs to countour
//     the rock the same way semi rough does"; "B: Always keep a thin band of semi-rough round the
//     fairway; the fairway narrows more", "the edges of rough and semi rough can be "squiggly" but they
//     should always be smooth, no sharp edges"): the formation's line is found 30 m past the semi-rough
//     (FORMATION_REACH) and found before the rag's bake; the fairway stops FORMATION_BAND 2 m short of
//     it, a band of semi-rough always round it, every join a smooth min or max over FORMATION_EASE 6 m;
//     the landscape's soft ground (FORMATION_FOOT: hardpan, scree, the desert floor) is laid between
//     the line and the rock (FOOT); on the two deserts the rock's and the floor's gates are baked whole
//     into their bytes (the readers' gates open), the rock opened past the line, the floor joined by a
//     soft max to the strip, the rock and the waste, the nose's kept bytes blended out over
//     ROCK_RAG.blend 10 texels (the hook at a nose's end), the nose's rounded front read through its
//     slope (no texel teeth). The Badlands, Mountain and the two deserts move; no other landscape's
//     ground does (a 3 m surface hash of seed FAIRWAY). The range and built courses do not move.
// 138: piece 6, part 3, step 2, tee complexes (the owner, 6 December 2026: "real courses have things
//     like combined tees tiered tees. Etc. ... I think they need a complete re work"; on the work page,
//     9 December 2026: "A: Real size, about three times today's"): every hole of every landscape gets
//     one of five kinds of teeing ground from tee-complex.js (separate, combined, one long runway,
//     tiered, free-form), its own stream (':tee-complex:<hole>'), laid in `layoutCourse` after the
//     holes are placed; about 400 m2 of pad a par 4 or 5 and 500 to 600 m2 a par 3 (was about 127),
//     each pad its own centre, half-width and corner, the markers on its centre line. The siting keeps
//     each pad's own gap to the pad in front, samples a long collar along its length, counts sites
//     refused for another hole's ground, and makes a pad with no site smaller rather than leave it
//     across ground it may not use. The tees, their collars, the earthwork round them, the turf mask's
//     tee end, the trees kept off them, the rock-tee outcrops' clear ground and every mown edge near a
//     tee move on every landscape. The hole finder's holes, the plan's yardage draws, fairways, greens,
//     hazards, the range and built courses do not move.
// 139: piece 6, part 2, the two edges 137 left (the owner's "no sharp edges", 9 December 2026). (A)
//     `fairwayWidth` cuts the fairway and the semi-rough at a formation's line BEFORE their rounded
//     ends (`formationWidth`), so a rounded start or end beside a formation turns as a curve, not a
//     corner, and the band's lower bound exists on every row of the semi-rough. (B) On the Badlands and
//     Mountain the soft ground (hardpan, scree) is laid round the rock at both ends of every hole too,
//     from the back tee to the mown start and past the green, within FOOT.depth of the corridor
//     envelope, so the rough meets it there in a smooth line, not at the rock's texel edge. The
//     fingerprint's GROUND moved on the Badlands and Mountain only; Desert Mountain's mown edges move
//     beside a formation (57 one-metre rows at FAIRWAY 9 holes, a rounded end a little narrower,
//     missed by the fingerprint's 29 m grid), Desert Resort's on a seed whose holes meet one; no
//     other landscape has a hole with a line (FAIRWAY 9 and 18), so none moves. The range and built
//     courses do not move.
// 140: piece 6, part 3, step 3, tees set into the land (the owner, 6 December 2026: "our tees can
//     also sometimes end up on massive hills"; on the work page, 9 December 2026: "C: Tier only the
//     back two; the forward tee keeps its own place further up the hole" and "B: A fixed narrow
//     collar all round every tee"). A complex's mown collar is TEE_COLLAR (2.5 m) round its pad, not
//     1.45 times it (`collarOf`); a tiered complex tiers the back two sets, their collars meeting, the
//     forward tier `step` above the back one on a climbing hole and below it on a falling one, the
//     pair levelled as one with a short mown bank between them (`padShape`), and the forward set a
//     separate pad at its own place; a complex's pad is benched at its collar's median ground,
//     falling 1% the way the land falls, its lift capped at 1.2 m (none on a free-form pad), no order
//     raise and no merge, its banks 1 in 4 (1 in 3 in front, 1 in 6 round a free-form pad). The tees,
//     their collars and earthwork, the mown edges, planting and rock-tee outcrops' clear ground near a
//     tee move on every landscape. The hole finder's holes, fairways, greens, hazards, the range and
//     built courses do not move.
// 141: piece 6, part 2, the desert lawn beside a formation (the owner, 10 December 2026, in chat,
//     circling Desert Mountain's hole 6: "the rough should surround the hole properly where it can
//     ... keep the semi rough an equal width around the entire hole"). On the two deserts only
//     (course.js DESERT_FOOT): the formation's line is read only where its rock is shown; the
//     semi-rough and the fairway are their even widths but where shown rock stands inside the
//     semi-rough's even edge (`desertCutOf`, `desertWidth`); the strip at the foot is not laid; the
//     lawn is capped by a smooth line read from the rock as baked (`lawnLimit`), DESERT_FOOT.gap short
//     of it, and kept DESERT_FOOT.lawn wide from the cut edge along the mown length where the room
//     allows. Desert Mountain's lawn, rock opening and mown edges move beside a formation (FAIRWAY 9
//     holes: hole index 5), Desert Resort's on a seed whose holes meet one; the Badlands' and
//     Mountain's wild bytes and widths are byte-identical (hashed). The range and built courses do
//     not move.
// 142: piece 6, part 3, step 4, the par 3 tees' places (the owner, 6 December 2026: "Make the par
//     three tees a toggle when setting up a round. They should not render of not turned on"; on
//     the work page, 9 December 2026: "A: Markers only, on mown ground (nothing shows when off)").
//     Every generated hole gets `h.shortTee` (short-tees.js `shortTeePlace`, its own stream
//     ':par3-tees:<hole>'), chosen on the finished course: data only, no ground, paint, planting or
//     other draw moves. Bumped because a round with the par 3 tees on plays from it, and the
//     fingerprint now hashes it (every landscape's fingerprint moves for that line alone). The
//     range and built courses have none and do not move.
// 143: piece 6, part 3, a small sight lift for the free-form tees (the work page's open question,
//     its recommended option B built first, the owner's standing "Yes, build first": "Give the low
//     oval tees on Seaside and Prairie a small lift (up to about half a metre) where it buys a
//     view"). A free-form complex's pad (Seaside Links, Prairie & Sand Hills) whose tee shot
//     `landingView` finds blind is lifted by the least of sightline's lift and the 0.3 m steps up to
//     0.5 m (tee-complex.js TEE_FREE_LIFT, PLACED; `liftCap`, `leastLift`) that lets it see, and not
//     at all where 0.5 m does not; none from 140 to 142. The siting prices a free-form site with
//     that 0.5 m (`mayLift`), as it prices the other kinds' with 1.2 m, so a site the small lift
//     lets see may be chosen. The free-form tees' sites, levels and banks and what stands on or
//     beside them move on those two landscapes (the fingerprint: Seaside and the Prairie only);
//     every other kind keeps TEE_LIFT_CAP 1.2 m and its 0.3 m steps, to the bit. The range and
//     built courses do not move.
// 144: piece 6, part 4, step 3a: greens turned to the approach, deep or wide, sized by the shot in
//     and of a kind (green-form.js). Every generated green is turned so its depth runs down the
//     line of the approach (the centre line's last 60 m, a par 3's from the back tee), up to 30
//     degrees off for a short approach; deeper than wide over 150 yd in, wider under; its area
//     by the approach with the course's mean kept; and an oval, a peanut or a three-lobed green,
//     drawn from its own stream (`<seed>:green-shape:<hole>`) by the landscape's `greens` weights,
//     all ovals at Green shape 0. Every edge's bend is held at or over a quarter of the green's
//     own mean radius, never under 2.5 m at the default Green size, both scaled with it (waves
//     eased first, then the length; green-form.js `greenBendFloor`) and the aspect to 1.25 either way (the collar's evenness). The greenside
//     bunkers and the ponds now keep their gaps off the turned outline; the layout's green checks
//     (`greenGap`, `bigGreenFits`, the corridor ring) read it turned; the refined half-metre
//     ground round a green grows past the old 38 m disc where the outline's reach needs it
//     (`greenRefineReach`); a reach bound read as `greenSize*greenAspect` is
//     `greenSize*Math.max(1,greenAspect)`; the neck and a par three's apron read the turned
//     green's half-width across the line (outline.js `greenHalfAcross`); the false front is laid
//     in the green's own turned frame (on the approach's own heading, `greenFront`, is step 3b's:
//     built and taken out, it cost a desert lawn its rough beside a formation); a path piece cut
//     back to one point is dropped (paths.js); and on the deserts the lawn's edge is rounded where it meets
//     the rock's cap (course.js `lawnMeet`, a 10 m disc, after the bake). The fingerprint now hashes the green's shape fields
//     (aspect, waves, phase, turn, kind), so every hash moves once for that line as well as for
//     the ground. No skeleton draw moves. The range and built courses do not move, to the bit.
// 145: piece 6, part 4, step 3b: a green of a kind is measured in metres all round, and three more
//     kinds. Its distance (outline.js `greenFormDistance`, the shader's `greenFormDistG`) is the
//     outline's value over its gradient, taken twice, so the fringe, the collar, the pin's margin
//     and the bunker's gap are one width round the long axis and the short (within 5%; it was
//     up to 25% at the old 1.25 cap); so the aspect cap is lifted to 1.7, the skeleton's own draw
//     (.95 to 1.33) unclamped and the long kinds drawn longer. Kidney (a bend with a dent on its
//     inside), boomerang (a strong bend on a long frame, short shots) and squared (a fourth wave)
//     join oval, peanut and three-lobe, by the landscape's `greens` weights; two more draws from
//     the green's own stream. The bend floor holds every kind, and the fit also keeps every
//     outline star-shaped. The fingerprint hashes the fourth wave, the bend and the bay. The
//     range and built courses do not move, to the bit (no kind: the old arithmetic).
// 146: piece 6, part 4, step 4: bunkers of a kind (bunker-form.js): pot, oval, crescent, finger
//     and waste, weighted by the landscape's `bunkers` record, from the hole's own ':bunker-shape:'
//     stream (the main stream's draws keep their order and number); turned to play (a fairway
//     bunker along the hole, a greenside one along the green's edge, a crescent bent round it),
//     a fourth wave on fingers and waste, dug by kind (pots 1.5 to 2 m, waste 0.3 to 0.5 m, the
//     rest 1.05), every edge's tightest bend at 2.05 m or more; seam pots 4.4 to 5.4 m across;
//     a bunker standing on a formation's rock is dropped. The outline (turn, bend, wave4) is
//     outline.js's for every reader, and its shader twin reads the slot's shapes texel. A plain
//     bunker (built courses, the range) keeps the old arithmetic, to the bit.
// 147 -- piece 6, part 4, step 6 (ponds in low ground): on a land-first course a pond is sited from
//     the land read (`found.site`, handed in by layoutCourse with the hole's placement): beside
//     the approach, at a dogleg's corner (its inside) or against a par 3's green, the candidate
//     scoring lowest on the read (`pond` x2 less `tpi40`), moved out from the landing cores, the
//     green and the tees, passed over where nearer another hole's corridor, its long half-axis
//     along the land's steeper fall; drawn from ':pond-site:' (the main stream keeps its draws).
//     A pond whose shelf stands over 3 m above its own landing patch's plane within 40 m is
//     dropped. Same outline (banks), shader and texture rows; the radius table is left out.
// 148 -- piece 6, part 4, step 7 (the debts): a par 3's grown green ('none') takes its bend eased
//     by the growth (greenArc is 1/m), so it is the fitted green made bigger and keeps its bend
//     floor; on a landscape with a sea, a pond whose water would stand under BEACH_RISE is refused
//     at its site (its mown bank lay in the sand band); on a formation landscape no rock is read on
//     a pond's own cut bank (cleared to twice WATER_LIP past the water). Step 7b, the same number:
//     the cart paths' shape pass drops a piece under 3 m and its last stitch skips a link under
//     8 m or one passing within 8 m of a loose end (paths.js): paths are not in the fingerprint,
//     and a course with paths can lay them differently.
// 149 -- piece 6, part 4, step 8 (the owner, 11 December 2026: "C: Bring back some large ponds
//     along fairways as well"): on a land-first course a hole's sited pond is, on a ':pond-kind:'
//     draw (POND_LARGE 0.65; never a par 3 or a carry to the green), the large lateral kind (the
//     old lens and banks outside the semi-rough, at the main stream's size, not capped at 30 m),
//     tried at the drawn station and 35, 50 and 65% along on both sides, kept to the sited pond's
//     keep-outs and scored lowest-lying on the read; none fits, the sited pond stands. 64 of 190
//     hole ponds on the land tier at the default water; the main stream's draws are unchanged.
//     Step 8b, the same number (nothing saved at 149 yet): on the Badlands and Mountain the strip at
//     a formation's foot is joined to the landscape's own patches of its ground and then rounded
//     in metres (course.js FOOT.fillet: the byte blended toward its box blur within the strip's
//     reach), so a patch ending a metre inside the strip's line no longer turns the rough's edge
//     at a corner (seed FAIRWAY, Badlands hole index 8, 40 m past the green: 84 degrees in a metre).
// 150 -- piece 6, part 4, step 9: on the two deserts the lawn's edge is rounded where it comes
//     within 2 m of its cap, not 1 (course.js DESERT_FOOT.meet.near), so a rag's steep rise that
//     the cap flattens 1.3 to 1.5 m short of it turns as a curve (Desert Mountain seed 2, 9 holes,
//     hole index 2, side 1, 432.5 m: 33.2 degrees in a metre at 149, 22.6 at most now).
// 151 -- pond-sharp-points (the owner, 19 December 2026: "Yes round them. And also work on them
//     looking less "elliptical ""): a generated pond's water is its form (outline.js pondForm, on a
//     ':pond-form:' draw: fuller, bowed, bayed, rounded as a closed loop, no bend under 2.05 m over
//     a metre of shore) at the place the old lens was sited, pushed and kept; shrunk ponds, lakes
//     and creek-end ponds are rounded to the same floor (pondRound); and the ground crosses every
//     pond's level at a slope of 0.25 (course.js POND_EDGE_SLOPE) instead of touching it flat.
//     Then, same day, unreleased, still 151 ("My answer is C"; "pointed edges in the land around
//     the edge of the ponds"): the bank, shelf, soil, semi-rough and 12 m clear round a pond are
//     measured from the shore along the pond's own angle (outline.js pondShore), not along the line
//     from its centre; and a narrow pond is made shorter and wider (pondForm's stretch).
export const GENERATOR_VERSION=151;

// THE ARCHITECT'S OWN VERSION -- RETIRED with the designer on 2 November 2026
// (the owner). Its history, kept for the record of what Architect built:
// 1: Architect exists (phase 0): a course chosen by style, club, age, story and
//    seed, built for now exactly as Classic builds its defaults.
// 2: phase 1, purpose: the dials become settings (twelve styles, four clubs,
//    four ages, the story's creek); a plan per hole with every bunker and pond
//    placed against a shot from the golfer table, the fairway swelling,
//    necking and tucking round them, templates, greens draining off a front
//    corner; the sequence of holes; the tree line, avenues and dogleg corners.
// 3: phase 2, people: cart paths down every hole and on to the next tee,
//    with bridges over creeks (paths.js) -- a lie of their own that trees and
//    houses keep off.
// 4: phase 2, people: red stakes round water, white ones by the boundary,
//    yardage posts and a rake by every bunker (markings.js).
// 5: phase 2, people: the clubhouse (clubhouse.js), sited near the first tee
//    and last green, solid, its lawn kept clear, the path linked to its door.
// 6: phase 3, the hand: collection areas off a green's low front corner
//    (styles that play along the ground), lobed bunker complexes on the
//    big-bunker styles, thin collars on Links, Sandhills and Minimalist, and
//    divot wear on the tees and in the landing zones.
// 7: phase 4, home: routed from the clubhouse -- each nine pulled home toward
//    its turn, the 10th tee started at the clubhouse, every hole kept within
//    walking reach of home; the fairway widths as tables (faster, the same
//    shape within a centimetre).
// 8: phase 5, built ground and water: mounds by style (framing, spectator
//    banks, chocolate drops) as real ground; rip-rap or tie walls along a
//    pond's faced edge and fountains in big ponds (waterworks.js); a bridge's
//    deck solid; paths take dry ground before a creek, so a bridge crosses
//    rather than running along the bank; and the fairway tucks on the right
//    side (left/right had been swapped since phase 1: 2 of 23 side bunkers
//    were tucked, now 22).
// 9: phase 6, the land's story: field walls, a farmstead, ruins, a landmark,
//    a stone circle and lanterns by The land's story (story.js), solid where
//    they stand; the land's templates -- the Dell's dune, the Alps' ridge,
//    the Barranca's ravine (bridged, no fairway across it, no trees in it),
//    the Pit's wall before a sunken green.
// 10: phase 6, history and life: grassed-over bunkers (hollows) on municipal,
//    old and restored courses; a Restored course's felled avenue left as
//    stumps, not trees; animals and distant people (life.js; drawn only).
// 11: phase 7, the occasion: a Championship venue's stands, scoreboard,
//    towers and marquees (solid; the houses and trees keep off them), its
//    ropes and its crowd by the pin day (occasion.js).
// 12: every landscape's Architect side in one block (biomes.js ARCHITECT; the
//    move alone changed nothing), and its signature templates -- the Dell on
//    Links, the Alps on PNW, the Barranca in the Desert ... -- at 2.5 times
//    their odds there.
// 13: an Architect course's greens blended together, weighted as ponds are,
//    not one after another: a lower green's wide shoulder had been dragging a
//    neighbour's edge down under its pin (8.7% where the contour said 0.9%),
//    and the virtual golfer could not finish three holes.
// 14: an Architect routing pays for the walk to the next tee three times
//    over: the median walk 100 -> 93 m (Classic 98), the longest twentieth
//    283 -> 234 m, nines home 10 -> 11 of 12.
// 15: the owner's review -- cart paths routed across a cost grid (paths.js):
//    off greens, tees, sand and water, round the fairways, walkable grades,
//    joined into one network; the walkers go one way along it. Trees sized
//    by the course's age, a restored course's stumps scattered rather than
//    lined up, and a links joining its fairways in pairs only (four ran
//    together on Links ST-1). The Alps a broad hill (24 m, was a 13 m bank)
//    and every ridge fading into the land at its ends; a path bridging a
//    ravine wall to wall (it walked round its end); four walkers, not three;
//    the mower only on mown rough, none where all the rough grows tall.
// 16: the hand tools (hand-tools.js): a third of holes get a hand-made
//    signature from the seed -- a waste area, a hogsback, a saddle,
//    spectacles, a punchbowl or a tiered green, by style -- built from the
//    same records the course studio's Hand tools make.
// 17: hand-made bunkers stop at the twelve hazards a hole can have drawn
//    (hand-tools.js HAZARD_CAP): a signature's waste area had taken 9 holes
//    in 432 to 13 or 14, the extra sand played but never drawn.
// 18: greens turned to their approach (architect.js approachTurn), their
//    fall, ridge, tier, false front, collection area and greenside bunkers
//    turned with them; and the surface field (surface-field.js): a hole holds
//    up to 24 hazards (hand-tools.js HAZARD_CAP), the bunkers past the
//    shader's twelve slots baked into the field and played from it, so the
//    lobes 17 trimmed are back.
// 19: the owner's review of 31 October 2026. The cart paths are one network
//    joined where they meet (paths.js: the drawn line is the network, loose
//    ends closed, short jogs dropped, a pull-off in a pocket routed from
//    outside it); nothing is built on a path (the clubhouse, the story's
//    buildings, the stands and the houses keep off; the clubhouse's own path
//    routed round it); the Dell's dune broadened from 9 m to 18 m a side,
//    3.6 m to 4 m high, set back short of the green. The studio's Hand tools
//    went at the same time (SCHEMA_VERSION 14), moving no seed.
// 20: the same review, after its captures. The ground behind a tee fades out
//    across the line where the nearest hole changes (course.js land, *NO
//    SEAM*: a 2.4 m bank across Links ST-1's first fairway, the owner's
//    "weird hole"); a path's stub past a junction cut back, its ends kept
//    from folding back on themselves, and the clubhouse's path run up to its
//    front.
// ARCHITECT_VERSION ended at 20 (retired with the designer, 2 November 2026).
// ONE NUMBER PER COURSE. A saved round, course, file or code keeps one integer,
// `generator`; every reader checks `Number.isInteger`. A generated course's
// stamp is GENERATOR_VERSION. (An Architect course's stamp was
// GENERATOR_VERSION*1000 + ARCHITECT_VERSION; one saved before 2 November 2026
// never matches a stamp made now, so it is shown the version notice.)
// BUILT_VERSION: how the game turns a BUILT course -- a file from Fairway
// Course Builder, its land, outlines and trees all stored (course-doc.js) --
// into a world. A built course never runs the generator, so neither number
// above can move it; this can (the field bake, the green patches' blend, how a
// stored tree is drawn and stands). Bump it whenever a built course's ground,
// lie or trees would change for an unchanged file, with a line here. Shown to
// the player like a generator mismatch. (The course-builder branch, 31 October
// 2026; docs/COURSE_BUILDER.md.)
//  1: the first reader (stage 1).
//  2: each green on its own (built-world.js greenParts, 1 November 2026): a
//     hole's green was every green the file stored in one set, so its size
//     and cups moved; now the one under its mark.
//  3: where two ground types meet, a point is the type with the most weight
//     among the four texels round it, not the texel it falls in
//     (built-world.js builtGroundAt, ground.js, 3 November 2026): the edge
//     was a metre-wide staircase, and a lie there can change by half a metre.
//  (Not bumped for the painted fringe, 24 November 2026: an unchanged file
//  plays as it did -- one with no `fringe` keeps its 2 m collar. A file saved
//  since, read by an older copy, plays its greens with no fringe at all; the
//  stamp could not warn it, as no copy compares a file's `builtVersion`, and
//  an online room already needs the same version. COURSE_BUILDER.md, *A
//  fringe only where it is painted*.)
export const BUILT_VERSION=3;
// A BUILT course's stamp is BUILT_STAMP + BUILT_VERSION: no generator made
// it, so neither generator number may flag it, and only BUILT_VERSION can.
export const BUILT_STAMP=1000000;
export const generatorFor=s=>s?.built?BUILT_STAMP+BUILT_VERSION:GENERATOR_VERSION;
// How a stamp reads to a person: "52", "Built 1", or an old Architect
// course's "52 · Architect 1".
export const stampLabel=g=>Number.isInteger(g)&&g>=BUILT_STAMP?`Built ${g-BUILT_STAMP}`:Number.isInteger(g)&&g>=1000?`${Math.floor(g/1000)} · Architect ${g%1000}`:String(g);

// Held here rather than imported so this module stays free of cycles with
// course.js. tests/settings-schema.test.mjs asserts both lists stay in step.
// The landscapes a player may pick: the built ones (biomes.js LAND), in the
// order the nine before the US landscapes goal had, so an endless run or
// Surprise me picking by index lands where it did. regions.js lists them all.
export const BIOME_KEYS=['redwood',
 // Phase 3 of the US landscapes goal (SCHEMA 18): five more on existing models.
 
 // Phase 6 (SCHEMA 20): Texas and the deserts.
 
 // Phase 7 (SCHEMA 21): California and the western mountains.
 
 // Phase 8a (SCHEMA 22): the high desert and the Cross Timbers.
 
 // Phase 8b (SCHEMA 23): Appalachia.
 
 // Phase 8c (SCHEMA 24): the North Woods and the Oregon Dunes.
 'northwoods',
 // The owner's addition, 3 November 2026 (SCHEMA 26): the Dakota Badlands.
 'badlands',
 // The first of the US golf courses' landscapes, 6 November 2026 (SCHEMA 28).
 'parkland',
 // The second, 6 November 2026 (SCHEMA 30).
 'southpines',
 // The third, 7 November 2026 (SCHEMA 32).
 'lowgulf',
 // The fourth, 7 November 2026 (SCHEMA 34).
 'flpalms',
 // Hawaiian Resort, 7 November 2026 (SCHEMA 35).
 'hiresort',
 // Desert Mountain, 7 November 2026 (SCHEMA 36).
 'dmountain',
 // Desert Resort, 7 November 2026 (SCHEMA 37).
 'dresort',
 // Pacific Northwest, 7 November 2026 (SCHEMA 39).
 'pacnw',
 // California Coast, 7 November 2026 (SCHEMA 40).
 'calcoast',
 // Seaside Links, 7 November 2026 (SCHEMA 41).
 'seaside',
 // Mountain, 8 November 2026 (SCHEMA 44).
 'mountains',
 // Prairie and Sand Hills, 8 November 2026 (SCHEMA 45).
 'prairie'];
// How turf is mown (26 November 2026): one pass in stripes, or two passes
// crossing -- square to the line (checkerboard) or at 45 degrees (diamonds).
// Their order is the shader's code (ground.js `mowStyle`): 0, 1, 2.
export const MOW_STYLES=['stripes','checker','diamonds'];
export const MOW_NAMES={stripes:'Stripes',checker:'Checkerboard',diamonds:'Diamonds'};
// COURSE DIFFICULTY (schema 53; piece 6, part 5): the owner's five names. The factors each step
// applies are difficulty.js's; kept here so this module imports nothing but layout-drawing.js.
export const DIFFICULTY_KEYS=['beginner','casual','standard','tough','championship'];
export const DIFFICULTY_NAMES={beginner:'Beginner',casual:'Casual',standard:'Standard',tough:'Tough',championship:'Championship'};

// Third entry is a note for the group, used where the context belongs to the
// whole category rather than to any one control.
export const CATEGORIES=[
 // No note (the 1.0 polish, studio round 2): it was about yardage and sat
 // over the landscapes; the length's own help says the same.
 ['course','Course'],
 ['landscape','Land & routing','Left and right turns are balanced across the course, and each turning point varies up to 22 points either side of your setting.'],
 ['turf','Fairways, greens & bunkers'],
 ['water','Water','The depths set each pond and lake at its deepest; every shore still slopes to nothing at the bank. Rivers and creeks are new: they may cross fairways but go round tees, greens, ponds and bunkers, and a course with no room for one gets fewer.'],
 ['scenery','Trees & scenery'],
];

// `short` is the label shown when a control sits inside a settings box that
// already names the feature -- "Frequency" under a box headed Ponds. `label`
// remains the full name and is what assistive technology is given, so adding
// one here never costs a screen reader the noun. Only worth setting for a
// field that lives in a LABELLED group in main.js's FIELD_GROUPS; anywhere
// else it is ignored.
export const SETTINGS=[
 // COURSE DIFFICULTY (schema 53; piece 6, part 5; the owner: "options that make a course easier or
 // harder", the five names theirs). One choice that moves the sliders below together
 // (difficulty.js `applyDifficulty`); Standard is the course every setting makes on its own.
 {key:'difficulty',category:'course',kind:'choice',options:DIFFICULTY_KEYS,names:DIFFICULTY_NAMES,def:'standard',label:'Course difficulty',tip:'How hard the holes play, in five steps. Standard is the course your other settings make. Easier steps widen the fairways, grow the greens and flatten their slopes, put fewer and shallower bunkers and less water in play, keep the woods further back and bring back a band of plain rough beside the holes; Beginner and Casual do not cut a pond into the fairway short of a green. Tough and Championship do the opposite. The land itself is the same on every step. The sliders below still fine-tune the course: a step scales what they are set to.'},
 {key:'holes',category:'course',kind:'choice',options:[9,18],def:9,label:'Holes',tip:'How many holes the course contains. A saved course is fixed at this length.'},
 {key:'seed',category:'course',kind:'text',max:50,def:'EVERGREEN',label:'Course seed',tip:'The same seed and settings rebuild the same course, within one generator version.'},
 {key:'courseYards',category:'course',kind:'range',min:s=>s.holes*110,max:s=>s.holes*470,step:10,unit:' yd',def:3240,label:'Course length',tip:'Target total yardage from the blue tees; all three tee sets are built, and each golfer picks theirs when playing. Par stays within 68–72 for eighteen holes or 34–36 for nine; past those limits the holes keep changing length while par holds.'},

 {key:'biome',category:'course',kind:'choice',options:BIOME_KEYS,def:'pacnw',label:'Landscape',tip:'Regional planting, ground colours, light, temperature and altitude.'},
 // `season` was here until schema 50: the round's now (PLAY_KEYS, seasons.js).
 {key:'landform',category:'landscape',kind:'range',min:0,max:100,step:1,unit:'%',def:70,label:'Landscape character',tip:'How much the country around the holes stands out: its mountains, dunes, mesas or island channels. The land rises and falls on both sides of a hole. With Elevation severity also at 0 the land is flat.'},
 {key:'elevation',category:'landscape',kind:'range',min:0,max:100,step:1,unit:'%',def:35,label:'Elevation severity',tip:'Height change along the playing corridors, taken from the land they lie on. The land is made first and the holes are found on it, so 0 keeps the landscape\'s own shape, gentler, and 0 with Landscape character also at 0 is flat land. At the top end a hole climbs or falls tens of metres, while tees and greens keep gentle surfaces.'},
 {key:'blindTees',category:'landscape',kind:'range',min:0,max:100,step:5,unit:'%',def:0,label:'Blind tee shots',tip:'How often a tee shot is left blind. A tee complex is normally raised until the shot clears the ground in front of it; this is the share of holes allowed to keep the hidden landing area instead. Only holes the land makes blind are affected, so the true rate tops out around one in five.'},
 // THE ROUGH BORDER (schema 51, generator 123; the owner, the night of 7 to 8 December 2026: "Maybe
 // it would be best if we also gave it a setting in the generator"; "we should not interrupt it at
 // default settings"). Off: the band along the holes taken away (carry-ground.js openCarry); on: the
 // band of plain rough kept, each landscape along its holes as at generator 122.
 {key:'roughBorder',category:'landscape',kind:'toggle',def:false,label:'Rough border along holes',short:'Rough border',tip:'Off: each landscape\'s natural ground (native grass, heather, sand, marsh) comes right up to the mown grass -- round the tees, in front of and beside the fairways, round the greens -- wherever it grows; bare rock grows up to the tees but stays back from the fairways and greens, as a ball on rock bounces hard (the Badlands\' formations and Mountain\'s cliffs are rock right down to their foot). On: a band of plain rough is kept along every hole, which is easier to play. The desert landscapes keep their lawns either way.'},

 // THE LAYOUT DRAWING (schema 54; piece 6, part 6), where the ready-made shape (`footprint`) sat.
 // Never rolled: `randomSettings` throws away the shape's old draw in its place. Its control is
 // the drawing screen (layout-draw-ui.js), in the Course studio and the Builder's Generate door
 // (part 6, step 3).
 {key:'layoutDrawing',category:'landscape',kind:'drawing',def:'',max:DRAWING_MAX_LENGTH,label:'Course layout',tip:'Draw a rough layout by hand: one line for the whole course, or one line for each hole. Hole 1 starts where the line starts. The land is made first and the holes are found on it, so the game follows your drawing as well as the land allows: a hole may go round a hill, a cliff or the sea. Not drawn, the land decides.'},
 {key:'spacing',category:'landscape',kind:'range',min:8,max:65,step:1,unit:' m',def:18,label:'Space between hole corridors',tip:'Clearance the hole finder keeps between neighbouring corridors.'},
 {key:'doglegs',category:'landscape',kind:'range',min:0,max:100,step:1,unit:'%',def:65,label:'Dogleg frequency',tip:'How many par 4s and 5s should bend. It is a lean, not an exact share: the holes are laid where the land suits them, so at 0 most holes run straight but some still bend. Par 3s are always straight. Left and right turns are balanced across the course.'},
 {key:'doglegAngle',category:'landscape',kind:'range',min:0,max:70,step:1,unit:'°',def:45,label:'Maximum dogleg turn',tip:'The largest turn a dogleg may take.'},
 {key:'doglegPosition',category:'landscape',kind:'range',min:30,max:75,step:1,unit:'% along hole',def:55,label:'Dogleg turning point',tip:'Where the bend sits along the hole. Each hole varies up to 22 points either side of this.'},

 {key:'width',category:'turf',kind:'range',min:20,max:92,step:1,unit:' m',def:38,label:'Typical fairway width',tip:'A guideline, not a constant. Each side is generated independently, so the fairway widens into landing areas and pinches at approaches. The top of the range is a hundred yards, which is links territory rather than a normal fairway.'},
 // MOWING STYLES (the owner, 26 November 2026: "let's make it a setting for
 // the courses in the generator as well as the builder ... add settings for
 // the mowing style for greens, approaches, and fairways"). Looks only: the
 // ball plays the same (ground.js). A built course carries its own in its
 // file, an approach's among them (course-doc.js `mowing`); a generated
 // course has no approaches.
 {key:'mowFairway',category:'turf',kind:'choice',options:MOW_STYLES,names:MOW_NAMES,def:'stripes',label:'Fairway mowing',tip:'How the fairways are cut: in straight stripes along the hole, a checkerboard of two passes across each other, or diamonds of two passes at an angle. Looks only; the ball plays the same.'},
 {key:'mowGreen',category:'turf',kind:'choice',options:MOW_STYLES,names:MOW_NAMES,def:'diamonds',label:'Green mowing',tip:'How the greens are cut: straight stripes, a checkerboard or diamonds. Looks only; the ball rolls the same.'},
 {key:'fringe',category:'turf',kind:'range',min:0,max:6,step:.25,unit:' m',def:2,label:'Green fringe width',tip:'The closely mown collar around each green.'},
 {key:'semiRough',category:'turf',kind:'range',min:0,max:15,step:.5,unit:' m',def:6,label:'Semi-rough width',tip:'The intermediate cut between fairway and rough.'},
 {key:'greenShape',category:'turf',kind:'range',min:0,max:100,step:5,unit:'%',def:30,label:'Green shape',short:'Irregularity',tip:'How far a green departs from an oval. At 0 every green is an oval, turned to face the shot in. From the default up, some greens take other kinds: a peanut with a pinched waist on a long approach, three soft lobes or a bent boomerang on a short one, a kidney curled round a dent, now and then a squared green; higher, more of them, and every outline more irregular. Raising it also EVENS OUT the waves that make the outline, so no single one takes over — letting one dominate is what turns a green into a clean three-lobed flower rather than a golf green. Edges stay gently curved at any setting.'},
 {key:'greenScale',category:'turf',kind:'range',min:60,max:160,step:5,unit:'%',def:100,label:'Green size',short:'Size',tip:'How big the putting surfaces are. At 100% a typical green is about 6,000 square feet, the size of an average American green; at 160% about 14,000, the sprawling greens of a links; at 60% about 2,000, as small as the smallest famous greens. The slopes on a green grow and shrink with it, so a bigger green is not a steeper one.'},
 {key:'bunkerShape',category:'turf',kind:'range',min:0,max:100,step:5,unit:'%',def:30,label:'Bunker shape',short:'Irregularity',tip:'How ragged the outline of a bunker is. Low is a smooth oval; high gives waisted and lobed sand. Each landscape has its own kinds of bunker (pots on the links, crescents and fingers on parkland courses, wide waste bunkers in the desert), all turned to the play; at 0 every bunker is a smooth oval, still turned. Green-side bunkers are re-fitted to the green after shaping, so they keep the gap they are told to leave whatever this is set to.'},
 {key:'greenDifficulty',category:'turf',kind:'range',min:0,max:100,step:1,unit:'%',def:35,label:'Green slope & difficulty',tip:'Slope and contour on the putting surfaces. At 0 greens are level; higher settings add tilts, rolls, ridges, tiers and bowls, each green with a character of its own. The top of the range is severe: championship relief, with tier faces well past ten per cent.',
  // NOT A SETTING, a caution the studio shows: past `above` the slider turns red,
  // this note stays under it and a toast says so once as it is crossed. 75 is
  // where a green's average slope (3.8%) passes the 3% that guidance gives for
  // most of a putting surface; at 90 the greens are as severe as 100 used to be.
  warn:{above:75,toast:'Greens past 75% are extremely difficult.',text:'Past 75% these are harder than almost any real course: most of the green is steeper than the 3% greens are usually built to, and there is less and less level ground to cut a cup. 90% is as severe as the old 100%, and 100% is extreme — expect three-putts.'}},
 {key:'raisedGreens',category:'turf',kind:'range',min:0,max:100,step:5,unit:'%',def:25,label:'Raised greens',short:'Share of greens',tip:'The share of greens built up above the ground around them, with banks falling away beyond the collar. A shot that misses runs down the bank, and the chip back has to climb it. The putting surface itself is unchanged.'},
 {key:'sunkenGreens',category:'turf',kind:'range',min:0,max:100,step:5,unit:'%',def:10,label:'Punchbowl greens',short:'Share of greens',tip:'The share of greens set down into a hollow, with the ground rising around them. Shots that miss tend to be fed back toward the green. Raised and punchbowl greens together never exceed every green.'},
 {key:'falseFronts',category:'turf',kind:'range',min:0,max:100,step:5,unit:'%',def:20,label:'False fronts',short:'Share of greens',tip:'The share of greens whose front few metres fall away toward the fairway, so an approach that lands just short of the shelf rolls back off the green. How far the front drops follows the green slope setting; at 0 the green is still level.'},

 {key:'pinDay',category:'turf',kind:'choice',options:['Thursday','Friday','Saturday','Sunday'],def:'Thursday',label:'Pin difficulty',tip:'Which day of a tournament the cups are cut for. Thursday takes the flattest ground with the most green around it; Friday, Saturday and Sunday move to progressively more slope and tighter edges. No day will cut a cup somewhere a ball cannot come to rest. Hole locations work front, middle, back and around again as the round goes on.'},

 {key:'bunkerCount',category:'turf',kind:'int',min:0,max:8,step:1,def:5,label:'Bunkers per hole · up to',tip:'An upper target. Placements that would overlap a green, tee or pond are dropped, so holes often carry fewer.'},
 {key:'fairwayBunkers',category:'turf',kind:'range',min:0,max:100,step:1,unit:'%',def:35,label:'Fairway bunker occurrence',tip:'Chance that each non-greenside bunker sits inside the fairway rather than beside it, creating a choice of landing lines.'},
 {key:'bunkerGap',category:'turf',kind:'range',min:0,max:15,step:.5,unit:' m',def:2,label:'Greenside bunker gap from fringe',tip:'Turf left between a greenside bunker and the fringe. Zero lets them touch.'},

 {key:'water',category:'water',kind:'range',min:0,max:100,step:1,unit:'%',def:35,label:'Pond frequency',short:'Frequency',tip:'How often a pond is attempted on each hole. Large ponds crowd each other and the corridors, so high settings place fewer than requested. Island courses have no inland water: the ocean is the hazard.'},
 {key:'pondSize',category:'water',kind:'range',min:40,max:300,step:10,unit:' m',def:120,label:'Typical pond size',short:'Typical size',tip:'Scales both pond dimensions. Banks are anchored outside the fairway edge, so a larger pond grows away from play rather than into it.'},
 {key:'lakes',category:'water',kind:'int',min:0,max:3,step:1,def:0,label:'Large lakes',short:'How many',tip:'Open water placed away from the playing corridors, using the pond depth range above. Not placed on island courses, where the ocean is the hazard.'},
 {key:'lakeSize',category:'water',kind:'range',min:60,max:460,step:10,unit:' m',def:160,label:'Typical lake diameter',short:'Typical diameter',tip:'At the top of the range open ground runs out and fewer lakes are placed than requested.'},
 {key:'waterMin',category:'water',kind:'range',min:.2,max:8,step:.1,unit:' m',def:.5,label:'Minimum water hazard depth',short:'Minimum',tip:'The shallowest a pond or lake’s deepest point may be. Shores still slope to nothing at the bank.'},
 {key:'waterMax',category:'water',kind:'range',min:.2,max:12,step:.1,unit:' m',def:2.5,label:'Maximum water hazard depth',short:'Maximum',tip:'The deepest a pond or lake’s deepest point may be. Coastal channel floors respect this too.'},

 {key:'rivers',category:'water',kind:'int',min:0,max:2,step:1,def:0,label:'Rivers',short:'How many',tip:'Wide meandering channels that may cross fairways or run between holes. Tees, greens, ponds and bunkers are routed around. Not placed on island courses, where the ocean is the hazard.'},
 {key:'creeks',category:'water',kind:'int',min:0,max:3,step:1,def:0,label:'Creeks',short:'How many',tip:'Narrow meandering channels. Each channel draws its own bearing, so creeks and rivers never run parallel. Not placed on island courses, where the ocean is the hazard.'},
 {key:'riverWidth',category:'water',kind:'range',min:6,max:30,step:1,unit:' m',def:14,label:'River width',short:'Width',tip:'Width of the open water in a river channel.'},
 {key:'creekWidth',category:'water',kind:'range',min:1.5,max:6,step:.5,unit:' m',def:3,label:'Creek width',short:'Width',tip:'Width of the open water in a creek channel.'},
 {key:'streamDepth',category:'water',kind:'range',min:.3,max:3,step:.1,unit:' m',def:1.2,label:'Channel depth',short:'Depth',tip:'How far a river bed sits below its water surface. Creeks use 60% of this.'},
 {key:'streamBends',category:'water',kind:'range',min:0,max:100,step:1,unit:'%',def:55,label:'Channel meandering',short:'Meandering',tip:'How much the channels wander. Bends are limited so a bank never folds through itself.'},

 {key:'trees',category:'scenery',kind:'range',min:0,max:100,step:1,unit:'%',def:65,label:'Tree density',tip:'Planting density outside the playing corridors. Trunks collide with the ball; foliage does not.'},
 {key:'greenTrees',category:'scenery',kind:'range',min:0,max:100,step:5,unit:'%',def:40,label:'Trees close to greens',short:'Closeness',tip:'How far planting comes in around a green. The APPROACH stays open at every setting — the side your shot comes in from is kept clear so there is always somewhere to land — and this moves the trees behind and to the sides. At 0 they stand well back, as they used to; at 100 they close right in on the collar.'},
 // THE WOODS' SETBACK (schema 52; stands.js `landStandField`, course.js): the nearest the woods set
 // by the land may stand to play. The default is `STAND_FIELD.clearMin`, held equal to it by
 // tests/stands.test.mjs, so a course at the default plants generator 131's woods. 15 to 80 m PLACED.
 {key:'woodsSetback',category:'scenery',kind:'range',min:15,max:80,step:5,unit:' m',def:25,label:'Woods setback from holes',short:'Setback from holes',tip:'The nearest the uncut woods may come to a hole. The woods stand where the land puts them and wander back from play, close in places and far in others; this sets how close the closest of them may come. Lower brings the trees in tighter, which is harder to play; higher keeps them well back. Single trees in the open and the trees round the greens have their own settings.'},
 {key:'fairwayFeature',category:'scenery',kind:'range',min:0,max:100,step:5,unit:'%',def:20,label:'Feature tree or rocks in a fairway',short:'Occurrence',tip:'How often a hole gets a specimen tree or a cluster of stones standing in its own short grass, the way a famous hole often does. Placed so it is never on your tee shot and never seals the hole off: there is always a playable route past it, on at least one side.'},
 {key:'homes',category:'scenery',kind:'toggle',def:false,label:'Line fairways with houses',short:'Line the fairways',tip:'Houses on dry, gently sloping rough away from greens and tees. They are scenery: balls pass through them.'},
 {key:'homeDensity',category:'scenery',kind:'range',min:0,max:100,step:1,unit:'%',def:45,label:'House occurrence',short:'Occurrence',tip:'How often a suitable site is built on.'},
 {key:'homeSetback',category:'scenery',kind:'range',min:20,max:70,step:1,unit:' m',def:35,label:'House setback from semi-rough',short:'Setback from semi-rough',tip:'How far back from the playing corridor the houses sit.'},
 {key:'residentialOB',category:'scenery',kind:'toggle',def:false,label:'Houses play as out of bounds',short:'Play as out of bounds',tip:'Off, a ball simply rebounds off walls and roofs and stays in play. On, reaching a house costs a penalty stroke and you replay from your previous lie, as a residential boundary would. Houses are solid either way.'},
 // `wind` and `windDirection` were the last two entries here until schema 49:
 // the round's now (WIND_LEVELS below, PLAY_KEYS).
];

// THE ROUND'S WIND (piece 2, step C6, 5 December 2026). The owner's four
// strengths ("A: No wind 0, Light 4, Medium 10, Strong 16"), one list that
// the round's mint, the menu, the week's board and the forecast all read. A
// round starts on Light, today's old default. The direction is not a level:
// each round draws its own (stroke-wind.js `roundWindDirection`). Kept here,
// in the module everything else imports, so no reader has to import the
// weather to name a strength.
export const WIND_LEVELS=Object.freeze([
 Object.freeze({id:'none',name:'No wind',mph:0}),
 Object.freeze({id:'light',name:'Light',mph:4}),
 Object.freeze({id:'medium',name:'Medium',mph:10}),
 Object.freeze({id:'strong',name:'Strong',mph:16}),
]);
export const DEFAULT_WIND_LEVEL='light';
export const windLevel=id=>WIND_LEVELS.find(l=>l.id===id)||WIND_LEVELS.find(l=>l.id===DEFAULT_WIND_LEVEL);
// The level a number of miles an hour is, or null (an old course's 7 mph).
export const levelOfMph=mph=>WIND_LEVELS.find(l=>l.mph===mph)||null;
// TODAY'S WIND: 4 mph toward 65 degrees, the two old defaults. What a save
// from before schema 49 without the keys meant, and what stays fixed where
// scores must stay comparable: practice challenges and the challenge of the
// week (medals were set in it), the course studio's preview, a tour event
// whose course carries none, a friend's code that carries none (rival.js).
export const STEADY_WIND=Object.freeze({wind:4,windDirection:65});
// The bounds the old sliders had, kept for anything a save or a code carries.
export const isWindMph=v=>Number.isFinite(v)&&v>=0&&v<=25;
export const isWindBearing=v=>Number.isFinite(v)&&v>=0&&v<=359;
// THE ROUND'S SEASON (schema 50): spring or autumn as chosen, anything else
// summer. Written out rather than imported so this module imports nothing (but
// the pure layout-drawing.js);
// held equal to seasons.js `roundSeason` (without its tropical rule) by
// tests/settings-schema.test.mjs.
export const roundSeasonChoice=v=>v==='spring'||v==='autumn'?v:'summer';

export const FIELD=Object.fromEntries(SETTINGS.map(f=>[f.key,f]));
export const DEFAULT_COURSE=Object.fromEntries(SETTINGS.map(f=>[f.key,f.def]));
export const generationKeys=()=>SETTINGS.map(f=>f.key);
export const bound=(v,s)=>typeof v==='function'?v(s):v;

// Relationships a single field cannot express on its own.
const CONSTRAINTS=[
 {test:s=>s.waterMin<=s.waterMax,message:'Minimum water depth cannot exceed the maximum.'},
];

// A surprise course. Fields carry their own `vary` band because the extremes of
// several sliders make courses nobody wants to play; `holes` deliberately has
// none, so a surprise round is always a nine and never a ten-second wait.
const VARY={biome:true,homes:true,
 courseYards:s=>[s.holes*300,s.holes*400],landform:[25,95],elevation:[10,75],spacing:[12,40],
 doglegs:[30,90],doglegAngle:[25,60],doglegPosition:[40,70],width:[28,50],fringe:[1,4],semiRough:[3,10],
 greenDifficulty:[15,70],raisedGreens:[0,50],sunkenGreens:[0,25],falseFronts:[0,40],bunkerCount:[2,7],fairwayBunkers:[10,70],bunkerGap:[0,6],
 water:[10,70],pondSize:[80,190],waterMin:[.4,1.5],waterMax:[2,5],lakes:[0,2],lakeSize:[110,260],
 rivers:[0,1],creeks:[0,2],riverWidth:[8,20],creekWidth:[2,5],streamDepth:[.6,2],streamBends:[25,85],
 trees:[25,85],homeDensity:[25,70],homeSetback:[25,55]};
const SEED_WORDS=['WANDER','HORIZON','WILDFLOWER','SOLSTICE','EMBER','THICKET','MERIDIAN','HOLLOW','QUARRY','TIDELINE'];
export function randomSettings(rng=Math.random,overrides={}){
 const s={...DEFAULT_COURSE};
 s.seed=SEED_WORDS[Math.floor(rng()*SEED_WORDS.length)]+'-'+Math.floor(1000+rng()*9000);
 for(const f of SETTINGS){
  // THE SHAPE'S DRAW, STILL TAKEN AND THROWN AWAY (schema 54): `footprint` stood here and took one
  // roll; the drawing in its place is never rolled. Dropping the draw would move every later roll,
  // every Endless hole with them (as the wind's two below). tests/round-wind.test.mjs pins them.
  if(f.key==='layoutDrawing'){rng();continue;}
  const vary=VARY[f.key];
  if(!vary)continue;
  if(f.kind==='choice'){s[f.key]=f.options[Math.floor(rng()*f.options.length)];continue;}
  if(f.kind==='toggle'){s[f.key]=rng()<.5;continue;}
  const [lo,hi]=typeof vary==='function'?vary(s):vary,step=f.step||1;
  const snapped=Math.round((lo+rng()*(hi-lo))/step)*step;
  // Snapping to the step can land a hair outside the field's own bounds.
  s[f.key]=Math.min(bound(f.max,s),Math.max(bound(f.min,s),Number(snapped.toFixed(3))));
 }
 // THE WIND'S TWO DRAWS, STILL TAKEN AND THROWN AWAY (schema 49). The wind
 // was the last two rolls here (0-14 mph, then a bearing) until it became the
 // round's. Endless draws a hole's length from this same stream AFTER the
 // roll (endless.js `endlessHole`), so dropping the two draws would grow every
 // Endless hole, and the menu's showcase hole, at another length: ground the
 // fingerprint tool never sees. tests/round-wind.test.mjs pins the rolls.
 rng();rng();
 return validateSettings({...s,...overrides});
}

export function validateSettings(input={}){
 const s={...DEFAULT_COURSE,...input};
 for(const f of SETTINGS){
  const v=s[f.key];
  if(f.kind==='text'){if(typeof v!=='string'||!v.trim().length||v.length>f.max)throw Error(`${f.label} must be 1–${f.max} characters.`);continue;}
  if(f.kind==='toggle'){if(typeof v!=='boolean')throw Error(`${f.label} must be on or off.`);continue;}
  if(f.kind==='choice'){if(!f.options.includes(v))throw Error(`${f.label} is not a recognised option.`);continue;}
  // A drawing is set right, never refused: a course code from a stranger with a broken one loads
  // with none (layout-drawing.js `normaliseDrawing`).
  if(f.kind==='drawing'){s[f.key]=normaliseDrawing(v);continue;}
  const lo=bound(f.min,s),hi=bound(f.max,s);
  if(!Number.isFinite(v)||v<lo||v>hi)throw Error(`${f.label} must be between ${lo} and ${hi}${f.unit||''}.`);
  if(f.kind==='int'&&!Number.isInteger(v))throw Error(`${f.label} must be a whole number.`);
 }
 // The round's wind (schema 49), when the object carries it: the old sliders'
 // bounds. Absent is allowed: a course has none.
 if(s.wind!==undefined&&!isWindMph(s.wind))throw Error('Wind speed must be between 0 and 25 mph.');
 if(s.windDirection!==undefined&&!isWindBearing(s.windDirection))throw Error('Wind direction must be between 0 and 359°.');
 // The round's season (schema 50), when the object carries it: set right, never
 // refused. A profile's Replay record skips migration and may still hold
 // 'today' or 'winter'; it loads as summer.
 if(s.season!==undefined)s.season=roundSeasonChoice(s.season);
 for(const c of CONSTRAINTS)if(!c.test(s))throw Error(c.message);
 return s;
}

// THE STARTING COURSE: what a NEW course is, where the game or the builder
// makes one up (the owner, 12 November 2026, who set every figure below).
//
// `DEFAULT_COURSE` means two things, and only one of them can move. It is what
// a new course starts as -- and it is also what a MISSING KEY MEANS: a course
// code carries only its differences from it (`settingsDiff`), an Endless hole
// is rolled on top of it, the fixed Challenge Course and the range are grown
// from it, and every landscape's fingerprint is taken at it. Changing a `def`
// to change the first would change all of the second: old codes would decode
// to other courses, a saved Endless run would get other ground, every
// challenge's spots would move, and `GENERATOR_VERSION` would owe a bump that
// starts every week's bests again. So the defaults stay, and the owner's
// choices sit here as a short list of differences from them.
//
// WHO USES IT, AND NOBODY ELSE WITHOUT THE OWNER SAYING SO: the course of the
// week (weekly.js, from week 149), Surprise me (`surpriseSettings`), the
// Course Builder's Generate door when nothing is opened into it
// (builder/door-generate.js) and the Challenge Course (challenges.js). NOT
// Endless -- the owner: it "needs to stay highly variable", so its holes keep
// rolling across the wide bands on the bare defaults -- and not the range or
// the game's own course studio.
//
// CHANGING A FIGURE HERE CHANGES THE COURSE OF THE WEEK ON EVERY COPY, this
// week's included, under bests already saved, AND THE CHALLENGE COURSE under
// every medal -- and may leave the Challenge Course without a hole for a
// challenge, which tests/challenge-spots.test.mjs catches. Treat this list
// as part of both (PROJECT_HANDOFF, *The course of the week is the date*).
//
// Not a second list of defaults to keep in step: only the keys that differ,
// each checked against the schema's own bounds (tests/settings-schema.test.mjs).
export const STARTING_CHOICES=Object.freeze({
 doglegs:30,
 width:42,semiRough:4,greenShape:70,greenScale:110,raisedGreens:5,sunkenGreens:5,falseFronts:5,
 fairwayBunkers:20,bunkerShape:90,bunkerGap:4,
 water:15,waterMin:2,waterMax:5,lakes:1,
 trees:80,greenTrees:50,fairwayFeature:5,
});
export const STARTING_COURSE=Object.freeze(validateSettings({...DEFAULT_COURSE,...STARTING_CHOICES}));
// SURPRISE ME: a rolled nine on the starting course. PLACED by Claude (12
// November 2026; the owner said "make them the default settings for surprise
// me" and not how a default sits with a roll): every setting the owner chose
// is HELD at their figure, and everything they did not name still rolls --
// the seed, the landscape, the length, the land, the bends' angle and place,
// the greens' difficulty, how many bunkers, ponds, rivers and creeks, and the
// houses (the wind rolled too until schema 49; it is the round's now). Rolling the chosen ones across their old bands would
// have put water back to 70% and raised greens to 50% on a course whose owner
// had just set them to 15 and 5. The roll itself is `randomSettings`,
// untouched, because Endless rolls its holes with it and a saved run must
// grow the holes it always did.
export const surpriseSettings=(rng=Math.random)=>randomSettings(rng,STARTING_CHOICES);

// Each entry upgrades a settings object from that version to the next one.
const MIGRATIONS={
 // 1 -> 2: the per-tee toggles never did anything, since all three tee sets are
 // always built and the playing tee is a round setting. Ponds gained a size
 // control; 120 reproduces the dimensions those saves were generated with.
 1:s=>{const {teeBlue,teeWhite,teeRed,...rest}=s;return {...rest,pondSize:120};},
 // 2 -> 3: houses became solid. Existing courses keep the forgiving default, so
 // nobody's saved course silently starts costing penalty strokes.
 2:s=>({...s,residentialOB:false}),
 // 3 -> 4: hole locations move through the week. A save made before that has no
 // pinDay, and the cup it was played with sat in the middle of the green, so
 // Thursday -- the gentlest setup, nearest the middle -- is the honest default
 // for it rather than whatever a later day would cut.
 3:s=>({...s,pinDay:'Thursday'}),
 // 4 -> 5: tee complexes are now raised until the shot clears the ground in
 // front of them, and `blindTees` is the share of holes allowed to keep the
 // blind shot instead. A save from before this predates the raising entirely,
 // so there is no value that reproduces it -- and it does not need one, since
 // the generator version already puts that change to the player rather than
 // applying it silently. It takes the default.
 4:s=>({...s,blindTees:0}),
 // 8 -> 9: raised greens, punchbowl greens and false fronts. A save from before
 // had none of them, so it keeps none rather than taking the defaults; its
 // greens still change shape (GENERATOR_VERSION 33), which the player is told.
 8:s=>({...s,raisedGreens:0,sunkenGreens:0,falseFronts:0}),
 // 9 -> 10: the ball-flight profile (speed, launch, spin and axis biases, with
 // its high/low/draw/fade presets) is gone. The Swing Meter replaced it on 14
 // October 2026 with a curve, a height and a spin dial chosen shot by shot
 // (swing-meter.js); a saved bias has nothing left to apply to.
 9:s=>{const {flightProfile,...rest}=s;return rest;},
 // 10 -> 11: `greenScale` added (the owner, 15 October 2026). 100 is the size
 // every green was drawn at before, so a saved course keeps its greens.
 10:s=>({...s,greenScale:100}),
 // 11 -> 12: the designer and the Architect's dials. Nothing to write: a save
 // from before has no designer, takes the default -- Classic -- and is built
 // exactly as it was (tests/designer.test.mjs loads one to prove it).
 11:s=>s,
 // 12 -> 13: the hand-shaped features. Nothing to write: a save from before
 // has none and takes the default, an empty list (tests/hand-tools.test.mjs
 // loads one to prove it).
 12:s=>s,
 // 13 -> 14: the studio's Hand tools withdrawn; whatever they shaped goes
 // (tests/hand-tools.test.mjs loads a save that carried some).
 13:s=>{const {archHand,...rest}=s;return rest;},
 // 14 -> 15: Haunted Hollow removed; a course on it opens on Autumn, the
 // landscape that stood in for it out of season (tests/settings-schema.test.mjs).
 14:s=>s.biome==='haunted'?{...s,biome:'autumn'}:s,
 // 15 -> 16: Architect removed; its designer and four dials go, and the course
 // is the generator's of the same seed (tests/settings-schema.test.mjs).
 15:s=>{const {designer,archStyle,archClub,archAge,archStory,...rest}=s;return rest;},
 // 16 -> 17: the landscapes' new keys (regions.js OLD_KEYS, held equal to this
 // by tests/landscapes-complete.test.mjs; written out so this module imports
 // nothing).
 16:s=>{const to={pnw:'puget',desert:'sonoran',mountain:'rockies',midwest:'heartland',island:'keys',autumn:'newengland',lakeshore:'lakedunes'}[s.biome];return to?{...s,biome:to}:s;},
 // 17 -> 18: five landscapes added to the choice (High Plains, Sand Hills,
 // Old Northeast, Pine Barrens, Alaska); no save changes shape.
 17:s=>s,
 // 18 -> 19: five more landscapes (the South); no save changes shape.
 18:s=>s,
 // 19 -> 20: six more landscapes (Texas and the deserts); no save changes shape.
 19:s=>s,
 // 20 -> 21: six more landscapes (California and the western mountains); no save changes shape.
 20:s=>s,
 // 21 -> 22: three more landscapes (the high desert, the Cross Timbers); no save changes shape.
 21:s=>s,
 // 22 -> 23: three more landscapes (Appalachia); no save changes shape.
 22:s=>s,
 // 23 -> 24: three more landscapes (the North Woods, the Oregon Dunes, Hawaii); no save changes shape.
 23:s=>s,
 // 24 -> 25: the round's season (the US landscapes goal, step 9). An old save
 // has none: today's, the default, which is what it would have been drawn in
 // had seasons existed; filled in by the defaults.
 // (Since schema 50 MIGRATIONS[49] turns 'today' and a missing season to summer.)
 24:s=>s,
 // 25 -> 26: one more landscape (the Badlands); no save changes shape.
 25:s=>s,
 // 26 -> 27: one more landscape (Desert Resort); no save changes shape.
 26:s=>s,
 // 27 -> 28: one more landscape (Classic Parkland); no save changes shape.
 27:s=>s,
 // 28 -> 29: the six landscapes Classic Parkland replaced leave (regions.js OLD_KEYS).
 28:s=>{const to=['newengland','oldnortheast','heartland','bluegrass','ozarks','crosstimbers'].includes(s.biome);return to?{...s,biome:'parkland'}:s;},
 // 29 -> 30: one more landscape (Southern Pines); no save changes shape.
 29:s=>s,
 // 30 -> 31: the three landscapes Southern Pines replaced leave (regions.js OLD_KEYS).
 30:s=>['piedmont','longleaf','pinebarrens'].includes(s.biome)?{...s,biome:'southpines'}:s,
 // 31 -> 32: one more landscape (Lowcountry and Gulf); no save changes shape.
 31:s=>s,
 // 32 -> 33: the three landscapes Lowcountry and Gulf replaced leave (regions.js OLD_KEYS).
 32:s=>['lowcountry','bayou','gulfcoast'].includes(s.biome)?{...s,biome:'lowgulf'}:s,
 // 33 -> 34: one more landscape (Florida Palms); no save changes shape.
 33:s=>s,
 // 34 -> 35: one more landscape (Hawaiian Resort); no save changes shape.
 34:s=>s,
 // 35 -> 36: one more landscape (Desert Mountain); no save changes shape.
 35:s=>s,
 // 36 -> 37: one more landscape (Desert Resort); no save changes shape.
 36:s=>s,
 // 37 -> 38: the five landscapes Florida Palms, Hawaiian Resort and Desert Resort replaced
 // leave (regions.js OLD_KEYS).
 37:s=>{const to={keys: 'flpalms', flatwoods: 'flpalms', hawaii: 'hiresort', desertresort: 'dresort', palms: 'dresort'}[s.biome];return to?{...s,biome:to}:s;},
 // 38 -> 39: one more landscape (Pacific Northwest); no save changes shape.
 38:s=>s,
 // 39 -> 40: one more landscape (California Coast); no save changes shape.
 39:s=>s,
 // 40 -> 41: one more landscape (Seaside Links); no save changes shape.
 40:s=>s,
 // 41 -> 42: the seven landscapes Pacific Northwest, California Coast and Seaside Links replaced
 // leave (regions.js OLD_KEYS; the owner, 8 November 2026).
 41:s=>{const to={puget: 'pacnw', monterey: 'calcoast', socal: 'calcoast', winecountry: 'calcoast', links: 'seaside', oregondunes: 'seaside', lakedunes: 'seaside'}[s.biome];return to?{...s,biome:to}:s;},
 // 42 -> 43: the Sonoran, Mojave, Chihuahuan and Red Rock leave for Desert Mountain (regions.js
 // OLD_KEYS; the owner signed it off, 8 November 2026).
 42:s=>{const to={sonoran: 'dmountain', mojave: 'dmountain', chihuahuan: 'dmountain', redrock: 'dmountain'}[s.biome];return to?{...s,biome:to}:s;},
 // 43 -> 44: one more landscape (Mountain); no save changes shape.
 43:s=>s,
 // 44 -> 45: one more landscape (Prairie and Sand Hills); no save changes shape.
 44:s=>s,
 // 45 -> 46: the Rockies, Cascades, High Sierra, Ponderosa, Sagebrush, Blue Ridge and Alaska leave
 // for Mountain (regions.js OLD_KEYS; the owner signed it off, 8 November 2026).
 45:s=>{const to={rockies: 'mountains', cascades: 'mountains', sierra: 'mountains', ponderosa: 'mountains', sagebrush: 'mountains', blueridge: 'mountains', alaska: 'mountains'}[s.biome];return to?{...s,biome:to}:s;},
 // 46 -> 47: the Sand Hills, High Plains, Bluebonnet Prairie and Hill Country leave for Prairie &
 // Sand Hills (regions.js OLD_KEYS; the owner signed it off, 8 November 2026).
 46:s=>{const to={sandhills: 'prairie', highplains: 'prairie', bluebonnet: 'prairie', hillcountry: 'prairie'}[s.biome];return to?{...s,biome:to}:s;},
 // 47 -> 48: the mowing styles, `mowFairway` and `mowGreen` (26 November
 // 2026). Nothing to write: an old save takes the defaults, stripes and
 // diamonds, which is how every course was mown before
 // (tests/settings-schema.test.mjs loads one to prove it).
 47:s=>s,
 // 48 -> 49: the wind is the round's (piece 2, step C6). A settings object
 // keeps its two numbers as they are, now its round's play keys, so a round
 // in progress from a save or a room's record plays the wind it was playing;
 // one without them meant the old defaults, 4 mph toward 65 degrees, and gets
 // them written. A course or a code drops both (course-library.js
 // `courseSettings`), so nothing reads an old course's wind for a new round
 // (tests/settings-schema.test.mjs).
 48:s=>({...s,wind:s.wind??STEADY_WIND.wind,windDirection:s.windDirection??STEADY_WIND.windDirection}),
 // 49 -> 50: the season is the round's, and only spring, summer and autumn
 // remain. A settings object keeps spring or autumn; 'today', 'winter' or
 // none becomes summer, so a round resumed from a save, a room's record or a
 // code from before loads. A course or a code drops it (course-library.js
 // `courseSettings`) (tests/settings-schema.test.mjs).
 49:s=>({...s,season:roundSeasonChoice(s.season)}),
 // 50 -> 51: `roughBorder` is new; an old save takes the default, off (the natural ground right up
 // to the mown grass, generator 123's default) (tests/settings-schema.test.mjs).
 50:s=>({...s,roughBorder:s.roughBorder??false}),
 // 51 -> 52: `woodsSetback` is new; an old save takes the default, 25 m, the clearance every course
 // was planted with at generator 131 (tests/settings-schema.test.mjs).
 51:s=>({...s,woodsSetback:s.woodsSetback??25}),
 // 52 -> 53: `difficulty` is new (piece 6, part 5); an old save takes Standard, the course it was.
 52:s=>({...s,difficulty:s.difficulty??'standard'}),
 // 53 -> 54: `footprint`, the ready-made shape, is gone (it laid no hole on any landscape since
 // generator 128), so it is dropped and the course is the same; `layoutDrawing` takes its default,
 // none (tests/settings-schema.test.mjs).
 53:s=>{const {footprint,...rest}=s;return rest;},
};

// Play-scope keys (turf, club yardages, art style) ride along in
// the same object and are validated by their own modules, so they are preserved
// rather than dropped.

// WHAT BELONGS TO THE GOLFER RATHER THAN TO THE GROUND.
//
// These are not schema fields, so they are not in `DEFAULT_COURSE` and anything
// that rebuilds settings from it drops them SILENTLY -- not back to a default
// you could see, but gone. That is how an endless run reset a player's bag: the
// hole is grown from a seed, the settings object is rebuilt around it, and the
// club distances were never part of what the seed decides.
//
// `style` is deliberately NOT here. Endless forces cartoon and the range has its
// own look; an art direction the mode chose is not something to carry across, so
// the two callers that do preserve it say so themselves.
//
// `weather` (piece 2, step C0, 4 December 2026): 'steady', 'changing' or
// 'forecast' (weather.js). A missing key reads as 'steady', which is today's
// game exactly, so no save needs migrating and no SCHEMA_VERSION moved. It is a
// round condition like the turf, never a generation key: the world for a seed
// is the same in any weather (tests/weather.test.mjs).
//
// `wind` (mph) and `windDirection` (the compass bearing it blows toward), since
// schema 49 (piece 2, step C6): the round's, minted once where a round is made
// (stroke-wind.js `roundWind`, main.js `mintWind`), never by `settleSettings`.
// Carried here so an Endless hole grown from its seed, a resumed save and a
// guest's copy keep the round's wind (tests/round-wind.test.mjs).
//
// `season` ('spring', 'summer' or 'autumn'), since schema 50: the round's,
// picked when a round is set up, like the wind; looks only, never a
// generation key. Missing or unknown reads as summer (`roundSeasonChoice`).
export const PLAY_KEYS=['clubYardages','turf','weather','wind','windDirection','season'];
export const playScope=s=>Object.fromEntries(PLAY_KEYS.filter(k=>s?.[k]!==undefined).map(k=>[k,s[k]]));
export function migrateSettings(settings={},from=1){
 let s={...settings};
 for(let v=Math.max(1,from|0);v<SCHEMA_VERSION;v++)if(MIGRATIONS[v])s=MIGRATIONS[v](s);
 return {...DEFAULT_COURSE,...s};
}
