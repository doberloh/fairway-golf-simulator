// FAR SHADOWS SOFTEN, NEAR ONES STAY CRISP (piece 2 of the 1.0 work, step B4;
// docs/studies/fairway-1-0/p2-far-shadows/PLAN.md, local).
//
// High and Ultra only: the tiers with cascaded shadow maps (CSM, the
// material define USE_CSM). The ground's program only: trees, the grass
// carpet, models and water keep today's shadows. Three parts, each a module
// constant fixed for the build (a GLSL define flipped at run time would
// recompile the ground, the 2.5 s trap in ground.js):
//
// FAR_SHADOW_EASE (true since 4 December 2026, at strength A, the owner's
// pick from the sheets on the work page at 2:01 pm: "A: far shadows fade to
// half strength by 600 m"; barely visible in the pictures and no saving of
// its own, the step's saving is the one tap's): the sun's cast shadow on the
// ground eases with the straight-line distance from the camera, and fades
// out over the last 20% of the cascades' reach, so the hard line where the
// far cascade stops (2.5 km High, 3.5 km Ultra) goes. Near shadows are
// untouched: the nearest cascade (to 100 m of view depth) carries no ease at
// all, and past it the strength is exactly today's up to the ease's start.
//
// FAR_CASCADE_ONE_TAP (true since 4 December 2026; false is the build
// before): measured level from a tee and 0.6 to 2.4% less card work from
// 250 m up (RESEARCH.md *Step B4*); not visible to the eye in the pictures.
// The middle and far cascades
// read the shadow with one hardware compare tap (a 2x2 bilinear compare)
// instead of three's five; the nearest keeps three's own call. ONE_TAP_FROM
// is the first cascade that takes one tap: 1 (both far cascades, the plan's)
// or 2 (only past 500 m: the fallback if the 100 m seam shows).
//
// STEEP_FACE_FADE (true since 9 December 2026, piece 6; the Badlands'
// striped formation faces): on steep ground the middle and far cascades'
// sun shadow fades out, so such a face
// reads the toon ramp alone (the look of the capture with the terrain's own
// shadow off, p6-hatch-terrainoff). The terrain shadows itself there: three
// draws the BACK faces of a FrontSide material into the map, and in the
// middle (0.17 m a texel on Ultra) and far (1.16 m) maps no constant bias
// holds a face nearly parallel to the light (p6-hatch-bias, -n0, -big:
// raised biases kept the hatching). A fade on the sun's angle alone was
// tried and left most of it (p6-shadowfix-v2, edges -0.15 to 0): the
// striped faces are mostly turned TO the sun at a grazing angle. So the
// gate is the slope, from the ground's own world normal: STEEP_EDGES on its
// upright part, no cascade shadow at or below the first, whole at and above
// the second. Ground flatter than the second edge (about 32 degrees), where
// the tree shadows lie, keeps exactly its shadow at any sun height and from
// any side (the factor has no sun in it). What is given up:
// a formation's shadow cast onto another steep face past 100 m. The nearest
// cascade keeps three's line verbatim.
//
// With all three false (the build before) nothing here reaches any program, and the ground's text is
// the build before's to the character. With any on, a program without
// USE_CSM (Phone, Low, Medium; and every program after a change from High to
// Low) is still the build before's: ground.js asks `farShadowsIn(defines)`.
// The floodlights' spot shadows are never touched: three's getShadow and the
// spot lights' line stay exactly as three wrote them.
//
// Pure: numbers and GLSL text, no three.js, no DOM. ground.js splices the
// text; renderer.js writes the uniform each frame from `farShadowFrame`.

export const FAR_SHADOW_EASE = true;
export const FAR_CASCADE_ONE_TAP = true;
export const ONE_TAP_FROM = 1;
export const STEEP_FACE_FADE = true;
// The fade's edges (PLACED, tuned by pictures on the Badlands, 9 December
// 2026), on the upright part of the ground's unit normal (1 flat, 0 a
// wall): .85 is about 32 degrees of slope, .6 about 53.
export const STEEP_EDGES = Object.freeze([.6, .85]);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// THE STRENGTHS, all PLACED (chosen by the plan, not measured or published).
// `start` the distance in metres to which the shadow is whole, `end` where it
// reaches `keep` of its strength (held from there), `reach` 1 when the fade
// over the last 20% of the cascades' reach is on. `off` is the build before's
// look, for a capture's twin from the same build: keep 1 and no reach fade
// give exactly 1 at every distance (no branch needed in the shader).
export const FAR_SHADOW = Object.freeze({
 off: Object.freeze({start: 120, end: 600, keep: 1, reach: 0}),
 A: Object.freeze({start: 120, end: 600, keep: .5, reach: 1}),
 B: Object.freeze({start: 200, end: 800, keep: .7, reach: 1}),
});
// The one line choosing (as greens-lit.js GREEN_LIGHT_PICK). A capture build
// sets the renderer's `farShadowPick` to another key to show it.
export const FAR_SHADOW_PICK = 'A';
export const farShadowOf = pick => FAR_SHADOW[pick] ?? FAR_SHADOW[FAR_SHADOW_PICK];

