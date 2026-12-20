# How Fairway generates a course

Fully procedural generation is a good fit for this simulator. It needs constraints to create playable golf, but it does not need a catalogue of prebuilt holes. The same seed and settings reproduce the same course within this generator version. Changing the generator can change what an older seed produces.

**One generator (since 2 November 2026).** From 30 October to 2 November
2026 a second designer, **Architect (beta)**, replaced some of these steps
with its own plan per hole; the owner removed it (real people build courses
in Fairway Course Builder instead), and docs/ARCHITECT_COURSES.md, in git
history, is its record. What it built round the holes stayed and is part of
every generated course: *The world round the holes*, at the end of this file.

## The owner's decisions on generated courses (1.0, piece 6)

Piece 6 of the 1.0 work (bolder land) was built from 6 to 11 December 2026
and merged and released as 0.9.28 on 14 December 2026. These are the owner's
decisions from it, moved here from AGENTS.md on 14 December 2026. **They
govern the generator: read this section before any generation change.**
Where a later section has the detail, it is named, and the quote there is
the same. Most answers were given on the work page; those marked chat were
said in chat; the scope quotes and the two desert tee quotes were recorded
without saying where (DONE.md, *Moved from TODO.md in the clean-up of 14
December 2026*, piece 6, has every quote).
The story is in RULES_HISTORY.md, *The 1.0 work*.

**Scope (6 December 2026).**
- Piece 6 changes every generated course: "I think it should change every
  course". The night before, the owner had said a default course is
  "agreeable on purpose ... that shouldnt change"; this overturned it.
- Every earlier decision on generation is open to review: "All previous
  decisions in have made in any document are up for review and overturning
  related to generation and landscapes".
- The visible hole corridors go "entirely"; the tees get "a complete re
  work"; bunker, pond and green shapes and the layout drawing came in from
  piece 5. The Builder is updated where the work needs it.
- The outline's part 0, a measuring study first, was dropped: "I think you
  kind of nailed it without needing a part zero so maybe we shouldn't do
  that?"

**Difficulty.**
- A default course plays "A little harder than today, with easier one step
  down", with two easier steps below the default. The five steps are named
  Beginner, Casual, Standard, Tough and Championship (the owner's pick),
  Standard the default (*What is generated*).
- Each step of one seed lays out a different course, because the step
  changes fairway width and green size before the holes are found (11
  December): "A: Keep it: each step is its own course". The same holes on
  every step is turned down (IDEAS.md, *Turned down*) and is not raised
  again.

**Tees.**
- Generated courses keep three tee sets and the Builder its six, with par 3
  tees as a fourth, switched on when a round is set up and not drawn
  otherwise (chat, 6 December: "Make the par three tees a toggle when
  setting up a round. They should not render of not turned on"; first it
  was "toggled at course generation").
- On a land-first course the tees step up a hole that climbs (6 December,
  asked "On a hole that climbs, may the back tee stand lower than the
  forward tees?": "A: Yes. The tees step up the hill, as on real climbing
  holes"). The old rule that no tee sits below the tee in front holds only
  on the range and a built course (*Land first*, item 7).
- Real size, in complexes (9 December): "A: Real size, about three times
  today's". A tiered tee: "C: Tier only the back two; the forward tee keeps
  its own place further up the hole". The collar: "B: A fixed narrow collar
  all round every tee" (*Tee complexes*).
- The par 3 tees (9 December): "A: Markers only, on mown ground (nothing
  shows when off)"; who plays them: "A: The whole round: everyone plays the
  par 3 tees, par 3 on every hole". Their place and colour (10 December):
  "A: Keep it: orange markers, 80 to 150 yards". The handicap (10
  December): "A: Keep it: in the history, not in the handicap index" (*The
  par 3 tees' places*).
- The low free-form tees on Seaside and the Prairie take a small sight lift
  (10 December): "B: Give the low oval tees on Seaside and Prairie a small
  lift (up to about half a metre) where it buys a view" (*Tee complexes*).
- On a desert landscape the ground between the tees and the fairway is
  desert (6 December: "on desert biomes, in between the tee boxes and
  fairway, we dont need rough to be there. it should be desert"; generator
  111 on Desert Mountain, Desert Resort since 116), and there is no lawn
  round the tees at all (the same night: "There should just be no rough at
  all around the tees and then the rough should be smooth around the start
  of the fairway"; generator 113: the pads keep their mown collars, and the
  rough starts as a rounded nose short of the fairway). *Land first*, item 8.
- The forward tee's longer carry over natural ground is left (8 December):
  "A: Leave it: the natural ground is not interrupted, as I asked". It is
  not raised again.

**Natural ground, rough and semi-rough.**
- A hole does not cut the natural ground back, at default settings (7
  December): "C: Tees right; take that band away, wild ground right up to
  the mown grass (harder to play)"; the same night in chat: "for all BIOMES
  we let the natural land come up against the semi rough and green if it
  wants to. Maybe it would be best if we also gave it a setting in the
  generator"; "by "green" i mean the mowed grass around the green also, not
  right up against the green surface"; "i don't want natural land replacing
  ALL rough, but we should not interrupt it at default settings". Each
  landscape's own ground grows wherever its pattern puts it, up to the
  semi-rough beside a fairway and the mown collar round a green; plain rough
  fills where it does not; a generator setting brings the band of rough
  back. *Land first*, item 8.
- Bare rock stays back from the fairways (8 December): "B: Right, and bare
  rock should stay back from the fairways (a ball on rock bounces hard)". It
  keeps the distance it had before the band went. Only rock is held back
  (the same day): "A: Only rock stays back; scree and hardpan come up to the
  grass like other natural ground". In the code that is rock and coral rock,
  the grounds the ball's table marks hard.
- Rock formations are rock down to their base (chat, 8 December, of the
  Badlands): "The rough is going WAY too far up onto the rock formations. We
  need to prevent that from happening while keeping the fairways able to be
  close to the rocks"; "Just need to make sure the rough ends at the base of
  the formation". Standing formations the holes are kept off are not held
  back, and a fairway may run beside them. The session's reading, the
  owner's to overrule: the same is asked of Mountain's cliffs beside holes.
- The deserts keep their lawns (8 December): "A: Yes, the deserts keep
  their lawns". The lawn's outer edge moves in as well as out (9 December):
  "B: Let the edge move in as well as out (less lawn in places and more
  desert; a stronger effect, about the same grass as before)". A strip of
  rough always lies between the semi-rough and the desert, with about as
  much lawn as before; rock never comes nearer, except at a formation's foot
  (below).
- The semi-rough is one even width the length of every hole, and natural
  ground never grows into it (9 December, answering "C: Put it back to one
  even width": "Natural ground should not cut into the semi rough. It should
  always stay out. But on places where the semi rough may be going up a rock
  face like a mountain on badlands or desert the semi rough and fairway
  should conform to the foot of that rock face."). *Uncleared stands*.
- On every landscape whose rock is formations, the mown edge is a smooth
  line at or short of the formation's foot (9 December): "when a rock
  formation (on any biome) meets semi rough, smoothly contour the semi rough
  for the hole to the foot of the rock formation." On the deserts a
  formation's rock comes down to that line too: "B: On the deserts too, let
  a formation's rock come down to the semi-rough's curved edge", with "but
  also rough needs to countour the rock the same way semi rough does". The
  ground between the smooth line and the rock's jagged edge: "A: Keep it:
  the landscape's soft ground between the smooth line and the rock".
- A thin band of semi-rough always wraps the fairway (9 December): "B:
  Always keep a thin band of semi-rough round the fairway; the fairway
  narrows more". Where the fairway cannot narrow further, the band is mown
  over the rock's foot.
- No sharp edges (9 December): "the edges of rough and semi rough can be
  "squiggly" but they should always be smooth, no sharp edges". An edge may
  wave but never turns at a corner, step, hook or notch.
- On the deserts the rough still surrounds the hole on a formation's side
  (chat, 10 December, of Desert Mountain's hole 6): "the rough should
  surround the hole properly where it can. The right side of the fairway
  should still have rough, but it looks like its been dropped entirely and
  there is still this weird hook formation. the rough shouldnt go over the
  foot of the rock, but it certainly should not be left out entirely on the
  right side of the fairway. Make the fix so that there is still a smooth
  line once the rough is placed, and as discussed before, keep the semi
  rough an equal width around the entire hole."
- The session's readings, the owner's to overrule: trees are not moved
  closer; rock stays back from the green as from the fairway, and round the
  tees stays as the owner accepted on 7 December.

**Ponds (11 December).** Ponds sited in low ground came out smaller and by
the green: "C: Bring back some large ponds along fairways as well". A course
has both.

**Pond shapes (19 December, branch `pond-sharp-points`, chat).** Asked
whether to round the pointed pond ends in the generator: "Yes round them.
And also work on them looking less "elliptical "". Built as generator 151:
every pond's shore is held to the bunkers' bend floor (no bend tighter than
2.05 m), its water is a fuller, bowed, bayed form rather than a lens, and
the ground crosses the water's level at a slope (*A pond's form*, below).
How bold the form is (one strength number) was shown to the owner at two
strengths. **The owner's pick (19 December, chat): "My answer is C"**, C
being "Mild, plus one more round on the narrow ponds, letting them become
shorter and wider so they stop looking like ovals. Some holes would have
slightly less or differently placed water." In the same message: "I'm
noticing that we now have pointed edges in the land around the edge of the
ponds as well ... Does this have a chance to happen on all landscape?" (it
did: 98 of 102 ponds on 31 courses, every landscape). Built, still
generator 151, released in 0.9.30 (19 December 2026): the strength stays
0.5 (mild); every band round a pond is measured from the shore along the
pond's own angle, so no band's edge bends tighter than 2.05 m (4 ponds of
102 keep the old measure); a narrow pond lying across its hole is made
shorter and wider (*A pond's form*, below), except on the Challenge Course,
whose ponds stay mild so *Over the water* keeps its hole (course.js, by
`CHALLENGE_SEED`). **The owner's word on the three questions left (19
December, chat): "I'm cool with the answers you are defaulting to in the
work doc."** So: the Challenge Course's ponds stay out of the narrow-pond
reshape and its seed is not moved; narrow ponds stay as built, 7 of 21
reshaped, with no further round now; standing on a pond's bank 2 to 6%
slower (TODO.md, *Known wrong*) is accepted. Nobody has seen it in the game.

**The drawing screen (11 December).** Four answers, each built first on the
session's recommendation and then kept. Which way first: "A: One line for
the whole course first, then a line per hole if usage is left" (both are
built). How closely one line is followed: "A: The line says where the holes
go and in what order; the land shapes each hole". A drawn hole's length:
"A: No: the drawing gives each hole its place, direction and bend; par and
length stay with the course maker's own plan" (the other way is in
IDEAS.md, *Turned down*, and is not raised again). Which way up: "A: Keep
it: the drawing matches the in-round course map". The ready-made shapes are
gone (schema 54); a course with no drawing is laid out as before (*The old
path*, below).

**The wait and the frames.**
- The wait when a course is made (9 December, of Mountain and the
  Lowcountry at about 6 seconds): "C: Leave it: 6 seconds is fine"; "Up to
  30 seconds for generation is fine." A wait up to 30 seconds for an 18-hole
  course on the owner's desktop is not put to them; it is still measured
  (`tools/gen-time.mjs`) and written on the work page.
