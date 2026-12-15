import {LANDSCAPES, REGIONS, currentKey} from './regions.js';
import {turfLadder, FAIRWAY_LIGHT} from './turf-ladder.js';
import {CARRY_REACH, CARRY_FWD_MAX} from './carry-ground.js';

// EVERY BIOME IS ONE RECORD.
//
// It was seven tables and forty-eight conditionals across eight files: the
// palette here, the stream-bank colour in streams.js, the plant mix further
// down course.js, rock and grass densities in vegetation.js, the landform shape
// inside `land`, and one-off tests for dust, leaf litter, house materials and
// the horizon ring scattered wherever they were needed.
//
// Nothing about that was wrong for seven biomes that grew one at a time. It is
// wrong for the eighth, because there is no list of what a biome has to answer
// -- you find the places you missed by looking at the result. The worst example
// was the ground shader, which took a biome as an INDEX into a four-element
// array; a new name lands on -1 and quietly takes whichever branch that is.
//
// So: one record per biome, defaults for everything, and a biome says only what
// makes it different. Adding one is now a single entry plus whatever assets it
// needs. `tools/biome-fingerprint.mjs` exists to prove that reshuffling this
// changed none of the seven that were already here.

// What a biome gets if it says nothing. Every field here is the behaviour the
// old code took when none of its conditionals matched.
const DEFAULTS = {
 // Stream banks: the earth colour where water cuts through.
 bank: '#697348',
 // Hills between the corridors. `base` is their height with elevation at zero,
 // `severity` how much the elevation setting adds, `reach` how far from a
 // corridor they take to grow.
 hills: {base: 18, severity: 0, reach: 70},
 // Coast and sea. `coastal` is a landform that falls to water on every side;
 // `sea` means there is open water at all. Inland water is ponds and channels.
 coastal: false, sea: false, inlandWater: true,
 // How far the horizon ring lifts behind the course.
 ringLift: 70,
 // Peaked far range (landscape-edge.js `peaks`): off unless a landscape asks.
 ringPeaks: false,
 // The ground type painted on the far ring's steep faces (ground.js GROUND_CODE;
 // the far-landscape goal): the landscape's own rock, so a far cliff is rock
 // rather than rough stretched up it. Null where the far land is dune or sea.
 ringFace: 'rock',
 // How a far rock face is marked (ground.js FAR_FACE, cragFace): null is the
 // plain rock, its planes as wide as tall. And the plants that grow past
 // the property line where they are not the stand's own (surround.js):
 // null is the stand's.
 farFace: null, farPlants: null,
 // The height over the course above which nothing grows past the line, where
 // it is not the far forest's own `line` (surround.js; ground.js farLine).
 farLine: null,
 // A peaked range's crests rounded into domes, 0 to 1, and how much of its
 // flanks is crags (landscape-edge.js `peaks`, `crags`).
 ringRound: 0, ringCrags: .24,
 // Far land as mesas and buttes (landscape-edge.js `mesas`): off unless asked.
 ringMesas: false,
 // Far islets out of the sea (landscape-edge.js `isles`): how many; none unless asked.
 ringIslands: 0,
 // Scenery counts. Grass is blades, tufts are the near-field clumps.
 // `rockScale` and the blade fields are how big the scatter reads, not how
 // much of it there is. `bladeTint` null means take the biome's rough colour.
 scatter: {rocks: 160, grass: 110000, tufts: 1600, tallGrass: false,
  rockScale: 1, bladeLength: .65, bladeWidth: .8, bladeTint: null,
  flowers: ['#f0cf63', '#bc80b4']},
 // Presentation one-offs that used to be a biome test at the call site.
 // Fallen logs, stumps and mossy boulders on the forest floor, mostly
 // clustered around trunks. A count, and zero means a clean floor.
 deadfall: 0,
 // What that floor is made of, as [family, share]. A family is a PICK entry in
 // tools/build-meshes.mjs; vegetation.js knows how to size and colour each.
 floor: [['log', .40], ['stump', .24], ['mossrock', .36]],
 // The Cartoon ground lifts every rough 23% toward this colour (renderer.js).
 // An olive suits every grass there is; it turned a violet rough (Haunted
 // Hollow's, removed 2 November 2026) to mud, so a biome can say what its
 // rough should lift toward.
 roughTint: '#b6bc65',
 // The 2D course and hole maps draw semi-rough, fairway and green in these,
 // whatever the biome, so a map reads the same everywhere -- until a biome's
 // turf stops being green at all.
 mapTurf: {semi: '#a1b481', fairway: '#608449', green: '#b3cc86'},
 // A moon drawn into the sky: angular radius in degrees, its colour on the
 // horizon and high up, and how strongly it shows by day. Null draws none, and
 // the sky is exactly what it was; the small pale disc the sun's disc becomes
 // after dark is separate and every biome keeps it.
 moon: null,
 // The painted cloud banks on the sky dome (sky-clouds.js; Fairway 1.0, piece
 // 2, step A2): `cover` the share of the sky plane under cloud, `size` the
 // cells' scale. PLACED per region in each landscape's LAND entry: deserts
 // sparse (.12-.14), the plains and the south middling (.24-.3), the coast and
 // the Pacific Northwest heavy (.4-.46). A record for the drawing only: no
 // ground reads it. Not named `sky`, which is the horizon colour.
 // `streaks` (step A3): how many thin high cirrus strokes, 0 to 1 (PLACED by
 // climate): most over the plains and the mountains, where the jet stream
 // runs over open sky; fewest under the Pacific's marine layer and Hawaii's
 // trade-wind inversion; middling elsewhere.
 cloudBanks: {cover: .3, size: 1, streaks: .3},
 // How much of their combined crown radius two trees may share before one of
 // them is moved elsewhere. Zero is off, which is where every biome but
 // redwood stands -- not because they would not benefit, but because their
 // layouts are signed off and this rewrites every one of them. Turning it on
 // for another biome is this one number, and the fingerprint will tell you
 // exactly what moved.
 //
 // Trunk clearance rides along with it. Two trunks in the same place is a
 // fault rather than a style, but it never happened at 13 to 29 metres, and
 // switching it on everywhere would relayout seven signed-off biomes to fix
 // a problem none of them has.
 crownShare: 0,
 leafFall: false,   // autumn's per-species leaf tinting
 leafLitter: false, // drifts of fallen leaves in the rough texture
 sandLand: false,   // rough reads as sand rather than soil
 dust: false,       // a shot kicks up dust rather than turf
 spray: '#c6ce8d',  // the colour of what a shot throws up
 sunColor: '#fff0d6', // the key light
 treeDensity: 2.8,  // multiplier on the tree-count setting
 canopy: {min: 13, range: 16},    // a tree on a hole, in metres
 // Scenery away from the holes runs a shade shorter. Two ranges rather than
 // one derived from the other, because they were two hand-written ranges and
 // deriving one lost a few centimetres -- enough to move five biomes.
 farCanopy: {min: 12, range: 15},
 edgeCoast: false,  // a sea along one edge, rather than all round
 shoreSand: false,  // pale sand at the waterline on the course map
 cover: 'grass',    // what the near-field ground cover reads as
 waterTint: '#478fbf', // the water surface colour
 waterMurk: .48,    // how far you can see into it
 mapWater: '#1e281c', // the course map's background beyond the land (dark since round 13; was paper, #e0e5d5)
 warm: false,       // house walls in warm tones
 arid: false,       // house surroundings without lawn
 // Ground shader, by name rather than by index into an array.
 speckleRock: false,   // rock mottling through the turf
 altitudeRock: false,  // bare rock high up, snow higher still
 litter: true,         // needle and leaf litter in the rough
 // Raw sand where wind has torn the grass off a dune: how much of the rough
 // well away from play (course.js `blowoutField`) is open sand. Paint and lie
 // read the same field, so a ball that lands on it plays from sand. Zero is
 // none, and a biome with none builds no field at all.
 blowouts: 0,
 // Bleached logs washed up on the beach, per hole, drawn by vegetation.js.
 // Decoration only, like the forest floor: nothing collides with them.
 driftwood: 0,
 // Trees thinned near the holes and massed farther back: {from, to, floor},
 // the chance a tree is kept rising from `floor` at `from` metres outside the
 // corridor to certainty at `to`. Null keeps every biome's own planting.
 woods: null,
 // The forest painted on the hills past the course (ground.js; rendering
 // only): {cover 0..1 of the country, colors [three leaf colours], size
 // metres between crowns, line the height it stops below}. Null: bare hills.
 farForest: null,
 // The cartoon light (the overhaul's lighting rounds; rendering only):
 // {shade, the colour the toon ramp's dark steps lean toward (textures.js
 // rampSteps); bounce, the colour light thrown up from the ground takes
 // (renderer.js; the rough's when absent); exposure, a multiplier on the
 // camera's (1 when absent)}. Null: a grey ramp.
 light: null,
 // Long grass between the holes (vegetation.js addLongGrass; decoration
 // only): {families [[family, weight, height m]], count of colonies, near
 // metres outside the corridors, leaf and accent colours}. Null: none.
 longGrass: null,
 // THE CARPET (floor.js; Fairway 1.0, piece 1): the near ring's grass as
 // broad cartoon blades rooted in the paint's colour, by ground type --
 // {rough: 'lawn', native: 'fescue'}, kinds from floor.js KINDS; a ground's
 // entry may be {kind, height} for the landscape's own height, a fescue
 // entry {kind, family} the long-grass family whose stand it is (floor.js
 // FAMILIES: the landscape's leading family, its first), the record's
 // `colonyShapes` the colonies' shapes a family, and 'none' grows nothing
 // (floor.js carpetOf).
 // Drawing only: no ground, lie or surface moves. Null: no near ring (the old
 // ring of tufts was removed on 2 December 2026; every landscape has a record).
 carpet: null,
 // Uncleared forest or thicket round the property and between the holes
 // (stands.js). Null: the open scatter alone, as before the overhaul.
 stands: null,
 // THE COUNTRY BETWEEN THE HOLES (the cartoon overhaul; landforms.js): which
 // landform recipe adds its relief and ground types, and its numbers. Null
 // is the old rolling hills alone. `kinds` names the ground types (grounds.js)
 // of channels a and b and the floor; `gates` how far outside the corridor
 // envelope each starts ({near, ramp} metres); `reach` how far from a
 // corridor the relief takes to grow (the hills' own when absent). Every
 // number in the recipes below is PLACED (RESEARCH, *The overhaul's
 // landforms*).
 landform: null,
 // Fallen needles or leaves under the trees, played as their own ground: the
 // species that drop them and the ground type they make.
 fallen: {from: ['pine', 'spruce', 'cedar'], kind: 'pinestraw'},
 // The boulders' geology (tools/blender/cartoon_rocks.py): 'round' granite,
 // 'angular' talus or 'layered' sandstone; and the moss or lichen on their
 // tops, or null for bare stone. A look only.
 rockStyle: 'round', rockMoss: null,
};

// THE REGIONS AND THEIR LANDSCAPES (the US landscapes goal, 2 November 2026;
// regions.js). The tables below -- TRAITS, PALETTES, INTERFACE, WORLD -- are
// keyed by REGION (regions.js REGIONS): each holds what its region's
// landscapes share. A landscape's own differences are its entry in LAND, at
// the end, laid over its region's: {...DEFAULTS, ...PALETTES[region],
// ...TRAITS[region], ...LAND[key]}. The nine landscapes before the goal each
// became their region's record (Island's is Florida's, Autumn's the
// Northeast's), so a region with one landscape built has an empty LAND entry.

