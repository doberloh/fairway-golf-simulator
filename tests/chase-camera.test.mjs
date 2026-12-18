// FOLLOW THE FLIGHT ON A LINE FIXED AT THE STRIKE (the owner, 19 November
// 2026): the camera trails a full shot or a putt along one bearing and never
// circles the ball; a putt's camera starts where the aim view stood and stops
// near the cup. camera.js chasePose, puttChasePose, shotBearing; the setting
// in camera-prefs.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import {chasePose, puttChasePose, shotBearing, puttAimPose, PUTT_STOP, PUTT_RIG, PUTT_EASE, puttCloseness, puttEaseSpan} from '../src/camera.js';
import {validateCamera, DEFAULT_CAMERA} from '../src/camera-prefs.js';

// A flat hole, the cup at the origin, toWorld the identity.
const hole = {pin: {x: 0, z: 0}, rotation: 0, height: () => 0, toWorld: p => ({x: p.x, y: p.y, z: p.z})};
const bearingFrom = (pose, p) => Math.atan2(p.x - pose.eye.x, p.z - pose.eye.z);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;

test('the bearing is the line from the strike to where the ball stops', () => {
 assert.ok(near(shotBearing([{x: 0, z: 0}, {x: 5, z: 50}, {x: 10, z: 100}]), Math.atan2(10, 100)));
 assert.equal(shotBearing([{x: 1, z: 1}]), 0, 'a ball that does not move keeps the hole\'s own line');
 assert.equal(shotBearing(null), 0);
});

test('a full shot: the camera keeps the same angle to the ball wherever the ball is, so it never circles it', () => {
 // A ball running past and beside the pin is where the old chase swung round.
 const bearing = 0.1, angles = [];
 for (const p of [{x: 0, z: -150, y: 30}, {x: 2, z: -5, y: 0}, {x: -1, z: 0.5, y: 0}, {x: 3, z: 6, y: 0}])
  angles.push(bearingFrom(chasePose(hole, p, bearing), p));
 for (const a of angles) assert.ok(near(a, angles[0], 1e-6), `the camera turned: ${angles.map(v => v.toFixed(3)).join(', ')}`);
});

test('a full shot is watched from behind and above, closer as it nears the pin', () => {
 const far = chasePose(hole, {x: 0, z: -200, y: 20}, 0), close = chasePose(hole, {x: 0, z: -20, y: 2}, 0);
 const back = (pose, p) => Math.hypot(pose.eye.x - p.x, pose.eye.z - p.z);
 assert.ok(far.eye.z < -200 && far.eye.y > 20, 'behind and above the ball');
 assert.ok(back(close, {x: 0, z: -20}) < back(far, {x: 0, z: -200}));
});

test('a putt starts exactly where the aim view stood, so nothing jumps', () => {
 const ball = {x: 0, z: -9, y: 0.021}, aim = 0;
 const a = puttAimPose(hole, ball, aim), c = puttChasePose(hole, ball, aim * Math.PI / 180);
 for (const k of ['x', 'y', 'z']) {
  assert.ok(near(a.eye[k], c.eye[k], 1e-9), `eye ${k}`);
  assert.ok(near(a.target[k], c.target[k], 1e-9), `look ${k}`);
 }
});

test('a putt is followed straight from behind, and stops near the cup', () => {
 const b = 0;
 const on = puttChasePose(hole, {x: 0, z: -6, y: 0.021}, b);
 assert.equal(on.stopped, false);
 assert.ok(near(on.eye.z, -6 - PUTT_RIG.distance) && near(on.eye.x, 0), 'straight behind on the line');
 const close = puttChasePose(hole, {x: 0.3, z: -(PUTT_STOP - 0.1), y: 0.021}, b);
 assert.equal(close.stopped, true, 'inside PUTT_STOP the camera stops');
 const at = {x: 1, y: 2, z: -9};
 const held = puttChasePose(hole, {x: 0.8, z: 1.5, y: 0.021}, b, at);
 assert.deepEqual(held.eye, at, 'once stopped it stays put, wherever the ball goes');
 assert.ok(held.target.z > 1.5, 'and still looks along the line past the ball');
});

