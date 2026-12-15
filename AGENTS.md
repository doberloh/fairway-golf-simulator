# Working on Fairway

This file is loaded with every message, so it holds the rules and one line of
why each. The incidents behind them are in `docs/RULES_HISTORY.md`.

**Every document lives under `docs/`; `docs/README.md` is the index.** The root
carries only README.md, CONTRIBUTING.md, LICENSE and this file.

**Read `docs/ARCHITECTURE.md` first** (about 4 thousand tokens): the product,
every file, the units, the pipeline and the traps. **Never read
PROJECT_HANDOFF.md, DONE.md or RESEARCH.md whole** -- about 150, 165 and 280
thousand tokens. List headings (`grep -n "^## \|^### " docs/PROJECT_HANDOFF.md`),
search (`grep -n -i "<subject>" docs/*.md`), and read only matching sections.
TODO.md is open work only (about 5 thousand tokens, fine to read whole);
what was finished is in DONE.md. Search PLAYING.md the same way.

Preserve the portable offline single-file build, Cartoon-only graphics,
complete 9/18-hole landscapes, seeded procedural holes, real ball and cup
dimensions, and the current scoring formats. Keep terrain rendering, collision
heights, surface queries and map geometry consistent. Generation changes need
attention to old saved rounds and the GPU data textures. Use focused regression
tests, look at visual changes in the browser, and build before updating
archives. Physical launch-monitor testing waits until requested. A TODO entry
is not permission to widen an unrelated task.

## The 1.0 work is on `fairway-1-0` (from 29 November 2026)