// Only what differs from the defaults above.
const TRAITS = {
 pnw: {light: {shade: '#7f93b0'},
  longGrass: {families: [['grasssedge', 1, .5]], count: 2500, near: 25, leaf: '#4f6b39', accent: '#7a8a4a'},
  farForest: {cover: .85, size: 10, colors: ['#2f5a2c', '#3c6b33', '#4d7a3a']},
  bank: '#526343', hills: {base: 45, severity: 0, reach: 70}, ringLift: 420, treeDensity: 4,
  // Mossy basalt outcrops breaking through the forest.
  landform: {type: 'crags', scale: 170, height: 22, steps: 2, from: .6, to: .95, cluster: .6, reach: 80,
   kinds: {a: 'rock'}, gates: {a: {near: 14, ramp: 16}}},
  rockStyle: 'angular', rockMoss: '#5d7a3e',
  stands: {edge: 50, wobble: 22, ramp: 20, patch: .18, scale: 260, near: 40, spacing: 9, share: .6,
   // (Vine maple and Oregon grape were tried in this understorey and taken
   // out: there they replaced sub-1,000-triangle ferns by the thousand and put
   // Low's triangles up 28% -- RESEARCH, *The Pacific pack*.)
   under: {spacing: 8, plants: [['fern', .5], ['huckleberry', .5]]}},
  // Puget Sound's own trees and shrubs (the US landscapes goal's Pacific
  // pack): bigleaf maple in the woods, madrone and Garry oak on the dry
  // ground, dogwood under them, Scotch broom in the open rough. The third
  // number scales the height (the region's 12-27 m): madrone 6-20 m, Garry
  // oak 10-20, dogwood 6-15 (the study's specs). Weights PLACED.
  plants: [['pine', .3], ['cedar', .23], ['alder', .1], ['bigleafmaple', .08], ['madrone', .06, .7],
   ['garryoak', .05, .75], ['pacificdogwood', .03, .5], ['fern', .08], ['vinemaple', .03], ['oregongrape', .02],
   ['scotchbroom', .02]]},
 desert: {light: {shade: '#a78aa6', exposure: .9},
  longGrass: {families: [['grassbunch', 1, .8]], count: 2600, near: 20, leaf: '#a9a06a', accent: '#d9c88f'},
  // Round 5 of the far landscape: scrub, not woods (low clumps thinning with
  // distance), and no painted canopy under them -- it was a dark carpet on the
  // sand (the owner: "desert probably doesn't need THICK coverage").
  farForest: {cover: .35, size: 7, scrub: true, paint: 0, colors: ['#6c7146', '#7c7a4c', '#5e6640']},
  bank: '#b49a73', hills: {base: 25, severity: 75, reach: 90}, ringLift: 240, ringFace: 'rock', ringMesas: true,
  scatter: {rocks: 500, grass: 12000, tufts: 150, tallGrass: false,
   rockScale: 2, bladeLength: .65, bladeWidth: .8, bladeTint: null,
   flowers: ['#f0cf63', '#bc80b4']},
  sandLand: true, dust: true, spray: '#ead9a7', warm: true, arid: true, speckleRock: true, litter: false,
  treeDensity: 1.25, waterMurk: .15, canopy: {min: 4, range: 5},
  // Troon North and Sedona: turf ribbons in bare desert, sandstone mesas and
  // buttes with cliffs, dry washes; past a narrow band of rough, hardpan.
  landform: {type: 'mesas', cell: 280, chance: .42, radius: [34, 80], height: [22, 48],
   wash: 260, washWidth: .018, washDepth: 1.4, reach: 85,
   kinds: {a: 'rock', b: 'waste', floor: 'hardpan'},
   gates: {a: {near: 8, ramp: 10}, b: {near: 12, ramp: 10}, floor: {near: 5, ramp: 6}}},
  fallen: null,
  rockStyle: 'layered',
  // A mesquite bosque and cholla thicket where the desert was never cleared
  // -- the Sonoran Desert's densest country lies along its washes.
  stands: {edge: 75, wobble: 30, ramp: 25, patch: .14, scale: 220, near: 45, spacing: 10, share: .55,
   // Jojoba in the understorey and ironwood among the stands' trees as
   // well as in the open (generator 61). Weights PLACED.
   under: {spacing: 8, plants: [['creosote', .42], ['brittlebush', .25], ['agave', .18], ['jojoba', .15]]},
   plants: [['mesquite', .33], ['palo', .25], ['ironwood', .08], ['cholla', .19], ['cactus', .08], ['ocotillo', .07]]},
  // Jojoba from the dry-and-lake pack (the US landscapes goal), taken from
  // creosote and brittlebush. Weight PLACED.
  plants: [['cactus', .18], ['cholla', .1], ['palo', .16], ['mesquite', .12], ['ocotillo', .1], ['agave', .08], ['creosote', .11], ['brittlebush', .06], ['jojoba', .05], ['ironwood', .04]]},
 mountain: {light: {shade: '#7c90c4'},
  longGrass: {families: [['grassalpine', 3, .4], ['grassfescue', 2, .6]], count: 3500, near: 18, leaf: '#6f8a48', accent: '#e8d36a'},
  farForest: {cover: .8, size: 9, line: 520, colors: ['#284c35', '#335c3c', '#466d3f']},
  // `ringPeaks` (the polish goal): the far range as peaks and aretes
  // (landscape-edge.js), not sine-wave rolls.
  bank: '#7b8982', hills: {base: 70, severity: 180, reach: 90}, ringLift: 950, ringPeaks: true,
  // Granite walls, their tone drifting; snow from 640 m over the course
  // (the surroundings rework, 13 November 2026; until round 11 the walls
  // were broken into planes taller than wide, which the owner turned
  // down -- ground.js cragFace). PLACED.
  farFace: {contrast: .18, snow: 640},
  scatter: {rocks: 550, grass: 110000, tufts: 1600, tallGrass: false,
   rockScale: 2, bladeLength: .65, bladeWidth: .8, bladeTint: null,
   flowers: ['#f0cf63', '#bc80b4']},
  altitudeRock: true, treeDensity: 3.8,
  // Banff: cliff bands rising off the valley floor the holes share; scree at
  // each band's foot; the forest thinning on the crags.
  // `jag` (the polish goal): aretes, buttresses and couloirs bending the
  // cliff bands, and rock by steepness rather than by terrace step.
  landform: {type: 'crags', scale: 300, height: 70, steps: 4, from: .45, cluster: .42, scree: true, reach: 120, jag: .55,
   kinds: {a: 'rock', b: 'scree'}, gates: {a: {near: 14, ramp: 18}, b: {near: 10, ramp: 14}}},
  rockStyle: 'angular', rockMoss: '#9aa087',
  // A wall of spruce and pine round every fairway (the owner's photograph).
  stands: {edge: 45, wobble: 18, ramp: 18, patch: .2, scale: 240, near: 35, spacing: 8, share: .6,
   under: {spacing: 8, plants: [['huckleberry', .6], ['fern', .4]]},
   plants: [['spruce', .4], ['lodgepole', .3], ['pine', .15], ['aspen', .15]]},
  // The Rockies' own (the US landscapes goal's mountain pack): lodgepole
  // in the stands and the open, a few blue spruces, willow thickets, lupine
  // and columbine in the meadows. Lodgepole 15-30 m (1.1 of the region's
  // 12-27), blue spruce 15-25 (0.9). Weights PLACED.
  plants: [['spruce', .3], ['lodgepole', .18, 1.1], ['bluespruce', .05, .9], ['pine', .12], ['aspen', .18],
   ['sagebrush', .07], ['willowthicket', .04], ['lupine', .03], ['columbine', .03]]},
 links: {light: {shade: '#8a98b0'},
  longGrass: {families: [['grassfescue', 4, .8], ['grassmarram', 2, 1.0]], count: 7000, near: 14, leaf: '#8a9150', accent: '#d8c27a'},
  // Round 5: gorse and broom scrub on the dunes, the canopy painting faint.
  farForest: {cover: .3, size: 6, scrub: true, paint: .35, colors: ['#5b6a33', '#6d7a3a', '#8a8a3e']},
  bank: '#9c905e', hills: {base: 14, severity: 35, reach: 42}, ringLift: 0, ringFace: null,
  sea: true, scatter: {rocks: 160, grass: 400000, tufts: 1600, tallGrass: true,
   rockScale: 1, bladeLength: 1.25, bladeWidth: 1.4, bladeTint: '#c2a05c',
   flowers: ['#ddc252', '#ae79a6']},
  dust: true, spray: '#ead9a7', arid: true, treeDensity: 1.1, edgeCoast: true,
  cover: 'prairie', waterMurk: .8,
  // Marram on rumpled dune crests, heather on the settled ground behind.
  // The Old Course and Chambers Bay: fairways 1.3 times as wide, holes laid
  // out and back side by side (the hole finder's pull toward a pair,
  // `routeParallel`, hole-finder.js; routing.js until step 11 of piece 6),
  // and fairways that meet where
  // they do (course.js shareFairways): a pair joined only where their
  // fairways run alongside for two thirds of their length (the far-landscape
  // goal), so a double fairway, never a crossbar. PLACED, all of it.
  fairwayScale: 1.3, sharedFairways: {gap: 85, cos: .9, run: 100, ease: 170, close: 70, blur: 60, stretch: true, strip: 14, cover: .66, endEase: 36, seam: 2}, routeParallel: {gap: 60, weight: 600, walk: 130, shifts: [60]},
  landform: {type: 'dunes', scale: 150, hummock: 38, height: 5, marram: .55, heather: .6,
   kinds: {a: 'native', b: 'heather'}, gates: {a: {near: 9, ramp: 14}, b: {near: 8, ramp: 12}}},
  fallen: null,
  rockMoss: '#a8a06c',
  // Gorse thickets on the dunes beyond the holes (Bandon, the Old Course's
  // whins). Bushes, so they need no room of their own.
  stands: {edge: 70, wobble: 30, ramp: 25, patch: .12, scale: 200, near: 40, spacing: 8, share: 0,
   plants: [['gorse', .8], ['shrub', .2]]},
  plants: [['gorse', .5], ['heather', .42], ['shrub', .08]]},
 midwest: {light: {shade: '#8494bc'},
  longGrass: {families: [['grassbluestem', 3, 1.5], ['grassfescue', 1, .8]], count: 4500, near: 22, leaf: '#6d8443', accent: '#a65e3a'},
  farForest: {cover: .55, size: 12, colors: ['#3d6630', '#4c7536', '#5d833c']},
  bank: '#697348',
  // Restored prairie drifting through the out-of-play ground.
  landform: {type: 'prairie', swale: 4, cover: .56, kinds: {a: 'native'}, gates: {a: {near: 24, ramp: 22}}},
  rockMoss: '#8c9a58',
  // Woodlots of oak and maple left round the farmland.
  stands: {edge: 60, wobble: 25, ramp: 25, patch: .15, scale: 260, near: 45, spacing: 11, share: .6,
   under: {spacing: 8.5, plants: [['shrub', .5], ['bracken', .5]]},
   // The Heartland's own (the US landscapes goal's Heartland pack): bur oak
   // the savanna tree, elm and shagbark hickory. Heights: bur oak 0.9 of the
   // region's 12-27 m, elm and hickory 1.0. Weights PLACED.
   // Six tree species cost Low about 22% (the A/B; each species is its
   // draws near and far): accepted until the goal's performance pass (the
   // owner, 2 November 2026; TODO, *Performance pass*).
   plants: [['buroak', .26, .9], ['oak', .26], ['maple', .18], ['americanelm', .12], ['shagbark', .1], ['aspen', .08]]},
  plants: [['buroak', .2, .9], ['oak', .22], ['americanelm', .12], ['shagbark', .08], ['aspen', .1], ['maple', .14], ['shrub', .08], ['prairieforbs', .06]]},
 florida: {light: {shade: '#6fa0bf'},
  longGrass: {families: [['grassplume', 1, 1.3]], count: 1800, near: 20, leaf: '#5d8f45', accent: '#efe4c4'},
  farForest: {cover: .8, size: 10, colors: ['#3f7a35', '#4d8a3a', '#62983f']},
  bank: '#aaad7a', ringLift: 0, ringFace: null, ringIslands: 5, shoreSand: true, mapWater: '#6eb8c0',
  coastal: true, sea: true, inlandWater: false, litter: false,
  // Teeth of the Dog: coral ironshore just above the beach.
  landform: {type: 'coral', low: 1.0, high: 3.4, kinds: {a: 'coral'}, gates: {a: {near: 3, ramp: 4}}},
  fallen: null,
  // Uncleared coastal jungle: palms and hala, naupaka below.
  stands: {edge: 50, wobble: 22, ramp: 20, patch: .15, scale: 220, near: 35, spacing: 8, share: .55,
   // The Keys' own (the US landscapes goal's Keys pack): royal palms, gumbo
   // limbo, sea grape, a few mangroves and banyans among the palms and hala,
   // hibiscus and bougainvillea under them. Weights PLACED.
   under: {spacing: 8, plants: [['naupaka', .4], ['seagrape', .3], ['hibiscus', .15], ['bougainvillea', .15]]},
   plants: [['palm', .24], ['royalpalm', .18], ['gumbolimbo', .14], ['seagrape', .12], ['mangrove', .08], ['banyan', .05], ['travelerspalm', .06], ['hala', .13]]},
  plants: [['palm', .22], ['royalpalm', .14], ['hala', .1], ['naupaka', .18], ['seagrape', .1], ['gumbolimbo', .06], ['travelerspalm', .05],
   ['hibiscus', .06], ['bougainvillea', .05], ['mangrove', .02], ['banyan', .02]]},
 // MOODY IS A SET OF NUMBERS, NOT A MATERIAL.
 //
 // The sun sits at 18 degrees rather than the usual 28, which rakes light
 // through the trunks all day and gives the god rays something to cut through.
 // Fog takes its colour from the sky, so a desaturated grey-green sky is also
 // the haze between the trees -- that one field does most of the work.
 //
 // The landform is PNW's, deliberately: the owner asked for the same country,
 // and the difference should be what grows on it.
 redwood: {light: {shade: '#6f8f98'},
  // No long grass: the courses here are mown clean to the trunks (Northwood).
  longGrass: null,
  farForest: {cover: .95, size: 12, colors: ['#26432a', '#2f4f2e', '#3a5a33']},
  bank: '#40412f', hills: {base: 45, severity: 0, reach: 70}, ringLift: 420,
  // THE REDWOOD COAST AS IT IS (the owner, 5 November 2026, with photographs of
  // Northwood: "kind of a fantasy biome"). This was 42-116 m, every tree the
  // height of the tallest one alive. A mature redwood is normally 60-100 m and
  // Northwood's survey tops out at 74 (RESEARCH, *The Redwood Coast, grounded*),
  // so the canopy is 30-75 m (PLACED), with the young trees under it their own
  // kind, and a heavy old tree the rare top of it rather than the rule.
  canopy: {min: 32, range: 43}, farCanopy: {min: 30, range: 45},
  // Thousands of tall crowns: every tier swaps these to their far twins by the time
  // a crown fills a third of the screen height, about 270 m for a 75 m tree (the
  // renderer takes the larger of this and the tier's own line). High and Ultra's
  // own lines would keep 8,000-triangle trees to the far side of the property.
  farPaintedFrom: .34,
  crownShare: .55,
  // 3.8, down from the 5.5 this started at. Measured at 5.5: 12.3 tall
  // conifers per hectare, and the median tree's crown overlapped its
  // neighbour's by 42%. A cathedral grove is open at the floor and closed
  // overhead, which means fewer and bigger rather than more.
  treeDensity: 3.8,
  waterTint: '#2c5450', waterMurk: .3,
  // Fewer blades, more of everything low and wet.
  // `noFloor`: no eye-level ferns and sticks out in the open: a course here is mown
  // clean to the trunks (the understory stands in the woods, `stands.under`).
  scatter: {rocks: 40, grass: 90000, tufts: 0, tallGrass: false, noFloor: true,
   rockScale: 1.3, bladeLength: .8, bladeWidth: .9, bladeTint: '#46603a',
   flowers: ['#d8d2a6', '#9fb07c']},
  deadfall: 90,
  rockStyle: 'angular', rockMoss: '#4c6a3a',
  // Mossy outcrops in the grove; duff under the giants plays as pine straw.
  landform: {type: 'crags', scale: 180, height: 16, steps: 2, from: .6, to: .95, cluster: .62, reach: 80,
   kinds: {a: 'rock'}, gates: {a: {near: 14, ramp: 16}}},
  fallen: {from: ['redwood', 'youngredwood', 'fir', 'hemlock'], kind: 'pinestraw'},
  // The woods the owner's photographs are made of: redwood in dark green walls
  // down each fairway, in the rings of stems a redwood sprouts from its roots
  // (`clump`: stems round a redwood, metres out, PLACED). Spacing and shares
  // PLACED, measured on Low (TODO *Performance pass*).
  stands: {edge: 44, wobble: 18, ramp: 16, patch: .3, scale: 220, near: 30, spacing: 10, share: .72, grow: 1,
   under: {spacing: 7, plants: [['swordfern', .6], ['salal', .25], ['pacificrhododendron', .15]]},
   plants: [['redwood', .5], ['youngredwood', .3], ['fir', .1], ['tanoak', .05], ['baylaurel', .05]]},
  clump: {kinds: ['redwood', 'youngredwood'], chance: .55, stems: [2, 5], ring: [3, 6.5]},
  // EVERY PLANT HERE IS GROWN, not imported -- see tools/grow.mjs. That let
  // the mix become a real forest rather than three species: giants, the firs
  // and hemlocks between them, a cedar and tanoak mid-storey, seedlings, and
  // a floor of sword fern, salal and sorrel. The third number is a height
  // scale, which is how the understorey stays under the canopy.
  // Redwood first, Douglas fir its usual neighbour, and the hardwoods under
  // and beside them (RESEARCH). Tanoak, bay and madrone stand 8-23 m, big-leaf
  // maple 11-27, as the third numbers make them on this canopy.
  // The floor plants are the woods' (`stands.under`): out on a course the mown
  // grass runs clean to the trunks (Northwood's photographs), so they are a
  // trace here.
  plants: [['redwood', .39], ['youngredwood', .24], ['fir', .11, .8], ['hemlock', .02, .6],
   ['tanoak', .06, .28], ['madrone', .02, .26], ['bigleafmaple', .02, .36], ['seedling', .01, .067],
   ['swordfern', .01], ['salal', .01], ['sorrel', .01],
   // Redwood Coast's own (the US landscapes goal's Pacific pack): bay
   // laurel in the mid-storey (8-25 m of the grove's 42-116), Pacific
   // rhododendron and Douglas iris on the floor. Weights PLACED, taken from
   // the floor's fern, salal and sorrel (generator 61: the list summed to
   // 1.04 and the open pick, cumulative, never reached the iris).
   ['baylaurel', .08, .3], ['pacificrhododendron', .01], ['douglasiris', .01]]},
 northeast: {light: {shade: '#9a7fa6'},
  longGrass: {families: [['grassfescue', 2, .8], ['grassbluestem', 1, 1.2]], count: 3500, near: 22, leaf: '#a38a4c', accent: '#c96d36'},
  // Round 3 of the far landscape: a few of the far woods evergreen (6%; pine and
  // hemlock among the maples), and the far land rising to the low mountains
  // behind a New England valley (170 m; was the default 70).
  farForest: {cover: .9, size: 11, evergreen: .06, colors: ['#b8482c', '#d67c34', '#cfa443', '#3f5a34']}, ringLift: 170,
  bank: '#81724e', leafFall: true, leafLitter: true, spray: '#db9851',
  sunColor: '#ffcc8e', treeDensity: 3.6, waterTint: '#819eae',
  // New England: low granite ledges among the hardwoods, leaves under them.
  landform: {type: 'crags', scale: 150, height: 9, steps: 2, from: .6, to: .94, cluster: .58, summitRock: .6, reach: 70,
   kinds: {a: 'rock'}, gates: {a: {near: 12, ramp: 14}}},
  fallen: {from: ['maple', 'oak', 'aspen'], kind: 'litter'},
  rockMoss: '#7f8a48',
  // The autumn hillside of the owner's photograph: closed hardwood forest.
  stands: {edge: 50, wobble: 22, ramp: 20, patch: .2, scale: 240, near: 35, spacing: 9, share: .6,
   under: {spacing: 8, plants: [['bracken', .6], ['shrub', .4]]},
   // New England's own (the New England pack): white pine (1.2 of the
   // region's 12-27 m), beech (0.9), paper birch and balsam fir (0.7).
   // Weights PLACED.
   plants: [['maple', .3], ['whitepine', .17, 1.2], ['oak', .15], ['americanbeech', .12, .9], ['paperbirch', .1, .7], ['balsamfir', .08, .7], ['aspen', .04], ['spruce', .04]]},
  plants: [['maple', .27], ['whitepine', .14, 1.2], ['oak', .16], ['americanbeech', .1, .9], ['paperbirch', .12, .7], ['balsamfir', .07, .7], ['aspen', .08], ['spruce', .06]]},
 // LAKESHORE DUNES (23 October 2026, the owner's photograph of a Harbor
 // Shores dune hole; RESEARCH, *Lakeshore Dunes, the tenth biome*).
 //
 // Links is the nearest relative and the difference is the point: a Lake
 // Michigan dune is GREEN. Beachgrass with straw tips over the rough instead
 // of golden fescue, a summer woodland of cottonwood, oak and maple behind,
 // and a freshwater lake along one edge -- calm, light blue-grey, a beach and
 // no surf. The dunes are taller than links ground and rise faster off the
 // corridors (`hills`), and wind-torn sand shows in their faces (`blowouts`).
 //
 // Every number here is PLACED: a look matched to the photograph and to what
 // grows on the shore, not a measurement of anywhere.
 lakeshore: {light: {shade: '#8199bf'},
  longGrass: {families: [['grassmarram', 2, 1.0], ['grassfescue', 1, .7]], count: 3500, near: 18, leaf: '#7f9a4c', accent: '#cdb880'},
  // Round 9 of the far landscape: dune woods, not a carpet -- at .75 under a full
  // painted canopy its far land read wall-to-wall identical crowns; half
  // cover and a fainter painting leave open dune and meadow between the woods.
  farForest: {cover: .5, size: 11, paint: .6, colors: ['#3b6a2e', '#4a7a34', '#5a873b']},
  bank: '#a39a72', hills: {base: 30, severity: 40, reach: 34}, ringLift: 90, ringFace: null,
  // `lakeWaves` (the far-landscape goal's waves, round 11): its water is a
  // freshwater lake drawn as sea, and its swash a lake's -- shorter, quicker.
  sea: true, lakeWaves: true, edgeCoast: true, shoreSand: true, mapWater: '#4f8aa6',
  scatter: {rocks: 40, grass: 320000, tufts: 1600, tallGrass: true,
   rockScale: .8, bladeLength: 1.05, bladeWidth: 1.2, bladeTint: '#7f9c4a',
   flowers: ['#e8b93a', '#c9a0d0']},
  spray: '#d9cfa0', sunColor: '#ffe2b8', cover: 'prairie', roughTint: '#a2b46a',
  // Woods behind the dunes, so the plant count runs high; a third of it is
  // dune grass, which threads between the trunks and costs no room.
  treeDensity: 5.4, canopy: {min: 14, range: 14}, farCanopy: {min: 12, range: 14},
  waterTint: '#5d97b3', waterMurk: .65,
  blowouts: .29, driftwood: 6,
  // Open dune beside the holes, woods behind (the photograph's high ground).
  woods: {from: 12, to: 60, floor: .3},
  // Marram on the dune crests. No channel b: the blowouts own the cover
  // texture's blue channel here (ground.js).
  landform: {type: 'dunes', scale: 130, hummock: 34, height: 4, marram: .52, heather: 0,
   kinds: {a: 'native'}, gates: {a: {near: 8, ramp: 14}}},
  // Cottonwood leads the list, so it is the tree that stands in a fairway
  // when a hole gets a feature tree -- the dune's own pioneer.
  // The woods behind the dunes, closed.
  stands: {edge: 70, wobble: 25, ramp: 25, patch: .12, scale: 240, near: 50, spacing: 10, share: .6,
   under: {spacing: 8.5, plants: [['bracken', .5], ['shrub', .5]]},
   plants: [['blackoak', .4], ['cottonwood', .3], ['sugarmaple', .3]]},
  plants: [['cottonwood', .17], ['dunegrass', .29], ['blackoak', .17], ['sugarmaple', .09],
   ['pine', .05], ['juniper', .12], ['commonjuniper', .06], ['sandcherry', .05]]},
};

const PALETTES = {
 pnw:{name:'Pacific Northwest',title:'Sitka Bluff',tag:'Old-growth forest. Cool coastal air.',rough:'#526238',semi:'#477335',fairway:'#538637',fringe:'#638e40',green:'#80a74c',tree:'#254c32',sky:'#a7c6d5',sand:'#e5d9b7',water:'#245959',rock:'#6f7976',altitude:120,temperature:16,treeKind:'pine',sun:28},
 desert:{name:'Desert',title:'Vermilion Basin',tag:'Emerald turf in a sandstone wilderness.',rough:'#b99967',semi:'#688440',fairway:'#39804b',fringe:'#76a055',green:'#90b66b',tree:'#617b46',sky:'#dbd4b9',sand:'#e9c996',water:'#348d8a',rock:'#b57c4e',altitude:450,temperature:31,treeKind:'cactus',sun:24},
 mountain:{name:'Mountain',title:'Alpine Reserve',tag:'Glacial peaks. Clear alpine lakes.',rough:'#65714c',semi:'#557843',fairway:'#639847',fringe:'#86a65d',green:'#a3ba78',tree:'#24473b',sky:'#adcfeb',sand:'#dfddd1',water:'#24647b',rock:'#8a9495',altitude:1800,temperature:11,treeKind:'spruce',sun:36},
 links:{name:'Links',title:'North Sea Links',tag:'Golden fescue, dunes, and Atlantic light.',rough:'#a89d65',semi:'#7e9050',fairway:'#6d9149',fringe:'#91a75b',green:'#acbd73',tree:'#89945e',sky:'#c8d7df',sand:'#e9dcb7',water:'#436e80',rock:'#8b8977',altitude:15,temperature:14,treeKind:'shrub',sun:23},
 midwest:{name:'Midwest',title:'Prairie Run',tag:'Parkland oaks beneath an endless sky.',rough:'#69783b',semi:'#50803d',fairway:'#599743',fringe:'#83a451',green:'#a0be6a',tree:'#46732f',sky:'#b8d7e9',sand:'#e8ddc3',water:'#41766a',rock:'#83846c',altitude:230,temperature:22,treeKind:'oak',sun:39},
 florida:{name:'Island',title:'Leeward Cay',tag:'White coral sand and turquoise shallows.',rough:'#829549',semi:'#5a944c',fairway:'#4b9b58',fringe:'#82b76d',green:'#a4ce83',tree:'#3d803f',sky:'#b0dfec',sand:'#fff0d3',water:'#12a9b0',rock:'#70756a',altitude:8,temperature:28,treeKind:'palm',sun:47},
 redwood:{name:'Redwood Coast',title:'Russian River',tag:'Tall dark walls of redwood. Green valley floors and wet air.',rough:'#5a7f40',semi:'#537f3c',fairway:'#5a8c46',fringe:'#62964a',green:'#7ba452',tree:'#1b3324',sky:'#96a5a4',sand:'#cdc3a7',water:'#1c3f3c',rock:'#5f6a63',altitude:60,temperature:13,treeKind:'pine',sun:18},
 northeast:{name:'Autumn',title:'Copper Hollow',tag:'Copper canopies in the afternoon sun.',rough:'#a19957',semi:'#748347',fairway:'#709245',fringe:'#99aa66',green:'#b2c280',tree:'#b76427',sky:'#e1cfb5',sand:'#e8d7b4',water:'#627967',rock:'#827463',altitude:350,temperature:17,treeKind:'oak',sun:19},
 // Altitude is Lake Michigan's surface, about 177 m; 23 C a July evening on
 // its south-east shore. `sun` 20 is a long warm evening rather than the true
 // 71-degree midsummer noon at 42 N (RESEARCH).
 lakeshore:{name:'Lakeshore Dunes',title:'Beacon Dunes',tag:'Freshwater dunes, summer woods and an inland sea.',rough:'#6f8a44',semi:'#5e9440',fairway:'#5aa443',fringe:'#79b354',green:'#93c766',tree:'#3f6e2c',sky:'#c4d7e3',sand:'#eadcb6',water:'#4f88a3',rock:'#8a8a7a',altitude:180,temperature:23,treeKind:'oak',sun:20}
};

// THE INTERFACE WEARS THE BIOME (the 1.0 interface, approved 17 October 2026).
// One layout everywhere; these six colours are what changes. `panel` is the
// slanted box (see-through, over the course), `a1` and `a2` the two ends of a
// highlighted box's gradient, `hot` the selection outline, the level tag and
// anything that must jump out, `soft` the small capital labels, and `onHot`
// the text written on `a1`/`a2`/`hot`. Red for under par is NOT here: it is
// the same in every biome (ui-palette.js). Taken from the approved mockups.
//
// There is deliberately no default. A biome without its own palette would wear
// another's and nobody would notice; tests/ui-palette.test.mjs refuses it, and
// checks every palette's text is readable. A look, not ground: no
// GENERATOR_VERSION bump, and the fingerprint does not hash it.
const INTERFACE = {
 pnw:      {panel: 'rgba(9,30,28,.88)',  a1: '#5eead4', a2: '#0f766e', hot: '#fde68a', soft: '#a7d8cf', onHot: '#062320'},
 desert:   {panel: 'rgba(48,24,12,.88)', a1: '#fcd34d', a2: '#ea580c', hot: '#ffffff', soft: '#f1c9a5', onHot: '#2a1406'},
 mountain: {panel: 'rgba(15,23,42,.88)', a1: '#93c5fd', a2: '#2563eb', hot: '#fcd34d', soft: '#b3c6e6', onHot: '#0b1530'},
 links:    {panel: 'rgba(22,34,22,.88)', a1: '#d9f99d', a2: '#65a30d', hot: '#fef08a', soft: '#c5d8b0', onHot: '#142010'},
 midwest:  {panel: 'rgba(10,34,18,.88)', a1: '#4ade80', a2: '#15803d', hot: '#facc15', soft: '#a7d7b4', onHot: '#08240f'},
 florida:  {panel: 'rgba(6,30,46,.88)',  a1: '#22d3ee', a2: '#0891b2', hot: '#ff8fa3', soft: '#a5d8e6', onHot: '#04202e'},
 redwood:  {panel: 'rgba(36,12,14,.88)', a1: '#f87171', a2: '#9f1239', hot: '#fde68a', soft: '#e6b3b3', onHot: '#2a0a0e'},
 northeast:{panel: 'rgba(40,24,8,.88)',  a1: '#fbbf24', a2: '#c2410c', hot: '#ffffff', soft: '#ecc9a0', onHot: '#2a1606'},
 // Lake blue and dune sand: not from a mockup (the biome came after them),
 // so PLACED to the same pattern, and held to the contrast test like the rest.
 lakeshore:{panel: 'rgba(8,30,42,.88)',  a1: '#7dd3fc', a2: '#0e7490', hot: '#fde68a', soft: '#b4d6e2', onHot: '#05202c'},
};

