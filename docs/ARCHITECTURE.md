# Fairway: architecture in brief

**Read this first.** The short map: what Fairway is, where everything lives,
the units, the pipeline and the traps. Each trap is one line naming the phrase
to search for in PROJECT_HANDOFF.md (or the document it names).

**The long documents are for searching, not reading.** PROJECT_HANDOFF.md,
DONE.md and RESEARCH.md are each about a megabyte or more. List headings and
search, then read only what matches:

```sh
grep -n "^## \|^### " docs/PROJECT_HANDOFF.md
grep -n -i "cup\|capture" docs/*.md
```

**Keep this file under about 40 KB**: a new file or trap gets one line here,
its detail in PROJECT_HANDOFF. The long lines this map once carried are there,
*Moved from ARCHITECTURE.md in the clean-up of 14 December 2026*.

## What Fairway is

A golf simulator that runs as **one HTML file** in a WebGL 2 browser, offline,
with no account or backend; **Play online** opens one connection, to a relay,
only in a room (docs/ONLINE_PLAY.md). An optional bridge (`run_fairway_server`)
connects a launch monitor. Every course is **generated from a seed**: one
landscape holding 9 or 18 holes, in one of fifteen landscapes (parkland,
southpines, lowgulf, flpalms, hiresort, dresort, pacnw, calcoast, seaside,
dmountain, mountains, prairie, badlands, northwoods, redwood), with no cart
paths, clubhouse or road (PROJECT_HANDOFF *No facilities for now*). Cartoon
art only. Real ball and cup (42.67 mm, 107.95 mm). 1-4 golfers, any of them
computer golfers; every format in game.js `FORMATS`; the Fairway Tour; a
range; a course studio; Fairway Course Builder. (PROJECT_HANDOFF *Product and
design decisions*.)

The **product is the four platform zips** a release carries: the game, the
builder, the server program and the player docs. The source is public under
MIT at https://github.com/doberloh/fairway-golf-simulator; the website is a
separate private repository (AGENTS.md, *The website is not in this
repository*).

## Where the work stands

- The 1.0 work is on `fairway-1-0`. Pieces 1, 2 and 6 are released (0.9.28,
  14 December 2026). Piece 5, the last, is under way. TODO.md, *Fairway 1.0*.
- Versions (src/settings-schema.js): schema 54, generator 150, built 3.

## Building and checking

| Command | What it does |
| --- | --- |
| `npm run dev` | The game at http://127.0.0.1:5173 |
| `npm test` | Every Node suite (`tools/test.mjs`, longest first); `npm run test:changed` / `test:fast` while working (TESTING.md) |
| `npm run build` | `dist/index.html` (the game), `dist/builder.html` (the builder), the bridge bundle |
| `npm run smoke` | Builds, then plays the built file in a real browser; after any interface change |
| `node tools/biome-fingerprint.mjs --check` | Did generated ground move? Then `GENERATOR_VERSION` goes up |
| `node tools/bench.mjs --tier quick` | The generator measured over many courses; `--since` against the baseline |
| `npm run profile` | Frame cost; only on a quiet card (AGENTS.md, *Graphics profiles*) |
| `npm run release` | Builds everything and cuts the zips into `release/` |

Every command is in COMMAND_CHEAT_SHEET.md. The graphics card rules are in
AGENTS.md (*One job at a time while the owner games*).

## Three version numbers

All in src/settings-schema.js; AGENTS.md, *Three version numbers*, says when.

- `GENERATOR_VERSION`: generated ground moved for an unchanged seed (the
  fingerprint check decides). A course's stamp is `generatorFor(settings)`.
- `SCHEMA_VERSION`: a settings object changed shape; add a `MIGRATIONS` entry
  and a test that an old save loads.
- `BUILT_VERSION`: a built course file would play differently.

## Where things live

