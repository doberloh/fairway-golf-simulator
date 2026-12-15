// The courses a measurement is taken over.
//
// THREE TIERS (and `land`, `landA`, `landB`, `landD` and `landAll`, piece 6's own), BECAUSE THE COST OF ASKING IS WHAT DECIDES HOW OFTEN YOU ASK.
// A 9-hole world with water takes about 5 seconds to build, so a 30-course
// sweep is two and a half minutes of pure generation if nothing shares it. That
// is affordable once and ruinous as an inner loop: a session spent tuning one
// function against a full sweep burns most of an hour regenerating identical
// terrain.
//
// So `quick` is for iterating -- small enough to run after every edit, large
// enough to catch a rule that is outright broken -- and `full` is for the
// answer you report. `standard` is the middle one for a change you believe in
// but have not confirmed.
import {challengeCourseSettings, CHALLENGE_BIOME} from '../src/challenges.js';

export const BIOMES = ['dmountain', 'mountains', 'redwood',
 'prairie', 'parkland', 'southpines', 'lowgulf', 'flpalms', 'seaside', 'calcoast', 'pacnw', 'dresort', 'hiresort',    'northwoods'];
export const COASTAL = ['flpalms', 'seaside', 'calcoast'];

// Water on, because most of what goes wrong goes wrong near water.
export const WATER = {rivers: 1, creeks: 2, water: 60, lakes: 1};

const TIERS = {
 quick:    {biomes: ['pacnw', 'mountains'], seeds: ['S1', 'S2']},
 standard: {biomes: ['pacnw', 'mountains', 'seaside'], seeds: ['S1', 'S2', 'S3', 'S4']},
 full:     {biomes: BIOMES, seeds: ['S1', 'S2', 'S3', 'S4', 'S5']},
 // Piece 6, part 1 (land first): the three landscapes the new land was built
 // on before the other twelve -- rolling parkland, links by the sea, and
 // granite mountains -- each on the full tier's five seeds.
 land:     {biomes: ['parkland', 'seaside', 'dmountain'], seeds: ['S1', 'S2', 'S3', 'S4', 'S5']},
 // Step 10, batch (a): the rolling inland landscapes switched next --
 // Northern Woods, the Redwood Coast, Southern Pines and Prairie & Sand Hills
 // (generator 114), and the Pacific Northwest, the default (generator 115). Not
 // `--set biome=...` on `land`: `extra` is laid over every course.
 landA:    {biomes: ['northwoods', 'redwood', 'southpines', 'prairie', 'pacnw'], seeds: ['S1', 'S2', 'S3', 'S4', 'S5']},
 // Batches (b) and (c): Florida Palms, Desert Resort and Hawaiian Resort
 // (generator 116), and Lowcountry and Gulf (generator 117).
 landB:    {biomes: ['flpalms', 'dresort', 'hiresort', 'lowgulf'], seeds: ['S1', 'S2', 'S3', 'S4', 'S5']},
 // Batch (d): the last three, switched one at a time -- the Badlands (generator 125), then
 // California Coast (126) and Mountain (128); the routing they had before is gone (step 11). The
 // Badlands are in no other tier (`BIOMES` above lacks them), so `full` never covers them.
 landD:    {biomes: ['badlands', 'calcoast', 'mountains'], seeds: ['S1', 'S2', 'S3', 'S4', 'S5']},
 // Piece 6, part 3 (the tees): all fifteen landscapes at once -- `full`'s fourteen and the
 // Badlands -- on the same five seeds, 75 courses. The union of `land`, `landA`, `landB`, `landD`.
 landAll:  {biomes: [...BIOMES, 'badlands'], seeds: ['S1', 'S2', 'S3', 'S4', 'S5']},
 // Piece 6, part 4 (shapes): `CHALLENGE-1` to `-40` on the Challenge Course's own settings (src/
 // challenges.js `challengeCourseSettings`, 18 holes, the starting choices), not the bench's, for
 // the `overwater` group's count of seeds that host *Over the water*. The part's other figures
 // (`shapes`) run on `landAll`, which already covers all fifteen landscapes.
 challenge: {biomes: [CHALLENGE_BIOME], seeds: Array.from({length: 40}, (_, i) => `CHALLENGE-${i + 1}`),
  settings: seed => ({...challengeCourseSettings(18), seed})},
};

// A settings object per course. `extra` overrides anything -- a sweep of one
// control is a fixture with that control set, not a different fixture.
export function fixture(tier = 'standard', extra = {}) {
 const t = TIERS[tier];
 if (!t) throw new Error(`unknown fixture tier "${tier}" (${Object.keys(TIERS).join(', ')})`);
 const out = [];
 for (const biome of t.biomes) for (const seed of t.seeds)
  out.push(t.settings ? {...t.settings(seed), ...extra} : {seed, biome, holes: 9, trees: 0, ...WATER, ...extra});
 return out;
}

export const TIER_NAMES = Object.keys(TIERS);