// THE WORLD'S SIDE OF A LANDSCAPE: the pieces round a generated course's holes
// -- its clubhouse, cart paths and bridges, dressed water, walls, buildings
// and landmarks, and its animals -- in one block per landscape, so a new
// landscape is one entry here (or its region's; tests/landscapes-complete.test.mjs
// fails without one). Architect's side of a landscape until the designer was removed (the
// owner, 2 November 2026); its `styles` and `signature` went with it, and the
// two things the pieces read from the leading style became fields of their own:
//
//   edge       a pond's dressed edge on the side play comes from (waterworks.js):
//              'riprap' stones, 'bulkhead' railway ties, or null, soft grass
//   fountain   whether a large open pond may have an aerating fountain
//   clubhouse  the clubhouse model (tools/blender/architect_clubhouses.py)
//   path       the cart path's surface (paths.js)
//   bridge     'wood' or 'stone' bridge bays (renderer.js addPaths)
//   story      the land's story (story.js): walls, farm, ruins, landmark
//   life       its animals (life.js): grazers, geese, a heron, fliers
//   colours    the clubhouse's walls, roof, trim and glass; rip-rap, field
//              wall, ruin and stone-bridge stone
//
// A landscape without an entry falls back to WORLD_GENERIC -- rip-rap and a
// fountain, a farmhouse, asphalt, wood, no story and no animals -- which
// builds, but reads as nowhere in particular. The edges and fountains are
// PLACED from each landscape's leading Architect style (rip-rap for Desert,
// Mountain, Island and Redwood; a fountain for Island and Redwood).
export const WORLD_GENERIC = {
 edge: 'riprap', fountain: true, clubhouse: 'farmhouse', path: 'asphalt', bridge: 'wood', story: {}, life: {},
 colours: {clubhouse: {stone: '#f2efe6', bark: '#7a3d32', accent: '#ffffff', dirt: '#2e3a44'}, riprap: '#a8a298', wall: '#c2b8a4', ruin: '#b5ab98', bridgeStone: '#bdb6a6'},
};
export const WORLD = {
 pnw: {edge: null, fountain: false, clubhouse: 'lodge', path: 'bark', bridge: 'wood',
  story: {walls: 'hedge', ruins: ['cottage']}, life: {grazers: ['deer', 3], heron: true},
  colours: {clubhouse: {stone: '#8b6a4a', bark: '#4f5b46', accent: '#ddd2bb', dirt: '#2c3438'}, riprap: '#7d7972', wall: '#c2b8a4', ruin: '#8f8c7e', bridgeStone: '#bdb6a6'}},
 desert: {edge: 'riprap', fountain: false, clubhouse: 'adobe', path: 'granite', bridge: 'wood',
  // No ruin (the owner, Models to check, 9 November 2026: the desert cottage stood as one flat wall).
  story: {walls: null, ruins: []}, life: {grazers: ['roadrunner', 2]},
  colours: {clubhouse: {stone: '#d7a77a', bark: '#7d5a3c', accent: '#8a5a36', dirt: '#3a2c26'}, riprap: '#b5865c', wall: '#c2b8a4', ruin: '#cfa27a', bridgeStone: '#bdb6a6'}},
 mountain: {edge: 'riprap', fountain: false, clubhouse: 'chalet', path: 'gravel', bridge: 'wood',
  // Split-rail fences, not field walls (the US landscapes goal's mountain pack).
  story: {walls: 'rail', ruins: ['minehead', 'cottage']}, life: {grazers: ['elk', 2], heron: true},
  colours: {clubhouse: {stone: '#b88d5e', bark: '#5a4436', accent: '#efe6d2', dirt: '#2b3036'}, riprap: '#87817a', wall: '#b4ac9f', ruin: '#a49c90', bridgeStone: '#bdb6a6', rail: '#8a7a62'}},
 links: {edge: null, fountain: false, clubhouse: 'stonehouse', path: 'gravel', bridge: 'stone',
  story: {walls: 'stone', ruins: ['chapel', 'cottage'], landmark: 'lighthouse'}, life: {grazers: ['sheep', 9], fliers: ['gull', 3]},
  colours: {clubhouse: {stone: '#c3bfb2', bark: '#5b6168', accent: '#ece8de', dirt: '#2a3036'}, riprap: '#99948a', wall: '#cfc8b6', ruin: '#bdb7a8', bridgeStone: '#bdb6a6'}},
 midwest: {edge: null, fountain: false, clubhouse: 'farmhouse', path: 'asphalt', bridge: 'wood',
  // The red barn (with its silo and lean-to) and corn beside it (the
  // Heartland pack).
  story: {walls: 'hedge', farm: 'redbarn'}, life: {grazers: ['deer', 3], geese: 6},
  colours: {clubhouse: {stone: '#f2efe6', bark: '#7a3d32', accent: '#ffffff', dirt: '#2e3a44'}, riprap: '#8f897e', wall: '#c2b8a4', ruin: '#b5ab98', bridgeStone: '#bdb6a6'}},
 florida: {edge: 'riprap', fountain: true, clubhouse: 'pavilion', path: 'shell', bridge: 'wood',
  story: {walls: null, ruins: ['sugarmill']}, life: {fliers: ['gull', 3], heron: true},
  colours: {clubhouse: {stone: '#e8d7b5', bark: '#c7a35f', accent: '#9b7048', dirt: '#2b3a3a'}, riprap: '#4d4744', wall: '#c2b8a4', ruin: '#b3a48c', bridgeStone: '#bdb6a6'}},
 redwood: {edge: 'riprap', fountain: true, clubhouse: 'loglodge', path: 'bark', bridge: 'wood',
  story: {walls: null, ruins: ['cottage']}, life: {grazers: ['elk', 3]},
  colours: {clubhouse: {stone: '#9a6342', bark: '#3f4a3a', accent: '#d8c7a8', dirt: '#2a2e2c'}, riprap: '#837767', wall: '#c2b8a4', ruin: '#948a7a', bridgeStone: '#bdb6a6'}},
 // Fieldstone walls and covered bridges (the New England pack).
 northeast: {edge: null, fountain: false, clubhouse: 'clapboard', path: 'asphalt', bridge: 'covered',
  story: {walls: 'field', farm: true, ruins: ['cottage'], landmark: 'church'}, life: {grazers: ['deer', 4], geese: 4},
  colours: {clubhouse: {stone: '#f1ede2', bark: '#3d4044', accent: '#ffffff', dirt: '#2d3640'}, riprap: '#928b80', wall: '#c2b8a4', ruin: '#b5ab98', bridgeStone: '#c4b9a6'}},
 lakeshore: {edge: null, fountain: false, clubhouse: 'shingle', path: 'boardwalk', bridge: 'wood',
  // A Great Lakes pier light for its landmark (the dry-and-lake pack).
  story: {walls: null, ruins: ['cottage'], landmark: 'pierlight'}, life: {fliers: ['gull', 4], geese: 6},
  colours: {clubhouse: {stone: '#c4ab84', bark: '#6d6a63', accent: '#f4f1ea', dirt: '#2c3a46'}, riprap: '#9c937f', wall: '#c9bfa8', ruin: '#c4b9a2', bridgeStone: '#bdb6a6'}},
};
// EACH BUILT LANDSCAPE: what it changes from its region's record -- palette
// and traits flat, `ui` the interface colours, `world` its world block. Its
// player name, region and place are regions.js LANDSCAPES. A key here is a
// landscape a player can pick (settings-schema.js BIOME_KEYS, held to this
// list by tests/landscapes-complete.test.mjs); the goal adds the rest region by
// region.
// THE NEW REGIONS ON EXISTING MODELS (the US landscapes goal, phase 3: the
// pipeline proved end to end before a region gets its own models). Each is
// the nearest region's record with what differs laid over it; every value
// here is PLACED from the study's page for the landscape.
// The Great Plains: shortgrass and bluestem, cottonwoods along the creeks,
// cedar and elm shelterbelts, a windmill for a landmark.
TRAITS.plains = {...TRAITS.midwest, light: {shade: '#8a9ac0'},
 longGrass: {families: [['grassbluestem', 2, 1.1], ['grassfescue', 3, .7]], count: 5200, near: 20, leaf: '#8c8a4c', accent: '#b8743c'},
 farForest: {cover: .14, size: 10, colors: ['#4f6a34', '#5d7638', '#6e7f3e']},
 // Round 2 of its pictures: at density 1.1 it stood in parkland; open
 // grass now, trees a few and mostly in the stands.
 bank: '#7d7648', treeDensity: .5, rockMoss: '#9c9a62',
 stands: {...TRAITS.midwest.stands, patch: .03, spacing: 12, share: .3,
  under: {spacing: 9, plants: [['shrub', .7], ['prairieforbs', .3]]},
  // The band along the corridors is mostly brush (round 3: trees there
  // walled every hole in).
  plants: [['shrub', .45], ['easternredcedar', .25], ['cottonwood', .2], ['americanelm', .1]]},
 // Phase 8: the plains pack's own -- eastern red cedar for the stand-in
 // juniper, soapweed yucca, buffalo grass and wild sunflowers (PLACED).
 plants: [['cottonwood', .1], ['easternredcedar', .08], ['americanelm', .04], ['shrub', .12], ['soapweedyucca', .06], ['buffalograss', .1], ['wildsunflower', .05], ['prairieforbs', .45]]};
PALETTES.plains = {...PALETTES.midwest, name: 'Plains', title: 'Big Sky Links', tag: 'Grass to the horizon and wind in it.',
 rough: '#8a8a4a', semi: '#6e8a44', tree: '#4f6a34', sky: '#b9d4ec', altitude: 700, temperature: 21, treeKind: 'shrub', sun: 41};
INTERFACE.plains = {panel: 'rgba(36,30,10,.88)', a1: '#fde68a', a2: '#ca8a04', hot: '#ffffff', soft: '#e8d9a8', onHot: '#231c06'};
WORLD.plains = {...WORLD.midwest, clubhouse: 'farmhouse', path: 'gravel', bridge: 'wood',
 story: {walls: 'wire', farm: true, shelterbelt: true, landmark: 'windmill'}, life: {grazers: ['deer', 3]}};
// The High Desert (phase 8; from the Sonoran's record): pinyon and Utah
// juniper over blackbrush and cliffrose on red sandstone, hoodoos and fins
// for its stone -- Red Rock as it is. Every value PLACED from the study's
// pages (subs/highdesert/).
TRAITS.highdesert = {...TRAITS.desert, light: {shade: '#9a8ab0', exposure: .9},
 longGrass: {families: [['grassbunch', 2, .7]], count: 3000, near: 20, leaf: '#a8a070', accent: '#d0c08a'},
 farForest: {cover: .4, size: 6, scrub: true, paint: .2, colors: ['#56684a', '#62704e', '#6e7a52']},
 rockStyle: 'hoodoo', rockMoss: '#e0b080', treeDensity: 1.4,
 stands: {...TRAITS.desert.stands, under: {spacing: 8, plants: [['blackbrush', .4], ['cliffrose', .3], ['sagebrush', .3]]},
  plants: [['pinyonpine', .45], ['utahjuniper', .45], ['cliffrose', .1]]},
 plants: [['pinyonpine', .15], ['utahjuniper', .18], ['blackbrush', .15], ['cliffrose', .1], ['globemallow', .08], ['sagebrush', .14], ['rabbitbrush', .08], ['cheatgrass', .07], ['russianolive', .05]]};
PALETTES.highdesert = {...PALETTES.desert, name: 'High Desert', title: 'Slickrock Rim', tag: 'Pinyon, juniper and red rock.',
 rough: '#a8946a', rock: '#c06a3a', sky: '#c8d8ea', altitude: 1500, temperature: 26, treeKind: 'pine', sun: 38};
INTERFACE.highdesert = {panel: 'rgba(40,20,14,.88)', a1: '#fdba74', a2: '#c2410c', hot: '#fff7ed', soft: '#e8ccb8', onHot: '#2a1006'};
WORLD.highdesert = {...WORLD.desert, clubhouse: 'adobe', story: {walls: null, ruins: ['cottage']}, life: {grazers: ['deer', 2]}};
// Appalachia (phase 8b; from New England's record, in summer): hardwood
// ridges fading blue into the haze -- chestnut oak, tulip poplar, hemlock,
// shortleaf pine over rhododendron, mountain laurel and flame azalea; a log
// cabin with its stone chimney. Every value PLACED from the study's pages
// (subs/appalachia/).
// No fallen-leaf ground under the trees: New England's is its autumn, and in
// a summer landscape it read as orange paint (the first pictures).
TRAITS.appalachia = {...TRAITS.northeast, leafFall: false, leafLitter: false, fallen: null, light: {shade: '#8a96bc'},
 hills: {base: 50, severity: 120, reach: 85},
 farForest: {cover: .9, size: 11, colors: ['#3e6232', '#4a6e38', '#567a3e']},
 stands: {...TRAITS.northeast.stands, under: {spacing: 8, plants: [['rosebay', .4], ['mountainlaurelshrub', .35], ['flameazalea', .25]]},
  plants: [['chestnutoak', .3], ['tulippoplar', .2], ['oak', .15], ['hemlock', .15], ['maple', .1], ['shortleafpine', .1]]},
 plants: [['chestnutoak', .15], ['tulippoplar', .1], ['oak', .1], ['hemlock', .08], ['maple', .08], ['shortleafpine', .07], ['sassafras', .07], ['floweringdogwood', .05], ['rosebay', .12], ['mountainlaurelshrub', .1], ['flameazalea', .08]]};
PALETTES.appalachia = {...PALETTES.midwest, name: 'Appalachia', title: 'Blue Haze Hollow', tag: 'Hardwood ridges fading blue into the haze.',
 rough: '#6a7a3e', semi: '#4f8a3e', fairway: '#549a44', tree: '#3e6430', sky: '#bcd2e4', altitude: 900, temperature: 24, treeKind: 'oak', sun: 42};
INTERFACE.appalachia = {panel: 'rgba(18,26,36,.88)', a1: '#c7e0f4', a2: '#1e5a8a', hot: '#fef3c7', soft: '#bccad8', onHot: '#081828'};
WORLD.appalachia = {...WORLD.northeast, clubhouse: 'loglodge', path: 'asphalt', bridge: 'wood',
 story: {walls: 'rail', ruins: ['stonecabin']}, life: {grazers: ['deer', 4]}, colours: {...WORLD.northeast.colours, rail: '#7a6a52'}};
// Alaska: the Rockies' crags close behind, spruce and birch, a long low sun.
TRAITS.alaska = {...TRAITS.mountain, light: {shade: '#7c8cb8'}, treeDensity: 3,
 // Phase 8c: the north pack's black spruce, fireweed (for the stand-in
 // lupine), devil's club and cottongrass.
 stands: {...TRAITS.mountain.stands, plants: [['spruce', .3], ['blackspruce', .25], ['paperbirch', .3, .6], ['aspen', .15]]},
 plants: [['spruce', .15], ['blackspruce', .2], ['paperbirch', .18, .6], ['aspen', .12], ['willowthicket', .12], ['fireweed', .1], ['devilsclub', .05], ['cottongrass', .05], ['columbine', .03]]};
PALETTES.alaska = {...PALETTES.mountain, name: 'Alaska', title: 'Midnight Sun', tag: 'Spruce, birch and the long low light.',
 rough: '#6a7650', tree: '#2a4a38', sky: '#b4d0e6', altitude: 100, temperature: 13, sun: 16};
INTERFACE.alaska = {panel: 'rgba(12,24,36,.88)', a1: '#a5f3fc', a2: '#0e7490', hot: '#fbcfe8', soft: '#b8d8e2', onHot: '#071820'};
WORLD.alaska = {...WORLD.mountain, clubhouse: 'loglodge', path: 'gravel', bridge: 'wood',
 story: {walls: null, ruins: ['minehead', 'cottage']}, life: {grazers: ['elk', 3], heron: true}};

// The North Woods (phase 8c; from New England's record, in summer): red and
// jack pine, white pine, birch, aspen and tamarack round blue lakes, a log
// cabin and a dock. Every value PLACED from the study's pages
// (subs/northwoods/).
TRAITS.northwoods = {...TRAITS.northeast, leafFall: false, leafLitter: false, fallen: {from: ['redpine', 'jackpine', 'whitepine'], kind: 'pinestraw'},
 light: {shade: '#8494c0'}, hills: {base: 25, severity: 45, reach: 80},
 farForest: {cover: .9, size: 10, colors: ['#2f5a32', '#3a6436', '#4a6e3a']},
 stands: {...TRAITS.northeast.stands, under: {spacing: 8, plants: [['shrub', .5], ['bracken', .5]]},
  plants: [['redpine', .35], ['whitepine', .2, 1.2], ['paperbirch', .2, .7], ['balsamfir', .15, .7], ['jackpine', .1]]},
 plants: [['redpine', .2], ['jackpine', .1], ['whitepine', .1, 1.2], ['paperbirch', .15, .7], ['aspen', .1], ['tamarack', .07], ['balsamfir', .08, .7], ['shrub', .1], ['fern', .05], ['fireweed', .05]]};
PALETTES.northwoods = {...PALETTES.midwest, name: 'North Woods', title: 'Loon Lake', tag: 'Red pine and birch round blue lakes.',
 rough: '#6e7a44', semi: '#4f8a3e', tree: '#2f5a32', sky: '#b8d4ec', water: '#3a6a86', altitude: 400, temperature: 22, treeKind: 'pine', sun: 44};
INTERFACE.northwoods = {panel: 'rgba(12,22,30,.88)', a1: '#bfe3f0', a2: '#155e75', hot: '#fef3c7', soft: '#b4ccd4', onHot: '#06161e'};
WORLD.northwoods = {...WORLD.northeast, clubhouse: 'loglodge', path: 'gravel', bridge: 'wood',
 story: {walls: null, ruins: ['logcabin'], dock: true}, life: {grazers: ['deer', 3], heron: true, geese: 4}};
// Hawaii (phase 8c; from the Heartland's record, with the Keys' warmth): a
// sea along one side, green volcanic slopes and peaks behind, black lava,
// monkeypods, ironwoods, Cook pines, palms and ohia; ti and heliconia.
TRAITS.hawaii = {...TRAITS.midwest, light: {shade: '#7ea0c4'}, sea: true, edgeCoast: true, shoreSand: true, warm: true,
 // ROUNDED GREEN MOUNTAINS (round 11 of the surroundings rework, 13 November
 // 2026). The owner, of the range as rounds 5 and 10 left it -- knife crests
 // 700 m up, crags on every flank, the faces fluted with dark troughs: "Lets
 // make the mountains more rounded and less steep". So: domes, not crests
 // (`ringRound`), no crags (`ringCrags`), and 520 m of lift for 700 --
 // the old shield slopes of Kohala and West Maui's foothills more than the
 // Ko'olau pali. PLACED.
 hills: {base: 30, severity: 80, reach: 80}, ringLift: 520, ringPeaks: true, ringRound: 1, ringCrags: 0, ringFace: 'rock', rockStyle: 'lava', rockMoss: '#4a7a3a',
 // Green to the crest, the lava showing only on the steepest ground. And
 // past the property line the windward forest's broad crowns, the resort's
 // Cook pines only here and there: at 42% of the far trees, a seventh as
 // wide as tall, they stood on the slopes as sticks. PLACED.
 farFace: {contrast: .2, green: '#2f6833', greenShare: .94},
 farPlants: [['himonkeypod', .5], ['hiironwood', .34], ['hicookpine', .08], ['flcoconut', .08]],
 longGrass: {families: [['grassbunch', 2, 1], ['grassfescue', 1, .8]], count: 3500, near: 20, leaf: '#6a9a44', accent: '#a8b060'},
 farForest: {cover: .85, size: 11, colors: ['#2e6a34', '#3a7638', '#4a823e']},
 scatter: {...DEFAULTS.scatter, rocks: 260},
 stands: {...TRAITS.midwest.stands, under: {spacing: 8, plants: [['tiplant', .5], ['heliconia', .5]]},
  plants: [['monkeypod', .3], ['casuarina', .25], ['ohia', .2], ['palm', .15], ['cookpine', .1]]},
 plants: [['monkeypod', .1], ['casuarina', .1], ['cookpine', .06], ['ohia', .1], ['palm', .14], ['plumeria', .08], ['tiplant', .14], ['heliconia', .1], ['hibiscus', .08], ['bougainvillea', .05], ['hala', .05]]};
PALETTES.hawaii = {...PALETTES.florida, name: 'Hawaii', title: 'Lava Point', tag: 'Green volcanic slopes, black lava and the Pacific.',
 rough: '#5e8a40', semi: '#4f944a', fairway: '#4b9b58', tree: '#2e6a34', sky: '#b4dcee', sand: '#e8dcc0', water: '#1a8aa8', rock: '#3a3230',
 altitude: 60, temperature: 27, treeKind: 'palm', sun: 52};
INTERFACE.hawaii = {panel: 'rgba(10,28,22,.88)', a1: '#a7f3d0', a2: '#0f766e', hot: '#fecaca', soft: '#b0d4c8', onHot: '#04201a'};
WORLD.hawaii = {...WORLD.midwest, clubhouse: 'pavilion', path: 'asphalt', bridge: 'wood',
 story: {walls: null, ruins: ['sugarmill']}, life: {heron: true},
 colours: {...WORLD.midwest.colours, clubhouse: {stone: '#efe6d4', bark: '#5a4636', accent: '#2e6a4a', dirt: '#2a3028', leaf: '#2a3028'}}};
// The South (phase 5): the Heartland's rolling ground, humid haze, pines and
// live oaks, a white plantation clubhouse. Every value PLACED from the
// study's pages (subs/south/).
TRAITS.south = {...TRAITS.midwest, light: {shade: '#8a98b4'},
 longGrass: {families: [['grassbluestem', 2, 1.2], ['grassfescue', 2, .8]], count: 4200, near: 22, leaf: '#7a8a46', accent: '#b07a3e'},
 farForest: {cover: .8, size: 12, colors: ['#3e6232', '#4a6e36', '#567a3a']},
 bank: '#6e6a44', rockMoss: '#8a9a58', treeDensity: 3,
 stands: {...TRAITS.midwest.stands, under: {spacing: 8, plants: [['azalea', .4], ['yaupon', .3], ['shrub', .3]]},
  plants: [['loblollypine', .35], ['tulippoplar', .2], ['sweetgum', .15], ['oak', .15], ['magnolia', .1], ['floweringdogwood', .05]]},
 plants: [['loblollypine', .15], ['oak', .05], ['tulippoplar', .1], ['sweetgum', .1], ['magnolia', .1], ['floweringdogwood', .12], ['crapemyrtle', .08], ['azalea', .15], ['shrub', .1], ['kudzu', .05]]};
