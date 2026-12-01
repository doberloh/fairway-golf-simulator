// WHERE A PLAYER MEETS NATIVE GROUND (Fairway 1.0, 30 November 2026; the
// owner, of the Pacific Northwest's native stills: "it looks like the pictures
// are also off of the playable landscape"). The old capture spot was the
// nearest native ground to hole 1's pin at any bearing; on seed overhaul the
// Northwest's lay 5 m past the property line, where surface() still answers
// 'native' (the landform's field runs to the ground grid's edge) but the
// carpet grows nothing (vegetation.js carpetTile), so the stills showed bare
// paint in the surround's forest (docs/studies/fairway-1-0/PACNW-NATIVE.md,
// local).
//
// `nativeSpot(world)` is pure and self-contained -- it reads only the world
// (surface, holes, trees, halfX, halfZ) and refers to nothing outside its own
// body -- so a capture script can hand its source to the page
// (`new Function('return ' + nativeSpot.toString())()`) and Node can call it
// on a generateWorld world. The rule:
//  - inside the property by `inset` metres;
//  - native ground at the spot and at eight points `ring` metres round it;
//  - a fairway in sight: walking from the spot toward the nearest point of a
//    hole's centre line, fairway is met within `sight` metres, and no tree
//    taller than 3 m stands on that line within `screen` of its crown radius
//    (a tree whose crown covers the spot is over it, not in the way);
//  - nearest a hole's centre line;
//  - IN THE OPEN BY PREFERENCE: the nearest spot with no tree crown within
//    `clear` metres and no stand tree's trunk within `standGap` metres; when
//    there is none, the nearest passing spot under the trees (the Northwest's
//    native grass grows under clumps of trees in its rough, the owner's wish),
//    marked `open: false`.
// Nothing passing: {found: false, reason}. Never a spot off the course.
// Every number PLACED.
export const NATIVE_SPOT = {inset: 10, ring: 8, sight: 160, screen: .5, clear: 2, standGap: 12, step: 3};

export function nativeSpot(w, o = {inset: 10, ring: 8, sight: 160, screen: .5, clear: 2, standGap: 12, step: 3}) {
 const B = 40, pts = new Map(), key = (i, j) => i + ',' + j;
 for (const h of w.holes) {
  if (h.range) continue;
  for (let z = 0; z <= h.length; z += 2) { const p = h.toWorld({x: h.center(z), z}); const k = key(Math.floor(p.x / B), Math.floor(p.z / B)); if (!pts.has(k)) pts.set(k, []); pts.get(k).push({x: p.x, z: p.z, hole: h.hole}); }
 }
 const centre = (x, z) => {
  const i = Math.floor(x / B), j = Math.floor(z / B); let best = Infinity, bp = null;
  for (let r = 0; r < 40; r++) {
   for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; for (const p of pts.get(key(i + di, j + dj)) || []) { const d = Math.hypot(p.x - x, p.z - z); if (d < best) { best = d; bp = p; } } }
   if (bp && best <= r * B) break;
  }
  return {d: best, p: bp};
 };
 const T = 12, trees = new Map();
 for (const t of w.trees) { const k = key(Math.floor(t.x / T), Math.floor(t.z / T)); if (!trees.has(k)) trees.set(k, []); trees.get(k).push(t); }
 const near = (x, z, reach, f) => { const n = Math.ceil(reach / T) + 1, i = Math.floor(x / T), j = Math.floor(z / T); for (let dj = -n; dj <= n; dj++) for (let di = -n; di <= n; di++) for (const t of trees.get(key(i + di, j + dj)) || []) if (f(t)) return t; return null; };
 const inside = (x, z) => Math.abs(x) <= w.halfX - o.inset && Math.abs(z) <= w.halfZ - o.inset;
 const native = (x, z) => { if (w.surface(x, z) !== 'native') return false; for (let k = 0; k < 8; k++) if (w.surface(x + Math.cos(k * Math.PI / 4) * o.ring, z + Math.sin(k * Math.PI / 4) * o.ring) !== 'native') return false; return true; };
 const over = (t, x, z, pad = 0) => Math.hypot(t.x - x, t.z - z) < (t.r || 0) + pad;
 const open = (x, z) => !near(x, z, 20, t => over(t, x, z, o.clear)) && !near(x, z, o.standGap, t => t.stand && t.h > 3 && Math.hypot(t.x - x, t.z - z) < o.standGap);
 // Fairway along the line toward the centre line, and no tall tree screening it.
 const sight = (s) => {
  const L = Math.hypot(s.p.x - s.x, s.p.z - s.z) || 1, ux = (s.p.x - s.x) / L, uz = (s.p.z - s.z) / L;
  let fw = null; for (let a = 0; a <= Math.min(o.sight, L + 20); a += 2) { const x = s.x + ux * a, z = s.z + uz * a; if (w.surface(x, z) === 'fairway') { fw = {x, z, d: a}; break; } }
  if (!fw) return null;
  for (let a = 0; a <= fw.d; a += T) { const x = s.x + ux * a, z = s.z + uz * a;
   const t = near(x, z, 20, t => { if (t.h <= 3 || over(t, s.x, s.z)) return false; const px = t.x - s.x, pz = t.z - s.z, al = px * ux + pz * uz; return al >= 0 && al <= fw.d && Math.abs(px * uz - pz * ux) < (t.r || 0) * o.screen; });
   if (t) return null; }
  return fw;
 };
 const cands = [];
 let native0 = 0;
 for (let z = -w.halfZ + o.inset; z <= w.halfZ - o.inset; z += o.step) for (let x = -w.halfX + o.inset; x <= w.halfX - o.inset; x += o.step)
  if (w.surface(x, z) === 'native') { native0++; const c = centre(x, z); cands.push({x, z, d: c.d, p: c.p}); }
 cands.sort((a, b) => a.d - b.d);
 let shaded = null, ringed = 0;
 for (const s of cands) {
  if (!inside(s.x, s.z) || !native(s.x, s.z)) continue;
  ringed++;
  const isOpen = open(s.x, s.z);
  if (!isOpen && shaded) continue;
  const fw = sight(s);
  if (!fw) continue;
  const out = {found: true, x: s.x, z: s.z, open: isOpen, hole: s.p.hole, fromCentre: +s.d.toFixed(1), fromEdge: +Math.min(w.halfX - Math.abs(s.x), w.halfZ - Math.abs(s.z)).toFixed(1), aim: {x: fw.x, z: fw.z, d: fw.d}};
  if (isOpen) return out;
  shaded ??= out;
 }
 if (shaded) return shaded;
 return {found: false, reason: !native0 ? 'no native ground inside the property' : !ringed ? `native ground inside the property (${native0} samples) but none with ${o.ring} m of it all round` : `native ground with ${o.ring} m all round, but no fairway in sight within ${o.sight} m of it`};
}
