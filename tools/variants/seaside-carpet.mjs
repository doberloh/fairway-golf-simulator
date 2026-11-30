// What each part of the carpet costs on Seaside Ultra (the PERF-SEASIDE study,
// 30 November 2026). For tools/frame-variants.mjs; `v` is the renderer. Each
// hides one part by its material (material.visible false: three skips the
// draw, its shadow pass and its program), found by its program key, so a tile
// built while measuring is hidden too.
const byKey = (tag, test) => ({
 apply: `v._hid = []; const seen = new Set(); v.scene.traverse(o => { const m = o.material; if (!m || Array.isArray(m) || seen.has(m)) return; seen.add(m); const k = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; if (${test}) { v._hid.push([m, m.visible]); m.visible = false; } }); (v.lazyMaterials || []).forEach(m => { if (seen.has(m)) return; seen.add(m); const k = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; if (${test}) { v._hid.push([m, m.visible]); m.visible = false; } }); window.__hidCount = v._hid.length;`,
 undo: `for (const [m, was] of v._hid) m.visible = was; v._hid = [];`,
});
const shadowOff = test => ({
 apply: `v._rs = []; v.scene.traverse(o => { const m = o.material; if (!m || Array.isArray(m)) return; const k = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; if (${test} && o.receiveShadow) { v._rs.push(o); o.receiveShadow = false; m.needsUpdate = true; } });`,
 undo: `for (const o of v._rs) { o.receiveShadow = true; o.material.needsUpdate = true; } v._rs = [];`,
});
export const variants = [
 {name: 'no carpet patches', ...byKey('carpet', `k.includes('-carpet-')`)},
 {name: 'no colonies', ...byKey('colony', `k.includes('-colony')`)},
 {name: 'no far blades', ...byKey('far', `k.includes('-sinkwithin')`)},
 {name: 'no heath cushions or ferns', ...byKey('heath', `k.includes('-fade-') && k.includes('-focus-')`)},
 {name: 'no far heath domes', ...byKey('dome', `k.includes('-farheath')`)},
 {name: 'carpet patches take no shadow', ...shadowOff(`k.includes('-carpet-')`)},
 {name: 'colonies take no shadow', ...shadowOff(`k.includes('-colony')`)},
];
