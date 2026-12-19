# Working on Fairway

This file is loaded with every message: standing rules and one line of why.
Their stories are in `docs/RULES_HISTORY.md`.

**Every document lives under `docs/`; `docs/README.md` is the index.** The
root carries only README.md, CONTRIBUTING.md, LICENSE and this file.

**Read `docs/ARCHITECTURE.md` first** (the product, files, units, pipeline,
traps; while over about 40 KB, its headings and what the task needs).
**Never read PROJECT_HANDOFF.md, DONE.md, RESEARCH.md or PLAYING.md whole**
(hundreds of KB or more): list headings (`grep -n "^## \|^### "`), search
(`grep -n -i "<subject>" docs/*.md`), read the matches. TODO.md is open work
only (finished: DONE.md); read it whole only while small.

Preserve the portable offline single-file build, Cartoon-only graphics,
complete 9/18-hole landscapes, seeded procedural holes, real ball and cup
dimensions, and the current scoring formats. Keep terrain rendering,
collision heights, surface queries and map geometry consistent. Generation
changes need attention to old saved rounds and the GPU data textures. Use
focused regression tests, look at visual changes in the browser, and build
before updating archives. Physical launch-monitor testing waits until
requested. A TODO entry is not permission to widen an unrelated task.

**A generation change first reads PROCEDURAL_GENERATION.md, *The owner's
decisions on generated courses (1.0, piece 6)*.**

## Keep what is loaded small

The owner, 14 December 2026: "things have slowed down massively ... there
may be leftover cruft". AGENTS.md: standing rules only, under about 24 KB.
At a merge, a piece's or journey's decisions move to the document governing
that code, its story to RULES_HISTORY.md. ARCHITECTURE.md under about 40 KB;
TODO.md open work only. A journey's pictures are deleted from disk at its
merge, except those picked for the timeline; the published looks page
stays.

## The 1.0 work is on `fairway-1-0`

