# Why the rules in AGENTS.md exist

AGENTS.md is loaded with every message of every session, so it keeps each rule
and one line of why, and nothing more. This file keeps the rest: the incidents
behind the rules, with their dates and costs, in the order AGENTS.md has them.
It is reference, not a checklist -- the rules themselves are only in
AGENTS.md. Moved here from AGENTS.md on 7 October 2026, at the owner's request,
when AGENTS.md was about 33 KB (roughly 8 thousand tokens on every message).

When a rule changes because of a new incident, the rule goes in AGENTS.md and
the story goes here.

## Reading the documents

The rule to read ARCHITECTURE.md first and never read PROJECT_HANDOFF.md,
TODO.md or RESEARCH.md whole dates from 7 October 2026. The old rule said "read
PROJECT_HANDOFF first" and "check every document every pass"; measured that
day, PROJECT_HANDOFF was about 83 thousand tokens, TODO about 93 thousand and
RESEARCH about 141 thousand, so a session following the rules literally spent
most of its budget before any work began. (By 12 November 2026 they were about
150, 170 and 280 thousand; that day TODO's finished work became DONE.md, below,
and the rule names DONE.md in TODO's place.)

## One branch per journey

A journey can run across many requests and topics: the `productization` pass
went from a website to a generator bug to rewriting the repository's history,
all on one branch.

The rule replaced "one branch per coherent piece of work" on 2 October 2026, at
the owner's request. That rule produced 69 branches in a few weeks, many of
them a single commit and some branched off other branches, which was more to
keep track of than the work itself.

**Why the agent never merges.** The desktop app's Changes pane shows all changes
on the current branch, so an unmerged branch presents the whole journey in one
readable place; a merged branch has nothing left to compare against. Four
separate pieces of work in this project were branched, finished, and merged the
moment the tests went green, and the owner could not see any of them in the
pane that exists for exactly that purpose.

## Pushing and releasing

**Force-pushes.** The first replaced the history after the owner asked for it to
be rewritten (2 October 2026; DISTRIBUTION_REVIEW, *What went to GitHub*). The
second rewrite, taking the website out of the history on 7 October, needed no
force-push: the rewritten history went into a fresh repository,
`doberloh/fairway-golf-simulator`, and the original became the private
`doberloh/fairway-backup` (DISTRIBUTION_REVIEW, *The website leaves this
repository*). Because no new repository took the old name, GitHub forwards
`doberloh/fairway` to that backup -- which is why nothing may name it.

**Protections.** `tools/github-protect.mjs` ran the minute the repository went
public, 7 October 2026, and reported every setting done. Before that, while the
repository was private (3 October), merge commits only, GitHub's own actions
only, a read-only workflow token and Dependabot alerts were already on.

**Release notes in the same commit as the release.** v0.3's notes were recorded
afterwards, on a branch of their own, which left `main` and the release out of
step until someone remembered. The owner asked on 7 October 2026 for the notes
to go up WITH the release, from the commit the tag points at. On the same day,
for v0.4, a combined push-and-release command printed "failed to push some
refs" and went on to publish anyway; the push had in fact landed, but a release
published against a commit not on GitHub would hand every Download button the
wrong thing -- hence pushing `main` alone and checking it landed first.

**A release's TODO entry replaces the last one's.** Every release from 0.9 to
0.9.12 added a "play it by hand" entry and none was ever closed, so by 11
November 2026 the open list carried twelve of them, eleven for versions nobody
could download any more -- part of how it reached 233 entries. The owner had
the list pared that day and agreed the rule on 12 November.

## What stays local

The repository was audited for passwords, tokens, keys, machine paths, account
names and network details on 2 October 2026, and its history rewritten to
remove the network details that had crept in; DISTRIBUTION_REVIEW has the
audit.

**Staging by name.** The owner unzips release archives into the working folder
to test them, and a blanket `git add -A` once swept a 16 MB unzipped copy of the
game into a commit (27 September 2026).

**Reports.** On 3 October 2026 the owner had `docs/reports/`, `docs/studies/`
and `docs/sources/` removed from the repository and from its history: they
carry large media, copies of other people's pages, and working not meant to go
public with the code.

## The two version numbers

**Unrecorded bumps.** The list of `GENERATOR_VERSION` entries runs 2 to 12 and
then 23 onward: ten bumps between them went unrecorded and cannot be recovered,
because the old repository's history began at one squashed commit. Two later
entries were mislabelled -- 31 and 32 both written as one less than the version
they produced -- caught only by checking each number against the commit that
moved the constant. Hence: the number in an entry is the version it produced,
and `git log -S"GENERATOR_VERSION=<n>"` settles doubt.

**Two hashes, not one.** The fingerprint tool once reported a single hash per
biome, and it told a session to bump the generator version after three biome
TITLES were renamed. It now reports the biome's record (name, palette, light;
owes nothing) and the ground (owes a bump) separately: an arbiter that cries
wolf gets ignored the one time it matters.

## Documentation

**Written too early.** BALL_BEHAVIOUR_KNOBS.md sat asserting the opposite of the
code on how firmness affects a green, because the file was written before the
fits that reversed it. A physics session is a chain of fits where later ones
overturn earlier ones, which is why documentation is written at each step, not
batched at the end.

**TODO.md was split** into open work and `# Done` because ten open items had
accumulated nested as notes under finished ones, invisible. One open entry
once asserted the exact opposite of what the physics did, which is how a
correct behaviour nearly got "fixed" back into a bug.

**`# Done` became DONE.md** on 12 November 2026, at the owner's request ("the
TODO list is still really lengthy with completed actions"). The day before,
the open list had been pared from 233 entries to 31, and the file was still
8,270 lines: 308 of open work and 660 KB of finished work under them, 97% of
it. Reading the list meant knowing where to stop, and 45 ticked entries had
sat in the open half for weeks because ticking one felt like finishing it.
Hence a finished entry moves to DONE.md in the same pass, never ticked and
left.

**`docs/history/` came the same day.** The owner asked whether the older
documents could be folded into the main ones and deleted. They could not:
every one had been edited within three weeks, and the code names them in
comments (22 files name CARTOON_OVERHAUL.md, 21 UI_POLISH.md, and
`tools/capture/overhaul-showcase.mjs` reads the first as data). But both of
those were a short part that still governs work under a long round-by-round
journal of a merged branch, so each kept its name and its live sections (16
of 136 KB, 31 of 64 KB) and the journal moved to `docs/history/`, word for
word. The folder is outside `docs/*.md` on purpose: a subject search during
the documentation sweep no longer matches 160 KB of rounds about landscapes
and screens that have since been replaced.

**IDEAS.md was split off TODO.md** on 16 October 2026, at the owner's request.
A month after the first split the open list had grown to about 120 entries,
and pruning it found that roughly a fifth were finished, untrue or duplicated,
and a further thirty (sixteen biomes, thirteen features and looks) were ideas
nobody had decided to build, sitting beside real defects and read as work on
every pass. The owner asked for ideas to live apart and to be read only when
looking for something new, to save tokens.

**Why every document, every pass.** The player-facing manual and
PROJECT_HANDOFF.md went fourteen commits without an update while RESEARCH.md,
PROCEDURAL_GENERATION.md and TODO.md were updated in every single one. "Update
the docs" was read as "write up what was measured", RESEARCH.md is the natural
home for that, so it always got written and always felt like compliance. The
two that rotted describe what a PLAYER sees and what the ARCHITECTURE
guarantees -- the two a newcomer reads first, and the two least connected to
whatever was just measured. Naming the documents judged unchanged, in the
reply, is what makes the audit real: an unmentioned file is indistinguishable
from a forgotten one, by the reader and in practice by the writer.

