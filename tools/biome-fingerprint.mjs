#!/usr/bin/env node
// A fingerprint of what every biome generates, so a refactor can prove it
// changed nothing.
//
//   node tools/biome-fingerprint.mjs            print the hash per biome
//   node tools/biome-fingerprint.mjs --save     store them
//   node tools/biome-fingerprint.mjs --check    compare against the stored set
//   ... --no-short                              leave the par 3 tees' places out (generator 142)
//
// WHY THIS EXISTS. Moving a biome's behaviour out of scattered conditionals and
// into one record is a refactor with no visible intent: every existing biome
// must come out identical, and "it looks the same" is not a check when the
// differences would be a metre of terrain here and one missing shrub there.
//
// Generation is deterministic in its settings, so a hash over what it produces
// is exact. Anything this misses is something the refactor could silently
// change, so it samples widely rather than cheaply: ground height and surface
// on a grid, every hole's geometry, every tree, house, water body and channel,
// and the biome's own palette and light.
//
// (Architect courses had their own store and `--designer architect` from 30
// October 2026 until the designer was removed, 2 November 2026.)
import crypto from 'node:crypto';
import {GENERATOR_VERSION} from '../src/settings-schema.js';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {generateWorld, BIOMES} from '../src/course.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const designer = 'generator';
const STORE = path.join(here, '..', 'bench', 'biome-fingerprints.json');

// Two seeds per biome: one course can hide a difference that only shows when a
// feature happens to be present.
const SEEDS = ['FINGER-1', 'FINGER-2'];
// What each seed is built with: the sliders set so every feature is present.
const settingsFor = (seed, biome) => ({seed, biome, holes: 9, rivers: 1, creeks: 2, water: 60, lakes: 1, trees: 60, homes: true});

const n = v => (typeof v === 'number' && Number.isFinite(v) ? v.toFixed(4) : String(v));

// TWO HASHES, BECAUSE ONLY ONE OF THEM OWES A VERSION BUMP.
//
// `record` covers the biome's own fields -- its name, its palette, its light.
// `ground` covers what the generator built. Both are worth watching, and they
// mean completely different things: a palette or a title is a LOOK, and changing
// one cannot move a ball or invalidate a saved round, while a metre of terrain
// can do both.
//
// They used to be one hash, and that made the tool lie in a specific way: it
// reported "output moved for an unchanged seed, so GENERATOR_VERSION has to go
// up" after three biome TITLES were renamed. Nothing had moved. The instruction
// was wrong, and an arbiter that cries wolf gets ignored the one time it
// matters -- which is precisely the failure the version rule exists to prevent.
function recordHash(biome) {
 const h = crypto.createHash('sha1');
 // Hashed by an explicit list rather than by iterating the object: consolidating
 // scattered behaviour into this record adds fields, and a fingerprint that
 // changed every time one was added would prove nothing about the fields that
 // were already there.
 for (const k of ['name','title','tag','rough','semi','fairway','fringe','green',
  'tree','sky','sand','water','rock','altitude','temperature','treeKind','sun'])
  h.update(`${k}=${BIOMES[biome][k]};`);
 return h.digest('hex').slice(0, 16);
}

