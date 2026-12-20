// THE GROUND THE FINGERPRINT CANNOT SEE, PINNED (piece 6, part 1, step 11; 9 December 2026).
//
// tools/biome-fingerprint.mjs builds nine holes on each of the fifteen landscapes and nothing
// else: no driving range, no eighteen, no Endless hole. Step 11 took out the old way of making a
// course (holes built flat and packed by routing.js, the land fitted to them), which only the
// range still reached, and put a one-hole `placeRange` in place of `routeHoles`. This test is
// what proved that changed no ground, and it stays as the guard that the range and the courses
// the fingerprint does not build keep their ground: the half sizes, each hole's place and turn,
// its green and tees, and a 60 x 60 grid of heights and surfaces over the whole property.
//
// The hashes were recorded from generator 129 (7d065c3c) before anything was removed. A change
// that moves generated ground for an unchanged seed owes GENERATOR_VERSION (AGENTS.md, *Three
// version numbers*) and new hashes here, both in the same commit.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {generateWorld} from '../src/course.js';
import {RANGE_SETTINGS} from '../src/range.js';
import {endlessHole, endlessSettings} from '../src/endless.js';

const n = v => (typeof v === 'number' && Number.isFinite(v) ? v.toFixed(4) : String(v));

function pinOf(settings) {
 const w = generateWorld(settings), h = crypto.createHash('sha1');
 h.update(`${n(w.halfX)},${n(w.halfZ)},${n(w.waterLevel)}|`);
 for (const hole of w.holes) {
  h.update(`H${hole.hole},${n(hole.origin.x)},${n(hole.origin.z)},${n(hole.rotation)},${n(hole.worldGreen.x)},${n(hole.worldGreen.z)};`);
  for (const t of Object.values(hole.tees || {})) h.update(`t${n(t.x)},${n(t.z)};`);
 }
 const N = 60;
 for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = -w.halfX + (i + .5) / N * 2 * w.halfX, z = -w.halfZ + (j + .5) / N * 2 * w.halfZ;
  h.update(n(w.height(x, z)) + w.surface(x, z) + ';');
 }
 return h.digest('hex').slice(0, 16);
}

