// GREENS STAY READABLE IN EVENING SHADE (piece 2 of the 1.0 work, step B3;
// docs/studies/fairway-1-0/p2-greens-lit/PLAN.md, design A).
//
// At a low sun a putting green in a tree's or a hill's cast shadow was drawn
// very dark: inside a cast shadow three's toon lighting gives the ground the
// hemisphere's sky half alone, about two fifths of the light the same green
// gets in the sun at golden hour, and the tone curve crushes the rest. The
// mowing, the slope tint and the sheen are all multiplied by that light, so
// they went with it.
//
// WHY NOT THE TOON RAMP (the first plan's "a floor on the ramp lookup"): three
// multiplies the key light's colour by the shadow BEFORE it reads the ramp
// (lights_fragment_begin: `directLight.color *= getShadow(...)`, then
// RE_Direct_Toon: `ramp(N.L) * directLight.color`), so inside a cast shadow
// any ramp value is multiplied by zero. A floor there would brighten only a
// green already in the sun -- the floodlit look -- and leave the shadowed one
// exactly as dark.
//
// WHAT IT DOES: on the putting surface the directional shadow is drawn a share
// weaker. three's `getShadow` returns mix(1, shadow, shadowIntensity); the
// ground's program multiplies that intensity by `groundKeep` = 1 - lift x
// share. A lit pixel (shadow 1) is exactly as lit as before at any lift; a
// fully shadowed one gets lift x share of the sun's own light back, its warm
// colour and its ramp, never more than it would have in the sun. The shadow's
// shape and edge stay. The lamps' shadows (spot lights) are a different line
// and are not touched.
//
// Pure: numbers and GLSL text, no three.js. ground.js and ground-bake.js
// splice the text; renderer.js writes the uniform from the clock.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// THE LOW-SUN CURVE, degrees of sun above the horizon. All PLACED (chosen by
// the plan, not measured or published): nothing from GREEN_FROM up, so every
// landscape's noon (35 degrees or more, daylight.js peakElevation) is
// untouched; whole by GREEN_FULL; held whole down to GREEN_HOLD; back to
// nothing at GREEN_END, the horizon, and nothing below it. It reaches 0 at
// the horizon smoothly, so there is no step at sunset or sunrise, where the
// key light hands over to the moon (daylight.js sunUp); after sunset the
// whole course is in shade alike and C2's hold keeps it readable. It reads
// the sun's height only, so dawn takes the same light as dusk.
export const GREEN_FROM = 20, GREEN_FULL = 8, GREEN_HOLD = 2, GREEN_END = 0;
export const greenLight = elevation => Number.isFinite(elevation) ? smoothstep(GREEN_FROM, GREEN_FULL, elevation) * smoothstep(GREEN_END, GREEN_HOLD, elevation) : 0;

// THE STRENGTHS: the share of the sunlight a cast shadow takes that is let
// back on the green when the curve is whole. PLACED, three for the owner to
// pick from pictures; `off` is the light before this (for a capture's twin).
// At golden hour on Classic Parkland-like light the shadowed green goes from
// about 42% of the sunlit green's light to about 57%, 65% and 74% (reasoned
// by hand in the plan; tests/greens-lit.test.mjs works the share).
export const GREEN_LIGHT = Object.freeze({off: 0, mild: .25, medium: .4, strong: .55});
// The one line choosing (as daylight.js FILL does). A capture build sets the
// renderer's `greenLightPick` to another key to show it from the same build.
export const GREEN_LIGHT_PICK = 'medium';
export const greenStrength = pick => GREEN_LIGHT[pick] ?? GREEN_LIGHT[GREEN_LIGHT_PICK];

// The uniform's value for a sun height: the curve times the strength.
export const greenLift = (elevation, pick = GREEN_LIGHT_PICK) => greenLight(elevation) * greenStrength(pick);

// THE REACH. 1 on the whole green, falling smoothly to 0 across the first
// GREEN_FADE metres past its edge, whatever ground lies there (collar,
// fairway or rough), and 0 on sand and water. Not gated to the fringe: a
// course from the builder has no collar (builtFringe 0) and a gate there
// would step from 1 to 0 at the green's own edge. PLACED: 1.5 m.
// `greenD` the ground shader's signed distance to the green's edge (negative
// inside), `kind` its surface code (ground.js: 0 rough, 1 semi or tee, 2
// fairway, 3 fringe, 4 green, 5 sand, 6 water).
export const GREEN_FADE = 1.5;
export const putShare = (greenD, kind, fade = GREEN_FADE) => kind > 4.5 ? 0 : 1 - smoothstep(0, fade, greenD);

// The factor on the shadow's strength, and three's shadow term with it.
export const groundKeep = (lift, share) => 1 - lift * share;
export const shadowTerm = (shadow, intensity, keep = 1) => 1 + (shadow - 1) * intensity * keep;
// The share of the sun's light let back on a pixel in full cast shadow
// (shadow 0, the light's own intensity 1).
export const sunLetBack = (lift, share) => shadowTerm(0, 1, groundKeep(lift, share));

// ---- The GLSL ----

// The uniform and the global the lights chunk reads (after <common>). The
// global starts at 1, so anything that does not set it keeps today's shadow.
export const GREENS_LIT_PARS = 'uniform float greenShadeLift;\nfloat groundKeep=1.;\n';
// At the end of the ground's <color_fragment>, after every `kind` is final and
// before the Phone painter's return: the weight, kept as `puttShare` for the
// painter to write into its picture's alpha.
export const GREENS_LIT_WEIGHT = `float puttShare=kind>4.5?0.:1.-smoothstep(0.,${GREEN_FADE.toFixed(2)},greenD);\n groundKeep=1.-greenShadeLift*puttShare;\n`;
// The line in three's lights chunk (and CSM's, which has it three times) that
// weakens the directional shadow; the spot lights' is `spotLightShadow.`.
export const SHADOW_TOKEN = 'directionalLightShadow.shadowIntensity';
// The ground's own copy of the lights chunk with the shadow's strength scaled.
// `chunk` is the text as it stands in three's ShaderChunk when the program is
// built: CSM swaps its own into ShaderChunk when it is made, before any course
// material compiles, and light-skip.js patches whichever is there, so this is
// the very text the #include would have given, with one change.
export function thinGroundShadow(chunk) {
 const parts = String(chunk).split(SHADOW_TOKEN);
 if (parts.length < 2) throw new Error('Fairway: the directional shadow line was not found in lights_fragment_begin');
 return parts.join(SHADOW_TOKEN + '*groundKeep');
}
