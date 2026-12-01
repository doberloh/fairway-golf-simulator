// A DARK POINT LIGHT COSTS NOTHING (Fairway 1.0, the carpet's performance pass,
// 1 December 2026; the coordinator's item 2). The ball's glow light
// (renderer.js `ballLight`) stays in the scene at intensity 0 by day, so it is
// built into every lit program -- hiding it would change three's light count,
// which is part of every program's key, and the next dusk would rebuild the
// whole scene's programs mid-round. While dark it still ran, on every pixel of
// every lit material, its distance, its falloff and (toon) a gradient-map
// read, to add nothing. Now each point light's work is skipped on a pixel
// while its colour (three's `color x intensity` uniform) is black: the same
// programs, the same defines and light counts, and when the light is lit the
// same lines in the same order.
// The skip is written into three's `lights_fragment_begin` chunk text, which
// every lit built-in material includes -- the stock chunk, and CSM's own
// (three/addons CSMShader), which CSM puts in its place whenever it is built,
// so renderer.js applies this again after each `new CSM`. Pure text; no three.
// POINT_LIGHT_SKIP false is the build before.
export const POINT_LIGHT_SKIP = true;
const MARK = '/* fairway: a dark point light is skipped */';
const BLOCK = '#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )';
const OPEN = 'pointLight = pointLights[ i ];';
const END = '#pragma unroll_loop_end';
// The chunk's text with the point lights' loop body behind the test; throws
// where the chunk is not the shape it was written against (three renamed or
// moved something), so a test fails rather than the skip silently not being there.
export function skipDarkPointLights(text) {
 if (!POINT_LIGHT_SKIP || text.includes(MARK)) return text;
 const start = text.indexOf(BLOCK), end = start < 0 ? -1 : text.indexOf(END, start);
 if (start < 0 || end < 0) throw new Error('Fairway: the point lights\' loop not found in lights_fragment_begin');
 const seg = text.slice(start, end), open = seg.indexOf(OPEN), close = seg.lastIndexOf('}');
 if (open < 0 || close < open) throw new Error('Fairway: the point light\'s loop body not found in lights_fragment_begin');
 // The loop's own closing brace stays the last before `unroll_loop_end` (three's
 // unrollLoops finds the body by it); the test's brace goes just before it.
 const body = seg.slice(0, close).replace(OPEN, `${OPEN}\n\t\tif ( any( greaterThan( pointLight.color, vec3( 0.0 ) ) ) ) { ${MARK}`);
 return text.slice(0, start) + body + '\t\t}\n\t' + seg.slice(close) + text.slice(end);
}
// Applied to three's ShaderChunk (the object, passed in): idempotent.
export function applyPointLightSkip(chunks) {
 chunks.lights_fragment_begin = skipDarkPointLights(chunks.lights_fragment_begin);
}