Six big pieces, the first four chosen by the owner from an idea hunt, all
on the one branch `fairway-1-0`: the ground you stand on, sky and light by
the hour, built courses in their real place, Game Night, a fifth the owner
set on 5
December 2026 in place of the Combine and Coach ("Im not a huge fan of
piece 5"; then, after four sets of candidates, "Replace piece 5 with these
things as well as the retained other parts from the previous question
iteration"): the wind's look on trees and everything that is not grass,
more varied bunker and pond shapes, drawing a generated course's layout,
the shot's moments, and hole introductions (TODO.md, *Fairway 1.0*); and a
sixth added the same night, bolder land ("I want a procedural course to
come out looking much closer to what a well built course builder course
looks like. Put it in the doc for now with basic ideas"). **On 6 December
2026 the owner widened piece 6 and moved two of piece 5's parts into it**
(TODO.md, *Fairway 1.0*, piece 6, has every quote): it changes every
generated course ("I think it should change every course"; the night
before they had said a default course is "agreeable on purpose ... that
shouldnt change"; asked on the work page how hard a default course then
plays, they picked "A little harder than today, with easier one step
down", and allowed two easier steps below the default); players get
options that make a course easier or harder; **"All
previous decisions in have made in any document are up for review and
overturning related to generation and landscapes"**; the Builder is
updated where the work needs it; the visible hole corridors go
"entirely"; tees get "a complete re work"; piece 5's bunker and pond
shapes come in, with green shapes added; and piece 5's layout drawing
comes in and replaces the ready-made shapes. Piece 5 keeps the shot's
moments and hole introductions (the wind's look was finished inside
piece 2). **The order is the owner's**, one piece at a time, and **the
branch is merged a piece at a time and kept**: piece 1, the ground, was
merged into `main` and released as 0.9.25 on 2 December 2026, and the owner
sent the work back here ("merge, create patch release ... then go back onto
the fairway 1.0 branch and start planning out piece 2"; "1.0 will come at
some point once we get more pieces done"). **Piece 2, sky and light with
weather** ("together. Move the weather pieces to piece 2"), **was merged
into `main` and released as 0.9.26 on 6 December 2026, at the owner's word
of the night before**, its frame measurements waived for that merge alone ("do not worry
about measuring framerate for this final merge. It has been tested by me
and runs well"; what was built: DONE.md, *Fairway 1.0*). **Piece 6, bolder
land, was built at the owner's word of 6 December 2026** ("I like b
for the names. And go ahead and get started."), from an outline they read
first ("I want to review an outline of what you are going to change first
so please don't start till I say so"; the outline is on the work page and
its content in TODO.md, *Fairway 1.0*, piece 6), **and merged into `main`
and released as 0.9.28 on 14 December 2026** ("Merge this code back into
main. Build and release a new patch version to github as well as to the
live website demo."). **A change the outline
does not cover is built on the session's recommendation and shown to the
owner, who may overrule it** (the owner, 8 December 2026, asked "When a
design choice comes up, may I build my recommended option first and show
you?": "Yes, build first"; until then it was put to them before it was
built, and Badlands waited two hours on a pick). The choice, the options
not taken and the recommendation's reason go on the work page with the
pictures, as a question that is open but blocks nothing; it is committed
on the branch, never merged, pushed or released on that footing. **The owner read
the outline on 6
December and answered on the work page ("I think you kind of nailed it
without needing a part zero so maybe we shouldn't do that?"): its part 0,
a measuring study first, is dropped; generated courses keep three tee sets
and the Builder its six, with par 3 tees as a fourth, switched on when a
round is set up and not drawn otherwise (first "toggled at course
generation", changed in the chat the same day: "Make the par three tees a
toggle when setting up a round. They should not render of not turned
on"). The difficulty control's five steps are named Beginner, Casual,
Standard, Tough and Championship (the owner's pick), Standard the
default.** **On a land-first course the tees step up a hole that climbs**
(the owner, on the work page, 6 December 2026, asked "On a hole that
climbs, may the back tee stand lower than the forward tees?": "A: Yes. The
tees step up the hill, as on real climbing holes"): the old rule that no
tee sits below the tee in front of it holds only on landscapes not yet
switched. **The tees are real size, in complexes, and the par 3 tees are
markers only** (the owner, on the work page, 9 December 2026, asked how
big: "A: Real size, about three times today's"; of how the par 3 tees
look: "A: Markers only, on mown ground (nothing shows when off)"; of who
plays them: "A: The whole round: everyone plays the par 3 tees, par 3 on
every hole"; of a tiered tee: "C: Tier only the back two; the forward tee
keeps its own place further up the hole"; of the mown collar, which had
grown with the tee: "B: A fixed narrow collar all round every tee").
**The low free-form tees take a small sight lift, the par 3 tees are orange
at 80 to 150 yards, and a par 3 round stays out of the handicap index** (the
owner, on the work page, 10 December 2026, each built first on the session's
recommendation and then kept: of the blind tee shots, "B: Give the low oval
tees on Seaside and Prairie a small lift (up to about half a metre) where it
buys a view"; of the par 3 tees' place and colour, "A: Keep it: orange
markers, 80 to 150 yards"; of the handicap, "A: Keep it: in the history, not
in the handicap index").
Pieces 3
to 5 wait for the owner's word and are not raised. A
merge of one piece is still the owner's to ask for, each time. These terms
are the branch's and hold while it carries the remaining pieces.
RULES_HISTORY.md, *The 1.0 work*.

**0.9.27 was released from this branch, not from `main`, and `main` was
left at 0.9.26** (the owner, 11 December 2026, having looked at piece 6's
pictures: "Let's build and release a new patch version from this branch
and also update the live website demo from this branch as well. Let's not
merge back to main yet."). It carries piece 6's parts 1 to 5. It is a
one-time exception to *Release from `main` after a merge the owner asked
for* (below), at their word: the tag `v0.9.27` sits on a `fairway-1-0`
commit, and the branch was pushed for it and is public. **The exception
is over**: piece 6 was merged into `main` and released from it as 0.9.28
on 14 December 2026, at the owner's word ("Merge this code back into
main. Build and release a new patch version to github as well as to the
live website demo."), so `main` carries everything. Releases are from
`main` again unless the owner says so that time.

- **Piece 6 is tested efficiently, and its slowdowns are noted, not chased**
  (the owner, 6 December 2026, saying start: "Since this is such a big
  piece. Please test efficiently so we aren't spending all our time running
  full test suites. Also. If course generation is a bit slower that's fine.
  And as long as we don't have massive slowdowns. Let's save optimization
  passes for the end oof we need them. Just note what the total slowdowns
  are so I can review."). For piece 6 only:
  - **A step is checked by the test files for what it changed**
    (`npm run test:changed`, or the files named), the fingerprint and the
    bench tier that covers it. **The whole test run and the whole smoke run
    are made at the gates, not at every step:** since 8 December 2026 once
    a part, when it is finished, and before any merge (*done at speed*,
    below; until then they were also run for each batch of landscapes
    whose pictures went to the owner, which was most steps). Nothing is called working or seen that was not
    run or looked at.
  - **The wait when a course is made may grow.** It is measured
    (`tools/gen-time.mjs`) and written on the work page as a running total
    against the build before piece 6; it is not optimised step by step.
  - **Frame rate, as the session reads the same words** (the owner named
    generation; "massive slowdowns" is read as covering frames too, and
    that reading was told to the owner): a piece 6 step that draws is
    still measured, its figures go into the same running total, and a
    reading that is slower but not massive does not stop the work or need
    a question each time. Optimisation passes come at the end of the
    piece, if the owner asks for them after reading the total. A massive
    slowdown, on any tier, stops the step and is put to the owner.
    "Massive" is not defined by the owner for frames; PLACED at 10% on the
    best-load line, until they say. **For the wait the owner has said**
    (9 December 2026, on the work page, of Mountain and the Lowcountry at
    about 6 seconds, half as long again as before piece 6: "C: Leave it: 6
    seconds is fine"; "Up to 30 seconds for generation is fine."): a wait
    of up to 30 seconds for an 18-hole course on this desktop is fine and
    is not put to them; it is still measured and written in the running
    total. (Until then the line was PLACED at half as long again.)
- **The rest of the 1.0 work is done at speed** (the owner, 8 December
  2026: "please alter whatever processes you need to to ensure that you are
  efficient with time in finishing up the rest of these pieces. Make changes
  to speed up iteration time if you need, Less pictures are ok if that
  speeds things up. I feel like work is at a crawl. So many full test runs.
  Do we need that many?"). It holds for the rest of piece 6 and every piece
  still to come on this branch, and replaces the terms above where they
  differ. RULES_HISTORY.md, *Work at a crawl*.
  - **The whole test run and the whole smoke run are made once a part** (a
    piece without parts: once a piece): when the part is finished, before
    its pictures go to the owner as a whole, and before any merge. Not for
    each landscape, each generator number or each commit.
  - **A step is committed on** the test files for what it changed
    (`npm run test:changed`, or the files named), the fingerprint, the
    bench tier that covers it, and the one or two smoke journeys it
    touches. What the whole runs would have caught is then caught at the
    part's end, and found by search if it is not plain which step did it.
  - **Frames and the wait: one job a part**, at its end, over every
    landscape and tier the part changed. A step that changes drawing code
    (a shader, a material, `renderer.js`, `graphics.js`, how something is
    batched) is still measured at that step. A massive slowdown found at
    the end is traced then.
  - **Pictures: three a landscape or look** (from above, from a tee, one
    close view), one course, every one looked at by the session before it
    is sent. A sheet of options only where a question needs the owner's
    eye. They still go on the looks page.
  - **The work page is published once a committed step**, and the chat
    says what changed, what is not checked, and any question: no more.
  - **The next step is mapped while the last is checked**: a read-only
    agent plans the next landscape or part while the builder's change is
    in its tests. Two agents still never write the same files.
  - **Unchanged:** nothing is called working, seen or faster that was not
    run, looked at or measured; documents in the same pass; the version
    numbers; one job at a time beside a game; merges, pushes and
    releases only at the owner's word.
  - **A design choice does not wait** (the same evening: "Yes, build
    first"): the recommended option is built and shown, the others named
    (*A change the outline does not cover*, above).
- **Piece 6 is to be finished inside the week's usage** (the owner, 10
  December 2026, with about a quarter of the week's allowance left: "Can
  you please try to finish this piece with the usage we have left for the
  week?"). Until the allowance resets (15 December 2026), and as the
  session reads it, the owner's to overrule:
  - **One builder a step, on a fixed budget** (150 tool calls) and a short
    brief; a builder that stops short is followed by a fresh one, never
    resumed. The session reads the report, runs the checks and the
    pictures, and does not re-derive what the builder measured.
  - **Scope is trimmed on the session's recommendation and shown**: what
    is left out goes to IDEAS.md and is named on the work page, the
    owner's to put back. The order is the rest of part 4, then part 5
    (the difficulty steps), then part 6 (the drawing screen) only if
    usage is left.
  - **A test that goes red only because a step moved the ground under a
    fixture** (an edge's turn a few degrees past its bound, a path stub,
    a bounce) **is held for the part's last step**, named in the commit,
    TODO and the work page, when later steps of the part move the same
    ground again. It is made green before the part's gate. A fault that
    belongs to the step itself is fixed in the step.
  - **The owner's two answers of 11 December 2026, on the work page.** Of
    what waits if usage runs short: "A: The drawing screen waits for the
    next round of work; everything else is finished first". Of the ponds
    sited in low ground, which came out smaller and by the green: "C:
    Bring back some large ponds along fairways as well": a course has
    both, the small ponds in low ground by a green and some large ponds
    lying along a fairway.
  - **Two more, the same day, on the work page.** Of the difficulty
    control, where each step of one seed lays out a different course (the
    step changes fairway width and green size before the holes are
    found): "A: Keep it: each step is its own course". The same holes on
    every step is turned down (IDEAS.md, *Turned down*) and is not raised
    again. Of Desert Mountain drawing about 12% slower on Ultra than
    before part 4's shapes: "C: It is fine as it is: more to look at costs
    more to draw". That slowdown is accepted and is not listed for an
    optimisation pass. The session's reading, the owner's to overrule: it
    covers that reading on that landscape, and a later slowdown past the
    line is still put to them.
  - **The drawing screen (part 6) was built that week after all** (the
    owner, 11 December 2026, in chat, in place of the page answer that it
    waits: "I would like to start the drawing screen work in a new session
    only if we can finish it this week."). Their four answers on the work
    page the same evening, each built first on the session's recommendation
    and then kept: of which way of drawing came first, "A: One line for the
    whole course first, then a line per hole if usage is left" (both are
    built); of how closely one line is followed, "A: The line says where
    the holes go and in what order; the land shapes each hole"; of a drawn
    hole's length, "A: No: the drawing gives each hole its place, direction
    and bend; par and length stay with the course maker's own plan" (the
    other way is in IDEAS.md, *Turned down*, and is not raised again); of
    which way up, "A: Keep it: the drawing matches the in-round course
    map". The ready-made shapes are gone (schema 54); a course with no
    drawing is laid out as before (DONE.md, *Fairway 1.0, piece 6, part 6*).
- **A hole does not cut the natural ground back, at default settings**
  (the owner, 7 December 2026, on the work page: "C: Tees right; take that
  band away, wild ground right up to the mown grass (harder to play)"; the
  same night in chat: "for all BIOMES we let the natural land come up
  against the semi rough and green if it wants to. Maybe it would be best
  if we also gave it a setting in the generator"; "by "green" i mean the
  mowed grass around the green also, not right up against the green
  surface"; "i don't want natural land replacing ALL rough, but we should
  not interrupt it at default settings"). Each landscape's own ground
  (native grass, heather, sand, marsh) grows wherever its own
  pattern puts it, up to the first cut beside a fairway and the mown
  collar round a green; plain rough fills where it does not grow; a
  generator setting brings the band of rough back. **Bare rock stays
  back from the fairways** (the owner, 8 December 2026, on the work page,
  asked whether the look was right: "B: Right, and bare rock should stay
  back from the fairways (a ball on rock bounces hard)"): it keeps the
  distance it had before the band went. **The two deserts keep their
  lawns** (the same day, on the page: "A: Yes, the deserts keep their
  lawns"; there the desert floor would replace all the rough). **The
  lawn's outer edge moves in as well as out** (9 December 2026, on the
  page, asked whether the desert lawn should only ever grow: "B: Let the
  edge move in as well as out (less lawn in places and more desert; a
  stronger effect, about the same grass as before)"): the lawn stays, with
  a strip of rough always between the semi-rough and the desert, and
  about as much of it as before; rock still never comes nearer (both but
  at a rock formation's foot, since the owner's answers of the same
  evening, below: there the formation and the soft ground at its foot
  come down to the semi-rough's edge). **The
  forward tee's longer carry over natural ground is left** (the same
  day: "A: Leave it: the natural ground is not interrupted, as I
  asked"), and is not raised again. **Only rock is held back** (the same
  day, on the page, asked whether loose scree and baked hardpan should
  stay back too on Mountain and Badlands: "A: Only rock stays back;
  scree and hardpan come up to the grass like other natural ground");
  in the code that is rock and coral rock, the grounds the ball's table
  marks hard. **Rock formations are rock down to their base** (the same
  night, in chat, of the Badlands land first: "The rough is going WAY too
  far up onto the rock formations. We need to prevent that from happening
  while keeping the fairways able to be close to the rocks"; "Just need
  to make sure the rough ends at the base of the formation"): where rock
  is formations standing at full height that the holes are kept off, it
  is not held back, and a fairway may run beside it. The session's
  reading: this is asked of Mountain's cliffs too when they stand beside
  holes. **The semi-rough is one even width, and the fairway too follows
  a rock face's foot** (the owner, 9 December 2026, on the work page,
  answering "C: Put it back to one even width": "Natural ground should
  not cut into the semi rough. It should always stay out. But on places
  where the semi rough may be going up a rock face like a mountain on
  badlands or desert the semi rough and fairway should conform to the
  foot of that rock face."): the semi-rough is the setting's width the
  length of every hole and natural ground never grows into it; where a
  rock face stands, the semi-rough and the fairway follow its foot.
  **And smoothly, on any landscape** (the owner, 9 December 2026, on the
  work page: "when a rock formation (on any biome) meets semi rough,
  smoothly contour the semi rough for the hole to the foot of the rock
  formation."): on every landscape whose rock is formations (not flat
  outcrop or cliff top), the mown edge is a smooth line along the hole
  at or short of the formation's foot, not a step at every jag; rock
  elsewhere still stays back where it is gated, but **on the deserts a
  formation's rock comes down to that line too** (the owner, 9 December
  2026, on the work page: "B: On the deserts too, let a formation's rock
  come down to the semi-rough's curved edge", with "but also rough needs
  to countour the rock the same way semi rough does"): beside a hole the
  gate no longer holds a desert's formation back, and the rough's own edge
  is a smooth line along the formation's foot, with the landscape's own
  soft ground between the line and the rock's jagged edge on every
  formation landscape (the owner, the same evening, asked what ground
  should lie there: "A: Keep it: the landscape's soft ground between the
  smooth line and the rock"). **A thin band of semi-rough always wraps the
  fairway** (the same answers: "B: Always keep a thin band of semi-rough
  round the fairway; the fairway narrows more"): the fairway stops short
  of the line so the band is always mown, and where the fairway cannot
  narrow further the band is mown over the rock's foot. **No sharp
  edges** (the same note: "the edges of rough and semi rough can be
  "squiggly" but they should always be smooth, no sharp edges"): every
  rough and semi-rough edge may wave but never turns at a corner, step,
  hook or notch. **On the deserts the rough still surrounds the hole on a
  formation's side** (the owner, 10 December 2026, in chat, circling
  Desert Mountain's hole 6, where the lawn ended in a hook and was missing
  all down the formation's side: "the rough should surround the hole
  properly where it can. The right side of the fairway should still have
  rough, but it looks like its been dropped entirely and there is still
  this weird hook formation. the rough shouldnt go over the foot of the
  rock, but it certainly should not be left out entirely on the right side
  of the fairway. Make the fix so that there is still a smooth line once
  the rough is placed, and as discussed before, keep the semi rough an
  equal width around the entire hole."): the lawn keeps its rough beside a
  formation wherever there is room short of the rock's foot, its edge
  there is a smooth line, and the semi-rough is one equal width all round
  the hole. The
  session's readings, the owner's to overrule: trees are
  not moved closer; rock stays back from the green as from the fairway,
  and round the tees stays as the owner accepted on 7 December.
- **Spend the session's own tokens sparingly, and delegate as much as can
  be** (the owner, 29 November 2026: "I'm very concerned about not finishing
  this work with the tokens i have while using fable ... delegate as much as
  you can"). An Opus agent maps the code, drafts the plan, builds and drafts
  the documentation; the session decides, runs the jobs, reads the change and
  the pictures, and commits. It does not read a long file itself when an
  agent's map with file and line will do.

- **This branch's work page** (the permanent rule is *The owner follows the
  work on a page*, below): its source is
  `docs/studies/fairway-1-0/fairway-1-0-work.html` (local, never
  committed), and every idea from the hunt stays on it, picked or not.
- **Every graphics change leaves the frame rate better than it found it, on
  every tier** (the owner, 29 November 2026: "for the graphics passes I would
  prefer IMPROVED framerates after each change"). Held is not enough: a
  change draws less than what it replaces or brings its own saving, and is
  measured against the build before it (`tools/frame-ab.mjs`, four rounds,
  the best-load line; the build before piece 1 is kept in
  `bench/ab/1-0-before/`). Frame measurements still wait for a free card, so
  a change whose measurement is owed is listed on the page as not yet
  measured, never as faster. **The owner's three exceptions, and nothing
  else is excused.** A look the owner picked that measures level (4
  December 2026, on the work page, asked "When a look you picked measures
  level, not faster: keep it without asking each time?": "Yes: level is
  fine for a look I picked"): it stays, without a question, and is
  reported with its figures as level, never as faster. It covers only a
  look the owner chose from pictures; a change the session made and the
  owner did not pick still has to be faster, and anything that measures
  slower is still asked. The desert lawns (1 December 2026: "option a. there
  was no grass before, it makes sense. please do carry over any
  optimizations from other landscapes though"): Desert Resort and Desert
  Mountain keep their green lawns although 0.9.24 drew almost no grass
  there, and get every saving the other landscapes get, **except the
  ground between the tees and the fairway, which is desert since 6
  December 2026** ("on desert biomes, in between the tee boxes and
  fairway, we dont need rough to be there. it should be desert";
  generator 111, on Desert Mountain, and on Desert Resort since it was
  switched to land first at generator 116), **and the tees have no lawn round them at
  all on a desert landscape** (the same night: "There should just be no
  rough at all around the tees and then the rough should be smooth
  around the start of the fairway"; generator 113: the pads keep their
  mown collars, and the rough starts as a rounded nose short of the
  fairway). The camera
  pointed straight up at the sky (3 December 2026, of that view reading
  0.01 to 0.07 ms slower once the sky was drawn after the course: "for
  the staring straight up at the sky, just leave that. Its ok."): that
  all-sky view is still measured and reported with each step, and is not
  held to the rule.
- **Time is not spent waiting on the card** (the owner, 4 December 2026:
  "Just Try to be more efficient with time. It seems things are taking a
  really long time. Figure out why and make changes if it won't sacrifice
  quality."). That day six hours of eight and a half were frame
  measurements, nearly all reading level, with the next step waiting
  behind them. RULES_HISTORY.md, *Six hours behind the card*. So:
  - **While a frame measurement runs, the next step is being written**: a
    builder agent works on its code and runs no job (a syntax check only)
    until the measurement ends. A measurement reads frozen copies, so the
    builder may write into `src/`; **while tests, a build or smoke of the
    step before are in flight it may not** (they read `src/`, and smoke
    refuses a build older than it): it designs, and drafts outside `src/`
    and `tests/`, until they finish.
  - **One measurement job a change, designed before it starts** (since 8
    December 2026 one a part where a step changes no drawing code; *done
    at speed*, above): the tiers
    whose program or per-frame code the change touches (a tier a test
    proves unchanged to the character is reported as that, not measured),
    three repeats of the spots that matter inside the one job, the change
    as committed and not part by part. A run here scatters about 2%: a
    reading is run again only when the average of three passes 2% on the
    best-load line at one spot, and under that it is written as level.
  - **A step that draws nothing gets no frame measurement** (a pure
    module, a rule, a menu).
  - **Smoke: the journeys touched for a step, the whole run once a part**
    (`node tools/smoke-shards.mjs`, several journeys at a time, with no
    game on the card), with nothing else running beside it. (Once a step
    until 8 December 2026; *done at speed*, above.)
  - None of this drops a check another rule asks for, or lets anything be
    called faster, working or seen that was not measured or looked at.
- **Beside a game, a job is low and memory aware**: permanent since 2
  December 2026, in *One job at a time while the owner games; otherwise no
  limit*, below. It began as this branch's.
- **The session coordinates and Opus agents build** (the owner asked whether
  that was better, and to codify it if so). It is, for part of the work:
  - **The session keeps** the decisions on each piece's design and look, the
    review of every change, every job (builds, tests, smoke, captures,
    benches), the page and the commits.
  - **Opus agents (`model: "opus"`) do the rest**: mapping the code, drafting
    a plan, building (shaders and drawing code too, from a design the
    session has chosen), research with its sources, the documentation's
    first draft. The brief names the files, what done looks like and what is
    ruled out.
  - **Two agents at most, never two writing the same files.** They work in
    this checkout on this branch: no worktree, no branch of their own, no
    commit, no push.
  - **While a game is on the card, one agent at most runs jobs, one at a
    time, and the session runs nothing meanwhile**: still one job at a time.
    A syntax check or a single test file always; a build or a capture of its
    own work only when the session's brief hands it that loop (look work
    converges faster when the builder sees its own pictures), under the same
    reading of the card and the memory before each job, and for a stated
    number of rounds. Smoke, the whole suite and frame measurements stay the
    session's. With no game an agent may run its own test files, inside the
    ten-file limit.
  - **An agent's report is not proof.** Its change is read and its tests are
    run by the session before the work is called done (*Built is not
    working*).

## Online play is main's (merged 21 November 2026, released as 0.9.20)

Live rounds with friends in other houses (docs/ONLINE_PLAY.md; BETA in the
game), built on the `online-play` branch from 19 November 2026. **The
branch's own terms ended with the merge**: the earlier network decisions it
overwrote stay overwritten (the docs say what replaced them), and its
"full test suites only when really needed" and status page were its alone.
Its plan, log and status page are in `docs/studies/online-play/` (local).
What it decided, and what holds from now on:

- **The relay is Cloudflare's, on the owner's account, and its address is
  built into the game** (`src/online/relay-address.js`,
  `wss://fairway-relay.fairwaygolfsim.workers.dev`: public by the owner's
  word, 20 November 2026; never shown to a player). The account's keys and
  login are secrets, as is any other relay's address until the owner says
  otherwise. A change to `relay/core.js` that older copies cannot follow
  breaks every copy already out: change it with care, and redeploying is
  the owner's step.
- **Every way of running the game must play together** (the owner, 19
  November 2026): the file from disk, the website's demo, a phone that loaded
  the game from `run_fairway_server` over plain http -- with a launch monitor on
  that PC's bridge -- in any mix in one room. So nothing online may lean on
  what only a secure page has (`crypto.subtle`); the sealing is the game's
  own code (`@noble/ciphers`, RESEARCH *Online play*).
- **The game connects to nothing but the relay, and only in a room**; smoke
  fails a journey on any other connection.
- **Accounts, deploys and anything that costs money are the owner's steps**:
  a Cloudflare account, deploying the relay, a domain.

## The cartoon look is main's (merged 27 October 2026)

The cartoon overhaul (25-27 October 2026; its rules are in
docs/CARTOON_OVERHAUL.md, its journal in docs/history/) redesigned every landscape, model, mowing pattern,
the water and the light, and is merged: it is what main looks like now. While
it was a branch it had two rules of its own -- every landscape free to move,
and the graphics card used without asking. **Both ended with the merge.**

- **A seed keeps its course again**: the ordinary discipline of *Two version
  numbers* holds. A change that moves ground needs its own reason and its
  `GENERATOR_VERSION` line, as before the overhaul.
- **What the overhaul set aside and kept is main's code now** -- the ground
  types' planting rule (`allows`), a faded creek end rising to its ground,
  the painted trees' far twins on High and Ultra, the tee surround measured on
  the open scatter. Each is listed, with how to undo it, in
  docs/CARTOON_OVERHAUL.md, *Rules set aside*. Nothing else is set aside.
- **The graphics card follows the permanent rule** (*One job at a time while
  the owner games; otherwise no limit*). `tools/gpu-run.mjs --goal <name>`
  still reads the card first and logs a run, for jobs worth a record.
- **Frame rate matters on every tier and every device** (the owner, 9
  November 2026, withdrawing the 26 October acceptance of the High and Ultra
  gap: "Large courses in the builder can tank framerates even on this PC").
  A change that adds cost to any tier is measured on it before it is called
  done.
- **Before more work on the look, read docs/CARTOON_OVERHAUL.md, *Working on
  the branch*** -- its capture views, how a round ran, and its lessons.

## Ideas live in IDEAS.md, and are read only when wanted

`docs/IDEAS.md` holds what could be built and nobody has decided to build;
TODO.md holds what is wrong, unfinished or owed a check. Keeping them apart
keeps the open list short enough to trust.

- **Do not read IDEAS.md unless** the owner asks what to build next, asks
  about an idea, or an idea is being added. It is not part of starting work.
- **A new idea goes in IDEAS.md, never TODO** -- a few lines: what, why,
  rough cost, where in the code, who and when. One that comes up during other
  work is added and mentioned in the reply, not built.
- **Picked by the owner:** it leaves IDEAS.md and becomes TODO work or a
  branch. **Turned down:** one line under *Turned down* with the reason, so it
  is not offered again. An idea is never permission to build it.
- **Skip it in the documentation sweep** below unless the change builds, kills
  or alters an idea in it.

## One branch per journey, and the branch is not yours to merge

A journey is a stretch of work the owner starts; it lives on one branch until
the owner says "merge it back", across every request, fix and topic in it.

- **Starting:** when no journey is open (the last was merged) or the owner says
  start fresh, branch off `main`, named in a few kebab-case words.
- **During:** everything goes on that branch. No sub-branches, no new branch
  because the topic changed; if unsure, keep it on the branch and say so.
- **Never commit to `main` directly**, however small the change.
- **Every journey has a work page from its first day** (*The owner follows
  the work on a page*, next).
- **When done: verify, say what is on the branch, and stop. Do not merge.** The
  branch is how the owner reviews (the app's Changes pane shows it whole; a
  merge empties it). Being finished is not permission to land it.
- When asked to merge: `--no-ff`, and leave the branch in place -- deleting
  branches is the owner's call.
- Rebuild `dist/` on the branch before handing it over.

## The owner follows the work on a page

**Permanent: every journey, on every branch, from now on** (the owner, 29
November 2026, of the 1.0 work: "As we work through all of these, i want the
artifact updated"; 1 December 2026: "Make sure you add a rule that we always
have a work document that is updated as work completes for each branch in
the agents.md. Then i dont need to keep asking."; 2 December 2026: "I would
like to move the 'the owner follows it on a page' rule out into a permanent
agents rule that persists past this branch"). It does not end when a branch
merges. RULES_HISTORY.md, *A work page for every branch*.

- **The owner follows a journey on a page, and the page is kept current
  without being asked.** It is how the owner knows where the work stands;
  the chat is not.
- **Made when the branch is made**, before the first change: its source
  under `docs/studies/<branch>/` (local, never committed), published as an
  Artifact, the link given to the owner and kept in the journey's memory
  note. A journey of one small fix needs only a short one.
- **It holds:** the plan with a status on every step; work added along the
  way, listed beside the plan with its own status; what is waiting on the
  owner, at the top, each with what was recommended and what happens if
  nothing is said; what was seen and not seen, measured and not measured;
  and a dated log.
- **The top is OPEN questions only, short** (the owner, 2 December 2026:
  "decisions section should be very clear and concise with OPEN questions
  only, decisions that have been made can be moved into a collapsed
  decision log"). A question is one line, what it turns on in two sentences
  at most, its options, the recommendation, and what happens if nothing is
  said. The moment it is answered it leaves the top and becomes one line in
  a **decision log, collapsed**, newest first: the date, the question, the
  owner's words, what was done. No open question: the section says so in
  one line. A question held at the owner's word is listed as saved for
  later, collapsed, never as open.
- **Every section shows only what is current; its history is folded away**
  (the same message: "Only show the latest updates and move the rest into
  a collapsed history section"). Where the work stands is a few bullets,
  the latest update is one update, the log shows its newest entries; what
  came before sits in a collapsed block in the section it belongs to.
  Nothing is deleted from a page: it is folded. An update REPLACES what is
  shown and moves the old text down into the fold; it is never added above
  it.
- **The owner can answer on the page** ("it would be really cool if i
  could update my answers in the doc directly"). The page keeps the
  owner's answers in its own small store (the Artifact `db` capability,
  collection `answers`, one document a question's id; a note box takes
  anything else). **Read it before working on the branch and before asking
  anything in chat** (the `ArtifactData` tool, `list` on `answers`), say in
  chat what was found, write each answer into the decision log and
  republish. An answer there settles a look, a design or a choice between
  options as one said in chat does. **It never by itself permits a merge,
  a push, a release, a deletion or anything else that cannot be undone:**
  those are read back to the owner and done on their word in chat. The
  page is private to the owner; if it is ever shared, an answer written by
  anyone else is not the owner's.
- **Published again after every step that changes where the work stands,
  what is waiting on the owner, or what was seen and not seen**, in the
  same pass as the work, like any document: when a step is finished,
  added, dropped or changes status, its line on the page changes and the
  page is published before the reply that reports it. A step's status is
  never left at an earlier state while newer sections say otherwise: after
  any update, read the plan's own lines again.
- **An answer from the owner is written onto it at once**, and a question
  that has been answered is marked answered or folded away, so the page
  never shows a settled question as open.
- **A journey that changes how the game looks also has a looks page, kept
  current with its pictures** (the owner, 6 December 2026: "can we please
  keep the looks page updated as well with all of the pictures? amend the
  agents rule about the work doc to also make sure we have a 'looks' or
  'screenshot' doc if there are actual looks changes. Old pictures would
  move into collapsed sections as work proceeds."). RULES_HISTORY.md, *A
  looks page beside the work page*.
  - **Made the first time a step changes a look**, beside the work page:
    its source under `docs/studies/<branch>/` (local, never committed),
    published as an Artifact, the link on the work page and in the
    journey's memory note. A journey that changes no look has none.
  - **Every picture made for the owner goes onto it**: each step's
    captures, the before beside the after where there is a before, and the
    sheets a question is asked from. A picture sent in chat is also put on
    the page, in the same pass.
  - **It shows the current look; older pictures are folded away.** When a
    step replaces a look, its new pictures take the top and the ones they
    replace move into a collapsed section under the step they came from.
    Nothing is deleted from it.
  - **Each picture says what it is**: the landscape, the seed, the view,
    the build it came from and the time (from `date`); and whether the
    owner has seen it, picked it or not yet looked.
  - **Published again whenever pictures are added**, before the reply that
    reports them. The work page's own rules hold for it (private to the
    owner; an answer on it permits nothing that cannot be undone).
- Every time on the page comes from `date`, never typed.
- **When a journey merges, its page stays as the record of it**: a last
  update saying what merged and when, then no more. The next journey gets
  a page of its own.

## Pushing to GitHub

`origin` is https://github.com/doberloh/fairway-golf-simulator, **public since
7 October 2026** -- anything pushed is seen by anyone. The old history (with the
website, and releases v0.1-v0.4) is the private `doberloh/fairway-backup`, never
pushed to. **GitHub forwards the old address `doberloh/fairway` to that backup,
so nothing may name it** -- no link, script or doc.

- **Push only when the owner asks.** Finishing, committing or merging is not a
  request to push.
- **Never force-push unless the owner asks for exactly that.**
- **`main` goes up only after a merge the owner asked for.**

**GitHub's settings protect `main`; never work around them.**
`node tools/github-protect.mjs` sets them (safe to re-run). `main` cannot be
deleted or force-pushed by anyone -- a rewrite the owner asks for means the
owner switches the *main keeps its history* ruleset off and back on; never
switch it off yourself. Changes to `main` need a reviewed pull request, which
the owner bypasses. Release tags `v*` are permanent. Merge commits only.
Outside contributors' workflows wait for the owner's approval; workflows get a
read-only token.

**Releases -- what players download -- go up only when the owner says so.**

- **Publish one only when the owner asks for a release**, in those terms.
  Building zips, finishing, merging or pushing is not a request.
- **The owner names the version.** Ask if they have not.
- **Never a pre-release, and keep the four zip names** (`Fairway-Windows.zip`,
  `Fairway-macOS-AppleSilicon.zip`, `Fairway-macOS-Intel.zip`,
  `Fairway-Linux.zip`): the website's buttons link to `releases/latest/download/<zip>`,
  and "latest" skips pre-releases. "Beta" goes in the title and notes.
- **Release from `main` after a merge the owner asked for**, with `dist/` and
  `release/` rebuilt from it.
- **The notes go up WITH the release.** Write `docs/releases/v<version>.md`
  (plain, player-facing, like the earlier ones), plus a DISTRIBUTION_REVIEW
  addendum and a TODO entry, on the release branch; merge; build and tag from
  THAT commit; publish with `--notes-file docs/releases/v<version>.md`.
- **A release's TODO entry replaces the last release's**, never sits beside
  it: only the newest release can be downloaded, so only it is owed a play.
  It heads *Play the current build by hand*; the old one goes to DONE.md.
- **Editing or deleting a published release is the owner's call.**
- **After publishing, the website needs a redeploy for its demo.** The
  Download buttons follow the new release by themselves; the browser demo and
  the sample course code stay on the old version until the website is deployed
  again from its own folder (no file changes, about a minute). Tell the owner,
  and do it only when asked.
- The command is in docs/COMMAND_CHEAT_SHEET.md, *Releases*.

## The website is not in this repository

**The website (https://fairwaygolfsim.netlify.app) has its own private
repository**, so this one can be MIT while the site stays all rights reserved.
**Add none of it back here**, and never deploy to Netlify from this folder.
What the website takes from here, so what must not change without telling the
owner:

- **The releases:** its demo is `Fairway.html` from the newest release, checked
  against `RELEASE_SHA256.txt`; its Download buttons name the zips.
- **The `fairway-versions` tag** `vite.config.js` puts at the top of the built
  page; the website writes its sample course code from it.
- **`public/manifest.webmanifest` and the icons**, which it keeps copies of.
- **Pictures and clips** from `tools/capture/`, saved under `bench/shots/media/`
  (not committed); the owner picks what goes on the site.

## What stays local

- **No passwords, tokens, keys, credential files, machine paths, account names
  or network details in any commit.** Example addresses use documentation
  values (192.168.1.20, 10.8.0.2).
- **Commits use the owner's GitHub no-reply address** (set in this repository's
  git config), never a personal email.
- **Stage files by name, never `git add -A` or `git add .`** -- the owner unzips
  release archives into this folder. Builds, release archives, `site-dist/`,
  `.netlify/` and scratch captures are git-ignored; keep new ones ignored.
- **Reports, studies, clips, charts and saved source pages made for the owner
  are never committed** -- `docs/reports/`, `docs/studies/`, `docs/sources/`.
  Commit the tool that makes a report, not its output. A tracked doc may name
  a local report, but a finding the next person needs goes into RESEARCH.md in
  words and numbers. Media for the website goes to its repository, only when
  the owner picks it.

## Three version numbers, and when to bump them

All live in `src/settings-schema.js`, and no test catches getting them wrong --
only old saves suffer. (A fourth, `ARCHITECT_VERSION`, went with the Architect
designer on 2 November 2026; an old Architect save's stamp never matches and
is shown the notice.)

- **`GENERATOR_VERSION`: bump whenever generated output changes for an
  unchanged seed**, however small -- terrain, routing, hazards, planting, water.
  Otherwise a saved round silently rebuilds different ground under a ball that
  has not moved. It is never migrated; the mismatch is shown to the player
  (`showVersionNotice`). A course keeps one stamp, `generatorFor(settings)`
  (a built course's is `BUILT_STAMP + BUILT_VERSION`), so never write
  `GENERATOR_VERSION` where a course's stamp is meant.
- **`SCHEMA_VERSION`: bump whenever a settings object changes shape** (a
  control added, renamed, removed or re-ranged), with a `MIGRATIONS` entry and
  a test that a save from the old version loads. Silent; never shown.
- **A new generation setting is one schema entry** (default, bounds, step, unit,
  category, help text) -- everything else derives from it; add no parallel
  default, slider or bounds list. It almost always bumps both numbers.
- **`node tools/biome-fingerprint.mjs --check` decides.** GROUND moved:
  `GENERATOR_VERSION` goes up. A RECORD change (name, palette, light) owes
  nothing. Run it on any change to `course.js`, `course-plan.js`,
  `streams.js`, `lakes.js`, `homes.js`, `vegetation.js`, `paths.js`,
  `clubhouse.js`, `story.js` or the other world pieces, and on changes that
  look unrelated.
- **A bump is two edits:** the number, and a line in the list above it saying
  what moved and why. **The entry's number is the version it produced**
  (`git log -S"GENERATOR_VERSION=<n>"` settles doubt).
- **No bump** for rendering, HUD, cameras, materials, audio, maps, the
  scorecard, tests or tooling. If the fingerprints are silent, leave them all
  alone.
- **`BUILT_VERSION` (since 31 October 2026): bump whenever a BUILT course** --
  a file from Fairway Course Builder, its land and outlines stored -- **would
  play differently for an unchanged file** (how the game bakes its surfaces,
  blends its greens, stands its trees). A built course never runs the
  generator, so the two numbers above cannot move it. docs/COURSE_BUILDER.md.

## Documentation is part of the change

- **Every change ships with its docs in the same pass**, including intermediate
  steps -- the next person believes the docs. **Do not batch documentation to
  the end of a session**: later fits overturn earlier ones, and the rejected
  reasoning is the valuable part.
- **After any change that reverses a direction, grep the docs for the old claim
  and edit it.** Never append a newer claim beside an old one.
- **Write down decisions and rejected alternatives**, especially ones that look
  obviously right, and what a subtle bug looked like.

**Every document is in scope every pass -- checked by searching, not reading.**
Grep README.md, CONTRIBUTING.md and `docs/*.md` for the names, settings, numbers
and behaviours the change touched; read and edit the matching sections. **Name
in the reply the documents searched and judged unchanged** -- an unmentioned
file is indistinguishable from a forgotten one. What each holds:

- **RESEARCH.md** -- anything with a number: what the model does, what it is
  anchored to, what it measured, where it departs from its source.
- **TODO.md** -- open work only (the owner, 12 November 2026). **A finished
  entry moves to DONE.md in the same pass**, under a copy of its heading, with
  what was built -- never ticked and left. **Close any open entry the change
  made untrue**, and never nest an open item under a finished one. An idea is
  not an entry (*Ideas live in IDEAS.md*).
- **DONE.md** -- the record of finished work, with its reasoning and dead
  ends. Searched, never read whole; added to, not rewritten.
- **`docs/history/`** -- the journals of finished branches, word for word
  (the owner, 12 November 2026). **Not part of this sweep and never edited to
  keep up**; search it when asking why something was done. When a journey
  merges, its page keeps what still governs later work and its round-by-round
  record moves here.
- **TESTING.md** -- what is tested and by which layer; a suite or smoke
  journey added, removed or changing what it covers.
- **IDEAS.md** -- what could be built; only when the change builds, kills or
  alters one of them.
- **PROJECT_HANDOFF.md** -- architecture, invariants and traps: what must stay
  true, and what breaks when it does not.
- **ARCHITECTURE.md** -- the short map. A new, removed or renamed file gets its
  line; a new invariant or trap gets ONE line naming the PROJECT_HANDOFF phrase
  to search. Keep it under about 40 KB and never the only home of anything.
- **BALL_BEHAVIOUR_KNOBS.md** -- which tuning value changes which ball
  behaviour. Requests are written against it; it goes stale fastest.
- **PROCEDURAL_GENERATION.md** -- what the generator produces, in order.
- **REFERENCES.md** -- every outside source behind RESEARCH and
  LANDSCAPE_RESEARCH.
- **PLAYING.md** -- everything a player can see, set or press.
- **BUILDER_GUIDE.md** -- the player's guide to the Course Builder, with
  screenshots, shipped in the zips as `Fairway Builder Guide.html`. Any
  change to the builder updates its words, and a changed screen retakes its
  pictures (`tools/capture/builder-guide.mjs`). (The owner, 10 November
  2026.)
- **README.md** (root) -- what the project is, how to build it, what the
  repository holds, what is claimed.
- **docs/README.md** -- the index; a document added, removed or renamed is not
  done until it says so.
- **INSTALLATION.md** -- how it is built, served or opened.
- **LANDSCAPE_RESEARCH.md** -- sources behind terrain, vegetation, architecture.
- **ATTRIBUTION.md**, **THIRD_PARTY_NOTICES.txt** -- any dependency or asset
  added, removed or upgraded.
- **DISTRIBUTION_REVIEW.md** -- the offline build, file-URL behaviour, bundle
  size, release claims.
- **RULES_HISTORY.md** -- a new rule's story, when an incident makes one.

## External research goes into RESEARCH.md, with its links

- **Record every outside source: the link and what was taken from it** --
  including ones read and rejected, so nobody repeats the dead end.
- **Record figures with units, not paraphrase.** Say where sources disagree and
  which was followed, and when a number was adapted rather than taken.
- **A source that cannot be fetched gets saved** under `docs/sources/` (local),
  with the passage used, and its figures, quoted in the RESEARCH.md entry.
- **Say plainly when a number is placed rather than published**, at the point it
  is created, so someone goes back for it.
- **A rule the spec left undefined and the build had to decide is marked PLACED
  too** -- where it is made, in RESEARCH, and in the spec's list of departures --
  so the owner can overrule it (a "par save", a long drive "in play").

## Leave no processes running

Run whatever verification needs inside a turn -- skipping verification to avoid
starting a process is the wrong trade (while the owner games, one at a time:
next section). **Shut down everything you started before
the turn ends**, and check the port is actually free (a wrapper like `npx` can
leave its child running). Never end a turn with a server up and an offer to stop
it later.

## One job at a time while the owner games; otherwise no limit

**Permanent** (the owner, 19 November 2026: "for the gpu usage rules. Only
single test or game running while I'm gaming. Else let it rip. Codify that in
the rules. And make it permanent."). It replaces every earlier rule that made
graphics work wait for the owner's word -- asking before smoke, captures, the
game in the browser pane or a profile; the "GPU allowed" `/goal` limits; each
branch's own no-ask terms -- and the 13 November "nothing at all while the
owner plays". RULES_HISTORY.md, *One job while gaming, otherwise let it rip*.
It holds in every turn, goal and branch, and needs no asking.

- **Read the card before starting work and between long jobs**: `node
  tools/gpu-gate.mjs` shows each program's share of the card by Windows' own
  counters; **one program taking 15% or more by itself is a game**. **Not
  `nvidia-smi`'s busy figure**: this card idles at a third of its clock, where
  a launcher and a chat window read 18 to 50% (RULES_HISTORY.md, *The gate
  read an idle card as busy*). The same command prints the memory's room
  (since 29 November 2026): the commit left is what runs out first here, and
  a test run dies of it with RAM to spare.
- **Never more than 10 Node test files at once, gaming or not** (the owner,
  22 November 2026: "only run max 10 node tests at a time"). `tools/test.mjs`
  holds `--jobs` to 10 by itself; `node --test` run directly takes
  `--test-concurrency=10` or less, and no more than 10 test runs go side by
  side.
- **While a game runs: one job at a time, graphics or not.** A single test
  file or test run (`npm test -- --jobs 1`), one smoke run with its
  journeys one after another, one capture, one profile group, one build, one
  bench, one Blender job, or the game in the browser pane -- never two at once,
  and no subagents running jobs beside it. A game that starts mid-run: let the
  current job finish, then carry on one at a time.
- **Beside a game, a job is low and memory aware. Permanent, on every
  branch** (the owner, 29 November 2026, of the 1.0 work: "We can do testing
  and GPU use while I'm gaming, but it needs to be low usage and be memory
  and overhead aware to not crash things"; 2 December 2026, asked to make it
  a rule that outlives that branch: "and the same for the 'beside a game a
  job is low and memory aware'"). Tests, smoke and captures do run beside a
  game; this says how. RULES_HISTORY.md, *The 1.0 work*.
  - **Read the card and the memory before every job**: `node
    tools/gpu-gate.mjs` prints both. Memory "tight" (under 8 GB of commit
    left, the usual reading with a game open): the job in its lightest form
    only -- one test file, one build, one smoke journey, one capture. "No
    room" (under 4 GB of commit, or 2 GB of RAM free): start nothing; wait,
    or tell the owner. All three figures are PLACED.
  - **One thread, and the lightest job that answers the question**: the test
    files for what changed (`npm run test:changed -- --jobs 1`) before the
    whole suite, the smoke journeys touched before all of them, a capture at
    screen size and on the tier in question, never 4K.
  - **Never beside a game:** a frame measurement or profile (the numbers
    would mean nothing), the software-renderer smoke run (it took the
    machine down on 13 October 2026), two browsers at once.
  - `node tools/gpu-watch.mjs` runs beside any graphics job, and what was
    started is closed before the next job starts.
  - **Any crash, lost card or graphics trouble stops graphics work until the
    owner is back.**
- **No game: let it rip.** Smoke, captures, the pane game, profiles, benches,
  Blender, parallel test runs and parallel agents run without asking, as many
  at once as the work needs.
- **Still true either way:** leave nothing running when the turn ends
  (browsers, pane tabs, servers, Blender; check the ports), and say which runs
  were made. Run `node tools/gpu-watch.mjs` beside long graphics work so a lost
  card leaves a record; **if the card drops** (17 hard reboots in 30 days up
  to 14 November, each within seconds of a program starting or ending work on
  it), stop graphics work, save what is open, and tell the owner.

## Graphics profiles

`npm run profile` is minutes of a machine at full load, and meaningless while
anything else uses the GPU -- so not beside a game, even as the one job; run
it when the card is free. About 10 minutes for a full sweep, about a minute
for one group (`--only tiers`, `views`, `biomes`, `ablation`, `pixels`,
`water`, `sun`, `weak` or `built` -- a seeded course against its frozen copy
on Low).

- **Profile whenever a change could move a frame:** `renderer.js`, `graphics.js`,
  `vegetation.js`, `textures.js`, shaders, materials; a render pass, post
  effect, shadow or reflection; how much geometry exists or how it is batched;
  tier definitions.
- **Not needed** for settings layout, menu text, docs, tests, tooling, scoring
  or generation (generation has `bench.mjs`).
- **Compare with `--since`** against `bench/profile-baseline.json`; re-save the
  baseline only for figures that should be defended from now on. Say which arm
  a number came from -- real GPU (headroom) or software rasteriser (no
  graphics card); they differ a hundredfold.
- **If the harness refuses because an idle page costs a whole frame, the harness
  is broken, not the check.**

## Drive the built game after touching anything a player can click

`npm test` cannot see the interface; **`npm run smoke` plays the built file in a
real browser** and fails on any uncaught error, `console.error` or network
request. **Run it after any change to `main.js`, `index.html`, `style.css`,
`renderer.js`, `popups.js`, `layout.js`, or anything the frame loop calls**
(about a minute for the journeys touched, 24 for all one after another;
`node tools/smoke-shards.mjs` runs all of them several at a time when no
game is on the card; one job at a time while the owner games, above). It proves it works, not that it looks right -- look too. **When it
fails, find out whether the game or the harness is wrong before changing
anything**; the screenshot in `bench/shots/smoke/` usually tells. Every journey
should be green, including `hud-reachable`, `phone-portrait` and
`phone-landscape`.

## A test copy may report back from the owner's phone

The owner, 17 November 2026: "Im totally fine with test builds passing
network traffic back to the server in the form of debug info! That makes my
job easier and then i dont need to copy paste things back to you."

- **When something shows on the owner's own device and not under test, measure
  it there before guessing.** Smoke's phone emulation is Chrome at two fixed
  sizes; it never saw a menu spread on a short screen or an iPhone's zoom on
  a typing box (RULES_HISTORY.md, *Measure on the owner's phone*).
- **`node tools/phone-probe.mjs`, on port 1923** (the bridge keeps 1922). It
  serves a copy of `dist/index.html` with a measuring script added. That
  copy sends back its layout readings, errors, console warnings and anything
  a `--script` file sends. Each one is written under `bench/probe/` and
  printed. Give the owner the address it prints.
- **Only the test copy reports.** The script is added as the page is served;
  never put it in `src/`, `dist/` or a release. The real game makes no
  network requests of its own, and smoke fails if it does -- its one
  connection is Play online's relay, opened only in a room
  (docs/ONLINE_PLAY.md).
- **The readings stay on this machine** (`bench/probe/` is ignored). They can
  hold the player's name from the screen.
- **It runs on the device, not this computer's graphics card.** The server
  itself counts as the one job while the owner games.
- **Stop it before the turn ends.** It also stops by itself after
  `--minutes` (30 by default). Check that the port is free.

## The owner's devices are a desktop, a Mac mini and an iPhone

**Permanent** (the owner, 2 December 2026: "I dont have a 'medium spec
machine' I only have my desktop, a mac mini, and my iphone. Can we add rules
about testing that i just wont be able to test on devices other than those.
so dont ask or add to any todo."). RULES_HISTORY.md, *The owner's three
devices*.

- **Never ask the owner to test on anything else**, and never plan work
  around a check on another device: a modest or weak computer, a laptop, an
  Android phone, an iPad or tablet, an older iPhone.
- **Never add a TODO entry, a page item or an "owed" line for a check that
  needs a device the owner does not have.** If such a check cannot be made,
  say so once where the claim is made ("not measured on a weak computer, and
  cannot be here") and leave it there. It is a limit of what is known, not
  work that is owed.
- **What stands in for them is this desktop**: the tiers (Phone and Low for
  a weak machine), the phone profile and the software renderer in the
  frame tools. A figure from one of those is called what it is, an estimate
  of a device, never a reading from one.
- **The three devices are asked for sparingly, and only when a capture here
  cannot answer**: the iPhone through the test copy (*A test copy may report
  back*, above), the Mac mini and the desktop by the owner playing. The
  owner's own look at two versions is their call to make; do not ask for a
  measured comparison of an old release against a new one on their device
  ("its better i can tell").

## Built is not working

**A feature not seen working in the game is reported as not seen**: in the
commit message, in TODO's open work (what to check, and where), and in the
reply. Never describe interface work nobody has played as done -- the owner
plans testing from what the branch claims.

## Game rules live in pure modules with Node tests

**A new game rule goes in its own module, with no DOM or three.js, and a Node
test**; `main.js` only wires it in. A rule written straight into `main.js`
cannot be checked until someone plays it, and the game cannot always be played
(above).

**A new round format, or a change to how one is played, goes into
`tests/round-matrix.test.mjs`**, which plays every format with every group of
one to four. Formats are listed once, `FORMATS` in game.js; the matrix fails
until its scorer plays every one of them, so teach the scorer the rules (turn
order, how a hole and the round are won, which groups are refused) rather than
loosening the check. The owner cannot play four-golfer rounds quickly; this is
what stands in for it.

## Files are edited with the editor tools, never with shell one-liners

**Every change to a file goes through the Edit or Write tool.** No `sed -i`,
`node -e`, `python -c`, PowerShell `-replace`, or heredoc that writes a file.
A shell reads the text before the script does: inside double quotes, a
backtick runs whatever it encloses as a command, `\f` becomes an invisible
character, and backslashes vanish or double. The edit then fails, or
silently writes something else.

This was broken over and over by packing several edits into one
`node -e "..."` to save a step. On 15 November 2026 alone, a `node -e`
holding a doc's backticks ran stray commands twice, one of them a stray
course export. The same kind of command wrote an invisible character where
`godot\fly.cmd` should have been, and a `sed` silently did nothing.
RULES_HISTORY.md, *Edit scripts*, has the earlier incidents.

- **Many edits to one file:** one Edit call each, sent together in one
  message. No more round trips than a script, and nothing mangled.
- **A real transformation** (hundreds of lines, generated data): write the
  script to a file with Write, run it with `node <file>`, then read back what
  it wrote.
- **Shell commands stay for running things:** builds, tests, renders, git,
  reading. Never for writing a file, even "just one quick sed".
- **Commit messages** go in a file written with Write (`git commit -F
  <file>`). A `-m` string with backticks or backslashes is the same trap.
- **After any scripted write**, search the touched files for a backslash
  beside a backtick, control characters, and regex classes that lost their
  backslash (`d{`, `s+`, `w+` inside `/.../`). In regexes a script writes,
  prefer `[0-9]` to `\d`.

## Measure with `tools/bench.mjs`, not a throwaway script

It builds every course once, in parallel. Iterate on `--tier quick` (about 7
s), confirm on `--tier full`; `--set key=value` sweeps a control; `--save`
stores the baseline. **Run `--since` before and after any terrain-generation
change.** **A new metric imports its geometry from `src` and never
reimplements it** -- a recomputed check is how measurements here have lied.
**An `invariant` must be zero**; the harness names any offending course and
exits non-zero.

## Write to the owner in plain language

Say what changed, what it means for the game, and what it cost, in ordinary
words. No formulas or jargon unless they are the subject; numbers are welcome,
derivations are not. Name what the owner would notice ("the wait when a player
starts an 18-hole course", not "generation wall time"). Say plainly when
something did not work or made no difference. Detail belongs in RESEARCH.md;
the chat summary is for deciding what to do.
