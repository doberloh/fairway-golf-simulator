# Capturing pictures and clips of the game

Everything the website shows of the game -- the landscape pictures, the
interface screenshots, the background clips -- is made by the scripts in
`tools/capture/`, from the real game, on this machine. This page says what each
script makes, at what quality, how to run them without overloading the graphics
card, and the traps found while building them. It was written for the 1.0
website (18 October 2026), when the whole set was retaken at 4K, and brought
up to date on 18 December 2026, when the whole set was retaken again at
Ultra and 3840x2160 from Fairway 0.9.29 (branch `website-media-4k`): each
landscape on its own seed, a 4K copy of every clip for the web, and gifs.

The files land under `bench/shots/media/` (git-ignored), or wherever `MEDIA_OUT`
points. **They are never committed here.** The website is a separate, private
repository (`../fairway-website`, AGENTS.md *The website is not in this
repository*): a picture chosen for it is copied into its `site/media/` under a
**new** file name (the site tells browsers a media file never changes under its
name, so a retake saved over an old name stays stale in visitors' caches for a
week).

## The scripts

All of them except `contact-sheet.mjs`, `compare-rounds.mjs`, `overhaul-showcase.mjs`, `frame-grab.mjs`, `motion.mjs`, `moments.mjs`, `intro.mjs` and `menu-pass.mjs` need the capture
build first: `node tools/capture/build-hooked.mjs` writes
`bench/shots/dist-exp/index.html`, the real game plus three handles the scripts
drive it through (`__view`, `__takeShot`, `__play`), added while bundling so
`src/` is never edited. Since 8 November 2026 it also hooks vegetation.js: a tree
carrying `model` is drawn with that one of its species' models (the seeded pick is
still drawn, so nothing else moves), and `window.__plants` holds the species
tables, for `landscape-models.mjs`. Rebuild it after any change to the game.

