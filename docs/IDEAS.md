# Fairway ideas

**Things that could be built and that nobody has decided to build.** Not a
to-do list: nothing here is owed, broken or promised. TODO.md holds what is
wrong, unfinished or owed a check; this file holds what might be nice.

**How it is used** (the rules are in AGENTS.md, *Ideas live in IDEAS.md*):

- **Read it only when looking for something new to build**, or to add an idea.
  It is not part of starting work, and not part of the documentation sweep
  after a change -- unless the change builds, kills or alters an idea here.
- **An idea is a few lines**: what it is, why it would be good, roughly what
  it costs (small, medium, large) and where in the code it would go. Detail
  belongs in RESEARCH or TODO once it is picked.
- **When the owner picks one, it leaves this file** and becomes work: an entry
  in TODO's open list, or straight onto a branch.
- **When the owner turns one down, it moves to *Turned down*** as one line with
  the reason, so it is not suggested again.
- Anyone can add one -- the owner, or Claude when an idea comes up during
  other work. Say who and when.

Where an idea came from TODO, "was:" names the original, kept word for word in
DONE.md under *The open list before the 16 October prune*, which
often has the how-to already worked out. Ideas marked "from TODO, 11 November
2026" left the open list at that day's prune; their originals are under *The
open list before the 11 November 2026 prune*.

## Ways to play

