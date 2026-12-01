// WHERE THE SHOT MEETS A TREE (Fairway 1.0, 30 November 2026; flight-trees.js
// says which tree and where): a ring at that point, facing the camera.
//
// One mesh, one draw, drawn only while there is something to show. White
// with a dark edge either side (PLACED): neither the aim line's orange nor any
// one hue, so it reads for colour-blind players and against sky, leaves and
// grass alike. Depth test off and drawn after the aim line, so a tree --
// see-through or solid -- never hides it. A trunk (the ball will probably stop)
// is the ring whole; a crown (the ball passes through leaves) is the same ring
// at a smaller size and half see-through (PLACED), a quiet note.
//
// The same size on screen at any distance (PLACED: its outer radius 2.4% of
// the distance to the camera -- about 22 pixels on a 900-pixel picture at the
// play camera's 53 degrees, the size of the aim ring 45 m out).
//
// renderer.js adds `object` to the scene, warms it with the rest (`warm`) and
// passes `set` on as view.setTreeWay (phase T2b); until then main.js's call
// is inert.
import * as T from 'three';

export const TREE_WAY_LOOK = Object.freeze({
 size: .024,                 // outer radius over the distance to the camera
 crown: {scale: .75, opacity: .55},
 light: '#ffffff', dark: '#14161a',
 // Radii as shares of the outer: dark edge, white band, dark edge.
 bands: [[.62, .72, 'dark'], [.72, .9, 'light'], [.9, 1, 'dark']],
});

// A flat ring in the x-y plane, facing +z, of the bands above, with colours
// per vertex: one geometry, so one draw.
function ringGeometry(segments = 48) {
 const pos = [], col = [], index = [], c = {light: new T.Color(TREE_WAY_LOOK.light), dark: new T.Color(TREE_WAY_LOOK.dark)};
 for (const [r0, r1, tone] of TREE_WAY_LOOK.bands) {
  const base = pos.length / 3, k = c[tone];
  for (let i = 0; i <= segments; i++) {
   const a = i / segments * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
   pos.push(x * r0, y * r0, 0, x * r1, y * r1, 0);
   col.push(k.r, k.g, k.b, k.r, k.g, k.b);
   if (i < segments) { const v = base + i * 2; index.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); }
  }
 }
 const g = new T.BufferGeometry();
 g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
 g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
 g.setIndex(index);
 return g;
}

// `shownWith`: the aim line. The ring is a note on the line, so while the line
// is hidden (a computer golfer's turn, a drop, the studio, a ball in the air)
// it draws nothing either -- folded to a point, as a ring cannot cancel its
// own draw once three has begun it.
// THE AIM LINE DIMMED PAST THE TREE: how many of a line's points (flat x, y, z
// triples, from the ball) are drawn bright -- up to and including the first
// past `along` metres over the ground -- the rest drawn dimmed from the last
// bright one on, so the two meet. `count` when there is nothing to dim.
export function aimSplit(flat, count, along) {
 if (typeof along !== 'number' || !(along >= 0) || count < 2) return count;
 let flown = 0;
 for (let i = 1; i < count; i++) {
  flown += Math.hypot(flat[i * 3] - flat[i * 3 - 3], flat[i * 3 + 2] - flat[i * 3 - 1]);
  if (flown >= along) return i + 1 < count ? i + 1 : count;
 }
 return count;
}
// The dimmed part's opacity, against the line's .95. PLACED.
export const AIM_PAST_OPACITY = .3;

export function makeTreeWay(shownWith = null) {
 const material = new T.MeshBasicMaterial({vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, fog: false, toneMapped: false});
 const object = new T.Mesh(ringGeometry(), material);
 object.name = 'tree in the way';
 object.renderOrder = 6;           // after the aim ring (5)
 object.frustumCulled = false;
 object.visible = false;
 object.userData = {noCull: true, noSunMask: true};
 let scale = 1, along = null;
 // Faces the camera and keeps its size on screen, set just before it is drawn
 // (three takes the model-view matrix after this).
 object.onBeforeRender = (renderer, scene, camera) => {
  object.quaternion.copy(camera.quaternion);
  object.scale.setScalar(shownWith && !shownWith.visible ? 1e-6 : Math.max(.2, object.position.distanceTo(camera.position) * TREE_WAY_LOOK.size * scale));
  object.updateMatrixWorld();
 };
 return {
  object,
  // Shown for a shader compile behind the loading screen (renderer.js
  // `asDrawn`), then put back: three's compile skips a hidden object, and a
  // program first built in play stalls a frame.
  warm(fn) { const was = object.visible; object.visible = true; try { return fn(); } finally { object.visible = was; } },
  // `hit`: flight-trees.js's verdict as shown, its `at` in the hole's frame;
  // `frame`: what turns that frame into the world (the hole: `toWorld`).
  // Null hides it.
  // The aim line's bright points for this verdict (aimSplit).
  split(flat, count) { return aimSplit(flat, count, along); },
  set(hit, frame) {
   const at = hit?.at;
   along = at && frame?.toWorld ? hit.along : null;
   if (!at || !frame?.toWorld) { object.visible = false; return; }
   const w = frame.toWorld({x: at.x, z: at.z}), crown = hit.kind === 'crown';
   object.position.set(w.x, at.y, w.z);
   scale = crown ? TREE_WAY_LOOK.crown.scale : 1;
   material.opacity = crown ? TREE_WAY_LOOK.crown.opacity : 1;
   object.visible = true;
  },
 };
}