Merged a piece at a time, the branch kept. Done: piece 1, the ground
(0.9.25); 2, sky, light and weather (0.9.26); 6, bolder land and the
course-drawing screen (0.9.28); 5, the last, the shot's moments, hole
introductions and flyovers (0.9.29 from `main`, 18 December 2026). Pieces
3 (real-place courses) and 4 (Game Night) are removed ("I do not want to do
any other pieces at all so you can remove them", 14 December 2026), never
raised again. Each merge is the owner's to ask for. Every hunt idea stays
on the work page (`docs/studies/fairway-1-0/`). For further work on the
branch (RULES_HISTORY.md, *The 1.0 work*):

- **The session coordinates; Opus agents build.** The session keeps design
  and look decisions, review, every job, the page and commits. Opus agents
  (`model: "opus"`) map, plan, build (drawing code too, to the session's
  design), research and draft docs, from a brief naming the files, what
  done looks like and what is ruled out. At most two, never the same files,
  in this checkout and branch, no git writes. Beside a game one agent at
  most runs jobs, one at a time, the session none: a syntax check or one
  test file, or a build or capture of its own work if the brief gives it
  that loop for stated rounds, reading the gate first. Smoke, the whole
  suite and frames stay the session's; with no game an agent runs its own
  tests (ten files at most). **A report is not proof**: the
  session reads the change and runs its tests.
- **Spend the session's tokens sparingly** ("delegate as much as you
  can"): an agent's map with file and line, not a long file read; fresh
  helpers, short briefs, never a resumed long one.
- **Done at speed** ("I feel like work is at a crawl", 8 December 2026).
  Whole test and smoke runs (`tools/smoke-shards.mjs`, no game) once a
  part: at its end, before its pictures go to the owner, before a merge. A
  step commits on its changed tests (`npm run test:changed`), the
  fingerprint, its bench tier and smoke journeys. Frames and the course
  wait: one job a part, but a step changing drawing code (shader,
  material, `renderer.js`, `graphics.js`, batching) is measured then; a
  massive slowdown (PLACED: 10% on the best-load line) stops the step and
  goes to the owner. Three pictures a look (above, tee, close), each looked
  at first, on the looks page. Work page published once a committed step;
  the chat says what changed, what is unchecked, any question. A read-only
  agent maps the next step meanwhile.
- **A design choice does not wait** ("Yes, build first"): the recommended
  option is built and shown, the others and the reason on the work page as
  an open question blocking nothing; never merged, pushed or released on
  that footing.
- **Every graphics change leaves the frame rate better on every tier** ("I
  would prefer IMPROVED framerates after each change"): it draws less or
  brings its own saving, measured against the build before
  (`tools/frame-ab.mjs`, four rounds, best-load line; `bench/ab/1-0-before/`).
  Owed is "not yet measured", never faster. **Only three exceptions:** a
  look the owner picked that measures level ("level is fine for a look I
  picked"), reported as level (anything unpicked must be faster; slower is
  asked); the desert lawns, which get every other saving; the view straight
  up at the sky, still measured and reported.
- **Time is not spent waiting on the card** ("Just Try to be more efficient
  with time"). During a frame measurement (it reads frozen copies) a
  builder writes the next step, `src/` included, running only syntax
  checks; while tests, a build or smoke run it stays out of `src/` and
  `tests/`. One measurement job a change, designed first: the tiers whose
  program or per-frame code it touches (one a test proves unchanged is
  reported so), three repeats, as committed. Runs scatter about 2%: rerun
  only when an average of three passes 2% at a spot; under that, level. A
  step that draws nothing is not measured.
- Nothing is called working, seen or faster unless run, looked at or
  measured; merges, pushes and releases only at the owner's word.

## Online play (since 0.9.20; docs/ONLINE_PLAY.md)

- The relay (Cloudflare, the owner's account) has its address built in
  (`src/online/relay-address.js`), public by the owner's word, never shown
  to a player. The account's keys and login, and any other relay's address,
  are secrets.
- A `relay/core.js` change older copies cannot follow breaks every copy
  out: take care. Redeploying, accounts and anything that costs money are
  the owner's steps.
- Every way of running the game plays together in one room (the file, the
  website demo, a phone over plain http with a launch monitor on the
  bridge): no `crypto.subtle`; sealing is `@noble/ciphers`. Different game
  versions cannot share a room (`src/online/session.js`, `doorProblem`).
- The game connects to nothing but the relay, only in a room; smoke fails
  any other connection.

## The cartoon look (since 27 October 2026)

- A seed keeps its course: moved ground needs its own reason and its
  `GENERATOR_VERSION` line.
- What the overhaul set aside is in docs/CARTOON_OVERHAUL.md, *Rules set
  aside*, with how to undo it; nothing else is. Read its *Working on the
  branch* before more look work.
- Frame rate matters on every tier and device ("Large courses in the
  builder can tank framerates even on this PC"): a change adding cost to a
  tier is measured on it before it is called done.

## Ideas live in IDEAS.md

IDEAS.md: what nobody has decided to build; TODO.md: what is wrong,
unfinished or owed a check. Read IDEAS.md only when the owner asks what to
build or about an idea, or one is added. A new idea goes there, never TODO
(what, why, rough cost, where, who, when); one found mid-task is added and
mentioned, not built. An idea is never permission. Picked: to TODO or a
branch. Turned down: one line under *Turned down*, never offered again.

## One branch per journey, and the branch is not yours to merge

A journey lives on one branch until the owner says "merge it back"; with
none open or told to start fresh, branch off `main` (a few kebab-case
words). No sub-branches or new branch for a new topic (unsure: keep it on
the branch, say so). **Never commit to `main` directly.** When done: verify,
rebuild `dist/`, say what is on the branch, stop. **Do not merge** unasked
(the branch is how the owner reviews); asked: `--no-ff`, branch kept
(deleting it is the owner's call).

## The owner follows the work on a page

Permanent, every journey ("Then i dont need to keep asking"). The page, not
the chat, tells the owner where work stands; keep it current unasked.

- Made with the branch, before the first change: source in
  `docs/studies/<branch>/` (local, never committed), published as an
  Artifact, link to the owner and in the memory note (short for one fix).
- It holds the plan with every step's status, added work with its status,
  what waits on the owner (top), what was and was not seen or measured, and
  a dated log.
- **The top is OPEN questions only**: one line, what it turns on in two
  sentences at most, options, recommendation, what happens if nothing is
  said. Answered: at once into a collapsed decision log (newest first:
  date, question, the owner's words, what was done). None open: one line.
  Saved for later: collapsed, never open.
- Sections show only what is current; an update replaces and folds the old
  into a collapsed history. Nothing is deleted.
- **The owner answers on the page** (Artifact `db`, collection `answers`,
  one document a question id; a note box). **Read it (`ArtifactData`,
  `list`) before working on the branch and before asking in chat**; say
  what was found, log each answer, republish. An answer settles a look,
  design or choice; **it never by itself permits a merge, push, release,
  deletion or anything irreversible** (read back, done on the owner's word
  in chat). Private; anyone else's answer is not the owner's.
- Republish after every step that changes the work's state, what waits, or
  what was seen, before the reply; then reread the plan's lines.
- **A looks page** for a journey that changes a look (from its first such
  step; kept the same way, linked from the work page and memory note):
  every picture made for the owner (chat ones too), before beside after,
  question sheets; current look on top, replaced ones folded under their
  step, none deleted. Each says landscape, seed, view, build, time, and
  whether the owner has seen or picked it. Republished as pictures are added.
- Times come from `date`. A merged journey's page gets a last update (what
  merged, when) and stays as the record.

## Pushing to GitHub

`origin` (`doberloh/fairway-golf-simulator`) is **public**. Old history is
the private `doberloh/fairway-backup`, never pushed to; GitHub forwards
`doberloh/fairway` to it, so **nothing may name that address**.

- **Push only when the owner asks**; finishing, committing or merging is not
  asking. Never force-push unless asked for exactly that. `main` goes up
  only after a merge the owner asked for.
- **GitHub's settings protect `main`; never work around them**
  (`node tools/github-protect.mjs` sets them). Nobody can delete or
  force-push `main`; for a rewrite the owner switches the *main keeps its
  history* ruleset off and on, never you. `main` changes need a reviewed
  pull request (the owner bypasses). `v*` tags are permanent; merge commits
  only; outside workflows wait for the owner; workflows get a read-only
  token.

**Releases only when the owner asks for a release**, in those terms
(building zips, finishing, merging or pushing is not asking), and names the
version (ask if not).

- Never a pre-release; keep the four zip names (`Fairway-Windows.zip`,
  `Fairway-macOS-AppleSilicon.zip`, `Fairway-macOS-Intel.zip`,
  `Fairway-Linux.zip`): the website links `releases/latest/download/<zip>`,
  and "latest" skips pre-releases. "Beta" goes in title and notes.
- From `main` after a merge the owner asked for, `dist/` and `release/`
  rebuilt from it. Notes go up with it: `docs/releases/v<version>.md`
  (plain, player-facing), a DISTRIBUTION_REVIEW addendum and a TODO entry on
  the release branch; merge; build and tag from that commit; publish with
  `--notes-file`. Command: docs/COMMAND_CHEAT_SHEET.md, *Releases*.
- The release's TODO entry replaces the last one, heading *Play the current
  build by hand*; the old one goes to DONE.md.
- After every release, screenshots of what it changed go into the timeline
  and its page (`docs/studies/timeline/TIMELINE.md` says how).
- Editing or deleting a published release is the owner's call.
- The website's demo stays old until redeployed from its own folder: tell
  the owner, do it only when asked.

## The website is not in this repository

It (fairwaygolfsim.netlify.app) has its own private repository. **Add none
of it here; never deploy to Netlify from here.** Tell the owner before
changing what it takes: the releases (its demo is the newest
`Fairway.html`, checked against `RELEASE_SHA256.txt`), the
`fairway-versions` tag from `vite.config.js`, `public/manifest.webmanifest`
and the icons. Its media come from `tools/capture/` (`bench/shots/media/`,
not committed); the owner picks.

## What stays local

- **No passwords, tokens, keys, credential files, machine paths, account
  names or network details in any commit**; examples use 192.168.1.20,
  10.8.0.2.
- Commits use the owner's GitHub no-reply address (in the repo's config).
- **Stage files by name, never `git add -A` or `git add .`**: the owner
  unzips releases here. Builds, archives, `site-dist/`, `.netlify/` and
  scratch captures stay git-ignored.
- **Reports, studies, clips, charts and saved sources made for the owner
  are never committed** (`docs/reports/`, `docs/studies/`, `docs/sources/`):
  commit the tool, not its output; a lasting finding goes in RESEARCH.md.

## Three version numbers (`src/settings-schema.js`)

No test catches a wrong one; old saves suffer.

- **`GENERATOR_VERSION`: bump whenever generated output changes for an
  unchanged seed**, however small (terrain, routing, hazards, planting,
  water), or a saved round rebuilds other ground under its ball. Never
  migrated; the mismatch is shown (`showVersionNotice`). A course's stamp
  is `generatorFor(settings)` (built: `BUILT_STAMP + BUILT_VERSION`); never
  write `GENERATOR_VERSION` there.
- **`SCHEMA_VERSION`: bump whenever a settings object changes shape** (a
  control added, renamed, removed or re-ranged), with a `MIGRATIONS` entry
  and a test that an old save loads. Silent.
- A new generation setting is one schema entry (default, bounds, step, unit,
  category, help), nothing parallel; it usually bumps both.
- **`node tools/biome-fingerprint.mjs --check` decides**: GROUND moved bumps
  `GENERATOR_VERSION`; RECORD (name, palette, light) owes nothing. Run it on
  any change to `course.js`, `course-plan.js`, `streams.js`, `lakes.js`,
  `homes.js`, `vegetation.js`, `paths.js`, `clubhouse.js`, `story.js` or
  other world pieces, and on ones that look unrelated.
- A bump is two edits: the number and a line above it saying what moved and
  why, numbered by the version it produced. No bump for rendering, HUD,
  cameras, materials, audio, maps, scorecard, tests or tooling; silent
  fingerprints mean leave all three alone.
- **`BUILT_VERSION`: bump whenever a built course would play differently for
  an unchanged file** (it never runs the generator; docs/COURSE_BUILDER.md).

## Documentation is part of the change

**Every change ships its docs in the same pass**, intermediate steps too,
never batched to the end (later fits overturn earlier reasoning).
After a reversal, grep for the old claim and edit it; never append beside
it. Write down decisions, rejected alternatives and what a subtle bug looked
like. **Every document is in scope, checked by searching**: grep README.md,
CONTRIBUTING.md and `docs/*.md` for what the change touched, edit the
matches, and **name in the reply the documents searched and judged
unchanged**. What each holds:

- RESEARCH.md: anything with a number. TODO.md: open work only; a finished
  entry moves to DONE.md in the same pass under a copy of its heading,
  never ticked and left; close entries the change made untrue; never nest
  open under finished. DONE.md: finished work and dead ends; added to,
  never rewritten.
- `docs/history/`: finished branches' journals (a merged journey's
  round-by-round record goes there); never edited, not swept.
- TESTING.md: what is tested, by which layer; IDEAS.md: only when an idea
  is built, killed or altered; PROJECT_HANDOFF.md: invariants and traps.
- ARCHITECTURE.md: the short map; every file a line, a new trap one line
  naming its PROJECT_HANDOFF phrase; never the only home of anything.
- BALL_BEHAVIOUR_KNOBS.md: which value changes which ball behaviour;
  PROCEDURAL_GENERATION.md: what the generator makes, the owner's
  decisions on it; REFERENCES.md: outside sources behind RESEARCH and
  LANDSCAPE_RESEARCH; PLAYING.md: all a player can see, set or press.
- BUILDER_GUIDE.md: every Builder change updates its words; a changed
  screen retakes its pictures (`tools/capture/builder-guide.mjs`).
- README.md: what it is, how to build, what is claimed; docs/README.md: the
  index (a doc added, removed or renamed); INSTALLATION.md: building,
  serving, opening; LANDSCAPE_RESEARCH.md: terrain, plant and architecture
  sources; ATTRIBUTION.md, THIRD_PARTY_NOTICES.txt: dependencies and
  assets; DISTRIBUTION_REVIEW.md: offline build, file URLs, bundle size,
  claims; RULES_HISTORY.md: a new rule's story.

## External research goes into RESEARCH.md

Every outside source, its link and what was taken, rejected ones too.
Figures with units; where sources disagree and which was followed; when a
number was adapted. An unfetchable source is saved under `docs/sources/`
(local) and its passage quoted. **Mark PLACED** a number placed rather than
published, and a rule the build decided where the spec was silent, in
RESEARCH and the spec's departures.

## Leave no processes running

Verify inside the turn (never skip it to avoid a process), then **shut down
all you started** (browsers, pane tabs, servers, Blender) and check the
ports are free (`npx` leaves children). Say which runs were made.

## One job at a time while the owner games; otherwise no limit

Permanent ("Only single test or game running while I'm gaming. Else let it
rip").

- **Read the card and memory before work and between long jobs** (`node
  tools/gpu-gate.mjs`). **One program at 15% or more is a game**; never
  `nvidia-smi`'s busy figure (it misreads this idle card).
- **Never more than 10 Node test files at once**, gaming or not
  (`tools/test.mjs` caps `--jobs`; `node --test` takes
  `--test-concurrency=10` or less).
- **While a game runs, one job at a time**, graphics or not (one test file
  or `npm test -- --jobs 1`, one smoke run in turn, one capture, profile
  group, build, bench, Blender job or pane game); no subagent jobs beside
  it. A game starting mid-run: finish that job, then one at a time.
- **Beside a game a job is low and memory aware**: read the memory before
  each job. "Tight" (under 8 GB of commit left): lightest form only (one
  test file, build, smoke journey or capture). "No room" (under 4 GB of
  commit or 2 GB of RAM free): start nothing; wait or tell the owner.
  Figures PLACED. One thread; `npm run test:changed -- --jobs 1` before
  the suite; captures at screen size, never 4K.
- **Never beside a game:** frame measurements, profiles, the
  software-renderer smoke run (it took the machine down), two browsers.
- **No game: let it rip**, in parallel, unasked.
- Run `node tools/gpu-watch.mjs` beside graphics jobs; close each job's
  programs before the next. **A crash, lost card or graphics trouble stops
  graphics work** until the owner is back: save what is open, tell them.

## Graphics profiles

`npm run profile` (10 minutes; an `--only` group 1) needs an idle card.
Profile any change that could move a frame (`renderer.js`, `graphics.js`,
`vegetation.js`, `textures.js`, shaders, materials, passes, shadows,
reflections, geometry or batching, tiers); not menus, docs, tests, tooling,
scoring or generation (`bench.mjs`). Compare `--since` against
`bench/profile-baseline.json`, re-save only what to defend, and name the
arm (GPU or software; a hundredfold apart). A harness refusing because an
idle page costs a frame is broken.

## Drive the built game after touching anything a player can click

**`npm run smoke`** plays the built file in a browser and fails on any
uncaught error, `console.error` or network request. **Run it after any
change to `main.js`, `index.html`, `style.css`, `renderer.js`, `popups.js`,
`layout.js` or anything the frame loop calls** (journeys touched: about a
minute; all in turn: 24 minutes; `tools/smoke-shards.mjs` with no game). It
proves it works, not that it looks right: look too. On a failure decide
first whether game or harness is wrong (`bench/shots/smoke/`). Every journey
should be green, `hud-reachable` and the two `phone-` ones included.

## A test copy may report back from the owner's phone

("Im totally fine with test builds passing network traffic back".) Measure
a device-only problem on the device before guessing: `node
tools/phone-probe.mjs` (port 1923; the bridge keeps 1922) serves
`dist/index.html` with a script sending readings, errors and `--script`
output to `bench/probe/` (ignored; may hold a player's name); give the
owner its address. Only the test copy reports: never put the script in
`src/`, `dist/` or a release. It is the one job while gaming. Stop it
before the turn ends (else `--minutes`, 30) and check the port.

## The owner's devices: a desktop, a Mac mini and an iPhone

Permanent ("I only have my desktop, a mac mini, and my iphone ... so dont
ask or add to any todo."). Never ask for, plan around or list as owed
(TODO, page) a check on any other device; if it cannot be made, say so once
where the claim is made. This desktop's tiers, phone profile and software
renderer give estimates, called that. Ask for the owner's devices only when
a capture here cannot answer; no old-against-new comparison on them.

## Built is not working

**A feature not seen working in the game is reported as not seen**: in the
commit message, in TODO (what to check, where) and in the reply: the owner
plans testing from what the branch claims.

## Game rules live in pure modules with Node tests

A new game rule goes in its own module (no DOM, no three.js) with a Node
test; `main.js` only wires it in. A new or changed round format goes into
`tests/round-matrix.test.mjs` (every format, groups of one to four; formats
listed once, `FORMATS` in game.js): teach its scorer the rules, never loosen
the check.

## Files are edited with the editor tools only

**Every file change goes through Edit or Write.** No `sed -i`, `node -e`,
`python -c`, PowerShell `-replace` or heredoc writing a file: shells eat
backticks and backslashes. Many edits: one
Edit call each, sent together. A real transformation: a script file written
with Write, run with `node <file>`, its output read back. Commit messages go
in a file (`git commit -F`). After a scripted write, search for a backslash
beside a backtick, control characters, and regexes that lost a backslash;
prefer `[0-9]` to `\d`.

## Measure with `tools/bench.mjs`, not a throwaway script

`--tier quick` to iterate, `--tier full` to confirm, `--set key=value` to
sweep, `--save` for the baseline. **Run `--since` before and after any
terrain-generation change.** A new metric imports its geometry from `src`.
**An `invariant` must be zero.**

## Write to the owner in plain language

What changed, what it means for the game, what it cost, in ordinary words;
numbers yes, derivations and jargon no; name what they would notice ("the
wait when a player starts an 18-hole course"). Say
plainly when something did not work. Detail goes in RESEARCH.md.
