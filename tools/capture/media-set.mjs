// THE WEBSITE SET: what the website shows of the game, in ONE table (the 4K
// retake from 0.9.29, 18 December 2026). times.mjs takes each landscape's
// still from here, screens.mjs takes the courses its round screens show from
// here, and clips.mjs can take its flights' courses from here too. Importing
// it runs nothing: showcase.mjs reads times.mjs as text, because importing
// times.mjs runs a capture, and finds no landscape row there now (its rows
// were the old one-line `['name', 'biome']` pairs, which it did not match
// either); it should import this table instead.
//
// THE OWNER, 18 December 2026: "I dont want the same seed for each biome.
// Lets show varied landscapes." Until then every landscape was on seed FAIRWAY
// from 80 m behind hole 1's green: fifteen pictures of the same composition.
// Now each landscape has its own seed (an ordinary word), its own hole and its
// own kind of view, picked by looking at angles.mjs's scout pictures (three
// seeds or more a landscape, several holes and views each; docs/CAPTURE.md,
// *Picking and checking*). `runnerUp` is the next best, kept for the scout
// sheet (bench/shots/media-10/scout/<landscape>.jpg) and as the fallback.

// THE VIEWS, by name: lab.camera poses for a hole (0-based). `fromPin` is
// metres from the pin on the line back toward the tee turned `around` degrees
// about the pin, looking at the pin (180 is straight behind the green, looking
// back down the hole; 90 and 270 are the two sides); `along` is metres down the
// hole from its tee, looking at the pin; `height` is over the ground under the
// camera (main.js placePose).
export const VIEWS = {
 // Behind the green, looking back down the hole (the old set's one view).
 behind: {fromPin: 80, around: 170, height: 30, pitch: -17},
 // The same, lower and nearer: the green big in the frame.
 'behind-low': {fromPin: 55, around: 190, height: 12, pitch: -9},
 // Raised, from either side across the green.
 'side-l': {fromPin: 60, around: 95, height: 20, pitch: -16},
 'side-r': {fromPin: 60, around: 265, height: 20, pitch: -16},
 // From just behind the back of the tee, a golfer's eye raised a little.
 tee: {along: -8, height: 5, look: 'pin', pitch: -4},
 // Over the tee, the whole hole laid out.
 'tee-high': {along: 0, height: 24, look: 'pin', pitch: -10},
 // Wide and high from either side behind the green: the land round the hole
 // (the sea, the mesas, the peaks, the dunes).
 'wide-l': {fromPin: 200, around: 130, height: 60, pitch: -15},
 'wide-r': {fromPin: 200, around: 230, height: 60, pitch: -15},
};
export const VIEW_NAMES = Object.keys(VIEWS);
// A view for a hole, with `tweak` laid over it (a pick may move a view a
// little: another `around`, a lower `height`).
export const pose = (view, hole, tweak = {}) => {
 const v = VIEWS[view];
 if (!v) throw Error(`unknown view "${view}" (known: ${VIEW_NAMES.join(' ')})`);
 return {...v, ...tweak, hole};
};

// THE SEEDS TRIED for each landscape (angles.mjs --scout-seeds). Every word
// is used by one landscape only, so whichever is picked, no two landscapes
// share a seed.
export const CANDIDATE_SEEDS = {
 parkland: ['MAPLE', 'CHESTNUT', 'VILLAGE'],
 southpines: ['LONGLEAF', 'WIREGRASS', 'MAGNOLIA'],
 lowgulf: ['MARSH', 'TIDEWATER', 'EGRET'],
 flpalms: ['PELICAN', 'MANGROVE', 'HIBISCUS'],
 hiresort: ['PLUMERIA', 'LAGOON', 'TRADEWIND'],
 dmountain: ['SAGUARO', 'CANYON', 'OCOTILLO'],
 dresort: ['OASIS', 'MIRAGE', 'DATEPALM'],
 seaside: ['GORSE', 'MARRAM', 'SKYLARK'],
 calcoast: ['CYPRESS', 'SEALION', 'BLUFF'],
 pacnw: ['CEDAR', 'FERN', 'CASCADE'],
 mountains: ['SUMMIT', 'ASPEN', 'GLACIER'],
 prairie: ['BLUESTEM', 'BISON', 'MEADOWLARK'],
 badlands: ['BUTTE', 'COULEE', 'SHALE'],
 northwoods: ['LOON', 'BIRCH', 'TAMARACK'],
 redwood: ['SEQUOIA', 'FOGBANK', 'TRILLIUM'],
};

