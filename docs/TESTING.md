# Testing Fairway

What is checked, by what, and what nobody checks but a person. Written 16
October 2026; keep it true when a suite or a smoke journey is added, removed or
changes what it covers.

## Four layers, and what each can see

| Layer | Command | Runs on | What it can see | What it cannot |
| --- | --- | --- | --- | --- |
| **Node tests** | `npm test` (whole suite); `npm run test:changed`, `npm run test:fast` (*Running the Node tests*) | the processor, about 3 1/2 minutes whole; seconds for the fast set | the rules, the ball, the generator, saves -- every pure module | anything `main.js` wires up, anything drawn |
| **Generator checks** | `node tools/biome-fingerprint.mjs --check`, `node tools/bench.mjs --tier quick` (since 10 December 2026 also `node tools/bench.mjs shapes --tier landAll`, with `--set holes=18` for eighteens: greens, bunkers and ponds as generated, readings only, the figures before piece 6's part 4; and `overwater --tier challenge`: the Challenge seeds that host *Over the water*; and `seated --set trees=65`: no plant's drawn foot above its ground; its `surround` metric, on every course with no setting: no tree past the property line inside the property, in water, or more than 5 cm off the ground drawn under it -- the invariants `surroundInside`, `surroundWet` and `surroundOffGround`, which replaced the far woods' `farSeated` on 12 November 2026) | the processor, seconds | whether generated ground moved; course invariants that must be zero | how a course looks |
| **Smoke test** | `npm run smoke` | **the graphics card**, about 24 minutes for all 51 one after another (measured twice on 4 December 2026; it was 5 when there were fewer), about 12.5 with `node tools/smoke-shards.mjs` | the built single file in a real browser: buttons, panels, journeys a player takes, any error or network request | whether it LOOKS right; real phones, real monitors |
| **The owner's own phone** | `node tools/phone-probe.mjs` (AGENTS.md, *A test copy may report back*), port 1923, the owner opens the printed address | **the phone**; nothing on this computer's card | the real device's layout: window, visual viewport and zoom, page width, every element past the screen's sides (8 s and 20 s after load, after a turn or resize, on a tap of the yellow strip), uncaught errors, console errors and warnings, and anything a `--script` file sends (`tools/probe-frames.js`: every frame over 50 ms in a played round, with whose strike came before it and how long before); written to `bench/probe/` (not committed) | anything the owner does not open or do; a pass on one phone says nothing of another |
| **Frame profile** | `npm run profile` | **the graphics card**, minutes at full load | what a frame costs | correctness |
| **Interface audit** | `node tools/ui-audit.mjs` (UI_POLISH.md) | **the graphics card**, about 14 minutes for every screen at sixteen sizes (four side by side), about 5 for `--quick` | every screen's layout at phone to 4K and both Text size ends: overlapping or cut-off text, things off screen or off-centre, two highlights alike, touch targets under 44 px, contrast read from the picture, text under the kit's floor; a picture of each | whether it works (the smoke test's job), whether it is pleasant |
| **Menu motion** | `node tools/ui-motion-check.mjs` (UI_POLISH.md) | **the graphics card**, under a minute | each animation in ui-motion.css runs 100-300 ms on opacity and transforms only, ends whole when interrupted (Esc while arriving, two presses on Next), lets the keys answer at once, and does not run under reduced motion | how it feels |
| **A controller alone** | `node tools/ui-pad-check.mjs` (UI_POLISH.md T2) | **the graphics card**, about three minutes | a pretend standard pad in `navigator.getGamepads`, at six sizes: the d-pad moves the main menu, Play and the pause list; A opens and presses; B closes a sheet with the cursor back on its tile; A alone starts the course of the week; Start pauses and B resumes | a real pad's own quirks (non-standard mappings, stick drift) |
| **The pieces a player moves** | `node tools/ui-movable-check.mjs` (UI_POLISH.md T3) | **the graphics card**, about two minutes | in a round at six sizes, the map (by its header) and the shot numbers (Tab) follow a drag, stop inside the playing area when dragged past it, stay inside when the window shrinks, and go back on a double click; on a phone the map stays in its own place (by design) |  a finger's drag on a real phone |
| **Presses into each mode** | `node tools/ui-flows.mjs` (UI_POLISH.md) | **the graphics card**, about two minutes | from the main menu to a swing ready, per mode: clicks, and arrows plus Enter by the game's own focus rule, actually pressed; a path the keys cannot finish fails | whether the screens look right |
| **Frame comparison** | `node tools/frame-ab.mjs --goal <name>` (two builds, alternately; use `--rounds 4` and its *best load* line: a load of either build runs card-bound or held up on the processor's side, SURROUNDINGS *A load runs in one of two modes*; **on Seaside Links on Ultra and High use `--rounds 8` and read the loads**: on 10 December 2026 five loads left one build without a card-bound load and the line read +28% where eight read +2%, RESEARCH *Part 3's closing measurements*; `--paced` (1 December 2026) leaves the browser's own 60 a second in place and adds the main thread's script and task time a frame for each build -- use it to compare the processor's work, since uncapped a build that asks less of the card can flip into the held mode and read slower, RESEARCH *Seaside High with the rate held at 60*; `--cpuprofile` saves the main thread's time by function; `--chrome "<switch> <switch>"` (8 December 2026) passes browser switches, written without their two dashes, to both builds, and a spot named `tee2~2` times `tee2` again in the same load -- both for asking what sets a load's state, RESEARCH *A load's two states, looked into*; a spot counts only where both builds have a load with the card 90% busy or more; `--season` for a season's costs; `--round '<json>'` (10 December 2026) hands the round's own rules to `lab.course` as its group, for a look drawn only under a rule -- the par 3 tees' markers want `{"players":[{"name":"Bench","team":"A","hand":"RH"}],"mode":"stroke","tee":"blue","shortTees":true}`, which a build from before the rule ignores; `--hour 18.5` or `--hour golden` (3 December 2026) times every spot with the round's clock frozen at that hour, set through the player's own Time popover so it works on any build, the clock read back into the result and the run stopped if it moved (not with the menu spots; `frame-sweep --hour` passes it on); the spot `native` stands the free camera at eye height on the capture's native spot (`tools/capture/native-spot.mjs`: inside the property, native ground 8 m all round, nearest a hole's centre line, looking at the fairway it faces), since the tees show little native ground -- both pages must then be capture builds, `tools/capture/build-hooked.mjs`, as the search reads the world; spots `menu`, `lobby`, `courses`, `studio` measure the menus, and every run reports the wait from start to the main menu, and `page ms`: the browser's whole main-thread time per frame, which the probe's CPU figure misses -- styles, layout, painting, timers), `node tools/frame-variants.mjs` (ideas live in one page); `node tools/frame-round.mjs --goal <name> --a <page> --b <page> --tier <t> --rounds 4` (a round being played, not a spot: every frame for `--seconds` from the first tee, A's group the person alone, B's `--b-cpu` computer golfers out first with every shot watched, the person swinging on the pad on their turns, with Next hole pressed; per-load and best-load lines, the mean of each 30 s, every frame over 50 ms laid against what happened in the second before it and the three longest named; `--cpuprofile` adds the functions inside those three, read on an unminified build, `vite build --minify false`; keep loads to 60 s, since a person alone reaches the green, a cheap view, sooner than three golfers do); `--built <x.fairway>` on frame-ab, frame-variants, frame-look and frame-motion plays a built course from its file, frame-ab's `--scene` lists what the scene holds and `fly1`/`flyhigh` fly the camera; `pond8` (19 December 2026) stands on a pond's bank on Classic Parkland seed FAIRWAY hole 8, where the ground shader's measure of the land round a pond runs (no tee shows it); spots `tee1` to `tee9` (7 December 2026: every tee of the front nine, where it was 1, 5 and 9) and `overview`, for two builds that lay out different holes for one seed, where one tee is a different view on each side and only the mean of the spots compares the courses (RESEARCH *Step 9 against the game before piece 6*); `node tools/builder-frames.mjs` times the Course Builder opening a course and its Game view, and measures their frames (`--editor-only`: the editor alone, about 40 s a run, for repeated comparisons -- the card's timer drops a whole page on some runs) | **the graphics card**, about a minute a run, through `tools/gpu-gate.mjs` | a change's frame time, draws and triangles against noise; pixels changed against two loads of one build; with `--device`, a phone or laptop's screen and processor and an ESTIMATE of its graphics; `tools/frame-look.mjs`: two hooked builds with the renderer's clock stopped, so wind, clouds and water stand still and every changed pixel is the code, plus the pin label, wind arrows, map and page errors; `tools/frame-motion.mjs`: the same round in both builds on a virtual clock (a driver, the TV cameras, the overview, free flight), each frame read inside the frame it shows, both rounds on one pin seed (a built course cuts new cups every round), the drawn camera recorded beside each picture | whether a person would notice; real devices; the menus and panels (the smoke test's job) |

**The graphics card rule** (AGENTS.md, *One job at a time while the owner
games; otherwise no limit*; permanent since 19 November 2026): nothing is asked
for. While a game is on the card (`node tools/gpu-gate.mjs`: one program at
15% or more), one job at a time -- one test run, one smoke run, one capture --
graphics or not; otherwise smoke, captures, profiles and parallel test runs go
ahead freely. Frame measurements (`frame-ab` and the other frame tools, the
profile) still wait for a quiet card, because a game skews their timings.
The same command prints the memory's room (RAM free and the commit left);
on the `fairway-1-0` branch a job beside a game is also the lightest that
answers the question -- one test file, one build, one smoke journey, one
capture when memory is tight -- and none starts when there is no room
(AGENTS.md, *The 1.0 work is on `fairway-1-0`*).

**GitHub** runs `npm test`, the ground check, and three smoke journeys (`boot`,
`range`, `endless-round`) under a software renderer on every push
(`.github/workflows/test.yml`). The smoke step there is slow and still fails
now and then (green on six of the eight pushes before 11 November 2026) --
TODO, *The smoke step on GitHub still fails now and then*.

## Running the Node tests

`npm test` runs `tools/test.mjs`, which starts every test file in its own
process, 31 at a time (cores less one), **longest first** by the times in
`bench/test-times.json`, prints one line per passing file and the whole
report of a failing one, and ends with the totals and the five slowest
files. Three other ways to run it:

| Command | Runs | About |
| --- | --- | --- |
| `npm run test:changed` (`node tools/test.mjs --changed [commit]`) | only the files that can see a change: every test whose imports (followed through every module) reach a file changed, staged or new since the last commit, or since the commit named. Docs alone run nothing | seconds to the whole suite, by what changed |
| `npm run test:fast` (`--fast`) | the 81 files that build no course -- 621 of the 1,236 tests: the rules, the ball, scoring, saves, challenges, the interface's pure modules | 2 seconds |
| `node --test tests/trace-edit.test.mjs` (copy and delete, builder-ux) | a shape, a tree and a house copied and deleted, the original kept, the layer under a deleted bunker showing, one undo each; the builder-door-2 journey measures 100 m (109 yd), duplicates a bunker with Ctrl+D and deletes it, each named in History (Duplicate, Delete) | 1 second |
| `node tools/capture/builder-guide.mjs` (through tools/gpu-run.mjs) | **the builder guide's pictures** (builder-ux): the built builder at 1440 x 900 on thirteen screens -- the doors, Generate and modify's drawing screen with one line drawn, the course grown from it and its Course layout row (piece 6, part 6), the map round Worthington with a box dragged round the course, Build automatically's warning over it (its place search and USGS tiles served from bench/shots/map-tiles, kept once on real services by bench/shots/map-first.mjs; without them the map is skipped and Build automatically shows only the name typed), the holes step with the map checks, the trace step, the layers, the pen, the shortcuts, the review, the 3D editor -- from a local real-course draft (bench/courses/worthington-builder.fairway-draft), as WebP in docs/builder-guide/; fails on a page error or any network request. Re-run after a builder change that alters a screen the guide shows; `--only a,b` retakes the named screens alone (door 1's alone stop before door 2) | about 1 minute |
| `node tools/map-checks-bench.mjs [--skip-big]` (local courses) | **the map checks scored on real courses**: each built course in bench/courses with each hole damaged in turn -- its green swapped for the one two on, its tee moved 80 m, its green left out -- and how often the checks catch it, how often a fix puts it back, how often a wrong fix is offered, and the false alarms on the course as built | about 3 minutes |
| `node --test tests/builder-map-checks.test.mjs` | the map's holes checked against the traced course: greens and tees found as pieces, a matching map clean, a green mark off every green with the nearest offered, missing greens and tees, a length wrong for its par, two holes on one green, a tee far from the last green, a line past the boundary, the card as a witness, a line across the rough and two lines crossing, a hole drawn to the wrong green flagged to fix by hand with no green guessed (since 10 November 2026), the unreliable verdict and the checklist | 1 second |
| `node --test tests/tees.test.mjs tests/round-tees.test.mjs tests/osm-course.test.mjs` | **the six tee sets** (src/tees.js; 10 November 2026): the order, the nearest set a course has (a tie to the longer), the sets for a count, OpenStreetMap's tag values (Worthington's `blue;white;gold;red`, yellow as gold, championship as black), a built course's sets and back tee, a built hole playing each set from its tee or the nearest and an old file's back and front as blue, white and red; every set allowed in a round and a golfer on a set the course lacks playing the nearest; the map's tagged boxes, untagged boxes spread by distance (one box carrying every set), a box-less hole's own tee, and the course's sets from tags or the holes' dist:* keys | 1 second |
| `node --test tests/builder-shapes.test.mjs tests/trace-edit.test.mjs` (24 November 2026, builder-outlines) | **the builder's layers as outlines** (src/builder/shapes.js): a ring's area, box and what it holds, a self-crossing outline read even-odd; a brush band's exact area, round or square ends, a square bend mitred; a disc added and a hole cut; sixty strokes through only the nearby paths giving the same area and the same answer at 400 points as through the whole set; tidy dropping specks and filling pocks; Smooth (rebuilt 25 November 2026): a whole layer keeping a box's corners, the brush rounding one, a cart path's width kept, a 0.4 m wave every 8 m taken within 12 cm of straight, a green mapped as 12 points made the circle they lie on, 50 dabs on one spot keeping a green's size, a 1.8 m path keeping its ends and width under the whole-layer Smooth and the 3D editor's brush, a 1 m stroke keeping its round ends when smoothed on release; `tests/osm.test.mjs` the map laid curved (a 12-point green on its circle with no facet, a tee's corners kept, a road's 150 m straights within half a metre); grown, moved and turned exactly; shapes with their holes; a grid turned into outlines once and the hidden lookup agreeing; a draft's packing. The trace (trace-edit.js) on them: a stroke shown while held and laid when it ends, a composite of cells turned once, every tool's test in square metres. Drafts (tests/builder-draft, builder-reopen): version 4 keeps the outlines to the centimetre, a version 3 draft's cells open as outlines; tests/builder-old-files compares an old file's layers within 2% of its cells. Back to 2D (tests/round-trip) brings the editor's layers as outlines | 1 second |
| `node --test tests/builder-line-work.test.mjs` (23 November 2026; outlines since 24 November) | the Line tool's band: its width, round ends past the end nodes and square ends cut across at them, at a slant too; a square-ended line's bend mitred to its exact corner, a round one's round; the middle line of a band one cell wide (the hidden grid Normalize finds it on); Normalize width on outlines: a ragged 2 to 4.5 m path laid at one width end to end, a T still one piece joined where it met, a 30 m lot kept to its corners with the path leaving it narrowed, an empty layer unchanged; `tests/layers.test.mjs` the layers' order and, on the trace, the topmost shown and a hidden one left out of the view; `tests/trace-edit.test.mjs` also the line on the trace (one undo, rough clearing), Normalize width there, a house sized whole, and smoothing keeping a cart path and clearing a speck; `tests/osm.test.mjs` also a hand-dragged house through `homeOfFootprint` | 1 second |
| `node --test tests/builder-pen.test.mjs tests/builder-steady.test.mjs` | the pen's curve passes through every node, closes without a kink, keeps Shift-click corners straight, never loops between close nodes, and with Curve strength off is the polygon itself, at half bulges half as far, at part strength bends through each node without a kink, and at full strength is the centripetal spline point for point; a small curved outline laid with no point turning 6 degrees or more from the last (25 November 2026); the steadied brush lays nothing for a shake inside its string, follows straight when pulled, leaves no gap, straightens a wobbling line threefold, and catches up when let go | 1 second |
| `node tools/builder-smoke.mjs --only builder-build-for-me` | **Build automatically** (builder-ux): the course found in door 2's one search bar (the golf course taken over the town of the same name without a click), the map shown (a stand-in USGS tile cache), both Build automatically and Search for LIDAR waiting for a box, a 1.5 km box dragged round the course, Build automatically's warning ("may be wrong") closed by Cancel and pressed again, Start building -- and door 2's steps run to the review with every service stood in for: the course's outline taken from the map's golf course first (OpenStreetMap asked twice since 22 November 2026), the survey over the box downloaded, the box the property (1,495-1,580 m a side), the land, the NAIP picture, OpenStreetMap's nine holes lined up with the LIDAR and marked; then the same club with hole 3 drawn to hole 7's green, which stops on the holes step with the doubt and a fix, and the fix puts hole 3 back on its own green; between the two, door 2 opened again offers the first course back by name (the kept draft), and "." frames the next hole with the overview map showing; and Save course file on the review writes the file, which the game opens and plays a tee shot on; at 1366 x 768 and 2560 x 1440 the step bar's Next, the status bar, the panel and the palette stay in the window with no sideways scroll. The same on a real course against the real services is `bench/shots/build-for-me.mjs` (local) | 3 seconds |
| `node --test tests/ai-golfer.test.mjs` | **the computer golfer** (the fairway-tour goal): the strokes table is Broadie's at its anchors, a worse handicap needs more strokes from every lie, every spread widens with the handicap and a trait moves only its own, the same shot key replays the same shot, and scratch and 30-handicap golfers finish every hole of a nine with scratch scoring better. How closely they match real golfers is `node tools/ai-bench.mjs` (minutes; not a test; since 1 December 2026 it also prints leaf encounters a round and holes with 4+ strokes from under one tree, and `--no-leaves` flies their shots without leaves) | 9 seconds |
| `node --test tests/leaves.test.mjs tests/leaves-wiring.test.mjs` (1 December 2026) | **leaves that slow or stop a ball** (src/leaves.js). The rule: each species' kind of crown (a Cook pine a spire, ground plants and cacti none, the lists all real kinds, built-world.js handing out species.js's sets); the shape's base, top and skin; the same shot through the same tree the same, another shot or a tree a centimetre away another draw, a tree elsewhere no change; the key is the gridded shot's; a ball beside, under or over a crown untouched to the bit; a longer path, a wider crown, two trees or a stronger level never kinder; light kinder than real kinder than harsh, in clean passes and speed kept; every encounter inside its band of speed, turn and spin, more limbs in the middle; `crownOdds` within 0.035 of 3,000 simulated passes; no NaN at rest, vertical or starting inside; at most 12 encounters a crossing. The wiring (with tests/leaves-cases.mjs): six flights without `leaves` pinned to the bit from physics.js as it was before (re-pinned 2 December 2026 after the fairway crawl change, which moved only where each, ending on fairway, stops); which shots get leaves (`leavesFor`, and only flyShot, rivalTrails and the golfer's full shot pass it); a round's shot the same on every call; a ball moves exactly when the leaves meet it; a friend's challenge flown again meets the same leaves. What a player sees is `node tools/leaves-bench.mjs [--level real] [--n 1000]` (a minute; not a test): stock shots through five reference trees at each strength | 1 second |
| `node --test tests/landing-view.test.mjs` (6 December 2026, piece 6 step 1) | **where a tee shot comes down and how much of it the tee sees** (src/landing-view.js): on flat ground every tee sees all of its zone; a 12 m ridge in front hides all of it, and an eye 30 m up sees over it; blue lands beyond white, and red, playing white's drive from its own tee, beyond white too; a dogleg's zone turns with the hole and stays on its fairway; a par 3's zone is points on its green; a zone's slope counts only the points a `keep` test keeps (-1 when none); a green site's slope reads 0 on flat land and 5% on a 5% tilt. On real courses the same functions are the bench's `land` metric: `node tools/bench.mjs land --tier land` (parkland, seaside and dmountain, five seeds each; `--set holes=18` for eighteens; `--tier landA`, since generator 114, is batch (a)'s northwoods, redwood, southpines and prairie on the same seeds, and pacnw since 115; `--tier landB` flpalms, dresort, hiresort and lowgulf; `--tier landD`, since generator 125, badlands, calcoast and mountains, calcoast land first since 126, mountains since 128) prints how far each tee stands above its landing point (`teeAboveLanding.blue`, `.white`, `.red`), the share of each zone seen (`landingVisible`), the steepest landing slope in % over the zone points on fairway (on a par 3 the green, once a hole), the green-site slope in %, each hole's climb from back tee to green, and the counts `shots`, `blindTeeShots` (none of the zone seen), `teeAbove10m`, and the zone points left out of the slope by their surface (`landingPointsOnSand`, `landingPointsOnWater`, `landingPointsOther`, and `landingZonesNoneMown` for a zone with none kept). Since step 7 (generator 107) also `landingTooSteep` (a zone over 15% with no pond of the hole within 40 m and no bunker within 3 m, land-first holes only; a COUNT, to become an invariant when it reaches zero), `landingSteepAtHazard` (the rest), `landingTipsToWater` and `holesTippingToWater` (generator 108: fairway points on a 3 m lattice in a landing patch's core, course.js `landingCore`, falling more than 15% over 2 m with water within 20 m down the fall, and the holes with any; counts, 0 on the `land` tier since the pond rule, 528 points on 15 holes before), and one invariant, `holesOverlap` (a hole's centre line on another hole's play, 0 everywhere). `greenSiteSlope` reads unshaped land on land-first holes since step 7, so it does not compare with earlier readings. The tee metric's `teeBelowTheOneInFront` stays an invariant on the landscapes not land first (none since generator 128; the old path's own); on land-first holes those pairs are the count `teeSteppedUpTheHill` (the owner's decision, 6 December 2026, 5:27 pm, on the work page: "A: Yes. The tees step up the hill, as on real climbing holes"; the others keep the old rule until they are switched) | under a second |
| `node tools/bench.mjs corridors --tier quick --set biome=<key> --set seed=FAIRWAY --set trees=65` (9 December 2026, piece 6 part 2) | **how plainly the holes' corridors show** (the bench's `corridors` metric, tools/metrics.mjs; a gauge for part 2, not a rule that must be zero): tree density 50 to 100 m outside the corridors against 10 to 40 m (`woodsStep`, with the two densities; `tallStep` counts everything a metre high, for the landscapes whose wall is gorse or creosote), how well that distance alone says "stand tree" (`standByD`, 0.5 nothing, 1 a clean wall), the largest step in wild ground across 4 m bands of it (`groundStep`), how uneven the first cut is (`semiSpread`), and the tree totals. It reports nothing with trees at 0, the fixtures' default. The values at generator 130: RESEARCH, *The corridors gauge*. |
| `node --test tests/land-shape.test.mjs` (6 December 2026, piece 6 step 2) | **the land model, before any hole** (src/land-shape.js; unwired when written, the land of every generated course since generator 128 through course.js `layoutCourse`): the same seed gives the same land and another seed other land; `elevation` 0 with `landform` 0 is flat; `macro` + `micro` is the whole land inside the bake and far past it (since generator 117 through the Lowcountry's marsh level too); no NaN over the search box; every landscape with a `relief` record (the eight land-first ones since generator 115, eleven since 116, twelve since 117, thirteen since 125, fourteen since 126, all fifteen since 128) has valleys (a walk down from a ridge, tilt taken out, falls 5 m or more, on the land and on the feature layer alone; since generator 125 a ridge stands above everything within 80 m that is not rock, as the walk already stopped at rock: the Badlands' formations, a third of a box, stood over nearly every point of the land beside them -- on seed FAIRWAY the land passes at 9 of 15 ridges, exactly the 60% bar); the valley layer answers `elevation` (deeper at 70, none at 0) and not `landform`; since 116 a record that declares valleys under 5 m (today Florida Palms, 1.5 m) is held to its own depth instead -- span at the default 0.8-1.2 times the record's depth, a median drop from a ridge over 1 m (PLACED) -- and every landscape is checked before either test fails; the land drains (closed hollows under 8% of the box; since generator 117, by the session's ruling of 7 December 2026, a landscape whose recipe sets a level -- today only Lowcountry and Gulf, whose marsh is laid level at the tide line on purpose and reads as closed hollow to the land reader, 17.4% of the box on its seed -- is counted off its marsh: closed cells where the marsh share, `tideMarshOf`, is under 0.5, as a share of the whole box, under the same 8% (2.3%), and closed cells where it is under .02 under 1%, PLACED, so a real un-drained hollow still fails (0.0%); every other landscape's check unchanged); `moved` moves every function, the box and the coast together (since generator 125 the recipe's paint too, handed a height sampler in its own frame, within 1e-6); the Badlands' formations are the finder's field, `rangeShareOf` equal to `formationShareOf` (routing.js's) on a 2.8 km grid, neither empty nor closed, and stand at full height in the model with `rock` from the record's thresholds and no `sinks` on the recipe handed on (generator 125); the California Coast's cliff, the model's own coast (generator 126): `share` 0 and `apply` the height itself short of its top, water at least 9 m deep past its foot, the finder's keep-off line `25 - width + setback` m inside the top, moved with its flag and top, and no cliff on the generic coast; Mountain's crag walls (generator 128): the field neither empty nor closed on two seeds, none without `walls` nor on the Pacific Northwest or Redwood Coast, never less than the point's own wall share and with no reach exactly that, the model's lift the recipe's and `rock` from the record's thresholds on the field; the search box grows with the course and the sea is on its +x side. Pictures of it: `node tools/land-map.mjs <biome> <seed>` (not a test) | about 2 s |
| `node --test tests/hole-shape.test.mjs` (6 December 2026, piece 6 step 4) | **a hole's line with up to two bends** (`holeLine`'s optional shape, `shapedCenter`, `shapeCorners` in src/course-plan.js; unwired when written, every generated hole's line since generator 128, from the hole finder): a hole built with no shape is bit-for-bit the hole built before shapes existed, pinned as digests of two seeds at the default and at the steepest dogleg setting (**a deliberate generator change turns these red: re-pin from the digests the failure prints**); a shape takes the same seeded draws as the drawn line whatever it holds; a double dogleg bows one way, an S crosses the straight line, a straight shape is straight, and each walks the planned yards within half a yard; the finder's tee height, green height and patches ride on the hole untouched; a turn past 60 degrees is held at 60 and at most two corners are kept; `shapedCenter` gives the same line without building a hole | about 1 s |
| `node --test tests/pond-clear.test.mjs` (6 December 2026, generator 108) | **a pond kept clear of the landing** (course.js `generateCourse`'s pond siting, `POND_CLEAR`, `landingCore`) on the two endless holes where a drive rolled off a landing fairway into a pond: run SUDDEN's 2nd (Desert Mountain, SUDDEN-2) and SURVEY~parkland's 9th (Classic Parkland), single-hole worlds. Each has landing patches and a pond; every ordinary pond's water lies at least POND_CLEAR m outside every landing core of its hole; no landing fairway point falls more than 15% toward water within 20 m (tools/metrics.mjs `landingTipsToWater`); the virtual golfer's drive (seed sd:0, back tee) does not end in water. With the rule off the last two fail. Beside it, since generator 108, tests/water-keep-out held its 7% floor of ponds biting into a fairway over the fixture's landscapes that are not land first only (Mountains, and from generator 115 to 125 California Coast, added so the rate kept sixteen courses once the Pacific Northwest went land first; the floor RETIRED at generator 128, every landscape land first, no course left to count it on; "never crosses" kept over all; and tests/water-shore measures the semi band where a fairway meets water on California Coast beside the Pacific Northwest, whose six courses have no water within 6 m of play (and since generator 129 on Seaside Links too, 51 band points on the same six seeds, California Coast's holes having moved off its water); on the land-first ones the bite at a landing is gone on purpose, waiting for the owner's look), keeps "never crosses" over all, and adds that on a land-first landscape no pond's water lies within POND_CLEAR of a landing core (holes with a shared fairway counted and left out: sharing widens them after siting); its terminal-pond test is green again since a channel whose hollow is at its head gets no terminal pond (src/streams.js) | seconds (two one-hole worlds) |
| `node --test tests/turf-ease.test.mjs` (6 December 2026, generator 109) | **the land's rumple eased on mown ground** (course.js `turfMask`, `turfEased`, `land`; biomes.js `turfEase`): what is taken is the rumple saturated at TURF_DEPTH, `u / sqrt(1 + (u / TURF_DEPTH)^2)` -- a 20 cm bump nearly whole, an 11 m wash just under TURF_DEPTH, no kink; on a straight test hole the mask is 1 on the fairway, on the strip from the tees to the turf and back to TEE_SLIDE behind the back tee, between 0 and 1 part way down the fall and 0 past it (beside, behind and beyond), with no step over 0.01 in 5 cm anywhere; the same in any order of holes. On the fifteen land-first landscapes (Classic Parkland, Seaside Links, Desert Mountain; Northern Woods, the Redwood Coast, Southern Pines and Prairie & Sand Hills since generator 114; the Pacific Northwest since 115; Florida Palms, Desert Resort and Hawaiian Resort since 116; Lowcountry and Gulf since 117, the Badlands since 125, the California Coast since 126 (its cliff laid by the coast's own `apply`, kept out with the coast), Mountain since 128; FAIRWAY, 9 holes) the ground `land` hands on at fairway centre-line points equals `full - K * s(micro)`, s that saturation (over 200 points, over 50 of them with a rumple over 5 cm so eased and uneased differ -- or, where the course's fairways carry no rumple of 5 cm at all, that fact asserted instead, decided by the measurement, not the name: Desert Resort since 116, at most about 2 cm; a few such points but not over 50 fails; Mountain, since generator 128, over 30, its own number: its holes lie on smooth valley floors, 35 such points on FAIRWAY and no seed of ten tried over 50; perches and the coast kept out), and wherever the mask is 0 it is `full` to the bit and never fairway or tee (since generator 122, by the session's ruling, the one named exception: on a record with `tide.creeks.inland`, the Lowcountry's, `full` with the inland creeks laid on by the same landforms.js `tideInlandOf` and course.js `inlandGate` that `land` uses, still to the bit). It is checked on `land`, not the finished height: patches, greens, tees and pond shelves cover nearly every fairway point. No landscape that is not land first has a `turfEase` | seven 9-hole worlds (not timed) |
| `node --test tests/outline.test.mjs` (10 December 2026, generator 143) | **one home for an outline** (src/outline.js, its twin `OUTLINE_GLSL`, and the course.js and surface-field.js names that call it): the greens' and hazards' arithmetic equal with `Object.is` to verbatim copies of the lines before piece 6, part 4, step 2, over random greens and hazards with each default left out in turn (banked ponds too); a few values pinned; every reach bounds its outline's points; one crossing a ray from the centre (star-shaped); the GLSL text, evaluated in JS, within 1e-9 of the CPU over a grid; the ground shader reads its greens and hazards from the twin and a pond skips the bunker's wave. Since step 4 (generator 146), *a bunker of a kind*: thirty bunkers from bunker-form.js, six of each kind, turned and bent: the twin `hazardFrameG`/`hazardEdge4G` within 1e-9 of `outlineDistance` over a grid, inside agreeing with `outlineInside`, edge points on the metric's 1 and inside `outlineReach`, the tightest bend at the 2.05 m floor and star-shaped, and past the Phone skip's bound (`HAZARD_SHAPE`) every pixel more than the sand's 0.35 m lip away. tests/markings measures a shaped bunker's rake by `outlineDistance`. |
| `node --test tests/pond-form.test.mjs` (19 December 2026, generator 151, branch `pond-sharp-points`) | **a pond's form and its waterline** (outline.js `pondForm`, `pondRound`, `roundRows`, `pondBend`, `pondTight`; course.js `POND_EDGE_SLOPE` in `analyticHeight`): on every pond, lake and creek-end pond of six 9-hole courses (Lowcountry EGRET, Classic Parkland FAIRWAY, Prairie BISON, Mountain FAIRWAY, Redwood overhaul, and Classic Parkland LAKES with lakes and creeks on) no bend of the shore tighter than `POND_FORM.floor` (2.05 m) over a metre or half a metre of it; the 512-point outline renderer.js draws and the outline test (`insideOval`) differ by under 1 m2 a pond, and `surface()` is water wherever the outline test is; the drawn (half-metre grid) ground's slope across the outline at least 0.08 everywhere sampled, and the drawn ground just inside the outline at most 0.08 m over the level at the 99th percentile (the sheet is drawn `POND_SHEET_LIFT`, 0.1 m, up). `pondForm` alone: the same rows every time, the floor held at strengths 0, 0.5 and 1, mild and bolder different shapes; a pond the old lens kept off the fairway stays `playGap` (1 m) off it, and a bite's nearest point is no nearer than the lens's and covers no more of the fairway; a plain lens rounded as a loop comes back within 0.2 m. Re-pinned for generator 151 in the same pass: tests/hole-shape's four digests, tests/old-path-pin's two 18s and Endless hole (the two ranges, with no ponds, held), and tests/par3-fairway's refused 'none' par 3 (Classic Parkland S3's sixth now fits; S13's eighth is the fixture). **The land round a pond** (outline.js `pondShore`, `pondShoreK`, `pondShoreStep`; same day, still 151): on every pond of the six courses (none of which keeps the old measure), the outer edge of the bands 2.4, 4.25, 7.4 and 12 m out (levels of `pondShore`, found by marching squares on a 0.3 m grid) bends no tighter than 2.05 m over a metre or half a metre; OUTLINE_GLSL's `pondStepG`, run as JS, gives `pondShoreStep`'s answer to 1e-9 on 240 points. **A narrow pond** (Lowcountry EGRET hole 5): within 15% of its 1,083 m2 at 151 as first committed, under 2.2 times as long as wide, its tightest bend at least 0.28 of its short half-width (0.30 measured; aimed at a third), no more than its 132.0 m2 of fairway water. Re-pinned again: tests/old-path-pin's two 18s and Endless hole. | six 9-hole worlds, about 45 seconds |
| `node --test tests/green-form.test.mjs` (10 December 2026, generator 144; step 3b, generator 145) | **a green's form** (src/green-form.js; outline.js `greenArea`, `greenBend`): the collar's evenness by aspect (diagnostics: step 3a's measure against step 3b's metres; a green with a kind within 5% at the 1.7 cap), and since step 3b on every generated green of every kind the collar's widest over narrowest within 1.05 and the centre inside, a bent, bayed, squared green's area and bend against a polygon; `greenBend` a circle's radius and an ellipse's ends, `greenArea` against a 4096-point polygon; the area factors keep the course mean exactly and the approach reads the card; on every landscape's 18 holes every green has a kind, a finite turn, its aspect within the cap, no bend under its floor (`greenBendFloor`: a quarter of its mean radius, at least 2.5 m) and one crossing per ray from its centre, an oval deep over 150 yd in and wide under it, all three kinds present; at Green shape 0 every green an oval, more other kinds at 30 and more at 100; the refined ground holds the collar at 100% and 160% Green size; at Green shape 0 no green sits at its floor, and a wave-free frame clears it at aspects 1.25, 2 and 2.5 on a 10.5 m green; outline.js `greenHalfAcross` against the turned frame's sampled points, and exactly `greenSize*greenAspect` unturned; the bend over mean radius of the skeleton's greens printed for the record. Tests re-pinned or re-aimed for it in the same step: tests/hole-shape's four digests (the line, widths, tees and green centre unchanged to the bit against generator 143; pins, greenside bunkers, ponds and a few trees moved); tests/green-types' false front read along the green's own turned frame (the approach's own heading, `greenFront`, when step 3b sets it) from the green's centre to 8 m past its edge: never negative, never falling back, more than 0.2 m at its most, the same drop 2 and 4 m either side of the heading, the back untouched, and the drop at the green's own edge printed (not held: on a small green the front is about half done there); tests/ai-golfer's rating on 'AI-TEST-2' (mid-window on generators 143 and 144; 'AI-TEST' sat on the window's edge); tests/smooth-edges unchanged, the desert lawn's corner fixed in course.js `lawnMeet`; tests/green-refinement's par 3 apron held to the green's half-width across (outline.js `greenHalfAcross`); tests/world's collar test reads the green's sides through `greenPoint`, not `x*1.17` by hand; tests/exotic-shapes' zero test now "at zero every green is an oval, turned"; tests/old-path-pin's three course hashes (the seven ranges held); tests/terrain-true's sea strip takes the green's ring turned (`greenPoint`), as course.js does. |
| `node --test tests/carry-ground.test.mjs` (6 December 2026, generator 111) | **the ground between the tees and the fairway** (src/carry-ground.js, biomes.js `carry`, course.js's carry block and `surface`, landforms.js `wildGround`): every landscape has a record of its own kinds; a share carry's start, end, reach, cap and ramps by the numbers; a desert's nose (generator 113) by the numbers: its tip 10 m short of the turf and at least 15 m past the forward pad, its length held to 15-40 m, its bonus open behind the tip, on the quarter ellipse between, 0 with no step at the base; on Desert Mountain and (since generator 116) Desert Resort (FAIRWAY, PINE, BIRDIE at 9 holes; the floor gate's middle 4 m and 15.5 m) every hole has a nose ending on the centre line, no rough within 15 m of any pad on the hole's own ground (water's 12 m aside), the centre line from the back tee to the tip desert, mown turf, water or sand, and the nose's edge narrowing toward the tip with no step at its base; since generator 121 Seaside Links and Classic Parkland carry a nose on every hole, its tip at most the 40 m cap past the forward pad and at least 15 m, and no kind of their own on the centre line past it; the share of long strips that turned (Desert Mountain at least .85, Seaside .25 to .9 -- .8 until 121, re-set from the measured .81 when the tees' own ground began to meet the centre line --, Parkland at most .3, each printed); on the three fill landscapes (Seaside Links, Prairie, Southern Pines) the baked field, against the same course with the carry off, is the larger of the field's own and the outline's value to one step in 255 on the hole's own corridor and the field's own everywhere else, and the lie inside the outline (1 m in from its edge) is the fill; NO BITE ROUND THE TEES on Classic Parkland, the Pacific Northwest, Lowcountry and Gulf and Southern Pines (within 25 m of every pad and behind the back tee, short of the nose's tip, on rough or the landscape's own ground clear of water: the lie is what the course's own field gives with every gate fully open, at least 2,000 points and 20 of its own ground a landscape, PLACED); the open ground closing toward the fairway rounded (on Parkland, the Lowcountry and Seaside the close moves on with every step out from the centre line, 5 m or more by half the widest gate past the corridor's edge, PLACED); a 'tees' record's carry by the numbers (a nose on every hole, its tip at the cap or 10 m short of the turf or 15 m past the pad with rough all the way, the outline to the tip when 12 m long, the reach's draws unchanged, every kind of the landscape opened, the lawn the widest full opening); the outline itself by the numbers (`carryOutline`, `outlineEdge`, `outlineValue`): the same draws the same outline, another hole another, none with under 6 m of room, each tip 0 and rising over its rounding on a quarter ellipse (0.3 m), held between 35% of the width and the room, negative past a tip, at least 60 of 80 sides varying by 2 m or more, at most a fifth of 15 m runs straight, the two sides 1 m apart on average, the value 0.5 on the edge, 0 and 1 a ramp either side, nothing stepping at the centre line; no carry on the range (and on Mountain while it was not land first, until generator 128; Desert Resort until it went land first at generator 116); heights, `land` and tee sites bit for bit the same with the carry switched off (`carryOff`); the shader's table and closed form are the module's. |
| `node --test tests/ragged-edges.test.mjs` (9 December 2026, generator 133) | **ragged rock and lawn edges, and the formation over the first cut** (course.js `ROCK_RAG`, `formationCut`, `h.rockLimit`; the caller's switch `ragOff`): each course (FAIRWAY, 9 holes) against itself with the step off, every 1.5 m across and 3 m along out to 70 m: on California Coast, Redwood Coast and Desert Mountain every rock point with the rag is rock without it (rock only steps back) and some rock stepped back; on both deserts (since generator 134, course.js `DESERT_LAWN`) only the floor's gate is lowered, the lawn both narrowed and widened somewhere, no soft desert lies nearer the corridor envelope than the lowered gate's middle (the minimum lawn) nor more than `L` inside the 132 line, no lawn lies more than `reach - L` outside it, rock is never where the even band has none, the lawn's area is within 5% of the even band's, no point of a nose's open block (round the tees) that was desert is anything else, and at most 2% of the nose's samples changed (desert past the tip's rim included); on the Badlands (since generator 135) the fairway only ever shrinks and only on a hole that met a formation, some semi-rough and some fairway gave way to the formation, no semi-rough beside a fairway stands on the rock's field over 0.5, and every row's fairway is at least `FORMATION_FLOOR` (0.6) of its uncut width with its edge at the rock's foot unless the floor holds it; on Mountain no fairway lies on the crags' rock and none is narrowed; since generator 136 (`FORMATION_SLOPE`, `FORMATION_FLAT`) no hole on California Coast or Redwood Coast (flat rock) has a cut, and on the Badlands, Mountain and Desert Mountain the limit moves at most `FORMATION_SLOPE` (1 m) a metre along a hole wherever it is inside the uncut band, some semi-rough is cut, and every 1 m row's mown ground (the fairway's floor rows aside) is off the rock's own field (the twin's, read before any gate's rag) every 0.5 m across. Since generator 137 (`FORMATION_BAND`, `FORMATION_EASE`, `FOOT`): a desert's rock may stand nearer than the even band only past a formation's line beside its hole, within the strip's depth and short of where the opened rock fades out before the green (some does on Desert Mountain), and in the strip the lawn's bounds are not read; the readers' gates for a desert's floor and rock are open (the lowered gate is read from `DESERT_LAWN`); points within two texels of another hole's tee block are counted, not held to the lawn's bounds (at most 2% of the lawn), and a block's points within a texel of another hole's ground that read lawn are counted (at most 1% of the block); on the Badlands every row keeps a band of semi-rough at least `FORMATION_BAND` (2 m) round the fairway, whose edge lies within a quarter of `FORMATION_EASE` of the plain `max(0.6 of its width, min(its width, the line - 2 m))` (since generator 139 only between the rounded ends, 12 m from the mown start and the green, where the cut now comes before the cap: in the ends the floor and never-wider bounds hold); the mown-off-the-rock check skips rows whose band is mown over the line; on Mountain a fairway narrows only where a crag's line lies within `FORMATION_BAND + FORMATION_EASE` of its edge. Since generator 139, on the Badlands and Mountain, wherever neither twin is mown, sand or water, rock with the step is rock without it, the same kind, and the strip lies somewhere the twin has none. Since generator 141 (course.js `DESERT_FOOT`) `pastFoot` also covers a desert's lawn within the floor's ramp of its cap (`h.lawnLimit` less `DESERT_FOOT.gap`, measured from the centre line), and the foot-contour check reads a desert's rock as shown (the baked bytes) and asks no desert for a cut row. Since generator 144 (piece 6, part 4, step 3a's fix) the foot-contour check reads Desert Mountain on seed '2' (`FORMATION_SEED`; FAIRWAY's one formation hole no longer brings the line inside the even semi-rough) and prints and asserts the rows whose line lies inside it. About 90 s. |
| `node --test tests/smooth-edges.test.mjs` (9 December 2026, generator 137) | **no sharp edges on rough or semi-rough** (the owner, "the edges of rough and semi rough can be "squiggly" but they should always be smooth, no sharp edges"): the semi-rough's outer edge beside every hole that meets a formation on the Badlands, Mountain and Desert Mountain (FAIRWAY, 9 holes), since generator 139 the whole edge, the fairway's too, from each rounded end's first row to its last (finely sampled there and resampled every 0.5 m of its own length), turns at most 12 degrees over a metre, a turn where the edge without the cut also turns past 12 within a metre counted, not held (the width table's step just past a green); since 139 on the Badlands and Mountain, from the back tee to the mown start and past the green, the rough's edge within FOOT.depth of the envelope (found to a centimetre every 0.5 m) never meets rock, and where the ground past it is the strip's kind made by the step it turns at most 30 degrees a metre on 99% of steps and never past 60 (LOOSENED: one 42-degree step of 794 on Mountain, a texel's side); Desert Mountain's lawn edge on hole 6 (the owner's picture: the hook where its nose ends, the notch at the formation), both sides, as the first change from rough to natural ground every 0.5 m, turns at most 30 degrees over a metre (folds of over 2 m skipped). Since generator 141 the desert lawn beside a formation (the owner, 10 December 2026: "the rough should surround the hole properly where it can"; course.js `DESERT_FOOT`), on Desert Mountain FAIRWAY and 2 at 9 holes and Desert Resort FAIRWAY at 18, against the twin without the step (`ragOff`), every 0.5 m from the mown start plus 10 m to 5 m short of the green on each side with a lawn cap: no row without rough where the rock you see is more than 6 m past the semi-rough and the twin has 2 m of lawn (PLACED; 41 such rows on hole 6 at 139); the lawn at least min(3 m faded along the hole, the cap less 1 m less the cut edge) less 1 m; no rough more than 1 m past the cap; the semi-rough and fairway their even widths on every row but where `rockCut` is over 0, each cut run with rock shown inside the even edge, the band and floor kept; the lawn's edge at most 30 degrees a metre and no fold where the step shapes it (within 2 m of the cap or the minimum; the rag's own turns and folds counted, with where the largest is). Rows where a bunker or a green's collar reaches past the semi-rough are traced, not held. PLACED bounds. About 45 s. |
| `node --test tests/semi-band.test.mjs` (9 December 2026, generator 135) | **the semi-rough is one even width, and natural ground stays out of it** (the owner, "C: Put it back to one even width"; course.js `fairwayWidth`): on all fifteen landscapes (FAIRWAY, 9 holes), the band beside each fairway is the full `semiRough` wherever no marsh or formation cuts it (since generator 136 read row by row: a hole that meets a formation keeps the full band wherever its limit lies past the band's uncut edge), and no point of it owned by its hole (`nearest().h`) reads one of the landscape's own grounds except past `h.rockLimit` or `h.marshLimit`. Where two holes' bands meet the nearer hole's ground is read, and such points are skipped (RESEARCH, *The semi-rough goes back to one even width*). About a minute. |
| `node --test tests/difficulty.test.mjs` (11 December 2026, schema 53) | **Course difficulty** (src/difficulty.js): the five steps in order, Standard the default; Standard and an unknown step hand the settings back untouched; each lever moves one way from Beginner to Championship; every stepped result is inside its schema bounds and validates; a course is stepped once however it is entered, never the range; a 9-hole course on Tough and on Beginner, stored as the game stores it (`playerSettings`, validateSettings, a saved course, a course code), regenerates to the same ground by old-path-pin's hash, still on its step, with the player's unscaled sliders (part 5b). The measured ladder is a tool, not a test: `node tools/difficulty-ladder.mjs`. |
| `node --test tests/layout-drawing.test.mjs` (11 December 2026, schema 54) | **The course layout drawing** (src/layout-drawing.js): the string (a mode letter, two digits a point on a 64-step grid), parse and encode round-tripping and `normaliseDrawing` a fixed point over 300 random drawings, garbage of every kind giving null or none and never a throw, the caps (2 to 48 points, 2 to 6 a hole, 18 holes, 256 characters; too many points simplified, not refused), `simplifyStroke` keeping ends and corners within its budget, `lineLength` and `pointAlong`, and `holeShare`: one line's shares in order adding up to exactly 1, equal or weighted, bad weights meaning equal; a line a hole with holes not drawn. The schema side is tests/settings-schema.test.mjs (a schema 53 save and a real schema 53 code naming a shape load without it, and a world grown with a shape left in is the same course to the tee; a drawing round-trips in a code and a broken one loads as none) and the pinned rolls in tests/round-wind.test.mjs (the shape's draw still taken). | 1 second |
| `node --test tests/hole-finder-drawing.test.mjs` (11 December 2026, piece 6 part 6 step 2) | **The hole finder follows a layout drawing** (src/hole-finder.js `drawTargets`, `followOf`), at the finder's level: no drawing, an empty one and seven that do not parse lay the same holes to the byte (no `drawMiss`, no `drawFollow`); a drawing lays the same holes twice and other holes than none; a drawn course records each hole's miss and a summary whose strayed holes are past its limit; on Classic Parkland (an S) and Seaside (a loop), 9 holes, the mean miss is under .6 of the undrawn; a line a hole is priced and an undrawn hole left free; 1, 9 and 18 holes all laid under a corner line and a scribble. Since step 4 (a line a hole): two continuous drawings (Classic Parkland's S, Seaside's loop, 9 holes) lay the holes they laid before step 4, pinned by hash; a straight line up the screen on Seaside's hole 1 lays a straight hole within half a 15-degree bearing of it; a line bent to the screen's left lays a hole whose middle sits toward world +x (checked in the world, not through the finder's `bendOf`); 9 and 18 holes with every other hole drawn lay every hole. The whole measure is `node tools/draw-follow.mjs` (64 cases, about a minute) and `--mode h` for a line a hole (64 cases, about a minute); `--sheet <dir>` draws ten named cases (the drawing, the search box, the laid holes' centre lines, drawn beside undrawn) as SVG and PNG; not tests. | about 15 s |
| `node --test tests/layout-draw-ui.test.mjs` (11 December 2026, piece 6 part 6 step 3) | **The drawing screen's pure parts**: which way up a drawing lies (a line from the top left to the bottom right runs the same way on the round's course map, read through course-map.js `mapPoint` itself; the drawing's left edge is the box's +x, the sea side); the studio's one line after a drawn course is grown (layout-drawing.js `followSummary`); the studio's change list says a drawing in words, never its string (ui-studio.js `settingsChanges`). The screen itself is smoke `draw-layout`. | under a second |
| `node --test tests/band-open.test.mjs` (7 to 8 December 2026, generator 123) | **the band of rough taken away, the whole hole open** (carry-ground.js `openCarry`, `carryPair`, `carryBonus`; course.js's open carries, `plantSurface` and the plants dropped after; vegetation.js's near colonies; the Rough border setting `roughBorder` on builds the world as at 122 along the holes): every land-first record but the deserts' is 'open' and the setting reads it as 'tees'; on the ten (FAIRWAY, 9 holes), against the same course with the border on, heights and `land` bit for bit, `plantSurface` the border's surface, holes and tee sites identical, and the plants those of the border less the ones the real ground refuses (none added or moved, none left on refused ground; the counts printed); the deserts the same with the border on or off; from 40 m behind the back tee to 40 m behind the green, 70 m each side, every point of rough or the landscape's own ground on the hole's own ground is the field with every gate fully open but the hard kinds', which read their own gates at the nose's bonus (0 points off; points within WILD_WATER of a stream or the hole's pond, by course.js's own measure, since generator 151 outline.js `pondShore` as its `ovalDistance` reads it, counted apart) and plain rough fewer than with the border (the same on the Redwood Coast, rock only); Seaside's long grass inside its `near` on its own ground (none inside `near` - 6 m with the border on); the float32 pair the table hands the shader is each hole's own nose and gives the world's bonus to 1 mm, and the world's gates (the shader's uniforms) are `OPEN_GATE` for the soft kinds and the landform's for the hard; `openCarry`, `carryRule` and `carryGates` by the numbers. **Generator 124** (bare rock kept back): `HARD_GROUND` is the table's (`turf.hard`, natural grounds; rock and coral; at a fast landing more than twice the restitution of any other); on Classic Parkland, the Pacific Northwest, the Redwood Coast and Northern Woods (and the Badlands since generator 125 and the California Coast since 126, in the open list above too), three seeds each, every point of a hole's surroundings that is a hard kind at the default is that kind with the border on and the reverse (rock round the tees kept), and soft ground still opens; **since generator 127, standing rock** (the Badlands, and Mountain since generator 128; three seeds each): no point of a formation beside a hole is rough at the default, and the Rough border setting brings the band back | about 46 9-hole worlds, a few minutes |
| `node --test tests/tee-siting.test.mjs` (10 December 2026, generator 140) | **tees set into the land** (course.js `collarOf`, `padShape`, the siting's tier pair): a complex's collar 2.5 m round its pad and an old pad's 1.45 times; on Parkland, the Pacific Northwest and Seaside, no complex pad lifted past `TEE_LIFT_CAP` and a free-form one past `TEE_FREE_LIFT` 0.5 m (generator 143; and on the Prairie S3, the siting pricing a free-form site with that lift, at least three free-form pads take it), each tier pair the step apart the way the land goes, and along the axis between two tiers every point plays tee or semi-rough and the ground never passes either level; the ground shader's slope tint off on a complex's own mown ground (its text). tests/play.test.mjs's tee-order test reads the same rules from `teeSites` (benched on its own ground, lift capped, tiers the step apart, lifted together). |
| `node --test tests/short-tees.test.mjs` (10 December 2026, generator 142; written, not yet run) | **the par 3 tees** (src/short-tees.js; course.js at the end of `generateWorldSteps`; game.js `Round` `shortTees`; rival.js `rulesOf`; profile.js `qualifies`): the place on a stand-in hole whose ground is written out -- on fairway and 2.5 m either side, 80 to 150 yd along the line, one draw, the drawn target first; water, sand or a tree on the line moves it nearer the green; a green not seen gives 'open'; water across every line gives a 'carry' from the fairway (one clean of trees first); a short par 3 or one with no fairway the red tee, 2 m ahead of its marker; nowhere passing the red tee -- then the rule (off: the hole itself, the same tees object; on: every set on the place, par 3, its yards; a hole with no place plays as itself), where it is allowed, the Round field (off by default, refused if not a yes or no, never on a course of the week or a tour event, through a save, off for a save from before), a friend's code carrying it only when on, a short round not counted in the handicap index, and on generated courses (Heartland 18, Desert Mountain, Seaside, Mountains 9) every hole's place on fairway in range or at the red tee, no par 4 or 5 played from its red tee, the count and longest yards by rule printed; never on a round with a goal |
| `node --test tests/tee-complex.test.mjs` (9 December 2026, generator 138) | **tee complexes** (src/tee-complex.js `teeComplex`, `complexKind`; course.js `layTeeComplexes`, `teePad`, `padDistance`, the siting's refusal count): the kind by par, the land's rise and each landscape's `tees` record (flat par 4s separate or combined, sloping holes mostly tiered, par 3s mostly a runway, the deserts separate only, Seaside and the Prairie free-form and never tiered); the sight lift (generator 143, `liftCap`, `leastLift`): a blind free-form tee the least 0.3 m step up to 0.5 m, none where 0.5 m does not see or the tee already sees, the other kinds' 0.3 m steps to 1.2 m as before; over 600 complexes of every kind, pad area 360-440 m² a par 4 or 5 and 500-600 m² a par 3, every set on one pad with its marker inside it, pads back to front never nearer than their gap, a tier stepping 0.3 to 0.6 m the way the land goes (since generator 140: only the back two sets tiered, their collars meeting, the forward set a separate pad at its own place, separate pads' collars, 2.5 m round each, `collarGap` apart); the same seed the same complex from three draws; on Classic Parkland, Seaside Links and Desert Mountain (FAIRWAY, 9 holes) every hole has a kind, every marker on its pad's centre line and inside it with the lie 'tee', and the siting's refusals counted; the range's mats keep today's pads. The par3-fairway, play, carry-ground and metrics readers read each pad's own centre and width since. |
| `node --test tests/par3-fairway.test.mjs` (6 December 2026, generator 110) | **a land-first par 3 of four kinds** (course.js `P3_MOW`, `generateCourse`, `bigGreenFits`, `greenGap`): over six seeds on Classic Parkland, Seaside Links and Desert Mountain every par 3 records its kind, all four occur, each between 5% and 60%, and none on each landscape; an apron starts exactly where the old approach did; half and full start at least `minGain` short of it and leave the forward pad TEE_PAD.z + 10 m; a half or full fairway is fairway or a hazard on it all down its line by the hole's surface, and somewhere runs wider than the old apron cap; a none has no fairway or semi corridor (`fairwayWidth` 0) and no fairway on its line, a green exactly 1.3 times the same hole built as an apron, every bunker outside it, its turf start at the collar's front and length + 8 m inside the green, and it fits; BIRDIE's third on Seaside Links draws none and is built as an apron; in two built worlds no tee collar touches mown fairway and a full fairway reads fairway on 85% of its line; a landscape that is not land first kept the old apron (RETIRED at generator 128: every landscape is land first) | 18 layouts and two 9-hole worlds (not timed) |
| `node --test tests/old-path-pin.test.mjs` (9 December 2026, piece 6 step 11) | **the ground the fingerprint cannot see, pinned** (course.js `generateWorldSteps`, routing.js `placeRange`): hashes of the half sizes, each hole's origin, turn, green and tees, and a 60 x 60 grid of heights and surfaces over the property, recorded at generator 129 (7d065c3c) before the old path was removed, for the driving range (`RANGE_SETTINGS`), a range on seed L1 on the Pacific Northwest, Seaside Links, Desert Mountain, Lowcountry and Gulf, California Coast and Mountain, an 18-hole course on the Pacific Northwest and on California Coast (seed PIN-18), and one Endless hole (`endlessHole('PIN-RUN', 0)`). tools/biome-fingerprint.mjs builds nine holes a landscape and nothing else; this is the guard for the rest. A hash that moves for an unchanged seed owes `GENERATOR_VERSION` and new hashes in the same commit. About 17 s. Generator 131 re-pinned the 18-hole and Endless cases: the woods set by the land move the pine straw and grove ground (surfaces only; the holes and every height hash as at 130, checked); the range cases did not move. |
| `node --test tests/land-first.test.mjs` (6 December 2026, piece 6 step 6) | **a land-first course, as the game builds it** (course.js `layoutCourse`; Classic Parkland, Seaside Links and Desert Mountain, since generator 114 Northern Woods, the Redwood Coast, Southern Pines and Prairie & Sand Hills, since 115 the Pacific Northwest, since 116 Florida Palms, Desert Resort and Hawaiian Resort, since 117 Lowcountry and Gulf, since 125 the Badlands, and since 126 the California Coast, at 9 and 18 holes, seed FAIRWAY): each built hole's green within 8 m and its line within 10 m of the finder's (PLACED from a worst of 4.8 and 5.8 m); built holes do not overlap, by the game's own geometry (Seaside's shared-fairway pairs are counted, not refused); the world's holes are `layoutCourse`'s; a one-hole course builds on each; no Seaside hole in the sea; the course picture's layout has the world's hole origins. It prints the forward-tee gap between the card before a course is built and the built course (not asserted); at generator 114 the worst green 3.94 m (Prairie, 18 holes, the 5th) and line 5.56 m over the seven | about 30 s on three landscapes; seven not timed alone |
| `node --test tests/lowcountry-marsh.test.mjs` (7 December 2026, generator 117) | **Lowcountry and Gulf's holes keep out of its marsh, and many run along its edge** (the owner's answer, 7 December 2026; landforms.js `tideMarshOf`, imported, not recomputed): on the bench's landB seeds S1-S5 at 9 and 18 holes, no tee pad's centre, fairway centre-line point (from the mown start) or green centre at a marsh share of 0.5 or more (PLACED; measured largest 0.111, 0.042, 0.012), and at least half of each course's holes with marsh (share over 0.02) within 40 m of their centre line (PLACED from the fewest measured, 6 of 9 and 14 of 18); prints each course's figures. The marsh wins over the mown ground (course.js `marshCut`, the session's decision, 7 December 2026): on S1-S5 at 9 and 18 holes, W03 and W21 at 9 and W02 at 18 (the three that showed mown ground at a creek's bank before the cut), no fairway or semi-rough of a hole's corridor on a 5 m grid where the marsh's share is `MARSH_CUT` (.5) or more, and no mown, tee, green or fringe ground under 0.9 m; a green's own semi collar on the marsh (not cut) is counted and printed, not asserted (14 cells at 9 holes, 36 at 18 on these cases). tests/terrain-true's under-0.3 m measure is written inline there and not imported. And the Lowcountry's driving range (old path) builds with no ground field, no play under 0.9 m and no water (seeds L1, R2). Since generator 119, the record's new fields reach only what they are for (the recipe read as the game builds it, a 600 m square every 7 m, seeds FAIRWAY and S1): `tide.paint` (the high marsh) leaves the level and the marsh field exactly as without it and paints never less than the marsh, and `tide.creeks` leaves the level exactly as without it wherever the marsh's share is under `tide.core`, with no creek water there. That a record without the new fields builds as at 118 is the fingerprint's to show (run clean with the code in and the record untouched); that the creeks read as creeks from above is the pictures', not a test's. Since generator 120 no thread-thin water: the level on flat ground 4 m up, a 1 m grid over an 800 m square, seeds FAIRWAY, S1, S2, each water cell's narrowest span (along x, z and the two diagonals) -- under 3% of the water narrower than 2.5 m (PLACED; 0.4-1.1% at 120, 7.7-17.2% with 119's branches and thread heads; since 122 the inland creeks, fully open, counted in: 0.2-0.3%), and some water on each seed. Since generator 122 the water in among the holes: on the built courses S1-S5 at 9 and 18 holes, no creek water on any hole's centre line from tee to green (no forced carry), and at least 40% of holes (PLACED; measured 49% at 9 holes, 46% at 18) with creek water within 30 m of the fairway's edge or the green | thirteen 9- and 18-hole worlds and two ranges (not timed) |
| `node --test tests/hole-finder.test.mjs` (6 December 2026, piece 6 step 5) | **finding the holes on the land** (src/hole-finder.js; wired since step 6): Classic Parkland, Seaside Links and Desert Mountain, since generator 125 the Badlands (their formations the no-go field), since 126 the California Coast (no disc past the cliff's keep-off line), and since 128 Mountain (its crag walls the field), at 1, 9 and 18 holes, seed FAIRWAY: every hole laid, holes apart by the spacing gap (the finder's own corridor discs, not built holes), none on rock or in the sea, each line's walked length the planned yards, the walk from a green to the next tee bounded unless a fallback rung is recorded on the hole; the same settings give the same holes to the byte. It prints each 18's time and its forced holes; no timing assertion. Holes drawn on the height map: `node tools/land-map.mjs <biome> <seed> --find` (not a test). **The same holes in every browser engine:** `node tools/layout-engines.mjs` lays 90 cases since generator 128 (every landscape, fifteen; 84 at fourteen, generator 126; 78 at thirteen, generator 125; 66 at eleven, since generator 116; 48 when there were eight, 18 when there were three) in Node and in headless Chromium, Firefox and WebKit (one browser at a time, no graphics card), compares the layouts rounded to 0.001 and exact, and probes each engine's `Math` so a "same" can be read; it exits 1 when a rounded layout differs or an engine cannot be run (Firefox cannot on this PC: pass `--engines chromium,webkit`); `--cases quick` is one case; `--cases wide` is 132 (every land-first landscape, S1-S5 and FAIRWAY, 9 and 18 holes; 96 when there were eight, 36 when there were three), 36 of 36 the same in Chromium and WebKit at step 7, after `Math.hypot` laid two Seaside courses differently in WebKit (PROJECT_HANDOFF *NO Math.hypot ON THE LAYOUT PATH*). Run it after any change to the finder, the land model, the reading or course.js's landing patches; about 18 s | about 5 s |
| `node --test tests/land-read.test.mjs` (6 December 2026, piece 6 step 3) | **reading the land, and where a tee, a landing and a green would sit** (src/land-read.js; unwired when written, read by the hole finder for every generated course since generator 128): a flat-bottomed bowl is a green site at its bottom and holds water; a ridge's crest is a tee site, a summit is not, its flanks are no landing; a shelf's tread is a green site; a V bottom is no green and a knife crest no tee pad, though both are level on the net; flow gathers in a valley, and across a filled hollow follows its old floor; the bearing terms (cross-slope, a tee's drop, the drop preference); a reading of Seaside Links is repeatable to the byte and every grid finite | under a second |
| `node --test tests/tournament.test.mjs` | **an event**: the hole model scaled to the computer golfers' totals and drawn rounds averaging it, seeded; a field of 60 in groups of four with the person in one; the leaderboard following the person and the field by tee time, ties sharing a place; a four-round event's cut after two (the projected line, the weekend's leaders last), a finish with points and money; a playoff; Stableford by points; net with the strokes off | under a second |
| `node --test tests/tour.test.mjs` | **a season**: Quick season (eight events, eight landscapes, two majors) and the shipped season (fifteen, every landscape, four majors); an event's settings over the tour's; a short season played through to standings, awards, Auto moving after a top ten, and the next season's shifted rivals; the field from the tour's members | under a second |
| `node --test tests/tour-store.test.mjs` (6 December 2026) | **a course's rating is kept by its stamp**: the key ends with `generatorFor(settings)` (the generator's version, or a built course's own stamp), so a rating stored by an older generator or under the old unstamped key is not read back; the old ones are left in the store untouched; another tee is another key. The same day `tests/course-picture.test.mjs` gained: the picture cache keys on `generationKeys()`, so width, dogleg angle and place, elevation, landform, semi-rough and spacing each change the key, and play settings and names that are not settings do not | under a second |
| `node --test tests/tour-rewards.test.mjs` | **what the tour pays**: an event's cut, top ten, win, major and playoff, keyed by tour, season and event; Head to Head only for beating all three partners (a tie is not a win; Stableford by points); a season only to an outright champion | under a second |
| `node --test tests/caddie-sg.test.mjs` | **the caddie and strokes gained**: the caddie's club and target are the computer golfer's with the same handicap and bag, nothing on the green; strokes gained's parts (a par 3's tee shot is an approach), water off the tee costing more, holes kept on the profile and summed (a hole without them left out) | 2 seconds |
| `node --test tests/builder-test-round.test.mjs` | **the builder's test round**: a scratch and a bogey computer golfer play every hole of a generated nine frozen into a built course, every hole scored, scratch no worse than the bogey golfer | 11 seconds |
| `node --test tests/tour-file.test.mjs` | **a tour as one file**: two built and two generated events written and read back the same (no results travel, the rivals whole), the ZIP64 records forced on a small file, and refusals: cut short, not a ZIP, a course's bytes swapped (its hash), a course left out, a newer version, an entry named outside the tour | under a second |
| `node --test tests/built-store.test.mjs` | **a built course's hash without the browser's SHA-256** (28 November 2026): the game's own (`@noble/hashes`, used on a plain-http page such as a phone served by run_fairway_server) equals the browser's on the standard check value, on sizes either side of a block and an ArrayBuffer, and gives the builder fixture the hash 0.9.22 gave it in the browser | under a second |
| `node --test tests/ui-tour.test.mjs` | **the tour's screens** draw in every state (before, during and after an event; the season over) with their buttons, the start screen and the editor, names escaped, scores and money as printed | under a second |
| `node --test tests/ai-shot-key.test.mjs` | **a computer golfer's shot key** (4 December 2026): every scramble shot on a hole asks for its own key, on a scripted hole and with real computer golfers on the Starting course; outside a scramble the key is the old string, character for character, in every other format in `FORMATS` (it fails when a format is added), through a water ball, its drop, a reload and a second hole; a mulligan and a reload ask for the same key in a scramble; two computer teammates on one team stroke get different keys | 4 seconds |
| `node --test tests/ai-adapt.test.mjs` | **opponents that adapt**: the person's form against their handicap, the opponent's handicap moving at most 1.5 a hole and never past its bound (4 over eighteen, 2 over nine), and, through the ball model, a "person" stated as a 15 who plays like scratch pulling an Adaptive opponent's handicap down and one who plays like a 30 pushing it up (the mean of four nine-hole rounds each since generator 148, every round held to the bound) | 25 seconds |
| `node --test tests/net.test.mjs` | **handicap rounds and Stableford** (the fairway-tour goal): stroke play's 95% and the strokes adding up to the playing handicap (over 18: a stroke on every hole), match play off the lowest and four-ball's 90%, a scramble team's shares, a course rated by the computer golfers changing the strokes, net cards, Stableford points (a stroke turns a bogey into a net par), and net match play deciding a hole on net scores with the strokes riding through a save. The round matrix plays Stableford as a fifth format and counts its points by hand on the generated course | 1 second |
| `node --test tests/ai-roster.test.mjs` | **the 150 invented golfers**: every id and name unique, none a real professional's (`REAL_PROS`), every look a real ball finish and tracer, the field from tour strength to club golfers, `pickField` the same for the same seed, and the whole roster pinned by a hash (a change means golfers added with new ids, never renamed) | 1 second |
| `node --test tests/tour-old-saves.test.mjs` | **saves from before the Fairway Tour still open** (the fairway-tour goal, 17 November 2026): rounds (stroke with a mulligan history and a Swing Meter golfer, match two against two, skins for three), a profile store with a played nine, a saved course and its code, and a friend's challenge code, all written by main 8ca52bdd into `tests/fixtures/before-tour/`, restore with the same cards, golfers, history and settings, and a restored round plays on. Never regenerate the fixtures | 1 second |
| `node --test tests/builder-shortcuts.test.mjs` | the builder's menus and keys as rules (shortcuts.js): a letter is a tool and Ctrl plus it is not, Ctrl is Ctrl or Command, a command with two keys, a text box keeps its typing and its own undo, the shortcuts sheet lists every key | 1 second |
| `node --test tests/builder-old-files.test.mjs` | **old files still open** (the builder-ux goal): a door 2 course file saved before the goal (`tests/fixtures/builder-ux/door2-a351f84.fairway`, with its builder's section) opens in the game as the same course -- holes, yards, trees, the lie and the ground on 576 points -- and in the builder as the same draft -- step, holes, every layer's painted cells, the picture. What it opened as is frozen in the `.expect.json` beside it; `UPDATE_OLD_FILES=1` rewrites that, only on purpose | 1 second |
| `node --test tests/water-bed.test.mjs tests/builder-cover.test.mjs tests/builder-preview.test.mjs tests/quiet-right-click.test.mjs tests/builder-game-view.test.mjs tests/builder-parity.test.mjs tests/lidar-coverage.test.mjs tests/builder-marks.test.mjs` | hole marks dragged in both editors; how much of a square the LIDAR covers, and a square combined from what is saved; a box not square named for both sides and read back as itself, and 150 m added round it (growBox); every tool the two editors share, tried in both; Game view's rules (when it rebuilds, the camera, no saving; not the picture, which no journey drives yet); a pond's bed; ground cover, holding a shape, Back to 2D from any course, rocks through the file; what the preview shows for each tool on each landscape; right click stopped in the game | |
| `node tools/test.mjs paths water` | files whose names hold those words | |
| `npm run test:times` (`--save-times`) | the whole suite, then stores each file's time for the ordering | 3 1/2 minutes |

`--list` names what a run would start and stops; `--jobs N` sets how many at
once (3 when memory is short -- the commit charge has run out before; 1
while the owner games). **Never more than 10 at once** (the owner, 22
November 2026): the default is the cores less one, held to 10, and a higher
`--jobs` is held to 10 too.
`--changed` is a check while working, never the gate: a commit gets the
whole suite.

**Where the time goes** (the audit of 31 October 2026, the owner: "testing is
taking a really long time"). 1,236 tests in 157 files. 81 files take under
3 s together; everything else is **building courses**: 521 builds in a whole
run, about three-quarters of each the ground grid every height is read from.
A file's tests run one after another in one process, so a file that builds
many courses on one thread is a queue however many cores sit idle, and the
suite waited for its longest file: `water-keep-out` (48 courses) took 177 s
by itself. Fixed in four ways:

- **Built on worker threads** (`tests/worlds.mjs` `measured`): the file names
  its courses and a measuring module under `tests/measure/` that runs on the
  thread that built each course and returns only numbers (a world holds
  functions and cannot cross a thread); the test asserts on the numbers,
  word for word what it asserted on the worlds. `water-keep-out` 177 s ->
  35 s, `fairway-features` 123 -> 20, `clubhouse` 100 -> 18 (and its
  clear-ground check now covers all ten landscapes, not four).
- **Split where the tests build different courses**: `water-terrain` into
  `water-shore` and `water-lakes` beside it, `landscape` into
  `landscape-water` and `landscape-biomes` -- tests that read the same
  courses kept together, so nothing is built twice.
- **The cache used**: `shared-fairways` built its 18-hole links afresh in
  every test (95 -> 32 s).
- **Longest first**: the plain runner sorts files by name, so a heavy file
  named water-* started last.

Whole suite: **285 s -> about 205 s** (273 and 286 before, 201 and 204
after). What is left is the processor, not the order: 31 files at once on
16 cores make every course build about two and a half times slower than
alone (`tee-corridor` 74 s alone, 187 s in the crowd), and the whole run is
about 4,700 file-seconds. Only less building makes it faster now: either a
cheaper course build (which would also shorten the wait to start a round --
TODO, *A course takes seconds to build*) or fewer courses in a test, which
narrows what it checks and is the owner's call.

**A new heavy test** (more than a few courses): build them with `measured`,
or give it a file of its own; never a fresh `generateWorld` where the cache
would do. A file over a minute alone (`bench/test-times.json`) is the next
thing to look at.

## Playing a round, in every format and group

The rules of a round live in `src/game.js` (`Round`) and `src/skins.js`, with no
DOM and no three.js, so whole rounds can be played in Node in moments.

**`tests/round-matrix.test.mjs` plays every format with every group** -- about
1,250 rounds and 65,000 shots in about 5 seconds (counted before the par 3
tee rounds were added on 10 December 2026, and not counted again since). A seeded made-up golfer plays
each shot (long shots come up short, some go in water or out of bounds, short
ones are holed or left close), and a scorer written separately from game.js
checks the round after every shot: strokes, penalties, putts, whose turn it is,
honours on the next tee (a match play side's after it wins a hole), match holes and the match result, scramble team shots,
who is up under both orders of play (play-order.js: hole-out, or honours then
farthest from the hole, worked out by the scorer itself; a rule broken on
purpose was caught in every format, 19 November 2026),
skins and carries, when the round ends. Along the way it saves and restores the
round mid-hole, while a ball waits for relief and between holes; takes
mulligans and checks they put everything back; drops balls; and has golfers
join and leave between holes. A failure names the format, group, putting mode
and seed, so it can be replayed exactly. **On a real course**:
one test builds a real nine (Classic and Architect until 2 November 2026), plays every format
and group over it with each hole told its own par, and checks every golfer's
score to par against that course's pars. **The par 3 tees** (short-tees.js;
piece 6, part 3, step 5; written 10 December 2026, not yet run): every format
and group, nine, eighteen and endless, golfers joining and leaving, computer
golfers in the seats, played again with the switch on -- every golfer starts
every hole on the par 3 place (a joiner too), par 3 on every hole, the switch
through every save, to par and Stableford points against the 3s by hand; never
on a course of the week; a save from before them is off; and once on the
generated nine, each hole's tees read through the rule being its place.

| Format | 1 golfer | 2 | 3 | 4 | Teams | Endless |
| --- | --- | --- | --- | --- | --- | --- |
| Stroke play | yes | yes | yes | yes | all on one side, and split | yes |
| Match play | refused | 1 v 1 | 2 v 1, 1 v 2 | every split, 1 v 3 to 3 v 1 | every split with both sides | refused |
| Scramble | yes | yes | yes | yes | every split, one team of four included | yes |
| Skins | refused | yes | yes | yes | all on one side, and split | yes |
| Stroke with a goal | Sudden death (endless) and Bogey-free nine, 1-4 golfers, golfers coming and going; the goal checked after every hole and through saves |  |  |  |  |  |
| Course of the week | 18 holes of stroke play, 1-4 golfers, every putting mode; the week kept through a save, and each golfer's best for the week (first finish, only a better round replaces it) |  |  |  |  |  |
| A friend's challenge | 9 and 18 holes, 1-4 golfers against a friend's card; every golfer's comparison checked after every hole, the final line (beat, wins by, tied), the challenge kept through a save |  |  |  |  |  |

Each under every putting mode (putting.js `PUTTING_MODES`: hole out, dartboard,
decimal, gimme circle; the suite fails if a format misses one), both
out-of-bounds rules, over 3 holes, then 9 and 18 with group changes.

**A new format cannot skip it.** The formats are listed once, `FORMATS` in
`src/game.js`, which the round, the save import and this suite all read. The
suite's first test fails if `FORMATS` holds a format its scorer does not play
(its `PLAYED` table), so adding one means teaching the scorer that format's
rules -- AGENTS.md, *Game rules live in pure modules with Node tests*.

Other round suites pin one behaviour each with a hand-written card:
`core` (formats finish, scramble penalties), `play` (putting modes, mulligans,
sim drops; the elevation contract on the default landscape, land first since
generator 115, in the owner's meaning: Elevation severity and Landscape
character both at 0 flat, every mown line under 0.1 m; elevation 0 alone the
land still rolling, over 4 m p5-p95; at 100 the land spread over 1.5 times
its spread at 35 and a mown line climbing over 15 m -- until 114 elevation 0
alone was level and 100 climbed over 25 m; and the tees' order: until generator 128, on the landscapes whose holes were
still routed, no tee below the one in front
of it (Northwoods until 114, the Pacific Northwest until 115, Hawaiian Resort
until 116, the Badlands until 125, California Coast until 126, Mountain
until 128; that half RETIRED at generator 128, no generated course being
routed after it, and the routing itself removed at piece 6 step 11, 9
December 2026); on every landscape now, land first -- Classic Parkland, Seaside Links, Desert Mountain,
Northwoods, (since generator 115) the Pacific Northwest, (since 116) Hawaiian
Resort, (since 125) the Badlands, (since 126) California Coast and (since 128)
Mountain, since 6 December 2026, a back tee may stand
below the one in front only where the order rule raised it its full 1 m and
by no more than the land climbs between the two sites plus the front tee's
sight lift, every pad built where the generator's record (`teeSites`, with
each pad's `site` level before the order rule) says, and the case met at
least once), `putting-gimme` (the gimme circle: one putt inside, none outside,
the edge inside, off the green never; its size checked; an old save without
one loads at 3 ft; a scramble lie given; the one ring drawn), `honours` (playing order, golfers added, removed and reordered),
`relief` (water and out of bounds under the Rules), `cpu-trouble` (no drop on ground too steep to hold a ball; a computer golfer five over par picks up once and drops on the green), `skins`, `mixed-groups`
(monitor and Swing Meter golfers together), `endless`, `round-library` and
`course-library` (saving), `weekly`, `challenges`, `rival` (a friend's
challenge: the code made and read, refused when cut short, altered or from
another version, the gimme circle and its size carried, and an older code without one read at the default, the comparison, and shots read back from a code flying to the
same millimetre on a freshly grown course with trees and wind).

**`tests/challenge-matrix.test.mjs` plays every challenge with every group of
one to four** -- the 34 that are plays (the two rounds are in the round
matrix), two to four for head to head, six seeds each, 798 plays and over 5,000 balls
in under a second. A seeded made-up golfer plays each ball, and a referee
written separately from challenge-play.js checks whose turn it is after every
ball, when a golfer is out, when the play ends, each golfer's score, medal and
place. A second test plays an evening of 600 challenges and checks the pay:
each first medal once, repeat pay inside the day's allowance, a new best once
a challenge a day. What a single ball scores is pinned by hand in
`challenge-play` (which also flies the Swing Meter's High, Low, draw and fade
through the ball model, so High and low and Curve it stay reachable), and
`challenge-spots` checks on the real Challenge Course that it hosts every
challenge and every spot is on ground its challenge allows (the course is the
starting course at full length on seed `CHALLENGE-13` since 12 November 2026;
red from generator 115 to 146 for *Over the water*, which no seed of
`CHALLENGE-1` to `-240` hosted on the land-first Pacific Northwest; green
again since generator 147, whose carry ponds short of a par 4's green give
the challenge its hole on the same seed (hole 18), with challenge-virtual's
steady golfer medalling in 28 of 31;
`challenges` pins that, and the Bogey-free nine as the same course asked for
as nine holes).
`challenge-matrix` also plays the head-to-heads: a referee of its own follows every
knockout (who is out each round, who wins) and checks every hole of Bingo
Bango Bongo by what must hold (the farthest plays, the first in has bongo, no
hole gives more than three points, the most points win); knockouts' ties and
the away rule are pinned by hand in `challenge-play`.

**`tests/challenge-virtual.test.mjs` plays every challenge through the ball
model**, in Node with no browser or graphics card, in about 20 seconds. A
golfer (`tests/virtual-golfer.mjs`) swings the Swing Meter with the game's
own functions -- the bar zoomed to the shot, the distance tapped where the
target marker sits, the strike as the marker runs back, a little seeded error
on each -- and the ball flies through `simulateShot` on the real Challenge
Course and the real range: slopes, rough, water, trees, the cup. It plays
as a person does where the ball asks for it: a putt is read for its slope
(about 17 cm of putt for each centimetre of rise at Stimp 10; without that
every uphill putt stopped a tenth short and only tap-ins were holed), and a
chip out of grass is landed shorter because it runs further (the flyer). Each
challenge is set up by the same `planChallenge`/`playContext` the game calls
and played to its end, one golfer and a group (two and three for head to
head); Sudden death and Bogey-free nine are played as real rounds, hole after
hole. (Sudden death was red at generator 107: its second hole, Desert
Mountain seed SUDDEN-2, had a fairway on a pond's bank and the test
golfer's drive rolled into the water every time. It passes again since
generator 108, unchanged, with the pond kept clear of the landing;
tests/pond-clear.test.mjs holds that hole.) A
steady golfer must medal in at least half and score in nearly all. The
golfer does not read greens -- it putts straight at the hole -- so it putts
poorly on sloping greens, as such a golfer would. Its first run found One club
unwinnable with the stock bag (no 8-iron) and that "Hold the green" needs spin.
`challenge-week` checks the challenge of the week: the same date gives the
same pick (this week's and next week's are pinned), each cycle plays every
challenge in the pool once, a pool added later leaves earlier weeks alone,
the week's pay, and that the next nine weeks' courses host their picks.

**What the round tests do not cover:** `main.js` -- the round panel, the
buttons that hand the turn over, the scorecard and banner on screen, the XP
popup. That is wired code, checked only by the smoke test and by playing.

## Online play

(19 November 2026; docs/ONLINE_PLAY.md.) Nothing here needs a graphics card
but the smoke journey.

- `online-room-code` -- a code is sixteen letters of the alphabet, reads back,
  forgives case, dashes, O for 0 and I or L for 1, and refuses nearly every
  single typo; the relay's room number is a hash, and the key is separate.
- `online-seal` -- a message sealed opens in its room and nowhere else; one
  altered by a bit, cut short or made up opens to nothing; base64 by hand.
- `online-relay` -- the relay's rules (8 sockets, the burst, the refill, the
  size limit, pings) and the Node twin passing boxes in a room and no further.
- `online-link` -- two players hear each other sealed; a forged box and a copy
  passed on from another socket are dropped; a lost connection is retried;
  with a socket stand-in (20 November 2026): a socket that goes quiet is
  given up and a new one opened with no close from the browser, a relay out
  of reach is said *unreachable* after four failed tries, and a nudge
  retries at once or asks an open socket whether it is alive.
  `online-session` adds: a guest told once that the host is away and once
  that it is back, whichever socket dropped, and told the host is away when
  back on the relay with no host to answer.
- `online-session` -- the protocol's checks and safe text; the door (another
  version, a full room of eight screens; a round under way is let in since
  20 November 2026); the referee; seats from the next tee (`seatsAtNextTee`,
  `canSeat`: a newcomer on the smaller team, a leaver back in their own
  golfer, four at most); **dropping in** -- a friend let in mid-round is sent
  the round alone, watches, is seated and plays from the next tee, the
  holes before empty on their card -- and **dropping out and back**, their
  own golfer and whole card returned; a knock let in and one
  turned away; **a whole round of every format, a host and two guests, to one
  card** (a stand-in ball, a ball in the water taken by a guest, a guest's
  scramble pick); a guest cut off and back to their seat; the host cut off and
  sending the round whole when back; a move the host cannot read answered; a
  shot out of turn refused; the state that ends a shot taken by its number,
  a stray one sent mid-flight passed over; the host's countdown waiting for
  every connected guest's card, not a lost one's (`unseen`).
  `FAIRWAY_TEST_RELAY=<ws(s)://address>` plays them through another relay
  (the two that cut a socket at the relay skip): the Worker under `wrangler
  dev` on 19 November 2026, and the deployed relay on 20 November, all
  passing.
- `ui-online` -- the Play online sheet's stages, names and errors as text,
  no relay anywhere on it (one box to type in: the code), and the host's
  sheet mid-round (let in to play or to watch; playing, watching, from the
  next tee; no Start or Close).
- `node tools/relay-check.mjs <ws(s)://address>` asks any running relay its
  rules over real sockets, in a room of its own: the Node twin, the Worker
  under `wrangler dev`, or the deployed one.
- Smoke `online`, `online-host-leaves`, `online-group` and `online-again`,
  below: the game itself, two or three browsers. **Other engines:**
  `--browser webkit` plays the journeys with the host in WebKit (Safari's
  engine), `--guest-browser webkit` opens the guests of `online-group` and
  `online-again` in it (`firefox` too, where Playwright's Firefox starts;
  `npx playwright install firefox webkit` once). On 20 November 2026 WebKit
  passed `online-again` as guest and as host, and `online-group` with both
  guests in it; Firefox would not start on the owner's PC (TODO).

**Not checked by any of these:** a round played in the browser over the
internet (the built game opened a room and let a guest in through the
deployed relay on 20 November, by a scratch script: bench/shots/online-real-relay.mjs, local), a real phone, a real launch monitor, Firefox, and Safari
itself (its engine, WebKit, is: above). A newcomer watcher seated and then
playing in a browser is covered only by the returning guest in
`online-group` (the same seating, her own golfer) and by Node.

**Every smoke journey fails on a WebSocket to anywhere but this machine**
(19 November 2026): Playwright does not count a WebSocket as a request, so
`Trip` watches them apart -- the bridge and a relay on 127.0.0.1, or the
page's own server, and nothing else.

## The Node suites, by area

All in `tests/`, one file per subject; `tests/worlds.mjs` builds and memoises
the courses several suites share, and builds many at once on worker threads
(`measured`, with the measuring modules in `tests/measure/`).

- **A round and its records** -- `round-matrix`, `core`, `play`, `putting-gimme`, `putting-rings` (which ring a ball lights, the rings' colours and width), `honours`, `play-order`,
  `relief`, `skins`, `mixed-groups`, `endless`, `round-library`,
  `course-library`, `scoring`, `handicap`, `profile`, `progression`, `rewards`,
  `achievements`, `challenges`, `challenge-play`, `challenge-matrix`,
  `challenge-spots`, `challenge-week`, `challenge-virtual`, `weekly` (also: every week before Lakeshore Dunes' debut keeps the landscape it had, the debut week is the newcomer's, and the splash's copy of the rotation agrees; and the week's course: every week before 149 keeps the old short course at the bare defaults, every week from it is on the starting course and 6,400 to 6,850 yards from the blue tees in steps of 10, the same all week, and plans to that length at par 71 or 72; `settings-schema` pins the starting course's eighteen figures, that the defaults under them have not moved, and that Surprise me holds those figures and rolls the rest on the same roll Endless uses), `surround` (the trees past the property line, surround.js, which replaced the far woods and the deleted `far-woods` suite on 12 November 2026: the same every time, cached on the world and equal on a fresh one; the near band's trees just past the line, on the course's ground, of the landscape's own stand and never in `world.trees`; far sites within reach, out of the water and under the treeline, thinning with distance and drawn between once and twice their size; a shorter reach holding fewer, `nearMax` changing how the band is drawn and never what stands in it; scrub far sparser than woodland; the drawn ground reproducing the ring's vertices; each of the water mirror's twin shapes flat-based and as wide and tall as `FAR_SHAPES` says. **The far trees' DRAWING, far-trees.js -- the atlas, the material, the upright pictures -- has no Node test: it needs a renderer, and is seen through captures**, `tools/capture/overhaul.mjs` with the `edge-eye` and `far-*` views), `edge-woods` (the course's woods carried past its line, 15 November 2026: the edge measured side by side, wooded where a stand is and open where none is; past the line the course's share holds and the country takes over by the band's end, along an edge that wanders; on a Pacific Northwest course the trees just outside the line as thick as just inside it, 0.8 to 1.25 of it -- 0.42 before; ground.js handed the same numbers and writing out the same noise. How the carried woods look needs a graphics card), `surround-sides` (what a course may say stands on each side, landscape-edge.js `sidedRelief`: a file's record made safe and one that changes nothing no record at all; a world with no record keeping its landscape's ring exactly; a range one way, flat country another, a sea a third; one mountain off the side that asks and nowhere else; a lake with a far shore; height scaling the relief; no step in the ring at a corner; since 29 November 2026, water past a corner a shape and not a blend -- walking out from each corner along rays 2 degrees apart, no beach run over 150 m on a lake side, a sea beside hills, a lake beside a range or sea and islands (220 to 760 m before), and two sides of lake, or of sea, wet straight out from their shared corner), (the smoke journey `no-late-shaders` reports, since 13 November 2026, WHICH shader was built late -- its defines and the telling names in its text -- after a failure on one drawn course could not be traced from "MeshToonMaterial"; and since 18 November 2026, on the capture build (`--file bench/shots/dist-exp/index.html`), the object it was drawn for in the full-circle step, which named the green reading's grid in the god rays' mask; `tools/late-shaders.mjs` does the same for a course named by hand, but strikes no shot, so it misses what only shows after one), `gpu-gate` (the graphics card's gate, tools/gpu-gate.mjs, since it was fixed on 13 November 2026: the card's work is every program's share added up and the busiest sample of the look; an idle desktop may start a run where nvidia-smi calls it a third busy; one program taking 15% is a game and holds back a frame measurement whatever limit was asked; heat, another job and an unreadable card each hold a measurement back; and, since 19 November 2026, the owner's permanent rule for a job that only needs to run -- one beside a game, never two, any number with no game; and, since 29 November 2026, the memory's room, `roomFor`: the commit left decides wherever it can be read -- 6.9 GB left is tight whatever RAM is free, under 4 is no room -- and free RAM alone on a system with no commit figure. Reading the memory itself needs the machine), `mid-trees` (the frame-rate pass, 13 November 2026; and round F5: in the far shadow maps a crown with three versions is one mesh holding every tree in view exactly once as its twin, the family's other meshes out of those maps, the nearest map and a floodlight's as before, and a tier without middle versions keeps the twin on the tree's own buffer: a tree's middle version is the model at its share of the triangles or finer, never over 0.6, finer than its twin, with its paint, wind and normals, and keeps the model's outline at its tier's size by the packer's own score; src/mid-cells.js is exactly what tools/mid-cells.mjs writes, for High's and Ultra's shares and no other tier's, with thin wood left whole; on a tier that asks, the far mesh is the middle version and the shadow stand-in still the twin; two kinds of tree in the same squares swap each by its own height; the line in pixels wins where it is more of the screen and moves with the screen's height; a tree out of the picture kept for its shadow is its far version however near; with a middle version a tree has three -- whole, middle, twin -- in that order of distance, each held once; a part with no middle version of its own, a trunk, still goes to its twin by the twin's line; where the twin's line is above the middle version's no tree is drawn as a middle version), `surround-crags` (the mountainsides, 13 November 2026: a peaked range's crags only where the ring's cells can draw them, bounded, none on a valley floor and none on a landscape with no range; no crag on the ring's last row; the ring's baked shade nothing at the seam, within -1 to 1 and stronger on a range than on rolling country; a landscape's named far plants the only ones past its line, each one the course grows. The rock face's paint needs a graphics card and is looked at in captures), `surround-round11` (round 11 of the rework, 13 November 2026: Hawaii's range rounded -- under a tenth of its far ground to 4 km over 45 degrees, a quarter of Mountain's share at most, its top between 250 and 720 m, no crag anywhere on it; no far plant on a steep face, counted eight ways at 8 m where the rule looks six ways at 7 m, on Mountain, Hawaii, both deserts and Classic Parkland; Desert Mountain and the Desert Resort bare above their `farLine` with the range standing well over it; no landscape's `farFace` naming a setting the paint no longer reads; the far woods' edges wander -- the wave is at most 160 m, the ground shader's text holds the same numbers, and no edge of Hawaii's cover holds one x for 900 m. The paint and the far trees' lighting need a graphics card and are looked at in captures), `surround-built` (a built course's own surroundings: the file keeping the record and leaving it out when every choice is the landscape's; the game's world carrying it, a side of water a sea 2.5 m under the lowest land that changes no lie on the course, the ring under water past that side and dry past the others, no tree in that sea, a file's own sea keeping its level; cover 0 no trees and cover 1 thousands; the builder's model holding it, saving it, dropping it when set back, and carrying it to door 2 -- the editor's Surroundings block itself, the selects and the slider on the page, is pressed by no Node test), `water-mirror` (trees in still water: each twin under its own pond's level, straight below its tree; none for a tree far from still water, nor for the sea; a pond made from its outline gets its bank's reflection, under the water and outside the pond), `seasons` (Haunted Hollow's window to the minute, offered with and without the setting, a picker keeping a chosen landscape, an off-season endless run never rolling it and staying deterministic, the weekly stand-in only out of season and only from 9 November 2026, the splash's copy of the rotation, and an old graphics record loading with the setting off), `rival`, `player-colours`, `bag`,
  `range-report` (the range's CSV and PDF: the numbers, and a PDF a reader accepts).
- **The round's weather** (piece 2, step C0, 4 December 2026) -- `weather`
  (17 tests, about 6 s, most of it one pair of nine-hole worlds): the same
  weather on two copies of the module; 'steady' returns the course's wind
  untouched, dry and clear, for every hole, seat and stroke; a missing or
  garbled choice is steady; every stroke's wind inside plus or minus 40% and
  35 degrees, and the bounds reached; no front before hole 10 of 18 or 6 of
  9, and one can come on that hole; the sky and ground shared by every seat
  and stroke on a hole, the gust each stroke's own; wetness drying after
  rain; endless blocks, each its own round; the week's forecast from its
  seed; the key through a mulligan, a penalty drop and a scramble (game.js
  `Round`); `weather` a play key that never reaches the generator (the same
  world under two weathers); a challenge's rules carrying and comparing it,
  and a steady challenge code identical to one made without it; the weather
  read back from a saved round, a kept challenge and a room's `start`
  message (protocol.js `readMessage`). No menu offers it yet (C6), so nothing
  is seen in the game.
- **A wet course plays softer** (piece 2, step C4, 4 December 2026) --
  `wet-play` (11 tests since a wet green putts slower, 5 December 2026;
  under a second): dry is the identity (the very object back; ten shots on
  six conditions fly deep-equal with wetness 0 and with the module absent);
  steady, the range and a challenge are dry on every hole; a changing round's
  wetness is weatherAt's and the same on every call; bounded (never below
  Soft, every other key kept, the Stimp 2 ft a unit of wetness slower and
  never under 6 ft); sand, water and the wild grounds untouched; a putt rolls
  shorter on a wet green by about the Stimp's share and never further as it
  wets, the very putt when dry; the putt meter sized on the wet green rolls
  the putt it asks for, one sized dry comes up short; monotone run and total
  over a wetness grid for every shot but a spun-back wedge, whose wobble is
  held under 0.4 m in its own test; and whole shots (drivers, a 7 iron,
  wedges, a putt) through the real ball model with their metres printed.
  main.js `holeTurf`, its wiring, is not seen by Node: `turf-wiring` reads
  it (below), smoke flies balls through it, and nobody can choose weather
  until C6.
- **The green's speed is read in one place** (a wet green putts slower, 5
  December 2026) -- `turf-wiring` (2 tests, text, as `wind-wiring`): no
  `settings.turf` read in main.js outside `holeTurf` and a listed set (the
  replay passing through it; the player's own conditions read, set and
  checked; the range's lab, and everything in `window.lab`), each pattern
  still matching something; the roll, the putt meter and blue stop
  (`swingContext`), the blue stop's cache key and a computer golfer's putt
  read on `holeTurf`; golfer.js reads its turf only through `turfNow()`.
- **A stroke's wind and the round's weather seed** (piece 2, step C5 part
  one, 4 December 2026; 8 tests since C5c) -- `stroke-wind` (under a second): weather
  on only when chosen, never on the range, a practice challenge or a tour
  event; steady is today's wind to the bit for every hole, seat and stroke;
  one key one wind on two copies, weatherAt's own; the seed rules (the
  course's seed with the round's id, a friend in the challenger's weather,
  the forecast's week); a guest's and a resumed round's seed equal the
  host's; the stroke key through a mulligan and a scramble (a penalty drop
  is `weather`'s); a steady save resumed after a changing round stays
  steady. `rival` adds three: a steady code pinned byte for byte to the
  build before (a99d6066); a code with weather round-tripping each shot's
  stroke (a penalty drop's skipped number kept) and its weather round, never
  shown (since C5c also the challenger's seat, `weatherSeat`, a bad one
  dropped); the log's strokes through a save, and an older log. Since C5c,
  `stroke-wind` also holds `messageKey` (a remote shot's key from its
  message) to `shotKeyOf`, scramble included.
- **The wind shown is the wind flown** (piece 2, step C5c, 4 December
  2026) -- `wind-wiring` (2 tests, text, as `leaves-wiring` reads main.js
  for `leavesFor`): no `settings.wind`, `settings.windDirection` or
  `localWind(settings` in main.js outside `windFor` and three listed
  exceptions (its memo key, the chip's steady words, `lab.wind`'s report);
  every `localWind` in main.js of the stroke's wind; and every reader on the
  helper with the stroke's key -- the flight, a computer golfer's flight
  flown ahead, a remote shot's message key (onlineWatch, onlineHostShot), a
  friend's replay on its strokes, plays like, the opening aim, the blue
  stop, the chip, the arrow, the pause line, the golfers' and the caddie's
  plans (only with weather on). The smoke journey `weather-wind` plays it.
- **The wind is the round's** (piece 2, step C6, build step 1, 5 December
  2026) -- `round-wind` (9 tests, under a second): a Surprise me roll, a
  plain roll, two Endless holes and one week's course pinned to what the
  build before printed, wind left out (the wind's two old draws are still
  taken: Endless draws a hole's length after them); the owner's four
  strengths and the two old defaults; the two keys play keys, out of the
  generation keys and `DEFAULT_COURSE`, carried across an Endless hole,
  validated as the old sliders were; the bearing drawn from the course's
  seed and the round's id, the same on a guest's or a resumed copy, all the
  way round over 200 rounds; Light by default and each fixed mode keeping
  what it is given (challenges and the studio 4 toward 65, the range none,
  a friend the challenger's); the week's one bearing for every round of it;
  `keptWind`; a tour event's course carrying its own; a schema 48 save at 13
  mph toward 200 degrees resuming so, and a save with none never taking the
  live round's. `round-wind-wiring` (3 tests, text, as `wind-wiring`):
  every `new Round` in main.js that starts a round has `mintWind` after it
  in its function (the check-only ones and the legacy three-hole saves
  listed), the starts named in full, the menu's showcase hole given its
  own; `settleSettings` never touches the wind; `loadCourse` writes the
  round's two onto `world.settings`; each fixed mode passes what it keeps;
  the studio's Wind box gone. `settings-schema` adds one: a schema 48 save
  keeps 7 toward 200 as the round's, neither in its course; a 48 course
  code reads with neither and a new one writes none. `rival` adds two: a
  round in 4 toward 65 makes the pinned code (a99d6066's bytes) and a Strong
  code from 200 degrees round-trips (a forged number dropped); the strength
  worded, the bearing never, `rulesDiff` naming a different strength. The
  millimetre replay test flies on the rules' wind, as the friend's round
  does. `stroke-wind`'s resume test and `tour-old-saves`'s course test now
  expect the old course's wind dropped, and `ai-adapt` gives its round
  today's old wind (the result moved with a calm round). `round-wind` also
  holds the week's bearing equal to weekly.js `weekWindDirection` for ten
  week seeds, and `built-world` adds one: a built world handed no wind (the
  Course Builder's preview and test round) keeps 4 toward 65, one handed a
  wind keeps it.
- **The Weather group, the sky by the hole, the forecast card** (piece 2,
  step C6, build steps 4 to 8, 5 December 2026) -- `round-wind` adds four
  (13 tests in all): `roundAir` for every kind (the player's Wind and
  Weather on an ordinary round and Endless, This week's only on the week,
  the week's strength with its weather, challenges and the studio 4 toward
  65 settled, the range none, an event its course's, a friend the
  challenger's wind and weather, the lab what it is handed; a Strong round
  blows 16); `fixedAirLine` and `airWords` in plain words; `holeSky` equal
  to `weatherAt`'s sky on every hole of 9 and 18, clear with weather off,
  and `roundRains` agreeing with the holes over 40 seeds; `roundForecast`
  one line and no card Settled, two lines and a card Changing or This
  week's, no card with weather off, none in a challenge or on the range, an
  endless title. `weekly-marks` adds one: the board's one word
  (`weeklyMarkWord`), CALM for settled and an old plain score, WEATHER
  otherwise, nothing for no best or a bad mark. `round-wind-wiring` (3
  tests) now also holds: `loadCourse` hands the view `setWind(windOf(...))`
  and sets `rainAhead` before the course is built and `view.weather` once,
  nowhere else; the menu's hole `setWind(null)`; the sound on the round's
  wind; every fixed kind's `roundAir`; the player's air by default; the
  forecast never for a practice challenge and put away by a swing; the
  week's best recorded with its mark. Smoke journeys written, **not yet
  run**: `weather-menu` (by clicks: Play, Surprise me, Rules, Wind to
  Strong, Weather to Changing, Tee off; the forecast card names Changing and
  a strong wind and a tap puts it away; the round's wind 16 mph and
  changing, the chip about 16) and `weather-week` (the week's page shows
  its forecast; Play it; the round in the week's weather from the week's
  bearing).
- **How a tree moves in the wind** (5 December 2026) -- `wind-body` (5
  tests): the grass's shader text and program keys (the colonies, native
  stands and carpet, the nearby blades, the long-grass models painted and
  not) are identical to the character to a copy pinned from the commit
  before (tests/fixtures/wind-grass-shaders.json), and vegetation.js still
  passes those arguments; seven callers take the body path and a plant of
  strength 0 the still path; the lean and flutter rule is zero at no wind,
  holds its Light and Strong caps, and holds past 16 mph. Since the trees
  were made to move more (the evening of 5 December 2026): the body's sway
  is the view's one uniform (`bodySway`), its line is in the program to the
  character with no root or power added, a view without it is still, and
  view-wind.js `BODY_SWAY` holds K .015, calm .5, cross .4; the sway is
  zero at No wind for every gust and phase, 11 to 22 cm peak to peak on a
  15 m broadleaf at Light, 18 to 36 at Medium, 22 to 45 at Strong, capped
  past 16 mph, its crosswind .4 of it, and Strong's peak with the lean 3.7%
  of the height on the trunk, under 4.5% at a spray. The cache key is
  `breeze-body-v2`. **The crown fixture was re-pinned with it**
  (tests/fixtures/crown-unpicked-shaders.json, read by `crown-glow-trial`:
  two of its three entries, the key's v1 to v2, the uniform's declaration
  and the one sway line, nothing else) by
  `docs/studies/fairway-1-0/p2-fixes/repin-crown-fixture.mjs` (local),
  which builds the crowns as the test does and refuses to write if anything
  else differs. Node cannot see it move: `docs/studies/fairway-1-0/p2-sway/make-sway.mjs` (local) takes
  frame sequences.
- **The forecast in words and the week's marked board** (piece 2, step C6,
  build step 3, 5 December 2026) -- `forecast` (9 tests): `forecastOf`
  equals `weatherAt`'s sky on every hole of 9, 18 and an endless block, for
  'changing' and 'forecast'; a hole's wind moves only with the front and
  never before the turn; `forecastFor` unchanged through it; levels by
  nearest (halfway takes the lower), the compass phrase (the setting blows
  toward), ordinals; Settled in one line; the example's exact words; over
  400 seeds by two choices by 9 and 18, the first rain worded is after the
  turn, the hole before it is the only "Cloud builds", one front, every
  hole in one stretch; an endless block says so. `weekly-marks` (7 tests):
  an old plain number reads as settled, light wind; the mark words; one
  board (lowest wins whatever its mark, a tie is not better, an old plain
  best beaten by a marked round); no mark keeps the plain number;
  `normaliseWeekly` keeps each form and drops bad marks; a profile backup
  round trip with both forms, and an old backup restoring as it was; the
  week's strength 2:2:1 over 6,000 seeds, its bearing on every side. The
  existing `weekly`, `profile` and `round-matrix` tests stay as they are:
  unmarked records are plain numbers.
- **The scene follows the round's wind** (piece 2, step C6, build step 2,
  5 December 2026) -- `view-wind` (5 tests): `windOf` takes the view's wind
  when set (No wind set is No wind) and the world's otherwise, missing
  reading as 0; every formula moved into view-wind.js against the
  renderer's old one, the shore's lee against the old loop over a pond at
  five winds and both windings; the non-grass level is exactly 0 at No wind
  while the grass's breeze stays 0.55; the flag at 0, 4, 10, 16 and 25 mph;
  and a source guard on renderer.js: no `settings.wind` or
  `settings.windDirection` read, `windOf(` once in `windNow`, `this.wind`
  written only in `setWind`, every reader and every `applyWind` rewrite
  present, the strips reset with each course. Not seen moving: the flag's
  hang and a lee rebuilt between rounds want pictures.
- **The crown glow, on in the game** (piece 2, step B2, 5 December 2026,
  the owner's Bolder 1; the file kept its trial name) --
  `crown-glow-trial` (3 tests): in the game (a view, with `crownGlowOff`
  unset, false or any other value than true) a painted crown's vertex text
  equals the pin (tests/fixtures/crown-unpicked-shaders.json, the build
  before the glow) and its fragment text is the pin plus exactly
  `CROWN_GLOW_GLSL` after `<lights_toon_pars_fragment>`, its key the pin's
  plus `-glow` (the bare-material case compares text only, its key being
  three's default); `CROWN_GLOW_GLSL` is the 'bold1' text the owner picked
  from, written out by hand, to the character; one ramp read, no branch,
  three's toon light defined before ours replaces it, one uniform, the
  view's, shared whatever the hour; the weight, coordinate and gain worked
  from the shader's own text equal daylight.js `crownGlowAt`, and a lamp
  weighs nothing; the `crownRim` mark on the material and its clone; a
  missing anchor throws. Switched off (`crownGlowOff` true, what
  `setCrownGlowPick('off')` sets) or with no view at all, text and key are
  the pin's exactly and there is no `crownGlow` uniform. No file in `src/`
  but renderer.js calls `setCrownGlowPick` or names `crownGlowOff` (bar
  textures.js reading it), the renderer writes the uniform from
  `solarState` every frame, and R1 is still off. The pictures are
  `docs/studies/fairway-1-0/p2-crown-glow/make-glow-bold.mjs` and
  `make-glow-swap.mjs` (local).
- **The weather as drawn** (piece 2, steps C1 and C3, 4 December 2026) --
  `weather-look` (15 tests, under a second; the two on rain since step C2: rain
  counts only under a deck, so `{cover 0, rain 1}` is still a steady frame and
  the gloom is exactly 1 with no rain; rain darkens the deck by day and the
  owner's night floor still holds): a steady state gives every
  factor exactly 1 and every amount exactly 0 at any hour, and every colour
  helper returns its colour to the bit; below the cover where the light
  starts to flatten the key and the shade's light are untouched; a full deck
  puts the key at .35, the shadow at 0, the map held, no god rays and no
  cloud shade, and the shade's light rises only by day; wherever the sun's
  map is held its shadow is already exactly 0, and the shadow eases there
  without a jump; the light only flattens as the cover rises; the banks bake
  nothing at cover 0 and rise to the deck in whole steps; a deck bake only
  adds banks (sky-clouds.js `bakeSky`, no bank of the landscape's own sky
  lost, the streaks byte for byte); a deck at night stays dark and by day
  keeps the horizon's brightness; the wet tints, sand toward the beach's wet
  sand, and whole steps; wet bark (`wetMaterials`): only tagged materials,
  from their dry colours, never compounding, put back exactly, a copy held
  off the scene wetted and dried with the rest; read as text, renderer.js
  walks for bark only while wet or drying, keeps the dry colours in a
  WeakMap, vegetation.js tags exactly two materials, a steady round retakes
  no environment picture, and the weather block names no shader text,
  uniform, define, `castShadow` switch or floodlight. `bank-shade` reads the
  weather's shares into the shafts and the ground's shade, and the deck's
  soft shade written inside the weather block. **What Node cannot see** --
  that no program changed, and what the weather looks like -- is checked on
  the card by the local `docs/studies/fairway-1-0/p2-overcast/shoot.mjs`
  (`programs`: every program's cache key and active uniforms at clear, deck
  and back; `roundtrip`, `scatter`, `hold`, `secondcourse`, the pictures).
- **The shower** (piece 2, step C2, 4 December 2026) -- `rain-look` (16
  tests, under a second): no rain is today to the bit (effective rain 0,
  gloom 1, no streaks, the tier's own fog, the water's own values); rain only
  under a deck; streak counts whole, growing with the rain, never above the
  tier and pick; the wrap never seen (camera paths: 3 m and 1 m a frame near
  level, any view at a walking pace; no wrapping streak above 5% of its
  strength within 60 degrees of the view); a jump of the camera shows the same
  rain; the window never NaN; the slant follows the cloud banks; the fall
  worked in doubles; the fog closes in steadily and the longest hole still
  reads; no glow at night with the lamps off and nothing over bloom under
  them; how lit the air is by the lamps; the water's values back exactly; the
  ease; rain-look.js is pure and rain.js's shader is its twin. `rain` (8
  tests): rain.js built in Node without a card (nothing drawn until it rains,
  the count rain-look.js gives, none in the overview, the warm-up, the same
  seed on every copy, drawn from both sides), and renderer.js read as text:
  `makeRain` only in `prepareRain`, `prepareRain` only behind `rainAhead` or
  past `weatherRain`'s return, `weatherRain` and `weatherRainDraw` return at
  once on a steady round, the rain's fog lands between the tier's fog and the
  far plane, the rain is kept out of the ponds' photographs and their compile,
  the water's cache key is unchanged and its values are put back. `weather`
  gains `roundRains` (a round rains exactly when it says so; steady never).
  **On the card** (local, `docs/studies/fairway-1-0/p2-shower/shoot.mjs`):
  `counts` (draws and triangles, clear, deck and shower), `programs` and
  `keys-compare.mjs` (a steady round's programs against the build before),
  `late` (programs built after the course is up, with and without
  `rainAhead`), and the picture sheets.
- **The ball** (rebuilt 11 November 2026; docs/BALL_PHYSICS.md) -- `ball-bench`
  (runs `tools/ball-bench.mjs`: the ball against 148 real measurements, one
  test a section, so a failure names what a player would notice), `aero` (the
  air's rules, and the published flights), `bounce` (one impact's rules: never
  adds energy, firmer never bounces lower, grip or skid, the constant spin loss
  of a firm green), `turf` (the three conditions, old saves' settings read,
  every surface's row, a release runs exactly its Stimp), `fairway-creep`
  (2 December 2026, with tests/fairway-creep-cases.mjs and the fixture
  tests/fixtures/fairway-creep/before.json written from the code before the
  fix: fairway and tee roll exactly as before at and above 1 m/s, to the
  bit; a release on them reads 3.63 / 4.56 / 5.77 ft and 3.07 / 3.72 /
  4.65 ft, about 7% under the table's Stimp, which sets their rolling
  constant; closed form
  and integration agree; below 1 m/s the fairway holds a slower ball harder,
  15% more at a standstill; on every fairway grade 0-25% under each firmness a
  ball set rolling at 0.2, 0.5 or 0.8 m/s stops or passes 1 m/s, never over
  30 s under it; a driver on a 12% medium downhill comes to rest; green,
  collar, semi-rough, rough, sand and water rolling and eighteen putts the
  same to the bit; the stock driver, 7 iron and wedge within 0.25 yd on flat
  fairway; on the code before the fix it fails the Stimp reading, the crawl,
  the slower-is-harder and the 12% downhill checks), `cup` (the hole's
  capture curve, lip-outs, the flagstick, and the same hole inside a whole
  shot), `core` (flight), `landing`,
  `refinement`, `green-refinement`, `pins`,
  `obstacle-collision`, `solid-colliders`, `homes`, `swing-meter` (since the
  bar went on the pull-push-swing branch, a struck swing is given as its pull
  and strike error, and the bar's tap-timing tests went with the bar; the lie's
  speed table, the flyer -- grass takes a lofted shot's spin and almost none of a
  long iron's -- from meter and monitor shots alike; nothing in it holds a ball to
  stopping or staying), `swing-stroke` (the pull-and-push swing: scripted thumb
  strokes for pull (from the pad's fixed strike line, a press below it with no
  backswing too), line, the curve read at the finish -- the Draw column on the
  right, a draw launching right and turning back, the columns on every
  difficulty and their misses, the cell a finish is in, a finish that slides
  back down -- a Push and Pull starting off by the club's angle with no curve
  of their own, tempo and overswing's narrower window, the backswing timed
  and its 3 : 1 judged on Hard only (ball speed, not a chip), the tempo gauge, holds and slides at the top, lifting before the
  push, the follow-through's heights and when it ends, the aim line's lean,
  the same stroke sampled 30 and 120 times a second, a perfect stroke
  launching as a perfect clean swing, the pad fitting six screen sizes, and
  the spin dot's backspin, side spin and allowance),
  `dispersion`, `plays-like`, `aim-preview`, `range` (every green, the aim
  arc, slopes, cups, chip and putt spots), `lab`.
- **Making a course** -- `world`, `landscape` (with `landscape-water` and
  `landscape-biomes`), `landscape-edge`,
  `course-variety`, `course-living`, `course-names`, `atmosphere-routing`,
  `exotic-shapes`, `fairway-features`, `green-*`, `bunker-ground`,
  `tee-corridor` (since generator 123 its "the corridor rejects candidates without thinning the forest" count reads the course with the rough border on, where no tree is dropped by ground that refuses it; `band-open` holds the default's plants; its "trees encroach on a tee" case on heartland, which loads as Classic Parkland, was red on purpose from generator 106 to 111, tee surrounds at 43 to 61% of the course's density against a floor of 60%, and is green again since generator 112's tee frame, 70 to 105% by seed; since 112 it also asks, on Classic Parkland, Seaside Links and Desert Mountain, that no trunked tree stands in a tee's launch corridor or fan and no crown over a tee's pad or apron, by the generator's own `blocksLaunch`, `inTeeFan` and `crowdsTee`), `water-*`, `waterways-tours`, `vegetation-variety`,
  `generation-steps`, `parallel-ground`, `settings-schema` (also: a schema 52 save loads at Standard difficulty, the step round-trips in a course code, the random rolls stay Standard (schema 53, 11 December 2026); a schema 51 save loads with the woods set back 25 m and `woodsSetback` round-trips in a course code and refuses anything outside 15 to 80 m (schema 52, 9 December 2026); a schema 50 save loads with the Rough border off, the switch round-trips in a course code and refuses anything but true or false (schema 51, the night of 7 to 8 December 2026); a save on the removed Haunted Hollow opens on New England; a save on every old landscape key, schema 16, opens on its new one and keeps the rest; an Architect save, schema 15, loads as an ordinary course without its designer or dials),
  `landscapes-complete` (the US landscapes goal: the keys a player can pick are exactly the built ones; every one has its record, interface, world, course names of its own, hole names, crest motif, picture and every season's look; every species it plants, in the open, in its stands and their understorey, has a model family with models in the game; no two share course names; every landscape in the USA has a map shape (all of them since Scottish Links left, 8 November 2026); every old key leads to a built landscape and the settings migration agrees; every planting list sums to one, since the open pick is cumulative and a species past 1 is never planted),
  `graphics` (a software renderer -- SwiftShader, llvmpipe, softpipe, Basic Render -- known by its name, a real card not; a machine with one starts on Low),
  `worker-imports` (course.js asks no module that reads the models, and the built page has them once), and the bench's `pathInParts` (a course's cart paths are one network);
  the bench's `teeCollarTilted` (`country`, generator 85's soft field and no hole in a trough, was skipped from generator 128 and deleted with src/country.js at piece 6 step 11, 9 December 2026: since generator 114 the land-first landscapes were not held to it, the finder laying holes along swales on purpose);
  `seasons` (three seasons, summer the default, the date no longer picking one; a round's season one of the three picked, and anything else -- an old 'today' or 'winter', nothing, nonsense -- summer, the schema's `roundSeasonChoice` agreeing with it (schema 50, 5 December 2026), a tropical landscape always summer; a choice one of the three, a season's look the record's own table; the season's palette moving the turf and never the greens on its own, and summer nothing (since 26 November 2026 a landscape's greens follow its fairway's season in one hue, tests/turf-ladder.test.mjs; a spring green in the fairway's hue, never the bloom's); every landscape's rough green for three seasons; every landscape's spring bloom, its months and colours, falling in spring only and none where the months miss it, the wild ground taking it and never a green; a prairie grass in its own colours through the year, a field in bloom keeping its own; no evergreen turning in autumn. Winter's tests went with its drawing code on 5 December 2026 (eb91f3c4), `twigs` with them. tests/settings-schema checks schema 50's migration to the round's season; tests/round-wind-wiring checks main.js passes the player's pick to every round, keys the cached world on it and keeps the studio and the menu's hole in summer),
  `landscape-map` (the projection puts every landscape on the picture, Alaska and Hawaii in their insets, west left and north up; fifteen reference courses find their own landscape, Key West by the nearest shape, and 37 of 39 landscapes find themselves at their own place; the sea and Scotland are nowhere; an overlay wins over the shape under it; the globe an SVG with its dot, land cut at the horizon, and Hawaii's globe mostly sea),
  `far-heath` (the heath past the near tiles: domes only on heather, at the ground, in the cushions' colours, no shadow; every patch found, one a 2.6 m square within 10% of a full scan; a moor spaced out to the cap; thinner on Low, none without heather or without a reach; the grow-in and sink really in the compiled toon shader),
  `corridor-seam` (no bank where two holes' corridors meet: on played ground where the nearest hole changes, clear of sand, water, paths and tee pads, the sharpest bend under 0.3 -- on HZ-2 at 18 holes, the old path's one seed with enough seams (14): on the Pacific Northwest from generator 107, Seaside Links being land first, on California Coast from 115, the Pacific Northwest being land first, and on Mountain, the last routed landscape, from 126, the California Coast being land first -- that case RETIRED at generator 128, Mountain land first too, no generated course routed, and its measure `sharpestOnSeams` deleted at step 11 (9 December 2026); and no fold in a land-first fairway: Classic Parkland, Seaside Links, Desert Mountain, batch (a)'s four (generator 114), the Pacific Northwest (115), Florida Palms, Desert Resort and Hawaiian Resort (116), Lowcountry and Gulf (117), the Badlands (125), the California Coast (126) and Mountain (128), seed FAIRWAY, 9 holes, every fairway point on a 3 m lattice clear of sand, water, paths and tees, the worst bend under 0.3 -- what a landing patch's or a pond shelf's shoulder can leave),
  `blowouts` (Lakeshore Dunes' sand: the field baked on the atlas grid and read back as a linear filter reads it, the gate off the playing lines, water clearance, about a tenth of the dune rough, nothing planted on it, no other biome building a field, and the ground shader asking the same questions in the same order -- a structure check, since no test runs the shader),
  `landforms` (the cartoon overhaul's country between the holes: every recipe names real ground types, the field baked and read back as the blowouts' is, a seed's own bytes, every gate keeping its ground off the playing lines (and the shader opening its gates on a rock tee's outcrop by course.js's own numbers, 7 November 2026), the range flat and plain, each landscape getting the ground it asks for -- off the corridor, clear of creeks, no tree on what will not hold one -- pine straw played from the bytes it is painted with, and the shader painting in the lie's order), `native-slots` (generator 104, 30 November 2026: the third ground slot -- no array unless a record names it, never with a floor, Mountain's meadow keeping every point of rock and scree (its check that the meadow stood 12 m from every hole dropped at generator 128: Mountain is land first, and natural ground comes up to the mown grass there, the owner's rule of generator 123, held by band-open); California Coast's drift (since generator 129 the trial takes the drift alone away, its channel and gate kept, so the carry nose round a tee by the cliff does not move a rock point); the Pacific Northwest's native grass under the rough's trees and straw under the forest's; and the ground program built in Node: since 1 December 2026 every generated landscape, Mountain included, has one text and one set of defines, Mountain's third field in the surface field's green byte for byte and `wildFieldC` 1 only there),
  `roads`, `paths` and `clubhouse` build their courses with `facilities` on (off on a generated course since 8 November 2026; `roads`' blunt-join check was red from generator 116 on its `keys` estate, seed RD-1, and passes again: all 12 of tests/roads.test.mjs pass on 14 December 2026, and the whole suite had no failure at 0.9.28; what facilities still owe is TODO.md, *Cart paths, the clubhouse, the road and the lot are off*), and terrain-true keeps the Badlands' road check as a to-do;
  `map-relief` (the maps' relief shading: flat ground unchanged, a slope facing the top left lit, its bounds; 8 November 2026);
  `map-ground-built` (a Course Builder course on the maps' ground, 6 December 2026: no smoke journey plays a built course, so this stands in -- a built world has finite half-extents, its visible map may ask for the tile, its land and its ground answer inside the world and out to twice its half-size, where the hole map now samples, and the fine job runs to the end with every pixel written; it does not draw anything),
  `map-ground` (the ground every map draws, 5-6 December 2026, 13 tests: 2 m a texel, capped at 2,048 a side in proportion; only a course map that draws the small tile large is the big map; only a map a player can see may ask for the tile; the pace -- the big map back to back, a corner map gently, nothing once no map asks; the hole map draws the tile only where it is no coarser than its own sampling; the turned tile lands where the map puts the world on a hole turned any way; water unlit, ground lit, every texel sampled at its centre, nothing blurred; one pass gives two pictures, the unlit one the colour at light 1, the same water, one lookup a texel; the job run a slice at a time by the clock ends with the same texels as one go; a sliced loop fills every index once in order; the slice plan at both paces; the small tile's light read bilinearly and held at its edges);
  `rock-tees` (Desert Mountain's rock tees, 7 November 2026; its ranges' blind tee shots are measured by the bench's `blind`, not here: on two eighteens, two to four holes tee off an outcrop, the back tee on its pad more than 6 m above the start of the fairway, the fairway itself never rock, the line from the eye on the back tee to 60 m past the fairway's start never blocked, the outcrops' flanks rock; no other landscape grows one; passes without `wideFade` since generator 107).
  `terrain-true` (no two landscapes share their ground; generator 76, terrain true to place: each landscape in biomes.js TERRAIN has the recipe its research names; every recipe finite, seeded and repeatable; the recipes make their shapes -- the Bluegrass's sinkholes, the Hill Country's treads, Ponderosa's cones, the Ozarks' hollows, Florida Palms' few metres (the Bayou's, then the Flatwoods', until they left); Desert Mountain taller, more of it hill and its tops piled with `boulders`, against the Sonoran; and a Florida Palms course is flat, under 6 m from low to high land and less than half Classic Parkland's (since generator 116, land first, measured inland of the coast's fall, which a 9-hole property now holds: 2.5 m against 13.0); and the California Coast's 18 holes (Monterey's until 8 November 2026) have at least three with the sea within 80 m, below its cliff, with nothing in play wet (since generator 126, land first, the cliff a fixed line and the holes drawn to the finder's 150 m window: at least three with the sea within 150 m east of a fairway or green, the 80 m count printed, 1 on MT-b; since generator 129, the holes nearer the cliff, over MT-b, FAIRWAY, A and B: three of the four with 2 or more holes with the sea within 80 m, and on every one nothing mown past the cliff's top, nothing wet, and no tree or shrub above 1.2 m between a coast hole's corridor and the edge -- since generator 130 along the coast hole's whole length within 150 m of the top, its green and tees included, stated in the test's own geometry (`seaStrip`), and on the 9-hole FAIRWAY course too); land-shape's cliff test also holds the bench (generator 129: the base roll alone within 40 m of the top, the land unchanged past 200 m) and the 14 m keep-off; the Lowcountry's tidal creeks hold the sea in a marsh at the tide line with nothing in play wet, generator 80 (since generator 117 land first: the marsh placed before the holes and the holes kept off it, so "nothing in play wet" is the check that a hole's edge hanging over the marsh's rim meets no creek); the High Plains a flat table with bare playa floors and the Sand Hills' dunes over twice a links', generator 81; the Badlands carved, generator 83: tall summits, prairie between them (since generator 125, the owner's "A-mid: fewer", over 60 m and the prairie 70-90% of the sample: 66 m and 82%), lowered and not squashed by the fade and gone at a corridor, the road on gentle ground, the far country standing up, and a built course's far land only rising).
  `builder-skin` (the builder's Paint rock on slopes, src/builder/skin.js: every landscape names a face and an apron; a butte's steep sides painted rock with its apron below and its flat top and the plain left grass; every face and apron the landscape's own, `layersFor`, so no grey rock on a dune; nothing under the holes' turf; added beside hand painting or replacing it) -- and builder-editing's own case for the editor's one-undo-step skin.
  `shared-fairways` (the overhaul's links: an 18-hole links shares fairways on at least two holes a course and six across three seeds, never a par 3; no landscape outside the Links' region -- Seaside Links -- asks for it or gets it; a widened edge is fairway in the world; sharing is reproducible and a lone hole is left alone (a hole the world left unshared, since the land-first finder may pair the first); a join carries pot bunkers on its seam, sand at the centre and ringed by fairway),
  `groves` (the Pacific Northwest's native grass in groves and bands, generator 105: a lone tree and an isolated pair lay nothing, three chained trees make one band holding every trunk, a grove is one piece with the gaps between linked trees filled, a small pocket filled and a big clearing left open; `native-slots` checks it on a real course),
  `stands` (the overhaul's uncleared woods and thickets: every record whole and never reaching within 25 m of a corridor; the setting `woodsSetback` at its default plants the same woods, at 50 m keeps every stand tree 50 m back and at 15 m lets them nearer than the default (schema 52), a stand planted thicker than the open scatter, back from play and on ground that holds a tree, none on the Redwood or the range, the sites and field the seed's alone, and every landscape's far-forest record one the ground shader can take, and its long-grass record naming families the model module carries; the understory trunkless and inside stands only). `tee-corridor` counts the open scatter alone against its target and its tee surrounds, per hectare of ground that can hold a tree (a stand stands back from every tee by design). `instance-cull` (its thinned-twin checks on the rebuilt Redwood Coast's `Blender_RwRedwood_1` since 7 November 2026) holds that a painted crown swaps only to the far twin it ships (or, where the packing step refused one because none kept the outline, `MESH_NO_FAR`, is drawn whole), by `farPainted`, and -- since 9 November 2026, when every model over 1,500 triangles got a far version -- that every painted crown big enough to thin ships one and is drawn with it; that inside the swap's band a crown is held by both meshes with complementary dissolves and a mesh that does not swap carries no level; and that Low (`thinTrees`) thins far trees but never one of the hole, and keeps a flying camera's ring. `low-trees` (the rule itself: every hole of a generated and a built course walked tee to green, none of the hole's trees thinned, a square's share never under its trees'), `ground-lod` (the ground's squares cover it once from near and far, a leaf's triangles are exactly the grid's, and what is drawn coarse stands off the ground the ball meets by under the tolerance in pixels), `far-cluster` (a far version has fewer triangles, the same box, the paint and the winding, and is not made where it would not save; the outline score finds nothing lost in a model against itself and finds missing canes and a clump; thin canes are stepped up past an eighth, and get no far version where none keeps their area).
- **The roads and the homes' streets** (`tests/roads.test.mjs`): no road, street or lane on play, on water or through anything built; every drive left reaches a road down a lane; every street joined; a house's front away from the fairway; a mailbox on the verge. The bench's `roads` metric holds the same rules over every landscape, but its fixture has homes off: run `node tools/bench.mjs roads --tier full --set homes=true` after a change to them.
- **The world round the holes** (Architect's pieces, the generator's since 2 November 2026, on every course but the range; the Architect suites -- `designer`, `architect`, `biome-architect`, `hand-tools` -- went with it, and `occasion` and `leaderboard` with tournament week). `paths` (cart paths: a network a course long, never within 10 m of a green, no step steeper than 30%, a dozen sharp corners at most, the path its own lie and never on a green, tee, sand or water (**red since generator 108, 6 December 2026, and left red**: points of one path on PATHS-T lie in a greenside bunker once the ground moved; a path router fault in code that is off in the game; TODO, *Fairway 1.0*, piece 6), nothing planted or built on it, out of play beside its hole, free relief off it stance and all and no nearer the hole, a creek it crosses bridged, and a ball dropped on a bridge stopping on its deck, in the penalty area -- both on Classic Parkland's BR-8 since generator 149 (BR-5, then BR-1, then BR-4, each lost its bridges when a land-first layout, and at 149 a large pond along a fairway, took the path off every creek: nothing owed, nothing missing); one network, every end on another piece or well clear of it, no short jog joined at both ends -- PA-2 Midwest, whose hole 10 pull-off sat in a pocket, included; no building or house on a path or with one through it, and the footprint test itself; no end stopping within 12 m past a junction or running on 8 m past a path it crosses (**red since generator 107, 6 December 2026, and left red**: PA-2 at 18 holes has an end 2.5 m past a crossing, and 8 of 11 land-first Parkland eighteens fail this or the stub check against 2 of 8 on Mountains; a known blemish of the path router made common by the new layouts, in code that is off in the game; TODO, *Cart paths, the clubhouse, the road and the lot are off*); no more than 2% of ends folding back on themselves; **every path over water is a bridge**, on every landscape -- no path point over a stream, pond, lake or ravine off a bridge, the clubhouse's link included -- and `paths` holds the clubhouses' height table to the models). `waterworks` (each landscape dresses its ponds its own way; rip-rap at the water and never on a green, tee, sand or path; fountains in open water, two at most, only where the landscape has them). `paths` also holds the owner's rule of 2 November 2026 -- no right angles, no dead ends -- on the courses that meet it and as a budget on the rest; `roads` (its "a street does not hang off another's tip and head back beside it" case on heartland RD-1, homes and facilities forced on, went red with the first, uncapped build of generator 109's easing -- a street starting 0.91 m from another's end and heading back, the street router on moved ground, off in the game -- and is green with the easing as built; TODO, *Fairway 1.0*, piece 6; no road or lot on anything played on seven landscapes; the lot beside the clubhouse, full or half size; a public road and a drive wherever a straight dry edge allows -- not on the Keys; a ball on a road reads Road, past the road is out of bounds), `story` (every landscape its own walls, farm, ruins, landmark and circle, the Heartland's corn by its red barn; everything out of play, off the paths and the water, nothing grown inside a building; a wall stops a rolled ball and is never out of bounds). `life` (every landscape its own animals; nothing on a played surface or inside a tree). `clubhouse` (every landscape's course has one; clear ground, facing the first tee, nothing grown or built on it or its lawn; the path reaching its door; a ball fired at it stops against it and is never out of bounds for it, with residential out of bounds on or off). `markings` (stakes, posts and rakes, every kind present; none in water, on a path, green, tee or sand; every pond staked and every bunker raked; posts at their distance just off the fairway; every rake in its bunker's sand at least a metre in; nine divots in ten within 16 degrees of the line to the green). `surface-field` (bunkers past the slots and only those marked; no field without one; the baked field's 0.5 line on the bunker's edge within 15 cm; the packed table texture keeps each table where the shader reads it; a turned green is one shape to `greenDistance` and `greenPoint`, and an unturned one the plain formula to the bit). `fountain` (the owner's review: every drop a parabola from the nozzle, apex 2.9-4.3 m, landing within 3.5 m; the plume filled from the water to the top at any moment; it moves; the same seed draws the same fountain; rings spread and fade, the jet breathes about 3.7 m). `hole-names` (every hole named, all different, Home last, seeded; no famous hole's nickname; the crest an escaped SVG; the flag red front, white middle, blue back where the cup actually is).
- **The ground a ball plays from** -- `grounds` (the overhaul's ground types: a row in every table -- bounce, roll, skid, lie, relief rank, roll hop, sound, map colour, HUD label -- no restitution a dropped ball could gain height from, the orderings that make each one itself, what may stand on each, a pitch running further on rock than in heather, the shot card naming the ground).
- **The carpet round the camera** -- `floor` (floor.js, Fairway 1.0 piece 1 slice 1: since the last five (30 November 2026) every landscape has a carpet and none names `none` (a record of nothing but `none` still resolves to the old ring), its rough a lawn but Seaside's and Badlands' fescue kinds and Desert Mountain's scrub, and on every carpet every ground that grows grass has a kind; the last five's ring wholly of rough against 0.9.24's ring at the landscape's own tufts a tile plus the course-wide blades it frees, on every tier, with Desert Resort's full lawn (every tier) and Redwood's (Low, Medium) pinned at their triangle counts and biomes.js `THINNER`'s version of each under; Southern Pines' wiregrass one draw a tile over the old ring's bound, said in the test; the scrub kind seven fine blades with its records' shares, `vary` the family's shape with the stands' variance and nothing else, and floor.js `GROUND_TONE` found in ground.js's hardpan and waste text; a ground's entry may carry the landscape's own height for its kind and nothing else of the kind moves, `colonyShapes` is not a ground and sets the colonies' draws, each landscape's native carpet tops out no taller than its shortest long-grass family's tallest clump, and (since stage C) each landscape's native ground grows its leading long-grass family's stand, still a fescue kind, with no stage-B `accent` override left; every tier's ring reaches the end of its fade from anywhere in the camera's tile; tiles nearest first, (2r+1)² of them; 1,600 candidates a tile or fewer on every tier; every tier draws the same jittered grid, one patch a cell, from the carpet's own hash, and a lower density grows a subset of a higher one's patches where they stood; the thinning with distance keeps every patch near the feet, falls monotonically to its share by the fade, and its GLSL is written from the same numbers; the paint at a spot is the tint on flat open ground with the cues off, lighter on a crown and toward the sun, darker under trees, drier on a slope; every number of floor.js `PAINT` is found in ground.js's shader text in the expression it comes from (a number changed on one side only fails; a new term or reordered formula does not); the ring centres on the ball in play, else the camera, and slides there -- only for a play camera, and held on the ball out to 48 m so a camera at the 40 m line does not swap it; a patch seeded, its kind's blades, no taller than one, its roots inside its footprint; since p8, nothing cleared for the ball, the aim or the camera -- `CLEAR` the lane alone, nothing lowered round the ball or on the aim's side, only heights in the lane under the eye's line to the ball, its GLSL written from the same numbers; the carpet's patches' triangles under the old tufts' and their draws no more, on every tier, every carpeted landscape (`patchBudget`, the patches only); since the review (30 November 2026), the heath and the forest floor fading on 0.9.24's 28-48 m or further, on a ring that reaches the fade's end and is no wider than the old ring, with no more cushion candidates than it had; across the rough's edge with native ground the share of native patches following the paint's share and their mean height rising evenly with it, each ground's own kind and height at either end and a tee's edge still holding native grass to the lawn's height; a tip worked out against its own ground and two grounds sharing a mesh only where their tips agree within `TIP_MERGE`; the paint read again on a cue or tint moved, or the sun turned past 3 degrees and not before; a shader patch that misses throwing; the long grass's old models' triangles and parts read from the shipped meshes; and, since step 2 stage A, the long-grass colonies on a carpet landscape -- since stage C each its own family's (floor.js `FAMILIES`): all nine families and tall fescue with a look and every family a carpeted landscape plants with a colony shape; a colony patch 12 to 40 triangles, heads counted, grown by no ground's carpet record, taller at the middle than the rim, each blade's root its base's middle and each head's vertices its own colour, the heads its family's (none for sedge, three fingers for bluestem's turkey foot), standing on stems above the leaves within the patch's height; a family's blades splaying out (sedge) or any way (fescue), drooping (sedge lower than wheat), taller blades further toward the accent, the stand's tip half way from the paint to the family's colour at each blade's point on its run, and no stand carrying heads or more blades than the lawn the budget counts; a short clump no narrower than one `COLONY.seen` tall and none wider than 1.3 of its shape; a colony's heads, root share and variation packed into its instance colour and back out (in float32 too), the tip done to as the paint did to the ground's base, and the shader written from the same numbers; stage C's native stand past the carpet (no longer built: `NATIVE_LOOK.farStand` 0) spending its count evenly, covering its ground and never over its cap; since the native look (30 November 2026), a stand blade showing a third of its tip colour straight and 77% at a ramp of 4, every family's stand kind within the lawn's 14 triangles a patch with a head of four triangles or fewer on a share of its patches, its heads' own colour taken whole and shaded toward the base, the stand landscapes' Low and Phone colony clumps no more triangles than stage C's and the full clump broader but not more, Seaside's colonies, native carpet, streaks and ground unchanged, the under-tint's ratio taking the paint its share of the way to the leaf, and no far stand on any tier; pine straw's painted share following the ground's five samples and blend and the carpet giving way to it; a clump today's height at a colony's middle and never taller further out; and the colonies' triangles and draws under the clump models' on every tier, every carpeted landscape, from each family's measured models). **`carpet-wiring`** (the review) builds Seaside's, Classic Parkland's and (since the last five) each newly carpeted landscape's vegetation in Node, grows the ring round a ball 23 m ahead of a play camera, and compiles every carpet material against three's own toon shader: the carpet's clearance and fade, the colonies' clearance and (Seaside's, the only far blades since the native look; Parkland has none) the far blades' sink are in the text (every carpet patch throws on a miss); the far blades also end at a reach (their own `beyond` sink, each mesh carrying `cullReach`), and on every tier that reach is at least the long grass's and starts shrinking no nearer than 100 m; Seaside's cushions and far domes fade on one range from the ring's centre, with tiles at the ring's outer row; every landscape grows a carpet, and the last five (Prairie on native ground, Badlands, Desert Resort and Redwood on rough, Desert Mountain on hardpan) and Southern Pines on its waste build, grow round the ball and compile on High, Low and Phone with no old-ring fade (until the last five this held the Prairie's near ring as 0.9.24's text); Desert Mountain's scrub one mesh; Southern Pines' wiregrass its own mesh, rooted in the sand's paint, the aim line over it; Badlands' course-wide blades ended at the far-blade reach; Parkland's native stand (tall fescue's stand kind) tipped against the native ground, each blade at its own point on the family's run and each head its own colour shaded toward its base; every carpeted landscape's colonies grown only in its own families' kinds for the tier (`colonyKindFor`), in no more meshes than the models drew, every vertex its family's colour (a stand landscape's body darker and richer, its heads their own colour), heads only where the family has them, each instance's packed colour sound and the colonies' shader writing three's vec4 colour; on Hawaii and Florida, High, Low and Phone, no far stand mesh, no native patch and no single scatter blade on native ground (within 0.9.24's course-wide count, which is not spent there at all); the ground shader's text painting native ground with the under-tint and the far tint on the carpet's own thinning and fade, and the Pacific Northwest's painter rooting its blades in the same ratio, set on the ground's uniform, centred on `floorFocus` (Seaside: no tint); since the tussock round (30 November 2026), on all nine stand landscapes the far native paint from the uniforms vegetation.js sets nearer the palette's native colour than the rough's and no more than `NATIVE_CAP` (.25) of the way to the stand's leaf (it prints each landscape's figure), the painted tussocks' mean the JS twin's; (but on the owner's green, floor.js OWNER_TINTED: Florida, Hawaii and the California coast, held at the tints he chose); since p8, Florida's and Hawaii's stands fine and continuous on the carpet's one material, the ground's text without the tussocks, no carpet or colony shader reading an aim or shrinking a patch for the ball, and the view's grass top for the aim line (the stand's top on native ground clear of a tee and its carry, and no more than the faded height inside their fades -- since generator 118, whose Hawaiian Resort lays native ground in a carry on the test's seed --, nothing on a fairway; Prairie's bluestem since the last five, when no landscape is off a carpet) (and in floor.test: the cover lever's share and subset, the lane under the eye's line to the ball, Florida's plume slim); Northern Woods' colonies in its own tone; every carpet material lowering the lane by each blade's own root; the colonies on Florida, Hawaii, Lowcountry, Parkland, Southern Pines and Mountain on Low and Phone no more triangles than pinned (Southern Pines re-pinned at generator 114 on its new land-first course, 88,416 on Low, 62 over the old course's count; Mountain re-pinned at generator 128 on its land-first course, 214,868 on Low against 203,711, +5.5%, a drawing cost listed in RESEARCH, generator 128); a cue moved rebuilds every tile and repaints the colonies on Parkland, and on Seaside repaints every far blade mesh too, a 1 degree turn of the sun does not and a further 5 does; and a free camera keeps the ring at its own feet. **`carpet-contrast`** (the rough's contrast, 30 November 2026) holds the lawn's and the stands' colour levers to the paint at every stop of floor.js `CONTRAST_STOPS` (since the last five also the Badlands' `grama` rough at the stop drawn: its levers the lawn's, within 1% of the paint from every height, tier and distance, and over the stop's contrast floor, through the same rasteriser at grama's own height): the stop drawn is one of them and the lawn and stands carry it, each stop stronger than the last; each blade's spread averaging 1 by area with stems and heads untouched, and carried in the ramp's root colour so a ramp of 4 scales the whole blade alike; each patch's colour averaging 1 over a tile and any 8 m circle, a lighter patch a touch yellower, and a kind without the levers (Seaside's fescue) exactly as before; every family's stand moving its average under 1% for a cream-over-green and a green-over-gold look, its run never past its cap; the same triangles a patch; and, through a small rasteriser of real lawn patches over flat paint (tests/carpet-contrast-raster.mjs, not a test file), each stop within 1% of the paint from 13 degrees to overhead and at 0 to 24 m past the ball with the card's thinning, the fade and the densities 1, .75 and .5, and its s.d. between screen pixels at the ball above its own floor (5%, 7%, 9%). Since the carpet's end (1 December 2026) it also holds that end, on High, Low and Phone from knee height, the play camera and a slope falling with the eye (seen at a constant 10 degrees), in 4 m bands from the ring's centre over the paint with its detail-atlas grain: the mean within 1% of the paint in every band and .2% past the carpet, the texture falling no more than 5 points from band to band, and from the fade's start on within 1.5 points of the bare paint's own; and that the lawn's mottle is on the card (`patchColour` gives the paint alone, `easeGlsl` carries the same numbers). How the carpet LOOKS is judged in pictures (`tools/capture/overhaul.mjs`, views `rough-eye`, `rough-feet`, `h1-tee`, and `colony-eye` for a colony, on Ultra, Low and Phone; `tools/capture/rough-ball.mjs` for the ball in the rough, the aim line, the same with the clouds' shadows off, the ball in a long-grass colony, and two wind stills; since stage C with `--ground edge` and `--ground native` on every carpeted landscape, and `--build` for the same stills from the kept 0.9.24 build). Not seen: High and Medium, the carpet from a moving camera, gust fronts in motion; the frame rate not measured.
- **The ramp's clamp** -- `grass-ramp-clamp` (5 December 2026): floor.js `RAMP_FRAGMENT`'s factor, read from the shader text and run in JS, keeps a blade's colour between its root's and its tip's a little outside the blade (x and y slightly below 0, or past 1, ramps 1, 3 and 4), equals `rampAt` inside it, and the text carries `clamp(vRamp.y,0.,1.)`; the old `min(1.,vRamp.y)` is shown to throw the colour past the tip (RESEARCH *The grass's shimmer*).
- **When the graphics are lost** -- `graphics-lost` (5 December 2026): the words graphics-lost.js picks: lost while running says the graphics stopped and offers Reload, and calls the round saved only when told it is; a startup whose message names a block or a context loss (the browser's own reason, joined to three's generic error) says to quit the browser completely, by file or served page; any other startup failure keeps the old needs-WebGL-2 words; none of the new words carries jargon. The wiring in main.js is played by the smoke journey `graphics-lost`.
- **The carpet's performance pass** -- `carpet-perf` (1 December 2026): the thinning hash's GLSL text run as uint arithmetic against floor.js `thinHash` (equal on 20,000 points, evenly spread); `tileShown` never cuts a patch the shader's keep would show, on High, Low and Phone, nor any patch of a group with heads short of the fade's end; real rings (Parkland High and Phone, Desert Mountain Low, Southern Pines and Hawaii High) hold each mesh at exactly the patches that grew, in hash order, the hash of the position the card reads, and drawn to the bound; the carpet's keep and its early out come before the wind's gusts in the compiled text; the plain and the eased carpet are one cache key and one text on Parkland, Hawaii, Desert Mountain and Southern Pines, and the eased uniforms carry the numbers the text carried; on every lawn-rough landscape whose scatter is skipped whole, the old per-blade test finds nothing it would have drawn. Since the card's round (the same day): the carpet's one-tap shadow chunk (the 2D taps gone, the cube shadow kept, the shared chunk untouched, the carpet's program inlining it); the dark point light's skip on three's lights chunk and on CSM's, run through three's own loop unrolling for two lights with the braces matched, the text either side of the point lights' block unchanged, and applying it twice changing nothing; the lane's early out in the compiled text. Since the processor's fixes (the same day): after the ring re-centres it holds no tile `Group`, every carpet mesh sits at the identity with `matrixAutoUpdate` off and `renderOrder` 0, and the meshes, their order and their settings are those of the module loaded with `FLAT_TILES` off (`tests/switched-off.mjs` loads a src module with one switch line flipped). `instance-cull`: an empty see-through copy is out of the scene and keeps its buffers and geometry with no dispose call, a copy with trees is in and its material is still found by a walk of the scene, and with `SEE_COPIES_ON_DEMAND` off every copy stays in.
- **A cloud's shadow on what the wind moves** -- `cloud-shadows-wind` (30 November 2026): a tree's, a tuft's, a rooted tree's, a flower's and a plain toon material, each with the cloud shadows applied, compiled against three's toon shader through three's own include step: the world position the shadow is read at is written after the projection and read by the fragment (on a wind material it was never written until then: windMaterial replaces the `<project_vertex>` the patch hooked), and a shader with nowhere to hook is left whole rather than half patched. Since 1 December 2026: no matrix-matrix product is left in the haze's and the cloud shadows' hooks (world-point.js), and the carpet's per-vertex haze and cloud shade (`CARPET_HAZE_AT_VERTEX`, off in the game) compile to a text with one world point, in the right order, whose values on black and on white give the haze whole.
- **Drawing, by structure only** (no test loads `renderer.js`) --
  `ground-shader-structure` (also: how many times the ground painter is called), `green-cue-wiring` (also: the ground-reading
  choice writes every cue, and an old record adopts it once; since 25 November
  2026, the slope's drying and the drier patches go through `dryTurf`, which
  holds the turf's colour, and no plain multiply by the tint is back -- what it
  looks like is seen in captures, `bench/shots/grade/grade-shots.mjs`, local),
  `ground-derivatives` (1 December 2026, the Phone tier's bands: in the ground's compiled text `edgeIn` takes the pixel's footprint where two holes meet, `edgeSeam` and `edgeFoot` are taken before any branch, and the Phone program's sand after the hazard skip takes no `fwidth`),
  `turf-ladder` (since 26 November 2026: the owner's pick, green 44 over
  fairway 34; every landscape's playing turf one hue in its fairway's, in
  order of lightness; every season keeps the fringe and green in the
  fairway's hue; the shader eases every turf edge in and keeps a mown
  slope in its own hue),
  `colour-lab` (since 26 November 2026: every landscape's green to the
  sliders and back, a damaged store read as far as it is sound, the Copy for
  Claude text naming each changed landscape and surface; the window itself
  driven by `bench/shots/fringe/colour-lab-check.mjs`, local),
  `mowing-styles` (since 26 November 2026: the styles' defaults are how
  every course was, a built file carries and wins with its own, the shader
  cuts each surface in its own style with a fairway's passes in the world,
  and no green has a clean-up lap while a tee keeps its own;
  pictures with `bench/shots/fringe/mowing-shots.mjs` and, before and after
  the green's lap went, `green-edge-shots.mjs`, local; the schema 47
  save in `settings-schema`),
  `fringe-look` (since 26 November 2026: every landscape's fringe colour at
  least 45% of the way from its fairway to its green, and a painted fringe
  mown as one lap along its own edge, no rings; seen in `bench/shots/fringe/fringe-shots.mjs`,
  local), `glsl-reserved`,
  `three-namespace`, `flood-shadows` (five samplers since the tables were packed), `instance-cull` (also: a mesh with a reach drops
  whole squares past it and only those; a near-shadow plant casts into the nearest map alone; the Phone tier's shorter near ring drops the squares behind the camera, and the next cull has 60 m again; its own thinning figures set by its cull and cleared by the next; since Fairway 1.0 a cleared tree on a mesh that asks is drawn see-through by its own mesh, its level in its colour, cast into every map, and solid again when cleared no more; a mesh that does not ask is hidden as before, and the see-through mesh is warmed with the rest; the see-through pattern is the 4x4 ordered matrix, level L dropping exactly L of 16; the near ring keeps the same squares with NEAR_UNSEEN on or off, out of view past 25 m counted unseen), `occlusion`, `clouds`,
  `mist`, `daylight` (its bounce check reads the sky half through `hemiSky`
  since 3 December 2026; its "no lit shelf just below the horizon" checks
  the ground tint, `tintAmount` and `nightness`, and no longer the air's
  tint, which stays twilight to six degrees under on purpose; since B2 step
  1 the crown glow's curve: nothing from 20 degrees up or at and under the
  horizon, whole from 6 to 2 degrees, rising from 20 to 6, never above 1,
  0 at every landscape's noon and whenever the moon is the key light, dawn
  the same as dusk), `evening-fill` (Fairway 1.0 piece 2, step B1, 3
  December 2026: the hemisphere's sky half at a low sun; 11 tests -- `off`
  is the old arithmetic at every hour; every strength is the old light
  with the sun 25 degrees up or more, and the old night to the last digit
  from six degrees under (`DUSK_END`, since the light after sunset); from
  the horizon up the medium light is the light before the hold, to the last
  digit (pinned at five hours on three landscapes); after sunset the light
  a player is shown (sky half x `hemiScale` x `exposureScale`) never rises,
  holds exactly half golden hour's from 1.5 to 3.5 degrees under and never
  exceeds sunset's, and `off` holds nothing; between 15 and 3 degrees
  the value rises by the strength and the hue cools; the ground bounce never
  rises from 12:45 to 22:00, and below 3 degrees the sky half only falls; a
  landscape with no light record, an unknown strength or a broken one fall
  back; golden hour's lift per strength pinned), `crown-glow` (Fairway 1.0
  piece 2, step B2, 3 December 2026, rewritten 5 December for the owner's
  Bolder 1; 5 tests: the glow's numbers pinned (`CROWN_GLOW_CEIL` 1, the
  powers 2 and 1, the gain 1.5) and `crownGlowAt` on a round crown with
  the sun dead behind it -- nothing moves at glow 0 or with the sun behind
  the eye, the coordinate never below the unglowed one or past the
  ceiling, the gain never under 1, the light never below the unglowed
  light, the middle of the disc unmoved and darker than its outer part,
  the weight never falling outward, the worked rows (r .5, .866, 1), and
  a floor kept as the reason it is a pull; the shader's weight is times
  `isSun` (a lamp adds nothing) and its added light times the light's
  colour; the share of the disc that rises by one ramp step printed, more
  than half of the outer half; R1, built and
  switched off: the game's `CROWN_SHADOW_CODE` is true and its crown carries
  no head, and with the switch turned (a copy through switched-off.mjs) a
  painted crown's program, built as three builds it (includes, light counts as numbers,
  loops unrolled, three's defines first) and run through a small
  preprocessor that throws on any `#if` it cannot read, has no shadow
  coordinate, no shadow-only world position and no `getShadow(` by day,
  with CSM's cascades, and under the lamps' spot shadows (where the
  lamps' own coordinate stays), while the same preprocessor finds them
  all in the game's own form, and R1's text is the game's plus the head
  byte for byte; bark keeps its shadow; and every mesh on a crown's
  material, the cull's copies included (which keep `rimLit`'s patch), has
  `receiveShadow` false on three landscapes and all
  five tiers. R1's crowns are built with no view, so without the glow: R1
  and the glow together are not tested. The glow's curve itself is in
  `daylight`), `greens-lit`
  (Fairway 1.0 piece 2, step B3 and its savings, 4 December 2026; 13 tests:
  the low-sun curve -- 0 from 20 degrees up and at and below the horizon,
  whole from 8 to 2, no step anywhere, and on every playable landscape 0 at
  noon, under .01 at its default hour, no step through sunrise or sunset and
  dawn as dusk; the strengths, medium the default, the uniform the curve
  times the strength; the reach -- 1 on the green, 0 past 1.5 m and on sand
  and water, no step at a collarless green's edge; the shadow term -- a lit
  pixel never moves, a shadowed one gets back lift x share and never more,
  and the share let back printed by sun height and strength; `thinGroundShadow`
  on three's and CSM's lights chunks, with and without light-skip, changes
  only the directional shadow's strength (once and three times), never the
  lamps'; the four switches' defaults (B3 on at Medium since 4 December
  2026, the owner's word; the key v89); the ground program, built in Node:
  a switched-off copy (through switched-off.mjs) has no trace of B3, and
  the committed ground.js, B3 on, is that off text plus exactly four
  additions, no new sampler, one text for any strength; P1's text is the switched-off text
  plus the skip and nothing in the skipped block writes outside it or takes
  a derivative; P2's processor terms equal the shader's over 4,000 sun
  directions and its text and uniforms; the Phone baked fragment is
  4edf5a87's word for word by default, B3 adds only the alpha (one minus the
  weight), P3's difference is `2 w (1 - w) (sa - sb)^2`; the renderer's
  wiring by its text, the bake's clear left at alpha 1. The program text
  against the commit before, to the byte, is
  `docs/studies/fairway-1-0/p2-greens-lit/before-text.mjs`, local, with
  git), `far-shadows` (Fairway 1.0 piece 2, step B4, 4 December 2026; 12
  tests: the switches, one tap on and the ease on at A; the ease, the reach
  fade and the lift with the eye's height at their ends with no step, the
  start always below the end, the overview with neither ease nor fade, and
  Off exactly 1 everywhere; the small step the ease A would make at the
  100 m seam in the screen's corners bounded under half a percent; CSM's
  sun line found once in three's real chunk, with and without light-skip,
  never in the stock chunk, and made one per cascade, the nearest verbatim,
  checked through a small preprocessor for each unrolled cascade; the
  floodlights' line and the light-skip marker untouched; B3's scaling after
  B4 in every combination; the ground program in every combination of the
  two switches and the fallback with B3 on and off: without cascades (and
  with CSM's chunk left installed after High to Low) the switched-off
  text, key and uniforms, with cascades exactly the planned additions and
  no new sampler; the committed ground.js carries the one tap and the
  ease at A, only with cascades, and without them no program is handed
  the ease's uniform. The text against the commit before both, to the
  byte, is `docs/studies/fairway-1-0/p2-far-shadows/before-text.mjs`,
  local, with git; and since 9 December 2026, piece 6, a thirteenth: the
  steep-face fade, `STEEP_FACE_FADE`: its exact text, no sun and no
  uniform in it, whole on ground flatter than about 32 degrees and none
  on a wall, in the middle and far cascades only with the nearest still
  three's line, the key's `S`, and every switch combination carried
  through the same checks), `sky-clouds` (Fairway 1.0
  piece 2, steps A2 and A3 and bank shadows steps 1, 4 and 6, 3 and 4
  December 2026; 36 tests: the bake is 512 x
  512 RGBA8; the banks' R and G are A2's byte for byte (hashes taken before
  A3) and the streaks' amount touches only B; B holds streaks in
  proportion to the record (none at 0, more with more, under a sixth of
  the sky at the most) and every landscape sets its own amount; the same
  for a seed and different between seeds; a missing or partial record
  bakes the default; all three channels tile across both edges, by the
  mean and worst step at the wrap against the busiest column inside, with
  a control that a cropped bake fails the same check; every
  one of the 15 landscapes carries its own `cloudBanks` record and the bake
  lands within 2 points of its cover; the desert sparse and the northwest
  heavy; a bake under a loose 500 ms; the drift follows the wind's bearing
  and strength; the banks' light is the real sun by day and moves only in
  small steps across sunset, where the dome's own `sun` jumps; noon's lit
  side is the old cloud white, golden hour's lit side warmer and brighter
  than its shade, midnight dark; the streaks white and faint at noon
  (`STREAK_DAY` of their evening opacity), full and warmer than
  the banks at golden hour and nearly gone at night; the wide glow faint
  at noon, strong at a low sun, zero at night and turning under 2 degrees
  a three-minute step across sunset; the GLSL has no `fbm`, exactly two
  texture reads (the streaks from the first one's B), the streaks faded
  out toward the zenith by `STREAK_FADE` and weighted across their axis
  (the bake returns a unit `streakAxis`, the same for a seed, which the
  streaks lie along), no reserved words and
  no integer literals, and declares the uniforms `addSky` supplies; and,
  read as text, `addSky` has lost the noise and its uniforms, keeps the
  moon's noise, draws the glow before the stars, the streaks and then the
  banks after the stars and the moon, and sets the texture's wrapping,
  filters and mipmaps; and the bank shadows' arithmetic, which the dome
  and the ground's bank shade read since steps 2 and 3 (RESEARCH, *Shadows
  from the painted banks*):
  the ground scale is the dome's, 12 km a tile, and no landscape's `size`
  changes it (every record's shade share over a tile within a point of its
  cover); the read is the card's bilinear on R at texel centres, repeating,
  with the cut's band pinned; from 3,000 random ground points, light
  directions (down to the plane's clamp) and times, the dome standing there
  and looking at the light reads the same uv as the ground, in float32 as
  the card adds it, within a millionth of a tile; the ground's shade does
  not change when the camera moves, while the dome's offset moves with the
  walk; the shade drifts at 9 + 1.6 x wind m/s toward the wind's bearing,
  the dome at the same rate; the wrapped offsets stay in [0, 1) (in
  float32 too), equal the unwrapped sum modulo 1, and keep a float32's
  precision 50 km out and 100 hours on; the hard footprint's share over a
  tile lands within 2.5 points of cover .12, .3 and .46; and the strength is
  full at noon and half under the moon (`MOON_SHADE`), none on the horizon,
  and walking every landscape's evening and morning a game minute at a time
  it steps under .12 a minute, is 0 on both sides of every sun-to-moon swap,
  and its pattern moves under 150 m a minute while it is on; the moon at
  half (4 December 2026): by day the strength is the fade alone, by night the
  fade on the moon's height times .5, a solar with no `sunUp` is the sun,
  and walked ten game seconds at a time on every landscape it is 0 on both
  sides of each swap and steps under .03; step 6, the soft shade: the two
  numbers in one place with B the default, A, B, C in order and the blur's
  radius 3; the soft cut
  monotonic in cover, 0 at the band's foot, 1 at its top, a half at .5;
  `bakeBankShade` writes A once and nothing else, bakeSky still leaves A at
  255, and the twin's level 0 is A's bytes (built from R, the same before
  and after A is written); the blur keeps the footprint's mean, and a texel
  with only full footprint (or none) for 9 texels round is in full shade
  (or none); the twin's levels are 2 x 2 averages read trilinearly and
  clamped; and per option on Classic Parkland, the Pacific Northwest and
  Desert Resort, printed and bounded round what was measured: the edge
  width (A 30 to 65 m, B 110 to 170, C 190 to 290), the half-way line
  within 4 texels of the drawn outline (6 for C), full shade on more than
  a quarter of the cover and the mean within .06 of it; step 4, the sun's
  shafts behind a bank: one tap of `sunCover` is the dome's own lookup
  toward the sun from the camera at 500 places, times and heights; the
  cover is 0 to 1, exactly 0 often in clear sky (full shafts) and exactly 1
  often deep in a bank, 0 once the whole patch is under the dome's horizon
  fade and never above the fade of its top tap part way up it; and with
  wind 20 mph and the camera still, ten minutes of frames at a sun 8, 12,
  30 and 60 degrees up cross banks and step under .08 a frame, under a
  quarter of one tap's step), `bank-shade` (bank
  shadows steps 2 to 6, 3 and 4 December 2026; 8 tests, read as text: the
  ground's GLSL read carries the twin's own scale, one `textureLod` of A at
  `bankBlur` cut by `bankSoft` (nothing of the crisp .488 to .512 cut), no
  derivative, branch or loop, and done in JS with the scale from its text
  and the band and level from the uniforms equals `bankShadeAt` at 300
  points for the default and each of options A, B and C; the soft shade's
  uniforms start at the constants (B), each build gets its own, nothing in
  renderer.js, main.js or cloud-shadows.js writes them, and A is written in
  the shade's block before its uniforms and nowhere else; the dome's lookup is
  `q*bankScale+bankOffset` with no clock and no `bankWind`; one form only
  since step 5: cloud-shadows.js exports no switch and no disc packing, its
  uniforms are the six the bank read needs, no material carries a
  `BANK_SHADE` define, no disc uniform is left in the shader text and
  src/clouds.js is gone; a patched toon shader run through a small
  preprocessor makes one read of the bank texture (one sampler, as before),
  applied on a line with no
  branch round it, declared before main, and none at all where spot-light
  shadow maps are counted (the shade there is 1); the vertex shader writes
  the world point and reads nothing; a material is patched once, and the
  patch reaches the toon, Lambert, Phong and standard templates sharing the
  dome's texture; in renderer.js `updateBankShade` writes the dome's offset,
  the ground's shift and a strength of 0 under the floodlights from one
  `bankShadeFrame` with `elapsed`, called after the clock and the camera
  move and before the draw, the water probes' own offset, the shade built
  only with `quality.clouds` and the dome's texture, `cloudDepth` written
  once, and nothing of the 3D clouds, their packing or the switches left;
  step 4: the shafts' strength reset to 1 each frame, worked out only where
  shafts are drawn and not after sunset, from `sunCover` at `sunDir` and the
  frame's offset, multiplied into godrays.js's intensity, before
  `godRays.render`; and only High and Ultra have a cloud depth, the other
  three tiers 0. `clouds` (the 3D clouds' discs, drift, wrap and fade) and
  `cloud-pack` (the discs packed for the view) were deleted with what they
  tested in step 5; the one living idea in them, that the shade falls where
  the light throws it and not under the cloud, is `sky-clouds`'s *from any
  ground point the dome shows over the light exactly what the ground reads
  there*),
  `floodlights` (also, since 8 November 2026, no more live lamps than a card's
  shaders hold: `lampBudget`), `distant-flags`,
  `auto-resolution`, `ui-scale`, `roll-hop`, `toon-ramp` (the overhaul's coloured
  ramp: grey without a shade colour, brighter step by step in every landscape,
  a shade colour moving the hue and not the brightness).
- **Cameras and maps** -- `waterways-tours` also checks `treeBlocksView` (a tree on
  the line or filling the frame near the camera is cleared, one behind the ball,
  behind the camera, far off to the side, or under the line is not) and
  `viewClearing` (Fairway 1.0: never a tree behind the camera, never one
  beside it outside an upright phone's picture, always the camera's own crown,
  the line to the ball within 30 m as before); `vegetation-variety` that the
  camera's own crown is cleared at the inside level (14) and every tree mesh
  asks to be see-through; `flight-trees` (a tree in the way: a trunk on the
  line, a crown off the pole, over the top, a bush, a ball against a trunk, a
  tree on higher ground, the first tree and the first trunk beyond, one landed
  into, which kinds show as one setting, the crown as the leaves' own shape --
  a punch under the branches, a spire's narrow top, a cactus with none -- the
  flight laid on the hole, and `previewFlight` on `previewTrack`'s ground
  track); `tree-way` (the ring:
  hidden with nothing to show, placed in the world, quiet for a crown, facing
  the camera at one size on screen, folded while the aim line is hidden,
  shown for a compile; the aim line bright to the tree and dimmed past it);
  `camera-flight`, `approach-camera`, `tv-camera`, `chase-camera` (follow
  the flight on a bearing fixed at the strike: the camera's angle to the ball
  never changes; a putt's first frame is the aim view's for a 0.5, 1.5, 5
  and 15 m putt; since piece 5 part 2d it eases in by the nearest the ball
  has been (`puttCloseness`: 0 until within min(4 m, the strike), 1 at an
  eighth of that), never backing off, always on the aim line, resting at
  2.6 m back; a ball that rolls away again keeps the closeness; the look
  turns onto the cup; a putt running 0.7 or 1.5 m wide past the hole rests
  the camera, the look within 30 degrees of the line and the ball in the
  picture; the renderer's spring simulated for 0.5, 1.5 and 5 m putts at the
  game's speed and at a quick putt's (rate 3) settles within a second of the
  rest point, never moves back, keeps the ball in the picture and moves at
  most 1.5 m in 0.1 s (`PUTT_SIM=1` prints the figures); at rest after a 5 m
  and a 1.5 m putt, a ball walked out from the cup 5 cm at a time (back to
  3 m, sideways to 4 m, back-and-side to 3 m) stays within 85% of the
  half-frame, the cup in the picture while the ball is within 1.5 m, the look
  never under the camera and turning at most 2 degrees a step (the 1.5 m
  putt's ball more than 2.75 m back, under or behind the camera, only
  reported); `PUTT_RIG.easeIn` false gives the old numbers, the stop
  inside 2 m included; the `shotCamera` setting),
  `camera-orbit` (the drag round the green and aim point views: no turn
  leaves the view as it was, a turn keeps distance and height, the tilt stops
  at 5 and 85 degrees and turns back at once, the wheel stops at a third and
  two and a half times as far), `summary-view` (9 December 2026, about 35 s:
  the hole-out overview starts behind the tee down the hole's own bearing,
  camera.js `holeBearing`/`summaryOrbitPose` -- the cup inside the middle
  80% of a 1920x1080 screen at the orbit's start on 60 Endless holes and on
  every hole of a 9-hole course on Redwood Coast, Prairie and the Desert
  Resort (18 of the 60 fail with the old fixed angle); a hole along world +z
  keeps exactly the old angle, pi, and the green view's offset unchanged;
  the orbit still turns; the green view stands beyond the green on any
  bearing), `projector`, `course-map`, `green-map`,
  `shot-views`, `shot-data`.
- **The capture tools** -- `capture-mux` (the MP4 and WebM files the clip
  recorder writes hold together: boxes and elements fill the file, the frame
  tables name every frame, key frames marked; the writers refuse no frames, a
  missing avcC and a first frame that is not a key frame; docs/CAPTURE.md).
  Whether a clip plays is checked in a browser at the end of every recording.
  mux.mjs's readers (`probe`, `readMp4`, `readWebm`, since 18 December 2026,
  behind `clips.mjs --probe` and `gifs.mjs`) have no Node test.
- **The interface audit's rules** -- `ui-audit-rules` (tools/ui-audit-rules.mjs,
  the 1.0 polish): each rule shown a made-up layout that breaks it and one
  that keeps to it -- overlapping controls, leaning neighbours compared at
  their middle, tight lines of text, covered things skipped, clipped text and
  ellipses, off-screen with and without a scroll box, off-centre content,
  the double yellow boxes against chosen-yellow-beside-white-cursor, two
  cursors, touch targets, contrast and small text, and the known list.
- **Words and pictures on the menus** (the 1.0 polish) -- `tips` (every key a
  loading tip names is in keys.js, a tip naming a key lists it, 10-15 short
  plain tips, the splash reads the build's list), `picture-loop` (the
  landscape pictures' schedule, one picture loaded until the next fades in,
  reduced motion holds still, no card no timer, a card redrawn does not stack),
  `last-play` (Play again: kept as started, a friend's challenge never, a
  deleted course not offered, a damaged entry or refusing store harmless, at
  most four golfers, its line in plain words).
- **The 1.0 interface** (branch `ui-1-0`, from phase 0) -- `ui-layout` (the
  canvas for 16:9, 16:10, 4:3 and 21:9, the bands, the leaning sheet's corners
  on the 60 px margins at every height, columns that never overlap, the canvas
  filling the screen at every Text size and its 1024 floor), `ui-palette`
  (every biome has a complete palette and no two share one, readable text over
  a light and a dark picture, which biome each screen wears, the menus
  following the week), `ui-kit` (every class `uk-` and every rule scoped to
  `.uk`, no colour on a straightening wrapper, nothing leaning and no rounded
  corners (square since 28 October 2026), selection a square ring, the
  stylesheet's sizes match the rules, the two font files are local woff2
  with their licence, text escaped).
  `ui-settings` also checks every in-round setting is a tab of the one
  Tools & settings window and only the monitor opens a screen, that the tools
  tray is its first tab and never a `renderPanel` panel, which tab the window
  opens on (`windowTab`: the one asked for, else the last used, else Tools),
  and that T opens it on Tools or closes it from any tab (`toolsKeyStep`;
  5 December 2026). The smoke harness reaches settings through
  `t.settings(tab)` (pause → Tools & settings → the tab), the tools through
  `t.tool(id)` (the TOOLS tab if the window is open, else T on the round
  screen, else on a phone the pause list's Tools & settings row and the TOOLS
  tab), the cameras with C and G, and the mid-round group through *Golfers &
  rules*.
  `keys` (UI/UX pass: every key listed once, Tab is the numbers and ? the
  list, each tool's key matches, the swing strip by input, main.js answers each
  key, a step passed without what it needs is not ticked, and Esc on a step
  sheet goes back one step, closing only from the first). The smoke harness's
  `closePanel`/`closeDrawer` press Escape until the sheet is gone, and
  `leaveMonitor` and `closeTools` close the Tools & settings window (by its
  "Close Tools & settings" button) that Esc in the monitor screen goes back to.
  `round-hud` (phase 1: what the round screen's pieces say -- hole slab, conditions,
  club, scores with a real minus, golfer cards, keys, the ball light, the
  camera's name beside the wind, the aim point's distance left to the hole, the
  tree-in-the-way words: a trunk strong, a crown quiet, nothing else -- and
  how large they are drawn: the club panel and the meter, and the slab and the
  cards, never meet at any tested size or Text size).
  `shot-moments` (phase 2: the card on a course and tiles on the range, the
  player's choice and Tab winning, a putt popping no card, the card's hold and
  fade, the range's eight tiles being real fields, the choice kept per device;
  birdie or better earning the band, every banner under two seconds with the
  next turn announced as it leaves, the paper card's marks), and `round-hud`'s
  round-complete helpers (places with ties, XP this round, the handicap line,
  and `roundResult`: a tie called a tie, skins ranked by skins won, match play
  by the team and its margin).
  Round 14: the reachability and thumb checks skip a select under a 1.0
  drop-down (`.dd-native`: its field is the control) and measure the whole
  club box (`.club-control`, which opens the bag) rather than `#club`.
  On a big screen the flight check now expects no flight panel, Skip in the
  meter (`#smSkip`) and the launch strip; since 28 October 2026 (the foot
  compacted) it expects `#smSkip` whenever the Swing Meter is in use, on a
  phone too, and the phone journeys tap whichever Skip shows (the meter's,
  or `#skipFlight` alone off the meter), press MAP before the map, and
  check VIEWS steps aim point, green and back and FLY reaches free flight,
  its fly pad a thumb wide, and comes back; in flight a phone (known by
  its bar, `#rhBar`) is expected to show no flight panel; the range journey opens
  Range controls from the tool column (`#rhTools [data-hud=range]`).
  `hud-places` (the map and the shot numbers once dragged: a place is a
  fraction of the playing area and comes back the same, a drag past the edge
  and a place from a wider window are held on screen, bad saves are
  dropped, an empty set removes the key).
  `ui-windows` (each row of a window is moved by its distance from the
  column's middle). `ui-focus` (phase 3: arrows and a controller -- every button reachable from
  every other in the menus' layouts, none a dead end, down goes to the next
  row, a single line wraps, the keys and pad directions). `ui-lobby` (the
  1.0 lobby: a picker's value and line are cut from the drop-down's own
  option text, every out-of-bounds rule reads as its short name, every format
  has a tile, and Play's steps for each game type: Game, its own step,
  then Golfers, Format and Rules). `swing-meter` also has `longestReach`,
  the default aim pulled back to what a full swing carries. `phone-view` holds
  the phone's lift to the measured layouts and to the views that follow the
  ball. `waterways-tours`
  holds a boulder, a house and a log to the same view test as a tree, and free
  flight to the play view's clearing until it has moved two metres. `challenges` also holds a challenge's
  group to the fixed rules (blue tees for all, stroke play, Rules of Golf, lie
  penalty on). `ui-monitor-setup` (the setup screen's steps tick in order
  and never ahead of the bridge, the ball light's words match the round
  screen's, the monitors listed are rēlā's, once each, the last shot in mph, degrees and rpm). `ui-profile-hub` (every
  heading the old profile page writes has a hub tab; the overview's eight
  numbers and their dashes). The `profile`, `bag`, `look` and `level-up`
  journeys press the hub's Locker, Bag and History tabs before reaching in.
  `ui-settings` (the category list opens known sheets and holds every
  settings screen). `ui-studio` (what counts as a changed studio setting, how
  a change reads, and the schema reading clean against itself).
  `ui-range-controls` (the range window's session table reads the report's
  club table: balls, average carry, spread). `ui-dropdown` (round 14: the 1.0 drop-down's rows -- groups, locked choices, notes -- and its cursor). (`model-framing`, which held the tiny course models to their boxes, went with
  the models in the 1.0 polish.) `course-file` (the 1.0 polish: a course and its
  picture round-trip through a `.fairway` file, play settings never travel, the
  course code is unchanged, anything else refused in plain words, a bad or
  oversized picture dropped and the course kept, an old file migrated, safe
  file names, the save step's views). `course-pictures` (where those pictures
  are kept: IndexedDB first, its own localStorage entry when that fails, a
  full or refusing store never throwing). `course-picture` (a course's
  picture lays out every hole, the same course the same way, fills its frame
  and draws inside it). `endless` also checks a run pinned to a landscape (every hole in it, the
  plain seed unchanged). `round-tees` (each golfer starts from their own tee,
  or the nearest set the course has, joins at their own, and keeps it through
  a save; the six sets allowed and nothing else).
  `chiptune` (phase 4: every tune well formed, the plan's eight moments, none
  longer than 7 s, interface sounds under 1.2 s, the score-to-moment rule, and
  the player never scheduling in the past; and, since 6 December 2026, every
  ground type in grounds.js borrowing a sound that exists, a contact on a
  ground type counted as known -- the list had named only the sounds
  themselves, and a land-first layout put a test shot on native grass).
  `sound` also holds the wiring
  (17 October 2026): the marimba stings are gone (no `INSTRUMENTS`, no
  `score`, no `FINAL.scores`), and the owner's signed-off list
  (`CHIP_SIGNED_OFF`) is exactly the moments and interface sounds there are.
  **The shot's moments** (piece 5 part 1, 15 December 2026; not the
  `shot-moments` above, which is the shot card's): `sand-water-moments`
  (16 tests, under a second) holds shot-moments.js's whole table -- which
  strikes and contacts have a moment (a full shot from sand; sand at 3 m/s,
  water at 4 m/s, a plop under it; nothing else with no pin given, the
  turf being part 2a's, below), every count, launch angle,
  speed and life at the ends of the random range, the grains' shades (the
  split at fixed draws, near 40/30/30 over many grains, the colours, none on
  drops), the rings' timing, growth and fade, the ring band thinning as it
  grows (0.10 m + 0.02 x radius, never inside out), Low and Phone's halves,
  the far-camera size rule, and the drops' and rings' night colour. `moment-hold` (4 tests): presentation.js
  `momentHold` -- 1.4 s when the flight's last contact by time is water at
  4 m/s or more, none for a plop, water not last, no water, or a putt.
  `shot-moments-wiring` (12 tests; the pool's slots hold the table's largest
  counts; a splash at night dimmed and bright again by day; a fountain's
  rings and foam, renderer.js `addFountains` on a stand-in view, white exactly with
  no clock and by day, the white times `MOMENTS.waterNight` at full night,
  between at dusk, white again by day, nothing else recoloured, and the
  rule and number imported from shot-moments): main.js imports `momentHold` and gates the whole-shot view and
  the end hold on it in real seconds while the shot card still comes at once
  (text); each pooled ring has its own geometry and its band, read back from
  the inner row of vertices, is 0.10 m + 0.02 x radius early and late; sand
  grains carry three shades in the vertex colour with a white material, and
  a splash reusing that entry is one colour; nothing written to dots or
  rings while nothing is alive; main.js's `showFlightMoments` has its own
  cursor and never asks for `gameAudio`, sits beside `playFlightSounds` in
  the frame loop, and a shot, an online shot and a replay reach `hitEffects`
  (text); and shot-visuals.js run in Node on a stand-in view -- the fixed
  pool, its stand-ins (three since part 2a: the dot with the round-dot
  program's attributes, the ring, the pelt), nothing
  written while nothing is alive, a splash on the water's drawn level (not
  the contact's bed) that ends and leaves nothing hidden, the oldest burst
  reused, `clear`, and the sand blast replacing the old sand specks but not
  for a putter. That the dots are drawn, warmed and seen is the browser's:
  the looks and smoke. `no-late-shaders`, on a build with `lab.moment`, fires
  the sand blast, a landing in sand, a splash and a plop at the ball with the
  camera 8 m off looking at it, fails if any fires nothing (null, or
  `lab.moments().alive` 0), and fails on any program built and drawn after
  the loading screen; its course meets a bunker or water only by chance, so
  the moments are fired through the hook, not played. The pictures are
  `tools/capture/moments.mjs` (CAPTURE.md), which also plays one real shot
  from a bunker and one into a pond.
  `no-late-shaders` also fires part 2's moments: it finds fairway, rough and
  green on the Surprise course by Sim drop's reading along and across the
  ball-to-pin line (the drop then cancelled), fires `turf-land` on each,
  `divot` on the fairway, `pitch-mark` on the green, `cup-drop` at the pin
  and `lab.layMarks(12)`, each with the camera 8 m off looking at it, and
  fails on any program built after the loading screen; a kind the build
  lacks, or ground the course lacks, is a printed note. `--tier low` or
  `--tier phone` runs this one journey on that graphics setting (Ultra
  otherwise). The pictures are
  `tools/capture/moments.mjs --only turf,turf-real,marks,cup` (CAPTURE.md);
  its chip that meets the flagstick is read only on a capture build
  (`tools/capture/build-hooked.mjs`), since the built game exposes neither
  the contacts nor the shake.
  **Turf and the divot** (piece 5 part 2a): `turf-moments` (16 tests, under
  a second) holds the turf half of the table -- a grass landing only with
  the pin given and at 5 m/s, its counts, angles, speeds, life and fade,
  its bits still alive at 0.15 s and drawn 0.15 m across (part 2c's bolder
  puff); the deep grounds' extra bits, the green's tiny puff (smaller than
  grass's in every count, speed and size), the loose grounds' part 2a
  numbers and dust, the puff's colour (the ground mixed toward a pale straw,
  lighter in every channel and never white), sandy
  waste as sand in its tint; nothing from a path, rock, the cup or the
  flagstick; 640 real cup.js `cupSim` runs started as physics.js starts them
  (a step short of the hole; dunks, lip-outs, flagstick in and out) whose
  every contact throws nothing; which clubs are irons or wedges, and a bare
  'iron' (main.js's online fallback for a wood or hybrid) only by its code;
  the divot's lies, speed floor, fan, soil share and pelt (distance,
  side, arc, flight time, a whole number of half turns so it lies flat, its
  lie and shrink); torn grass and loose strikes; Low and Phone's halves with
  the pelt kept; bit colours. `turf-moments-wiring` (11 tests; one: a grass
  landing's dots drawn larger than the divot's and lighter than the ground,
  the loose grounds' at the divot's size): main.js
  passes the club's kind to `hitEffects` for a shot and a replay, renderer.js
  hands it on, the lab's `divot` and `turf-land` read the ground at the spot
  (text); and shot-visuals.js on a stand-in view -- two pelts and a stand-in
  on one lit, opaque material, the divot replacing the specks (a driver, a
  chip or no club keeps them), grass and soil in the vertex colour, a pelt
  coming down on the course's height where it lands, lying flat, then gone,
  the far pelt growing to 9 pixels at most 2.5 times, the pin handed to the
  contacts, Low's halves, the pool's slots, nothing written while nothing is
  alive. `shot-moments-wiring` now counts three stand-ins.
  **The flagstick shakes** (piece 5 part 2a): `stick-shake` (10 tests; one
  runs 120 real cup.js `cupSim` runs with the stick in, every stick or cup
  contact beside the pin and shaking it, every holed ball with a real cup
  contact, so the made-up drop never shaking costs none) holds
  `MOMENTS.stickShake` -- a strike's 3.6 degrees plus 0.75 a m/s capped at
  12, a pin-in drop's flat 4.5 (part 2c; first 2.4, 0.5, 8 and 3), nothing with the pin out, for the made-up
  drop or any other contact; the first tip away from the ball (or from the
  strike when on the pin's centre); the wobble starting and ending exactly
  upright, damped, never past its amplitude; part 2c's round lean
  (`stickLeanAt`: from upright toward the heading with no jump, then round
  at 3 Hz under the same envelope, and seen from four sides the lean
  across the view reversing every sixth of a second), and the switch off
  giving the old to-and-fro exactly; a restart at the larger
  amplitude, never the sum. `stick-shake-wiring` (8 tests): main.js walks
  stick and cup contacts to `shakeStick` with the attended pin's own rule,
  marks the made-up drop, the lab's `cup-drop` (text); the frame loop's one
  check after `holdFlagsticks`; and GolfView's own methods on a stand-in
  view -- the pole and cloth turned about the foot toward the heading, then
  round into every quarter about it, exactly upright after, the cloth's vertices untouched, a lifted, hidden or
  removed stick ending it, a far contact shaking nothing, a restart.
  **The marks that stay for the hole** (piece 5 part 2b): `shot-marks` (9
  tests) holds shot-marks.js -- the numbers (a scar 0.275 by 0.55 m of
  `MOMENTS.soil` starting 0.04 m behind the ball, a pitch mark 0.175 by
  0.2 m from 9 m/s, 24 of each, 4 mm up; part 2c made both two and a half
  times part 2b's); scars only
  from the strike's `divot` (not torn turf, loose ground, sand or nothing),
  just past the ball along the aim; pitch marks only on the green, at speed,
  never within `MOMENTS.cupNear` of the pin, never a 'cup' contact, the
  made-up drop or a putt; the seeded turn and size the same every run and
  without Math.random; a whole shot's pitch marks by contact index, the
  walk's own ids; the ledger -- one mark an id (a finish after the walk, a
  second machine), an earlier hole's add refused, scramble teammates two
  marks, 24 a kind oldest first, the same hole kept and the next one
  cleared, a mulligan's shot removed and laid again, a new round another
  hole, the range none. `shot-marks-wiring` (6 tests): main.js lays the scar
  at the strike, pitch marks in the walk (not a replay) and from the result
  at the finish before the online guest's return, none on the range or in a
  challenge; clears in `loadCourse` and never in the view's `setHole`; the
  mulligan's removal keyed from the round put back; the graphics rebuild
  draws them again; the lab's `pitch-mark`, `layMarks` and `marks` (text);
  renderer.js builds them at every course, and only addMarks, setMarks and
  marksDrawn touch the meshes (text); and GolfView's own `addMarks` and
  `setMarks` on a stand-in view -- two instanced meshes and a stand-in, one
  geometry and the same toon options (the stand-in on the scar's material;
  two materials because the two colours are not instance colours), hidden
  and count 0 when empty, a mark on a sloping world at its place, lifted 4 mm
  and its up the ground's normal, its long axis along its turn, room for 24.
  `no-late-shaders` fires `pitch-mark` and `lab.layMarks(12)` (above); a
  world with no wear (the range: every generated course has some, by the
  code and five generated) was proved by hand on the capture build
  (RESEARCH, *the marks that stay*). Marks from real struck shots (a
  driver, a 7 iron, a wedge onto the green, a skipped flight, a mulligan, a
  putt, replays, the move to the next hole, the range) were run once by hand
  on a capture build and their counts read (RESEARCH, the same section);
  no automated journey strikes a shot and counts its marks.
  **Hole introductions** (piece 5 part 3): `hole-intro` holds hole-intro.js
  -- the rule (fresh, the switch, an old camera without the key, the range,
  a challenge, once per round and hole), the times (4.5 to 7 s, a par 3 no
  more than 5, 8 s in all), the card's lines (the number, the course, par and
  yards; a hole's own name, if one is handed in, is not shown, there or on the
  slab: `round-hud`) and nothing else, the state machine and its wait cap. `hole-sweep` walks the
  sweep on 81 holes (three seeds each of Redwood, Classic Parkland and
  Desert Mountain): 3 m over the ground and over every crown, starting at
  the establishing pose looking down the hole, ending within 8 degrees of
  the pin, on the hole's line within 4 m (doglegs followed; at least three
  holes bend), no jump and no change of pace between frames at 60 a second,
  eased at both ends; and the settle (a cut behind and above the address
  view, ending on it at rest). `hole-intro-wiring` (text): every shot path
  ends it before its busy check and takeShot's gate and canSwing never ask
  about it, a swing press is passed on, cpuMayPlay waits for it, the frame's
  one check against camFlight before `view.render`, the card down on every
  end, the old arrival gone, the switch, the card's element, the Phone
  tier's flying view, the lab hooks, the aim line and the green's reading
  hidden for the sweep and put back at its end. `projector` holds the switch through
  `validateCamera`. Smoke: `hole-intro` (at text size 150%) and
  `hole-intro-phone-portrait` / `-landscape` and `hole-intro-cpu` (a
  computer golfer with the honour; below); `no-late-shaders` watches hole 1's whole
  introduction; every other journey (and builder-smoke) seeds
  `holeIntro:false`.
  **The Flyover and the menu's pass** (piece 5 part 4): `flyover` walks
  makeFlyover on the same 81 holes at 60 frames a second: the sweep alone
  since 17 December 2026 -- phase `sweep` throughout, the introduction's
  own sweep pose for pose, its length the introduction's sweep seconds (or
  `seconds`), not `done` before its last second and `done` at it (which
  sends the camera back to the ball), at rest at its end, nothing after
  it; `sweep:false` pose for pose today's circle; a start angle only turns
  the circle. (Until then it walked the join and the circle after the
  sweep: their seams, turn rates and clearances.)
  `menu-pass`: the table, the fade as a pure function of loop time (clear
  in the pass, dark in the hold, monotone between), the introduction's
  sweep unchanged by the new options at their defaults, and on the 81
  holes the pass's time by length inside its clamp, its ground speed
  within 10% of the cruise between the eased ends, ground + 20 and crowns
  + 6 every quarter second, at rest at both ends. `menu-flyover-wiring`
  (text): startTour's makeFlyover and its cancelled flight, the two
  altitude lines and the frozen clock, the watch's `sweep:false`,
  `passBackdrop` at the call site, `leaveMenuCamera` on every way out
  (Endless adopting the menu's hole too), no reading, rings or cleared
  trees in the menu, `#menuFade`, the lab hooks, the Tools tab's *Hole
  flyover* (absent on the range), and the turn card held back until the
  Flyover ends. Smoke: `flyover` starts it from that button and watches
  the sweep alone end by itself near its last second with the camera back
  at the ball; then starts it again: a swing refused, Escape back to the
  ball and a shot (until 17 December 2026: sweep, spiral and circle in
  order, then Escape); `endless-round` checks `#menuFade` is clear after
  Endless adopts the menu's hole.
  The kit is on no screen yet; the round screen is (in play, off a phone), and
  the smoke journeys reach the top bar's controls through `t.chrome()` /
  `t.menuItem()`, which open the Esc list where the round screen hides the bar
  (17 October 2026). On a phone the journeys tap the Swing Meter's bar (there
  is no Swing button), and reach Tools through the menu list (its Tools &
  settings row and the TOOLS tab, since 5 December 2026);
  the 44 px thumb check covers the new pieces. All 37 journeys pass on the
  real GPU (17 October 2026, overnight; again on 18 October 2026, in 13 small
  batches, after the hidden old interface was removed).
- **Outside the game** -- `bridge` (the launch-monitor bridge), `diagnostic`
  (Report a problem; also whether float textures filter smoothly), `green-flow-speed` (the green reading's downhill markers faster on every steeper slope band, fifteen times from the gentlest to the steepest), `ground-bake` (the Phone tier's painted ground: a point lands in the picture where three's own overhead camera puts it, the squares sit ahead of the camera at about 3 cm a texel, repainting order and pace, a square painted coarse in flight left alone in the air and repainted on the ground, the colour's round trip through eight bits), `device-watch` (Watch this device: the recorder's lines a second, its events and its five minutes, what each second's slowest frame did and the most triangles; the script in order with no probe in its first phase, the rests late and put back whatever goes wrong; fast and slow from the probe; the report's play before the tap, a line a probe, a failed probe, the changes of speed), `phone-tier` (a phone is told by what the browser says it is, an iPad is not one; the Phone tier survives a save, is not offered on a desktop, rebuilds the scene, and spends on geometry with a shadow offset of at least a texel, its ground in squares on every course while no other tier's moves; the Phone ground's bunker skip held exact against the shader's own arithmetic over 200,000 random bunkers; its painted ground and its 30 fps cap on no other tier; its harder tree thinning outside the hole keeps every tree Low's rule protects), `device-bench` (Measure this device: the tour's order --
  one part off at a time, a whole frame between every two, the camera put back
  whatever goes wrong -- and its section of the diagnostic: the script column,
  the hold at the tee before anything is switched (rounds of as drawn,
  no ground, bare and nothing drawn), the floor row with trees and ground
  both off, the ground's what-ifs (without the Phone tier's painted ground,
  plain paint), a part read across a
  speed change marked, the
  game's light where it changed,
  when each reading was taken,
  and the heaviest things held at each place read as drawn; what the numbers
  are is the device's), `sound`.

`tests/meshy-run.test.mjs` runs tools/meshy-run.mjs against a small stand-in for
Meshy, so it spends no credits: pictures, approving one, a model built only from
it, a stopped run not paying twice, a swapped picture refused, the key never
reaching a download or a file, and converting only what has its model and far version. The Blender steps
are not run by any test. It also holds the redwood pack to every shipped model, no broken tops and a cartoon picture prompt in the game's colours. No test
touches the real API.

## The smoke journeys

`tools/smoke.mjs` plays the built file in Chromium and fails on any uncaught
error, `console.error` or network request; a failed journey leaves a
screenshot in `bench/shots/smoke/`. `--only a,b` runs some; `--software` runs
without the graphics card (much slower; it once crashed this machine, so never
beside a game).
`tools/smoke-shards.mjs` (4 December 2026) runs every journey in three smoke
processes side by side (`--shards`), the online journeys kept together in
one of them, then runs any failed journey once more alone and says which
failed only beside the others; it refuses while a game is on the card. Its
first whole run took 753 s against 1,438 s one after another; in it
`phone-landscape` failed beside the others ("six putts from two yards and
the ball never dropped") and passed alone. Its sharing-out and its reading
of a run's last line are tested in `tests/smoke-shards.test.mjs` (3 tests);
the run itself is not. That trial was of a frozen copy with `--file`, where
`home-screen`, `home-screen-private` and `bridge-bundle` cannot pass (they
need the manifest and the bridge bundle beside the page). Its first whole
run against `dist/`, the same evening on the weather's first step: 51 of 51
in 688 s, nothing failing beside the others.
`--endless-seed HARROW-4021` makes every fresh Endless run take that seed
(the game's `lab.pinRun`; the journeys still press Start an endless run), so
a run that failed can be played again on the same holes; the journey checks
the run really is on it (the map names the course, the run's seed and the
hole's number: `HARROW-4021-1`). Replaying HARROW-4021 found the harness
wrong: after an albatross the scorecard comes about 12 s after the banner
and XP checks (4.9 s after a birdie), right on the old 12 s wait, so a holed
putt now waits 30 s for the card, and the journey logs how long it took.

| Journey | What it plays |
| --- | --- |
| `boot` | opens from file:// and reaches the menu |
| `endless-round` | one golfer: clubs, aim, cameras, the Swing Meter, a tee shot, a drop, putting out, the scorecard, the next hole. Logs the course and seed, and the hole's par and its hole-out banner ("BIRDIE! 3 strokes") on every run |
| `surprise-round` | a nine-hole course, every in-round tool opens |
| `graphics-lost` (5 December 2026) | a surprise round, then the game's own 3D context lost through `WEBGL_lose_context`: the box shows "The graphics stopped.", calls the round saved and offers Reload, and nothing throws or logs an error (three's "Context Lost." is a `console.log`, which smoke does not count). The context is never given back, since that reloads the page |
| `mixed-group` | two golfers, one on the monitor and one on the Swing Meter |
| `tour-event` (the fairway-tour goal, 17 November 2026) | a Quick season from the main menu's Fairway Tour: the start screen and the hub, the first event started, round one begun on its course, the field ready with the leaderboard line on the round screen (the event and its field before anyone has scored, or the leader and the person's place once groups ahead are out), the person's group of four with three computer golfers and the person up first, the first shot. Pictures: tour-start.png, tour-hub.png, tour-first-tee.png |
| `cpu-group` (the fairway-tour goal, 17 November 2026) | a computer golfer made in the seat editor (Computer golfer in the seat, level 10) with a new player after it; the game chosen again on step one and the computer golfer still one, at level 10 (20 November 2026: it came back as a new person); it is up first, its turn card names a club and the yards, its ball flies, the swing is not offered on its turn, and it plays its hole out by itself and hands the turn over with a score on its card. Pictures: cpu-turn-card.png, cpu-flight.png, cpu-handed-over.png. Passing since 18 November 2026 |
| `short-tees-round` (piece 6, part 3, step 5; written 10 December 2026, not yet run) | Play → Endless's Rules offer *Par 3 tees* (Full course, Par 3 tees; the course of the week, where Play opens, does not); a nine with them on and two golfers (one carrying the red tee) starts with the saved round's switch on and first par 3, `lab.state()`'s par 3, the ball on the hole's par 3 place, the markers drawn and the HUD's par reading 3; a shot is played from there |
| `net-stableford` (the fairway-tour goal) | Play's Format offers Stableford (its note says points) and Scoring offers Net; a net Stableford round with a computer golfer starts and saves with each golfer's strokes worked out; on the swing pad golfer's turn the caddie's line reads "CADDIE · ... yd", and after the swing it is gone or a new suggestion. Picture: caddie-line.png |
| `tour-file` (the fairway-tour goal) | Build your own: the editor names the tour, sets one round a weekend and adds an event; saved, the hub says one round; Share saves a `.fairway-tour` (a ZIP); Open a tour file shows "2 events" before Add tour, and adding keeps two tours. Pictures: tour-editor.png, tour-import.png |
| `pull-push` (branch pull-push-swing, 15-16 November 2026) | the pull-and-push swing on the swing pad with the mouse: a click on the course still aims and a drag down on it is no swing, the Swing button opens the pad with its aim line, shot cells and blue stop line and nothing of the round's over its strike line, a lift before the push is no stroke (and says so), a lift lost to the window's blur ends the stroke, a pull and push finished out to the right and high strikes a High Push, the report shows line, start, height, spin, tempo and the backswing, the pad shuts after the shot and, opened again, still has the path and its lit cell, the pad follows its top bar and comes back where it was left after closing, Escape cancels mid-pull; pictures of the pad mid-pull and of the path after (bench/shots/smoke/pull-push-pad.png, pull-push-path.png). `endless-round` drags the spin ball's dot right (its big copy must read FADE and an rpm) and taps it back to the middle, and checks the pad shuts after a shot and keeps the path when opened again. Nothing checks yet that a putt draws no tracer. The phone journeys first check that nothing in the main menu reaches past the screen's width (16 November 2026: an iPhone's menu scrolled sideways in a week with a long challenge name). They check it only at their own sizes, 390 x 844 and 844 x 390. A narrow screen under 500 tall, such as an iPhone upright with the keyboard up, is not checked; that is where the second half of the bug was (17 November 2026, found on the owner's phone). Then they check that while the pad is up just after the shot it sits at the foot of the screen (within 40 px of the bottom) with the swing box and club box gone (`pad-up`), then that it shuts and they come back, and leave phone-portrait-pad.png / -report.png and the landscape pair: the pad mid-pull and the report in flight once the pad has shut, to look at. `flightClearsTheScreen` wants the chips (LINE, then CARRY and TOTAL, and no PULL distance: it went on 17 November) and the tempo (TEMPO) in the swing box in flight, and no CARRY beside its buttons (carry, total and apex left that row on 16 November 2026; carry and total came back as chips on 17 November). The pull-push journey's report needs CARRY and TOTAL among the chips, and the endless round needs both with a number once the ball has stopped. With the bar gone, EVERY journey swings this way: `t.shot()` and `t.putt()` open the pad and pull and push in it with the mouse (`strokeOnPad`, reading the strike line from the pad's `data-` values; a putt pulls to the blue stop), the phone journeys by touch. The controller's stick is not driven: the harness has no pad. **Opening the pad takes relief first, and keeps taking it** (`openPad`, 19 November 2026): on a random Endless course a ball can find water a moment after a step's own relief check, its choice then covering the Swing button; the press is tried in 2-second goes for up to 40 s with relief taken between (pull-push failed once on PELICAN-2683-1 in the full run before the fix, then passed six of six on that and the two earlier water seeds) |
| `skins` | a two-golfer skins round starts; chips and the Skins row |
| `relief` | water and out of bounds, through a reload, both rules; every house rule (out of bounds, order of play, caddie, the computer golfers' two) in a picker on Golfers & rules, none left in the put-away panel |
| `profile`, `bag`, `look`, `level-up` | players, bags, looks, levels; `look`'s last step (9 December 2026) plays Endless holes until one is holed at par or better -- a hole holed above par plays no flourish and is said, up to three -- and fails if the cup is off the screen as the flourish plays; its flourish preview takes the most it draws in two seconds |
| `challenge`, `challenge-week`, `weekly` | the Challenges screen's seven tabs and 36 cards, closest to the pin to its results with nothing saved as a round, a putting challenge holing out, a range one on the range, a long drive; the challenge of the week from its card to a ball played, nothing saved as a round; `challenge-more`: seven tabs and 36 cards, Every par 3 moving from hole to hole, a head-to-head refused alone and played by two, Bogey-free nine and Sudden death started as real rounds that save; the course of the week |
| `friend-challenge` | a friend's challenge made in Node with the page's version (`window.lab.version`), pasted on Play's card and read, its nine-hole round started, the save remembering it and logging a shot, and the scorecard showing the friend's row. Passed on the real GPU on 20 October 2026, in 16 s |
| `weather-wind` (piece 2, step C5c, 4 December 2026) | a nine-hole course in a 12 mph wind switched to changing weather through `window.lab.weather` (no menu offers weather until C6); four strokes (fewer if the hole is finished), each one's wind chip number and arrow bearing read before the swing equal to the wind it was flown in, with the same stroke key (`window.lab.wind().flown`), and at least two different winds among them; then the same round steady, the course's own wind shown and flown. Passed first time beside a game on 4 December 2026. Weak points: if the hole is finished within the four strokes the steady part may check nothing (it does not move to the next hole); it waits on the chip and arrow being redrawn for the stroke about to be played |
| `weather-menu` (piece 2, step C6, 5 December 2026) | by clicks: Play, Surprise me, the Rules step, Wind's arrow twice to Strong, Weather's once to Changing, Tee off; the forecast card names Changing and a strong wind and goes with a tap; `lab.wind()` reads the round's 16 mph and `lab.weather()` changing and on; the wind chip reads between 9 and 23 mph (a gust moves it up to 40%). Written, not yet run |
| `weather-week` (piece 2, step C6, 5 December 2026) | the course of the week's page shows THIS WEEK'S WEATHER; Play it; Play the course of the week; the round's weather is 'forecast' and on, and its bearing is weekly.js `weekWindDirection` of the saved round's seed. Written, not yet run |
| `range`, `range-greens`, `studio` (round 13: the settings are the whole-screen sheet with Grow this landscape and no bar, desktop to phone) | the driving range; `range-greens`: Range controls closed and reopened from the view bar, a ball finishing on the 100 target's green, the putt and chip stations on the short-game green, a slope that regrows it and can be read, and the CSV and PDF downloads; Course studio grows a course and saves it through the name box (20 October 2026), and it is listed in Saved courses from the menu |
| (note) `ball-light-hole-out`, 30 October 2026 | On a failure it now writes each late program's switches, and -- run with `--file bench/shots/dist-exp/index.html`, the capture build -- the mesh using it, to bench/shots/smoke/late-shaders.txt. That is what found the pond and the hidden planting first drawn in the hole-out flyover (PROJECT_HANDOFF *EVERY PROGRAM IS DRAWN ONCE BEHIND THE LOADING SCREEN*). |
| `course-pieces-round` (was `architect-round`; renamed 2 November 2026 when Architect went) | A saved generated course (Classic Parkland), with its markings and animals (no clubhouse or paths since 8 November 2026), played from Saved courses: two full shots down hole 1, a drop by the pin, putts to the hole-out, with no error |
| `draw-layout` (piece 6, part 6, step 3, 11 December 2026) | Course studio, Land & routing: the drawing screen opened, an S dragged across its canvas with real pointer events, Done; the setting holds a drawing and the thumbnail shows; A line a hole asks before clearing, two holes drawn, Undo, Cancel leaves the drawing; on a phone both ways (390x844, 844x390) every control of the screen reachable and the canvas at least 150 px, Escape closing the screen and not the settings under it; grown, the row says "Followed your drawing: N of 9 holes close to it."; saved with its drawing, played from Saved courses, one shot. Pictures: bench/shots/smoke/draw-layout-screen.png, draw-layout-phone.png |
| `landscape-map` (the US landscapes goal, 2 November 2026) | Course studio: the map over the landscape pictures, every built US landscape live on it and a globe on every picture; a region pressed picks its landscape, a picture pressed lights its region; pictures of the sheet on a desktop and a phone (bench/shots/smoke/landscape-map*.png) |
| `every-landscape` (the US landscapes goal) | Course studio grows every landscape a player can pick, once each, with no error: the built game has every landscape's record, models and pictures |
| `hole-intro`, `hole-intro-phone-portrait`, `hole-intro-phone-landscape` (piece 5 part 3, 16 December 2026; GPU only: the sweep runs on frames) | Endless at text size 150%: hole 1's introduction plays, its card fits and says HOLE 1, PAR and YDS, the sweep moves and no turn flash is beside it; M skips it within a second (the camera back at the ball) and does not open the big map; the bridge connected; hole 1 putted out; hole 2's plays out by itself (card, then the settle, then idle; 9.5 s at most on a GPU); the monitor armed; a third introduction started by `lab.intro` and a monitor ball sent mid-sweep is accepted, flown, counted, and ends it. A third HOLE would need hole 2 holed by monitor balls, which no fixed ball does. `hole-intro-phone-*`: a phone upright and sideways, the card fits, a tap skips it; each saves the card mid-sweep and at the sweep's held end (`bench/shots/smoke/hole-intro-*.png`, the desktop one at 150%). |
| `hole-intro-cpu` (piece 5 part 3, 16 December 2026; GPU only) | A computer golfer with the honour, the introduction on, at 1366x768. An endless run made in the seat editor (the computer golfer first, a person second): hole 1's introduction plays out untouched (playing with its card, then the settle, then idle) and on every poll while it is up nothing is struck (`lab.state().turn.strokes[0]` 0, no flight); the computer golfer then swings (a stroke or a flight) within 15 s of its end. Then the game opened again with no round saved and the same group made again: M a second into the sweep skips it, the computer golfer swings within 15 s, plays the hole out (240 s at most), and the turn comes to the person (`canSwing`). From the settle until the computer golfer's swing its aim must not be drawn, and on the person's turn the aim line must be: read exactly from `window.__view` on a capture build, else by photographing the course alone (every other element made invisible for the picture) and counting the aim's orange (renderer.js AIM_COLOUR), drawn at 150 pixels or more (PLACED); pixels cannot tell the line from its ring. Pictures: `hole-intro-cpu-person.png`, and `hole-intro-cpu-aim-*.png` if the aim shows on the computer golfer's turn. |
| `monitor`, `monitor-phone`, `bridge-bundle`, `server-program` | launch monitor through a pretend bridge, on a phone, and the shipped programs. A bridge that is missing (a bare `vite build` does not bundle it; `npm run build` does) or will not start fails `bridge-bundle` alone and the run goes on (the 1.0 polish: it used to end the run) |
| `online` (19 November 2026) | Play online in two browsers through the relay's Node twin (each page pointed at it by `lab.relay`; the sheet must name no relay): no socket before a room is opened, and the relay given the room number, never the code; the host (the file from disk) starts a room; the guest's page served over plain http from this machine's network address -- not a secure page, no `crypto.subtle`, the owner's phone-on-the-PC's-server case -- knocks with the code, playing with the launch monitor, and is let in; a late knock answered from the knock bar over Play keeps the order of play chosen; Surprise me teed off and built on both; the host swings, the guest's screen flies it to the same card; nobody swings on the other's turn; a monitor shot through a pretend bridge on the guest's turn, flown on the host to the same ball and card; the guest cut off at the relay and back to the same round; **a friend dropping in** (a Node guest, 20 November 2026) -- the knock bar's *Let in to play* and *Let in to watch*, the round sent to them alone, WATCHING on the host's chip and no room code on it, the code on the pause list's *Online room*, which opens the room, *Seat from the next tee*, joining the group at the next tee on both screens with nothing on the hole they watched, then leaving and the host taking their ball; a ball put in the water (`lab.trouble`) whose relief is chosen on its golfer's screen only; both golfers holing out from beside the pin (`lab.nearPin`), the scorecard on both screens with the same card, the guest's shown before anyone moves on (the host waits for it since 20 November 2026; the day before, the host's countdown could close it while the guest's XP was still up); the host moving the group on and the guest arriving on the next tee; the last hole (`lab.hole`) and Round complete on both screens. Pictures in bench/shots/smoke/online-*.png |
| *The online journeys and the course they roll* (1 December 2026) | `online` and `online-group` choose their course with "Surprise me", so what they meet differs every run, and two faults in the harness showed only on some rolls: a relief waiting when a step expected none, and a 30 s wait for a ball another screen plays out in real time, which can roll for longer. Since then the water step uses a relief already waiting and says so, `holeOut` takes any relief and moves the balls back beside the pin, every played-out wait is `PLAYED_OUT` (90 s; the ball model's cap is 70 s), and `settle` names the screen whose ball is still moving. A failure's screenshot is taken AFTER the journey has closed its guests and its relay, so "RECONNECTING" on it is the teardown, not the cause: read the mid-journey screenshots and the log. A failed roll cannot be replayed (TODO). |
| `online-group` (20 November 2026) | Four golfers on three screens, each guest a browser of its own: the host, Ann, Bea and the host's computer golfer, farthest out first; everyone tees off on their own screen and the three cards agree; a hidden host (`document.hidden` forced) lands a guest's ball without flying it; Bea's tab closes, BEA LOST on the chip, *Play on without them* after 20 seconds, her seat the host's on both screens; Bea back from a new tab, *Let in to play* (her golfer found by name), WATCHING until the next tee, then her own golfer back with the hole the host played for her, and teeing off on her own screen. Pictures: online-group.png, online-play-on.png |
| `online-again` (20 November 2026; on 23 November it failed once in the full run, "waited 5s for the putt to start" on the jump to the last hole, while the builder journeys ran beside it, and passed alone at once: a wait too short under load, not a fault seen) | A scramble -- the host one side, Ann and a computer golfer the other, farthest out first -- with Ann's side's ball chosen on her own screen (online-scramble-pick.png); jumped to the last hole and finished; the host leaves the finished round and the room stays open, Ann back in it and still connected; a second round on the course of the week (always stroke play), net, Ann named on Play's last step, her handicap strokes from the index typed on her own device the same on both screens |
| `online-host-gone` (20 November 2026) | The host (Hal) in another browser, this page the guest; tee off; Hal's window closes with no goodbye: HAL LOST on the guest's chip, then (the two-minute wait shortened to 4 s by `lab.onlineGiveUp`) *Leave the round*, which goes to the menu without the keep-the-round question and out of the room. Picture: online-host-gone.png |
| `online-host-leaves` (20 November 2026; on 4 December it failed once in the full run, "waited 30s for the guest's turn" after both tee shots, while a capture build and pictures ran beside it and the run took 1,536 s; alone it then passed 3 times of 3; not traced) | Two screens from the file through the relay's Node twin: the host's group with a computer golfer and farthest-out order; the guest's own Shot views set to *Results only*, and the computer golfer's drive landing on the guest's screen without a flight (the owner: "results only" had worked on the host alone); then the host leaves for the menu mid-hole, and the guest is taken to the menu with *Smoke has left* over it, never asked to keep the round, and out of the room. Picture: bench/shots/smoke/online-host-left.png |
| `menu-panels` | (round 14) the driving range's steps are pressed by name: The range, Golfers |
| `menu-panels`, all three sizes (18 December 2026) | The main menu's **Full screen** link: it is there; pressed, the page really is full screen (`document.fullscreenElement`) and the link shows the inward arrows and `aria-pressed`; left by the browser's own `exitFullscreen()`, not the link, the arrows turn back; on the desktop menu the arrow keys reach it and Enter presses it; and with the game's `no-fullscreen` class on (what an iPhone gets) it is not displayed. **Not checked, and not checkable here:** a controller's A button, which becomes a click made in script; headless Chromium allows full screen from one, a real browser may not. The browsers here all have full screen, so the iPhone's case is the class, not a real iPhone. |
| (round 14) every journey | `press(name)` goes to an open step sheet's last step first when the button is not on screen -- the start buttons (Start an endless run, Play the course of the week) are on the Golfers step now, as a player would find them |
| `hud-reachable`, `text-size`, `phone-portrait`, `phone-landscape`, `home-screen-hint` | layout from desktop to phone, larger text, a hole by touch (since round 13 the menu journeys on a phone open the 1.0 sheets, laid out for a phone) |
| `no-late-shaders`, `ball-light-shaders`, `ball-light-hole-out`, `floodlit-night`, `no-swallowed-errors`, `sound` | no stalls, no hidden errors, lights and sound |

**What the smoke test does not play:** a whole multi-golfer round to its last
hole, match play, scramble selection, a three- or four-golfer group. The rules
for all of those are covered in Node (above); the screens for them are not.

### The builder's smoke journeys

`tools/builder-smoke.mjs` (`--software` to run it with the graphics card off: slower, and alone, as *smoke --software*) drives Fairway Course Builder's built page
(`dist/builder.html`) the same way and on the same terms: opened by file://,
a fresh page per journey (its save dialog, showSaveFilePicker, hidden so Save
downloads; a journey that tests the dialog puts a stand-in back), and a
journey fails on any uncaught error,
`console.error` or network request. Where a journey plays its saved course
in the game, the tee shot is a pull and push on the swing pad with the
mouse (`padShot` in builder-journeys/door-generate.mjs, which
tools/play-built.mjs shares). Until 17 November 2026 it was three taps of
Space, and five journeys failed once the pad replaced them. A failure leaves a screenshot in
`bench/shots/builder-smoke/`. Journeys added by later stages register from
`tools/builder-journeys/`. It uses the graphics card (docs/COURSE_BUILDER.md).
`tools/builder-look.mjs <file.fairway> [--hole n] [--heights 15,40,120]` is
for looking, not a check: it opens a course file in the editor and
photographs a hole's green from each height (to `bench/shots/builder-look/`),
printing the close-up sheet's square, texel and redraw time
(COURSE_BUILDER amendment 16, *the close-up sheet*). **Every folding section is opened as it appears** (the builder-ux goal, 10 November 2026): door 2's side panel folds its sections (`details.cb-fold`), and the journeys click buttons inside them as a player would after opening one; a journey that wants them as they start sets `window.fairwayKeepFolds`.

| Journey | What it drives |
| --- | --- |
| `builder-opens` | the builder opens offline on its three doors with its version line; a door opens and Back returns |
| `builder-shaping` | a frozen nine opened from its file; forty raise dabs timed (the model and the view's redraw; fails over 33 ms a dab); one undo for the drag; saved, and the world the game builds from the file has the hill to the centimetre |
| `builder-tools` | every editor tool by its button and the mouse (outline, pond, creek, bunker, plant and clear trees, a green moved, a bunker dug in the open and carried off by Move shape and put back by Undo), Undo, the checks and a test round reporting, saved; each change found in the file read back in Node |
| `builder-door-2` | door 2 end to end in the owner's order (first Find the course: a place found, the map round it shown from a stand-in USGS tile cache, Build automatically and Search for LIDAR waiting until a 1,200 x 900 m box is dragged round the place on it, then Search for LIDAR: every source over the box searched -- the National Map stood in for -- its survey listed with both download buttons and Minnesota's own portal linked; then the trace step also: every layer listed water to rough with empty ones marked, the banner naming the brush, the smooth view drawn after a stroke, semi-rough extrapolated round the fairway, the landscape changed to a links for heather): a LIDAR survey made by the journey (LAS 1.2 with colour, a nine-hole parkland with a pond, bunkers and trees) brought in and the property boxed by a left drag; the course's outline drawn on the relief by Draw outline, four clicks and the first corner again, the box left as it was, a corner dragged 20 m (22 November 2026; required since 23 November: builder-door-2-osm checks Next waits for it, and every journey that builds land or downloads draws one, `drawOutline`); the land, started by Next: build land alone (no second press); the place searched for and imagery fetched (both stood in for with `page.route` -- the journey's `t.allow` names those addresses, every other request still fails it), placed; the picture's opacity set, the LIDAR drawn on top as slope; the picture unlocked, dragged 6 m into line, nudged with the arrow keys (a quarter metre, a metre with Shift), locked, and a drag and an arrow after that move nothing; the wheel zooms and the right button drags the view; the auto trace, then a brush stroke, that bunker moved 12 m whole by Move shape (the banner naming it while dragged) and put back by Undo, a fairway painted over that bunker (the bunker stays: layers), the sand layer hidden (the view shows the fairway, the course keeps the bunker), an outline of heather, a tree zone and Undo; nine holes with an aim point, each green bringing the next hole up with its blue tee in hand (no Next hole pressed; since 22 November 2026), and a blue and a red tee read off the plan in their own colours; Save from step 4 (a stand-in save dialog: the first Save asks, the second and Ctrl+S write the same file, the bar names the draft), the course renamed and Save asking for a new file, the draft opened again from the start page back at step 5 with its sand, trees and holes; the name; the painted review (the bend in hole 1's line, the surfaces, the imagery's credit); the editor, which lists the same layers and hides one, draws its surfaces finer than its grid (from the outlines), and flies forward on W and down on Q; saved; the built game plays a tee shot on it; since amendment 16 also Ctrl+Shift+Z redoing a tree zone, Clear trees from tees and greens leaving no crown over a green, the scorecard (nine holes and a total, white as blue with one tee, no typed yards, a par and an index set and found in the course), in the editor only a links' own ground types, its sky and round trees, Tree height growing the trees taller and wider at once, Size a tree and This tree sizing one tree twice as tall and Undo putting it back, the view following a resized window, sand painted and a hill raised in 3D, Back to 2D (asking nothing) with both in the trace and the note saying so, and the plan filling its place, the editor again with both, and Close asking twice; since 23 November 2026 also the save at the Holes step asking for the course's name (the box filled with its name), and after the pen, the owner's four of that day each undone after: an outline with Auto curve off filling straight (Curve strength waiting), a 3 m Line of cart path with square ends named Line, Normalize cart paths leaving it 1 to 2.6 m, a House click standing 30 x 12 m and a drag about 40 x 25 m, Select's This house resizing it, six Undos taking all of it away (the builder journeys hide the folder picker, so the courses folder's boxes are not driven) |
| `builder-door-2-worthington` | **local only** (registered when `FAIRWAY_LIDAR_TEST` names the owner's Worthington folder and bench/shots/lidar/ holds the NAIP tiles, the DEM, the OpenStreetMap extract and the card): door 2 through the page on the real tiles -- the property dragged, four pictures, eighteen holes clicked, traced, saved -- then the file measured by `tools/built-compare.mjs` (ground against USGS's DEM, fails over 5 cm at the median; outlines; lengths; a test round, fails if a hole sticks) and a tee shot played in the game; and the landscape suggested from where the survey lies -- Classic Parkland since the landscapes were pared to fifteen (Heartland before 8 November 2026), chosen unasked. Its holes are clicked where OpenStreetMap puts them, which the owner says is wrong for Worthington (many holes pointing the wrong way): the journey tests the clicking, not the map. The course file goes to the game as base64 (door-generate.mjs `playOneShot`): as an array of numbers it ran the harness out of memory |
| `builder-lidar-folder` | (Back to the start asking twice) door 2's LIDAR folder (a stand-in folder in the page; the National Map, Hobu's Entwine index and USGS's Entwine copy stood in for with `page.route`): the place found as a button, every shown button with a tooltip, Download all tiles offered, the map shown (a stand-in USGS tile cache) and a 1.5 km box dragged round the place on it, Search for LIDAR, the box and 150 m past it downloaded once and kept in the folder as its ZIP, the box the property with the map kept and no relief read (1,495-1,580 m a side in the survey's grid, turned about 1.8 degrees from north; since 23 November 2026), the LIDAR's reach outlined yellow on the map round the box, door 2 opened again and the square read from the folder with nothing asked of USGS, List folder files, its tick box keeping its size, listing it ticked |
| `builder-door-2-osm` | door 2 from OpenStreetMap: first a ZIP of zLAS files, named in the file list with the converters and the map search, nothing read (22 November 2026); then the made-up survey inside a ZIP with a README, read through `readZipFile` and listed as *ZIP / file* with its points; the place searched for and OpenStreetMap fetched (both stood in for with `page.route`), its surfaces laid where it draws them, its nine numbered holes set with hole 1 on its green and the map's par kept, a second course at the club picked by the Course choice with its own hole 1 and picked back, its course boundary and a building (as a house) taken, whose trees three ways (the survey's with the map's one in the open, the map's only, the survey's only), the outside of the boundary filled keeping the map's pond and house there, undone, and filled removing them, planting Everywhere outside at 120 a hectare with no height variety (since 23 November 2026 the defaults plant only under the survey's canopy, at its own density, varied 20%) -- every tree outside then a canopy height or one of the survey's trees' (22 November 2026) -- its nine numbered holes set as markers, credited, the trees choice inside the steps' column; kept as drawn; reviewed; in the editor the house drawn, one refused on the fairway, one stood on the rough by the House tool and undone; saved, and the game plays a tee shot |
| `builder-door-1` | door 1 end to end: grow a nine, take it over, raise the ground with a drag and paint sand (two undo steps), undo and redo, save the file; the built game opens it (lab.built) and a tee shot is played on it with the Swing Meter |
| `builder-surroundings` | the Surroundings block (the surroundings rework): a nine grown and taken over; North a mountain, East the sea, South a lake, West mesas, Height 1.4, Trees half wooded, and the editor holds exactly that record; Game view opens with it and goes back; the saved file's `surround` read back by course-doc.js; every side set back leaves no record; the built game opens the file (its sea drawn) and a tee shot is played with no error |

The builder's file format is tested in Node: `tests/zip.test.mjs` (the
container, its CRC, the same bytes for the same parts, a damaged file refused,
and Python's zipfile reading what it writes; since 22 November 2026 a ZIP read
from its file a part at a time -- stored and deflated parts, folders left out,
a ZIP64 one built by hand, never read whole, a damaged part refused), 
`tests/lidar-words.test.mjs` (zLAS named with what to do; a file too big to
read in one piece said so with its size) and `tests/course-doc.test.mjs`
(heights to the centimetre, relief over 655 m, a built course round-tripped,
the same course making the same file, broken files refused in plain words).

A world from a built file: `tests/built-world.test.mjs` ((tests/stands.test.mjs: every landscape has stands now, and the Redwood Coast alone grows no long grass, on purpose) a surveyed tree draws in the landscape's shares among the species of its height, palms and conifers included (on Desert Palms' planting, kept as a fixture on Desert Resort's record since Desert Palms left, 7 November 2026), its narrow reading ignored, and the 3D editor's shape follows the same species; a hand-made document's lie
in the generator's order, field edges to a few centimetres, a patch fading
into the land, holes from records, trees keeping their sizes in any
landscape, the field's ground codes equal to ground.js's, and since the US
landscapes goal the same file on every one of the forty landscapes, each
stored tree drawn from that landscape's own planting), `tests/freeze.test.mjs`
(a generated nine with a creek and a lake, frozen, written, read and rebuilt:
surfaces over 99% the same at every 3 m, the ground within 1 cm at the 95th
percentile and greens within 0.5 cm at the median, every hole's par, tees,
green and length, the trees and their species, the world contract) and
`tests/contour.test.mjs` (outlines from a mask; since 23 November 2026 the builder's fitted outlines: a tee turned 6 degrees keeps straight sides and square corners, and a green stays round with its area and no kink, on half-metre and 1 m land; since 25 November with the looser fit rounded along both edges, and a straight edge whose squares step unevenly turning back and forth less than the first fit made it, a small blob of a tee with no spike). The trees placed for the player: `tests/builder-tree-plan.test.mjs`. Reopening with everything: `tests/builder-reopen.test.mjs` (a course file's builder's section: the game neither unpacks nor keeps it, and the same course keeps its hash; a draft's pictures, map download and place; the editor's work added without touching the session; an older file's place and trees; a version 2 draft). Pins per round: `tests/built-pins.test.mjs` (and since BUILT_VERSION 2, greens stored as one set of outlines still cutting each hole's cup on its own green, a practice green beside it). The fringe only where painted (24 November 2026): `tests/built-world.test.mjs` (a painted band is fringe, none painted is none, an older file keeps its 2 m collar, a fringe over a ground type wins), `tests/builder-editing.test.mjs` (a course saved from the editor writes `fringe: 0`; painted, it is there under the green; one opened from outside the builder keeps its collar as painted fringe), `tests/real-course.test.mjs` (door 2's course: fringe round one green only) and `tests/layers.test.mjs` (fringe under green; the palette's last code). The approach (26 November 2026): `tests/built-world.test.mjs` (fairway over the fairway and the semi-rough, the fringe and a bunker over it, its own distance in channel 8 with the fringe's code kept over it, no third texture when none is painted), `tests/built-field.test.mjs` (its texture banded byte for byte), `flood-shadows` (seven samplers on a built course's ground), `tests/builder-editing.test.mjs` (painted, saved, read back from the file, played as fairway) and `tests/layers.test.mjs` (between path and fairway; the palette's last code, after the fringe). The builder journeys pick every layer by a click in Layers, the only picker since that day. Layers: `tests/layers.test.mjs` (the game's order, the topmost shown, a hidden layer kept in the course, a composite split into layers, a mask tidied), with a layers test each in `tests/trace-edit.test.mjs` and `tests/builder-editing.test.mjs` (a fairway painted through a bunker keeps it; erasing one layer shows the one under; saved as overlapping outlines). Door 2's manual trace: `tests/trace-edit.test.mjs` (brush, outline with an island, smoothing a sawtooth edge and its pocks, tidy, trees one at a time and by zone, undo and redo; extrapolating a layer under and over another; filling outside a boundary; houses one at a time, by zone and cleared); `tests/layers.test.mjs` also the layers each landscape offers; `tests/osm.test.mjs` also the course boundary joined from a relation, a building as a house, and whose trees (merged within 6 m, or either alone); `tests/trace-edit.test.mjs` also filling outside keeping what is there and every tree replaced at once; `tests/wood-size.test.mjs` (Fill outside's wood sized from the survey: under canopy as tall as it, its crown in the nearest survey tree's proportion; on open ground a survey tree's size; a roof not canopy; nothing to size from, the old 10 to 22 m); `tests/built-world.test.mjs` and `tests/course-doc.test.mjs` the houses a file stores, stood the same every time and dropped when broken. OpenStreetMap: `tests/osm.test.mjs` (an Overpass answer read into local metres and laid as layers, a cart path, a wood and a tree, a hole line drawn green-first turned round; the query; a busy server said so). Imagery: `tests/imagery.test.mjs` (Web Mercator both ways, Bing's quadkey, the zoom for a course, Google's and Bing's session and tile addresses and the free providers', against a fake fetch; the map shown before the LIDAR, a box drawn on it the size it was drawn in degrees and back). Door 2: `tests/real-course.test.mjs` (a picture lined up from matched points, and by its position; a second tile filling only the first's gaps; land, trace and marks made into a course the game's world accepts -- a pond carved below its level, a tree on a green dropped, a narrow tree a conifer) and `tests/lidar-trace.test.mjs` (a hand-made hole: each surface found by the LIDAR, by the picture and by both; the picture's sand used where the survey has no laser brightness, the LIDAR's where the picture has a gap; nothing traced under a tree or with no hole marked). `tools/imagery-bench.mjs --refine` damages OpenStreetMap (osm-holes.mjs `damageTruth`: every outline 4 m off, every other green and bunker left out) and scores what `refineTrace` recovers from the picture; `tools/real-course.mjs --refine [--damage x,z]` does the same on Worthington from its LIDAR and its picture; both score against OpenStreetMap lined up with the place first (`lineUpTruth`; `--raw` for the map as it lies); `tools/imagery-bench.mjs` scores the auto trace from the picture alone, before any hole is marked, on a real course for each landscape (local data from `tools/imagery-fetch.mjs`; RESEARCH, *The auto trace from the picture, iteration by iteration*), and `tools/trace-bench.mjs` scores the trace on every landscape and `tools/real-course.mjs` on Worthington (docs/COURSE_BUILDER.md, stages 7-8) -- or with `--course <key>` on any imagery-bench course whose survey is in bench/lidar (its picture and OpenStreetMap from bench/shots/imagery; no course file without a card); `tools/lidar-bench.mjs [--study]` scores the auto trace from the LIDAR alone, before any hole is marked, on all nine courses against OpenStreetMap lined up with the laser (the land built once a course at 1 m and cached), and with --study prints what each mapped surface is like to the laser. LIDAR: `tests/lidar-readers.test.mjs` (every open form written small and read back; the land gridded, classified and filtered; the real Worthington LAZ when its survey is in bench/lidar/worthington or `FAIRWAY_LIDAR_TEST` names it, and the owner's three Washington State Plane surveys placed at their courses, else skipped); `tests/lidar-geo.test.mjs` (Lambert conformal conic and transverse Mercator from a WKT against IOGP 7-2's worked examples, Washington South in US feet, UTM both ways, a grid not worked refused); `tests/lidar-ept.test.mjs` (the Entwine nodes over a box through a hierarchy split over files; Web Mercator both ways); `tests/lidar-detail.test.mjs` (which pieces to fetch: every depth under the course's outline, grown by its buffer, the depths outside reaching the density asked, every piece with no outline or a density never reached); `tests/builder-outline.test.mjs` (the outline drawn: a corner added, closed on the first, a corner taken up; its hectares); `tests/osm.test.mjs` also Build automatically's outline from the map (the course round the place found, not a larger neighbour; with no place, the one covering most of the box; none; a busy server); `tests/lidar-coverage.test.mjs` also a download with an outline (the one deepest piece under it, kept with its outline and read back offline, a wider outline fetching only what it adds, a kept file thinned to an outline and counting what another would lack, an older kept file read whole); `tests/real-course.test.mjs` also the half-metre ground (a made survey with a sheer-sided bunker: the lip within 5 cm with patches and over 20 cm off at a metre, in the sampler and in the game's ground mesh; a green's bump still smoothed; patches through the course file and the fine ground through a draft); `tests/zip.test.mjs` also a ZIP written a part at a time (each read in its turn, its size known first, ZIP64 past a lowered limit); `tests/lidar-search.test.mjs` (the sources over a place, state portals included; the National Map's tiles grouped into surveys with their Entwine copies and rockyweb tiles; IGN's tiles by mission -- a fake fetch); `tests/lidar-folder.test.mjs` (the LIDAR folder against a fake one: a file written and found whole, listed one folder down; a USGS square downloaded once and read back as its ZIP with no request, the same points; an IGN tile already kept not downloaded; which files lie over the place; swisstopo's grid by name); `tests/real-course.test.mjs` also where the files reach (step 1's yellow); `tests/builder-tips.test.mjs` (every fixed button label in the builder's source has a tooltip); `tests/osm-course.test.mjs` (a club's two courses each its own holes, the map's par kept, a number claimed twice reported; two courses in one boundary told apart by their hole lines' `golf:course:name` (Troon North); numbered greens given tees by the best pairing over all, a scorecard settling it; the Hungarian pairing; holes moved with the map, put on their green, given the tee boxes along their line, a back tee behind the map's); `tools/build-courses.mjs` builds every course in bench/lidar as door 2 does and writes a report (each hole's par, yards, whether it sits on its green and tees, the walk from the green before; the test round) with a plan picture, and `tools/play-built.mjs` opens each in the built game and plays a tee shot -- both by hand, not in npm test (their data is local); `tests/round-trip.test.mjs` (outlines filled onto a grid; a course made from a trace, edited in the editor -- a bunker, a hill, a tee moved, a par set, a tree planted, a house -- taken back to the trace and made again with all of them, the layers the editor did not touch exactly as traced, and nothing left to carry the second time); `tests/builder-draft.test.mjs` also a version 2 draft keeping the 3D editor's shaping and creeks; `tests/tree-clear.test.mjs` (crowns drawn in off a green, a tree with no room taken out; the editor's clearing as one undo, measured at its tree height scale, and that scale saved with the crowns; one tree sized from what it was when picked, the whole scale on top, one undo; a hole's yards along its line with a bend skipped, equal to the game's hole; door 2's par from the yards along a dogleg); `tests/bridge.test.mjs` also the bridge's `/lidar` route (USGS hosts only, local pages only, the private-network preflight); `tools/lidar-search.mjs` downloads a real square through the builder's code and compares its ground with the same survey's tiles in bench/lidar (Worthington: 0.1 cm at the 95th percentile); `tools/lidar-compare.mjs --data <folder> [--dem <usgs.tif>]` measures a real course. Saving: `tests/builder-saving.test.mjs` (one click to the same file, a new file for a new name or other work, a download where the browser has no save dialog; since 23 November 2026 the courses folder against a fake one -- saved with no dialog, again to the same file, another course of the same name asked about once and saved beside as name-2, Cancel and Replace, a renamed course a new file, a course opened from the folder saved back to, the folder's courses and drafts listed newest first; the builder journeys hide the folder picker, so the save and open boxes are not driven) and `tests/builder-draft.test.mjs` (a door 2 draft written and read back -- land, layers, trees, houses, holes, OpenStreetMap's trace, the step; a course file or a newer draft refused). The editor: `tests/builder-editing.test.mjs` (houses stood on open ground and refused on turf, cleared, undone, written back; a bunker, a tree and a house moved and undone; every brush, paint and fill, a drag as one undo, undo and redo, records, the document given back plays what was edited) and `tests/builder-checks.test.mjs` (each check found on a course built to break it). `tools/freeze-compare.mjs`
measures every landscape and plays eight virtual golfers on both;
`tools/freeze-capture.mjs` photographs both in the built game (graphics card);
`node tools/profile.mjs --only built` times both on Low; `--built-file <x.fairway>` times that file (a real course from door 2) against a generated Midwest eighteen instead.

## Checked only by a person

Kept current in TODO.md, *Only the owner can check*: a real launch monitor
through the bridge, the iPhone launch monitor, the server program on a Mac and
Linux, a real phone's frame rate, Safari and Firefox, and how anything looks.
A feature nobody has seen working is reported as not seen (AGENTS.md).

## Adding a test

- **A new game rule goes in its own module with a Node test** (AGENTS.md);
  `main.js` only wires it in. That is what makes the round matrix possible.
- **Make sure it can fail**: run it once against the code before the fix. A
  test that cannot fail has happened here more than once (RESEARCH.md, *A test
  that could not fail*).
- **A measurement imports its geometry from `src`**, never a copy of it.
- **Slow suites** are the ones that build courses; reuse `tests/worlds.mjs`,
  and build many with `measured` (*Running the Node tests*). Run
  `npm run test:times` after adding a heavy file, so it is started early.