- **A steadier mix of pars on a generated course.** The mix is a weighted
  draw (course-plan.js `planCourse`), and now and then it lands on one par 3,
  sixteen par 4s and one par 5 -- 2 of 27 course-of-the-week seeds at par 72,
  week 46 of 2026 among them. Narrow the draw to three to five of each, or
  keep the odd course as variety. Small, but it moves ground on the seeds it
  changes: a `GENERATOR_VERSION` bump. (Claude, 12 November 2026, found while
  fixing the course of the week's length)
- **The rest of the penalty rules**: an unplayable ball (Rule 19), a
  provisional (18.3), yellow penalty areas, and choosing the drop spot by hand.
  RESEARCH *Penalty relief* lists what was left out and why. Medium. (from
  TODO, 11 November 2026; was: same heading)
- **WHS soft and hard caps, and exceptional scores**, once profiles carry a
  year of history. Small. (from TODO, 11 November 2026; was: same heading)
- **A friend's challenge, the leftovers**: a row for the friend's card in the
  downloaded scorecard (CSV); a friend's round on a code made from the course
  of the week counting as the course of the week; a way to delete a kept
  challenge (the 20 newest are kept). Small each. (from TODO, 11 November
  2026; was: *Leftovers, if wanted*)
- **Foursomes** (alternate shot): two golfers, one ball, taking turns. Rules
  go in a pure module beside `scoring.js` with Node tests, and the format
  joins the round matrix. Small to medium. (Claude, 16 October 2026; this
  entry held Stableford and net scoring too until the owner picked those
  for the Fairway Tour goal, 17 November 2026)
- **Tees per golfer.** Each golfer plays their own tee, with mixed-tee scoring
  and the CSVs to match. Medium. (was: *Per-player tee choice*)
- **A course built for your game.** The generator lays out holes around the
  golfer's own launch-monitor misses: bunkers where their driver's miss
  lands, par 3s at the carries they like least ("test me"), or holes that
  suit their stock shape ("flatter me"). The course tightens as their spread
  does, so it shows progress, and a challenge code carrying the pattern lets
  a friend play "the course my slice built". No sim we know of does this, and
  nothing leaves the machine. The pieces: `dispersion.js` already turns a
  club's shots into an ellipse (`groupEllipse`), and the profile keeps the
  bag's distances -- but not shots kept by club across sessions, so a
  per-club pattern has to be stored first. Then a pure module from pattern
  to landing zones, with Node tests, and hazard placement and hole lengths
  in `course-plan.js` / `course.js` reading it. Opt-in, so existing seeds
  keep their courses; a saved round stores the pattern it was built from,
  or it rebuilds differently; too few shots falls back to an ordinary
  course. Large: it is generation (fingerprint, bench, old saves).
  (Claude, asked by the owner for one standout feature, 29 October 2026)
  It needs a store of shots by club first. The Combine and Coach would have
  built one, and was turned down on 5 December 2026 (*Turned down*).
- **The Short Course: a par-3 course and a putting course.** A par-3 course
  of 9 or 18 holes from 70 to 190 yards in any landscape, a round in 20
  minutes; and a putting course, 18 holes across one huge rolling green,
  putter only. Every format, and online. The cheapest of the hunt's play
  ideas and the one that reaches phone and casual players best, but less
  golf, not more. The par-3 course is one schema setting on `course-plan.js`'s
  par draw (a `SCHEMA_VERSION` bump; `GENERATOR_VERSION` only if the
  fingerprints say old seeds moved); the putting course is a world of its
  own module, as the range is. Medium. (The 1.0 idea hunt, 29 November 2026)
- **Everyone plays at once, online.** In a room, each golfer plays at their
  own pace on their own screen, friends' balls appear as they hit, and the
  group meets at the scorecard after each hole: a four-ball in 45 minutes.
  Stroke play, Stableford and skins only. The deepest change of the hunt:
  `round.active` is one golfer throughout main.js and play-order.js today.
  Nobody has played online yet, so whether waiting is the real pain is not
  known. Large. (The 1.0 idea hunt, 29 November 2026)
- **Road to the Tour: a career.** Start as a club golfer on your own sim
  handicap and play up through a club championship, qualifiers and Q-school
  to the Fairway Tour and its majors, with a world ranking among the 150
  rivals; only scores promote; playoffs played on the course (today
  `drawPlayoff` draws them). A pure `career.js` over tournament.js and
  tour.js. It is structure on a tour nobody has played, and the field's
  rounds are drawn numbers. Medium. (The 1.0 idea hunt, 29 November 2026)
- **Side games for a group of friends**: Wolf, Nassau, greenies. Rules in
  pure modules beside skins.js. Small to medium. (The 1.0 idea hunt, 29
  November 2026)
- **A room hands a built course to its guests.** Today every guest must have
  the file already. The relay is sized for it ("a built course goes in 32 KB
  pieces"): a 3 to 9 MB course in under half a minute, an 87 to 99 MB one in
  about five. Plumbing, not a headline. Medium. (Left for later at 0.9.23;
  the 1.0 idea hunt, 29 November 2026)

## Practice

- **Twists for the challenge of the week**: a wind of the week, a club of the
  week, a tee of the week -- seeded from the date like the pick, so still the
  same on every copy. Left out of the first version on purpose. Small.
  (Claude, 16 October 2026)

- **The range's session averages as tiles**, so average carry and spread can
  be ticked on like any other field. Small. (was: *The range's own session
  summary is still its own thing*)

## Around a round

- **The round's three highlights, and XP that flies to the golfer's card.**
  Round complete naming the longest drive and the closest approach; the XP
  earned flying across to the card it belongs to. Drawn in the 1.0 mockups,
  never built. Small each. (from TODO, 11 November 2026; was: *Phase 2 (shot
  moments)*)
- **A flyover of the real course as its card's picture**, for the course of
  the week and the course about to play: captured the first time the course
  is built or saved, stored and played back. The cards show the tiny model
  meanwhile. Medium. (from TODO, 11 November 2026; was: *Tiny course models on
  every card*)
- **Accessibility, the rest**: keyboard-only play end to end and readability
  settings. Already there: arrows and a controller through the menus, reduced
  motion on the cards, Text size, and the nine-size reach check. Medium.
  (from TODO, 11 November 2026; was: *Accessibility*)
- **Share a shot as a clip.** Record the last shot from the canvas as a short
  video to save and share -- an ace, a long putt. Good for word of mouth.
  Small to medium; check the cost on a weak machine. (Claude, 16 October 2026)
- **The highlights show.** At round complete, a minute or so of the round's
  best shots from the TV cameras with captions ("148 yards, 7 iron, to 4
  feet"), then Save video. The shot log already keeps each shot's launch
  numbers and end point (rival.js `shotNumbers`), so any shot flies again
  exactly; strokes-gained.js can rank them. A bigger version of this
  section's share-a-shot, kept replays and three highlights. Recording on an
  iPhone and from a file on disk is unproven; Endless keeps no shot log.
  Small to medium. (The 1.0 idea hunt, 29 November 2026)
- **Replays you can keep and control**: save shots, pause, scrub, choose the
  camera, kept apart from score and undo, with a size bound. Medium. (was:
  *Replay persistence and controls*)
- **Play offline from a phone's home screen.** A service worker keeping a copy,
  its cache named by the build stamp, never registered when the file is opened
  from disk, and a smoke journey that goes offline and reloads. Small to
  medium. (was: *It needs a connection every time it opens*)

## Weather and looks

- **Drawn outlines on High and Ultra.** A screen-space edge pass on the depth
  and normals (or the inverted-hull trick on trees and rocks) would give the
  cartoon look ink lines round crowns, trunks and stones. The cheap version --
  darkening a surface where it turns from the eye -- was tried in the cartoon
  overhaul and showed nothing (history/CARTOON_OVERHAUL.md *Lighting*, round 10): trunks
  are already dark and stones small. A real pass costs a frame the branch is
  already over main by. The inverted hull is now on the tee furniture only
  (0.8 cm, rounds 16-17), where it costs nothing; on trees and rocks it would
  double their geometry. Medium; wants a profile. (Claude, 26 October 2026)
- **Ink and paint: the whole game as a moving illustration.** (Offered for
  piece 5 on 5 December 2026 and turned down: *Turned down*. Kept here for
  its notes only.) The outlines
  above taken all the way: ink lines round trees, rocks, bunkers and ridges,
  brush-stroke shade in place of smooth shade, flat poster skies. The most
  distinctive single screenshot of the 1.0 idea hunt, and the only full
  restyle in it, so a gamble on taste and the owner's call. A full-screen
  pass on depth and normals on every tier (bloom.js already draws Ultra
  through a 4-sample target, so smooth edges can survive); Phone and Low
  would need a cheap version or none. Large. (The 1.0 idea hunt, 29 November
  2026)
- **Living weather.** The day changes as a round is played: the wind gusts
  and swings between shots, a front can arrive on the back nine, rain softens
  and slows the greens hole by hole; the course of the week has a forecast,
  the same on every copy. A pure `weather.js` giving wind and wetness from
  the seed, hole and stroke, so an online guest and a friend's code fly the
  same ball; challenges stay on fixed weather so a medal stays one test.
  Many simulator owners play with wind off, and a gust nobody could see
  feels unfair (how a gust is shown would be PLACED). Its look overlaps *Rain
  and a wet course* below. Large. (The 1.0 idea hunt, 29 November 2026)
  **Part of TODO's *Fairway 1.0* piece 2 since 1 December 2026** (the
  owner: "together. Move the weather pieces to piece 2"); not started.
- **Rain and a wet course.** Rain to look at, and a course that plays wet:
  softer, slower greens and less roll. The firmness and green-speed settings
  already do the playing half; the drawing half costs frames and wants a
  profile. Medium. (Claude, 16 October 2026) **Part of TODO's *Fairway
  1.0* piece 2 (sky and light) since 1 December 2026**, by the owner's
  word; not started.
- **Greens that read at midday**, five options in order of payoff: a smooth
  lighting ramp for the putting surface alone (the four-step toon ramp clamps
  a near-flat green to one brightness above about 48 degrees of sun); cross-cut
  bands; contour lines on greens only, off by default (BUILT on the
  cartoon-overhaul branch as part of *Map lines*, 26 October 2026: 5 cm on
  greens, a metre elsewhere -- not greens-only); shading baked from each
  green's shape; slope in hue. Graphics only. Expect an improvement, not a
  solved problem: part of why a green reads flat is the low viewing angle.
  Medium. (was: the entries under *Greens read better if the art style bends
  for greens only*)
- **A glow round the lit lanterns** in Haunted Hollow. An additive halo drew a
  dark square behind every face; find what does that first. Small. (was: same
  heading)
- **A third crown shape for the trees** -- a single-mass conifer, or a plume
  built from overlapping foliage. Medium. (was: *Only two crown shapes*)

- **Better limbs from Meshy 7.1.** One test on white oak 1 gave very good tapering
  limbs and almost no leaves. They could be the wood under Meshy 6 leaves, which
  would suit real taper and limbs (or dead trees). Rough cost: 30 credits a tree,
  plus joining two models in tools/blender/meshy_game.py. Noticed by Claude,
  6 November 2026. (Its use as bare winter trees is turned down, below.)

- **A grass colour for each kind of ground, and seed heads for each landscape.**
  A landscape has one long-grass leaf and one accent, shared by its native stand
  and the clumps in its rough, and the stand's seed heads (colour, share, size)
  are one table for every landscape that grows that grass. So Mountain's meadow
  could only take a paint of its own under blades the rough shares, and
  Hawaii's heads stay the tan of California Coast's and the deserts'. What: a
  stand colour in a landscape's carpet record for each ground, and a head
  colour beside it. Cost: small; floor.js `carpetOf`, `STAND` and one KINDS
  entry, plus pictures. No draw or blade more. Noticed while building the
  owner's two colours, 1 December 2026 (RESEARCH, *Mountain's meadow and
  Hawaii's native grass*).

- **More green shapes, left out of piece 6 to fit the week's usage.** Three
  things the part 4 plan held and the session trimmed on 10 December 2026
  (the owner: "try to finish this piece with the usage we have left for the
  week"; shown to the owner on the work page, theirs to put back). (1)
  Ribbon greens: a long thin green, aspect about 2.5; the bend floor of
  generator 144 (a quarter of the mean radius) only just allows one. (2)
  Template greens: Biarritz (a swale across), redan (falling away to the
  back corner), thumbprint (a hollow), as contours in course-plan.js
  `greenContour`, a few a course. (3) The false front laid on the shot's
  own heading, not the green's turned frame: built and taken out the same
  day, because the drop has no end down the approach and turning it moved
  the ground 30 m short of the green (course-plan.js keeps the arithmetic
  behind `greenFront`; give the drop an end first). Cost: each a builder
  step with a generator number; (1) and (2) need the shader's shapes block
  that step 3b lays. RESEARCH, *Part 4 ...: greens turned and the first
  kinds (step 3a)*.
- **More bunker and pond shapes, left out of piece 6 to fit the week's
  usage.** Trimmed by the session on 10 December 2026 from the part 4
  plan (`docs/studies/fairway-1-0/part-4-plan.md`, local), the owner's to
  put back. **Bunkers** (step 4 built kinds, turn, bend and depth only):
  clusters and cape-and-bay groups, fairway bunkers sited by the landing
  finder, bunkers shared by two holes, Builder stamps of the new shapes.
  Where: bunker-form.js, course.js's bunker block. **Ponds** (the plan's
  step 5; a smaller step was built on branch `pond-sharp-points`, 19
  December 2026, generator 151: rounded forms on the existing bank rows,
  outline.js `pondForm`; the same day a narrow pond lying across its hole
  was made shorter and wider where its ground allows, 7 of 21 measured, and
  the bands round a pond measured from its shore, outline.js `pondShore`;
  rows still cannot hold a pond bent back on itself; the table below is
  still not built): every body of water held as a 512-radius table round its
  centre in place of banks, so a shore can take the shape of the land it
  floods, with bays and points; it changes the shader's water branch and
  the pond rows of the hole atlas, so it owes a frame measurement. Where:
  course.js (`shrinkPond`, `fitPondBasin`), lakes.js, renderer.js,
  ground.js, outline.js. Cost: about a builder's step each. Who and when:
  the session, 10 December 2026.

## Under the hood

- **A strong phone-sized device held to 30.** Every device whose browser says
  "Android ... Mobile" starts on the Phone setting at 30 frames a second
  each time the game opens (graphics.js `isPhoneDevice`, main.js
  `phoneDevice`), a rule made for the iPhone. The owner's Android handheld
  held 60 on Low and about 50 on Medium (RESEARCH.md, *An Android
  handheld*), and its choice in Graphics settings is forgotten at the next
  open. What it could be: remember a phone's own choice of setting and cap,
  or let Measure this device lift the cap where it finds the room. Why:
  twice the frame rate on a device that has it. Small to medium; the Phone
  rule's reasons (the iPhone slows after a burst) must still hold for the
  iPhone. (Claude, 18 December 2026; not asked for)

- **The drawing shown faintly over the course picture.** After a drawn course
  is grown, the Course studio's course picture (and the Builder door's
  preview) could carry the drawing as a faint line, so a player sees at once
  where the holes followed it and where the land said no. Small, once the
  pictures are the drawing's way up (next). course-picture.js,
  src/builder/door-generate.js, layout-drawing.js `parseDrawing`. (Trimmed
  from piece 6 part 6, 11 December 2026, on the week's usage; not built.)
- **The course picture and the Builder door's preview turned the drawing's
  way.** The drawing screen is the round's course map's way up
  (course-map.js `mapPoint`); course-picture.js is that map mirrored in x
  and the Builder door's preview has +z down (the drawing turned half
  round), so a drawn S reads differently on each. Small: flip the two
  pictures, and retake the Builder guide's pictures and the studio's card
  pictures that show them. (Trimmed from piece 6 part 6, 11 December 2026;
  not built.)
- **A preview of the routing before growing.** The drawing screen could show
  where the holes would go (the hole finder's targets, or a quick lay of the
  holes on the land) before the whole course is grown, so a player can
  redraw without waiting. Medium: the land must be made first (seconds),
  and the finder's run is most of the wait; a worker would keep the screen
  live. hole-finder.js `drawTargets`, `layoutHoles`; layout-draw-ui.js.
  (Trimmed from piece 6 part 6, 11 December 2026; not built.)
- **The rough border switched on by an easier difficulty step.** Generator 123
  took away the band of plain rough between the semi-rough and the landscape's
  own ground along fairways and round greens (the owner: "harder to play"),
  and the Rough border setting (`roughBorder`, schema 51, off by default)
  brings it back. An easier step of the coming difficulty control (Beginner,
  Casual) could switch it on by itself, so the native grass, heather and waste
  start off the short grass again there. Small: the difficulty step sets the
  one setting; no GENERATOR bump (the setting already moves the ground).
  (piece 6, 7 December 2026, amended the night of 7 to 8 December; not built)
- **Near shadows cast by a tree's middle version.** In the nearest shadow
  map a tree drawn whole is cast whole; its middle version would cast for a
  third of the triangles (7.5 of 34 million at a large-screen tee). The
  catch: a crown shaded by a shape other than the one it is drawn with goes
  dark where they differ, and the nearest map's texels are about 9 cm. It
  needs pictures of near crowns at several hours, and probably a caster
  shrunk inside the model. Medium. instance-cull.js, by `record.caster`.
  (the frame-rate pass, 14 November 2026; the owner asked, not built)
- **A cheaper far ground from high above.** From 250 m up on open country
  the far ground is 5 to 14% of the card's time, drawn with the course's
  whole ground shader. A lighter paint for a pixel past the course's edge
  (it needs no mowing, cups, hazards or cues) could halve that. Needs
  pictures beside the signed-off look, and four loads a build to measure.
  Medium. ground.js `offCourse`. (the frame-rate pass, 14 November 2026; the owner
  asked, not built)
- **Tell the launch monitor the distance to the hole** (`DistanceToTarget`),
  so a device can switch itself into putting mode. Blocked on units: a wrong
  guess switches modes at the wrong distance; it needs the connector's
  documentation or a measured test. Small once known. (from TODO, 11 November
  2026; was: same heading)
- **More natural pond siting.** At high Water settings about one pond per
  hole is placed however many are asked for. Prefer existing low ground, let
  ponds share a basin, add wetlands and reeds. Generation: a
  `GENERATOR_VERSION` bump. Medium. (from TODO, 11 November 2026; was: same
  heading)
- **The builder's trace, reviewed and learning.** A review layer in the editor
  showing each cell's source, an automatic alignment nudge after a picture is
  lined up, and a classifier learnt from the player's corrections -- all in
  the study's design (COURSE_BUILDER, *LIDAR first, the picture as fallback*).
  Large. (from TODO, 11 November 2026; was: *The trace has no review layer in
  the editor*)
- **Stamp a green's contours in the builder**, beyond what the brush can do.
  Medium. (from TODO, 11 November 2026; was: *The editor cannot stamp a
  green's contours beyond the brush*)
- **Separate main.js concerns**: studio, round settings, scorecard, input and
  monitor, presentation. Keep IDs and accessible names; no framework move for
  file size alone. Large. (from TODO, 11 November 2026; was: same heading)
- **Wet and windy days as course conditions.** A fourth setting, or presets
  that include it: dew and rain slow a green by a foot or two of Stimp and
  soften everything. The ball model would take it as it is (it is the three
  conditions moved together); what is missing is the look. Medium.
  (Claude, 11 November 2026)
- **Grain on the greens.** Putting with or against the grain moves a
  Stimpmeter roll by 24 to 30 in (Penn State); bermuda landscapes would have
  it. No published directional model exists, so it would be placed. Medium.
  (Claude, 11 November 2026)

- **Washington's surveys listed in the builder, through the bridge.** The
  Washington Lidar Portal answers what covers a box only to its own page,
  and its download needs the pass its page hands a browser, so door 2 now
  opens it on the place and the player draws a box there. Fairway's bridge
  (a program, which needs no allow-origin) could ask the portal's `/query`
  for door 2, which would list Washington's surveys beside USGS's and give
  each its download link, the browser fetching the ZIP with the portal's
  pass (opened once). Why: three clicks on another site fewer, for the
  owner's own state. Small to medium: bridge/server.mjs `lidarTarget` and a
  POST route, lidar-search.js a `wa` source, door-real.js `searchAll`; only
  while the bridge runs. The same may suit other state portals with a query
  of their own (not checked). Claude, 1 November 2026 (RESEARCH, *Finding
  LIDAR from the builder*).
- **British Columbia's surveys in the builder (LidarBC).** Door 2's list has
  no LidarBC, so a course in BC is sent to NRCan's federal point clouds, and
  these can be empty where LidarBC is not: at Lakepoint, Fort St. John, the
  federal index has nothing and LidarBC has 2024 tiles. LidarBC's public tile
  index (ArcGIS `LiDAR_BC_S3_Public`, layer 4 for point clouds, each row with
  its `s3Url`) answers a box directly. Why: the whole province's open LIDAR
  found from inside the builder, not by hand. Small to medium: lidar-search.js
  a `lidarbc` source; not checked whether its hosts allow a browser to fetch,
  or whether it needs the bridge. Claude, 6 November 2026, while finding
  Lakepoint's LIDAR for the owner.
- **Spin at the rim.** A putt reaches the lip carrying only rolling spin; one
  with sidespin should take the lip differently. Medium. (was: *Spin-dependent
  rim behaviour*)
- **A camera that frames one tee complex from above**, to show the tee stagger
  rather than argue it from numbers. Small. (was: *No picture of a tee complex
  from above*)
- **Lower-polygon grown trees, made in Blender** -- the owner asked, during
  the frame-rate goal (22-23 October), that a need for lower-polygon models be
  noted and not acted on. It is needed: on Redwood the trees are about 70% of
  an Ultra frame even after the goal's -21%, and nothing that keeps the same
  models moved them -- not their wind math, not drawing them nearest first,
  not their shading of hidden crowns (RESEARCH.md, *Frame time on Ultra*).
  The redwoods are 13-53 thousand triangles a tree (43.6 M built across 81
  tree meshes on seed PROFILE); a set at roughly a third, kept to the same
  silhouettes, would be the largest frame win left, on every tier. Large
  (asset work); vendor/ and tools/build-meshes.mjs, tools/grow.mjs. Claude,
  23 October 2026. *Cheaper since the same evening*: Blender is installed and
  a headless pipeline exists (`tools/blender/`, docs/BLENDER_ASSETS.md), built
  for Lakeshore Dunes. A redwood remake would be a new pack script there;
  Blender may use the graphics card without asking (AGENTS.md).

### Join and reorder every shipped model's vertices

**What.** Give every shipped model what the Meshy trees got: vertices joined where they
can be, triangles in the order the graphics card's vertex cache likes. The card shades
a vertex once if the next triangle reuses it soon, so the order alone can halve its
work, with no change to how a model looks.

**Why it is worth writing down.** On the Redwood Coast it took Low from 3.34 ms a frame
to about 1.9 ms (RESEARCH.md, *Why the Meshy trees were slow*). That frame is bound by
vertices, not pixels: the card took the same time at a third of the pixels. **But do not
expect that gain everywhere.** That landscape's trees were the worst in the game and
fill nearly all of it. Across all 46 folders in vendor the game already shades 0.74
vertices a triangle, where 0.6 is about as good as it gets (`tools/vertex-report.mjs`,
5 November 2026). The owner was told at first that every shipped model had the problem;
that was wrong, and this entry replaces it.

**Where the gain is**, shaded per triangle and triangles in the folder:

| Folder | Shaded/tri | Triangles | Vertices now, exact join, position join |
| --- | --- | --- | --- |
| cartoon_pacific | 1.37 | 45,306 | 61,452, 52,270, 48,131 |
| cartoon_southpines | 1.24 | 49,243 | 61,093, 36,137, 31,941 |
| cartoon_prairiegrass | 1.62 | 9,631 | 15,583, 13,654, 12,036 |
| cartoon_island | 1.48 | 10,818 | 15,982, 15,808, 10,744 |
| cartoon_grass | 1.75 | 3,438 | 6,008, 5,232, 4,596 |
| cartoon_rocks | 1.69 | 3,840 | 6,082, 6,078, 2,178 |
| cartoon_houses, cartoon_streets, the architect folders | 1.6-2.0 | under 5,000 each | flat-shaded, little to join |

Run `node tools/vertex-report.mjs` for today's figures; `--models` for each model. Weigh a
folder by how many instances a course plants, not by its triangles: grass and sprays
planted by the thousand matter far more than a clubhouse.

**The worst are the trees built by `tools/blender/grown.py`** (*Built as it grows*): bay
laurel, bigleaf maple and madrone shade 2.15-2.19 a triangle and their far versions 1.5,
because each thin leaf owns its vertices. The redwood pack's were the same (2.51) until
Meshy replaced them. Reordering cannot help those: a model cannot shade fewer than its
vertices divided by its triangles. Their cure is in grown.py, sharing vertices along a
spray, or fewer vertices through a different leaf shape.

**How to build it.**

1. In `tools/build-meshes.mjs`, after `extract` and before quantising (the loop over
   `byRole`), join vertices identical in position, normal and paint. That is safe.
   Joining by position alone smooths facets, so only do that with the owner's eye on it.
2. Reorder each part's triangles and renumber vertices by first use. `cache_order` and
   `by_first_use` in `tools/blender/meshy_parts.py` are the method, Tom Forsyth's
   linear-speed one: port it to JavaScript. It took 12,000 triangles a few
   seconds a model in Python, which is fine in a build step, and 627 models will add to that.
3. Rebuild `src/asset-meshes.js`. It should shrink. Every model's bytes will change, where
   the tool has so far kept them stable, so say so in the commit.

**Traps, each met on the way.**

- **Part order:** `farParts` (mesh-assets.js) uses a far version only if its parts match the
  model's, role for role and in order, and silently falls back to a thinned full model
  otherwise. The sign is triangles doubling (44-52 M against 22 M). Keep bark first.
- **One-sided faces:** the game draws one side, so a join must not merge faces with
  opposite normals, which the exact join cannot do but a position join could.
- **Paint and wind:** a vertex carries paint and flex (`COLOR_0`); join on those too.
- **Nothing moves on the course:** model shape is unchanged, so the fingerprint should stay
  silent, but run `node tools/biome-fingerprint.mjs --check` to be sure.

**How to measure.** Build both with hooks, from the same source, and alternate them on an
idle card; another job on the card spoilt one run here.

```bash
OUT=bench/shots/dist-a node tools/capture/build-hooked.mjs
```

```bash
node tools/frame-ab.mjs --goal <name> --cap 200 --util 30 --temp 80 --rest 1 --tier low --biome puget --rounds 2 --a <before.html> --b <after.html>
```

`--cap` counts every run under that goal name, so a cap below the log's total stops the
run at once. Start with a landscape that plants the worst folders (cartoon_pacific,
cartoon_southpines). Check that the trees look the same, then take it landscape by
landscape: `--device weak-laptop` for a weak machine, whose figures are an estimate.

**Rough cost.** Half a day for the exact join and reorder, and a look at a few landscapes.
Expect a modest gain outside the folders above. **Who and when:** the owner, 5 November
2026, to be decided later.

### Fewer calls to the card a frame on High and Ultra

**What.** Hand the card its position data for the things drawn in fewer, larger pieces
(one shared block a frame for the camera and the light's shadow positions, in place of a
call a program), so a frame makes far fewer `uniformMatrix4fv` calls.

**Why.** A load of the game runs in a fast or a slow state on this desktop (RESEARCH, *A
load's two states, looked into*, 8 December 2026). In the slow state those calls take six
times as long (1.43 against 0.24 ms a frame at one tee of Seaside Links on Ultra) and the
frame is up to 1.75 times as long with the card a third idle. What sets the state was not
found, so the remedy within reach is to make fewer of the calls. Not known: whether a
player's own browser has the slow state (only the tools' headless browser was measured),
which should be found out first; and how many of the calls are the game's to remove
rather than three.js's.

**Rough cost.** Unknown until the calls are counted by caller: a day to count and to try
it on one landscape. **Where:** renderer.js, ground.js, vegetation.js, the three.js
materials' shared uniforms. **Who and when:** the session, 8 December 2026, out of the
Seaside frame reading; not picked.

## New biomes (9 October)

Sixteen landscapes the owner and Claude drew up together, with what each would
cost, cheapest first within each group. Haunted Hollow was picked first and
built. Lakeshore Dunes, not on this list, was asked for by the owner on 23
October 2026 from a photograph of Harbor Shores and built. A biome is one record in `src/biomes.js` (PROJECT_HANDOFF *Adding a
biome*), so "settings only" means one record plus a course-name list and a mist
profile. "Unused models" means the model is already in `vendor/` and goes in
through `PICK` in `tools/build-meshes.mjs`; check it in `npm run assets` before
choosing, because picking by file name has been wrong twice. Altitude and
temperature are biome fields and feed the air the ball flies through, so
several of these play differently as well as look different.

**Picked: every region of the USA** (the owner, 2 November 2026). The idea of
1 November -- 39 landscapes under 18 regions, with seasons, roads and a
clickable map -- is now the goal on the `course-builder` branch: TODO.md
*US landscapes*, the local study docs/studies/us-landscapes/ (PLAN.md). The
ideas it covers left this list with it: Heathland / Sandbelt (the Pine
Barrens), Volcanic Coast (Hawaii), Winter (the winter season, snow for looks
only; built, then removed on 5 December 2026: *Turned down*), Nordic Birch (the North Woods), Lowcountry Marsh, Spring Blossom (the
spring season's flowering), Countryside (the Heartland's fields) and Red
Rock Canyon. Haunted Hollow, built from this list, is being removed (the
owner, 2 November 2026).

**Settings only, no new assets**

- **High Plateau.** Wide dry golden grassland near 2,500 m under a pale sky; thin air carries the ball noticeably farther. Palette, landform and Links-style `tallGrass`.
- **Highland Moor.** Steep, almost treeless hills of heather and bracken, grey outcrops, dark lochs, low heavy sky. Mountain's `hills` with a very low `treeDensity` and Links' heather. Looks best with the course's lake setting up -- a biome does not control how much water a course gets.

**Unused models once in vendor/** -- the Kenney and Quaternius packs these name
were removed from the repository on 27 October 2026 (they are in git history
before then, and the packs are CC0 and still published); an idea below now
means building its models in Blender (docs/BLENDER_ASSETS.md) or fetching a
pack again, with its credit put back in ATTRIBUTION.md.

- **Mushroom Grove.** Fairytale: giant red and tan toadstools as the trees, twisted trees and flowers between. Kenney `mushroom_*` and MegaKit `Mushroom_Common` / `Mushroom_Laetiporus` scaled to tree height; stalks collide like trunks. The only purely fanciful idea, so it turns on whether the game should stay realistic.
- **Rainforest.** Dense layered green: palms, big-leafed plants (`Plant_1_Big`, `Plant_7_Big`), ferns, mossy rock, warm wet haze. The work is density -- jungle without hiding every fairway.

**Some new building**

- **Mediterranean Cliffs.** Umbrella pines, narrow cypresses, gnarled olives, terracotta houses (`warm`), deep blue sea along one edge. The umbrella pine is a bare trunk with a flat crown -- the trick `tools/bake-assets.mjs` used for the first redwoods; cypress is a stretched `tree_cone`; olive from `TwistedTree`. Three tree builds, none from scratch.
- **Savanna.** Golden tall grass and flat-topped acacias. No acacia in any pack, so it would be built in Blender, as every model is now (the redwoods were once grown by `tools/grow.mjs`, removed 27 October 2026). A wrong silhouette sinks the biome, so this is the costliest of the tree-led ideas.
- **Ancient Ruins.** Broken columns, obelisks and stone heads in the rough between holes (Kenney `statue_column`, `statue_columnDamaged`, `statue_obelisk`, `statue_head`, `statue_ring`). Less a biome than a scenery layer several biomes could switch on -- Mediterranean and Rainforest especially. Placement would likely borrow how `homes.js` picks sites.

## Turned down

One line each: the idea, when, and the owner's reason.

- **Built courses in their real place** (piece 3 of the 1.0 work: the real horizon round a built course, more kinds of ground and bushes to paint with by hand and laid by the Builder's own height steps, among them really dense forest, real buildings and bridges, and the open call on a real course's clubhouse; it needed a proof first that the Builder's page can fetch height data) (14 December 2026): offered the three pieces left, the owner chose the shot's moments and hole introductions and said "I do not want to do any other pieces at all so you can remove them."
- **Game Night** (piece 4 of the 1.0 work: one screen that runs an evening of quick games in turn for a group, one ball each, a score across games and a winner) (14 December 2026): the same answer, "I do not want to do any other pieces at all so you can remove them."
- **A drawn hole's length sets its par and yards** (in *A line a hole*, a long line making a par 5 and a short one a par 3; the plan would read the drawn lengths before the finder runs: course-plan.js `planCourse`, hole-finder.js `drawTargets`) (11 December 2026): asked on the work page whether a drawn hole's length should set its par, "A: No: the drawing gives each hole its place, direction and bend; par and length stay with the course maker's own plan".
- **The same holes on every Course difficulty step** (find the holes once, at Standard's fairway width and green size, and apply the step after; RESEARCH, *Course difficulty*) (11 December 2026): asked on the work page whether each step of one seed should stay a different course, "A: Keep it: each step is its own course".
- **Rings on the water in a shower** (W2, piece 2's weather, a later option after the rain streaks; RESEARCH, *Weather (piece 2)*) (5 December 2026): "dont do any of the 'not built, none of it asked for'".

- **An online guest's lobby showing the host's weather before the round starts** (piece 2's weather screens) (5 December 2026): "dont do any of the 'not built, none of it asked for'". A guest sees the host's weather once the round starts.

- **The winter season** (snow, bare trees, dormant turf; built in the US landscapes goal, removed 5 December 2026): "Winter being the default season makes everything difficult. I think we should remove winter entirely and just keep the three seasons."

- **Bare winter trees from Meshy 7.1** (5 December 2026): winter went from the game ("remove winter entirely"), so there is nothing for them to stand in.

- **The candidates offered for piece 5 of the 1.0 work and not taken** (5 December 2026; detail in DONE.md, *Moved from TODO.md in the clean-up of 14 December 2026*, piece 5, and the local `docs/studies/fairway-1-0/piece-5-candidates*.md`). First set, "i dont like any of these and option A and B are in piece 2.": deep woods, the country round each landscape, the green complex up close, ink and paint, a golfer at the ball, a livelier course. Second set, passed over when the owner kept only the shot's moments and hole introductions: rock remade for each landscape, water that reads as water, a sharper and steadier picture, seasons that look right, and "every tree and plant rebuilt", which was described wrongly (every planted tree is already a Meshy model). Third set, "the other options you added are not large graphical changes. Im looking to make the game more beautiful.": instant replays and a round-end reel, a photo mode, the shot drawn in the world, a broadcast layer, the loading screen as a map, the putt's line shown. Fourth: shade baked into the models' colours, not picked. (Bolder land on generated courses was turned down for piece 5 with "the default settings are agreeable on purpose ... that shouldnt change", then made piece 6 by the owner an hour later; it is in TODO.md, not here.) The owner then set piece 5 in their own words.

- **The Combine and Coach** (piece 5 of the 1.0 work: a set test of about 40 shots scored out of 100 with a line a skill, drills for the weakest part, a chart of the change, shots kept by club across sessions) (5 December 2026). Picked from the idea hunt on 29 November, then dropped before it was started: "Im not a huge fan of piece 5. Can we replace that with another large graphics improvement?"

- **The grass carpet's exact colour on phones** (step 5 of the 1.0 work's piece 1, "phones' exact colour") (2 December 2026). Removed by the owner before it was started: "dont worry about color match on phones. remove that".

- **A thin far scatter of fescue on the Phone tier** (to put back the tufts 0.9.24 scattered across a links' rough at any distance; since the 1.0 work's carpet, Seaside's rough on a phone is bare paint past the carpet's 16 m) (2 December 2026). Offered with a side-by-side picture and a measurement on the owner's phone before it stayed; the owner: "Leave it". No reason given; the cost would have fallen on the tier that can least afford it.

- **The grass carpet drawn in one go** (one ring mesh in place of a mesh a tile, to pay for a longer reach; step 4 of the 1.0 work's piece 1) (1 December 2026). Removed by the owner ("no lets just remove the carpet in one go step") on being told it was two to three days of work for under 1% of a frame by estimate: measured that morning, the card's cost follows the blades drawn and not the draws, the processor's share of 10 to 50 draws is about 0.03 to 0.1 ms, one draw loses each tile's culling and thinning, and a longer reach is more blades. RESEARCH, *The carpet's performance pass*.

- **Leaderboards for the course of the week** (20 October 2026). Scrapped by the owner after seeing the three ways to do it: friends' scores swapped as codes, a public board on the website (a service to run and moderate), or the game posting scores itself (breaks "nothing ever sent anywhere").
- **A native Godot version** (15 November 2026). Tried on one hole of the Pacific Northwest over six rounds (branch `godot-experiment`, kept, not merged; docs/history/GODOT_EXPERIMENT.md). The light was "clearly more capable", but it was not faster on the PC, most of its gains vanish in a browser and on a phone, and the estimate for a PC edition was 3 to 6 months plus two front ends to keep alike forever. The owner stopped it: "Lets abort the godot experiment entirely". What it found for the game came back alone (the course's woods carried past its line; RESEARCH, *The Godot experiment, stopped*).
- **A left-handed swing pad and spin ball** (17 November 2026). Offered because the pad's ruler is on the left and DRAW and FADE are a right-hander's words. The owner: "no need for left handed. we can assume keyboard players just see right handed numbers".
- **A rock-built waterfall for Desert Resort** (5 November 2026). Offered after the landscape was built, for the waterfalls at Wynn, Southern Highlands and Canyon Gate. The owner declined: "No rock waterfalls please." No reason given.
