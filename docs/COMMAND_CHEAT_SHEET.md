# Command cheat sheet

Every build and run command in the repository, grouped by what you would be
doing. All of them run from the repository root. The reasoning behind each
one lives in [CONTRIBUTING.md](../CONTRIBUTING.md), [AGENTS.md](../AGENTS.md)
and [INSTALLATION.md](INSTALLATION.md); this page is only the list.

The ones you will use most: `npm run dev` while working, `npm test` and
`npm run smoke` before committing, and `npm run release` for the downloads.
The website has its own repository and its own commands.

## Day to day

| Command | What it does |
| --- | --- |
| `npm ci` | Installs dependencies (first time, or after `package.json` changes) |
| `npm run dev` | Live dev server at http://127.0.0.1:5173, reloads as you edit |
| `npm run build` | Builds the game into `dist/index.html` (the single file), Fairway Course Builder into `dist/builder.html`, plus `dist/fairway-bridge.mjs` |
| `node tools/built-compare.mjs --file <course.fairway> --dem <dem.tif> --osm <osm.json> --scorecard <card.json>` | Measures a real course's saved file (door 2) against a bare-earth DEM, OpenStreetMap's outlines and the club's card, and plays a test round |
| `node tools/builder-smoke.mjs` | Drives the built course builder (`dist/builder.html`) by file:// in a real browser; fails on any error or network request. `--only <journey>`, `--list`. Uses the graphics card (docs/COURSE_BUILDER.md) |
| `npm run preview` | Serves the built `dist/` locally to check the real build |

## Checking it works