// THE REACH FADE: from REACH_FADE of the cascades' reach to its end (PLACED:
// the last 20%, the plan's figure). Worked on CSM's own `linearDepth` (view
// depth over shadowFar - cameraNear, CSMShader.js), the very value CSM cuts
// its last cascade with, so the fade reaches 0 exactly at the cut.
export const REACH_FADE = .8;
// THE EASE MOVES OUT WITH THE CAMERA'S HEIGHT (PLACED: 4 x the eye's height
// above the ground under it): from above the game keeps its far shadows
// ("the game wins from above; keep it", the piece 2 plan's check). The start
// and the end move together, so the start is always below the end.
export const EYE_LIFT = 4;

// ---- The curves (what the shader works, in JavaScript for the tests) ----

// The share of the shadow's strength kept at `dist` metres from the camera.
export const easeKeep = (dist, s = farShadowOf()) => 1 - (1 - s.keep) * smoothstep(s.start, s.end, dist);
// The share kept at `depth`, CSM's linearDepth (0 at the camera, 1 at the cut).
export const reachKeep = (depth, s = farShadowOf()) => 1 - s.reach * smoothstep(REACH_FADE, 1, depth);
// How far the start and end move out for an eye `eye` metres above the ground.
export const liftFor = (eye, s = farShadowOf()) => Math.max(0, EYE_LIFT * (Number.isFinite(eye) ? Math.max(0, eye) : 0) - s.start);
// The uniform's four numbers for a frame: start, end (both lifted), keep and
// reach. In the overview both are off (keep 1, reach 0), so the factor is
// exactly 1: its camera sits about 2.3 km up, which on High puts the whole
// course at about 0.9 of the 2.5 km reach, inside the fade, and the first
// build's pictures showed every tree shadow on the course at roughly 40%.
export function farShadowFrame({eye = 0, overview = false, pick = FAR_SHADOW_PICK} = {}) {
 const s = farShadowOf(pick), lift = liftFor(eye, s);
 return [s.start + lift, s.end + lift, overview ? 1 : s.keep, overview ? 0 : s.reach];
}
// The strength factor at a pixel, as the shader works it.
export const farKeep = (dist, depth, frame) => (1 - (1 - frame[2]) * smoothstep(frame[0], frame[1], dist)) * (1 - frame[3] * smoothstep(REACH_FADE, 1, depth));

// ---- The GLSL ----

// Is anything of this step in a program with these material defines?
export const farShadowsIn = (defines, ease = FAR_SHADOW_EASE, tap = FAR_CASCADE_ONE_TAP, steep = STEEP_FACE_FADE) => (ease || tap || steep) && !!defines?.USE_CSM;
// The program key's suffix when it is (ground.js customProgramCacheKey).
export const farShadowKey = (ease = FAR_SHADOW_EASE, tap = FAR_CASCADE_ONE_TAP, from = ONE_TAP_FROM, steep = STEEP_FACE_FADE) => `-far${ease ? 'E' : ''}${tap ? 'T' + from : ''}${steep ? 'S' : ''}`;

// CSM's live sun line (CSMShader.js lights_fragment_begin, the branch for
// USE_SHADOWMAP without CSM_FADE), inside its unrolled per-cascade loop.
export const CSM_SUN_LINE = 'if(linearDepth >= CSM_cascades[UNROLLED_LOOP_INDEX].x && linearDepth < CSM_cascades[UNROLLED_LOOP_INDEX].y) directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
const INTENSITY = 'directionalLightShadow.shadowIntensity';
// The ease rides on the intensity argument, so a lit pixel is untouched and
// the shadow keeps its shape and edge; B3's thinGroundShadow, run after this,
// still finds its token in every copy and multiplies it by groundKeep.
export const EASE_TERM = ' * sunFarKeep( length( vViewPosition ), linearDepth )';
// STEEP_FACE_FADE's factor, after the ease (B3's token, then the ease, then
// this). The slope from ground.js's own varying `groundNormal` (the ground's
// normal in its mesh's space, which is the world's; declared in every ground
// program). No new declaration, no uniform. No term on the sun's angle: one
// (smoothstep -0.15 to 0 on the normal against the sun) was tried, alone
// (p6-shadowfix-v2) it left the stripes, and beside the slope it would have
// faded tree shadows on gentle slopes turned from a low sun.
const f2 = v => v.toFixed(2);
export const STEEP_TERM = ` * smoothstep( ${f2(STEEP_EDGES[0])}, ${f2(STEEP_EDGES[1])}, normalize( groundNormal ).y )`;
const ONE_CALL = 'sunOneTap(';