PALETTES.south = {...PALETTES.midwest, name: 'The South', title: 'Magnolia Run', tag: 'Pines, live oaks and a warm humid haze.',
 rough: '#6e7a3c', semi: '#4f8a3e', fairway: '#549a44', tree: '#3e6a30', sky: '#c4d6e2', sand: '#ece2c8', water: '#4a6e5e', altitude: 150, temperature: 27, treeKind: 'pine', sun: 44};
INTERFACE.south = {panel: 'rgba(20,34,22,.88)', a1: '#fecdd3', a2: '#be185d', hot: '#fef3c7', soft: '#d8c8c4', onHot: '#2a0f18'};
WORLD.south = {...WORLD.midwest, clubhouse: 'plantation', path: 'asphalt', bridge: 'wood',
 // No barn and silo (the owner, Models to check, 9 November 2026: a Midwest barn read oddly at
 // Pinehurst and in the Lowcountry).
 story: {walls: null, ruins: ['chapel']}, life: {grazers: ['deer', 3], heron: true, geese: 4},
 colours: {...WORLD.midwest.colours, clubhouse: {stone: '#f2efe6', bark: '#5a5e62', accent: '#7a3a2a', dirt: '#2a3a2a', leaf: '#2a3a2a'}}};
// Texas (phase 6): the Hill Country's rolling limestone, Ashe juniper and live
// oak, post oak and pecan; bluebonnets in the rough; a limestone ranch house.
// Every value PLACED from the study's pages (subs/texas/).
TRAITS.texas = {...TRAITS.midwest, light: {shade: '#9890b0', exposure: .95},
 longGrass: {families: [['grassbluestem', 3, 1.2], ['grassbunch', 1, .8]], count: 4000, near: 22, leaf: '#8a8a4e', accent: '#b0804a'},
 farForest: {cover: .6, size: 9, colors: ['#3e5a36', '#4a6638', '#5a703e']},
 bank: '#9a8a62', rockMoss: null, rockStyle: 'limestone', treeDensity: 2.2,
 hills: {base: 30, severity: 60, reach: 80},
 // Bluebonnet blue and Indian paintbrush red in the rough (vegetation.js
 // FLOWER_REGIONS; PLACED).
 scatter: {...DEFAULTS.scatter, rocks: 320, flowers: ['#3a5ac8', '#d8502e']},
 stands: {...TRAITS.midwest.stands, under: {spacing: 8, plants: [['mountainlaurel', .4], ['shrub', .6]]},
  plants: [['ashejuniper', .35], ['liveoak', .25], ['postoak', .2], ['cedarelm', .1], ['mesquite', .1]]},
 plants: [['liveoak', .15], ['ashejuniper', .15], ['postoak', .1], ['mesquite', .08], ['pecan', .05], ['cedarelm', .05], ['redbud', .05], ['mountainlaurel', .07], ['bluebonnet', .2], ['shrub', .1]]};
PALETTES.texas = {...PALETTES.midwest, name: 'Texas', title: 'Cedar Break', tag: 'Live oaks, limestone and bluebonnets.',
 rough: '#8a8a4c', semi: '#5e8a40', fairway: '#5a9a44', tree: '#44602e', sky: '#c4d8e8', sand: '#ece0c4', water: '#4a7a72', rock: '#d8d0b8',
 altitude: 300, temperature: 30, treeKind: 'oak', sun: 40};
INTERFACE.texas = {panel: 'rgba(34,26,18,.88)', a1: '#fed7aa', a2: '#c2410c', hot: '#fef3c7', soft: '#e2cdb8', onHot: '#2a1408'};
WORLD.texas = {...WORLD.midwest, clubhouse: 'stonehouse', path: 'asphalt', bridge: 'stone',
 story: {walls: 'rail', farm: true, ruins: ['cottage'], landmark: 'windpump'}, life: {grazers: ['deer', 4], heron: true},
 colours: {...WORLD.midwest.colours, clubhouse: {stone: '#e0d6bc', bark: '#6a5a48', accent: '#8a4a2a', dirt: '#3a3024', leaf: '#3a3024'}}};
// California (phase 7): oak woodland on hills gone gold in the dry summer,
// chaparral and coastal sage, a mission-style clubhouse. Every value PLACED
// from the study's pages (subs/california/).
TRAITS.california = {...TRAITS.midwest, light: {shade: '#9a94b4', exposure: .95},
 longGrass: {families: [['grassbunch', 2, .9], ['grassfescue', 2, .7]], count: 4500, near: 22, leaf: '#b0a060', accent: '#d8c080'},
 farForest: {cover: .5, size: 10, colors: ['#4a6238', '#56703e', '#6a7a44']},
 bank: '#a08a5a', rockMoss: null, rockStyle: 'round', treeDensity: 1.8,
 hills: {base: 35, severity: 70, reach: 80},
 scatter: {...DEFAULTS.scatter, rocks: 120},
 stands: {...TRAITS.midwest.stands, under: {spacing: 8, plants: [['chaparral', .5], ['coastalsage', .3], ['shrub', .2]]},
  plants: [['coastliveoak', .45], ['valleyoak', .2], ['blueoak', .15], ['sycamore', .1], ['buckeye', .1]]},
 plants: [['coastliveoak', .18], ['valleyoak', .1], ['blueoak', .1], ['sycamore', .05], ['buckeye', .05], ['chaparral', .14], ['coastalsage', .12], ['californiapoppy', .12], ['eucalyptus', .06], ['olivetree', .04], ['peppertree', .04]]};
PALETTES.california = {...PALETTES.midwest, name: 'California', title: 'Golden Hills', tag: 'Oak woodland on golden summer hills.',
 rough: '#b0a060', semi: '#6e8a40', fairway: '#5a9a44', tree: '#4a6a34', sky: '#c8dcec', sand: '#ece2c4', water: '#3e7a86', rock: '#a8a090',
 altitude: 200, temperature: 26, treeKind: 'oak', sun: 42};
INTERFACE.california = {panel: 'rgba(36,30,14,.88)', a1: '#fef08a', a2: '#ca8a04', hot: '#fffbeb', soft: '#e8d8a8', onHot: '#2a1f06'};
WORLD.california = {...WORLD.midwest, clubhouse: 'adobe', path: 'asphalt', bridge: 'wood',
 story: {walls: null, ruins: ['chapel']}, life: {grazers: ['deer', 3], heron: true},
 colours: {...WORLD.midwest.colours, clubhouse: {stone: '#efe6d4', bark: '#6a5040', accent: '#b4553a', dirt: '#3a2c24', leaf: '#3a2c24'}}};
