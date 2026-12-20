# Fairway TODO: open work

**This file holds open work only; everything finished is in
[DONE.md](DONE.md).** A finished entry moves there in the same pass that
finishes it, under a copy of its heading here, with what was built; it is
never ticked and left. Never nest an open item under a finished one. A TODO
entry named in another document and not found here is finished or archived:
search DONE.md (grep, never read it whole).

**An open checkbox is a claim about the code as it stands right now.** If a
change makes an entry untrue, close it in the same pass and say what replaced
it.

**Pared down three times: 16 October, 11 November and 14 December 2026.** At
each prune the whole open list was kept word for word in DONE.md: *The open
list before the 16 October prune*, *The open list before the 11 November 2026
prune*, and *Moved from TODO.md in the clean-up of 14 December 2026* (the
last holds the 1.0 work's step-by-step record). **The entries below are short
on purpose; "was:" names the entry in the 14 December archive that has the
full reasoning, the measurements and the how-to; with no "was:", the entry
kept its title there.** Read it before starting one.

**How the list stays short:**

- **One entry holds what nobody has played**, *Play the current build by
  hand*. A change that is built and not seen adds a line to it (what to
  check, and where) instead of a new entry.
- **A release's entry replaces the last release's.** Only the newest release
  can be downloaded, so only it is owed a play.
- **A finished goal's entry moves to DONE.md when it merges**; what it left
  behind becomes one short entry here.
- **Ideas are not here.** A feature, look or mode nobody has decided to build
  goes in [IDEAS.md](IDEAS.md).

## Next feature

### Fairway 1.0

The 1.0 work (branch `fairway-1-0`; AGENTS.md has its terms). The owner
follows it on a page whose source is
`docs/studies/fairway-1-0/fairway-1-0-work.html` (local).

- **Done:** piece 1, the ground you stand on (released as 0.9.25, 2 December
  2026); piece 2, sky and light by the hour with the weather (0.9.26, 6
  December 2026); piece 6, bolder land and the course-drawing screen (merged
  into `main` and released as 0.9.28, 14 December 2026); piece 5, the shot's
  moments and hole introductions, the last piece (merged into `main` and
  released as 0.9.29, 18 December 2026, at the owner's word: "Lets get this
  merged into main, build a new patch version, then release to github as
  well as the live website demo."). DONE.md, *Release
  0.9.25*, *Release 0.9.26*, *Release 0.9.28*, *Release 0.9.29*, *Fairway
  1.0, piece 5*, parts 1 to 5, *Fairway 1.0, piece 2: the
  owner's evening look*, *Fairway 1.0, piece 6, part 6: the drawing screen*,
  and the whole step-by-step record in *Moved from TODO.md in the clean-up
  of 14 December 2026*. What they left open is in the lists below.
- **Removed:** pieces 3 (built courses in their real place) and 4 (Game
  Night), at the owner's word of 14 December 2026: "I do not want to do any
  other pieces at all so you can remove them." Recorded in IDEAS.md,
  *Turned down*.

- [ ] **5. The shot's moments, and hole introductions and flyovers as a
  show. The last piece, merged into `main` and released as 0.9.29 on 18
  December 2026; what it left open is below.** Outlined on 15 December 2026 (the work
  page); the owner: "answered. and yes, start the work." Five parts, each
  built, shown and committed on its own:
  - **Parts 1 to 3 are built and picked by the owner** (the work page, 16
    December 2026): sand and water, turf, marks, the flagstick, the putt
    camera and hole introductions. DONE.md, *Fairway 1.0, piece 5, parts 1
    to 3*.
  - [ ] **Left open by parts 1 to 3:**
    - **Not seen by anyone:** the moments on Low and Phone, in a replay, or
      in a shot watched online; a splash in a stream or the sea; a ball
      lying on a larger mark, and a larger mark on a slope; a ball rolling
      back toward the resting putt camera; an introduction in an online room
      or ended by a real launch monitor's ball.
    - **Unexplained, seen once or twice, in the capture tools:** the page
      hung and crashed after `lab.course` was called inside a round; a
      camera call answered nothing for 30 s after a Sim drop onto a mark;
      `moments.mjs --only cup --clips` sat after its last file.
  - **Part 4 is built and picked by the owner** (the work page, 17 December
    2026): the menu's camera, the Flyover, more sand, dimmer water at night.
    DONE.md, *Fairway 1.0, piece 5, part 4*. Not seen by anyone: the menu's
    fade from the end of a pass to its start, and a window opened over the
    menu during that fade.
  - **Part 5, the closing checks, is done** (17 December 2026; DONE.md,
    *Fairway 1.0, piece 5, part 5*): the frame rate read on the owner's PC,
    Mac mini and iPhone (RESEARCH.md, *The owner's three devices*), the
    iPhone's freeze gone in its second test, and the last whole test run and
    every smoke journey passed on the final code. **Piece 5 was merged into
    `main` and released as 0.9.29 on 18 December 2026 at the owner's word**
    (DONE.md, *Release 0.9.29*). Nobody has played it or watched its clips
    playing. **One
    change since** (18 December 2026, the owner's ask; DONE.md, *Full screen
    from the main menu*): a Full screen link on the main menu. The whole
    test run and every smoke journey were made again on it (2,677 tests, none
    failing; 62 of 62 journeys, `phone-portrait` failing once beside the
    others on a putt and passing alone, *Known wrong* below).
  - [ ] **Left open by part 5**, none of it holding the piece up:
    - [ ] **A nine-hole course takes 81 to 105 s to load on the iPhone** (the
      PC at Low: 8; the Mac mini: 5). Located, not fixed: three quarters of
      it is the generator (building the ground 40 s, planting 20 s), not
      drawing (RESEARCH.md, *The iPhone's second test*). Making generation
      quicker is outside piece 5. The owner, on the work page, 17 December
      2026: "A: Not now. Finish piece 5 and leave it written down as open
      work". It does not hold piece 5 up; not to be started unasked. One
      more fact, 18 December: the owner's Android handheld loads the same
      course in 8.5 s, so the wait is the iPhone's own.
    - [ ] **Going to a hole took 1.4 to 1.7 s on the iPhone in the test's own
      jump** (`lab.hole`). A player's walk to the next hole runs the same
      `loadCourse()` (main.js `advanceHole`), so a player likely waits it at
      every hole. Not timed: what it is made of, and whether piece 5 added
      to it (a capture here with the processor slowed, the build before
      piece 5 beside this one; an estimate). The owner, asked on 17
      December 2026 whether to time it next: "Not now". It does not hold
      piece 5 up; not to be started unasked.
    - [ ] **`src/hole-names.js` is shown nowhere** since 17 December 2026
      (DONE.md, the same section). It and its tests remain, and `landscapes-complete` still asks
      every landscape for its words: delete them together once the owner is
      sure names stay gone.
  - **The owner's answers (the work page, 15 December 2026):**
    - Frame rate: "A: Yes, once I have picked them from the clips: level
      with the ball at rest, and the moment itself measured and reported".
      All were picked on 16 December, so "level" stands for them.
    - Introductions: "D: On every new hole, with a switch in the camera
      settings to turn it off".
    - Marks: "A: For the hole: they go when the group moves to the next
      tee".
    - Sounds: "A: No new sounds; today's are enough".
    - Start: "A: Yes, start with part 1, sand and water".
  - The build before the piece is `bench/ab/5-before/` (local, the
    clean-up build of 877f3d5a).
  - The owner kept these two from the second set of candidates ("give me a
    new set of piece 5 graphics options while keeping option G and C", 5
    December 2026), then again from the third ("the other options you added
    are not large graphical changes. Im looking to make the game more
    beautiful. keep 1 and 2 still."). So the session read the bar for
    anything added as large, graphical and about beauty. Neither makes a
    frame faster (they add no cost in ordinary play), so under the
    frame-rate rule each needed the owner's word or a paired saving (the
    word was given on 15 December, above). The other parts once in piece 5 are done (the
    wind's look, in piece 2) or moved into piece 6 (bunker, pond and green
    shapes; the layout drawing). How the piece got there: the archive's
    *Fairway 1.0*, piece 5; the candidates not taken: IDEAS.md.
- [ ] **The main menu's Full screen link: a controller's A button is not
  measured** (18 December 2026, commit 557311fd; released in 0.9.29; DONE.md,
  *Full screen from the main menu*, and *The main menu's Full screen link
  has not been seen by a person*, the part done). Seen working by touch on
  the owner's Android handheld on 18 December 2026 (the owner: "works great
  for both"; the test copy's reports show six touches, each changing the
  screen). **Not known: a controller's A button.** The owner's "both" may
  mean it, but no press from a controller is in the reports. The menus press
  the focused button for A with a click made in script (main.js `menuPad`),
  and a browser allows full screen only on a key, click or tap; headless
  Chromium allowed it, which proves nothing about a real one. Refused, it
  shows "Fullscreen is unavailable in this browser view." The Esc list's
  Full screen has had the same path since it was made. Not in the reports
  either: Esc or the back gesture bringing the bars back, and the arrows
  turning.
- [ ] **Every graphics change leaves the frame rate better on every tier**
  (the owner, 29 November 2026), measured against the build before it; the
  builds before pieces 1 and 2 are `bench/ab/1-0-before/` and
  `bench/ab/2-before/` (local). A change not measured is listed on the work
  page as not measured, never as faster. (Status unclear, 14 December 2026:
  a standing rule more than work; AGENTS.md is its home.)
- [ ] **The memory lines in `tools/gpu-gate.mjs` are PLACED** (2 GB of RAM
  free, 4 and 8 GB of commit left): measure what a test file, a build and a
  smoke run take, and set them from that. Whether `gpuGate` should wait on
  memory too is open.

#### Left open by piece 1, the ground (0.9.25)

(was: the archive's *Fairway 1.0*, *1. The ground you stand on* and *Trees
near the camera*.)

- [ ] **Code:** `floor.js roughPaint` is a hand copy of ground.js's rough
  paint with no test tying them; a carpet tile keeps the colours it was
  built with when the sun or a setting moves; about twenty derivatives are
  taken inside branches in the ground's programs (the collar's, tee pad's,
  bloom, ripples, contours, mowing, divots), undefined on some chips, and on
  Windows `fwidth` inside the hazard loop reads 0, so Low's and High's
  bunker edges may be harder-stepped than drawn (not looked at).
- [ ] **Looks still owed:** Seaside's fescue shows paint between tufts from
  above, ends in a visible band at about 16 m on Phone, and its fescue rough
  never got the contrast's balance; a faint curve where Seaside's carpet
  fades into the paint from the play camera; a faint edge where the ground
  falls away under a low eye, and a native stand has no ease at its end; a
  small lighter spot at the ball from the play camera; Southern Pines' and
  Mountain's colonies much fainter on Low than 0.9.24's; from 18 m up the
  rough's texture ends where the carpet thins (one number in ground.js
  would carry it on, owed a before and after); light specks on the lawn in
  deep tree shade on Low (not looked at since the 5 December shimmer fix);
  the colonies on Parkland and Seaside lost their bloom heads and spring
  green; Desert Mountain's hardpan scrub reads as small starbursts close up;
  Hawaii's native stand read as one lime field (status unclear: recoloured
  and passed by the owner on 1 December 2026).
