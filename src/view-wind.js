// THE SCENE'S WIND (piece 2, step C6 item 2, 5 December 2026;
// docs/studies/fairway-1-0/p2-controls/PLAN.md section 3, local).
//
// The wind leaves the course and becomes the round's: its strength a play
// setting in four levels, its bearing drawn fresh each round. So the scene can
// no longer read it from the world it was built for -- one built world serves
// rounds of any wind. The view holds the round's wind (`view.wind`, set by ONE
// method, renderer.js `setWind`), and every reader in the renderer goes
// through `windOf`: the view's wind when it was set, else the world's settings
// as before, so a game that never calls `setWind` draws exactly what it did.
//
// Pure: numbers in, numbers out, no three.js, so each formula has a Node test.
// Every formula but the flag's is the one the renderer already used, moved
// here unchanged (tests/view-wind.test.mjs pins them).

// THE ONE FALLBACK. `set` the view's wind ({wind, windDirection}) or null;
// `settings` the world's. mph and compass degrees (the bearing it blows TOWARD).
export function windOf(set, settings) {
 const from = set ?? settings ?? {};
 return {wind: Number.isFinite(from.wind) ? from.wind : (+from.wind || 0), windDirection: Number.isFinite(from.windDirection) ? from.windDirection : (+from.windDirection || 0)};
}
// Whether two winds are the same (null is "never set").
export const sameWind = (a, b) => a === b || !!a && !!b && a.wind === b.wind && a.windDirection === b.windDirection;
// A wind as the view keeps it: two finite numbers, or null.
export function cleanWind(w) {
 if (!w || typeof w !== 'object') return null;
 const wind = Math.max(0, +w.wind || 0), windDirection = (((+w.windDirection || 0) % 360) + 360) % 360;
 return {wind, windDirection};
}

// THE SWAY'S BREEZE: .55 + .07 a mph, the uniform every swaying material
// shares. The grass reads it as it always has (at No wind .55: the grass still
// breathes, as it did before this step); everything else (textures.js
// windMaterial `body`) reads its LEVEL from it, (breeze - .55) / 1.12, which
// is exactly 0 at No wind: no tree, shrub, flower or fern moves at all.
export const breezeOf = mph => .55 + (mph || 0) * .07;

// THE BODY'S SWAY (5 December 2026; the owner, after playing it on Desert
// Resort and Seaside Links at 4 and 8 to 11 mph: "The trees are not moving
// enough IMO."). The lean windMaterial `body` already draws (textures.js:
// .85% of the height x level^1.5, more in a gust) is kept as it was; on top
// of it every tree, shrub, palm, flower, fern and heath swings back and forth
// as one body, foot still, at its own period (3 H^-0.75 a second and a
// second sine 1.618 times it), by
//   height x strength x K x sqrt(level) x (calm + (1 - calm) x gust)
// along the wind, and `cross` of that across it. level = mph / 16, capped at
// 1. On a 15 m broadleaf (strength 1), peak to peak, between gusts to in a
// full gust, the sway alone: Light (4 mph) 11 to 22 cm, Medium (10) 18 to
// 36 cm, Strong (16) 22 to 45 cm; at Strong the lean and the sway together
// peak at about 3.7% of the height at the top of the trunk. A conifer is .7
// of that (vegetation.js `sway`). Nothing at No wind: sqrt(0) is 0.
// PLACED: K (the coordinator chose .015 over the .01 first proposed, "a
// little bolder"), the calm floor and the crosswind share.
export const BODY_SWAY = {k: .015, calm: .5, cross: .4};
// The uniform's three numbers for a wind in mph: [K x sqrt(level), the calm
// floor, the crosswind share / 2] -- halved because the shader multiplies it
// by (s1 - s2), which swings twice as far as the along-wind (.62 s1 + .38 s2).
// The square root is taken here, once a frame, so the shader has none.
export const bodySwayOf = (mph, b = BODY_SWAY) => {
 const w = Math.min(1, Math.max(0, (mph || 0) / 16));
 return [b.k * Math.sqrt(w), b.calm, b.cross / 2];
};
// The wind's heading as a unit vector (x east, z north): windVec.
export const windVecOf = deg => { const a = (deg || 0) * Math.PI / 180; return [Math.sin(a), Math.cos(a)]; };

// THE STILL WATER: the cat's paws' strength (0.35 calm to 1 at 12 mph), their
// speed (the wind's own, at least 1 m/s, on the water's clock), and the
// mirror's ripple (0 calm to 1 at 15 mph).
export const pawKOf = mph => .35 + .65 * Math.min(1, (mph || 0) / 12);
export const pawDriftOf = (mph, waterSpeed) => Math.max(1, (mph || 0) * .447) / waterSpeed;
export const mirrorWindOf = mph => Math.min(1, (mph || 0) / 15);

// THE SHORE'S LEE (the far-landscape goal's waves, round 8): wavelets land on
// the bank the wind blows onto; the bank it blows off lies calm. Per outline
// point (and the closing copy of the first), how squarely the bank faces
// downwind, scaled by how hard it blows, twice (the strip's two rows).
// `points` [{x, y}] with y = -z, `inward` the winding's sign. The renderer's
// own loop, unchanged.
export function shoreLee(points, inward, wind, windDirection) {
 const n = points.length, wa = (windDirection || 0) * Math.PI / 180, wx = Math.sin(wa), wz = Math.cos(wa), wk = Math.min(1, (wind || 0) / 12), lee = new Float32Array((n + 1) * 2);
 for (let i = 0; i <= n; i++) {
  const a = points[(i - 1 + n) % n], b = points[(i + 1) % n];
  let tx = b.x - a.x, ty = b.y - a.y; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
  const face = (ty * inward) * wx + (tx * inward) * wz, windward = .5 + .5 * face * wk;
  lee[i * 2] = windward; lee[i * 2 + 1] = windward;
 }
 return lee;
}

// THE FLAG (changed here, PLACED). Before: a ripple of .12 + .016 a mph at
// 1.6 + .13 a mph radians a second, so the cloth rippled at No wind and, at
// 16 mph, its tip swung 18 cm on a 48 cm cloth. Now, at the four strengths:
// - No wind (0): no ripple; the cloth hangs, turned down 69 degrees about the
//   top of its hoist (a stiff cloth cannot drape; this is the cartoon of it).
// - Light (4): a ripple of 8 cm (tip 4 cm) at 3.4 rad/s (0.54 a second), the
//   cloth out but sagging 3 degrees.
// - Medium (10): 20 cm (tip 10 cm) at 5.5 rad/s (0.88 a second), straight out.
// - Strong (16): 25 cm, capped (tip 12 cm), at 7.6 rad/s (1.2 a second).
// `amp` multiplies (x + .24) along the cloth, as before; `droop` in radians.
export function flagMotion(mph) {
 const w = Math.max(0, mph || 0), sag = Math.max(0, 1 - w / 5);
 return {speed: 2 + .35 * w, amp: Math.min(.25, .02 * w), droop: 1.2 * sag * sag};
}