// THE BALL SEEN TO DROP (piece 5, part 2d): the putt's camera eases in along
// the same line as the ball nears the cup, by the nearest the ball has been.
const ease = (strike, nearest) => ({strike, nearest});
const behind = (pose, p) => Math.hypot(pose.eye.x - p.x, pose.eye.z - p.z);

test('the eased putt: the first frame is the aim view for a tap-in, a short, a middling and a long putt', () => {
 assert.equal(PUTT_RIG.easeIn, true, 'the ease-in is the default');
 for (const d of [0.5, 1.5, 5, 15]) {
  const ball = {x: 0.3, z: -Math.sqrt(d * d - 0.09), y: 0.021}, aim = 2;
  const a = puttAimPose(hole, ball, aim), c = puttChasePose(hole, ball, aim * Math.PI / 180, null, ease(d, d));
  assert.equal(c.k, 0, `${d} m: k is not 0 at the strike`);
  assert.equal(c.stopped, false, `${d} m: stopped at the strike`);
  for (const k of ['x', 'y', 'z']) {
   assert.ok(near(a.eye[k], c.eye[k], 1e-9), `${d} m: eye ${k}`);
   assert.ok(near(a.target[k], c.target[k], 1e-9), `${d} m: look ${k}`);
  }
 }
});

test('the closeness is 0 until the ball is within 4 m (or the strike), 1 at the end share of that', () => {
 const f = PUTT_EASE.endShare;
 assert.equal(puttCloseness(15, 9), 0);
 assert.equal(puttCloseness(15, 4), 0, 'a long putt starts easing only inside 4 m');
 assert.ok(puttCloseness(15, 3.9) > 0);
 assert.equal(puttCloseness(15, 4 * f), 1);
 assert.equal(puttCloseness(1.5, 1.5), 0, 'a short putt starts from its own distance');
 assert.ok(near(puttCloseness(1.5, (1.5 + 1.5 * f) / 2), 0.5));
 assert.equal(puttCloseness(1.5, 1.5 * f), 1);
 assert.equal(puttCloseness(0, 0), 0, 'a ball struck from the cup: nothing to ease');
 assert.equal(puttEaseSpan(15).start, PUTT_EASE.from);
});

test('the eased putt closes in and never backs off, on the aim line, and rests once close', () => {
 const b = 0.05, dx = Math.sin(b), dz = Math.cos(b);
 for (const strike of [0.5, 1.5, 5, 15]) {
  let nearest = strike, last = Infinity, lastUp = Infinity, stop = null;
  // The ball runs up the line to the cup, then 1.5 m past it, breaking a little.
  for (let s = 0; s <= strike + 1.5; s += 0.05) {
   const side = 0.02 * s, p = {x: -dx * (strike - s) + dz * side, z: -dz * (strike - s) - dx * side, y: 0.021};
   const toCup = Math.hypot(p.x, p.z);
   nearest = Math.min(nearest, toCup);
   const pose = puttChasePose(hole, p, b, stop, ease(strike, nearest));
   if (!stop) {
    const back = behind(pose, p);
    assert.ok(back <= last + 1e-9, `${strike} m: the camera backed off at ${toCup.toFixed(2)} m (${last.toFixed(3)} -> ${back.toFixed(3)})`);
    assert.ok(pose.eye.y <= lastUp + 1e-9, `${strike} m: the camera rose`);
    // Straight behind the ball on the aim line: the eye-to-ball heading is the bearing.
    assert.ok(near(Math.atan2(p.x - pose.eye.x, p.z - pose.eye.z), b, 1e-9), `${strike} m: the camera turned off the line`);
    last = back; lastUp = pose.eye.y;
    if (pose.stopped) stop = pose.eye;
   } else assert.deepEqual(pose.eye, stop, 'once at rest the eye target stays');
  }
  assert.ok(stop, `${strike} m: the camera never came to rest`);
  assert.ok(near(last, PUTT_RIG.nearDistance, 1e-6), `${strike} m: it rested ${last.toFixed(3)} m back, not ${PUTT_RIG.nearDistance}`);
  assert.ok(near(stop.y, Math.max(PUTT_RIG.nearHeight, PUTT_RIG.clear), 1e-6), `${strike} m: it rested ${stop.y.toFixed(3)} m up`);
 }
});