- [ ] **The Pacific Northwest:** the capture's spot rule in
  `tools/capture/rough-ball.mjs` (inside the property, in the open, near a
  hole's line); native ground under conifers bare where the pine-straw rule
  refuses patches (status unclear since the groves at generator 105); a
  straight clear strip along its west side (seen at generator 131, not
  traced); its native ground under a clump not checked from the cameras a
  player uses.
- [ ] **Cost:** Parkland's ring is up to 50 draws; Seaside High's main
  thread 3 to 7% over 0.9.24 (0.06 to 0.15 ms), browser work a profile
  cannot name; Redwood Low's whole frame owed a `--paced` run; nine
  landscapes not measured on Medium and Ultra, and a course's load on
  Medium read 0.5 to 1.3 s longer, not traced; something uploads 28 KB a
  frame in 5 `bufferSubData` calls on Desert Resort Low, not traced; the
  performance plan's items 8 to 12 not built
  (`docs/studies/fairway-1-0/PERF-PLAN.md`, local); the see-through trees'
  extra dissolve copies and the tree-in-the-way ring's two programs not
  cut; `NEAR_UNSEEN` (whole trees behind the camera only within 25 m)
  measured on Desert Resort only, and whether it changes an off-screen
  tree's shadow on a turn.
- [ ] **Trees in the way, and leaves:** rocks, logs and houses in the way
  are still hidden outright, shadow and all; the bay's lens shift is not
  counted in `crownInPicture`; a phone held sideways with the word over the
  club box; big crowns (live oak, banyan, monkeypod) are nearly walls (a
  7-iron: 6% meet nothing, 32% drop under); a chip into a spruce's lowest
  branches drops under it two times in three; the computer golfers plan
  blind to trees (a punch-out is undecided); the warning's graded words
  (`crownOdds`) offered and not built.

#### Left open by piece 2, sky, light and weather (0.9.26)

(was: the archive's *Fairway 1.0*, *2. Sky and light by the hour*.)

- [ ] **R1 is off, and the floodlight freeze's cause is open.** R1 (the
  painted crowns' programs without shadow code; textures.js
  `CROWN_SHADOW_CODE`) made `floodlit-night` freeze 0.7 to 4.4 s in 6 of 16
  runs beside a game. Trace the smoke path's switch (first draws and links
  counted), try drawing the lamp-state programs once behind the loading
  screen, then turn R1 on and run the journey 8 of 8. RESEARCH, *Step B2*,
  *Why R1 is off*.
- [ ] **Unproven or untraced:** the god-ray mask every other frame; two
  shader warnings at step A2 (RESEARCH, *Step A2*); P2 (`SUN_TERMS_ON_CPU`)
  and P3 (`BAKE_DECODE_ONCE`) built and off, not exact; B3 and B4 not
  measured on Desert Resort, the other landscapes, the overview or at
  night; B3 with P1 against the build before both never measured in one
  run.
- [ ] **Weather:** the deck's cloud bake at .9 cover is not timed (most of
  about 70 ms at a hole's start, by inference; `p2-clouds/bake-time.mjs`,
  local); rain against a dry overcast not measured by itself, nor the deck
  at a held rate; owed a picture of each of the owner's committed looks (a
  night under a full deck, C; the wet look, B). Weak points seen in
  pictures: the far trees' pictures and native ground stay dry; cover .7
  and a full deck look alike; the full deck shows lighter gaps between
  banks, more under rain; the darker tufts on a fairway's edge seemed to
  go under the wet look (not checked); on Phone only a few streaks show.
  Traps for whoever changes the weather in a round are in the archive
  (*C1 and C3*).
- [ ] **Weather in play:** `arriveAtHole` is not always behind a camera
  move (a mid-hole resume; a reconnect on the same hole keeps its sky);
  whether a wet hole's slower Stimp is shown to the player; a friend's own
  shots are keyed on the friend's seat, so a friend at another seat meets
  the challenger's fronts and their own gusts. Known and left (RESEARCH,
  *step C4*): a soaked firm green spins a heavily spun wedge back; native
  grass and pine straw do not soften; the computer golfers' chips will
  finish short on a wet green (unmeasured); a wet round records shorter
  drives in the profile; a tour event stays dry; the range's lab block
  reads `settings.turf`. (Status unclear, 14 December 2026: the old
  "Weather" control in the Time panel is the fog, `daylight.fog`; the new
  choice needed a different label or that one renamed.)
- [ ] **Also owed:** the soft cloud shade's blur, its course-load cost not
  measured; B3's two looks to judge (the green's outline inside a shadow
  that covers the collar; the lifted light the sun's warm colour, a shaded
  green going olive-gold); a resumed round reading its own weather, proven
  by its Node test only (no smoke journey resumes a saved round).
- [ ] **The maps' shared ground:** the longest slice of the map job passes
  its 4 ms target in every run (5.5 to 16.8 ms), cause not found; the job
  now runs at the start of every round on a desktop, not measured.

#### Left open by piece 6, bolder land (0.9.28)

(was: the archive's *Fairway 1.0*, *6. Bolder land*, its parts and steps.
The owner's decisions that govern the generator are in
PROCEDURAL_GENERATION.md, *The owner's decisions on generated courses (1.0,
piece 6)*.)

