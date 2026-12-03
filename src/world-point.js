// THE WORLD POINT OF AN INSTANCED VERTEX, ONCE (Fairway 1.0, the carpet's
// performance pass, 1 December 2026; docs/studies/fairway-1-0/PERF-PLAN.md,
// the coordinator's item 4). The haze (mist.js) and the cloud shadows
// (cloud-shadows.js) each write where a vertex stands in the world, at
// <fog_vertex>, on every lit material. They wrote it as
// `modelMatrix*instanceMatrix*vec4(transformed,1.)`, which GLSL evaluates left
// to right: a 4x4 by 4x4 product (64 multiply-adds) and then the vector, on
// every vertex of every instanced plant, twice on High and Ultra. Written as
// two matrix-vector products it is 32, the same point (to the float rounding
// of the order of the sums), the order three's own worldpos_vertex uses.
// Three's own `worldPosition` is not reused: it is declared only under
// three's conditions and only in the materials that include worldpos_vertex,
// and a hook that named it where it is missing would fail to compile.
// WORLD_POINT_ONCE false is the text before. Pure: no three.js.
export const WORLD_POINT_ONCE = true;
// THE HAZE AND THE CLOUDS' SHADOW AT A BLADE'S CORNERS (the coordinator's item
// 3, for measuring; OFF). On a material that asks (`userData.hazeAtVertex`:
// the carpet's, vegetation.js makeCarpet, while this is true) mist.js works
// its haze out at each vertex -- the haze is affine in the colour it is laid
// on, so two numbers carry it: `vMistK` times the colour plus `vMistC` -- and
// cloud-shadows.js the cloud's shade there, and the fragment only applies
// them. Both change over metres, a blade over centimetres: the picture
// should not show it, which is what is to be measured. PLACED: off.
export const CARPET_HAZE_AT_VERTEX = false;
export const INSTANCED_WORLD_POINT = WORLD_POINT_ONCE ? '(modelMatrix*(instanceMatrix*vec4(transformed,1.))).xyz' : '(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz';
