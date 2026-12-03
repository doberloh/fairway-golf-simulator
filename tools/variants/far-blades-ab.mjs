// The course-wide blades on 0.9.24 against the carpet build (PERF-SEASIDE
// study, 30 November 2026). For tools/frame-variants.mjs; `v` is the
// renderer. Found by shape, so the same variants run on both builds: an
// instanced mesh of the nine-vertex blade with more than 20,000 places.
const FIND = `const far = []; v.scene.traverse(o => { if (o.isInstancedMesh && o.geometry.attributes.position.count === 9 && o.instanceMatrix.count > 20000) far.push(o); }); window.__farCount = far.length;`;
export const variants = [
 {name: 'no far blades', apply: `${FIND} v._fb = far.map(o => [o.material, o.material.visible]); for (const [m] of v._fb) m.visible = false;`,
  undo: `for (const [m, was] of v._fb) m.visible = was;`},
 {name: 'far blades half width', apply: `${FIND} v._fw = far.map(o => o.geometry); for (const g of new Set(v._fw)) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * .5); p.setZ(i, p.getZ(i) * .5); } p.needsUpdate = true; }`,
  undo: `for (const g of new Set(v._fw)) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * 2); p.setZ(i, p.getZ(i) * 2); } p.needsUpdate = true; }`},
 {name: 'far blades take no shadow', apply: `${FIND} v._fs = far.filter(o => o.receiveShadow); for (const o of v._fs) { o.receiveShadow = false; o.material.needsUpdate = true; }`,
  undo: `for (const o of v._fs) { o.receiveShadow = true; o.material.needsUpdate = true; }`},
];