| Script | Makes | Quality |
| --- | --- | --- |
| `media-set.mjs` | **The one table of what the website set shows** (18 December 2026, the 4K retake from 0.9.29): for each of the fifteen landscapes its own seed, hole, view and a runner-up (`LANDSCAPES`); the named views (`VIEWS`: `behind`, `behind-low`, `side-l`, `side-r`, `tee`, `tee-high`, `wide-l`, `wide-r`); the seeds tried for each (`CANDIDATE_SEEDS`); the four times (`TIMES`); and the course each round screen shows (`SCREEN_COURSES`). Imports nothing that runs: `times.mjs`, `screens.mjs` and `angles.mjs` read it (and `clips.mjs` can) | -- |
| `times.mjs [landscape…]` | Every landscape (the fifteen US golf landscapes) at **morning, noon, golden hour and floodlit night**, no interface, no ball, no aim line, no green-reading grid, one camera per landscape so the four line up: `times/<landscape>-<time>`. **Since 18 December 2026 each landscape has its own seed, hole and kind of view** from `media-set.mjs` (the owner: "I dont want the same seed for each biome. Lets show varied landscapes."); until then all fifteen were seed FAIRWAY from 80 m behind hole 1's green. Ultra checked in the page before every picture (`assertUltra`) | 7680x4320 drawn, halved to a **3840x2160 PNG master**; 3840 (`-3840.jpg`), 2560 (`.jpg`) and 960 (`-thumb.jpg`) JPEGs |
| `screens.mjs [screen…]` | **The 1.0 interface**: main menu, Play's steps, course of the week, challenges, Endless, saved courses, profile and locker, launch monitor, graphics, a round, the shot card, a putt being read (slope grid and heat map on until 13 November 2026, then the slope grid and the downhill markers, the owner asking for the break to show -- the heat map washed the markers out; since 8 November 2026 the ball is put on the green 4 m short of the pin rather than hit there, and it fails rather than saves if that is not green). Every capture marks the Swing Meter's first-swing coach as seen (capture.mjs, `fairway-coach-v1`), or it sat over every round picture; the range screen no longer presses Escape, which since the range controls stopped opening by themselves brought up the pause menu, the big map, pause, scorecard, a floodlit night, the driving range, the course studio; since 18 December 2026 also `draw-layout` (the course-drawing screen with an S drawn), `hole-intro` (a hole's introduction held a fifth of the way through its sweep, the card fully in: the one screen with introductions on), `flyover` (the Hole flyover held 40% through its sweep) and three feature stills of the shot's moments with the interface hidden, fired through `lab.moment` on the stepped clock: `moment-splash` (0.35 s after a ball lands in water), `moment-sand` (0.35 s into a bunker shot's fan of sand) and `moment-divot` (0.2 s after an iron's divot), on Southern Pines (seed WIREGRASS, hole 1: water, a greenside bunker and fairway), the camera a few metres from the spot looking toward the green; the times were chosen from `MOMENT_PROBE=0.08,0.15,...` (small pictures at each time instead of the still, `screens/probe/`). The putting screen now presses the slope grid and the downhill markers only when they are off: they are on from the first round since the 1.0 work, and pressed blindly the two toggles turned them both off. The round screens each show a different landscape (`media-set.mjs` `SCREEN_COURSES`; one desert course, seed MESA, until 18 December 2026), and every screen is checked to be drawn on Ultra at full resolution before it is saved (`assertUltra`; it had no check before): `screens/<name>` | a 1920x1080 page at density 2, so the interface is laid out as on a 1080p screen and drawn at **3840x2160 (PNG master)**; 3840, 2560 and 960 JPEGs |
| `builder-site.mjs [--draft <file>]` | **The Course Builder for the website** (13 November 2026): the trace step of the real-course draft (bench/courses/worthington-builder.fairway-draft) with the Select tool in hand, so the surface preview the guide's own trace picture shows (brush on semi-rough) stays shut -- the owner asked for the website's picture without it: `screens/course-builder` | as `screens.mjs`: a 1920x1080 page at density 2, **3840x2160 PNG master**; 2560 and 960 JPEGs |
| `clips.mjs <name>` (one a command) / `--preview` / `--list` / `--probe <file…>` / `--bitrates` then `--compare` / `<name> [--seed <word>] [--hole <n>] [--when <time or hour>] --preview` / `--landscapes [name…] [--when <time>] [--hole <n>]` | **The website's clips from the released game** (rewritten 18 December 2026 for the 0.9.29 retake; details under *The clips since 18 December 2026* below). Nine feature clips: what 1.0 gained (`hole-introduction`, `hole-flyover`, `bunker-shot`, `water-splash`, `iron-divot`, `putt-drops`) and the three old feature clips retaken (`desert-mountain-tee-shot` and `night-floodlit` on seed FAIRWAY hole 2, `round-screen-drive`), seven of them since 19 December 2026 on seven other landscapes and times of day; and with `--landscapes` one 9 s flight for each landscape `media-set.mjs` has picked, on that landscape's own seed (all fifteen when none is named). Writes `video/master/<name>.mp4`, `video/<name>-4k.webm`, `video/<name>.webm`, the posters `video/<name>-4k.jpg` and `.jpg`, and `video/<name>.json` (what was recorded, the shot struck, and every file read back). The 0.9.8 site's eight keyed flights on seed FAIRWAY are gone (their keys were for ground that has since moved) | **3840x2160 at 60 fps, recorded frame by frame**: an 80 Mbit/s H.264 MP4 master (for editing), a **3840x2160 VP9 WebM asked for at 24 Mbit/s** (`WEB4K` in record.mjs; the set measured 24.1 to 27.3 Mbit/s, the encoder's variable rate running a little over) and a 1920x1080 VP9 WebM at 8 Mbit/s for the website; posters 3840 and 1920 wide |
| `gifs.mjs <clip> <start s> <length s> [--width 800] [--fps 20] [--out f.gif] [--dither 10] [--keep 6] [--looks 3] [--crop x,y,w,h]` | **A short looping gif from a clip** (18 December 2026), best from the master MP4, with no ffmpeg: the frames decoded with WebCodecs in a browser, one palette of 255 colours for the whole gif (median cut over every frame, so nothing flickers), an 8x8 ordered dither (`--dither`, its strength), pixels within `--keep` of what the gif already shows left transparent; `--looks n` writes n frames as the gif shows them, as JPEGs beside it; `--crop` takes part of the clip, in its own pixels, before scaling. `--fps` must divide the clip's 60 | 800 wide and 20 fps by default; processor only, no graphics card or card lock |
| `gallery.mjs`, `features.mjs` | The 0.x website's pictures (two times of day per landscape; the old interface's feature shots) | 3840x2160 drawn, 2560 JPEG; kept for reference, superseded by `times.mjs` and `screens.mjs` |
| `angles.mjs <biome> <seed[,seed…]> [holes\|auto] [--views a,b] [--when noon]`; `… <hole> --cam '<json>' --tag t`; `--scout <landscape…>` | Small test pictures for **choosing a camera** before a 4K set (rewritten 18 December 2026 for the retake): every `media-set.mjs` view of each hole (1-based) of each seed, a contact sheet a seed (`angles/<biome>/<seed>.jpg`, 4 across, 1600 px). `auto` (the default) asks the generator in Node for the three holes with the most golf round the green (water within 45 m of the pin first, then greenside bunkers) and prints every hole's reading. `--cam` takes one custom pose to nudge a pick. `--scout` writes the scout sheet of `media-set.mjs`'s picks: the chosen view at the four times and the runner-up at noon (`scout/<landscape>.jpg`). About 3.5 minutes a landscape for three seeds | 1280x720 at density 1, 640-wide JPEGs, about a second a view |
| `showcase.mjs <biome> <seed> [holes]` | **A landscape's showcase for the owner** (built for Lakeshore Dunes, 23 October 2026): three views per hole at noon and golden hour, the beach and the water if it has a sea, a close look at open sand away from play, two overviews, plus its `times.mjs` stills, the Blender contact sheets and a notes fragment (`bench/shots/showcase/<biome>/notes.html`) when they exist; lists every page error and `console.error` seen while it ran. One self-contained page, `docs/reports/<biome>-showcase.html` (local, never committed) | 1600x900 at density 1; about a minute |
| `biome-shots.mjs take [biome…] [--views a,b] [--label r1]` / `encode [--from r1]` | **The landscape pictures the game carries** (the 1.0 polish): candidate views of each landscape at Ultra, 3840x2160 PNG masters in `bench/shots/biome-shots/<label>/<biome>/`; `encode` turns the picks (`PICKS` in the script) into `src/shots/<biome>-<n>.webp` at 960 wide and checks the 3 MB budget. About 10 minutes a landscape to take | 3840x2160 masters, 960 WebP in the game |
| `ui-polish-showcase.mjs [--before before] [--after final]` | The 1.0 polish's showcase for the owner (`docs/reports/ui-polish-showcase.html`, local): every screen the interface audit walked, before and after at a phone, a laptop and 4K, the press counts and the motion checks. Reads the audit's pictures; no capture of its own | -- |
| `biome-shots.mjs take <biome> --review --season s --label r1` | **The set every landscape is judged by** (6 November 2026): seed FAIRWAY for all, the same five views (overview, h2-side, h3-low, h2-green, h1-low), 1280 x 720; run once for each of the three seasons (spring, summer, autumn; winter went on 5 December 2026), so two landscapes compare picture for picture. The same seed gives different holes on different ground; the views are placed the same way. The cards keep their own seeds | a minute or so a season, graphics card |
| `biome-shots.mjs ... --views lot` | The streets kit seen: above the parking lot, along the drive to the clubhouse (3 November 2026) | as the other views |
| `biome-shots.mjs ... --homes 60 [--seed s] --views street,street-high,mailbox,street-back` | The fairway homes' streets: along the street past the lanes and the mailboxes, from 30 m up, a mailbox close to, and the houses' backs from the hole's side, on the course's busiest stretch (`--homes` turns the houses on at that density; 3 November 2026) | as the other views |
| `biome-shots.mjs ... --views sea-in` | The sea where it comes in among the holes: the spot inside the map with the most open sea round it, from 70 m off and 40 m up (the Lowcountry's tidal creeks, Monterey's shore; 3 November 2026) | as the other views |
| `biome-shots.mjs take <biome> --holes 18 --seed s --views high [--no-clouds]` | An eighteen instead of a nine; `high` is the whole course from high off its south edge (`--no-clouds` hid the 3D clouds a high camera sat in; since they were removed on 4 December 2026 it is accepted and does nothing) (8 November 2026, Desert Mountain asked "What does an 18 hole course look like?") | as the other views |
| `biome-shots.mjs ... --views rough-low --size 1280x720` | The long grass close to: the spot near hole 1 where the rough's drifts are thickest, from 2 m up looking toward the green (the prairie grasses seen, 3 November 2026). `--size WxH` takes any view on a page of that size at density 1, to look a set over rather than make masters | 1280x720 |
| `builder-skin.mjs <file.fairway> [--bare] [--game] [--label name]` | **Skin from the land pressed in the real builder** (dist/builder.html): before, after, close on the steepest country, after Undo, after Redo, after an Erase by the mouse; says what it painted and fails if Undo or Redo does not put the layers back. `--bare` takes a built-skinned file's painted ground off first; `--game` opens the skinned course in the capture build and looks at the same spot. Under `bench/shots/builder-skin/<label>/` | 1600x900; about a minute a course |
| `us-showcase.mjs take [--again] [key…]` / `doc` | **The showcase of every landscape** (the US landscapes goal, step 10): each landscape's generated nine (seed SHOW-<key>) in summer from three views and in spring and autumn from one (the tropics summer only; winter until 5 December 2026), a fresh page a season; then `docs/reports/us-landscapes-showcase.html` (local) by region, linking the pictures; a click opens one full size (arrow keys step, Escape closes), and each is a plain link without script. Batches resume where they stopped; `--again` takes the named landscapes afresh when their ground has moved (the capture build of the same source first), and a worktree's pictures are copied to the main checkout's `bench/shots/showcase-us/<key>/`, where the document links them | 1600x900 JPEG under `bench/shots/showcase-us/`; about a minute a landscape a season |
| `landscape-models.mjs [biome…] [--label r1] [--season summer]` | **Every model a landscape draws, one picture each** (the status page, 8 November 2026: "a picture of every model from each landscape ... grass, bushes, flowers, textures"): its nine on seed FAIRWAY in the afternoon; the course's own trees taken away and one of every species and every model it is drawn from stood alone on the fairways at the course's median size for that species, framed from its measured box with the sun behind the camera; then a look down at every surface and ground type, the long grass at eye height, the largest rock and each building. The camera-clearing of near plants is switched off, or a portrait taken close loses its plant. `bench/shots/landscape-models/<label>/<biome>/` with `index.json`; one landscape is about four minutes (Redwood Coast, 35 pictures, about eight) | 900x900 at Ultra, JPEG |
| `moments.mjs --build <index.html> [--name n] [--out dir] [--clips] [--only hook,far,real,conditions,turf,turf-real,marks,cup] [--cups putt-1.5m,putt-6m,putt-5m,putt-5m-miss,putt-5m-long,chip-stick-in] [--long-reach 9] [--putts-from <json>] [--chip-by pad] [--biome redwood --seed overhaul --hole 1] [--tier ultra]` | **The shot's moments** (Fairway 1.0, piece 5, parts 1 and 2, 15 December 2026). Part 2's additions are under *The shot's moments, part 2* below; the FAR view replaced the old PLAY view described here (see there). Part 1: **Needs no capture build**: it drives `window.lab` and the page as a player does, so it runs on `dist/index.html` and on frozen copies (`bench/ab/5-before/`); a build without `lab.moment` is said so and gives the "before" (same views and times, nothing fired). The course: redwood, seed overhaul, hole 1, found in Node from the generator (the nearest greenside bunker with sand 1.5 m round its middle; a pond in play with water 3 m round, the spot moved from its middle toward the tee because the pond holds a fountain), then checked in the game (the pin where the generator put it, and Sim drop's own reading of the ground at both spots, "sand" and "water"); a build whose course differs stops. It writes (1) strips by the hook: sand blast and landing in sand in the bunker, splash on the pond, CLOSE (8 m toward the tee, 2.5 m up) and FAR (on the hole's line of play, up to 120 m back, 3 m up, nearer until it sees the spot: below), frames 0.05, 0.15, 0.3, 0.5, 0.8, 1.2 and 2.0 s after firing, at the afternoon hour frozen; (2) two real shots from the game's player camera: the ball dropped in the bunker with Sim drop and struck with the sand wedge on the swing pad (frames from the strike, 0 to 2 s), and a tee shot aimed by a click on the map at the pond (frames 0.3 s before to 2 s after the landing; a miss is struck again up to three times, harder or softer by how far it went, and a last miss is named `-MISSED`); (3) the splash and blast CLOSE strips at floodlit night (22:00, `lab.floodlights(true)`) and at dawn in the morning mist (there is no fog weather; the mist is the game's fog); (4) `--clips`, each real shot again as a 5 s 1280x720 30 fps WebM (`record.mjs recordPage`, checked to play). Time is `record.mjs`'s stepped clock, started the frame a shot shows in flight, so "0 s" is the strike plus at most one frame. File names: `<biome>-<seed>-h<hole>-<view>-<kind>-<name>-strip.jpg`, frames under `frames/<strip>/`; out `bench/shots/p5-part1/<name>/`. A table of what was written is printed. Through the gate (`whileGaming: 'alone'`) and logged | 1600x900 at density 1 (screen size), JPEG 88 |
| `intro.mjs [--build <index.html>] [--name n] [--out dir] [--biome redwood --seed overhaul] [--holes 1,4] [--tier ultra] [--clips] [--phone] [--skip-check]` | **A hole's introduction** (Fairway 1.0, piece 5, part 3, 16 December 2026): the card and the sweep, with the introduction ON (the one capture tool that does). Needs no capture build (`lab.intro`, `lab.introState`); default `dist/index.html`, out `bench/shots/p5-part3/`. Details under *The hole introduction* below | 1600x900 at density 1, JPEG 90; clips 1280x720 WebM, 30 fps |
| `menu-pass.mjs [--build <index.html>] [--name n] [--out dir] [--only menu\|flyover] [--tier ultra] [--biome redwood --seed overhaul] [--holes 1,4] [--clips] [--phone] [--random n]`; `--help` | **The menu's pass and the Flyover's opening** (piece 5, part 4, 16 December 2026, not yet run): the main menu's camera frozen along its pass and on the old circle; the Flyover frozen through its sweep (all of it since 17 December 2026). Needs `lab.menuPass`/`lab.menuPassState` and `lab.flyover`/`lab.flyoverState`, no capture build (a capture build also names the menu's landscape); default `dist/index.html`, out `bench/shots/p5-part4/`. Details under *The menu's pass and the Flyover* below | 1600x900 at density 1, JPEG 90; clips 1280x720 WebM, 30 fps |
| `contact-sheet.mjs <folder> [columns]` | Every picture in a folder as one image (`_contact.jpg`), to look a set over | -- |
| `overhaul-showcase.mjs [--after latest]` | The cartoon overhaul's showcase page in docs/reports/ (local), from what the other tools left under bench/shots/overhaul/ | -- |
| `rough-ball.mjs <label> <biome> [--tier ultra] [--wind 15] [--gap 0.5]` | **The ball in the rough** (Fairway 1.0, piece 1; 30 November 2026): the ball put through `__play` on the rough-eye view's spot (rough 8 m all round, near hole 1's pin) with the aim line showing -- the play camera as a round shows it (`ball-play`), the same with the clouds' shadows off (`ball-clear`: is a dark patch a cloud?), the ball moved to the middle of the nearest long-grass colony from the view's `longGrassSpots` and shown by the play camera (`ball-colony`, then put back), from 3 m to the side at knee height (`ball-side`), and that view twice `--gap` seconds apart (`wind-1`, `wind-2`; the view's clock read back into meta.json, with where the play camera stood). `--ground native` puts the ball where a player meets native ground (`tools/capture/native-spot.mjs`): 10 m or more inside the property line, with native ground 8 m all round, nearest a hole's centre line, and a fairway in sight within 160 m. It prefers the open and says in `meta.json` (`spot.open`) when a tree's crown is over the spot; the shot and the play camera are aimed at that fairway. A landscape with no such spot gets no stills and `spot.found: false` with the reason (until 30 November 2026 the spot was the nearest native ground to hole 1's pin at any bearing, which on the Pacific Northwest lay 5 m outside the property, where no grass is grown: the owner was shown bare ground). `--ground edge` puts it on rough with native ground 6 to 20 m ahead; `rough` and `edge` keep their spots near hole 1's pin, 10 m or more inside the property line; `--build <index.html>` another capture build; `--seed` and `--hole` another course or the spot found from another hole's pin; `--size WxH` the picture's size (1600x900 by default; 2560x1440 for pictures the owner will look at: "can we at least take 1440p screenshots?", 30 November 2026); `--colony-at x,z` puts the colony still's ball at a given spot, so two builds picture the same one. Through the gate as a picture job (`whileGaming: 'alone'`) | 1600x900 |
| `tree-view.mjs <label> <biome> [--tier high] [--build <index.html>] [--seed overhaul] [--hud [--phone [--sideways]]]` | **Trees near the play camera** (Fairway 1.0; 30 November 2026): spots on hole 1 found from the course's own trees, the ball put there through `__play`. `a-between.jpg` (a tree 12 m behind the ball, between it and the play camera: see-through, its shadow kept); `b-behind.jpg` (a tree about 7 m behind the camera, its shadow running toward the pin: left alone); `c-aim.jpg` (a tree 45 m out on the aim line; the club's flight worked out in Node by flight-trees.js, with a MOCK magenta ring on a build without tree-way.js); `d-inside.jpg` (the play camera inside a crown, level 14); `meta.json` (the spots, the camera, the cleared counts by level, the see-through draws and triangles, the flight's verdict). `--hud` keeps the interface and takes spot c alone as `c-hud.jpg` -- the word on the lie's line and the ring, read back into `meta-hud.json`; `--phone` as an upright phone (390x844, touch), `c-hud-phone.jpg`; `--sideways` as a phone held sideways (844x390), `c-hud-sideways.jpg`. Through the gate as a picture job | 1600x900 |
| `wind-sequence.mjs <label> <biome> [--wind 22] [--cam <json>]` | The cartoon overhaul's wind check: one camera (`--cam`: window.lab.camera's fields, e.g. on a flag), a windy course, a still every so often | yes |
| `overhaul.mjs` views `light-dawn`, `light-morning`, `light-noon`, `light-golden`, `light-dusk`, `light-night` | One camera at the course's north edge, 25 m up, looking out: the course's own trees in front and the far ones behind, at six hours (the surroundings rework, round 11: is the far growth lit as everything else is). `--eval "$(cat tools/variants/wide-count.js)"` prints what a wide view draws, by triangle count, with each part hidden in turn. |
| `overhaul.mjs` views `green-low-noon`, `green-low-golden`, `green-low-dusk`, `tee-sun-golden`, `tee-sun-noon` | Sky and light where a golfer stands (Fairway 1.0, piece 2, 3 December 2026): hole 2's green from 25 m short of its centre, 1.7 m up, at noon, golden hour and dusk; hole 1's back tee at 1.7 m facing the sun's bearing, the low sun at the top of the frame at golden hour, level at noon. The hour is set and two frames pass before the camera is placed (a sun-facing camera read the sun of the view before), and each view's hour is written into meta.json |
| `overhaul.mjs` views `strip-<kind>-<hour>`: kinds `green`, `h2`, `sky`, `sea`; hours `golden`, `sunset`, `dusk`, `twilight`, `late-twilight`, `night` | **The evening as a strip of hours** (the dusk trial, 3 December 2026): 24 views, taken **only when named in `--views`** (`optIn`), so a full run is no longer. `green` is `green-low-*`'s camera; `h2` is `h2-dusk`'s side view of hole 2 from 34 m up; `sky` is hole 1's back tee at 1.8 m looking up the hole, pitched 5 degrees up so the dome fills the top of the frame; `sea` is `sea-near`'s spot 30 m back from the water, 4 m up, looking out level (from 200 m above where there is no sea). `docs/studies/fairway-1-0/p2-dusk/capture.sh` and `sheet.mjs` (local) take and lay them out, one sheet a view with the hours as rows |
| `overhaul.mjs` views `tee-1` to `tee-18`, `land-air` and `land-top` | **The land, before and after piece 6** (6 December 2026), opt-in like the strips. `tee-N` stands on hole N's back tee itself (not the hole's origin, as `h1-tee` does) at 1.8 m, looking at the pin, pitched 2.5 degrees down; a hole past the course's count is skipped with a line in the log (the seeded course is nine holes: add `--course '{"holes":18}'` for `tee-10` on). `land-air` is 400 m above the ground about 231 m from the property's middle on the -z side, looking along +z and down at 60 degrees; taken on 6 December 2026, it holds the middle of a nine-hole property, not the whole of it. `land-top` is the whole property from straight above, 2.2 times its larger half-size up (PLACED). The set taken before piece 6 moved any ground is `p6-before` (seed FAIRWAY, from `bench/shots/p6-before-build/`, local) |
| `overhaul.mjs` options added by the late rounds | `--tier high` captures another graphics tier than Ultra (`low`, `medium`, `high`, `ultra`, and `phone`, the Phone tier's ring and painted ground on a desktop's card); with `--homes`, `--houses 1,4` picks which houses (by their order in world.homes) the two house views look at. Since the surroundings rework (12 November 2026): `--built <x.fairway>` opens a BUILT course from its file in place of the seeded one, for the views that need no hole of their own (name the landscape it wears as the one biome, for each view's hour); `--goal <name>`, `--rest <minutes>` and `--look <seconds>` say whose run it is in the graphics card log, the minutes to have rested since that goal's last run and how long the card is watched first (the defaults are the cartoon overhaul's: `cartoon-overhaul`, 1, 30); the views `edge-eye` and `edge-eye-b` stand 6 m inside the property line at eye height looking straight out (west, north), beside the far-landscape goal's `far-band`, `far-band-b`, `far-out`, `far-side` and `far-high`. Since the 1.0 work (29 November 2026): the views `rough-eye` and `rough-feet` stand at the spot nearest the first green with rough for 8 m all round, at eye height looking at the pin and looking down at the ground; since step 2 of that work (30 November 2026) the view `colony-eye` stands 6 m off the far side of the long-grass colony nearest the first green (four clumps or more, from the view's `longGrassSpots`; native ground where a landscape has none) at eye height, looking across it toward the green; and a run starts beside a game when it is the one job on the card (it waited an hour and gave up until then: a picture is not a measurement) | yes |
| `compare-rounds.mjs <biome> <label> <label> ...` | The cartoon overhaul's rounds side by side (`overhaul.mjs` sets); `--across <label> <biomes> --views a,b` one round over many landscapes | -- |
| `map-shots.mjs --dist <page> --tag <t> --biome <b> --seed <s> [--holes 9] [--hole 0] [--throttle 4] [--big] [--against <big.png>] [--wait 60] [--dpr 1.5]` | **The maps' ground** (5-6 December 2026, map-ground.js): the hole map in the corner as it first shows and once the shared tile is whole, and with `--big` the big map, the hole map made large and the corner course map; prints what the tile cost (slices, work, the longest slice, the time to whole), the frame gaps while it was built, and how far the hole map's two pictures differ. `--throttle` slows the page's processor: an estimate of a slower device, never a reading from one. `--against` diffs the big map with an earlier capture | PNGs under `bench/shots/map/` (not committed), graphics card |
| `frame-grab.mjs <video> <seconds>` | One frame of a recording as a JPEG, to check a clip without a player | the video's own size |
| `motion.mjs <video.webm> [band] [--frames]` | **How smoothly the camera moves**, from the frames themselves: the jitter in each frame's shift against its neighbours, in pixels at 480 wide. CPU only. A band on the distant horizon (`74-130` on most clips) sees only the camera turning | a number per direction; a smooth flyover measures under about 0.012 |

**Through the gate, frame-ab needs the limits too.** `tools/frame-ab.mjs` runs its own gate inside `gpu-run.mjs`, with its own defaults (under 10% busy, under 60 °C, 5 minutes' rest): pass it `--util 45 --temp 75 --rest 3 --cap 1000` as well, or it can sit holding the shared lock for half an hour (seen 3 November 2026). Each is also a run in the worktree's own log, not the main checkout's.

`capture.mjs` is what they share (the browser, the game on Ultra with automatic
resolution off, the capture golfers, `saveStill`, `hourFor`, `gpuGate`);
`record.mjs` is the frame-by-frame recorder; `mux.mjs` writes the MP4 and WebM
files (its writers tested in `tests/capture-mux.test.mjs`) and, since 18
December 2026, reads them back (`probe`, `readMp4`, `readWebm`: the size,
frame rate and every frame counted from the file itself, a VP9 file's size
from its first key frame's own header; no Node test yet), which stands in
for the ffprobe this machine does not have (`clips.mjs --probe`, and
`gifs.mjs` finds its frames with it).

## How each is made at its best

**Stills, supersampled.** The game never draws more than its tier's pixel
ratio allows (Ultra: 2) times the page's density. A 3840x2160 page at density 2
draws 7680x4320; `saveStill` halves that twice-over in the browser to a
3840x2160 PNG, four samples a pixel, which is the cleanest 4K edge this renderer
can make. Pictures with the interface use a 1920x1080 page instead: the
interface is laid out for a 1080p screen, and at density 2 it is drawn at exactly
3840x2160.

**Clips, frame by frame** (`record.mjs`). Recording live gave whatever the game
managed in real time -- a slow frame was a stutter -- and 4K Ultra in real time
is more than a browser can draw and encode at once. Instead the page's clock is
stepped:

- `virtualClock` (installed before the game starts, `openGame(..., {virtualClock:
  true})`) takes over `requestAnimationFrame` and `performance.now`. While it is
  on nothing moves until `__vclock.advance(ms)` runs every waiting frame callback
  exactly `ms` later, so the game, the camera flight and a ball in the air all see
  a perfect 60 frames a second however long a frame takes to draw.
- Each frame is encoded in the page with **WebCodecs** (no ffmpeg on this
  machine): copied from the canvas to one `OffscreenCanvas` per output (all
  copies first, because a WebGL canvas is readable only until the page next
  draws to the screen), then encoded. The capture browser offers H.264, VP9 and
  AV1 at 3840x2160, 60 fps, in software (checked 18 October 2026; no hardware
  encoders, no HEVC).
- A clip with the interface (`recordPage`) photographs the whole page each frame
  instead, as a full-quality JPEG; about seven times slower.
- Since 18 December 2026 there are three outputs, not two: the master, a
  3840x2160 VP9 copy for the web (`WEB4K`, VP9 level 5.1, the level that
  holds 3840x2160 at 60 frames a second) and the 1920x1080 one (`WEB`).
- Before a canvas clip's first recorded frame, `recordCanvas` steps the clock,
  unrecorded, until a frame drawn on it shows something (at least two
  frames, at most 30), and refuses if the canvas stays black (*Traps*).
- `mux.mjs` wraps the encoded frames: the MP4 with its index first ("fast
  start"), the WebM with cues. Every file is then opened in a `<video>` and must
  decode to its size and length, or the run fails.

**Times of day are sun heights, not clock times** (`hourFor` in capture.mjs):
each landscape's sun climbs to a different noon, and the warm light follows the
sun's height, so a fixed clock time is a different light in every landscape.
Night is 10 PM with the floodlights on.

- `dusk` is **about 1.93 degrees under** the horizon, not the 1.5 it asks
  for: daylight.js `hourForElevation` keeps the daytime pace below the
  horizon, where the night half of the clock runs slower. It is kept as it
  is, so older `dusk` pictures still match.
- `sunset` (the sun on the horizon, 7:30 PM), `twilight` (3.5 degrees under)
  and `late-twilight` (5 degrees under) put the sun at true heights, with the
  night half's own pace (3 December 2026, the dusk trial).

### The clips since 18 December 2026 (`clips.mjs`)

Besides a launch struck from the tee (`shot`: the tee shot, and the
round-screen drive recorded whole-page), the kinds of clip are these:

- **Real shots** (`play`: `bunker-shot`, `water-splash`, `iron-divot`,
  `putt-drops`; each on its own landscape since 19 December 2026, see
  *Where the feature clips are* below; Redwood Coast, seed overhaul, hole 1
  before). The lie is
  found in Node from the generator: the greenside bunker nearest the pin
  with sand 1.5 m round; a pond in play, the spot a quarter of its radius
  from its middle toward the tee, struck from fairway (else semi-rough, else
  rough) 60 to 85 m short of it with no tree's crown within 3 m of the line;
  fairway 120 to 155 m from the pin; green 5 m from the pin with green 0.75 m
  round, the lowest such, so the putt is uphill. The ball is put there with
  `__play`, the club chosen in the bag, the aim clicked on the corner map,
  and the shot struck through `__takeShot` (a launch monitor's door). The
  launch is **found first** on Low pages of the recording page's size and
  density (1920x1080 at density 2), **each try the first stroke on a fresh
  page**; the 4K page then strikes exactly that launch and stops if its
  result ends more than 0.2 m from the search's, is struck with another club,
  or no longer does what the clip is for (holed, on the green, in the water).
- **The player camera is set as a player may set it** (Camera settings'
  height, distance and side offset, written into `__view.config` after
  `lab.view('player')`): the default rig is 9 m up and 23 m back, where a
  bunker's fan of sand is a speck. `bunker-shot` 5 m back and 1.9 m up;
  `iron-divot` 4 m back, 1.4 m up and 1.6 m to the side (a three-quarter view
  of the divot); `water-splash` 7 m back and 2.6 m up. The game's own shot
  cameras do the rest. The green's slope grid is off in every clip without
  the interface.
- **The hole introduction** (`hole-introduction`) is recorded whole-page
  (the card is interface), with the introduction switched on (`openGame({holeIntro: true})`): the
  round's first introduction runs out on the real clock, then a fresh one is
  started on the stepped clock (`lab.intro({at: 0})`, then
  `lab.intro(null)`), its card animating in; the clip runs the sweep, 1 s of
  settling and 1.5 s of the address view. Its poster is a frame of the
  master a third into the sweep (decoded as `gifs.mjs` decodes).
- **The Flyover** (`hole-flyover`) is started as a player starts it (T,
  then the Tools tab's Hole flyover) in the same task as the stepped clock, and recorded from the
  canvas: its sweep and the flight back to the ball.
- **The hole's sweep held frame by frame** (`sweep`: `night-floodlit` and
  the fifteen landscape flights): `lab.flyover({at})` sets the Flyover's pose
  for each frame, gently eased at both ends and stretched to the clip's
  length. It is the path the game itself flies, clear of the ground and the
  treetops, so no camera keys need fitting to new ground. All fifteen
  flights are this one kind of move, tee to green; `media-set.mjs`'s picked
  `view` is not used for them.
- **Timers and CSS animations follow the stepped clock** in every clip
  (`clockEverything` in clips.mjs: moments.mjs `virtualTimers` and intro.mjs
  `cardOnClock` together, for every animation on the page), or a card,
  banner or next tee timed by `setTimeout` comes many frames early. The real
  `setTimeout` is kept as `window.__realSetTimeout`.
- The lab's course has a 4 mph wind unless handed one: clips pass `wind: 0`
  and `lab.weather('steady')`, except a clip that names its own `wind` (mph,
  the course's own direction): only `hole-introduction` (6) and
  `round-screen-drive` (8), which have no searched shot. A searched shot
  stays at 0 so the 4K page repeats the search's. A `shot` clip's JSON keeps
  what the tee shot did (`struck`: carry, where it ended, the wind shown and
  flown).

**Where the feature clips are** (retaken 19 December 2026, the owner:
"Retake the feature clips on other landscapes", "get some varied time of day
in there too"; seven of the nine had been on Redwood Coast and Desert
Mountain). No introduction or Flyover flies a hole a landscape flight
already flies.

| Clip | Landscape, seed, hole | Light | Why this one |
| --- | --- | --- | --- |
| `hole-introduction` | California Coast, BLUFF, 5 | afternoon, wind 6 mph | the clifftop and the Pacific; free since the Flyover moved |
| `hole-flyover` | Prairie Sand Hills, BISON, 8 | golden hour | a long par 4 with the barn and pond; the landscape flight is hole 7 |
| `bunker-shot` | Florida Palms, HIBISCUS, 2 | noon | a par 3's greenside bunker, palms behind |
| `water-splash` | Lowcountry Gulf, EGRET, 5 | afternoon | struck from fairway; MARSH hole 5 (the scouted seed) worked but from tall rough with the pond far off the line |
| `iron-divot` | Northern Woods, BIRCH, 5 | morning, hour 8.4 | at `morning` (7.3) the woods' mist greyed the hole and on hole 3 the ball sat in shade |
| `putt-drops` | Seaside Links, MARRAM, 4 | afternoon | golden hour was asked for: the ball wore its glow and the putt looked into a hazy low sun |
| `round-screen-drive` | Hawaiian Resort, LAGOON, 1 | noon, wind 8 mph | the screen reads TEE BOX (hole 8's tee read ROUGH, the ball slower); hole 2 has a pine 7 m from the tee |

`<name> --seed <word> --hole <n> --when <time or hour> --preview` tries a
feature clip elsewhere; the file is `<name>-<seed>-h<n>-<time>`, so tries
never overwrite the clip.

**A flight's light and hole.** `lightFor` in clips.mjs: Classic Parkland
autumn at golden hour; mornings for Southern Pines, Desert Mountain and
Northern Woods; noon for Hawaiian Resort, California Coast, Redwood Coast,
Pacific Northwest and Mountain; afternoon for Florida Palms, Seaside Links,
Badlands, Desert Resort and Lowcountry Gulf; golden hour for Prairie Sand
Hills. No dawn flight is left. A flight on another hole than its picture's
is `flightHole` (Lowcountry Gulf and Mountain, both hole 4); `media-set.mjs`
is unchanged. `--landscapes <name> --when <time> --hole <n> --preview` tries
a flight in another light or on another hole before those two are changed
(the name gains `-h<n>`).

**Four flights were retaken the same evening** (18 December 2026, the
session's look at the contact sheets: not good enough for a site that must
show the game at its best). Each candidate was previewed and its frames
looked at before the 4K take; the old takes are in `video/set-aside/`, none
deleted:

- `desert-resort-golden` became `desert-resort-afternoon` (MIRAGE hole 4):
  the low sun left the sand dark grey under long shadows. Noon was as bright
  but flatter. The far hills' dark specks are the game's scrub on the slopes
  and stay at every time of day.
- `pacific-northwest-dawn` became `pacific-northwest-noon` (CEDAR hole 8): the
  dawn mist was a murky grey with nothing to see; afternoon was the same as
  noon, a little darker under the firs. The Pacific Northwest no longer keeps
  the 0.9.8 site's mist.
- `lowcountry-gulf-golden` became `lowcountry-gulf-afternoon`, on MARSH hole
  4, not the picture's hole 5: golden hour was dark, and hole 5's sweep skims
  a live oak's crown at about 3 s (a third of the frame). All nine holes were
  previewed at afternoon: hole 4 shows the tidal creek, live oaks and three
  bunkers with the camera clear of every crown (holes 3 and 6 the
  runners-up).
- `mountain-morning` became `mountain-noon`, on ASPEN hole 4, not the
  picture's hole 8 (it was taken at dawn first, the mist hiding the peaks).
  Morning was hazy, but hole 8's sweep also looks down at the ground, the
  peaks a strip at the top edge at every time of day. Holes 1 to 6 were
  previewed at noon: hole 4 keeps the grey peaks across the top of the frame
  all the way down to a pond beside the green (hole 1's granite walls the
  runner-up). The far peaks stay a little hazy: the landscape's own distance
  haze.

**The set taken 18 December 2026** (`bench/shots/media-10/video/`, the
capture build of 85ac3070): the nine feature clips (`hole-introduction`
8.2 s; `hole-flyover` 7.2 s, Seaside Links' MARRAM hole 1 tried first and
set aside, being that landscape's flight's hole; `desert-mountain-tee-shot`
8.5 s, since at the old 7 s the ball had only just landed; `night-floodlit`
now the hole's sweep under the lights, the old arc looking through a tree;
`round-screen-drive` 15 s, the shot card up from about 13 s) and the
fifteen flights, `<landscape>-<time>`, 9 s each. The old names' `-us`
suffix is gone. Gifs (`gifs/`, all 800x450 at 20 fps): `bunker-shot` (0.3
to 3.8 s, 4.2 MB), `hole-introduction` (0 to 3.5 s, 6.3 MB), `water-splash`
(2.9 to 6.3 s, a 1920x1080 part of the master round the splash, 6.9 MB),
`putt-drops` (1.95 to 5.35 s, a 1600x900 part round the cup, 1.6 MB).
`motion.mjs` on the first set's 1080p copies (rows 40-230 / the horizon band
74-130, sideways): 0.004 to 0.010 px on twelve flights; over the 0.012 line
Southern Pines 0.014 / 0.020, Seaside Links 0.015 / 0.013 and the night
flight 0.013 / 0.015 (the worst frames 0.05 to 0.08, no single jump). The
four retakes are not yet measured.

**Seven feature clips retaken 19 December 2026** (`bench/shots/media-11/`,
the same capture build; table under *Where the feature clips are* above;
`desert-mountain-tee-shot` and `night-floodlit` kept from the 18 December
set). Each previewed at 720p and its frames looked at before one 4K take
(the putt twice: at 5.4 s it ended 0.3 s after the ball dropped, which here
runs round the lip and drops at about 5.1 s; 6 s now). Lengths:
introduction 7.1 s, Flyover 8.6 s, bunker 6 s, water 7 s, iron 8 s, putt
6 s, round-screen drive 15 s (the shot card up from about 12 s, the drive
231 m carry, ending in the semi-rough right of a dogleg's fairway, with
the wind at 8 mph shown).
Gifs (`gifs/`, 800x450 at 20 fps): `bunker-shot` (0.3 to 3.8 s, 3.5 MB),
`hole-introduction` (0 to 3.5 s, 6.0 MB), `water-splash` (2.5 to 5.9 s, a
1920x1080 part round the splash, 6.8 MB), `putt-drops` (2.4 to 5.9 s, a
1280x720 part round the cup, 0.4 MB: little but green moves). Seen on
the way, not looked into: on a hole reached with `lab.hole` the round
screen reads ROUGH or SEMI-ROUGH at the tee (the introduction on BLUFF hole
5; LAGOON hole 8's drive, its ball speed cut; the 18 December drive on hole
2, whose poster shows the tee box ahead of the ball), while hole 1 reads TEE
BOX, which is why the drive is on hole 1; and at golden hour the ball wears its glow
(the Flyover's last frames).

**The 4K web copy's bitrate** (`clips.mjs --bitrates`, then `--compare`):
one 4 s canvas clip low over Redwood Coast's first hole (its pond, the
fairway grass, a tree passing close) was encoded into the master and three
4K VP9 copies, compared against the master at frames 40, 120 and 200 (PSNR,
and full-size crops side by side). Asked 16, 24 and 32 Mbit/s, they measured
16.5, 24.4 and 32.3 Mbit/s (2.0, 2.9 and 3.9 MB a second) and 31.5 to 37.5,
32.3 to 39.4 and 32.9 to 40.8 dB. Water and the fountain look the same in
all three; the fine see-through dither on a near tree softens most at 16.
**24 was picked** (PLACED): it keeps 0.8 to 1.9 dB of the 1.4 to 3.3 dB that
32 adds over 16, for three quarters of 32's bytes. `WEB4K_MBIT=32` in the
environment records at another rate. The figures are in RESEARCH.md, *The
website's media retaken at 4K*.

## GPU batches

The owner plays games on this machine, and long runs of graphics work have
crashed it -- twice while gaming, and once while idle after long Playwright
sweeps (memory *GPU runs in small batches*). Since 19 November 2026 the rule is
permanent and needs no asking (AGENTS.md, *One job at a time while the owner
games; otherwise no limit*):

- **While a game is on the card, one capture command at a time** and nothing
  else beside it; with no game, run as many as the work needs.
- **Small batches**: one or two landscapes, a handful of screens, one or two
  clips per command. Every script takes names for exactly this.
- **`gpuGate()`** runs before each item: it rests six seconds (so batches are
  spaced), reads the card three times a second apart and takes the lowest (the
  instant one of our own items finishes, the card still reads busy with our
  work), and refuses to start above 80%.
- Measured 18 October 2026 on the RTX 4090, card otherwise idle: a landscape at
  four times, about 70 s; a screen, about 15 s; a 9-second canvas clip, about
  35 s; the 15-second interface clip, about 4 minutes.
- Measured again 18 December 2026 (0.9.29, the card shared through the lock
  with another helper's 4K clips): two landscapes at four times, 220-240 s a
  batch once the card was ours (about 2 minutes a landscape with the course
  grown; the pictures alone about 40 s); all fifteen, 36 minutes wall clock
  of which the first batch waited about 5 minutes on the lock. Four screens,
  70-160 s a batch (the menu screens about 18 s each, a round screen about
  40 s); all 28, about 20 minutes. The scout: about 3.5 minutes a landscape
  for three seeds (72 small pictures), the four-times check about a minute.
  Clips the same day, the card shared with the stills: about 1.0 to 1.5
  minutes for a 6 to 12 s canvas clip with its three files (a real shot's
  search included), 3.1 minutes for the 8 s introduction and 5.3 for the 15 s
  round screen (whole-page clips). `--preview` (1280x720, 30 fps, one WebM
  under `video/preview/`) takes about a minute: look at it before the 4K
  take.

## Picking and checking

- **Choose a camera with `angles.mjs` first.** The first 4K set had a tree
  filling the Midwest frame, a palm crowding the Island one and a Giant Redwood
  tee looking at a hillside; twelve small views per hole and a contact sheet
  found clean ones in a minute each.
- **The 4K retake from 0.9.29 (18 December 2026) scouted every landscape**:
  three seeds each (`media-set.mjs` `CANDIDATE_SEEDS`), the generator's
  three best holes for each seed (`auto`), all eight views of each: 72
  small pictures a landscape, about 3.5 minutes, one contact sheet a seed.
  A pick shows golf (a green with its flag, fairway, a bunker or water where
  the landscape has them), nothing in front of the subject, no glitch, and
  is then checked at the four times (`angles.mjs --scout`, the sheet under
  `scout/`) before the 4K run. What was turned down, and why, is in the
  `why` beside each pick.
- **A see-through tree is a glitch in a still.** The game makes a crown or
  trunk near the camera see-through with a dither (so a player's view is
  never blocked); in a still it reads as a checkered smear. A view with one
  (the `side-l`/`side-r` views often stand in a crown) is turned down, or
  moved.
- **Look at the contact sheet** of every set before using it, and at a few frames
  of every clip (`frame-grab.mjs`), and measure every flyover (`motion.mjs`):
  a camera can look fine in one still and shake in motion -- the interface clip once ended before the
  shot card came up and had to be made longer.

## From here to the website

The 1.0 website was redone this way (18 October 2026), and it is the way to
do the next retake:

1. **Here**: rebuild the capture build, take the set in small batches, look at
   the contact sheets and a few frames of each clip.
2. **In `../fairway-website`, on a branch of its own**: copy the chosen files
   into `site/media/` under new names -- the 1.0 set lives in `landscapes/`
   (from `times/`), `screens/` (from `screens/`, the `.jpg` and `-thumb.jpg`;
   since 18 December 2026 a full-size `-3840.jpg` beside them, for a page
   that opens a picture at 4K)
   and `clips/` (from `video/`, the `.webm` and `.jpg`; since 18 December
   2026 also the 4K `-4k.webm` and `-4k.jpg`, and gifs from `gifs/`; the MP4
   masters stay here). Name them in the pages: the front page's markup, and the lists in
   `media.html`'s script.
3. `npm run site -- --game ../fairway/dist/index.html` there checks every file
   the pages name; look at it at desktop width and 390 px.
4. The website goes live only from a published release (`npm run deploy`
   there, after the owner asks), so the demo matches what the site shows.

Pages, styles and deploys are that repository's business (its AGENTS.md and
docs/DEPLOYING.md); nothing of the website is added back here.

## The shot's moments, part 2 (`moments.mjs`)

Added 15 December 2026 for piece 5, part 2. Every part runs on `dist/` or a
frozen copy (no capture build). Give `--out` (the default folder is part 1's).

- **The putt camera** (part 2d, `cup`): `--cups putt-5m` is a putt 5 m from
  the pin with green 0.75 m round the ball every way (the 6 m spot, taken
  where the green is lowest, sits at its edge and reads "fringe" in the game,
  so it is filmed by the approach camera); every putt now stops if Sim drop's
  reading of the lie is not "green". `putt-5m-miss` is one try from the same
  spot, 5 aim taps right and 6 further: a putt that misses and runs past;
  `putt-5m-long` is the same with `--long-reach` taps further (default 9): a
  putt that passes the cup and ends well beyond it, for the look that follows
  a ball rolling away. After a holed putt the page stops answering for a
  while (the old camera's build does too), so the clip's step gives the old
  page 10 s and closes it; **the run can also sit after writing its last file
  and must then be stopped by hand** (seen twice, not explained). On
  a capture build each putt prints **THE PUTT CAMERA TABLE** (every 0.1 s from
  the strike: the ball to the cup, the camera to the ball, the camera's target
  to the ball, the camera over the ground under it; a step over 0.5 m and a
  rise marked) and keeps the kept try's taps and whole flown shot in the
  JSON's `replay`. **`--putts-from <that json>`** strikes each putt again
  exactly, one try with those taps and that shot through `__takeShot`: the
  before beside the after, the before a capture build made with SWAP of the
  old `src/camera.js` and `src/renderer.js`. `--clips` adds a clip of a holed
  `putt-5m`, struck again the same way, from the strike to 2.5 s after the
  drop.

- **The far view** (`hook`, and `far` alone): it used to stand 120 m straight
  back toward the tee, which on redwood's dogleg first hole was in the trees
  with no sight of the bunker. It now stands on the hole's centre line, back
  toward the tee, 3 m up, 120 m from the spot and stepped 5 m nearer (down to
  20 m) until the straight line from the eye to 0.5 m over the spot clears the
  ground (every 0.5 m) and every tree, rock and building of the course (each a
  cylinder of its radius and height), worked out in Node from the generator.
  None clear stops the run, naming the spot and what stood in the way. The
  distance is in the strip's name (`far95m`) and the run's JSON. The far
  splash has its own spot in the pond: water 3 m round, a clear far view, and
  the pond's fountain 10 degrees or more off the line of sight (the close view
  keeps part 1's spot).
- **`turf`**: `lab.moment('turf-land', {x, z, speed: 20})` on the hole's
  fairway, rough and green, and its pine straw or hardpan if it has any (each
  spot with that ground 2.5 m round, a clear far view, and Sim drop's reading
  in the game agreeing), CLOSE and FAR; `divot` (`speed: 40`, aimed at the
  pin) on the fairway, CLOSE and FAR, frames to 3 s.
- **`turf-real`**: a 7 iron from the fairway 120-155 m out (from the strike,
  0 to 2 s); a wedge from the fairway 75-95 m out aimed at the pin by the aim
  pad's flag (around the landing; struck again up to three times until it
  finishes on the green or fringe); a wedge aimed on the map at fairway 85 m
  ahead (until it finishes on fairway or semi). A last miss is named
  `-MISSED`. `--clips` adds a 5 s clip of each.
- **`marks`** (built since part 2b; `lab.markList()` gives where each mark is,
  for a capture that wants to look at one): `pitch-mark` on the green
  spot with frames to 5 s, a ball dropped on and beside the mark seen from
  2 m, the mark's place after `lab.hole` takes the group to the next tee, the
  counts from `lab.marks()` at each; `cup-drop` at the pin from 3 m (the
  flagstick shaking: a frame every 0.05 s for its first second, aimed at the
  stick's middle, the ball taken as coming from the side so it tips across
  the picture).
- **`cup`**: the cup as it is. A fresh page each: a putt from 1.5 m and one
  from 6 m (the ball put where the green round the pin is lowest, so the putt
  is straight uphill), and a chip with the wedge from fringe on the fall line
  (the stick stays in: main.js keeps it in off the green with any club but the
  putter). Each is struck from the game's own camera with the interface shown,
  aimed with the aim pad (the flag, then taps; the putts' length by taps
  further, the chip's by the pull) and struck again until it drops: up to 8
  putts, 10 chips; a ball's miss to one side moves the aim by its bearing in
  half-degree taps (a tap right moves the ball toward the hole frame's -x).
  The drop is the first frame the ball sits under the green (`ballShadow.liftCm`
  below -1). Writes a strip from 0.4 s before to 1.6 s after (every 0.1 s),
  every frame of the shot (`frames/<strip>-every/`, the drop's frame marked),
  frames to 12.5 s after (`-after-strip`), and a printed and JSON timeline of
  the camera mode, the hole-out banner, the card and the next tee. Not holed:
  the nearest try, `-NOT-HOLED`. `--cups` picks which.
- **The chip is for the stick, and need not hole out** (15 December 2026). The
  first chip try whose flight has a `'flagstick'` contact, or a `'cup'`
  contact with the stick in, is kept: `<base>-cup-chip-struck-stick-<name>`
  (or `-holed-stick-in-`, `-lipped-stick-in-`), a strip from 0.3 s before the
  contact to 2.5 s after every 0.1 s, `frames/<strip>-every/` at 0.05 s with
  the contact's frame marked `-CONTACT`, and in the JSON (`cupRuns[].stick`)
  the contact (time, speed, place), the launch, and the shake frame by frame
  (`__view.stickShaking`: age, amp, hz, life, round) with
  `lab.moments().alive`. The frames run on past the end of the shot to 2.5 s
  after the contact (the shake's whole life; first 1.5 s). **The sway table**
  (part 2c; printed, and `stick.sway` in the JSON): each 0.05 s frame's
  stick top less its foot on screen in pixels (`dx`, `dy`, projected through
  `__view.camera`), the same for the top stood upright (`ux`: the camera's
  own share), the lean across the screen (`dx - ux`), how far the camera
  moved since the row before, and each REVERSAL of the lean's change; the
  reversals and their gaps are counted only once the camera has stopped
  (under 2 cm a row), since a camera still swinging makes a steady drift
  that is not a sway. With `--clips` the same chip is struck again with the
  same launch numbers on a fresh page and recorded from the game's own
  camera, interface shown, 5 s from 1 s before the contact
  (`<base>-cup-chip-stick-clip-<name>.webm`); whether that replay met the
  stick again is said. **The
  contacts and the shake need a capture build** (`build-hooked.mjs`:
  `__lastShot`, `__view`): `dist/` and frozen copies expose neither through
  `lab`, so there only a holed chip counts, said so, and each chip try's
  frames are kept every 0.1 s (`frames/<base>-cup-chip-stick-in-try<N>-<name>/`)
  to look through. On a capture build the chip is struck with exact launch
  numbers through `__takeShot` (the launch monitor's door: 24 degrees, 3500
  rpm, PLACED), aimed at the pin with the aim pad's flag, the ball speed
  bisected between the last short and the last long try (0.3 to 2 m past the
  pin is kept) and `hla` between the last miss to either side;
  `--chip-by pad` plays it on the swing pad instead (the pull and the taps
  searched the same way). Ten tries at most.
- **A stroke that starts no shot is a lost try, not the end** (the sixth
  chip on 15 December 2026 threw "the stroke did not start a shot" and lost
  the run's strips and JSON). The likely cause, read from the code and not
  seen: the pad's push for a pull under about 0.08 went in steps of 1.5 px or
  less, and the game reads three samples within 3 px over 80 ms as a rest
  (swing-stroke.js `readStroke`), so the push was read from just under the
  strike line, came out under `STROKE.minShare`, and no stroke was struck.
  Such pushes now go in steps of 3.5 px over the same time, and a chip's
  whenever the old steps were 3 px or less (between 1.75 and 3 px the hold
  at the top was read as a rest on one count of steps and not the other, so
  the game read the pull asked or a tenth less: tries 4 and 5, pulls 0.097
  and 0.086, both went 1.56 m long); the log gives the pull asked and the
  one the game read (`lastStroke.share`). If a stroke still
  starts nothing, what the page showed (`canSwing`, the mode, the strokes,
  the swing, `lastStroke`, open bars and sheets, what lies under the press
  point) is printed and kept in the JSON (`noShot`), the page is opened
  afresh and the search goes on (twice at most). One cup shot's failure is
  noted and the next goes on; the JSON is written after each cup shot; every
  strip taken is joined even when the run stops; a search that found nothing
  is printed last as NOT FOUND and the exit fails.
- **A kind the build has not got** (`lab.moment` answering null for anything
  but part 1's kinds, or `lab.marks` missing) is one printed line and no strip;
  the run's JSON lists them under `skipped`. A part 1 kind answering null is
  still an error.
- **The page's timers follow the stepped clock** (`virtualTimers`): while the
  clock is stepped a `setTimeout` waits in stepped time, and on `stop` goes
  back to the real clock with what it had left. Without it the card and the
  hole-out banner came early in the frames (a screenshot is about 0.1 s of real
  time each 0.05 s step). CSS animations still run on the real clock, so a
  fade can look further on than it would be.
- The run writes `moments-<name>-<parts>.json`: the spots, the far stands, each
  moment's summary (`pelt`, `surface` for part 2), the cup's tries (each
  with its contacts on a capture build) and timelines, the stick shot, what
  was skipped, what was not found (`missed`) and what stopped the run.

## The hole introduction (`intro.mjs`, and `frame-ab.mjs --intro`)

Piece 5, part 3 (16 December 2026). `tools/capture/intro.mjs` drives
`window.lab` only, so any build with `lab.intro` will do (`dist/`, a frozen
copy); the course is generated in Node too and the pin checked in the page.

- **The holes**: hole 1, the first par 3, and the sharpest dogleg (the par 4
  or 5 whose centre line, the line the sweep flies, turns most: the largest
  angle between tee-to-corner and corner-to-green over corners from 20% to
  80% of the way); or `--holes 1,4`. Which, and why, is printed and in the JSON.
- **Each hole**: five stills with the interface on, the sweep frozen with
  `lab.intro({at})` at 0, 0.25, 0.5, 0.75 and 1, each once the card has
  settled (fully in; fully gone from 0.7 on, where it leaves); then `lab.intro(null)` and a sixth still 1.5 s after the
  introduction ends (the address view). A strip of the six
  (`<biome>-<seed>-h<n>-intro-<name>-strip.jpg`, frames under `frames/`).
- **The JSON** (`intro-<name>-<biome>-<seed>.json`): per hole its length,
  par and sweep seconds; per still the eye and look (from
  `lab.introState()`), the eye's height over the ground under it (the
  generator's ground), the distance to the pin along the ground and
  straight, and any tree the eye stands inside (`inTree`).
- **`--clips`**: hole 1's and the dogleg's introduction from its start to
  1.5 s after the address view is reached, on the stepped clock
  (`recordPage`, 1280x720 WebM, 30 fps). The card's fade is a CSS
  animation on the real clock, so each step holds the card's animations at
  the stepped time (`cardOnClock`): the fade is in step with the sweep.
- **`--phone`**: the at-0.5 still again on a phone held upright (375x812)
  and sideways (812x375), touch, density 2, with where the card sits.
- **`--skip-check`** (alone): a round started, M pressed 1 s into hole 1's
  sweep, a still 0.5 s later; prints the time from the key to the card
  hidden and to the next frame drawn (the key's moment is caught by a
  listener installed before the game's own), the state, the camera's
  distance from the ball and whether the key opened the big map.

**`frame-ab.mjs --intro <at>`** times tee spots with the page in the hole's
introduction frozen at that share of the sweep (`lab.intro({at})`, the card
up). A build without `lab.intro` is put at the same picture: a short page run
of the build that has it (B, else A) reads each spot's `eye` and `look` from
`lab.introState()`, and the other build's free camera is placed there with
`lab.camera({x, z, height, yaw, pitch})` (the ground read with one call at
height 0, the eye set with a second; `lab.camera` returns heights to 0.1 m,
so the eye lands within 5 cm). Same camera, field of view, near plane and
flying-view far trees; the card, and the turn flash the old build shows on
arriving at the tee, are the HUD's differences, and the minimap draws the
whole course under the free camera (redrawn every frame, frame-ab's own
note on the play spots) where the sweep's shows the hole: compare the GPU
ms (graphics card) column, and read the CPU column with that in mind. Give
it frames: a 60-frame dry run read no GPU time for the intro build (no
timer query came back usable; why was not looked into), 150 frames read it
in every round but from only 83 or 84 frames of the 150; `--frames 400`, as
piece 6's runs used, kept about 330 of 400 there. On a phone-shaped screen
(`--device` a phone) the sweep's picture is lifted and the free camera's is
not, so `--intro` refuses it: the Phone tier is `--tier phone` on the
desktop screen. A build WITH
`lab.intro` whose frozen eye is over 5 cm from the one read first stops the
run. Tee spots only, not with `--moment`; the label gains `-intro<at>`; the
JSON keeps the poses. frame-ab leaves the introduction ON (the one A/B tool
that does): every ordinary spot sets its camera after the course is out
(`lab.camera` or `lab.view`, which end the introduction; the card goes the
next frame), so none times the sweep, and a play spot's flight then starts
from the sweep's first picture, the establishing pose the old arrival
started from, as before part 3.

## The menu's pass and the Flyover (`menu-pass.mjs`, and `frame-ab.mjs --menu-a/--menu-b`)

Piece 5, part 4 (16 December 2026; `menu-pass.mjs` run that day on three
landscapes, frame-ab's menu arms and Flyover spots first run 17 December).
The main menu's camera makes a
slow pass along its hole and loops through a fade to dark (`#menuFade`);
the Flyover is the hole's sweep, then back to the ball (since 17 December
2026; until then it spiralled out from the green and circled after it).
The hooks: `lab.menuPass({at})` freezes the pass at a share of its length
(fade off), `lab.menuPass({circle: degrees})` puts the camera on the OLD
circle, `lab.menuPass(null)` lets it run, `lab.menuPassState()` is `{on, t,
duration, fade, eye, look, circle}`; `lab.flyover({at})` starts the Flyover
and holds it at `at` seconds (0 to the sweep's; `'join'` and `'circle'` until
17 December 2026), `lab.flyover(null)` stops it, `lab.flyoverState()` is
`{on, t, duration, phase, sweepSeconds, eye, look}` (`joinSeconds` too until
then).

- **Held, by one helper** (`tools/menu-pass-hold.mjs` `holdMenuPass`): the
  pose asked for, then held once the eye stays put over three frames (to
  1 cm) and `#menuFade` reads clear on the page. What the state's `t`,
  `circle` and `fade` mean was not settled when it was written, so a
  mismatch with the pose asked for is returned as `notes`, never refused. A
  build without the hook: nothing done, null back. Every tool that
  pictures the menu holds it at 0.5: `openGame` (its `menuPass` option;
  null lets it run), so `screens.mjs`; `programs-probe.mjs`, `ui-audit.mjs`,
  `ui-flows.mjs`, `ui-motion-check.mjs`, `ui-motion-frames.mjs`.
- **The menu's hole** is a fresh Endless run's first hole, its seed from
  `Math.random` (main.js `loadMenuBackdrop`, endless.js `newRunSeed`). The
  lab hook `lab.menuBackdrop({biome, seed})` grows it on a named landscape,
  and `menu-pass.mjs` uses it (`--biome`, `--seed`); `frame-ab.mjs` does
  with `--menu-biome <key>` (and its `--seed`). On a build without that hook
  the hole is not picked: `menu-pass.mjs` seeds the page's
  `Math.random` as frame-ab does (a tool's device, not a game hook;
  `--random <n>` another sequence), so a run shows the same hole as the
  last, and READS which: the capture build's `__view.world`, else the map's
  `data-course-seed` (the menu may not have drawn the map), the landscape
  from the run's seed in Node (`endlessHole`) and checked against the
  page's pin. Unknown is written `unknown` in the JSON and the file names.
- **The menu**: stills at 0, 0.25, 0.5, 0.75 and 1 of the pass and one on the
  old circle at 0 degrees, a strip (`menu-<landscape>-<run>-pass-<name>-strip.jpg`);
  `--phone` the 0.5 still upright and sideways; `--clips` the loop (from 6 s
  before the pass ends, started in the page on the first frame its `t`
  reaches that, through the fade and the hold to 8 s into the next pass)
  and the pass's first 12 s.
- **The Flyover**: in a round on `--biome/--seed`, per hole, stills 0.5 s
  into the sweep, at a quarter, half and three quarters of it and at its
  last frame; a strip (`<biome>-<seed>-h<n>-flyover-<name>-strip.jpg`);
  `--clips` the sweep and 4 s after it (the flight back to the ball),
  started from the Tools tab's Hole flyover. (Until 17 December 2026: also
  2, 6, 12 and 22 s after the sweep and 10 s into the circle, and a 40 s
  clip.)
- **The JSON** (`menu-pass-<name>.json`): build, tier, the menu's hole (its
  landscape, run seed, where it was read from and whether the pin agreed),
  and per still the state the game gave, the eye's height over the ground
  and any tree it is inside.

**`frame-ab.mjs`'s menu spots** (`menu`, `lobby`, `courses`, `studio`) are
timed with the pass frozen at 0.5 on a build with the hook; `--menu-a` and
`--menu-b` take `at:<0 to 1>` or `circle:<degrees>` per arm, so one build
given as A and B compares the old circle with the pass (`--spots menu
--menu-a circle:0 --menu-b at:0.5`; the label gains `-menuA-circle0-menuB-at0.5`).
A spec for a build without the hook is an error; without one that build is
timed on its own moving camera, as before, and its `menu` line says so. No
spot is timed while `#menuFade` shows; the eye must not move over the timed
frames; the eye and look of each spot are in the results. A run of only
menu spots loads no course, so the software-renderer check (made after a
load) is not. **Compare the circle and the pass at several places each and by
their averages**: one place against one reads anything from 14% slower to
14% faster, because the views differ.

**`frame-ab.mjs`'s Flyover spots** (17 December 2026), on hole 1, held by
`lab.flyover`: `showsweep` (half the sweep, which is the whole Flyover since
17 December 2026; `showjoin`, `showcircle` and `showlate`, the places after
it until then, are gone). Not with `--moment` or `--intro`. A build without the hook, or an
eye that moved while it was timed, is an error. Where each stood is in the
results (`flyover`).

**Smoke**: the journey `flyover` drives the Tools tab's Hole flyover and
reads `lab.flyoverState()` (skipped, and said so, on a build without it);
`endless-round` checks `#menuFade` is gone once Endless has adopted the
menu's hole. No journey holds the pass: `boot` and the journeys that wait on
the menu leave it running, so smoke still runs the live pass and its fade.

## Traps found while building them

- **A round's first hole now opens with its introduction** (piece 5, part 3,
  16 December 2026): up to 8 s of sweep with a card, and a click during it
  only skips it (the button is not pressed). A script that starts a round
  and photographs or measures before moving the camera (`lab.camera` or
  `lab.view` end it; `lab.hole` starts the next hole's) films the sweep:
  seed `fairway-camera-v1` with `{holeIntro: false}` MERGED into what is
  stored, or wait for `lab.introState().state === 'idle'`. Every tool that
  starts a round now seeds it (16 December 2026): `openGame` in capture.mjs
  (its `holeIntro` option, off by default) covers the capture scripts and
  landing-report clips; moments, map-shots, programs-probe, tree-view's
  phone page, profile, frame-round, frame-look, frame-spikes, frame-tris,
  frame-motion, frame-variants, freeze-capture, play-built, software-crash,
  ui-audit, ui-flows, ui-movable-check and ui-pad-check seed it in their own
  init scripts. `late-shaders.mjs` keeps it ON on purpose (its 'arrival'
  stage is there to catch programs built on arriving at a hole), and so
  does `frame-ab.mjs` (*The hole introduction* below says why). With the switch off a fresh hole gets the plain short fly to the
  ball, not the old arrival (the introduction replaced it). An old build
  ignores the key. To picture the introduction itself, `lab.intro({at})`
  starts it on the current hole and holds it at `at` (0 to 1 of the sweep)
  until `lab.intro(null)`; `lab.introState()` is `{state, t, seconds, card,
  fromBall, eye, look}` (eye and look in world metres, as last drawn).

- **A second `lab.course` on a page with a round in play asks whether to
  leave the round**, and that dialog holds every later call on the page:
  the first scout run (18 December 2026) sat for five minutes on the
  runner-up's seed. Open a fresh page for another seed (`angles.mjs` does);
  `lab.hole` on the same course is fine.
- **The green's reading grid is on by default** and is drawn on the green of
  the hole in play: a still from 60 m beside the green showed its cyan mesh.
  `hideBallAndAim` turns it off the way the Hole flyover does (the view's
  `greenGrid`, `greenFlow`, `greenHeat` off, then `setGreenReading`); hiding it
  with `setReadingHidden`, as a ball in flight does, left the mesh in the
  pictures (18 December 2026).
- **The stepped clock's first `advance` can step nothing.** The game's frame
  callback asked for before `__vclock.start()` stays with the browser's real
  `requestAnimationFrame` (`virtualClock` queues only what is asked for once
  it is on), so a single synchronous run of `advance()` straight after
  `start()` finds an empty queue: the first 4K stills of the splash and the
  bunker's fan (18 December 2026) showed them at the instant of firing. It is
  the clock hand-off, not the moment. `screens.mjs` fires one moment and
  "runs it out" first, which lets the real frame through; letting one real
  frame pass after `start()` would do the same.
- **The Hole flyover puts up a toast** ("Hole flyover · Escape or Return to
  ball ends it.") across the top of the picture; `screens.mjs flyover` hides
  `#toast`.
- **A tree beside the play camera is drawn see-through** (dithered), as in
  the stills: the first `round` screen (Hawaiian Resort hole 7) had a ghost
  palm across its top, and moved to Florida Palms hole 4.
- **Captures from two helpers share the card through the lock**
  (`bench/ab/gpu.lock`): a capture waits, without a word, while another
  process's capture holds it (a 4K clip, many minutes). `gpu-gate.mjs` then
  says "another graphics job is on the card"; that is not a game, and the
  capture is right to wait rather than stop.
- **Never build a camera path from what `lab.camera` returns** (found 19 October
  2026, after the owner saw every website flyover shake). It returns the pose
  rounded to 0.1 m and 0.1 degree, for reading; the flyovers were built from
  those numbers, so the camera turned in a stop-start rhythm -- about four
  frames still, then three at triple speed, eight times a second -- in every
  clip since the first set (the 0.x live recordings too). `clips.mjs` now places
  each keyed pose with `lab.camera` and reads the exact pose back from the
  camera (`__view.targetPos`, `freeYaw`, `freePitch`), smooths every channel,
  and interpolates frames on a Catmull-Rom curve (since 18 December 2026 only
  the bitrate sample is keyed; the flights hold the game's own sweep). Measured on the frames
  themselves (the distant horizon's frame-to-frame shift against its own
  running average): links-golden's sideways jitter fell from 0.055 to 0.007 px
  and its up-and-down from 0.032 to 0.003 px at 480 wide (`motion.mjs`); all
  ten flyovers were re-recorded: 0.005-0.011 px each (Midwest 0.018, where a
  tree passes close to the lens -- real motion) against 0.03-0.24 before.
  Giant Redwood was also re-routed: its old route flew through a fir's crown
  half a second in, which `motion.mjs --worst` showed as one big jump.

- **Black first frames** (found 18 December 2026 by decoding the first
  frames of every clip): the night flight, a landscape flight, the iron and
  the putt began with one to four black frames (not every clip: the bunker,
  the tee shot and a second landscape did not). The game's next frame was
  still waiting on the real clock when the stepped one took over.
  `recordCanvas` now steps the clock, unrecorded, until a frame shows
  something. Look at frame 0 of a clip, not 0.02 s in (that is frame 1). A
  3 px "jump" in `motion.mjs`'s first eight frames was these black frames,
  not the camera: `--worst` shows it at once.
- **A search on a smaller page aims differently**: the aim is a click on the
  corner map, and the map's size sets where it lands (a 1280x720 search aimed
  0.7 m off the 4K page's at 140 m; at 640x360 the corner map is not shown at
  all). The search pages are the recording page's size and density, on Low.
- **A shot that ends near the search's can still miss**: a putt 7 cm from
  the cup passed the 0.2 m test unholed. The 4K page's shot must also pass
  the clip's own test (holed, on the green, in the water).
- **A page whose timers follow the stepped clock hung `record.mjs`** at its
  first frames: the encoder's wait for its queue used `setTimeout`, which
  then fires only when the clock is stepped, and nothing steps it while a
  frame is encoded. `record.mjs` now waits on `window.__realSetTimeout` when
  a page keeps one (clips.mjs does).
- **The same launch struck twice on one page lands in different places** (6
  m apart, with no wind and the weather off): what an earlier stroke leaves
  on the hole moves the next. Every search try is on a fresh page.
- **`__play` picks the club for the lie** (it sets the turn up): a 9 iron
  chosen before it was struck as the driver. Choose the club after it; the
  club change then puts the aim back on the hole's line (`followClub`), so
  aim after that, on the corner map.
- **The putt camera is followed by the hole's summary flight 1.2 s after the
  drop**: `putt-drops` ends before it.
- **The TV shot camera on Redwood Coast's first tee looked up at the
  treetops** through the whole flight to the pond, and the follow camera
  from the tee watched the landing 60 m off through trees: the splash is
  struck from 60 m short of the water instead.
- **No ffmpeg or ffprobe on this machine**: files are proved with `clips.mjs
  --probe` (mux.mjs `probe`) and by playing them in a `<video>`.

- **The capture golfers must be stored in the profile store's current format**
  (version 3). An older one is upgraded on load, and the upgrade announces "New:
  XP and levels" across the top of every picture.
- **`lab.course(settings)` starts a round for a placeholder golfer named
  "Bench"**; pass a group (`lab.course(settings, group)`) for pictures with the
  golfer chips. `screens.mjs` and `clips.mjs` pass Alex, Sam and Jordan, whose
  profiles `openGame` creates.
- **The driving range opens its controls window by itself**; press Escape before
  a picture. `lab.strike()` needs launch numbers set first; `__takeShot` (a
  launch-monitor shot) does not.
- **WebCodecs needs a secure page**: it is missing on `about:blank`, present on a
  `file://` page (which the game is).
- **A video from a file taints a canvas**, so `frame-grab.mjs` photographs the
  video element rather than reading it back.
- **Shell quoting mangles these scripts' backticks** (AGENTS.md *Check what an
  edit script wrote*): write them with an editor, not through `node -e`.