function fingerprint(biome) {
 const h = crypto.createHash('sha1');
 for (const seed of SEEDS) {
  const w = generateWorld(settingsFor(seed, biome));
  h.update(`|${seed}|${n(w.halfX)},${n(w.halfZ)},${n(w.waterLevel)}|`);
  // The ground itself, and what it plays as.
  for (let x = -900; x <= 900; x += 29)
   for (let z = -900; z <= 900; z += 29) h.update(n(w.height(x, z)) + w.surface(x, z) + ';');
  for (const hole of w.holes) {
   h.update(`H${hole.hole},${n(hole.length)},${n(hole.par)},${n(hole.greenSize)};`);
   // THE GREEN'S SHAPE (generator 144; piece 6, part 4, step 3a): its aspect, three waves, phase,
   // turn and kind, so a turn alone cannot pass unseen between the 29 m grid points. Every hash
   // moved once for this line.
   h.update(`G${n(hole.greenAspect)},${n(hole.greenWave2)},${n(hole.greenWave3)},${n(hole.greenWave5)},${n(hole.phase)},${n(hole.greenTurn)},${hole.greenKind ?? ''};`);
   // Step 3b (generator 145): the fourth wave, the bend and the bay.
   h.update(`g${n(hole.greenWave4 ?? 0)},${n(hole.greenArc ?? 0)},${n(hole.greenBayAngle ?? 0)},${n(hole.greenBayDepth ?? 0)};`);
   for (const t of Object.values(hole.tees)) h.update(`t${n(t.x)},${n(t.z)},${n(t.yards)};`);
   // THE PAR 3 TEE'S PLACE (generator 142; short-tees.js): data only, but a round with the par 3
   // tees on plays from it, so a place that moves is ground that moved for that round.
   // `--no-short` leaves it out, so `--check --no-short` against a set saved before generator
   // 142 proves the place moved nothing else.
   if (hole.shortTee && !argv.includes('--no-short')) h.update(`s${n(hole.shortTee.x)},${n(hole.shortTee.z)},${n(hole.shortTee.yards)},${hole.shortTee.rule};`);
   // LAND FIRST (generator 106): what the hole finder chose -- where the hole is placed, its bends,
   // the fallback rungs it was forced down and the site heights it read. Only a land-first hole
   // carries `teeBase` (course.js `generateCourse` with `found`), so no other landscape's hash moves.
   if (hole.teeBase !== undefined) {
    h.update(`F${n(hole.origin?.x)},${n(hole.origin?.z)},${n(hole.rotation)},${n(hole.teeBase)},${n(hole.greenBase)},${(hole.forced || []).join('.')};`);
    for (const c of hole.turns || []) h.update(`c${n(c.at)},${n(c.turn)};`);
   }
   for (const p of hole.ponds) h.update(`p${n(p.x)},${n(p.z)},${n(p.rx)},${n(p.rz)},${n(p.level)};`);
   // Since generator 146 (part 4, step 4) a bunker's form too: kind, turn, bend, waves and depth,
   // each only when set, so a plain bunker's line is unchanged.
   for (const b of hole.bunkers) h.update(`b${n(b.x)},${n(b.z)},${n(b.rx)};` + (b.kind ? `k${b.kind},${n(b.rz)},${n(b.turn)},${n(b.bend ?? 0)},${n(b.wave2)},${n(b.wave3)},${n(b.wave4 ?? 0)},${n(b.depth ?? b.dig)};` : ''));
   for (const t of hole.trees || []) h.update(`T${n(t.x)},${n(t.z)},${n(t.h)},${n(t.r)};`);
  }
  // Scenery and water are where a biome's own rules live.
  for (const t of w.trees || []) h.update(`w${n(t.x)},${n(t.z)},${t.kind},${n(t.h)};`);
  for (const home of w.homes || []) h.update(`m${n(home.x)},${n(home.z)},${n(home.width)};`);
 // Boulders joined the world in the slice that made them solid. They were
 // placed by the renderer before that, so the generator had nothing to hash
 // and a change to where they sit went unnoticed -- which matters now that a
 // ball can stop against one.
 for (const r of w.rocks || []) h.update(`r${n(r.x)},${n(r.z)},${n(r.reach)};`);
 // The cart paths and bridges (architect-courses, phase 2; every generated
 // course since 2 November 2026).
 for (const p of w.paths || []) { h.update(`L${p.kind},${n(p.width)},${p.points.length};`); for (const q of p.points) h.update(`${n(q.x)},${n(q.z)};`); }
 for (const b of w.bridges || []) h.update(`G${n(b.x)},${n(b.z)},${n(b.angle)},${n(b.span)};`);
 for (const m of w.markers || []) h.update(`M${m.kind},${n(m.x)},${n(m.z)};`);
 for (const d of w.wear || []) h.update(`D${n(d.x)},${n(d.z)};`);
 for (const hole of w.holes) for (const c of hole.collections || []) h.update(`C${n(c.x)},${n(c.z)},${n(c.rx)},${n(c.rz)};`);
 for (const k of w.buildings || []) h.update(`K${k.model},${n(k.x)},${n(k.z)},${n(k.y)},${n(k.rotation)},${n(k.width)},${n(k.depth)},${n(k.height)};`);
 // Lakeshore Dunes' blowouts: the baked sand field itself, every byte. Null
 // everywhere else, so this moved no other biome's hash either.
 if (w.blowouts) h.update(`B${w.blowouts.Sx}x${w.blowouts.Sz}:${crypto.createHash('sha1').update(w.blowouts.data).digest('hex')};`);
 // The cartoon overhaul's ground-type fields (landforms.js) and the fallen
 // needles or leaves: every byte, since the lie reads them directly.
 // The third slot, `c`, where a record names one (30 November 2026): an empty
 // update where there is none leaves every other landscape's hash as it was.
 if (w.wild) h.update(`W${w.wild.Sx}x${w.wild.Sz}:${crypto.createHash('sha1').update(w.wild.a).update(w.wild.b).update(w.wild.c ?? new Uint8Array(0)).digest('hex')};`);
 if (w.fallenField) h.update(`F${crypto.createHash('sha1').update(w.fallenField.g).digest('hex')};`);
  for (const st of w.streams.streams) {
   h.update(`s${st.kind},${st.end},${st.points.length};`);
   for (const p of st.points) h.update(`${n(p.x)},${n(p.z)},${n(p.level)},${n(p.width)};`);
  }
 }
 return h.digest('hex').slice(0, 16);
}

