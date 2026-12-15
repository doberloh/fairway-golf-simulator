// Where the land-first Badlands' whole-course view goes on the Phone tier
// (piece 6, part 1's closing frame job, 9 December 2026: 0.42 ms before piece
// 6, 1.13 ms at generator 130, level on Medium and above). For
// tools/frame-variants.mjs; `v` is the renderer. Each is a price, not a change.
//
//   node tools/capture/build-hooked.mjs
//   node tools/frame-variants.mjs --goal p6-badlands-phone --tier phone --biome badlands
//     --seed FAIRWAY --holes 9 --spots overview,tee1 --repeat 3 --variants tools/variants/p6-badlands-phone.mjs
export const variants = [
 // Phone draws the course's ground from four painted pictures; a repaint runs the full program.
 {name: 'no repaints of the ground pictures', apply: 'v._bl = v.groundBake.last; v.groundBake.last = 1e15;', undo: 'v.groundBake.last = v._bl;'},
 // The far ground is drawn with the ground's full program on every tier; this skips its
 // painting of the ring's floor and faces (ground.js, GROUND_NO_LAYERS), and nothing else on
 // Phone, where the course's own ground comes from the pictures.
 {name: 'far ground unpainted', apply: 'v._gd = v.terrain.material.defines; v.terrain.material.defines = {...v._gd, GROUND_NO_LAYERS: 1}; v.terrain.material.needsUpdate = true;', undo: 'v.terrain.material.defines = v._gd; v.terrain.material.needsUpdate = true;'},
 {name: 'far ground hidden', apply: 'v.landscape.visible = false;', undo: 'v.landscape.visible = true;'},
 {name: 'ground pictures off (the full program everywhere)', apply: 'v.setGroundBake(false);', undo: 'v.setGroundBake(true);'},
 {name: 'no ground drawn', apply: 'v.groundLod.group.visible = false;', undo: 'v.groundLod.group.visible = true;'},
 {name: 'ground casts no shadow', apply: 'v.terrain.castShadow = false;', undo: 'v.terrain.castShadow = true;'},
 {name: 'no shadow maps at all', apply: 'v._sm = v.renderer.shadowMap.autoUpdate; v.renderer.shadowMap.autoUpdate = false;', undo: 'v.renderer.shadowMap.autoUpdate = v._sm;'},
];