test('the eased putt: a ball that rolls away again does not back the camera off, and the look turns to the cup', () => {
 const strike = 5, b = 0;
 const near1 = puttChasePose(hole, {x: 0, z: -2, y: 0.021}, b, null, ease(strike, 2));
 const away = puttChasePose(hole, {x: 0, z: -3, y: 0.021}, b, null, ease(strike, 2));
 assert.ok(near(near1.k, away.k) && near(behind(near1, {x: 0, z: -2}), behind(away, {x: 0, z: -3})), 'rolling back out, the camera kept its closeness');
 const start = puttChasePose(hole, {x: 0, z: -5, y: 0.021}, b, null, ease(strike, 5));
 assert.ok(start.target.z > 2, 'at the strike the look is past the cup');
 const close = puttChasePose(hole, {x: 0, z: -0.7, y: 0.021}, b, null, ease(strike, 0.7));
 assert.ok(Math.abs(close.target.z) < 0.3 && close.k > 0.95, 'close in, the look is on the cup');
 // Never under the ground behind the ball.
 const hill = {...hole, height: (x, z) => z < -2.5 ? 0.8 : 0};
 const up = puttChasePose(hill, {x: 0, z: -0.5, y: 0.021}, b, null, ease(strike, 0.5));
 assert.ok(up.eye.y >= 0.8 + PUTT_RIG.clear - 1e-9, 'the eye went under the bank');
});

// A putt passing wide of the hole never comes within `end`; once it is going
// away the camera rests, so the look on the cup never turns back round.
test('the eased putt: a ball running wide past the hole stays in the picture, the look near the line', () => {
 const deg = 180 / Math.PI, frame = 26.5; // half of the game's 53 degree frame
 for (const wide of [0.7, 1.5]) {
  let nearest = 8, stop = null;
  for (let s = 0; s <= 12; s += 0.05) {
   const p = {x: wide, z: -8 + s, y: 0.021}, toCup = Math.hypot(p.x, p.z);
   nearest = Math.min(nearest, toCup);
   const pose = puttChasePose(hole, p, 0, stop, ease(8, nearest));
   if (pose.stopped && !stop) stop = {...pose.eye};
   const look = [pose.target.x - pose.eye.x, pose.target.y - pose.eye.y, pose.target.z - pose.eye.z];
   const toBall = [p.x - pose.eye.x, p.y - pose.eye.y, p.z - pose.eye.z];
   const off = Math.atan2(Math.abs(look[0]), look[2]) * deg;
   assert.ok(off < 30, `${wide} m wide, ${s.toFixed(2)} m along: the look turned ${off.toFixed(1)} degrees off the line`);
   const cos = look.reduce((t, v, i) => t + v * toBall[i], 0) / Math.hypot(...look) / Math.hypot(...toBall);
   assert.ok(Math.acos(Math.min(1, cos)) * deg < frame, `${wide} m wide, ${s.toFixed(2)} m along: the ball left the picture`);
  }
  assert.ok(stop, `${wide} m wide: the camera never came to rest`);
 }
 // A ball struck away from the hole (it never begins the ease) is followed.
 const away = puttChasePose(hole, {x: 0, z: -9, y: 0.021}, Math.PI, null, ease(8, 8));
 assert.equal(away.stopped, false);
});

test('with the ease-in switched off the putt camera is exactly what it was', () => {
 PUTT_RIG.easeIn = false;
 try {
  const on = puttChasePose(hole, {x: 0, z: -6, y: 0.021}, 0, null, ease(6, 6));
  assert.deepEqual(on, {eye: {x: 0, y: 2.2, z: -12.5}, target: {x: 0, y: 0, z: 2.5}, stopped: false});
  const mid = puttChasePose(hole, {x: 0, z: -3, y: 0.021}, 0, null, ease(6, 3));
  assert.deepEqual(mid, {eye: {x: 0, y: 2.2, z: -9.5}, target: {x: 0, y: 0, z: 3}, stopped: false}, 'no ease-in inside 4 m');
  const close = puttChasePose(hole, {x: 0, z: -1.9, y: 0.021}, 0, null, ease(6, 1.9));
  assert.equal(close.stopped, true, 'it stops at PUTT_STOP');
  const at = {x: 1, y: 2, z: -9};
  assert.deepEqual(puttChasePose(hole, {x: 0.8, z: 1.5, y: 0.021}, 0, at, ease(6, 0.2)).eye, at);
 } finally { PUTT_RIG.easeIn = true; }
});