**Rejected alternatives are the valuable part.** Sentences like "the ladder of
relaxations reads tidier and falls off a cliff" and "reaching for the rim
circle below lip height parks the ball inside the wall" are worth more than a
description of the code. For a subtle bug, the recognisable symptom saves the
next hour, not the fix.

**Staleness check.** Before committing, this lists when each document last
changed; a file many commits behind the others is the gap:

```bash
for f in README.md CONTRIBUTING.md docs/*.md; do
  printf "%-36s %s\n" "$f" "$(git log -1 --format='%ad %h' --date=short -- "$f")"
done
```

## External research

Several of the pages the physics is anchored to return 403 to any automated
request -- the USGA's are the worst offenders -- which is why an unfetchable
source is saved under `docs/sources/` and its passage quoted into RESEARCH.md.

**Placed definitions, not only numbers** (14 October 2026). The Swing Meter
journey's later phases had to decide what the spec never defined -- a "par
save", an up-and-down from sand, a long drive "in play", how up-and-down drops
are placed, how a nine-hole round is held to a handicap index. Each became a
rule players would meet. They were recorded as PLACED in RESEARCH and listed in
the spec's departures so the owner could overrule them; the rule makes that the
habit rather than the exception.

**Flagging placed numbers works.** A note reading "these depths were chosen by
judgement inside the instrument's range, and if someone can read that page they
are the first thing to check" is what made the firmness presets get fixed: it
was still sitting there when the article finally arrived, naming exactly what
to do. Anchoring can cost range -- the judged Burnt preset was more dramatic
than the published one and had nothing behind it.

## Processes

`npx vite preview` leaves its server running when the `npx` that launched it is
killed, and the next attempt silently attaches to the stale one and loads
nothing -- which is why a stopped server's port is checked, not assumed free.

## The graphics card

**Twice the owner's PC crashed while they were gaming and a test drew the game
on the same card.** On 5 October a floodlit Ultra smoke run preceded a hard
crash. On 14 October, during the Swing Meter journey, a run of smoke journeys,
Playwright picture captures and a session of the game left open in the browser
pane took the machine down again -- with `nvidia-smi` showing the card 20 to 60
per cent busy the whole time, which was the owner playing. The rules then said
to run the smoke test after any interface change and that skipping verification
to avoid starting a process was the wrong trade; both pushed toward starting the
runs. The owner: "whatever you keep doing is crashing my computer while im
gaming. Please dont do that anymore." The rest of that journey (three phases)
was built, unit-tested and documented with the card untouched, and its in-game
checks were listed for the owner to run at the end.

Two more crashes followed, and neither was a game. On 13 October a smoke run on
the software rasteriser (`--software`, chosen because the card showed 95% busy)
took the machine down in its second journey: the CPU path is not a safe
alternative, since it pegs the machine for minutes. On 18 October the owner gave
full GPU permission overnight and went to bed; the PC crashed idle after a
session of long Playwright sweeps (11 menu screens at every step and two sizes,
several minutes each) with a game tab also left in the browser pane. The owner:
"you need to be careful with how much you are doing at once." Permission is not
safety; every GPU run since has been kept short, single and spaced. (On 16
October a freeze came ten minutes after a session left the game open in a hidden
browser-pane tab, which stays loaded for 30 minutes; the app's own graphics
process had already died nine times since August, so the driver may be unstable
on its own -- but the tab should not have been there.)

**The "GPU allowed" `/goal` exception, 22 October 2026.** Asked how `/goal` could
drive a frame-rate push, the owner asked whether the GPU could be used under a
goal without asking each time. Asking per turn cannot work there: a goal carries
on through turns the owner did not start, so a goal that measures frame time
would stall at every measurement. The exception is opt-in per goal (the words
"GPU allowed" in its text) and built from the incidents above: profile groups
only (about a minute, the pattern that has never crashed) and never the
software `weak` group (13 October); an `nvidia-smi` check before every run with
limits of 10% use and 60 °C, against about 5% and 44 °C idle that day, because a
busy card was the sign of the owner playing on 14 October; runs 5 minutes apart
and six per goal, because the 18 October crash came from volume, not from any
single run; stop on any trouble; close every browser and pane tab after each run
(16 October). Smoke runs, captures and the pane game stay asked-for: they are
longer and play the whole game. The limits are placed, not measured -- nobody
knows the crashes' cause -- so they reduce the risk without removing it, and the
owner can tighten or loosen them.

**The Blender exception, 23 October 2026.** The owner installed Blender so
Claude could build models (first for a Lake Michigan dunes biome, and the
lower-polygon redwoods in IDEAS.md). The first check ran it headless with
Cycles on the CPU, kept off the card under the rule above; the owner: "when we
are using blender you dont need to leave it off the GPU that would make it
worthless." Blender is therefore exempt from asking, in turns and goals alike.
It is not the game, so none of the crashes involved it, but the limits carry
their lessons: the `nvidia-smi` check (14 October, gaming), one short job at a
time rather than a long batch (18 October, volume), and nothing left running
(16 October). The busy threshold is about 30%, not the goal's 10%, because
the desktop alone (Chrome, Spotify, the vendor overlays) read 7-25% that
evening; it is placed, and the owner can move it.

**The realistic-graphics goal, 24 October 2026.** The owner drafted a `/goal`
to replace the Cartoon look with realistic graphics, to run with nobody at the
computer, and lifted the asking for everything on the card for that goal:
smoke, captures, the pane game, full profiles and Blender. The section above
says a goal cannot widen its limits, which an agent reading AGENTS.md every
message could take as overruling the goal's own words, so the owner added the
line that this one goal carries its own limits in its text. That text (drafted
in the local, git-ignored docs/reports/) is the authority for that goal only;
every other goal and turn keeps the limits above.

**The cartoon-overhaul goal, 25 October 2026.** A second graphics journey, on
its own branch and worktree beside realistic-graphics: keep Cartoon but remake
every asset, texture and biome landscape. The owner kept the graphics card
allowed with the same crash precautions as the realistic goal and asked for the
same AGENTS.md line, for the same reason. One addition in its text: the GPU log
is kept per folder, so the two goals cannot see each other's runs, and this one
waits whenever the card holds a browser or Blender it did not start.

**Landscapes may change on cartoon-overhaul, 25 October 2026.** Reviewing the
goal draft, the owner asked whether "same seed gives the same course" would be
read as "the landscape must look as it does today". It could have been: the
rest of AGENTS.md treats moved ground as something to avoid (the fingerprint,
the version bump), so an agent could hold back the very redesign the goal asks
for. The owner asked for a rule saying landscapes can change. What survives is
determinism on the branch, not sameness with main.