const CASES = {
 'the driving range (RANGE_SETTINGS)': [() => RANGE_SETTINGS, 'ed10f5da0d4b6b27'],
 'range on pacnw': [() => ({seed: 'L1', biome: 'pacnw', range: true}), '599f50a04b1db17a'],
 'range on seaside': [() => ({seed: 'L1', biome: 'seaside', range: true}), '970610a67e62f584'],
 'range on dmountain': [() => ({seed: 'L1', biome: 'dmountain', range: true}), '4ff6fb179ec91f88'],
 'range on lowgulf': [() => ({seed: 'L1', biome: 'lowgulf', range: true}), 'f0e8db22579b41c1'],
 'range on calcoast': [() => ({seed: 'L1', biome: 'calcoast', range: true}), '9fd2570dc36fa673'],
 'range on mountains': [() => ({seed: 'L1', biome: 'mountains', range: true}), '93667aca120e3ed1'],
 // Generator 131 (the woods set by the land) moved these three: the holes, the half sizes and every
 // height hash as at 130, and only the ground the planting lays changed -- pine straw under the
 // woods and native ground under the rough's groves (course.js `fallenField`, groves.js), which read
 // where the stands are. Was 84e4ef64832a505c, e778b0bef6a1db22, 266efa948a8bd8de.
 // Generator 132 (the first cut's uneven width, course.js `semiCutOf`) moved them again: only the
 // surfaces beside the fairways (semi to rough or native ground); the seven ranges held. Was
 // 04413735c3c01bcf, 62322479a7bdaec3, 9c1a11d7e6e89166.
 // Generator 135 (the semi-rough one even width again: 132's `semiCutOf` taken out) put them back:
 // pacnw and the Endless hole to exactly their 131 hashes, which proves the uneven width is wholly
 // gone; calcoast to a new one, as generator 133's ragged rock edge (ROCK_RAG) moved its ground
 // since 131. Was 8be9e93c59f727ba, 8a3cc7868ea06b70, 84693bc039516362.
 // Generator 138 (tee complexes, tee-complex.js) moved them again: every hole's tees, their markers,
 // collars and earthwork; the seven ranges held (no complex on a range). Was 04413735c3c01bcf,
 // ab110031d5b2cf91, 9c1a11d7e6e89166.
 // Generator 140 (tees set into the land: the 2.5 m collar, the back two sets tiered, the pads
 // benched) moved them again: every hole's tees, collars and earthwork; the seven ranges held. Was
 // a680020a6e4186a0, e144535f683e9760, e4fc46a5a8f0072d.
 // Generator 144 (greens turned, sized and of a kind, green-form.js) moved them again: every
 // green's outline and the ground shaped round it; the seven ranges held (the range keeps its
 // skeleton green, unturned). Was a7c2cbed077cef14, 58dcab1741195b30, bc8be5a07725366e.
 // Step 3a's fixes (the bend floor by the green's own size, the neck and a par three's apron
 // from the turned green's width across, the false front on the approach's heading) moved them
 // again, at the same 144; the seven ranges held. Was 73e71f1166033e6a, 674c5f6a0ab4d02d,
 // 88d7229a43201e5c.
 // The session's read of the same day took the false front back to the green's own turned frame
 // (the heading cost a desert lawn its rough; green-form.js) and dropped path pieces cut back to
 // one point (paths.js): moved once more, still 144, the seven ranges held. Was 4fcb0a1242f02022,
 // d00875194a5cf36f, 33925a616d31342e.
 // Generator 145 (step 3b: a green with a kind measured in metres; kidney, boomerang and squared
 // greens) moved them again: every green's collar and the ground round it; the seven ranges held.
 // Was 0aaead40cc92ccb1, 3248c1d63e42f31b, 95ecaa9b5adef793.
 // Generator 146 (step 4: bunkers of a kind, turned, bent and dug by kind) moved them again: the
 // bunkers and the ground they are dug into; the seven ranges held (no bunkers). Was
 // 68b47fd51444f547, 9efd9da98a910e8f, 2da90c22bd675695.
 // Generator 147 (ponds sited in low ground from the land's read, and carries) moved them again:
 // where a hole's pond stands and the ground it floods; the seven ranges held (no pond). Was
 // fd03f72a10ec15c2, eaa39374add2bb4c, a39eacd82b67d9f5. The session's read thinned the sited
 // ponds (course.js `POND_KEEP`), still 147: the two 18s moved once more (the first cut's were
 // 3bb624306aca9c6e, ad6fade4ddd4fba7); the Endless hole kept its pond. (A first thinning that
 // skipped the tries, and so shifted the hole's other draws, read 480dd12a8e909350,
 // 27dae5bb0a33497a; it was replaced the same evening by one that drops the pond at the end.)
 // Generator 149 (step 8: some large ponds along the fairway, POND_LARGE) moved the two 18s once
 // more: on pacnw holes 3, 7 and 11's sited ponds became the large kind beside the fairway (8
 // bodies either way); on calcoast hole 11's green-side pond became one and hole 7, which kept no
 // pond at 148, gained one (3 bodies and 3,666 m2 of water to 4 and 14,714). With POND_LARGE at
 // 0 both read their 148 pins again, so nothing else moved. Was fcd0a28bd2a1e04f, fca1c3710c6a1851.
 // Generator 151 (pond-sharp-points: each pond's water its rounded form, and the ground crossing
 // its level at a slope) moved the two 18s and the Endless hole, every one with ponds; the two
 // ranges, which have none, kept theirs. Was a004e513c620b1a9, 2eb30ee0ad1fdb95, a644293684c90b59.
 // Still 151, the same day (the bank, shelf and bands round a pond measured along its own angle,
 // outline.js pondShore; a narrow pond across its hole shorter and wider): the same three moved
 // again, the ranges did not. Was ac2cd484e7f32ac8, 7bb591eede111d99, c8b7262ae263f822. (The
 // calcoast 18 moved once more, 3b1f125c05adc970, when a refused narrow shape was moved off play.)
 '18 holes on pacnw': [() => ({seed: 'PIN-18', biome: 'pacnw', holes: 18}), 'cc1e56ff79e8d1df'],
 '18 holes on calcoast': [() => ({seed: 'PIN-18', biome: 'calcoast', holes: 18}), 'f710d6bdea100848'],
 'an Endless hole': [() => endlessSettings(endlessHole('PIN-RUN', 0)), '9f2dba2a474acf31'],
};

for (const [name, [settings, want]] of Object.entries(CASES)) {
 test(`the ground is pinned: ${name}`, () => assert.equal(pinOf(settings()), want));
}