// The renderer's own spring (renderer.js: position eased at 1 - exp(-4 dt)
// toward the target), run against a 5 m putt rolling to the cup at the
// game's own speed and at a computer golfer's quick putt (flight.rate 3).
test('the eased putt camera settles within about a second of resting, never jumping or turning back', () => {
 for (const strike of [0.5, 1.5, 5]) for (const rate of [1, 3]) {
  const dt = 1 / 60, decel = 0.9, v0 = Math.sqrt(2 * decel * (strike + 0.05)), trail = [];
  let cam = null, nearest = strike, stop = null, stoppedAt = null, lastStep = 0, maxStep = 0;
  for (let i = 0; i < 60 * 8; i++) {
   const t = Math.min(i * dt * rate, v0 / decel), s = v0 * t - decel * t * t / 2;
   const p = {x: 0, z: -(strike - Math.min(s, strike)), y: 0.021};
   nearest = Math.min(nearest, Math.hypot(p.x, p.z));
   const pose = puttChasePose(hole, p, 0, stop, ease(strike, nearest));
   if (pose.stopped && !stop) { stop = {...pose.eye}; stoppedAt = i * dt; }
   const goal = stop || pose.eye;
   if (!cam) { cam = {...goal}; continue; }
   const a = 1 - Math.exp(-4 * dt), step = (goal.z - cam.z) * a;
   cam = {x: cam.x + (goal.x - cam.x) * a, y: cam.y + (goal.y - cam.y) * a, z: cam.z + step};
   trail.push(cam.z);
   const at = `${strike} m, rate ${rate}, ${(i * dt).toFixed(2)} s`;
   assert.ok(step >= -1e-9, `${at}: the camera moved back`);
   // The ball in the picture: the camera's look (the pose's target) against the ball.
   const look = [pose.target.x - cam.x, pose.target.y - cam.y, pose.target.z - cam.z], toBall = [p.x - cam.x, p.y - cam.y, p.z - cam.z];
   const cos = look.reduce((t, v, j) => t + v * toBall[j], 0) / Math.hypot(...look) / Math.hypot(...toBall);
   assert.ok(Math.acos(Math.min(1, cos)) * 180 / Math.PI < 26.5, `${at}: the ball left the picture`);
   maxStep = Math.max(maxStep, Math.abs(step - lastStep)); lastStep = step;
   if (stoppedAt != null && i * dt >= stoppedAt + 1) {
    assert.ok(Math.hypot(goal.x - cam.x, goal.y - cam.y, goal.z - cam.z) < 0.05, `${at}: not settled a second after the rest point`);
    break;
   }
  }
  assert.ok(stoppedAt != null, `${strike} m, rate ${rate}: never came to rest`);
  if (process.env.PUTT_SIM) console.log(`${strike} m, rate ${rate}: the frame's step changed by at most ${maxStep.toFixed(3)} m`);
  assert.ok(maxStep < 0.05, `${strike} m, rate ${rate}: a jump of ${maxStep.toFixed(3)} m in a frame's step`);
  // The most the camera moves in 0.1 s. A tap-in eases the whole way in over
  // its short roll, so it is the quickest (0.5 m, simulated: 0.74 m in 0.1 s
  // at the game's speed, 1.14 m at a computer golfer's quick putt); a guard,
  // PLACED at 1.5 m, not a look.
  let most = 0; for (let j = 6; j < trail.length; j++) most = Math.max(most, Math.abs(trail[j] - trail[j - 6]));
  assert.ok(most < 1.5, `${strike} m, rate ${rate}: the camera moved ${most.toFixed(2)} m in 0.1 s`);
  if (process.env.PUTT_SIM) console.log(`${strike} m, rate ${rate}: at most ${most.toFixed(2)} m in 0.1 s; at rest ${stoppedAt.toFixed(2)} s`);
 }
});