**Making a world**
- `src/settings-schema.js` -- every setting (default, bounds, help), `STARTING_COURSE`, `surpriseSettings`, the version numbers, `MIGRATIONS`, `PLAY_KEYS`, `WIND_LEVELS`
- `src/difficulty.js` -- Course difficulty's five steps, applied where settings enter generation; Standard untouched
- `src/course.js` -- the centre: `generateCourse`, `layoutCourse`, the ground (`land`, `shapedNoTees`), `surface()`, ecology, `generateWorld` / `generateWorldSteps`
- `src/course-plan.js` -- yardage, par, tee distances, the green contour, each hole's line (`holeLine`), the one seeded RNG
- `src/land-shape.js`, `src/land-read.js` -- the land made before any hole (`landModel`) and read on a grid (`readLand`)
- `src/hole-finder.js` -- the holes found on the read land (`findHoles`, `layoutHoles`), following a layout drawing as a cost
- `src/landing-view.js` -- where a tee shot lands and how much of it the tee sees
- `src/routing.js` -- `placeHole` (a hole set down) and `placeRange` (the range's one hole)
- `src/layout-drawing.js` -- the course layout drawing as a setting string (pure); `src/layout-draw-ui.js` -- the drawing screen (DOM only)
- `src/tee-complex.js` -- a hole's teeing ground: five kinds, pads, markers; `src/tees.js` -- the six tee sets, `teeFor` / `teeOn`; `src/short-tees.js` -- the par 3 tees, `parOf` / `teesOf` / `yardsOf`
- `src/carry-ground.js` -- natural ground round the tees and along the hole, and its gates
- `src/outline.js` -- every green and hazard outline, with its shader twin; `src/green-form.js` -- a green's kind and size; `src/bunker-form.js` -- a bunker's kind and form
- `src/regions.js` -- every landscape, `REGIONS`, `OLD_KEYS`; `src/biomes.js` -- one record a landscape (`LAND` over its region's tables)
- `src/species.js`, `src/plant-families.js` -- what a species is; which models it is drawn from
- `src/landforms.js` -- each landscape's country between the holes, and `rangeShareOf`, the no-go field
- `src/stands.js` -- uncleared woods; `src/groves.js` -- native grass under the Pacific Northwest's trees; `src/blowouts.js` -- wind-torn sand in dune rough
- `src/grounds.js` -- the ground types a ball plays from besides turf, one row each
- `src/terrain-grid.js` -- the adaptive ground mesh and its contact heights; `src/landscape-edge.js` -- the far terrain ring to 13 km
- `src/ground.js` -- the ground material and its GPU data textures; `src/surface-field.js` -- the baked surface field; `src/owner-atlas.js` -- the ownership atlas; `src/turf-detail.js` -- generated turf atlas, never edit
- `src/streams.js`, `src/lakes.js`, `src/water-bodies.js`, `src/water-mirror.js` -- creeks and rivers, large lakes, water for the renderer, trees mirrored in still water
- `src/homes.js` -- houses; `src/roads.js` -- the homes' streets, and road, lot and drive (only with `facilities`); `src/vegetation.js` -- trees, shrubs, grass, rocks
- `src/floor.js` -- the grass carpet round the camera: kinds by ground, families, tiers, contrast, thinning (pure)
- `src/tree-seat.js`, `src/seat-core.js`, `src/rock-seat.js` -- how plants and boulders sit in sloping ground
- `src/surround.js`, `src/edge-woods.js`, `src/far-trees.js`, `src/surround-sides.js`, `src/far-woods.js` -- past the property line (SURROUNDINGS.md)
- `src/seasons.js` -- spring, summer, autumn: the round's season, looks only; `src/season-tints.js` -- generated colours
- `src/world-stream.js` -- `worldStream`, a world piece's own seeded stream; the pieces: `src/paths.js`, `src/clubhouse.js`, `src/markings.js`, `src/waterworks.js`, `src/fountain.js`, `src/story.js`, `src/life.js`
- `src/golfer-table.js` -- generated by `tools/golfer-table.mjs`: the markings' landing zones
- `src/course-names.js`, `src/hole-names.js`, `src/crest.js` -- course names, hole names, the crest
- `src/gen-pool.js`, `src/gen-worker.js` -- workers that compute ground heights while a course generates

**Moving a ball** (docs/BALL_PHYSICS.md is the model in full; BALL_BEHAVIOUR_KNOBS.md)
- `src/physics.js` -- `simulateShot`: one shot from the club face to rest
- `src/aero.js` -- the air; `src/bounce.js` -- one impact; `src/cup.js` -- the hole as contacts; `src/turf.js` -- conditions and rolling; `src/roll-hop.js` -- a cosmetic skip, off
- `src/clubs.js` -- clubs and bags; `src/swing-meter.js` -- the swing's rules and the lie table; `src/swing-stroke.js` -- the pull-and-push swing
- `src/leaves.js` -- leaves that slow a ball; `src/flight-trees.js` -- a tree in the shot's way; `src/tree-way.js` -- its ring and the split aim line
- `src/weather.js` -- the round's weather, seeded; `src/forecast.js` -- in words; `src/wet-play.js` -- a wet hole plays softer; `src/stroke-wind.js` -- a stroke's wind (main.js `windFor`); `src/view-wind.js` -- the scene's wind
- `src/shot-data.js`, `src/shot-views.js`, `src/dispersion.js`, `src/plays-like.js` -- shot numbers, plots, grouping, plays like

**Playing a round**
- `src/game.js` -- round rules, teams, scores, undo, drops, `FORMATS`; `src/play-order.js` -- who plays next; `src/relief.js`, `src/relief-ground.js` -- penalty relief
- `src/scoring.js`, `src/putting.js`, `src/presentation.js`, `src/round-goals.js`, `src/skins.js`, `src/net.js`, `src/stableford.js` -- par, putting modes, replay timing, goals, skins, handicap rounds, Stableford
- `src/ai/` -- computer golfers: `strokes.js`, `skill.js`, `golfer.js`, `play.js`, `roster.js`, `adapt.js`, `rating.js`, `seat.js`
- `src/tournament.js`, `src/tour.js`, `src/tour-store.js`, `src/tour-file.js`, `src/tour-rewards.js`, `src/ui-tour.js` -- the Fairway Tour; `src/caddie.js`, `src/strokes-gained.js`
- `src/range.js`, `src/range-report.js`, `src/pdf.js`, `src/endless.js` -- the range, its CSV and PDF, endless runs
- `src/online/` -- online play: `relay-address.js`, `room-code.js`, `seal.js`, `link.js`, `protocol.js`, `session.js`, `referee.js`; `src/ui-online.js` -- its sheet
- `src/round-library.js`, `src/course-library.js`, `src/rival.js` -- saved rounds, saved courses and codes, a friend's challenge
- `src/profile.js`, `src/handicap.js`, `src/player-colours.js` -- players, the sim handicap, a colour per seat
- `src/progression.js`, `src/rewards.js`, `src/ball-finishes.js`, `src/achievements.js` -- XP, unlocks, ball finishes, achievements
- `src/weekly.js`, `src/challenges.js`, `src/challenge-play.js`, `src/challenge-spots.js` -- the week's course and challenge, the challenges
- `src/sound.js` -- every sound, synthesised; `src/audio.js` -- when each plays; `src/chiptune.js` -- the interface's chiptune; `src/flourishes.js` -- hole-out flourishes

**Drawing it**
- `src/renderer.js` -- the three.js scene, ball, cup, flag, cameras, maps; `src/graphics.js` -- the tiers and the one table they read
- `src/textures.js`, `src/mesh-assets.js`, `src/asset-meshes.js` (generated) -- textures and wind, imported models
- `src/mesh-simplify.js`, `src/mid-cells.js` (written by `tools/mid-cells.mjs`) -- far and middle versions of models
- `src/instance-cull.js`, `src/occlusion.js`, `src/low-trees.js`, `src/world-point.js`, `src/light-skip.js` -- drawing what is seen, soft shade, Low's trees, the haze point, dark lights skipped
- `src/built-field.js`, `src/bake-pool.js`, `src/bake-worker.js` -- a built course's distance field, baked on other cores
- `src/ground-lod.js` -- the ground drawn as squares; `src/ground-bake.js` -- the Phone tier's ground pictures
- `src/sky-clouds.js`, `src/cloud-shadows.js`, `src/mist.js`, `src/godrays.js`, `src/bloom.js`, `src/daylight.js`, `src/floodlights.js` -- sky, light and atmosphere
- `src/far-shadows.js`, `src/greens-lit.js` -- far sun shadows; greens lit at a low sun
- `src/weather-look.js`, `src/rain-look.js`, `src/rain.js` -- the weather as drawn, the rain
- `src/map-relief.js`, `src/map-ground.js`, `src/green-reading.js`, `src/green-map.js`, `src/course-map.js` -- the maps and green reading
- `src/camera.js`, `src/camera-tours.js`, `src/camera-prefs.js`, `src/projector.js`, `src/tv-camera.js`, `src/phone-view.js` -- cameras, flyovers, the bay, the phone's lift
- `src/shot-visuals.js`, `src/auto-resolution.js` -- tracers and effects, automatic resolution
- `src/shot-moments.js`, `src/shot-marks.js`, `src/hole-intro.js` -- moments, marks, hole introductions (pure)

**The interface**
- `index.html` -- the shell; `src/main.js` -- app state, controls, shots, the frame loop; `src/lab.js` -- the `window.lab` console API
- `src/style.css`, `src/layout.js`, `src/ui-scale.js` -- styling, the measured layout space, Text size
- `src/round-hud.js`, `src/round-hud.css`, `src/round-phone.css`, `src/hud-places.js` -- the round screen, on a phone, dragged pieces
- `src/shot-display.js`, `src/celebration.js`, `src/keys.js`, `src/popups.js` -- shot card or tiles, hole-out banners, every key, tools beside the shot
- `src/ui-lobby.js`, `src/ui-steps.js` -- Play, the one way into every round, in steps
- `src/ui-monitor-setup.js`, `src/ui-profile-hub.js`, `src/ui-settings.js`, `src/ui-menu-screens.js`, `src/ui-studio.js`, `src/ui-range-controls.js` -- the 1.0 screens
- `src/ui-windows.js`, `src/ui-windows.css`, `src/ui-dropdown.js`, `src/ui-dropdown.css`, `src/ui-focus.js` -- windows, drop-downs, menu focus
- `src/ui-layout.js`, `src/ui-palette.js` -- the design canvas and grid; which landscape's colours a screen wears
- `src/ui-sheets.css`, `src/ui-screens.css`, `src/ui-motion.css` -- sheets, menus, motion
- `src/ui-kit.css` -- the typeface's `@font-face` rules and the unused `.uk` rules; `src/fonts/` -- Saira Condensed (OFL), inlined
- `src/landscape-map.js`, `src/us-map-data.js` (generated), `src/globe.js`, `src/ui-map.js` -- the map of the landscapes
- `src/landscape-shots.js` and `src/shots/` -- landscape pictures; `src/picture-loop.js` -- their cross-fade
- `src/course-file.js`, `src/course-pictures.js`, `src/course-picture.js` -- `.fairway` files, kept pictures, a course drawn from above
- `src/turf-ladder.js` -- one hue for the playing turf; `src/colour-lab.js`, `src/ui-colour-lab.js`, `src/ui-colour-lab.css` -- the green colour lab
- `src/last-play.js`, `src/tips.js`, `src/quiet-right-click.js`, `src/graphics-lost.js` -- Play again, loading tips, no right click, lost graphics
- `src/diagnostic.js`, `src/device-bench.js`, `src/device-watch.js` -- Report a problem, Measure and Watch this device

**Fairway Course Builder** (docs/COURSE_BUILDER.md; BUILDER_GUIDE.md for players)
- `builder.html`, `vite.builder.config.js` -- its page, built after the game into `dist/builder.html`
- `src/builder/` shell and menus: `builder.js`, `menu.js`, `shortcuts.js`, `icons.js`, `tips.js`, `builder.css`
- `src/builder/` doors: `door-generate.js` (door 1), `door-real.js`, `real-course.js`, `plan-view.js`, `draft.js`, `draft-from-doc.js`, `autosave.js`, `round-trip.js` (door 2)
- `src/builder/` drawing: `pen.js`, `line-work.js`, `steady.js`, `shapes.js`, `trace-edit.js`, `layers.js`, `layer-ops.js`, `mowing.js`, `cover.js`, `skin.js`, `water-bed.js`, `outline-ring.js`, `hole-marks.js`
- `src/builder/` real places: `osm.js`, `osm-course.js`, `imagery.js`, `map-checks.js`, `lidar-search.js`, `lidar-folder.js`, `lidar-coverage.js`, `lidar-words.js`, `picture-file.js`
- `src/builder/` trees: `tree-names.js`, `tree-shape.js`, `tree-plan.js`, `tree-clear.js`, `wood-size.js`
- `src/builder/` editor: `editor.js`, `view.js`, `editing.js`, `checks.js`, `test-round.js`, `game-view.js`, `game-look.js`, `preview.js`, `preview-items.js`, `saving.js`, `courses-folder.js`
- `src/lidar/` -- `las.js`, `laz.js`, `geotiff.js`, `formats.js`, `geo.js`, `ept.js`, `detail.js`, `land.js`, `trace.js`: readers, map projections, the survey to ground, the auto trace
- `src/zip.js` -- ZIPs by hand, read a part at a time; `src/course-doc.js` -- a built course as a document and a `.fairway` file
- `src/built-world.js` -- `worldFromDoc`; `src/freeze.js` -- a generated world frozen into a document; `src/contour.js` -- outlines from a mask; `src/built-store.js` -- built files kept by hash

**Outside the game**
- `relay/core.js`, `relay/node-relay.mjs`, `relay/cloudflare/` -- the relay's rules, its Node twin, the Worker the owner deploys
- `bridge/server.mjs` -- the launch-monitor bridge (and `/lidar` for the builder); `tools/build-bridge.mjs`, `tools/build-server.mjs` bundle and compile it
- `public/` -- icons and manifest copied beside the page; `vite.config.js` -- the game's single-file build
- `preview/assets.html`, `preview/assets.js`, `preview/sheet.html`, `preview/sheet.js`, `vite.assets.config.js`, `vite.sheet.config.js` -- local contact sheets of the models; never shipped
- `vendor/` -- the shipped models, `vendor/blender-cartoon_*` (built by `tools/blender/`) and `vendor/blender-meshy_*` (made with Meshy); BLENDER_ASSETS.md

**Tools, grouped** (COMMAND_CHEAT_SHEET.md has the commands)
- Tests: `tools/test.mjs` runs `tests/*.test.mjs`; `tests/worlds.mjs`, `tests/measure-worker.mjs` and `tests/measure/` build and measure courses; `tests/virtual-golfer.mjs`, `tests/switched-off.mjs`, `tests/fixtures/` (TESTING.md)
- Generator: `tools/bench.mjs`, `bench-worker.mjs`, `metrics.mjs`, `fixtures.mjs`, `biome-fingerprint.mjs`, `gen-time.mjs`, `draw-follow.mjs`, `difficulty-ladder.mjs`, `layout-engines.mjs`, `land-map.mjs`, `ground-shares.mjs`, `surface-map.mjs`
- Ball and golfers: `tools/ball-bench.mjs`, `flight-fit.mjs`, `flight-targets.mjs`, `ball-paths.mjs`, `meter-landings.mjs`, `leaves-bench.mjs`, `ai-bench.mjs`
- Frames: `tools/profile.mjs` with `profile-probe.js`, `frame-ab.mjs` (two builds; read its best-load line), `frame-sweep.mjs`, `frame-round.mjs`, other `frame-*.mjs`, `builder-frames.mjs`, `late-shaders.mjs`, `software-crash.mjs`, `devices.mjs`, `png-diff.mjs`, `tools/variants/`
- The card: `tools/gpu-gate.mjs` (the gate and memory room), `gpu-run.mjs`, `gpu-lock.mjs`, `gpu-watch.mjs`, `gpu-probe.mjs`
- Interface: `tools/smoke.mjs`, `smoke-shards.mjs`, `shot-sink.mjs`, `builder-smoke.mjs` with `tools/builder-journeys/`, `ui-audit.mjs` (`ui-audit-rules.mjs`, `ui-audit-known.json`), `ui-flows.mjs`, `ui-pad-check.mjs`, `ui-movable-check.mjs`, `ui-motion-check.mjs`, `ui-motion-frames.mjs`, `phone-probe.mjs` with `probe-frames.js`
- Pictures: `tools/capture/` (CAPTURE.md), `tools/landing-report/` (the owner's local reports)
- Models: `tools/blender/` (`run.mjs`, `iterate.mjs`, `grown.py`, `cartoon.py`, packs, `dump-tints.mjs`), `build-meshes.mjs`, `mesh-read.mjs`, `asset-preview.mjs`, `glb-survey.mjs`, `far-cluster.mjs`, `mid-cells.mjs`, `vertex-report.mjs`, `meshy-run.mjs` with `tools/meshy/`, `tree-spacing.mjs`, `fetch-references.py`
- Generated source: `tools/turf-detail.mjs`, `golfer-table.mjs`, `us-map.mjs`
- Builder and real courses: `tools/real-course.mjs`, `build-courses.mjs`, `play-built.mjs`, `builder-look.mjs`, `built-compare.mjs`, `freeze-*.mjs`, `trace-bench.mjs`, `map-checks-bench.mjs`, `imagery-*.mjs`, `osm-holes.mjs`, `lidar-*.mjs` (data in `bench/lidar/`, local), `builder-guide.mjs` (the players' guide page)
- Release and repository: `tools/release.mjs`, `package_release.py`, `make-icons.mjs`, `github-protect.mjs`, `relay-check.mjs`; sounds: `tools/sound-lab/`
- `bench/*.json` -- saved baselines and test times

## Units and coordinates

One scene unit is **one metre**. Physics runs in metres, seconds, kilograms and
radians; launch interfaces use degrees, mph and rpm. `YARD = 0.9144`. Never
enlarge the ball to make it visible; use rings and tracers.

Each hole has its own **local** frame: +z down the hole's line, +x to the
player's LEFT. The round stores lies in local coordinates; meshes and the full
course map use world coordinates; physics and the hole map use local. Convert
with the hole's `toWorld`/`toLocal`, never implicitly. Every bearing is
`atan2(x, z)`, counter-clockwise; a CSS rotation is clockwise, so negate it.
(PROJECT_HANDOFF *Data flow and units*.)

## The generation pipeline

In order (PROJECT_HANDOFF *Generation pipeline and important invariants*;
PROCEDURAL_GENERATION.md has the why):

1. Plan par, yardage and tee distances from the seed (course-plan.js `planCourse`).
2. Make the land before any hole (land-shape.js `landModel`) and read it (land-read.js `readLand`).
3. Find the holes on it (hole-finder.js `findHoles`), build each on its found line (course.js `generateCourse(s, i, found[i])`) and place it (routing.js `placeHole`); all of it course.js `layoutCourse`. The range alone is placed by `placeRange`.
4. Share links fairways, build the turf mask, lay the ground (`land`, then `shapedNoTees`: landing patches, pond shelves, greens); site the tees.
5. Place large lakes and fit every pond; solve drainage once and read every river and creek off it.
6. Build the adaptive ground mesh (physics reads the same triangles); then the carry ground, the wild ground's gates, the surface field and the marsh cut.
7. Place homes, then vegetation and ground cover.

`npm run bench` holds invariants that must be zero: PROJECT_HANDOFF
*Invariants a generated course must satisfy*.

## The traps

Each has cost real time. Search PROJECT_HANDOFF for the phrase in brackets.

**Generation**
- A course's stamp is `generatorFor(settings)`, never `GENERATOR_VERSION`; each world piece draws from its own `worldStream`. [ONE DESIGNER, ONE WORLD]
- `leftWidth` is the -x side; greens shaped in turn drag each other. [`leftWidth` is the -x side], [greens shaped in turn drag each other]
- A new landscape: tests/landscapes-complete.test.mjs passes, and tables outside its record are filled. [Adding a biome], [Per-biome tables still live outside the record]
- World pieces read `worldOf(key)`; a key is never renamed once shipped. [REGIONS, THEN LANDSCAPES], [A LANDSCAPE'S KEY IS FOREVER]
- No road or lot lies on anything played (`roadOnPlay` stays zero). [THE ROADS]
- The order of seeded draws inside a hole is load-bearing; one RNG, in course-plan.js. [A HOLE'S SKELETON]
- The world's hole is `layoutCourse(s).holes[i]`, not `generateCourse(s, i)`; workers lay the same holes to the byte. [LAND FIRST]
- No `Math.hypot` on the layout path; discrete choices on quantised values. [NO Math.hypot ON THE LAYOUT PATH]
- `generateWorld` stays synchronous; `generateWorldSteps` yields only between rows. [GENERATION YIELDS]
- `prepareWorld` and `loadCourse` key on the same thing (`settleSettings`). [MUST KEY ON THE SAME THING]
- `endlessSettings` stays idempotent. [Application modes]
- Trees are refused in the tee fan; bushes and houses only where they block the view. [THE VIEW TEST IS FOR WHAT CAN BE LOWER]
- A tee surround's candidates come from `TEE_FRAME`. [That ramp is NOT what keeps a tee surround thin]
- A pad is `teePad(t)`; a collar `collarOf(pad)`; tees are re-sited after the land. [A TEE COMPLEX'S PAD], [BENCHED, NOT LIFTED], [Tees are sited, not placed]
- The par 3 tee is `h.shortTee`, read through `parOf` / `teesOf`. [THE PAR 3 TEE IS NOT IN `h.tees`]
- A rock tee's outcrop is laid in `land`; both `perchOpen` agree. [Tees up on the rock]
- One field, `rangeShareOf`, keeps holes off ranges, marsh, formations and crag walls. [Holes routed round the ranges]
- The California Coast's cliff is the coast on a fixed line. [Sandstone cliffs]
- Macro + micro = full through every term; the fingerprint builds nine holes only, so tests/old-path-pin.test.mjs guards the rest. [THERE IS NO OLD PATH]
- `land` reads mown ground through one mask built after `shareFairways`. [`land` READS EACH HOLE'S MOWN GROUND]
- A pond is moved out of the landing cores by the one `landingCore`. [A POND IS SITED CLEAR OF THE LANDING CORES]
- A par 3's kind is `h.par3Mow`; `h.mowStart` is the one turf start. [A LAND-FIRST PAR 3'S KIND]
- The Lowcountry's marsh is one field; change `tide.from`/`to`, never one reader. [THE LOWCOUNTRY'S MARSH IS THE FINDER'S NO-GO FIELD]
- No term in `land` reads a corridor distance or the nearest hole but the Lowcountry's inland creeks. [THE COUNTRY IS ONE SURFACE]
- The carry ground is read in four places; change them together. [THE CARRY GROUND IS READ IN FOUR PLACES]
- Every reader of an outline goes through outline.js. [EVERY READER OF AN OUTLINE GOES THROUGH OUTLINE.JS]
- Outline harmonics are scaled at generation, never in the shader. [OUTLINE HARMONICS], [AMPLITUDE CAP]
- A shaped bunker's Phone skip bound has fixed caps; change both together. [A SHAPED BUNKER'S SKIP BOUND]
- The fingerprint hashes an explicit list; anything new a player can see joins it. [THE FINGERPRINT HASHES]
- `nearest().d` is signed and is not the mown edge. [IS SIGNED]
- Shared links fairways widen before anything measures a corridor. [SHARED FAIRWAYS WIDEN BEFORE ANYTHING MEASURES A CORRIDOR]
- A centre line read past its end creases the ground. [A CENTRE LINE READ PAST ITS END]
- Blowouts and the ground types are one baked field each; a new ground is a row in grounds.js; planting asks `allows`. [BLOWOUTS ARE ONE BAKED FIELD], [THE GROUND TYPES ARE ONE BAKED FIELD TOO]
- A third ground rides in the surface field's green byte. [THE THIRD GROUND SLOT]
- A stand is not the open scatter. [A STAND IS NOT THE SCATTER]
- Never assume a canopy height; ask `canopyTop`. [NEVER ASSUME A CANOPY HEIGHT]
- The worker must not reach the models. [THE WORKER CARRIES NO MODELS]
- Cart paths are what is drawn; every path over water is a bridge. [THE PATH NETWORK IS THE LINE DRAWN], [EVERY PATH OVER WATER IS A BRIDGE]
- A fairway home faces its street (`--set homes=true` to bench it). RESEARCH *The fairway homes' streets*
- `src/golfer-table.js` is not re-baked from the new ball (it would move markings). [Old map: traps of the ball found nowhere else]
- A test file that builds many courses on one thread sets the suite's wait. [A FILE IS ONE THREAD]

**The world beyond the holes**
- Anything standing on the far ring uses `drawnGround`. [STAND ON THE GROUND AS DRAWN]
- The far trees' material keeps `#include <begin_vertex>`; the floor and trees share `coverHash` and `farEdge`. [THE SURROUNDINGS ARE THE COURSE'S OWN TREES, AS PICTURES]
- A far tree's picture has no light in it. [The atlas is TWO pictures]
- A far mountainside is crags in the ring, a baked shade, no paint pattern. [A FAR MOUNTAINSIDE]
- A built course's `surround` is scenery, never `BUILT_VERSION`. [A COURSE'S OWN SURROUNDINGS]
- Past a corner only the land sides blend. [Corners blend -- the land, never the water]
- A sea among the holes needs ground near it and a marsh above the beach. [A sea among the holes]
- A ring tile is a record, not a group. [A ring tile is a record, not a group]

**Physics** (BALL_PHYSICS.md)
- After a ball number, `node tools/ball-bench.mjs`; check landing angle, not only carry. The firm green's numbers move together. BALL_PHYSICS *What the firm green was fitted to*
- Nothing decides grip or lip-out; a ball over the hole is not at rest. BALL_PHYSICS *The hole*
- A ball meets a real flagstick whatever is drawn; the lie takes speed and spin (`LIE_SPEED`, `lieSpin`). BALL_PHYSICS *The hole*, *The strike*
- No ball ruling from before 11 November 2026 is used. BALL_PHYSICS *The strike*
- The fairway's crawl is not rescaled. [THE FAIRWAY'S CRAWL IS NOT RESCALED]
- Everything solid is a cylinder in one index, except buildings (boxes). [EVERYTHING SOLID]
- A house's rotation is a world angle; the flagstick is solid only while it stands. [A HOUSE'S ROTATION IS A WORLD ANGLE], [THE FLAGSTICK IS SOLID]
- A boulder's collider stands where the drawn stone does. [A BOULDER'S COLLIDER STANDS WHERE THE DRAWN STONE DOES]
- Leaves are seeded by the shot and the tree. [LEAVES ARE SEEDED BY THE SHOT AND THE TREE]
- A tree in the way is a picture of the shot. [A TREE IN THE WAY IS A PICTURE OF THE SHOT]
- The simulator never invents ball data. [The simulator never invents ball data]

**Wind and weather**
- The weather is a play key, keyed on (hole, seat, stroke); a resumed round keeps its own. [THE WEATHER IS A PLAY KEY], [A RESUMED ROUND TAKES THE LIVE WEATHER]
- A round's weather seed is its own id; a remote shot flies on its message's key. [THE ROUND'S WEATHER SEED IS ITS OWN ID], [A REMOTE SHOT MUST BE FLOWN ON ITS MESSAGE'S KEY]
- The wind is read only through main.js `windFor`, never `settings.wind`. [THE WIND IS READ IN ONE PLACE], [THE WIND IS THE ROUND'S]
- A round's air is set at its start; the sky changes only at a hole's start. [A ROUND'S AIR IS SET AT ITS START], [THE SKY CHANGES ONLY AT A HOLE'S START]
- The forecast says only what weather.js decides. [THE FORECAST SAYS ONLY WHAT weather.js DECIDES]
- A ball reads `holeTurf()`, never `settings.turf`. [A WET HOLE IS NEVER WRITTEN INTO settings.turf], [THE GREEN'S SPEED IS READ IN ONE PLACE]
- The weather moves values, never programs; rain is built only for a round that can rain. [The weather moves values, never programs], [Rain is paid for by the deck]
- The renderer reads the wind in one place; the body's sway is one uniform. [THE RENDERER READS THE WIND IN ONE PLACE], [THE BODY'S SWAY IS ONE UNIFORM]

**Shaders and drawing**
- The ground shader is a chain of `.replace()` anchors. [THE GROUND SHADER IS A CHAIN]
- No backticks inside ground.js shader comments. [NO BACKTICKS]
- A drying tint goes through `dryTurf`. [A TINT THAT TAKES BLUE OUT ADDS COLOUR]
- A uniform can be plumbed and dead. [A UNIFORM CAN BE FULLY PLUMBED]
- The carpet's root is the paint; its levers average 1. [THE CARPET'S ROOT IS THE PAINT'S COLOUR], [The carpet's colour levers average 1]
- A carpet look override must be a kind of its own. [A record of nothing but]
- A tile draws only the patches the thinning can show. [A tile draws only the patches the thinning can show]
- No tier builds a far stand; nothing is cleared for the ball. [no tier builds a far stand], [Nothing is cleared, bared or shrunk whole]
- Clamp a blade's varyings before dividing. [A VALUE INTERPOLATED ACROSS A TRIANGLE IS EXTRAPOLATED PAST ITS EDGE]
- On a built course, ground.js reads the baked field, not a hole's shapes. [A BUILT COURSE'S MOWING READS THE BUILT EDGES]
- The playing turf is one hue per landscape (`turfLadder`). [THE PLAYING TURF IS ONE HUE]
- A mowing style is a look; a built course takes its file's. [A MOWING STYLE IS A LOOK]
- A built ground code is one number. [A BUILT GROUND CODE IS ONE NUMBER], [The codes are ground.js's GROUND_CODE]
- A live lamp is room in every lit shader (`lampBudget`). [A LIVE LAMP IS ROOM IN EVERY LIT SHADER]
- A shape cue changes colour, not the normal. [THE TOON RAMP], [THE RAMP IS COLOURED]
- Every turf colour goes through `turfGrade`. RESEARCH *The turf as the landscape paints it*
- At most 16 texture units; the ground's tables are one texture. [ONE TEXTURE FOR EVERY TABLE], [HOLE_ATLAS], [THE SURFACE FIELD]
- A turned green asks `greenPoint` / `greenOffset`. [A GREEN TURNED TO ITS APPROACH]
- `groundPaint` is called twice, no more. [`groundPaint` IS CALLED TWICE]
- Shaders compile before play, against the target drawn into. [Shaders are compiled before play]
- Every program is drawn once behind the loading screen. [EVERY PROGRAM IS DRAWN ONCE BEHIND THE LOADING SCREEN], [AN OFF-SCREEN PASS IS DRAWN ON ITS FIRST FRAME]
- A second render redraws every shadow map. [A SECOND RENDER REDRAWS EVERY SHADOW MAP]
- The god rays are warmed; the banks are not in their mask. [THE GOD RAYS ARE WARMED], [THE PAINTED BANKS ARE NOT IN THE MASK]
- The sky is drawn after everything solid. [THE SKY IS DRAWN AFTER EVERYTHING SOLID]
- The cloud banks are one texture; their shade and the dome share one frame. [THE CLOUD BANKS ARE ONE TEXTURE, ONE PROGRAM, THEIR OWN SUN], [THE BANKS' SHADE AND THE DOME SHARE ONE FRAME]
- The evening fill rises in the colour (`hemiSky`). [THE EVENING FILL RISES IN THE COLOUR]
- Painted crowns: no shadow map, no thinned twin; `CROWN_SHADOW_CODE` stays true; the crown glow is in every crown's program. [A PAINTED CROWN], [A PAINTED CROWN'S PROGRAM HAS NO SHADOW CODE], [THE CROWN GLOW IS IN EVERY PAINTED CROWN'S PROGRAM]
- Lit greens and far shadows splice the lights chunk. [GREENS STAY LIT: FOUR SWITCHES], [THE GROUND'S OWN COPY OF THE LIGHTS CHUNK], [FAR SHADOWS (STEP B4)], [PAST 100 M, STEEP GROUND TAKES NO SUN SHADOW], [`lights_fragment_begin` carries the dark-point-light test]
- A moving InstancedMesh sets `userData.noCull`. [ANYTHING INSTANCED THAT MOVES]
- The cull draws a mesh only so far. [A MESH CAN BE DRAWN ONLY SO FAR]
- A tree has three versions. [A TREE HAS THREE VERSIONS]
- An instance's red carries its dissolve. [AN INSTANCE'S RED CARRIES ITS DISSOLVE]
- The play camera clears what is in its way (`userData.cullHidden`). [THE PLAY CAMERA CLEARS WHAT IS IN ITS WAY]
- Graphics tiers never touch a played surface. [GRAPHICS TIERS MAY NOT TOUCH]
- A phone starts on the Phone tier; use `lightTier()`. [THE PHONE TIER]
- The drawn ground is not the ground; pick along `world.height`. [THE DRAWN GROUND IS NOT THE GROUND]
- A world piece is one draw; the fountain moves, so it is not a model. [A WORLD PIECE IS ONE DRAW, NOT ONE PER PART], [THE FOUNTAIN MOVES, SO IT IS NOT A MODEL]
- A look is never a new shader. [A LOOK IS NEVER A NEW SHADER]
- `T` is three.js: no local `T`, never pass `T` on. [`T` is three.js], [Never hand `T` itself on as a value]
- PMREM generators are kept (`pmremFor`). [THE PMREM GENERATORS ARE KEPT]
- No test loads renderer.js; open the game. [A TEST SUITE CANNOT SEE]
- Slow frames every 200 ms are the machine. [A HITCH THAT COMES EVERY 200 MS]
- A light is not a child of something that hides. [IT IS NOT A CHILD OF THE BALL]
- Flags may be drawn larger far away; the ball hits the real stick. [FLAGSTICKS STAY VISIBLE FROM ANYWHERE]
- A shadow's normal offset goes with its texel. [A SHADOW'S NORMAL OFFSET GOES WITH ITS TEXEL], [ONLY A CROWN OF MANY SPRAYS]
- The far cascades are redrawn less often (`cascadeForce`). [THE FAR CASCADES ARE REDRAWN LESS OFTEN]
- An uncapped profile shows stalls 60 fps may not. [AN UNCAPPED PROFILE SHOWS STALLS]
- The maps share one ground. [THE MAPS SHARE ONE GROUND], [Relief on the maps]
- A camera that means "down the hole" asks the hole. [A CAMERA THAT MEANS "DOWN THE HOLE" ASKS THE HOLE]
- Follow the flight is the default; the putt camera eases in, then rests. [FOLLOW THE FLIGHT IS THE DEFAULT AGAIN]
- A hole's introduction never gates a shot. [A NEW HOLE IS INTRODUCED, AND A SHOT IS NEVER LOST OR DELAYED BY IT]
- Moments: [THE SHOT'S MOMENTS HAVE THEIR OWN WALK], [THE CUP'S GREEN IS NOT A LANDING], [THE PELT IS ONE OPAQUE LIT PROGRAM], [THE STICK SHAKES IN ITS POLE AND CLOTH, NOT ITS GROUP], [MARKS GO WITH THE GROUP], [A MARK IS ITS SHOT]

**Interface and state**
- The splash lives in `index.html`. [THE SPLASH LIVES]
- An unset clock hour reads as midnight (`roundHour`). [The menu borrows the clock]
- `appMode` changes only through `setMode`. [Application modes]
- A saved graphics record beats a new default; build a slider with `slider()`. [A SAVED GRAPHICS RECORD], [BUILD A SLIDER]
- One thrown error in a panel kills every handler below it. [One thrown error in a panel]
- `main.js` DOM paths are smoke's, not the tests'. [`main.js` DOM paths]
- The graphics can be taken away. [THE GRAPHICS CAN BE TAKEN AWAY]
- XP is a keyed ledger. [XP is a ledger, not a running count]
- `armed` is per turn. [`armed` is per turn]
- Taps are judged on their own time, in the game and the harness. [A Swing Meter tap is judged on its own time], [A harness tap that has to land]
- Escape closes what is in front first. [Escape closes what is in front]
- Anything that writes a score wraps itself for the banner. [THE HOLE-OUT BANNER WATCHES THE CARD]
- The frame loop writes only what changed. [THE FRAME LOOP WRITES TO THE PAGE ONLY WHAT CHANGED]
- A console full of errors is evidence. [A CONSOLE FULL OF ERRORS]
- The studio bar rides above an open panel; its windows are the menu's sheets. [THE STUDIO BAR RIDES ABOVE], [THE STUDIO'S WINDOWS ARE THE MENU'S SHEETS]
- The shot panel is read at the flight's clock. [READ AT THE FLIGHT'S CLOCK], [REPLACES THE GRID ONLY]
- The shot line moves between two homes; "phone" comes from `--phone`. [back inside the play window], [Where an unmoved tile sits]
- The bridge's club codes come from `CLUB_KINDS`. [passes on every club a bag can hold]
- The sheets are outside #app. [THE SHEETS ARE OUTSIDE #app]
- The round screen's foot. [THE FOOT, COMPACTED], [the row is a grid whose FIRST column]
- A nowrap line's parent needs `min-width:0`. [The main menu's one column is the screen's width]
- The shot controls are `display:contents`. [THE SHOT CONTROLS ARE `display:contents`]
- Square boxes since 28 October 2026. [SQUARE, NOT SLANTED]
- Kit classes are `uk-`; the canvas scales by `drawn / zoom`. [A SHORT SHARED CLASS NAME], [The canvas and the Text size]
- Yellow is chosen, white is the cursor. [ONE LOOK FOR CHOSEN, ONE FOR THE CURSOR]
- Menu motion: no transform on #drawer. [MOTION IN THE MENUS], [A HIGHLIGHTED BOX'S GRADIENT ENDS ON]
- Hidden was not unused. [Hidden was not unused]
- A computer golfer's turn goes through `takeShot`, thought in steps. [A COMPUTER GOLFER'S TURN GOES THROUGH takeShot], [THE PLAN IS THOUGHT IN STEPS]