| Command | What it does | Time |
| --- | --- | --- |
| `npm test` | All regression tests (physics, generation, scoring), longest files first | ~3.5 min |
| `npm run test:changed` | Only the test files a change since the last commit can reach (`node tools/test.mjs --changed main`: since main) | seconds to minutes |
| `npm run test:fast` | The 81 test files that build no course (rules, ball, scoring, saves) | ~2 s |
| `npm run test:times` | The whole suite, then stores each file's time for the ordering | ~3.5 min |
| `npm run smoke` | Builds, then plays the built game in a real browser at nine screen sizes; fails on any error | ~24 min (4 December 2026, 51 journeys) |
| `node tools/smoke.mjs --only endless-round` | One smoke journey, against the current build | |
| `node tools/smoke.mjs --only no-late-shaders --file bench/ab/<copy>/index.html` | No shader built after the loading screen, on a frozen copy: hole 1's whole introduction (its sweep and settle), the first shot, a full turn, part 1's moments, then part 2's (a landing on fairway, rough and green found by Sim drop's reading, a divot, a pitch mark, `lab.layMarks(12)` and `cup-drop`); a kind the build lacks is a note, not a failure | ~1 min |
| `node tools/smoke.mjs --only no-late-shaders --tier low` (or `phone`, `medium`, `high`) | The same shader check on another graphics tier, chosen as `frame-ab.mjs --tier` chooses it (the saved graphics' quality; `phone` is kept from a save on any machine). Default Ultra; no other journey reads `--tier` | ~1 min |
| `node tools/smoke-shards.mjs` | Every smoke journey, three smoke processes side by side (`--shards 4` for four; `--file` as smoke's), then any failed journey once more alone. Refuses while a game is on the card. Does not build: run `npm run build` first | ~12.5 min |
| `node tools/smoke.mjs --only online-again --guest-browser webkit` | An online journey with the guests in WebKit (Safari's engine); `--browser webkit` puts the host there. `npx playwright install webkit` once | |
| `node tools/smoke.mjs --list` / `--headed` | Lists the journeys / runs them in a visible window | |
| `node tools/smoke.mjs --only flyover` | Piece 5, part 4: the Tools tab's Hole flyover, the sweep alone (since 17 December 2026), seen ending by itself with the camera back at the ball (`lab.flyoverState`); started again, a swing refused while it flies, Escape back to the ball and a shot. Skipped, and said so, on a build without the hook; GPU only | ~1 min |
| `node tools/ui-audit.mjs` | Every screen at sixteen sizes, checked for layout bugs (overlaps, cut-off text, off-centre, two highlights, small targets, contrast, small text); pictures and a report in `bench/shots/ui-audit/<out>/`. Needs the capture build (`node tools/capture/build-hooked.mjs`); `--quick` five sizes (a round of fixes), `--sizes`, `--screens`, `--jobs` (sizes side by side, default 4), `--game`, `--out`, `--list`; a contact sheet per screen in `sheets/`. Uses the graphics card | ~14 min all, ~5 quick |
| `node tools/ui-motion-check.mjs` / `ui-motion-frames.mjs` | The menus' animations: lengths, cheap properties, interrupted ends whole, nothing under reduced motion / each stopped at six moments and pictured | ~1 min |
| `node tools/capture/ui-polish-showcase.mjs` | The 1.0 polish's before-and-after page for the owner, from the audit's pictures (local) | seconds |
| `node tools/ui-pad-check.mjs [--only 390x844] [--game f]` | A pretend controller at six sizes: the d-pad through the menus and the pause list, A into a round, B and Start | ~3 min |
| `node tools/ui-movable-check.mjs [--only 390x844]` | The map and the shot numbers dragged in a round at six sizes: they move, stay on screen, and a double click puts them back | ~2 min |
| `node tools/ui-flows.mjs [--game f] [--paths before|after]` | Presses from the main menu into each mode, by mouse and by keys (the game's own focus rule); fails a path the keys cannot finish | ~2 min |
| `node tools/biome-fingerprint.mjs --check` | Did course generation change for the same seed? If yes, `GENERATOR_VERSION` needs a bump | ~30 s |

The first time, `npx playwright install chromium` fetches the browser the
smoke test and the profiler drive; `npm ci` does not.

## Measuring

| Command | What it does |
| --- | --- |
| `node tools/bench.mjs --tier quick` | Course-generation measurements, fast (~7 s) |
| `node tools/bench.mjs --tier full --since` | Full run (~30 s), compared with the saved baseline |
| `node tools/bench.mjs --set blindTees=50` | Same, with one setting changed |
| `node tools/bench.mjs --tier full --save` | Stores a run as the new baseline |
| `npm run profile` | Graphics frame cost, full sweep (~10 min; ask first, per AGENTS.md) |
| `node tools/profile.mjs --only tiers --since` | One group (~1 min), compared with the baseline |
| `npm run gpu` | Reports what graphics card the browser sees |
| `node tools/ball-bench.mjs` | **The ball against real measurements**: 148 checks in a second, each naming its source (flight, firm-green landings, club run-outs, spin, chips, fairway, Stimp, putts, break, the hole, slopes). `--only greens,cup`, `--list`, `--json out.json`, `--set green.mu=.55,.45,.4` (try a constant without writing it), `--shot 120,16.3,7097` or `--land 22,51,9100[,surface[,slope%]]` (one shot hop by hop on each firmness), `--stimp 12`. Exits 1 on any failure. docs/BALL_PHYSICS.md |
| `node tools/meter-landings.mjs [--sweep] [--stimp 12]` | **What the Swing Meter's shots do when they land**: every club hit at a green, at stock spin and with spin added, on soft, medium and firm, and out of the rough; `--sweep` finds the furthest any stock-spin shot comes back. A few seconds; the table in docs/BALL_PHYSICS.md, *The strike*, is its output |
| `node tools/ball-paths.mjs [--against path/to/other/src/physics.js] > paths.html` | Pictures (SVG, processor only) of a ball from its pitch mark to rest: a drive, a 7 iron, a spun wedge and a chip, this checkout's ball against another's when asked |
| `node tools/flight-fit.mjs [--fit]` | The air model against the published flights (`tools/flight-targets.mjs`: TrackMan's normalised 6 iron, its driver chart, the 2023 tour averages) and, when present, the owner's GC3 and R50 sessions (`docs/sources/private/`), with their sideways finish beside the model's; `--fit` searches for better `AERO` constants and prints them; `--keys`, `--driver N`, `--hang W`, `--land W`, `--set k=v` |
| `node tools/landing-report/charts.mjs` / `clips.mjs` | Redraws the ball-landing report's charts and before/after clips (clips need two capture builds; see the file) |
| `node tools/landing-report/approach-plan.mjs` then `approach-clips.mjs`, `approach-page.mjs` | Plans, films and pages the fifteen chipping and approach clips (needs the capture build: `node tools/capture/build-hooked.mjs`) |
| `node tools/landing-report/shotmaking-plan.mjs` then `shotmaking-clips.mjs`, `shotmaking-page.mjs` | The same for the six shot-making clips; the plan prints what each shot did before anything is filmed |
| `node tools/landing-report/spin-plan.mjs` then `spin-clips.mjs`, `spin-page.mjs` | The spin-back report: a wedge across launch spin and green firmness on a flat green, measured and filmed for each version of the physics named in `SPIN_BUILDS`, rows picked with `SPIN_ROWS` (wedge, steep, 7 iron, pitch, driver into a fairway), output folder `SPIN_OUT` (see the file); about 20 s of High-tier rendering per clip |

## Launch-monitor bridge (from source)

| Command | What it does |
| --- | --- |
| `npm run bridge` | Runs the bridge from source (TCP 1921 for the monitor, HTTP 1922 for the game) |
| `npm run bridge:debug` | Same, printing every message in and out |

Environment settings it reads: `FAIRWAY_TCP_PORT`, `FAIRWAY_HTTP_PORT`,
`FAIRWAY_HTTP_HOST=all` (open it to phones on your Wi-Fi), `FAIRWAY_LOG=debug`,
`FAIRWAY_HTML` (which game file to serve).

## Releases

| Command | What it does |
| --- | --- |
| `npm run server` | Compiles `run_fairway_server` for Windows, both kinds of Mac, and Linux into `release/server/` |
| `npm run release` | Builds the game and the four servers, then packages all five zips plus checksums into `release/` (needs Python 3) |
| `gh auth status` | Says whether the GitHub CLI is signed in; `gh auth login` signs it in (once per machine, by the owner) |
| `gh release create v0.5 release/Fairway-*.zip release/RELEASE_SHA256.txt --target main --title "Fairway 0.5 (beta)" --notes-file docs/releases/v0.5.md` | Publishes a release with the zips, which the website's Download buttons then serve. **Only when the owner asks**, from `main`, with the version they name; never `--prerelease` (AGENTS.md, *Pushing to GitHub*) |
| `gh release list` | The releases published so far |
| `node docs/studies/timeline/build.mjs` | **After every release** (AGENTS.md): rebuilds the *Fairway over time* page from the release notes and the pictures in `docs/studies/timeline/` (local, not committed). First copy in screenshots of what the release changed and give each a row in `TIMELINE.md` there, which lists the steps; then update the page. `--shot` also saves a picture of the page to look at. Opens one headless browser with the graphics card off, only when a picture lacks its small copy |
| `node tools/github-protect.mjs` | Puts the repository's safety settings in place (protected `main`, reviewed pull requests, permanent release tags, secret scanning) and lists any still waiting. **Run again the minute the repository goes public**; safe to run any time |

## Pictures and clips of the game

Saved under `bench/shots/media/` (not committed), or wherever `MEDIA_OUT` points. Heavy on the graphics card: one command at a time while the owner games (AGENTS.md). **docs/CAPTURE.md** has the whole story (quality, batches, traps).

| Command | What it does |
| --- | --- |
| `node tools/capture/build-hooked.mjs` | Builds a copy of the game with the hooks the capture scripts need (required before the scripts below): `__view`, `__takeShot`, `__play`, and `__lastShot()` (the last shot's record; its `result.leafHits` and `contacts` say what the ball met). `SWAP="src/physics.js=<file>"` builds it with another version of a source file, for a before/after without editing src/ |
| `node tools/capture/times.mjs [landscape…]` | Every landscape at morning, noon, golden hour and floodlit night, no interface, each on its own seed, hole and view from `tools/capture/media-set.mjs`: 4K PNG masters (drawn at 7680x4320) and 3840, 2560 and 960 JPEGs (`-3840.jpg`, `.jpg`, `-thumb.jpg`). `MEDIA_OUT=bench/shots/media-10` puts a retake beside the old set |
| `node tools/capture/screens.mjs [screen…]` | The 1.0 interface, screen by screen, at 4K (Ultra checked in the page), the round screens on different landscapes (`media-set.mjs` `SCREEN_COURSES`); also `draw-layout`, `hole-intro`, `flyover` and the shot's moments `moment-splash`, `moment-sand`, `moment-divot` |
| `node tools/capture/clips.mjs <clip>` | One clip (one a command), recorded frame by frame at 3840x2160 and 60 fps: an 80 Mbit/s MP4 master, the website's 4K WebM (24 Mbit/s; `WEB4K_MBIT=32` for another rate) and 1080p WebM, posters, each file checked to play. `--list` names the nine feature clips; `MEDIA_OUT=bench/shots/media-11 node tools/capture/clips.mjs bunker-shot --preview` is a 1280x720, 30 fps look first (about a minute); `... iron-divot --seed BIRCH --hole 3 --when 8.4 --preview` tries a feature clip on another seed, hole or light (a time or an hour; the file is named for the try) |
| `node tools/capture/clips.mjs --landscapes [landscape…]` | The landscape flights, one 9 s sweep of the hole for each `media-set.mjs` landscape on its own seed (all fifteen when none is named). `--landscapes mountain --when afternoon --hole 1 --preview` tries another light or hole first |
| `node tools/capture/clips.mjs --probe <file…>` / `--bitrates` then `--compare` | Reads a clip back from the file itself (size, frame rate, frames; no ffprobe here); the 4K web copy at 16, 24 and 32 Mbit/s beside the master, then PSNR and side-by-side crops |
| `node tools/capture/gifs.mjs <clip.mp4> <start s> <length s> [--out f.gif] [--looks 3] [--crop x,y,w,h]` | A short looping gif from a clip (800 wide, 20 fps by default), e.g. `gifs.mjs bench/shots/media-10/video/master/bunker-shot.mp4 0.4 3.5 --out bench/shots/media-10/gifs/bunker-shot.gif --looks 3`. Processor only |
| `node tools/capture/angles.mjs <biome> <seed[,seed…]> [holes\|auto]` | Small test pictures from many views (`--views a,b`), for choosing a camera: the generator's three best holes of each seed by default, a contact sheet a seed; `--scout <landscape…>` checks `media-set.mjs`'s picks at the four times (a sheet under `scout/`) |
| `node tools/capture/showcase.mjs <biome> <seed> [holes]` | A one-page showcase of a landscape for the owner (`docs/reports/<biome>-showcase.html`, local): holes at noon and golden hour, the coast, a close look at its ground, an overview, its 4K stills and Blender sheet if made, and any page error seen while capturing |
| `node tools/capture/biome-shots.mjs take` / `encode` | The landscape pictures on the cards: candidates at Ultra, then the picks as WebP into `src/shots/` (docs/CAPTURE.md) |
| `node tools/capture/moments.mjs --build <index.html> [--name after] [--clips]` | **The shot's moments in pictures** (piece 5, part 1): on redwood, seed overhaul, hole 1 (a greenside bunker and a pond in play), strips of the sand blast, a landing in sand and the splash fired through `lab.moment` from close and from far (on the line of play, up to 120 m back, nearer until it sees the spot; the distance in the name), the splash and blast again at floodlit night and in the dawn mist, and a real bunker shot and a real tee shot into the pond played on the swing pad. No capture build needed: runs on `dist/index.html` or any frozen copy (one without `lab.moment` gives the "before"). Writes `bench/shots/p5-part1/<name>/`, prints a table. `--clips` adds a 5 s clip of each real shot (1280x720 WebM). About 4 minutes; 6 with clips |
| `node tools/capture/moments.mjs --build <index.html> --name <n> --out bench/shots/p5-part2/<n> --only turf,turf-real,marks` | **Piece 5, part 2 in pictures**: the landing puff (`turf-land`) on fairway, rough, green and pine straw, close and far; the divot to 3 s; a real 7 iron (the strike), a wedge onto the green and one onto the fairway (the landing); the pitch mark (part 2b: to 5 s, a ball on and beside it, gone after the next tee); and `cup-drop` (the flagstick shaking, a frame every 0.05 s for 1 s from 3 m). A kind the build lacks is one line, skipped. Docs: CAPTURE.md, *The shot's moments, part 2* |
| `node tools/capture/moments.mjs --build <index.html> --name <n> --out bench/shots/p5-part2/<n> --only cup [--cups putt-6m]` | **The cup as it is**: holed putts from 1.5 m and 6 m and a chip with the stick in, from the game's camera with the interface on, struck again with the aim pad until they drop; a strip 0.4 s before to 1.6 s after the drop, frames to 12.5 s after, and a timeline of the banner, the card and the next tee. The chip is kept at the first try that meets the stick (`-chip-struck-stick-`, `-chip-holed-stick-in-`: 0.3 s before the contact to 2.5 s after, every frame in `-every/`, the shake and the sway table in the JSON), which needs a capture build to read (next line); on `dist/` only a holed chip counts. A failed cup shot is noted and the run goes on; NOT FOUND is printed last and the exit fails. About 5 to 10 minutes |
| `node tools/capture/moments.mjs --build bench/shots/dist-exp/index.html --name after --out bench/shots/p5-part2d/after --hole 1 --only cup --cups putt-5m,putt-1.5m,putt-5m-miss --clips`, then the same with `--build <a SWAP capture build of the old camera> --name before --putts-from bench/shots/p5-part2d/after/moments-after-cup.json` | **The putt camera before beside after** (piece 5, part 2d): a 5 m putt truly on the green, a 1.5 m putt and a 5 m miss, from the game's own camera; THE PUTT CAMERA TABLE printed on a capture build; the second run strikes the very same putts again. `--cups putt-5m-long` (with `--long-reach 9`) is a putt that runs well past the cup, for the look that follows a ball rolling away. Docs: CAPTURE.md, *The putt camera* |
| `node tools/capture/build-hooked.mjs` then `node tools/capture/moments.mjs --build bench/shots/dist-exp/index.html --name after --out bench/shots/p5-part2/after --only cup --cups chip-stick-in` | **The chip that meets the flagstick**, on a capture build (the game plus `__lastShot`, `__view`, `__takeShot`): struck with exact launch numbers, the speed and line bisected, the flight's contacts and the stick's shake read, and the sway table printed (the stick's top less its foot on screen every 0.05 s, the camera's own share beside it, reversals counted once the camera is still); `--clips` adds a clip of the same chip from the game's own camera; `--chip-by pad` plays it on the swing pad instead. Docs: CAPTURE.md, *The chip is for the stick* |
| `node tools/capture/moments.mjs --build <index.html> --out <dir> --only far` | Only part 1's far strips (sand blast, splash) |
| `node tools/capture/intro.mjs [--build dist/index.html] [--biome redwood --seed overhaul] [--holes 1,4] [--clips] [--phone]`; `... --skip-check` | **A hole's introduction in pictures** (piece 5, part 3): for hole 1, the first par 3 and the sharpest dogleg (or `--holes`), stills at 0, 0.25, 0.5, 0.75 and 1 of the sweep and the address view after it, a strip, and a JSON of each still's eye, height and distance to the pin; `--clips` the whole introduction as a WebM, `--phone` the at-0.5 still upright and sideways; `--skip-check` times a key 1 s in to the card gone. Out `bench/shots/p5-part3/`; docs/CAPTURE.md, *The hole introduction* |
| `node tools/capture/menu-pass.mjs [--build dist/index.html] [--only menu\|flyover] [--biome redwood --seed overhaul] [--holes 1] [--clips] [--phone]`; `--help` | **The menu's pass and the Flyover in pictures** (piece 5, part 4): the main menu's camera frozen at 0, 0.25, 0.5, 0.75 and 1 of its pass and on the old circle, a strip; the Flyover 0.5 s into the sweep, at a quarter, half and three quarters of it and at its end, a strip; a JSON of each still's state, height and trees. `--clips` the menu's loop through its fade, its first 12 s, and the Flyover's sweep and the 4 s back to the ball from the Tools tab's Hole flyover; `--phone` the menu at 0.5 upright and sideways. The menu's hole is grown on `--biome` and `--seed` (`lab.menuBackdrop`). Out `bench/shots/p5-part4/`; docs/CAPTURE.md, *The menu's pass and the Flyover* |
| `node tools/capture/contact-sheet.mjs <folder>` / `frame-grab.mjs <video> <s>` | One image of a whole set; one frame of a clip |
| `node tools/capture/motion.mjs <video.webm> [74-130]` | How much a clip's camera shakes, measured from its frames (CPU only); under about 0.012 is smooth |
| `node tools/capture/gallery.mjs` / `features.mjs [name…]` | The 0.x website's pictures (superseded by times and screens) |

## Sounds

| Command | What it does |
| --- | --- |
| `node tools/sound-lab/build.mjs` | Writes the listening report, `docs/reports/sounds/index.html`, and the water options, `water.html` beside it (local): every sound with takes, sliders and a notes box; opens straight from the file. Also `chiptune.html`: the 1.0 interface's chiptune, family C, for signing off |
| `node tools/sound-lab/check.mjs [--seconds 60]` | Renders every sound offline in a headless browser and prints peak and average level, length, event and bird-song counts for every strike, landing, score sting and ambience; fails on a silent, broken or NaN sound, or if two birds ever sing at once. A long `--seconds` takes minutes |

## Art assets (rarely needed)

| Command | What it does |
| --- | --- |
| `npm run assets` | Rebuilds the asset contact sheet from `vendor/` |
| `npm run blender -- <pack> [--render]` | Rebuilds a Blender-built model pack (`tools/blender/<pack>.py`, e.g. `cartoon_lakeshore`) into `vendor/blender-<pack>/`; `--render` adds a contact sheet in `bench/shots/blender/`. Needs Blender installed. Then `node tools/build-meshes.mjs`. docs/BLENDER_ASSETS.md |
| `node tools/build-meshes.mjs` | Ingests every picked model in `vendor/` into `src/asset-meshes.js` |
| `node tools/mid-cells.mjs` | Writes `src/mid-cells.js`: the grid each tree's middle version (High and Ultra) is made on, the coarsest that keeps its outline. Run after a model changes or a tier's `midTrees` does; `--check` says if it is out of date (a test runs that), `--list` what each model got |
| `node tools/gpu-gate.mjs [seconds]` | Says what the graphics card is really doing (each program's share by Windows' counters, beside nvidia-smi's misleading idle figure) and whether a run may start; and, since 29 November 2026, the memory: RAM free, the commit left, and whether there is room for a job, for a job in its lightest form only (one test file, one build, one smoke journey, one capture), or for none |
| `node tools/gpu-watch.mjs` | Reads the graphics card once a second and writes each reading to `bench/ab/gpu-watch.csv` at once (power state, clock, watts, link speed, temperature), until stopped. After the card has been lost and the machine restarted, `node tools/gpu-watch.mjs --last 40` shows what it was doing at the end |
| `node tools/frame-sweep.mjs --goal <goal> --a <old build> --b dist/index.html` | Compares two builds on every landscape, High and Ultra, one run after another through the gate, and prints a table (`--table` prints it again from the saved runs). `work` is card time at full clock, the figure to compare: this card slows its clock for a lighter frame, so raw card time can read slower for less work. A load of either build runs card-bound or held up on the processor's side, at up to twice the frame, so give it `--rounds 4` and read frame-ab's *best load* line. `--paced` holds the page at the display's 60 a second and adds the main thread's work a frame for each build: the fair way to compare the processor's side, since uncapped a build that asks less of the card can flip into the held mode and read slower. No ration of runs a goal unless `--cap <n>` is given; a failed run prints the gate's or frame-ab's own error. `--hour golden` (or a decimal hour) runs every landscape at that hour, frame-ab's `--hour` below. About two and a half minutes a landscape and tier |
| `node tools/frame-ab.mjs --goal fairway-1-0-p2 --cap 1000 --util 30 --temp 75 --rest 1 --a bench/ab/2-before/index.html --b dist/index.html --biome parkland --tier medium --rounds 4 --spots tee1,tee5,tee9,sun --hour golden --label <name>` | Piece 2 of the 1.0 work against 0.9.25 (`bench/ab/2-before/`, local) at golden hour: the round's clock set and frozen through the player's own Time popover, so any build takes it. `--hour` takes a decimal hour (18.5) or a time of day (dawn, morning, noon, afternoon, golden, sunset, dusk, twilight, late-twilight, night: a sun height, so each landscape's own clock; `dusk` is about 1.93 degrees under, docs/CAPTURE.md); not with the menu spots. The hour is in the saved JSON and the card's log. Read the *best load* line. With the card free only |
| `node tools/frame-ab.mjs --goal <goal> --a bench/ab/5-before/index.html --b dist/index.html --moment splash --rounds 4 --spots tee1,tee5,play1 --label <name>` | Piece 5, part 1: the frames timed with a shot's moment on screen (`sand-blast`, `sand-land` or `splash`), fired through `lab.moment` 15 m in front of the camera (12 m past the ball on a play spot) and again every 1.2 s. Tee and play spots only. A build without `lab.moment` is measured with nothing fired, and the report's `moment` line for that build says so; a build with it whose every firing drew nothing stops the run. Without `--moment`, unchanged. With the card free only |
| `... --moment turf-land` / `--moment divot` / `--marks 40` | Piece 5, part 2: the landing puff or the divot (aimed at the pin) the same way; the ground each firing found is in the `moment` line. A build whose hook answers null for every firing of these is timed with nothing fired and says so. `--marks N` calls `lab.layMarks(N)` once before timing at each spot (a build without it: none laid, said so) |
| `node tools/frame-ab.mjs --goal <goal> --a bench/ab/5-p2d/index.html --b <part 3 build> --biome parkland --tier ultra --rounds 3 --spots tee1,tee5,tee9 --intro 0.5 --frames 400 --label <name>` | Piece 5, part 3: tee spots timed inside the hole's introduction, frozen at that share of the sweep with its card up (`lab.intro`); a build without it gets the free camera at the same eye and look, read first from the build that has it. The label gains `-intro<at>`. Tee spots only; not on a phone-shaped `--device` (use `--tier phone`). Runs without `--intro` are unchanged (docs/CAPTURE.md, *The hole introduction*). With the card free only |
| `node tools/frame-ab.mjs --goal <goal> --a dist/index.html --b dist/index.html --spots menu --menu-a circle:0 --menu-b at:0.5 --rounds 4 --label <name>` | Piece 5, part 4: the main menu alone, the old turning circle (A) against the new pass (B) on ONE build, through `lab.menuPass`. On a build with the hook every menu spot (`menu`, `lobby`, `courses`, `studio`) is timed with the pass frozen, at 0.5 unless `--menu-a`/`--menu-b` say `at:<0 to 1>` or `circle:<degrees>`; never in the fade, the eye held still over the timed frames, eye and look in the results. A spec for a build without the hook is an error; without one it is timed on its own moving camera, as before. The label gains `-menuA-<spec>-menuB-<spec>`. One place against one says little; take several each. With the card free only |
| `node tools/frame-ab.mjs --goal <goal> --a dist/index.html --biome redwood --seed overhaul --spots tee1,showsweep --tier ultra --rounds 3 --label <name>` | Piece 5, part 4: the Hole flyover on hole 1 held still half way along its sweep (all of the Flyover since 17 December 2026; the three places after it are gone), beside the tee. With the card free only |
| `npm run sheet` | Builds the model-gallery page only |