// Part 2d's fix: once the eased camera rests, a lip-out that rolls back
// toward it or off to the side must stay in the picture (the look follows a
// ball that has gone back out from its nearest). Measured as the game draws
// it: a perspective camera at the spring-settled eye looking at the pose's
// target (up the world's y), a 53 degree frame at 16:9.
test('the eased putt at rest: a ball rolling away from the cup stays in the picture, the look moving smoothly', () => {
 const deg = 180 / Math.PI, halfV = 26.5, halfH = Math.atan(Math.tan(halfV / deg) * 16 / 9) * deg;
 const sub = (a, b) => [a.x - b.x, a.y - b.y, a.z - b.z], unit = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
 const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
 // A point's angles off the middle of the picture, side and up/down.
 const inFrame = (cam, target, q) => {
  const f = unit(sub(target, cam)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), v = sub(q, cam), z = dot(v, f);
  return z <= 0 ? {side: 180, up: 180} : {side: Math.atan(Math.abs(dot(v, r)) / z) * deg, up: Math.atan(Math.abs(dot(v, u)) / z) * deg};
 };
 const worst = {side: 0, up: 0, step: 0, cupSide: 0, cupUp: 0};
 for (const strike of [5, 1.5]) {
  // Roll up the line to a lip-out 0.1 m short, the camera on the renderer's spring.
  let nearest = strike, stop = null, cam = null;
  const frame = p => {
   nearest = Math.min(nearest, Math.hypot(p.x, p.z));
   const pose = puttChasePose(hole, p, 0, stop, ease(strike, nearest));
   if (pose.stopped && !stop) stop = {...pose.eye};
   const goal = stop || pose.eye, a = 1 - Math.exp(-4 / 60);
   cam = cam ? {x: cam.x + (goal.x - cam.x) * a, y: cam.y + (goal.y - cam.y) * a, z: cam.z + (goal.z - cam.z) * a} : {...goal};
   return pose;
  };
  for (let s = 0; s <= strike - 0.1 + 1e-9; s += 0.02) frame({x: 0, z: -(strike - s), y: 0.021});
  for (let i = 0; i < 600; i++) frame({x: 0, z: -0.1, y: 0.021});
  assert.ok(stop, `${strike} m: the camera never came to rest`);
  const rest = {...cam}, nearestAtRest = nearest;
  // The ball then rolls away, 5 cm at a time, measured from the cup: straight
  // back toward the camera, sideways, and back-and-side. THE ONE THAT CANNOT
  // BE HELD: the 1.5 m putt's camera rests 2.78 m short of the cup, so a ball
  // more than about 2.7 m straight back has rolled under or behind it, and
  // the look never turns down past PUTT_EASE.lookAhead in front of the eye
  // (the picture would turn over); there it is held to 2.75 m, in the frame
  // to 2.85 m and out by 3 m (33 degrees down), only reported (PUTT_SIM).
  for (const [name, dir, reach] of [['back', [0, -1], 3], ['sideways', [1, 0], 4], ['back and side', [Math.SQRT1_2, -Math.SQRT1_2], 3]]) {
   nearest = nearestAtRest; let last = null;
   const held = strike === 1.5 && name === 'back' ? 2.75 : reach;
   for (let d = 0.1; d <= reach + 1e-9; d += 0.05) {
    const p = {x: dir[0] * d, z: dir[1] * d, y: 0.021};
    nearest = Math.min(nearest, Math.hypot(p.x, p.z));
    const pose = puttChasePose(hole, p, 0, stop, ease(strike, nearest));
    assert.deepEqual(pose.eye, stop, 'at rest the eye stays');
    const at = `${strike} m putt, ball ${d.toFixed(2)} m ${name}`, ball = inFrame(rest, pose.target, p);
    // The look is always in front of the eye, never straight down or back.
    assert.ok(pose.target.z - rest.z >= PUTT_EASE.lookAhead - 0.01, `${at}: the look passed under the camera`);
    if (d > held + 1e-9) { if (process.env.PUTT_SIM) console.log(`${at} (not held): ${ball.up.toFixed(1)} up or down`); continue; }
    // Inside 85% of the half-frame: 22.5 degrees up or down, 35 to the side.
    assert.ok(ball.up <= halfV * 0.85 && ball.side <= 35, `${at}: the ball is ${ball.side.toFixed(1)} to the side, ${ball.up.toFixed(1)} up or down`);
    worst.side = Math.max(worst.side, ball.side); worst.up = Math.max(worst.up, ball.up);
    worst.pitch = Math.max(worst.pitch ?? 0, Math.atan2(rest.y - pose.target.y, Math.hypot(pose.target.x - rest.x, pose.target.z - rest.z)) * deg);
    if (Math.hypot(p.x, p.z) <= 1.5) {
     const cup = inFrame(rest, pose.target, {x: 0, y: 0, z: 0});
     assert.ok(cup.up < halfV && cup.side < halfH, `${at}: the cup left the picture (${cup.side.toFixed(1)}, ${cup.up.toFixed(1)})`);
     worst.cupSide = Math.max(worst.cupSide, cup.side); worst.cupUp = Math.max(worst.cupUp, cup.up);
    }
    const look = unit(sub(pose.target, rest));
    if (last) {
     const turn = Math.acos(Math.min(1, dot(look, last))) * deg;
     assert.ok(turn <= 2, `${at}: the look jumped ${turn.toFixed(2)} degrees for 5 cm`);
     worst.step = Math.max(worst.step, turn);
    }
    last = look;
   }
  }
 }
 // On a hole turned and moved in the world (routing.js's toWorld/toLocal),
 // where the resting eye is a WORLD point: the look is the flat hole's, turned.
 const r = 2.1, c = Math.cos(r), s = Math.sin(r), o = {x: 140, z: -75};
 const turned = {...hole, toWorld: p => ({x: o.x + p.x * c + p.z * s, y: p.y, z: o.z - p.x * s + p.z * c}), toLocal: p => { const x = p.x - o.x, z = p.z - o.z; return {x: x * c - z * s, z: x * s + z * c, y: p.y}; }};
 const flatStop = puttChasePose(hole, {x: 0, z: -0.3, y: 0.021}, 0, null, ease(5, 0.3)).eye;
 for (let d = 0.1; d <= 3 + 1e-9; d += 0.25) for (const p of [{x: 0, z: -d, y: 0.021}, {x: d, z: 0, y: 0.021}]) {
  const a = puttChasePose(hole, p, 0, flatStop, ease(5, 0.1)).target, b = turned.toLocal(puttChasePose(turned, p, 0, turned.toWorld(flatStop), ease(5, 0.1)).target);
  assert.ok(near(a.x, b.x, 1e-6) && near(a.z, b.z, 1e-6), `turned hole, ball at ${p.x.toFixed(2)}, ${p.z.toFixed(2)}: the look differs`);
 }
 if (process.env.PUTT_SIM) console.log(`rolling away at rest: ball at most ${worst.side.toFixed(1)} to the side (of ${halfH.toFixed(1)}), ${worst.up.toFixed(1)} up or down (of ${halfV}); cup within 1.5 m at most ${worst.cupSide.toFixed(1)}, ${worst.cupUp.toFixed(1)}; the look's largest step ${worst.step.toFixed(2)} degrees for 5 cm; the look at most ${worst.pitch.toFixed(1)} degrees down`);
});

test('the shot camera is a camera setting: follow by default, television kept', () => {
 assert.equal(DEFAULT_CAMERA.shotCamera, 'follow');
 assert.equal(validateCamera({shotCamera: 'tv'}).shotCamera, 'tv');
 assert.equal(validateCamera({shotCamera: 'drone'}).shotCamera, 'follow');
 assert.equal(validateCamera({}).shotCamera, 'follow', 'a camera saved before the setting follows the flight');
});