// THE THINNER FALLBACKS (the last five, 30 November 2026; the owner: "for the
// graphics passes I would prefer IMPROVED framerates after each change"). A
// lawn where 0.9.24's ring grew little or nothing sends more triangles than it
// did (Desert Resort and Desert Mountain: 150 tufts a tile, a tenth of the
// others'; Redwood: none, only the course-wide blades the lawn frees), counted
// in RESEARCH.md, *The carpet on the last five*. Each is ONE setting: `on`
// false draws the full lawn (the coordinator's A, until the owner's frame
// measurement), true the same lawn at `share` of the grid's points (floor.js
// shareGrows) on every tier. PLACED: the shares.
export const THINNER = {dresort: {on: false, share: .12}, redwood: {on: false, share: .2}, dmountain: {on: false, share: .12}};
const LAND = {
 // THE FRINGE TELLS FROM THE FAIRWAY (26 November 2026; the owner, a fringe
 // painted over a whole fairway in the builder: "fringe and fairway looking
 // exactly the same"). Where a landscape's fringe sat within about 20 of its
 // fairway colour (Redwood 13, Pacific Northwest 20, Desert Resort 21, the
 // South's four 23) it is set 60% of the way from its fairway to its green,
 // where the other landscapes already have theirs (Prairie .59, Mountains
 // .55, Classic Parkland .62). A record change: no ground moves.
 // THE CARPET (floor.js; the last five, 30 November 2026, the owner: "We are
 // making sure we add the 'carpet' for just the regular rough to all courses
 // right?"): a mown lawn on its rough, and on native ground (none in its
 // landform; a built course may paint some) the same lawn, since it has no
 // long grass to grow a stand of. Until then an explicit none (stage B): the
 // old ring grew no tufts here (`tufts: 0`), so any carpet sends more than it
 // did; what it frees is the course-wide scatter blades, which a lawn draws
 // none of. The pine-straw rule keeps its patches off the painted needles.
 // `share` the thinner fallback, THINNER below. PLACED.
 redwood: {cloudBanks: {cover: .42, size: 1.15, streaks: .2}, fringe: '#6e9a4d', carpet: {rough: {kind: 'lawn', ...(THINNER.redwood.on ? {share: THINNER.redwood.share} : {})}, native: 'lawn'}},
 // The Badlands (the owner, 3 November 2026; the study's plains.badlands):
 // South Dakota's White River badlands and North Dakota's Little Missouri --
 // mixed-grass prairie tables broken into banded clay. Western wheatgrass and
 // blue grama over leadplant, yucca and sage; Rocky Mountain juniper dark on
 // the slopes, green ash, cottonwood and chokecherry in the draws (NPS and
 // Wikipedia, RESEARCH.md *The Badlands*). The badlands themselves are the
 // ground's, not models (the owner, 3 November 2026): the `badlands`
 // landform carves ridges, pyramids, spires and flat-topped buttes out of a
 // drainage network between the holes, bare clay faces (rock) with a wash at
 // their feet (hardpan); the far land is the same carving, coarser, its tables
 // on the horizon; every rock face is painted in level beds (`strata`,
 // ground.js). Bison on the tables. Every figure not in RESEARCH is PLACED
 // from the study's pictures.
 // The last batch's trees (8 November 2026): Meshy green ash and Rocky Mountain juniper, and the
 // Prairie's plains cottonwood, in place of the hand-built ones; crowns kept apart (`crownShare`).
 badlands: {cloudBanks: {cover: .24, size: 1, streaks: .5}, crownShare: .9, fallen: {from: ['bdjuniper'], kind: 'pinestraw'}, title: 'Badlands Wall', tag: 'Banded spires over the mixed-grass prairie.',
  rough: '#9a9868', rock: '#c8b8a4', sky: '#bed6ec', altitude: 750, temperature: 22, sun: 45, treeKind: 'pine',
  rockStyle: 'badlands', rockMoss: '#c8a050', treeDensity: .5, hills: {base: 30, severity: 60, reach: 80},
  ringLift: 34, ringFace: 'rock',
  // FEWER FORMATIONS (generator 125; the owner, 8 December 2026, from pictures of three densities:
  // "A-mid: fewer"): the landform's `from`/`to` .56/.64 (were .46/.54), so on land first the holes
  // play the prairie between long ridges of formation -- about a third of a property, two thirds on
  // seed FAIRWAY before -- and none has its search run again in a wider box (the finder's rung 4)
  // on FAIRWAY or S1-S5, 9 or 18 holes; on W01-W40 8 courses of 80 do (the other land-first
  // landscapes: 0 to 3), none with a hole pushed aside. .56/.64 is the density the owner was
  // shown; .58/.66 does no better (10 of 80) and only .60/.68, the sparsest pictured, does (3):
  // RESEARCH.md, generator 125. PLACED. The far ring (`ringCarve`) is its own record and keeps its
  // density.
  // The far country is the same carving ten times coarser (landscape-edge.js
  // `ringRelief`), for the ring's rows to draw: tables with fluted scarps,
  // the White River's Wall, standing out of the prairie. PLACED.
  ringCarve: {tile: 7000, grid: 350, scale: 1300, from: .44, to: .5, spine: 900, slope: 1.2, concavity: .5, wander: 14, blur: 1,
   peakFrom: 90, peak: 1.3, cap: 110, capAt: .52, capScale: 1200, near: 140, far: 700},
  landform: {type: 'badlands', tile: 1500, grid: 750, scale: 300, from: .56, to: .64, spine: 260, slope: 1.9, concavity: .5, wander: 14, blur: 1,
   peakFrom: 44, peak: 1.7, cap: 50, capAt: .42, capScale: 320, sink: 12, routed: true, ledges: 2.2, ledge: .22, swale: 3, reach: 30,
   kinds: {a: 'rock', b: 'hardpan'}, gates: {a: {near: 14, ramp: 18}, b: {near: 10, ramp: 16}}},
  groundTints: {hardpan: '#c8b8a0', rock: '#c4b4a0'},
  // The beds (ground.js strataUniforms): tan rock most often, then pink,
  // grey, the red fossil soils and the white ash, 1.8 m a bed. PLACED.
  strata: {spacing: 1.8, colors: ['#d4b0a0', '#a8a49c', '#b06a50', '#ece6dc'], shares: [.3, .2, .08, .035]},
  longGrass: {...TRAITS.plains.longGrass, families: [['grasswheat', 3, .8], ['grassgrama', 2, .35]], leaf: '#8a9a7a', accent: '#c0b080'},
  // THE CARPET (the last five, 30 November 2026): the rough IS the prairie
  // here, so it grows the short-grass prairie itself, blue grama 0.15-0.3 m
  // (floor.js `grama`: grama's blade shape with the rough's contrast levers;
  // round 1's grama in its family colours read as flat olive paint from the
  // play camera), the course-wide blades past it at its height and colour,
  // ended at the far-blade reach as Seaside's. Its native ground (none in its
  // landform; a built course may paint some) its leading family's,
  // wheatgrass, under its shortest colonies. PLACED: the heights.
  carpet: {rough: 'grama', native: {kind: 'fescue', family: 'grasswheat', height: [.25, .4]}},
  farForest: {cover: .05, size: 7, scrub: true, paint: .3, colors: ['#4e6458', '#5a6c58', '#6a7a5a']},
  // Round 2 (the first capture): the plains' stands at .3 walled the holes
  // in green woods; the badlands are open grass, junipers dotted in the
  // draws, ash and chokecherry along a creek.
  stands: {...TRAITS.plains.stands, edge: 260, wobble: 40, share: .06, patch: .03, spacing: 14, under: {spacing: 12, plants: [['chokecherry', .5], ['shrub', .5]]},
   plants: [['bdjuniper', .7], ['bdash', .15], ['chokecherry', .15]]},
  // Round 2: the open grass is prairie -- yucca, sage, leadplant and forbs
  // -- with only the odd tree; the trees are the stands' (in the draws).
  // Green ash first: the specimen tree in a fairway is the first species
  // (course.js featureTree), and a full-size lone juniper stood oversized.
  plants: [['bdash', .01], ['bdjuniper', .06], ['prcotton', .01], ['chokecherry', .02], ['soapweedyucca', .14], ['leadplant', .2], ['sagebrush', .14], ['prairieforbs', .26], ['buffalograss', .06], ['shrub', .1]],
  ui: {panel: 'rgba(40,26,22,.88)', a1: '#fecdd3', a2: '#b4533a', hot: '#fff7ed', soft: '#e8d0c4', onHot: '#2a100a'},
  world: {clubhouse: 'loglodge', story: {walls: 'wire', ruins: ['logcabin'], landmark: 'windmill'}, life: {grazers: ['bison', 5]}}},
 // Classic Parkland: tall hardwoods in groups and lines along mown holes, grass right
 // to the trunks. Two or three signature trees and a few accents on the course,
 // the same woods beyond the rough (docs/studies/us-golf-courses, local). The
 // first landscape planted only with trees from Meshy. Density and colours PLACED. The
 // region's autumn sun and purple shade turned bark black and the rough olive on the
 // first look, so this has summer light of its own, and its woods stand well back. The default lets
 // crowns run through each other, which the owner saw at once on tall open trees
 // (6 November 2026), so `crownShare` and the stands' `share` keep them apart.
 parkland: {cloudBanks: {cover: .3, size: 1, streaks: .35}, crownShare: .9, light: {shade: '#8494bc'}, sunColor: '#fff0d6', leafFall: false, leafLitter: false, fallen: null, rough: '#5f8a44', semi: '#538e42', tree: '#3f6a30', sky: '#b9d3e8', treeDensity: 2.2,
  title: 'Golden Age', tag: 'Tall oaks and maples along mown fairways.',
  farForest: {cover: .85, size: 11, colors: ['#3f6a30', '#4a7436', '#56803a']},
  longGrass: {families: [['grassfescue', 2, .8], ['grassbluestem', 1, 1.1]], count: 900, near: 22, leaf: '#7a8a46', accent: '#a07a3e'},
  // Short green rough round the player, and the native ground's taller grass
  // as its leading family's stand, tall fescue (stage C). Its three families'
  // colonies drew 13 meshes as models and six as stage A's patches: two
  // shapes a family, six (the processor walks each mesh). PLACED.
  // `far` (p7): the share of the way the ground goes, past the carpet, to
  // what the stand shows from above (floor.js nativeFarShare; NATIVE_LOOK.cover
  // where not given). With no under-tint now (the build round's .35 painted
  // the native ground green from outside), each landscape's far tint is set
  // so the far paint moves no more than floor.js NATIVE_CAP toward the leaf
  // (tests/carpet-wiring.test.mjs). PLACED.
  carpet: {rough: 'lawn', native: {kind: 'fescue', family: 'grasstallfescue', far: .4}, colonyShapes: 2},
  // `fill` (generator 131, stands.js STAND_FIELD): the woods set by the land come nearer play here
  // than the rim did (95 m), where the dense open scatter leaves a broad crown less room, so 15% of
  // the sites the rim would have planted were refused; asked for 18% more to hold the count. PLACED.
  stands: {...TRAITS.northeast.stands, edge: 95, wobble: 30, patch: .05, near: 70, spacing: 13, share: .8, fill: 1.18,
   plants: [['whiteoak', .4], ['pinoak', .24], ['parkmaple', .24], ['parkpoplar', .05], ['norwayspruce', .03], ['parkelm', .04]]},
  plants: [['whiteoak', .3], ['pinoak', .2], ['parkmaple', .24], ['parkpoplar', .09], ['parkelm', .07], ['norwayspruce', .06], ['shrub', .04]],
  ui: {panel: 'rgba(14,32,20,.88)', a1: '#bbf7d0', a2: '#166534', hot: '#fde68a', soft: '#b6d4bc', onHot: '#0a1f10'},
  world: {clubhouse: 'tudor', bridge: 'stone', story: {walls: 'field', ruins: ['cottage'], landmark: 'church'},
   colours: {...WORLD.northeast.colours, clubhouse: {stone: '#f2ece0', bark: '#6a3a2a', accent: '#4a3a2a', dirt: '#2a3038'}}}},
 // Phase 5: the South (the US landscapes goal's South packs).
 // Southern Pines: very tall pines on long bare trunks over wide corridors, pine straw
 // under them, sandy waste and wiregrass (Pinehurst), dogwood and azalea colour
 // (Augusta), darker white pines (Pine Valley). The second landscape planted only from
 // Meshy, with Classic Parkland's lessons: crowns kept apart, woods set back, a
 // mown green rough. The default rough tint is a pale yellow that blotched it, and the
 // South's fairway read neon close up, so both are set here. Density and colours PLACED.
 southpines: {cloudBanks: {cover: .28, size: 1, streaks: .3}, groundTints: {pinestraw: '#73683e'}, crownShare: .9, treeDensity: 2.4, rough: '#6d8a46', semi: '#5a8c48', fairway: '#689a58', fringe: '#8ab063', roughTint: '#8aa45a', sand: '#ece2c8', temperature: 24,
  title: 'Long Shadows', tag: 'Tall pines, pine straw and white sand.',
  fallen: {from: ['southloblolly', 'southlongleaf', 'southwhitepine'], kind: 'pinestraw'},
  longGrass: {...TRAITS.south.longGrass, count: 1200},
  // THE CARPET (step 2, stage B): Classic Parkland's -- a mown green rough
  // (bermuda under the pines) as lawn; no native ground in its landform, but a
  // built course may paint some, where its leading family, bluestem, grows
  // as a stand at the family's height (stage C). PLACED.
  // WIREGRASS ON THE WASTE (the last five, 30 November 2026; the owner: "add
  // to all three"): Pinehurst's sandy waste grows wiregrass in sparse bunches
  // with sand between. Drawn only: the waste still plays as sand and
  // grounds.js ALLOWS.waste.grass stays false (flipping it would grow the
  // deserts' waste). The nearest family, bunch grass, in its fine carpet
  // shape (not the stand's broader blades) with the stands' variance, 0.3 to
  // 0.5 m (the wiregrass model's own 0.3-0.6 m), on a quarter of the grid's
  // points. PLACED: the height and the share.
  carpet: {rough: 'lawn', native: {kind: 'fescue', family: 'grassbluestem', far: .48}, waste: {kind: 'fescue', family: 'grassbunch', height: [.3, .5], share: .25, vary: true}},
  stands: {...TRAITS.south.stands, edge: 80, wobble: 28, patch: .1, near: 55, spacing: 12, share: .8, under: {spacing: 9, plants: [['wiregrass', .5], ['longleafgrass', .3], ['yaupon', .2]]},
   plants: [['southloblolly', .48], ['southlongleaf', .36], ['southwhitepine', .16]]},
  plants: [['southloblolly', .34], ['southlongleaf', .3], ['southwhitepine', .1], ['southdogwood', .1], ['azalea', .06], ['wiregrass', .06], ['longleafgrass', .04]],
  ui: {panel: 'rgba(30,26,16,.88)', a1: '#fcd9a8', a2: '#9a5a12', hot: '#fff3c4', soft: '#e4d4b0', onHot: '#231806'}},
 // Lowcountry and Gulf: the Lowcountry's salt marsh and tidal creeks, planted only from
 // Meshy. Tall live oaks in a mix with loblollies, pine straw under them (the Harbour
 // Town photos), sabal palms, and bald cypress in the shallows of ponds and lakes, as on
 // the Bayou. No hanging moss, the owner's call (7 November 2026). Southern Pines' mown
 // greens, for the same reasons. Density and colours PLACED.
 lowgulf: {cloudBanks: {cover: .3, size: 1.05, streaks: .3}, landform: {...TRAITS.south.landform, cover: .68, kinds: {a: 'native'}}, groundTints: {native: '#c4b468', pinestraw: '#73683e'}, water: '#4e6a5e', inWater: ['lowcypress'],
  crownShare: .9, treeDensity: 2.2, rough: '#6d8a46', semi: '#5a8c48', fairway: '#689a58', fringe: '#8ab063', roughTint: '#8aa45a', sky: '#c8d8de', temperature: 28,
  title: 'Tidewater', tag: 'Live oaks, salt marsh and tidal creeks.',
  // THE CARPET (step 2, stage B): a mown rough as lawn; the marsh's native
  // ground (cordgrass and bluestem, 0.6-1.5 m in life) as its leading
  // family's stand, bluestem (stage C), under its colonies' 0.9-1.5 m.
  // PLACED: the height.
  // No under-tint and a lighter far tint (p7, floor.js NATIVE_CAP; the build
  // round's .15 and .55 moved the far paint .4 of the way to the leaf).
  carpet: {rough: 'lawn', native: {kind: 'fescue', family: 'grassbluestem', height: [.5, .9], far: .4}},
  fallen: {from: ['southloblolly', 'lowliveoak'], kind: 'pinestraw'},
  stands: {...TRAITS.south.stands, edge: 80, wobble: 28, patch: .1, near: 55, spacing: 13, share: .7, under: {spacing: 9, plants: [['sawpalmetto', .5], ['waxmyrtle', .3], ['yaupon', .2]]},
   plants: [['lowliveoak', .5], ['southloblolly', .3], ['lowsabal', .12], ['lowcypress', .08]]},
  plants: [['lowliveoak', .28], ['southloblolly', .16], ['lowsabal', .12], ['lowcypress', .08], ['spartina', .16], ['muhlygrass', .08], ['sawpalmetto', .06], ['waxmyrtle', .06]],
  ui: {panel: 'rgba(20,34,26,.88)', a1: '#d1fae5', a2: '#0f7a5e', hot: '#fde68a', soft: '#bcd8c8', onHot: '#06201c'}},
// Hawaiian Resort: Kapalua's green slopes above the Pacific, Cook pines standing in lines
 // and belts (the owner's photographs), ironwood windbreaks, monkeypods as specimens and
 // coconut palms by the sea. No lava: the old Hawaii's black flows read as the Big Island,
 // not a resort. Planted only from Meshy. Density and colours PLACED.
 hiresort: {cloudBanks: {cover: .32, size: .95, streaks: .15}, crownShare: .9, treeDensity: 1.2, rough: '#6d8a46', semi: '#5a8c48', fairway: '#689a58', fringe: '#8cb973', roughTint: '#8aa45a',
  title: 'Plantation Point', tag: 'Cook pines in lines, green slopes and the Pacific.',
  // THE CARPET (step 2, stage B): a mown rough as lawn; the green slopes'
  // native bunchgrass as its leading family's stand (stage C), under its
  // colonies' 0.8-1 m. PLACED. The ground under it is green by the owner's
  // choice (p8, 30 November 2026, shown gold beside green: "Green"): the
  // build round's .65 under-tint and .55 far tint (floor.js OWNER_TINTED).
  // THE DEEPER GREEN AND TALLER SEED HEADS (the owner, 1 December 2026, from
  // the decisions list: "a deeper, less yellow green with taller seed heads").
  // The stand read as one flat lime field from the play camera: the leaf
  // `#6a9a44` ran its tips toward a lime accent `#a8b060`. Guinea grass under
  // natal and fountain grass heads instead: a deeper, bluer leaf; a pink-buff
  // accent, which the stand's tips and patch-to-patch drift and the colonies'
  // seed stalks run toward (the heads keep floor.js STAND's tan brush and
  // copper wisp, a table the other landscapes share); the stand a little
  // taller (the bunch carpet's 0.4-0.75 m) and the colonies' heads standing
  // higher over it. Colours, heights only: no blade, clump or draw more; the
  // under-tint and far tint the owner chose are kept. PLACED.
  longGrass: {...TRAITS.hawaii.longGrass, families: [['grassbunch', 2, 1.25], ['grassfescue', 1, 1.05]], leaf: '#4a8040', accent: '#c8a88a'},
  carpet: {rough: 'lawn', native: {kind: 'fescue', family: 'grassbunch', height: [.5, .9], under: .65, far: .55}},
  stands: {...TRAITS.hawaii.stands, edge: 80, near: 55, patch: .25, spacing: 14, share: .5, under: {spacing: 12, plants: [['naupaka', .5], ['tiplant', .3], ['hibiscus', .2]]},
   plants: [['hicookpine', .42], ['hiironwood', .3], ['himonkeypod', .14], ['flcoconut', .14]]},
  plants: [['hicookpine', .24], ['flcoconut', .18], ['himonkeypod', .1], ['hiironwood', .12], ['naupaka', .12], ['tiplant', .08], ['hibiscus', .06], ['plumeria', .05], ['bougainvillea', .05]],
  ui: {panel: 'rgba(10,36,30,.88)', a1: '#a7f3d0', a2: '#047857', hot: '#fcd34d', soft: '#b2d8c8', onHot: '#062018'}},
 // Desert Mountain: Troon North and We-Ko-Pa, target golf -- green ribbons of turf winding
 // through and round rocky granite hills in the high Sonoran desert, saguaros, palo verde and
 // mesquite (the owner's Troon North photographs). Desert Target until the owner's note of
 // 7 November 2026: mountainous, rocky and craggy, between the desert and the Rockies, with
 // Desert Resort the flatter desert. Planted from Meshy; cholla, ocotillo, agave and the desert shrubs
 // are still hand-built. Density PLACED.
 dmountain: {cloudBanks: {cover: .14, size: .85, streaks: .35}, treeDensity: 1.2, title: 'Granite Crags', tag: 'Holes winding through rocky granite hills and saguaros.',
  // A GREEN ROUGH (the last five, 30 November 2026; the owner, shown the
  // rough as tan desert floor with sparse scrub on it: "desert courses do have
  // green rough.", and of how much: "All of the rough"). Watered, mown rough
  // as Desert Resort's, the desert past it. Its colour is the rough step of
  // its OWN turf ladder: its fairway's hue and saturation (the emerald
  // `#357846`, h 135, s 38.7, l 33.9) moved as Desert Resort's rough sits off
  // its fairway (hue -12.6, lightness +9.2): h 122.6, l 43.1, its saturation
  // Desert Resort's rough's own 34.5 (at the fairway's +2.7, 41.4, `#409b44`
  // was greener than the seasons' rich green `#4f8a34`, so its spring would
  // have dulled it: tests/seasons.test.mjs). Until now the desert palette's tan `#b99967`, which three other
  // things read and keep: the hardpan's tint was derived from it (ground.js
  // groundTints: the rough toward `#efd9a8` by .22), pinned here at that
  // colour so the desert floor does not turn green; and the sky's bounce
  // light (renderer.js), pinned at the tan. A record and colour change, no
  // ground: tools/biome-fingerprint.mjs's GROUND half stays. PLACED.
  rough: '#48944b', groundTints: {rock: '#b07a50', hardpan: '#c7aa79'}, light: {...TRAITS.desert.light, bounce: '#b99967'},
  // THE CARPET (the last five): the lawn on all of its rough (the first
  // round's sparse `scrub` on a tan rough, undone by the owner's word above),
  // and the scrub only on the hardpan between the knobs, sparse and fine,
  // rooted in the pan's paint; its native ground (none in its landform) its
  // bunch grass. `THINNER.dmountain` the thinner lawn, one setting. PLACED:
  // .06 of the hardpan's points (0.3 patches a square metre).
  carpet: {rough: {kind: 'lawn', ...(THINNER.dmountain.on ? {share: THINNER.dmountain.share} : {})}, native: {kind: 'fescue', family: 'grassbunch', far: .3}, hardpan: {kind: 'scrub', share: .06}},
  stands: {...TRAITS.desert.stands, share: .55, spacing: 11, under: {spacing: 8, plants: [['creosote', .4], ['brittlebush', .25], ['agave', .15], ['jojoba', .2]]},
   plants: [['dtmesquite', .3], ['dtpaloverde', .3], ['dtsaguaro', .25], ['cholla', .15]]},
  plants: [['dtsaguaro', .2], ['dtpaloverde', .15], ['dtmesquite', .12], ['cholla', .1], ['ocotillo', .08], ['agave', .08], ['creosote', .12], ['brittlebush', .08], ['jojoba', .07]],
  ui: {panel: 'rgba(40,24,14,.88)', a1: '#fed7aa', a2: '#c2410c', hot: '#fde68a', soft: '#e6c8a8', onHot: '#2a1606'}},
 // Desert Resort, the US golf courses' own: Shadow Creek, TPC Summerlin and PGA West -- a
 // watered parkland set down on the desert floor, tall dark Afghan and Aleppo pines along the
 // holes (the owner's Shadow Creek photographs), willows by the ponds, olives, date and very tall
 // thin fan palms (Palm Desert), velvet mesquite, past the edge the open desert. No cypress, the
 // owner's rule (5 November). Planted from Meshy. Density and colours PLACED.
 dresort: {cloudBanks: {cover: .12, size: .8, streaks: .3}, rough: '#6a9448', semi: '#659546', fairway: '#629b50', fringe: '#7eab60', sand: '#efe6d6', rock: '#a9a59c', sky: '#bcd4ea', water: '#3e7fa0',
  altitude: 700, temperature: 33, rockStyle: 'angular', treeDensity: 2, crownShare: .9, arid: false, sandLand: false, dust: false, speckleRock: false,
  title: 'Desert Oasis', tag: 'Tall pines, willows and palms on watered green.',
  longGrass: {...TRAITS.desert.longGrass, count: 300},
  // THE CARPET (the last five, 30 November 2026): its watered rough a mown
  // lawn, ending as the paint does where the watering stops (the hardpan grows
  // nothing, as in 0.9.24); its native ground (none in its landform) its bunch
  // grass's stand. The lawn sends several times what 0.9.24's sparse desert
  // ring did: THINNER.dresort is the thinner version, one setting. PLACED.
  carpet: {rough: {kind: 'lawn', ...(THINNER.dresort.on ? {share: THINNER.dresort.share} : {})}, native: {kind: 'fescue', family: 'grassbunch', far: .3}},
  stands: {...TRAITS.desert.stands, edge: 60, patch: .22, near: 40, spacing: 13, under: {spacing: 9, plants: [['creosote', .7], ['brittlebush', .3]]},
   plants: [['creosote', .5], ['brittlebush', .14], ['dtmesquite', .16], ['drafghan', .1], ['africansumac', .1]]},
  plants: [['drafghan', .22], ['draleppo', .16], ['drolive', .1], ['dtmesquite', .07], ['drfan', .08], ['drdate', .06], ['drwillow', .06], ['oleander', .06], ['africansumac', .05], ['pampasgrass', .03], ['creosote', .04], ['bougainvillea', .03], ['brittlebush', .04]],
  ui: {panel: 'rgba(12,34,30,.88)', a1: '#99f6e4', a2: '#0d9488', hot: '#fde68a', soft: '#b8dcd2', onHot: '#05201c'},
  world: {clubhouse: 'pavilion', path: 'asphalt', bridge: 'stone', fountain: true, life: {geese: 4},
   colours: {clubhouse: {stone: '#ece0cc', bark: '#7d5a3c', accent: '#b4553a', dirt: '#3a2c26'}, riprap: '#a89c88', wall: '#d8ccb8', ruin: '#cfc2ac', bridgeStone: '#c8bca8'}}},
 // Pacific Northwest: Sahalee and Pumpkin Ridge -- holes cut through tall dark Douglas fir, western
 // red cedar and hemlock lining every hole, bigleaf maple and red alder at the edges, ferns and
 // huckleberry under them (the owner's Sahalee photographs). Puget Sound's ground and air. Planted
 // only from Meshy, the understorey hand-built. Density and colours PLACED.
 pacnw: {cloudBanks: {cover: .46, size: 1.2, streaks: .25}, crownShare: .9, treeDensity: 4.4, fringe: '#6e9a44', title: 'Cedar Hollow', tag: 'Holes cut through tall fir, cedar and hemlock.',
  // THE CARPET (step 2, stage B): a mown rough as lawn; the wet hollows'
  // native ground grows sedge, not knee-high fescue -- its colonies stand
  // 0.5 m -- so its stand is the sedge's, shorter, under them (stage C). Its
  // sedge was two models of one part (two draws), so its colonies are two
  // shapes of the one family, two draws (floor.js `colonyShapes`). Stage B
  // lightened its tips to an olive of no grass's (#9aa65a) because the short
  // colonies went into the lawn unseen; the fault was their footprint
  // (floor.js COLONY.seen), so its sedge has its own accent again. PLACED:
  // the height, the shapes.
  // `under` .05 and `far` .28 (p7, floor.js NATIVE_CAP: the build round's .6
  // under-tint painted its native ground nearer the rough than its own colour).
  carpet: {rough: 'lawn', native: {kind: 'fescue', family: 'grasssedge', height: [.25, .45], under: .05, far: .28}, colonyShapes: 2},
  stands: {edge: 46, wobble: 20, ramp: 18, patch: .2, scale: 260, near: 34, spacing: 9, share: .7,
   under: {spacing: 8, plants: [['fern', .55], ['huckleberry', .45]]},
   plants: [['nwfir', .34], ['nwcedar', .24], ['nwhemlock', .22], ['nwmaple', .1], ['nwalder', .1]]},
  // Needles under its own conifers (the trait's pine/spruce/cedar are not its trees; 8 November 2026).
  fallen: {from: ['nwfir', 'nwcedar', 'nwhemlock'], kind: 'pinestraw'},
  plants: [['nwfir', .3], ['nwcedar', .22], ['nwhemlock', .18], ['nwmaple', .1], ['nwalder', .1], ['fern', .06], ['huckleberry', .04]],
  ui: {panel: 'rgba(14,32,28,.88)', a1: '#a9d6bc', a2: '#2e6a50', hot: '#f2d38a', soft: '#b6cfc0', onHot: '#0b1f18'}},
 // California Coast: Pebble Beach, Riviera and Torrey Pines -- holes along the Pacific on the
 // marine terraces, Monterey cypress and Monterey pine on the headlands as single specimens and
 // small groups, Torrey pines and eucalyptus, coast live oaks inland, ice plant and coastal sage
 // (the owner's photographs). Monterey's ground, sea and stacks. Planted from Meshy, the low
 // plants hand-built. Density and colours PLACED.
 calcoast: {cloudBanks: {cover: .18, size: .9, streaks: .2}, sea: true, edgeCoast: true, coastSeek: true, shoreSand: false, hills: {base: 16, severity: 45, reach: 50}, treeDensity: 1.6,
  // Sandstone cliffs at the sea (course.js `cliffCoast`). Routed (old path; a range world), the coast
  // line just outside the eastern holes (`coastSeek`, `offset`); land first since generator 126, a
  // fixed line on the property's +x side with the same width, coves and flutes (land-shape.js).
  cliffCoast: {offset: 46, width: 11, cove: 24, flute: 3.5, ribs: 0},
  // Native: a dry gold between its rough and its long grass's accent, for the terraces'
  // bunchgrass (30 November 2026). PLACED.
  groundTints: {rock: '#c09a6a', native: '#a99c62'},
  rough: '#7a8a4e', sky: '#c8d6de', temperature: 18, rockStyle: 'angular', seaStacks: 6, crownShare: .9,
  title: 'Cypress Bluff', tag: 'Cypress on the headlands above the Pacific.',
  longGrass: {...TRAITS.california.longGrass, leaf: '#8a9056', accent: '#b8a870'},
  // THE CARPET (step 2, stage B): a mown rough as lawn; native ground in its
  // landform's drifts since 30 November 2026 (TERRAIN below), and on a built
  // course's, the terraces' bunchgrass, its
  // leading family, as a stand (stage C), on green ground: Hawaii's treatment
  // (p8, the coordinator: it follows Hawaii's family; floor.js OWNER_TINTED),
  // its .65 under-tint and .55 far tint. PLACED.
  carpet: {rough: 'lawn', native: {kind: 'fescue', family: 'grassbunch', under: .65, far: .55}},
  stands: {...TRAITS.california.stands, under: {spacing: 8, plants: [['coastalsage', .5], ['shrub', .5]]},
   plants: [['ccmpine', .4], ['cccypress', .3], ['ccliveoak', .15], ['cceuc', .15]]},
  fallen: {from: ['ccmpine', 'cctorrey', 'cccypress'], kind: 'pinestraw'},
  plants: [['cccypress', .18], ['ccmpine', .14], ['cctorrey', .06], ['ccliveoak', .08], ['cceuc', .06], ['iceplant', .16], ['coastalsage', .14], ['chaparral', .06], ['californiapoppy', .04], ['shrub', .08]],
  ui: {panel: 'rgba(12,28,36,.88)', a1: '#9fe6f5', a2: '#13708a', hot: '#fde9b4', soft: '#b6d2d8', onHot: '#05202a'}},
 // Seaside Links: St Andrews, Bandon Dunes, Chambers Bay and Whistling Straits -- the links
 // ground, fescue and marram, gorse and heather, upright shore pines in small clumps and the odd lone Douglas fir (Bandon), very light; trees at 0 in Course studio
 // gives Scotland, as the owner ruled ("Scottish Links ... would look a lot like Bandon dunes
 // without trees"). The links region's ground, grasses and coast. Density and colours PLACED.
 seaside: {cloudBanks: {cover: .4, size: 1.1, streaks: .3}, treeDensity: .6, title: 'Gorse Bluff', tag: 'Fescue, gorse and dunes above the sea.',
  // The rough thick with fescue and marram (the owner: "rough coastlines that are thick with fescue
  // and tall grasses"): more than twice the links' tall grass. PLACED.
  longGrass: {...TRAITS.links.longGrass, count: 16000},
  // Knee-high golden fescue in the rough, and on the dunes' native ground
  // its leading family's stand, fescue's own (stage C); the heather keeps
  // its cushions. PLACED.
  carpet: {rough: 'fescue', native: {kind: 'fescue', family: 'grassfescue'}},
  stands: {edge: 70, wobble: 30, ramp: 25, patch: .12, scale: 200, near: 40, spacing: 8, share: .15,
   plants: [['gorse', .6], ['slshore', .3], ['shrub', .1]]},
  plants: [['gorse', .42], ['heather', .36], ['slshore', .12], ['nwfir', .02], ['shrub', .08]],
  ui: {panel: 'rgba(30,32,22,.88)', a1: '#e8dc9a', a2: '#7a6a2a', hot: '#f6e3a0', soft: '#d4ccaa', onHot: '#201c08'}},
 // Mountain: Castle Pines, Banff and Edgewood Tahoe -- holes through ponderosa and lodgepole pine,
 // Engelmann spruce and stands of quaking aspen, a Douglas fir or two (the Pacific Northwest's), under
 // the high peaks (the owner's photographs; docs/studies/us-golf-courses). The Rockies' region and air.
 // Planted only from Meshy, the understorey and meadow flowers hand-built. Density PLACED.
 mountains: {cloudBanks: {cover: .3, size: .95, streaks: .45}, crownShare: .9, treeDensity: 3.4, title: 'Timberline', tag: 'Pines, spruce and aspen under the high peaks.',
  // THE CARPET (step 2, stage B): a mown rough as lawn; native ground in its
  // landform's meadows since 30 November 2026 (the third slot beside rock and
  // scree, TERRAIN below), and on a built course's, the alpine meadow
  // grass's stand, shorter than its colonies' 0.4-0.6 m. Stage B ran the
  // Rockies' seed-head yellow (#e8d36a) up whole blades (pale yellow tufts,
  // p2b-r1), then dulled it to a meadow gold of its own; since stage C the
  // yellow is the alpine grass's flowers again, its blades green (floor.js
  // FAMILIES). PLACED: the height.
  // `far` .14 (1 December 2026): with the olive paint below nearer its leaf,
  // the default .55 moved the far paint about .9 of the way to the leaf, over
  // floor.js NATIVE_CAP (tests/carpet-wiring.test.mjs). PLACED.
  carpet: {rough: 'lawn', native: {kind: 'fescue', family: 'grassalpine', height: [.25, .45], far: .14}},
  // THE MEADOW'S OWN ALPINE GREEN-GOLD (the owner, 1 December 2026, from the
  // decisions list: "give it its own soft alpine green-gold"). The meadow read
  // as a pale yellow wash from the play camera and from above, brighter than
  // the rough round it: its paint was the default native straw (grounds.js
  // GROUND_TINT `#b3a35a`) and the alpine stand's flowers and tips ran to the
  // Rockies' lemon seed-head yellow (`#e8d36a`). Late-summer sedge and fescue
  // instead: an olive paint, no brighter than the rough beside it and still
  // warmer than it. Round 1 also gave the long grass an olive leaf
  // (`#62743c`) and a straw-gold accent (`#b09a55`), which read well on the
  // meadow, but the accent is the colonies' too and dulled the rough's yellow
  // alpine clumps course-wide, and the owner asked for the meadow only: a
  // carpet record has no colour of its own for its stand (floor.js carpetOf),
  // so the blades keep the region's (bench/shots/overhaul/lk1-*, local). A
  // record change: no ground moves. PLACED: the paint.
  groundTints: {native: '#757244'},
  fallen: {from: ['mtponderosa', 'mtlodge', 'mtspruce', 'nwfir'], kind: 'pinestraw'},
  stands: {edge: 45, wobble: 18, ramp: 18, patch: .2, scale: 240, near: 35, spacing: 9, share: .6,
   under: {spacing: 8, plants: [['huckleberry', .6], ['fern', .4]]},
   plants: [['mtlodge', .3], ['mtspruce', .28], ['mtponderosa', .2], ['mtaspen', .16], ['nwfir', .06]]},
  plants: [['mtponderosa', .2], ['mtlodge', .18], ['mtspruce', .18], ['mtaspen', .16], ['nwfir', .05], ['sagebrush', .08], ['willowthicket', .05], ['lupine', .05], ['columbine', .05]],
  ui: {panel: 'rgba(16,28,30,.88)', a1: '#b6dccb', a2: '#3c7a62', hot: '#f6d58c', soft: '#c2d4cc', onHot: '#0b1c16'}},
 // Prairie and Sand Hills: Sand Hills, Prairie Dunes and Ballyneal -- grassed-over dunes with sand
 // blowing out of them, nearly treeless: a few clumps of eastern red cedar and hackberry, and plains
 // cottonwoods in the low ground (the owner's photographs). The Sand Hills' region and air. Planted
 // only from Meshy, the grasses and forbs hand-built. Density PLACED.
 // Its wild ground and tall grass green up in spring (`springNative`, seasons.js; the owner, 8 November 2026).
 prairie: {cloudBanks: {cover: .26, size: 1.05, streaks: .5}, crownShare: .9, treeDensity: .3, blowouts: .25, springNative: .55, title: 'Blowout Ridge', tag: 'Grassed dunes under a big sky, a few cedars.',
  fallen: {from: ['prcedar'], kind: 'pinestraw'},
  // THE CARPET (the last five, 30 November 2026): a mown rough as lawn, and
  // on the dunes' native ground its leading family's stand, big bluestem
  // (copper-topped fingers), under its shortest colonies (fescue's 0.7 m).
  // PLACED: the height and the far tint. `feather` (round 2): round 1's stand
  // ended at a hard straight edge against the lawn where a tee holds its
  // carry rough inside the native field (the lie and the paint both cut
  // there, 0.9.24's tufts too); the stand now thins and shortens into the
  // lawn over 3 m either way (floor.js carpetOf). PLACED: 3 m.
  carpet: {rough: 'lawn', native: {kind: 'fescue', family: 'grassbluestem', height: [.45, .85], far: .4, feather: 3}},
  // Its long grass's accent a tawny gold (the last five, round 2; the
  // coordinator on round 1: the plains' copper `#b8743c` run up the whole
  // stand -- bluestem's blades go most of the way to the accent -- read as
  // "traffic-cone orange" against the gold native paint). A dry bluestem
  // field; the turkey-foot heads keep their copper (floor.js STAND). The
  // colonies take it too: the same grass. A record change, no ground. PLACED.
  longGrass: {...TRAITS.plains.longGrass, accent: '#b08a48'},
  farForest: {cover: .04, size: 8, scrub: true, paint: .3, colors: ['#5d6a38', '#6e7a3e', '#7f8a44']},
  stands: {edge: 60, wobble: 25, ramp: 25, patch: .01, scale: 260, near: 45, spacing: 12, share: 0,
   under: {spacing: 9, plants: [['shrub', .7], ['prairieforbs', .3]]},
   // The Sand Hills' low stands (shrub, sand cherry, cedar), a few hackberries; no cottonwood: a
   // stand of 900 big cottonwoods and 1,900 hackberries stood as a forest on the first capture.
   plants: [['shrub', .45], ['sandcherry', .25], ['prcedar', .25], ['prhack', .05]]},
  plants: [['dunegrass', .35], ['prairieforbs', .25], ['soapweedyucca', .1], ['shrub', .08], ['prcedar', .07], ['sandcherry', .05], ['buffalograss', .05], ['prhack', .03], ['prcotton', .02]],
  ui: {panel: 'rgba(34,30,18,.88)', a1: '#ead9a0', a2: '#8a7a2e', hot: '#f8e7b4', soft: '#dcd2b0', onHot: '#221c08'}},
  // Florida Palms: the Keys' coast, white sand and blue water, planted only from Meshy: tall
 // thin coconut palms in loose groups (the owner's Seminole photograph), sabal and royal
 // palms, live oaks and a few loblollies (TPC Sawgrass), sea grape and saw palmetto under
 // them. Southern Pines' mown greens, for the same reasons. Density and colours PLACED.
 // Mainland, not an island: the Atlantic along one side with its beach (Seminole), flat
 // ground and lakes inland (TPC Sawgrass). The first capture took the Keys' ring island,
 // which read as the Keys.
 flpalms: {cloudBanks: {cover: .3, size: 1, streaks: .3}, sea: true, coastal: false, edgeCoast: true, inlandWater: true, shoreSand: true, ringIslands: 0, crownShare: .9, treeDensity: .7, rough: '#6d8a46', semi: '#5a8c48', fairway: '#689a58', fringe: '#8cb973', roughTint: '#8aa45a',
  title: 'Palm Coast', tag: 'Tall palms, live oaks, white sand and blue water.',
  // THE CARPET (step 2, stage B): a mown rough as lawn; the lowland's native
  // ground as its plume grass's understory (stage C): the family's green
  // blades, under its 1.3 m colonies. Its plume grass was two models of two
  // parts (four draws); one family in three shapes is three. Stage B dulled
  // the cream of its heads (#efe4c4) to a pale green straw, since run up
  // whole blades it stood as bleached white patches (p2b-r1); since stage C
  // the cream is the plumes' alone. PLACED: the height. The ground under it is
  // green by the owner's choice (p8, 30 November 2026, shown gold beside
  // green: "Green"): the build round's .45 under-tint and .55 far tint
  // (floor.js OWNER_TINTED).
  carpet: {rough: 'lawn', native: {kind: 'fescue', family: 'grassplume', height: [.5, .9], under: .45, far: .55}},
  stands: {...TRAITS.florida.stands, edge: 90, near: 60, patch: .3, spacing: 16, share: .3, under: {spacing: 14, plants: [['sawpalmetto', .5], ['seagrape', .3], ['hibiscus', .2]]},
   plants: [['lowsabal', .32], ['lowliveoak', .26], ['flcoconut', .2], ['flroyal', .1], ['southloblolly', .12]]},
  plants: [['flcoconut', .2], ['lowsabal', .16], ['flroyal', .08], ['lowliveoak', .12], ['southloblolly', .06], ['seagrape', .1], ['sawpalmetto', .1], ['hibiscus', .05], ['bougainvillea', .04], ['sawgrass', .05], ['muhlygrass', .04]],
  ui: {panel: 'rgba(8,32,44,.88)', a1: '#a5f3fc', a2: '#0e7490', hot: '#fda4af', soft: '#acd6e2', onHot: '#04202e'}},
 // (The Rockies, Cascades, High Sierra, Ponderosa, Sagebrush, Blue Ridge and Alaska left for Mountain,
 // and the Sand Hills, High Plains, Bluebonnet Prairie and Hill Country for Prairie & Sand Hills, on
 // 8 November 2026.)
 // Northern Woods: Forest Dunes and Crystal Downs -- red pine and eastern white pine (Southern Pines'),
 // paper birch, sugar maple and white oak (Classic Parkland's) and a few aspen (the Mountain's), round
 // blue lakes (the owner's plan, 8 November 2026). Planted only from Meshy, the understorey hand-built;
 // jack pine, tamarack and balsam fir left with the hand-built trees. Density PLACED.
 northwoods: {cloudBanks: {cover: .34, size: 1, streaks: .35}, crownShare: .9, fallen: {from: ['norpine', 'southwhitepine'], kind: 'pinestraw'},
  // THE CARPET (step 2, stage B): a mown rough as lawn; the kettles' native
  // ground as its leading family's stand, fescue (stage C). Its long grass's
  // copper (#c96d36) is its own again: stage B turned it to a summer straw,
  // and the copper bluestem was what 0.9.24's Northern Woods looked like
  // (p2b-before).
  // No under-tint and a lighter far tint (p7, floor.js NATIVE_CAP: its leaf is
  // near its native paint, so the cap allows the least of any landscape).
  // `colonyTone` (p8): its colonies in the rough read as bright orange flecks
  // beside its stand's copper-brown, fescue's and bluestem's alike; darker
  // and duller, heads included (floor.js carpetOf). PLACED.
  carpet: {rough: 'lawn', native: {kind: 'fescue', family: 'grassfescue', far: .3}, colonyTone: {gain: .72, sat: .7}},
  stands: {edge: 50, wobble: 22, ramp: 20, patch: .2, scale: 240, near: 35, spacing: 9, share: .6,
   under: {spacing: 8, plants: [['shrub', .5], ['bracken', .5]]},
   plants: [['norpine', .35], ['southwhitepine', .2], ['nobirch', .2], ['parkmaple', .15], ['whiteoak', .1]]},
  plants: [['norpine', .26], ['southwhitepine', .12], ['nobirch', .17], ['parkmaple', .12], ['whiteoak', .07], ['mtaspen', .07], ['shrub', .1], ['fern', .05], ['fireweed', .04]]},
};

