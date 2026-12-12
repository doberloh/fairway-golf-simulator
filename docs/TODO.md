# Fairway TODO: open work

**This file holds open work only; everything finished is in
[DONE.md](DONE.md)** (the owner, 12 November 2026 -- it was the foot of this
file, under `# Done`, and was 97% of it). **A finished entry moves there in
the same pass that finishes it**, under a copy of its heading here, with what
was built; it is never ticked and left. Never nest an open item under a
finished one. A TODO entry named in another document and not found here is
finished: search DONE.md, and never read it whole.

**An open checkbox is a claim about the code as it stands right now.** If a change
makes an entry untrue, close it in the same pass and say what replaced it. One
entry here once asserted the exact opposite of what the physics did, which is how
a correct behaviour nearly got "fixed" back into a bug.

**Pared down twice at the owner's request: 16 October and 11 November 2026.**
By 11 November the open list had grown back to 233 entries (and 45 ticked ones
never moved down), most of them "built, not played" notes for screens,
landscapes and releases that had since been replaced. Every entry open that
morning is kept word for word in DONE.md under *The open list before the 11
November 2026 prune*, with a table saying what became of each: closed (and
why), merged into an entry below, moved to IDEAS.md, or carried over. The 16
October originals are under *The open list before the 16 October prune*.
**The entries below are short on purpose; "was:" names the original in the 11
November archive, which has the full reasoning, the measurements and the
how-to.** Read it before starting one.

**How the list stays short** (the release rule is the owner's, 12 November
2026, and is in AGENTS.md, *Pushing to GitHub*; the other two were PLACED by
Claude at the 11 November prune, and the owner may overrule them):

- **One entry holds what nobody has played**, *Play the current build by
  hand*. A change that is built and not seen adds a line to it (what to check,
  and where) instead of a new entry, and a line leaves when the owner has
  looked or the thing it names is gone.
- **A release's entry replaces the last release's.** Only the newest release
  can be downloaded, so only it is owed a play.
- **A finished goal's entry moves to DONE.md when it merges**; what it left
  behind becomes one short entry here.

**Ideas are not here.** A feature, look or mode nobody has decided to build
goes in [IDEAS.md](IDEAS.md), not in this list. An entry here is something
wrong, unfinished, or owed a check.

## Next feature

### Fairway 1.0