// Declared after three's shadowmap_pars_fragment (getShadow and the samplers
// are there). `sunFarEase`: start, end, keep, reach (farShadowFrame).
export function farShadowPars(ease = FAR_SHADOW_EASE, tap = FAR_CASCADE_ONE_TAP) {
 if (!ease && !tap) return '';
 let s = '\n#if defined( USE_SHADOWMAP ) && defined( USE_CSM ) && NUM_DIR_LIGHT_SHADOWS > 0\n';
 if (ease) s += 'uniform vec4 sunFarEase;\n'
  + '// Fairway (far-shadows.js): the share of the sun\'s shadow kept by distance, and by the cascades\' reach.\n'
  + 'float sunFarKeep( float dist, float depth ) {\n'
  + '\treturn ( 1.0 - ( 1.0 - sunFarEase.z ) * smoothstep( sunFarEase.x, sunFarEase.y, dist ) ) * ( 1.0 - sunFarEase.w * smoothstep( ' + REACH_FADE.toFixed(2) + ', 1.0, depth ) );\n'
  + '}\n';
 if (tap) s += '#if defined( SHADOWMAP_TYPE_PCF )\n'
  + '// Fairway (far-shadows.js): one hardware compare tap, three\'s bias and frustum test.\n'
  + 'float sunOneTap( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {\n'
  + '\tshadowCoord.xyz /= shadowCoord.w;\n'
  + '\tshadowCoord.z += shadowBias;\n'
  + '\tbool frustumTest = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0 && shadowCoord.z <= 1.0;\n'
  + '\tfloat shadow = texture( shadowMap, shadowCoord.xyz );\n'
  + '\treturn mix( 1.0, frustumTest ? shadow : 1.0, shadowIntensity );\n'
  + '}\n'
  + '#else\n'
  + '#define sunOneTap getShadow\n'
  + '#endif\n';
 return s + '#endif\n';
}

// The text of each cascade's line: [nearest, middle, far].
export function cascadeLines(ease = FAR_SHADOW_EASE, tap = FAR_CASCADE_ONE_TAP, from = ONE_TAP_FROM, steep = STEEP_FACE_FADE) {
 const terms = (ease ? EASE_TERM : '') + (steep ? STEEP_TERM : '');
 const five = terms ? CSM_SUN_LINE.replace(INTENSITY, INTENSITY + terms) : CSM_SUN_LINE;
 const one = five.replace('getShadow(', ONE_CALL);
 return [CSM_SUN_LINE, tap && from <= 1 ? one : five, tap && from <= 2 ? one : five];
}

// The ground's own copy of the lights chunk: CSM's one sun line made one per
// cascade, chosen by `#if` on the unrolled index (three's unroller writes the
// literal 0, 1, 2 before the preprocessor runs, WebGLProgram.js unrollLoops;
// CSM's own `#if ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )` relies on
// the same). Throws unless the line is there exactly once.
export function farLightsText(chunk, ease = FAR_SHADOW_EASE, tap = FAR_CASCADE_ONE_TAP, from = ONE_TAP_FROM, steep = STEEP_FACE_FADE) {
 const text = String(chunk);
 if (!ease && !tap && !steep) return text;
 if (text.split(CSM_SUN_LINE).length !== 2) throw new Error('Fairway: CSM\'s sun shadow line was not found once in lights_fragment_begin');
 const [a, b, c] = cascadeLines(ease, tap, from, steep);
 const I = 'UNROLLED_LOOP_INDEX';
 let block;
 if (b === c) block = `\n#if ( ${I} == 0 )\n${a}\n#else\n${b}\n#endif\n`;
 else if (a === b) block = `\n#if ( ${I} < 2 )\n${a}\n#else\n${c}\n#endif\n`;
 else block = `\n#if ( ${I} == 0 )\n${a}\n#elif ( ${I} == 1 )\n${b}\n#else\n${c}\n#endif\n`;
 return text.replace(CSM_SUN_LINE, () => block);
}