**Rounds, challenges and saving**
- The order of play is a choice. [THE ORDER OF PLAY IS A CHOICE]
- The range is a hole; its greens are a list. [The range is a hole], [THE RANGE'S GREENS ARE A LIST]
- A meter skin is colours only. [Frames, meter skins and flourishes]
- A practice challenge is not a round. [A practice challenge is not a round]
- Rounds with a goal are real rounds. [Rounds with a goal are real rounds]
- The course of the week is the date; a new course starts as `STARTING_COURSE`; defaults never move. [The course of the week is the date], [The starting course is not the defaults]
- A pool row is never edited once shipped. [The challenge of the week is the date]
- A week's best is two shapes: read it through `weeklyScore`. [A WEEK'S BEST IS TWO SHAPES]
- A friend's challenge plays only on the same version. [A friend's challenge is the version]
- One slot, two libraries. [Saving: one slot, two libraries]
- A hole nobody scored is a gap. [A HOLE NOBODY SCORED IS A GAP]
- The bag is the golfer's. [THE BAG IS THE GOLFER'S]
- Players are matched by seat. [Removing a golfer], [A colour per golfer]
- A ball in trouble waits until relief is taken. [Penalty relief]
- Skins are worked from the card. [Skins is a round format]
- No club sound with a monitor; never schedule a sound in the past. [WHEN THE GAME MAKES A SOUND]
- Online seats change only at the next tee. [Seats change only at the next tee]

