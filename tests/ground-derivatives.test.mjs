// A DERIVATIVE TAKEN ACROSS A SEAM OR AFTER A SKIP (ground.js edgeIn; the
// owner's iPhone, 1 December 2026: dashes along the hole boundaries and rings
// round the bunkers on the Phone tier, whose painted pictures blow a quad's
// fault up to a texel). Read from the ground program's own text, since the
// fault is in what the chip is asked to compute, not in any number Node can run.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = fs.readFileSync(new URL('../src/ground.js', import.meta.url), 'utf8');
const body = (name) => { const m = new RegExp(`float ${name}\\(float d\\)\\{([^}]*)\\}`).exec(src); assert.ok(m, `${name} is defined`); return m[1]; };

test('an eased edge takes fwidth only off a seam, and the footprint alone after the skip', () => {
 assert.match(body('edgeIn'), /\(edgeSeam>0\.\?edgeFoot:fwidth\(d\)\)/, 'edgeIn: the footprint on a seam, fwidth(d) everywhere else');
 assert.doesNotMatch(body('edgeInFoot'), /fwidth|dFd/, 'edgeInFoot: no derivative of the distance at all');
});

test('the seam and the footprint are read where every pixel of the quad runs', () => {
 const at = src.indexOf('edgeSeam=fwidth(row);edgeFoot=(fwidth(wp.x)+fwidth(wp.y))');
 assert.ok(at > 0, 'set from the hole row and the world point');
 const row = src.lastIndexOf('float row=floor(owner.r+.5)+.5;', at);
 assert.ok(row > 0 && !/\b(if|for|while)\s*\(/.test(src.slice(row, at)), 'straight after the row, no branch between');
 // Before the first branch that can differ pixel by pixel after the row (the
 // tee loop, the hazard loop).
 assert.ok(at < src.indexOf('for(int ti=0;ti<3;ti++)') && at < src.indexOf('for(int i=0;i<12;i++)'), 'before the loops');
});

test('no per-hole or per-hazard distance takes a derivative of its own, save the listed ones', () => {
 // The distances the turf layers, the tees and the hazards are eased with:
 // each through edgeIn or edgeInFoot, never fwidth/dFdx/dFdy directly.
 const names = ['hd', 'fd', 'semiD', 'fwD', 'greenD', 'apronD', 'padD', 'dSemi', 'dFair', 'dAppr', 'dTee', 'dFringe', 'dGreen', 'dSand'];
 for (const n of names) assert.doesNotMatch(src, new RegExp(`(fwidth|dFdx|dFdy)\\(${n}\\b`), `${n} takes a derivative outside edgeIn`);
 // Left, with reasons (TODO): the collar's and the tee lap's own distances,
 // read only inside a fringe or a tee pad, which no seam crosses.
 const left = [...src.matchAll(/(?:fwidth|dFdx|dFdy)\((collarD|teePadD)\)/g)].length;
 assert.equal(left, 10, 'the collar\'s and the tee pad\'s (5 each), and no more');
});

test('inside the hazard loop, after the Phone skip, the sand is eased by the footprint alone', () => {
 const loop = src.indexOf('for(int i=0;i<12;i++){if(offCourse)break;');
 const skip = src.indexOf('continue;', src.indexOf('#ifdef GROUND_HAZARD_REACH', loop));
 const end = src.indexOf('THE SURFACE FIELD\'S SAND', skip);
 assert.ok(loop > 0 && skip > loop && end > skip, 'the loop, its skip and what follows it');
 // The Phone program is the GROUND_HAZARD_REACH side of each #ifdef after the skip.
 const phone = src.slice(skip, end).replace(/#else[\s\S]*?#endif/g, '').replace(/\/\/.*$/gm, '');
 assert.doesNotMatch(phone.replace(/edgeInFoot\(/g, ''), /edgeIn\(|fwidth|dFdx|dFdy/, 'no derivative of a distance after the skip on the Phone tier');
 assert.match(phone, /tint_sand,max\(edgeInFoot\(hd\),\.2\*edgeInFoot\(hd-\.35\)\)/, 'the bunker\'s sand and lip by the footprint');
});