// A landscape's world block: the generic one, its region's, its own.
export const worldOf = key => {
 const k = currentKey(key), region = LANDSCAPES[k]?.region;
 return {...WORLD_GENERIC, ...(WORLD[region] || {}), ...(LAND[k]?.world || {})};
};

// Merged once. `scatter` and `hills` are replaced wholesale rather than merged
// field by field, because a biome that sets one of them means all of it.
// TALL FESCUE AND THE PRAIRIE GRASSES (the owner, 3 November 2026: "do we have
// tall fescue and prairie grasses? if not, we should retroactively build them
// for all landscapes that need them"; tools/blender/cartoon_prairiegrass.py).
// A landscape listed here grows these long-grass families in place of its
// region's: [family, share, height in metres]. Who grows what follows each
// grass's range (RESEARCH.md *Tall fescue and the prairie grasses*): tall
// fescue the transition zone's rough, little bluestem, Indiangrass and
// switchgrass the tall- and mixed-grass prairie, blue grama the shortgrass
// and the south-west's uplands. Shares and heights PLACED within the specs.
// Drawing only (vegetation.js addLongGrass): no ground moves. A family of the
// prairie pack wears its own colours (season-tints.js); `GRASS_TINT` is for
// the older families beside it where the region's are New England's autumn:
// orange long grass in a Kentucky July (seen 3 November 2026). PLACED, the
// Old Northeast's.
const GRASS_TINT = Object.fromEntries(['bluegrass', 'ozarks', 'blueridge'].map(k => [k, {leaf: '#7a8a46', accent: '#a07a3e'}]));
const GRASSES = {
 blueridge: [['grasstallfescue', 2, .9], ['grassfescue', 2, .8]],
 parkland: [['grasstallfescue', 2, .9], ['grassfescue', 2, .8], ['grassbluestem', 1, 1.1]],
 sandhills: [['grasslittlebluestem', 3, 1.0], ['grassswitch', 1, 1.4], ['grassbluestem', 1, 1.1], ['grassfescue', 1, .7]],
 hillcountry: [['grasslittlebluestem', 3, 1.0], ['grassindian', 2, 1.6], ['grassbunch', 1, .8]],
 bluebonnet: [['grasslittlebluestem', 2, 1.0], ['grassindian', 2, 1.7], ['grassswitch', 1, 1.5], ['grassbluestem', 1, 1.2]],
 lakedunes: [['grassmarram', 2, 1], ['grasslittlebluestem', 1, .9], ['grassfescue', 1, .7]],
 highplains: [['grassgrama', 3, .35], ['grasswheat', 2, .7], ['grasslittlebluestem', 1, .9]],
 southpines: [['grassbluestem', 1, 1.2], ['grassfescue', 2, .8]],
 ponderosa: [['grassgrama', 2, .35], ['grassalpine', 2, .4], ['grassfescue', 1, .6]],
 chihuahuan: [['grassgrama', 2, .35], ['grassbunch', 1, .8]],
 redrock: [['grassbunch', 2, .7], ['grassgrama', 1, .35]],
};
// TERRAIN TRUE TO PLACE (the owner, 3 November 2026: "make sure that the
// terrain is also lifelike to the regions where the courses are built").
// A landscape listed here gets its own ground in place of its region's
// recipe (landforms.js; RESEARCH *Terrain true to place* for each one's
// sources): `landform` replaces the recipe, `hills` and `groundTints` are
// laid over the record's. Every number PLACED from the sources and the
// study's pictures. A change here moves generated ground: GENERATOR_VERSION.
const gate = (near, ramp) => ({near, ramp});
const TERRAIN = {
 // (The Sonoran, Mojave, Chihuahuan and Red Rock left for Desert Mountain on 8 November 2026.)
 // The Redwood Coast: a river's terraces, low and soft, where the courses lie
 // and the redwoods grow tallest. The young, steep ridges of the Coast Ranges
 // stand behind them as the ring; the gorges and rock this had before put a
 // canyon under every hole.
 redwood: {landform: {type: 'steps', scale: 420, height: 7, steps: 2, riser: .16, from: .3, to: .85, ledge: 0, reach: 70,
  kinds: {a: 'rock'}, gates: {a: gate(12, 12)}}, hills: {base: 22, severity: 26, reach: 75},
  // LAND FIRST (piece 6, part 1, step 10, batch (a); generator 114; see
  // Classic Parkland below). One broad river valley, not a network of draws:
  // the widest spacing of the four and the broadest, softest floors (floor .25,
  // blur 4), never a gorge; the strongest shelves (mix .6), the river's
  // terraces being the landscape; no kettles on a floodplain. Every number
  // PLACED, from the brief's first round and tools/land-map.mjs's hillshades
  // (seed FAIRWAY, 18 holes), kept as drawn.
  landFirst: true,
  // The rumple off mown ground, all of it (Classic Parkland's). PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 11, spacing: 400, cell: 20, wander: 4, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .25, blur: 4, stretch: 1.6, along: 'z'},
   shelves: {steps: 2, riser: .3, mix: .6},
   hollows: null,
   hills: .5, roll: .5,
  }},
 // Hummocky moraine, kettles holding bog, an esker, granite breaking through.
 northwoods: {landform: {type: 'glacial', hummock: 7, cell: 160, chance: .5, radius: [25, 55], size: [4, 9], esker: 220, eskerHeight: 6, reach: 70,
  kinds: {a: 'rock', b: 'native'}, gates: {a: gate(10, 10), b: gate(10, 12)}}, groundTints: {native: '#8a8a50'},
  // LAND FIRST (generator 114; see Classic Parkland below). Moraine is chaotic
  // more than valleyed: valleys shallower than Parkland's (10 m) and tighter
  // (260 m), meltwater channels winding most of the four (wander 7), light
  // shelves. Kettles are its character, but the recipe already scatters its
  // own (chance .5 on a 160 m cell): the brief's hollows (chance .45, 2-4 m)
  // pocked the hillshade with small round pits and 2.5% of the box held water,
  // so they are fewer, broader and shallower (chance .3, 30-55 m, 1.5-3 m:
  // 1.4% closed). Every number PLACED.
  landFirst: true,
  turfEase: 1,
  relief: {
   valley: {depth: 10, spacing: 260, cell: 20, wander: 7, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .12, blur: 3, stretch: 1, along: null},
   shelves: {steps: 2, riser: .35, mix: .2},
   hollows: {cell: 200, chance: .3, radius: [30, 55], size: [1.5, 3]},
   hills: .5, roll: .5,
  }},
 parkland: {landform: {type: 'glacial', hummock: 4, cell: 200, chance: .3, radius: [25, 50], size: [3, 6], esker: 260, eskerHeight: 3, reach: 70,
  kinds: {a: 'rock', b: 'native'}, gates: {a: gate(12, 10), b: gate(12, 12)}},
  // LAND FIRST (piece 6, part 1, step 6; generator 106): the land is made
  // before any hole (land-shape.js `landModel`, from `relief` below) and the
  // holes are found on it (hole-finder.js), course.js `layoutCourse`.
  // `relief` is the landscape's feature layer, moved here from land-shape.js's
  // table unchanged; its fields are explained there (*relief records*).
  // Classic Parkland: broad connected valleys 6-12 m deep about 300 m apart,
  // gentle two-step shelves on their sides, the recipe's kettles kept. Every
  // number PLACED, tuned on tools/land-map.mjs's hillshades.
  landFirst: true,
  // How much of the land's small rumple (land-shape.js `micro`) is taken off
  // where the grass is mown (course.js `turfMask`, generator 109): 1 is all of
  // it, the broad shape kept, as a greenkeeper's fairway. PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 11, spacing: 300, cell: 20, wander: 6, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .12, blur: 3, stretch: 1, along: null},
   shelves: {steps: 2, riser: .35, mix: .45},
   hollows: {cell: 260, chance: .35, radius: [30, 55], size: [1.5, 3]},
   // At 1 the roll spread 19 m across the box against the valleys' 10 and hid
   // them (first round 5); at .6, 12 m, beside them (first round 6); at .3 it
   // sat well under them, and the course measured flatter than before land
   // first (9.7 m between its low and high ground, tests/terrain-true, against
   // 16.5 m; 11.3 m once the strip went, step 7). At .5 (generator 107): 12.5 m,
   // the valleys still connected in the hillshade, 0.8% of the box closed.
   hills: .5, roll: .5,
  }},
 southpines: {landform: {type: 'sandridges', scale: 240, height: 9, bare: .84, reach: 60, kinds: {a: 'waste'}, gates: {a: gate(12, 12)}},
  // LAND FIRST (generator 114; see Classic Parkland above). The Sandhills roll
  // more than they valley: the shallowest valleys of the four (9 m), barely a
  // shelf (sand does not hold a terrace), no kettles. The brief's first round
  // (floor .18, blur 3, roll .5) drew round knobs on wide flat floors, 63% of
  // the box under 5% slope and 1.9% a good green site; with narrower, softer
  // floors (.08, blur 4) and more of the base roll (.75) the floors roll, 60%
  // and 2.6%. A round changing several together (spacing 260, floor .1,
  // stretch 1.8 along z, hills .5, roll .6) was flatter still (77%, 0.9%).
  // Every number PLACED.
  landFirst: true,
  // Pinehurst's fairways are mown smooth. PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 9, spacing: 280, cell: 20, wander: 5, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .08, blur: 4, stretch: 1, along: null},
   shelves: {steps: 2, riser: .35, mix: .15},
   hollows: null,
   hills: .6, roll: .75,
  }},
 // Desert Mountain: long, wide, joined granite ranges (`range`) with boulder-piled upper slopes,
 // the holes in the draws between them, rising close beside the play (reach 26 m); one big
 // mountain shaped on Superstition Mountain past the course (`ringMassif`); a rocky outcrop
 // under the back tee on about 1.5 holes in 18 (`rockTees`). The owner, 7 November 2026, over five
 // rounds: "in between" the desert and the mountain courses; "football shaped", "more rocky" (the
 // fins of ridged noise turned down); one big mountain and flat desert; then the football knobs
 // ("a bit jarring. The bigger mountains look much more natural") and ridges laid along each hole
 // ("placed after the holes") turned down for ranges with "the holes ... playing into the natural
 // draws between mountains". The knob scatter is kept at chance 0. Since 8 November 2026 the
 // ranges stand only on the big mountain's side (`side`, a mountain front the holes curve along;
 // the owner picked it over a bigger play area and both together). Every number PLACED.
 dmountain: {landform: {type: 'knobs', cell: 200, chance: 0, radius: [30, 60], stretch: 2.4, tip: 1.4, size: [24, 54], profile: 2, round: .55, floor: 2,
  range: {scale: 380, stretch: 2.4, from: .55, to: .66, height: 70, shape: 1.1, crest: 220, side: 150},
  boulders: 24, rock: .6, wash: 260, washWidth: .022, washDepth: 1.4, bare: .08, reach: 22,
  // Rock and hardpan start 2 m off the turf (round 4: the ridges stand right at the rough).
  kinds: {a: 'rock', b: 'waste', floor: 'hardpan'}, gates: {a: gate(2, 5), b: gate(8, 8), floor: gate(2, 4)}},
  // The rock the colour of the rock props standing on it (`rock`, #b57c4e; the owner, round 4:
  // "ours are far too grey. Work on color matching the landscapes to the rock props"). Was #8e7d6a.
  groundTints: {rock: '#b07a50'},
  hills: {base: 8, severity: 22, reach: 80}, ringLift: 900, ringMesas: false,
  // The land rising toward the big mountain (`tilt`, the land model's since land first; the owner,
  // round 6). PLACED. (`wideFade`, 130 m, eased the old path's bench round the holes; it went with
  // the old path at step 11, 9 December 2026, as did every landscape's `hop`, the router's walk.)
  tilt: {height: 38, over: 1400}, pondShare: .37,
  ringMassif: {at: 2200, length: 9000, face: 1400, back: 3500},
  // The big mountain is bare rock from its apron up (round 11 of the
  // surroundings rework; the owner, 13 November 2026, of scrub standing along
  // its crest 900 m up: "we also shouldnt have trees growing on top of that
  // mountain"). The scrub thins from 190 m over the course and is gone by
  // 270, the top of the talus. PLACED.
  farLine: 250,
  // About 1.5 holes in 18 tee off a rock outcrop (course.js, *Tees up on the rock*).
  rockTees: .083,
  // LAND FIRST (generator 106; see Classic Parkland above). The ranges kept,
  // broad washes as its valleys, draws running down the bajada (the tilt).
  // Every number PLACED.
  landFirst: true,
  // The rumple off mown ground, all of it (see Classic Parkland). PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 10, spacing: 340, cell: 20, wander: 5, low: 0, line: .035, trunk: 1.3, h0: 1.3, floor: .15, blur: 3, stretch: 2.6, along: 'tilt'},
   shelves: {steps: 2, riser: .3, mix: .3},
   hollows: null,
   // Broad washes (width .25): the fan between two is convex, so it reads as
   // a rise a tee can stand on. At .12 their sides were too steep for a pad
   // and only 5% of the land was a good tee site; stronger three-step shelves
   // did not help (follow-up rounds 1-2).
   wash: {scale: 260, width: .25, depth: 5},
   // The roll and hills at half and .6, so the draws read against the tilt.
   hills: .6, roll: .5,
   rock: [.04, .2],
  }},
 // Desert Resort: nearly flat, built ground -- a rare low knob, no washes, and the desert's pale
 // cobble starting short and hard where the watering stops. Grey limestone ranges behind (Earth
 // Magazine; RESEARCH). The first Desert Resort's recipe, a little broader (PLACED); it left at
 // the sign-off, 7 November 2026.
 dresort: {landform: {type: 'knobs', cell: 280, chance: .1, radius: [20, 40], size: [4, 10], profile: 1.3, round: .6, floor: 1, wash: 0, bare: .2, reach: 80,
  kinds: {a: 'rock', b: 'waste', floor: 'hardpan'}, gates: {a: gate(16, 8), b: gate(18, 6), floor: gate(14, 3)}}, groundTints: {hardpan: '#c6b69a', waste: '#b5a68c', rock: '#a09a8e'},
  hills: {base: 8, severity: 20, reach: 80}, ringLift: 620, ringPeaks: true, ringMesas: false,
  // Grey limestone in soft beds, a little tilted (the ranges round the Las
  // Vegas valley); and past the property line the desert's own plants -- the
  // resort's Afghan pines stood up the mountain as dark spires (the
  // surroundings rework, 13 November 2026). PLACED.
  farFace: {contrast: .14, beds: .3},
  // And the range bare from 320 m over the course, as Desert Mountain's is
  // from 250 (round 11). PLACED.
  farLine: 320,
  farPlants: [['creosote', .5], ['brittlebush', .2], ['dtmesquite', .3]],
  // LAND FIRST (piece 6, part 1, step 10, batch (c); generator 116; see Classic Parkland above).
  // Shallow broad draws standing for TPC Summerlin's barrancas, Desert Mountain's network numbers
  // made shallower; no wash record (the recipe has no washes), no shelves or kettles on built
  // ground. Its desert rules come with the switch by themselves: `CARRY.dresort` below (the nose:
  // no lawn round the tees, the rough a rounded nose short of the fairway). Every number PLACED,
  // from the brief's in-memory rounds: the first (hills .6, roll .5) read 6.1-10.3 m between the
  // property's low and high ground against today's 14-17, so hills and roll went to 1 (12.3-16.8
  // m, no worse in routing).
  landFirst: true,
  // A watered parkland on the desert floor, mown smooth. PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 7, spacing: 340, cell: 20, wander: 5, low: 0, line: .035, trunk: 1.3, h0: 1.3, floor: .2, blur: 3, stretch: 1, along: null},
   shelves: null,
   hollows: null,
   hills: 1, roll: 1,
  }},
 // Florida Palms: low and flat behind the beach, wet hollows for its lakes. The Florida
 // Flatwoods' lowland recipe, a little broader (PLACED); the Flatwoods left at the sign-off.
 // Pacific Northwest: Puget Sound's glacial ground, its hummocks a metre taller (PLACED, so the two
 // differ while both stand: no two landscapes may share their ground).
 pacnw: {landform: {type: 'glacial', hummock: 14, hummockX: 170, hummockZ: 800, cell: 260, chance: .3, radius: [30, 70], size: [4, 9], esker: 300, eskerHeight: 0, reach: 70,
  // NATIVE GRASS UNDER THE ROUGH'S CLUMPS OF TREES (the owner, 30 November 2026: "if there is no native
  // grass on generated courses in PNW, lets add that"; "PNW native grass would mostly be under clumps of
  // trees in the rough"): every tree standing in the rough lays native grass 1.5 crowns round its trunk
  // into channel b, and no pine straw (course.js, landforms.js underBake). The gate is brought in from
  // 8/10 so the clumps nearest play carry it (9.4% of the property native, was 1.1%; measured,
  // docs/studies/fairway-1-0/NATIVE-ON-THREE.md section 7). PLACED: 1.5, the gate.
  // IN GROVES, NOT BUBBLES (the owner, 1 December 2026: "combining into one shape so it doesnt look
  // like bubbles under the trees ... only add it if there are a certain amount of trees close to one
  // another"; generator 105): `under` (a circle of 1.5 crowns under every rough tree) gave way to
  // `groves` (groves.js): `min` rough trees or more chained trunk to trunk within `link` m make a
  // grove, a lone tree or a pair lays none; a grove's ground is one smooth shape, each tree a bump
  // falling to 0 at `reach` m and the ground where they sum past `level` (a lone grove tree's edge
  // about 8.7 m out, about one crown past the outer trunks), the level wobbled `wobble` either way by
  // a `scale` m noise so no edge is a circle's arc, pockets under `fill` m2 filled. PLACED: all of it.
  // (Round 1's link of 11 m put 4-14% of the rough's trees in a grove -- their nearest neighbour is
  // 11-12 m off at the median -- and the native share fell from 9.4% to under 1%.)
  // B, BANDS ALONG THE TREE LINES (the owner chose it on 1 December 2026, "B for PNW", from pictures of
  // both, bench/shots/overhaul/g1-* and g2-*, local): 3 rough trees or more chained within 18 m make a
  // grove, so a row of edge trees 11-18 m apart joins into one wavy ribbon of native grass along the
  // tree line; the bumps broader (14 m) and the level higher (.45, wobbled .4 either way) so the band
  // holds between trees 18 m apart and a lone grove tree's edge stays about 8 m out. A lone tree and an
  // isolated pair still lay none. 9.5% of the property native over eight courses (generator 104's
  // circles 9.4%). NOT CHOSEN, A: {link: 14, min: 4, reach: 13, level: .3, wobble: .5}, 5.4% -- one
  // patch a grove too, but the tree lines along the holes lost nearly all their native grass.
  groves: {link: 18, min: 3, reach: 14, level: .45, wobble: .4, scale: 18, fill: 900},
  kinds: {a: 'rock', b: 'native'}, gates: {a: gate(12, 12), b: gate(2, 6)}}, hills: {base: 26, severity: 40, reach: 70},
  // LAND FIRST (piece 6, part 1, step 10, batch (a)'s second sub-step; generator 115; see Classic
  // Parkland above). The default landscape and the Challenge Course's. Drumlin fields drain in long
  // parallel troughs, so the valleys are the deepest of batch (a) (14 m, toward this recipe's taller
  // hills) and drawn long along z with the drumlins' grain (`hummockZ` 800 against `hummockX` 170),
  // so cross valleys survive; outwash terraces as soft shelves; kettles a little deeper than
  // Parkland's. Every number PLACED, from the brief's first round and tools/land-map.mjs's
  // hillshades (seed FAIRWAY, 18 holes, and S1, 9 holes). Changed by eye and by the finder: the
  // brief's stretch of 2 drew the troughs well, but S1's 9 lay in one broad trough 150 m across
  // with drumlin ridges either side, no clean place for its holes, and the whole course needed its
  // search box grown (rung 4); 1.1% of FAIRWAY's box closed. At 1.6 the grain still reads, no
  // course on FAIRWAY or S1-S5 at 9 or 18 holes needs rung 4, at most one hole of a course rung 3,
  // and 0.3% is closed. (Floor .1 and .12 with it, and stretch 1.8, ran through the finder with up
  // to two rung-3 holes a course; spacing 260, h0 1.5, line .02 and a softer floor were only drawn:
  // the flat valley floors barely moved.)
  landFirst: true,
  // A parkland fairway, mown smooth (Classic Parkland's). PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 14, spacing: 300, cell: 20, wander: 5, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .15, blur: 3, stretch: 1.6, along: 'z'},
   shelves: {steps: 2, riser: .35, mix: .3},
   hollows: {cell: 260, chance: .3, radius: [30, 60], size: [2, 4]},
   hills: .5, roll: .5,
  }},
 // California Coast: Monterey's marine terraces, a metre taller (PLACED, so the two differ while
 // both stand).
 // Seaside Links: the links region's dunes, a little broader (PLACED, so it differs from Scottish
 // Links while both stand).
 // Round 2 (the owner: "too smooth"; Bandon's and Chambers Bay's rough between holes, the owner's
 // photographs): taller dunes, smaller hummocks, a sharp rumple over all of it, more marram.
 seaside: {landform: {...TRAITS.links.landform, scale: 160, hummock: 22, height: 8, rugged: 1.6, marram: .38},
  // LAND FIRST (generator 106; see Classic Parkland above). Dune ridges along
  // the coast, slacks between them as the valleys, 4-10 m; hollows are more
  // slacks. Every number PLACED.
  landFirst: true,
  // The rumple off mown ground at 0.6, not all of it (see Classic Parkland):
  // a links fairway keeps some of its ripple. PLACED.
  turfEase: .6,
  relief: {
   valley: {depth: 8, spacing: 220, cell: 20, wander: 4, low: 0, line: .035, trunk: 1.2, h0: 1.3, floor: .15, blur: 3, stretch: 2.6, along: 'z'},
   hills: .4, roll: .35,
   // A links lies low: the ground's base -2 m before the roll, hills, dunes
   // and valleys stand on it (today 12, biomes.js `baseHeight` default), so
   // most of it is 3-12 m above the sea; falling to the sea over 160 m.
   baseHeight: -2, shore: 160,
   shelves: {steps: 2, riser: .4, mix: .25},
   // Stretched 2.6 along the coast with the valleys, so fewer (chance .2).
   hollows: {cell: 200, chance: .2, radius: [25, 45], size: [1.5, 3]},
   turn: Math.PI / 2,
  }},
 calcoast: {landform: {type: 'steps', scale: 380, height: 13, steps: 3, riser: .18, from: .3, to: .85, ledge: .3, reach: 60,
  // Broad drifts of bunchgrass on the terraces (the owner, 30 November 2026, of Southern Pines, Mountain
  // and California Coast: "add to all three"): the recipe's channel b drift, a 110 m noise, its scattered
  // trees thinned in it (landforms.js `steps`); 4.0% of the property (NATIVE-ON-THREE.md section 2).
  // PLACED: .65, the gate (Parkland's channel b gate).
  drift: .65, kinds: {a: 'rock', b: 'native'}, gates: {a: gate(10, 10), b: gate(12, 12)}},
  // LAND FIRST (piece 6, part 1, step 10, batch (d); generator 126; see Classic Parkland above; the
  // owner, 8 December 2026: "A: Yes: a fixed cliff line, holes drawn to it"). The sea and its cliff
  // are the land model's coast on the box's +x side (land-shape.js, the cliff branch: the routed
  // cliff's width, coves and flutes on a fixed line), not a line following the eastern holes
  // (`coastSeek`, old path only); the finder's W_SHORE draws holes to run along it. Marine terraces:
  // the recipe's own three 13 m steps carry the relief, so the valleys are moderate (9 m) with broad
  // treads (floor .2) and soft wave-cut benches (shelves mix .4); no grain (the gulches run to the
  // sea, along x, which the model cannot stretch, as Hawaiian Resort); no hollows; hills and roll at
  // batch (a)'s half. `setback`: metres the hole finder's keep-off line stands inside the cliff's top,
  // so every corridor disc ends 24 m short of it and the face, painted rock, keeps rock's gate from
  // play. Every number PLACED (RESEARCH.md, generator 126).
  landFirst: true,
  // THE VIEW TO THE SEA (generator 129; the owner, 8 December 2026: "A: Yes: holes closer to the edge
  // and no trees between a coast hole and the cliff"): a hole any point of which comes within
  // `seaView` m of the cliff's top is a coast hole, and nothing above low cover stands between it and
  // the edge along its whole length, wherever it is within 150 m of the top (generator 130;
  // course.js). PLACED.
  seaView: 60,
  // A links-like cliff-top course mown smooth (Pebble Beach's). PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 9, spacing: 340, cell: 20, wander: 5, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .2, blur: 3, stretch: 1, along: null},
   shelves: {steps: 2, riser: .3, mix: .4},
   hollows: null,
   hills: .5, roll: .5,
   // Generator 129 (the owner: "holes closer to the edge"): `setback` 0 (was 10), so a corridor
   // may come within 14 m of the cliff's top (the finder's keep-off line, `25 - width + setback`);
   // and a bench along the top (`bench`: the relief taken away within 40 m of the top, back by
   // 200 m; land-shape.js) that the finder's scoring likes. PLACED (RESEARCH.md, generator 129).
   setback: 0, coastIn: 200, bench: [40, 200],
  }},
 // Mountain: the Rockies' crags, a little lower than the Rockies' own (PLACED, and apart from them
 // while both stand); routed, they were gentler round the holes, faded within `reach`.
 mountains: {landform: {type: 'crags', scale: 320, height: 62, steps: 4, from: .45, cluster: .46, scree: true, reach: 120, jag: .55,
  // MEADOWS ON THE THIRD GROUND SLOT, rock and scree kept (the owner, 30 November 2026: "add to all
  // three", then "add the third slot, keep the scree"): native grass where a 110 m noise passes
  // `meadow`, where the slope eases and off the crags (landforms.js `crags`; LANDSCAPE_RESEARCH:
  // "meadow where the slope eases"); 3.3% of the property (NATIVE-ON-THREE.md section 8). PLACED:
  // .6, the gate (Parkland's native gate).
  meadow: .6,
  // THE CRAG WALLS ARE THE HOLE FINDER'S NO-GO FIELD (generator 128, land first; landforms.js
  // `cragWallOf`): the crags' lift from 2 m, all of it by 12 m (the Badlands' formations' numbers).
  // PLACED. And the crags a little sparser (`cluster` .46, was .42). With the walls read with room
  // (`wallReach`, below) every density from .42 searched none of FAIRWAY and S1-S5 twice (the
  // finder's rung 4), but at .42 two of those boxes were 64-70% wall; .46 keeps them under 63% and
  // searches 9 of 80 fresh courses twice (.42: 11; .50: 5) (RESEARCH.md, generator 128). PLACED.
  walls: [2, 12],
  // The walls' foot read with room: the tallest lift within 24 m (landforms.js `cragWallOf`), so a
  // hole's corridor (its line kept off the field) stays off the first riser. PLACED.
  wallReach: 24,
  kinds: {a: 'rock', b: 'scree', c: 'native'}, gates: {a: gate(14, 18), b: gate(10, 14), c: gate(12, 12)}}, hills: {base: 60, severity: 150, reach: 90},
  // LAND FIRST (piece 6, part 1, step 10, batch (d), the last; generator 128; see Classic Parkland
  // above; the owner, 8 December 2026: "A: Yes: full cliffs, holes on the valley floors along their
  // feet"). On the old path the crags were faded flat within `reach` 120 m of every corridor; here
  // they stand at full height everywhere and the finder keeps the holes on the valley floors between
  // them (their wall share, `walls`, through `rangeShareOf`), most along their feet (its hug). The
  // hills are cut hard (.14: the region's hills at full strength rise 79 m, against the finder's 10
  // m climb cap), so the relief is the crag walls and the valley network: Badlands' 11 m valleys 260
  // m apart with broad floors, no shelves (the crags carry their own terraces), no hollows. Every
  // number PLACED (RESEARCH.md, generator 128).
  landFirst: true,
  // A mountain course's fairways mown smooth. PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 11, spacing: 260, cell: 20, wander: 5, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .25, blur: 3, stretch: 1, along: null},
   shelves: null,
   hollows: null,
   hills: .14, roll: .3,
   rock: [.04, .2],
  }},
 // Prairie and Sand Hills: the Sand Hills' dunes, a touch broader and lower (PLACED, and apart from
 // the Sand Hills' own while both stand).
 prairie: {landform: {type: 'dunes', scale: 260, hummock: 50, height: 13, marram: .5, heather: 0,
  kinds: {a: 'native'}, gates: {a: gate(9, 14)}}, hills: {base: 24, severity: 18, reach: 70},
  // LAND FIRST (generator 114; see Classic Parkland above). Seaside Links'
  // network, deeper (the Sand Hills stand taller than a links), the interdune
  // swales running WITH the dune crests: the recipe draws its crests along x
  // (landforms.js `dunes`), so the recipe is turned a quarter (`turn`) and the
  // valleys stretched along z with it. No shelves (dunes have none); a few
  // blowout and wet-meadow hollows, Seaside's slacks a little more. The roll
  // between Parkland's and Seaside's: the dunes carry the relief, but this is
  // inland ground at the usual base height. Every number PLACED.
  landFirst: true,
  // A Sand Hills fairway keeps some of its ripple, as Seaside Links' does
  // (Seaside's value, the owner's pick kept there). PLACED.
  turfEase: .6,
  relief: {
   valley: {depth: 12, spacing: 240, cell: 20, wander: 4, low: 0, line: .035, trunk: 1.2, h0: 1.3, floor: .15, blur: 3, stretch: 2, along: 'z'},
   shelves: null,
   hollows: {cell: 220, chance: .25, radius: [25, 45], size: [1.5, 3]},
   hills: .5, roll: .4,
   turn: Math.PI / 2,
  }},
 flpalms: {landform: {type: 'lowland', scale: 380, levee: 1, hollow: 1.2, swamp: .5, reach: 50, kinds: {a: 'native'}, gates: {a: gate(12, 12)}},
  hills: {base: 5, severity: 6, reach: 60}, baseRoll: .25,
  // LAND FIRST (piece 6, part 1, step 10, batch (b); generator 116; see Classic Parkland above).
  // Dead flat behind the beach (the recipe's USDA MLRA 131A, about 5 m of local relief at the
  // most, is the ceiling): shallow broad sloughs for valleys, no shelves, broad wet hollows under a
  // metre and a half for its lakes. The sea on one side comes from the record (`edgeCoast`, not
  // `coastal`: land-shape.js lays the coast, the hole finder keeps holes off its fall). Every
  // number PLACED, from the brief's in-memory rounds: valley depths 3 and 2.5 routed no better and
  // spread more; hills and roll HALVED from batch (a)'s 1 (inland of the coast's fall the land
  // model read 3.5-5.8 m at 1, 2.2-3.7 m at .5, against Classic Parkland's 6.1-13.9 m). Near play
  // the coast's fall and the holes' own shaping count for more than the roll.
  landFirst: true,
  // Sawgrass and Seminole are mown smooth. PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 1.5, spacing: 360, cell: 20, wander: 5, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .3, blur: 4, stretch: 1, along: null},
   shelves: null,
   hollows: {cell: 240, chance: .35, radius: [30, 70], size: [.5, 1.2]},
   hills: .5, roll: .5,
  }},
 // Hawaiian Resort: no recipe of its own (TRAITS.midwest's prairie under TRAITS.hawaii's hills);
 // this entry carries only its land-first record. LAND FIRST (piece 6, part 1, step 10, batch (c);
 // generator 116; see Classic Parkland above): Kapalua's green slopes cut by gulches -- deep valleys
 // with narrow floors and soft benches on their sides (Classic Parkland's steps at the Pacific
 // Northwest's mix). No grain: the gulches run toward the sea in life, along x, which the land
 // model cannot stretch valleys along (land-shape.js `along`: 'z' or 'tilt' only). Every number
 // PLACED, from the brief's in-memory rounds: valley depth 12 left two or three holes of three
 // 18-hole courses on the finder's rung 3, depth 10 one; hills .4 routed worse and .65 sent S5's 18
 // holes to three rung-3 holes, so batch (a)'s .5 stands. At generator 116 (roll .5 too) the land
 // came out at about 0.6 of the routed course's spread (13-24 m against 27-32 m).
 // BOLDER (generator 118; the owner, 7 December 2026, on the work page: "B: Bolder: raise it toward
 // the old height, and show me again"). The routed course's height came from the base roll and the
 // hills at full strength; land first had halved both. The roll adds height with the least climb
 // inside one hole (its fastest wave rises 8.4 m in 262 m at 1, against the hills' 16 m in 127 m
 // that sent .65 to rung 3), and deeper valleys hold their holes when they lie further apart. So
 // `roll` 1 (the routed course's), the valleys 12 m deep and 420 m apart (were 10 and 320); hills
 // and shelves kept. Fourteen records were tried in memory (RESEARCH, *Hawaiian Resort bolder
 // (generator 118)*: roll .75 to 1.3, hills .55 and .65, valleys 10-13 m deep 320-480 m apart,
 // shelves .3 and .45) against the session's rule of 7 December 2026 (PLACED): a median at least
 // about 24.5 m at 9 holes and 22 at 18 on FAIRWAY and S1-S5; no rung 4 on those 12; on 80 fresh
 // courses (W01-W40 at 9 and 18 holes) rung 4 on no more than 116's 3, two rung-3 holes on about 20
 // at most; then the fewest blind and high tees. This one: 20.3-27.8 m (medians 24.7 at 9 holes,
 // 22.7 at 18, against 116's 20.8 and 17.7); rung 4 on 3 of the 80, two rung-3 on 17 (116: 3 and
 // 11); 26 blind or high tee shots on the 12 (116: 31). THE OLD HEIGHT IS NOT REACHED (the routed
 // 27-32 m): the hole finder lets a hole climb at most 10 m above its tee, and bolder land spent
 // that cap in more fallback holes and more blind and high tees. PLACED.
 hiresort: {
  landFirst: true,
  // A resort fairway, mown smooth. PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 12, spacing: 420, cell: 20, wander: 5, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .15, blur: 3, stretch: 1, along: null},
   shelves: {steps: 2, riser: .35, mix: .3},
   hollows: null,
   hills: .5, roll: 1,
  }},
 // The Badlands: its recipe lives in its LAND record (`landform` 'badlands', above); this entry
 // carries only its land-first record. LAND FIRST (piece 6, part 1, step 10, batch (d); generator
 // 125; see Classic Parkland above). On the old path the holes were routed round the formations
 // (routing.js, `formationShareOf`) and the formations sunk into the prairie near each hole
 // (`sinks`). Here the land model stands them at full height everywhere, and the hole finder keeps
 // the holes off them through the field it already reads (landforms.js `rangeShareOf`, now the
 // formations' share), so the holes play the prairie between and most run along their feet; the
 // model hands course.js the recipe without `sinks` (land-shape.js). The prairie tables are gentle
 // ground: the relief is the formations', so the draws between are broad-floored (the White
 // River's), no shelves (the formations carry their own ledges), no kettles; hills and roll at .3,
 // under batch (a)'s half, so the draws read against the roll. `rock` is the default threshold on
 // the share (the carving about 3 m high to 5 m), written out. Every number PLACED, from in-memory
 // rounds on FAIRWAY and S1-S5 at 9 and 18 holes (8 December 2026; RESEARCH.md, generator 125):
 // the first guess (valleys 8 m deep 340 m apart, hills and roll .5) and every relief tried left
 // the hole finder about where it was -- 12 to 17 rung-3 holes over six 18-hole courses and
 // FAIRWAY's 18 on rung 4 -- because the formations close about two thirds of the box on that
 // seed; the relief cannot open it. So fewer formations stand (the LAND record's `from`/`to`, the
 // owner's pick "A-mid: fewer", 8 December 2026), and with them this record (valleys 11 m, 260 m
 // apart) leaves none of those twelve courses searched twice (rung 4). Hills .2 with roll .3 sent
 // S4's 18 to it.
 badlands: {
  landFirst: true,
  // The prairie fairway mown smooth (Classic Parkland's). PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 11, spacing: 260, cell: 20, wander: 5, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .2, blur: 3, stretch: 1, along: null},
   shelves: null,
   hollows: null,
   hills: .3, roll: .3,
   rock: [.04, .2],
  }},
 // Napa's valley floor between the Mayacamas and the Vaca ranges: alluvial
 // and gentle, the ranges standing 600-800 m over it at the horizon (the
 // Napa Valley Vintners' guide: 30 mi by up to 5 mi, Atlas Peak 2,663 ft).
 // In place of rolling hills everywhere (generator 81). PLACED.
 // Salt marsh at the tide line, tidal creeks winding through it to the sea,
 // hammocks of live oak standing a few metres above (generator 80). The sea
 // is the creeks' water: `sea` draws it, and the ground sits 4 m above it
 // (`baseHeight`) rather than 12, so the marsh lies a step below the holes,
 // not a bluff. The marsh platform stands 1.9 m up -- above the beach band
 // (course.js BEACH_RISE and its fade), or every marsh would read as sand --
 // where the real one floods at every high tide. PLACED.
 // THE MARSH, LAND FIRST (generator 117; piece 6, part 1, step 10): `tide.from`/`tide.to` are the
 // marsh's own thresholds on the swamp's noise (landforms.js `tideMarshOf`), one field for the level,
 // the paint, the creeks and the trees, and the hole finder's ground no hole may take
 // (`rangeShareOf`): the holes keep out of the marsh and many run along its edge (the default of the
 // owner's open question; no hole plays over marsh). `tide.core`: the share of the marsh from which
 // a creek may be cut, so creek water stands back from the marsh's edge. PLACED, tuned on this field
 // (seeds FAIRWAY, S1-S5 and LC-a at 9 and 18 holes, 7 December 2026) toward the brief's targets:
 // ground closed to holes a fifth to two fifths of the search box (21.6-38.3%), the marsh at least 8%
 // of the property (at the tide line, 1.5-2.3 m: 7.6-16.5%; tests/terrain-true's seed LC-a 9.6%), no
 // hole on fallback rung 4, nothing in play under 0.9 m. Six settings were tried (RESEARCH.md,
 // generator 117): .6/.7 left LC-a's marsh at 7.9%; .6/.66 and .58/.66, and .6/.7 with core .7, each
 // sent one course to rung 4 (a knife edge: the finder is that sensitive to the marsh's rim);
 // .59/.69 left a play point under 0.3 m; .6/.68 with core .5 two under 0.9 m. .6/.68 with core .7
 // met every target.
 // GENERATOR 119 (the owner on the pictures, 7 December 2026: "More marsh among the holes, closer to
 // play", and of the creeks: "rougher edges and be less circular"). Three record changes, every
 // number PLACED (RESEARCH.md, generator 119, has the trials):
 //  - `gates.a` 12 + 12 -> 0 + 4: the cordgrass now comes up to the hole's corridor (from its edge,
 //    full 4 m out) instead of 12-24 m short of it, where the marsh is;
 //  - `tide.paint` .5: the high marsh, the cordgrass on the ground just above the marsh (the same
 //    noise from .5 where the marsh starts at .6), not laid level and not closed to the holes, so
 //    it reaches in among them and no hole moves for it;
 //  - `tide.creeks`: tidal creeks that wander, break into open runs narrowing to their heads, carry
 //    rough banks and hang branches off their trunks (landforms.js `lowland`), in place of the 117
 //    contour lines.
 // The marsh itself (from, to, core) is 117's: a finer noise for fingers of marsh, and lower
 // thresholds, sent more courses to the finder's rung 4.
 // GENERATOR 120 (the owner on the 119 pictures, 7 December 2026: "The "main sections" of the creeks
 // look good without all of the whispy off shoots. There are still some sharp edges on the shore in
 // some of the pictures. Smooth those out slightly"). The trunks (scale, width, warp, breaks) are
 // 119's; PLACED (RESEARCH.md, generator 120):
 //  - no branches (`reach` 0; `branchScale`/`branchWidth` gone);
 //  - a run ends blunt at its own width (`endCut` .03) instead of tapering to a thread, and water
 //    narrower than `minWidth` .014 is not drawn: thin water removed, never widened;
 //  - the banks a little smoother: `bank` .35 -> .3 over 12 m (was 8), and a longer, gentler bank
 //    (`profile` .3, was .45), so the waterline the ground's grid draws lies on a slope.
 lowgulf: {landform: {type: 'lowland', scale: 300, levee: 1, hollow: 1, swamp: .46, reach: 50, kinds: {a: 'native'}, gates: {a: gate(0, 4)},
  tide: {marsh: 1.9, bed: -2, scale: 260, width: .028, from: .6, to: .68, core: .7, paint: .5,
   creeks: {scale: 150, width: .03, warp: .18, warpScale: 40, breakScale: 240, breakAt: .33, taper: .25, bank: .3, bankScale: 12, reach: 0, endCut: .03, minWidth: .014, profile: .3,
    inland: {scale: 300, at: .3, valley: [1.5, 4], clear: [8, 4]}}}},
  // LAND FIRST (piece 6, part 1, step 10; generator 117; see Classic Parkland above). The hammock
  // ground between the marsh is nearly flat and must stay shallow: it stands only 4 m up
  // (`baseHeight`), and on a `sea` landscape anything under 0 is sea and under 0.9 m reads as sand,
  // which the finder cannot see; with valleys 2 m deep the land's low ground stays the marsh platform
  // (the brief's proxy). No shelves, no hollows (the marsh is the low ground); hills and roll at 1,
  // the land's spread already about today's. No rivers or creeks of its own (no `inlandWater`): the
  // tidal creeks are the recipe's. Every number PLACED, from the brief's in-memory rounds.
  landFirst: true,
  // Harbour Town's fairways are mown smooth. PLACED.
  turfEase: 1,
  relief: {
   valley: {depth: 2, spacing: 340, cell: 20, wander: 5, low: 0, line: .03, trunk: 1.4, h0: 1.3, floor: .3, blur: 4, stretch: 1, along: null},
   shelves: null,
   hollows: null,
   hills: 1, roll: 1,
  },
  // The bed 2 m down, about the coast's tidal range. The sea shader paints
  // shallow sea as a pale sandy shelf (renderer.js WATER_EDGES), and in the
  // first pictures the creeks read as sand: `seaShelf` turns it toward dark
  // marsh water instead (its colour and how far). A lake's swash, not surf.
  // PLACED.
  // Its banks and creek beds are pluff mud, not beach sand (`beachTint`, the
  // ground shader's beach band). PLACED.
  hills: {base: 3, severity: 4, reach: 60}, baseRoll: .2, baseHeight: 4, sea: true, lakeWaves: true, seaShelf: [.2, .26, .2, .55], beachTint: '#4f4838'},
};
// THE GROUND BETWEEN THE TEES AND THE FAIRWAY (piece 6, part 1, step 9;
// generator 111; carry-ground.js). The owner, 6 December 2026: "on desert
// biomes, in between the tee boxes and fairway, we dont need rough to be there.
// it should be desert. Make sure other biomes are consistent, we might not
// always want rough to fill up the whole area between tee and fairway."
// Read only on a land-first landscape (`landFirst`); the rest carry theirs from
// the day they are switched. `kinds`: which of the landscape's own ground kinds
// (its landform's channels) may lie in the strip; `fill`: one of them laid in
// the strip, baked into its channel -- since generator 121 as a seeded outline
// with uneven edges and rounded ends (carry-ground.js carryOutline), not the
// strip's straight sides and square ends (none: they come in patches where
// their fields put them, rough between); `side: 'gates'`: a floor that is
// everywhere off the turf, read as a nose since generator 113 (carry-ground.js
// carryBonus: the whole tee block desert, the rough a rounded nose short of the
// turf, every gate of its kinds read further out); `reach`: how often rough reaches back from the
// fairway (carry-ground.js CARRY_REACH); `cap`: the most of it the forward tee
// faces, metres (CARRY_FWD_MAX). `side: 'tees'` (generator 121; the owner, 7
// December 2026: "We should just let whatever land type that is trying to grow
// there to grow around the tee boxes"): a nose as the deserts' over every kind
// of the landscape's own ground, so round the tees, from behind the back tee to
// the nose's tip (where the strip ended, at least 15 m past the forward pad),
// each kind grows where its own field puts it and the corridor bites nothing;
// the reach and the cap still set the tip (carry-ground.js holeCarry). On every
// land-first landscape but the deserts. Every choice PLACED.
const OPEN = {reach: CARRY_REACH, cap: CARRY_FWD_MAX};
const TEES = {...OPEN, side: 'tees'};
// `side: 'open'` (generator 123; the owner, the work page, 7 December 2026, 4:50 pm: "C: Tees
// right; take that band away, wild ground right up to the mown grass (harder to play)"; and the
// night of 7 to 8 December 2026: "for all BIOMES we let the natural land come up against the semi
// rough and green if it wants to"; "we should not interrupt it at default settings"): every gate
// open the whole hole long (carry-ground.js openCarry), so every kind of the landscape's own ground
// -- native grass, heather, waste sand, the Lowcountry's cordgrass -- grows right up to the
// mown surfaces (tee collars, the semi-rough, the green's collar) wherever its field puts it. Since
// generator 124 bare rock stays back from the fairways and greens (the owner, the work page, 8
// December 2026: "B: Right, and bare rock should stay back from the fairways (a ball on rock bounces
// hard)"; carry-ground.js HARD_GROUND, carryGates): rock and coral keep their 122 gates along the
// hole and open round the tees only. The generation setting `roughBorder` (off by default) keeps the
// band as at generator 122. On every landscape but the two deserts (the owner, the work page, 8
// December 2026: "A: Yes, the deserts keep their lawns"; a desert's floor would replace all the
// rough, and their lawns are the owner's ruling of 1 December 2026). PLACED.
const ALONG = {...TEES, side: 'open'};
const CARRY = {
 // The desert floor (hardpan, with the rock and waste its fields put there) on
 // every hole, to the fairway or a no-fairway par 3's green: hardpan plays
 // like a fairway, so no cap and no rough reaching back. Since generator 113 a
 // 'gates' record reads a nose (carry-ground.js carryBonus): no lawn round the
 // tees at all, the rough a rounded nose from 10 m short of the turf.
 dmountain: {kinds: ['hardpan', 'waste', 'rock'], side: 'gates'},
 dresort: {kinds: ['hardpan', 'waste', 'rock'], side: 'gates'},
 // Native grass laid in the strip (an outline since generator 121), rough reaching back on some holes.
 seaside: {kinds: ['native'], fill: 'native', ...ALONG},
 prairie: {kinds: ['native'], fill: 'native', ...ALONG},
 // Pinehurst's sandy waste laid in it (an outline since generator 121: "like natural sandy waste").
 southpines: {kinds: ['waste'], fill: 'waste', ...ALONG},
 // The landscape's own native grass (or the Badlands' hardpan) where its
 // field puts it, rough between: open only. Since generator 121 ('tees') every
 // kind of its own ground, round the tees and to the nose; since 123 ('open') along the hole too.
 parkland: {kinds: ['native'], ...ALONG},
 pacnw: {kinds: ['native'], ...ALONG},
 // The Redwood Coast's only ground of its own is rock: since generator 121 its
 // rock where its field puts it round the tees, and since 123 along the hole.
 redwood: {kinds: [], ...ALONG},
 northwoods: {kinds: ['native'], ...ALONG},
 hiresort: {kinds: ['native'], ...ALONG},
 // The Lowcountry's native ground is the tidal marsh's cordgrass: since 123 it too comes up to the
 // mown grass (the owner, the night of 7 to 8 December 2026: "for all BIOMES").
 lowgulf: {kinds: ['native'], ...ALONG},
 flpalms: {kinds: ['native'], ...ALONG},
 // Land first since generator 128: its meadow grass and scree up to the mown grass; and its rock
 // `standing` as the Badlands' (generator 127; the owner of the Badlands, "Just need to make sure the
 // rough ends at the base of the formation", read by the session as asked of Mountain's cliffs too):
 // the crag walls the finder keeps the holes off are rock from their foot up, not rough-painted.
 mountains: {kinds: ['native'], ...ALONG, standing: true},
 // Land first since generator 126: its bunchgrass up to the mown grass, its rock (the cliff face
 // and the terraces' risers) kept back along the holes (124's rule).
 calcoast: {kinds: ['native'], ...ALONG},
 // Land first since generator 125: its hardpan (the wash at the formations' feet) comes up to the
 // mown grass. At 125 its bare clay faces, rock (HARD_GROUND), kept their gates along the holes (the
 // owner, 8 December 2026: "A: Only rock stays back; scree and hardpan come up to the grass like
 // other natural ground"), and a formation standing beside a hole was painted rough 30 m and more
 // up its face. SINCE GENERATOR 127 `standing` (carry-ground.js carryRule; the owner, the same
 // night, of a picture of hole 1: "The rough is going WAY too far up onto the rock formations. We
 // need to prevent that from happening while keeping the fairways able to be close to the rocks";
 // "Just need to make sure the rough ends at the base of the formation"): its rock is the
 // formations the hole finder keeps the holes off, so it is not held back -- clay from the
 // formation's foot up, and to the mown grass where a fairway touches one.
 badlands: {kinds: ['hardpan'], ...ALONG, standing: true},
};
// THE TEE COMPLEXES' MIX (piece 6, part 3, step 2; generator 138; tee-complex.js): `flat`, the
// kinds' weights on a hole that is not steep; `par3`, a par 3's; `tiered`, the share of holes whose
// land rises or falls more than 2 m over the tee end that are tiered; `size`, the pad area's
// scale. The plan's recommendation (docs/studies, part 3's plan, section 7, choice 2): par 3s
// mostly one long runway tee; holes on a slope tiered with the land; flat holes separate or
// combined; Seaside Links and the Prairie free-form and low (the owner, 7 December 2026: "A: Leave
// Seaside's tees open, as a links has them"); the two deserts separate pads, each on its own mown
// collar standing in the desert (the owner, 6 December 2026: "There should just be no rough at all
// around the tees"), and Desert Mountain's rock tees with them. Every weight PLACED.
const TEE_MIX_PARK = {flat: {separate: .6, combined: .4}, par3: {runway: .75, separate: .25}, tiered: .8, size: 1};
const TEE_MIX_DESERT = {flat: {separate: 1}, par3: {separate: 1}, tiered: 0, size: 1};
const TEE_MIX_OPEN = {flat: {freeform: 1}, par3: {freeform: .6, runway: .4}, tiered: 0, size: 1};
const TEE_MIX = {dmountain: TEE_MIX_DESERT, dresort: TEE_MIX_DESERT, seaside: TEE_MIX_OPEN, prairie: TEE_MIX_OPEN};
// A LANDSCAPE'S GREENS (piece 6, part 4, step 3a; green-form.js): the weights of the green kinds a
// generated hole draws, weights only. Ovals everywhere and commonest; peanuts on long approaches,
// a little more on the classic parkland and pines courses; three-lobed greens on short shots, a
// little more on the resorts; fewest kinds on the open links and prairie. Every weight PLACED.
// Step 3b adds kidneys (most on the classic parkland and pines courses, the plan's table), boomerangs
// on short shots (most on the resorts) and squared greens (a few, the classic courses; none on the
// open links and prairie).
const GREEN_MIX_PARK = {oval: 6, peanut: 2, threeLobe: 2, kidney: 1, boomerang: 1, squared: 1};
const GREEN_MIX_CLASSIC = {oval: 5, peanut: 3, threeLobe: 2, kidney: 2, boomerang: 1, squared: 1.5};
const GREEN_MIX_RESORT = {oval: 5, peanut: 2, threeLobe: 3, kidney: 1, boomerang: 2, squared: .5};
const GREEN_MIX_OPEN = {oval: 7, peanut: 2, threeLobe: 1, kidney: .5, boomerang: 1, squared: 0};
const GREEN_MIX = {parkland: GREEN_MIX_CLASSIC, southpines: GREEN_MIX_CLASSIC, northwoods: GREEN_MIX_CLASSIC,
 hiresort: GREEN_MIX_RESORT, flpalms: GREEN_MIX_RESORT, dresort: GREEN_MIX_RESORT, lowgulf: GREEN_MIX_RESORT,
 seaside: GREEN_MIX_OPEN, prairie: GREEN_MIX_OPEN};