- [ ] **A floating fern, latent on an undrawn course.** Found at part 6's
  gate on Mountain S2 under a drawn S and fixed for drawn courses only, so
  no undrawn course changed at generator 150. None of the bench's 70
  undrawn courses shows it. At the next `GENERATOR_VERSION` bump that moves
  planting, ask the test of every course (course.js `floats`, drop the
  `drawnCourse` gate).
- [ ] **Hawaiian Resort S3 breaks `ponds.overlappingBodies` once** on the
  undrawn full bench (`node tools/bench.mjs --tier full`), at 27bcfb1d too
  and with the fern fix taken out, so not from the drawing; not traced to
  its step.
- [ ] **The drawing screen:** a line a hole's weak points (a quarter of
  starts lie past the walk's cap from the last green, the walk half as long
  again, 243 holes by a fallback rung against 128; RESEARCH, *The layout
  drawing*); `tools/layout-engines.mjs` not run with a drawing; the Builder
  menu's key guard not smoke-tested; a coast landscape's sea edge on the
  screen not seen. The website's sample course code is `v:54`, which 0.9.27
  and older refuse.
- [ ] **Safari on a real iPhone or Mac has not laid a course.** Playwright's
  WebKit and Chromium match Node; one run on the owner's iPhone through
  `tools/phone-probe.mjs` settles it; to be asked once, with pictures.
- [ ] **Counts that are not yet rules** (`tools/bench.mjs`):
  `landingTooSteep` (a count until it reaches zero, then an invariant;
  `tools/metrics.mjs`); `landingTipsToWater`, 1 on the bench's 75 courses at
  60% ponds, not traced; rivers and creeks are not kept clear of landings
  (Southern Pines S5's 9th, Hawaiian Resort S3's 8th with the bench's water
  on; the Lowcountry's 9-hole landings tipping toward a creek); blind tee
  shots (75 over the fifteen at 9 holes after the free-form lift); the
  hole finder's fallback rungs (rung 4, searched twice: about one Badlands
  course in ten, one Mountain course in nine, a lottery on the Lowcountry
  that each creek or marsh change redraws, 3 of 80 on California Coast).
  The bite of a pond into a landing fairway was taken away on purpose
  (generator 108); tests/water-keep-out holds its bite floor on the old
  landscapes only until it comes back with the ground made right. A pond's
  water can still lie inside a landing core where `shareFairways` widened a
  Seaside hole after the ponds were sited (S3's 12th, S4's 14th at 18; S2's
  8th and 9th at 9); they tip nothing, and tests/water-keep-out counts and
  leaves them out. `tools/layout-engines.mjs` reads the hole finder only,
  so pond siting and a par 3's kind in other engines are not checked.
  (Ponds perched above their landing were closed at generator 147: one over
  3 m above its own landing within 40 m is dropped.)
- [ ] **Known faults of the ground, small:** on the deserts a neighbour's
  lawn stopped in a straight edge at the ownership line beside a tee block
  (22 places at generator 113; a fix needs a texture fetch in the ground
  shader; status unclear after the later desert work); just past a green
  the width table steps up to 45 degrees a metre on Mountain; a desert tee
  block's rim may read lawn up to a texel in; plants keep a little further
  from the lawn's edge than the paint shows; the Badlands' fine striping
  within 100 m on a steep bank (the far-shadow fade does not reach it); a
  round clearing inside a formation on W01's 18; Prairie's rounded pale
  patch round one green from the air; Florida Palms finds no good green
  site on dead flat land; the valley floors very flat, Seaside's dunes blobs
  more than ridges, a fallback hole starting 570 to 980 m from the green
  before, the ninth green about 360 m from the first tee (known, left for
  tuning); the Badlands' valley test passes exactly at its bar; the short
  native-grass band round the tees (vegetation.js `carryFade`) not seen as
  a band yet, to look for in the owner's views; some California Coast
  courses have no coast hole (MT-b, W02), and some Mountain seeds hold
  almost no crag (S1, S3, S5). (Status unclear, 14 December 2026: the
  straight semi-rough edge climbing a Badlands bank at hole 3, "a choice for
  the owner", was likely answered by the formation-foot work of generators
  135 to 139.)
- [ ] **The Lowcountry:** a green's own semi-rough collar is not cut on the
  marsh (needs the marsh in the shader); greens and fringes reach the marsh
  on a few holes; the cut ground on the marsh is rough, not cordgrass, with
  no semi-rough band; two fairways cut under 18 m (W20's 1st, 17.1 m; W36's
  7th, 17.4 m; open only if the owner wants none that narrow); trees stand
  on the high marsh; a creek run cut short by a hole's clearance reads as a
  small pool.
- [ ] **The tees:** the bank between two tiers takes the dry-slope tint; a
  small notch of rough where two tier collars' corners meet and a short
  crease into the rough at each side of the bank; on Desert Mountain a
  forward tee stands a few metres from the lawn's start; frozen courses
  with tiers not checked; Seaside's steepest banks 30 to 50 degrees, a
  lifted pad's bank not looked at; the picture helper read the Seaside tee
  0.61 m short at 143, not explained. The par 3 tees, not checked by
  reading: the camera's first view at a par 3 tee, a flyover's start, an
  online guest's markers; the WHS minimum length not fetched (owed in
  RESEARCH before it is quoted).
- [ ] **Frames and measurement:** no frame reading of the whole piece
  against 0.9.26; Seaside Links 3.7 to 7.5% slower than before piece 6 at
  generator 123 on four tiers (its tee 2 +24 to +54%, not traced); the
  slowest frames (95th percentile) on Low and Phone 10 to 26% longer on
  three landscapes, not traced; the Badlands' whole-course view from the
  ninth tee costs 1.13 ms against 0.66 from the first (RESEARCH, *Part 1's
  closing measurements*); Seaside's occasional long frames (up to 94 ms, in
  both builds); `tools/frame-ab.mjs` should say when a spot has no
  card-bound load of a build and give no best-load figure there (read by
  hand today). Desert Mountain's slowdown on Ultra was accepted by the
  owner ("C: It is fine as it is: more to look at costs more to draw").
- [ ] **Shown to the owner and not answered, or answered where this list
  cannot see** (status unclear, 14 December 2026; read the work page's
  answers first): Florida Palms staying flat (Q1); the property showing as
  a plain rectangle against the forest from straight above, and thin dark
  lines across Florida Palms' rough; whether Seaside's tees should be
  planted closer (its `woods` rule turns trees away); the easing's 3 m
  depth; a ball beside a fairway on a formation's side landing on clay
  (bounces as rock) or a strip of rough there; the forward tee's long carry
  over natural ground was left at the owner's word and is not raised.
- [ ] **Pictures not rechecked:** pictures made from swapped builds for
  pieces 1 and 2, after the capture tool's swap was found to miss the
  ground workers (RESEARCH, *The swap that missed the ground workers*);
  thought sound, not proved.

## Known wrong

