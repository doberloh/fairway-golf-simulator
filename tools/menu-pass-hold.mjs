// THE MENU'S CAMERA, HELD STILL FOR A TOOL (Fairway 1.0, piece 5, part 4).
//
// Since part 4 the main menu's camera makes a slow pass along the hole on
// show, tee to green, and loops through a short fade to dark (`#menuFade`, a
// page element over the picture and under the menu). A picture or a timing
// taken over the menu then depends on WHEN it was taken: early in the pass,
// late, or in the fade. So every tool that pictures or times the menu puts
// the pass at one place first, through the game's own test hook:
//
//   lab.menuPass({at})            the pass frozen at `at` (0 to 1), no fade
//   lab.menuPass({circle: deg})   the camera on the OLD turning circle at that
//                                 angle (the frame measurement's "before")
//   lab.menuPass(null)            the pass runs again
//   lab.menuPassState()           {on, t, duration, fade, eye, look, circle}
//
// A build from before part 4 has no such hook (its menu camera is the old
// circle): `holdMenuPass` then does nothing and answers null, so every tool
// behaves on it exactly as it did.
//
// The default place is half way along (MENU_PASS_AT): the hole in the middle
// of its pass, as most of a visit to the menu sees it.
export const MENU_PASS_AT = .5;

// THE SAME RANDOM NUMBERS EVERY RUN (tools/frame-ab.mjs, the 1.0 polish): the
// menu's hole is a fresh Endless run's first hole, its seed drawn from
// Math.random (main.js loadMenuBackdrop -> endless.js newRunSeed), and no
// stored setting picks it (lab.menuBackdrop does: menuBackdrop below). Installed before the game starts, this
// makes the menu show the same hole on every run of a tool. The same function
// and start value as frame-ab's, so the two usually show the same hole (not
// promised: anything else that draws a random number first moves it).
// `start` gives another sequence, so another hole.
export function seededRandom(start) {
 let a = start | 0;
 Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const RANDOM_START = 0x2545f491;

// A pose from the command line: `at:0.5` or `circle:30` (a bare number is a
// fraction of the pass). `what` names the option in the error.
export function parseMenuPose(spec, what = '--menu') {
 if (spec == null) return null;
 if (spec === true) throw Error(`${what} needs a pose: at:<0 to 1> (the pass) or circle:<degrees> (the old circle)`);
 const m = String(spec).trim().match(/^(?:(at|circle)\s*[:=]\s*)?(-?[0-9]*\.?[0-9]+)$/i);
 if (!m) throw Error(`${what} ${spec}: write at:<0 to 1> (the pass, e.g. at:0.5) or circle:<degrees> (the old circle, e.g. circle:0)`);
 const kind = (m[1] || 'at').toLowerCase(), n = Number(m[2]);
 if (kind === 'at' && !(n >= 0 && n <= 1)) throw Error(`${what} ${spec}: the pass is at a share of its length, 0 to 1`);
 return kind === 'circle' ? {circle: n} : {at: n};
}
// Short, for labels and file names: `at0.5`, `circle0`.
export const menuPoseText = p => p == null ? 'running' : p.circle != null ? `circle${p.circle}` : `at${p.at}`;

export const hasMenuPass = page => page.evaluate(() => typeof window.lab?.menuPass === 'function' && typeof window.lab?.menuPassState === 'function').catch(() => false);

// How dark the fade is on screen, 0 (clear, or no fade element: a build from
// before part 4) to 1, read from the page as drawn.
export const menuFadeShown = page => page.evaluate(() => {
 const f = document.getElementById('menuFade');
 if (!f || f.hidden) return 0;
 const c = getComputedStyle(f);
 if (c.display === 'none' || c.visibility === 'hidden') return 0;
 const o = Number(c.opacity);
 return Number.isFinite(o) ? o : 0;
});

const frames = (page, n) => page.evaluate(n => new Promise(done => { let i = 0; const step = () => (++i < n ? requestAnimationFrame(step) : done()); requestAnimationFrame(step); }), n);

// WHAT DECIDES "HELD". Only what the contract makes certain: the state has an
// eye, the eye stays put over three drawn frames (to 1 cm), and #menuFade is
// clear on screen. What the state's other fields mean was not settled when
// this was written (is `t` seconds or a share, is `circle` an angle, a flag
// or radians, is `fade` the opacity now or the fade's length?), so they are
// compared and any mismatch is returned as `notes`, never a refusal: a wrong
// guess here would have stopped every menu tool.
const angleOf = c => typeof c === 'number' ? c : typeof c === 'object' && c ? (c.degrees ?? c.angle ?? c.deg ?? null) : null;
export function poseNotes(s, pose) {
 const notes = [];
 if (!s) return ['no state'];
 const onCircle = s.circle != null && s.circle !== false;
 if (pose.circle != null) {
  if (!onCircle) notes.push(`asked for the circle, the state's circle is ${JSON.stringify(s.circle)}`);
  const a = angleOf(s.circle);
  if (typeof a === 'number' && Math.abs(((a - pose.circle) % 360 + 540) % 360 - 180) > .5) notes.push(`asked for the circle at ${pose.circle} degrees, the state says ${a}`);
 } else {
  if (onCircle) notes.push(`asked for the pass, the state's circle is ${JSON.stringify(s.circle)}`);
  if (s.duration > 0 && typeof s.t === 'number' && !(Math.abs(s.t - pose.at * s.duration) <= .05 || Math.abs(s.t - pose.at) <= .001 || (pose.at >= 1 && s.t >= s.duration - .05)))
   notes.push(`asked for ${pose.at} of the pass, the state's t is ${s.t} of ${s.duration}`);
 }
 return notes;
}
const eyeOf = s => s?.eye && ['x', 'y', 'z'].every(k => Number.isFinite(s.eye[k])) ? s.eye : null;
const moved = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

// The menu's camera put at `pose` ({at} or {circle}) and held there: resolves
// with lab.menuPassState() (plus `fadeShown`, the fade's opacity read from the
// page, and `notes`, see above) once it is held. null on a build without the
// hook, at once. Throws if the hook is there and the camera has not come to
// rest with the fade clear in `timeout` ms.
export async function holdMenuPass(page, pose = {at: MENU_PASS_AT}, {timeout = 10000} = {}) {
 if (!await hasMenuPass(page)) return null;
 await page.evaluate(p => window.lab.menuPass(p), pose);
 const end = Date.now() + timeout;
 const read = () => page.evaluate(() => window.lab.menuPassState());
 let s = null, fade = 0, why = '';
 for (;;) {
  const a = await read();
  await frames(page, 3);
  s = await read();
  fade = await menuFadeShown(page);
  const e0 = eyeOf(a), e1 = eyeOf(s);
  if (e0 && e1 && moved(e0, e1) <= .01 && fade === 0) break;
  why = !e1 ? 'no eye in the state' : !e0 || moved(e0, e1) > .01 ? `the eye still moving (${e0 && e1 ? moved(e0, e1).toFixed(3) : '?'} m over three frames)` : `#menuFade at ${fade}`;
  if (Date.now() > end) throw Error(`the menu's camera was not held at ${menuPoseText(pose)} in ${timeout / 1000} s: ${why} (lab.menuPassState ${JSON.stringify(s)})`);
  await page.waitForTimeout(100);
 }
 return {...s, fadeShown: fade, notes: poseNotes(s, pose)};
}

// The pass let run again (lab.menuPass(null)); false on a build without it.
export const releaseMenuPass = page => page.evaluate(() => { if (typeof window.lab?.menuPass !== 'function') return false; window.lab.menuPass(null); return true; });

// The menu's hole grown on a named landscape, the pass at 0 (lab.menuBackdrop,
// lab only): resolves with lab.menuPassState(), or null on a build without it.
export const menuBackdrop = (page, where) => page.evaluate(w => typeof window.lab?.menuBackdrop === 'function' ? window.lab.menuBackdrop(w) : null, where);

// Waits until #menuFade is fully clear on screen, at most `timeout` ms;
// resolves with the opacity last read (0 when clear).
export async function menuFadeClear(page, {timeout = 5000} = {}) {
 const end = Date.now() + timeout;
 let f = await menuFadeShown(page);
 while (f > 0 && Date.now() < end) { await page.waitForTimeout(100); f = await menuFadeShown(page); }
 return f;
}