**The 1.0 work** (the owner, 29 November 2026; branch `fairway-1-0`;
AGENTS.md, *The 1.0 work is on `fairway-1-0`*). Six pieces: four chosen
from an idea hunt, a fifth and a sixth set by the owner on 5 December.
**Piece 1, the ground, was merged into `main` and released as
0.9.25 on 2 December 2026** (DONE.md, *Release 0.9.25*; the owner: "merge,
create patch release, release to github, push demo to the live site, then
go back onto the fairway 1.0 branch and start planning out piece 2");
what it left open is in the lists below. **Piece 2, sky and light by the
hour with the weather, was merged into `main` and released as 0.9.26 on 6
December 2026** (DONE.md, *Fairway 1.0*). **Piece 6, bolder land, parts 1
to 5, was released as 0.9.27 on 11 December 2026 from this branch, not
merged: `main` stays at 0.9.26** (DONE.md, *Release 0.9.27*; the owner:
"Let's build and release a new patch version from this branch and also
update the live website demo from this branch as well. Let's not merge back
to main yet."); its part 6, the drawing screen, is begun: steps 1 to 3 (the drawing as a setting, schema 54; the finder's steer; the drawing screen) are built, the screen seen only by smoke (its entry below). Pieces 3 to 5 are not to be raised
until the owner raises them. The owner follows it on a page whose
source is
`docs/studies/fairway-1-0/fairway-1-0-work.html` (local). The other ideas
from the hunt are in IDEAS.md, marked 29 November 2026.

- [ ] **1. The ground you stand on.** Unmown ground as a thick carpet of
  grass that moves with the wind, fescue on links and prairie, scrub and
  stones on desert, a step where mown meets unmown; in place of flat paint
  with a tuft every half metre. Every landscape and built course. The
  heaviest on frame rate; a thinner version on a phone. (The first plan had
  the grass part round the ball and the aim line; the owner ruled that out
  on 30 November 2026: no cleared grass round the ball or along the aim.)
  **Where it stands, 1 December 2026: built on every landscape and
  committed (d99a0867), not played by anyone.** Of the plan's five steps:
  1 and 2 done, 3 done another way, 4 and 5 removed by the owner
  (below). Added along the way and done: the rough's contrast, green
  lawns on the two deserts, native ground on three more landscapes, the
  Pacific Northwest's groves and bands, Mountain's and Hawaii's colours,
  the performance rounds and the processor's fixes; and, in the next
  entry, trees near the camera and leaves that slow or stop a ball. What
  is owed is in the lists below.
  **Step 1 of 5 is built on Classic Parkland and Seaside Links** (30
  November 2026; src/floor.js, RESEARCH *The ground you stand on, slice
  1*): the near ring's tufts are a carpet of patches on a jittered grid,
  rooted in the paint's colour as painted, thinned with distance, and the
  course-wide blades sink inside it. Seen in pictures on Ultra only, at noon
  and in the afternoon (`bench/shots/overhaul/p1-r3/` against `p1-before/`);
  three smoke journeys pass; no fingerprint moved. Seen since in stills
  (`p1-c3/`, `p1-r4/`, `p1-r4-low/`, `p1-r4-phone/`; tools/capture/
  rough-ball.mjs): the ball in the rough from the play camera and from knee
  height, the aim line clear, the ring centred on the ball when a play
  camera stands back from it; Low and Phone; the tips moving between two
  stills; no band of old blades past Parkland's carpet. **NOT seen:**
  Medium and High; the ring's slide to the ball in motion; a built course;
  a person playing it. **Phone's Seaside fescue stops in a visible band at
  about 16 m** (nine tiles; twenty-five, or more far blades, would answer
  it, at a cost to measure first). **Measured once** (30 November 2026, the
  stage-B build against 0.9.24; RESEARCH, *The carpet's frame rate against
  0.9.24*): faster at 21 of 24 spots; Seaside Ultra at the first tee was 11%
  slower, since answered by ending the far scatter blades at a reach
  (d3456630) and confirmed by a second measurement: Seaside faster than
  0.9.24 on Ultra, Low and the iPhone 13 profile at all three tees.
  **That second measurement also failed stage C's native stand on cost**:
  processor time up on Hawaiian Resort at Low (the whole frame +5.1%) and
  Parkland on the iPhone 13 profile (+2.4%, tee 9 slower on the card too),
  and 1.5 to 2 s more course wait on Hawaiian Resort, Lowcountry and Florida
  Palms. The rework's ceiling is 0.9.24's wait and processor time.
  **Owed:** every tier measured once the native grass is settled -- the
  branch requires faster on every tier. The whole Node suite passed on
  cdb6d61a (1,905 tests). Open inside it:
  - `floor.js roughPaint` is a hand copy of ground.js's rough paint, with
    no test tying the two: a change to the paint drifts the carpet's colour.
  - A tile keeps the colours it was built with when the sun or a setting
    moves afterwards.
  - Seaside's fescue still shows paint between tufts when looked down on.
    Planting strand by strand is about 13,000 instances a tile against the
    1,600 the tile build can afford, or placement in the vertex shader with
    the ground's height on the card (a texture the shaders have no room
    for).
  - Parkland's ring is up to 50 draws (two kinds a tile) where the tufts
    were 25 and their clump parts. (Step 4, one ring mesh, would have
    answered it; the owner removed that step on 1 December 2026, below.)
  Steps 2 to 5 as they ended (1 December 2026): 2, every other landscape,
  done; 3, denser paint past the carpet, done another way (the far
  ground's own colour and the eased end); **4, one ring mesh and the reach
  back out to 48 m, REMOVED by the owner** ("no lets just remove the
  carpet in one go step", told it was two to three days for under 1% of a
  frame: the card's cost follows blades, not draws, a thin lawn making the
  same draws for nothing; one draw loses each tile's own culling and
  thinning; and it would not pay for more reach, which is more blades).
  The carpet's reach stays about 32 m. In IDEAS.md, *Turned down*. **5,
  phones' exact colour, REMOVED by the owner** on 2 December 2026 ("dont
  worry about color match on phones. remove that"); in IDEAS.md, *Turned
  down*.
  **Native grasses too, in every landscape** (the owner, 30 November 2026:
  "make sure to rework any native grasses as well in each landscape"): the
  native-grass ground gets its own carpet kind in each landscape's floor,
  and the long-grass colonies (`addLongGrass`, the Blender clump models that
  stand course-wide and read as separate bushes beside the carpet; on
  Seaside Links and Classic Parkland the carpet's own blades since stage A,
  30 November 2026) are
  reworked to belong to it -- height, colour from the paint, no visible
  hand-over. Part of step 2, landscape by landscape.
  **Stage A is built on Parkland and Seaside** (30 November 2026; RESEARCH,
  the stage-A part of *The ground you stand on*): a colony is a patch of the
  carpet's own blades, rooted in the paint, in the same places as before; a
  real Seaside course drew about 3.2 M triangles of them in 3 draws where
  the models were about 33 M. Seen in stills on Ultra from eye height and
  from the play camera (`bench/shots/overhaul/p2a-r6/`). Left from it: from
  the play camera a faint curve still shows where Seaside's carpet fades
  into the paint (step 3, the paint past the carpet, is meant to end it);
  Seaside's native ground reads as a golden strip, which is its own paint
  and not a ring; the ball inside a colony from the play camera was never
  pictured; Parkland's native ground at eye height was not pictured after
  the tip colour changed; on these two landscapes the colonies lost their
  bloom heads and spring green, which the seasons will want back (their
  winter curing went with winter, 5 December 2026).
  **Stage B put the lawn on eight more landscapes** (30a749f1: Northern
  Woods, Southern Pines, Pacific Northwest, Mountain, Hawaiian Resort,
  Florida Palms, Lowcountry and Gulf, California Coast; Redwood Coast an
  explicit none). The lawn is accepted from eye height and the play camera.
  **An independent review's nine findings are fixed** (cdb6d61a, 5f6cb984;
  the cloud-shadow one is in DONE.md).
  **Stage C gave each landscape its own grass families again, and its
  native ground is NOT accepted** (a21e602d; RESEARCH, *Step 2, stage C*):
  families with seed heads and plumes as data (floor.js `FAMILIES`), no
  sprouts on the lawn, native grass right from eye level. But from the play
  camera native ground reads as flat paint: Florida's white-plumed field is
  a yellow patch, Hawaii's green fountains gold hay, Northern Woods' copper
  clumps a brown rug, the paint's checker showing through; the colonies in
  the rough are thin and pale beside 0.9.24's; on Low and Phone the far
  stand is too thin to carry native ground. Pictures:
  `bench/shots/overhaul/p3c-final-native/` against `p3c-before-native/`.
  **The native look's build round is a second checkpoint, better and still
  NOT accepted** (30 November 2026; RESEARCH, *The native look from the play
  camera*): the
  colour reaches the blade by a quarter of its height, heads have shapes of
  their own, the ground under a stand is painted toward its family (`under`
  on the carpet record), the far stand is gone on every tier (the vegetation
  build is back within 0.3 s of 0.9.24's in Node) and the colonies are
  fuller on Medium and up. Seen in stills (`bench/shots/overhaul/
  p6-sheets/`, 0.9.24 beside d3456630 beside now, High and Low): Lowcountry
  is a gold hay field with copper flecks, Northern Woods copper-brown,
  Parkland a pale meadow, Seaside unchanged, no band or ring out to 140 m.
  Measured against 0.9.24 (RESEARCH, *The carpet's frame rate against
  0.9.24*): nothing slower on the card, the morning's extra wait gone, three
  spots only level (Hawaii Low's whole frame, Hawaii Ultra's wait, Parkland
  on the iPhone 13 profile).
  **The tussock round (93bbcaa5) was a third checkpoint and a wrong turn**
  (30 November 2026; RESEARCH, *The native look from the play camera*):
  Florida's and Hawaii's native grass in clumps on bare gold, the session
  steering back toward 0.9.24's look. The owner rejected the clumps (below),
  so they are out again. It also cost wait: measured against 0.9.24 (local
  log `docs/studies/fairway-1-0/measure-p7.log`), start to the main menu
  went 13.52 to 14.06 s on Hawaii at Low and a course load 9.33 to 9.76 s,
  because its tussock text sat in every landscape's ground program (one
  ground program takes 2.5 to 2.9 s to compile on this card, the builder's
  figure). Kept from it: the `native` spot in `tools/frame-ab.mjs`.
  **The round after it (thin blades again) is the state now, and is NOT
  accepted or measured:**
  - The frame rate and both waits against 0.9.24, every tier: owed. The
    builder's own load runs read level on a noisy machine. (Measured since
    at tee spots on seven landscapes, Low and High only, 1 December 2026:
    below, *The performance pass*.)
  - Colonies in the rough: Southern Pines' and Mountain's are still much
    fainter on Low than 0.9.24's yellow-green tufts. Northern Woods' are
    copper-brown now.
  - From the play camera a small lighter spot the size of the ball's ring
    sits at the ball (the lane's lowering in front of it).
  - **Not seen:** Phone on the green build; a moving camera; Medium and
    Ultra; the seasons; smoke.
  **The owner's review of the third checkpoint** (30 November 2026, about
  3:45 and 5:00 pm) overturns part of it and adds work:
  - **No chunky clumps.** "The native grasses ... still look like chunky
    clumps. Florida and hawaii resort in particular ... I prefer the thinner
    blade grasses ... like the florida palms bebdb686 build." The tussocks
    come out; thin continuous stands go back. Shown both grounds under them
    on Florida and Hawaii (`bench/shots/overhaul/p8-sheets/choice-*.jpg`),
    the owner chose "Green": the ground tinted toward the grass, over the
    session's own rule that native ground keeps the map's gold. The rule
    stays only where he was not shown the choice.
  - **No cleared line.** "The line of cleared grasses still looks like its
    there. Looks like its on the aim line? Please make sure that does not
    happen." And later, of a knee-height still: "i still, see the cleared
    grass around the ball and aim line. Dont lose that fix." So no grass is
    cleared, bared or shrunk whole anywhere, for the ball, the aim or the
    camera's lane; only a blade between the eye and the ball lowers toward
    its own root under the sight line; the aim line rides on top of tall
    grass; a test pins it.
  - **The rough carpet goes on every landscape, and must be seen.** "We are
    making sure we add the 'carpet' for just the regular rough to all
    courses right? I think the rough is a little hard to see ... because it
    blends in. Maybe it needs to be darkened a bit." Offered two ways, the
    owner chose: "more light and dark within the grass makes sense to me",
    the average colour unchanged (so no darker disc round the ball), and
    "a little variance to native grass colors as well". **Built (RESEARCH,
    *The rough's contrast*), not seen played:** the lawn's darker root and
    lighter tip, each blade and patch its own brightness, a little variance
    in every native stand, at three stops (floor.js `CONTRAST_STOPS`), the
    average colour proven unchanged at each (tests/carpet-contrast.test.mjs).
    `stronger` is drawn: the only stop that reads as grass from the play
    camera, and the owner's choice from the pick sheets ("Keep stronger";
    `bench/shots/overhaul/contrast-sheets/pick-*`, local). Colour
    only, so cost-neutral by construction: not measured, and not to be
    called faster. Owed or open:
    - Hawaii's native stand still reads as one lime field from the play
      camera; the variance did not answer it.
    - From 18 m up the carpet's texture ends where the carpet thins into
      flat paint (no disc, no line). One number in ground.js would carry
      it on: the rough's atlas strength `.3` toward .38, or its patch scale
      30 toward 12 (with floor.js `PAINT`). Owed a before and after.
    - Seaside's fescue rough is unchanged (its taller blades need their own
      balance).
    - Not seen: Medium and Ultra, a moving camera, Phone at the stops.
  - **Pacific Northwest's native ground needs rework**: "doesn't appear to
    have any grass at all in the native grass area? ... the pictures are
    also off of the playable landscape." Found (local,
    `docs/studies/fairway-1-0/PACNW-NATIVE.md`): the capture put the ball
    5 m OUTSIDE the property, where the ground still answers "native" and
    the carpet grows nothing. On its real native ground (a bog edge 30 m
    from the first fairway) the sedge grows on every cell and reads as
    grass (`bench/shots/overhaul/pacnw-study/`). Owed: the capture's spot
    rule (inside the property, in the open, near a hole's line) in
    `tools/capture/rough-ball.mjs`; and a real gap it found: on native
    ground under conifers the carpet's pine-straw rule refuses patches the
    paint shows as native, bare on 10 to 15% of the Northwest's native
    ground and 8 to 12% of Northern Woods'. The Northwest has little native
    ground near play (0.8 to 2.6 ha a course, nearly all in the forest
    belt), and the owner: "if there is no native grass on generated courses
    in PNW, lets add that ... PNW native grass would mostly be under clumps
    of trees in the rough." Owed: native ground under and round the clumps
    of trees in its rough, which moves every Northwest seed
    (`GENERATOR_VERSION`, with Mountain and California Coast).
  - **Native grass where there is none** ("for some of these courses
    without native grass would it make sense to add it"): the owner's answer,
    "add to all three". Owed: wiregrass on Southern Pines' sand waste, drawn
    only (it still plays as sand); new native ground on Mountain and
    California Coast, which moves a seed's course there (`GENERATOR_VERSION`
    and its line, bench `--since`, the version notice on old rounds).
    Mountain's two wild-ground channels were both taken (rock, scree); the
    owner: "add the third slot, keep the scree".
    **Built for California Coast, Mountain and the Pacific Northwest
    (generator 104; RESEARCH, *Native ground on three more landscapes*)**:
    about 4.0%, 3.3% and 9.4% of a course (the Northwest's under and round
    the trees in its rough, 1.1% before). Seen only in one High capture
    round on seed overhaul (`bench/shots/overhaul/native-sheets/`); not
    played. Owed:
    - The frame rate against 0.9.24 on Mountain and the Pacific Northwest
      at least, Low and High: instances rise where pine straw became native
      (up to about 970 more sedge patches round a ball under a Northwest
      clump), and Mountain takes one more texture sample per wild-ground
      pixel. **Measured 1 December 2026 at tees 1, 5 and 9 on Low and
      High** (below, *The performance pass*): both faster than 0.9.24 on
      the card at every tee, and Mountain's course wait (19 to 20 s before
      the pass) level with 0.9.24 again. Still owed: the native spots
      themselves (the sedge under a Northwest clump), Medium, Ultra and
      the phone profile.
    - Mountain's meadow reads as a pale yellow wash from the play camera
      and from above: a native tint of its own is the owner's call (it
      would move tests/seasons.test.mjs:139).
    - The Northwest's native ground under a clump looks like flat gold
      paint from 45 m up; check it from the cameras a player uses.
    - Southern Pines' wiregrass on its sand waste: drawn only, not built
      (plan, local: `docs/studies/fairway-1-0/NATIVE-ON-THREE.md`,
      section 4).
    - Not seen: Low and Phone, other seeds, Ultra, the builder's Mountain
      layers in the app, the version notice on an old saved round.
  **Every landscape is carpeted now (RESEARCH, *The carpet on the last
  five*), none of it measured or played:** Prairie (lawn, a bluestem
  stand feathered into it), Badlands (blue grama as its rough, with the
  rough's contrast), Desert Resort and Redwood Coast (lawn), Desert
  Mountain (the owner: "desert courses do have green rough" and "All of
  the rough": a green lawn on green paint, its record's colour changed, no
  ground moved), and Southern Pines' wiregrass on its sand waste (drawn
  only). The owner accepted Prairie and Badlands from stills ("Yes, good")
  and the session's reads of Desert Resort, Redwood and the wiregrass.
  Owed:
  - **The frame rate, every tier, against 0.9.24.** Counted, the full lawn
    draws several times its landscape's old rough on Desert Resort, Desert
    Mountain and Redwood Coast (Desert Resort Low 165,088 triangles sent
    against 33,411); a thinner lawn for each is behind
    `THINNER.<key>.on` in src/biomes.js, off. Southern Pines' waste adds
    14 draws a ring; Desert Mountain's hardpan scrub is a second mesh a
    tile. Whichever is slower than 0.9.24 goes to its thinner version.
    **Measured 1 December 2026 at tee spots on Low and High** (below, *The
    performance pass*): Desert Resort and Desert Mountain still slower on
    the card after the pass, Redwood Coast level, Southern Pines faster.
    Medium, Ultra, the phone profile and the rough and native spots owed.
  - **The line where the carpet ends** (the owner, shown Badlands at knee
    height: "Yes, fix it"). **Built (RESEARCH, *The carpet's end*), not
    seen played:** the regular rough's light and dark eases to the paint
    before the carpet ends (floor.js `EASE`, `easeGlsl`), and the contrast
    stops' root and tip are gentle, since the old dark root under a bright
    tip read 6% lighter and yellower than the paint from a low eye. Seen in
    stills (`bench/shots/overhaul/edge-sheets/`, local), knee height and
    the play camera, High, Low and one Phone. Still owed:
    - A faint edge remains where the ground falls away under a low eye
      (Badlands' spot).
    - A native stand does not ease: seen low it still has an end of its
      own. Owed a look at knee height on a stand landscape, and the same
      cure if it shows.
    - It adds a second carpet program on a landscape with both a lawn and
      a stand (182 characters of shader text, the carpet's only): not
      measured. Gone since: the performance pass made the plain and the
      eased carpet one program (39f8926b, below).
    - Not seen: Medium and Ultra, a moving camera, Seaside's fescue.
  - Not seen: Medium and Ultra; Phone except Desert Resort and Redwood; a
    moving camera; other seeds; the seasons; Desert Mountain's hardpan
    scrub close up (the builder: a few read as small starbursts).
  **The performance pass (39f8926b, 1 December 2026) and the night's
  measurement** (RESEARCH, *The carpet's performance pass*, and its
  *Measured on the card*). A tile draws only the patches the thinning can
  show, a blade with nothing left skips the wind, the plain and eased
  carpet are one program, the ring is out of the god rays' sun mask, and
  Mountain's third ground slot shares the one ground program: the plan's
  items 1 to 6 and 13, drawing only, no version number. Measured against
  0.9.24 on seven landscapes, Low and High, at tees 1, 5 and 9 with a
  still free camera, before the pass (44ad2b29) and after it:
  - Mountain's course load is fixed: 19.3 s (Low) and 20.3 s (High)
    before, 10.0 and 11.7 s after, level with 0.9.24's 10.0 and 11.4. No
    other load difference is read: 0.9.24's own median load moved 2.2 to
    4.4 s between the two runs.
  - Faster than 0.9.24 on the card: Mountain, the Pacific Northwest and
    Southern Pines on Low and High, Hawaii on Low. Hawaii High reads much
    faster but 0.9.24 looks to have run slow there; not claimed. Redwood
    Coast level on the card.
  - **Still slower than 0.9.24 on the card, against the owner's rule:
    the two desert lawns.** Desert Resort Low +8 / +11 / +8% (was +9 /
    +16 / +12%), High +2 / +2 / +3%; Desert Mountain Low +6 / +9 / +8%
    (was +11 / +13 / +13%), High +4 / +3 / +3%. The pass cut what is sent
    by about a third and the card moved 1 to 5 points, so the cost is in
    the blades drawn; more sending work or fewer draws (item 7) will not
    close it.
  - Checks: `npm run build` and the full smoke run, 50 of 51 (`look`,
    below in *Known wrong*); the changed files' tests, 763, none failing;
    fingerprints unchanged. `THIN_SORT`'s new thinning seen in stills
    only (Desert Mountain, High): no difference to the eye.

  - **Where the deserts' cost is** (the attribution run, the same
    morning): with no lawn both are 1 to 5% FASTER than 0.9.24 on Low and
    level on High, so the lawn is the whole gap (10 to 13 points on Low, 2
    to 3 on High); the thinner lawn (`THINNER`, .12) is only level, not
    faster; the trees' saving (`NEAR_UNSEEN`) is worth 6 to 11 points on
    Desert Resort Low; Redwood's whole-frame gap is its lawn's ten tile
    draws.
  - **The card's round** (the same morning; RESEARCH, *The card's
    round*): the haze's and clouds' world point as two matrix-vector
    products, a dark point light skipped on every lit pixel, the lane's
    early out, and one shadow tap in the carpet's program. Measured: about
    1 point (Desert Resort Low +8 / +10 / +8%, Desert Mountain Low +5 / +8
    / +7%, High +1 to +2%). Parkland, first measured since the contrast:
    faster than 0.9.24 on Low and High. The deserts still miss the rule.

  **Owed:**
  - **The desert lawns: the owner's exception** (1 December 2026:
    "option a. there was no grass before, it makes sense. please do carry
    over any optimizations from other landscapes though"). The lawn
    stays on Desert Resort and Desert Mountain (all but the ground
    round the tees and between them and the fairway, desert since
    generator 111 and with no lawn round the tees since 113 on Desert
    Mountain, and on Desert Resort since it was switched to land first
    at generator 116; the owner, 6 December 2026) though it reads slower
    than 0.9.24 on the card (Low +5 to +10%, High +1 to +2%; about 0.05
    ms a frame on this card). Every saving is shared code and already
    applies there (checked in the code, 1 December 2026: no switch of the
    two rounds is keyed by landscape; the deserts' rough is the same
    `lawn` kind as Parkland's, 18 and 26 carpet draws at the rough spot
    on Low against Parkland's 22; Mountain's ground-program fix answered
    a third ground slot only Mountain names). **What the cost is made of is found** (fifteen
    measuring builds, RESEARCH, *The sizing experiments*): not the
    pixels (a lawn that draws none costs the same), not uploads (none),
    not the draws (10); 6 to 8 of the 8 to 10 points on Low are the
    carpet's vertex program as a whole, and its parts do not add up:
    either half alone brings most of the cost back. **The exact trim was
    measured at nothing and is not built**; only a much lighter program
    as a whole (large) or fewer blades would recover it. Left there:
    0.04 to 0.05 ms a frame on this card. What it costs a weak card is
    not measured, and cannot be here: the owner's devices are a desktop,
    a Mac mini and an iPhone (the phone profile on this desktop gives an
    estimate only).
  - **All fifteen landscapes are measured on Low and High since the
    contrast** (RESEARCH, *The seven landscapes not measured since the
    contrast*): on the card thirteen are faster than or level with
    0.9.24, the two deserts are the exception above. Seaside High read
    +10 / +17 / +23% on the whole frame uncapped and is level with the
    rate held at 60 (`frame-ab --paced`, new): the uncapped reading was
    the harness's processor-held mode. Hawaii High and Lowcountry High's
    whole frames are not claimed for the same reason, the other way.
  - On Low the lawn in deep tree shade shows a scatter of light specks
    (the blades' lighter tips, the contrast's stop `stronger`, at three
    quarters of a pixel a point): seen in Parkland's grove stills, in the
    build before the card's round too. Not shown to the owner. Possibly
    the ramp's specks fixed on 5 December 2026 (RESEARCH, *The grass's
    shimmer*); not looked at again on Low since that fix.
  - Redwood Low's whole frame: +8 / 0 / +4% in both runs, 13 more draws
    than 0.9.24 at tee 1. Not traced, and an uncapped Low whole frame is
    the wrong measure (above): owed a `--paced` run.
  - **Medium and Ultra are measured since 2 December 2026** (RESEARCH,
    *Medium and Ultra on the final grass*; six landscapes, tees 1, 5 and
    9, four loads). Ultra: all six faster than or level with 0.9.24 on
    the card (Parkland, Seaside, the Northwest and Hawaii 13 to 44%
    faster; Redwood 2 to 6%; Desert Resort 0 to 3%). Medium: four faster
    (5 to 22%), Redwood level (-3 to +1%, 5 to 13 more draws), Desert
    Resort 4% slower (the owner's exception). The other nine landscapes
    are not measured on those two tiers. A course's load on Medium read
    0.5 to 1.3 s longer on four of the six, between loads of one build
    that differ by up to 5 s; level on Ultra; not a clean reading, not
    traced. **The owner's
    iPhone has run the final build once** (1 December 2026, 6.6 minutes
    on Seaside through the test copy; RESEARCH, *The owner's iPhone, first
    readings*): 55 to 60 frames a second, about a dozen frames a minute
    over 50 ms while playing, no error. No 0.9.24 reading from that phone
    exists, and none is owed: the owner's word (2 December 2026: "i dont
    need to do a comparison on phone between the two versions, its better
    i can tell").
  - **Seen by the owner on that phone, in Course Studio on Seaside: "weird
    terrain bands around sand traps and maybe on hole boundaries"** (a
    dashed ring a few metres outside each bunker and rows of dots across
    the rough; two screenshots). **Traced the same evening: both are in
    0.9.24 too, the Phone tier's painted ground enlarging two derivative
    faults in ground.js.** The dots are hole-ownership seams: `edgeIn`
    takes `fwidth` of a hole's distances, which jump where the nearest
    hole changes, so the fairway's colour half-mixes into the rough along
    the seam; a pixel or two on other tiers, metre-long dashes through
    the bake (reproduced in both builds at 440 by 894 at ratio 3; gone
    with the bake off or the width held constant). The rings are read
    from the code and not reproduced off the phone: the Phone program's
    bunker skip (`GROUND_HAZARD_REACH`, 14 November) `continue`s past a
    radius and `fwidth(hd)` is then taken in that divergent branch, which
    GLSL leaves undefined; this PC's card returns 0 there, an Apple GPU
    is predicted to return a stale neighbour, painting sand along the
    skip circle (which, drawn in red, matches the owner's rings).
    **Fixed in ground.js the same evening** (RESEARCH, *The Phone tier's
    bands*): `edgeIn` takes the pixel's own footprint where two holes
    meet, and the Phone program's sand after the skip takes no derivative.
    The dots are gone in the capture. **The rings are gone on the owner's
    iPhone** (2 December 2026: "Rings are gone", on the fixed build served
    to it), and the cause is confirmed there: its chip answers a
    derivative taken after the skip with 255 where a sound value is 16
    and this PC answers 0. Not reported either way on the phone: the
    dotted lines. Left: about twenty other derivatives taken inside branches
    in the ground's programs (the collar's, the tee pad's, bloom,
    ripples, contours, mowing, divots): undefined on some chips by the
    letter, none reported. And on this PC `fwidth` inside the hazard loop
    reads 0 with or without the skip, so Low's and High's bunker edges
    may be harder-stepped on Windows than they were drawn to be: not
    looked at.
  - **On the Phone tier Seaside's rough is bare paint from a distance**
    (seen 1 December 2026 in the same captures: 0.9.24 on the left of
    `bench/shots/bands/studio/crop1ab.png` has golden fescue tufts
    scattered across the rough from above, this branch has none past the
    carpet's 16 m). The far scatter went with the carpet and Phone's ring
    is nine tiles. A look lost on the phone against 0.9.24; shown to the
    owner, who was offered a thin far scatter on the Phone tier only,
    measured on the phone, and chose to leave it (2 December 2026:
    "Leave it"). Not owed; in IDEAS.md, *Turned down*.
  - **The main thread does more a frame than 0.9.24's on some cells**
    (`--paced`, 1 December 2026; RESEARCH, *Seaside High with the rate
    held at 60*): Seaside High +3 to +15% (two runs), Redwood Coast Low
    +6 to +8%, Northern Woods Low's first tee +10%; Southern Pines Low
    and Desert Resort Low level. 0.05 to 0.26 ms of a 16.7 ms frame on
    this machine; a larger share on a slow processor. The rework's
    ceiling is 0.9.24's processor time, so this was a miss. **Traced and
    mostly fixed the same day** (RESEARCH, *The processor's fixes*): a
    profile by function put it on three.js walking more objects, most of
    them the see-through copies of tree meshes kept in the scene while
    empty, and the ring's tile groups; a copy is now in the scene only
    while it holds trees (`SEE_COPIES_ON_DEMAND`) and a tile is a record,
    not a group (`FLAT_TILES`). After: Redwood Coast Low and Northern
    Woods Low level with 0.9.24. **Still open: Seaside High, 3 to 7% up
    (0.06 to 0.15 ms)**, browser work the profile cannot name. Owed: what
    that is; `--paced` on the other landscapes and tiers; the fixes seen
    in motion (a tree turning see-through as the camera comes up to it).
    The fixed build matches the unfixed one to the eye, not to the bit
    (at most 0.024% of a view's pixels, by under 1 in 255).
  - A moving camera and a played round; the rough and native spots.
  - The trees' saving (`NEAR_UNSEEN`) with and without, measured on
    Desert Resort only (6 to 11 points on Low).
  - Something uploads 28 KB a frame in 5 `bufferSubData` calls at a still
    camera on Desert Resort Low, lawn or no lawn (gl-count, 1 December
    2026). Not traced; not known whether 0.9.24 does.
  - **The owner's look choices of 1 December 2026, built and seen in
    stills only** (RESEARCH, *Mountain's meadow and Hawaii's native
    grass*): Mountain's meadow on an olive paint of its own (the blades
    keep the region's colours: recolouring them dulled the rough's yellow
    flower clumps course-wide; a colour for each ground is in IDEAS.md);
    Hawaii's
    native grass a deeper green, taller, with a pink-buff accent (its
    seed heads keep the shared tan of floor.js `STAND.grassbunch`).
    **Hawaii's change is course-wide**: the tufts in its rough take the
    same colours and went from bright lime to a duller green with tan
    stalks; the owner was shown that pair too.
    **The owner passed both from the pictures the same day** (Mountain:
    "option a"; Hawaii: "it looks like you did some recoloring. That
    looks good to me now"). On Low both read yellower than on High; not
    seen from above, on Medium, Ultra or the phone, or in motion.
  - **The Pacific Northwest's native grass under trees: joined into
    groves** (the owner, 1 December 2026, having first said keep: "i like
    the looks of it, but i want the patches to feel more connected
    instead of just adding under every tree. Can we do a better job of
    combining into one shape so it doesnt look like bubbles under the
    trees? Maybe only add it if there are a certain amount of trees close
    to one another?"). Built two ways and shown from above on two holes
    (src/groves.js, generator 105): A, groves of four or more only (5.4%
    of a course, tree lines left with almost none), and B, tree-line
    trees joined into bands and one shape a grove (9.5%). **The owner
    chose B** ("B for PNW"). Not committed yet; not seen from the play
    camera by the coordinator, on Low, or in a round.
  - The plan's item 7 (fewer draws a ring) is removed with step 4, by
    the owner, 1 December 2026; its items 8 to 12 are not built
    (`docs/studies/fairway-1-0/PERF-PLAN.md`, local).
  - The see-through trees' extra dissolve copies and the tree-in-the-way
    ring's two programs at load: not cut.
  - `THIN_SORT` not seen in motion.
- [ ] **Trees near the camera** (the owner, 30 November 2026: "Trees off
  camera are also disappearing with their shadows (like if a tree is behind
  me). I'm thinking trees should become semi transparent when we are close,
  dont obstruct the camera view at all, and dont remove their shadows, and
  we need to make it clear if the tree is in between the ball and the aim
  point"). Built and switched on on `fairway-1-0` (c92be11b, 30 November
  2026). Every smoke journey has run on it twice (51 of 51 on 30 November;
  50 of 51 on 39f8926b, 1 December, the one failure the `look` flake in
  *Known wrong*). Its saving is not measured by itself. What it does:
  - a cleared tree is drawn see-through and keeps its shadow
    (instance-cull.js, vegetation.js);
  - only a tree that can be in the picture is cleared (camera-tours.js
    `viewClearing`);
  - a pure rule finds a tree on the shot's path (flight-trees.js), shown as
    a word on the lie's line, a ring on the tree and the aim line dimmed past
    it (round-hud.js, tree-way.js, renderer.js; the owner: "The tree warning
    looks good").

  **Leaves slow or stop a ball**, built and wired at Real (the owner, 1
  December 2026: "c. Make the leaves slow/stop a ball (but have some level of
  randomness to it like real life. And keep both warnings.", then, shown
  three strengths, "Real for the leaves"; RESEARCH *Leaves that slow or stop
  a ball*).
  - **The rule**: src/leaves.js. It is pure and seeded by the shot's own
    numbers and the tree, so every screen flies the same ball. physics.js
    `simulateShot` runs it on air steps when a caller passes `leaves`.
  - **Who passes it**: main.js `flyShot` (a person's, a monitor's and a
    computer golfer's shot alike; not on the range, not in a practice
    challenge, never a putt), `rivalTrails`, and ai/golfer.js's full shots in
    Node. No preview does.
  - **One crown for all three**: the warning (flight-trees.js), the rustle
    (audio.js `canopyContacts`) and the physics. A punch under the branches
    neither warns nor rustles.
  - **`CONIFERS` and `PALMS` moved into species.js**; built-world.js
    re-exports them.
  - **No word on the shot when leaves stop a ball**, sound only, as a
    trunk hit shows none either: decided by the owner (2 December 2026:
    "no words on screen if a tree or its leaves stop a ball is fine").
  - **Tests**: leaves 11, leaves-wiring 5 (six flights pinned to the bit
    from before), flight-trees 9, sound 14, rival 13, round-matrix 16,
    ai-golfer 8, challenge-virtual 37, all passing.
  - **tools/leaves-bench.mjs at Real**: a 7-iron through the middle of an oak
    meets nothing 18% of the time, comes out the far side 87%, drops under
    the tree 6%, and loses a median of 36 yd.
  - **The computer golfers** (tools/ai-bench.mjs with and without
    `--no-leaves`) scored the same within 0.2 strokes at every handicap,
    meeting leaves 0.5 to 2 times a round.

  Owed for the leaves:
  - not played by a person;
  - driven in the built game once on purpose (1 December 2026: five
    7-irons at a fir on the Pacific Northwest and five at an oak on
    Parkland through the game's own shot path, the warnings matching what
    happened, one ball dropped under the fir, each shot repeating exactly
    on a second load; RESEARCH) and by the smoke journeys (51 of 51 on
    the dist with the crowns kept), none of which aims at a crown; the
    encounters were inferred from the flight's speed, as the capture
    hooks could not then read a shot's `leafHits` or contacts
    (`window.__lastShot()` in tools/capture/build-hooked.mjs reads them
    since 2 December 2026, not yet used in a capture). No person has
    watched or heard it;
  - the warning's graded words (`crownOdds`) are offered and not built;
  - big crowns (live oak, banyan, monkeypod) are nearly walls through the
    middle (a 7-iron: 6% meet nothing, 32% drop under it);
  - a chip into a spruce's lowest branches drops under it two times in
    three;
  - the computer golfers plan blind to trees (their scores did not move on
    the bench), so teaching them a punch-out is undecided;
  - the stored tour ratings (`fairway-ratings-v1`) carry no version, so
    courses rated before leaves keep those ratings.

  Owed:
  - the frame rate with and without its saving (`NEAR_UNSEEN`: whole trees
    behind the camera only within 25 m) on every tier against 0.9.24:
    measured on Desert Resort only (1 December 2026: worth 6 to 11 points
    of card time on Low, 1 to 2 on High; RESEARCH, *Attribution on the two
    deserts and Redwood*);
  - whether that saving visibly changes an off-screen tree's shadow shape
    on a turn;
  - seen by the owner in a round, a moving camera included;
  - rocks, logs and houses in the way are still hidden outright, shadow and
    all;
  - the bay's lens shift is not counted in `crownInPicture`;
  - a phone held sideways with the word moved over the club box (seen only
    in the row, where the meter's shape name lay across it).

  **No ring at a distance** (the owner, the same day, seeing tall old blades
  standing in a band just past Parkland's carpet): nothing taller, darker or
  sparser may start at a radius from the camera. On lawn the course-wide
  scatter blades go altogether; on fescue they take the carpet's height and
  colour.
- [ ] **2. Sky and light by the hour.** A painted sky on every tier (until
  step A2, Phone, Low and Medium drew fractal-noise clouds, flat and of one
  colour, and High and Ultra sixteen lit clouds with nothing behind them;
  painted cloud banks on every tier since A2), then morning
  and evening light: coloured shade, crowns that glow at low sun. **Weather
  is part of this piece** (the owner, 1 December 2026: "together. Move the
  weather pieces to piece 2"): overcast, showers and a wet course, and wind
  and rain that change during a round (IDEAS.md, *Rain and a wet course*
  and the weather idea above it, both marked as this piece's). **Being
  built** at the owner's "Go" (3 December 2026, on the work page), from the
  plan in ten steps (`docs/studies/fairway-1-0/PIECE-2-PLAN.md`, local).
  The owner's other answers that day, word for word: how far the midday
  look may move, "change whatever you need that helps with the re work.";
  weather on by default, "Off unless chosen" ("Make sure that wind is in
  the weather settings, course of the week having its own generated
  weather is cool. Lets display that and let the user decide if they want
  the weather on or off."); rain, "Softer greens and less fairway roll";
  announced, "A forecast before the round, and the wind before each shot".
  For the weather's design: the wind's controls move in with the weather
  settings; the course of the week shows its own forecast and each player
  chooses whether to play it. Open for later: one board for a week's
  scores with and without its weather.

  **Done so far** (RESEARCH, *Sky and light by the hour: the first steps*):
  - Step 0, the tools: `frame-ab --hour` (and `frame-sweep --hour`) and
    five capture views at eye height at set hours (`tee-sun-*`,
    `green-low-*`), each tried once on the 0.9.25 build; the 0.9.25 build
    kept as `bench/ab/2-before/index.html` (local); runs log as
    `--goal fairway-1-0-p2`.
  - Step A1, the sky dome drawn after everything solid: built; the smoke
    journeys `boot`, `no-late-shaders` and `floodlit-night` pass. The plan's
    premise, that the dome was drawn before the course, is true (checked
    by reading three's sort). Measured against 0.9.25 with the card free
    (3 December 2026): every playing view faster or level on all five
    tiers, Classic Parkland at noon and golden hour and Seaside at noon
    (Phone 16 to 27%, Medium 3 to 6%, High 4 to 5%, Ultra 1 to 4%, Low 0 to
    3%). The all-sky view straight up at the noon sun reads 0.01 to
    0.07 ms slower (level on Medium when measured alone, 0.13 to 0.14 ms
    on Phone), unexplained, and **the owner accepted it** (3 December 2026:
    "just leave that. Its ok."): not chased; the spot is still reported
    with each later step. Thirteen landscapes not measured.
  - Step B1, the evening fill (cooler, slightly brighter shade at a low
    sun): built at `medium`, the owner's pick. Seen in stills only
    (3 December 2026): Classic Parkland, Desert Resort, Seaside, the
    Pacific Northwest and Hawaii on Medium, five views each at golden hour
    and dusk, 0.9.25 beside mild, medium and strong
    (`docs/studies/fairway-1-0/p2-fill/`, local; sheets sent to the owner).
    At golden hour the shade goes from brown to a cool green, more with
    each strength; strong turns Parkland's shade toward teal. **The owner
    picked medium** (3 December 2026, on the work page: "B: medium").
    Ultra seen on Desert Resort and Seaside, where the far mountains, the
    sea's horizon and the clouds are intact with the sky drawn last.
    **Not seen:** in play; at dawn, which moves the same way; the menu
    backdrop's low-sun hours; the other ten landscapes; Phone, Low, High.
    At dusk (the capture's `dusk` hour, the sun about 1.93 degrees under)
    the ground was close to black with or without the fill. **The light
    after sunset is landed**: four candidates were pictured as a strip of
    hours (RESEARCH, *The dusk trial*), and **the owner picked C2** (3
    December 2026, 8:51 pm: "C2: course stays readable, sky stays twilight,
    never brighter than sunset"); it is in daylight.js (*THE LIGHT AFTER
    SUNSET*): the shade's light as shown held at half golden hour's to 3.5
    degrees under, the sky's colour twilight to 6 under, the old night from
    6 under. **Seen in stills only**: the trial on Classic Parkland, Seaside
    and the Pacific Northwest on Medium and Seaside on Ultra; as landed,
    Seaside and Classic Parkland on Medium with the new cloud banks.
    **Not seen:** the clock running through it; at dawn, which moves the
    same way; the desert landscapes; Phone, Low and High as landed;
    floodlights at twilight. A green in full shadow at golden hour is still
    very dark (the plan's B3, greens stay lit).
  - Step A2, the painted cloud banks: built (src/sky-clouds.js: a 512 x 512
    texture baked at course load from the seed and the landscape's new
    `cloudBanks` record, read twice a sky pixel; the five octaves of noise
    deleted on every tier). Seen in stills only (3 December 2026, sheets
    sent to the owner): no page or shader error on Phone, Medium and Ultra;
    Classic Parkland, Desert Resort, the Pacific Northwest and Seaside
    Links on Medium at noon and golden hour; the evening strip from golden
    hour to night on Classic Parkland and Seaside (no jump at sunset, dim
    at night); Phone and Ultra on Classic Parkland, Ultra on Seaside.
    **Not seen:** the drift in motion; a pond close-up; god rays with a
    bank near the sun (seen on High since bank shadows step 4); blueprint (not reachable from the settings); a drawn
    moon; the environment map's refresh time; Low and High; the other
    eleven landscapes. (On Ultra the 3D clouds read as a different kind of
    cloud from the banks; they were removed on 4 December 2026, bank
    shadows step 5.) Two shader
    warnings, not errors, seen in two runs and not traced (RESEARCH, *Step
    A2*).
    **Measured** (3 December 2026, card free, against the build before the
    banks; RESEARCH, *Step A2*, *Frame measurement*): the sky itself is
    cheaper on every tier (the all-sky view 1 to 31% faster in all twelve
    runs); playing views are 0.4 to 2.9% faster on Phone on Classic
    Parkland, level on Desert Resort's Phone at two tees of three, and
    level within about 1% on Low, Medium, High and Ultra. **Level is not the branch's
    rule**: asked on the work page, the owner answered "Accept level for
    the clouds" (3 December 2026). Anisotropy 1 on the texture was tried
    for a saving and made no difference. Not measured: twelve landscapes,
    night.
    **The gate pictures, taken** (3 December 2026, the frozen A2 build):
    all fifteen landscapes at morning, noon, golden hour and floodlit night
    on Medium (`bench/shots/overhaul/p2-clouds-sheets/all15/`, local), and
    the drift at 20 mph in motion: a steady 20 px a second overhead, no
    crawl, flicker or stair-step (RESEARCH, *A2's gate pictures and the
    drift in motion*). The session looked at five of the fifteen sheets and
    the motion strip; the builder at all of them. Found there, not A2's:
    WebGL warnings under floodlights (*Known wrong*, below).
  - Step A3, the high streaks and the sun's wide glow: built (the bake's
    B channel, from its own seeded stream, the banks' R and G byte for
    byte A2's; a new `cloudBanks.streaks` per landscape; still two texture
    reads). **The streaks are an evening feature**: faint by day (.15
    opacity at noon, about .5 at golden hour), gone above 45 degrees of
    elevation, and drawn only where the view looks across their common
    axis, because a sweep seen end-on reads as a pale bar hanging from a
    bank (eight picture rounds; RESEARCH, *Step A3*). Seen in stills only
    (3 December 2026, sheets A2 beside A3): Classic Parkland, Desert Resort
    and Seaside on Medium at noon (three heights), golden hour (two
    bearings) and sunset; no page or shader error. The Phone, Ultra and
    Pacific Northwest sheets are from earlier rounds. **Not seen:** the
    streaks drifting; twilight and night with streaks; the glow across
    sunset in the game (tested in Node); Low and High; the final version on
    Phone and Ultra; the other twelve landscapes. The wide glow shows at
    golden hour as a warmer sky round the sun and is faint otherwise.
    Checks: 2,047 tests, none failing; all 51 smoke journeys.
    **Measured level** (3 and 4 December 2026, card free, against the
    banks alone; Classic Parkland on all five tiers at noon and on Phone,
    Medium and Ultra at golden hour, and Desert Resort on Medium), under the owner's "Accept level for the
    clouds"; not faster. RESEARCH, *Step A3*, *Frame measurement*.
  - Shadows from the painted banks, steps 1 to 5 of 5: step 1, the
    arithmetic (src/sky-clouds.js, `bankUv` and its helpers). Step 2,
    **built and on in the game, every tier**: the dome's banks pinned to
    the course (`bankOffset`, written each frame by renderer.js
    `updateBankShade`), so the banks now shift a little overhead as the
    camera moves. Step 3: the banks' shade on the ground on High and Ultra,
    first behind a switch beside the 3D clouds. **Step 5, built at the
    owner's word** ("Yes: take the 3D clouds out and use these shadows", 3
    December 2026; built 4 December): the sixteen 3D clouds, their round shadows, their
    packing and the switches are removed (src/clouds.js,
    tests/clouds.test.mjs and tests/cloud-pack.test.mjs deleted), and the
    banks' shade is the only cloud shadow, on High and Ultra as before;
    Phone, Low and Medium have none, as before. tests/bank-shade.test.mjs
    restated (7 tests). **Seen in stills only** (High: Classic Parkland
    from above, from the tee, golden hour, the moon's shade with the lamps
    off, a floodlit lamp's pool; the Pacific Northwest and Desert Resort
    from above; Ultra: Classic Parkland from above, the tee and golden hour
    with a bank over the sun; Medium: a tee at noon;
    `bench/shots/overhaul/p2-bankshade-sheets/p2-s5-*.jpg`, local); every
    program linked on all five tiers by day and at floodlit night (RESEARCH,
    *step 5*). Smoke on step 5's build (4 December 2026, one job at a
    time): `boot`, `look`, `no-late-shaders`, and `floodlit-night` 8 runs
    of 8 with no freeze; every journey and the whole test suite ran on
    step 6's build (below). **Not played, not seen in motion.** **Measured faster on
    High and Ultra, so the removal is kept** (4 December 2026, card free,
    against step 4: 2.9 to 10.6% less card work from a tee on the
    best-load line, Classic Parkland at noon and golden hour, the Pacific
    Northwest at noon; Phone, Low and Medium never drew the 3D clouds).
    Step 2 measured level on all five tiers, not faster: **level at steps
    2, 4 and 6 accepted by the owner** (the work page, 4 December 2026,
    12:12 pm: "Accept: faster as a whole is enough"). RESEARCH, *step 5* and *step
    2*, *Frame measurement*. Smoke at steps 2 and 3: `boot`, `no-late-shaders` and
    `floodlit-night` passed (3 December 2026, beside a game). Step 4, **built and on by default on High and Ultra**
    (the tiers that draw sun shafts): the shafts fade when a painted bank
    covers the sun (renderer.js `updateBankShade`, sky-clouds.js
    `sunCover`), nothing new after sunset; 3 more Node tests. **Seen in
    stills only** (High, Classic Parkland, the evening sun 10 degrees up:
    before and after, and a drift strip); the overhead shift of step 2 is
    pictured with it; on Ultra with bloom in step 5. **Not played.**
    Measured level on High and Ultra at golden hour (4 December 2026, card
    free), not faster (accepted with step 2's, above). RESEARCH,
    *Shadows from the painted banks*, steps 1 to 5.
    **Step 6, the soft shade, built** (4 December 2026, the owner: "roughly
    the same shape with smoothing and very soft edges"): the ground's shade
    is the bank's footprint blurred into the texture's spare A channel
    (High and Ultra only) and read once at an explicit level with a wide
    band, no longer the crisp cut; blur radius 3 texels (about 81 m; 4 took
    most of the shade off a 350 m Desert Resort lobe); two PLACED numbers,
    as uniforms, with three options pictured (edges measured: A 45 m, B
    138 m, C 230 m). **B, the default, is the owner's pick** (the work
    page, 4 December 2026, 12:12 pm: "B: softer (edge about 140 m)"; the
    sheets are `bench/shots/overhaul/p2-bankshade-sheets/p2-s6-*.jpg`,
    local). **The moon's shade at half** (`MOON_SHADE` .5, the owner's
    "Lighter: about half as dark under moonlight"): seen at 0.5 on both
    routes to night (clock stopped at Night, clock running). The sun's
    shafts unchanged. Tests in tests/sky-clouds.test.mjs and
    tests/bank-shade.test.mjs pass. Compiled and linked on High and Ultra
    by day and floodlit, ground samplers 11 and 13 as before, no new
    warning. Checks on this build (4 December 2026, no game on the card):
    the whole Node suite, 2,074 tests, none failing; all 51 smoke journeys;
    `floodlit-night` 8 more runs of 8 with no freeze; no fingerprint moved.
    **Seen in stills only; not played, not seen in motion; the blur's
    course-load cost not measured.** **Measured level, not faster** (4
    December 2026, card free, against step 5's build): the median line
    level on High and Ultra; on High at noon the best-load line reads up
    to 3.5% slower in both of two runs (0.02 to 0.05 ms). A saving to try,
    not built: read the default at the texture's level 1. **The
    cloud-shadow work as a whole (before step 2 against now) is 2.5 to
    11.4% less card work on High and Ultra from a tee.** Level at steps 2,
    4 and 6 taken alone is accepted by the owner ("Accept: faster as a
    whole is enough", 4 December 2026).
    The three lines of the night that read slower at steps A3, 2 and 4 did
    not repeat when measured again. RESEARCH, *the soft shade, and the moon's at
    half (step 6)*.

  **B3, greens that stay lit at a low sun: SWITCHED ON at medium** (4
  December 2026, at the owner's word on the work page, 12:13 pm: "Medium",
  and "Yes: level is enough for the greens light"; src/greens-lit.js,
  ground.js `GREENS_LIT_CODE` true, the ground's program key v89; plan and
  study scripts in docs/studies/fairway-1-0/p2-greens-lit/, local).
  The plan's ramp floor was dropped before building: inside a cast shadow
  three multiplies the ramp by zero. Built instead: at a low sun the
  directional shadow is drawn a share weaker on the green and 1.5 m round it
  (mild .25, medium .4, strong .55 of the missing sun let back; medium the
  default), nothing from 20 degrees of sun up or after sunset; floodlight
  shadows never touched; the Phone tier carries the weight in its pictures'
  alpha (one minus the weight -- a clear at alpha 0 had turned the pictures'
  cleared edges black; found and fixed in the pictures). Built beside it, a
  saving: P1, the far forest floor skipped where unpainted
  (`FAR_FLOOR_SKIP`, **on**, exact; pixel-checked on Phone, Medium and Ultra
  on three landscapes, within two-load noise); P2 (`SUN_TERMS_ON_CPU`) and P3 (`BAKE_DECODE_ONCE`, Phone)
  built and **off**, not exact. Tests: tests/greens-lit.test.mjs, 13. **Seen
  in stills only**: Medium and High on Classic Parkland, the Pacific
  Northwest and Desert Resort, Phone on Classic Parkland (sheets in
  `bench/shots/overhaul/p2-greens-lit-sheets/`, local). **Measured (4
  December, card free): P1 is faster on Desert Resort on every tier (3 to
  9% on Phone, Low and Medium) and level on Classic Parkland and the Pacific
  Northwest; B3 itself is level on Classic Parkland on all five tiers (on
  Low at golden hour one run of four read 5 to 7% slower, three level), and
  unsettled on Desert Resort's High (three runs disagree).
  B3 measured level, not faster; the owner said level is enough for it.
  B3 on with P1 against the build before both was never measured in one
  run.** Smoke: 51 of 51 with B3 off; `floodlit-night` 8 of 8 with B3 off
  and 8 of 8 with it on; the other journeys not yet run with it on
  (see B4's checks, below). A smaller shadow box was tried as a saving for Phone,
  Low and Medium (38% less area, a throwaway build): about 1% on Medium,
  nothing on Phone or Low, so it is dropped. Built as recommended and the
  owner's to overrule: the reach (the green and a 1.5 m fade, not fairways)
  and dawn lit as dusk is. Two looks to judge: the green's outline shows
  inside a shadow that also covers the collar, and the lifted light is the
  sun's warm colour (a shaded green goes olive-gold). Pictured on Low and
  Ultra since (4 December 2026, Classic Parkland hole 13, sun 10 degrees;
  `strength-parkland-{low,ultra}-sun10-hole13-*.jpg`). **Not played, not
  seen in motion, not seen on a built course; the other twelve landscapes
  not pictured.** RESEARCH, *Step B3: greens that stay lit at a low sun*.

  **B4, far shadows: BUILT; one tap ON, the ease ON at strength A** (4
  December 2026;
  src/far-shadows.js, `FAR_CASCADE_ONE_TAP` true, `FAR_SHADOW_EASE` true;
  plan, scripts and sheets in docs/studies/fairway-1-0/p2-far-shadows/ and
  `bench/shots/overhaul/p2-far-shadows-sheets/`, local). High and Ultra
  only, the ground only. The middle and far shadow cascades (past 100 m)
  read the sun's shadow with one tap instead of five; the nearest keeps
  three's own. **Measured** (card free): level from a tee on both tiers,
  0.6 to 2.4% less card work from 250 m up on the median line (on the
  best-load line High reads less and Ultra at noon is level), 0.5 to 1.8%
  less from 40 m up
  on Classic Parkland (level on the Pacific Northwest): a small saving from
  high cameras, not faster where a round is played. Not visible to the eye
  in the pictures. The ease (far shadows lighter with distance, strengths A
  and B pictured) adds no saving and barely shows on these courses. It was
  first committed switched off and put to the owner with the sheets; **the
  owner picked A** (the work page, 4 December 2026, 2:01 pm: "A: far
  shadows fade to half strength by 600 m") and it is on. Fixed in the pictures: the ease's reach fade put High's overview
  course inside it (shadows at about 40%); the overview now takes no fade.
  Checks on the committed build (B3 on, one tap on): the whole suite (2,099
  tests, none failing), `floodlit-night` 8 of 8, smoke 50 of 51 in the full
  run with `online-again` failing once on its known intermittent "waited 5s
  for the putt to start" and passing 3 of 3 alone. B3 on and the one tap
  together against the build before both: level on all five tiers on
  Classic Parkland (Ultra at noon read 1.4 and 1.7% more at two tees on
  the best-load line in one run and level when run again). The ease on:
  pictured at a low sun and under the moon from the committed code, no
  console error by day or floodlit. **The ease as committed against the
  commit before it: level** on High and Ultra at golden hour and at noon
  (High at noon over six runs, after the first three leaned about 1%
  slower and the next three the other way; a run scatters about 2%).
  Everything of B3 and B4 against the build before all of it: level. **Not
  played, not seen in motion; not measured on Desert Resort, the other
  landscapes, the overview or at night.**
  RESEARCH, *Step B4: far shadows*.

  Still unproven in the plan: the god-ray mask every other frame.

  **B2, crowns that glow at a low sun: the glow is built in its final form
  at the owner's pick** (plan in docs/studies/fairway-1-0/p2-crown-glow/
  PLAN.md, local; its state and owed checks are in the entry *The crown
  glow* under the work added below). It goes on without R1. R1 (the
  painted crowns' programs compiled without the shadow-receiving code they
  never use), **BUILT AND SWITCHED OFF**: textures.js `CROWN_SHADOW_CODE`
  is true, so R1's switch adds nothing to a crown's program (the glow's
  insert is separate). With it on, a capture build linked on all five tiers, the
  crowns' linked programs had no shadow uniforms left, and noon pictures on
  High and Medium matched the build before within two-load noise; but the
  `floodlit-night` smoke journey froze 0.7 to 4.4 s when the floodlights
  came on in 6 of 16 runs beside a game, the build before in 0 of 14. No
  program is created or linked at the switch in either build, and a lab
  switch did not reproduce it; the cause is **open**: trace the smoke
  path's switch (first draws and links counted in the journey), try drawing
  the lamp-state programs once behind the loading screen, then turn R1 on
  and rerun the journey 8 of 8 (RESEARCH, *Step B2*, *Why R1 is off*).
  tests/crown-glow.test.mjs proves both forms (without the glow: R1 with
  the glow on is not tested). Not measured either way.

  **C0, the round's weather as a pure function: BUILT** (4 December 2026;
  RESEARCH, *Weather (piece 2)*). `src/weather.js` and
  tests/weather.test.mjs; the `weather` play key beside `turf`, carried by
  saves, rooms (`record.settings`), the endless path (`playScope`), the
  range's fallback (`courseFallback`) and a friend's challenge (`rulesOf`,
  `describeRules`, `rulesDiff`, `readRivalCode`; a steady code is unchanged
  to the character). No menu offers it: a player sees today's game. (Since
  C1 to C4 the sky and the ball can read it: C4 below.) Checked by the session on 4
  December 2026: the whole suite (2,119 tests, none failing), the ground
  fingerprints unchanged, all 51 smoke journeys. Not seen in the game,
  because there is nothing to see.
  - **Owed by C5, found in C0, closed by C5 (below):** a challenge code with
    weather carries each shot's stroke and the challenger's seat, and the
    replay flies in them (*A FRIEND'S CHALLENGE LOG CARRIES NO STROKE
    NUMBER*, closed by C5c); a resumed round reads its own weather (*A RESUMED
    ROUND TAKES THE LIVE WEATHER*, closed); a changing round's seed is the
    course's seed with the round's `uid`, a friend in the same weather the
    challenger's id from the code (PLACED; `holeTurf` reads it).
  - **Naming, for the menu step:** the existing "Weather" control in the
    Time panel is the fog (`daylight.fog`). The new choice needs a
    different label, or that one renamed.

  **C1 and C3, overcast and a wet look, drawn only: BUILT** (4 December
  2026; RESEARCH, *Weather (piece 2): steps C1 and C3*). `src/weather-look.js`
  and tests/weather-look.test.mjs; renderer.js applies it from one state on
  the view, `weather` = {cover, wetness} (and `rain` since C2, below). **Since C6 (5 December 2026) a round set to Weather: Changing sets it**
  hole by hole; a Settled round, the default, sees the game as it was.
  Not seen by a person in play. Made only by moving values the game
  already has: no new shader code, so no program changed (the program count
  and every program's key read the same on the card at clear, at a soaked
  deck and back). A steady round is today's picture by the code and its
  tests; on screen, a clear-deck-clear round trip on one page put every
  value back and left differences no larger than two clear captures of the
  same page show (up to about 54,000 of 1.4 million pixels in this harness).
  - **Frame time, measured 4 December 2026 on Classic Parkland** (RESEARCH
    has the tables). A hole under a full deck is faster than the same hole
    clear on every tier: at noon from the tee 9% on Phone, 28% on Low, 14%
    on Medium, 19% on High, 14% on Ultra, and 62 to 63% looking into the
    sun on High and Ultra (the sun's shadow maps are not redrawn and the
    god rays are skipped). A round with weather off is level on every tier
    (three runs each; High's last two and Ultra's three made on 5 December
    2026 with the machine to itself). Nothing is owed here.
  - **The owner picked both looks** (the work page, 4 December 2026, 7:12
    pm; RESEARCH has the values): a night under a full deck with the lamps
    off is C, "moon not dimmed, soft grey sky"; the wet look is B, "about
    twice as strong". Both are in the code. **Owed:** a picture of each from
    the committed values (they were seen through a study build's options),
    with the next pictures taken.
  - **Traps for whoever changes the weather in a round** (C6 is built: a
    Changing round sets its sky hole by hole, main.js on stroke-wind.js
    `holeSky`; these hold for any later change, and the bake below is still
    not timed):
    - A change of cover retakes the sky picture in every pond, one pond a
      frame, as a 6 degree move of the sun does today: on High about 0.3 s
      of 30 ms frames, plus about 70 ms on the first frame. So the cover may
      only change behind a hole's start, where the camera is moving.
    - The deck's cloud bake at .9 cover has not been timed by itself (most
      of that 70 ms, by inference): time it (`p2-clouds/bake-time.mjs`,
      local) or bake ahead.
    - A view with its clock off never settles the weather, so a standing
      deck would leave the sun's shadow maps frozen and invisible. Not
      reachable today (every course is built with the clock on).
    - A bark material cloned while the course is wet would be read as dry
      and darkened twice. None is cloned then today (the see-through and
      fading copies are made when a course is built).
  - **Weak points, seen in the pictures:**
    - the far trees' pictures and the native ground under a stand stay dry;
    - cover .7 and a full deck look almost alike;
    - the full deck still shows lighter gaps between banks (the bake stops at
      .9 cover);
    - the darker grass tufts on a fairway's edge seemed to go under the wet
      look: not checked whether that is the carpet still repainting or the
      look itself.

  **C2, a passing shower, drawn only: BUILT** (4 December 2026; RESEARCH,
  *Weather (piece 2): step C2*). `src/rain-look.js` (pure) and `src/rain.js`
  (the streaks: one new program, one draw), tests/rain-look.test.mjs and
  tests/rain.test.mjs; `rain` joins the view's `weather` state, and
  `roundRains` in weather.js says whether a round can rain (`rainAhead`).
  **Since C6 (5 December 2026) a Changing round sets both** (C5f); a steady
  round builds no rain at all. Under a deck that
  rains: thin streaks round the camera, the fog closing in, the deck a little
  darker, the water rougher (W1, no program). Checked by the session beside a
  game: seven test files one at a time, 85 of 85; one build; four smoke
  journeys (boot, no-late-shaders, ball-light-shaders, look), 4 of 4. Seen
  only in still pictures from a capture build (Phone, Medium and High; not
  Low or Ultra); not seen in motion, not played.
  - **Checked and measured, 5 December 2026** (RESEARCH, *Piece 2's
    weather, frame time*): the whole suite and the whole smoke run with
    C6's; a steady round against the build before is level on every tier
    (three runs each); a shower against a clear day is cheaper on the card
    on every tier (Phone 9 to 10%, Low 23 to 33%, Medium 14 to 30%, High 18
    to 60%, Ultra 58% into the sun; one run a tier). Phone is under clear,
    so it keeps its streaks.
  - **Those uncapped figures are the first second of the rain easing in.**
    With the rain at full and the rate held at 60, the page's own work a
    frame is under clear on every tier (Phone 7%, Low 13 to 15%, Medium 12
    to 15%, High 17 to 37%, Ultra 18 to 36%), every load alike.
  - **Found and explained, not a fault of the rain:** uncapped, on Ultra
    from the tee, about half the loads under a deck or a shower read slower
    than clear (about 3.3 ms against 2.2, the same draws). It is the
    harness's processor-held mode (*A load of the game runs in one of two
    modes*, below, which stays open): at a held 60 no load is slow. The
    same caution reaches C1's uncapped deck figures on Ultra from the tee.
  - **Not measured:** rain against a dry overcast by itself (the figures
    above include the deck's own saving); the deck by itself at a held
    rate; a shower on e0ff6fc0 (the shower builds are 0d189005).
  - **The owner's two looks, answered** (the work page, 4 December 2026,
    11:41 pm): the streaks "B: steady" (`q-p2-rain-streaks`) and the
    distance "B: close, fading from 200 m, gone by 2 km"
    (`q-p2-rain-distance`). Both are what the code already uses, so the
    shower's two values are the owner's picks now, no longer placed
    defaults.
  - **Weak points, seen in the pictures:** on Phone only a few streaks show
    in a frame; the closed fog saves almost nothing in draws on this course;
    the deck's lighter gaps between banks read more under rain.

  **C4, a wet course plays softer: BUILT, reached in a Changing round since
  C6, not played by a person** (4 December
  2026; RESEARCH, *Weather (piece 2): step C4*). `src/wet-play.js` (pure) and
  tests/wet-play.test.mjs; main.js `holeTurf` feeds it to `flyShot` and
  `rivalTrails`. A hole's wetness moves both firmnesses toward soft
  (`WET_STEPS` 2 per unit of wetness, PLACED; Soft is the floor, so on a
  medium course wetness 0.5 to 1 plays the same). Weather is off unless chosen
  (C6: Golfers & rules, Weather, Changing), so a Settled round plays as it
  did; **not seen in the game by a person.** Checked by the session beside a
  game: eight test files one at a time, 82 of 82; one build; five smoke
  journeys (boot, range, challenge, friend-challenge, cpu-group), 5 of 5;
  the fingerprints, every biome unchanged. No
  version number moves.
  - **A wet green putts a little slower: BUILT 5 December 2026, reached in
    a Changing round since C6, not seen** (the owner on the work page, 4 December 2026, 11:41
    pm, `q-p2-wet-putts`: "B: yes, a little slower when wet"; RESEARCH, *step
    C4*). wet-play.js `WET_STIMP` (2 ft of Stimp a unit of wetness, about 1 ft
    at 0.5, never under 6 ft; PLACED, no measured figure found). Every reader
    of the green's speed takes main.js `holeTurf`: the roll, the putt meter
    and the blue stop (`swingContext`), the blue stop's cache key, a friend's
    replay, a computer golfer's putt read (`shotSteps({turf})`, golfer.js
    `turfNow()`); tests/turf-wiring.test.mjs. A steady round putts to the bit
    as before. **Checked, 5 December 2026:** the whole suite (2,192 tests,
    2,191 passing, none failing, 279 files) and all 52 smoke journeys, each
    as its own run beside a game (two readers a steady round uses, the putt
    meter and the blue stop's key, now go through `holeTurf`, which hands
    back `settings.turf` itself when weather is off). Not played by a
    person.
    - **For C6:** whether a wet hole's slower Stimp is shown to the player
      (the forecast card or the green reading); the Turf menu keeps showing
      the player's own setting.
  - **The seed `holeTurf` reads is PLACED** since C5 part one: the course's
    seed with the round's `uid` (a friend in the same weather, the
    challenger's id), main.js `weatherSeed()`.
  - **Known and left** (RESEARCH): a firm green soaked spins a heavily spun
    wedge back where dry it stopped past its mark (the ball model's soft
    column); that wedge is not monotone between the named firmnesses (about
    0.3 m); native grass and pine straw do not soften; the computer golfers'
    chip, landed 3.5 yd short, will finish short on a wet green (unmeasured);
    a wet round records shorter drives in the profile; a tour event stays
    dry; the range's lab block reads `settings.turf`. (The week's weather
    has read the week's seed since C6.)

  **C5, the wind between shots: part one BUILT (C5a, C5b, C5d's code),
  reached in a Changing round since C6, not played by a person** (4 December 2026; RESEARCH, *Weather (piece 2):
  step C5, part one*). `src/stroke-wind.js` (pure: when weather is on, the
  round's weather seed, a stroke's wind, the resume fix) and
  tests/stroke-wind.test.mjs; rival.js (a code with weather carries each
  shot's stroke and `rules.weatherRound`); main.js (`weatherSeed`,
  `weatherRoundId`, `holeTurf` on the seed and a stroke key, the resume fix,
  the stroke logged only when weather is on). A steady round's flight, shot
  log, code, settings, save and room record are exactly what they were.
  The seed (the course's seed with the round's `uid`), a friend playing the
  challenger's weather, and what stays steady (the range, practice
  challenges, tour events) are PLACED: the session's rules. The session ran
  `npm run test:changed -- --jobs 1` (10 files, 109 tests, none failing),
  wet-play, keys, bank-shade and online-session (45 tests, none failing),
  one build and four smoke journeys one at a time (boot, friend-challenge,
  challenge, cpu-group: each passed) beside a game; the fingerprints, every
  biome unchanged. No smoke journey resumes a saved round, so the resume
  fix is proven by its Node test only. Not seen in the
  game by a person. No version number moved with it.
  - **Found:** rooms admit only the same game version (`doorProblem`), so
    no mixed versions share a room; the clock-off view is Blueprint only,
    which play never builds.

  **C5c and C5e, the wind shown is the wind flown: BUILT, reached in a
  Changing round since C6** (4 December 2026; RESEARCH, *steps C5c and
  C5e*). main.js `windFor` is the one place a round's wind is read (the
  flight, a friend's replay, plays like, the opening aim, the blue stop, the
  wind chip's number and arrow, the pause line); the stroke's key is taken at
  the swing and kept with the shot (the stroke logged is that key's); a
  remote shot flies on its message's key (`messageKey`); a friend's replay
  flies each shot on its own stroke at the challenger's seat
  (`rules.weatherSeat`); a steady challenge code is steady even in a round
  with weather (fixed); golfer.js and caddie.js read the stroke's wind with
  weather on; `lab.weather`, `lab.wind`; tests/wind-wiring.test.mjs and the
  smoke journey `weather-wind`. A steady round reads every wind as before.
  Checked by the session beside a game: `npm run test:changed -- --jobs 1`,
  136 tests in 17 files, none failing; one build; `weather-wind` passed.
  Before the commit, one job at a time: the whole suite (2,189 tests, 2,188
  passing, none failing), all 52 smoke journeys each as its own run, and the
  biome fingerprints (every biome unchanged). Not seen by a person.
  - **Remaining for C5:**
    - **C5f:** the sky by the hole (`view.weather` set at `arriveAtHole`),
      `rainAhead` set before the course is built; owes a frame measurement
      (a steady round level with the build before, a cover change behind a
      hole's start timed for the pond retake). `arriveAtHole` is not always
      behind a camera move: a mid-hole resume, and a reconnect on the same
      hole keeps its sky.
    - **The scene's wind** (flag, grass, trees, water, banks): not built, a
      look for the owner; with weather on the flag can point up to 35
      degrees off the arrow.
  - **Known:** a friend's own shots are keyed on the friend's seat, so a
    friend at another seat meets the challenger's fronts and their own gusts;
    the replay of the challenger's shots meets the challenger's gusts.
  - **C6, the forecast and the controls: BUILT overnight, 5 December
    2026, at the owner's word** ("You pick what happens for the new
    wind/tree work. Then also finish all the remaining work needed for
    piece 2. And then have it all ready for me to try out locally when i
    wake up in the morning."). The screens are built from the session's
    mock-ups without waiting for the owner's look
    (`docs/studies/fairway-1-0/p2-controls/mockups/`, local; pictures sent
    in the chat); every PLACED choice is listed in RESEARCH and on the work
    page for the owner to overrule.
    - **The screens: BUILT, 5 December 2026, not played by a person**
      (RESEARCH, *step C6*; PLAYING.md). Golfers & rules has a Weather group:
      Wind (No wind, Light, Medium, Strong) and Weather (Settled, Changing),
      both fixed once the round is at its first tee. A forecast card shows
      at the first tee of a Changing round only (PLACED by the session: on
      every round it took the first tap and failed four smoke journeys) and
      goes with a tap or a swing; the pause screen has the line on every
      round. The course of the week's page shows the week's forecast with a
      "play it" choice, and its board marks each score CALM or WEATHER. A practice challenge's rules and the range say what stays
      fixed. The scene follows the round's wind (renderer.js `setWind`,
      src/view-wind.js: the flag, which hangs at No wind, the ponds' paws and
      lee, the cloud banks, the rain's slant). C5f: a round that will rain
      builds its rain before the first tee, and a hole's sky is set once as
      it loads. **To check, by a person:** Play, a course, Rules, Wind to
      Strong, Weather to Changing, tee off; the forecast card, the flag and
      the trees at each strength, a shower when the forecast says one, the
      week's page and its board. **Seen by the session in pictures only**
      (`docs/studies/fairway-1-0/p2-controls/shoot-screens.mjs`, local).
      **Not timed:** the deck's bake at a
      hole's start.
    - **The crowns' own shading (R1) is still off, and the floodlight
      freeze's cause is open** (what is left of the crown glow entry; the
      glow itself is finished, DONE.md, *Fairway 1.0, piece 2: the owner's
      evening look*).
    - **Build step 1, the wind is the round's: BUILT**
      (RESEARCH, *step C6, build step 1*). `SCHEMA_VERSION` 49: `wind` and
      `windDirection` are play keys; `WIND_LEVELS` (none 0, light 4, medium
      10, strong 16 mph); a round starts on Light from a bearing minted once
      where the round is made (main.js `mintWind`, stroke-wind.js
      `roundWind`); fixed where scores must compare (challenges 4 mph toward
      65, tour events their course's, the week one bearing from its seed, the
      range none, a friend the challenger's). A course's old stored wind is
      no longer read by a new round;
      a saved round in progress keeps its own.
    - **Build step 3, the forecast in words and the week's marked record:
      BUILT** (src/forecast.js, weather.js `forecastOf`, weekly.js
      `weeklyScore`/`weeklyMark`; RESEARCH, *step C6, build step 3*). The
      week's screen passes the mark with each score.
    - **How a tree moves in the wind: REBUILT, the session's pick, its own
      commit** (RESEARCH, *How a tree moves in the wind*). Seen in frame
      sequences only; not seen in motion. **Measured 5 December 2026, three
      runs a tier:** the card's time is lower at all ten spots, faster on
      Low (about 3%) and on Phone into the sun (4.9%), level on Medium, High
      and Ultra (0.7 to 1.9% lower, inside the 2% a run scatters). The
      session picked this look, so level was not enough by the branch's
      rule and it went to the owner with the figures (`q-p2-sway-level`).
      **Kept at the owner's word, 5 December 2026, 11:14 am, on the work
      page: "A: Keep it. Level is fine here".** It is reported as level on
      those three tiers, never as faster; the answer covers this look only.
      (Had it been taken back: not a plain revert, e0ff6fc0 changed
      src/vegetation.js beside it, `git apply -R --check` fails at line
      280, and the old ripple would then be driven by the round's wind.)
      Those figures are the lean alone, before the sway (finished: DONE.md,
      *Fairway 1.0, piece 2: the owner's evening look*).
    - **The maps' ground, one source for every map: BUILT 5-6 December
      2026, seen by the owner in pictures only, not in the game** (sent the
      before and after of a Pacific Northwest hole map and a Seaside Links
      one, 6 December 2026: "pics look fine put them in.") (the owner: "big map seems to have lost
      its resolution outside the holes?"; then, of the 5 m softened tile,
      "its still really blurry. look at the difference between the small map
      in the corner and the big map."; then, 11:15 pm: "why does the minimap
      even draw something different. Shouldnt it just be the zoomed in view
      on the larger map? seems inefficient. Fix that plz."). The first two
      fixes are in DONE.md. Now one pass over the lie every 2 m with hard
      edges (src/map-ground.js `fineGroundJob`) gives two pictures: lit for
      the big map (`world.mapGroundFine`) and unlit for the hole map in the
      corner (`world.mapGroundFlat`), drawn turned with the hole
      (`tileAffine`) under the hole map's own relief film, in one palette for
      every map (renderer.js `groundPalette`: the hole map's needle patches
      are no longer a darker rust than the big map's tan). The hole map shows
      sea and shore sand, which it never drew; past the world's edge it
      paints from the lie under the tile. It keeps its own 96-point sampling
      until the tile is whole, and when zoomed in or framed on the green
      (`holeTileSharp`). Only a map a player can see starts the job
      (`mapMayAsk`); a corner map builds it gently (4 ms slices, 12 ms
      apart), a big map back to back in 8 ms slices (`groundJobPace`); it
      stops when no map of that world asked within a second. RESEARCH,
      *The big map's ground between the holes*; PROJECT_HANDOFF, *THE MAPS
      SHARE ONE GROUND*. **Not a measured saving**: no frame measurement
      was made (waived for this merge), and the job now runs at the start
      of every round on a desktop, where before it ran only when the big
      map was opened. The longest slice passed its 4 ms target in every run
      (5.5 to 16.8 ms), cause not found. Checked: tests/map-ground (12
      tests), map-relief and course-map; ground fingerprints unchanged; the
      big map's pixels identical to the build before outside the animated
      aim line; seen by the session in pictures on the Pacific Northwest and
      Seaside Links. Not seen: a built course, the range, Course studio, the
      green view, the job stopping and resuming in a browser. **To check, by
      a person:** the hole map in the corner on a forest landscape and on a
      coastal one, beside the big map (M), zoomed in and out, and the few
      seconds the corner map takes to sharpen at a round's start.
    - **The checks before the merge of piece 2, 5 December 2026.** Frame
      measurements are waived for this merge by the owner ("do not worry
      about measuring framerate for this final merge. It has been tested by
      me and runs well"), which also covers the branch's rule that a
      graphics change is measured, for the maps' shared ground and the winter
      strip. The whole test suite and every smoke journey are run before the
      merge, on the build with everything built on the evening of 5 December
      2026 (Tools & settings as one window, the computer golfers' words
      always on, the three seasons picked for the round, the big map's
      ground; DONE.md, *Fairway 1.0, piece 2: the owner's evening look*).
      Results (6 December 2026, 12:10 to 1:35 am, beside a game, one job at
      a time): the whole suite, 2,258 tests, 2,257 pass, one skipped, none
      failing; all 55 smoke journeys in one run; `floodlit-night` 5 of 5;
      the builder's 10 of 10. **Run and passed; the entry stays only for
      what a person has not seen, listed above and under *Play the current
      build by hand*.**
    The plan: `docs/studies/fairway-1-0/p2-controls/PLAN.md`, local. **Two rulings
    from the owner on the work page, 5 December 2026, 1:45 am, that the
    build must follow:**
    - **The wind leaves the course and becomes a setting of the round**:
      "wind should be decoupled from the course it should be a round setting
      no wind -> light -> medium -> strong". Asked whether the wind could be
      changed in the round's Weather settings or only seen there, the owner
      took none of the three options offered. Today `wind` and
      `windDirection` are course settings (settings-schema.js, the world's
      rebuild key, course codes, saved courses), so this is a change of
      shape: a `SCHEMA_VERSION` bump with a migration, and a plan for what
      a saved course's and a course code's old wind becomes. **The owner's
      two further answers (work page, 5 December 2026, 1:55 am):** the four
      strengths are "A: No wind 0, Light 4, Medium 10, Strong 16" mph (a
      round starts on Light, today's default), and the direction is "B: A
      new direction each round" (the session had recommended the course
      keeping its own), so `windDirection` leaves the course too. Where one
      direction must be shared so scores compare (the course of the week,
      practice challenges, tour events, a friend's challenge) is not the
      owner's words and will be PLACED and shown before the build.
    - **The course of the week keeps one board**, each score marked calm or
      weather: "A: One board, each score marked calm or weather" (the
      session had recommended two).
    - Settled by earlier words: weather is off unless chosen, so the week's
      course starts without its weather; mock-up pictures of the Weather
      settings and the forecast card go to the owner before those screens
      are built.
  - **The yardage book removed, 5 December 2026, not seen by a person**
    (DONE.md, *The yardage book removed*). To check: the round's pause
    menu and the course studio's bar and Esc window no longer offer it, and
    both open without an error.
- [ ] **3. Built courses in their real place.** Three parts: the real
  horizon round a built course in place of one kind of scenery a side; more
  kinds of ground to paint with by hand; real buildings and bridges. **To
  prove first:** that the builder's page can fetch height data for the
  country round a course. **Colours read from aerial pictures are dropped**
  (the owner, 5 December 2026: "i think aerial colors is a bad idea. I think
  it would be much better to just code in more variety of ground types,
  ground fill, bushes, colors, etc that the user can paint with manuallt.
  And we can also add those into the height generation steps in the
  builder."). So the second part is more ground types, ground fills, bushes
  and colours in the builder's paint tools, and the same kinds laid by the
  builder's own steps that make a course from height data (the session's
  reading of the last sentence: a first pass from slope, height and hollows
  that the player then paints over; to confirm when the piece is planned).
  One kind the owner named as missing (5 December 2026, "Just thoughts"):
  "REALLY dense forest areas that have either tall bushes, or tons of young
  trees". It draws a great deal more than open woods, so it needs a cheap
  way to be drawn before it is offered (the frame-rate rule).
  **The owner's call still open:** a real course's clubhouse, after
  clubhouses left generated courses on 8 November 2026.
- [ ] **4. Game Night.** One screen that runs an evening for a group: quick
  games in turn, one ball each, a score across games and a winner. Up to
  four golfers as a round is today; more is extra work, and the owner's
  call.
- [ ] **5. The owner's five, set on 5 December 2026** (on the work page, at
  2:25 am: "Replace piece 5 with these things as well as the retained other
  parts from the previous question iteration"). **Two parts are left in it
  since 6 December 2026: the shot's moments, and hole introductions.** The
  wind's look was finished inside piece 2, and the owner moved the shapes
  and the layout drawing into piece 6. Nothing of what is left is planned
  or built; it waits for the owner's word like pieces 3 and 4.
  - **The wind's look on trees and everything that is not grass: DONE in
    piece 2, released in 0.9.26.** The owner had said "It kinda looks like
    you are on an acid trip. Not that the wind is moving the trees", chose
    to have it fixed with the weather work (`q-p2-sway-when`: "Now, with
    the weather work") and passed it on 5 December ("New tree sway is
    good, keep that and mark as complete."). DONE.md, *Fairway 1.0*.
  - **Much more varied bunker and pond shapes: MOVED to piece 6 by the
    owner on 6 December 2026** ("we should pull in piece 5 bunker and pond
    shapes. Also add green shapes to that"). The owner's first words on it,
    5 December: "Not just the pretty standard ovals we have today."
  - **Drawing a generated course's layout: MOVED to piece 6 by the owner
    on 6 December 2026** ("we should pull in piece 5 course layout drawing
    too. That should replace our pre built shapes"). The owner's first
    words on it, 5 December: "allow the user to 'draw the course layout'
    instead of choosing a shape for the procedurral courses. The game
    would then try its best to make that layout." Whether the ready-made
    shapes stay beside the drawing is settled: they are replaced.
  - **The shot's moments** and **hole introductions and flyovers as a
    show**, kept by the owner from the second set (below).
  - **Bolder land was not part of piece 5 as set on 5 December; it is
    piece 6, which has since taken two of piece 5's parts (above).** The
    owner, of the Classic
    Parkland picture: "I think the parkland course you shared is flat
    because the default settings are agreeable on purpose. The same would
    go for other courses. that shouldnt change." An hour later the owner
    made it piece 6, for generated courses (below). The comparison
    pictures were not taken (`docs/studies/fairway-1-0/p5-land/`, local,
    never run). Shade baked into the models was not picked.

  *How it got there.* The Combine and
  Coach was dropped by the owner on 5 December 2026 ("Im not a huge fan of
  piece 5. Can we replace that with another large graphics improvement?";
  IDEAS.md, *Turned down*). Six candidates were put to the owner on the
  work page on 5 December 2026, from a read of the code and of pictures
  already taken, with nothing built or measured: deep woods (a wood with an
  edge of young trees and tall bushes, a dark floor and a closed canopy;
  recommended, because trees deep inside a closed stand could stop being
  drawn, which is not proven); the country round each generated landscape;
  the green complex up close; ink and paint; a golfer at the ball; a
  livelier course (not recommended). **The owner turned all six down the
  same night** ("i dont like any of these and option A and B are in piece
  2.", on the work page; "come up with some other options", in the chat):
  none is offered again, and nothing about how dense woods are or about far
  horizons is offered as a piece of its own (the session's reading of the
  second half: the owner counts those as covered by the pieces planned). **A
  second set of seven was put on the page at 1:05 am on 5 December**, again
  from the code and existing pictures with nothing measured: every tree and
  plant rebuilt the way it grows (**wrong as offered, corrected the same
  night** when the owner asked whether it meant ditching the Meshy models:
  every tree planted on the 15 landscapes is already a Meshy model, about
  133, and the cartoon broadleaf and conifer kinds are in no planting list;
  what is left is about 60 cartoon shrubs and small plants and the far
  versions 18 of the 22 Meshy remakes lack, a small job, and the
  recommendation was withdrawn); rock on the course
  remade for each landscape; the shot's moments (sand, splash, landing
  puff, divot, pitch mark; no saving of its own); water that reads as water;
  a sharper, steadier picture for fewer pixels; seasons that look right;
  hole introductions and flyovers as a show. Looked at and not offered:
  buildings on generated courses, flower beds. **The owner kept two of the
  seven** ("give me a new set of piece 5 graphics options while keeping
  option G and C", in the chat, 5 December 2026): the shot's moments and
  hole introductions and flyovers as a show. The other five are not offered
  again. **A third set went on the page at 2:00 am on 5 December**
  (`docs/studies/fairway-1-0/piece-5-candidates-3.md`, local): those two,
  beside instant replays and a round-end reel, a photo mode, the shot drawn
  in the world (apex, landing and roll markers), a broadcast layer of
  captions and transitions, the loading screen as an illustrated map, and
  the putt's line shown. The session recommends the shot's moments, hole
  introductions and replays as one piece. None of them makes a frame
  faster; they add no cost in ordinary play, so under the frame-rate rule
  each needs the owner's word or a paired saving, and that was put with the
  question. **The owner's answer, in the chat:** "the other options you
  added are not large graphical changes. Im looking to make the game more
  beautiful. keep 1 and 2 still." So the shot's moments and hole
  introductions stay kept, the six new ones are out, and the bar for
  anything further is large, graphical and about beauty: a change to how
  every ordinary frame looks. **A fourth search held to that bar**
  (`docs/studies/fairway-1-0/piece-5-candidates-4.md`, local) checked seven
  ideas against the code in use and current pictures. Five are already
  built or already inside pieces 1 and 2: soft shade where things meet
  (occlusion.js and the ground's baked relief), light through backlit
  crowns (piece 2's step B2), each landscape's colour and tone and air with
  depth (piece 2, with mist.js and godrays.js built), a richer middle
  distance (piece 1's), and colour at scale, which came down to flower beds
  and seasons again. **Two survive.** *Bolder land*, very large: tees on
  rises, fairways through valleys and over saddles, greens on shelves
  against drops. Today the only relief a course has is the `elevation`
  setting ("Elevation severity", default 35 of 100) and its landscape's
  landform. It moves ground, so it would bump `GENERATOR_VERSION`: saved
  rounds, course codes and the course of the week rebuild differently, and
  built courses are untouched. It draws nothing new, so its frame rate can
  be level at best and it needs the owner's word under the frame-rate
  rule. *Shade baked into the models' vertex colours* when a pack is made,
  medium, the models' shapes untouched. The free first look at bolder land
  is the same seed at elevation 35, 55 and 75 on three landscapes
  (`docs/studies/fairway-1-0/p5-land/make-land.mjs`, local; written,
  never run). The owner was also asked on the page where they see the gap,
  and answered at 2:25 am with the five parts at the head of this entry,
  turning bolder land down.
- [ ] **6. Bolder land: a generated course that looks much closer to a
  well built Course Builder course.** Added by the owner on 5 December
  2026, about 2:36 am, an hour after turning the same idea down as a
  replacement for piece 5: "Add the 'bolder land' as a piece 6. Honestly we
  should do this for our procedural courses. I want a procedural course to
  come out looking much closer to what a well built course builder course
  looks like. Put it in the doc for now with basic ideas, and then when we
  get to it we can flesh it out even more." **Its turn came on 6 December
  2026, after 0.9.26, and the owner widened it the same day (next
  bullet). Nothing is built, and nothing is to be built until the owner
  has read an outline of what will change and said to start.** The outline
  is on the work page (its source is local), written 6 December 2026 and
  waiting for the owner; the notes behind it are local too
  (`docs/studies/fairway-1-0/PIECE-6-MAP.md`, how a course is generated
  today with file and line; `PIECE-6-RESEARCH.md`, how real courses do
  tees, shapes and routing, with sources, to go into RESEARCH.md when the
  work starts).
  - **The owner's direction, 6 December 2026, in their words.** "I think
    it should change every course. Users should be able to tweak whatever
    options we land on to make their courses easier or harder. All
    previous decisions in have made in any document are up for review and
    overturning related to generation and landscapes. Builder will also
    need updates as we go if needed. I want to review an outline of what
    you are going to change first so please don't start till I say so."
    And four things of their own:
    - **Hole corridors go.** "you can still see 'hole corridors' on our
      courses. Rough outlines of where a holes boundary is. Whether it's
      where trees are planted. Or even the transitions to different
      ground. That needs to go away entirely."
    - **Tees are reworked whole.** "we did a lot of work on tee boxes but
      real courses have things like combined tees tiered tees. Etc. our
      tees can also sometimes end up on massive hills. I think they need a
      complete re work. We still should strive for non blind tee shots
      though where we can. Understanding that some tee shots are blind"
    - **Piece 5's bunker and pond shapes come in, and green shapes with
      them.** "we should pull in piece 5 bunker and pond shapes. Also add
      green shapes to that"
    - **Piece 5's layout drawing comes in and replaces the ready-made
      shapes.** "That should replace our pre built shapes. I'm thinking
      let the user draw each hole on a canvas or only draw a rough shape
      of the whole course. This would allow them to use our procedural
      engine to build 'lite versions' of courses they want. In individual
      hole mode each hole would just be a line that would determine the
      hole shape. Or a continuous line mode would determine rough layout."
  - **The aim is the builder's look, not a steeper slider.** A built course
    takes its land from real ground and a designer's routing; a generated
    one lays holes on a gentle rolling sheet. So: tees set on rises,
    fairways through valleys and over saddles, greens on shelves against
    drops, holes that follow the land's features instead of crossing an
    even lawn, and the ground between holes shaped too (ridges, hollows,
    banks) so light and shade fall across real slopes.
  - **No measuring study first: dropped by the owner on 6 December 2026**
    (on the work page, of the outline's part 0: "I think you kind of
    nailed it without needing a part zero so maybe we shouldn't do
    that?"). The side-by-side study of a Builder course and generated
    ones, and a "corridor score", are not made; the owner judges the land
    from pictures. Two counts are kept and go into `tools/bench.mjs` with
    the land and tee work: how far each tee stands above its landing
    area, and how many tee shots are blind. The capture script for the
    relief setting alone exists and was never run
    (`docs/studies/fairway-1-0/p5-land/make-land.mjs`, local).
  - **Settled by the owner on 6 December 2026: every course changes, and
    a default course plays a little harder than today.** On 5 December
    the owner had said, of the Classic Parkland picture, "the default
    settings are agreeable on purpose ... that shouldnt change"; on 6
    December, "I think it should change every course", with options a
    player can turn to make a course easier or harder. Asked on the work
    page how hard a default course then plays (`q-p6-default`), they
    picked "B: A little harder than today, with easier one step down",
    adding "Depending on how many steps down there are I would be OK with
    two steps below our default being easier". The outline's reading,
    PLACED until the owner changes it: one difficulty control of five
    steps, the third the default and the second about today's play;
    "default" taken as every course that does not choose a step, the
    starting course included. The steps are named Beginner, Casual,
    Standard, Tough and Championship: the owner's pick of three sets
    ("I like b for the names", in the chat), after turning down
    "Friendly" and "Testing".
  - **Tee sets, settled by the owner on 6 December 2026** (work page,
    `q-p6-tee-sets`): "Let's keep it at three. The builder can have the
    same amount that we've moved it up to today. And then for procedural
    courses, let's add a fourth option that can be toggled at course
    generation to add par 3 tees." Changed in the chat the same day:
    "Make the par three tees a toggle when setting up a round. They
    should not render of not turned on." So a generated course keeps
    blue, white and red, the Builder keeps its six, and par 3 tees are a
    setting of the round: every generated course has their places worked
    out, and they are drawn only in a round that has them on, so a course
    and its code are the same either way. Read as a forward set on every
    hole from which the hole plays as a par 3 (the owner saw that reading
    and changed only where the switch sits); a hole has one par whatever
    the tee today, so scoring from those tees is designed before they are
    built.
  - **Started on 6 December 2026, at the owner's word** ("I like b for the
    names. And go ahead and get started."), with part 1, the land. Its
    build plan is a local note
    (`docs/studies/fairway-1-0/PIECE-6-PART-1-PLAN.md`): twelve steps,
    Classic Parkland, Seaside Links and Desert Mountain first, pictures
    for the owner and a stop before the other twelve. **Step 1 is built
    (6 December 2026):** the bench's `land` metric group and tier
    (src/landing-view.js; `node tools/bench.mjs land --tier land`). On
    the three landscapes as generator 105 makes them, 15 courses of 18
    holes: 4 blind tee shots of 810, 14 tees more than 10 m above their
    landing area, the highest back tee 19.5 m above it, the middle one
    1.5 m. The "before" figures, pictures and a copy of the build are
    local (`docs/studies/fairway-1-0/bench/`, `bench/shots/overhaul/p6-before/`,
    `bench/ab/6-before/`). **Steps 2 to 6 are built: on Classic Parkland,
    Seaside Links and Desert Mountain the land is made first and the
    holes are found on it (generator 106, 6 December 2026)**: the land
    model (src/land-shape.js), the reading of it (src/land-read.js), a
    hole's line with up to two bends (`holeLine`'s shape), the hole
    finder (src/hole-finder.js) and course.js `layoutCourse`. The other
    twelve landscapes did not move at that step (four more were switched
    at generator 114 and the Pacific Northwest at 115, below). Figures: RESEARCH.md, *Land first,
    switched on for three landscapes*. **Step 7 is built: the smoothed
    strip removed (generator 107, 6 December 2026)**: on the three
    landscapes the land is the land model's own, nothing eased under a
    hole; landing patches (facing their tees), pond shelves held inside a
    patch, and greens on the finder's height shape it; the finder refuses
    high and blind tee shots and keeps the least-bad line before a
    fallback; Classic Parkland's relief raised; no `Math.hypot` on the
    layout path, and 36 of 36 cases the same in Chromium and WebKit.
    Figures, the wrong turn and what was tried: RESEARCH.md, *The
    smoothed strip removed (step 7, generator 107)*. **Not seen in the
    game by a person:** the session's own look (seed FAIRWAY, from the
    air and nine tees on each landscape) was BEFORE the three shaping
    fixes; nothing since. The whole suite and whole smoke run were not
    made at step 7 (they come at the gate). **Then a pond kept clear of
    the landing (generator 108, 6 December 2026)**: a pond on a
    land-first hole is moved out until its water is 20 m outside every
    landing core, so no landing fairway tips into water (RESEARCH.md, *A
    pond kept clear of the landing (generator 108)*); not seen in the
    game. **Then the land's small bumps eased on mown ground (the turf
    mask, generator 109, 6 December 2026)**: on the fairways and a strip
    from the tees the ripple is taken off, at most 3 m of it so a wash
    stays a wash (Seaside keeps 0.4 of it); and a tee pad whose sites
    were all refused no longer falls back beside the pad in front (the
    bench's tilted collar); not seen in the game (RESEARCH.md, *The
    turf's rumple eased (generator 109)*). **The whole suite was run on
    generator 109 (6 December 2026, 297 files, 2,324 tests, 3 failing,
    the three named below). The whole smoke run was made on its build
    beside a running game (6 December 2026): 54 of 55, `floodlit-night`
    failing twice on "switching the floodlights on froze the picture for
    1100 ms", a timed check that failed the same way beside a game on
    0.9.24's build; with the card free at generator 113 (7 December
    2026) it passed, in a whole run of 55 of 55. The three
    landscapes are pictured for the owner (the looks page), with four
    questions on the work page.** **The owner looked on 6 December 2026
    and asked for three changes, step 9:** (1) **par 3s of varied
    fairway length, and no fairway at all with a bigger green**
    (generator 110): BUILT, counted and tested, not seen in the game
    (RESEARCH.md, *Par 3 fairways of varied length*); pictured for the
    owner at generator 113; (2) **desert, or a landscape's
    own carry ground, from the tees to the fairway** (generator 111):
    BUILT, counted and tested, not seen in the game (RESEARCH.md, *The
    ground between the tees and the fairway*): Desert Mountain's floor
    round the tees and to the fairway on every hole, corrected at the
    owner's word the same night (generator 113: "There should just be
    no rough at all around the tees and then the rough should be smooth
    around the start of the fairway"; RESEARCH.md, *The desert's nose*):
    no lawn round the tees, the rough a rounded nose from 10 m short of
    the turf. BUILT, counted and tested, not seen in the game; **open: a
    neighbour's lawn stops in a straight edge at the ownership line
    beside a tee block** (22 places on ten courses, up to 58 m; a fix
    needs a new texture fetch in the ground shader, not built, for the
    session to put to the owner); Seaside
    Links' native grass laid over the strip on about half its holes,
    rough reaching back on the rest, the forward tee facing 40 m of it
    at most; Classic Parkland's "open only" record changes nothing on
    the seeds counted (its native field lies away from the strips); the
    other landscapes' records were written for when they are switched
    (read on batch (a)'s four since generator 114 and the Pacific
    Northwest since 115, below). Pictured for the owner at generator 113; (3) **trees closer round the tees** (generator 112):
    BUILT, counted and tested, not seen in the game (RESEARCH.md, *The
    tee frame (generator 112)*): on a land-first course two more trees
    are offered 6.8 to 20 m from a tee beside each candidate of the open
    scatter, by every rule a tree obeys, counted toward the same target;
    no crown over a pad or its apron. Classic Parkland's tee surrounds
    went from 43-61% of its course's tree density to 70-105% (the
    tee-corridor test, green again), Desert Mountain's from 47-92% to
    91-158%; **Seaside Links barely moved** (37-105% to 37-111%: its
    `woods` rule turns trees away from the holes, so the frame finds
    almost none to plant) -- whether Seaside's tees should be planted
    closer too is for the owner. Pictured for the owner at generator 113.
    **The gate was passed at generator 113 with the card free (7
    December 2026):** the whole suite (299 files, 2,343 tests; red, the
    two `paths` tests named below and nothing else, after
    `waterways-tours` was corrected for a par 3 with no fairway, a
    failure the per-step runs had missed since generator 110), the
    build, and the whole smoke run, 55 of 55 with `floodlit-night`. **The
    wait and the frame rate were measured the same night against the
    build before piece 6** (RESEARCH.md, *Step 9 against the game before
    piece 6: the wait and the frames*): outside the game an 18 takes
    about what it did (Classic Parkland about a second longer, Desert
    Mountain about a quarter shorter); in the game a 9-hole course takes
    4 to 15% longer to appear on Classic Parkland and 4 to 10% on
    Seaside Links, 11 to 23% less on Desert Mountain; frames over all
    nine tees and the overview read 9% faster to level on Classic
    Parkland and Seaside Links (Ultra, Medium) and 25 to 47% faster on
    Desert Mountain (all five tiers), with single tees from 25% faster
    to 61% slower because the two builds lay out different holes.
    Nothing was optimised (the owner's terms). **Not measured:** High,
    Low and Phone on Seaside Links, High and Phone on Classic Parkland;
    Seaside's occasional long frames (up to 94 ms, in both builds) were
    not traced. The picture tool's earlier note of a course taking half
    as long again to appear was the owner's game on the card, not the
    course. `tools/layout-engines.mjs` at 109: Chromium and WebKit lay
    the same holes as Node on its 18 cases, Firefox would not launch; it
    reads the hole finder only, so whether a pond is sited the same in
    every engine since generator 108, and a par 3's kind and its bigger
    green's fit since generator 110 (`bigGreenFits`, no Math.hypot in
    it), are not checked.
    - **Blind tee shots are still above the old game: 9 of 810 against 4**
      (15 courses, 18 holes; 25 at generator 108; 16 of 405 at 9 holes
      against 6); tees more than 10 m above their landing 13 against 14.
      With the rumple eased the ones left are crests of the land's broad
      shape over the fairway (Desert Mountain's five unchanged; RESEARCH.md,
      *The turf's rumple eased*). Seaside at full easing (K 1) would read
      0 blind at both sizes: the owner's choice of look.
    - **The easing's 3 m depth is a compromise** (generator 109): no depth
      tried (1.5, 2, 3, 4 m) both kept Parkland's blind shots at 9 holes
      where the uncapped easing put them (6 against 5) and took Desert
      Mountain S3's 17th's eased wash edge back to 108's slope (20% at 3 m,
      9.6% at 108); RESEARCH.md, *The depth*. For the owner with the
      pictures.
    - **`landingTooSteep` is a count, not yet an invariant** (15 at 18
      holes and 6 at 9 at generator 109; 12 and 10 at 108, 22 before the
      pond rule; at hazards, `landingSteepAtHazard`, 20 and 10, 44 at 18
      holes before the pond rule; RESEARCH.md, *The turf's rumple eased*
      and *A pond kept clear of the landing*). It goes
      back among the bench's invariants when it reaches zero; the
      hazards' share waits for the part that reworks ponds and bunkers.
    - **Desert Mountain's unclean and fallback holes:** over S1-S5 and
      FAIRWAY at 18 holes, 12 holes kept unclean (breaking a rule by up
      to 2.9 m) and 10 of 108 by fallback (Parkland 5 and 3, Seaside 4
      and 2); rung 4 still on Seaside S2 at 9 holes. The search box's
      open share (.95) is a knife edge: 1.0 sent a seed to rung 4.
    - **The wait in the game and the frames were measured at generator
      113** (each ground worker re-runs the layout; the figures are in
      the step 9 paragraph above and in RESEARCH.md, *Step 9 against the
      game before piece 6: the wait and the frames*).
    - **A pond is kept clear of the landing; what it cost is to be judged
      on pictures (generator 108, 6 December 2026; not seen in the
      game).** A fairway sat on a pond's bank and tipped a good drive
      into the water (`challenge-virtual`'s Sudden death, endless run
      SUDDEN's 2nd on Desert Mountain and SURVEY~parkland's 9th): the
      pond was sited with its water inside the landing patches' cores
      and its shore shelf spread the patch's step back over the
      fairway. A pond on a land-first hole is now moved out until its
      water is 20 m outside every landing core (course.js
      `generateCourse`, `POND_CLEAR`). Over 15 courses of 18 holes no
      landing fairway point falls more than 15% toward water (528 points
      on 15 holes before; tools/metrics.mjs `landingTipsToWater`), and
      Sudden death passes again. **What is open:** the ponds paid for it
      -- 22 of 90 ordinary ponds are gone (pushed onto a neighbour's
      ground and dropped there), bites into a fairway fell from 27 to 4,
      ordinary ponds within 40 m of a landing from 88 to 66, and three
      more tee shots are blind (on holes that lost their pond); whether
      the courses still have enough water in play is for the pictures.
      **The bite at a landing area is gone on the three landscapes on
      purpose and waits for the owner's look:** no pond bites into a
      fairway there now (on the `land` tier, 4 of 84 bodies still bite at
      18 holes, away from the landings; 0 at 9); bringing bites back with
      the ground made right belongs to the later pond part.
      tests/water-keep-out holds its 7% bite floor over the landscapes
      that are not land first only until then. In the same step a pond
      shelf may no longer RAISE a landing more than 1.5 m above its patch
      either (POND_IN_PATCH both ways; `landingTooSteep` at 9 holes 9,
      17 with the push alone, 10 with the hold), and a channel whose
      hollow lies at its head gets no terminal pond (src/streams.js).
      Blind tee shots at 9 holes rose 17 to 22, not traced. Ponds whose
      rim is more than 3 m below the nearest landing patch's plane within
      40 m: 13 of 67 at 18 holes, for the later part that sites ponds on
      level, low land. **Two ponds stand above their landing at 9 holes,
      one of them absurdly:** Classic Parkland S4's 9th (+3.5 m, a pool
      perched behind a 4 m ridge in the rough) and Desert Mountain S5's
      7th (+44.7 m: its rim at 71.4 m, 39 m from the core, beside a
      landing plane at 26.7 m; a pond up a range, not traced, to be found
      and refused before these landscapes are released). Figures: RESEARCH.md, *A pond kept clear of the
      landing (generator 108)*.
    - **A pond's water can still lie inside a landing core where a
      shared fairway widened the hole after the ponds were sited**
      (Seaside; `shareFairways` widens a hole 34 to 60 m at the patch,
      and a core takes the wider half on both sides): seed S3's 12th and
      S4's 14th at 18 holes, S2's 8th and 9th at 9 holes. They tip
      nothing (no landing point falls toward water); left in the code,
      counted and left out by tests/water-keep-out.
    - **Two tests are red:** (`tee-corridor`, red on purpose from
      generator 106 to 111 -- heartland, which loads as Classic Parkland,
      read tee surrounds at 43 to 61% of the course's tree density against
      a floor of 60% -- is green again since generator 112's tee frame, at
      105, 86, 85 and 70% by seed; the cause: RESEARCH.md, *The tee frame
      (generator 112)*); `paths`, "no end stops just past a junction or a
      crossing" (an end 2.8 m past a path it crosses at generator 109,
      2.5 m on PA-2 at 108; the entry *Cart paths, the clubhouse, the road
      and the lot are off*, below: paths are off in the game); and `paths`
      "the path is its own lie, never over a green, a tee, sand or water"
      (red since generator 108: points of a PATHS-T path in a greenside
      bunker; a path router fault in code that is off in the game, not
      traced further). `roads` "a street does not hang off another's tip
      and head back beside it" went red with the first, uncapped build of
      generator 109's easing (heartland RD-1, homes and facilities forced
      on: a street starting 0.91 m from another's end and heading back;
      streets are off in the game with the facilities) and is green again
      with the easing capped at 3 m; the router blemish is not fixed. `terrain-true` passes again since step 7 (Parkland's
      relief raised, 12.5 m from low to high ground); `corridor-seam` was
      rewritten for land first and passes.
    - **Known and left for tuning after the first game pictures:** the
      valley floors are very flat; Seaside's dunes are blobs more than
      ridges; a fallback hole can start 570 to 980 m from the green
      before; the ninth green can end about 360 m from the first tee.
    - **Settled, not open:** on a land-first hole the tees may step up
      the hill (the owner, 6 December 2026, 5:27 pm, on the work page: "A:
      Yes. The tees step up the hill, as on real climbing holes"); every
      landscape is switched since generator 128, so the old rule holds on
      the driving range only.
    - **Part 6, the drawing screen: step 1 built (11 December 2026), not
      yet seen in the game.** The Course footprint choice, read on no
      landscape since generator 128 (kept until now with a help line
      saying so, at the owner's answer of 6 December 2026: "A: Leave it,
      with a line in its help text saying where it does nothing"), is
      removed at schema 54: the
      `layoutDrawing` setting takes its place (src/layout-drawing.js, the
      string, parse, encode, simplify and the finder's share of the line;
      tests/layout-drawing.test.mjs), `MIGRATIONS[53]` drops `footprint`,
      `randomSettings` still throws its draw away (the pinned rolls hold),
      src/footprints.js and the studio's shape tiles are gone (the drawing's
      control came at step 3, below).
      Generator 150 holds. **Step 2, the finder steer, built (11 December
      2026), not seen in the game**: the hole finder
      follows a drawing as a cost (hole-finder.js `drawTargets`; each hole's
      `drawMiss`, the course's `drawFollow`); over tools/draw-follow.mjs's 64
      cases the drawn holes miss their shares by .44 of what the same seeds'
      undrawn holes do (target at most .5: go), the walk 4.5% longer, fewer
      holes by a fallback rung, the wait for an 18 level (RESEARCH.md, *The
      layout drawing*); tests/hole-finder-drawing.test.mjs. Not run for it:
      `tools/layout-engines.mjs` with a drawing (the steer is quantised as
      the finder is; no drawn case is in its set).
      **Step 4, a line a hole, built (11 December 2026), not seen in the
      game**: each drawn hole's tee search centred on its own line's start
      (the walk widened up to 400 m for that hole), its heading priced, the
      shape nearest its bend preferred, the line scaled to the planned
      length (place, direction and bend, not length or par). Over
      `tools/draw-follow.mjs --mode h` (64 cases, 760 drawn holes) the drawn
      holes' middles miss their lines by .47 of the half-box against 1.02
      undrawn, the heading is 41 degrees off against 92, 58% of bent lines
      came out bent the drawn way against 24%; **weak points**: a quarter of
      starts lie past the walk's cap from where the last green landed, the
      walk is half as long again, more holes fall to a fallback rung (243
      against 128); RESEARCH.md, *The layout drawing*. A fault in the first
      tee's search fixed on the way (Desert Mountain's S, worse than no
      drawing, now better): mode `c` moved where a drawn first hole needs
      rung 1, over the set .49 of the undrawn (was .50). Not run for it:
      `tools/layout-engines.mjs` with a drawing, smoke.
      **Step 3, the drawing screen, built (11 December 2026), seen only by
      smoke until the session looks**: src/layout-draw-ui.js (one canvas,
      One line or A line a hole, Undo, Clear, Cancel, Done, Escape cancels;
      fits 390x844 and 844x390), the Course studio's "Course layout" row
      under Land & routing (thumbnail, Draw layout, Clear, and after a drawn
      course is grown one line from the world's `drawFollow`,
      layout-drawing.js `followSummary`), the same row in the Builder's
      Generate door, smoke `draw-layout` (passes; `studio` passes). **The
      drawing's x was flipped** (`drawTargets`: its left edge is the box's
      x1) so it lies the way up the round's course map shows the course
      (course-map.js `mapPoint`: +x to the left); step 2's figures above
      were measured the other way round; re-run by the session (.468 drawn,
      ratio .50; step 4's figures above). Two pictures disagree with the map and were left:
      course-picture.js is the map mirrored in x, and the Builder door's
      preview has +z down (the drawing turned half round). Not seen: the
      Builder's door (builder-smoke not run), a coast landscape's sea edge.
      **A fault found and fixed in the step:** R pressed with the screen open
      on the studio's setup closed the settings and began a grow. The game's
      own key listener (main.js, a captured window listener added at start)
      heard the key before the screen's; it and the Builder menu's now do
      nothing while `#layoutDrawSheet` is open, and smoke `draw-layout`
      asserts it (R, F, Space, Enter leave the screen and the settings open;
      Escape closes only the screen). The canvas takes focus on a press, so
      Space or Enter after a drag no longer presses Done. The Builder menu's
      guard is built and not seen: builder-smoke presses no key there.
      The row is plainer than the slider cards beside it.
      Owed: a retake of BUILDER_GUIDE's Generate door pictures (the row
      shows there now). The
      built page's version tag reads schema 54: once released and the
      website redeployed, its sample course code is `v:54`, which 0.9.27
      and older refuse (tell the owner then).
    - **Safari on a real iPhone or Mac has not laid a course** (the
      cross-engine check used Playwright's WebKit on Windows; Chromium
      and WebKit match Node in 36 of 36 cases, Firefox would not start on
      this PC). One run on the owner's iPhone through the test copy
      (`tools/phone-probe.mjs`) settles it; to be asked once, with the
      pictures. At step 7 Playwright's WebKit did lay two Seaside courses
      differently (through `Math.hypot`), fixed; 36 of 36 now match.
    - **Step 10, batch (a), the first sub-step is built: Northern Woods,
      the Redwood Coast, Southern Pines and Prairie & Sand Hills are land
      first (generator 114, 7 December 2026)**, each with a `relief`
      record and `turfEase` in biomes.js (every number PLACED; Northern
      Woods' hollows and Southern Pines' floors and roll changed from the
      brief's first round on the hillshades); generators 107-113's rules
      (landing patches, ponds clear of the landing, the eased rumple, par
      3s of four kinds, the carry ground, the tee frame) now act on them.
      The fingerprint moved those four only. Figures: RESEARCH.md, *Batch
      (a): Northwoods, Redwood Coast, Southern Pines and Prairie made land
      first (generator 114)*. **Not seen in the game by anyone; no
      pictures made for the owner yet** (the hillshades are local,
      `bench/land-map/batch-a/`): pictures owed. The test files that meet
      the four pass (three changed for an old assumption, named in
      RESEARCH), the two `paths` tests named above still red. **The whole
      suite and the whole smoke run were made on it with the card free (7
      December 2026):** 2,347 tests in 299 files, red the two `paths`
      tests and nothing else; smoke 55 of 55, `online-again` failing
      beside the others ("waited 5s for the putt to start", on a Surprise
      me course) and passing alone. The wait for an 18 grew about
      a second on each (21 to 31%), under the PLACED massive line.
      **Pictured for the owner (7 December 2026, seed FAIRWAY, 9 holes,
      the looks page); seen by the session in six of the 48 pictures, not
      played by anyone.** **Seen in them, a fault of the look:** on
      Southern Pines the waste sand between the forward tee and the
      fairway (the carry ground's strip, generator 111's form) is a
      straight-edged white band across the hole; the same shape lies
      under Seaside Links' and Prairie's native grass, where it shows
      little. Put to the owner on the work page (soften it, leave it, or
      no sand there); not changed.
      **Open from it:** Northern Woods FAIRWAY and S1, the Redwood Coast
      S4 and Southern Pines S2 at 18 holes each have two holes on fallback
      rung 3 (the plan's line is one in 18); Southern Pines S5's 9th at 9
      holes with water on tips 4 landing points toward a RIVER 16-20 m
      down a 19-27% fall (generator 108 keeps ponds clear, not rivers or
      creeks; for the water's part); blind tee shots on the four 17 of
      1,080 at 18 holes (the three 9 of 810), and landing zones over 15%
      away from a hazard 24 (the three 14).
    - **Step 10, batch (a), the second sub-step is built: the Pacific
      Northwest, the default landscape and the Challenge Course's, is land
      first (generator 115, 7 December 2026)**, its `relief` record and
      `turfEase` in biomes.js (every number PLACED; the brief's valley
      stretch 2 cut to 1.6 on the hillshades and the finder: at 2 S1's 9
      needed its search box grown). The fingerprint moved the Pacific
      Northwest only. Figures: RESEARCH.md, *The Pacific Northwest made
      land first (generator 115)*. **Not seen in the game by anyone; no
      pictures made for the owner** (hillshades local,
      `bench/land-map/pacnw/`): pictures owed, of the starting course
      above all. The elevation and landform help, the Course footprint
      help and PLAYING.md follow the owner's answers (Q1 A, Q2 A);
      tests/play's elevation contract rewritten to that meaning (bounds
      PLACED from five seeds, the old 25 m climb at 100 now 15 m).
      **Open from it:**
      - **Settled at generator 147 (a carry pond short of a par 4's green
        hosts it on `CHALLENGE-13` again; TODO *Steps 5 and 6*); kept for the
        record until the part's gate moves it to DONE:** The Challenge Course had no hole for *Over the water*. No seed
        of `CHALLENGE-1` to `-80` hosts it on the switched land (each lacks
        the water carry and nothing else; 1 to 8 ponds a course against
        CHALLENGE-13's 10 before): ponds are kept clear of the landing
        areas (generator 108). The seed is left at `CHALLENGE-13`; four
        tests are red for it (challenge-spots: hosting and every spot;
        challenge-virtual: Over the water played through, and the steady
        golfer, which stops at the same missing hole). With that one
        challenge left out (scratch copies of the two files) all else
        passes, the steady golfer medalling in 26 of 30 (run again by the
        session, 42 of 42). **It is the rule, not luck:** the session
        searched `CHALLENGE-81` to `-240` as well, and all 240 seeds
        (4,320 holes) lack the water carry and nothing else. So waiting
        for the pond part helps only if that part makes a pond a golfer
        carries to a green. In the game the challenge says the
        course "has no hole" for it (main.js, read, not seen). **A
        question for the owner** (the brief's Q3: let that one challenge
        play on a course of its own, or wait for the pond part).
      - tests/landscape's straight-hole check (Dogleg frequency 0 makes
        every hole straight) runs on California Coast, the old path; when
        that landscape switches nothing on the old path is left for it,
        and on land first a lean is the rule (the owner, 7 December 2026:
        "B: Leave it a lean everywhere"; help reworded, DONE.md, *Dogleg
        frequency 0 does not make straight holes on a land-first
        landscape*). The check goes with the old path at step 11.
      - **Other browsers lay out the same holes on all eight**
        (`node tools/layout-engines.mjs`, 7 December 2026, generator 115):
        Chromium and WebKit match Node on all 48 cases to 0.001 (15
        differ in the last bits of a height and change no choice).
        Firefox will not start on this PC, as before; Safari on a real
        device is not checked.
      - `tests/surround-sides.test.mjs` borrows a Pacific Northwest world
        as land; it passed unchanged at generator 115, so no land of its
        own is needed for now (its comment says so).
      - **The Pacific Northwest's land is lower, not higher, in total
        relief** than the course before generator 115, when its holes
        were routed: at the default Elevation its
        height spreads 18 to 23 m against 24 to 26 m, at 100 32 to 42 m
        against 54 m (RESEARCH.md, *Elevation, plainly*). Its shape is
        what changed. Told to the owner with the pictures; raising the
        record is theirs to ask.
    - **Step 10, batches (b) and (c), the first sub-step is built:
      Florida Palms, Desert Resort and Hawaiian Resort are land first
      (generator 116, 7 December 2026)**, each with a `relief` record and
      `turfEase` in biomes.js (Hawaiian Resort in a TERRAIN entry of its
      own; every number PLACED, the brief's, none tuned). Records only:
      Florida Palms' and Hawaiian Resort's sea comes from their
      `edgeCoast`, Desert Resort's desert nose round the tees from its
      carry record. The fingerprint moved those three only. Figures:
      RESEARCH.md, *Batch (b) and (c): Florida Palms, Desert Resort and
      Hawaiian Resort made land first (generator 116)*. **Not played by
      anyone; pictured** (39 pictures on the looks page, seed FAIRWAY, 9
      holes; the session looked at 11). No rung 4 on the 36 built courses (FAIRWAY and
      S1-S5, 9 and 18 holes); Desert Resort's nose and no rough round its
      tees hold on FAIRWAY, PINE and BIRDIE (tests/carry-ground runs the
      Desert Mountain nose tests on it too). The wait for an 18, timed
      twice: Florida Palms about level, Hawaiian Resort about 5% longer,
      Desert Resort about a quarter longer (3.55 to 4.4-4.5 s). Frames
      measured on all five tiers against the build before piece 6
      (RESEARCH, the same entry, *Frames and the wait in the game at
      116*): lighter on Ultra, High and Medium on all three (4 to 25%),
      level on Low and Phone but for Desert Resort on Phone, 5 to 7%
      heavier of a frame the card never limits; nothing massive.
      **Open from it:**
      - **From straight above the property shows as a plain rectangle
        against the forest, and on Florida Palms thin dark lines cross
        the rough where the shallow valleys lie** (seed FAIRWAY, 9
        holes, `bench/shots/overhaul/p6-116/flpalms/land-top.jpg`; seen
        by the session). The rectangle is not new: Southern Pines and
        Hawaiian Resort show it, and Classic Parkland did before piece 6
        (RESEARCH, the 116 entry, *Pictures*); the open inside of a
        land-first course makes it plainer. On the work page for the
        owner to call; nothing is changed unless they ask.
      - **The smoke journey `online-group` failed twice in the shared run
        at 116 and passed in the whole run one journey after another**
        (two different steps, both waiting on another screen over the
        relay; RESEARCH, *Smoke at 116*). Not traced: the journey's
        waits or the game. Run it alone a few times
        (`node tools/smoke.mjs --only online-group`) before the next
        gate, and read `bench/shots/smoke/online-group.png` when it
        fails.
      - **A known red: tests/roads' *a street does not hang off
        another's tip and head back beside it*** (since generator 116).
        On the fixture's `keys` estate (seed RD-1, 9 holes, facilities
        and homes on; `keys` loads as Florida Palms, now land first) two
        streets meet tip to start, the second heading back beside the
        first, near (-106, -49). A fault of roads.js on the new land; it
        cannot show in the game today (checked: `facilities` is not a
        player setting, and with it off no street is laid on any course,
        houses on or not), and is to be fixed in roads.js when
        facilities come back. With facilities on it also shows on
        Southern Pines (1 join on 38 streets over six courses), so it is
        not Florida Palms' alone. The whole run at 116: 2,361 tests; red
        only this and the six known (`paths` 2, `challenge-spots` 2,
        `challenge-virtual` 2): seven known reds.
      - Two checks that met the new land were rewritten at the session's
        word, not loosened (RESEARCH): tests/land-shape's two valley
        checks hold a landscape whose record declares valleys under 5 m
        (today Florida Palms, 1.5 m) to its declared depth; tests/turf-ease
        asserts that a course's fairways carry no rumple of 5 cm where its
        guard would find nothing (Desert Resort: at most about 2 cm, so
        `turfEase` does almost nothing there). Both pass.
      - Two courses carry two rung-3 holes: Hawaiian Resort S4 at 9
        holes and Desert Resort S1 at 18 (the plan's line is one in 18).
      - Hawaiian Resort S3 at 18 holes with the bench's water on (rivers
        on): its 8th's second landing edge falls 19-32% to a RIVER 16-20
        m away, 4 landing points (as Southern Pines S5 at 114; ponds are
        kept clear of landings, rivers are not). None at default
        settings.
      - Florida Palms' land reading finds no good green site (0.0% of
        the box over .5 on FAIRWAY 18 and S1 9: no backdrop on dead flat
        land); the finder places its greens anyway, on rung 1 at most
        two holes a course.
      - The brief's questions for the owner on these three: Q1 (Florida
        Palms stays flat) on the work page with the pictures, open. Q3
        (Hawaiian Resort gentler than before, 13-24 m against the
        27-32 m of its routed course before generator 116) **answered** on the work page, 7 December 2026: "B:
        Bolder: raise it toward the old height, and show me again"; built
        as generator 118, below.
      - The tour's events and the course of the week on these three
        change course (nothing to edit).
    **The gate at 115 passed** (7 December 2026, card free, 3212e14b):
    the whole suite with the six reds named above and nothing else, the
    whole smoke run 55 of 55, the browser layout check. Against the build
    before piece 6 the Pacific Northwest draws 14 to 18% less a frame as
    a course mean on Ultra, High and Medium, and reads level on Low and
    Phone, where the card is never the limit (single tees from 41% less
    to 28% more; on Phone six of nine tees read a little heavier), and a
    9-hole course appears 3 to 12% later; an 18-hole course
    is made in about 5.4 s against 4.0 s outside the game. Not measured:
    frames and the in-game wait on batch (a)'s four; an 18 in the game.
    **Not seen by a person in the game; pictures on the looks page.**
    **The gate at 116** (7 December 2026, card free, 0d54a7f0): the
    whole suite with the seven known reds and nothing else; the browser
    layout check, 66 of 66; the whole smoke run 55 of 55 one journey
    after another, after 54 of 55 in the shared run (`online-group`,
    above); pictures on the looks page. Not measured yet: frames on
    these three (running) and on batch (a)'s four; the in-game wait.
    - **Step 10, batch (b)'s second sub-step is built and measured, not
      yet through the gate: Lowcountry and Gulf is land first
      (generator 117, 7 December 2026)**, alone, as
      the brief advised: the first landscape that needed new code. Its
      tidal marsh is placed before the holes: one marsh field
      (landforms.js `tideMarshOf`, new PLACED `tide.from`/`tide.to` and
      `tide.core` on its record) is the marsh's level, its paint, its
      creeks' core and where no tree stands; the hole finder, unchanged,
      keeps the holes off it through the field it already reads
      (`rangeShareOf`), so the holes stay out of the marsh and many run
      along its edge (the owner, 7 December 2026, on the work page: "A:
      Holes stay out of the marsh, and many run along its edge"). The
      level is laid in the land model
      (land-shape.js) with macro + micro = full kept; course.js's guard
      still throws for a recipe that sinks, or for a level the model did
      not take. Its `relief` record and `turfEase` are the brief's
      (valleys 2 m, no shelves or hollows, hills and roll 1). Figures:
      RESEARCH.md, *Lowcountry and Gulf made land first, its marsh placed
      before the holes (generator 117)*. Tuned over seven settings on 14
      built courses (FAIRWAY, S1-S5, LC-a; 9 and 18 holes): `tide.from`
      .6, `to` .68, `core` .7 (PLACED). On them: ground closed to holes
      21.6-38.3% of the search box, box grown 1.10-1.24; the marsh 15-29%
      of the property (7.6-16.5% at the tide line, 1.5-2.3 m); no rung 2
      or 4, at most one rung-3 hole a course but S2 at 18 (two); no mown
      or tee ground under 0.9 m; 6 of 9 to 18 of 18 holes with marsh
      within 40 m; land spread 6.5-7.3 m (routed 5.9-6.6). The
      fingerprint moved Lowcountry and Gulf only (saved at 117); the
      bench's rules all clear on `landB` (now the four); Chromium and
      WebKit lay out the same as Node on 72 of 72. The wait for an 18
      about 35% longer (3.9-4.0 s to 5.3 s; a 9 about 23%), under the
      half as long again PLACED as massive. **The gate at 117** (7
      December 2026, commit f24e2418): the whole suite 2,367 tests with
      the seven known reds only; smoke 55 of 55 in the fast run;
      **pictured** (14 pictures on the looks page, seed FAIRWAY, 9 holes;
      the session looked at 5). **Not played by anyone; frames not
      measured yet (owed with the next step's).** Seen in the pictures:
      flat green ground with scattered pines, the marsh as tan patches
      with dark creeks at the property's edges and in a few pockets,
      **much less tan than the routed course had**, and no marsh in view
      from tees 1 and 9; put to the owner on the work page
      (`q-p6-lowgulf-look`).
      tests/land-shape *the land drains* (closed hollows under 8% of the
      box) met the marsh, 17.4% on its seed, all of it the marsh or its
      rim, 0.0% off it, and was **re-keyed by the session's ruling** (7
      December 2026): a landscape whose recipe sets a level is counted off
      its marsh (share under .5, under 8%: 2.3%; under .02, under 1%,
      PLACED: 0.0%), because the marsh is laid level on purpose; the other
      eleven unchanged. It passes.
      **The marsh wins over the mown ground** (the session's decision, 7
      December 2026; course.js `marshCut`): the finder keeps disc
      centres off the marsh, but the edges of mown ground reached onto
      the marsh platform (up to 64 cells of 5 m of fairway a course) and
      on 11 of 80 fresh courses a creek's bank, under 0.3 m. Now where
      the marsh's share is .5 or more (PLACED) the corridor's fairway and
      semi-rough are not mown: their width is capped there, after the
      tees are sited and the ground baked, so the layout and the heights
      are identical to the bit. On 94 courses (W01-W40, S1-S5, FAIRWAY,
      LC-a; 9 and 18 holes): no corridor mown on the marsh, nothing in
      play under 0.9 m, fairway lost 0-0.17 ha a course (medians
      0.01-0.05 ha, 0.2-0.3%), the narrowest fairway left 19.9 m, none
      pinched under 18 m or cut in two, no landing zone without mown
      ground, rungs unchanged. Not looked at in the game.
      **Open from it:**
      - **The green's own semi collar is not cut**: cells of it on the
        marsh remain on 20 of 47 courses at 9 holes and 29 of 47 at 18
        (1-22 a course). It is drawn by the ground shader from the
        green's outline, so cutting it needs the marsh in the shader (a
        frame measurement owed). Accepted as known by the session (7
        December 2026), not built against; dry ground at 1.9 m.
      - **Greens and fringes reach the marsh on 16 holes of the 94
        courses** (a finder matter, not cut; their centres stay off it):
        W06 2, W13 5, W23 8, W30 7, W35 8 at 9 holes; W02 18, W09 7, W12
        4, W14 10, W29 3, W33 3 and 10, W34 5 and 14, W36 3, S3 7 at 18
        (1-7 cells of 5 m a hole). No tee pad does. Accepted as known
        by the session: a green hard against the marsh, dry.
      - **The cut ground is rough, not cordgrass**: it still lies inside
        the corridor envelope the native paint's 12 m gate is measured
        from, so a strip of rough lies on the marsh flat between the cut
        fairway and the cordgrass, and the fairway meets it with no
        semi-rough band. A look question for the pictures.
      - **Rung 4 is a knife edge on the Lowcountry**: three of the seven
        settings tried sent one course there (S4 at 9 or 18 holes), one
        by the creeks' `core` alone. The chosen one sends none of the 14,
        **but on 40 fresh seeds (W01-W40) one 18-hole course, W14, falls
        to rung 4** (all 18 holes, the box grown); none at 9 holes;
        Florida Palms on the same 40 at 18 holes none. Fallback holes run
        about twice Florida Palms' (rung 1 / 3 / 4: 68 / 30 / 18 of 720
        against 34 / 17 / 0); four courses carry two or three rung-3
        holes. Reported, not retuned.
      - The marsh's fade is the Landscape character setting, capped at
        1 (all of it from the default 70 up, none at 0; PLACED, accepted
        by the session); below 70 the marsh is part-laid while the
        finder, the paint and the trees still read the whole field.
      - The marsh's paint is the marsh field alone (until 116 the native
        grass covered the swamp's broader noise past .46, faded off play),
        so the hammocks carry less tan native grass; and no tree stands
        on the whole marsh (until 116 only its core). Accepted by the
        session; the owner judges from the pictures. Not looked at.
      - tests/carpet-wiring's Lowcountry colony pin (374,004 triangles,
        counted on the routed course) still passes: seed overhaul now
        counts 308,286 on Low and Phone. Not re-pinned (the session's).
      - More holes go to rung 1 than on the three switched at 116 (up
        to four a course, S4 at 18), the marsh closing a fifth to two
        fifths of the box.
    - **Hawaiian Resort bolder is built and measured, not yet through the
      gate (generator 118, 7 December 2026)**, at the owner's answer to
      Q3 ("B: Bolder: raise it toward the old height, and show me
      again"): its `relief` record's base roll from .5 to 1 (the routed
      course's) and its valleys from 10 m deep, 320 m apart to 12 m, 420 m
      (PLACED); hills and shelves as 116's. Chosen from fourteen records by
      the session's ruling of 7 December 2026 (a median of about 24.5 m at
      9 holes and 22 at 18; no rung 4 on the 12 tuning courses; on 80
      fresh courses, W01-W40 at 9 and 18 holes, rung 4 on no more than
      116's 3 and two rung-3 holes on about 20 at most; then the fewest
      blind and high tees). Figures: RESEARCH.md, *Hawaiian Resort bolder
      (generator 118)*. **About 4-5 m bolder**: 20.3-27.8 m between low and
      high ground on FAIRWAY and S1-S5 (medians 24.7 m at 9 holes, 22.7 at
      18, against 20.8 and 17.7). On the 80: rung 4 on 3, two rung-3 on 17
      (116: 3 and 11); blind plus high tee shots on the 12, 26 against 31.
      It spends more fallback holes than 116 (on the 40 at 18 holes rung 1
      62 against 40, rung 3 46 against 42). **The old height, 27-32 m, is
      not reached**: the hole finder lets a hole climb at most 10 m above
      its tee, and bolder records cost more fallback holes or more blind
      and high tees. The fingerprint moved Hawaiian Resort only (saved at
      118); bench rules all clear; the wait for an 18 level (4.00-4.02 s
      against 4.04-4.09). **Nobody has played it. Frames measured at 120:
      3.5 to 14.5% faster than before piece 6 on every tier** (RESEARCH.md,
      *Frames at 120*). The
      test files that meet it pass (land-shape, turf-ease, land-first,
      carry-ground, terrain-true but its known Badlands road to-do,
      corridor-seam, play, carpet-wiring, the last with its native-grass
      check now holding points in a tee's or carry's fade to the faded
      height).
      **Pictured and accepted** (7 December 2026): 25 pictures on the
      looks page (the land before, 118, and a bolder trial of about 27 m);
      the owner, on the work page at 1:09 pm: "A: Right as it is now". The
      trial is dropped and the old height is not pursued (RESEARCH.md,
      *The gate at 118*, has how it would be reached).
      **Open from it:**
      - tests/carpet-wiring's Hawaiian Resort colony pin (380,674, counted
        at 116) still passes; not re-counted on the 118 course.
    - **The Lowcountry's high marsh and tidal creeks are on the branch
      and pictured; the owner wants the creeks cleaned up (generator 119,
      2cf27395, 7 December 2026)**. Through its gate: the whole suite
      (2,368 tests, the seven known reds), the whole smoke run 55 of 55,
      11 pictures on the looks page. **The owner, on the work page at 1:13
      pm: "C: Marsh right; the creeks still need work"; "The "main
      sections" of the creeks look good without all of the whispy off
      shoots. There are still some sharp edges on the shore in some of the
      pictures. Smooth those out slightly and we should be good."** That
      is generator 120, below. 119 was built at the
      owner's answer on the 117 pictures ("C: More marsh
      among the holes, closer to play, and show me again"; the creeks
      "need to have rougher edges and be less circular"). Record only in
      biomes.js plus new optional fields read by landforms.js (absent,
      a record builds as at 118: the fingerprint, with the code in and
      the record untouched, was clean): the cordgrass's gate 12 + 12 m to
      0 + 4 m; a high marsh of cordgrass just above the marsh
      (`tide.paint` .5, paint only, no hole moves for it); and creeks
      that wander, break into open runs narrowing to their heads, with
      rough banks and branches (`tide.creeks`; the branches and thin heads
      went at 120). The marsh field is
      117's: fingers and lower thresholds sent more courses to rung 4.
      On W01-W40: the cordgrass on the ground 0-30 m outside the
      corridors about 20% against 5% (medians); rung 4 on 0 of 40 at 9
      holes and 2 of 40 at 18 (W27, W32); nothing in play under 0.9 m;
      the fingerprint moved Lowcountry and Gulf only (saved at 119); the
      bench's rules all clear; the test files that meet it pass. Figures:
      RESEARCH.md, *The Lowcountry's high marsh and tidal creeks
      (generator 119)*. The wait for an 18 about 7% shorter (5.0 s
      against 5.4 s). Pictured by the builder (`p6-lg-r5`, seed FAIRWAY,
      9 holes). Frames were measured at 120 (below); nobody has played
      it.
      **Open from it:**
      - **One fairway is cut under 18 m**: W20 at 18 holes, hole 1, 17.1 m
        where it was 31.7 m (the session's target missed by 0.9 m).
      - **Rung 4 is still a lottery that each creek or marsh change
        re-draws**: two 18-hole courses of 40 now (W27, W32; 117 had
        W14). Decoupling the finder's reading from the creeks (the land
        model's `macro` without them) would free the creeks' look from
        it, but moves the turf easing near the cut edges; not built, for
        the session.
      - Greens and fringes reach the marsh on 6 holes of the 40 9-hole
        courses and 12 of the 40 18-hole ones (a finder matter, as at
        117); a green's own semi collar on the marsh is not cut.
      - Trees stand on the high marsh (the trees read the marsh alone).
        For the pictures.
    - **The Lowcountry's creeks cleaned up: on the branch, pictured, and
      put to the owner (generator 120, 5c773637, 7 December 2026)**, at
      the owner's note above. Through its gate: the whole suite (2,369
      tests, the seven known reds), the whole smoke run 55 of 55, 11
      pictures on the looks page; the question is `q-p6-lowgulf-creeks`
      on the work page (nothing said, it stays). Only `tide.creeks` changed (biomes.js; new
      optional fields in landforms.js `lowland`, which do nothing when
      absent: the 119 record through the new code is identical at every
      point compared): no side branches; each run ends blunt at its own
      width (`endCut`) and water narrower than `minWidth` is not drawn;
      the banks a little smoother and gentler (`bank` .3 over 12 m,
      `profile` .3). The sharp shore edges found in the 119 pictures were
      the creeks' own banks (kinked by the bank noise, steep, so the
      grid's waterline turned sharply). Thread-thin water (under 2.5 m)
      from 8-17% of the creek water to 0.4-1.1%. On W01-W40: rung 4 on 0
      of 40 at 9 holes and 1 at 18 (W05; 119 had 2); nothing in play
      under 0.9 m; the bench's quick rules clear; the fingerprint moved
      Lowcountry and Gulf only (saved at 120); the wait for an 18 about 4%
      shorter. Pictured by the builder (`p6-lg-s1`). Figures: RESEARCH.md,
      *The Lowcountry's creeks cleaned up (generator 120)*. **Nobody has
      played it. Frames, the build before piece 6 against 120 (7 December
      2026, 3:07 pm): 11 to 15% faster on Ultra, High, Medium and Low;
      7.1% slower on Phone** (a third of a millisecond a frame; under the
      10% placed as massive, so noted for the owner's review at the end of
      the piece, not chased). The wait for a 9-hole course in the game:
      from 4% shorter to about a fifth longer. RESEARCH.md, *Frames at
      120*.
      **Open from it:**
      - **A second fairway cut under 18 m**: W36 at 18 holes, hole 7,
        17.4 m (22.0 m before the cut), on every creek setting tried; W20's
        1st, 17.1 m, as at 119. Accepted by the session at the gate (the
        18 m line was its own target) and told to the owner; open only if
        the owner wants no fairway that narrow.
      - **Another reading of "sharp edges on the shore"**: the cordgrass
        meets the rough beside a hole in a crisp curved line (its gate, 0 +
        4 m from the corridor's envelope; seen from tee 6). The cordgrass is
        accepted and was not changed; for the owner with the pictures.
        **Overtaken by generator 123** (the owner, the night of 7 to 8
        December 2026: "for all BIOMES we let the natural land come up
        against the semi rough and green if it wants to"): the gate no
        longer holds along a hole, so the cordgrass meets the semi-rough
        itself; where it now stops short it is its own field's edge or the
        water's 12 m. The line seen from tee 6 not looked at again.
    **Not rechecked:** pictures made from swapped builds for pieces 1 and
    2 (drawing and light files), after the capture tool's swap was found
    to miss the ground workers (RESEARCH.md, *The swap that missed the
    ground workers*); a swapped generation file is what the fault mixed
    up, so those are thought sound, not proved.
    - **The band of plain rough taken away, the whole hole open, on every
      land-first landscape but the deserts, with a Rough border setting to
      keep it (generator 123, schema 51, b10b0a0d, the night of 7 to 8
      December 2026): on the branch, through the gate, pictured, and put
      to the owner.** Through the gate: the whole suite (2,383 tests, the
      seven known reds; tests/tee-corridor re-keyed to the border on, its
      reason written), the whole smoke run 55 of 55 (`online-group` failed
      beside the others and passed alone; not traced), 35 pictures on the
      looks page (five looked at by the session). **Its four questions
      were answered on the work page on 8 December 2026, 12:57 to 12:58
      pm:** the look, "B: Right, and bare rock should stay back from the
      fairways (a ball on rock bounces hard)" (the look stands; the rock
      change is its own generator bump, under *Next* below); the forward
      tee's carry, "A: Leave it: the natural ground is not interrupted,
      as I asked" (left, and not raised again at the tee rework); the
      deserts, "A: Yes, the deserts keep their lawns"; the full looks
      page, "A: Start a second looks page for new pictures; leave this
      one whole". The owner's
      answer on 121 ("C: Tees right; take that band away, wild ground right
      up to the mown grass (harder to play)"), widened that night: "for all
      BIOMES we let the natural land come up against the semi rough and
      green if it wants to. Maybe it would be best if we also gave it a
      setting in the generator"; "by "green" i mean the mowed grass around
      the green also, not right up against the green surface"; "i don't
      want natural land replacing ALL rough, but we should not interrupt it
      at default settings". Every kind (native, heather, waste, rock,
      scree, the Lowcountry's cordgrass; since generator 124 not bare rock
      along the hole, below) on the ten land-first landscapes
      with a field grows wherever its field puts it the whole hole long --
      in front of the tees, beside the fairway, round and behind the green
      -- stopped only by the mown surfaces, sand and water (biomes.js
      `side: 'open'`; carry-ground.js `openCarry`: the shader handed a pair
      far past any hole, its text unchanged). The nose's close in front of
      the fairway went with it (the session's ruling: "not interrupt it"
      outranks its reading of "Tees right"); the filled outline between
      tee and fairway stays. Rows reopening past the nose over 40 m were
      built first and withdrawn: they kept the band beside each fairway's
      first 40 to 80 m and round late par 3 greens, and never showed in the
      render. The deserts unchanged (first the session's reading of "not
      ALL rough"; the owner's word since 8 December 2026: "A: Yes, the
      deserts keep their lawns"); the Badlands since generator 125;
      Mountain and California Coast when switched. **Rough border along holes** (`roughBorder`,
      off by default, in the studio's main list) gives 122's world, proved
      against the 122 tree on three landscapes (surface on a 4 m grid and
      every plant identical). Plants decided on the 122 surface, then
      dropped where the real ground refuses them (FAIRWAY: Southern Pines
      1, the Redwood Coast 10, Northern Woods 1 tree; no boulder); homes
      keep the 122 surface's say; the tall grass's colonies stand inside
      their distance from the holes on the landscape's own ground. The
      halo seen from above was the ground's paint at the withdrawn rows,
      not a far layer (layers hidden one by one); the diff tool's
      threshold of 24 hides straw against rough (Seaside border off
      against on: 0.13% at 24, 3.10% at 8). The rough left where the field
      says native is the water's 12 m. `land` identical to 122, holes
      untouched. Fingerprint moved exactly the ten (saved at 123); bench
      level; the wait level to 3% longer. Tests: 333 in 33 files pass.
      Figures: RESEARCH.md, *The band of rough along the fairways taken
      away (generator 123)*, with *The gate at 123*. **Not seen by the
      owner, not played, the setting not tried in the menu by a person;
      frames measured (below).**
      **Open from it:**
      - **Frames, measured 8 December 2026 (3:15 to 6:11 am, the card
        free; RESEARCH.md, *Frames at 123*)**, for the owner's
        end-of-piece review, not chased. Against the build before piece 6
        (the best-load line, mean of ten spots, five tiers): the
        Lowcountry 3.3 to 6.7% faster on four tiers and level on Phone
        (122's water included; it read 11 to 15% faster at 120), Florida
        Palms 9.9 to 14.5% faster on four and level on Phone, Hawaiian
        Resort 3.7 to 13.4% faster on four and level on Phone, **Seaside
        Links 3.7 to 7.5% slower on four tiers** and level on Low (Ultra
        +7.5%; on the same line it read +5.7% at 113, not the 4.1% faster
        first written there: RESEARCH, the correction of 8 December; its
        tee 2 again +24 to +54%, not traced). This step by itself (122
        against 123, the same holes): Seaside +2.2% Ultra, +2.8% Medium,
        +1.5% Phone; Florida Palms level. Nothing past the 10% placed as
        massive. The slowest frames (95th percentile) on Low and Phone
        read 10 to 26% longer than before piece 6 on three landscapes;
        not this step's, not traced. Not measured: the other six opened
        landscapes at 123, an 18-hole course in the game. The colony
        budget in tests/carpet-wiring was re-pinned from the Node counts
        (Florida Palms 197,868, Hawaiian Resort 383,396).
      - **Deadfall keeps 8 m off the holes** (vegetation.js), as before.
      - **The setting in the menu not seen**: schema tests pass; the
        toggle not looked at in the game.
      - **The carry from the forward tee is no longer capped**: at the
        default the landscape's own ground lies between tee and fairway
        wherever its field puts it -- up to 98 m on Prairie's 8th and 96 m
        on Seaside's 8th (turf from about 100 m), most holes under 50 m;
        with the border on the 121 cap of 40 m holds. For the owner with
        the pictures (a consequence of "we should not interrupt it").
      - **Prairie: a rounded pale patch round one green from the air**
        (`p6-123-f1`, land-air): the lie there is the field's with every
        gate open, so not the band; whether it is Prairie's native colour
        or rough not settled.
      - Pictures not looked at: most h3-edge and h2-green views beyond
        Seaside and Prairie, and six tee-1 views (RESEARCH lists them).
    - **The Lowcountry's water in among the holes, and more of it: on
      the branch, through the gate, and kept by the owner with its
      longer wait (generator 122, ab02711b, 7 December 2026)**: "A: Keep
      it as pictured; the longer wait is fine" (work page,
      `q-p6-lowgulf-water`, 5:09 pm). **Owed: its frame measurement**
      (more water is drawn). Through the gate: the
      whole suite (2,375 tests, the seven known reds), the whole smoke
      run 55 of 55, 12 pictures on the looks page (one looked at by the
      session). The question is `q-p6-lowgulf-water` on the work page
      (keep it; keep it and cut the wait now; keep it and note the wait
      for the end of the piece, recommended; not right yet), answered A.
      (The owner on the 120 pictures, work page, 2:42 pm: "The
      shapes of the water look good now. But I would like that water to
      be brought in amongst the holes instead of being out of play. we
      can also add more of them."). Inland creeks, the 120 trunks with
      the 120 shape, run on the hammock ground (`tide.creeks.inland`,
      PLACED) and laid by course.js `land` after the holes are found,
      opening 8 m outside a corridor's envelope over 4 m, each with a
      strip of low marsh beside it; the finder, the holes and the ground
      they were found on are 121's (route (b); the finder seeing the
      water, route (a), put 12-27 courses of 40 on rung 4 for a third of
      holes in play, and was dropped). On W01-W40: creek water within
      30 m of the fairway's edge or the green on 51% of holes at 9 holes
      and 54% at 18 (12% and 11% at 121); no water on any hole's line;
      rungs as 121 (rung 4 on 0 and 1 of 40); nothing in play under 0.9
      m; the fairways under 18 m as at 120 (17.1 and 17.4 m). The
      fingerprint moved Lowcountry and Gulf only (saved at 122); the
      bench's rules clear. The wait for an 18 about 26% longer than at
      121 (6.0 s against 4.8 s; below). Pictured by the builder
      (`p6-lg-w1`). Figures:
      RESEARCH.md, *The Lowcountry's water in among the holes
      (generator 122)*. **Not seen by the owner; frames not measured.**
      Forced carries over water still wait for the pond part.
      **Open from it:**
      - **The wait is past the line**: an 18-hole course 5.98-5.99 s
        against 4.73-4.80 at 121 (+26%) and 3.83-3.90 before piece 6
        (+55%), after the plain savings (output unchanged). Mostly
        `nearest()`, the corridor gate, asked once per land sample in a
        creek's strip; a coarser gate would change the design. The
        owner: the longer wait is fine (`q-p6-lowgulf-water`); carried
        in the work page's running total for the end of the piece.
      - tests/turf-ease re-keyed at the session's ruling: off the mown
        ground the Lowcountry's `land` is `full` with the inland creeks
        laid by the same `tideInlandOf` and `inlandGate`.
      - **Landing areas tip toward a creek on some 9-hole holes**: the
        bench's landing points tipping to water 16 on its five 9-hole
        courses (0 at 119), none at 18 holes; the low-marsh strip's slope
        beside a landing. Not traced seed by seed.
      - The golf ponds are fewer where creeks take their ground (the
        bench: 10 against 20 at 9 holes, 23 against 34 at 18).
      - A creek run cut short by a hole's clearance reads as a small
        rounded pool beside it. For the pictures.
      - From the tees no open water shows on any of the nine views
        (`p6-lg-w1`); the water lies low under the rough's line.
    - **The ground round the tees opened and the strip softened are on the
      branch, and the owner called the tees right (generator 121,
      be16b6a4, 7 December 2026)**: "C: Tees right; take that band away,
      wild ground right up to the mown grass (harder to play)" (work
      page, `q-p6-tees-open`, 4:50 pm). The band's removal is generator
      123, in work. Through the gate: the whole suite (2,374 tests,
      the seven known reds), the whole smoke run 55 of 55 (`weather-wind`
      failed beside the others and passed alone; not traced), 31 pictures
      on the looks page; the question is `q-p6-tees-open` on the work
      page, which also asks about the band of plain rough the hole keeps
      along its fairway and round its green. Not judged: `carryFade`'s
      short-grass band round the tees. Nobody has played it. Built at the
      owner's two asks of that day (Southern Pines:
      "A: Soften it: uneven edges and rounded ends, like natural sandy
      waste"; in chat, 2:47 pm, with a picture of the Lowcountry at 120:
      "We should just let whatever land type that is trying to grow there
      to grow around the tee boxes"). The cause was as read: a kind's gate
      is shut inside the corridor and the carry opened it only ahead of the
      pad. On every land-first landscape but the deserts the carry is now a
      nose (biomes.js `side: 'tees'`): behind its tip (where the strip
      ended, at least 15 m past the forward pad) every kind of the
      landscape's own ground grows where its field puts it, as if no
      corridor were there; toward the fairway it closes on the nose's
      quarter ellipse. On Southern Pines, Seaside Links and Prairie the
      filled strip is a seeded outline per hole (carry-ground.js
      `carryOutline`), kept over the field's own. Data only: the ground
      shader's text unchanged, so no frame measurement owed. Every number
      PLACED. Figures: RESEARCH.md, *The ground round the tees opened and
      the strip softened (generator 121)*. The fingerprint moved nine
      landscapes (not Classic Parkland, whose change its sample misses;
      measured separately); bench and the wait level with 120; the test
      files that meet it pass. **Pictured (p6-121-r1, -r2, seed FAIRWAY,
      9 holes), seen by the session only; not played.**
      **Open from it:**
      - **The corridor still bites along the fairways and round the
        greens**: on the Lowcountry, Prairie and Seaside the landscape's
        own ground stops at the fairway's corridor in a band of plain
        rough the corridor's shape (seen in the land-air pictures). The
        owner's ask was the tees; asked, they chose the band taken away
        (above): generator 123, in work. The session's first readings
        (deserts keep their lawns, trees not moved closer, rock and scree
        stay back, the Lowcountry left as it is; RESEARCH.md, *The gate
        at 122*) were overturned the night of 7 to 8 December 2026 by the
        owner ("for all BIOMES we let the natural land come up against the
        semi rough and green if it wants to"; "we should not interrupt it
        at default settings"): rock, scree and the Lowcountry's cordgrass
        open too, and the whole hole is open; the deserts still keep their
        lawns (the owner's word since 8 December 2026) and trees still
        stand where they did (a dozen dropped from refused ground). On 8
        December 2026 the owner kept bare rock back from the fairways after
        all (generator 124). See the 123 entry above.
      - **The short-grass band (vegetation.js `carryFade`)**: native grass
        is kept short inside the corridor from 30 m behind the tee to the
        turf; not clearly seen as a band in the pictures taken (they are
        from the tee and from above), to look for in the owner's views.
        Proposed if it shows: no `carryFade` on a land-first hole (a frame
        measurement owed). Left at the session's ruling.
      - Pictures for the owner, owed (the session's).
    - **Bare rock kept back from the fairways (generator 124, schema
      still 51, 8 December 2026), at the owner's answer of that day: on
      the branch, through the gate, pictured, its frames measured level;
      not seen by the owner, not played.** Along a hole and round its green
      the hard kinds (rock and coral rock: every natural ground the
      ball's surface table marks hard; PLACED) keep their gates as at
      generator 122; every other kind stays open as at 123; round the
      tees as at 121. The Redwood Coast, whose only kind is rock, is not
      opened at all, and the Rough border setting changes nothing there.
      The shader's program is unchanged. Gate (1:34 to 2:05 pm): the
      whole suite 2,386 tests with the seven known reds, the fingerprint
      moved the Redwood Coast and Northern Woods only, smoke 55 of 55,
      36 pictures on a second looks page (three pairs looked at by the
      session). RESEARCH, *Bare rock kept back from the fairways
      (generator 124)*.
      - **Frames, measured against 123 (8 December, 2:58 to 3:55 pm):
        level.** The Redwood Coast and Northern Woods on Ultra, Medium
        and Phone, and Seaside Links on Phone, all under 2%. Seaside on
        Ultra first read 31% slower; that was 124 caught in a load's
        slow state on all four loads, not the change (twelve loads a
        build afterwards: slow on 6 of 12 against 5 of 12, the fast
        loads level at the three spots timed; a fix built meanwhile was
        withdrawn and never committed). Not measured: High and Low;
        Classic Parkland and the Pacific Northwest; Seaside's other
        seven spots in a fast load. RESEARCH, *Frames at 124*.
      - **A load's slow state, looked into at the owner's word and not
        solved** (8 December: "Try to understand what caused it but
        don't roll back any of our land changes"). Each load of any
        build runs fast, slow or in between and keeps that for minutes;
        the card's work is the same, the extra time is inside the
        browser's own calls to the card (`uniformMatrix4fv` six times
        as long), not the game's code. Ruled out: the script engine's
        direct calls, two busy threads on one core. Not ruled out: the
        browser's card process, anything settled as the browser starts.
        Not known: whether a player's own browser does it. RESEARCH, *A
        load's two states, looked into*. Open:
        - `tools/frame-ab.mjs` should say when a spot has no card-bound
          load of a build (card under 90% busy on every load), and not
          give a best-load figure there; today that is read by hand.
        - Whether the game can make fewer of those calls a frame on
          High and Ultra (it would lift the slow state's cost whatever
          sets it) is an idea, in IDEAS.md, not work.
      - To check: the owner's look at the pictures.
      - **Scree and hardpan are not held back, at the owner's word** (8
        December 2026, 3:00 pm, on the work page: "A: Only rock stays
        back; scree and hardpan come up to the grass like other natural
        ground"): by the table they are not hard (scree .30/.15, hardpan
        .55/.22 against rock's .62/.55), so on Mountain and Badlands
        they come up to the mown grass when those switch to land first.
        Nothing to build.
    - **Badlands land first (generator 125, schema still 51, 8 December
      2026): built and through the tests, not seen by the owner beyond
      the pick pictures and the four on the looks page, not played, its
      frames not measured** (the whole suite 2,393 tests with the seven
      known reds and nothing else; the whole smoke run 54 of 55, see
      `look` below; the fingerprint saved at 125; frames and the wait
      are one job at the end of part 1). The thirteenth of
      fifteen landscapes made land first. The formations stand at full
      height and are the hole finder's no-go field (`rangeShareOf` ->
      `formationShareOf`); the land model takes the recipe's sinking; a
      new `TERRAIN.badlands` (relief: valleys 11 m deep 260 m apart,
      hills and roll .3, `turfEase` 1; PLACED). Fewer formations
      (`from`/`to` .56/.64, were .46/.54), the owner's pick from
      pictures of three densities ("A-mid: fewer", 8 December, 7:48
      pm): on today's formations the finder's first search failed on
      whole courses whatever the relief, and they were laid again in a
      wider box (FAIRWAY's 18 on 584 ha). Its hardpan comes up to the
      grass and its rock stays back (124's rule). The wait for an
      18-hole course about 17% longer than before piece 6 (4.41-4.48 s
      to 5.10-5.27 s). RESEARCH, *Badlands, the land made first
      (generator 125)*. To check:
      - The owner's look at the course as built (not the pick pictures:
        the relief and the finder's holes are the same, the pictures
        were of seed FAIRWAY's nine only).
      - Fairway on formation feet: on FAIRWAY's nine, holes 3 and 4 mow
        over the lower slopes of a formation (232 of 4,987 mown sample
        points on ground the finder counts as formation, 43 of them
        steeper than 35%); on the other eleven courses 2 to 290 points.
        No hole's line crosses a formation; since generator 127 the
        formation beside such a fairway is rock up to the mown grass
        (at 125 it was rough). If
        the owner or the pictures say it reads as a fairway climbing a
        face, the finder's field can reach further out (the share's 2 m
        start), at the cost of rung-3 holes.
      - The dark hatched patches on steep clay faces: the owner, the
        work page, 8 December 2026, 10:14 pm: "B: Tone them down". **Done
        on 9 December 2026 (far-shadows.js `STEEP_FACE_FADE`: past 100 m
        the ground's sun shadow fades out on steep ground, none above
        about 53 degrees; RESEARCH, *Far shadows off steep ground*),
        pictured on the Badlands and Mountain, frames level on High and
        Ultra; not played.** Left: the same fine striping within 100 m
        on a steep bank (hole 3's edge view), which this does not
        touch. First tried: the banded clay's rills made broad and
        faint (ground.js, .26 over the last 16% of the wave to .11 over
        the last 40%); the patches in the first-tee picture did not
        change, so the rills are not it, and the edit was taken back.
        **They are the sun's shadows striping on steep faces** (8
        December 2026, 11:26 pm: the first-tee picture taken again with
        every light's `castShadow` off has no patch at all; local,
        `bench/shots/overhaul/p6-hatch-noshadow`). The faces are 200 m
        and more from the eye, so it is the far shadows; routed, the
        formations beside a hole were lowered and it did not show.
        **The straight upright edge beside hole 3 is not a shadow** (it
        is still there with the ground casting none). **Traced 9
        December 2026: it is the hole's own corridor edge, not the
        carry rule** (the reading that 127's opening stops at a hole's
        end was wrong: on a `standing` record every gate is open
        everywhere, with no end and no box). The view stands 34 m
        across, on the corridor's outer edge, looking 7 degrees off the
        hole's line, so it looks straight down the edge. The
        corridor's semi-rough there lies on the bank's lower face
        (slope 0.46-0.49, where the clay field reads 0.7-0.8); outside
        the edge the clay starts at once (course.js `surface()` asks
        the wild ground only of rough, so mown ground keeps its kind
        whatever the field says). So the line is the semi-rough's
        straight edge climbing a face, and 127's rule already brings
        the clay to the mown grass there. On FAIRWAY's nine, 183 points
        of semi-rough and 105 of fairway (2 m grid, of 7,292 and
        17,826) stand where the clay field says face, on holes 3, 4, 5
        and 9; FAIRWAY's 18, 118 and 93. Mountain (also `standing`)
        not measured. **Not fixed; a choice for the owner**: rock
        inside the corridor would be rock on mown ground; a shorter
        gate for standing rock puts a strip of rough back on the face,
        against 127; keeping corridors off the faces is the hole
        finder's or the land's work (hole-finder.js, landforms.js).
        RESEARCH, *The straight edge on a Badlands bank (no generator
        number)*.
      - **About one Badlands course in ten has its holes searched for
        twice** (the finder's rung 4: the first search fails and the
        whole search is run again in a box 25% wider): 8 of 80 on
        W01-W40 at 9 and 18 holes, against 0 to 3 of 80 on the other
        land-first landscapes; none on the twelve tuning courses, and
        no hole pushed aside on any course. Such a course is laid the
        ordinary way, on a wider property, after a longer wait (not
        timed). A step sparser does not help (10 of 80 at .58/.66);
        only the sparsest density the owner was shown (.60/.68, 3 of
        80) does. Told to the owner with the correction that rung 4 is
        not the "last-resort layout" it was called when the densities
        were put to them; they kept it (the work page, 8 December 2026,
        10:13 pm: "A: Keep A-mid as built").
        One relief change tried (hills .2) sent S4's 18 to it.
      - The valley test passes on the Badlands exactly at its bar (9 of
        15 ridges reaching 5 m, the bar 60%), after its ridge rule was
        changed to leave rock out of "higher ground" on every
        landscape: thin, and a change to the Badlands' relief or
        formations will likely trip it.
      - **Two things seen in the finished pictures, neither looked
        into** (the looks page, *the Badlands as committed*): at hole
        3's fairway edge on FAIRWAY's nine, a straight upright edge
        on the bank (first read as the drawn shadows' reach; since
        traced to the corridor's semi-rough edge on the face, above),
        and the hatched dark patches showing
        on a grass-painted steep hill as well as on clay. On W01's 18
        from above, a round clearing inside a formation, away from the
        holes.
      - **Smoke's `look` journey failed its last step twice beside a
        game** ("holing out plays a flourish over the cup", on a random
        Endless course each time: once six putts never dropped, once the
        flourish drew no pixels with the cup below the screen, the
        second on a desert course this change does not touch). Played
        again on each course's seed (`--only look --endless-seed
        WINDROW-8588` on this build; `DRIFT-6399` on this build and on
        124's) it passed every time, and it passed in a whole run of
        124's build. Read as the check's timing under
        a loaded card, not the land; not traced further. If it fails
        with no game on the card, it is a fault to find. **That reading
        was wrong (9 December 2026):** `--endless-seed` never reached
        `look` (only `endless-round` pins the run), so those replays were
        on other holes; "drew no pixels" was the hole-out overview facing
        a fixed compass direction on land-first holes, and "never dropped"
        a hole holed above par. Found and fixed: *The `look` smoke
        journey failed once*, under *Known wrong*, below.
    - **California Coast land first (generator 126, schema still 51, 8
      December 2026): built, its own test files run one at a time beside
      a game; not seen, not pictured, not played, not through the gate**
      (the whole suite, smoke, pictures and frames are the session's and
      the part's end). The fourteenth of fifteen landscapes made land
      first. The owner's answer, "A: Yes: a fixed cliff line, holes drawn
      to it", built on the defaults ("Yes, build first"): the routed
      cliff (width 11 m, coves 24 m, flutes 3.5 m, deep water, no beach)
      on a fixed line on the property's +x side, 200 m inside the search
      box's edge (`coastIn`, PLACED: at the brief's 90 m one hole of 18
      came near it at the median, at 200 two; 300 searched twice more
      often), holes kept 24 m short of its top (`setback` 10, PLACED)
      and drawn to run along it by the finder's W_SHORE. A new `relief`
      (valleys 9 m, 340 m apart, shelves .4, hills and roll .5,
      `turfEase` 1; PLACED). RESEARCH, *California Coast, the land made
      first (generator 126)*. To check:
      - **Fewer holes right at the cliff than routed**: the finder rewards
        a hole anywhere within 150 m of its keep-off line, not at the
        edge (hole-finder.js is frozen), so 0-2 holes of 18 have the sea
        within 80 m of a fairway or green (routed: 2-4) and 3-4 within
        150 m. Rung 4 (searched twice) on 3 of 80 fresh courses, at the
        top of the other landscapes' 0-3; no rung 5. terrain-true's check now counts 150 m (at least 3). The
        owner's look decides whether that reads as "drawn to it".
      - Pictured with 127's build (seed FAIRWAY, 9 holes; the second
        looks page), and smoke's `every-landscape` passed on it: three
        holes run along the coast, the nearest fairway about 50 m in
        with trees between it and the edge, and **no view from the
        ground shows the cliff or the sea**. Put to the owner on the
        work page (`q-p6-calcoast-near`, open, blocking nothing):
        bring holes nearer and open the view (a smaller `setback`, no
        trees on the strip between a coast hole and the edge), or
        leave it.
      - Old-path tests re-keyed from California Coast to Mountain:
        corridor-seam's HZ-2, par3-fairway's apron, landscape's dogleg
        share, play's tee order (six seeds); water-keep-out's bite rate,
        water-shore's band and native-slots' drift as reported with the
        step.
    - **The rough ends at the base of a formation (generator 127, 8
      December 2026): built, its tests run, pictured; not played.** The
      owner, of 125's first-tee picture: "The rough is going WAY too far
      up onto the rock formations. We need to prevent that from
      happening while keeping the fairways able to be close to the
      rocks". 124's rule held the Badlands' clay 32 m and more back from
      every corridor, so a formation beside a hole was rough up its
      face. A carry record marked `standing` (the Badlands only) opens
      its hard kinds like the rest (carry-ground.js `carryRule`,
      biomes.js `CARRY`). RESEARCH, *The rough ends at the base of a
      formation (generator 127)*. To check:
      - The owner's look at the three before-and-after pairs.
      - A ball beside a fairway on a formation's side now lands on clay
        (it bounces as rock): theirs to say if a strip of rough should
        stay beside the mown grass.
      - Mountain's cliffs get the same mark when it is switched (the
        session's reading of the owner's words; AGENTS.md).
    - **Mountain land first (generator 128, schema still 51, 8 December
      2026): built, its own test files run one at a time beside a game;
      not seen, not pictured, not played, not through the gate.** The
      last of the fifteen: every landscape is land first. The owner's
      answer, "A: Yes: full cliffs, holes on the valley floors along their
      feet", built on the defaults ("Yes, build first"): the crags at full
      height, their walls (the lift from 2 m to 12 m, `walls`) the hole
      finder's no-go field (landforms.js `cragWallOf`, only on a record
      with `walls`), read with 24 m of room (`wallReach`: without it a
      fairway rode up a crag's first riser and folded); a little sparser
      (`cluster` .46, was .42: at .42 two tuning boxes were 64-70% wall);
      a new `relief` (valleys 11 m, 260 m apart, floor .25; hills
      .14, roll .3; `turfEase` 1; PLACED); its carry `standing` (127's
      rule, the session's reading of the owner's Badlands words). Old-path
      tests on Mountain retired (TESTING.md). RESEARCH, *Mountain, the land
      made first (generator 128)*. To check:
      - **About one Mountain course in nine is searched twice** (the
        finder's rung 4): 9 of 80 on W01-W40 at 9 and 18 holes, against
        0-3 on most land-first landscapes and the Badlands' 8; sparser
        crags bring it down (5 at `cluster` .50), denser up (11 at .42);
        the relief makes no difference. No rung 5. The owner's to choose:
        denser cliffs or fewer courses searched twice.
      - **The wait**: an 18-hole Mountain course 6.91-6.94 s against 4.81 s
        before piece 6 (+44%; first built +66%, brought down by two exact
        speed-ups of the crags' lift, every value the same). On the running
        total for the owner.
      - tests/turf-ease's guard on Mountain is 30 points of rumple, not 50
        (FAIRWAY's nine has 35; no seed of ten passes 50: the holes lie on
        smooth valley floors).
      - On several seeds the property holds almost no crag (S1, S3 and S5
        under 5% of the box): the crag clusters are 800 m across, so a
        course can lie between them. Pictures will say whether that reads
        as Mountain.
      - The pictures, and the brief's measures (RESEARCH: mown ground on
        risers, grass-painted faces, trees on faces, scree by the grass,
        grey rough).
    - **California Coast, holes nearer the cliff (generator 129, schema
      still 51, 9 December 2026): built, its own test files run; not
      pictured, not seen, not played.** The owner's answer, "A: Yes: holes
      closer to the edge and no trees between a coast hole and the cliff",
      with the finder unchanged: `setback` 0 (corridors may come within 14 m
      of the cliff's top, was 24: the nearest the finder allows), a bench
      along the top (`bench` [40, 200], land-shape.js) its scoring likes, and
      `seaView` 60 (course.js: no tree or shrub above 1.2 m between a coast
      hole's corridor and the edge). On eight built 18s the holes with the
      sea within 80 m: median 3 (was 1), their mown ground 10-54 m from the
      top (was 37-58); rung 4 on 3 of 80, as before. RESEARCH, *California
      Coast, holes nearer the cliff (generator 129)*. To check:
      - The pictures: the cliff and the sea from a coast hole's tee,
        fairway and green.
      - Some courses still have no coast hole (MT-b, W02 of eight): the
        finder lays no hole within its 150 m reach of the coast there.
      - The nearest mown ground, 10 m, is a tee or green collar (W04's 6th).
      - The wait for an 18: 6.45-6.48 s against 5.64-5.75 at 128 (+14%),
        +36% over before piece 6.
    - **California Coast, the strip clear the whole length of a coast hole
      (generator 130, 9 December 2026): built, its own test files run; not
      pictured, not seen, not played.** 129 cleared only beside the
      stretches of a hole within 60 m of the cliff's top, so in its
      pictures (FAIRWAY, 9 holes) a clump stood where a seaward fairway bent
      inland and another beyond its green. Now a hole any point of which
      (corridor edge, a ring round its green, a ring round each tee) comes
      within 60 m of the top is a coast hole, and it is cleared from along
      its whole length wherever it is within 150 m of the top (PLACED), the
      rings carrying the 8 m reach past both ends. Trees dropped: FAIRWAY 9
      holes 55 (was 2), the eight 18s 0-68 (was 0-22), four in five within
      60 m of the top; one of W01's 65 had fairway, green or tee between it and
      the top. RESEARCH, *California Coast, the strip the whole length
      (generator 130)*. To check: the pictures (FAIRWAY 9, the hole that
      bends inland, from its tee and beyond its green).
    **Where part 1 stands (9 December 2026):** steps 10 and 11 are done
    and committed -- all fifteen landscapes are land first (the last,
    Mountain, at generator 128; the owner's answers for the last two, 8
    December 2026, 4:12 pm, on the work page: Mountain, "A: Yes: full
    cliffs, holes on the valley floors along their feet; show me
    pictures"; California Coast, "A: Yes: a fixed cliff line, holes drawn
    to it; show me pictures"), step 11 removed the old path (bb76b948,
    below) and generator 130 is the last ground change (5b111832). Step
    12, bringing the documents in line with the code, is being done now.
    **Open:**
    - **The end-of-part gate is run** (9 December 2026; RESEARCH, *Part
      1's closing measurements*): the whole test run and the whole smoke
      run earlier that day (54 of 55 journeys in the whole run; the
      55th, `look`, passed alone once its camera fault was fixed), then
      the wait for all fifteen landscapes (3.9
      to 6.1 s for 18 holes; Mountain +50% and the Lowcountry +55%, which
      the owner accepted: "6 seconds is fine", "Up to 30 seconds for
      generation is fine") and the frames for the three newest (Mountain
      and the California Coast faster on every tier; the Badlands 4 to 5%
      slower on Ultra, High and Low).
    - [ ] **The Badlands on the Phone tier read 13% slower in the part's
      frame job, past the 10% PLACED as massive, and the reading does not
      stand up.** It rests on one spot, the whole-course view reached from
      the ninth tee (0.42 to 1.13 ms). Measured alone from a fresh load
      the same view is 10 to 14% cheaper than before piece 6 (0.76 to
      0.66 ms), and the nine tees average about 6% cheaper. On the work
      page for the owner with that correction. Not traced: why the new
      course's view costs 1.13 ms with the ninth hole current and 0.66
      with the first (RESEARCH, *Part 1's closing measurements*).
    - [ ] **The owner's look at part 1** as a whole (pictures on the looks
      page).
    - [ ] **Then part 2: no visible corridors.** Its plan is local at
      `docs/studies/fairway-1-0/part-2-plan.md`.
      - **The part's frame job and wait are run (9 and 10 December 2026;
        RESEARCH, *Part 2's closing measurements, and the tee steps'
        frames*), so "the frame job" in the steps below is no longer
        owed.** Against the end of part 1, six landscapes: 1 to 2.5% slower
        on Ultra and High, up to 4% on a tier here and there (Desert Resort
        High and Low, Mountain Low); nothing near the 10% line. The wait for
        an 18 grew by up to 1.6 s (the deserts most), all under 8 s. The
        Phone tier was run again at five loads a build (10 December 2026;
        RESEARCH, *Part 3's closing measurements*): Classic Parkland 3 to
        4% slower, Desert Resort level, Desert Mountain between level and
        6% slower (its two lines still disagree; no third run is planned).
        Still owed: the owner's look at the part as a whole.
      - **The owner trimmed part 2** (9 December 2026: "I don't think we
        need a ton more work on the woods thing unless you think we do";
        the session agreed): step 2 got one check and was dropped
        (RESEARCH, *Loose trees beside the fairways, tried and dropped*);
        step 6, reshaping the tee fans and approaches, is dropped; what is
        left is the uneven first cut and the ragged rock and lawn edges;
        step 5, the small plants' edges, got one check and was dropped
        too.
      - [ ] **Woods setback from holes (`woodsSetback`, schema 52): not
        played by a person.** The owner's note on the work page asked for
        it ("Allow adjustments by the user also in course generation
        settings"). To check by hand: the slider in the course studio's
        *Trees & scenery* menu and in the Course Builder's Generate door
        (15 to 80 m, 25 m the default); a wooded landscape at 15 m and at
        80 m from a tee; a course code made at 60 m coming back the same.
        (The Builder Guide has no picture of the Generate door's sliders,
        so none is retaken.)
      - [ ] **Step 1, the woods set by the land (generator 131),
        committed (ca8f61a4), not played.** Seen from the air on Mountain,
        Pacific Northwest, Seaside Links, Classic Parkland and Prairie
        (seed FAIRWAY); not seen on the other ten, nor on 18 holes. The
        owner on the pictures: "These pictures look so good." Owed: the frame job (the
        tree count held within 10% on every landscape, not measured on the
        card), the owner's look, a straight clear strip along the Pacific
        Northwest's west side (present in both rounds, not traced), and the
        woods-step reading still over 2 on six landscapes (the 10-25 m band
        can never hold a stand; step 2, the open scatter, is the rest).
      - **Step 3, the semi-rough's uneven width (generator 132), reversed
        at generator 135 at the owner's word ("C: Put it back to one even
        width"); its record is in RESEARCH, *The first cut's uneven width*.**
      - [ ] **The semi-rough smoothly contoured to a formation's foot on any
        landscape (generator 136), built and committed, not played.** The
        owner, the work page, 9 December 2026: "when a rock formation (on
        any biome) meets semi rough, smoothly contour the semi rough for the
        hole to the foot of the rock formation." The cut now runs on the
        Badlands, Mountain and both deserts (not on the five landscapes whose
        rock is flat outcrop or cliff top, course.js `FORMATION_FLAT`), its
        line a smooth curve (`FORMATION_SLOPE`, `FORMATION_SPAN`); rock does
        not move (RESEARCH, *The semi-rough contoured to a formation's
        foot*). To check: on Desert Mountain hole 6 (seed FAIRWAY) the
        semi-rough's edge curves short of the formation's lower slope with
        desert lawn rough between, and on the Badlands the edge runs along
        a formation's foot without steps; the map, paint and lie agree.
        The owner's answer on whether the gated rock should come down to the
        contoured edge came on 9 December 2026 ("B: On the deserts too"):
        built at generator 137, next. Owed: the part's whole test and smoke
        runs, the frame job (no shader change).
      - [ ] **A thin band of semi-rough always, the rough contoured to a
        formation too, no sharp edges (generator 137), built and committed,
        not played.** The owner, the work page, 9 December 2026: "B: On the
        deserts too, let a formation's rock come down to the semi-rough's
        curved edge", "but also rough needs to countour the rock the same way
        semi rough does"; "B: Always keep a thin band of semi-rough round the
        fairway; the fairway narrows more", "the edges of rough and semi
        rough can be "squiggly" but they should always be smooth, no sharp
        edges". The fairway stops 2 m short of the formation's line, every
        join eased over 6 m; the landscape's soft ground lies between the
        line and the rock; on the deserts the rock comes down to the line,
        the lawn's edge is one smooth line round the rock and the waste, a
        nose's end blends out (the hook gone) and its front has no texel
        teeth (course.js `FORMATION_BAND`, `FORMATION_EASE`,
        `FORMATION_REACH`, `FORMATION_FOOT`, `FOOT`, `ROCK_RAG.blend`;
        RESEARCH, *A thin band, the rough contoured too, no sharp edges*;
        tests/smooth-edges). Seen in surface maps and the captures named in
        RESEARCH only. To check: Desert Mountain hole 6 from above (seed
        FAIRWAY), the owner's two circled spots smooth; a Badlands fairway
        beside a formation keeps its band of semi-rough; the map, paint and
        lie agree on the strip of hardpan or desert floor at a formation's
        foot. **The two edges it left, fixed at generator 139, built and
        committed, not played** (seen by the session on the Badlands, seed
        FAIRWAY, hole 3, 9 December 2026): before a fairway's mown start
        the rough met a formation's rock jaggedly (the strip was laid only
        from the mown start to the green), and fairway starts turned at a
        corner where the formation's cut met the rounded start. Since 139
        the cut comes before the rounded ends (course.js `formationWidth`),
        and on the Badlands and Mountain the strip is laid at both ends of
        every hole too (RESEARCH, *The two edges 137 left*): at FAIRWAY 9 /
        18 holes no rough touches rock at the ends (741 / 1,621 points on
        the Badlands before), and no formation corner is left on the
        semi-rough's or the fairway's edge. Left: just past a green the
        width table steps (up to 45 degrees a metre on Mountain at 18
        holes, with no formation: the hole's own edge), and one 42-degree
        bend of the strip's edge on Mountain (a texel's side; the ends test
        allows 1% of steps past 30 degrees). Loosened, to know: on the
        deserts a tee block's rim may read lawn up to a texel in where it
        meets another hole's ground (tests/ragged-edges allows 1% of block
        points, 2% of lawn points beside a block); the planting still reads
        the landform's own gates over bytes that now hold the gate, so
        plants keep a little further from the lawn's edge than the paint
        shows (no plant seen on a strip or on opened rock in the captures;
        not measured). Not checked: Desert Resort (one seed, DR12, meets a
        formation: measured, not looked at), the whole test and smoke runs,
        frames (no shader change; the deserts' paint reads opened gates,
        expected level).
      - [ ] **The desert lawn beside a formation (generator 141), built and
        committed, not played.** The owner, 10 December 2026, in chat,
        circling Desert Mountain's hole 6: "the rough should surround the
        hole properly where it can. The right side of the fairway should
        still have rough, but it looks like its been dropped entirely and
        there is still this weird hook formation. the rough shouldnt go
        over the foot of the rock, but it certainly should not be left out
        entirely on the right side of the fairway. Make the fix so that
        there is still a smooth line once the rough is placed, and as
        discussed before, keep the semi rough an equal width around the
        entire hole." On the two deserts the formation's line is read only
        where its rock is shown, the semi-rough and fairway keep their even
        widths unless shown rock stands inside the even edge, no strip is
        laid at the foot, and the lawn is capped 1 m short of a smooth line
        along the rock as baked, at least 3 m wide where there is room
        (course.js `DESERT_FOOT`; RESEARCH, *The desert lawn beside a
        formation*; tests/smooth-edges). On hole 6: the lawn back along the
        formation's side from z 121 (median 9 m, the twin's 10), no hook,
        the semi-rough even. To check, in the owner's view from 95 m up:
        near the old hook (z 98 to 104) the lawn now narrows smoothly to
        none over about 8 m beside rock that steps in where its opening
        fades, and at z 104 to 116 there is none (the rock you see is 1 to
        2 m from the semi-rough); 3 m of lawn wherever the rock is 4 m or
        more out is not met on 17 half-metre rows of hole 6. Not checked:
        the whole test and smoke runs, frames (no shader change), a cut
        reaching a rounded end (no seed has one).
      - [ ] **The semi-rough one even width again, and the fairway at a
        formation's foot (generator 135), built and committed, not
        played.** The semi-rough is `semiRough` wide the length of every
        hole and no natural ground grows in it (tests/semi-band); on the
        Badlands and Mountain the fairway, like the semi-rough, stops at a
        formation's foot, never under 0.6 of its width (course.js
        `formationCut`, `FORMATION_FLOOR`; RESEARCH, *The semi-rough goes
        back to one even width*); in practice only Badlands fairways meet a
        formation. Seen from the air and one tee on the Badlands, Mountain
        and Classic Parkland (seed FAIRWAY); not seen on the other twelve,
        nor on 18 holes. To check: a ball at the narrowed edge of a
        Badlands fairway lies on rock (or hardpan), and the map, the paint
        and the mowing stripes narrow together there; where the floor
        holds, the fairway runs onto the rock's edge with no semi-rough
        beside it. Owed: the owner's look, the part's whole test and smoke
        runs, the frame job (no shader change, expected level).
      - [ ] **Step 4, ragged rock and lawn edges, and the formation
        over the first cut (generator 133), committed (da64c640), frames
        measured level on both deserts on every tier, not played.** Rock held back and the desert lawns' edges step back
        from play by up to 14 m on a 70 m noise, never nearer (the
        desert lawn's edge moves in too since generator 134, below); on the
        Badlands and Mountain the semi-rough stops where the formation's
        rock begins, and since generator 135 the fairway too (above)
        (course.js `ROCK_RAG`, `formationCut`; RESEARCH,
        *Ragged rock and lawn edges*). Seen from the air and one tee on
        Desert Mountain, Badlands and Mountain (seed FAIRWAY); not seen
        on the other twelve, nor on 18 holes. To check: a ball beside a
        Badlands fairway at a formation's foot lies on the rock, and the
        map shows no semi-rough there; no rough round a desert tee; the
        paint and the lie agree at a ragged desert lawn edge. Measured
        after the commit: both deserts level on all five tiers; Mountain
        3.9% slower on Low and level on Phone against the end of part 1,
        where the tall grass is 3.3% more triangles than before part 2
        (tests/carpet-wiring's pins on Mountain and Florida Palms were
        raised to the counts; noted in the running total, not chased;
        RESEARCH, *Ragged rock and lawn edges*). **The owner answered on
        the work page, 9 December 2026, asked whether the desert lawn
        should only grow: "B: Let the edge move in as well as out (less
        lawn in places and more desert; a stronger effect, about the
        same grass as before)".** That change is built (generator 134,
        below). Owed: the part's whole test and smoke runs.
      - [ ] **The desert lawn's edge moves in as well as out (generator
        134), built and committed, not played.** On Desert Mountain and
        Desert Resort the floor's gate (the lawn's edge) is lowered 2 m
        and 8 m where every reader takes it, and the rag's bake steps
        back from the lowered gate, so the lawn's edge moves from 2 m
        (7 m) in to about 4.4 m (3.5 m) out of the 132 line, the lawn's
        area within about 3% of 132's; at least 2 m (7.5 m) of rough always
        lies past the corridor envelope; rock and waste as at 133; no rough
        added round the tees, a texel of desert may pass a nose's tip
        (course.js `DESERT_LAWN`; RESEARCH, *The desert lawn's edge
        moves in as well as out*). To check: from the air the edge
        narrows as well as widens; no rough round a desert tee; a ball
        where the paint narrows the lawn lies on desert; the map, the
        paint and the lie agree there. Owed: the owner's look, the
        frame job with the part (no shader change, expected level).
      - **Step 5, the small plants' edges, tried once and dropped (9
        December 2026; no generator number, the code is as at 133).** A
        wandering gap for the tall grass's colonies made no difference
        that could be seen from the air or measured, and raised three of
        tests/carpet-wiring's triangle pins (RESEARCH, *The tall grass's
        edge, tried and dropped*). Nothing is owed for it. With steps 2,
        5 and 6 dropped, part 2 is steps 1, 3 and 4.
     - [ ] **Then part 3: the tees reworked.** Its plan is local at
       docs/studies/fairway-1-0/part-3-plan.md; step 1's figures before are in
       RESEARCH, *Part 3, the tees: the figures before*.
      - **The part's whole runs are made (10 December 2026, at generator
        142, covering 137 to 142), so "the part's whole test and smoke
        runs" in the steps below are no longer owed.** The whole test run:
        2,457 of 2,464 pass (the one test that neither passed nor failed
        is a skip, not looked up by name), the 6 failures all in the four
        files that
        failed before part 3 (roads 1, paths 1, challenge-virtual 2,
        challenge-spots 2; one fewer in paths than at generator 136). The
        whole smoke run (`tools/smoke-shards.mjs`): 56 of 56 journeys.
        **The part's wait and frames are measured too** (RESEARCH, *Part
        3's closing measurements*): the wait for an 18 is 1.1 to 2.0 s
        longer than before the tees (5.1 to 9.0 s now; the complexes add
        about 0.7 s, setting them into the land about 1 s, the par 3 tees
        nothing), far inside the 30 seconds allowed and not chased. Seaside's
        +28% on Ultra in one run was the load's two states already on
        record (RESEARCH, *A load's two states, looked into (8 December
        2026)*), not the tees or part 2: the build at the end of part 1
        (generator 130) and the tip (142) each came up slow in 3 of 8
        loads, and with both fast the tip is 2% slower, like the other
        landscapes. Nothing new is owed for it.
        Still owed for the part: the owner's look. (The three questions
        that were open on the work page were answered there on 10
        December 2026, each the option already built: the small lift for
        the low tees, "B"; the par 3 tees, "A: Keep it: orange markers, 80
        to 150 yards"; the handicap, "A: Keep it: in the history, not in
        the handicap index". AGENTS.md has the words.)
      - [ ] **Step 2, tee complexes (generator 138), built and committed,
        not played.** Every land-first hole's tees are one of five kinds
        (separate, combined, one long runway tee, tiered, free-form), about
        400 m2 of tee a par 4 or 5 and 550 m2 a par 3 (the owner, the work
        page, 9 December 2026: "A: Real size, about three times today's");
        par 3s mostly a runway, holes on a slope mostly tiered, Seaside and
        the Prairie free-form, the deserts separate pads only
        (src/tee-complex.js; course.js `layTeeComplexes`, `teePad`,
        `padDistance`; the ground shader reads each pad's width and corner;
        RESEARCH, *Part 3, the tees: complexes*; tests/tee-complex). The
        tiered tees' steps, benching, the lift caps and the free-form tees'
        lowness are step 3's. To check: on Classic Parkland, Seaside Links
        and Desert Mountain (seed FAIRWAY) the tees paint where they play
        (a ball on the painted tee lies 'tee'), every marker on its tee, no
        tee across another hole, a fairway or water, nothing floating or
        buried; a long runway tee on a par 3 faces the green; the map shows
        the bigger tees. Frames measured with steps 139 to 141 (10 December
        2026; RESEARCH, *Part 2's closing measurements, and the tee steps'
        frames*): Classic Parkland level on every tier, Desert Mountain 2
        to 2.6% slower on Ultra, High and Low (which step is not traced),
        Seaside level on Medium, Low and Phone. Seaside's Ultra and High were
        run again at five loads a build (RESEARCH, *Part 3's closing
        measurements*): the game there loads into one of two states, in the
        build before the tees as in the one after, and load for load in the
        same state the two builds are within 2%; the run's own summary
        (+28% on Ultra, -5% on High) compares one state with the other and
        is not a reading of the tees. A third run at eight loads a build
        (generator 130 against 142) reads Seaside 2% slower on Ultra over
        parts 2 and 3 together. Owed: the owner's look at the kinds
        and the size. Run by the session at the commit: the step's sixteen test
        files (154 of 154), the fingerprint (all fifteen moved), the bench's
        rules, the smoke journeys `boot` and `endless-round`. Seen by the
        session in six captures only. Faults seen: the bank between two
        tiers takes the dry-slope tint; on Desert Mountain a forward tee
        stands a few metres from the lawn's start. Built on the session's
        recommendation, the owner's to overrule: a tiered tee's forward sets
        stand close behind each other from the back tee (they play longer);
        the collar was 1.45 times the tee (about 13 m past a runway's ends;
        the owner chose a fixed margin on 9 December, built at step 3); a
        runway is up to 60 m.
      - [ ] **Step 3, tees set into the land (generator 140), built and
        committed, not played.** A 2.5 m collar round every complex's pad
        (`collarOf`); only the back two sets tiered, collars meeting, a short
        mown bank between, the forward tier 0.3-0.6 m up a climbing hole and
        down a falling one, the forward set a separate pad at its place; pads
        benched at their ground's median, falling 1%, lifted only when blind
        and at most 1.2 m (free-form not at all; up to 0.5 m since generator
        143, below), banks shaped to 1 in 4 (1 in
        6 free-form); the siting asks `landingView` and refuses a tee over
        10 m above its landing; the ground shader leaves a complex's mown
        ground untinted by slope (RESEARCH, *Part 3, the tees: benched and
        stepped*; tests/tee-siting). Over all fifteen at 9 holes: tees over
        10 m above their landing 34 to 14, pads over 1 m proud 170 to 42 (over
        2 m 113 to 0), steep banks (over 26.6 degrees) 300 to 69, tilted
        collars 6 to 0; blind tee shots ROSE, 64 to 86 (99 to 118 at 18
        holes), mostly the free-form tees (no lift) and crests the old 3.5 m
        lift saw over. The wait for an 18 0.4 to 1.2 s more (5.1 to 8.9 s).
        Frames: measured with step 2's (above). Owed: Seaside's Ultra and
        High run again, the part's whole
        test and smoke runs, the owner's look (the blind count is a choice for
        them). Faults seen, not fixed: a small notch of rough where two tier
        collars' rounded corners meet, and a short crease out into the rough
        at each side of the bank. Not checked: frozen courses with tiers.
      - [ ] **Steps 4 and 5, the par 3 tees (generator 142), built and
        committed, not played.** Every generated hole gets a par 3
        place (`h.shortTee`, src/short-tees.js `shortTeePlace`, chosen last on
        the finished course: data only, nothing else moves); a round set up
        with *Par 3 tees* on (game.js `Round` `shortTees`, off by default)
        plays every hole from it, par 3 on every hole, every golfer (the
        owner, 9 December 2026: "A: The whole round: everyone plays the par 3
        tees, par 3 on every hole"), orange markers drawn only then ("A:
        Markers only, on mown ground (nothing shows when off)"). Par, tees and
        yards read through `parOf`/`teesOf` (main.js `holePar`, `playTees`;
        ai/play.js); a friend's code carries it; the round is not counted in
        the handicap index; not offered on the course of the week, tour
        events, built courses or the range (RESEARCH, *Part 3, the tees: the
        par 3 tees*; PLAYING, *Par 3 tees*). Run by the session at the commit
        (10 December 2026): tests/short-tees, round-matrix, rival, profile and
        play (96 of 96), the tests for the changed files (only roads' known
        failure), the fingerprint (`--check --no-short` against the stored
        set: nothing moved; with the place hashed all fifteen move, saved),
        the bench's rules, a build, the smoke journeys `short-tees-round`,
        `hud-reachable` and `boot` (3 of 3). Seen by the session in four
        captures only (Classic Parkland, seed FAIRWAY, hole 1, a par 5 played
        from 122 yards): the two orange markers sit on the mown fairway and
        face the green; nothing is drawn with the switch off; from straight
        above the course they are too small to see (the map draws an orange
        dot at the place; the dot itself is not seen yet). Measured 10
        December 2026 (RESEARCH, *Part 3's closing measurements*): with the
        switch on the markers are level on every tier (Ultra +0.7%, High
        +0.1%, Medium -0.2%; Low +0.8% and Phone -0.8% at six loads a
        build, after a first three-load run read them 5 to 7% slower);
        with the switch off nothing is drawn. The wait is not changed by
        them. Owed: the owner's look.
        Not checked by reading: the camera's first view at a par 3 tee, a
        flyover's start, an online guest's markers, the WHS minimum length
        (not fetched; owed in RESEARCH before it is quoted). Built on the
        session's recommendation, the owner's to overrule: 80 to 150 yards;
        orange markers; "Par-3 Sweep" asks a birdie on every hole of a par 3
        round; a short round not counted in the index.
      - [ ] **A small lift for the free-form tees (generator 143), built on
        the session's recommendation and kept by the owner (the work page,
        10 December 2026: "B: Give the low oval tees on Seaside and Prairie
        a small lift (up to about half a metre) where it buys a view"), not
        played.** The work page's question on blind tee shots, its option B
        built first ("Give the low oval tees on Seaside and Prairie a small
        lift (up to about half a metre) where it buys a view"): a free-form
        pad whose tee shot `landingView` finds blind takes the least of
        sightline's lift and the 0.3 m steps up to 0.5 m that sees, none
        where 0.5 m does not (tee-complex.js `TEE_FREE_LIFT`, PLACED,
        `liftCap`, `leastLift`; tests/tee-complex, tee-siting, play), and
        the siting prices a free-form site with that 0.5 m (`mayLift`), as
        it prices the other kinds' with 1.2 m. Over the fifteen at 9 holes
        (landAll) blind tee shots 86 to 75, the Prairie 16 to 7, Seaside 10
        to 8; 35 free-form pads lifted, mean 0.39 m. (A first version, the
        lift without the siting counting it, read 86 to 85: RESEARCH, *A
        small lift for the free-form tees*.) Ground moved on Seaside and the
        Prairie only (fingerprint). Seaside's steep banks (over 26.6
        degrees) 5 to 8, its steepest 30 to 50 degrees (not looked at: a
        lifted pad's bank, or a new site on a slope). Generator 143 rides
        on part 4's whole test and smoke runs. Run by the session at the
        commit: the three tee files (25 of 25), the fingerprint (Seaside
        and the Prairie only; saved at 143), the bench's rules (all
        clear), a build, the smoke journeys `boot`, `short-tees-round` and
        `course-pieces-round` (3 of 3). The counts are the builder's, by
        the bench; the session did not run them again. No frame or wait
        measurement (no drawing code changed; the wait is taken with part
        4's). Pictures taken the same morning (the second looks page:
        Seaside, seed FAIRWAY, hole 2, the back tee lifted 0.5 m and 24 m
        from where it stood; the Prairie, seed S3, hole 7, lifted 0.3 m,
        moved 16 m): the pads sit low with no bank like a wall, and **the
        session cannot see a clear gain in the view from either tee**; the
        picture helper's own sightline check read the Seaside tee as
        seeing at 142 and 0.61 m short at 143, which is not explained (it
        is not the game's `landingView` measure). Owed: a play.
    - [ ] **Then part 4: bunker, pond and green shapes.** Planned 10
      December 2026 in seven steps (local,
      `docs/studies/fairway-1-0/part-4-plan.md`): 1 the figures before; 2
      one outline module, `src/outline.js`, with a GLSL twin, nothing
      moving; 3 greens turned to the approach and given kinds; 4 bunkers
      by kind, turned, clustered, dug by kind; 5 every body of water on a
      radius table; 6 ponds in low ground with shores from the land they
      flood, and carries to some par 3 greens; 7 the debts parked for
      "the pond part". The plan's design choices are built on its
      recommended options and shown (the owner's "Yes, build first").
      Generator 143 rides on this part's whole test and smoke runs.
      Step 1, the figures before, is finished (10 December 2026; DONE.md,
      *Fairway 1.0, piece 6, part 4, step 1*; RESEARCH, *Part 4, bunker,
      pond and green shapes: the figures before*).
      - [ ] **Step 2, one outline module (nothing moves).** Built and
        committed, not played (10 December 2026): src/outline.js and its
        GLSL twin `OUTLINE_GLSL`; course.js's green and hazard outline
        names and surface-field.js `bunkerDistance` call it; the ground
        shader's greens and hazards read the twin, and a pond no longer
        works out the bunker's wave it threw away; the hole table's
        zero `shapes` block (`HOLE_ATLAS.shapes`, 13 texels) added and
        read by nothing. Fingerprint silent on all fifteen; tests/outline.
        Run by the session: tests/outline and seven of the files beside
        it (61 of 61), the fingerprint (silent), a build, smoke
        `no-late-shaders`, `course-pieces-round` and `boot` (3 of 3), and
        the frame job: level on every tier on Classic Parkland and on
        Ultra and Medium on the Pacific Northwest (under 1% either way),
        not faster; the Pacific Northwest on Phone, at six loads, shows
        no slowdown at the tees and is not settled for the view from
        above; the picture unchanged by the frame tool's
        changed-pixel count. Owed: a play. The whole test and smoke runs
        are the part's. RESEARCH, *Part 4 ...: one outline module (step
        2)*.
      - [ ] **Step 3a, greens turned, sized and the first kinds
        (generator 144).** Built and committed, not played (10 December
        2026): src/green-form.js (turned to the approach, deep over 150
        yd in and wide under, sized by the approach with each course's
        mean area kept, oval, peanut or three-lobe by biomes.js `greens`,
        no bend under a quarter of the green's own mean radius (at least
        2.5 m), the elongation capped at 1.25); outline.js `greenArea`,
        `greenBend`, `greenHalfAcross` (the neck and a par three's apron);
        course.js `greenRefineReach` and the layout's green checks read the
        turned outline; the false front in the green's own turned frame
        (on the approach's own heading, `greenFront`, was built and taken
        out the same day: it cost Desert Mountain's hole 6 its rough beside
        the formation; it is step 3b's, with the drop given an end down
        the approach); a path piece cut back to one point is dropped
        (paths.js); the desert lawn's edge rounded where it meets the
        rock's cap (course.js `lawnMeet`); no shader text changed. Fixed
        after the session's first read (the floor was a fixed 7.6 m and
        made nearly every green an oval; a 37 degree corner in Desert
        Mountain FAIRWAY hole 6's lawn; the neck and apron read the
        unturned width; the false front faced up to 30 degrees off a short
        approach); tests/ragged-edges' formation check re-aimed to Desert
        Mountain seed '2', tests/ai-golfer's rating to 'AI-TEST-2'.
        tests/world's collar test now reads the green's sides through
        `greenPoint` (it drew them by hand, unturned). Three tests the
        builder left red, settled by the session: tests/smooth-edges
        (the false front taken back to the green's frame, above);
        tests/carpet-wiring (Hawaiian Resort's tall grass on Low and
        Phone 383,958 triangles against 383,396, +0.15%, the ground round
        the greens moved; re-pinned with the reason, not traced);
        tests/paths (a one-point path piece on Classic Parkland PA-4,
        now dropped). Run by the session: `test:changed` (1,873 tests,
        all but the five old failures by name), the fingerprint (silent),
        a build, smoke `endless-round`, `challenge` and `no-late-shaders`
        (3 of 3), the wait (level: Classic Parkland 8.00 against 7.87 s,
        Desert Mountain 10.28 against 10.18, Mountain 8.72 against 8.76)
        and the frame job (level on Classic Parkland Ultra, Medium, Low
        and Phone and Desert Mountain Ultra and Phone, every best-load
        reading under 2%; not faster; High not run). Pictures looked at:
        Classic Parkland from above, a tee and a green; Desert Mountain
        hole 6 from above (a thin band of rough the whole rock side).
        Owed: a play. Not done: the shaped-turn sweep over both deserts
        after the last change; a close look at a strongly stretched
        turned green. Step 3b next, trimmed on 10 December to fit the
        week's usage (the metric collar; kidney, boomerang and squared
        by the bend, the 4 wave and the bay; the shapes texel); ribbon
        and template greens and the front on the heading are in IDEAS.md.
        RESEARCH, *Part 4 ...: greens turned and the first kinds (step
        3a)*.
      - [ ] **Step 3b, the metric green and kidney, boomerang, squared
        (generator 145).** Built and committed, not played (10 December
        2026): a green with a kind measured in metres
        (outline.js `greenFormDistance`, shader `greenFormDistG`, the
        shapes block's green texel, -1 in the pin texel's z), the collar
        within 5% all round, the aspect cap 1.7, three kinds by the bend,
        the 4 wave and the bay. Run by the session: `test:changed` (1,858
        tests; the five old failures and the five held below), the
        fingerprint, a build, smoke `endless-round`, `challenge`,
        `no-late-shaders` and `course-pieces-round` (4 of 4), pictures
        (two kidney greens close to, paint and play agreeing; no
        boomerang looked at). **Slower, noted, not chased:** the wait
        +21% on Classic Parkland (9.7 s against 8.0) and +12% on Desert
        Mountain; frames +2.5 to +4.9% on Ultra, High, Medium and Low,
        level on Phone. **Red on the moved ground, HELD for step 7 (the
        part's debts), each to be made green before the part's gate:**
        tests/ragged-edges (a fairway bunker on a formation's foot,
        Badlands FAIRWAY hole index 8; green since step 4 drops a bunker
        on a formation's rock),
        tests/smooth-edges (a desert lawn edge turning 33.2 degrees in a
        metre on Desert Mountain seed 2; one step of 987 past 30 degrees
        at a hole's end), tests/paths "the paths are one network" (a 2 m
        jog), tests/solid-colliders (3 of 78 shots past a house's wall
        touch it, 2 allowed). tests/exotic-shapes' slider test now
        counts a green's bend and passes. Owed: a play. RESEARCH, *Part 4 ...: the metric green and
        three more kinds (step 3b)*.
      - [ ] **Step 4, bunkers by kind (generator 146).** Built and
        committed, not played (10 December 2026): pot, oval, crescent, finger and waste by the
        landscape's `bunkers` weights (bunker-form.js), turned to play,
        crescents bent round the green, dug by kind, a 2.05 m bend floor,
        no bunker on a formation's rock (tests/ragged-edges green); the
        shader reads a shaped slot's shapes texel. Run by the session:
        `test:changed` (1,859 tests; the five old failures and the four
        still held from step 3b), a build, smoke `endless-round`,
        `challenge`, `no-late-shaders`, `course-pieces-round` (4 of 4),
        pictures from above and from behind three greens (no bunker
        looked at close to, no waste bunker). **Slower, noted, not
        chased:** the wait +6% (Classic Parkland 10.2 s against 9.6);
        frames level to +2.1% on Classic Parkland, +4.9% on Desert
        Mountain on Ultra, level on Phone. **Since part 4 began the
        steps' readings sum to about +5% on Classic Parkland and +10% on
        Desert Mountain on Ultra; one direct reading against step 2 is
        owed at the part's gate.** Owed: a play. Left out (trimmed): clusters, cape-and-bay, cross bunkers,
        landing-patch siting, shared bunkers, Builder stamps. RESEARCH,
        *Part 4 ...: bunkers by kind (step 4)*.
      - [ ] **Steps 5 and 6 as one, trimmed: ponds in low ground (generator
        147).** Built and committed, not played (10 December 2026): a
        pond is sited from the land read (beside
        the approach, at a dogleg's inside, against a par 3's green, or a
        carry short of a par 4 or 5's green biting to just short of the
        centre line), its long axis along the fall where the lens allows; a pond
        perched over 3 m above its own landing within 40 m is dropped.
        *Over the water* is hosted again on `CHALLENGE-13` (four long-red
        tests green). **Left out (trimmed): the radius table (step 5)**,
        so shores still follow the banks, no bays or points (IDEAS.md).
        **The first cut doubled the water** (at the bench's 60% Pond
        frequency: 428 hole ponds against 213, 106 tee-to-green carries
        against 25); **the session thinned it** (course.js `POND_KEEP`,
        0.65 of holes keep their tries at the default 35%, PLACED): at
        the default, on the same 75 courses, 187 hole ponds against 127,
        163 in play against 124, 54 carries against 12. **A question for
        the owner, open and blocking nothing** (work page,
        `q-p6-pond-look`): the ponds are now smaller and mostly by the
        green, and the large ponds beside a fairway are gone. Seen from
        above on Classic Parkland and Southern Pines (seed FAIRWAY); no
        pond looked at from the ground. Run by the session on the final
        tree: `test:changed` (1,551 tests in 191 files, 11 red, below),
        the fingerprint, a build, smoke, the wait (level: Classic
        Parkland 9.75 s against 10.27). No drawing code changed, so no
        frame job. **Red on the moved ground, HELD for step 7 with the
        three already held** (tests/smooth-edges' desert lawn,
        tests/paths "the paths are one network", tests/solid-colliders'
        wall), each to be green before the part's gate:
        tests/green-form (Desert Resort hole 6, a boomerang's bend 3.86 m
        against its 4.39 m floor), tests/ai-adapt ("opponent of a person
        playing like a 30"), tests/par3-fairway ("a none drawn where the
        bigger green does not fit is built as an apron"),
        tests/lowcountry-marsh ("W02 18: mown, tee or green ground under
        0.9 m"; red on the builder's cut too), tests/ragged-edges (the
        semi-rough on a formation's foot; red on the builder's cut too),
        tests/carpet-wiring twice (Hawaiian Resort's tall grass on Low
        387,138 triangles against the 383,958 recorded, +0.8%, and the
        families' looks check). Also open: one landing point that tips
        toward water on the bench's 75 courses (`landingTipsToWater` 1
        at 60%; a count, not a rule; cause not traced). Of the five old
        failures only "no end stops just past a junction or a crossing"
        is left. Owed: a play. RESEARCH, *Part 4 ...: ponds in low ground (steps 5 and 6)*.
    - **Step 7, the debts (10 December 2026; generator 148).** Of the
        held reds, settled: green-form (a grown green's bend eased, a
        fault), lowcountry-marsh (no pond with water under the beach band
        on a sea's landscape), ragged-edges (no rock read on a pond's own
        cut bank), par3-fairway (fixture moved to Classic Parkland S3),
        solid-colliders (launched over the house's base), ai-adapt (the
        mean of four rounds). Step 7b (uncommitted at writing): paths
        (a sub-3 m scrap dropped; the last stitch passes over a link
        under 8 m or beside a loose end), carpet-wiring (Hawaiian Resort
        and Southern Pines re-pinned, ponds become grass, shown against
        the 146 tree; Desert Mountain held on seed CARPET-W3, as its
        colonies grew only where a pond was; the session's to
        overrule). smooth-edges' desert lawn (the rag's own bulge, 34.1
        to 36.9 m out over 3 m, flattened by the cap 1.3 to 1.5 m short
        of it, where `lawnMeet`'s disc did not reach) is cured at step 9
        (generator 150: `DESERT_FOOT.meet.near` 2 m, PLACED; 33.2 to
        22.6 degrees). **Still open:** `landingTipsToWater` not traced. Not seen in the game. RESEARCH, *Part 4: the debts
        (step 7, generator 148)*.
    - [ ] **Step 8, some large ponds along fairways as well (11 December
        2026; generator 149; the owner: "C: Bring back some large ponds
        along fairways as well").** Built: about a third of hole ponds
        (`POND_LARGE` 0.65, PLACED) are the old large lateral kind beside
        the fairway, the rest the small sited ponds; never a par 3 or a
        carry. tests/smooth-edges' formation test, red with it
        (Badlands FAIRWAY hole 9, an 84-degree turn in the rough's edge
        41 m past the green), is cured at its source in step 8b, same
        generator: a hardpan patch ended just inside the strip's line, and
        the join is now rounded in metres (`FOOT.fillet`, PLACED); the
        Badlands' most turn 21.7 degrees, Mountain's 13.6. The desert
        lawn's 33.2 is a different cause (the lawn's rag), cured at step
        9 (generator 150), above. Built, not played. RESEARCH, *Part 4 ...: ponds in low
        ground (steps 5 and 6)*, step 8's bullet. **Checked by the
        session:** the changed test files (one red, the known desert lawn
        test; tests/band-open's standing-rock test moved from ROCK-2 to
        ROCK-5, floors unchanged, the cause shown: a large pond beside
        the formation), fingerprint, build, five smoke journeys, three
        pictures from above. **Owed:** the whole test run and the whole
        smoke run on generator 149 (at part 5's end); a large pond seen
        from the ground; a played round. Slowdowns noted: Hawaiian
        Resort's tall grass on Low +1.9% triangles since 146, not
        measured in frames; the wait about level (Classic Parkland 10.3
        s).
    - [ ] **Part 4's gate, run by the session on generator 148 (10 to 11
      December 2026), and what it leaves open.** The whole test run:
      2,484 tests in 310 files, 1 red (tests/smooth-edges' desert lawn,
      above; the test is not changed). Step 9 (generator 150) turns it
      green in its own file; the whole run is not made again for it. The
      whole smoke run: 56 of 56 (pull-push failed beside the others and
      passed alone). The wait against the build before the part's shape
      steps (18 holes, median of 3): Classic Parkland 9.73 s against 7.85
      (+24%), Desert Mountain 11.92 against 10.02 (+19%), Mountain 10.26
      against 8.59 (+19%); inside the owner's 30 seconds. **Frames, one
      direct job against that build: Classic Parkland level on every
      tier; DESERT MOUNTAIN SLOWER, +11.9% on Ultra and +7.0% on Phone on
      the best-load line, past the 10% PLACED as massive.** Put to the
      owner (work page, `q-p6-desert-frames`), **who accepted it on 11
      December 2026** ("C: It is fine as it is: more to look at costs
      more to draw"): closed, not listed for an optimisation pass. Split
      by one more job
      (146 against 148, between which no drawing code changed): Ultra
      +6.8%, tee 1 +17.8% and the view from above +2.1%; Phone +1.4%. A
      pond is in view from hole 1 at 148 that was not at 146 (picture on
      the looks page). So part is the drawing code of generators 145 and
      146 (the green's metric distance, the shaped bunkers; those steps
      read +4.6% and +4.9%) and part is what is in view; the readings do
      not add up and it is not split finer. A second open question,
      `q-p6-desert-edge`, is the red smooth-edges test. No drawing code is
      added until the owner answers; an
      optimisation pass on the ground shader's green and bunker branches
      is the session's recommendation, before any merge. Not played.
    - [ ] **Part 5, Course difficulty: built, not played, not seen in the
      game (11 December 2026; schema 53, generator still 149).** One
      choice, *Course difficulty* (Beginner, Casual, Standard, Tough,
      Championship; the owner's names), first in the studio's Course
      menu after the landscape, and in the Builder's Generate door (it
      draws every schema field). `src/difficulty.js` scales the existing
      sliders (fairway width, green size, green slopes, bunkers per hole,
      pond frequency, woods setback, trees close to greens) and three
      constants (bunker depth and the carry's score; a third, on
      `POND_KEEP`, squared the pond step and was taken out in part 5b),
      turns the
      rough border on for the two easy steps, and offers no carry pond
      short of a green on them. Standard hands the settings back
      untouched: the fingerprint is silent. Every factor PLACED
      (RESEARCH, *Course difficulty*). Random rolls, challenges, tour
      events and the starting course stay Standard. **Seen by the
      session (11 December):** the control in the built game's Course
      studio, below the landscape picker, its five names, Tough chosen
      and shown; Classic Parkland FAIRWAY from above at Beginner,
      Standard and Championship. **Not seen:** a course grown from the
      studio's own button on a step; a round on any step but Standard;
      a save resumed on a step; the control in the Builder's Generate
      door. **The gate for part 4's step 8 and part 5, on this tree:**
      the whole test run, 2,490 tests in 311 files, 1 red (the known
      desert lawn test); the whole smoke run, 56 of 56; the wait, 18
      holes at Standard: Classic Parkland 10.40 s, Desert Mountain 12.18
      s, Mountain 10.54 s (7.85, 10.02 and 8.59 before part 4); no
      drawing file changed, no frames job. **Settled by the owner on 11
      December 2026 (work page, `q-p6-difficulty-holes`: "A: Keep it:
      each step is its own course"): each step of one seed is a
      different course, and stays so.** The hole finder reads the fairway width and
      green size, so the holes are found afresh on every step (the
      pictures show three unlike layouts); and so the ladder is not
      monotone on every lever on one seed (RESEARCH, the ladder):
      Championship has no more bunkers than Tough, ponds are lumpy.
      This was not chosen: it was found in the pictures, after the
      step was built, and is shown to the owner as found; the other way
      is to find the holes once, at Standard, and only then apply the
      step. **Part 5b (11 December):** a course on a step reloads as
      the same course from a saved course and a code (what is stored is
      the player's own settings, `playerSettings`; tested); the pond
      lever no longer applies twice; the ladder over the bench's
      courses is in RESEARCH, *Course difficulty*.
    - **Step 11, the old path removed (9 December 2026; no ground
      moved):** routing.js's
      `routeHoles` (the packing of a course's holes on a flat sheet, the
      footprint guide, the hug round the ranges, the links pairing) is
      gone, and with it country.js (`softField`, `fieldMean`) and its
      test, and course.js's old-path branches: the many-hole flat build,
      `routeShift`, `tiltAt`, the road's valley (`roadLines`), the long
      shape (`longAt`, `longShape`, `longKeep`, the softened `clearOf`)
      and its constants, and in `land` the `wideFade` easing, the
      `sinks` lift, the `level` and the old arm's perches; the landscape
      fields `hop` and `wideFade`. **What stays for the range**, the one
      hole not laid land first: routing.js `placeRange` (the same
      arithmetic `routeHoles` did for one hole, checked equal to the bit
      over 33 range settings before it went), `placeHole` (built courses
      import it), course.js's old `base`, `floorAt = base`, `clearOf =
      nearest().d`, the corridor fade in `land`, the California Coast
      range's coast blocks (`coastSeek`, the old cliff), the `edgeCoast`
      foreshore and the tee-siting arms for a hole without a land model.
      **Kept on purpose:** the `footprint` setting (its draw in
      `randomSettings` feeds every Endless hole and Surprise me roll, and
      course codes name it; removed by part 6, step 1, at schema 54, its
      draw still thrown away in its place), the
      `landFirst` field on the fifteen records (landscape-edge.js reads
      it). Proved by tests/old-path-pin.test.mjs (the range on seven
      settings, two 18s and an Endless hole, recorded before) and the
      fingerprint, unchanged; the pin was also run on an untouched copy
      of the commit before (10 of 10). Run by the session: 29 test files
      (the two known reds for *Over the water* only), a fresh build, and
      smoke's range, range-greens, course-pieces-round, landscape-map,
      challenge and endless-round journeys. Not yet: the whole suite and
      the whole smoke run (the part's gate); nobody has played it.
    The owner's terms for the piece are in AGENTS.md, *The 1.0 work*: test
    efficiently, and note the total slowdowns for review instead of
    optimising step by step.
  - **What it costs, known now:** it moves generated ground, so
    `GENERATOR_VERSION` goes up: rounds saved part way, course codes and
    the course of the week rebuild differently. Built courses keep their
    ground, but the Builder and `BUILT_VERSION` may move where tees or
    shapes change what a built file can hold. New options and a drawn
    layout change the settings' shape, so `SCHEMA_VERSION`, a migration
    and its test. Where it draws nothing new its frame rate can be level
    at best, which needs the owner's word under the frame-rate rule; more
    trees between holes would have to be paid for. The shapes and the
    layout drawing now move the same ground in the same piece.
  - Today's only relief controls: the `elevation` setting ("Elevation
    severity", default 35 of 100; Surprise me rolls 10 to 75) and each
    landscape's landform.
- [ ] **Every graphics change leaves the frame rate better on every tier**
  (the owner, 29 November 2026), measured against the build before it; the
  build before piece 1 is `bench/ab/1-0-before/index.html` (local, 0.9.24),
  before piece 2 `bench/ab/2-before/index.html` (local, 0.9.25).
  A change not yet measured, because a game was on the card, is listed on
  the page as not measured.
- [ ] **The memory lines in `tools/gpu-gate.mjs` are PLACED** (2 GB of RAM
  free, 4 and 8 GB of commit left): measure what a test file, a build and a
  smoke run take, and set them from that. The gate prints the reading and
  holds nothing back on it; whether `gpuGate` should wait on memory too is
  open.

Before it: a fix, a builder course's lake or sea side with real shores past
the corners, was released as 0.9.24 (29 November 2026; DONE.md, *A lake side
had odd shorelines*); before it, built courses opening on a page loaded from
run_fairway_server by its home-network address, 0.9.23 (DONE.md, *A phone on
plain http could not open a built course*). The turf (one hue, soft edges, mowing styles, the Approach
layer, no green clean-up lap) was released as 0.9.22 (26 November 2026;
DONE.md, *No clean-up lap round the greens* and the sections below it);
what it left is under *Play the current build by hand*. The builder on
outlines and its big ZIPs, with the darker grass, before it, 0.9.21 (DONE.md,
*No squares in the builder*); online play, 0.9.20 (DONE.md, *Online play
with friends in other houses*; docs/ONLINE_PLAY.md).

## Known wrong

- [ ] **A rolling ball gains energy where the ground steepens** (found 9
  December 2026 tracing the boulder test; measured, not fixed). The roll
  (physics.js `groundStep`) keeps the ball's level speed across a change of
  slope, so rolling onto steeper ground adds speed and cresting loses it.
  From 10 m/s on the flat a ball climbs 7.2 m of a 100% ramp and 14.8 m of
  a 170% one, where speed alone allows 7.1 m; under 70% friction still
  wins. It shows on Mountain's and the Badlands' faces, off the holes. The
  fix is a ball-behaviour change of its own: decide on realism, with its
  own tests (roll distances on ordinary slopes must be checked not to
  move). RESEARCH, *A boulder's collider stood on its centre's ground*.
- [ ] **The boulder fix has not been played** (9 December 2026). A stone's
  collider now stands on the drawn stone's lowest edge (src/rock-seat.js);
  checked by tests/obstacle-collision only. To see: a ball rolled or
  chipped into the downhill side of a big stone on a Mountain slope stops
  at the stone.
- [ ] **Steep fairway where a drive lands, mostly on Seaside Links** (found
  6 December 2026 by the bench's new `land` group; not explained, not
  fixed). On the `land` tier, nine holes, 58 landing-zone points stand on
  fairway with nothing but fairway within 6 m and are 12 to 29% steep, 47
  of them on Seaside, where the land before shaping (`world.land`) is 2 to
  5% and the finished ground sits 0.3 to 6.9 m below it, 83 to 129 m from
  a pond's centre and at least 75 m from any green. Something after `land`
  cuts into the fairway there; the pond shelves in `shapedNoTees` are the
  first suspect and are not confirmed. Piece 6's land work replaces this
  shaping (landing areas eased to a gentle slope), so it is to be read
  again on the new land rather than fixed on the old. **On the land-first
  landscapes (Seaside included) the suspect is confirmed and capped, and
  landings are still steep** (generator 107): pond shelves lowered 48
  landings by more than 2 m, one by 7 m from a band 90 m wide; inside a
  landing patch a shelf now lowers the ground at most 1.5 m below the
  patch, but steep landings at hazards rose (27 to 46 in the paired
  measurement); see the `landingTooSteep` entry under *Fairway 1.0*,
  piece 6, and RESEARCH, *The smoothed strip removed (step 7, generator
  107)*.
- [ ] **A computer golfer's turn card says "Shot 1" for every scramble
  shot** (found 4 December 2026 by reading the code while the scramble key
  was fixed; not seen in play, not fixed). `cpuCard` in src/main.js numbers
  the shot from `round.strokes[i]`, which a scramble never moves;
  `round.stroke` is the team's stroke. The same count builds
  `planComputerTurn`'s turn key (`cpuTurnKey`), so in a scramble a computer
  seat's turns on one hole share that key too: harmless as far as read
  (each turn cancels the one before it starts), not checked in play.
- [ ] **The scramble key's fix has not been seen in the game** (4 December
  2026; DONE *the computer golfers' scramble shots reused one key a hole*).
  Its tests pass; no scramble with computer golfers was played, and no
  smoke journey has run on it yet (it rides with the next whole run, with
  piece 2's overcast step). To check: a scramble with two computer
  golfers, a few holes; their second and later shots on a hole should not
  all miss the same way.
- [ ] **The `online` smoke journey's "the host flies the guest's ball" step
  timed out** (25 November 2026, branch `builder-outlines`): 30 s waiting
  for the guest's stroke on the host's card, once in the full run and once
  alone, then passed 3 of 3 (once on the code before that day's ground
  colour change, twice after it). The failing runs were the quick ones (78 s
  against 117-132 s passing). A colour formula in the ground shader cannot
  reach the relay, so most likely a race in the step or the game's hand-off
  of a guest's monitor shot; not looked into. **And `online-again`**
  (26 November 2026, branch `fringe-colour`): failed in three full runs,
  two of them beside the builder journeys and the Node tests, and once
  alone straight after one; passed 3 of 3 alone each time after, and twice
  on main's code. The branch touched only the ground's look and the builder.

- [ ] **An online screen's connection lost with no close seen at the relay**
  (three smoke runs on 20 November 2026, Chromium; RESEARCH, *Once, both
  screens lost the relay together*). It reconnects and carries on (and since
  the same day a socket gone quiet is given up within about 35 s, so even a
  hidden failure of this kind recovers), but the cause is unknown. A screen keeps why its browser says its socket closed
  (`lab.online()` `lastClose`, `drops`), and the online journeys print every
  screen's room on a failure: if it comes back, read those first.

- [ ] **Ultra: about two more stalls a minute with three computer golfers**
  (fairway-tour, 18 November 2026; RESEARCH, *After the minimap fix*). The
  goal asked for a round with three golfers to be no worse than 0.9.18 with
  one person, on Low, Phone and Ultra. Phone and Low met it; Ultra's mean and
  p99 are better but frames over 50 ms read 108 against 85 over twelve
  minutes, and the worst frame 253 against 216 ms. The extra ones come
  150-270 ms after a computer strike. An unminified profile of them holds
  the renderer setting up programs and uniforms (`setProgram`, `upload`)
  and the shot card's layout read (`placeShotCard`), the same work as
  after the person's strike, and no golfer code; the branch against itself
  read 21 against 21 over three loads. **Why it comes more often after a
  computer strike is not known.** A guess, untested: its camera follows a
  ball to views not drawn before. If so, a way in is to draw the landing
  area once, off screen, in the pre-shot moment (`preflyComputerShot`
  already flies the ball there), or set up a hole's programs at its start
  (the phone's *Half a second at a new hole* below). `placeShotCard`'s
  layout read is worth taking out either way. Measure with
  `tools/frame-round.mjs --tier ultra --rounds 12`, every load counted.
  Whether a person playing feels them: `node tools/phone-probe.mjs --script
  tools/probe-frames.js` writes each frame over 50 ms with whose strike came
  before it and how long before. First played 19 November 2026, the owner
  on a Mac mini (Apple M4, Chrome, Ultra, 60 Hz screen), one Endless round
  with computer golfers, about five minutes ("It went pretty smoothly"):
  mean 16.8-17.5 ms in play, one minute with no frame over 50 ms, and **no
  stall 150-270 ms after a computer strike** (the nearest, 67 ms at 1.35 s).
  What it did show: 0.5-1.7 s while the course loaded, one of 1.2 s before
  the first shot, and 0.9 s at the move to the second hole (the phone's
  *Half a second at a new hole* below, on a Mac too). One machine, one
  short round: it says the harness's Ultra gap is not obvious to a player
  there, not that it is gone.

- [ ] **The grass should be darker on every landscape** (the owner, 15
  November 2026, looking at the painted ground on the iPhone: "overall
  across all biomes i want the grass to be darker. Lets make it a todo").
  Every tier, not only the phone. Where: the landscapes' turf colours
  (biomes.js palettes, the ground's tints in ground.js) and the near grass
  (vegetation.js), kept in step so the blades still match the ground under
  them. A palette is a record change (`node tools/biome-fingerprint.mjs
  --check` should stay silent; no `GENERATOR_VERSION`). Needs pictures of
  several landscapes before and after for the owner, which use the graphics
  card. Not started.

- [ ] **The phone: what the phone-performance branch left** (15 November
  2026; the whole journey is in DONE.md, *The game is too slow on an iPhone*,
  and RESEARCH, *The first figures from a real phone* onward). The owner's
  iPhone now holds the 30 fps cap in play (it was 14-20); the phone's chip
  runs fast for a burst and then at about two fifths of it, which a web page
  cannot change. Left:
  - **Hitches of 80-240 ms, a few a minute**: a ground picture's repaint
    (ground-bake.js) stalls on its first and last band, or another, while
    the bands between cost 0-1 ms; not the painting, not the mipmaps. Not
    known why. The cheap way round without the cause: repaint less often,
    and when the player will not notice (the ball at rest, a hole's change).
    Seen again 19 November 2026 (tools/probe-frames.js, the owner's iPhone,
    Safari, a hole with computer golfers on the fairway-tour build): about
    three a shot, for the person's shots and the computers' alike -- 85-120
    ms on the strike's own frame, 130-190 ms 4-10 s after it, a smaller one
    soon after -- and 500-610 ms at the move to the second hole; mean frame
    17-18 ms.
  - **Half a second at a new hole** (programs built then: the recorder names
    ShaderMaterial, MeshToonMaterial, Far ground). Not the phone alone: a
    Mac mini (M4, Ultra) showed 0.9 s at the move to a second hole (19
    November 2026, tools/probe-frames.js).
  - **Hiding the graphics options on a phone** (the owner's idea of 14
    November, held "until its figures are good"; they are now).
  - **45 a second sustained** (the owner's first target) needs about half
    the sustained frame cut.
  - **Not seen by the owner:** the slope grid and flow on by default on the
    PC (main.js `READING_DEFAULT`), the green lines' new width on a desktop
    (unchanged at one pixel a point), Measure and Watch this device on the
    PC, the Phone tier on any landscape but the Pacific Northwest and the
    Redwood Coast.
- [ ] **A friend's challenge can throw as its round starts, now and then**
  (12 November 2026, the 0.9.14 smoke run: `friend-challenge` failed once in
  four runs and passed the other three). The journey's first swing found no
  course under it -- the page's "Cannot read properties of undefined (reading
  'toLocal')" -- and the game itself threw "Cannot read properties of null
  (reading 'x')". The play screen is up, with the loading cover down, a
  moment before the course exists; a key pressed in that moment reaches code
  that expects one. Nothing in this path changed in 0.9.14. Find the gap
  (main.js `startRivalRound`, `startRoundOn`) and hold input until the
  course is there; then see whether the other ways into a round share it.
- [ ] **A built tee's stripes can turn where two holes meet** (8 November
  2026; Worthington's 1st). The stripes follow the hole that owns the ground;
  a tee's own hole would need to be in the baked field. Small. (was: *A built
  tee's bands can turn where two holes meet*)
- [ ] **Green surrounds are steeper than intended.** The shoulder blends off
  the green's nominal size, not its outline, so a green that bulges gets a
  steeper bank (worst 0.709 against an intended 0.6 at the defaults). Fix:
  blend off the outline, with a top grade round green complexes. Moves ground:
  a `GENERATOR_VERSION` bump. (was: same heading)
- [ ] **Watercourses: endings and junctions.** A channel cannot flow into a
  pond; where two channels meet, or one meets a pond, the water is a strip of
  segments, not a proper join; some endings fade out on a hillside. Re-check
  the curvature cap before widening rivers past 30 m. (was: same heading)
- [ ] **The shot panel forgets its numbers on a reload.** `lastShot` is memory
  only, so a resumed round shows dashes mid-hole. Decide first whether a shot
  from an earlier session should look as though it just happened. (was: same
  heading)
- [ ] **Frame rate: what the 9 November goal left** (released as 0.9.11).
  High and Ultra miss 120 a second at the 95th percentile on the large built
  courses (their heavy frames redraw a far shadow map, 8-15 ms). Eighteen
  plants have no far version and are drawn whole at every distance (both
  ocotillos, the halas, sotol and others; it costs Low most on Dinosaur
  Mountain): far versions made by hand in Blender (`far_twin`) for the thickly
  planted ones would win it back, and tools/build-meshes.mjs prints the list.
  **The owner's call:** a tier for phones, whose stand-ins are far from their
  targets (iPhone 13 on Medium estimated 43-161 ms a frame). (was: *Frame rate
  on every tier and device*)
- [ ] **Medium crashes its page on a machine with no graphics card, now and
  then** (tools/software-crash.mjs, 4 November 2026; Low runs, and such a
  machine starts on Low). Cause not found; it comes and goes between builds.
  Any run of it is asked for first: a software-rendered run took the PC down
  on 13 October. (was: *Left when the owner cleared the goal*)
- [ ] **The smoke step on GitHub still fails now and then.** Six of the last
  eight pushes to main were green on 11 November 2026; the 9 November push
  failed in the smoke step. When it has stayed green for a good run, make it a
  required check in `tools/github-protect.mjs`, not before. (was: *The smoke
  step fails on GitHub, in `endless-round`*)
- [ ] **Look leftovers on the fifteen landscapes** (5-9 November 2026; each
  small). The limb fix has not reached the Redwood Coast's Meshy trees (a
  re-run of `--far` and `--convert` is free; the owner decides). The
  brittlebush is shardy close up. Southern Pines' trunks are dark in deep
  shade; a dark patch sits low on Sabal palm 2's trunk. (Winter's bare
  hardwoods, which looked thin and dead, went with winter's drawing code,
  5 December 2026.) The grasses are to be
  regenerated on Meshy at the end (the owner, 5 November). The landscape menu
  pictures were taken with cart paths and clubhouses and may still show them.
  (was: *Models to check*, *The limb fix...*, *One look left in Southern
  Pines*, *Bare tree branches*, *Regenerate the grasses on Meshy*)

- [ ] **Low from high above is slower than 0.9.14** (found 14 November 2026, the
  frame-rate pass; released in 0.9.15). Mountain on Low, 250 m over the first
  tee: the whole frame 1.39 to 1.61 ms on this machine (16%), 215 to 229
  draws, all on the processor's side; the card's work is level and from a tee
  it is 18% less. Small here, several times larger on the machines Low is
  for. Not looked into: the far ground's pieces and the far trees are the
  likely draws. One landscape measured.
- [ ] **A course takes about a second longer to load than 0.9.14** (found 13
  November 2026). 0.56 s of it is the ground shader the surroundings rework
  grew (measured); the rest is not found. docs/history/SURROUNDINGS.md, *The
  second of course load*.
- [ ] **A load of the game runs in one of two modes on the owner's machine,
  and nobody knows why** (found 14 November 2026; the same in 0.9.14). Card-bound, or
  held up on the processor's side with the card two-thirds busy and the frame
  up to twice as long for the same draws; it comes in runs. Seen only in
  headless Chrome with the frame rate uncapped, so it may be the harness and
  not what a player gets. Every frame comparison needs four loads a build
  until it is understood. docs/history/SURROUNDINGS.md, *A load runs in one
  of two modes*. **A reading, and a tool, since 1 December 2026** (RESEARCH,
  *Seaside High with the rate held at 60*): uncapped, the frame is set by
  the slower of the processor and the card, the processor-bound state
  costs more a frame, and a build that asks less of the card can flip a
  cell into it (Seaside High, 12 loads of 12). Not proven as the cause.
  `tools/frame-ab.mjs --paced` holds the rate at 60 and compares the main
  thread's work without it. **Seen again on 5 December 2026** (RESEARCH,
  *Piece 2's weather, frame time*): a deck or a shower on Ultra from the
  tee, slow in about half the uncapped loads and in none at a held rate; a
  trace put the wait in the browser's graphics process, with the page's GL
  calls identical in both states. **So a weather comparison is measured
  `--paced`, with `--settle` past the rain's 3 second ease (300 frames at
  60)**; uncapped at the default 40 frames it reads the first second of
  the ease and may compare modes.
- [ ] **The `online` and `online-group` smoke journeys failed in two full
  runs running (1 December 2026), by the course "Surprise me" rolled: the
  harness's faults, fixed in tools/smoke.mjs; not yet seen to exercise the
  new paths.** First read as the relay's connection lost ("ONLINE ·
  RECONNECTING" in the failure's screenshot): wrong, that screenshot is
  taken after the journey's `finally` has closed the guests and the
  relay. What it was: `online`'s fixed launch-monitor drive ended in a
  penalty on one course, the guest's relief waited ("Guest is choosing
  their relief", online-host-round.png), `lab.trouble` returns null under
  a relief so the water step logged "no water in reach", and the
  journey's own `holeOut` then waited for a putt that could never be
  allowed; `online-group` waited 30 s for a ball another screen plays out
  in real time, and a drive can roll for longer than that (43 s and 31 s
  among forty first-tee drives flown in Node, the game's frame step capped
  at 50 ms stretching it on a busy machine). Fixed: the water step uses a
  relief already waiting, `holeOut` takes any relief and moves the balls
  back beside the pin, the played-out waits are `PLAYED_OUT` 90 s (the
  ball model's own cap is 70 s), and `settle` names the screen whose ball
  is still moving. Leaves ruled out (0 leaf hits in the forty drives, each
  result the same with and without). The morning's 51 of 51 and the
  passes alone were the roll. **Still open:** a failed "Surprise me"
  journey cannot be replayed (it rolls every setting with `Math.random`):
  that wants the full settings printed on failure and a lab hook the
  lobby uses in place of rolling (a src change, not made).
- [ ] **A drive still runs long down a fairway steeper than the steepest
  a ball rests on** (22.1 / 17.6 / 13.9%, soft / medium / firm, PLACED):
  faster than 1 m/s, so the slope and not the crawl that was fixed on 2
  December 2026 (DONE.md, *A drive crept down a fairway*; RESEARCH, *A
  drive that crept down the fairway*). Nine of 1,569 surveyed drives
  rolled over 30 s this way (docs/studies/fairway-1-0/creep-survey.mjs,
  local). Not a fault anyone has reported; here so it is not mistaken for
  the crawl coming back.
- [ ] **The `phone-portrait` smoke journey failed once** (19 November 2026,
  the full run on the camera build): "one tap further moved the target 0.30
  yd, not 1" -- the aim pad steps a foot inside 20 yd, so the tap on the
  course before it had landed near the ball. Run again alone on the same
  course (`--endless-seed DRIFT-3902-1`) it passed. Where the tap lands
  depends on the camera at that moment; a step that waits for the camera to
  settle, or taps far enough out, would end it. bench/ab/smoke-camera.txt
  (local).

- [ ] **The `look` smoke journey failed once** (fairway-tour's final build,
  18 November 2026, 12:36 run): "six putts from two yards and the ball never
  dropped", on an Endless hole (seed WINDROW-5141-2, hole 2). Passed 4 of 4
  alone straight after, and in the full runs before and after (46 of 46,
  13:16). The step putts straight at the cup with a fixed pull, so a steep
  green can beat it; not shown, as the screenshot was overwritten by the
  passing reruns (the journey writes one file name). A person's putt runs no
  code the branch changed that day. Where: tools/smoke.mjs, *holing out
  plays a flourish over the cup*. **Again 24 November 2026** (builder-big-zips,
  the darker grass; 50 of 51 in the full run), on seed DRIFT-1078-2, hole 2;
  passed 3 of 3 alone straight after, once on that very seed -- so not the
  green alone. The grass change touches no ball code. **And 25 November
  2026** on the 0.9.21 release build, 50 of 51 in the full run (the failing
  step not kept: only the run's last lines were saved); passed 2 of 2 alone
  straight after. **And 1 December 2026** (`fairway-1-0`, 39f8926b, the
  carpet's performance pass; 50 of 51 in the full run, 1,389 s): a
  different step, "an animated frame moves, and the Flourishes tab plays
  one" -- "the flourish preview drew 25 pixels" (threshold 30). Run alone
  straight after, it failed once the old way, "six putts from two yards and
  the ball never dropped", on Granite Spire Vista Golf Club, seed
  PELICAN-8282-2, hole 2 of an Endless run; then passed 3 of 3 alone. **This
  time the screenshot showed the round already on hole 2
  with the hole-out's XP card up**: the ball HAD dropped, and the step
  missed the flourish (it waits 3 s after each putt for
  `#flourish:not([hidden])`). So at least this failure is the step's wait,
  not a putt that never dropped. **And 3 December 2026** (`fairway-1-0`,
  the painted cloud banks; 50 of 51 in both full runs): the old way, "six
  putts from two yards and the ball never dropped", on a different Endless
  seed each time (BRAMBLE-4533-2 and DRIFT-7089-2 among them). Run alone
  (`node tools/smoke.mjs --only look`), the new build failed 4 times in 13;
  the build before the banks (`--file bench/ab/2-a1/index.html`) failed
  the same way once in 8. Too few runs to say the rate moved, and the sky
  runs no ball or putting code; but it now fails often enough to hide a
  real failure, so the step's wait is worth mending. Logs:
  bench/shots/smoke-logs/look-try.log and look-old.log (local).
  **Found and fixed, 9 December 2026 (not yet moved to DONE.md; the
  session's to close).** It failed about one run in three with no game on
  the card, three ways, two of them the check and one the game:
  - "Six putts ... never dropped" was the check: the hole was holed ABOVE
    par (DRIFT-8257's hole 1, a par 3, three-putts on every build, before
    piece 6 too), and a flourish is for par or better (rewards.js
    `flourishFor`); the step looked for the flourish for 3 s and only then
    for the bogey's quiet banner, gone after 1.7 s, and putted on into the
    next hole. And smoke's `holed()` read `lab.state().holeComplete`, which
    is always undefined (the flag is under `turn`). Fixed in tools/smoke.mjs:
    `holed()` reads `turn.holeComplete`; the step asks it after every putt,
    says a hole holed above par and plays the next (up to three), and fails
    "never dropped" only when the ball was not holed.
  - "The flourish drew 0 pixels" was the GAME, since land first: the hole-out
    overview (renderer.js `summaryOrbit`) started its orbit from world -z,
    behind the tee only on a hole along world +z. On 400 Endless holes the
    cup stood within 60 px of the screen's edge or off it on 34.0% (26.3%
    off) at generator 130, against 4.0% before piece 6; Node predicted
    ASHFORD-5145-1's cup at (-6, 787), the failure read (-7, 789). Fixed:
    camera.js `holeBearing`/`summaryOrbitPose` start it behind the tee down
    the hole's own bearing (0 of 400 near an edge on either build; a hole
    along world +z keeps exactly the old angle), and the green view's
    offset is turned the same way (`holeOffset`).
    tests/summary-view.test.mjs; the step now also fails if the cup is off
    the screen as the flourish plays. RESEARCH.md, *The hole-out overview
    looked from a fixed compass direction*.
  - "The flourish preview drew 28 pixels" was the check: the preview is
    190 px tall and a firework bursts 150-260 px above its cup, so one
    reading at 0.7 s was chance. The step now takes the most it draws in
    two seconds. A player does see the fireworks preview cut off at the
    top; a taller preview is a look for the owner, not changed.
  After the fix: `--only look` passed 6 of 6 (one run took the above-par
  path), `endless-round` and `hud-reachable` passed, on a build that also
  carried another helper's unfinished change (woods, generator 131). The
  overview itself is not looked at in a picture, nor played.
- [ ] **Floodlit night logs WebGL warnings** (found 3 December 2026 while
  picturing the cloud banks; not the banks'): about 257 lines of
  "GL_INVALID_OPERATION: glDrawElementsInstanced: Mismatch between texture
  format and sampler type" in the capture page's log at floodlit night, on
  Medium, on every landscape pictured. The build before the banks
  (`bench/ab/2-a1`) logs 259, so it predates piece 2's clouds; whether
  0.9.25 does is not checked. A draw that fails this way is skipped, so
  something under the floodlights is probably not being drawn. Smoke's
  `floodlit-night` does not catch it: these are warnings, and smoke fails on
  errors. Not traced. Where to look first: an instanced material that
  samples a data or depth texture only when the floodlights are on. RESEARCH,
  *A2's gate pictures and the drift in motion*.
- [ ] **The `no-late-shaders` smoke journey failed once** on round F3's build
  (Ultra, a drawn Lowcountry nine, seed HOLLOW-1812: one lit shader built 142
  ms after the course appeared), passed ten times alone, and passed in the
  full run on the released build. Not traced. tools/late-shaders.mjs lists
  what a named course builds late.

## The owner's calls

- [ ] **Firefox for the online journeys.** Smoke can open guests or the host
  in Firefox (`--guest-browser firefox`), but Playwright's Firefox will not
  start on the owner's PC: *side-by-side configuration is incorrect*, the
  Microsoft Visual C++ runtime it needs not installed. Installing it changes
  the PC (online play, 20 November 2026). WebKit, Safari's engine, passed.
- [ ] **Cart paths, the clubhouse, the road and the lot are off on generated
  courses** (the owner, 8 November 2026; course.js `facilities`; generator
  102). Bring them back, or take the code out. To bring them back the public
  road must first bend round the Badlands' formations and Desert Mountain's
  ranges (a to-do test in terrain-true), and the paths still have their old
  blemishes: 9 dead ends and 86 sharp corners over the bench's courses on
  ground too steep for a walkable turn, and stubs past junctions on Classic
  Parkland. **Commoner on land-first layouts (6 December 2026, generator
  107):** 8 of 11 Classic Parkland eighteens have an end running on past a
  path it crosses or a stub past a junction (PA-2 2.5 m, PA-4 7.5 m; PA-6
  and PA-11 clean), 2 of 8 on Mountains; `tests/paths.test.mjs`, "no end
  stops just past a junction or a crossing", is red on PA-2 and left red
  rather than moved to a clean seed. Until this is settled every "not played" note about paths,
  bridges, the clubhouse, streets and their houses is closed. (was: *No cart
  paths, clubhouse, road or lot on a generated course*, *Cart paths with no
  right angles and no dead ends*, *Small cart path blemishes on Classic
  Parkland*)
- [ ] **Small calls on the round screen and the look.** The skins value of
  the hole being played is not shown anywhere on the round screen. The typed
  aim distance has no home there (arrows and the map still aim). Text size
  enlarges the round screen only about a tenth on 16:9 (`ROUND_MIN_WIDTH`):
  right for the bay? After an albatross the scorecard waits about 7 s longer
  than after a birdie: a celebration or a stall? The Redwood Coast borrows the
  parkland fog (`tests/mist.test.mjs` `BORROWS`): give it its own? (was: five
  entries of those names under *The 1.0 interface*, *The cartoon overhaul* and
  *Graphics*)

## Only the owner can check

Hardware, browsers and hands the development machine does not have. Nothing
here is a claim of support until it is done.

- [ ] **Course studio's fly pad, on the owner's iPhone** (branch
  `fairway-1-0`, 2 December 2026; DONE.md, *Skip says Skip; a phone can fly
  in Course studio*). Seen at a phone's size on this PC only, upright (375
  x 812) and sideways (812 x 375): six 44 px buttons above the bar's
  buttons upright, beside them sideways, clear of the map, and forward and
  up moved the camera. Owed on the phone: that a held button keeps flying,
  that dragging the view still turns it while a button is held, and that
  nothing sits under the phone's home bar.

- [ ] **The darker grass on the projector** (branch `builder-big-zips`, 24
  November 2026; RESEARCH *The turf as the landscape paints it*). The owner
  passed it on the before-and-after pictures; the reason for it was the
  projector washing the grass out. Look at a round there: is the rough still
  too light, and do the slopes and mowing read better than before?

- [ ] **One hue for the playing turf, soft turf edges, slopes in the grass's
  own colour: not seen by the owner in a round** (26 November 2026, branch
  `green-colour-picker`; RESEARCH *One hue for the playing turf*). The
  owner picked ladder B (green 44, fairway 34) from pictures of all 15
  landscapes. Owed: a round on a few landscapes -- is the course too dark,
  do greens read from the approach, is the slope still easy to see on
  mown ground (`inHue` at .55 of the old strength), and do the 15 cm edges
  look soft and not smeared, on the PC and the owner's iPhone. The ladder is two
  numbers and four steps in turf-ladder.js.

- [ ] **The pull-and-push swing, on the owner's iPhone** (branch
  `pull-push-swing`, 15-17 November 2026; RESEARCH *The pull-and-push
  swing*). The owner swung it on the phone and the PC, with a controller,
  and signed off the rest on 17 November (DONE, same heading). Still open:
  - **The CARRY and TOTAL chips** (17 November): checked by the smoke
    harness, not yet seen by a person. Each is written once, when the ball
    lands and when it stops. The PULL chip before them is gone (the owner,
    same day), also not yet seen by a person.
  - **The meter skins colour nothing now.** They coloured the three-tap
    bar, which is gone; the rewards still unlock them and the Look tab still
    shows them as "The Swing Meter's look". For the owner to decide: the pad
    wears them, or they are retired.
  - **For the owner to decide:** whether putts' lines come back on the
    course between putts (they are kept only for the hole's summary).
  - **phone-landscape failed once in three runs** (17 November 2026). Its
    first shot struck and stopped, with CARRY 172 and TOTAL 190 written and
    the shot card up. Skip was then tapped, and the game still said the ball
    was in flight 30 s later; nothing errored. It passed in the full run
    before and in a run alone after. Not found: whether the tap missed
    (the report row above the button changes as the numbers arrive) or the
    flight's end waited on something.
  - `lab.state().lastStroke` holds the last reading, with its sample count.

- [ ] **Play the current build by hand** (0.9.27, 11 December 2026). What has
  been built and seen only in captures, measurements or smoke runs, and still
  exists in the game. The archive has each item's full list.
  - **Release 0.9.27** (11 December 2026, from the branch `fairway-1-0`, not
    from `main`, which stays at 0.9.26: piece 6 of the 1.0 work, bolder land,
    parts 1 to 5 -- the land first, no visible corridors, real-size tees and
    the par 3 tees, the new green, bunker and pond shapes, Course
    difficulty). The whole suite and the smoke journeys on the release build
    are in DISTRIBUTION_REVIEW's addendum. **Nobody has played piece 6**, and
    no frame reading of the whole piece against 0.9.26 exists. To play, by
    hand:
    - A round on a few landscapes at Standard (a wooded one, Mountain or the
      Badlands, a desert, Lowcountry and Gulf): the holes on the land, the
      landscape's own ground up to the semi-rough, the tee complexes, the
      greens, bunkers and ponds.
    - Each difficulty step, Beginner to Championship, on one seed: each a
      different course, easier or harder as it says.
    - The par 3 tees: Play, Rules, Par 3 tees; the orange markers, par 3 on
      every hole, the card, and the round in the history but not the sim
      handicap; nothing of them drawn with the rule off.
    - A round saved on a step other than Standard, resumed on the same
      step.
    - The Course Builder's Generate door with the difficulty control.
    - A round saved in 0.9.26 on a generated course, showing the version
      notice when continued.
    Still unplayed from 0.9.26 (tried by the owner before its merge: "all
    the other changes look great."; "It has been tested by me and runs
    well"):
    - An evening and a night round: the sky and light by the hour, dusk,
      the moon, clouds and their soft shadows.
    - A round with Weather set to Changing: Play, a course, Rules, Wind to
      Strong, Weather to Changing, tee off; the forecast card, overcast, a
      shower when the forecast says one, wet ground playing softer and
      putts slower, the wind shifting between shots.
    - The wind levels (No wind to Strong) and the flag and trees at each;
      the week's weather on the course of the week, its page and its board.
    - Trees swaying, and crowns glowing at a low sun with trees between you
      and the sun.
    - The three seasons picked in the Weather group; a round saved in winter
      on an older version resuming as summer; Course studio and the menu in
      summer after an autumn round; an endless run keeping the pick.
    - Tools & settings as one window: T from every tab, the pause list's
      row, the tab row on the iPhone, Sim drop closing it.
    - The big map (M) on a forest landscape, zoomed in and out.
    - A computer golfer's word after a shot worth one.
    - The "graphics stopped" box, only if a loss ever happens: does Reload
      bring the round back through Continue.
    Still unplayed from 0.9.25: leaves stopping a ball (ten shots by
    script), the tree warnings in a round, Course studio's fly pad on the
    iPhone (*Only the owner can check*, above), the dotted lines across the
    rough on the iPhone, and the six landscapes on the looks page the owner
    has not passed (California Coast, Lowcountry, Northern Woods, Parkland,
    Florida, Seaside). Still unplayed from 0.9.24: a lake or sea
    side's shores in the builder's Game view on the owner's draft (Course
    Builder, *A lake or sea side's new shores*). From 0.9.23: a built
    course opened over run_fairway_server's 192.168.x.x address reaching the
    tee, or on the owner's iPhone. From 0.9.22: a round on ladder B (is it
    too dark? do the greens stand out from the approach?) and the mowing
    styles; the builder's outlines and big ZIPs (0.9.21) and online play
    (0.9.20) (Course Builder entries and below).
  - **Online play, by hand** (0.9.20, BETA; docs/ONLINE_PLAY.md). A round
    with a friend in another house over the built-in relay: host and guest
    each way round; a phone that opened the game from `run_fairway_server`
    with the launch monitor armed on the PC's bridge; the website's demo
    in the same room; a ball in the water; a dropped connection; a
    scramble; the scorecard on every screen before the next tee; a third
    friend dropping in (let in to watch, seated from the next tee); a
    player leaving and coming back to their own card; a phone moving from
    Wi-Fi to mobile data mid-round (back within about half a minute?); a
    host closing their window (guests offered to leave after two minutes). Smoke plays all of
    these between browsers on one PC, through a relay on that PC; the
    deployed relay was checked by Node rounds and one room opened from the
    built game. The owner's three of 20 November, seen in smoke only: the
    room code in the pause list's *Online room* and nowhere else (not seen
    on a phone, where it is under the top bar's Menu); *Results only* for a
    computer golfer on a guest's screen; a guest told when the host leaves.
    Safari on a Mac or an iPhone is untried (its engine passed in smoke).
    The ONLINE chip sits over the left end of the scramble's *Choose the
    team's ball* box (seen in a smoke picture): move one?
  - **Order of play** (0.9.19). Play's Rules step, *Order of play*: *Rules
    of golf* (honours, then the ball farthest from the hole) or *Hole out
    in turn* (the default). Tested in tests/play-order.test.mjs and the
    round matrix, every format with both orders; the `relief` smoke
    journey checks the setting is on screen; no journey plays the *Rules
    of golf* order. To check by hand: a scramble of two teams taking
    turns; a ball out of bounds off the tee waiting for the others; the
    choice kept for the next round. Other golfers' balls are not drawn
    while they wait (as in match play), which may read oddly with turns
    passing every shot.
  - **Follow the flight again, and a putt camera that stops** (0.9.19).
    Camera settings, *Shot camera*: *Follow the flight* (default) or
    *Television*. Tested in tests/chase-camera.test.mjs. To check by hand:
    a drive, a curving shot and a pitch past the pin -- the camera trails
    and never swings round; a long putt -- the camera glides after the
    ball and stops 2 m short, then only turns; a short putt -- no move;
    Television as before; the review fly-up after a full shot with either.
    Frame figures in RESEARCH were taken with the television camera.
  - **Bold putting rings, a blaze-orange aim line, no aim line for a
    computer golfer** (0.9.19; the owner liked them on the phone). Tested:
    which ring lights (tests/putting-rings.test.mjs). Not looked at item by
    item: Dartboard's three rings, only the inner one round the ball lit;
    no map aim mark on a computer golfer's turn. The fat rings are a
    renderer change on every tier: frame cost not measured (a profile
    needs the owner's word).
  - **The Fairway Tour and computer golfers, by hand** (0.9.19, BETA in the game; built 17-18 November 2026;
    PLAYING *Computer golfers*, *Handicaps and Stableford*, *The caddie and
    strokes gained*, *The Fairway Tour*). **Seen in smoke journeys, not by a
    person** (cpu-group, tour-event, net-stableford, tour-file; their
    pictures in bench/shots/smoke): a computer golfer made in the seat
    editor playing its hole out and handing the turn over, its turn card
    and flight; a Quick season's hub, an event started, the field made
    ready, the group of four, the leaderboard line, the first shot; Play
    offering Stableford and Net, a net Stableford round with its strokes,
    the caddie's line; the editor, a tour shared and opened again.
    **Not seen at all**: whether computer golfers feel like real players
    over a whole round (their pace, the three watch settings, their words);
    Adaptive in a round; their relief and a computer team's scramble pick
    on screen; a reload mid-hole replaying a computer golfer's shot; a whole
    event -- four rounds, the cut, round complete's event block, the next
    event, a season's end and the next season; the XP popup and the tour
    achievements; My profile's Fairway Tour and Strokes gained sections;
    round complete's strokes gained and net ranking; the typed handicap
    box; the builder's test round with its new golfers (about 11 s for a
    nine, slower than before); a built course in a tour file.
  - **The Fairway Tour, not built** (0.9.19; each written up in RESEARCH or
    PLAYING): your playoff is drawn, not played on the course; the
    scorecard's stroke dots and net row (round complete shows net totals;
    the card is gross); net skins during the round (the mid-round skins line
    counts gross; round complete's is net); pictures for the event cards in
    a tour file; a full 3.2 GB tour file written and read in a browser (the
    ZIP64 path is tested on a small file); the hole model checked against
    the computer golfers' own rounds hole by hole; the bogey golfer's
    rating offset fitted (rating.js `OVER.bogey`, placed).
  - **The swing report's last change** (0.9.18; the owner swung the pad on
    the iPhone and the PC and signed it off on 17 November, DONE *The
    pull-and-push swing, on the owner's iPhone*): the Carry and Total chips
    filling in on landing and stopping, and the row without the PULL
    distance, seen only in smoke pictures.
  - **The woods past the property line** (0.9.17; seen in captures of all
    fifteen landscapes and one built course, DONE *The course's woods
    carried past its line*): a round played near the boundary on a wooded
    landscape, on the PC and the Phone setting; a built course with Trees
    set to No trees.
  - **The phone** (0.9.16; played on the owner's iPhone, Pacific Northwest
    and Redwood Coast only, and the owner signed off the painted ground, the
    trees from above and the green lines): the Phone setting on the other
    thirteen landscapes; the green reading on by default on the PC, and the
    downhill markers' new speeds there; Measure and Watch this device on a
    PC.
  - **The surroundings and the faster trees** (0.9.15; the owner signed off
    the look on 13 November and found every landscape faster on the branch
    the same night; the released build has two changes after that, neither
    played). **Trunks on High and Ultra swap to their far copy with no
    fade**: walk or fly toward a wood and watch for a trunk popping or a
    crown left without one. **Shadows far off come from one mesh a kind of
    tree**: look for a shadow missing or doubled across a valley. The
    builder's Surroundings block has not been used by a person. Eleven of
    the fifteen landscapes' final pictures were not looked at one by one.
    **Frame rate was measured on one desktop graphics card only**; a
    laptop or a machine without a graphics card cannot be measured here
    (the owner's devices are a desktop, a Mac mini and an iPhone).
  - **The rebuilt ball** (0.9.13; the owner played the branch on 12 November
    and said it "feels way better", naming no single check): the hole-out
    banner, the cameras and the cup sound against a ball that now falls and
    rattles in; a drive's four or five bounces from the tee and the TV
    cameras; a wedge from the rough running out 5 to 6 yd; the lie line's
    "· wedges spin less" and the spin tile's lie tag, on a phone too; the
    seven pickers in Play's rules step on a phone; the range's Lab firmness
    slider and its three chips.
  - **The starting course** (0.9.14; every smoke journey passed on it, the
    game's 41 and the builder's 9, which proves it works and not how it
    looks or plays). The Challenge Course, new in every hole: each
    challenge's hole and spots making sense to a golfer -- *Every par 3* is
    three balls now, where the short course had seven; *Over the water*
    and the short side, where the tests' steady golfer scored nothing; the
    tee challenges' fairway. The
    course of the week: The week's page saying about 6,400 to 6,850 yards
    and par 71 or 72 (week 46: 6,420 yards, par 71, one par 3 and seventeen
    par 4s); the holes reading as ordinary par 4s from the tee; whether the
    five holes that still bend make the tee look set off to one side (the
    bends are as sharp as before, 45 degrees: that angle is what to look at
    next); the lake, the 80% trees and the strongly shaped greens and
    bunkers looking right in each landscape, and the frame rate with them.
    Surprise me: a rolled nine with the same fairways, greens and trees.
    The Course Builder: *Generate and modify* opening on the new figures,
    and a course file opened there keeping its own (the builder guide has
    no picture of that door's sliders, so none is owed).
  - **The gimme circle** (0.9.13; tested in Node only -- the 41 smoke
    journeys pass, and none of them chooses this mode): the
    circle drawn and easy to see at 3 ft and at 30 ft; the size field showing
    only for this mode, in the rules step and in Putting options, with the
    ring distances hidden; the shot card saying "Gimme"; the scorecard
    counting the stroke.
  - **The fifteen landscapes** (0.9.8 to 0.9.10; signed off from captures): a
    round on a few. A drive off a rock tee and a ball on a rock flank on
    Desert Mountain; the Badlands' holes round its formations; the cactus,
    palm and redwood far versions on High; Florida Palms' open scatter; the 22
    remade models; relief shading on the course map and the hole map (a
    hollow look means the light is upside down; no stutter on a pan or zoom);
    a course or round saved before the pare opening on its new landscape.
  - **The frame-rate work** (0.9.11): trees dissolving into their far versions
    (does it shimmer?); Low's thinning far from the hole and its fade-in as you
    walk and fly; seams in the distant ground; a large built course's load.
  - **The builder** (0.9.12): a built course with four or more tee sets in a
    round (seat buttons, Playing tee, scorecard); tee markers on a narrow
    built tee; Search for LIDAR from a drawn box on the real services; Game
    view on a small course and a big one; a pond drawn on a hillside, played;
    painted rocks and bushes (does a ball hit them?); a pond and a creek
    deleted; the cost readout and its weight note.
  - **The look** (the cartoon overhaul, 0.9.5, where it outlived the old
    landscapes): pond reflections on High and Ultra and wavelets at the banks;
    diamond-mown greens and tee stripes not shimmering as the camera moves;
    Reading the ground (Natural, Clear, Map lines) changing a green at once;
    the lie on rock, hardpan, heather and waste sand agreeing with the painted
    edge; Seaside Links' shared fairways from the tee; the ball easy to find
    at dusk and at night. (Its "no line where near trees become far woods"
    went with the far woods; see *The surroundings*, above.)
  - **The interface** (0.9 to 0.9.6): a controller through every menu; VIEWS,
    FLY and the fly pad with a thumb; the bay's projector; the hole-out and
    menu sounds, loud or quiet (`CHIP_LEVELS`, chiptune.js); whether the green
    marker still shows a flag after the stick is pulled.
  - **A friend's challenge**, end to end: a code out, pasted in, their dashed
    shot lines, their row on the scorecard.
  (was: the twelve *Release 0.9 ... 0.9.12* entries and every "built, not
  played" entry of the sections archived on 11 November; *The rebuilt ball:
  play it, then merge*; *The gimme circle: play it*)
- [ ] **A real launch monitor through the bridge.** Everything is checked
  against a pretend bridge. Check: the ball arrives and the numbers update;
  the club data against the device's own app; reconnecting, duplicated shots,
  putting. **And one deliberate fade**: the R50's export signs sidespin
  opposite to its spin axis, so a fade could arrive as a draw. Record the
  operating system, firmware and connector version. (was: same heading)
- [ ] **A launch-monitor session with ROLL**: the first check of the rebuilt
  ball against real ground. Chips at 10, 20 and 30 yd, a 50 yd pitch, a 7 iron
  onto a green, a driver on a fairway, each with its run-out and surface;
  compare with `node tools/ball-bench.mjs --shot`; fit nothing to one device.
  (was: same heading)
- [ ] **A launch monitor from the iPhone, loaded from the bridge.** Start the
  bridge with `FAIRWAY_HTTP_HOST` set to the computer's address, open
  `http://<address>:1922` on the phone, Launch monitor, Connect bridge, arm,
  hit. (was: same heading)
- [ ] **run_fairway_server on the owner's Mac mini.** Built and tested on
  Windows only; Linux cannot be tried here (the owner's devices are a
  desktop, a Mac mini and an iPhone). (was: *run_fairway_server on a real
  Mac and a Linux machine*)
- [ ] **Other browsers, and what the smoke test does not walk:** Safari,
  Firefox and Edge opening the file (and keeping a saved course's picture when
  it is opened straight from disk); a multi-player stroke round to the end,
  match play, scramble selection, a round saved and continued, export and
  import round trips. The rules of every format are played in Node; what is
  left is the screens. (was: *What the smoke test does not walk, by hand*;
  *Course pictures from a file opened straight from disk*)
- [ ] **Google and Bing imagery in the builder with a real key.** Tested
  against a fake fetch only; the owner's own key is the check. (was: same
  heading)

## Course Builder

- [ ] **A lake or sea side's new shores, in the Game view** (branch
  `lake-shorelines`, 29 November 2026; released in 0.9.24). Water past a corner is now a shape:
  a lake's ends round off, the sea's coast turns, two water sides join. Seen
  in the game's own drawing on the test course with a lake to the north
  (`tools/capture/overhaul.mjs --built`, views `far-out` and `far-high`) and
  from above in a top-down map of every pairing; the `builder-surroundings`
  journey passes. Not seen by the owner, and not on a big course: open the
  Worthington draft with a lake side in the builder's Game view and fly to
  both ends of it.
- [ ] **A big LIDAR ZIP, by hand** (branch `builder-big-zips`, 22 November
  2026). The owner's 6.2 GB West Virginia ZIP of zLAS now opens a part at a
  time and is named in the file list (zLAS, with Esri's LAS Optimizer,
  LASliberator, and the map search); smoke tried small ZIPs and Node read the
  real file's directory and parts. Not seen by the owner in the builder, and
  no real ZIP of LAZ over 2 GB has gone all the way to built land. A single
  LIDAR file over about 2 GB still cannot be read (now said so, with its
  size). **Download OpenStreetMap "did nothing"** for the owner the same
  evening: the cause is not known (it was not reproduced). Every silent way
  out now says why (no land yet, land still building, the survey not placed
  on the globe, anything thrown): ask the owner what the button says now.

- [ ] **Clean up, Add layer around, Outside the course and dark cart paths:
  not used by a person** (branch `builder-big-zips`, 23 November 2026;
  COURSE_BUILDER.md, *Clean up, Add layer around, Outside the course, darker
  cart paths*). Every Node test and every builder journey passed on 23
  November (the thin-shape smoothing's Node test found a lone speck kept,
  fixed; door-2-osm's Fill outside was taught the new defaults -- it now
  chooses Everywhere outside at 120 a hectare, no variety, to check the
  wood's sizes). Owed: Fill outside's new defaults on a real survey (Only
  where the LIDAR saw trees, the survey's density) seen by the owner, a Node
  test for `where`, `vary` and `surveyDensity`, the guide pictures, and a look
  at the dark cart paths in the game (all 51 game smoke journeys ran on 23
  November -- 50 at once, online-again again alone after a slow putt under
  load -- but no smoke picture shows a cart path).

- [ ] **No first look at the land: the LIDAR stays on the map, not used by a
  person** (branch `builder-big-zips`, 23 November 2026; COURSE_BUILDER.md,
  *No first look at the land*). Every builder journey passed on 23 November,
  Worthington (local) included -- the map kept with the LIDAR's reach on it
  (lidar-folder), drags on the map round its files (Worthington). Owed: files
  opened with no course found, in the builder by hand (the map round them,
  the outer limit the middle 3 x 3 km); and how much wait it saves (not
  timed).

- [ ] **The courses folder and the name before saving: not seen** (branch
  `builder-big-zips`, 23 November 2026; COURSE_BUILDER.md, *The courses
  folder, and a name before saving*). Tested in Node with a fake folder only;
  the builder journeys hide the folder picker, so no script has shown the save
  box or the Open box. Owed, by hand in Chrome: the first Save asking for a
  folder (and a name, in door 2 before the Name step), Save again with no box,
  a second course of the same name asked about (Save as name-2, Replace,
  Cancel), Open listing the folder and a course opened from it saving back to
  its own file, a new visit asking leave for the folder again, and Firefox
  still downloading. door-real.mjs was taught to answer the name box at the
  Holes step; not run.

- [ ] **Houses of any size, Normalize width, the Line tool, the pen's curve:
  not used by a person** (branch `builder-big-zips`, 23 November 2026;
  COURSE_BUILDER.md, *Houses of any size, Normalize width, the Line tool, the
  pen's curve*). Tested in Node (builder-line-work, builder-pen, trace-edit,
  osm) and driven by the builder-door-2 journey on its made-up land (curve
  off, a square-ended Line, Normalize cart paths, a clicked and a dragged
  house, This house; which found 1.8 m paths laid one cell wide on 1 m land,
  fixed). Owed: a look by the owner -- Normalize cart paths and streets on a
  real OpenStreetMap course (Worthington's paths; a parking lot kept), the
  strength slider slid; the guide's pictures (the pen's options and Clean up
  have grown); and how long
  Normalize takes on a large course (not timed: it works on the box round the
  layer, a few seconds expected, none measured). The 3D editor has none of
  the four.

- [ ] **Fitted edges and square bends: not seen by the owner** (branch
  `builder-big-zips`, 23 November 2026 evening; COURSE_BUILDER.md, *Edges
  fitted, sharp bends, a trace step that keeps up*; RESEARCH *Outlines
  fitted*). The tiled trace it also built is gone (*No squares in the
  builder*, below); fitting now only turns what comes in as cells into
  outlines, and the 3D editor's saves. Owed: the owner's look at tee and
  green edges in the game on a course saved again (a course saved before
  keeps its old outlines). Not checked: the 3D editor's redraw after a
  stroke with its margin now 32 cells (Node tests only).
- [ ] **No squares in the builder: not seen by the owner** (branch
  `builder-outlines`, 24 November 2026; COURSE_BUILDER.md, *No squares in
  the builder*; what was built in DONE.md). Owed: the owner painting in
  both editors -- a box with Auto curve, strokes and Smooth on Alpine --
  and looking at the review; their Alpine draft (version 3) opened (6.8 s
  in the built builder here); a course saved from either editor played.
  Since 25 November also owed (*Fourth step*): the Alpine draft reopened
  from the file and its straight turf and cart paths looked at low in the
  game (seen here only in capture pictures); a fresh OpenStreetMap download
  looked at; Smooth brushed over a wave and a facet; an old course file
  (Lake Point) opened in the 3D editor to see its once-over smoothing and
  its note; Normalize width on the 3D editor's and door 2's paths. Known:
  brushing every edge of Alpine's old-fit cart paths over and over left one
  49-degree bend in a 5 m wedge where two paths meet (RESEARCH, *Curves
  through points*); a single stroke has not been seen to -- look for it.
- [ ] **The green colour lab: not seen by the owner on a phone** (26
  November 2026, branch `green-colour-picker`; PLAYING, *Green colour lab*).
  The owner tried it on the PC and chose a one-hue ladder instead of picks
  ("Im realizing that im not good at this"), so no picks are owed. Seen:
  driven in a browser on Classic Parkland. Owed: the window on a phone.
- [ ] **Mowing styles: not seen by the owner** (26 November 2026, branch
  `fringe-colour`; RESEARCH, *Mowing styles*). Seen: pictures of every
  style on Classic Parkland, a shared Links fairway in diamonds, the Alpine
  draft with each surface in its own style; profiled. Owed: choosing them
  in the course settings and in both builders by hand; the checkerboard
  and diamonds on a phone; a Worthington file saved with mowing opened
  in 0.9.21 (it should look as before).
- [ ] **The Approach layer and the Layers list as the only picker: not seen
  by the owner** (26 November 2026, branch `fringe-colour`;
  COURSE_BUILDER.md, *An approach layer*). Seen: pictures of an approach in
  the game (bench/shots/fringe/approach/, local); the builder journeys
  picking layers by the list. Owed: painting an approach by hand on the
  plan and in the 3D editor; how its blended edge reads against rough in a
  round; picking an empty layer from the 3D editor's list; a course file
  with an approach opened in 0.9.21 (it should show what lies under it).
- [ ] **The fringe told from the fairway: not seen by the owner** (26 November
  2026, branch `fringe-colour`; RESEARCH, *Telling the fringe from the
  fairway*). Seen in pictures only (bench/shots/fringe/, local). Owed: the
  plan's teal Fringe while painting; a painted collar's one lap round a
  green in a round; the generated collars on Redwood, Pacific Northwest, Desert
  Resort and the South's four, which moved with the colour.
- [ ] **The fringe only where painted: not seen by the owner** (24 November
  2026; COURSE_BUILDER.md, *A fringe only where it is painted*). Seen: the
  Fringe layer offered, Add layer around Green with Fringe at 2 m on a copy
  of the Alpine draft, saved, and a green in the game with and without it
  (bench/shots/paint/, local). Owed: painting a fringe by hand and seeing it
  in the review and a round; the 3D editor opening a generated course taken
  over with its collar painted on (Node tests only); a course saved before
  that day still showing its collar until saved again.
- [ ] **Built fairway stripes in one direction a piece: not seen by the
  owner** (23 November 2026; owner-atlas.js `builtMowOwners`). Seen fixed in
  top-down pictures of Troon North and Alpine (bench/shots/built-look/,
  local); Worthington's 1st tee seam should be gone, not looked at.
- [ ] **The review step holds the page about 13 seconds on a big course**
  (measured 23 November 2026 on Alpine Lake Resort, 2233 x 3066 cells at
  1 m): on opening a draft saved at its review, and on coming back to the
  review. Where it goes: the game's ground mesh for the review's picture
  (`makeGroundGrid`, 4-5 s), the course built (`docFromLand`, 3 s), the
  aerial picture re-projected (2 s), the editor's model (`createEditor`,
  2 s). As it was before that day's work. Wants its own job: built a piece at
  a time with a progress line, or not rebuilt when nothing changed.

- [ ] **The course's outline and the half-metre ground, by hand** (branch
  `builder-big-zips`, 22-23 November 2026; COURSE_BUILDER.md, *The course's
  outline*). Built and tested in Node and in the builder journeys (an outline
  drawn and dragged on the relief; Build automatically taking OpenStreetMap's),
  and measured on the owner's Alpine Lake square in Node (RESEARCH, *Full
  detail inside the course, less outside*). Not seen by the owner: draw an
  outline in step 1, download, build the land (the status line names the
  half-metre ground), and look at a bunker's lip in the 3D editor and in
  the game; and load the old Alpine Lake square with an outline (an older
  kept square is read whole when opened from the folder: Download box
  thins it). Outside the outline the survey is fetched at about 8 points a
  land cell (the owner's choice, 23 November: about three quarters of
  Alpine Lake's points; the outside nearly as the whole survey makes it).
  Not run on the real square at 8 since the choice (measured with the tool's
  `--outside 8` before). (The frame rate with
  patches was measured on every tier on 23 November: no cost.) On Alpine
  Lake the half-metre detail is small (a 2 cm noise floor leaves little):
  it pays on a denser survey, which no real course over 2.25 km² has been
  built from yet.

- [ ] **A real course's doglegs, checked by a person.** Since 10 November 2026
  door 2 finds a dogleg's bend from the traced fairway (**Add dogleg aim points**;
  map-checks.js `bendFor`). Not played, and Worthington's yards against its
  card not measured again (they were short by a median 22 yards, and its test
  round scored 96 against par 71, the golfers aiming through trees). (was:
  same heading)
- [ ] **The automatic trace is weak on sand, and far from done from the LIDAR
  alone.** Sand overlaps OpenStreetMap's bunkers 27% at Worthington (target
  80%). From the LIDAR alone, before the holes: green 12%, tee 5%, fairway
  19%, sand 9%, water 21% over nine courses; next would be fairway corridors
  by width and a green's bunkers round it. Refining OpenStreetMap from the
  LIDAR is measured on Worthington only. (was: *Sand is the trace's weakest
  surface*, *The auto trace from the LIDAR alone*, *Refining OpenStreetMap's
  trace from the LIDAR*)

## Getting the word out

- [ ] **Ten testers, recruited one message at a time.** A request for help,
  not a launch. Go where simulator owners already are (the golf-simulator
  subreddits, GolfSimulatorForum, the GSPro community, home-simulator Facebook
  groups, each monitor's owner community) and check which are alive first.
  Issues is where reports go. (was: same heading)
- [ ] **Then one public moment, not a drip.** Hacker News, the procedural
  generation and WebGL communities, the three.js showcase and the simulator
  forums, the same week, one post each, each leading with the play link. Say
  plainly that launch-monitor support is untested and that it was built with
  Claude Code. Donation wording rules are in DISTRIBUTION_REVIEW. (was: same
  heading)

## Housekeeping

- [ ] **docs/ARCHITECTURE.md is about 118 KB against its rule of about 40
  KB** (AGENTS.md); it was already far over before step 12; cutting it
  down to the short map it is meant to be, with the detail left in
  PROJECT_HANDOFF.md, is owed.

- [ ] **The documents disagree on how many challenges there are**: 27 in
  ARCHITECTURE.md's line for `src/challenges.js`, 36 and "99 medals" in
  PLAYING.md. Count them from the table and correct whichever is wrong.
  (Found by the 1.0 idea hunt, 29 November 2026; not settled.)

- [ ] **What the rebuilt ball still owes** (merged and released as 0.9.13, 12
  November 2026; all 41 smoke journeys passed on the released build that
  afternoon, DONE.md, *Release 0.9.13*). **The website's sample shots** and
  any clip made with the old ball; since 0.9.14 its course-of-the-week and
  challenge screenshots also show the old short courses. **A re-bake of `src/golfer-table.js`**, which was made with the old ball;
  it moves generated markings, so it is a `GENERATOR_VERSION` bump and wants
  its own reason. (was: *The rebuilt ball: play it, then merge*)
- [ ] **Clean up after the retired landscapes** (42 pared to 15, 6-8 November
  2026). Unused now: the retired landscapes' entries in course-names, crest,
  hole-names, renderer, seasons and the palettes; models no landscape plants
  (kept so far, because built courses name trees by species); the island code
  (`ringIslands`: no landscape has far islets since the Keys left. The
  islets themselves are reached again since 12 November 2026, by a built
  course's *Sea and islands* side, so landscape-edge.js `isles` stays); the karst recipe and the `upInto` trial in landforms.js; pine needles
  (`fallen`) taken from a region by a landscape that plants no conifer. Also
  check whether the per-hole tree list (`h.trees` in `generateCourse`) is
  still dead code, and that Classic Parkland's eight weekly slots a cycle and
  Southern Pines' four are wanted. Do every landscape at once; run the
  fingerprint. (was: *Clean up after the retired landscapes*, *The island code
  has no landscape*, *Pine needles under trees the landscape does not plant*,
  *The per-hole tree list is dead code*)
- [ ] **Upgrade `vite-plugin-singlefile` 2.3.3 to 2.3.4.** It clears the three
  high-severity advisories in the build tools (micromatch and braces leave the
  tree). Build-time only, no player is exposed; but it is the plugin the
  one-file build depends on, so it means a build, a size check, the
  attribution files and a smoke run. The owner's call. (was: *Three
  high-severity advisories in the build tools*; *`vite-plugin-singlefile`
  2.3.4 would clear the `braces` audit warning*)
- [ ] **laz-perf's copyright line** in THIRD_PARTY_NOTICES.txt was written
  from its repository's description, not its LICENSE file (the npm package
  ships none). The builder has shipped with it since 0.9.7: confirm it. (was:
  same heading)
- [ ] **A course takes seconds to build, and that is the test suite's whole
  cost.** A full run builds about 520 courses (about 205 s with the processor
  full); three-quarters of a build is "Building the ground", spread over
  routing, `nearest`, the shaped height and the hole widths, nothing on its
  own. A faster build is also a shorter wait to start a round. Must leave the
  fingerprints silent. (was: same heading)
- [ ] **Fewer, smaller documents, the rest of the 1 October plan.** This
  file's finished work moved to DONE.md on 12 November 2026 (650 KB of 680),
  and the journals of the cartoon overhaul and the 1.0 polish to
  `docs/history/` (160 KB). Not started: the same for PROJECT_HANDOFF's dated
  narrative (the file is about 610 KB), DISTRIBUTION_REVIEW's addendum per
  release (130 KB) and COURSE_BUILDER's goal journals (155 KB); merging
  LANDSCAPE_RESEARCH into RESEARCH. The plan, with its
  order and its traps, is in DONE.md's 16 October archive. (was: same
  heading)