- [ ] **One pond's bands still come to points, and a pond's bank costs
  frames** (generator 151, released in 0.9.30, 19 December 2026; RESEARCH.md,
  *The land round a pond, and narrow ponds*). Seed S2 hole 3 on `badlands`,
  `hiresort`, `pacnw` and `northwoods` (4 ponds of 102 on 31 courses) keeps
  the old band measure, so its bands still point. At the widest semi-rough
  setting (15 m) the 48 m gate is short of the 53 m a band wants on one pond
  (Desert Mountain S2 hole 2), so a band's far edge there falls back to the
  old measure. The new band measure adds four table reads a pixel within 48
  m of a pond to the ground shader; the four-round measurement (Classic
  Parkland FAIRWAY, best load, 19 December) has it level from the tees and 2
  to 6% slower standing on a pond's bank (pond8: Medium +5.6%, Ultra +4.3%,
  High +2.2%, Low +2.5%; the mean of three spots +1.9% at most), which the
  owner accepted ("I'm cool with the answers you are defaulting to in the
  work doc", 19 December 2026); Phone not measured since the row read
  became `textureLod`, and only the one landscape was measured, the short
  form the owner asked for. A baked table is the way left to make the bank
  spot level. **Accepted for now, not wrong:** 14 of 21 narrow ponds on
  those courses are unchanged by the narrow-pond reshape (carries and ponds
  along their hole are left alone, the rest refused) and the reshaped ends
  reach 31% of the half-width, not the third aimed at; the owner took the
  default of no further round now (same words). Not seen by the owner in
  the game.
- [ ] **On Phone, from high above, a pond's waterline still shows small
  teeth** (found 19 December 2026 on the build released as 0.9.30; Prairie
  seed BISON hole 7 from about 200 m up,
  `docs/studies/pond-sharp-points/looks3/final-phone-bison7-corner.jpg`, the
  lower left of the pond's end). Low, Medium, High and Ultra are smooth from
  the same camera, and Phone is smooth close up and on Lowcountry EGRET
  hole 5 from above. Not looked into; a guess: Phone draws the far ground
  with coarser squares, which stand over the water sheet's 0.1 m lift
  (renderer.js `POND_SHEET_LIFT`, the ground's LOD). Whether the released
  0.9.29 showed worse from the same camera on Phone was not captured.
- [ ] **A dotted upright rectangle stands round a tree close to the
  camera** (found 19 December 2026 in a pond check picture; Lowcountry EGRET
  hole 5, Low, `docs/studies/pond-sharp-points/looks3/new-low-egret5-bank.jpg`;
  fainter on Ultra). The released 0.9.29 shows it from the same camera, so
  it is older than the pond work. Not looked into beyond a guess: the tree's
  far card drawn see-through while its near model is drawn solid
  (instance-cull.js, the see-through copy of a far card).
- [ ] **The new pond shapes and waterline are not seen in the game by a
  person** (19 December 2026, branch `pond-sharp-points`, released in
  0.9.30; outline.js
  `pondForm`, course.js `POND_EDGE_SLOPE`, renderer.js `POND_SHEET_LIFT`
  0.1 m). The owner signed off on the raised water from pictures taken at
  0.2 m; it is 0.1 m since the bank slopes into the water. Checked in
  captures on Ultra, Low and Phone on four courses; not pictured on Medium
  or High, with a ball at the edge, or where a creek ends in a pond (a
  fountain and stone edging on the new shapes pictured on Ultra only,
  Redwood overhaul hole 1, looks3). To look: any pond from the
  bank at walking height, a ball lying just off the water, and the corner
  map beside the pond it shows.
- [ ] **The website's pond pictures and clips show the old pond shapes**
  (live since 19 December 2026). The new shapes are released in 0.9.30; a
  retake waits on the owner.

- [ ] **A tee can read ROUGH, with the ball speed cut 10%** (seen 19
  December 2026 while retaking the website's clips; not looked into). On
  California Coast seed BLUFF hole 5 and Hawaiian Resort seed LAGOON hole 8
  the round screen's lie chip read "ROUGH, -10% BALL SPEED" with the ball on
  the tee (a 67 m/s drive flew at 134.9 mph instead of 149.9); FAIRWAY hole
  2 on Desert Mountain read SEMI-ROUGH on 18 December. Each hole was
  reached with the capture lab's `lab.hole`, and LAGOON hole 1 (the round's
  first) read TEE BOX, so it may be the lab's jump and not a round a player
  walks. To check: play to a later hole in a real round on one of those
  seeds and read the lie chip on the tee. It shows in the website's
  hole-introduction clip (`tools/capture/clips.mjs`).

- [ ] **The `look` journey can fail "six putts from two yards and the ball
  never dropped" beside other browsers** (found 15 December 2026 in piece 5
  part 2b's full checks; not fixed, not the game's change: it then passed 3
  of 3 alone on that build and 3 of 3 on the build before). It failed in its
  share and again in the "alone" rerun, while a capture was using a second
  browser. It plays a different Surprise course every run; the picture of
  the second failure (Sundown Lake Oasis, BRAMBLE-6057-1) shows the 2 yard
  putt ended in the water beside a steep green and the relief panel up,
  which the six-putt loop does not answer. Not known: whether the putt was
  struck too hard under load or the green alone did it. Give the loop the
  relief answer (`reliefFirst`) after each putt, or a fixed seed. **A course
  that repeats it** (16 December 2026): `node tools/smoke.mjs --only
  endless-round --endless-seed PELICAN-6063` (Kelp Bed Ridge) failed the same
  way on the build before part 4 as on part 4's; there the next stroke was a
  sand wedge from the rough, 17 yards out, into the pond. **`phone-portrait`
  too** (18 December 2026, the whole run after the menu's Full screen link):
  the same words in its share on Cactus Wren Course Golf Links,
  FERNGLEN-4469-1, hole 1; passed alone straight after, as it had twenty
  minutes before. The link is on the menu; this is a putt in a round.
- [ ] **`biomeOf` falls back to a landscape that no longer exists** (found
  14 December 2026 in the clean-up; not fixed). biomes.js: `BIOMES[
  currentKey(key)] || BIOMES.puget`, and `puget` left `BIOMES` when it
  became `pacnw`, so a key that is neither live nor in regions.js
  `OLD_KEYS` gets `undefined` and the caller throws on `.key`. Every
  player path validates the landscape first (`validateSettings`); a tool
  or `window.lab.course` passing an unknown key does not. Point the
  fallback at `pacnw` and add a test.
- [ ] **A rolling ball gains energy where the ground steepens** (found 9
  December 2026; measured, not fixed). physics.js `groundStep` keeps the
  ball's level speed across a change of slope: from 10 m/s a ball climbs
  7.2 m of a 100% ramp and 14.8 m of a 170% one, where speed alone allows
  7.1 m. Shows on Mountain's and the Badlands' faces, off the holes. The fix
  is a ball-behaviour change of its own (roll distances on ordinary slopes
  checked not to move). RESEARCH, *A boulder's collider stood on its
  centre's ground*.
- [ ] **Steep fairway where a drive lands.** Found 6 December 2026, mostly
  on Seaside; on the land-first landscapes pond shelves were the confirmed
  suspect and are capped (generator 107), and landings are still steep at
  hazards. Read with `landingTooSteep` (piece 6's counts, above).
- [ ] **A computer golfer's turn card says "Shot 1" for every scramble
  shot** (found 4 December 2026 by reading; not seen in play, not fixed).
  `cpuCard` in src/main.js numbers the shot from `round.strokes[i]`, which a
  scramble never moves; the same count builds `cpuTurnKey`, so a computer
  seat's turns on one hole share that key too (harmless as far as read).
- [ ] **Online smoke flakes.** `online`'s "the host flies the guest's ball"
  timed out twice (25 November 2026) and `online-again` failed in three full
  runs (26 November), each passing alone; `online-group` failed twice in a
  shared run at generator 116 and beside others at 123, passing alone (run
  it alone a few times and read `bench/shots/smoke/online-group.png` when it
  fails). A failed "Surprise me" journey cannot be replayed (it rolls with
  `Math.random`): print the full settings on failure and give the lobby a
  lab hook in place of rolling (a src change). The harness fix of 1
  December 2026 (relief, `PLAYED_OUT`) is not yet seen to exercise its new
  paths. (was: the archive's two
  *online* entries and *Badlands*'s smoke note)
- [ ] **An online screen's connection lost with no close seen at the relay**
  (three smoke runs, 20 November 2026). It reconnects; the cause is unknown.
  If it comes back, read `lab.online()` `lastClose`, `drops` first.
  RESEARCH, *Once, both screens lost the relay together*.
- [ ] **Ultra: about two more stalls a minute with three computer golfers**
  (18 November 2026). Frames over 50 ms 108 against 85 over twelve minutes,
  150 to 270 ms after a computer strike; a profile shows program and uniform
  setup and `placeShotCard`'s layout read, no golfer code. Why after a
  computer strike is not known (a guess: its camera follows the ball to
  views not drawn before; draw the landing area once off screen, or set up
  a hole's programs at its start). Take out `placeShotCard`'s layout read
  either way. Measure with `tools/frame-round.mjs --tier ultra --rounds
  12`. The owner's Mac mini round (19 November) showed no such stall but
  0.9 s at the move to the second hole.
- [ ] **The grass should be darker on every landscape** (the owner, 15
  November 2026: "overall across all biomes i want the grass to be darker.
  Lets make it a todo"). Every tier. biomes.js palettes, ground.js tints and
  vegetation.js kept in step; a record change (the fingerprint stays
  silent). Needs before and after pictures of several landscapes. Not
  started. (Status unclear, 14 December 2026: the darker grass of 24
  November and ladder B of 26 November came after it.)
- [ ] **The phone: what the phone-performance branch left** (15 November
  2026; DONE.md, *The game is too slow on an iPhone*). Hitches of 80 to 240
  ms a few times a minute, a ground picture's repaint (ground-bake.js)
  stalling on its first and last band, cause unknown (repaint less often,
  and when the player will not notice); half a second at a new hole
  (programs built then; 0.9 s on the Mac mini too); hiding the graphics
  options on a phone (the owner's idea, held until the figures were good;
  they are); 45 a second sustained needs about half the sustained frame
  cut. Not seen by the owner: the slope grid and flow on by default on the
  PC, the green lines' width on a desktop, Measure and Watch this device on
  the PC, the Phone tier beyond the Pacific Northwest and Redwood Coast.
- [ ] **A friend's challenge can throw as its round starts, now and then**
  (12 November 2026, one smoke failure in four). The play screen is up a
  moment before the course exists, and a key pressed then reaches code that
  expects one. Find the gap (main.js `startRivalRound`, `startRoundOn`) and
  hold input until the course is there; check the other ways into a round.
- [ ] **A built tee's stripes can turn where two holes meet** (8 November
  2026; Worthington's 1st). A tee's own hole would need to be in the baked
  field. Small.
- [ ] **Green surrounds are steeper than intended.** The shoulder blends off
  the green's nominal size, not its outline (worst 0.709 against 0.6). Fix:
  blend off the outline. Moves ground: a `GENERATOR_VERSION` bump. (Status
  unclear, 14 December 2026: greens were reshaped at generators 144 and
  145.)
- [ ] **Watercourses: endings and junctions.** A channel cannot flow into a
  pond; joins are strips of segments; some endings fade out on a hillside.
  Re-check the curvature cap before widening rivers past 30 m.
- [ ] **The shot panel forgets its numbers on a reload.** `lastShot` is
  memory only, so a resumed round shows dashes mid-hole. Decide first
  whether a shot from an earlier session should look as though it just
  happened.
- [ ] **Frame rate: what the 9 November goal left** (0.9.11). High and Ultra
  miss 120 a second at the 95th percentile on large built courses (far
  shadow map redraws, 8 to 15 ms). Eighteen plants have no far version
  (both ocotillos, the halas, sotol and others; tools/build-meshes.mjs
  prints the list): far versions by hand in Blender. The owner's call: a
  tier for phones.
- [ ] **Medium crashes its page on a machine with no graphics card, now and
  then** (tools/software-crash.mjs, 4 November 2026). Cause not found. Any
  run of it is asked for first: a software-rendered run took the PC down on
  13 October.
- [ ] **The smoke step on GitHub still fails now and then.** When it has
  stayed green for a good run, make it a required check in
  `tools/github-protect.mjs`, not before.
- [ ] **Look leftovers on the fifteen landscapes** (5 to 9 November 2026).
  The limb fix has not reached the Redwood Coast's Meshy trees (a re-run of
  `--far` and `--convert`; the owner decides); the brittlebush is shardy
  close up; Southern Pines' trunks are dark in deep shade; a dark patch low
  on Sabal palm 2's trunk; the grasses are to be regenerated on Meshy at
  the end (the owner, 5 November); the landscape menu pictures may still
  show cart paths and clubhouses.
- [ ] **Low from high above is slower than 0.9.14** (14 November 2026).
  Mountain on Low 250 m over the first tee: 1.39 to 1.61 ms, all on the
  processor's side. Likely the far ground's pieces and far trees. One
  landscape measured.
- [ ] **A course takes about a second longer to load than 0.9.14** (13
  November 2026). 0.56 s is the ground shader the surroundings rework grew;
  the rest is not found. docs/history/SURROUNDINGS.md, *The second of course
  load*.
- [ ] **A load of the game runs in one of two modes on the owner's machine,
  and nobody knows why** (14 November 2026). Card-bound, or held up on the
  processor's side with the frame up to twice as long for the same draws,
  in runs; seen in headless Chrome uncapped. The extra time is inside the
  browser's own calls to the card (`uniformMatrix4fv` six times as long,
  8 December 2026); not known whether a player's browser does it. Every
  frame comparison needs several loads a build; a weather comparison is
  measured `--paced` with `--settle` past the rain's ease. RESEARCH, *A
  load's two states, looked into*.
- [ ] **A drive still runs long down a fairway steeper than the steepest a
  ball rests on** (22.1 / 17.6 / 13.9%, soft / medium / firm, PLACED). Nine
  of 1,569 surveyed drives rolled over 30 s. Not a reported fault; here so
  it is not mistaken for the crawl fixed on 2 December 2026.
- [ ] **The `phone-portrait` smoke journey failed once** (19 November 2026):
  a tap landed near the ball, where the aim pad steps a foot. A step that
  waits for the camera to settle, or taps further out, would end it.
- [ ] **The `look` smoke journey failed once: what its fix left** (fixed 9
  December 2026; the full entry is in the archive): the hole-out overview,
  now started down the hole's own bearing, is not looked at in a picture
  nor played; a player sees the fireworks preview cut off at the top (a
  taller preview is a look for the owner).
- [ ] **Floodlit night logs WebGL warnings** (3 December 2026): about 257
  lines of "glDrawElementsInstanced: Mismatch between texture format and
  sampler type" on Medium on every landscape pictured; predates piece 2's
  clouds; 0.9.25 not checked. A draw that fails this way is skipped, so
  something under the floodlights is probably not drawn. Look first at an
  instanced material that samples a data or depth texture only with the
  floodlights on.
- [ ] **The `no-late-shaders` smoke journey failed once** (a drawn
  Lowcountry nine on Ultra, seed HOLLOW-1812: one lit shader built 142 ms
  after the course appeared); passed ten times alone. Not traced;
  tools/late-shaders.mjs lists what a course builds late.

## The owner's calls

- [ ] **Firefox for the online journeys.** Playwright's Firefox will not
  start on the owner's PC (the Visual C++ runtime is missing); installing it
  changes the PC. WebKit passed.
- [ ] **Cart paths, the clubhouse, the road and the lot are off on generated
  courses** (the owner, 8 November 2026; course.js `facilities`). Bring them
  back, or take the code out. To bring them back: the public road must bend
  round the Badlands' formations and Desert Mountain's ranges (a to-do test
  in terrain-true); the paths have dead ends, sharp corners and stubs past
  junctions, commoner on land-first layouts; roads.js joined two streets tip
  to start on the `keys` estate (seed RD-1) and on Southern Pines (its test
  passes again: tests/roads.test.mjs, 12 of 12 on 14 December 2026; nobody
  has looked at those estates since). Until this is settled every "not played" note about paths,
  bridges, the clubhouse, streets and their houses is closed.
- [ ] **Small calls on the round screen and the look.** The skins value of
  the hole being played is not shown on the round screen. The typed aim
  distance has no home there. Text size enlarges the round screen only
  about a tenth on 16:9 (`ROUND_MIN_WIDTH`): right for the bay? After an
  albatross the scorecard waits about 7 s longer than after a birdie. The
  Redwood Coast borrows the parkland fog (`tests/mist.test.mjs`
  `BORROWS`): its own?

## Only the owner can check

Hardware, browsers and hands the development machine does not have. Nothing
here is a claim of support until it is done.

- [ ] **Course studio's fly pad, on the owner's iPhone** (2 December 2026).
  Seen at a phone's size on this PC only. Owed: a held button keeps
  flying, dragging still turns the view while a button is held, nothing
  under the home bar.
- [ ] **The darker grass on the projector** (24 November 2026): is the rough
  still too light in a round, and do the slopes and mowing read better?
- [ ] **One hue for the playing turf, soft turf edges, slopes in the grass's
  own colour: not seen by the owner in a round** (26 November 2026; ladder
  B). Is the course too dark, do greens read from the approach, is the
  slope easy to see on mown ground, do the 15 cm edges look soft, on the PC
  and the iPhone. turf-ladder.js.
- [ ] **The pull-and-push swing, what is left** (15 to 17 November 2026).
  The CARRY and TOTAL chips and the row without PULL, seen in smoke only.
  For the owner to decide: the meter skins colour nothing now (the pad
  wears them, or they are retired); whether putts' lines come back on the
  course between putts. `phone-landscape` failed once in three: after Skip
  the game said the ball was in flight 30 s later (not found whether the
  tap missed).
- [ ] **Play the current build by hand** (0.9.30, 19 December 2026). What
  has been built and seen only in captures, measurements or smoke runs, and
  still exists in the game. The archive (14 December) and the 11 November
  one have each item's full list.
  - **Release 0.9.30** (19 December 2026, from `main` after the merge of
    `pond-sharp-points`: the pond hot fix, generator 151). The whole suite
    and the smoke journeys are in DISTRIBUTION_REVIEW's addendum. **Nobody
    has played the new ponds or seen them in the game** (pictures were
    looked at on Ultra and Low). To play, by hand:
    - A few ponds from the bank at walking height, on two or three
      landscapes: the waterline smooth, the shore rounded with no point or
      square end, the bank sloping into the water, the brown soil and the
      grass band round the shore not pointed past the pond's ends; the same
      on Medium, High and Phone.
    - A narrow pond lying across its hole made shorter and wider
      (Lowcountry seed EGRET hole 5), and *Over the water* still on the
      Challenge Course.
    - A ball lying just off the water, a ball into a pond, a creek ending
      in a pond, and the corner map beside a pond.
    - A round saved in 0.9.29 showing the older-version notice and its
      course rebuilt with the new ponds.
    - Mountain with the facilities on: the cart path round the clubhouse.
  - **From 0.9.29** (18 December 2026, from `main` after the merge of
    `fairway-1-0`: all of piece 5 of the 1.0 work, the shot's moments and
    hole introductions; hole names off the screen; the main menu's Full
    screen link). The whole suite and the smoke journeys on the release
    build are in DISTRIBUTION_REVIEW's addendum. **Nobody has played piece
    5 in a round or watched its clips in motion** (stills were looked at;
    the owner picked from the looks pages). To play, by hand:
    - A round with the moments: a bunker shot, a ball into sand and into
      water (the camera's hold on the splash), an iron's divot and its scar,
      a hard approach's pitch mark, a ball hitting the flagstick, a putt
      dropping with the camera coming in; the same on Low and Phone, in a
      replay and in a shot watched online.
    - Hole introductions: a new hole's sweep and card, skipped by a key, a
      tap and a controller button, ended by a shot; the switch in Camera
      settings off; the card without hole names on the iPhone, upright and
      on its side.
    - The main menu's pass, and Hole flyover on the Tools tab.
    - The main menu's Full screen link with a controller's A button (seen
      working by touch on the Android handheld; *The main menu's Full screen
      link*, above).
    - Known and left open at the owner's word: on the iPhone a nine-hole
      course loads in 81 to 105 s ("A: Not now. Finish piece 5 and leave it
      written down as open work"), and the pause of about 1.5 s between
      holes is not timed ("Not now"); the unused hole-name word lists are
      still in the code (*Fairway 1.0*, piece 5, above).
  - **From 0.9.28** (all of piece 6). **Nobody has played piece 6**, on
    any difficulty step; nobody has drawn a course by hand or played a
    drawn course (only the smoke journey `draw-layout`), and no finger has
    drawn on it on the iPhone. To play:
    - A round on a few landscapes at Standard (a wooded one, Mountain or
      the Badlands, a desert, Lowcountry and Gulf): the holes on the land,
      the landscape's own ground up to the semi-rough, the semi-rough's even
      width and smooth edges at a formation's foot (Desert Mountain hole 6,
      seed FAIRWAY; a Badlands fairway beside a formation, its ball on rock
      or hardpan; map, paint and lie agreeing), no rough round a desert
      tee, the tee complexes and tiers, the greens, bunkers and ponds (a
      large pond from the ground), the California Coast's cliff and sea
      from a coast hole.
    - Each difficulty step, Beginner to Championship, on one seed: each a
      different course, easier or harder as it says; a course grown from
      the studio's own button on a step.
    - Woods setback: the slider in *Trees & scenery* and the Builder's
      Generate door (15 to 80 m), a wooded landscape at 15 and 80 m, a
      course code made at 60 m coming back the same; the Rough border
      setting in the menu.
    - The par 3 tees: Play, Rules, Par 3 tees; the orange markers, par 3 on
      every hole, the card, the round in the history but not the sim
      handicap, the map's orange dot; nothing drawn with the rule off.
    - A round saved on a step other than Standard, resumed on the same
      step; a round saved in 0.9.26 showing the version notice; one saved
      in 0.9.27 continuing without it.
    - The Course Builder's Generate door with the difficulty control, the
      Course layout row, a drawing, Grow.
    - Course studio, Land & routing, Course layout, Draw layout: a line
      drawn by hand in each mode (One line, A line a hole), Undo, Clear,
      Cancel, Done; grow the course and read the line under the thumbnail;
      the same with a finger on the iPhone, upright and on its side; a
      drawn course played, and its code opened again.
    - The owner's look at piece 6's parts as a whole, on the looks pages.
  - **From 0.9.26** (tried by the owner before its merge: "all the other
    changes look great."; "It has been tested by me and runs well"): an
    evening and a night round (dusk, the moon, clouds and their soft
    shadows, greens lit at a low sun, far shadows); a round with Weather
    set to Changing (Rules, Wind to Strong, Weather to Changing; the
    forecast card, overcast, a shower, wet ground softer and putts slower,
    the wind shifting between shots); the wind levels and the flag and
    trees at each; the week's weather on the course of the week, its page
    and board; trees swaying, crowns glowing at a low sun; the three
    seasons in the Weather group, a winter save resuming as summer; Tools &
    settings as one window (T from every tab, the pause list's row, the
    tab row on the iPhone, Sim drop closing it); the big map (M) and the
    hole map in the corner on a forest and a coastal landscape, zoomed, and
    the seconds the corner map takes to sharpen; the yardage book gone from
    the pause menu and the studio's bar; a computer golfer's word after a
    shot worth one; the "graphics stopped" box, only if a loss happens. Not
    seen at all: the drift and the streaks in motion, dawn, the clock
    running through sunset, Low and High as landed, a built course.
  - **From 0.9.25:** leaves stopping a ball (driven by script only), the
    tree warnings and see-through trees in a round with a moving camera,
    Course studio's fly pad on the iPhone (above), the dotted lines across
    the rough on the iPhone, and the six landscapes on the looks page the
    owner has not passed (California Coast, Lowcountry, Northern Woods,
    Parkland, Florida, Seaside); the carpet and native grass on Medium and
    Ultra, in motion, in the seasons; the groves on the Pacific Northwest
    from the play camera and on Low.
  - **From 0.9.24:** a lake or sea side's shores in the builder's Game view
    on the owner's draft (Course Builder, below). **0.9.23:** a built
    course opened over run_fairway_server's 192.168.x.x address reaching
    the tee, or on the iPhone. **0.9.22:** a round on ladder B and the
    mowing styles. **0.9.21:** the builder's outlines and big ZIPs (Course
    Builder, below).
  - **The scramble key's fix** (4 December 2026): a scramble with two
    computer golfers, a few holes; their later shots on a hole should not
    all miss the same way.
  - **The boulder fix** (9 December 2026): a ball rolled or chipped into
    the downhill side of a big stone on a Mountain slope stops at it.
  - **Online play** (0.9.20, BETA; docs/ONLINE_PLAY.md): a round with a
    friend in another house over the relay, host and guest each way round;
    a phone from `run_fairway_server` with the launch monitor on the PC's
    bridge; the website's demo in the same room; a ball in the water; a
    dropped connection; a scramble; the scorecard on every screen before
    the next tee; a third friend dropping in; a player leaving and coming
    back; a phone moving from Wi-Fi to mobile data; a host closing their
    window. Seen in smoke only: the room code in the pause list's *Online
    room*; *Results only* for a computer golfer on a guest's screen; a
    guest told when the host leaves. Safari on a Mac or iPhone untried. The
    ONLINE chip sits over the scramble's *Choose the team's ball* box: move
    one?
  - **Order of play** (0.9.19): *Rules of golf* or *Hole out in turn*; a
    scramble of two teams taking turns; a ball out of bounds off the tee
    waiting; the choice kept for the next round.
  - **Follow the flight, and a putt camera that stops** (0.9.19): a drive, a
    curve and a pitch past the pin (the camera trails, never swings round);
    a long putt (glides, stops 2 m short); a short putt (no move);
    Television as before; the review fly-up.
  - **Bold putting rings, a blaze-orange aim line, no aim line for a
    computer golfer** (0.9.19): Dartboard's three rings; no map aim mark on
    a computer golfer's turn; the fat rings' frame cost not measured.
  - **The Fairway Tour and computer golfers** (0.9.19, BETA; seen in smoke
    only): whether computer golfers feel real over a round (pace, the three
    watch settings, their words); Adaptive in a round; their relief and a
    computer team's scramble pick; a reload mid-hole replaying a computer
    golfer's shot; a whole event (four rounds, the cut, the next event, a
    season's end); the XP popup and tour achievements; My profile's
    Fairway Tour and Strokes gained; round complete's strokes gained and net
    ranking; the typed handicap box; the builder's test round with its
    golfers; a built course in a tour file. Not built: your playoff played
    on the course; the scorecard's stroke dots and net row; net skins during
    the round; pictures for event cards in a tour file; a full 3.2 GB tour
    file in a browser; the hole model checked hole by hole; the bogey
    golfer's rating offset fitted (rating.js `OVER.bogey`, PLACED).
  - **The woods past the property line** (0.9.17): a round near the
    boundary on a wooded landscape, on the PC and the Phone setting; a
    built course with Trees set to No trees.
  - **The phone** (0.9.16): the Phone setting on the other thirteen
    landscapes; the green reading on by default on the PC and the downhill
    markers' speeds there.
  - **The surroundings and the faster trees** (0.9.15): trunks on High and
    Ultra swapping to their far copy with no fade (a trunk popping, a crown
    left without one); far shadows from one mesh a kind (a shadow missing
    or doubled across a valley); the builder's Surroundings block.
  - **The rebuilt ball** (0.9.13; "feels way better"): the hole-out banner,
    cameras and cup sound against a ball that falls and rattles in; a
    drive's bounces; a wedge from the rough running out 5 to 6 yd; "·
    wedges spin less" and the spin tile's lie tag, on a phone too; the
    seven pickers in Play's rules step on a phone; the range's Lab firmness
    slider.
  - **The starting course** (0.9.14): each challenge's hole and spots making
    sense (*Every par 3* is three balls; *Over the water*; the tee
    challenges' fairway); the course of the week at about 6,400 to 6,850
    yards, par 71 or 72, its holes reading as ordinary par 4s, its bends
    and lake; Surprise me; the Builder's *Generate and modify* figures.
  - **The gimme circle** (0.9.13; Node only): the circle at 3 ft and 30 ft;
    the size field only for this mode; the shot card saying "Gimme"; the
    scorecard counting the stroke.
  - **The fifteen landscapes** (0.9.8 to 0.9.10): a round on a few; a rock
    tee and a rock flank on Desert Mountain; the cactus, palm and redwood
    far versions on High; the 22 remade models; relief shading on the maps
    (a hollow look means the light is upside down); a save from before the
    pare opening on its new landscape.
  - **The frame-rate work** (0.9.11): trees dissolving into their far
    versions; Low's thinning and fade-in; seams in the distant ground; a
    large built course's load.
  - **The builder** (0.9.12): four or more tee sets in a round; tee markers
    on a narrow built tee; Search for LIDAR on the real services; Game view
    on a small and a big course; a pond on a hillside, played; painted rocks
    and bushes (does a ball hit them?); a pond and a creek deleted; the cost
    readout.
  - **The look** (0.9.5): pond reflections and wavelets on High and Ultra;
    diamond-mown greens and tee stripes not shimmering; Reading the ground
    changing a green at once; the lie on rock, hardpan, heather and waste
    sand agreeing with the paint; Seaside's shared fairways; the ball easy
    to find at dusk and night.
  - **The interface** (0.9 to 0.9.6): a controller through every menu;
    VIEWS, FLY and the fly pad with a thumb; the bay's projector; the
    hole-out and menu sounds (`CHIP_LEVELS`); the green marker after the
    stick is pulled.
  - **A friend's challenge**, end to end: a code out, pasted in, their
    dashed shot lines, their row on the scorecard.
- [ ] **A real launch monitor through the bridge.** Checked against a
  pretend bridge only: the ball arrives and the numbers update; club data
  against the device's own app; reconnecting, duplicated shots, putting;
  **one deliberate fade** (the R50's export signs sidespin opposite to its
  spin axis). Record the OS, firmware and connector version.
- [ ] **A launch-monitor session with ROLL**: chips at 10, 20 and 30 yd, a
  50 yd pitch, a 7 iron onto a green, a driver on a fairway, each with its
  run-out and surface; compare with `node tools/ball-bench.mjs --shot`; fit
  nothing to one device.
- [ ] **A launch monitor from the iPhone, loaded from the bridge.**
  `FAIRWAY_HTTP_HOST` set to the computer's address, `http://<address>:1922`
  on the phone, Launch monitor, Connect bridge, arm, hit.
- [ ] **run_fairway_server on the owner's Mac mini.** Tested on Windows only.
- [ ] **Other browsers, and what the smoke test does not walk:** Safari,
  Firefox and Edge opening the file (and keeping a saved course's picture
  opened from disk); a multi-player stroke round to the end, match play,
  scramble selection, a round saved and continued, export and import round
  trips.
- [ ] **Google and Bing imagery in the builder with a real key.** Tested
  against a fake fetch only.

## Course Builder

- [ ] **A lake or sea side's new shores, in the Game view** (0.9.24). Not
  seen by the owner nor on a big course: open the Worthington draft with a
  lake side in the Game view and fly to both ends of it.
- [ ] **A big LIDAR ZIP, by hand** (22 November 2026). The owner's 6.2 GB
  zLAS ZIP opens a part at a time; not seen by the owner, and no real LAZ ZIP
  over 2 GB has gone to built land. A single LIDAR file over about 2 GB
  still cannot be read. **Download OpenStreetMap "did nothing"** for the
  owner, not reproduced; every silent way out now says why: ask the owner
  what the button says now.
- [ ] **Clean up, Add layer around, Outside the course and dark cart paths:
  not used by a person** (23 November 2026; COURSE_BUILDER.md). Owed: Fill
  outside's new defaults on a real survey, a Node test for `where`, `vary`
  and `surveyDensity`, the guide pictures, the dark cart paths in the game.
- [ ] **No first look at the land: the LIDAR stays on the map, not used by a
  person** (23 November 2026). Owed: files opened with no course found, by
  hand; how much wait it saves (not timed).
- [ ] **The courses folder and the name before saving: not seen** (23
  November 2026; Node with a fake folder only). Owed, by hand in Chrome: the
  first Save asking for a folder and a name, Save again with no box, a
  second course of the same name (Save as name-2, Replace, Cancel), Open
  listing the folder and saving back to its own file, a new visit asking
  leave again, Firefox still downloading. door-real.mjs answers the name box
  at the Holes step; not run.
- [ ] **Houses of any size, Normalize width, the Line tool, the pen's curve:
  not used by a person** (23 November 2026). Owed: Normalize cart paths and
  streets on a real OpenStreetMap course (Worthington; a parking lot kept),
  the strength slider; the guide's pictures; how long Normalize takes on a
  large course. The 3D editor has none of the four.
- [ ] **Fitted edges and square bends: not seen by the owner** (23 November
  2026). Owed: tee and green edges in the game on a course saved again. Not
  checked: the 3D editor's redraw with its 32-cell margin.
- [ ] **No squares in the builder: not seen by the owner** (24 to 25
  November 2026). Owed: painting in both editors (a box with Auto curve,
  strokes and Smooth on Alpine) and the review; the Alpine draft (version 3)
  opened, reopened from the file, and its turf and cart paths looked at low
  in the game; a fresh OpenStreetMap download; Smooth over a wave and a
  facet; Lake Point opened in the 3D editor; Normalize width on the 3D
  editor's and door 2's paths. Known: one 49-degree bend where two of
  Alpine's old-fit cart paths meet after repeated brushing; look for it
  from a single stroke.
- [ ] **The green colour lab on a phone** (26 November 2026): the window on
  a phone.
- [ ] **Mowing styles: not seen by the owner** (26 November 2026). Owed:
  choosing them in the course settings and both builders; the checkerboard
  and diamonds on a phone; a Worthington file saved with mowing opened in
  0.9.21.
- [ ] **The Approach layer and the Layers list as the only picker: not seen
  by the owner** (26 November 2026). Owed: painting an approach by hand on
  the plan and in the 3D editor; its blended edge against rough in a round;
  picking an empty layer from the 3D editor's list; a file with an approach
  opened in 0.9.21.
- [ ] **The fringe told from the fairway: not seen by the owner** (26
  November 2026). Owed: the plan's teal Fringe while painting; a painted
  collar's lap round a green in a round; the generated collars on Redwood,
  Pacific Northwest, Desert Resort and the South's four.
- [ ] **The fringe only where painted: not seen by the owner** (24 November
  2026). Owed: a fringe painted by hand in the review and a round; the 3D
  editor opening a generated course taken over with its collar painted on;
  a course saved before that day showing its collar until saved again.
- [ ] **Built fairway stripes in one direction a piece: not seen by the
  owner** (23 November 2026; owner-atlas.js `builtMowOwners`). Worthington's
  1st tee seam should be gone, not looked at.
- [ ] **The review step holds the page about 13 seconds on a big course**
  (Alpine Lake Resort, 23 November 2026): `makeGroundGrid` 4 to 5 s,
  `docFromLand` 3 s, the aerial re-projected 2 s, `createEditor` 2 s. Build
  it a piece at a time with a progress line, or not rebuild when nothing
  changed.
- [ ] **The course's outline and the half-metre ground, by hand** (22 to 23
  November 2026). Not seen by the owner: draw an outline in step 1,
  download, build the land, look at a bunker's lip in the 3D editor and in
  the game; load the old Alpine Lake square with an outline. Not run on
  the real square at 8 points a cell outside since the owner's choice.
- [ ] **A real course's doglegs, checked by a person.** Door 2's **Add
  dogleg aim points** (map-checks.js `bendFor`) not played; Worthington's
  yards against its card not measured again (short by a median 22 yards).
- [ ] **The automatic trace is weak on sand, and far from done from the
  LIDAR alone.** Sand overlaps OpenStreetMap's bunkers 27% at Worthington
  (target 80%); from the LIDAR alone green 12%, tee 5%, fairway 19%, sand
  9%, water 21% over nine courses. Refining OpenStreetMap from the LIDAR is
  measured on Worthington only.

## Getting the word out

- [ ] **Ten testers, recruited one message at a time.** A request for help,
  not a launch: the golf-simulator subreddits, GolfSimulatorForum, the GSPro
  community, home-simulator Facebook groups, each monitor's owners; check
  which are alive first. Issues is where reports go.
- [ ] **Then one public moment, not a drip.** Hacker News, the procedural
  generation and WebGL communities, the three.js showcase and the simulator
  forums, the same week, one post each, leading with the play link. Say
  plainly that launch-monitor support is untested and that it was built
  with Claude Code. Donation wording rules are in DISTRIBUTION_REVIEW.
- [ ] **The website's Course Builder media wait on the owner's courses**
  (19 December 2026). The media page has a Coming soon section for them;
  the owner builds the courses, then the clips, gifs and pictures are taken
  (docs/CAPTURE.md). Nothing else waits on them.
- [ ] **Weak points in the website's 4K media, live since 19 December
  2026** (finished entry: DONE.md, *Website media retaken at 4K*): all 15
  landscape flights use the same tee-to-green move; the hole-introduction
  clip's lie chip reads ROUGH on the tee (*Known wrong*); the Prairie
  Flyover's fairways are dark at golden hour; the Lowcountry and Seaside
  mornings are nearly white with mist; the `graphics` screen shows a
  developer panel; the saved-courses and scorecard screens are empty; the
  four flights retaken on 18 December and the seven clips retaken on 19
  December are not measured with `motion.mjs`. The owner reported sharp
  points in the ponds in these pictures (19 December); the fix is released
  in 0.9.30 and the live pictures show the old ponds until retaken
  (*Known wrong*, *The website's pond pictures and clips show the old pond
  shapes*).

## Housekeeping

- [ ] **The `.uk` rules in `src/ui-kit.css` style nothing** (14 December
  2026). Their builders, `src/ui-kit.js`, were removed unused in the
  clean-up; the stylesheet stays because the game and the Builder load the
  typeface from it. Drop the `.uk` rules (about 47 class rules) and the
  tests that hold them in `tests/ui-kit.test.mjs`, keeping `@font-face` and
  the font test; check `src/builder/builder.css` and `src/round-hud.css`
  use nothing from them; build and run smoke.
- [ ] **Left by the clean-up of 14 December 2026, for the owner to decide**:
  38 Blender models no landscape uses (about 3 MB, in ten `vendor/blender-*`
  packs; `tools/build-meshes.mjs` `PICK` does not name them, `npm run
  assets` still shows them); 229 Blender run logs in `tools/blender/logs/`
  (about 470 KB). Neither was removed.
- [ ] **The documents disagree on how many challenges there are**: 27 in
  ARCHITECTURE.md's line for `src/challenges.js`, 36 and "99 medals" in
  PLAYING.md. Count them from the table and correct whichever is wrong.
- [ ] **What the rebuilt ball still owes** (0.9.13). The website's sample
  shots and any clip made with the old ball (its course-of-the-week and
  challenge screenshots also show the old short courses); a re-bake of
  `src/golfer-table.js`, made with the old ball (it moves generated
  markings: a `GENERATOR_VERSION` bump with its own reason).
- [ ] **Clean up after the retired landscapes** (42 pared to 15, 6 to 8
  November 2026). The provably dead part went on 14 December 2026 (DONE.md,
  same heading). Left, each for a reason:
  - **Tables read with the raw `settings.biome`**: course-names
    `NAME_WORDS`, hole-names `LAND` and its `'keys'` and `'rockies'` water
    words, seasons `GREEN` (`roughGreen`, vegetation.js) and crest's
    `'keys'` outline test. Every player path validates the landscape
    first, but `window.lab.course` and a direct `generateWorld` do not,
    and the profile, gallery, features, golfer-table, shaping and
    ui-movable-check tools still pass retired keys (`heartland`,
    `newengland`, `keys`) that way. Moving those tools to live keys first
    would free the tables.
  - **Region records in biomes.js** (`TRAITS`, `PALETTES`): live
    landscapes are built over them by spread; not checked entry by entry.
  - **Models no landscape plants**: built courses name trees by species.
  - **Pine needles (`fallen`)** on a landscape that plants no conifer:
    changes what is drawn, so not dead code.
  - **`h.trees` in `generateCourse`**: overwritten in every world
    (course.js, where the world's trees are handed to each hole;
    built-world.js), but
    tests/hole-shape.test.mjs hashes it into its pinned digests, so
    removing it means re-pinning.
  - **Classic Parkland's eight weekly slots and Southern Pines' four**:
    changing them changes which course a week gets.
  - **The volcanic and channels recipes** in landforms.js: no landscape
    wears them; tests/terrain-true.test.mjs holds them.
- [ ] **Upgrade `vite-plugin-singlefile` 2.3.3 to 2.3.4.** It clears three
  high-severity advisories in the build tools (build-time only). It means a
  build, a size check, the attribution files and a smoke run. The owner's
  call.
- [ ] **laz-perf's copyright line** in THIRD_PARTY_NOTICES.txt was written
  from its repository's description, not its LICENSE file: confirm it.
- [ ] **A course takes seconds to build, and that is the test suite's whole
  cost.** A full run builds about 520 courses (about 205 s with the
  processor full, as of 11 November 2026); three-quarters of a build is
  "Building the ground", spread over routing, `nearest`, the shaped height
  and the hole widths, nothing on its own. A faster build is also a shorter wait to start a
  round. Must leave the fingerprints silent.
- [ ] **Fewer, smaller documents, the rest of the 1 October plan.** Not
  started: PROJECT_HANDOFF's dated narrative into history (about 610 KB),
  DISTRIBUTION_REVIEW's addendum per release (130 KB), COURSE_BUILDER's goal
  journals (155 KB), and LANDSCAPE_RESEARCH merged into RESEARCH. The plan
  is in DONE.md's 16 October archive. (Status unclear, 14 December 2026: a
  clean-up of the documents is under way the same day.)