// A LANDSCAPE'S BUNKERS (piece 6, part 4, step 4; bunker-form.js): the weights of the bunker kinds
// a generated bunker draws, weights only (a fairway bunker's crescent weight goes to the oval).
// Pots on the links and the prairie, crescents and fingers on the parkland courses, waste bunkers on
// the deserts and the sandhills (Southern Pines). Every weight PLACED.
const BUNKER_MIX_PARK = {oval: 4, crescent: 3, finger: 2};
const BUNKER_MIX_CLASSIC = {oval: 3, crescent: 3, finger: 4};
const BUNKER_MIX = {parkland: BUNKER_MIX_CLASSIC, northwoods: BUNKER_MIX_CLASSIC,
 seaside: {pot: 5, oval: 3, crescent: 1},
 prairie: {pot: 3, oval: 3, finger: 2, crescent: 1, waste: 1},
 dmountain: {waste: 5, oval: 2, crescent: 2, finger: 1}, dresort: {waste: 5, oval: 2, crescent: 2, finger: 1},
 southpines: {waste: 4, finger: 2, oval: 2, crescent: 2}};
export const BIOMES = Object.fromEntries(Object.entries(LAND).map(([key, own]) => {
 const place = LANDSCAPES[key], region = place.region;
 const {ui, world, ...rest} = own;
 const merged = {...DEFAULTS, ...PALETTES[region], ...(TRAITS[region] || {}), ...rest};
 if (GRASSES[key]) rest.longGrass = {...merged.longGrass, families: GRASSES[key], ...GRASS_TINT[key]};
 if (TERRAIN[key]) {
  const {groundTints, ...t} = TERRAIN[key];
  Object.assign(rest, t);
  if (groundTints) rest.groundTints = {...(merged.groundTints || {}), ...groundTints};
 }
 rest.carry = CARRY[key] ?? null;
 rest.tees = TEE_MIX[key] ?? TEE_MIX_PARK;
 rest.greens = GREEN_MIX[key] ?? GREEN_MIX_PARK;
 rest.bunkers = BUNKER_MIX[key] ?? BUNKER_MIX_PARK;
 const rec = {...DEFAULTS, ...PALETTES[region], ...(TRAITS[region] || {}), ...rest};
 return [key, {...rec,
  // ONE HUE FOR THE PLAYING TURF (turf-ladder.js; 26 November 2026): the
  // semi-rough, fairway, fringe and green from the fairway's hue and
  // saturation, the fairway at FAIRWAY_LIGHT and the rest stepped off it.
  // What the records above write for them is the hue's source and history.
  ...turfLadder(rec.fairway, {light: FAIRWAY_LIGHT}),
  // The colours as the records write them, before the ladder: its hue's
  // source, and what the game drew until 26 November 2026.
  turfAsWritten: {semi: rec.semi, fairway: rec.fairway, fringe: rec.fringe, green: rec.green},
  name: place.name, region, regionName: REGIONS[region], where: place.where, tropical: place.tropical,
  ui: {...INTERFACE[region], ...(ui || {})}, key, world: worldOf(key)}];
}));

// The stream bank colour, still reachable by its old name so streams.js and the
// ground shader do not have to care where it moved to.
export const BANK_COLORS = Object.fromEntries(
 Object.entries(BIOMES).map(([key, b]) => [key, b.bank]));

// A biome by key, never undefined: an unknown name falls back rather than
// producing an object with no palette at all, which is a black course.
// An old key (pnw, desert, ...) finds the landscape it became.
export const biomeOf = key => BIOMES[currentKey(key)] || BIOMES.puget;