**The overhaul's terms outlive its goal, 26 October 2026.** The goal ran to
its end without satisfying its own stop check: two items -- playing a round
by hand, and taking or trading the frame-rate gap -- could only be the
owner's, so the check repeated every turn while the agent could do nothing
more. The owner cleared it on returning, called the work amazing, accepted
the High and Ultra gap ("220 frames per second is still way higher than a golf
sim actually needs"), and said single-turn requests would follow on the
branch with the goal's computer and rule-suspension terms still in force. The
brief that held those terms is local and git-ignored, so AGENTS.md now spells
them out for the branch. Software rendering stays outside them: the 13 October
crash was a software smoke run, and the goal's own limits never named it.
Lesson for the next goal: a done-when clause should name only what an agent
can finish alone, and say which items wait for the owner.

**The overhaul merged, 27 October 2026.** After two more goals on the branch
(polish; far landscape and mowing) the owner said "This is the GFX overhaul i
want" and asked for everything back in main. The branch's two AGENTS.md
sections had said they must be rewritten before that merge, so they became one
section saying what main's rules then were: a seed keeps its course again, the
graphics card is asked for again, and the High and Ultra frame gap stays
accepted. A branch's rules are written to end, and naming that ending in the
rule itself is what made the merge a short edit rather than a judgement call.

**The 1.0 interface polish unlocks the computer, 27 October 2026.** The last
goal before 1.0 polishes every screen at a dozen sizes, so it lives on smoke
runs, captures and frame measurements; asking for each would stall it. The
owner: "GPU and CPU usage are fully unlocked for this goal", and asked for
the rule to say it must be removed, and the branch squashed, when the branch
merges back -- the lesson of the overhaul's merge, written in from the start.
Three precautions stay because they cost the work nothing and each answers a
crash: no start while a game is running (5 and 14 October), one GPU job at a
time (18 October, volume) and nothing left open after (16 October). Software
rendering is unlocked too, against the 13 October crash; the owner was told
and left it in. The same goal allows no performance cost on any tier ("There
should be no performance hits for these changes allowed"), so every change
that could move a frame is measured against main's build. **Ended at the
merge, 29 October 2026**: the section and its pointers were deleted in the
branch's last commit, as the rule asked, and the branch was squashed to five
commits before it merged.

**The course builder unlocks the computer, 31 October 2026.** The course
builder goal (a second program in the release, courses as files, LIDAR) was
first drafted to stop at five points for the owner to play a stage, after the
overhaul's lesson that a done-when clause should name only what an agent can
finish alone. The owner chose the other way: "don't stop. Do as much as you
can to compare with the data. I'll play around with the final result", and
"GPU and CPU are free for this goal until merged. add to agents.md rule. then
remove the rule when merging." So each stage is proven by data (tests, smoke
journeys, captures, real LIDAR and published DEMs, scorecards, OpenStreetMap
outlines as a local reference) and the AGENTS.md section *On the
course-builder branch, the graphics card and processor are free* says to
delete itself in the merge. The precautions kept are the 1.0 polish goal's:
the gate's busy check (a game running), one graphics job at a time, nothing
left open, and the overhaul's retry-once on a hung run. Software rendering is
unlocked as in the 1.0 polish, run alone.

**The US landscapes goal lifts the landscape limits, 2 November 2026.** After
reviewing the study of every region of the USA, the owner kept it on the
course-builder branch ("This is all in line with that") and set its terms:
"All agents restrictions are off for these (except for performance
targeting and testing where we need to stay the same for FPS and quality)",
the base landscapes renamed and reorganised "heavy handed" because there are
no users yet, Architect removed ("We are going to use the new builder and
have real humans do the work here instead"), Haunted Hollow removed, and
every model iterated at least fifteen times against real pictures. AGENTS.md
*The US landscapes goal* reads "restrictions off" as freedom to move ground,
not to stop recording it: a moved seed still owes its `GENERATOR_VERSION`
line, because old saves still exist on the owner's own machine and the
notice is how they learn. It deletes itself in the merge with the
course-builder section. The same day the owner added that tournament week
and the people go with Architect, while paths, bridges, markings, walls,
landmarks and wildlife stay, and that the goal needs no asking for the
graphics card or processor: "computer is open to you fully".

**The frame-rate gap is no longer accepted, 9 November 2026.** The 26
October acceptance of High and Ultra's cost ("220 frames per second is still
way higher than a golf sim actually needs") had become a rule in AGENTS.md
that kept every later check on Low and stopped there. Two days after 0.9.10,
asked whether a speed pass should aim only at weak machines on Low, the owner
withdrew it: "Large courses in the builder can tank framerates even on this
PC", and asked for a goal across every tier and every device. The number had
been measured on generated nine-hole courses; nobody had profiled the large
built courses where it fails. Lesson: an acceptance measured on one kind of
course does not cover the kinds it never saw.

**The frame-rate branch unlocks the computer, 9 November 2026.** The goal's
first draft carried a "GPU allowed" budget (40 runs, 3 minutes apart, the
software arm left out). Before starting it the owner asked instead for "an
agent rule that goes away when this branch is merged back in that overrides
the need to ask to use the GPU or CPU and allows the agent to use the full PC
utilization". So AGENTS.md *On the frame-rate-all-tiers branch, the whole
computer is free* follows the course builder's: no asking, no cap, the
software arm in, the processor at full use, and the crash precautions kept --
the gate, one graphics job at a time, software rendering alone, retry once,
stop after a crash. One addition, about measuring rather than safety: nothing
heavy on the processor beside a frame measurement, because a busy machine has
inflated timings tenfold here before. It deleted itself in the merge (9 November 2026, released as
v0.9.11), and main asks before graphics work again.

**The builder-ux branch frees the graphics card for the builder, 9 November
2026.** The builder-ux goal (making the Course Builder easy to use) has to
drive the builder in a browser over and over to see each screen, and the
owner starts it at bedtime. *A `/goal` that says "GPU allowed"* covers only
short profile runs and says a goal cannot widen that, so the goal would have
stopped at its first look. Offered the frame-rate branch's answer, the owner
said "Yes, add and commit". AGENTS.md *On the builder-ux branch, the graphics
card is free for the builder* is narrower than the frame-rate one: the
builder's journeys, captures, `tools/builder-frames.mjs` and the builder in
the browser pane, with no run cap; no software rendering, which this work
does not need; the same crash precautions. It deletes itself in the merge.
The same evening the owner raised its gate from 45% and 80 °C to 60% and
85 °C ("increase the GPU threshold to 60% and 85C"), and the tools that gate
themselves are passed the same limits, since their own defaults (10%, 60 °C,
6 runs) would have stopped the goal overnight. It deleted itself in the merge (10
November 2026, released as v0.9.12), and main asks before graphics work again.

## The graphics profile

A full `npm run profile` sweep is about 10 minutes: 27 cases on the real GPU at
roughly 15 seconds each, plus two on the software rasteriser at about two
minutes each, because a software frame takes seconds. The harness refuses to
report when an idle page costs a whole frame because this project once lost a
fortnight to a frame number that was really a vsync interval.

## The smoke test

On its first full run the harness found a `ReferenceError` in `renderer.js` that
had thrown sixty times a second on every green for six days, while all 546
tests passed: the putting distance marker it belonged to had never positioned
itself once. Its own first draft reported six failures that were the harness
misreading the game -- a panel checked for a class it never uses, keys pressed
faster than a frame, a toggle pressed twice -- and three that were real.

## Built is not working

Three phases of the Swing Meter journey (rewards, challenges, the course of the
week) were committed on 14 October 2026 without being played: the graphics card
was off limits. Each commit message, a TODO entry and the reply said so, with a
list of exactly what to look at, so the owner could plan the testing. Without
that, "Phase 7 committed" would have read as "Phase 7 works".

## Pure modules

The same three phases stayed testable without the game only because their rules
-- the reward table, the ball finishes, achievements, the course of the week,
the challenges -- were written as modules with no DOM and Node tests (about 60
tests), with `main.js` only wiring them in. Everything in `main.js` itself
waited for the owner.

## Edit scripts

A regular expression written into `src/profile.js` by an edit script (a
heredoc or `node -e`; which one was not recorded) lost its backslashes on the way -- `/^\d{4}-\d{2}-\d{2}$/` became
`/^d{4}-d{2}-d{2}$/`, still valid JavaScript -- so the date of the daily XP
bonus was dropped on every load and the bonus could be paid twice a day. No
test caught it; it was found a phase later by reading the code (14 October
2026). The same day, a backslash written before a backtick in Python strings and in a
`String.raw` template went into source comments as a stray backslash-backtick. Searching the touched files
after a scripted edit catches both.

On 27 October 2026 a cleanup made it worse: to remove one stray
backslash-backtick from docs/CARTOON_OVERHAUL.md, a sed substitution of
"backslash-backtick" by "backtick" was run -- and in GNU sed a backslash-backtick is the start-of-line anchor, so a backtick
went in front of every one of the page's 1,245 lines, and was committed
before anyone saw it. Repaired a commit later by taking one leading backtick
off each line and checking against the last good commit. A tool that reads
the text as patterns is the wrong tool for these characters; a script that
replaces a literal string is the right one. The same goal also shipped a
shader that used a varying it declared only on one side (every river and
creek failed to compile for one build) -- caught because the capture tool
logs shader errors; a module that loads in Node says nothing about its GLSL.

On 15 November 2026 (the godot-experiment branch) the old wording -- "write
the script with an editor tool ... when it holds backticks or backslashes" --
was broken again and again for convenience. Many edits went into one
`node -e "..."` inside double quotes, often chained with a render in the
same command. The shell got to the text first:

- **Twice, backticks in a doc's text ran as commands.** One of them was the
  course exporter, with nonsense arguments. It failed partway, and the
  export had to be rebuilt.
- **`godot\fly.cmd` became `godot<form feed>ly.cmd`** in the commands
  document. Found by reading the diff before the commit.
- **A `sed` meant to move a path did nothing**, because its backslashes were
  eaten.

The owner saw "The shell edit didn't take (backslashes again)" once too
often and asked for a rule that stops it. **So the rule is now absolute:**
files change only through the Edit and Write tools. A one-liner never writes
a file. A real transformation is a script file, written with Write and run
with node. Commit messages go in a file. AGENTS.md, *Files are edited with
the editor tools, never with shell one-liners*.

## The bench

One session spent most of an hour answering generator questions with throwaway
scripts, regenerating the same two dozen courses about twenty-five times over;
the bench builds every course once, across all cores, a measured 25x against
the serial cost. A tee-ramp change once silently broke channel routing and
turned up only in the test suite, with no numbers attached -- hence `--since`
before and after.

**Four measurements have lied**, every one because it recomputed what it was
checking: a pond distance scaled by the wrong axis, a sightline ray drawn
straight through world space while the generator drew it along the centreline,
three disagreeing beach metrics, and a lake check that consulted only half the
bodies. `sightline` is exported from `course.js` for exactly this reason.

## The gate read an idle card as busy (13 November 2026)

The rule: *If a game is on the card, the owner is using the machine*
(AGENTS.md), and the gate that keeps it (tools/gpu-gate.mjs).

All of 13 November the gate held graphics runs back on a card it read as 16
to 54% busy "with the desktop alone". That morning, on the same reading, the
capture gate had been raised from 30% to 45% for two runs, and the card
dropped out of the machine fifteen seconds after the second; the reading was
written down as Chrome Remote Desktop serving the owner's screen. In the
evening the frame tools waited over an hour, the owner waived the gate once
in words ("Nothing is running on the card. Ignore the gate for this time and
run the test"), and then asked: "What is using the card right now?"

Windows' own counters (GPU Engine, each program's share of each engine)
said about 6%: the Battle.net launcher 3.5%, Slack 1.2%, the Claude app and
the desktop compositor 0.6% each, the video encoder nothing. `nvidia-smi`
said 32% at the same moment. The card idles in a low power state -- P5, 810
MHz where its full clock is 2,520 MHz, 48 to 60 W -- and `nvidia-smi`'s
figure is the share of time the card was busy at its CURRENT clock. The same
work read 8% seconds later at full clock.

So the gate had been measuring how slowly an idle card was running. What it
cost: most of a day of measurements not made, a gate raised on a reading
that meant nothing, and a wrong cause written into two documents. The owner:
"Fix the gate." It now sums the counters (the card's real work) and refuses
whenever one program takes 15% of the card by itself, whatever limit a run
asked for, because that is what the owner playing looks like and is the
thing the gate exists to see. Where the counters cannot be read it falls
back to `nvidia-smi` and says so. What caused the morning's lost card is
still not known; nothing here says it was the gate's raising.

The lesson for a reading: before acting on a number from one tool, ask what
it is a share OF.

## The card is lost on the way back to idle (13 November 2026)

The rules: *Nothing runs on the graphics card unless the owner asks* and the
gate (AGENTS.md). What follows is evidence, not yet a cause.

The card was lost twice on 13 November, at 12:03 and at about 21:39, and the
owner (who restarts by hand each time: "every time this happens im hard
rebooting") asked what causes it: "I really need to understand what is
causing this issue." Read from the machine that night:

- **Windows' System log holds 17 unexpected restarts in 30 days**
  (Kernel-Power 41: 15 October 23:46; 16 October 16:10 and 21:18; 17 October
  00:31; 18 October 01:04; 21 October 10:20; 3 November 12:15; 6 November
  22:50 and 23:55; 7 November 22:16, 22:19 and 22:55; 8 November 01:32 and
  01:50; 9 November 21:07; 11 November 00:04; 13 November 12:14). **Every one
  has bugcheck code 0**: no blue screen, no dump, and there is no
  hardware-error (WHEA) record in the month. They are the owner's hard
  restarts, not Windows failing.
- **The driver logged one error in those 30 days** (nvlddmkm 153, "Error
  occurred on GPUID: 100", 9 November 20:59, eight minutes before a
  restart) and nothing for either loss of 13 November.
- **The rest of the machine keeps running.** Both times this work's own
  processes carried on and found the card gone: `nvidia-smi` "GPU is lost.
  Reboot the system to recover this GPU" at 12:03; at 21:39 the next run's
  browser "got a software rasteriser, not the card".
- **Both losses came in the gap after a full-load run ended normally.** 12:03:
  about 15 seconds after run 52 ended (13% busy, 58 C). 21:39: between run
  136 ending at 21:38:42 (99% busy, 65.8 C) and run 137 starting, with the
  sweep running its runs back to back, no rest between. Not during the
  load, and not hot: 66 C was the highest reading before either.
- **What the card does in that gap.** Idle, it drops to its lowest power
  state (P8, the core clock about 250 MHz of 2,520) and the slot's link
  drops from PCIe generation 4 to generation 1 (`nvidia-smi`
  pcie.link.gen.current: 1 at idle, read 2 a little later); under load it
  climbs back. Windows' own link power saving is off in the active power
  plan (Link State Power Management 0), so this is the driver's doing.

**The suspicion, not proven:** the link's change of speed, or the power
state's, fails now and then, and the card falls off its slot. This work
forces that change far more often than a game does -- every run is idle,
flat out, idle -- which fits 18 October (Playwright sweeps), 3 November (18
renders back to back) and 13 November, and a load change happens in games
too, which fits the losses with nothing of this work running (6 November).
**What cannot be told from here:** whether the weak point is the driver's
power saving, the slot or a riser cable (generation 4 over a riser is a
known cause), or the card's 16-pin power plug or supply. Put to the owner as
checks only they can make: NVIDIA's "Prefer maximum performance", the slot
fixed at generation 3 in the BIOS if there is a riser, the plug reseated.

**What was built:** tools/gpu-watch.mjs reads the card once a second (power
state, clock, watts, link speed and width, busy, temperature, fan) and
writes each reading to disk at once, so the last line before a loss is the
card's state at the loss; `--last 40` prints the end of it and every change
of power state or link speed. Windows will not say what happened; this will.

**What changed in how the work is run:** the rest between graphics runs is
back (the sweep had been run with none for forty minutes, at the owner's
"can you parallelize more?", when the card was lost), and nothing is run on
the processor alongside a frame comparison (two landscapes read 12 to 28%
slow in a round that shared the processor with a test run; that was put
down to the processor, and later the same day the card's own clock was
found to do it alone -- SURROUNDINGS, *The first sweep read again*).

**After the owner's change (13 November, evening: "ive set the power settings
to max performance"):** the card behaved as before. Between every run it fell
to its lowest power state (P8, about 250 MHz, 20 W) and its link to
generation 1, and under these runs it sat at 800 to 1,700 MHz of 3,105. No
loss in the three hours after, which proves nothing either way. NVIDIA's own
"Prefer maximum performance" (its control panel, Manage 3D settings, Power
management mode) is the setting that would hold the clock up; it is the
owner's to make.

**The clock capped (14 November, about 00:10):** the owner ran
`nvidia-smi -lgc 210,2520` on another session's advice. Since then the
watcher has the card at 2,520 to 2,610 MHz in its full power state with the
link at generation 4 at rest as well as under load, 64 W idle: it no longer
makes the drop to idle. If the losses stop, that is the best evidence yet
for the drop; the setting does not survive a restart unless it is made
again.

**The losses did not stop: 14 November, 01:42:35 to 01:42:38, with the cap
on.** The watcher's last twenty readings before it: full power state, 2,520
MHz, link at generation 4, 63 to 67 W, 0 to 4% busy, 44 C -- at rest, cool,
and making no change of power state or link speed. Seven seconds earlier
two readings of 10 and 11% busy at 76 to 80 W: the builder's smoke run had
just started its browser (the gate let it go at 01:41, the card 0.5% busy).
Then `nvidia-smi`: "GPU is lost. Reboot the system to recover this GPU".
The run before it, the game's 41 smoke journeys over fifteen minutes, had
ended at 01:39:57 without trouble.

**What that rules out.** Heat (44 C). Load and power (65 W of 450). The
drop to the idle power state and the link's change of speed (neither
happened: the suspicion written above is not the cause, or not the only
one). The boost clock (capped). **What the four losses with a record have
in common** (13 November 12:03 and about 21:39; 14 November 01:42; and the
owner's own with a game): the card nearly idle, within seconds of a
program starting or ending its work on the card -- a run just finished, the
next one starting, a browser just opened. Not during sustained load, ever.

**Not known:** whether it is the driver, the card, its power plug or the
slot. What would tell, all the owner's: a clean install of another driver
version; the slot set to generation 3 in the BIOS; the card and its
16-pin plug reseated, or the card tried in another machine. Windows still
records nothing for it.

## Nothing at all while the owner plays (13 November 2026)

The rule: AGENTS.md, *Nothing runs on the graphics card unless the owner
asks* -- "if a game is on the card, the owner is using the machine".

On 13 November the owner stopped a sweep to play ("I'm going to game for a
bit. we can restart when im done") and, still playing, asked for more
frame-rate work. The gate was read (the game at 79% of the card, 71 C) and
graphics work was kept off, but two Node test files were started on the
processor, and the machine went down at 23:50:58 -- "we crashed cause you
started making the change while i was gaming". It had also gone down at
23:40:08 with nothing of this work running, so the game alone can do it;
work beside it makes it likelier, as a software-only smoke run did on 13
October.

**So: while a game is on the card, nothing is run** -- no tests, builds or
benches, as well as nothing graphical -- until the owner says they are
done. Reading, editing and git are fine. A new request sent during the game
is not that word: ask whether it is for now or for after.

## Measure on the owner's phone (17 November 2026)

The rule: AGENTS.md, *A test copy may report back from the owner's phone*.

On 16 November the owner's iPhone main menu scrolled sideways. A fix was
made and checked with every smoke journey and a measuring script at the
journeys' phone sizes (390 x 844, 844 x 390). The owner then wrote: "im
still seeing the sideways scroll on the main menu on my phone. Is the
server using the latest code?" The server was serving the fix. Chrome's
emulation simply could not see the rest.

A copy of the page was served on port 1923 with a script that sent its
readings back, and the owner opened it on the phone. Four readings showed
two causes:

- a second grid on the menu with a bare `1fr` column, which spread to
  545 px on the 440 px phone when the screen was 428 tall (the keyboard up);
- the phone's own 1.78x zoom after a typing box was tapped, with the page
  then exactly the screen's width.

The first was fixed and the owner saw it fixed. Before that probe the only
way to get such numbers was the owner copying them by hand.

The owner then asked for this to be the way: "Im totally fine with test
builds passing network traffic back to the server in the form of debug
info! That makes my job easier and then i dont need to copy paste things
back to you." The scratch script became `tools/phone-probe.mjs`.

## One job while gaming, otherwise let it rip (19 November 2026)

From 5 October the graphics card was asked for every time, after test runs
crashed the machine while the owner played; branches and goals then carried
their own no-ask terms one at a time (the cartoon overhaul, frame rate on
every tier, the surroundings rework, the builder, the Fairway Tour), each
ending at its merge, and on 13 November nothing at all could run beside a
game. Each new journey started by asking again. Starting the online-play
branch, the owner settled it for good: "for the gpu usage rules. Only single
test or game running while I'm gaming. Else let it rip. Codify that in the
rules. And make it permanent."

So AGENTS.md's *Nothing runs on the graphics card unless the owner asks*, *A
`/goal` that says "GPU allowed"* and *Ask before a graphics profile* became
*One job at a time while the owner games; otherwise no limit* and *Graphics
profiles*. The gate (`tools/gpu-gate.mjs`) no longer caps or spaces runs by
default, and `tools/gpu-run.mjs` starts a job beside a game when it is the
only one. What stayed: the gate's reading of a game (one program at 15%),
frame measurements waiting for a quiet card (a game skews them, which is a
fact about measuring, not permission), leaving nothing running at the end of
a turn, and the card watcher beside long graphics work. The rule went in on
the online-play branch, so main carries it from that branch's merge.

**The same evening the gate missed a game.** Soulbound, open on the card
while the branch's final checks ran, read 9.6 to 10% by itself -- under the
15% that makes a program "a game" -- with the card at 11.5 to 12% in all. The
rule now rests on that line alone. The checks were run one job at a time
anyway, by the program's name; whether the line moves (or a list of known
games joins it) was put to the owner at the hand-over. **The owner, 20
November 2026: "leave it as is".** The line stays at 15%, with no list.

## Ten test files at most (22 November 2026)

With the card free, a `npm run test:changed` on the builder-big-zips branch
started 31 test files at once (the runner's default, this machine's cores
less one), the course-building ones each taking a core for three minutes or
more. The owner, the same evening: "can you add a rule to only run max 10
node tests at a time?" AGENTS.md says so beside the gaming rule, and
`tools/test.mjs` enforces it: its default is held to 10, and `--jobs` above
10 is held to 10 with a line saying why. The gaming rule's own example was
corrected at the same time: it named `--test-concurrency=1`, which
`tools/test.mjs` refuses as an unknown flag (it had failed that way on 20
November); the runner's flag is `--jobs 1`.

## The 1.0 work (29 November 2026)

The owner asked for "the next big thing": graphics "10-20x better", or built
courses far more like the real place, the ideas to come from Fable 5.2. Two
agents hunted, reading only (the owner was in a game), one on the look and
built courses and one on play; fourteen candidates were culled to five, and
the owner took all five as the 1.0 work on one branch, `fairway-1-0`, with a
page to follow it by and three rules of its own.

**The page.** "Please turn this into an artifact that we can reference ...
As we work through all of these, i want the artifact updated." Every idea
from the hunt is on it, picked or not, by the owner's word ("make sure to
include all of the ideas that we have here"). Its source is local, under
`docs/studies/fairway-1-0/`, like every report made for the owner.

**Low and memory aware beside a game.** "For GPU usage, i want you to use
the same methods that we have been using over in the other session named
"multiplayer". We can do testing and GPU use while I'm gaming, but it needs
to be low usage and be memory and overhead aware to not crash things." That
session's methods, read back from it, were the online-play branch's terms of
19 November: one job at a time, on one thread, while the owner plays; the
check for a game before every job; no frame-rate measuring beside a game;
any crash or graphics trouble stops graphics work until the owner is back.
All but the last had since become the permanent rule, and tests, smoke and
captures ran beside games under it; the last is in the branch's terms again.
The permanent rule already read the card; nothing read the memory. That evening the machine
had 4.6 GB of RAM free and 6.9 GB of commit left of 63.2, with a game, a
browser and the chat app open -- the state in which test files have died
with "Fatal process out of memory" while RAM was still free. So
`tools/gpu-gate.mjs` prints the memory beside the card and says whether
there is room (`roomFor`), and the branch's rule names a job's lightest
form. **"Tight" is not a stop**: 6.8 GB of commit left is the ordinary
reading with a game open, and a first wording that kept every browser job
out of it would have forbidden what the owner had just allowed. Tight means
one test file, one build, one smoke journey or one capture; only "no room"
starts nothing.
**PLACED: the three lines (2 GB of RAM free, 4 and 8 GB of commit left).**
Nothing measured what a test file, a build or a browser job needs; the
figures are a first guess for the owner to overrule. The gate does not hold
a job back on memory by itself -- `gpuGate` is unchanged -- so the reading
is a step in the rule, not a lock.
**Permanent since 2 December 2026.** It was written as the 1.0 branch's,
and that branch's terms end at its merge. Having moved the work page's rule
out of them, the owner: "and the same for the 'beside a game a job is low
and memory aware'". It now stands, word for word, in AGENTS.md's *One job at
a time while the owner games; otherwise no limit*, on every branch; the 1.0
section keeps one line pointing there.

**Who builds.** "Would it be better to have opus agents doing the work and
you just coordinating? Lets codify that if that's the best as well." The
answer given was a split, not a yes. For: five large pieces would not fit in
one conversation's memory, an agent's reading stays out of it, and work that
can be written down exactly (a rules module and its test) comes back
checkable. Against: an agent knows only its brief, its report reads as
confident whether right or wrong, the look of the game is judged in pictures
and cannot be handed over as a brief, and beside a game only one job may run
anyway, so agents cannot test in parallel. Hence the session keeps the
design, the judging, the jobs and the review, and two agents at most build.
It lifts the pacing kept since 4 November 2026 (one main agent unless the
owner asks) for this branch only, because here the owner asked.

**The same night, narrower and cheaper.** Having read the page, the owner:
"I'm very concerned about not finishing this work with the tokens i have
while using fable. So maybe lets just do goal number 1 and delegate as much
as you can ... Also for the graphics passes I would prefer IMPROVED
framerates after each change." Three changes to the branch's terms: only
piece 1 (the ground) is chosen; the split moved further toward the agents,
who now map, plan, build and draft while the session decides, runs jobs and
reviews; and "a frame-rate pass at the end of a piece" became "every
graphics change leaves the frame rate better, on every tier". The last one
shapes the design, not only the checking: thicker grass has to draw less
than the scatter it replaces. A copy of the game from before piece 1 is kept
(`bench/ab/1-0-before/`, local) as what each change is measured against.

**The desert lawns, and what comes next (1 December 2026).** A night of
measurement (RESEARCH, *The carpet's performance pass*) left every
landscape level with or faster than 0.9.24 on the card except the two
deserts, whose roughs the owner had ruled green ("desert courses do have
green rough", "All of the rough"). 0.9.24 drew almost no grass there, so
the lawn is more than it replaced whatever is done to a blade; two rounds
of performance work and ten one-part-off experiments did not close 5 to
10% on Low and 1 to 2% on High, about a twentieth of a millisecond a
frame. Offered four ways out (the full lawn with the miss allowed, fewer
and broader far blades, a thin lawn, no blades), the owner: "option a.
there was no grass before, it makes sense. please do carry over any
optimizations from other landscapes though." So the rule has one named
exception, two lawns, and it is not a precedent for a change that adds
cost where 0.9.24 already drew something. The same message set the order:
"piece 2 next but not until i say so", and weather "together. Move the
weather pieces to piece 2"; pieces 3 to 5 are not to be raised until the
owner does.

**The sky view, the frame rule's other exception (3 December 2026).** With
the sky drawn after the course, the camera pointed straight up at the sky
read 0.01 to 0.07 ms slower. The owner: "for the staring straight up at the
sky, just leave that. Its ok." That all-sky view is still measured and
reported with each step, and is not held to the rule. With the desert lawns
(above) and a look the owner picked that measures level (*Six hours behind
the card*, below) it makes three exceptions, and nothing else is excused.
The desert lawns' exception does not cover the ground between the tees and
the fairway, which is desert since 6 December 2026, nor any lawn round a
desert's tees (PROCEDURAL_GENERATION.md, *The owner's decisions on
generated courses*).

**The pieces, as they were set (moved from AGENTS.md on 14 December 2026).**
The first four pieces came from the idea hunt: the ground you stand on, sky
and light by the hour, built courses in their real place, Game Night. On 5
December 2026 the owner set a fifth in place of the Combine and Coach ("Im
not a huge fan of piece 5"; then, after four sets of candidates, "Replace
piece 5 with these things as well as the retained other parts from the
previous question iteration"): the wind's look on trees and everything that
is not grass, more varied bunker and pond shapes, drawing a generated
course's layout, the shot's moments, and hole introductions. A sixth was
added the same night, bolder land ("I want a procedural course to come out
looking much closer to what a well built course builder course looks like.
Put it in the doc for now with basic ideas"). On 6 December the owner
widened piece 6 and moved piece 5's bunker and pond shapes (with green
shapes added) and its layout drawing into it; piece 5 kept the shot's
moments and hole introductions, and the wind's look was finished inside
piece 2. Piece 6's own decisions are in PROCEDURAL_GENERATION.md, *The
owner's decisions on generated courses (1.0, piece 6)*.

**The merges.** Piece 1, the ground, was merged into `main` and released as
0.9.25 on 2 December 2026, and the owner sent the work back to the branch
("merge, create patch release ... then go back onto the fairway 1.0 branch
and start planning out piece 2"; "1.0 will come at some point once we get
more pieces done"). Piece 2, sky and light with weather, was merged and
released as 0.9.26 on 6 December 2026, its frame measurements waived for
that merge alone ("do not worry about measuring framerate for this final
merge. It has been tested by me and runs well"). Piece 6 was begun at the
owner's word of 6 December ("I like b for the names. And go ahead and get
started."), from an outline they asked to read first ("I want to review an
outline of what you are going to change first so please don't start till I
say so").

**0.9.27, released from the branch (11 December 2026).** Having looked at
piece 6's pictures, the owner: "Let's build and release a new patch version
from this branch and also update the live website demo from this branch as
well. Let's not merge back to main yet." It carried piece 6's parts 1 to 5.
It was a one-time exception to *Release from `main` after a merge the owner
asked for*: the tag `v0.9.27` sits on a `fairway-1-0` commit, and the branch
was pushed for it and is public. The exception ended on 14 December 2026,
when piece 6 was merged into `main` and released from it as 0.9.28 ("Merge
this code back into main. Build and release a new patch version to github as
well as to the live website demo.").

**Piece 6's testing terms (6 December 2026).** Saying start, the owner:
"Since this is such a big piece. Please test efficiently so we aren't
spending all our time running full test suites. Also. If course generation
is a bit slower that's fine. And as long as we don't have massive
slowdowns. Let's save optimization passes for the end oof we need them. Just
note what the total slowdowns are so I can review." For piece 6 a step was
checked by its own test files, the fingerprint and its bench tier; the whole
runs were made at the gates (*Work at a crawl*, below, narrowed those to
once a part). The wait when a course is made was measured
(`tools/gen-time.mjs`) and kept as a running total on the work page, not
optimised step by step. The session read "massive slowdowns" as covering
frames too, and told the owner so: a step that drew was still measured, a
slower reading that was not massive did not stop the work, and a massive one
on any tier was put to the owner. "Massive" was PLACED at 10% on the
best-load line for frames, and at half as long again for the wait until the
owner set 30 seconds on 9 December.

**Inside the week's usage (10 to 15 December 2026).** With about a quarter
of the week's allowance left, the owner: "Can you please try to finish this
piece with the usage we have left for the week?" Until the allowance reset
on 15 December, as the session read it: one builder a step on a fixed
budget (150 tool calls) and a short brief, a builder that stopped short
followed by a fresh one, never resumed; scope trimmed on the session's
recommendation, what was left out going to IDEAS.md and named on the work
page; and a test that went red only because a step moved the ground under a
fixture (an edge's turn a few degrees past its bound, a path stub, a bounce)
held for the part's last step, named in the commit, TODO and the work page,
when later steps of the part moved the same ground again, and made green
before the part's gate (a fault belonging to the step itself was fixed in
the step). On 11 December the owner answered on the page that the drawing
screen would wait ("A: The drawing screen waits for the next round of work;
everything else is finished first"), then in chat started it anyway ("I
would like to start the drawing screen work in a new session only if we can
finish it this week."); it was built that week. These terms ended with the
reset.

**Pieces 3 and 4 removed (14 December 2026).** Offered the three pieces
left (A: piece 5, the shot's moments and hole introductions; B: piece 4,
Game Night; C: piece 3, built courses in their real place), the owner:
"Once back on this branch lets move on to piece A. I do not want to do any
other pieces at all so you can remove them." Piece 5 is the last piece of
the 1.0 work; pieces 3 and 4 went to IDEAS.md, *Turned down*.

## The owner's three devices (2 December 2026)

Asked what was left on the 1.0 work's first piece, the session listed among
it "nothing measured on a modest computer", a few minutes of the owner's
phone on the old release and on the new one "so the release can say whether
a phone got faster or slower", and, in TODO, entries going back weeks that
owed a frame rate on "a real phone, an iPad and a weak laptop" and on "any
Android phone". The owner: "I dont have a 'medium spec machine' I only have
my desktop, a mac mini, and my iphone. Can we add rules about testing that i
just wont be able to test on devices other than those. so dont ask or add to
any todo." And of the phone comparison: "i dont need to do a comparison on
phone between the two versions, its better i can tell." An entry that can
never be closed makes the open list longer and no truer, and asking for it
again each release spends the owner's patience on nothing. So the entries
that needed another device were taken out of TODO that day, not moved to
DONE (they were never done), and the rule is that such a check is named
once, where the claim it would have tested is made, as a limit of what is
known.

## Six hours behind the card (4 December 2026)

Piece 2 of the 1.0 work, its light steps. The owner, at about 4:40 pm:
"Just Try to be more efficient with time. It seems things are taking a
really long time. Figure out why and make changes if it won't sacrifice
quality." The session added the day up from its own job logs. From 8:01 am
to 4:37 pm, ten frame-measurement jobs had run 65 comparisons for 5 hours
56 minutes; two whole smoke runs had taken 24 and 26 minutes, with the
repeats of a failed journey about another 20. In those eight and a half
hours three small changes went in (a green that keeps its light in evening
shade, a cheaper shadow read for far ground, far shadows that ease), and
nearly every comparison read level. Two things made it slow, and neither
was the measuring itself:

- **Nothing else was started while the card measured.** A measurement must
  have the machine to itself, so the session waited, and the weather's
  first step, a pure module that draws nothing, began three hours after it
  could have.
- **Single runs were chased.** One run of `tools/frame-ab.mjs` scatters by
  about 2% on this machine, and the changes were worth 1% or nothing. A
  spot that read 1.5 to 4% slower once was run again, and again: the far
  shadows' ease took fifteen runs to be called level, where three designed
  as one job would have said the same. A change was also measured in its
  parts, then together, then as committed.

AGENTS.md said a whole smoke run takes five minutes; with 51 journeys it
takes 24. `tools/smoke-shards.mjs` was written that afternoon to run them
several at a time when no game is on the card.

What was not changed: the owner's rule that a graphics change is measured
against the build before it on the tiers it touches, the look at every
visual change, the whole suite and the whole smoke run before a step is
handed over.

One stop was the owner's to remove, and the session asked. Three times
that day a look the owner had picked from pictures (the cloud shadows'
soft edge, the greens' evening light, the far shadows' ease) measured
level where the rule asks for faster, and each time the work stopped for a
question. The owner, on the work page at 5:32 pm, to "When a look you
picked measures level, not faster: keep it without asking each time?":
"Yes: level is fine for a look I picked". It is the frame-rate rule's
third exception, and a narrow one: a look the owner chose, level and not
slower, still reported with its figures.

## A work page for every branch (1 December 2026)

The 1.0 branch had a page from its first day because the owner asked for
one ("As we work through all of these, i want the artifact updated"), and
its rule lived in that branch's terms. Through a night and a day of work
the page's newest sections were kept up (the measurements, the decisions,
the log) while the plan itself, piece 1's five steps, still read "Step 1 of
5 being built ... Last five being built. Not measured" a day after all five
had been settled, and work added along the way (the trees, the groves, the
leaves, the performance rounds) appeared only in the log. The owner, having
answered the same ten questions twice because the page still showed them
as open: "it also looks like you have not updated the statuses of the plan
section of piece 1 in the work document. Please do that and also add other
work you have done into there as well. Make sure you add a rule that we
always have a work document that is updated as work completes for each
branch in the agents.md. Then i dont need to keep asking." So the page is
every journey's, not one branch's; its plan's own lines are part of what an
update touches; added work gets a line and a status beside the plan; and an
answered question is marked answered at once.

**A section of its own, the next morning (2 December 2026).** The rule as
first written sat in two places: the 1.0 branch's terms still carried the
original line ("The owner follows it on a page, and the page is kept
current"), and those terms say they end at the branch's merge; the new
bullets sat under *One branch per journey*. The owner: "I would like to
move the 'the owner follows it on a page' rule out into a permanent agents
rule that persists past this branch". So AGENTS.md now has *The owner
follows the work on a page* as a section of its own, marked permanent,
holding both; the 1.0 section keeps only what is that branch's (where its
page's source is, and that every idea from the hunt stays on it), and *One
branch per journey* points to the section in one line. One thing was added
that neither place said: what happens to a page when its journey merges (a
last update, then it stands as the record).

**The page's shape, the same morning.** Kept current by adding, the page
had grown the way a log does: each update was a new dated paragraph above
the last, so the section headed "Decisions for you" held three sets of the
owner's answers, a list of what each had set in motion, and the ten
original questions, with nothing open among them; the measurements section
read the same way. The owner: "it looks like the decisions section has
turned into a log as well. decisions section should be very clear and
concise with OPEN questions only, decisions that have been made can be
moved into a collapsed decision log ... The same should go for other
sections explaining work. Only show the latest updates and move the rest
into a collapsed history section. Also it would be really cool if i could
update my answers in the doc directly." So an update replaces what is
shown and folds the old text away; answered questions go to a collapsed
decision log, one line each; and the page takes answers itself, kept in
its own store and read by the session before it works. One limit was set
that the owner did not ask for and can lift: an answer on the page never
by itself permits a merge, a push, a release or anything that cannot be
undone; those are read back in chat first. The page's store is data the
session reads, and a page can be shared; an irreversible step taken on a
row in a store, with nobody having said it in the conversation, is the
kind of mistake that cannot be taken back.

## A looks page beside the work page (6 December 2026)

The 1.0 work had a looks page from 30 November ("i dont have a report
showing me current looks"): stills of all fifteen landscapes for the grass
work of piece 1. It was rebuilt through that piece and last built on 1
December. Piece 2 (sky, light, weather) then sent its pictures as sheets in
the chat and as questions on the work page, and piece 6 began the same
way: by 6 December the looks page still showed the grass of five days
before, and the pictures of everything since were scattered through the
conversation. The owner, that evening, in the middle of piece 6: "can we
please keep the looks page updated as well with all of the pictures? amend
the agents rule about the work doc to also make sure we have a 'looks' or
'screenshot' doc if there are actual looks changes. Old pictures would
move into collapsed sections as work proceeds."

So the looks page is part of the permanent page rule: any journey that
changes a look has one, every picture made for the owner goes onto it,
the current look is on top and what it replaced is folded under the step
it came from. The same fault as the work page's log (above) is ruled out
from the start: it is not a pile that grows downward, and nothing is
deleted from it.

## Work at a crawl (8 December 2026)

Piece 6's terms of 6 December asked for the whole test run and the whole
smoke run "at the gates, not at every step", one gate being "before
pictures go to the owner for a part". In practice every batch of
landscapes in part 1's step 10 sent pictures, so every batch ran both
(about eight and ten minutes), then twenty pictures, then a frame job of
an hour or more with its repeats, then a page publish or three. TODO
records at least seven such whole runs from generator 116 to 125, each
ending on the same seven known reds; whether any of them was the first to
show a fault was not gone back over, and the last, at 125, showed nothing
the changed files' own tests and the fingerprint had not. On 8 December, with the thirteenth landscape in its
gate, the owner asked what was left of the piece (five of six parts), and
then: "please alter whatever processes you need to to ensure that you are
efficient with time in finishing up the rest of these pieces. Make changes
to speed up iteration time if you need, Less pictures are ok if that
speeds things up. I feel like work is at a crawl. So many full test runs.
Do we need that many?"

No. So for the rest of the branch (AGENTS.md, *The rest of the 1.0 work
is done at speed*): the whole runs once a part; a step commits on its own
test files, the fingerprint, its bench tier and the smoke journeys it
touches; frames and the wait once a part unless drawing code changed;
three pictures a landscape; one page publish a committed step; the next
step mapped while the last is checked. What it gives up, said to the owner
the same evening: a break outside the area being worked on can go unseen
until the part's end, and then takes a search through the part's commits
to place.

The same evening the session asked for the one change that was the
owner's to make: the Badlands had waited two hours on a pick of how many
formations to keep, because a change the outline did not cover was put to
the owner before it was built. Asked "When a design choice comes up, may I
build my recommended option first and show you?", the owner answered "Yes,
build first". So the recommendation is built and shown, the options not
taken are named on the work page, and the owner overrules afterwards if
they wish.

## The clean-up of 14 December 2026

AGENTS.md is loaded with every message and had grown to 68 KB (67,773
bytes), most of it the 1.0 branch's running record: piece 6's decisions
with every quote, terms that had expired, and stories of how each rule
came about. The owner: "I want a full review of cruft on the repo to help
keep things efficient, As I think things have slowed down massively. ...
clean up any unnecessary extra rules or outdated info in our MD files that
add un needed context. ... Whatever else can save context space as well as
clean up for other agents to use. I've noticed things slowing down
massively and i think we have added so much good, but there may be leftover
cruft."

AGENTS.md was rewritten to standing rules only, about 24 KB (23,974
bytes), with a new rule, *Keep what is loaded small*. What still governs
work stayed or moved; what was dropped was story, expired terms or small
tool detail found in the tools themselves (the `--only` profile group
names, `tools/gpu-run.mjs`, the relay's address, which is in
`src/online/relay-address.js`). It moved:

- Piece 6's design decisions, with the owner's words and dates, to
  PROCEDURAL_GENERATION.md, *The owner's decisions on generated courses
  (1.0, piece 6)*. AGENTS.md keeps one line: a generation change reads it
  first.
- The 1.0 pieces as they were set, the merges, the 0.9.27 exception,
  piece 6's testing terms and the week's usage terms, to *The 1.0 work*
  above.
- The longer wording of each standing rule: its story was already here
  under its own heading; the rule itself stays in AGENTS.md, shorter.

The same day the owner chose piece 5 as the last piece of the 1.0 work and
removed pieces 3 and 4 (*The 1.0 work*, above).

## A picture of every release (18 December 2026)

The clean-up of 14 December kept a small set of pictures, one or a few for
each stretch of work, in `docs/studies/timeline/` (local) before the rest
were deleted, and the merge of piece 5 added to it. On 18 December, after
release 0.9.29, the owner asked for it to become a page and a habit: "for
the "game over time" stuff we have saved, can you build an artifact and add
an agents.md rule that after every release we take relevant screenshots(s),
and add to the "game over time" timeline doc? Make it an actual timeline
with dates and collapsable section etc. update it all the way up to the
last release."

What was built that night:

- The page *Fairway over time*, private to the owner: a dated, folding entry
  for each of the 43 releases from 0.1 (3 October 2026) to 0.9.29, grouped
  by month, each with the opening line and headings of its release notes
  and its pictures. 89 pictures; 22 releases have none and say so.
- `TIMELINE.md` in that folder is the one source: its table gained a Release
  column, and it lists the steps to take after a release. The page is built
  from it and from `docs/releases/` by `build.mjs` beside it (local, like
  the pictures it needs; docs/COMMAND_CHEAT_SHEET.md, *Releases*).
- Eight pictures of the game on 2 October, the day before the first beta,
  came out of the website repository's history; four of the released
  0.9.29 came from the 4K website set.

Decided in building it (the session's choices, the owner has not ruled on
them): a picture is filed under the release that shipped what it shows, not
the nearest date, because smoke pictures carry the date of their last run;
a "before" picture sits in the release that changed its view, marked; a
picture that only shows how the game looked at a release, and nothing that
release added, is marked "as it looked" so the page does not present an
older feature as new; a release with no picture is never given a later one.
AGENTS.md keeps one line under *Pushing to GitHub*, and its mention of the
folder's path in *Keep what is loaded small* was cut to stay under the size
that section sets.