// THE FIFTEEN LANDSCAPES AND THEIR PICTURES. `name` is the file name's start
// (times/<name>-<time>), `biome` the game's id; `seed`, `hole` (0-based),
// `view` (VIEWS) and `tweak` the picture; `why` one phrase; `runnerUp` the
// next best. Filled from the scout of 18 December 2026.
const L = (name, biome, seed, hole, view, why, runnerUp, tweak = {}) => ({name, biome, seed, hole, view, tweak, why, runnerUp, cam: pose(view, hole, tweak)});
export const LANDSCAPES = [
 L('classic-parkland', 'parkland', 'CHESTNUT', 1, 'behind', 'a par 3 green between a pond and two bunkers, hardwoods behind', {seed: 'MAPLE', hole: 5, view: 'behind-low'}),
 L('southern-pines', 'southpines', 'WIREGRASS', 0, 'side-l', 'across a pond to the green and its bunker, longleaf pines behind', {seed: 'LONGLEAF', hole: 7, view: 'behind'}),
 L('lowcountry-gulf', 'lowgulf', 'MARSH', 4, 'side-r', 'a tidal creek in front of the green, bunkers and live oaks', {seed: 'MARSH', hole: 4, view: 'behind'}),
 L('florida-palms', 'flpalms', 'HIBISCUS', 3, 'side-r', 'the green and its bunkers with palms and the sea behind', {seed: 'HIBISCUS', hole: 3, view: 'tee-high'}),
 L('hawaiian-resort', 'hiresort', 'LAGOON', 6, 'tee-high', 'down the hole to a green by a pond under the volcanic peak', {seed: 'LAGOON', hole: 6, view: 'behind-low'}),
 // SAGUARO hole 3's tee view was the first pick (saguaros, the red mountain)
 // and was turned down on its scout sheet: mostly bare sand, the green small.
 // Pitched down 4 degrees from `behind`: at -17 a pale disc of sky stood in
 // the top-left corner of every time of day.
 L('desert-mountain', 'dmountain', 'CANYON', 3, 'behind', 'a green between two bunkers, saguaros and the red rock wall behind', {seed: 'SAGUARO', hole: 2, view: 'tee'}, {pitch: -21}),
 L('desert-resort', 'dresort', 'MIRAGE', 3, 'behind-low', 'a fountain pond beside the green, bunkers, the bare peaks behind', {seed: 'MIRAGE', hole: 3, view: 'side-r'}),
 L('seaside-links', 'seaside', 'MARRAM', 0, 'side-l', 'a pond and heather by the green, the beach and the sea behind', {seed: 'MARRAM', hole: 0, view: 'wide-l'}),
 L('california-coast', 'calcoast', 'CYPRESS', 5, 'behind', 'the green and bunkers on the clifftop, the Pacific to the right', {seed: 'BLUFF', hole: 4, view: 'side-r'}),
 L('pacific-northwest', 'pacnw', 'CEDAR', 7, 'behind', 'a pond wrapping the green, dark firs and the hills behind', {seed: 'CEDAR', hole: 6, view: 'behind-low'}),
 // ASPEN hole 4 from behind, low, was the first pick and was turned down on
 // its scout sheet (the peaks lost in haze, two floodlight masts across the
 // night picture); hole 6's tee view next (a dull wall of fairway, the green
 // a speck). Hole 8 from behind, low and pitched up to take in the peaks.
 L('mountain', 'mountains', 'ASPEN', 7, 'behind-low', 'a green and its bunkers below a granite dome and the snowy peaks', {seed: 'ASPEN', hole: 5, view: 'tee'}, {pitch: -5}),
 L('prairie-sand-hills', 'prairie', 'BISON', 6, 'behind', 'a green on a sand hill with bunkers and a pond, rolling dunes all round', {seed: 'BISON', hole: 6, view: 'side-l'}),
 L('badlands', 'badlands', 'SHALE', 6, 'wide-r', 'wide: a green and pond in a bowl of striped badland mesas', {seed: 'SHALE', hole: 6, view: 'side-r'}),
 L('northern-woods', 'northwoods', 'BIRCH', 3, 'wide-r', 'wide: greens, bunkers and ponds cut into the pine and birch woods', {seed: 'BIRCH', hole: 3, view: 'side-r'}),
 L('redwood-coast', 'redwood', 'SEQUOIA', 1, 'tee-high', 'down a fairway walled by giant redwoods to the green and a pond', {seed: 'SEQUOIA', hole: 2, view: 'behind-low'}),
];
export const landscape = name => {
 const l = LANDSCAPES.find(x => x.name === name || x.biome === name);
 if (!l) throw Error(`unknown landscape "${name}" (known: ${LANDSCAPES.map(x => x.name).join(' ')})`);
 return l;
};

// THE COURSES THE ROUND SCREENS SHOW (screens.mjs): a landscape of the table
// above (its seed) and a hole (0-based; the landscape's own when left out),
// a different landscape for each, so the interface pictures show the range of
// the game rather than one desert course (seed MESA until 18 December 2026).
// `moments` is the course of the three feature stills of the shot's moments:
// a hole with water near the green, a greenside bunker and a fairway.
export const SCREEN_COURSES = {
 // (Hawaiian Resort hole 7 first: a palm by the tee stood see-through, as
 // the game draws a tree near the camera, across the top of the picture.)
 round: {land: 'florida-palms'},
 'shot-card': {land: 'classic-parkland', hole: 0},
 'big-map': {land: 'lowcountry-gulf'},
 pause: {land: 'mountain'},
 scorecard: {land: 'california-coast'},
 'night-round': {land: 'seaside-links'},
 putting: {land: 'pacific-northwest'},
 'hole-intro': {land: 'desert-mountain'},
 flyover: {land: 'badlands'},
 // WIREGRASS hole 1: water 24 m from the pin, a greenside bunker, fairway
 // 70 m short of the pin (read from the generator, 18 December 2026).
 moments: {land: 'southern-pines', hole: 0},
};

// THE FOUR TIMES OF DAY. A time is a sun height (capture.mjs hourFor), not a
// clock time; night is 10 PM with the floodlights on (they light the fairway
// and the green; the glow ball is hidden with the rest).
export const TIMES = [
 {name: 'morning', when: 'morning'},
 {name: 'noon', when: 'noon'},
 {name: 'golden', when: 'golden'},
 {name: 'night', hour: 22, flood: true},
];