**The builder and built courses**
- A built course is a world from a file; only `BUILT_VERSION` moves it. [A BUILT COURSE IS A WORLD FROM A FILE]
- A built course stands at its real height. COURSE_BUILDER *Built courses at their real height*
- A player's ZIP is never read whole. [A player's ZIP is never read whole]
- The layers stack in the game's field order. [The builder's layers stack in the game's own field order]
- 3DEP's Entwine copy is Web Mercator. [3DEP's Entwine copy is in Web Mercator]
- Door 2's course is the trace plus the 3D editor's changes. [Door 2 makes its course from the trace AND]
- The builder's card is the game's card. [The builder's card is the game's card]
- A download is kept and found by its name. [A download is kept, and found again, by its name]
- Door 2 reads a real place relative to itself. [Door 2 reads a real place relative to itself]
- A course file's builder section stays last. [A course file's builder section]

**Packaging and the outside world**
- The built page makes no network requests but Play online's, only in a room. [A hosted copy installs], [ONLINE: THE HOST IS THE REFEREE]
- The relay's address is built in. [The relay is built in]
- Nothing may lean on `crypto.subtle` alone. [NOTHING A PLAYER DOES MAY LEAN ON `crypto.subtle` ALONE]
- The built page states its versions. [THE BUILT PAGE STATES ITS VERSIONS]
- The packager ships only tracked files. [Start and build]

## Where else to look

- **docs/README.md** -- which document answers which question.
- **TODO.md** -- open work, read whole; **DONE.md** -- what was built, searched.
- **history/** -- finished branches' journals; `docs/*.md` searches miss them.
- **IDEAS.md** -- only when looking for something new.
- **TESTING.md**, **RESEARCH.md**, **PROCEDURAL_GENERATION.md**, **PLAYING.md** -- tests, numbers, the generator's why, the player's view.
