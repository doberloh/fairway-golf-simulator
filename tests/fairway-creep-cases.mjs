// The cases tests/fairway-creep.test.mjs checks, shared with the script that
// wrote its fixture from the code before the fix
// (docs/studies/fairway-1-0/creep-capture.mjs, local). Changing a case here
// means writing the fixture again from the committed code before the fix.
export const SPEEDS = [0, .05, .1, .2, .3, .4, .5, .6, .75, .9, 1, 1.2, 1.5, 1.83, 2.5, 3, 4, 6, 8, 12];
// Every surface whose rolling the fix must leave alone (fairway and tee are the fix).
export const SURFACES = ['green', 'fringe', 'semi', 'rough', 'sand', 'water'];
// The fix's own surfaces: at and above 1 m/s they must roll exactly as before.
export const MOWN = ['fairway', 'tee'];
export const FAST = SPEEDS.filter(v => v >= 1);
export const CONDITIONS = {
 soft: {stimp: 8, greenFirmness: 'soft', courseFirmness: 'soft'},
 medium: {stimp: 10, greenFirmness: 'medium', courseFirmness: 'medium'},
 firm: {stimp: 13, greenFirmness: 'firm', courseFirmness: 'firm'},
};
export const PUTTS = [];
for (const stimp of [10, 12]) for (const grade of [0, .02, -.03]) for (const mph of [3, 6, 10]) PUTTS.push({stimp, grade, mph});
// A plane of one surface, falling along +z by `grade` (rise per metre).
export const plane = (surface, grade) => ({height: (x, z) => -grade * z, surface: () => surface, bounds: {x: 5000, minZ: -5000, maxZ: 5000}, trees: [], homes: [], pin: {x: 9e9, z: 9e9}});