const biomes = Object.keys(BIOMES);
const now = {}, rec = {};
for (const b of biomes) {
 const started = performance.now();
 rec[b] = recordHash(b);
 now[b] = fingerprint(b);
 console.log(`${b.padEnd(10)} ${now[b]}  rec ${rec[b]}   ${((performance.now() - started) / 1000).toFixed(1)}s`);
}

if (argv.includes('--save')) {
 fs.mkdirSync(path.dirname(STORE), {recursive: true});
 // The generator version rides WITH the hashes, so `--check` can tell the two
 // reasons output moves apart: a refactor that should have changed nothing,
 // and a deliberate change that owes a version bump.
 fs.writeFileSync(STORE, JSON.stringify({generator: GENERATOR_VERSION, biomes: now, records: rec}, null, 1) + '\n');
 console.log(`\nstored ${biomes.length} fingerprints at generator ${GENERATOR_VERSION}`);
} else if (argv.includes('--check')) {
 if (!fs.existsSync(STORE)) {console.error('\nnothing stored yet -- run with --save first'); process.exit(1);}
 const stored = JSON.parse(fs.readFileSync(STORE, 'utf8'));
 // Older stores are a flat {biome: hash} with no version in them.
 const was = stored.biomes || stored, wasGen = stored.generator ?? null;
 // A store written before the split has no records; treat those as unknown
 // rather than as changed, or the first run after this lands reports every
 // biome as moved and teaches exactly the wrong lesson.
 const wasRec = stored.records || null;
 const movedRecord = wasRec ? biomes.filter(b => wasRec[b] && wasRec[b] !== rec[b]) : [];
 const moved = biomes.filter(b => was[b] && was[b] !== now[b]);
 const added = biomes.filter(b => !was[b]);
 const gone = Object.keys(was).filter(b => !now[b]);
 for (const b of moved) console.error(`CHANGED  ${b}: ${was[b]} -> ${now[b]}`);
 for (const b of added) console.log(`new      ${b}`);
 for (const b of gone) console.error(`REMOVED  ${b}`);
 // Said first and separately, because it is the common case and it owes
 // nothing: a palette tweak or a rename is a look, not a landscape.
 if (movedRecord.length && !moved.length && !gone.length) {
  console.log(`\n${movedRecord.length} biome record(s) changed: ${movedRecord.join(', ')}`);
  console.log('The GROUND is unchanged, so no GENERATOR_VERSION bump is owed --');
  console.log('a name, a palette or a light is a look and cannot move a ball or');
  console.log('invalidate a saved round. Re-run with --save to accept them.');
  process.exit(0);
 }
 if (moved.length || gone.length) {
  if (movedRecord.length) console.error(`record(s) also changed: ${movedRecord.join(', ')}`);
  console.error(`\n${moved.length + gone.length} biome(s) moved GROUND`);
  // THE CHECK THAT WAS MISSING. GENERATOR_VERSION exists so a player's saved
  // round is never silently rebuilt on different ground, and the only way to
  // know it was needed is exactly this: output moved for an unchanged seed.
  // It was documented in AGENTS.md and missed anyway, so it is enforced here
  // rather than remembered.
  if (wasGen !== null && wasGen === GENERATOR_VERSION) {
   console.error(`\nGENERATOR_VERSION is still ${GENERATOR_VERSION}.`);
   console.error('Output moved for an unchanged seed, so it has to go up, with a');
   console.error('line describing the change in the list above the constant in');
   console.error('src/settings-schema.js. Then re-run with --save.');
  }
  process.exit(1);
 }
 if (wasGen !== null && wasGen !== GENERATOR_VERSION)
  console.log(`\nnote: GENERATOR_VERSION went ${wasGen} -> ${GENERATOR_VERSION} and nothing moved. If that bump was for terrain, it did not land.`);
 console.log(`\nevery existing biome is unchanged${added.length ? `, ${added.length} new` : ''}`);
}