- Desert Mountain draws about 12% slower on Ultra than before part 4's
  shapes (11 December): "C: It is fine as it is: more to look at costs more
  to draw". That reading on that landscape is accepted and not listed for an
  optimisation pass; a later slowdown past the line is still put to the
  owner (the session's reading).

## What is generated

**Course difficulty comes first** (schema 53; src/difficulty.js): before
anything is made, a step other than Standard scales the settings the
generator reads (fairway width, green size and slopes, bunkers per hole, pond
frequency, the woods' setback, trees by the greens), turns the rough border on
for Beginner and Casual, and hands course.js two factors in `tuned` (bunker
depth and the carry pond's score; no carry station short of a green on the
two easy steps); the share of holes keeping a sited pond follows the pond
frequency alone. Standard changes nothing. A world's `settings` are the
stepped copy; what is stored is the player's own (`playerSettings`). The land is made from settings no step touches; the hole finder reads
the width and green size, so the holes may lie differently. RESEARCH, *Course
difficulty*.

Since generator 128 every generated course is made **land first** (the 1.0
work's piece 6, part 1): the land before any hole, then the holes found on
it. The driving range, one hand-built hole, is the only exception (it is
placed by routing.js `placeRange` on flat ground of its own). The steps, in
the order the code runs them (course.js `layoutCourse`, then
`generateWorldSteps`; *Land first*, below, has the detail):

1. **Make the land** (land-shape.js `landModel`). The landscape's base roll and hills, its landform recipe (*The country between the holes*, below), and a layer of connected valleys that drain out of the property, shelves and hollows from its `relief` record in biomes.js; its coast, if it has one; and the ground no hole may take (Desert Mountain's ranges, the Lowcountry's marsh, the Badlands' formations, Mountain's crag walls: landforms.js `rangeShareOf`). Elevation severity scales the relief and Landscape character the recipe; both at 0 give flat land.
2. **Plan the round.** Requested yardage determines total par within 68–72 for eighteen holes or 34–36 for nine. A seeded choice selects a valid mix of par 3s, 4s and 5s, then shuffles their order. Independently varied hole distances are scaled to the requested total. Beyond the par bounds, lengths continue scaling. Very short or long requests can therefore fall outside conventional par-specific yardage ranges, as requested.
3. **Read the land and find the holes on it** (land-read.js `readLand`, hole-finder.js `findHoles`). The land is read on an 8 m grid (height, slope, rises and hollows, how water flows, where it would pond, the sea, the no-go ground) and scored for tees, landing areas and greens. Then, hole by hole, a seeded search picks each planned hole's back tee, direction and bends so that its walked length is the planned yards exactly, keeping its line off the no-go ground, its corridor off the sea and off the holes already laid, and its tees out of the worst climbs and blind drives; when nothing fits it falls back a rung at a time (a wider walk, a looser climb cap, the plan's own line placed at random, the whole search again in a box 25% bigger, a hole pushed aside). The **Space between hole corridors** setting is the clearance it keeps between neighbouring corridors, and the dogleg settings steer how many holes bend and how far.
4. **Build playing lines.** Each hole's centre line is the one the finder found: a sum of up to two soft corners (a dogleg, or a double dogleg or an S), its turn capped by the dogleg angle and its corner placed near the dogleg position (RESEARCH.md, *A hole's line with up to two bends*). Par 3s are always straight; dogleg frequency still allows deliberately straight par 4/5 holes. The plan also draws each hole's own template line (one corner at most, seeded curvature, turn size, direction and pivot location, doglegs balanced left and right across a course); its draws are part of the seeded stream, and the finder uses it only as a fallback (the rung that places it at random).
5. **Generate fairway edges.** Each side receives its own 4–8 control points, random locations and widths, with smooth interpolation. A shared broad taper and independent local changes produce expanding, contracting and multiple landing areas without selecting named outline templates. Width limits keep the fairway playable. Par 3s can connect the tee area to the fairway.
6. **Shape the putting surface, then cut the hole.** Greens are real size since generator 36: a radius of 10-15 m, a median putting surface of about 6,150 sq ft (the US average is 5,600-5,700), with every bump on it scaled to the green so its slopes are the same as on the old, twice-as-large greens. The **Green size** setting (`greenScale`, 60-160%) multiplies each green's radius after it is drawn, so nothing else on the course moves, and the bumps follow it the same way. Every green draws a character from its seed: **rolling** (three or four broad mounds and hollows), **tiered** (one real step), **ridged** (a spine or swale across it), **crowned** (a turtleback) or **bowl** (a dish that gathers) — about a third, a fifth, a fifth, a seventh and an eighth of greens respectively — plus a drainage tilt, mostly falling toward the approach, and a couple of small rolls. Only tiered greens have a step; until GENERATOR_VERSION 33 every green was the same recipe of square-wave ridges and a tier, so nearly all of them had one. The slope slider is superlinear: at the default of 35 a green averages 1.1% with about 1.1 ft of relief; at 70, 3.5% and 3.7 ft; at 100, 7.2%, 7.2 ft and faces up to about 27%, with 7% of the surface still level enough for a cup. At the top the rolls grow broader as well as taller and a tier's face widens with its step, so a severe green is steep but never a wall, and the tilt stops growing past about 70 so the difficulty is in the contours. **False fronts** (a share of greens, default 20%) drop the front of the green toward the fairway by about 1-1.6 ft at the default; they are part of the putting surface, beyond where front hole locations are cut. **Raised greens** (25%) and **punchbowl greens** (10%) lift or sink the green and its collar as one piece, 3-5 ft up or 2-3.5 ft down, with banks beyond the collar; the putting surface is unchanged by either. The contour is anchored at the green's **centre**, not at the cup, because the cup moves and the ground does not.

   The cup is then chosen from that contour by `choosePin`, scored on the slope under it and the green left around it. `pinDay` — Thursday through Sunday — sets a target slope and a hard cap; difficulty is slope, while distance to the edge is a safety floor of 3 m rather than a second dial. Bands rotate front, middle, back by hole number starting at the front. Pin choice draws from its own seeded stream so it cannot shift anything else on the course, and nothing else on the course is placed relative to it.
7. **Sculpt bunkers and hazards.** Seeded sizes, proportions and continuous boundary waves generate green and bunker outlines. Water uses sampled curving banks with changing widths, shaped relative to the nearby fairway edge, and since generator 151 given a fuller, bowed, rounded form with no bend tighter than 2.05 m (*A pond's form*). A clearance buffer protects turf; identical bank profiles drive the rendered water, terrain basin and map. Bunker count, position, distance from the fringe and placement inside fairways follow the studio settings. This is a constrained mathematical shape generator, not an unrestricted landscape-design AI. A pond is kept 20 m clear of the landing areas (*Land first*, below). Each hole is then **placed** at the finder's tee and direction (routing.js `placeHole`), the property being the holes' box plus 125 m a side.
8. **Site three tee sets.** Blue sets the reference route length; white and red move forward by independently varied amounts and shift to either side of the playing line. All three are always built and the golfer chooses during play or round setup. The pads are SITED rather than placed: a hole commits to a rough tee area before any terrain exists, and once the land is there each pad is scored over candidate positions on how flat the ground is, how little it has to be cut or filled, and how far it sits out of line with every tee already placed on that hole. The last of those is why a tee is rarely directly in front of another one -- across 945 tees, pairs sitting in line fell from 110 to 10 when the stagger began scoring against all of them rather than only the nearest. **Since generator 138 each hole's teeing ground is a tee complex of one of five kinds** (src/tee-complex.js, laid in `layoutCourse` once the holes are placed, from its own stream): separate pads, combined (the back set alone, the other two on one long pad), one long runway tee (par 3s, mostly), tiered (pads in line, stepping with the land, on a hole whose land rises or falls more than 2 m over its first 60 m) or free-form (rounded, Seaside Links and the Prairie); the deserts have separate pads only. About 400 m2 of pad a par 4 or 5 and 550 m2 a par 3, three times the old; each pad carries its own centre, width and corner, the markers stand on its centre line, and a pad with no site is made smaller rather than left across ground it may not use (RESEARCH, *Part 3, the tees: complexes*). On the driving range and a built course a tee is still the old pad, 7.2 m long by 6 m wide, with a rounded apron, its shoulder falling away 35% faster directly ahead than to the sides or behind so it does not build a lip in front of the shot; the two markers stand 6 inches in from each edge, and the hole-and-yardage sign stands off to the right of the blue tee. Facing is computed AFTER siting -- a tee squared to the shot from where it used to be is squared to nothing. The tees are sited after the ground is laid (step 9), each pad within 12 m of the hole's line, kept to the finder's rise; on a hole that climbs the tees step up the hill (*Land first*).
9. **Lay one landscape.** Links fairways that run side by side are joined first (*Shared links fairways*). The ground is the land made in step 1, not eased under the holes except for the small rumple on mown grass; each hole's landing areas, pond shelves and green are blended into it, and after the tees come the large lakes, the pond basins and the rivers and creeks read off the land's drainage. One connected mesh carries all playing surfaces. Extra detail around greens, bunkers, pond beds/shorelines and flowing channels joins the wider terrain without cracks. The distant landscape shares the detailed ground’s perimeter vertices, eliminating exposed rectangular tile edges (what stands out there is in *Past the property line*, at the end). The landscape's own ground (native grass, heather, sand, rock, marsh) comes up to the mown grass, then trees, stands and ground cover are planted round the corridors, giving the course an irregular outer woodland boundary. Ball contact, shading, hazard boundaries and maps consume the same course data.

**The old path (until 9 December 2026).** Before land first, holes were built flat and then routed: the chosen **Course footprint** (an organic sweep, elongated loop, crescent, winding ribbon, original square, figure eight, butterfly, clover, spiral, horseshoe, rounded triangle, diamond, coastal sweep or island chain) gave a seed-varied guiding curve, seeded candidate positions placed each hole near the preceding green, corridor clearance checks rejected overlaps, and a fallback expanded the footprint if a tight placement failed (routing.js `routeHoles`); the landscape was then built round the routed holes, eased toward the country's long shape near each corridor (country.js, *The country is one surface*). Landscapes were switched to land first from generator 106 to 128, and the routing, its footprint guide and country.js were removed at step 11 of piece 6 (9 December 2026). The Course footprint setting was removed at schema 54 (piece 6, part 6, step 1, 11 December 2026): an old code or save naming a shape drops it and grows the same course, and `randomSettings` still takes and throws away its draw so every roll stays. In its place is `layoutDrawing`, a hand-drawn layout (src/layout-drawing.js: one line for the course or one a hole, a short string, '' by default). **Where the drawing enters (part 6, step 2, 11 December 2026):** the hole finder reads it (hole-finder.js `layoutHoles`, `drawTargets`), stretched over the search box as it is searched (after its growth for rock and sea, and again at rung 4), the way up the round's course map shows the course (the drawing's top is the box's +z edge and its LEFT edge the box's +x edge, the sea side; flipped in x at step 3 to match the map, course-map.js `mapPoint`); a continuous line is cut into one share a hole, weighted by the plan's yards, and each hole's line is priced by how far its midpoint (mainly), its tee and its green lie from its share's middle, start and end, in place of the old pull to the middle and home; the first tee is sought near the line's start (and, from rung 1, near the box's centre as well: part 6, step 4, after a start on Desert Mountain's rock displaced a whole course). **A line a hole (part 6, step 4)** is scaled about its start to the planned hole's length (the drawing sets where a hole lies, which way it runs and how it bends, never its length or par), then priced the same way (its ends weighted more), and also: each drawn hole's tee is sought within 60 m of its own line's start (the walk from the last green widened for that hole up to 400 m where the start is further; further still, the ordinary search), the hole's heading is priced against the line's, and the hole's shape nearest the line's bend (its middle's offset from its chord) earns a bonus, so a straight line asks for a straight hole and a line bent left for a dogleg left. An undrawn hole is free. **What wins:** the drawing is only a cost. The box, rock, sea, the other holes, the climb cap and the tee checks are hard rules above it, the plan's pars and yards are untouched, and the fallback rungs still lay every course (rungs 1 to 4 keep the steer, rung 5 ignores it). Each drawn hole records its miss in metres (`found[i].drawMiss`) and the course a summary (`drawFollow`: mean, worst, the holes past three quarters of the box's half-size), carried onto the world as `world.drawFollow` (step 3) for the Course studio's one line. With no drawing nothing is added and no draw taken: the same course to the byte.

## Land first (generators 106 to 130)

Every landscape is land first (biomes.js `landFirst`, each with a `relief`
record): Classic Parkland, Seaside Links and Desert Mountain since
generator 106; Northern Woods, the Redwood Coast, Southern Pines and
Prairie & Sand Hills since 114; the Pacific Northwest, the default
landscape and the Challenge Course's, since 115; Florida Palms, Desert
Resort and Hawaiian Resort since 116; Lowcountry and Gulf since 117; the
Badlands since 125; the California Coast since 126 (its sea and sandstone
cliff a fixed line on the property's +x side, the holes drawn to run along
it; since generator 129 a bench along its top the finder likes and a
keep-off line 14 m short of the edge, with no tree or shrub above 1.2 m
between a coast hole and the edge; since generator 130 along the hole's
whole length, its green and tees included, wherever it is within 150 m of
the top); and Mountain since 128 (its crags at full height, the holes on
the valley floors between them). Only the driving range is not: it is one
hand-built hole placed on flat ground of its own (routing.js
`placeRange`). Elevation severity 0 keeps the landscape's own shape
(gentler) with the holes found on it, and only Elevation severity and
Landscape character both at 0 give flat land (the owner's answer, 6
December 2026). Before land first (until each landscape's switch, and the
old code until step 11 of piece 6, 9 December 2026) holes were built flat
and routed without sight of the land, and Elevation severity 0 was a level
hole (*What is generated*, *The old path*).

**Hawaiian Resort is bolder since generator 118**: its base roll 1 (was
.5) and its valleys 12 m deep and 420 m apart (were 10 m, 320 m). At 116
the land came out at 13-24 m between its low and high ground against the
27-32 m it had before generator 116, when its holes were still routed, and the owner asked for it bolder; it now reads
20-28 m on the seeds measured (medians about 25 m at 9 holes, 23 at 18).
The old height is not reached: a hole may climb at most 10 m above its tee,
and bolder records cost more holes to the finder's fallbacks and more blind
and high tees (RESEARCH.md, *Hawaiian Resort bolder (generator 118)*).

**Lowcountry and Gulf's marsh is placed before the holes** (generator
117). One marsh field (landforms.js `tideMarshOf`: the swamp's noise
past the record's `tide.from`/`tide.to`) is the marsh's level (laid in
the land model, land-shape.js, on `macro` and `full` alike), its paint,
the creeks' core (`tide.core`) and where no tree stands; the hole finder
reads the same field as ground no hole may take (landforms.js
`rangeShareOf`, as Desert Mountain's ranges), so the holes stay out of
the marsh and many run along its edge (6 of 9 to all 18 a course have
marsh within 40 m of their centre line on the seeds measured). No hole
plays over marsh (the owner, 7 December 2026: "A: Holes stay out of the
marsh, and many run along its edge"): no tee, fairway centre line or
green stands on it (tests/lowcountry-marsh). The finder tests a hole's
disc centres only, so the edge of a fairway or its semi-rough could
reach over the marsh's rim; **the marsh wins** (course.js `marshCut`):
once the tees are sited and the ground is baked, each side of each
hole's fairway and semi-rough is capped where the marsh's share reaches
.5 (PLACED), so that ground is rough and nothing in play lies under 0.9
m, while the layout and the heights stay as found. A green's own semi
collar is not cut, and a few greens' edges reach the marsh (RESEARCH.md,
generator 117). Thresholds PLACED and tuned: `from` .6, `to` .68, `core` .7
(RESEARCH.md, generator 117). **Since generator 119** (the owner: "More
marsh among the holes, closer to play"; the creeks "need to have rougher
edges and be less circular"): the cordgrass's gate opens at the
corridor's edge (0 + 4 m, was 12 + 12), a high marsh of cordgrass lies on
the ground just above the marsh (`tide.paint`: the same noise from .5,
painted only -- not levelled, not closed to the holes, so no hole moves
for it), and the tidal creeks (`tide.creeks`) wander and break into open
runs, in place of the contour lines of a smooth noise that drew rings
and even arcs (RESEARCH.md, generator 119). **Since generator 120** (the
owner: the main runs "look good without all of the whispy off shoots";
"some sharp edges on the shore ... Smooth those out slightly") the runs
have no side branches, each ends blunt at its own width rather than
thinning to a thread (`endCut`), water narrower than `minWidth` is not
drawn, and the banks are a little smoother and gentler (`bank`,
`bankScale`, `profile`; RESEARCH.md, generator 120). **Since generator
122** (the owner: "I would like that water to be brought in amongst the
holes ... we can also add more of them") the same creeks also run on the
hammock ground among the holes (`tide.creeks.inland`: where a 300 m
noise passes .3), each with a strip of low marsh at the platform's
height beside it; they are not in the land model but laid by course.js
`land` after the holes are found (landforms.js `tideInlandOf`), opening
8 m outside a corridor's envelope over 4 m, so no hole moves for them and
none crosses one. About half the holes now have creek water within 30 m
of the fairway or the green (RESEARCH.md, generator 122). In order (course.js `layoutCourse`, then
`generateWorldSteps`):

1. **The land.** The land model (src/land-shape.js) makes the whole
   ground from the landscape's recipe and `relief` record: `macro` (base,
   hills, valleys, shelves, hollows, the recipe's lift) and `micro` (the
   rumple); `full` is both. src/land-read.js reads it into grids (height,
   slope, rises and hollows, flow, ponds, sea, rock).
2. **The holes found on it** (src/hole-finder.js): hole by hole a seeded
   beam search over tee sites, bearings and shapes of up to two bends.
   Candidates are checked cheapest first until four are clean. Refused: a
   tee more than 7 m above its landing (a par 3's above its green), a par
   3's green more than 1 m above a tee, and a tee set that sees none of
   its landing area (past the course's quota of blind shots), every tee
   set checked. With nothing clean, the one that breaks its rule least is
   kept (`unclean`), before any fallback rung. The finder hands on each
   hole's tee and green heights (`teeBase`, `greenBase`) and a landing
   patch for each tee set's drive and a par 5's second, each naming its
   tee. Each hole is then built from what was found (course.js
   `generateCourse`), and **its ponds are sited clear of its landing
   areas** (generator 108): a pond drawn beside the fairway as on every
   landscape is moved straight out from the hole until its water is at
   least 20 m outside every landing patch's core (`POND_CLEAR`,
   `landingCore`: the ellipse 35 m either way along the line and the
   fairway's half width plus 5 m across). It keeps its size and its
   station down the hole, so it still lies beside the landing, in play
   and in sight, but no longer bites into the fairway there; one pushed
   onto a neighbouring hole's ground is dropped later, as any pond is.
   **A par 3 is one of four kinds** (generator 110; course.js `P3_MOW`,
   drawn from the hole's own stream): no fairway at all and a green 1.3
   times as big each way (20%), the old short apron in front of the green
   (25%), a fairway mown from midway (25%) or from 20 to 30 m past the
   forward tee (30%). A half or full fairway is a fairway: 0.8 of the
   setting's width, not held to the green's width, necking into the green
   like any other. A start that gains under 10 m on the apron's is built
   as an apron; so is a bigger green that would reach another hole's
   maintained ground or leave the property (`bigGreenFits`, checked once
   the holes are placed). On a no-fairway par 3 the turf starts at the
   front of the green's collar, so everything that runs "from the tees to
   the turf" runs to the green. The hole keeps the kind built
   (`h.par3Mow`).
3. **The land as it is** (course.js `land`): the model's `full`, with the
   rock-tee perches and the coast laid on. Nothing is eased under a hole
   but its turf (generator 109): where the grass is mown -- the fairway as
   drawn, and an 8 m strip either side of the line from the tees to it --
   the small rumple is taken off (all of it on thirteen landscapes, 0.6 of
   it on Seaside Links and Prairie & Sand Hills, which keep 0.4, biomes.js
   `turfEase`),
   fading back in over 15 m outside (`turfMask`). The broad shape stays,
   so a fairway still rolls with its land; the small ripple that hid
   landings from the tees is gone. At most 3 m of a deeper hollow or
   rise is taken, smoothly (`turfEased`), so a Desert Mountain wash
   under a fairway stays a wash, a little shallower.
4. **Landing patches**: where the drives land the ground is blended
   toward a plane no steeper than 5% across, raised along the line (up to
   7%) until the tee sees over it; overlapping patches share one plane.
5. **Pond shelves**, laid over the patches; inside a patch a shelf
   lowers the ground at most 1.5 m below its plane, and (generator 108)
   raises it at most 1.5 m above it.
6. **Greens**, standing on the finder's `greenBase`.
7. **Tees**, sited as in step 8 of *What is generated*, within 12 m of the line (course.js `LAND_TEE_REACH`), kept to the finder's rise; the
   rule that keeps a back tee above the one in front raises it at most
   1 m above its own site, so on a hole that climbs the tees step up the
   hill (the owner's decision, 6 December 2026).
8. **The ground between the tees and the fairway** (generator 111;
   src/carry-ground.js, biomes.js `carry`): once the tees are sited, each
   hole's strip from 4 m past the front of its forward-most pad to where
   its turf starts takes the landscape's own ground, rising over 8 m and
   falling over 8 m, the lie turning at the middle of each ramp; the lawn
   among the pads, the tee collars and the fairway's semi-rough keep
   theirs. Desert Mountain (generator 113, the owner's correction: "no
   rough at all around the tees and then the rough should be smooth
   around the start of the fairway"): no lawn round the tees at all --
   the whole tee block, behind, beside, among and ahead of the pads, is
   the desert floor (hardpan, with the rock and the washes' waste sand
   its fields put there; Desert Resort the same since generator 116, its
   lawn's edge 15.5 m out where Desert Mountain's is 4), the pads keeping
   only their mown collars --
   and the rough begins 10 m short of the turf's start (at least 15 m
   past the forward pad) as a rounded nose that widens to the lawn's
   full width over about its own half-width (15 to 40 m), on every hole;
   on a no-fairway par 3 the nose rounds the front of the green's
   collar. **Every other land-first landscape, since generator 121**
   (`side: 'tees'`; the owner, 7 December 2026: "We should just let
   whatever land type that is trying to grow there to grow around the
   tee boxes"): the same nose, but over every kind of the landscape's own
   ground (native grass, heather, cordgrass, waste sand, rock), and with
   it fully open behind the tip -- so round the tees, behind the back tee
   and on to the tip, each kind grows wherever its own field puts it, as
   if no corridor were there; only the pads and their mown collars, mown
   turf, sand and water keep theirs. The corridor used to bite a rounded
   lobe of plain rough out of it there (a kind opened only past its gate
   outside the corridor). The tip is where the strip below ended (the
   reach and the cap), never under 15 m past the forward pad nor within
   10 m of the turf; toward the fairway the open ground closes on the
   nose's quarter ellipse, each kind at its own gate. **Since generator
   123 the whole hole is open** (`side: 'open'`; the owner: "C: Tees
   right; take that band away, wild ground right up to the mown grass
   (harder to play)"; widened the night of 7 to 8 December 2026: "for all
   BIOMES we let the natural land come up against the semi rough and green
   if it wants to", the green meaning "the mowed grass around the green
   also", and "we should not interrupt it at default settings"): on every
   land-first landscape but the two deserts -- Seaside Links, Prairie &
   Sand Hills, Southern Pines, Classic Parkland, the Pacific Northwest,
   the Redwood Coast, Northern Woods, Hawaiian Resort, Lowcountry and
   Gulf, Florida Palms -- every gate is fully open the whole hole long
   (carry-ground.js `openCarry`), so every kind of the landscape's own
   ground (native grass, heather, waste sand, scree, marsh cordgrass)
   grows wherever its field puts it, in front of the tees,
   beside the fairway, round and behind the green, stopped only by the
   tee pads and their collars, the fairway and its semi-rough, the green
   with its fringe and semi collar, sand and water (12 m from a stream or
   the hole's pond). The nose's close in front of the fairway is gone; the
   filled outline between tee and fairway stays. (Rows that reopened past
   the nose over 40 m were built first and withdrawn the same night: they
   kept the band beside each fairway's start and round late par 3 greens.)
   **Bare rock stays back from the fairways** (generator 124; the owner, the
   work page, 8 December 2026: "B: Right, and bare rock should stay back from
   the fairways (a ball on rock bounces hard)"): the hard kinds -- the natural
   grounds the ball's table plays as hard, rock and coral rock
   (carry-ground.js `HARD_GROUND`) -- keep their gates along the hole and
   round the green as at 122 and open round the tees only (the 121 nose);
   the others open through their gates (`carryGates`). The Redwood Coast,
   whose only kind is rock, is therefore not opened at all. Plants the 123
   rock refused stand again.
   **But standing rock is not held back** (generator 127; the owner, 8
   December 2026, of the Badlands land first: "The rough is going WAY too
   far up onto the rock formations. We need to prevent that from happening
   while keeping the fairways able to be close to the rocks"; "Just need to
   make sure the rough ends at the base of the formation"). Where a
   landscape's rock is formations standing at full height that the hole
   finder already keeps the holes off, its gate (on the Badlands 14 m plus
   an 18 m ramp from a corridor) painted the formation's own face as rough
   beside every hole that ran along its foot. A carry record marked
   `standing` (biomes.js `CARRY`; the Badlands only) opens its hard kinds
   like the rest: clay from the formation's foot up, and beside the mown
   grass where a fairway touches one.
   The deserts keep their lawns (the owner, the work page, 8 December 2026:
   "A: Yes, the deserts keep their lawns"; first the session's reading of
   "i don't want natural land replacing ALL rough"); the Badlands have it since generator
   125 (their hardpan up to the grass; their clay faces' rock kept back at 125, not since 127), the California
   Coast since 126 (its bunchgrass; its rock, the cliff face among it, kept back); Mountain
   since 128 (its meadow grass and scree up to the grass; its crag rock `standing`, from
   each wall's foot up, as the Badlands' since 127). **The
   Rough border setting** (`roughBorder`, off by default) keeps the band:
   on, each landscape along its holes is as at generator 122. Trees,
   shrubs, boulders, deadfall and homes are decided on the 122 surface
   (`plantSurface`), so the seeded draws do not shift, and then a tree,
   shrub, deadfall or boulder whose real ground refuses it is dropped (on
   FAIRWAY's nine holes, at 123 12 trees on three of the ten -- 1 of 5,739
   on Southern Pines, 10 of 15,591 on the Redwood Coast, 1 of 9,472 on
   Northern Woods -- and since 124, with rock kept back, only Southern
   Pines' one; none moved or added); homes keep the
   122 surface's say. The tall grass's colonies also stand inside their
   distance from the holes where the landscape's own ground lies there
   (their own seeded stream, so the colonies further out do not move).
   Seaside Links:
   native grass laid in the strip ahead of the tees; on a seeded share of
   holes rough reaches back from the fairway part of the way (40%) or all
   of the way (40%: the open ground then ends 15 m past the forward pad),
   and the forward tee faces at most 40 m of it. Prairie & Sand Hills the
   same with its native grass, Southern Pines with its waste sand (since
   generator 114). **Since generator 121 that laid ground is a seeded
   outline, not a straight-sided strip with square ends** (the owner, of
   Southern Pines: "A: Soften it: uneven edges and rounded ends, like
   natural sandy waste"; carry-ground.js `carryOutline`): from 8 m past
   the forward pad to the tip, each end rounded on a quarter ellipse (its
   own radius each side and end), each side wandering on two waves of its
   own (14-48 m long, up to 3.5 m), 75-95% as wide as the room the
   corridor leaves (its half-width less 3 m), never narrower than 35% of
   that width; rough at the rounded front end's corners where it meets
   the fairway, unless the landscape's own field puts its kind there.
   Drawn from its own stream per hole, so no other draw moves; a strip
   under 12 m long or with under 6 m of room has none (the nose stays).
   The outline is baked into the fill's channel of the ground field where
   it is higher than the field's own, which the lie, the paint and the
   carpet all read, so the three show one shape; the ground shader's code
   is unchanged. Classic Parkland, Northern Woods, the Pacific Northwest,
   Florida Palms, Hawaiian Resort, Lowcountry and Gulf and the Redwood
   Coast (its rock) lay nothing: their own ground lies in the strip only
   where its field already puts it. Nothing of the land, the holes found
   or the tee sites moves with it.

Numbers, what was tried and the figures: RESEARCH.md, *The smoothed strip
removed (step 7, generator 107)*, *A pond kept clear of the landing
(generator 108)*, *The ground between the tees and the fairway
(generator 111)*, *The desert's nose: no rough round the tees
(generator 113)* and *Batch (a): Northwoods, Redwood Coast, Southern
Pines and Prairie made land first (generator 114)*, *The Pacific
Northwest made land first (generator 115)* and *Batch (b) and (c):
Florida Palms, Desert Resort and Hawaiian Resort made land first
(generator 116)* and *Lowcountry and Gulf made land first, its marsh
placed before the holes (generator 117)*, *Hawaiian Resort bolder
(generator 118)* and *The Lowcountry's high marsh and tidal creeks
(generator 119)*; the sections by number for generators 120 to 130; and
*Step 11: the old path removed*.

## Why keep rules?

Unconstrained randomness readily creates impassable fairways, overlapping holes, flooded tees and unplayable greens. Rules constrain those outcomes while the seed continuously varies the geometry. The remaining mathematical choices—smooth curves, bounded widths, basin excavation and terrain functions—are reusable building blocks, not a finite list of complete holes.

The current approach creates much more variety than selecting a few named shapes, but it cannot guarantee that every random course has the strategic quality of a human-designed course. Further improvement should evaluate generated routes for shot choices, forced carries, recovery areas and walking distances, rather than reintroducing a fixed hole catalogue.

## Maps and green reading

Hole length is bounded by par rather than scaled to fit: each par has a researched minimum, typical and maximum, and the course's requested length is distributed across the holes in proportion to the room each has left inside its own band. A total the bands cannot reach is clamped and reported rather than met by stretching holes past what may be called that par. The par mix is weighted toward a fifth of holes at par 3 and a fifth at par 5, and par order is split evenly across the nines before being settled against a score that penalises back-to-back short or long holes. A hole's line, length and tees are computed from the seed alone, so the full scorecard -- par and all three tee yardages -- is available before any terrain exists.

Hole maps now fit the complete generated fairway, hazards, green, tees and current ball, including wide doglegs. Drawing and click-to-aim share an invertible projection with the same left/right orientation as the playing view. Replay maps follow the recorded shot’s hole. The surround beyond the hole is the biome's own rough; `mapWater` is the colour beyond the generated LAND and belongs to the full-course map, where a terrain tile covers it. The canvas is sized to the display's pixel ratio, and the green's contour tile is baked at a higher resolution when the map frames the green, because that is the only view that magnifies it.

The three green-reading layers are switched from three icon buttons in the map header, separately or together:

- A 1.5 m grid colored by actual gradient: blue under 1%, green 1–2%, yellow 2–3%, orange 3–5%, red above 5%.
- Animated markers starting at grid vertices, following the changing downhill gradient and moving faster on steeper ground.
- A relative-elevation heat map, blue low to red high, with contour lines every 10 cm. Its triangles match the terrain and leave the cup opening clear.

These tools reveal the same ground heights used for putting. The heat map shows relative elevation; grid colors show slope steepness.

Once the ball is on the putting surface the map reframes on the green alone and paints that same contour field from directly above, contours included. Its bounds are sampled from the green outline rather than assumed circular, because greens are stretched by `greenAspect` and wobble with the hole seed. Its colour range is taken from the putting surface alone: measured against the surrounding ground, a green in a hollow scales against the bank behind it and renders as one flat colour. The tile is cached per green, and nothing is drawn when the green has no relief at all — which is the case on the driving range, where green reading is disabled outright.

## Water fitting, green surrounds and housing

Green-to-surround transitions extend 40–100 metres according to the height difference, rather than blending abruptly into distant ridges. The modifier bounds include the full transition support. This softens shoulders without changing the green difficulty control.

The ground is settled to a level shelf under each pond rather than hunting for a site that happens to be flat. Each pond reads a target elevation off the base landform around its rim and eases the surrounding ground toward it; green and tee shaping is applied afterwards and still wins, so a pond can never flatten a green complex. The shelf margin scales with the pond, so shrinking a pond to fit steep ground actually reduces the footprint it is judged over. A tee pad is a 6 by 9 metre rectangle with rounded corners, squared to the same aim the markers are -- as far down the hole as a straight line from that tee stays in the corridor, which is the dogleg corner where there is one and the landing area where there is not -- with a mown collar at 1.45 times its size. Pads prefer to stagger across the hole rather than sit in line, since a tee directly in front is a tee you have to look over. The pad -- the piece of ground -- is separate from the tee marker that stands on it, so a marker can carry a pad of its own size and position or none at all; at 6 by 9 metres three pads fit down a par three at honest spacing, so short holes use three ordinary tees and the levelling rule gives them a stepped form. Tee earthworks reach about half as far as they did and fade out before reaching a green, which previously they overwrote. (Before generator 85 the ground behind the start of mown turf kept a quarter of the surrounding country's relief, faded out over 12 m either side of the line where the nearest hole changed, because it switched there and left a bank across the played ground; that tee-area relief went with generator 85, *The country is one surface*, and since land first a tee is cut into the land as it is.) The driving range is exempt and stays perfectly flat, because any tilt there is a variable the player did not set. Each tee pad is sited rather than placed: once the land exists, a pad tries forty-odd nearby positions and takes the one the ground already suits, scoring flat ground, a clear shot line, sitting above the tee in front of it and a sensible angle to the fairway, and refusing any site that puts the pad on a green, in water, in sand or on another hole. It may move up to 12 m across the hole's line (on the range, the corridor plus 34 m) and up to 20 m along it, which keeps the hole's ponds, bunkers and fairway start where they were; yardage is recomputed from where the tee ends up. Ground falls away from a pad over a short rounded shoulder rather than a long ramp, so the disturbed area no longer grows with how far the tee was raised. A tee complex is levelled as one thing rather than as three independent pads. The three natural heights are pulled toward their mean and then ordered, so the back tee sits at or above the one in front of it (on the range; on every generated course since land first a tee is raised at most 1 m over its own site for that, so the tees step up a climbing hole, *Land first*) -- previously each pad read its own height off the ground and any hole that climbed off the tee inverted them, on 34% of holes. The step is scaled by the spread the ground already has, so flat land keeps flat tees and the driving range's three side-by-side mats stay identical. The whole complex is then lifted until the tee shot clears the ground in front of it, sampled along the centreline out to three quarters of the way to the landing area and capped at 3.5 m: the tee is raised rather than the hillside shaved, so the terrain the hole was generated around is untouched. Tee shots blocked by more than a metre fell from 23% to 3% off the back tee. Pads read their height from the shaped field rather than the raw landform, and ramp off it over a distance that grows with the drop, so a tee on a hillside becomes a terrace instead of a pad with a wall around it. The flattened ground is an oval matching the painted tee and reaches the whole mown collar, so the collar is flat rather than tilting on the ramp; it was previously a box, which left flat corners jutting past the paint and broke the shading along a rectangle nothing on screen agreed with. `blindTees` is the share of holes allowed to keep a blind tee shot rather than being raised to clear it, drawn per hole and defaulting to none; only holes the land makes blind can be chosen. Each pad carries a mown collar about 1.7 times its own size, classified as semi-rough and claimed only where the ground is otherwise rough, so a fairway, green or bunker beside a tee keeps its own surface. Pad and collar are sized from one pair of exported constants that both the lie classifier and the ground shader read, so the painted surface and the played lie cannot drift apart. Rim elevations on the finished terrain typically vary by a few centimetres. The remaining rim sampling, shrinking and removal stay as a safety net for sites that other features distort. The flat water level sits below the lowest sampled rim and outer-bank terrain rather than following the height at the pond centre, and the selected minimum/maximum depth still measures from the water surface to the excavated floor.

Ponds are generated against the fairway edge with a gap that may be negative, so water can sit well out in the rough, come right up to the playing corridor, or bite into it. About one pond in six reaches past the fairway edge, by a median of 5.7 m and at most 13 m, and the fairway is mown around the bite. None crosses: the inward reach is bounded at 0.70 of the corridor half width and measured from the semi-rough edge, so the near shore cannot arrive at the centreline for any value the generator can produce. Because a pond's banks are anchored outside the fairway edge, enlarging one moves it away from play rather than into it. On every generated course (all land first) a pond is also kept 20 m clear of the landing areas (above, *the holes found on it*), so there a bite is left only where the fairway is not a landing area: 4 of 84 bodies bite in over the `land` tier's 15 courses of 18 holes, against 27 of 105 before generator 108.

River and creek controls request a bounded number of course-wide meandering corridors. Tees, greens and fitted ponds have protected clearance areas; accepted paths are rounded, given variable widths and terrain-fitted levels, and indexed spatially. That same path drives bed carving, water surfaces, water lies and map lines. Par threes are not given a fairway at all: the ball is played through the air to the green, so a full corridor down the hole is turf nobody uses and it swallows the tee complex. They get an approach instead, beginning at `mowStart` rather than `fairwayStart` — never wider than the green it fronts and never covering more than the last 45% of the hole — and every bunker on a par three is greenside, because there is no fairway to bunker. `fairwayStart` still anchors bunker and pond placement on every hole, so par threes keep their hazards. Rivers and creeks do not cross fairways, greens or other bodies of water. Corridors and greens are raised in the drainage model so routes go between the holes -- and the corridor ridge keeps rising inward rather than levelling off at the corridor edge, because a constant offset preserves the gradient underneath it and simply becomes a plateau that water runs through, and the finished curve is then pushed clear of anything it must not touch and re-smoothed, because meander and corner cutting are applied after the route is chosen and would otherwise undo it. Measured over 24 courses: no channel station inside a fairway, a minimum of 11 m past any green edge, and a minimum of 26 m from the edge of any pond or lake. Creek depths are 60% of river depth, and no bridges are generated yet. A channel runs only as far as it can stay within its cut budget, and fades out where it is trimmed.

Optional homes are sampled along both sides of the fairways with occurrence and setback controls. Sites must be dry rough, gently sloping, spaced from other homes, clear of tee/green complexes, and out of what a tee sees: a house whose roof would rise above the line from a golfer's eye to the landing area, inside a tee's forward view, is not built (`blocksView`). Houses have their backs to their corridor (their streets are below) and trees are excluded from their footprints. They are solid: a ball rebounds off them.

For the implementation map and extension checklist, see PROJECT_HANDOFF.md. TODO.md covers hydrology, layout quality, building collisions, performance and other future improvements.

**The homes' streets (generator 84; roads.js `placeStreets`).** With fairway
homes on, a house has its back to the fairway and its front, drive and mailbox
to a street behind it. The garaged houses on one side of one hole make a row;
rows are joined nearest first, each from its nearer end, from the public road,
the club's drive, a street already laid, or the lot where there is no road. A
street is routed on the cart paths' 6 m grid with water, everything played and
everything built closed; the rough beside play is dear, so it goes round the
end of a hole rather than across a carry. It is rounded, meets what it joins at
a slant, and its far end runs on to the next street within 130 m or turns in a
cul-de-sac. A lane runs from each drive's end along the drive's line to the
street; a drive no street reaches is not built, so no drive ends in the rough.
Nothing here draws on the seed: the same houses give the same streets.

## What a biome decides

(Since 2 November 2026 a biome is a landscape: its region's record with its
own differences over it -- biomes.js, regions.js; PROJECT_HANDOFF *Adding a
biome*. The landscape's key is part of the seed of the world pieces and the
course name.)

Since the cartoon overhaul the redwood grove's plants are built in Blender (tools/blender/cartoon_redwood.py), like every other landscape's. Before it they were GROWN rather than imported: `tools/grow.mjs` (removed 27 October 2026) composed every one of them -- redwood, douglas fir, hemlock, red cedar, tanoak, seedlings, sword fern, salal, sorrel, plus nurse logs, stumps and boulders -- from a small geometry library, with shapes and colours measured from 315 photographs of real redwood forest. Each was a whole tree carrying its own fluted, buttressed trunk, so nothing is borrowed and nothing is drawn underneath. This replaced an earlier approach that drew a tapered cylinder and balanced a borrowed conifer crown on top, which existed only because no imported conifer is anything but conical to the ground and reads as a Christmas tree at redwood scale.

Every tree draws at full detail. A two-level swap by camera distance was built here and removed: it was justified by arithmetic and then by a benchmark that was reading the display's vsync interval rather than the cost of the geometry. Measured honestly, a grove draws 33.6 M vertices a frame and still holds the refresh cap, while the swap made nearly every visible tree the thinned twin -- a forest that looked dead, and a boundary that popped.

Elsewhere a tall conifer is still an imported model. The crown's width is stated as a fraction of the tree's own height with the model's native width divided out, so every crown in a grove is the width asked for whichever model it came from, and the crown takes whatever height the trunk leaves, so a tree is exactly as tall as its stated height. A trunk is drawn at the radius physics collides with, so a trunk you can see is a trunk you hit. Tree height is a biome field: 13 to 29 metres ordinarily, 42 to 116 -- 380 feet -- in a redwood grove.

**A bunker sits wholly on its own hole's ground** (generator 34), as a pond already must. Once the holes are placed, any bunker whose sand or lip (1.15 times its outline, the excavation's reach) touches ground another hole owns is dropped. The ground is painted with the owning hole's hazards only, so such a bunker used to be dug out and then grassed over by its neighbour's rough. About one bunker in twenty went this way; it is dropped rather than moved, and no random draw is taken, so nothing else on the course shifts.

A green's outline is its nominal size times one plus three harmonics -- a two-lobed wave, a three-lobed one and a five -- and a bunker's is the same idea with two. `greenShape` and `bunkerShape` raise the amplitude of those harmonics and, as they rise, pull them toward equal so that no single wave takes over the outline. Simply scaling the drawn mix was tried first and rejected: it preserved which harmonic dominated, and since the three-lobed wave leads on most greens, turning the slider up produced a clean three-lobed flower -- which, stretched by a green's aspect, is two lobes and a shaft rather than anything golf-like. The scaling happens at generation, so the values stored on the hole and the bunker are the ones both the geometry and the ground shader read; there is no second copy of the arithmetic to drift. A cap on total amplitude keeps a radius positive, so an outline can pinch to a waist but never fold through itself. Green-side bunkers are fitted to the green AFTER their outline is scaled, so a raggeder bunker still leaves the gap it is told to.

**A green's form (generator 144; piece 6, part 4, step 3a; `src/green-form.js`).** After the skeleton (`holeLine`) has drawn the green's size, aspect, waves and phase as it always did, `greenForm` reshapes it from the hole's own stream `<seed>:green-shape:<hole>` (six draws, whatever the kind), so no skeleton draw moves. In order: (1) the approach in yards from the card alone (a par 3's length; a par 4 less a 235 yd drive; a par 5 less that and a 215 yd second; never under 40); (2) the kind, from the landscape's `greens` weights in biomes.js (oval, peanut, three-lobe; a peanut only over 150 yd in, a three-lobe only on a par 3 or 150 yd or under; at Green shape 0 every green is an oval, above the default the other kinds weigh more by the slider); (3) the long axis: the skeleton's elongation, held to 1.25 either way, deep (`greenAspect` under 1) over 150 yd in and wide at or under it; (4) a peanut's or three-lobe's own waves (the 2 wave's low across the long green for a waist; the 3 wave leading with the 5 breaking it), scaled by the slider's gain and capped at the old total; (5) the turn, `greenTurn`, laying the green's depth down the approach (the centre line's heading over its last 60 m, from the back tee on a par 3), plus up to 30 degrees off for a short approach (all of it at 80 yd or under, none at 200 or over); (6) the size that gives the hole's area times its approach factor (1 + (approach - 140)/400, held to 0.8 to 1.25, divided by the course's mean of the same, so each course's mean green area is kept); (7) no sharp edges: if any bend of the edge, outward or inward, is under a quarter of the green's own mean radius (`greenBendFloor`: sqrt(area/pi) times 0.25, never under 2.5 m at the default Green size; both scaled with Green size, so the slider stays a pure multiplier of every green), the waves are eased (the 5 wave fastest, then the 3, then the 2) and then the elongation, the area held throughout; at Green shape 0 no green is eased, at the default about one in eleven. The hole carries `greenKind`; the false front is laid in the green's own turned frame (`greenFront`, the approach's own heading without a short approach's offset, is left unset at 144: laying the front on it is step 3b's). The neck into the green and a par three's apron read the green's half-width across the line from outline.js `greenHalfAcross` (the turned frame's, without the waves). On the deserts, after the bake, the lawn's edge is rounded where it comes within 2 m of the rock's cap (`lawnMeet`, course.js DESERT_FOOT.meet; 1 m until generator 150). The range keeps its skeleton green, unturned, and a built course never runs any of it. Since the aspect can now be under 1, every reach bound once written `greenSize*greenAspect` reads `greenSize*Math.max(1,greenAspect)`; the half-metre ground round a green reaches the outline's reach plus 12 m, never under the old 38 m disc (`greenRefineReach`).

**Step 3b (generator 145).** A green with a kind (every generated green; `greenKind` set) is measured in metres all round: outline.js `greenFormDistance` (the shader's `greenFormDistG`) takes the outline's value over its gradient twice, so the fringe, collar, pin margin and bunker gap are one width round the long and the short axis (within 5% on every generated green). So the elongation cap is 1.7: an oval and a three-lobe keep the skeleton's own draw (.95 to 1.33) unclamped, a peanut is drawn 1.35 to 1.6, a boomerang 1.45 to 1.7, a kidney at least 1.2 to 1.35, a squared green at most 1.2. Three more kinds, from the same weights: **kidney** (a bend of .3 to .45 of the long half-axis, `greenArc`, with a dent of .1 to .15, `greenBayDepth`, on its inside), **boomerang** (short shots only; a bend of .55 to .75) and **squared** (a fourth wave `greenWave4`, -.05 to -.08, its corners on the frame's diagonals; half the 2 wave); all three keep the skeleton's waves and their own terms lean with the slider. The bend lays the frame's long axis on a parabola out to the outline's reach and straight past it (a shear, so no area changes). `greenForm` takes eight draws now; its fit also holds every outline star-shaped. The range and built courses carry no kind and take the old arithmetic.

**A bunker's form (generator 146; piece 6, part 4, step 4; `src/bunker-form.js`).** Each bunker `generateCourse` sites takes its old draws from the hole's stream in their old order, then six from `':bunker-shape:'` + hole: a kind by the landscape's `bunkers` weights (biomes.js; pot, oval, crescent, finger, waste; a fairway bunker's crescent weight goes to the oval; `bunkerShape` 0 gives ovals), its size by kind, a turn (a fairway bunker's long axis along the hole at its station, a greenside one's square to the line from the green's centre), a bend (a crescent's 1 / its distance from the green's centre, toward the green; a finger's or waste's slight), a fourth wave (fingers and waste) and how deep it is dug (`dig`: pots 1.5 to 2 m, waste 0.3 to 0.5 m, the rest 1.05). The fit holds every edge's tightest bend at 2.05 m or more and the outline star-shaped (outline.js `hazardBend`), and the bend under the Phone skip's cap (`HAZARD_SHAPE`). A fairway bunker's offset from the edge is then laid from its across half-axis and sag; the greenside bisection fits the gap as before; spacing from tees, ponds and other bunkers is by `outlineReach`. Seam pots are 4.4 to 5.4 m across. Before the floors are dug, on a landscape whose rock is formations, a bunker any of whose outline points or centre stand where the recipe raises rock (its hard channels at `FORMATION_CUT`, on the ground before any bunker) is dropped.

**A pond in low ground (generator 147; piece 6, part 4, step 6).** On a land-first course `layoutCourse` hands each hole the land read with its placement (`found.site`: the read, the finder's origin and turn, and the corridor discs of every hole). Each pond try still takes its old draws from the hole's stream, then its station and side are chosen from candidates on `':pond-site:'` + hole: beside the approach (55, 65 and 75% of the hole, either side), at a dogleg's corner (its inside), against a par 3's green, and on a par 4 or 5 a carry short of the green (between the last landing core, 20 m clear, and the green; at most 30 m each way; biting to 0.95 of the fairway's half width, its near bank just short of the centre line, so the line of play and the far side stay dry). Each candidate is built in the old banks outline, moved out from the landing cores, the green (fringe + 5 m) and the tees (12 m), passed over where its rim is nearer another hole's corridor, and scored on the read: twice the water it would hold (`pond`) less its height over the 40 m mean (`tpi40`), less 0.15 a metre moved, plus 1.5 where the line in from 110, 130 or 150 yards crosses it. Its long half-axis is laid along the land's steeper fall where the lens allows. A hole with no candidate falls back to the old siting. Later, a pond whose shelf stands more than 3 m over a landing patch's plane of its own hole within 40 m is dropped, and the world's cull also drops a pond within 20 m of another hole's landing core. The outline, shader and texture rows are unchanged (the plan's radius table is left out). **A sited pond is thinned** (`POND_KEEP`, stream `':pond-keep:'`): a hole keeps its pond tries with a chance of 0.65 at the default 35% Pond frequency, rising with the setting to every hole from 54% (PLACED; without it the water doubled); a landscape with its own `pondShare` is not thinned again. **Some ponds are large and lie along the fairway (generator 149; piece 6, part 4, step 8).** On a draw from `':pond-kind:'` + hole (`POND_LARGE` 0.65, PLACED; never a par 3, never where the sited pond is a carry to the green), the hole's pond is instead the old lateral kind: the lens and banks anchored outside the semi-rough at the main stream's drawn size (not capped at 30 m), its long axis along the hole, tried at the drawn station and at 35, 50 and 65% along on both sides, held to the sited pond's keep-outs with its centre line dry, screened on the read for a rim spread over 15 m and a shelf over 3 m above a nearby landing, and the lowest-lying taken (`place` 'lateral'). Where none fits, the sited pond stands. About a third of hole ponds are the large kind at the default water.

**A pond's form (generator 151; branch `pond-sharp-points`; outline.js `pondForm`, `pondRound`).** A pond is still sited, pushed and kept by the old lens (the banks above: each of 257 rows along the hole an across centre and half-width, the half-width times the ellipse's sqrt(1 - u^2)), so it stands where it stood; its water is then a form at the same place, on three draws a pond from `':pond-form:'` + hole (its own stream). The form: the semi-rough's edge it is laid from taken at its farthest from play over 3 m either way and blurred over 2 m (a kink in the corridor no longer makes a corner); the four drawn sizes joined by one smooth cubic (the smoothsteps at the thirds made creases); fuller toward the ends (a row's half-width grown by 1 + k u^2, the area held), so the ends are blunt, a bean or a rounded oblong; bowed away from play (its middle or its two ends pushed out: a kidney or a crescent); one soft bay in the far shore; then rounded as a closed loop (walked round at a quarter metre a step, blurred along the loop, grown back to its area, cut back into rows over its own length, so a pond's z and rz move by a little). A fit like a bunker's: the tightest bend over a metre of shore, and over half a metre, at least 2.05 m (aimed at 0.12 of the smaller of the pond's mean half-width and its rz where that is more, so a big pond's end is not a 2 m point), eased and tried again on a miss (more fullness, less bend, bay and spread of the sizes, more blur). No new water in play, by one rigid move across the hole: a pond the lens kept 1 m or more off the fairway stays that far off; one that bit in (a bite, a carry to the green) keeps the lens's nearest point and covers no more fairway than the lens did. The push from the landing cores and the refusals at a green, a tee or another pond read the lens and the form together. A pond shrunk later to fit its ground, a large lake and a pond a creek ends in are rounded to the same floor (`pondRound`; one that already holds it is left alone). One strength scales fullness, bend and bay together (`POND_FORM.strength`: 0.5 mild, 1 bolder; all its numbers PLACED). **The ground crosses the water's level at a slope** (course.js `POND_EDGE_SLOPE`, 0.25): the bed falls at that slope for its first 1.5 m inside the outline (a ramp fading into the old curve) and the cut bank rises at it (a quartic, straight at the water, level at the rim over `WATER_LIP` as before), where both used to flatten at the outline, so the half-metre ground no longer wanders through the level (the saw teeth). The bend measure is RESEARCH.md, *Saw teeth on a pond's waterline*; tests/pond-form holds it. **A narrow pond lying across its hole is shorter and wider** (the owner's "C", same day): a mild form whose long half-extent is over 2.2 times its short one (along its own principal axes) is built again with its rows' length times s and its radius over s, s = sqrt(aspect / 1.6), so its area is about held, its near bank on the same anchor, its rows fuller toward one end than the other (from its bend draw, which across the hole only sheared it), so one long side is straighter and the other bowed; the fit then aims its tightest bend at a third of its short half-width. It is tried where it stands, then grown only away from one end (a pond by the green grows away from the green), then at half the stretch, each refused shape moved off play half a metre at a time (2 m at most) and asked again; it is kept only where it is no nearer a landing than the lens or the mild form, as clear of the green and the tees as the refusals ask, its aspect at least a tenth less, and its fairway water (on a half-metre grid) no more than the mild form's; else the mild form stands. A carry is never stretched (its water is the shot across it), nor a pond along the hole (widened, one stood out over steeper ground and was lost). All PLACED (`POND_FORM.narrow`, `aspect`, `lean`, `endShare`). **The land round a pond** (outline.js `pondShore`): outside the water every band (the cut bank, the shelf, the brown soil, the semi-rough brought round the shore, the 12 m kept clear of tall grass and blowouts) is a distance from the shore measured along the pond's own angle: a point is placed as the shore at a plus m times the normal of an ellipse of half-axes rz and k rz at a, and m is its distance; k (from 13 values) is the one whose directions lean least from the shore's own normal. Those directions turn one way all round, so no band's edge bends tighter than the shore does. Four Newton steps from the old answer, the same in JS and in the ground shader (`pondStepG`, reading the pond's row and its slopes from the bank table), only where the old measure is under 48 m. A pond whose best k still leans more than a cosine of 0.35 from its shore somewhere keeps the old measure (the line from its centre), its bands pointed as before. Inside the water nothing changed.

**The debts (generator 148; step 7).** On a landscape with a sea, a pond whose water would stand under `BEACH_RISE` is refused at its site, before its shelf is cut (and dropped at the fit if its ground fell lower). On a formation landscape the rock channels are cleared on every pond's own cut bank, out to twice `WATER_LIP` past the water (PLACED), so the bank is not read as a formation's face. A par 3's grown green ('none') eases its bend by the growth, so it keeps its bend floor.

Where planting is ALLOWED is a separate question from how densely it packs, and it is decided by four rules that run in order.

Nothing stands on mown turf, ever. Nothing stands where a tee shot would pass through it: each tee's own nominal shot is traced and anything whose trunk spans the ball's height at that distance is refused, judged along the line the shot actually plays rather than the direction the tee pad faces. Nothing stands inside the **tee fan**, the combined cone of all three tees' wedges -- judged as one shape because a tree can miss the back tee's own line and still sit squarely in the view from it, the three tees being staggered and sometimes ninety metres apart across a hole. The fan ignores height, since a tree the ball flies over still hides where the ball is going. Bushes are judged by height instead, because low cover in front of a tee is wanted: one whose top rises above the line from the golfer's eye to the landing area, inside a tee's forward view, is refused (`blocksView`).

The fourth rule is an edge rather than a wall. Planting used to stop dead at a fixed distance outside a hole's corridor, and a cliff produces two artefacts at once: a bare moat, and a pile-up just outside it where every refused candidate was pushed. Acceptance now climbs from nothing at a floor to certainty a little further out, so candidates near the edge are sometimes kept. **Near a tee the floor is a multiple of that hole's own corridor half-width, not a number of metres** -- the distance it is compared against grows with the fairway, so a fixed floor held at the default width and collapsed at the top of the range.

**On every generated course the tees are framed closer (the tee frame, generator 112; every landscape since it was made land first, all fifteen since generator 128; not the range).** Beside each candidate of the open scatter, two more trees (`TEE_FRAME.share`, PLACED) are offered between the apron's clearance and 20 m of a tee, their distance drawn evenly so more fall close in, from their own stream (`':teeframe'`). Each is judged by every rule above; they count toward the scatter's own target, so trees move to the tees rather than multiply. Ground cover is not offered (it is free of the shot rules and already thick by a tee on the sandy landscapes). No tree's crown may reach over a tee's pad or apron either (`crowdsTee`: no trunk nearer a tee's centre than the apron's half-diagonal, 6.8 m, plus the crown's radius).

Two more refusals keep plants off ground they could not stand on (generator 44, the polish goal): no ground cover where the ground over its spread is steeper than 40 degrees (measured at two spans, the steeper counting), and no trunk on a cliff's lip -- where the ground falls by more than 15% of the tree's height within a tenth of its height. Both are drawing problems at root (tree-seat.js seats every plant into its slope, and these are the cases no seat can hold), so they are generation rules rather than hidden plants.

Greens are treated asymmetrically on purpose. The arc facing back down the fairway keeps its clearance whatever `greenTrees` says, because an approach has to have somewhere to land; the slider moves only the back and the flanks. The approach direction is taken from the middle of the hole seventy metres short of the green, so a dogleg's approach is where the shot really comes from.

A hole may also be given a **specimen**: a feature tree or a cluster of stones standing in its own short grass, controlled by `fairwayFeature`. This is the one obstruction allowed on the line of play -- an oak in the middle of a fairway is the hole, not a fault -- and what makes it fair is the open grass down one side rather than an empty centre.

**Boulders are generation output, not decoration.** They used to be placed by the renderer from a stream the generator never saw, so the world did not know where they were and nothing could collide with one. They carry their reach and crown height now, and the renderer reads them.

**Haunted Hollow's giant pumpkins and toadstools** were generation output too, solid and placed per hole from their own stream; they went with the landscape on 2 November 2026 (generator 54).

Trees leave room for each other where a biome asks them to (`crownShare`; Classic Parkland .9, because tall open crowns clipping show at once): two crowns may not share more than that fraction of their combined radii, and trunks may never intersect. It is on for the redwood grove and off everywhere else, since no other biome has a tree wide enough for it to matter. A plant entry may carry a height scale as its third number, which is how a biome gets a mid-storey under its canopy.

A biome may also ask for **deadfall** -- fallen logs, stumps and mossy boulders on the forest floor. It is a count, and zero means a clean floor. Roughly three quarters of it is placed around an existing trunk rather than at a uniform random point, because timber falls where timber grows and an even scatter reads as litter on a lawn. It is decoration: nothing collides with it.

**Lakeshore Dunes asks for three things of its own** (23 October 2026). **Blowouts**: wind-torn sand in the dune rough, about a tenth of it, never within 6 m of a hole's corridor envelope (fading in over the next 16), never within 12 m of a pond, lake or creek, and only on rough. They are one smooth field, ragged and elongated by a warped noise, baked once on the ground atlas's grid so that the ground's paint and the ball's lie read the very same numbers; a ball that lands in one plays from sand, and nothing grows in one. **Woods behind the dunes**: a tree near the holes is mostly turned away (kept three times in ten at 12 m outside the corridor, always from 60 m), so the ground beside play stays open dune and the trees mass farther back; dune grass and juniper are exempt. **Driftwood** on the beach, six pieces a hole, which is decoration drawn with the scenery and not part of the course. Its plants -- dune grass patches with straw tips, cottonwood, black oak, sugar maple and two junipers -- are built in Blender from scripts in `tools/blender/` (BLENDER_ASSETS.md). Its lake lies along one edge, the way Links' sea does, and the distant hills fade away toward it so the water runs to the horizon.


A biome is one record in `src/biomes.js`: its palette and light, the shape and strength of the hills between corridors, whether it has a sea and whether that sea is all round it or along one edge, its plant mix and tree density, how much rock and grass is scattered and how large, the colour of a stream bank and of what a shot throws up, and a handful of flags the ground shader reads by name. Defaults cover every field, so a biome states only what makes it different.

## Large lakes and downhill streams

Large lakes are additional continuous procedural bank profiles, requested with count and typical-diameter sliders. Candidate search favors low, gentler open ground outside the playing corridors. They share the pond basin/reflection/map pipeline. A lake that extends across nearest-hole tiles retains its own surface and GPU ownership; the per-hole atlas limit remains four ponds/lakes. Available space may reduce the requested count.

Channels are not drawn across the map; they are read off the land's own drainage. The whole course is solved once on a 10 m grid — depressions flooded to their spill height by a priority flood, each cell pointed at its steepest lower neighbour, and flow accumulated from the top down — and every watercourse is a walk down those flow directions. That construction is what keeps a channel from crossing itself: every step is strictly lower than the last. Specs are taken strongest first, so the river claims the largest catchment and creeks claim what drains into it, which makes a creek a tributary rather than an independent squiggle. Tees, greens, fitted ponds and bunkers are RAISED in the working height field rather than steered around, so water flows past them the way it flows past a hill and the route stays a pure descent. Meander is then applied as a bounded lateral offset, tapered to nothing at both ends, never as a rotation of the heading — a rotation integrates, and a constant bend is a circle. Corner cutting and a curvature limit hold every bend wider than the channel itself, which keeps the bank from folding through itself where a channel crosses a fairway. Where a course leaves no route clear of a bunker, the channel washes the crossed bunker out rather than leaving water standing in sand, and bunker count is already an upper target.

Water elevations stay below sampled terrain and descend continuously, with longitudinal grades limited to 0.015–9%. The upper figure is the grade a channel is allowed to shed, not one it seeks: a river runs at one or two per cent and a mountain creek at ten or more, and holding the old 2.5% against a route that follows a real valley forced a 6.9 m median excavation wherever the valley fell faster than the water was permitted to. Because levels only descend, one hollow near the head pins every station after it, and any later ridge would have to be trenched through to hold that level; rather than cut a gorge, the profile keeps the longest run whose bed stays within `MAX_CUT` of the ground beside it and trims the rest. A trimmed end is a headwater or a sink, so the channel closes down to nothing over `FADE` instead of ending at a blunt face, and a candidate whose surviving run is too short is rejected outright — on very hilly courses that can mean fewer channels than requested. A channel's downstream end is classified as it is traced: off the edge of the map, the sea, another channel it has joined, or a sink. A depression only survives as a sink above `SINK_FILL_AREA` (15 000 m²); below that it is flooded away as noise. A channel reaching a sink crosses it to the bottom and ends in a real pond (only a channel that runs down into its hollow: a route graded the other way, with the hollow at its head and its water falling away from it, gets none, since generator 108), created through the same fitting every other pond uses so it carries the same cut bank, shore band, mown collar, map outline and overlap rules. The stations that fall in the water are dropped and the last 60 m of channel is ramped down to the pond's level, so the two surfaces meet at the shore. Graded shoulders carve the remaining channel through intervening ground while protecting tees, greens and pond banks. This produces consistent downstream levels without claiming catchment hydrology or connected tributaries. Banks step through a wet margin and damp earth and then fade into the surrounding cut, each band scaled to the channel width and to the surface being crossed: mown turf is maintained close to the water, while unmaintained ground keeps a margin about three times wider. The change between the two is gradual, beginning roughly 70 m before a river reaches a fairway, so the bank tapers rather than stepping. Across the crossing itself the turf boundaries blend and the mowing stripes fade, which is the one place the course does not draw a crisp edge; it affects appearance only, and a ball's lie is still decided at the true boundary. The bank stays earth-toned throughout, and grass is kept off it, so a channel does not trace a coloured ribbon across the ground it crosses. River/creek surfaces share the pond reflector, approximated at the nearest station elevation, and thin out at the waterline.

## Obstructions, and the rule every body obeys

Scatter rocks and planted trees are both refused where they would stand in a tee
shot (`blocksLaunch`, the launch cone from each tee along the line the shot
actually takes) or in the combined view from all three tees (`inTeeFan`). Both
tests are given the body's own width -- a trunk's girth, a stone's `reach` -- and
the stone's real crown (`top`), not a stand-in for either. A rock that fails
either test is discarded rather than moved.

A FEATURE is the exception and is meant to be: a specimen tree, a desert cactus
or a cluster of stones placed in the fairway on purpose from 95 m out. It obeys
`FEATURE_STANDOFF` on the near stretch of a tee shot instead, leaves `FEATURE_GAP`
of open grass down one side, and keeps clear of the green. A biome whose species
are all ground cover -- links -- gets stones rather than a shrub grown to canopy
height.

## Tee complexes

Each tee is sited by a score over candidate ground: flatness first, then how
far out of line it sits with **every** tee already placed, then the finder's
height for it; on a tee complex's pad (since generator 140) a site whose cheap
terms could still win is then asked `landingView` (src/landing-view.js, the
finder's and the bench's measure) from each set on it: a set that sees none of
its landing zone pays 60, a tee more than 6 m above its zone's centre 3 a
metre, and one more than 10 m above is refused (a rock tee exempt; the least
high of the refused is kept if nothing else will do). The pad is a tee
complex's (generator 138: one of five kinds, about 400 m2 a par 4 or 5 and
550 m2 a par 3, from src/tee-complex.js; on the range and a built course still
6 by 7.2 m) with a mown collar 2.5 m round it (`TEE_COLLAR`, generator 140; the
range's and a built course's 1.45 times their pad).

**Benched, not lifted (generator 140).** A complex's pad stands at its
collar's median ground, falling 1% the way the land falls; no order rule and no
merge. Its bank is shaped to fall to the land at 1 in 4 at its steepest to
the sides and behind, 1 in 3 in front, 1 in 6 round a free-form pad (Seaside,
the Prairie); the land's own slope adds to that (the bench reads a median of
13 degrees, 25 at the 95th percentile).
A tiered complex tiers only its back two sets: the two pads stand in line, their
collars meeting, the forward tier 0.3 to 0.6 m above the back one on a hole
that climbs and below it on one that falls, the pair at the level that makes
cut equal fill over both collars; between them a short mown bank, flat to each
pad's edge plus 0.5 m, played and painted as collar. The forward set is a
separate pad at its own place. A pad blind by `landingView` is lifted at most
1.2 m (`TEE_LIFT_CAP`; a free-form pad at most 0.5 m, `TEE_FREE_LIFT`, since
generator 143, none before; a tier pair together), the least that lets it see
(sightline's lift or a 0.3 m step), and not at all if the cap will not
(tee-complex.js `liftCap`, `leastLift`). The siting prices each site with the
lift its pad may take (1.2 m, or 0.5 m for a free-form pad), so a site that
lift lets see is not priced as blind. On the range and a built course the old rules hold: the order
step, the shoulder 9 m plus 4 times the drop (to 33 m, 35% shorter ahead), the
lift to 3.5 m and the merge.

Markers sit six inches in from each edge of the pad, and the hole sign stands
beside the blue tee on the player's right.

Blind tee shots that remain are the landscape at the landing area rather than
the tee, or a free-form tee pressed low (more than its 0.5 m would clear), or a
crest more than the 1.2 m lift would clear (RESEARCH, *Part 3, the tees: benched
and stepped (step 3)* and *A small lift for the free-form tees*).

## The par 3 tees' places (generator 142)

The last thing generation does, once the ground, water, sand, paths and trees
all exist: every generated hole gets one place from which it plays as a par 3
(`h.shortTee`, src/short-tees.js `shortTeePlace`, its own stream
`':par3-tees:<hole>'`). It is data only -- no pad, paint, earthwork or planting
-- so the course is the same with it as without it. On a par 4 or 5, and a par
3 whose red tee is more than 150 yards out, it is a spot on the centre line 80
to 150 yards from the green, on fairway there and 2.5 m either side, at least
10 m past the red tee, with no water, sand or standing tree on the straight
line to the green; the first that also has the line mown and sees half the
green, else the clean one seeing most of it, else the first on fairway whose
line carries water or sand (a par 3 over a hazard), and only if no fairway
spot is in range at all the red tee. A par 3 of 150
yards or less from the red tee, or with no fairway, uses the red tee. Nothing
is drawn unless a round plays them (PLAYING.md, *Par 3 tees*). The range and
built courses have none. RESEARCH, *Part 3, the tees: the par 3 tees*.

## No two landscapes share their ground (generator 87)

Every landscape's land is its own: the last eight on another's took recipes of their own, researched from the place (RESEARCH *The last landscapes on another's ground*), and tests/terrain-true.test.mjs holds it.

## One cart path network (generator 86)

(Since 8 November 2026 a generated course has no cart paths, clubhouse, road or lot: course.js `facilities`, off. What follows is how they are made when it is on.) Every generated course's cart paths are one network. A short piece joined at both ends is taken out as a jog only if the network stays whole without it, and a part left over is joined to the nearest of the rest, straight or by the router.

## The country is one surface (generator 85)

The hills and each landscape's landform stand everywhere, so the ground beside
a hole rises on one side and falls on the other, with no bowl round the hole
and no crease between two holes. Since land first this holds by
construction: the land is made whole before any hole exists and nothing is
eased toward a corridor but the small rumple on mown grass (*Land first*,
above); the driving range alone keeps a flat base under its hole, with the
country coming back in away from it.

From generator 85 until land first (and the code until step 11 of piece 6, 9
December 2026), a routed hole lay on the long shape of that country (softened
over a few hundred metres in country.js, and eased toward the course's mean
by elevation severity), the country easing into it near a corridor over the
recipe's reach; Elevation severity 0 was a level hole; the Badlands stood
their formations on a prairie floor of their own.

## The country between the holes (generator 37)

Until generator 37 every landscape was the same rolling hills under three
numbers. Each biome now names a **landform recipe** (`landform` in its record,
`src/landforms.js`) that adds relief and ground of its own between the holes,
from what lies between the holes on real courses of its kind
(LANDSCAPE_RESEARCH, *What lies between the holes*):

- **crags** (Mountain; smaller in the Pacific Northwest, the Redwood grove and
  Autumn's granite ledges): a ridged field gathered into clusters by a broad
  mask, cut into stepped cliff bands. Rock on the risers and summits where the
  finished ground is really steep, scree on the treads at their feet (Mountain).
  Since generator 128 Mountain's are land first: at full height everywhere,
  their walls (the lift from 2 m, all of it by 12 m: `walls`, landforms.js
  `cragWallOf`) the hole finder's no-go field, a little sparser than before
  (`cluster` .46, was .42); the other `crags` landscapes have no `walls`.
- **mesas** (Desert): flat-topped sandstone buttes on a seeded grid of cells,
  cliffs on their sides and a talus apron, and dry washes winding between them.
  Every remaining rough more than a few metres past the corridor is hardpan.
- **badlands** (the Badlands, 3 November 2026; carved since generator 83):
  a table of clay eaten back from the prairie by its own drainage
  (landforms.js `carve`, baked once per seed: a branching gully network
  grown in from the prairie, heights built up it, steep on the divides and
  almost flat along the big channels), so what stands between the gullies
  is ridges, pyramids and spires, the summits drawn up above 44 m and the
  land stopped at a 50 m caprock in places, a flat-topped butte. **Since
  generator 125 the land is made first**: the formations stand at full
  height everywhere and the hole finder keeps the holes off them (the
  carving over 2 m is its no-go field, landforms.js `formationShareOf`
  through `rangeShareOf`), so the holes play the prairie between long ridges
  of formation and most run along their feet; and there are fewer of them
  (`from`/`to` .56/.64, were .46/.54; the owner's pick of 8 December 2026,
  "A-mid: fewer"), about a third of a property. From generator 101 to 124,
  when the Badlands' holes were routed, a formation near a hole was SUNK into
  the prairie (`sinks`), and the four lines the public road can take were
  kept clear as a valley (course.js `roadValley`); both went with the old
  path at step 11 of piece 6 (no road is laid on a generated course for now). Bare rock on
  the steep faces, a narrow hardpan wash at their feet, every rock face
  painted in level beds of the landscape's colours (ground.js strata,
  biomes.js `strata`). The far land is the same carving at a tenth the
  resolution (`ringCarve`, landscape-edge.js): tables with fluted scarps.
- **Terrain true to place** (generator 76, the owner's amendment of 3
  November 2026): eighteen landscapes have their own recipe from their
  geology (biomes.js `TERRAIN`; RESEARCH *Terrain true to place*): **steps**
  (the Hill Country's limestone staircases, Monterey's marine terraces),
  **karst** (the Bluegrass's shallow sinkholes; the recipe was removed on
  14 December 2026, unworn since the Bluegrass left), **glacial** (the North
  Woods' and Old Northeast's hummocks, kettles and eskers), **knobs**
  (granite knobs and washes in the Mojave; Desert Mountain's knobs off and long joined ranges in their place (`range`, their upper
  slopes piled with boulders), laid
  before the holes and only on the big mountain's side (`range.side`), a mountain front (and few
  ponds: `pondShare` .37 of holes try for one at the default Pond frequency, about 1.5 in 18): the
  hole finder refuses a hole on them (landforms.js `rangeShareOf`) and pulls most holes up
  against them, so the course gathers along the front (before land first, generators 106-107,
  routing.js did this, turning the course along the front with `frontTurn`, the ranges kept
  out of the long shape by `longLift` and the land rejoining the holes over 130 m, `wideFade`;
  that code went at step 11 of piece 6); the land tilted up toward the big
  mountain (`tilt`), about 1.5 holes in 18 teeing off a rocky outcrop (`rockTees`,
  course.js, laid on top of the ground so it stands in play), and past the course one big
  mountain (`ringMassif`, landscape-edge.js) in place of a ring of peaks; a rare low knob and no washes on Desert Resort's built floor; the High
  Sierra's domes), **channels** (Sagebrush coulees, Blue Ridge hollows,
  SoCal barrancas), **playas** (the High Plains' round dry pans
  with bare clay floors, generator 81), **volcanic** (Ponderosa's cinder
  cones and lava flows), **sandridges** (Southern Pines) and **lowland** (Florida Palms'
  levees and backswamps, on a corridor
  roll scaled down by `baseRoll`; Lowcountry and Gulf's with `tide`: its marsh
  laid at the tide line by the recipe's `level`, last of all, and tidal
  creeks cut through it below the sea, which `sea` fills -- generator 80;
  since generator 117 the marsh is its own field, `tideMarshOf`, laid by
  the land model before any hole, the whole marsh bare of trees and the
  holes kept off it; since generator 119 its creeks are `tide.creeks`'
  wandering open runs (no side branches since 120, ends blunt, banks
  softened) and a high marsh of cordgrass, `tide.paint`,
  lies just above it).
  A recipe's `level` SETS the ground to a height, where `lift` adds to it:
  laid on the whole land by the land model, which keeps macro + micro = full
  through it (on the old path, until generator 117, it was faded in from
  play as the lift was).
- **dunes** (Links, Lakeshore Dunes): rumpled ground and dune crests carrying
  marram (native grass), heather on the settled ground behind (Links).
- **prairie** (Midwest), **coral** (the Island's ironshore just above the
  beach), **moor** (heather in drifts; Haunted Hollow's until it was removed, and any heath's).

The relief is part of the land the holes are found on (land first): it
is not faded near a hole (only its small rumple is eased on mown grass), and the hole finder lays the holes round
it. (On the old path, until each landscape was made land first, it faded to
nothing toward the corridors over the recipe's `reach` -- not with the tee
area's returned relief, which stood crests in tee shots -- so the holes were
never touched.) Its ground
types (rock, scree, hardpan, waste sand, heather, native grass, coral) are two
channels, a third that a record may name (`kinds.c`, since 30 November 2026;
Mountain's meadows), and a floor -- never both the third and a floor, which
share one paint layer -- baked once onto the ground atlas's grid exactly as
the Lakeshore blowouts are (the third array made only for a record that names
it), and gated by distance outside the corridor; the lie (`surface`) and the
ground shader read the same bytes and switch at 0.5, asking a, b, the third,
the floor, then fallen needles.
Fallen needles and leaves under the trees (`fallen`) are baked the same way
after planting and play as pine straw or leaves. A landform with `groves` (the
Pacific Northwest, generator 105; a circle under every rough tree, `under`,
under 104) lays native grass into channel b after planting as well: the trees
standing in the rough -- not in a stand, not a feature or ground plant -- that
chain three or more within 18 m of one another lay one smooth shape round the
grove, and bands along a tree line; a lone tree or an isolated pair lays none,
and none of the rough's trees lays straw (groves.js `groveMask`, landforms.js
`underBake`, course.js).
Native ground since generator 104 (30 November 2026): Mountain's crags carry
meadows on the third slot (`meadow`: broad 110 m drifts where the slope eases,
faded from 15% to 30% rise over run, off the crags, the scattered trees
thinned there), rock and scree where they were; California Coast's terraces
carry drifts of bunchgrass on channel b (`steps` `drift` .65, trees thinned in
them); the Pacific Northwest's rough has native grass under its trees (in groves and bands since 105). Rock is decided from the
finished ground's steepness, so ground that is not steep is grass, not a flat
rock decal (on the old path that was a crag the corridor fade had flattened).

**Each ground type is a played surface** (`src/grounds.js`): its bounce,
roll, skid, lie, relief rank, sound and map colour are one row there, and
every table that asks what a ball lies on reads it. Trees, boulders, props
and houses stand only on ground that allows them (`allows`): no tree on a
rock face, no boulder in a wash. None is a hazard.

The driving range has no recipe: its flatness is the instrument.

## Shared links fairways (generator 38)

Links only, from three entries in its biome record. Its fairways are cut 1.3
times the width setting (`fairwayScale`). The hole finder (`routeParallel`,
hole-finder.js `PAIR_*`) offers a par 4 or 5 a tee beside an earlier par 4 or 5,
within a short walk of the last green, and scores a pair that runs
close and parallel enough to be joined below, doubled for a back-nine hole
running home beside its front-nine partner, as the Old Course does, so the
search is led toward double fairways. (Until step 11 of piece 6, 9
December 2026, routing.js did this for the routed Links: a tee on the line
beside an earlier hole of 250 m or more, either direction, either side, and
since generator 47 a hole running back offered its tee 60 m further past
the last green's level.) After the holes are laid and before anything
measures a corridor (`shareFairways`), wherever two fairways run nearly parallel with
under 85 m of rough between them, each widens to the middle, so the strip
between becomes one fairway. Never across a pond; never at a tee end or
green complex. A join is decided for the PAIR (generator 47): taken only
where the two fairways run alongside for at least 100 m and, on average, two
thirds of their shareable stretch -- a double fairway, never a crossbar --
tapered over 36 m at the fairway's ends; it must actually touch -- a hole
whose widening meets no other fairway gives it back -- and where two
fairways come within 14 m without joining, each edge pulls back to leave a
clear strip of rough rather than a sliver. On 18 holes two to six holes
share. Along each join of 60 m or more lie one or two pot bunkers, 3.6-5.2 m
across, near the seam between the two holes' lines and on the
lower-numbered hole's side (generator 51), as on the Old Course's double
fairways. The values are placed (RESEARCH, *Shared links fairways*).

## Uncleared stands (generator 39)

After the open scatter of trees, a biome's `stands` record plants the woods
that were never cleared (`src/stands.js`): a ragged rim of dense forest,
bosque or thicket round the property from a wandering line some 45-110 m
outside the corridors, and patches between the holes where a broad noise
field says so, never nearer play than 40-55 m. Each stand is planted from a
jittered grid every 8-11 m, by the rules every tree obeys, with crowns
allowed to close and trees 1.2 times the open scatter's size (generator 40). Hashed, not drawn: nothing else on the course is decided
differently. Under each stand an understory of shrubs and ferns is planted from a grid of its own (generator 42). The Giant Redwood (already a grove) and the range have none.

**Since generator 131 (piece 6, part 2, step 1) the woods are set by the land,
not by the distance to a hole.** The rim and the patches above described the
woods to 130; they ran parallel to every hole and traced the routing from the
air. Now each stand site is scored by the country's own cover (the far woods'
pattern, surround.js `coverField`), broad drifts, finer clumps, how far it
lies in a hollow below the ground 60 m round it, the land's `treeKeep`, and a
lean toward the property line, and the best-scored sites are planted, as many
as the old rim would have planted on the same course (stands.js
`landStandField`, `standCut`; `STAND_FIELD`). The distance to a hole enters
only as a clearance: no stand tree nearer play than 25 m, and that clearance
wanders on a 140 m noise up to about 100 m, so the woods come close in places
and stand back in others. The understory and the groves follow. The 25 m is
the generation setting **Woods setback from holes** (`woodsSetback`, schema
52, 15 to 80 m in steps of 5, PLACED): course.js hands it to
`landStandField` as `clearMin`, the wandering span above it unchanged, so at
the default a course is generator 131's to the tree. The count planted is
still the old rim's, so a wider setback plants as many woods further out
where there is room, and fewer only when the free sites run short.

**The semi-rough is one even width (`semiRough`) the length of every hole.**
Generator 132 made it wander from 0.4 to 1.0 of the setting along each side
of a land-first hole; at the owner's answer of 9 December 2026 ("C: Put it
back to one even width") generator 135 took that out. The landscape's own
ground grows on rough only, so it never stands inside the band; the band is
cut on purpose in two places only, the Lowcountry's marsh (`marshCut`) and a
formation's foot (below). tests/semi-band pins it on all fifteen
landscapes.

**Since generator 133 (piece 6, part 2, step 4) the held-back edges are
ragged.** Every kind of the landscape's own ground still held back by a gate
along the holes -- bare rock and coral rock on the open landscapes and the
Redwood Coast, and on the two deserts the rock, the waste and the floor that
bounds the lawn -- reads its gate `ROCK_RAG.reach` (14 m) times a 70 m noise
further out (course.js `ROCK_RAG`, PLACED), baked into the kind's byte of the
wild field after the carry's bake (the desert floor gets a byte of its own,
`wild.f`). The bytes are only ever scaled down, so rock only steps back;
every hole's nose (round the tees, to the fairway) is left as it was, so the
tees stay on desert. **Since generator 134 a desert's lawn edge moves in as
well as out** (the owner's answer B, 9 December 2026): on Desert Mountain and
Desert Resort the floor's gate (the lawn's edge; the waste and rock keep
theirs) is lowered by its room past the corridor envelope, `L` (2 m and 8 m;
course.js `DESERT_LAWN`, PLACED), where every reader takes it (`wildRecipe`,
the world's `wildGates`), and the bake steps back from the lowered gate by 14 m
times the noise through a rational bias, so the edge lies from `L` in to
`14 - L` out of the generator-132 line, mostly in with long bulges out, the
lawn's area within about 3% of 132's. No soft gate opens before the envelope, so
at least the lowered gate's middle of rough (Desert Mountain 2 m, Desert
Resort 7.5 m) always lies past the semi-rough's outer line and round a
green's collar (by the gate itself, except within a nose, where the nose's
bake holds it to a texel). In each nose the bake writes the
old gate over the lowered one, so no rough is added round the tees (a texel
of desert can pass a nose's tip); planting reads the old gates, and a plant
the lowered ground refuses is dropped. The Rough border setting leaves a desert as it is. **On the Badlands and Mountain
(`standing`) the semi-rough and the fairway give way to the formation**: on
each side of each hole, every metre, the semi-rough stops where the rock's own
field reaches 0.5 (course.js `formationCut`, `h.rockLimit`, read by
`fairwayWidth`), so the rock runs down to its foot; since generator 135 the
fairway's edge stops there too (the owner, 9 December 2026: "the semi rough
and fairway should conform to the foot of that rock face"), never under 0.6 of
its width at that point (`FORMATION_FLOOR`, PLACED). Only the Badlands has
fairway on a formation (3 seeds: 4 holes of 27 at 9 holes, 4 of 54 at 18);
Mountain's crags never reach a fairway. **Since generator 136 on any landscape
whose rock is formations, in a smooth line** (the owner, the work page, 9
December 2026: "when a rock formation (on any biome) meets semi rough,
smoothly contour the semi rough for the hole to the foot of the rock
formation."): the cut runs on every landscape with a hard kind but those whose
rock is flat outcrop or cliff top (course.js `FORMATION_FLAT`: Redwood Coast,
Classic Parkland, Pacific Northwest, California Coast, Northwoods), so on the
Badlands, Mountain and both deserts. On a desert the rock is read from its own
field before its gate's rag is baked, and at 136 its bytes and gates did not
move, so between the contoured semi-rough and the rock lay the desert's lawn
rough (since 137 the rock comes down to the line: below). The
limit is no longer the least over 2 m (which stepped with every texel): it is a
cone that turns in at most a metre a metre along the hole (`FORMATION_SLOPE`),
then the least and the mean over 12 m (`FORMATION_SPAN`), always at or short of
the rock's own foot at each row. Planting follows the new bytes; greens, tees,
bunkers and water do not move. **Since generator 137 a thin band, the rough
too, and no sharp edges** (the owner, the work page, 9 December 2026: "B:
Always keep a thin band of semi-rough round the fairway; the fairway narrows
more"; "B: On the deserts too, let a formation's rock come down to the
semi-rough's curved edge", "but also rough needs to countour the rock the same
way semi rough does"; "the edges of rough and semi rough can be "squiggly" but
they should always be smooth, no sharp edges"). The line is found up to 30 m
past the semi-rough (`FORMATION_REACH`) and before the rag's bake. The fairway
stops 2 m short of it (`FORMATION_BAND`), so a band of semi-rough always wraps
it; where the floor (0.6) holds the fairway wider, the band is still mown over
the rock's foot. Every join of the line with the even width, the floor and the
band is a smooth min or max over 6 m (`FORMATION_EASE`), so the mown edges turn
there as curves. Between the line and the rock's jagged edge the landscape's
own soft ground is laid (`FORMATION_FOOT`, `FOOT`: hardpan on the Badlands,
scree on Mountain, the floor on the deserts), within 24 m of the line and near
the rock, so the edges read semi-rough, smooth line, natural ground, rock. On
the two deserts the rock's and the floor's gates are baked whole into their
bytes and the readers' gates for them open, so the rock is opened past the
line, and the floor is joined by a soft max to the strip, the rock and the
waste: the lawn's outer edge is one smooth line, never the rock's own edge. A
nose's kept bytes blend out over 10 texels (`ROCK_RAG.blend`; it ended in one
texel, a hook in the lawn's edge where a nose ends) and its rounded front is
read through the bonus's slope (it stepped a texel at a time). **Since
generator 139** the formation's cut is applied to the even width before a
fairway's or semi-rough's rounded end (course.js `formationWidth`), so a
rounded start or end beside a formation curves instead of turning at a corner;
and on the Badlands and Mountain the soft ground is laid round the rock at both
ends of every hole too, from the back tee to the mown start and past the green,
within 24 m of the corridor envelope, so the rough meets it there in a smooth
line and never the rock's own edge (until 139 the strip ran only from the mown
start to the green). **Since generator 141 on the two deserts** (the owner, 10
December 2026: "the rough should surround the hole properly where it can";
"keep the semi rough an equal width around the entire hole"; course.js
`DESERT_FOOT`): the formation's line is read only where its rock is shown (the
opening's `along` and `away` at half or more), so rock its gate never shows
no longer pins it; the semi-rough and the fairway keep their even widths
unless rock as shown stands inside the semi-rough's even edge, and then they
ease in by that depth (`rockCut`, `desertWidth`), keeping the 2 m band; no
strip of floor is laid at the foot; and the lawn is capped 1 m short of a
smooth line read from the rock as baked (`lawnLimit`, smoothed over 6 m), and
kept at least 3 m wide from the semi-rough along the mown length where that
line leaves room, both joined to the floor softly. Where the rock you see
stands within a metre or two of the semi-rough there is no lawn: the rough
does not go over the rock's foot.

## The world round the holes (generator 55)

Architect's pieces, on every generated course but the driving range since 2
November 2026. Each draws from its own named stream (world-stream.js), so
none moves a hole or another piece; each landscape's kit is its `WORLD` block
in biomes.js.

- **Cart paths** (paths.js): routed across a cost grid (A*) when planting
  begins, off greens, tees, sand and water, round the fairways, on walkable
  grades, joined into one network; down each hole on its bail-out side 14 m
  beyond the rough and round its hazards, past the green to a pull-off and on
  to the next tee, smoothed; pushed sideways off any green, tee, sand or
  water. The lie on one is `path`, and houses and trees keep off it.
- **Bridges** (paths.js `findBridges`): every run of a path over a stream, a
  pond, a lake or a ravine is a bridge, timber or stone by the landscape --
  straight decks, as many as the run's bends need --
  found once for the network and again after the clubhouse's link is laid.
  Each deck's height is fixed then, so the drawn deck and the solid one agree.
  The bench's `pathOverWater` holds it at zero.
- **The clubhouse** (clubhouse.js), sited when planting begins, after the
  tee shots are known: on rings 40-150 m (on steep land up to 270 m) round the
  first tee and the last green, on ground clear of every corridor by 14 m,
  of every tee shot and its view, falling no more than 4.5 m across its
  footprint (a terrace; on steep land a municipal footprint on up to 6.5 m),
  nearest the two; facing the first tee; a members' club's size. Houses and
  trees keep off it and its 40 m lawn; the path is linked to its door (cut at
  its first junction, with no stub past it).
- **The land's story** (story.js), after the clubhouse and before the houses
  and trees, a middling amount (Architect's *A little*): field walls (stone,
  fieldstone, split-rail, barbed wire or four-board), a farmstead (with a shelterbelt
  behind it on the plains), ruins, a landmark on a hole's line (a lighthouse,
  church, windmill, grain elevator, pump jack...), a stone circle and
  lanterns, a dock on a lake's shore (the North Woods), as the landscape has
  them.
- **Markings** (markings.js), placed on the finished ground: red stakes
  every 11 m round each pond and along creeks within 60 m of play, white
  stakes every 13 m where the boundary comes within 120 m of a corridor,
  yardage posts both sides at 100, 150 and 200 yd from the green, a rake on
  the far side of each bunker laid along its edge. Decoration, never solid.
- **Wear** (markings.js `placeWear`): divots on the tees (most on par 3s)
  and in the good and average drives' landing zones, each pointing at the
  green; decoration.
- **Life** (life.js), after the planting: animals, out of play and clear of
  the trees, drawn only.
- **Built water** (waterworks.js), on the finished ground: rip-rap or a tie
  wall along the side of each pond that faces play, or a soft bank, by the
  landscape's `edge`, and a fountain in a big open pond where its
  `fountain` allows (its water drawn moving by the renderer).

Gone with Architect: the dials, the plan per hole and its templates, hazards
placed against shots, collection areas, bunker complexes, the swelling and
tucking fairway, turned greens, mounds, the land's templates (Dell, Alps,
Barranca, Pit), history by age, hand-made shapes, routing home to the
clubhouse, designed tree lines and avenues; and tournament week and the
people with it.

## Past the property line (scenery; no generator number)

Reworked 12-13 November 2026 (docs/SURROUNDINGS.md). Nothing here is in
`world.trees`, the fingerprint or a saved round: it is made when the course
is drawn, from the course's seed, and no version number moves for it. In
order:

1. **The course's own ground** carries on about 150 m past the property line,
   in the same 3 m cells as the course.
2. **The far ring** (landscape-edge.js) joins that ground's edge vertex for
   vertex and runs to 13 km. Its rings start 8 m apart and each step is 2%
   longer than the last, never over 220 m (`RING_DETAIL`, PLACED): cells
   about 20 m across at 600 m and 50 m at 2 km, 182,000 triangles on Classic
   Parkland where there were 13,000. Low takes 6% a step (about 30,000
   triangles) and Medium 3.5% (about 90,000). It is drawn in 24 pieces, eight
   directions by three distances, so what is behind the camera is skipped.
3. **Its height** is the course's own land function carried outward, plus the
   landscape's far relief fading in over the first 900 m (`ringRelief`:
   rolling ridges, Mountain's peaked range, the desert's mesas, Desert
   Mountain's one mountain, a far sea's islets, the Badlands' carving), and
   fading out toward a sea along one edge. **A built course may name its own
   on each side** (`surround`, surround-sides.js; `sidedRelief`): the
   landscape's own, open country, rolling hills (160 m), a range (850 m), one
   big mountain (900 m), mesas (240 m), the sea, sea and islands, or a lake
   with a far shore; the land's corners blend, the water is a shape of its
   own (a lake's ends rounded past the corners, the sea's coast turning,
   water beside water joined round the corner), and a shore wanders 40 to
   300 m out.
   COURSE_BUILDER.md, *A course's own surroundings*. **A peaked range has
   crags** (13 November 2026, `crags`): a ridged noise over four scales, 320
   m down to 40 m, up to about a quarter of the range's lift, none on a
   valley floor and no scale the ring's cells are too wide to draw. And every
   ring vertex carries a baked shade, hollows dark and ribs light (`shade`).
   **A landscape may round its range** (`ringRound`, `ringCrags`; Hawaii,
   13 November 2026): domes over the field's high ground instead of crest
   lines, no crags, 520 m of lift.
4. **The trees** (surround.js) are the landscape's own stand carried outward
   (or the plants the landscape names for past its line, `farPlants`: the
   Desert Resort's desert plants, Hawaii's broad crowns):
   its mix of species, each sized as the course sizes it, never closer than
   12 m, nine sites in ten kept at the line and thinning by one stand spacing
   every 3.2 km out, to the tier's reach (Low 1.5 km, Medium 2.5 km, High
   4 km, Ultra 5 km) and never more than the tier's cap (200,000 on Ultra).
   They stand where the landscape's far forest record says woods grow:
   patches by a 380 m noise, about a quarter of the wooded country left open
   as meadows by a 900 m one (`FAR_OPEN`), both read through a slow wave of
   up to 160 m so no edge runs straight (`farWarp`), never in water, on ground over
   40 degrees (`FAR_STEEP`, the steepest of six ways round the site) or
   above the treeline (the far forest's `line`, or the landscape's own
   `farLine`: Desert Mountain is bare from 250 m over the course, the
   Desert Resort's range from 320); a desert's or a links' scrub in thin
   clumps. **Near the line they carry on the course's own woods** (15
   November 2026, edge-woods.js): how wooded a strip 45 m inside the line is,
   eight pieces a side, holds for the first 180 m past it and gives way to
   the country's pattern along an edge that wanders 90 m either way; there the
   trees stand at the stand's own spacing, fading to the 12 m grid, so the
   woods are as thick just outside the line as just inside it. Each is
   drawn as an upright picture of the course's own model (far-trees.js). On
   seed FAIRWAY, Ultra: 129,000 on Classic Parkland.
5. **The paint** (ground.js): the far ground toned by three broad noises
   (610, 173 and 47 m) so no hillside is one colour; under the trees a plain
   forest floor, by the same patches the trees were placed by (and the same
   carried edge, handed to the shader as `farEdge`); past the
   trees' reach, the canopy's own colour.

Until the rework the trees past the line were the far woods (clusters,
spruces, domes and cones) and the forest's paint drew crown-sized lumps;
both are gone.
